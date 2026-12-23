import {mark,reveal} from './identity';
import agency from './agency/app.json';
import docs from './docs/app.json';
import store from './store/app.json';
import support from './support/app.json';
import { escapeHtml as esc } from './escape';

// Content versions of the packaged files, supplied by apps/build.mjs.
declare const KQ_ASSET_VERSIONS:Record<string,string>;
export const asset=(path:string)=>Object.hasOwn(KQ_ASSET_VERSIONS,path)?path+'?v='+KQ_ASSET_VERSIONS[path]:path;

export const plans = { agency, store, docs, support };
export type Site = keyof typeof plans;
export const url = (site: Site, path='/') => plans[site].origin + path;
export const link = (href:string, label:string, cls='') =>
  `<a class="${cls}"${cls==='current'?' aria-current="page"':''} href="${esc(href)}">${esc(label)}</a>`;

const symbols = {
  launch:'M2 2h7v7H2zm13 0h7v7h-7zM2 15h7v7H2zm13 0h7v7h-7z',
  message:'M3 4h18v12H10l-6 5v-5H3zM7 9h10m-10 3h6',
  vehicle:'m4 11 3-6h10l3 6m-18 0h20v7H2zm2 7v2m16-2v2M5 14h2m10 0h2',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  shirt:'M9 3q3 5 6 0l7 4-3 5-2-1v10H7V11l-2 1-3-5Z',
  server:'M3 3h18v7H3zm0 11h18v7H3zm4-8h1m-1 11h1',
  gift:'M2 9h20v4H2zm2 4v8h16v-8M12 9v12m0-12Q2 9 6 4q4-3 6 5 2-8 6-5 4 5-6 5',
  ai:'M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2ZM4 3v4M2 5h4m13 12v4m-2-2h4',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  cloud:'M6 18a4 4 0 0 1-1-8 7 7 0 0 1 13.5-.5A4.3 4.3 0 0 1 18 18H6Z',
  nodes:'M3 3h6v6H3zm12 12h6v6h-6zM9 6h7q2 0 2 2v7M9 18H6V9',
  game:'M7 6h10q3 0 4 6l1 5q0 4-5-1H7q-5 5-5 1l1-5q1-6 4-6Zm0 4v4m-2-2h4m7-1h.1m2 2h.1',
  support:'M3 16v-4a9 9 0 0 1 18 0v5q0 4-8 4M3 12h4v6H4l-1-2m18-4h-4v6h3',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm4 16h2',
  box:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
  adjust:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zm6 12h4v4h-4zM3 12h18',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  arrow:'M5 19 19 5M6 5h13v13',
  receipt:'M5 2h14v20l-3.5-2-3.5 2-3.5-2L5 22ZM9 7h6m-6 5h6',
};
export type Icon = keyof typeof symbols;
export const icon = (key:Icon) => `<svg width="26" height="26" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[key]}"/></svg>`;
const logo = '<svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><path d="M0 2h10v36H0zM13 2h9v12l9-12h9L27 20l13 18H29L13 17zM13 22l12 16H13z"/></svg>';
const wordmark = '<svg width="112" height="40" viewBox="0 0 125 45" aria-hidden="true"><g transform="scale(.268)"><path fill="currentColor" fill-rule="evenodd" d=" M0 3H29V54L73 3H106L56 62L108 127H72L36 81L29 89V127H0Z M93 33H120L136 88L154 33H178L196 88L212 33H239L208 127H184L166 71L147 127H123Z M326 87H261C264 111 291 114 300 97L324 102C311 142 235 140 235 80C235 15 331 11 326 87Z M262 69H301C298 45 266 46 262 69Z M333 0H359V127H333Z M437 43V33H464V164H437V117C415 145 368 125 368 80C368 33 415 16 437 43Z M437 80C437 47 394 47 394 80C394 113 437 113 437 80Z"/></g></svg>';
export function favicon(id:Site) {
  const symbol='<g transform="translate(4 4) scale(.8)" fill="#fff">'+logo.slice(logo.indexOf('<path'),-6)+'</g>';
  const color=id==='store'?'#0c0c10':id==='support'?'#006656':'#1435e5';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="'+color+'"/>'+symbol+'</svg>';
}
function brand(id:Site) {
  return `<a class="brand" href="/" aria-label="${id==='store'?store.brand:'Kwelq '+id} home">${id==='store'?
    mark+wordmark.replace('</svg>',reveal+'</svg>')+'<small>Store</small>':
    mark+'Kwelq '+ (id==='agency'?'':'<small>'+ (id==='docs'?'Docs':'Support')+'</small>')}</a>`;
}
// Only approved public origins may appear in navigation.
const platforms: [Site,string,Icon][]=[
  ['agency','Kwelq Agency','code'],['store',store.brand,'game'],
  ['docs','Documentation','book'],['support','Customer Support','support']
];
function directory(id:Site){
  return '<nav class="platforms" aria-label="Kwelq platforms">'+platforms.map(([site,name,glyph])=>
    '<a data-site="'+site+'" href="'+url(site)+'"'+(site===id?' aria-current="location"':'')+'>'+icon(glyph)+'<span>'+esc(name)+'</span>'+icon('arrow')+'</a>'
  ).join('')+'</nav>';
}
type Nav = [string,string][];
const menus: Record<Site,Nav> = {
  agency:[['/services','Services'],['/contact','Contact'],['/about','About'],['/portfolio','Portfolio'],['/blog','Resources'],[url('store'),store.brand+' ↗']],
  store:[['/','Home'],['/store','Catalogue'],['/#games','Games'],['/#tools','Tools'],['/#questions','FAQ'],['https://requests.kwelq.com/case','Track'],[url('agency'),'Kwelq Agency ↗']],
  docs:[['/','Guides'],['/products','Resources'],[url('store'),store.brand+' ↗']],
  support:[['/knowledge','Knowledge base'],['/orders','Orders'],['/faq','FAQ'],[url('docs'),'Docs ↗']],
};
export type Article = {title:string, summary:string, body:string, icon:Icon, gameFramework?:string};
export type Pages = Record<string, Article>;
export const article = (title:string, summary:string, body:string, icon:Icon='book') => ({title,summary,body,icon});
export function cards(pages:Pages, paths=Object.keys(pages)) {
  return '<div class="cards">'+paths.map(path=>{
    const p=pages[path]!;
    return `<a href="${path}" class="card"><div>${icon(p.icon)}${icon('arrow')}</div><strong>${esc(p.title)}</strong><p>${esc(p.summary)}</p></a>`;
  }).join('')+'</div>';
}
export const switcher = (label:string, names:string[]) =>
  '<div class="switcher" role="group" hidden aria-label="'+esc(label)+'">'+names.map((name,i)=>
    '<button type="button" aria-pressed="'+(i===0)+'">'+esc(name)+'</button>').join('')+'</div>';
