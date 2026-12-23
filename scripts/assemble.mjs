// Pure package assembly shared by verification and the authorized build.
// This module never emits files or reads approval settings.
import assert from 'node:assert/strict';
import {json, sha, headers, routes} from '../pages.mjs';

export function assemble(bundle, origin, wrapper) {
  const files = {'_routes.json': routes};
  const mime = {css:'text/css',js:'text/javascript',woff2:'font/woff2',webp:'image/webp',jpg:'image/jpeg',txt:'text/plain'};
  const assets = {};
  for (const n of [...bundle.keys()].sort()) {
    if (n === 'index.js' || n === 'sha256.json') continue;
    assert(/^assets\/[a-z0-9][a-z0-9.-]+$/.test(n));
    const name = n.slice(7), data = bundle.get(n), type = mime[name.split('.').pop()];
    assert(type && !Object.hasOwn(files, name));
    assets['/'+name] = {size:Buffer.byteLength(data), sha256:sha(data), mime:type};
    files[name] = data;
  }
  const code = bundle.get('index.js').toString();
  const match = /export\{([A-Za-z_$][\w$]*) as default\};\s*$/.exec(code);
  assert(match && code.startsWith('/*!') && code.includes('Hono') && code.includes('Zod'));
  files['_worker.js'] = code.slice(0,match.index) + wrapper.replace('@@APP@@', match[1])
    .replace('@@ORIGIN@@', origin).replace('@@ASSETS@@', json(assets).trim())
    .replace('@@CLOSED@@', json(headers).trim());
  return files;
}
