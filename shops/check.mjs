// Checks every game site's content against the rules the pages rely on. Usage: node shops/check.mjs
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';
import {ids as templated, shop as content} from './games.mjs';
import {address, open, categoryPath, viewPath} from '../apps/store/gamesites.mjs';

const here = import.meta.dirname;
const live = JSON.parse(readFileSync(join(here, '../apps/store/games.json'), 'utf8'));
const own = id => {
  const window = {};
  vm.runInNewContext(readFileSync(join(here, id, 'js/data.js'), 'utf8'), {window});
  return window.SHOP;
};
const listed = /var SHARED = \[([^\]]+)\]/.exec(readFileSync(join(here, 'shared/js/app.js'), 'utf8'))[1].match(/\w+/g);
assert.deepEqual(listed.sort(), [...open].sort(), 'The open games and the games with a Community page must match');
assert.deepEqual(['fivem', 'redm', ...templated].sort(), Object.keys(live).sort(), 'Every game in the Store needs its own site');
for (const id of Object.keys(live)) {
  const shop = JSON.parse(JSON.stringify(templated.includes(id) ? content(id) : own(id))), game = live[id];
  assert.equal(shop.site.id, id);
  const slugs = shop.categories.map(c => c.slug), ids = shop.products.map(p => p[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  assert.equal(new Set(ids).size, ids.length, 'Two products share an address');
  for (const [title, category, section, frameworks, price] of shop.products) {
    const c = shop.categories.find(x => x.slug === category);
    assert(c, title + ': unknown category');
    assert(section ? c.subs.some(s => s[0] === section) : !c.subs.length, title + ': unknown section');
    assert(frameworks.split(',').every(f => shop.site.frameworks.includes(f)), title + ': unknown framework');
    assert(Number.isFinite(price) && price >= 0 && (price > 0) === (category !== 'free'), title + ': wrong price');
  }
  for (const c of shop.categories) {
    assert(shop.details[c.slug]?.length, c.slug + ': no listing details');
    for (const file of [c.photo, ...c.subs.map(s => s[3])]) if (file) assert(existsSync(join(here, id, file)), file + ' is missing');
  }
  const settings = JSON.parse(readFileSync(join(here, 'wrangler.' + id + '.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
  assert.deepEqual([settings.name, settings.assets.directory, settings.routes], ['kwelq-' + id + '-shop', './dist/' + id, [{pattern: id + '.kwelq.com', custom_domain: true}]]);
  assert(shop.site.legal && shop.site.part && shop.site.setup, 'The site needs its own legal line and tool words');
  // Old Store addresses must land on a page this site has.
  const window = {SHOP: shop};
  vm.runInNewContext(readFileSync(join(here, 'shared/js/routes.js'), 'utf8'), {window});
  for (const view of ['', 'store', 'services', 'servers', 'free', 'guides', 'support', 'status']) assert(window.ROUTES.key(viewPath(id, view)), id + ': no page for ' + view);
  for (const key of Object.keys(game.categories)) assert(window.ROUTES.key(categoryPath(id, key)), id + ': no page for ' + key);
  vm.runInNewContext(readFileSync(join(here, 'shared/js/tools.js'), 'utf8'), {window});
  assert.equal(window.TOOLS.order(shop.site.example.join('\n'), shop.site.part).length, shop.site.example.length);
  assert.throws(() => window.TOOLS.order('a: b\nb: a', 'mod'), /need each other/);
  assert.throws(() => window.TOOLS.order('a: b', 'mod'), /Missing mod: b/);
  assert(shop.home.featured.every(x => ids.includes(x)), 'A featured product does not exist');
  assert([...shop.home.tabs, ...shop.site.open, ...shop.site.nav.map(n => n[0])].every(x => slugs.includes(x)));
  // The form hands over to the live request pages, so its choices must exist there.
  assert.deepEqual(Object.fromEntries(Object.entries(shop.services).map(([k, v]) => [k, v[0]])), game.services);
  const {bug, ...support} = shop.support;
  assert(bug);
  assert.deepEqual(support, game.support);
  assert.deepEqual(shop.form.frameworks, game.frameworks);
  assert.equal(shop.form.question, game.question);
  assert.deepEqual(shop.guides.map(g => g[0]), game.guides);
  // Real listings. A paid file must only be sent by Tebex after payment, so only a free one may have an address.
  const seen = new Set();
  for (const p of shop.listings) {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert(!seen.has(p.slug), p.slug + ': used twice');
    seen.add(p.slug);
    const c = shop.categories.find(x => x.slug === p.category);
    assert(c, p.slug + ': unknown category');
    assert(!p.section || c.subs.some(s => s[0] === p.section), p.slug + ': unknown section');
    assert(p.title && p.text && p.frameworks.length, p.slug + ': title, text and frameworks are needed');
    assert(p.frameworks.every(f => shop.site.frameworks.includes(f)), p.slug + ': unknown framework');
    assert(['protected', 'open', 'free'].includes(p.type), p.slug + ': type is protected, open or free');
    assert((p.type === 'free') === (p.category === 'free'), p.slug + ': free products go in the free category');
    assert(p.type === 'free' ? /^https:\/\//.test(p.url) : Number.isInteger(p.tebex) && !p.url, p.slug + ': free needs url, paid needs only its Tebex number');
    const own = 'https://' + id + '.kwelq.com/';
    if (p.type === 'free' && p.url.startsWith(own)) assert(existsSync(join(here, id, p.url.slice(own.length))), p.slug + ': the download is missing');
  }
  const paid = JSON.stringify([shop.products, shop.listings.filter(p => p.type !== 'free')]);
  assert(!/drive\.google|github\.com|dropbox|\.zip/i.test(paid), 'A paid download address is public');
  assert(!shop.tebex.sales || shop.tebex.token, 'Sales need the Tebex token');
  console.log(id + ': ' + (shop.listings.length ? shop.listings.length + ' products' : 'no products yet' + (ids.length ? ', ' + ids.length + ' samples for previews only' : '')) + ' checked');
}
// The Store may only send visitors to games that have a complete site here.
assert.deepEqual([...open].filter(id => !existsSync(join(here, 'wrangler.' + id + '.jsonc'))), []);
for (const id of Object.keys(live)) assert.equal(address(id, '/faq'), open.has(id) ? 'https://' + id + '.kwelq.com/faq' : '/#games');
