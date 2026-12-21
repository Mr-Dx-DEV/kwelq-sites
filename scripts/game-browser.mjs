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
const config={hero:'Example',question:'Version?',open:true,products:true,help:true,motion:false};
const local='http://127.0.0.1:8899';
async function fixture(t,path,reply){
  const page=await browser.newPage({offline:true,serviceWorkers:'block',viewport:{width:1366,height:820}});
  t.after(()=>page.close());
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(()=>assert.deepEqual(errors,[]));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.href==='https://requests.kwelq.com/public/store'){
      const data=await reply;
      if(data===null)return route.abort();
      return route.fulfill({json:{games:{fivem:data},entries:[],reviews:[]},headers:{'access-control-allow-origin':'*'}});
    }
    if(url.origin!==local)return route.abort();
    const asset=bundle.get('assets'+url.pathname);
    if(asset)return route.fulfill({body:Buffer.from(asset),contentType:({js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'})[url.pathname.split('.').pop()]});
    const response=await app.fetch(new Request('https://store.kwelq.com'+url.pathname+url.search),{},{});
    return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
  });
  await page.goto(local+path);
  return page;
}
const live='a[href^="https://requests.kwelq.com/games/"]';
for(const [name,reply] of [['offline',null],['missing',undefined],['invalid',{...config,help:'false'}],['paused',{...config,open:false,products:false,help:false}]]){
  test('RV-01 no active game links when '+name,async t=>{
    const page=await fixture(t,'/games/fivem',reply);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator(live).count(),0);
    assert(await page.locator('a[href="https://requests.kwelq.com/case"]').count()>0);
  });
}
test('RV-01 only confirmed actions become available with their original setup',async t=>{
  const {promise,resolve}=Promise.withResolvers();
  const page=await fixture(t,'/games/fivem?framework=qbcore',promise);
  const initial=await page.locator(live).count();
  resolve({...config,products:false,help:false});
  assert.equal(initial,0);
  await page.locator('a[href="https://requests.kwelq.com/games/fivem/service/build#setup-qbcore"]').first().waitFor();
  assert.equal(await page.locator(live+':not([href*="/service/"])').count(),0);
});
test('RV-06 hovering artwork freezes rotation and manual navigation still works',async t=>{
  const page=await fixture(t,'/',config);
  const cover=page.locator('.art-link'), play=page.locator('.kq-play');
  await cover.hover({position:{x:100,y:100}});
  assert.equal(await play.getAttribute('aria-pressed'),'true');
  await page.locator('.kq-seek button').nth(1).click();
  await page.waitForSelector('.art-link[href$="/games/redm"]');
  await play.click();
  assert.equal(await play.getAttribute('aria-pressed'),'false');
});

test('RV-01 restoring a page cannot reuse a previous availability decision',async t=>{
  const page=await fixture(t,'/games/fivem/store?framework=esx',{...config,open:false});
  await page.locator('a[href="https://requests.kwelq.com/games/fivem/product/scripts#setup-esx"]').waitFor();
  assert.equal(await page.locator(live+'[href*="/service/"]').count(),0);
  assert.equal(await page.locator(live+'[href*="/support/order"]').count(),1);
  await page.route('https://requests.kwelq.com/public/store',route=>route.abort());
  await page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
  });
  assert.equal(await page.locator(live).count(),0);
});
