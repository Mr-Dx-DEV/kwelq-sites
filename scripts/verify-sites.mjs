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
  // The website editor's answers come from Control. None is published here, so the pages must be as built.
  let published=null;
  globalThis.fetch=async url=>{
    assert.equal(String(url),'https://requests.kwelq.com/content/'+id.slice(6));
    if(published instanceof Error)throw published;
    return Response.json({rev:1,data:published});
  };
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
  assert.equal(urls.length, {agency:21,store:2,docs:11,support:8}[key]);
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
  const excluded={agency:'/quote',store:'/store?game=fivem',docs:'/search?q=install',support:'/contact'}[key];
  assert(!urls.includes(origin+excluded));
  const page=await run(excluded);
  assert.equal(page.status,200);
  assert.match(page.headers.get('x-robots-tag'),/noindex/);
  if(key==='store'){
    // Old game addresses lead to the game's own site, or to the list while the game is upcoming.
    const registry=(await import('../apps/store/games.json',{with:{type:'json'}})).default;
    assert.equal(Object.keys(registry).length,9);
    assert.equal(new Set(Object.values(registry).flatMap(g=>g.hosts)).size,10);
    for(const id of Object.keys(registry)){
      const open=['fivem','redm','minecraft'].includes(id),site='https://'+id+'.kwelq.com/';
      assert(markup.includes((open?'href="'+site+'"':'class="upcoming"')+' data-game="'+id+'"'));
      for(const path of ['/games/'+id,'/game/'+id]){
        const res=await run(path);
        assert.equal(res.status,302,path);
        assert.equal(res.headers.get('location'),open?site:'/#games');
      }
    }
    assert(!/href="\/(?:games|c|tools)\//.test(markup));
    for(const path of ['/games/unknown','/games/fivem/unknown'])assert.equal((await run(path)).status,404);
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
    assert.match(response.headers.get('content-security-policy'), /frame-ancestors https:\/\/admin\.kwelq\.com;?/);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    const html = await response.text();
    assert(html.includes('<html lang="en" data-place="'+key+'">'));
    assert.equal(html.match(/class="region-toggle"/g)?.length,1);
    assert(html.includes('id="region-language"')&&html.includes('id="region-currency"'));
    assert(!html.includes('translate.google.com/translate'));
    assert.match(html, /<title>/i);
    assert(html.includes('name="robots" content="index,follow"'));
    if(url===origin+'/')assert(html.includes('data-reviews'));
    assert(!/type=["']password|action=["']https?:|checkout\.stripe\.com|buy\.tebex\.io/i.test(html), url);
  }
  // Published words, pictures and the notice are in the page itself. Each import is a fresh Worker.
  const fresh=async(tag,data,headers={})=>{
    published=data;
    const {default:worker}=await import('data:text/javascript;base64,'+code+'#'+tag);
    return (await worker.fetch(new Request(origin+'/',{headers}),{},{})).text();
  };
  const words=/<h1\b[^>]*>\s*([^<]*[a-z][^<]*)/i.exec(markup)[1].trim();
  const picture=/<img\b[^>]*\ssrc="([^"]+)"/.exec(markup)?.[1].split('?')[0].replace(/^\//,'');
  const photo='https://requests.kwelq.com/pictures/11111111-1111-4111-8111-111111111111';
  const change={texts:[[words,'New <words> & "more"']],images:picture?[[picture,photo]]:[],notice:{on:true,text:'Closed on Friday',link:'/faq',look:'info'},popup:{on:true,title:'"><script>'}};
  const edited=await fresh('edited',change);
  assert(edited.includes('data-live="1"')&&edited.includes('New &lt;words&gt; &amp; &quot;more&quot;'),id);
  assert(edited.includes('<a href="/faq">Closed on Friday</a></div><header'));
  assert(edited.includes('data-popup="{&quot;on&quot;:true,&quot;title&quot;:&quot;\\&quot;&gt;&lt;script&gt;&quot;}"'));
  if(picture)assert(edited.includes(' src="'+photo+'"'));
  assert(!(await fresh('hidden',{texts:[[words,'']]})).slice(markup.indexOf('<body')).includes('>'+words+'<'));
  const unsafe=await fresh('unsafe',{texts:[],images:picture?[[picture,'https://example.com/x.png']]:[],notice:{on:true,text:'Hi',link:'javascript:alert(1)',look:'info'}});
  assert(!unsafe.includes('example.com/x.png')&&!unsafe.includes('javascript:alert'));
  // In the editor the page stays as built, because the editor shows the draft itself. An outage changes nothing.
  assert.equal(await fresh('framed',change,{'sec-fetch-dest':'iframe'}),markup);
  assert.equal(await fresh('outage',new Error('offline')),markup);
  console.log(id, urls.length, 'pages and', names.length, 'assets verified');
}
