// chat.kwelq.com. Answers the chat on every Kwelq site.
// Most questions are answered from the facts. The AI is asked only when it is switched on, the facts have no clear answer
// and today's allowance is not used up. Messages are not stored.
import {DurableObject} from 'cloudflare:workers';
import {LIMIT, allowed, answer, checkCodes, clean, codes, prompt, unsure, wantsCode, withContent, withProducts, isPrivate} from './answer.mjs';
import SITES from './dist/facts.json';

const ORIGINS = {agency: 'https://kwelq.com', ...Object.fromEntries(Object.keys(SITES).filter(id => id !== 'agency').map(id => [id, 'https://' + id + '.kwelq.com']))};
// Neurons for one million tokens, from Cloudflare's price page. Change both when MODEL changes.
const MODEL = '@cf/google/gemma-4-26b-a4b-it', IN = 9091, OUT = 27273, LONGEST = 360;
const cost = (input, output) => Math.ceil((input * IN + output * OUT) / 1e6);

// One counter for the whole site family. It is asked before the AI is, so the daily allowance cannot be passed.
export class Meter extends DurableObject {
  async take(amount, limit) {
    const day = new Date().toISOString().slice(0, 10), now = await this.ctx.storage.get('use'), used = now?.day === day ? now.used : 0;
    if (!(limit > 0) || used + amount > limit) return false;
    await this.ctx.storage.put('use', {day, used: used + amount});
    return true;
  }
  async giveBack(amount) {
    const now = await this.ctx.storage.get('use');
    if (now && amount > 0) await this.ctx.storage.put('use', {...now, used: Math.max(0, now.used - amount)});
  }
}

async function askAI(env, site, text, history) {
  const {known, messages} = prompt(site, text, history);
  const bytes = new TextEncoder().encode(messages.map(m => m.content).join('\n')).length;
  // A token is rarely shorter than two bytes. The rest goes back once the real count is known.
  const held = cost(bytes / 2 + 50, LONGEST), meter = env.METER.getByName('all');
  if (!await meter.take(held, Number(env.DAILY_NEURONS))) return null;
  const result = await env.AI.run(MODEL, {messages, max_completion_tokens: LONGEST, temperature: .2, chat_template_kwargs: {enable_thinking: false}}, {rejectIfBusy: true, signal: AbortSignal.timeout(12000)});
  const {prompt_tokens: a, completion_tokens: b} = result.usage ?? {};
  if (Number.isFinite(a) && Number.isFinite(b)) await meter.giveBack(held - cost(a, b));
  const {message, finish_reason: end} = result.choices?.[0] ?? {}, said = String(message?.content ?? '');
  // An answer that ran out of room ends at its last full sentence.
  const used = allowed(end === 'length' ? said.replace(/[^.!?।]*$/, '') : said, known);
  // The reason only. Words from a talk are never logged.
  if (!used) console.log('AI answer not used:', !said ? 'empty' : /\bUNSURE\b/.test(said) ? 'unsure' : 'guard');
  return used;
}

// Codes and products come from the owner's admin. null means that it did not answer.
async function control(env, path) {
  try {
    const r = await env.CONTROL.fetch('https://requests.kwelq.com/' + path, {signal: AbortSignal.timeout(4000)});
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const kept = new Map();
async function withLive(env, id) {
  const site = SITES[id];
  let entry = kept.get(id);
  if (!entry || entry.until < Date.now()) {
    // Every price on the four main sites stands on an Agency page.
    const [changes, products] = await Promise.all([control(env, 'content/' + (site.shop ? id : 'agency')), site.shop ? control(env, 'products/' + id) : null]);
    kept.set(id, entry = {until: Date.now() + 60000, site: withProducts(withContent(site, changes?.data), products, ORIGINS[id])});
  }
  return entry.site;
}

function read(body) {
  let data;
  try { data = JSON.parse(body); } catch { return null; }
  if (!data || !Object.hasOwn(SITES, data.site) || typeof data.text !== 'string') return null;
  const text = clean(data.text);
  if (!text || text.length > LIMIT) return null;
  // Only the visitor's own earlier questions count. Text that claims to be ours could be made up.
  const before = (Array.isArray(data.before) ? data.before : []).slice(-2).filter(t => typeof t === 'string').map(t => clean(t).slice(0, 200)).filter(t => t && !isPrivate(t));
  return {id: data.site, text, history: before.length ? [{role: 'user', content: 'Earlier questions: ' + before.join(' / ')}, {role: 'assistant', content: 'Noted.'}] : []};
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('origin'), known = Object.values(ORIGINS).includes(origin);
    const headers = {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', Vary: 'Origin', ...(known ? {'Access-Control-Allow-Origin': origin} : {})};
    const reply = (data, status = 200) => Response.json(data, {status, headers});
    if (url.pathname !== '/ask' || !known) return reply({error: 'Unavailable'}, 404);
    if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: {...headers, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400'}});
    if (req.method !== 'POST') return reply({error: 'Unavailable'}, 405);
    if (!(await env.RATE.limit({key: req.headers.get('cf-connecting-ip') ?? 'none'})).success) return reply({error: 'Too many questions. Wait a minute.'}, 429);
    if (Number(req.headers.get('content-length')) > 8000) return reply({error: 'Too long'}, 413);
    const body = await req.text(), q = body.length > 8000 ? null : read(body);
    if (!q || ORIGINS[q.id] !== origin) return reply({error: 'Write a question of up to ' + LIMIT + ' characters.'}, 400);
    if (!isPrivate(q.text) && wantsCode(q.text)) return reply(codes(q.text, checkCodes(await control(env, 'coupons/' + q.id))));
    const site = await withLive(env, q.id);
    const {sure, ...ready} = answer(site, q.text);
    if (sure || env.ASSISTANT !== 'on') return reply(ready);
    try {
      const text = await askAI(env, site, q.text, q.history);
      if (text) return reply({text, links: ready.links, ai: true});
    } catch (e) { console.error('AI unavailable', e?.name); }
    return reply(ready.links.length ? ready : unsure(site, q.text));
  }
};
