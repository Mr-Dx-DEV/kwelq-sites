// Opens the FiveM shop in a real browser and checks when the welcome window shows, and that the dots are drawn.
//   PLAYWRIGHT_CORE=<path to playwright-core> CHROME=<path to Chrome> node shops/welcome-check.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {extname, join} from 'node:path';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const base = mkdtempSync(join(tmpdir(), 'kwelq-welcome-')), site = join(base, 'site', 'fivem'), origin = 'https://fivem.kwelq.com';
execFileSync(process.execPath, [join(import.meta.dirname, 'build.mjs'), join(base, 'site'), 'site']);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg'};
const policy = readFileSync(join(site, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const sale = {on: true, look: 'plain', every: 'day', kicker: '', title: 'Sale <b>now</b>', line2: '', text: '', links: [], button: ['Go', '/products'], code: 'SALE-10', ends: new Date(Date.now() + 90061000).toISOString(), note: ''};
const browser = await chromium.launch({executablePath: process.env.CHROME});
const box = page => page.locator('dialog.kp[open]');
// One visitor: a list of steps in one browser profile. popup is what the owner published.
async function visitor(popup, steps, options = {}) {
  const context = await browser.newContext({viewport: {width: 1280, height: 800}, ...options}), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Content Security Policy/.test(m.text())) errors.push(m.text()); });
  await context.route('**/*', route => {
    const u = new URL(route.request().url());
    if (u.pathname.startsWith('/content/')) return route.fulfill({json: {rev: 1, data: popup ? {popup} : {}}, headers: {'access-control-allow-origin': '*'}});
    if (u.origin !== origin) return route.abort();
    const file = [u.pathname, u.pathname + '.html', u.pathname + 'index.html'].map(p => join(site, p)).find(f => extname(f) && existsSync(f));
    return file ? route.fulfill({contentType: types[extname(file)] || 'application/octet-stream', body: readFileSync(file), headers: {'content-security-policy': policy}}) : route.fulfill({status: 404, body: ''});
  });
  await steps(page, context);
  assert.deepEqual(errors, []);
  await context.close();
}
const never = async page => { await page.locator('.footer').waitFor(); await page.waitForTimeout(2200); assert.equal(await box(page).count(), 0); };
const inked = canvas => canvas.evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
try {
  await Promise.all([
    // The site's own window: once in a visit, closed with Esc, and a link in it opens without a new load.
    visitor(null, async (page, context) => {
      await page.goto(origin + '/');
      await box(page).waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.className), 'kp');
      await page.keyboard.press('Escape');
      await box(page).waitFor({state: 'detached'});
      await page.reload();
      await never(page);
      const next = await context.newPage();
      await next.goto(origin + '/');
      await box(next).getByRole('link', {name: 'Free tools'}).click();
      await next.waitForURL(origin + '/tools');
      assert.equal(await box(next).count(), 0);
    }),
    // Nobody is stopped on the way to help or payment.
    visitor(null, async page => { await page.goto(origin + '/support'); await never(page); }),
    visitor({...sale, on: false}, async page => { await page.goto(origin + '/'); await never(page); }),
    visitor({...sale, ends: '2026-01-01T00:00:00.000Z'}, async page => { await page.goto(origin + '/'); await never(page); }),
    // A sale: the owner's words stay words, the clock runs, the code can be copied, and a new tab on the same day stays quiet.
    visitor(sale, async (page, context) => {
      await page.goto(origin + '/');
      await box(page).waitFor();
      assert.equal(await box(page).locator('h2').innerText(), 'Sale <b>now</b>');
      assert.match((await box(page).getByRole('timer').innerText()).replace(/\s+/g, ' '), /^01 days 01 hours 0[01] min \d\d sec$/);
      await box(page).getByRole('button', {name: 'Copy the code SALE-10'}).click();
      await box(page).getByText('Copied').waitFor();
      await page.mouse.click(5, 5);
      await box(page).waitFor({state: 'detached'});
      const next = await context.newPage();
      await next.goto(origin + '/');
      await never(next);
    }, {permissions: ['clipboard-read', 'clipboard-write']}),
    // Dots: the name and the sign are drawn, on a phone nothing sticks out, and without motion they stand still at once.
    visitor({...sale, on: false}, async page => {
      await page.goto(origin + '/');
      for (const part of ['.kd-band', '.footer']) {
        await page.locator(part + ' [data-dots]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        const canvas = page.locator(part + ' .kd-canvas'), first = await inked(canvas);
        assert(first > 3000, part + ' has no dots');
        await page.waitForTimeout(300);
        assert.equal(await inked(canvas), first);
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }, {viewport: {width: 390, height: 844}, reducedMotion: 'reduce'})
  ]);
  console.log('Welcome window and dots passed');
} finally {
  await browser.close();
  rmSync(base, {recursive: true, force: true});
}
