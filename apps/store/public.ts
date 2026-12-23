import {destination,gameFilters,renderGame,paths,games as registry} from './destinations';
import './art.mjs';
import {tools,planners} from './planners';
import {catalogue,categoryKey,entries,itemPage,query,sectionNames,topics} from './catalogue';
import {records} from './records';
import { escapeHtml as esc } from '../escape';
import { site } from '../site';
import { article, layout, link, url, type Article } from '../ui';
import { anchors, closing } from '../sections';


// Static example only. Highlight known tokens after escaping every segment.
const sample=`-- Format a category label
local game = "FiveM"
local tags = {
  "Maps",
  "Scripts",
  "Vehicles"
}

local function label(tag)
  return game .. " / " .. tag
end

-- Build a list in memory
local names = {}
for i, tag in ipairs(tags) do
  names[i] = label(tag)
end

-- Print the labels
for _, name in ipairs(names) do
  print(name)
end`;
const tokens=/(--.*|"[^"]*"|\b(?:local|function|return|end|for|in|do|ipairs|label|print)\b)/g;
const example=sample.split('\n').map((line,i)=>{
  const text=line.split(tokens).map((part,j)=>{
    if(j%2===0)return esc(part);
    const tag=part.startsWith('--')?'span':part.startsWith('"')?'i':/^(label|print|ipairs)$/.test(part)?'em':'b';
    return '<'+tag+(tag==='span'?' class="comment"':'')+'>'+esc(part)+'</'+tag+'>';
  }).join('');
  return '<span class="lua-line"><small aria-hidden="true">'+String(i+1).padStart(2,'0')+'</small>'+text+'</span>';
}).join('');
// Original concept art for directory navigation only. No product screenshots.
const artwork = (id:string, view:'poster'|'tile'|'detail', first=false) => {
  const base='/kq-'+esc(id)+'-';
  const full=id==='fivem'?1664:1168;
  const set=base+'512.webp 512w, '+base+'896.webp 896w'+(view==='tile'?'':', '+base+full+'.webp '+full+'w');
  const sizes=view==='tile'?'(max-width:640px) 92vw, (max-width:970px) 45vw, min(30vw, 640px)':
    view==='detail'?'(max-width:800px) 92vw, min(75vw, 1640px)':'(max-width:900px) and (min-resolution:2.5dppx) 61vw, (max-width:900px) 91vw, min(51vw, 1130px)';
  // Load only the first slide on first paint. Hydrate subsequent sources just in time.
  const deferred=view==='poster'&&!first;
  const src=deferred?'data-src':'src';
  return `<img class="kq-${view}${first?' is-current':''}" width="1600" height="900" alt="" draggable="false"
    ${view==='tile'?'loading="lazy" ':first?'fetchpriority="high" ':''}decoding="async"
    sizes="${sizes}" ${src}set="${set}" ${src}="${base}${view==='tile'?512:896}.webp">`;
};
const glyph=(d:string)=>`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${d}"/></svg>`;
const allArt=entries.map(([id],i)=>artwork(id,'poster',i===0)).join('');
const slides=entries.map(([id,[name,labels]],i)=>`<div class="poster-label" data-key="${esc(id)}"${i?' hidden':''}>
  <h2><a href="/games/${esc(id)}" aria-label="Explore ${esc(name)}">${esc(name)}${glyph('M5 19 19 5M6 5h13v13')}</a></h2>
  <a href="/games/${id}" class="explore-link">Explore ${esc(name)} ↗</a><p>${labels.map(label=>'<span>'+esc(label)+'</span>').join('')}</p>
</div>`).join('');
const prev=glyph('m14.5 5-7 7 7 7'), next=glyph('m9.5 5 7 7-7 7');
const playback=`<div class="kq-controls">
  <button class="kq-step" type="button" aria-label="Previous game">${prev}</button>
  <span class="kq-index"></span>
  <button class="kq-step" type="button" aria-label="Next game">${next}</button>
</div>`;
const hero=`<section class="kq-spotlight" aria-label="Kwelq Store game resources">
<div class="kq-sky" aria-hidden="true"><i></i><i></i><i></i><canvas width="1" height="1"></canvas></div>
<div class="wrap kq-feature">
 <div class="kq-story">
  <span class="kq-overline"><i aria-hidden="true"></i>Kwelq Store <b aria-hidden="true">/</b> Game directory</span>
  <h1>Game assets<span>.</span><br><em>Server tools<span>.</span></em></h1>
  <p>Explore maps, scripts and server tools across ${entries.length} games, from FiveM to Factorio.</p>
  <div class="kq-links">
    <a class="kq-primary" href="#games">Browse games <span>${glyph('M12 4v16M5 13l7 7 7-7')}</span></a>
    <a href="#games">${glyph('M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18zM10 10a2 2 0 1 1 3 1.7Q12 12.3 12 13.5M12 16h.01')}Get server help</a>
  </div>
  <small>${glyph('M7 10V7a5 5 0 0 1 10 0v3M5 10h14v10H5zM12 14v2')}<a href="https://requests.kwelq.com/case">Track a request ↗</a></small>
 </div>
 <div aria-label="Game categories and Lua example" role="region" class="kq-carousel">
   <div class="kq-deck">
     <div class="kq-picture" role="group" aria-label="Game directory" aria-roledescription="carousel">
       ${allArt}<canvas class="kq-dust" width="1" height="1" aria-hidden="true"></canvas>
       <div class="kq-shade" aria-hidden="true"></div><a class="art-link" href="/games/fivem" aria-label="Explore FiveM"></a>${slides}
     </div>
     <div class="kq-lua" hidden>
       <div class="kq-filename">categories.lua</div>
       <pre aria-label="Lua example. Focus to pause and scroll manually." role="region" tabindex="0"><code>${example}</code></pre>
     </div>
     <div class="kq-views" role="group" aria-label="Showcase view" hidden>
       <button type="button" aria-pressed="true" data-view="showcase">${glyph('M8 6h8c3 0 4 2 5 7l.6 3.5c.4 2.7-2 3.5-3.6 2L15 15H9l-3 3.5c-1.6 1.5-4 .7-3.6-2L3 13c1-5 2-7 5-7ZM6 10.6h4M8 8.6v4M15 11.8h.1M17.3 9.4h.1')}Games</button>
       <button type="button" aria-pressed="false" data-view="code">${glyph('m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18')}Code</button>
     </div>
     <button class="kq-enlarge" type="button" aria-label="Expand artwork" hidden>${glyph('M4 9V4h5M15 4h5v5M4 15v5h5M15 20h5v-5')}</button>
   </div>
   <div class="kq-transport" hidden>
    <button class="kq-play" type="button" aria-label="Pause game rotation"></button>
    <div class="kq-seek" aria-label="Choose a game" role="group">${entries.map(([, [name]])=>'<button type="button" aria-label="Show '+esc(name)+'"><i></i></button>').join('')}</div>
    <span class="kq-sr" aria-live="off"></span>
    ${playback}
   </div>
   <dialog class="kq-viewer" aria-label="Game artwork">
    <div><img alt=""><button type="button" aria-label="Close artwork" class="kq-close" autofocus>${glyph('m6 6 12 12M6 18 18 6')}</button></div>
    <footer><span aria-live="polite"></span>${playback}</footer>
   </dialog>
 </div>
</div></section>`;
const directory=`<section id="games" tabindex="-1" class="wrap n3xdir-entry"><div><span class="n3-kicker">Game directory</span><h2>Choose your game</h2></div>
    <label class="n3-filter" hidden><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input aria-label="Filter games by game or category" type="search" placeholder="Find a game or category" maxlength="50" autocomplete="off"></label>
    <div class="directory-feedback"><p role="status" class="n3-status">All games · Custom requests</p>
    <button type="button" hidden data-clear-filter>Clear filter</button>
    <a class="market-jump" href="/store">Explore catalogue ↗</a></div>
    <nav class="n3xdir-tabs" aria-label="Games">`+
  entries.map(([id,[name,labels]])=>`<a href="/games/${id}" data-game="${id}" data-keywords="${esc(labels.join(' ').toLowerCase())}">
    ${artwork(id,'tile')}<small>${labels.length} categories</small><strong>${esc(name)}</strong><span aria-hidden="true">↗</span></a>`).join('')+'</nav></section>';
