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
async function fixture(t,path,reply,{clock=false,javaScriptEnabled=true}={}){
  const page=await browser.newPage({offline:true,javaScriptEnabled,serviceWorkers:'block',viewport:{width:1366,height:820}});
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
  if(clock)await page.clock.install();
  await page.goto(local+path);
  return page;
}
const live='a[href^="https://requests.kwelq.com/games/"]';
test('RV-01 revoke when hidden and recheck a paused game on return',async t=>{
  const page=await fixture(t,'/games/fivem',config);
  await page.locator(live).first().waitFor();
  await page.route('https://requests.kwelq.com/public/store',route=>route.fulfill({
    json:{games:{fivem:{...config,open:false,products:false,help:false}}},
    headers:{'access-control-allow-origin':'*'}
  }));
  const hidden=value=>page.evaluate(flag=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:flag});
    document.dispatchEvent(new Event('visibilitychange'));
  },value);
  await hidden(true);
  assert.equal(await page.locator(live).count(),0);
  await hidden(false);
  await page.locator('a[data-request]').filter({hasText:'paused'}).first().waitFor();
  assert.equal(await page.locator(live).count(),0);
});
test('RV-01 expire an open decision even when the next feed is offline',async t=>{
  const page=await fixture(t,'/games/fivem',config,{clock:true});
  await page.locator(live).first().waitFor();
  await page.route('https://requests.kwelq.com/public/store',route=>route.abort());
  await page.clock.fastForward(61000);
  assert.equal(await page.locator(live).count(),0);
});
test('RV-05 changing games without scripts never submits an incompatible setup',async t=>{
  const page=await fixture(t,'/store?game=fivem&framework=qbcore',config,{javaScriptEnabled:false});
  await page.selectOption('.market-tools select[name=game]','redm');
  await page.locator('.market-tools button[type=submit]').click();
  await page.waitForURL(url=>url.searchParams.get('game')==='redm');
  assert.equal(new URL(page.url()).searchParams.get('framework'),null);
  await page.locator('.market-tools').waitFor();
});
test('RV-05 catalogue resubmission keeps the setup until the game changes',async t=>{
  const page=await fixture(t,'/store?game=fivem&framework=qbcore',config);
  const submit=async()=>{await page.locator('.market-tools button[type=submit]').click();await page.waitForLoadState('load')};
  await submit();
  assert.equal(new URL(page.url()).searchParams.get('framework'),'qbcore');
  await page.selectOption('.market-tools select[name=game]','redm');
  await submit();
  assert.equal(new URL(page.url()).searchParams.get('framework'),null);
  assert.equal(new URL(page.url()).searchParams.get('game'),'redm');
});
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
