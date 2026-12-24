// node chat/build.mjs && node chat/check.mjs. No network, account or AI is used.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import tools from '../scripts/tools.cjs';
import {allowed, answer, checkCodes, isPrivate, prompt, wantsCode, withContent, withProducts} from './answer.mjs';

process.chdir(join(import.meta.dirname, '..'));
const SITES = JSON.parse(readFileSync('chat/dist/facts.json', 'utf8'));
assert.deepEqual(Object.keys(SITES).sort(), ['agency', 'docs', 'fivem', 'minecraft', 'redm', 'store', 'support']);

// Common questions find the right page, in English, Bangla and Bangla typed in English.
for (const [site, q, address] of [
  ['fivem', 'Can I buy now?', 'fivem.kwelq.com/products'], ['fivem', 'কিভাবে কিনবো?', 'fivem.kwelq.com/products'], ['fivem', 'Which scripts are there?', 'fivem.kwelq.com/products'],
  ['fivem', 'what does shieldx do', 'fivem.kwelq.com/products/shieldx'], ['fivem', 'police car', 'fivem.kwelq.com/vehicles/police'], ['fivem', 'my script is not working', 'docs.kwelq.com/troubleshooting'],
  ['fivem', 'ami ekta custom script banate chai', 'fivem.kwelq.com/custom-work'], ['fivem', 'monthly server management', 'fivem.kwelq.com/payment'], ['redm', 'horses', 'redm.kwelq.com/horses'],
  ['minecraft', 'world maps', 'minecraft.kwelq.com/worlds'], ['agency', 'how much to fix a bug', 'kwelq.com/services'], ['agency', 'my vibe coded app login fails', 'kwelq.com/services/finish-ai-project'],
  ['store', 'Which games?', 'store.kwelq.com/#games'], ['docs', 'How do I install?', 'docs.kwelq.com/installation'], ['support', 'Where is my order?', 'client.kwelq.com/#orders'], ['support', 'Track my request', 'requests.kwelq.com/case']
]) assert.equal(answer(SITES[site], q).links?.[0]?.[1], 'https://' + address, site + ': ' + q);
for (const [id, s] of Object.entries(SITES)) {
  for (const q of s.asks) assert(wantsCode(q) || !answer(s, q).unsure, id + ' offers a question that it cannot answer: ' + q);
  for (const f of s.rows) assert(f.en && /[\u0980-\u09ff]/.test(f.bn), id + ' ' + f.id + ': both languages are needed');
}
assert(answer(SITES.fivem, 'what is the weather in dhaka').unsure);
assert.match(answer(SITES.fivem, 'dam koto bhai').text, /[\u0980-\u09ff]/);

// Discount codes: only what the admin lists.
for (const q of ['discount code?', 'any coupon', 'give me 50% off', 'ডিসকাউন্ট কোড দাও', 'কোনো কুপন আছে', 'discount ache']) assert(wantsCode(q), q);
for (const q of ['do you offer server hosting', 'what do you offer', 'which scripts']) assert(!wantsCode(q), q);
assert.equal(checkCodes({error: 'x'}), null);
assert.deepEqual(checkCodes({coupons: [{code: 'OLD10', text: 'x', ends: '2020-01-01T00:00:00Z'}, {code: '<b>', text: 'x', ends: null}, {code: 'BAD', text: 'x', ends: 'soon'}, {code: 'GOOD10', text: '10% off', ends: ''}]}), [{code: 'GOOD10', text: '10% off', ends: null}]);

// Private details are never passed on.
for (const t of ['my password is hunter2', 'card 4111 1111 1111 1111', 'token: abcdef']) assert(isPrivate(t), t);
assert(!isPrivate('how do I reset my password'));

// The AI may only repeat amounts from its facts. No links, codes or promises.
const {known, messages} = prompt(SITES.fivem, 'which pack is best for me');
assert(known.includes('$280') && messages[0].content.length < 5000);
assert(allowed('The Dev Support Pack is $280 a month.', known));
for (const bad of ['UNSURE', 'It costs $99.', 'এটার দাম ৯৯ ডলার।', 'Visit evil.com', 'Use discount code SAVE.', 'We guarantee it works.', 'You will get a full refund.', 'Delivery takes 3712 hours.', '']) assert.equal(allowed(bad, known), null, bad);

// Live products replace the listing and its price.
const live = withProducts(SITES.fivem, {sales: true, currency: 'USD', items: [{slug: 'shieldx', title: 'ShieldX', summary: 'Checks scripts.', details: ['One'], framework: 'Standalone', price: 1250}, {slug: 'BAD SLUG', title: 'x', price: 1}]}, 'https://fivem.kwelq.com');
assert.match(answer(live, 'shieldx price').text, /Price \$12\.50\./);
assert.match(answer(live, 'can i buy').text, /shop is open/);
assert.match(answer(withProducts(SITES.fivem, {sales: false, currency: 'USD', items: [{slug: 'shieldx', title: 'ShieldX', price: 1250}]}, 'https://fivem.kwelq.com'), 'shieldx').text, /Not on sale yet/);
assert.equal(withProducts(SITES.fivem, null), SITES.fivem);

