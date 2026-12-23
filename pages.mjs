// The default entry has no environment switch or dependency on the application.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const projects = {
  'kwelq-agency': 'kwelq.com',
  'kwelq-store': 'store.kwelq.com',
  'kwelq-docs': 'docs.kwelq.com',
  'kwelq-support': 'support.kwelq.com'
};
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export const json = data => JSON.stringify(data, null, 2) + '\n';
export const routes = json({version: 1, include: ['/*'], exclude: []});
export const headers = {
  'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Retry-After':'300',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
  'Permissions-Policy':'microphone=(), camera=(), geolocation=()'
};
const worker = 'export default {fetch(){return new Response(null,{status:503,headers:' +
  json(headers).trim() + '})}};\n';
const closed = {'_worker.js': worker, '_routes.json': routes};
const pins = {
  '_worker.js': '3a314305fbeab6decb964c405a18aaaf4bcbd4afdf9e8b0caa8283cc4b4416c2',
  '_routes.json': '681a11dea21db27454abb43420956f4024990cf0d1ba1801165fc285757db6af'
};

export function preflight() {
  assert.equal(process.version, 'v22.24.0', 'Use the pinned Node version');
  assert.equal(process.cwd(), import.meta.dirname, 'Build from the source root');
  assert(!fs.readdirSync('.').some(name => name.toLowerCase() === 'out'), 'Require a clean checkout');
}

export function emit(packages) {
  preflight();
  const names = Object.keys(packages).sort();
  assert(names.length);
  // Never reuse previous files. Validate the in-memory package before creating output.
  for (const id of names) {
    assert(Object.hasOwn(projects, id));
    const {files, expected} = packages[id];
    assert.deepEqual(Object.keys(files).sort(), Object.keys(expected).sort());
    assert.equal(files['_routes.json'], routes);
    assert.equal(expected['_routes.json'], pins['_routes.json']);
    assert(files['_worker.js'] && expected['_worker.js']);
    for (const [name, bytes] of Object.entries(files)) {
      assert(/^(?:_routes\.json|_worker\.js|[a-z0-9][a-z0-9.-]*\.(?:js|css|txt|woff2|webp|jpg))$/.test(name));
      assert.equal(sha(bytes), expected[name], 'Unexpected bytes for ' + name);
    }
  }
  const exact = (dir, list) => {
    assert(fs.lstatSync(dir).isDirectory() && fs.realpathSync.native(dir) === path.resolve(dir));
    assert.deepEqual(fs.readdirSync(dir).sort(), list.sort());
  };
  fs.mkdirSync('out');
  for (const id of names) {
    const {files, expected} = packages[id];
    const dir = path.join('out', id, 'public');
    fs.mkdirSync(path.dirname(dir));
    fs.mkdirSync(dir);
    for (const [name, bytes] of Object.entries(files)) {
      fs.writeFileSync(path.join(dir,name), bytes, {flag:'wx'});
    }
    exact(path.dirname(dir), ['public']);
    exact(dir, Object.keys(expected));
    for (const [name, hash] of Object.entries(expected)) {
      const file = path.join(dir, name);
      const st = fs.lstatSync(file);
      assert(st.isFile() && st.nlink === 1 && fs.realpathSync.native(file) === path.resolve(file));
      assert.equal(sha(fs.readFileSync(file)), hash);
    }
    console.log(id, 'verified worker', expected['_worker.js']);
  }
  exact('out', names);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  assert(args.length === 0 || (args.length === 1 && Object.hasOwn(projects, args[0])));
  const ids = args.length ? args : Object.keys(projects);
  emit(Object.fromEntries(ids.map(id => [id, {files: closed, expected: pins}])));
}
