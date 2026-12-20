'use strict';
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const lock = require('../package-lock.json').packages;
const root = path.resolve(__dirname, '..');
// A Windows-only offline run may reuse pre-existing modules without installation.
const modules = process.platform === 'win32' && process.env.KWELQ_TOOLS
  ? path.resolve(process.env.KWELQ_TOOLS) : path.join(root, 'node_modules');
function location(name) {
  const dir = path.join(modules, name);
  assert.equal(fs.realpathSync.native(dir), dir);
  const pkg = JSON.parse(fs.readFileSync(path.join(dir,'package.json')));
  assert.equal(pkg.name, name);
  assert.equal(pkg.version, lock['node_modules/'+name].version);
  return dir;
}
for (const name of ['hono','zod','esbuild']) location(name);
assert(['linux','win32'].includes(process.platform) && process.arch === 'x64');
assert(!process.env.ESBUILD_BINARY_PATH, 'Do not override the native compiler');
const native = location('@esbuild/'+process.platform+'-x64');
const binary = path.join(native, process.platform === 'win32' ? 'esbuild.exe' : 'bin/esbuild');
assert(fs.lstatSync(binary).isFile() && fs.realpathSync.native(binary) === binary);
process.env.ESBUILD_BINARY_PATH = binary;
module.exports = {
  modules,
  tool(name) { assert.equal(name,'esbuild'); return require(location(name)); },
  isDependency(file) {
    const full = path.resolve(root, file);
    return ['hono','zod'].some(name => full.startsWith(path.join(modules, name) + path.sep));
  }
};
