import assert from 'node:assert/strict';
import {test} from 'node:test';
import {candidate} from '../apps/build.mjs';

const bundle=await candidate('store');
const {default:app}=await import('data:text/javascript;base64,'+Buffer.from(bundle.get('index.js')).toString('base64'));
const origin='https://store.kwelq.com';
const get=path=>app.fetch(new Request(origin+path),{},{});
async function page(path){
  const response=await get(path);
  assert.equal(response.status,200,path);
  return response.text();
}
function hasLink(html,href,label){
  const links=[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)];
  assert(links.some(([,url,text])=>url.replaceAll('&amp;','&')===href&&text.startsWith(label)),label+' -> '+href);
}

test('RV-01 game actions start closed while case tracking stays usable',async()=>{
  for(const path of ['/games/fivem','/games/redm/store','/games/minecraft/support','/games/ark/free','/games/rust/status']){
    const html=await page(path);
    assert(!html.includes('href="https://requests.kwelq.com/games/'),path);
    assert(html.includes('aria-disabled="true"'),path);
    assert(html.includes('href="https://requests.kwelq.com/case"'),path);
  }
});

test('RV-02 follow legacy redirects to a compatible game and category',async()=>{
  for(const [path,target] of [
    ['/shop?game=redm&category=scripts','/games/redm/store?category=scripts'],
    ['/category.html?c=script&game=redm&framework=vorp','/games/redm/store?category=scripts&framework=vorp'],
    ['/shop.html?game=rust&category=maps','/games/rust/store?category=mlos-maps'],
    ['/shop?category=vehicle&game=redm','/games/redm/vehicles'],
    ['/shop?category=scripts&game=all','/store?category=scripts'],
    ['/shop?game=all&category=worlds','/store?category=worlds'],
    ['/category?c=worlds','/store?category=worlds'],
    ['/category?c=vehicle','/c/vehicles']
  ]){
    const r=await get(path);
    assert.equal(r.status,301,path);
    assert.equal(r.headers.get('location'),target);
    const html=await page(target);
    assert(!html.includes('No matching resources'),target);
  }
});
test('RV-02 reject incompatible legacy filters before permanent redirection',async()=>{
  for(const path of ['/shop?category=scripts&game=redm&framework=qbox','/category?game=rust&c=scripts',
    '/shop?game=redm&category=scripts&c=maps','/shop?game=redm&category=scripts&q=a&search=b']){
    assert.equal((await get(path)).status,400,path);
  }
});

test('RV-03 retired RedM categories explain the change and offer valid RedM choices',async()=>{
  for(const slug of ['props','vehicles','clothing']){
    const html=await page('/games/redm/'+slug);
    assert(html.includes('no longer listed separately'),slug);
    assert(html.includes('id="category-wagons"'),slug);
    assert(!html.includes('No matching resources'),slug);
  }
  assert((await page('/games/redm/horses')).includes('id="category-horses"'));
  assert.equal((await get('/games/redm/unknown')).status,404);
});

test('RV-04 generic and game-scoped support links use the correct destinations',async()=>{
  for(const path of ['/','/store','/tools/launch-checklist']){
    const html=await page(path);
    hasLink(html,'https://support.kwelq.com/','Support ↗');
    hasLink(html,'https://requests.kwelq.com/ticket','Open a ticket');
  }
  for(const [path,id] of [['/c/scripts','fivem'],['/games/redm/store','redm']]){
    const html=await page(path);
    for(const label of ['Support ↗','Open a ticket'])hasLink(html,'/games/'+id+'/support',label);
  }
});

test('RV-05 compatible setup survives catalogue, services and in-game navigation',async()=>{
  const html=await page('/store?game=fivem&framework=qbcore&category=scripts');
  assert.match(html,/name="framework" value="qbcore"/);
  assert((await page('/games/fivem/guides?framework=qbcore')).includes('#from-fivem?framework=qbcore'));
  hasLink(html,'/games/fivem/services?framework=qbcore','Find game services');
  hasLink(html,'/games/fivem/store?category=scripts&framework=qbcore','Request a product');
  hasLink(html,'/games/fivem?framework=qbcore#category-scripts','FiveM');
  const service=await page('/games/fivem/services?framework=qbcore');
  assert(service.includes('#setup-qbcore'));
  hasLink(service,'/games/fivem/servers?framework=qbcore','Server packages');
  hasLink(service,'/games/fivem/support?framework=qbcore','Open a ticket');
  hasLink(service,'/games/redm','RedM');
  assert((await page('/games/redm/services?framework=vorp')).includes('#setup-vorp'));
  for(const path of ['/games/redm/services?framework=qbcore','/games/fivem/support?framework=vorp','/games/fivem/services?q=test']){
    assert.equal((await get(path)).status,400,path);
  }
});

test('RV-05 selected setup remains in the filter form even with only generic choices',async()=>{
  const html=await page('/games/valheim/store?framework=other');
  assert(html.includes('name="framework"'));
  assert(html.includes('value="other" selected'));
  hasLink(html,'/games/valheim/store','Reset');
});
