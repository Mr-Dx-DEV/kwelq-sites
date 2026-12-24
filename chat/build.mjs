// node chat/build.mjs                 writes chat/dist/facts.json for the Worker
// node chat/build.mjs <shop folder>   adds a chat that runs in the page to a shop preview, with a sample code
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import tools from '../scripts/tools.cjs';
import {facts} from './facts.mjs';

process.chdir(join(import.meta.dirname, '..'));
const all = await facts(), target = process.argv[2];
if (!target) {
  mkdirSync('chat/dist', {recursive: true});
  writeFileSync('chat/dist/facts.json', JSON.stringify(all));
  console.log(Object.entries(all).map(([id, s]) => id + ' ' + (s.rows.length + s.extra.length)).join(', ') + ' facts');
} else {
  const page = join(target, 'index.html'), id = /id"?: ?['"](\w+)/.exec(readFileSync(join(target, 'js/data.js'), 'utf8'))[1];
  const code = "import {answer,checkCodes,codes,wantsCode,isPrivate} from './chat/answer.mjs';const site=" + JSON.stringify(all[id]) + ";window.KWELQ_CHAT=async(q)=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(350);const sample=window.CHAT_SAMPLE?{coupons:[{code:'SAMPLE10',text:'Sample: 10% off scripts',ends:null}]}:{coupons:[]};return !isPrivate(q.text)&&wantsCode(q.text)?codes(q.text,checkCodes(sample)):answer(site,q.text)};";
  const built = await tools.tool('esbuild').build({stdin: {contents: code, resolveDir: process.cwd()}, bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8'});
  writeFileSync(join(target, 'js/chat-local.js'), built.outputFiles[0].contents);
  writeFileSync(page, readFileSync(page, 'utf8').replace('<script src="js/chat.js">', '<script src="js/chat-local.js"></script>\n<script src="js/chat.js">'));
}