const help=anchors(`<section class="wrap kq-checklist"><div class="n3-intro"><span class="n3-kicker">Server checklist</span><h2>Before you install</h2></div>
    <div><h3>Check compatibility</h3><p>Compare the game version, framework and dependencies with your server setup.</p><a href="/docs/compatibility">Compatibility guide ↗</a></div>
    <div><h3>Read the licence</h3><p>Check permissions for modification, redistribution and commercial use, even for free items.</p></div>
    <div><h3>Test in isolation</h3><p>Back up your configuration and test in a private environment before changing a live server.</p><a href="/docs/installation">Installation checklist ↗</a></div>
  </section>
<div class="wrap after-collection">
    <section class="classic-faq" id="questions" tabindex="-1"><div><span class="n3-kicker">Support</span><h2>Store FAQ</h2></div><div>
      <details><summary>Can I buy or download an asset?</summary>
        <p>Use the free browser tools now or request a custom resource. Paid checkout and asset downloads are unavailable.</p></details>
      <details><summary>What do the game names mean?</summary>
        <p>The original illustrations are concept art. Game names help you navigate the proposed categories. They don’t indicate an affiliation, approval or permission to distribute content.</p></details>
      <details><summary>Where can I ask about an existing order?</summary>
        <p>See the <a href="/support/orders">order support guide</a>. Keep payment and account details private.</p></details>
      <a href="/support/">Visit support ↗</a>
    </div></section><aside class="kq-next"><h2>Need a custom script or server fix?</h2><p>Describe your setup, framework and the task you want to solve.</p><a href="#games">Choose a game ↗</a></aside></div>`);