export const section = (title:string,body:string,action='') => `<section class="wrap band"><div class="row"><h2>${esc(title)}</h2>${action}</div>${body}</section>`;
export const buttons = (first:string,...more:string[]) => '<div class="actions">'+first+more.join('')+'</div>';
export const search = (placeholder:string,value='') => `<form class="finder" role="search" action="/search">${icon('search')}<input type="search" required maxlength="80" placeholder="${placeholder}" value="${esc(value)}" name="q" aria-label="${placeholder}"><button>Search</button></form>`;
export function guidance(id:'docs'|'support') {
  return `<div class="guidance" hidden><div><strong>Did this answer your question?</strong><small>Your choice stays on this page.</small></div>
    <div role="group" aria-label="Was this helpful?"><button aria-pressed="false" type="button">Yes</button><button aria-pressed="false" type="button">Not yet</button></div>
    <div role="status"><div hidden>Glad it helped. ${link('/',id==='docs'?'Explore other guides →':'Return to support →')}</div>
    <div hidden>${id==='docs'?link(url('support','/products'),'Find product help ↗'):link('/contact','Prepare a support request →')}</div></div></div>`;
}
export const prose = (label:string,p:Article) =>
  `<article class="wrap copy"><div class="crumb">${label==='Support'?icon(p.icon):''}${link('/',label)} / ${esc(p.title)}</div><h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p>${p.body}</article>`;

