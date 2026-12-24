// Runs the cart, Buy now and Claim in a real browser with a made-up product list. No order is placed.
//   PLAYWRIGHT_CORE=<path to playwright-core> CHROME=<path to Chrome> node shops/buy-check.mjs [folder for pictures]
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {extname, join} from 'node:path';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const base = mkdtempSync(join(tmpdir(), 'kwelq-buy-')), site = join(base, 'site'), pictures = process.argv[2];
execFileSync(process.execPath, [join(import.meta.dirname, 'build.mjs'), site, 'site']);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png'};
let id = 'fivem';
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname, file = [path, path + '.html', path + 'index.html'].map(p => join(site, id, p)).find(f => extname(f) && existsSync(f));
  res.writeHead(file ? 200 : 404, {'content-type': file ? types[extname(file)] || 'application/octet-stream' : 'text/html'});
  res.end(readFileSync(file || join(site, id, '404.html')));
}).listen(0);
await new Promise(done => server.once('listening', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const made = (slug, title, price, more = {}, category = 'scripts') => ({slug, title, summary: title + ' summary', about: 'First line\n<b>Second</b> line', category, section: '', frameworks: [id === 'fivem' ? 'QBCore' : 'VORP'], points: ['Needs <i>OneSync</i>'], pictures: [], price, version: '1.2.0', ready: true, ...more});
const shots = ['11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222'];
const loot = made('loot-system', 'Loot System', 399, {summary: 'Players search bins. Original script by The Raider, MIT Licence.', ready: false});
const patrol = made('patrol-car', 'Patrol Car', 900, {section: 'police', pictures: shots}, 'vehicles');
const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const lists = {
  open: {claims: true, sales: true, currency: 'USD', items: [made('blips-creator', 'Blips Creator', 299), made('night-garage', 'Night Garage', 1250), made('spawn-kit', 'Spawn Kit', 0), loot, patrol]},
  free: {claims: true, sales: false, currency: 'USD', items: [made('night-garage', 'Night Garage', 1250), made('spawn-kit', 'Spawn Kit', 0)]},
  shut: {claims: false, sales: false, currency: 'USD', items: [loot]}
};
const browser = await chromium.launch({executablePath: process.env.CHROME || undefined, headless: true});
try {
  await Promise.all([1360, 375].map(async width => {
    const visit = async (feed, path = '/', stored) => {
      const context = await browser.newContext({viewport: {width, height: 860}, reducedMotion: 'reduce'}), page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route(url => url.origin !== origin, route => {
        const url = route.request().url();
        if (url.startsWith('https://requests.kwelq.com/products/')) return feed === 'down' ? route.fulfill({status: 404, body: ''}) : route.fulfill({json: lists[feed], headers: {'access-control-allow-origin': '*'}});
        if (url.startsWith('https://requests.kwelq.com/pictures/')) return route.fulfill({contentType: 'image/gif', body: pixel});
        if (url.startsWith('https://client.kwelq.com/')) return route.fulfill({contentType: 'text/html', body: '<title>Client</title>'});
        return route.abort();
      });
      if (stored) await page.addInitScript(([k, v]) => { if (!sessionStorage.seen) { sessionStorage.seen = 1; localStorage.setItem(k, v); } }, ['kwelq-' + id + '-cart', JSON.stringify(stored)]);
      await page.goto(origin + path);
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      return {page, shot: async name => { assert(await wide() <= 0, name + ' is too wide at ' + width); if (pictures) await page.screenshot({path: join(pictures, 'shop-' + name + '-' + width + '.png')}); }, end: async () => { assert.deepEqual(errors, []); await context.close(); }};
    };

    // Everything open: two products go in the cart and leave for the client site together.
    let v = await visit('open', '/products'), p = v.page;
    const card = name => p.locator('.product-card', {hasText: name});
    await card('Night Garage').getByRole('button', {name: 'Add Night Garage to cart'}).click();
    assert.equal(await p.locator('.cd .cd-total').innerText().then(t => t.replace(/\s+/g, ' ')), 'Total $12.50');
    await v.shot('cart');
    await p.keyboard.press('Escape');
    await card('Spawn Kit').getByRole('button', {name: 'Add Spawn Kit to cart'}).click();
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.cart-btn [data-count-badge]').innerText(), '2');
    await p.locator('.cart-btn').scrollIntoViewIfNeeded();
    await v.shot('list');
    // The admin decides what is listed and in which order. ShieldX is only in data.js here, so it is gone.
    assert.deepEqual(await p.locator('.product-card .pc-title').allInnerTexts(), ['Blips Creator', 'Night Garage', 'Spawn Kit', 'Loot System', 'Patrol Car']);
    assert.match(await card('Patrol Car').locator('img').getAttribute('src'), /pictures\/11111111-[0-9a-f-]+-s$/);
    assert.match(await card('Patrol Car').innerText(), /Vehicles \/ Police/);
    // Loot System has no file yet, so it cannot be bought.
    assert.equal(await card('Loot System').getByRole('button').count(), 0);
    assert.match(await card('Loot System').innerText(), /Not on sale yet/);
    assert.equal(await card('Spawn Kit').getByRole('link', {name: 'Claim Spawn Kit'}).getAttribute('href'), 'https://client.kwelq.com/#checkout=fivem:spawn-kit');
    await p.locator('.cart-btn').click();
    await p.locator('.cd').getByRole('link', {name: 'Checkout'}).click();
    await p.waitForURL('https://client.kwelq.com/#checkout=fivem:night-garage,spawn-kit');
    await v.end();

    // Buy now goes straight on with one product.
    v = await visit('open', '/products/blips-creator'); p = v.page;
    await p.getByText('$2.99').waitFor();
    await v.shot('product');
    await p.locator('.buybox').getByRole('link', {name: 'Buy Blips Creator now'}).click();
    await p.waitForURL('https://client.kwelq.com/#checkout=fivem:blips-creator');
    await v.end();

    // Every picture is on the product page, and its section opens too.
    v = await visit('open', '/products/patrol-car'); p = v.page;
    await p.locator('#shotNo').waitFor();
    assert.deepEqual(await p.locator('#stage img').evaluateAll(all => all.map(x => x.src.split('/').pop())), shots);
    assert.equal(await p.locator('#pane-details li').count(), 2);
    assert.equal(await p.locator('#pane-details i').count(), 0);
    await p.locator('.facts').getByRole('link', {name: 'Police'}).click();
    await p.getByRole('link', {name: 'Patrol Car', exact: true}).waitFor();
    await v.end();

    // Removed in the admin: its old address says so.
    v = await visit('open', '/products/shieldx');
    await v.page.getByRole('heading', {name: 'Product not found'}).waitFor();
    await v.end();

    // A product that is only in the admin has a page too, and its text is never read as HTML.
    v = await visit('open', '/products/spawn-kit'); p = v.page;
    await p.getByRole('heading', {name: 'Spawn Kit', level: 1}).waitFor();
    assert.equal(await p.locator('#pane-about b').count(), 0);
    await v.shot('free');
    await v.end();

    // Back from the order: what was bought leaves the cart, the rest stays, and nothing is lost before the list loads.
    v = await visit('open', '/checkout#bought=night-garage', ['night-garage', 'spawn-kit']); p = v.page;
    await p.locator('.ck-line').waitFor();
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage['kwelq-fivem-cart'])), ['spawn-kit']);
    assert.equal(new URL(p.url()).hash, '');
    assert.equal(await p.locator('.ck-side').getByRole('link').innerText(), 'Claim now');
    await v.shot('checkout');
    await v.end();

    // Only free products are open.
    v = await visit('free', '/products', ['night-garage', 'spawn-kit']); p = v.page;
    await card('Spawn Kit').getByRole('link', {name: 'Claim Spawn Kit'}).waitFor();
    assert.equal(await card('Night Garage').getByRole('button').count(), 0);
    await p.locator('.cart-btn').click();
    assert.match(await p.locator('.cd-foot').innerText(), /One product is not on sale yet/);
    assert.equal(await p.locator('.cd-foot a').getAttribute('href'), 'https://client.kwelq.com/#checkout=fivem:spawn-kit');
    await v.end();

    // Closed, or before the admin has the product list: the shop looks as it does today, with an empty cart.
    for (const feed of ['shut', 'down']) {
      v = await visit(feed, '/products'); p = v.page;
      await p.locator('.product-card').first().waitFor();
      assert.equal(await p.locator('[data-add], .pc-acts').count(), 0);
      await p.locator('.cart-btn').click();
      assert.match(await p.locator('.cd-body').innerText(), /Orders are not open yet/);
      await v.end();
    }
    v = await visit('shut', '/products/nothing-here');
    await v.page.getByRole('heading', {name: 'Product not found'}).waitFor();
    await v.end();
  }));

  // RedM has no listing of its own: the first product from the admin opens the shop.
  id = 'redm';
  const context = await browser.newContext({viewport: {width: 1360, height: 860}, reducedMotion: 'reduce'}), page = await context.newPage();
  await page.route(url => url.origin !== origin, route => route.request().url().includes('/products/') ? route.fulfill({json: {...lists.open, items: [made('ranch-hand', 'Ranch Hand', 500)]}, headers: {'access-control-allow-origin': '*'}}) : route.abort());
  await page.goto(origin + '/');
  await page.locator('#tabGrid .product-card').waitFor();
  assert(await page.locator('.cart-btn').isVisible() && await page.locator('#searchBtn').isVisible());
  await page.locator('.nav-link').first().hover();
  await context.close();
  console.log('Cart, Buy now, Claim, returning orders and closed shops passed at 1360 and 375');
} finally {
  await browser.close(); server.close(); rmSync(base, {recursive: true});
}