const summary='Explore game resources, plan a server release with free tools and request custom work.';
const home=article('Game assets and server tools',summary,hero+directory+tools+help+closing('store'));
const routes=new Map<string,Article>(planners);
const categories=[...sectionNames.keys()];
const aliases=new Map([
  ['/server-packs','/c/server-packs'],['/server-packs.html','/c/server-packs'],
  ['/services','/#games'],['/services.html','/#games'],
  ...['/support','/contact','/contact.html'].map((p):[string,string]=>[p,url('support')]),
  ...['/refunds','/refund','/refund-policy'].map((p):[string,string]=>[p,url('support','/refunds')]),
  ['/docs',url('docs')],['/docs/product-details',url('docs','/compatibility')],
]);
// Legacy item aliases stay unavailable. Keep known category and help routes.
const redirects=new Map(aliases);
for(const [id] of entries)for(const prefix of ['/free/','/game/'])redirects.set(prefix+id,'/games/'+id);
for(const alias of ['/game/5m','/games/5m'])redirects.set(alias,'/games/fivem');
for(const path of ['/pricing','/pricing.html','/welcome','/welcome.html'])redirects.set(path,'/store');
for(const path of ['/free-resources','/free-assets.html'])redirects.set(path,'/c/free-assets');
redirects.set('/sitemap.php','/sitemap.xml');
const legacyCategories=new Map([['script','scripts'],['prop','props'],['vehicle','vehicles'],['maps','mlos-maps'],['mlo','mlos-maps']]);
const guides=new Map([['blog','catalogue-preview'],['tutorials','filter-products'],['tools','compare-packs'],['docs','product-details']]);
for(const [prefix,slug] of guides){
  redirects.set('/'+prefix,url('docs'));
  redirects.set('/'+prefix+'/'+slug,url('docs','/compatibility'));
}
const redirect=(location:string)=>new Response(null,{status:301,headers:{Location:location}});
function unavailable(status:400|404){
  const title=status===400?'Check your filters':'Item unavailable';
  const text=status===400?'Choose a listed filter and use up to 100 characters for search.':'There is no published listing at this address. Purchases and downloads are closed.';
  const page=article(title,text,'<section class="wrap market"><h1>'+title+'</h1><p>'+text+'</p>'+link('/store','Browse catalogue ↗','market-action')+'</section>');
  return new Response(layout('store','/404',page),{status,headers:{'Content-Type':'text/html; charset=UTF-8'}});
}
export default site('store',home,{},{
  paths:['/store',...routes.keys(),...paths],
  params:Object.keys(query.shape),
  async render(req){
    const u=new URL(req.url);
    const clean=u.pathname.replace(/\/$/,'');
    const location=redirects.get(clean);
    if(location&&!location.startsWith('/games/'))return redirect(location);
    if(new Set(u.searchParams.keys()).size!==u.searchParams.size)return unavailable(400);
    const parsed=query.safeParse(Object.fromEntries(u.searchParams));
    if(/^\/product(?:\.html)?$/.test(u.pathname))return unavailable(404);
    if(!parsed.success)return unavailable(400);
    const p=parsed.data;
    const selected=destination(location??clean);
    if(selected){
      const game=selected.game;

      const result=renderGame(selected,p,artwork(game.id,'detail',true));
      if(!result)return unavailable(400);
      return location||clean!==u.pathname?redirect((location??clean)+u.search):result;
    }
    if(/^\/(?:games?|free)\//.test(u.pathname))return unavailable(404);
    if(/^\/(?:shop|category)(?:\.html)?$/.test(u.pathname)){
      if((p.c&&p.category&&p.c!==p.category)||(p.search&&p.q&&p.search!==p.q))return unavailable(400);
      const key=(p.c||p.category||'all').toLowerCase();
      const slug=legacyCategories.get(key)??key;
      const {game,category,c,search,...rest}=p;
      if(search&&!rest.q)rest.q=search;
      const params=new URLSearchParams();
      let target='/store';
      if(game&&game!=='all'){
        const root='/games/'+game;
        const retired=game==='redm'&&categories.includes(slug)&&!Object.hasOwn(registry.redm!.categories,slug);
        target=root+(retired?'/'+slug:'/store');
        if(slug!=='all'&&!retired)params.set('category',slug);
      }else if(slug!=='all'){
        if(!categories.includes(slug)&&!topics.has(slug))return null;
        if(game==='all'||!categories.includes(slug))params.set('category',slug);
        else target='/c/'+slug;
      }
      for(const [k,v] of Object.entries(rest))params.set(k,v);
      if(target!=='/store'){
        const route=destination(target);
        if(!route||!gameFilters(route,Object.fromEntries(params)))return unavailable(400);
      }
      return redirect(target+(params.size?'?'+params:''));
    }
    if(/^\/documentation(?:\.html)?$/.test(u.pathname)){
      const guide=guides.get(({doc:'docs',blog:'blog',tutorial:'tutorials',tool:'tools'} as Record<string,string>)[p.type||'doc']??'');
      return guide&&(!p.slug||p.slug===guide)?redirect(url('docs',p.slug?'/compatibility':'/')):null;
    }
    const item=records.find(row=>row.path===u.pathname);
    if(item)return itemPage(item,u.search);
    if(/^\/(?:products|resources)\//.test(u.pathname))return unavailable(404);
    if(u.pathname==='/store'){
      const selectedGame=p.game&&p.game!=='all'?registry[p.game]:undefined;
      if(selectedGame&&p.framework&&p.framework!=='all'&&!selectedGame.frameworks.some(x=>x.toLowerCase().replaceAll(' ','-')===p.framework))return unavailable(400);
      if(p.c&&p.category&&p.c!==p.category)return unavailable(400);
      const page=catalogue(p,u.search);return !u.search&&!(page instanceof Response)?{...page,body:page.body+tools}:page;}
    if(!routes.has(u.pathname))return null;
    return routes.get(u.pathname)!;
  }
});
