import tools from '../scripts/tools.cjs';
const {build}=tools.tool('esbuild');
import {readFileSync} from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { assets, targets, safe, screen, sha } from './asset-policy.mjs';

export const root=fileURLToPath(new URL('../',import.meta.url));
const shared=['apps/public-media.mjs','apps/identity.ts','apps/hosts.mjs','apps/site.ts','apps/live.ts','apps/ui.ts','apps/escape.ts',...targets.slice(0,4).map(n=>'apps/'+n+'/app.json')];
const visual=(...modules)=>modules.map(name=>'kwelq-visual/'+name+'.mjs');
const perSite={
  agency:['apps/agency/notes.ts','apps/agency/offers.ts','apps/agency/gigs.ts','apps/services.json','apps/agency/enquiry.ts','apps/providers.ts','apps/agency/art.ts','apps/forms.ts','apps/sections.ts','apps/review-panel.mjs',...visual('developers','ribbons','contact','services')],
  support:['apps/forms.ts'],
  docs:visual('guides'),
  store:['apps/store/games.json','apps/store/gamesites.mjs','apps/services.json','apps/store/art.mjs','apps/store/catalogue.ts','apps/store/records.ts','apps/sections.ts','apps/review-panel.mjs',...visual('developers','categories','showcase','terrain')],
};
const entry=id=>'apps/'+id+(['store','docs'].includes(id)?'/public.ts':'/index.ts');
export function workerInputs(id){
  if(!targets.includes(id)) throw Error('Unknown app');
  return new Set([...shared,entry(id),...perSite[id]]);
}
export async function candidate(id){
  const allowed=workerInputs(id);
  const files=assets(id);
  // Styles and scripts change between releases at the same path. Version their links.
  const versions=Object.fromEntries([...files].filter(([name])=>/\.(?:js|css|jpg)$/.test(name))
    .map(([name,data])=>[name.replace('assets/','/'),sha(data).slice(0,12)]));

  // Catalogue, private drafts and old resource renderers are outside this graph.
  const result=await build({entryPoints:[entry(id)],nodePaths:[tools.modules],
    bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,metafile:true,write:false,
    define:{KQ_ASSET_VERSIONS:JSON.stringify(versions)}});
  for(const input of Object.keys(result.metafile.inputs)){
    const path=input.replace(/ with \{ type: 'json' \}$/,'');
    if(tools.isDependency(path)||path==='<define:KQ_ASSET_VERSIONS>') continue;
    if(!allowed.has(path)) throw Error('Unexpected input '+path);
    safe(path);
  }
  safe('THIRD-PARTY-NOTICES.txt');
  const notices=readFileSync('THIRD-PARTY-NOTICES.txt');
  if(sha(notices)!=='1a7d879136e795540de7ad7d2c774a7c2b4e9f705eba529f6f6e39756991da9e')throw Error('Incorrect dependency notices');
  const code='/*!\n'+notices.toString('utf8')+'\n*/\n'+result.outputFiles[0].text;
  screen(code,id);
  for(const [name,content] of [['index.js',code],...files]){
    if(/\.(?:js|css)$/.test(name)&&/employment|backitems|lb phone|hero-city\.jpg|\/portfolio\/employment|syntheticInbox|TEST DATA/i.test(String(content)))
      throw Error('Held content in '+id+'/'+name);
  }
  files.set('index.js',code);
  const hashes=Object.fromEntries([...files].map(([name,data])=>[name,sha(data)]));
  files.set('sha256.json',JSON.stringify(hashes,null,2)+'\n');
  return files;
}
