// Copies the shared theme and one shop's own files into a folder that any static host can serve.
// Usage: node shops/build.mjs <output folder>   ->  <output folder>/fivem and <output folder>/redm
import {cpSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';

const here = import.meta.dirname, target = process.argv[2];
if (!target) throw Error('Give an output folder.');
const out = resolve(target);
if (existsSync(out)) throw Error('The output folder already exists.');
for (const shop of ['fivem', 'redm']) {
  cpSync(join(here, 'shared'), join(out, shop), {recursive: true});
  cpSync(join(here, shop), join(out, shop), {recursive: true});
}
