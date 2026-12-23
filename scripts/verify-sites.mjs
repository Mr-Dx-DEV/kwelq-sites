// Run from a clean checkout. Never supply release approvals or publish output.
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {assemble} from './assemble.mjs';
import {existsSync, readFileSync} from 'node:fs';
import {projects, preflight, sha} from '../pages.mjs';
import pins from './expected.json' with {type: 'json'};
import {candidate} from '../apps/build.mjs';
import labels from '../apps/region/labels.json' with {type:'json'};
import exchange from '../apps/region/rates.json' with {type:'json'};

preflight();
execFileSync(process.execPath,['scripts/portfolio-tests.mjs'],{stdio:'inherit'});
// Let the child validate its own compiler path without inheriting the parent's override.
execFileSync(process.execPath,['scripts/game-regressions.mjs'],{
  stdio:'inherit',env:{PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,KWELQ_TOOLS:process.env.KWELQ_TOOLS}
});
assert.equal(new Set(labels.languages).size,labels.languages.length);
for(const row of Object.values(labels.strings)){
  assert.equal(row.length,labels.languages.length);
  assert(row.every(value=>typeof value==='string'&&value.trim()));
}
assert.equal(exchange.rates.USD,1);
assert(exchange.rates.BDT>0&&exchange.rates.EUR>0);
for(const [code,value] of Object.entries(exchange.rates)){
  assert(/^[A-Z]{3}$/.test(code)&&Number.isFinite(value)&&value>0);
}
const ids = Object.keys(projects).sort();
assert.deepEqual(ids, ['kwelq-agency', 'kwelq-docs', 'kwelq-store', 'kwelq-support']);
for (const id of ids) {
  const denied = spawnSync(process.execPath, ['scripts/release.mjs', id], {
    encoding: 'utf8', env: {PATH: process.env.PATH, SystemRoot: process.env.SystemRoot}
  });
  assert.equal(denied.status, 1);
  assert.match(denied.stderr, /AssertionError.*Production build required/);
  assert(!existsSync('out'));
}