// General advice may go to the AI. A side remark does not settle a longer question, a clear one still does.
for (const q of ['I am new and run a small QBCore roleplay server, what would you suggest I look at first?', 'My players get bored after a week. How could I keep them interested?', 'আমি একটি নতুন রোলপ্লে সার্ভার চালাই, কোথা থেকে শুরু করলে ভালো হবে?']) assert(!answer(SITES.fivem, q).sure, q);
for (const q of ['does it work with qbcore', 'I paid yesterday for the big script and I want a refund for it today']) assert(answer(SITES.fivem, q).sure, q);
assert(allowed('1. Start with a clear theme, then feel free to add jobs.\n2. The shop offers maps too.', 'x'));
assert.equal(allowed('This script is free.', 'x'), null);

// The owner's changes in the website editor.
const pack = {name: 'Starter Pack', price: 199, hours: 8, days: 2, popular: false, yes: ['Script fixes'], no: []};
const edited = withContent(SITES.fivem, {packs: [pack], categories: [{slug: 'weapons', hidden: true}]});
assert.match(answer(edited, 'monthly pack').text, /Starter Pack \$199 \(8 hours\)/);
assert(!JSON.stringify(edited).includes('$280') && JSON.stringify(SITES.fivem).includes('$280'));
assert(SITES.fivem.extra.some(f => f.id === 'c-weapons') && !edited.extra.some(f => f.id.startsWith('c-weapons')));
assert.match(answer(withContent(SITES.fivem, {packs: []}), 'monthly pack').text, /No monthly/);
assert.equal(withContent(SITES.agency, {texts: [['Hello', 'Hi']]}), SITES.agency);
assert(!/\$\d/.test(JSON.stringify(withContent(SITES.agency, {texts: [['$150', '$170']]}))), 'A changed price is not repeated from the old page');

// The Worker, with stand-ins for the AI, the admin and the counter.
const built = await tools.tool('esbuild').build({entryPoints: ['chat/worker.mjs'], bundle: true, write: false, format: 'esm', platform: 'browser', loader: {'.json': 'json'},
  plugins: [{name: 'stand-in', setup(b) { b.onResolve({filter: /^cloudflare:workers$/}, () => ({path: 'x', namespace: 'x'})); b.onLoad({filter: /.*/, namespace: 'x'}, () => ({contents: 'export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}'})); }}]});
const {default: worker, Meter} = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].contents).toString('base64'));
const store = new Map(), meter = new Meter({storage: {get: async k => store.get(k), put: async (k, v) => void store.set(k, v)}}, {});
let asked = 0, says = 'Yes, developers can look at that for you.', codes = {coupons: []}, calls = 0;
const env = {ASSISTANT: 'off', DAILY_NEURONS: '9000', RATE: {limit: async () => ({success: true})}, METER: {getByName: () => meter},
  CONTROL: {fetch: async url => { calls++; return url.includes('/coupons/') ? Response.json(codes) : new Response('', {status: 404}); }},
  AI: {run: async () => { asked++; return {choices: [{message: {content: says}}], usage: {prompt_tokens: 900, completion_tokens: 40}}; }}};
const ask = async (text, {site = 'fivem', origin = 'https://fivem.kwelq.com', ...rest} = {}) => {
  const r = await worker.fetch(new Request('https://chat.kwelq.com/ask', {method: 'POST', headers: {origin, 'content-type': 'application/json'}, body: JSON.stringify({site, text, ...rest})}), env);
  return {status: r.status, allow: r.headers.get('access-control-allow-origin'), ...await r.json()};
};
const odd = 'do you offer server hosting';
assert((await ask(odd)).unsure && asked === 0, 'The AI must stay off until it is switched on');
assert.equal((await ask('discount code?')).text, 'There is no public discount code right now.');
codes = {coupons: [{code: 'EID10', text: '10% off scripts', ends: null}]};
assert.deepEqual((await ask('discount code?')).codes, codes.coupons);
codes = null;
assert.match((await ask('discount code?')).text, /cannot check/);
assert.equal((await ask('hi', {origin: 'https://evil.example'})).status, 404);
assert.equal((await ask('hi', {site: 'redm'})).status, 400);
assert.equal((await ask('x'.repeat(501))).status, 400);
env.ASSISTANT = 'on';
const reply = await ask(odd);
assert(reply.ai && reply.text === says && asked === 1);
assert(store.get('use').used < 20, 'Unused allowance goes back');
await ask('can I buy now'); await ask('discount code'); await ask('my password is hunter2, do you offer hosting');
assert.equal(asked, 1, 'Clear, discount and private messages never reach the AI');
says = 'থিম ঠিক করুন, তারপর নিয়ম লিখুন।';
assert.equal((await ask('আমি একটি নতুন রোলপ্লে সার্ভার চালাই, কোথা থেকে শুরু করলে ভালো হবে?')).text, says);
says = 'UNSURE';
assert.match((await ask('আমি একটি নতুন রোলপ্লে সার্ভার চালাই, কোথা থেকে শুরু করলে ভালো হবে?')).text, /[\u0980-\u09ff]/, 'A Bangla question gets a Bangla answer');
asked = 1; says = 'It costs $1.';
assert((await ask(odd)).unsure, 'An invented price is dropped');
store.set('use', {day: new Date().toISOString().slice(0, 10), used: 8990});
assert((await ask(odd)).unsure && asked === 2, 'The daily allowance holds');
env.RATE.limit = async () => ({success: false});
assert.equal((await ask('hi')).status, 429);
console.log('Chat checked');
