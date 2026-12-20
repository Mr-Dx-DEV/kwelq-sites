// Separate, deliberate production build. Never invoked by the default build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {projects, preflight, emit, json, sha, headers, routes} from '../pages.mjs';
import pins from './expected.json' with {type:'json'};

preflight();
const [id, ...extra] = process.argv.slice(2);
assert(!extra.length && Object.hasOwn(projects, id), 'Select one project');
const env = process.env;
assert(env.CF_PAGES === '1' && env.CF_PAGES_BRANCH === 'main', 'Production build required');
assert(/^[0-9a-f]{40}$/.test(env.CF_PAGES_COMMIT_SHA || '') &&
  env.CF_PAGES_COMMIT_SHA === env.KWELQ_APPROVED_COMMIT, 'Unapproved commit');
assert(env.KWELQ_APPROVED_PROJECT === id &&
  env.KWELQ_APPROVED_WORKER === pins[id]['_worker.js'], 'Unapproved package');
assert.equal(sha(fs.readFileSync('package-lock.json')),
  '5274827b43eafdc2d6763535356f9d927ce19a6ede6348def3aab44c6d3e2c70');

const key = id.slice(6), origin = 'https://' + projects[id];
assert.deepEqual(JSON.parse(fs.readFileSync('apps/'+key+'/app.json')), {
  origin,
  ...(key === 'agency' ? {redirectFrom:'https://www.kwelq.com'} : {}),
  ...(key === 'store' ? {brand:'Kwelq Store',entry:'apps/store/public.ts'} : {}),
  bindings:['ASSETS'], publish:false
});
const {candidate} = await import('../apps/build.mjs');
const bundle = await candidate(key);
const files = {'_routes.json': routes};
const mime = {css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',txt:'text/plain'};
const assets = {};
for (const n of [...bundle.keys()].sort()) {
  if (n === 'index.js' || n === 'sha256.json') continue;
  assert(/^assets\/[a-z0-9][a-z0-9.-]+$/.test(n));
  const name = n.slice(7), data = bundle.get(n), type = mime[name.split('.').pop()];
  assert(type && !Object.hasOwn(files, name));
  assets['/'+name] = {size:data.length, sha256:sha(data), mime:type};
  files[name] = data;
}
const code = bundle.get('index.js').toString();
const match = /export\{([A-Za-z_$][\w$]*) as default\};\s*$/.exec(code);
assert(match && code.startsWith('/*!') && code.includes('Hono') && code.includes('Zod'));
const wrapper = fs.readFileSync('scripts/adapter.template', 'utf8');
files['_worker.js'] = code.slice(0,match.index) + wrapper.replace('@@APP@@', match[1])
  .replace('@@ORIGIN@@', origin).replace('@@ASSETS@@', json(assets).trim())
  .replace('@@CLOSED@@', json(headers).trim());
emit({[id]: {files, expected:pins[id]}});