execFileSync(process.execPath, ['pages.mjs'], {stdio: 'inherit'});
for (const id of ids) {
  const origin = 'https://' + projects[id];
  const {default: closed} = await import('../out/' + id + '/public/_worker.js');
  const unavailable = await closed.fetch(new Request(origin));
  assert.equal(unavailable.status, 503);
  assert.equal(unavailable.headers.get('cache-control'), 'no-store');
  assert.equal(await unavailable.text(), '');

  const bundle = await candidate(id.slice(6));
  const names = Object.keys(pins[id]).filter(name => !name.startsWith('_')).sort();
  assert.deepEqual([...bundle.keys()].filter(n => n.startsWith('assets/')).sort(),
    names.map(name => 'assets/' + name));
  for (const name of names) assert.equal(sha(bundle.get('assets/' + name)), pins[id][name], name);

  const files = assemble(bundle, origin, readFileSync('scripts/adapter.template','utf8'));
  assert.deepEqual(Object.keys(files).sort(), Object.keys(pins[id]).sort());
  for(const [name, data] of Object.entries(files))assert.equal(sha(data),pins[id][name],id+' '+name);
  const code = Buffer.from(files['_worker.js']).toString('base64');
  const {default: app} = await import('data:text/javascript;base64,' + code);
  const run = (path, method = 'GET') =>
    app.fetch(new Request(new URL(path, origin), {method}), {}, {});
  assert.equal((await run('https://' + id + '.pages.dev/')).status, 404);
  assert.equal((await run('https://preview.' + id + '.pages.dev/site.css')).status, 404);
  assert.equal((await run('/admin')).status, 404);
  assert.equal((await run('/', 'POST')).status, 405);
  // Exercise the packaged Worker with the same UTF-8 bytes Pages will serve.
  for (const name of names) {
    const asset = new Request(origin + '/' + name);
    const bytes = Buffer.from(files[name]);
    const serve = data => app.fetch(asset, {ASSETS:{fetch:async input=>{
      assert.equal(input.url, asset.url);
      return new Response(data);
    }}}, {});
    const response = await serve(bytes);
    assert.equal(response.status, 200, id + '/' + name);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
    assert(bytes.length > 0);
    assert.equal((await serve(bytes.subarray(1))).status, 503);
    const changed = Buffer.from(bytes);
    changed[0] ^= 1;
    assert.equal((await serve(changed)).status, 503);
  }
  // Simulate switching back to the closed Worker while the previous assets still exist.
  // This only verifies routing in the package. Hosted rollback needs its own rehearsal.
  for(const path of ['/','/sitemap.xml','/robots.txt','/admin',...names.map(name=>'/'+name)]){
    const response=await closed.fetch(new Request(origin+path),{
      ASSETS:{fetch:()=>assert.fail('Closed Worker accessed an old asset')}
    },{});
    assert.equal(response.status,503,path);
    assert.equal(response.headers.get('cache-control'),'no-store');
    assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
    assert.equal(await response.text(),'');
  }
  const map = await run('/sitemap.xml');
  assert.equal(map.status, 200);
  const urls = [...(await map.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m => m[1].replaceAll('&amp;', '&'));
  assert(urls.includes(origin + '/'));
  const key=id.slice(6);
  assert.equal(urls.length, {agency:21,store:13,docs:11,support:8}[key]);
  const campaign=await run('/?utm_source=test&utm_campaign=launch&gclid=abc');
  assert.equal(campaign.status,302);
  assert.equal(campaign.headers.get('location'),origin+'/');
  assert.match(await (await run('/robots.txt')).text(),/Allow: \/\nDisallow: \/admin/);
  // Referral tags and unknown parameters must never cost a visit. Known filters survive.
  for(const tag of ['srsltid=x','gbraid=x','ref=a&ref=b','utm_id='+'x'.repeat(1600)]){
    const visit=await run('/?'+tag);
    assert.equal(visit.status,302,tag);
    assert.equal(visit.headers.get('location'),origin+'/');
  }
  const inner={agency:'/services',store:'/store',docs:'/installation',support:'/faq'}[key];
  const slash=await run(inner+'/');
  assert.equal(slash.status,301);
  assert.equal(slash.headers.get('location'),origin+inner);
  const both=await run(inner+'/?ref=x');
  assert.equal(both.status,302);
  assert.equal(both.headers.get('location'),origin+inner);
  const foreign=await run(origin+'//example.com/');
  assert.equal(new URL(foreign.headers.get('location')).origin,origin);
  // Versioned links may be stored. Pages and mismatched versions may not.
  const front=await run('/');
  assert.equal(front.headers.get('cache-control'),'no-store');
  const markup=await front.text();
  const cached=async path=>(await app.fetch(new Request(origin+path),{ASSETS:{fetch:async input=>
    new Response(files[new URL(input.url).pathname.slice(1)])}},{})).headers.get('cache-control');
  for(const name of ['appearance.js','site.css','site.js','preview-'+key+'.jpg']){
    const href='/'+name+'?v='+pins[id][name].slice(0,12);
    assert(markup.includes(href),href);
    assert.equal(await cached(href),'public, max-age=31536000, immutable');
    assert.equal(await cached('/'+name+'?v=000000000000'),'no-store');
    assert.equal(await cached('/'+name),'no-cache');
  }
  assert.equal(await cached('/dm.woff2'),'public, max-age=2592000');
  const excluded={agency:'/quote',store:'/games/fivem/status',docs:'/search?q=install',support:'/contact'}[key];
  assert(!urls.includes(origin+excluded));
  const page=await run(excluded);
  assert.equal(page.status,200);
  assert.match(page.headers.get('x-robots-tag'),/noindex/);
  if(key==='store'){
    const filtered=await run('/games/redm/store/?framework=vorp&ref=x&category=scripts');
    assert.equal(filtered.headers.get('location'),origin+'/games/redm/store?framework=vorp&category=scripts');
    const catalogue=await (await run('/store?game=fivem&category=scripts')).text();
    assert(catalogue.includes('/games/fivem/store?category=scripts'));
    const registry=(await import('../apps/store/games.json',{with:{type:'json'}})).default;
    assert.equal(Object.keys(registry).length,9);
    assert.equal(new Set(Object.values(registry).flatMap(g=>g.hosts)).size,10);
    for(const [id,g] of Object.entries(registry)){
      const base='/games/'+id;
      for(const part of ['','/services','/servers','/store','/free','/guides','/support','/status']){
        const res=await run(base+part);
        assert.equal(res.status,200,base+part);
        const html=await res.text();
        assert(html.includes('gw-'+g.theme)&&html.includes('data-game="'+id+'"'));
        assert(!html.includes('enquiry#games'));
      }
      for(const alias of ['/game/'+id,'/free/'+id,base+'/',...(id==='fivem'?['/game/5m','/games/5m']:[])]){
        const res=await run(alias);
        assert.equal(res.status,301);
        assert.equal(new URL(res.headers.get('location'),origin).pathname,base);
      }
    }
    for(const path of ['/games/unknown','/games/fivem/unknown'])assert.equal((await run(path)).status,404);
    for(const path of ['/games/redm?framework=qbcore','/games/redm?game=fivem','/games/fivem?framework=vorp','/store?game=redm&framework=qbox','/games/fivem?game=fivem&game=redm'])assert.equal((await run(path)).status,400);
    assert.equal((await run('/games/redm/store?framework=vorp&category=scripts')).status,200);
    assert(catalogue.includes('Checkout and downloads are closed.'));
    const redirect=await run('/free/fivem');
    assert.equal(redirect.status,301);
    assert.equal(new URL(redirect.headers.get('location'),origin).pathname,'/games/fivem');
    assert(urls.includes(origin+'/tools/load-order'));
  }
  if(key==='agency'){
    const budgets={
      'finish-ai-project':[50000],'bug-fixing':[6000,20000],cloud:[20000],
      automation:[30000],maintenance:[15000,28000,45000]
    };
    for(const [service,amounts] of Object.entries(budgets)){
      const html=await (await run('/services/'+service)).text();
      assert.deepEqual([...html.matchAll(/data-usd-cents="(\d+)"/g)].map(m=>Number(m[1])),amounts);
      assert(html.includes('enquiry#'+service));
      if(service==='maintenance'){
        for(const plan of ['care','care-plus','managed'])assert(html.includes('enquiry#maintenance/'+plan+'"'));
      }
    }
    const portfolio=await (await run('/portfolio')).text();
    for(const id of ['recovery','restart','retry'])assert(portfolio.includes('id="'+id+'"'));
  }
  if(key==='docs'||key==='support'){
    const search=await run('/search?q=setup&utm_medium=link');
    assert.equal(search.headers.get('location'),origin+'/search?q=setup');
    assert.equal((await run('/search/?q=setup')).headers.get('location'),origin+'/search?q=setup');
  }
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    const response = await run(url);
    assert.equal(response.status, 200, url);
    assert.equal(response.headers.get('x-robots-tag'), 'index, follow');
    assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    const html = await response.text();
    assert.match(html,/<html lang="en">/);
    assert.equal(html.match(/class="region-toggle"/g)?.length,1);
    assert(html.includes('id="region-language"')&&html.includes('id="region-currency"'));
    assert(!html.includes('translate.google.com/translate'));
    assert.match(html, /<title>/i);
    assert(html.includes('name="robots" content="index,follow"'));
    if(url===origin+'/')assert(html.includes('data-reviews'));
    assert(!/type=["']password|action=["']https?:|checkout\.stripe\.com|buy\.tebex\.io/i.test(html), url);
  }
  console.log(id, urls.length, 'pages and', names.length, 'assets verified');
}
