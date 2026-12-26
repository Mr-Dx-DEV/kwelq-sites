// Opens the FiveM shop in a real browser and checks that the category pictures form from dots, and what the review section claims.
//   PLAYWRIGHT_CORE=<path to playwright-core> CHROME=<path to Chrome> node shops/thumbs-check.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {extname, join} from 'node:path';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const base = mkdtempSync(join(tmpdir(), 'kwelq-thumbs-')), site = join(base, 'site', 'fivem'), origin = 'https://fivem.kwelq.com';
execFileSync(process.execPath, [join(import.meta.dirname, 'build.mjs'), join(base, 'site'), 'site']);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg'};
const policy = readFileSync(join(site, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const browser = await chromium.launch({executablePath: process.env.CHROME});
async function visitor(feed, steps, options = {}) {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}, ...options}), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
  await context.route('**/*', route => {
    const u = new URL(route.request().url()), open = {'access-control-allow-origin': '*'};
    if (u.pathname.startsWith('/content/')) return route.fulfill({json: {rev: 1, data: {popup: {on: false}}}, headers: open});
    if (u.pathname === '/public/reviews' && feed) return route.fulfill({json: feed, headers: open});
    if (u.origin !== origin) return route.abort();
    const file = [u.pathname, u.pathname + '.html', u.pathname + 'index.html'].map(p => join(site, p)).find(f => extname(f) && existsSync(f));
    return file ? route.fulfill({contentType: types[extname(file)] || 'application/octet-stream', body: readFileSync(file), headers: {'content-security-policy': policy}}) : route.fulfill({status: 404, body: ''});
  });
  await page.goto(origin + '/');
  await page.locator('.footer').waitFor();
  await steps(page);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'The page is wider than the screen');
  assert.deepEqual(errors, []);
  await context.close();
}
const cards = '.cat-media', waiting = '.cat-media.td-wait', canvas = '.td-canvas';
const real = {site: 'fivem', subject: 'Example', country: 'bd', place: 'Bangladesh', score: 5, quote: 'Placeholder <b>text</b> for a check.', reply: ''};
try {
  await Promise.all([
    // The pictures wait, form from dots when they come into view, and end as normal pictures with nothing left over.
    visitor(null, async page => {
      assert.equal(await page.locator(waiting).count(), 8);
      assert.equal(await page.locator(canvas).count(), 0);
      await page.locator('[data-part=categories]').scrollIntoViewIfNeeded();
      await page.locator(cards).first().scrollIntoViewIfNeeded();
      await page.locator(canvas).waitFor({state: 'attached'});
      await page.locator(cards).last().scrollIntoViewIfNeeded();
      await page.locator(canvas).waitFor({state: 'detached', timeout: 15000});
      assert.equal(await page.locator(waiting).count(), 0);
      assert(await page.locator(cards + ' img').evaluateAll(list => list.every(i => i.naturalWidth === 960)));
      // Kwelq's own reviews cannot be read here. Only those of the freelance work remain, and the text says so.
      const reviews = page.locator('[data-reviews]');
      // Only a few cards at a time while they move, and every one of them when paused.
      const written = reviews.locator('.rv-card'), all = await page.evaluate(() => window.KQ_FREELANCE.length);
      assert(await written.count() < 40);
      await reviews.getByRole('button', {name: 'Pause moving reviews'}).click();
      assert.equal(await written.count(), all);
      assert.equal(await reviews.locator('.rv-total').count(), 0);
      assert.doesNotMatch(await page.locator('body').innerText(), /fiverr/i);
      assert.match(await reviews.locator('.rv-side').textContent(), /These reviews are about our freelance work\./);
    }),
    visitor(null, async page => { assert.equal(await page.locator(waiting).count(), 0); }, {reducedMotion: 'reduce'}),
    // Kwelq's average counts Kwelq's reviews only, and a review stays text.
    visitor({open: true, total: 1, average: 5, reviews: [{...real, display: 'Example'}]}, async page => {
      const reviews = page.locator('[data-reviews]');
      await reviews.locator('.rv-card').first().waitFor();
      assert.match(await reviews.locator('.rv-total').textContent(), /5\.0 out of 5.*from 1 review$/);
      assert.equal(await reviews.locator('blockquote b').count(), 0);
      assert.match(await reviews.locator('.rv-side').textContent(), /Some of it is about our freelance work\./);
    }, {viewport: {width: 390, height: 844}})
  ]);
  console.log('Category pictures and reviews checked');
} finally {
  await browser.close();
  rmSync(base, {recursive: true, force: true});
}
