import assert from 'node:assert/strict';
import {test} from 'node:test';
import {candidate} from '../apps/build.mjs';

const bundle=await candidate('store');
const {default:app}=await import('data:text/javascript;base64,'+Buffer.from(bundle.get('index.js')).toString('base64'));
const origin='https://store.kwelq.com';
const get=path=>app.fetch(new Request(origin+path),{},{});
async function leadsTo(path,target,status=302){
  const r=await get(path);
  assert.equal(r.status,status,path);
  assert.equal(r.headers.get('location'),target,path);
}

test('old game sections open the matching page of the game site',async()=>{
  for(const id of ['fivem','redm','minecraft']){
    const site='https://'+id+'.kwelq.com';
    for(const [view,page] of [['','/'],['/store','/products'],['/services','/custom-work'],['/free','/free'],['/guides','/guidelines'],['/support','/support'],['/status','/track']])
      await leadsTo('/games/'+id+view,site+page);
    await leadsTo('/free/'+id,site+'/free');
  }
  await leadsTo('/games/fivem/servers','https://fivem.kwelq.com/server-packs');
  await leadsTo('/games/minecraft/servers','https://minecraft.kwelq.com/custom-work');
  for(const id of ['terraria','valheim','luanti','rust','ark','factorio']){
    for(const path of ['/games/'+id,'/game/'+id,'/free/'+id,'/games/'+id+'/store','/games/'+id+'/support','/games/'+id+'/status','/shop?game='+id,'/store?game='+id])
      await leadsTo(path,'/#games');
  }
  for(const alias of ['/games/5m','/game/5m'])await leadsTo(alias,'https://fivem.kwelq.com/');
});

test('old categories, filters and tools keep their meaning',async()=>{
  for(const [path,target] of [
    ['/c/scripts','https://fivem.kwelq.com/scripts'],
    ['/c/mlos-maps','https://fivem.kwelq.com/maps'],
    ['/c/props','https://fivem.kwelq.com/products'],
    ['/server-packs','https://fivem.kwelq.com/server-packs'],
    ['/free-resources','https://fivem.kwelq.com/free'],
    ['/games/redm/horses','https://redm.kwelq.com/horses'],
    ['/games/redm/clothing','https://redm.kwelq.com/outfits'],
    ['/games/redm/store?category=scripts&framework=vorp','https://redm.kwelq.com/scripts'],
    ['/games/rust/store?category=mlos-maps','/#games'],
    ['/shop?game=redm&category=scripts','https://redm.kwelq.com/scripts'],
    ['/shop.html?game=rust&category=maps','/#games'],
    ['/shop?category=blueprints','/#games'],
    ['/store?category=blueprints','/#games'],
    ['/shop.html?game=redm&category=maps','https://redm.kwelq.com/maps'],
    ['/category?c=vehicle','https://fivem.kwelq.com/vehicles'],
    ['/tools/load-order','https://fivem.kwelq.com/tools/load-order'],
    ['/tools/launch-checklist','https://fivem.kwelq.com/tools/launch-checklist']
  ])await leadsTo(path,target);
  await leadsTo('/shop?game=all&category=worlds','/store?category=worlds',301);
  await leadsTo('/category?c=worlds','/store?category=worlds',301);
});

test('unknown addresses are not sent anywhere',async()=>{
  for(const path of ['/games/unknown','/games/fivem/unknown','/games/minecraft/horses','/games/rust/unknown','/c/unknown','/game/redm/store','/games/fivem/store/x','/games/constructor'])
    assert.equal((await get(path)).status,404,path);
  assert.equal((await get('/shop?category=scripts&c=maps')).status,400);
});

test('the Store links to game sites and offers no request for a product',async()=>{
  for(const path of ['/','/store','/store?game=redm&category=scripts']){
    const html=await (await get(path)).text();
    assert(html.includes('href="https://redm.kwelq.com/'),path);
    assert(!/href="\/(?:games|c|tools)\//.test(html),path);
    assert(!/requests\.kwelq\.com\/(?:games|order)/.test(html),path);
    assert(html.includes('href="https://requests.kwelq.com/case"'),path);
  }
});

test('upcoming games are shown and marked, but lead nowhere',async()=>{
  const home=await (await get('/')).text(),list=await (await get('/store')).text();
  for(const id of ['terraria','valheim','luanti','rust','ark','factorio']){
    assert(home.includes('<a class="upcoming" data-game="'+id+'"'),id);
    assert(!(home+list).includes('https://'+id+'.kwelq.com'),id);
    assert(!list.includes('value="'+id+'"'),id);
  }
  assert.equal(home.match(/<span>Upcoming<\/span>/g).length,6);
});
