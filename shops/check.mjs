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
  // A paid file must only be sent by Tebex after payment.
  assert(!/drive\.google|github\.com|dropbox|\.zip/i.test(source), 'A download address is public');
  console.log(id + ': ' + ids.length + ' sample products checked');
}
