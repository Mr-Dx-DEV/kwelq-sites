// Optional offline browser checks. Use an existing playwright-core and browser.
import {createRequire} from 'node:module';
import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {candidate} from '../apps/build.mjs';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const bundle=await candidate('store');
// The Worker keeps an answer for a minute, so each kind of page gets its own copy.
const worker=async tag=>(await import('data:text/javascript;base64,'+Buffer.from(bundle.get('index.js')).toString('base64')+'#'+tag)).default;
const app=await worker('closed'),welcoming=await worker('welcome');
const browser=await chromium.launch({executablePath:process.env.GAME_BROWSER, args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking']});
after(()=>browser.close());
// What the owner published, never the live answer. The welcome window is off, except in its own check.
let published={popup:{on:false}};
globalThis.fetch=async()=>Response.json({rev:1,data:published});
const local='http://127.0.0.1:8899';
async function fixture(t,path,{javaScriptEnabled=true,feed,reducedMotion,data={popup:{on:false}}}={}){
  const page=await browser.newPage({offline:true,javaScriptEnabled,reducedMotion,serviceWorkers:'block',viewport:{width:1366,height:820}});
  t.after(()=>page.close());
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(()=>assert.deepEqual(errors,[]));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.href==='https://requests.kwelq.com/public/reviews'&&feed)return route.fulfill({json:feed,headers:{'Access-Control-Allow-Origin':'*'}});
    if(url.origin!==local)return route.abort();
    const asset=bundle.get('assets'+url.pathname);
    if(asset)return route.fulfill({body:Buffer.from(asset),contentType:({js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'})[url.pathname.split('.').pop()]});
    published=data;
    const response=await (data.popup?app:welcoming).fetch(new Request('https://store.kwelq.com'+url.pathname+url.search),{},{});
    return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
  });
  await page.goto(local+path);
  return page;
}
// Placeholder text for this check only. Real reviews come from customers.
const example=n=>({site:'store',subject:'Example',display:'Example '+n,country:'bd',place:'Bangladesh',score:4,quote:'Placeholder text for a check.',reply:''});
test('reviews close the home page, move up, pause, and claim nothing when there are none',async t=>{
  const feed={open:true,total:12,average:4,reviews:Array.from({length:12},(_,i)=>example(i+1))};
  const page=await fixture(t,'/',{feed}),strip=page.locator('main > [data-reviews]:last-child');
  await strip.scrollIntoViewIfNeeded();
  assert.match(await strip.locator('.rv-total').textContent(),/4\.0 out of 5★★★★★from 12 reviews/);
  const at=()=>strip.locator('.rv-card').first().evaluate(n=>n.getBoundingClientRect().y);
  await page.mouse.move(0,0);
  const from=await at();await page.waitForTimeout(400);assert(await at()<from);
  await strip.getByRole('button',{name:'Pause moving reviews'}).click();
  const held=await at();await page.waitForTimeout(300);assert.equal(await at(),held);
  assert.equal(await strip.locator('.rv-card:visible').count(),12);
  // Two reviews are too few to move, and freelance ratings stay on the sites that offer those services.
  const few=await fixture(t,'/',{feed:{...feed,total:2,reviews:feed.reviews.slice(0,2)}});
  await few.locator('.rv-short').waitFor();
  assert.equal(await few.locator('[data-reviews] .rv-acts button:visible').count(),0);
  assert.equal(await few.locator('[data-reviews] a[href*="fiverr.com"]').count(),0);
  const calm=await fixture(t,'/',{feed,reducedMotion:'reduce'});
  await calm.locator('.rv-still').waitFor();
  const none=await fixture(t,'/',{feed:{open:true,total:0,average:null,reviews:[]}});
  await none.getByRole('link',{name:'Leave the first review'}).waitFor();
  assert.equal(await none.locator('.rv-card,.rv-total').count(),0);
  const paused=await fixture(t,'/',{feed:{open:false,total:0,average:null,reviews:[]}});
  await paused.waitForTimeout(300);assert.equal(await paused.locator('[data-reviews]').isVisible(),false);
});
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
test('the welcome window opens over the Store, closes, and stays closed for the visit',async t=>{
  const page=await fixture(t,'/',{data:{}}),box=page.locator('dialog.kp[open]');
  await box.getByRole('link',{name:'RedM'}).waitFor();
  assert.equal(await box.getByRole('timer').count(),0);
  await box.getByRole('button',{name:'Close'}).click();
  await page.locator('.kq-seek button').nth(1).click();
  await page.waitForSelector('.art-link[href="https://redm.kwelq.com/"]');
  await page.reload();await page.waitForTimeout(1800);
  assert.equal(await box.count(),0);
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
