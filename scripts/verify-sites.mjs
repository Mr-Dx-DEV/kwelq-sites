// Run from a clean checkout. Never supply release approvals or publish output.
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {projects, preflight, sha} from '../pages.mjs';
import pins from './expected.json' with {type: 'json'};
import {candidate} from '../apps/build.mjs';

preflight();
const ids = Object.keys(projects).sort();
assert.deepEqual(ids, ['kwelq-agency', 'kwelq-docs', 'kwelq-store', 'kwelq-support']);
for (const id of ids) {
  const denied = spawnSync(process.execPath, ['scripts/release.mjs', id], {
    encoding: 'utf8', env: {PATH: process.env.PATH, SystemRoot: process.env.SystemRoot}
  });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /AssertionError.*Production build required/);
  assert(!existsSync('out'));
}

execFileSync(process.execPath, ['pages.mjs'], {stdio: 'inherit'});
for (const id of ids) {
  const origin = 'https://' + projects[id];
  const {default: closed} = await import('../out/' + id + '/public/_worker.js');
  const unavailable = await closed.fetch(new Request(origin));
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get('cache-control'), 'no-store');
  assert.equal(await unavailable.text(), '');

  const bundle = await candidate(id.slice(6));
  const names = Object.keys(pins[id]).filter(name => !name.startsWith('_')).sort();
  assert.deepEqual([...bundle.keys()].filter(n => n.startsWith('assets/')).sort(),
    names.map(name => 'assets/' + name));
  for (const name of names) assert.equal(sha(bundle.get('assets/' + name)), pins[id][name], name);

  const code = Buffer.from(bundle.get('index.js')).toString('base64');
  const {default: app} = await import('data:text/javascript;base64,' + code);
  const run = (path, method = 'GET') =>
    app.fetch(new Request(new URL(path, origin), {method}), {}, {});
  assert.equal((await run('https://' + id + '.pages.dev/')).status, 404);
  assert.equal((await run('/admin')).status, 404);
  assert.equal((await run('/', 'POST')).status, 405);
  const map = await run('/sitemap.xml');
  assert.equal(map.status, 200);
  const urls = [...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => m[1].replaceAll('&amp;', '&'));
  assert(urls.includes(origin + '/'));
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    const response = await run(url);
    assert.equal(response.status, 200, url);
    assert.match(response.headers.get('x-robots-tag'), /noindex/);
    assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    const html = await response.text();
    assert.match(html, /<title>/i);
    assert(!/type=["']password|action=["']https?:|checkout\.stripe\.com|buy\.tebex\.io/i.test(html), url);
  }
  console.log(id, urls.length, 'pages and', names.length, 'assets verified');
}