function footer(id:Site,gameRoot:string,setup:string){
  const inGame=(view:string,original:string)=>gameRoot?gameRoot+'/'+view+setup:
    id==='store'&&view!=='support'?'/#games':original;
  const group=(label:string,items:Nav)=>`<nav aria-label="${label}"><strong>${label}</strong>${items.map(([href,title])=>link(href,title)).join('')}</nav>`;
  return `<footer class="site-end"><div class="wrap">
    <div class="end-grid">
      <div class="end-contact">${brand(id)}
        <span>Contact Kwelq</span><strong>support@kwelq.com</strong>
        <small>For support, privacy and content questions. Please omit sensitive details.</small></div>
      ${group('Kwelq',[[inGame('services','https://requests.kwelq.com/enquiry'),id==='store'?'Game services':'Start a project'],[url('agency'),'Agency'],[inGame('services',url('agency','/services')),'Services'],[url('agency','/about'),'About Kwelq'],[url('agency','/quote'),'Project brief guide']])}
      ${group('Explore',[[inGame('store','https://requests.kwelq.com/order'),'Request a resource'],[url('store'),store.brand],[url('store','/#games'),'Game categories'],[url('docs'),'Documentation'],[url('agency','/blog'),'Agency articles']])}
      ${group('Get help',[['https://requests.kwelq.com/case','Check a request'],[inGame('support','https://requests.kwelq.com/ticket'),'Open a ticket'],[url('support'),'Support centre'],[url('agency','/contact'),'Agency support'],[url('support','/products'),'Kwelq Store help'],[url('support','/orders'),'Existing orders']])}
    </div>
    <div class="fine"><span>${id==='store'?'Kwelq Store · Independent of Rockstar Games and Cfx.re.':'Kwelq'}</span>
      ${link(url('agency','/privacy'),'Privacy')}${link(url('agency','/legal'),'Legal')}${link(url('agency','/terms'),'Terms')}${link(url('agency','/contact'),'Contact')}<a href="#main">Back to top ↑</a></div>
  </div></footer>`;
}

export function discoverable(id:Site,path:string){
 if(path==='/')return true;
 if(id==='agency')return /^\/(?:services(?:\/[a-z-]+)?|about|portfolio|blog(?:\/[a-z-]+)?)$/.test(path);
 if(id==='store')return /^\/games\/[a-z0-9]+$/.test(path)||path==='/store'||path==='/tools/load-order'||path==='/tools/launch-checklist';
 if(id==='docs')return !['/404','/search'].includes(path);
 return ['/knowledge','/faq','/products','/orders','/agency','/refunds','/delivery'].includes(path);
}
export function layout(id:Site,path:string,p:Article,index=false) {
  const name = id==='store'?store.brand:id==='agency'?'Kwelq Technology Agency':id==='docs'?'Kwelq Docs':'Kwelq Support';
  // Keep search terms, empty inventory and unverified reviews out of structured data.
  const normalized=id==='store'?(path.startsWith('/c/')?'/games/fivem/store':/^\/games\/redm\/(scripts|props|vehicles|mlos-maps|clothing|server-packs|free-assets|horses|wagons|outfits)$/.test(path)?'/games/redm/store':path):path;
  const metadata=path==='/search'||path==='/404'?'':`<link rel="canonical" href="${esc(url(id,normalized))}">
    <meta property="og:type" content="website"><meta property="og:url" content="${esc(url(id,normalized))}">
    <meta property="og:image" content="${esc(url(id,asset('/preview-'+id+'.jpg')))}"><meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(name)}">
    <meta name="twitter:card" content="summary_large_image">`;
  const schema=id==='store'&&/^\/games\/[a-z0-9]+$/.test(path)?
    JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:p.title,description:p.summary,url:url(id,path),isPartOf:{'@type':'WebSite',name,url:url(id)}}).replaceAll('<','\\u003c'):
    id==='agency'&&path.startsWith('/services/')?JSON.stringify({'@context':'https://schema.org','@type':'Service',name:p.title,description:p.summary,url:url(id,path),provider:{'@type':'Organization',name:'Kwelq',url:url(id)}}).replaceAll('<','\\u003c'):path==='/'?JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name,url:url(id),description:p.summary})
    .replaceAll('<','\\u003c'):'';
  const gameRoot=id==='store'?(path.startsWith('/c/')?'/games/fivem':path.match(/^\/games\/[a-z0-9]+(?=\/|$)/)?.[0]??''):'';
  const setup=p.gameFramework?'?framework='+encodeURIComponent(p.gameFramework):'';
  const cta = id==='agency'?link('https://requests.kwelq.com/enquiry','Start a project ↗','button ink'):id==='support'?link('https://requests.kwelq.com/ticket','Open ticket ↗','button ink'):link(gameRoot?gameRoot+'/support'+setup:url('support'),'Support ↗','button ink');
  const links = menus[id].map(([href,label])=>{
    const active=path===href||path.startsWith(href+'/')||
      (id==='docs'&&href==='/'&&!['/products','/search','/404'].includes(path))||
      (id==='store'&&href==='/#games'&&/^\/(games|free)\//.test(path))||
      (id==='store'&&href==='/store'&&/^\/(c|products|resources)\//.test(path));
    return link(href,label,active?'current':'').replace('aria-current="page"',path===href?'aria-current="page"':'aria-current="location"');
  }).join('');
  const launcher='<details class="launcher"><summary aria-label="Explore Kwelq platforms">'+icon('launch')+'</summary>'+directory(id)+'</details>';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)} · ${esc(name)}</title><meta name="description" content="${esc(p.summary)}"><meta name="robots" content="${index?'index,follow':'noindex,nofollow'}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.summary)}"><meta property="og:site_name" content="${esc(name)}">${metadata}
