// Optional offline browser checks. Use an existing playwright-core and browser.
import {createRequire} from 'node:module';
import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {candidate} from '../apps/build.mjs';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const bundle=await candidate('store');
const {default:app}=await import('data:text/javascript;base64,'+Buffer.from(bundle.get('index.js')).toString('base64'));
const browser=await chromium.launch({executablePath:process.env.GAME_BROWSER, args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking']});
after(()=>browser.close());
const local='http://127.0.0.1:8899';
async function fixture(t,path,{javaScriptEnabled=true}={}){
  const page=await browser.newPage({offline:true,javaScriptEnabled,serviceWorkers:'block',viewport:{width:1366,height:820}});
  t.after(()=>page.close());
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(()=>assert.deepEqual(errors,[]));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==local)return route.abort();
    const asset=bundle.get('assets'+url.pathname);
    if(asset)return route.fulfill({body:Buffer.from(asset),contentType:({js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'})[url.pathname.split('.').pop()]});
    const response=await app.fetch(new Request('https://store.kwelq.com'+url.pathname+url.search),{},{});
    return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
  });
  await page.goto(local+path);
  return page;
}
test('hovering artwork freezes rotation and manual navigation still works',async t=>{
  const page=await fixture(t,'/');
  const cover=page.locator('.art-link'), play=page.locator('.kq-play');
  await cover.hover({position:{x:100,y:100}});
  assert.equal(await play.getAttribute('aria-pressed'),'true');
  await page.locator('.kq-seek button').nth(1).click();
  await page.waitForSelector('.art-link[href="https://redm.kwelq.com/"]');
  await page.locator('.kq-seek button').nth(6).click();
  await cover.waitFor({state:'hidden'});
  await page.locator('.poster-label .soon:visible').waitFor();
  await page.locator('.kq-seek button').nth(0).click();
  await page.waitForSelector('.art-link[href="https://fivem.kwelq.com/"]');
  await play.click();
  assert.equal(await play.getAttribute('aria-pressed'),'false');
});
test('open game tiles lead to their site, upcoming ones nowhere, and the filter still finds it',async t=>{
  const page=await fixture(t,'/');
  const tiles=page.locator('#games a[data-game]');
  const links=await tiles.evaluateAll(all=>all.map(a=>[a.dataset.game,a.href,a.textContent.includes('Upcoming')]));
  assert.equal(links.length,9);
  for(const [id,href,soon] of links){
    const open=['fivem','redm','minecraft'].includes(id);
    assert.equal(href,open?'https://'+id+'.kwelq.com/':'',id);
    assert.equal(soon,!open,id);
  }
  await page.locator('.n3-filter input').fill('blueprints');
  assert.equal(await page.locator('#games a[data-game]:visible').count(),1);
});
for(const javaScriptEnabled of [true,false])test('the catalogue filter works '+(javaScriptEnabled?'with':'without')+' scripts',async t=>{
  const page=await fixture(t,'/store?game=fivem',{javaScriptEnabled});
  await page.selectOption('.market-tools select[name=game]','redm');
  await page.locator('.market-tools button[type=submit]').click();
  await page.waitForURL(url=>url.searchParams.get('game')==='redm');
  await page.locator('.market-topic a[href="https://redm.kwelq.com/horses"]').waitFor();
});
