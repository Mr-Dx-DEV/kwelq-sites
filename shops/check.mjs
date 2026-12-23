// Checks each shop's content against the rules the pages rely on. Usage: node shops/check.mjs
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';

const here = import.meta.dirname;
const live = JSON.parse(readFileSync(join(here, '../apps/store/games.json'), 'utf8'));
for (const id of ['fivem', 'redm']) {
  const window = {}, source = readFileSync(join(here, id, 'js/data.js'), 'utf8');
  vm.runInNewContext(source, {window});
  const shop = JSON.parse(JSON.stringify(window.SHOP)), game = live[id];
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
  }
  const paid = JSON.stringify([shop.products, shop.listings.filter(p => p.type !== 'free')]);
  assert(!/drive\.google|github\.com|dropbox|\.zip/i.test(paid), 'A paid download address is public');
  assert(!shop.tebex.sales || shop.tebex.token, 'Sales need the Tebex token');
  console.log(id + ': ' + (shop.listings.length ? shop.listings.length + ' products' : ids.length + ' sample products') + ' checked');
}