${schema?'<script type="application/ld+json">'+schema+'</script>':''}
<link rel="preload" href="/dm.woff2" as="font" type="font/woff2" crossorigin><script src="${asset('/appearance.js')}"></script><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="${asset('/site.css')}"><script src="${asset('/site.js')}" defer></script></head><body class="${id}${id==='store'?' classic':''} ${path==='/'?'home':'inner'}">
<a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${brand(id)}
<button hidden class="menu" aria-expanded="false" aria-controls="navigation" aria-label="Menu"><span></span><span></span></button>
<nav id="navigation" aria-label="Main">${links}<span class="compact-cta">${cta}</span></nav><div class="tools">
<button hidden type="button" class="region-toggle" aria-haspopup="dialog" aria-controls="region" translate="no"><span class="region-flag"></span><span class="region-code">USD</span><svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
${launcher}<button class="kq-theme" type="button" hidden></button>${cta}</div></div></header>
<dialog id="region" aria-labelledby="region-title" translate="no">
  <div class="region-head"><h2 id="region-title">Language &amp; currency</h2><button type="button" class="region-close" aria-label="Close">×</button></div>
  <label for="region-language">Language</label>
  <div class="region-language"><span class="region-flag"></span><select id="region-language" autofocus></select></div>
  <p class="region-help"></p>
  <label for="region-currency">Display currency</label>
  <select id="region-currency"></select>
  <div class="region-example" dir="ltr">
    <label><span>USD</span><input id="region-amount" type="number" min="0" max="999999999" step="0.01" inputmode="decimal" value="1" aria-label="Amount in US dollars"></label>
    <span aria-hidden="true">→</span><output for="region-amount region-currency"></output>
  </div>
  <p class="region-rate"></p>
  <div class="region-buttons"><button type="button" class="region-reset">Reset</button><button type="button" class="region-save">Apply</button></div>
  <details class="region-more"><summary>More languages · Google Translate</summary>
    <label for="region-google">Translate this public page</label><select id="region-google"></select>
    <p>Google receives only the public page address. Searches, drafts and form entries stay here.</p>
    <a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Open Google Translate ↗</a>
  </details>
</dialog>
<main id="main" tabindex="-1">${p.body}${id==='support'&&!['/','/contact','/search','/knowledge'].includes(path)?'<div class="wrap">'+guidance('support')+'</div>':''}${path==='/'||path==='/store'||path==='/services'||path==='/portfolio'?'<section class="wrap kq-feed" data-editions hidden></section>':''}
${id==='docs'&&path!=='/'&&path!=='/search'&&path!=='/404'?'<section class="wrap kq-vote"><strong>Was this guide helpful?</strong> <button type="button">Yes</button> <button type="button">No</button><span role="status"></span></section>':''}
${path==='/'?'<section class="wrap kq-feedback" data-reviews hidden aria-label="Customer feedback"></section>':''}</main>${footer(id,gameRoot,setup)}</body></html>`;
}
