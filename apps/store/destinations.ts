import data from './games.json';
import {escapeHtml as esc} from '../escape';
import {article,link} from '../ui';
import {sectionNames} from './catalogue';

type Game = {
 id:string;slug:string;name:string;order:number;hosts:string[];theme:string;scene:string;
 hero:string;intro:string;question:string;frameworks:string[];categories:Record<string,string>;
 services:Record<string,string>;support:Record<string,string>;guides:string[];asset:string;
 visible:boolean;motion:boolean;open:boolean;products:boolean;help:boolean;
};
export const games:Record<string,Game>=data;
const sections:Record<string,string>={'':'Overview',store:'Store',services:'Services',servers:'Server packages',free:'Free resources',guides:'Guides',support:'Support',status:'Track a request'};
const guides:Record<string,string>={compatibility:'Check compatibility',installation:'Install a resource',configuration:'Configure a server',versions:'Versions and changes',troubleshooting:'Troubleshoot a failure',deployment:'Deploy and roll back'};
const offers:Record<string,[string,string]>={
 build:['Starting from an empty server?','Map dependencies, configuration steps and a launch checklist.'],
 recovery:['Server down after an update?','Isolate the change and agree on a recovery test before restoring a backup.'],
 custom:['Missing a feature?','Define one player action, its expected result and an acceptance test.'],
 install:['A resource will not start?','Check required versions and load order, then document installation and rollback.'],
 maintenance:['Planning a server update?','Set a maintenance window, backup checks and a restart test.'],
 crash:['Server closing unexpectedly?','Trace the last reproducible action and prepare a retest.'],
 bug:['A feature stopped working?','Reproduce the bug and define a focused repair.'],
 conflict:['Two resources interfere?','Map the dependencies and test them separately.'],
 database:['Missing saved progress?','Check the data flow and plan a safe recovery rehearsal.'],
 ui:['The HUD breaks at a new resolution?','Trace the affected screen and define a layout test.'],
 performance:['Players reporting slowdowns?','Compare reproducible scenes and identify costly resources.'],
 migration:['Moving between frameworks?','Map events and stored data before a staged migration.'],
 deployment:['Moving to a new host?','Plan the transfer and verify startup and rollback.'],
 assessment:['Need a change to your setup?','Describe the version and goal so we can check feasibility and scope.']
};
const ids=new Set<string>(),hosts=new Set<string>(),order=new Set<number>();
export const paths:string[]=[];
for(const [id,g] of Object.entries(games)){
 if(id!==g.id||g.slug!==id||!(/^[a-z0-9]+$/.test(id))||ids.has(id)||order.has(g.order)||g.asset!=='kq-'+id||!g.hosts.length)throw Error('Invalid game');
 ids.add(id);order.add(g.order);
 for(const host of g.hosts){
  if(hosts.has(host)||!(host===id+'.kwelq.com'||(id==='fivem'&&host==='5m.kwelq.com')))throw Error('Alias collision');
  hosts.add(host);
 }
 if(Object.keys(g.services).some(k=>!Object.hasOwn(offers,k))||g.guides.some(k=>!Object.hasOwn(guides,k))||
    Object.keys(g.categories).some(k=>Object.hasOwn(sections,k)))throw Error('Game route conflict');
 if(g.visible)for(const slug of Object.keys(sections))paths.push('/games/'+id+(slug?'/'+slug:''));
}
export function destination(path:string){
 const parts=path.split('/');
 if(parts.length>4||!parts[2])return;
 const old=parts[1]==='c'&&parts.length===3;
 const id=old?'fivem':parts[2],view=old?'store':parts[3]??'';
 if(!id||!Object.hasOwn(games,id)||(!old&&parts[1]!=='games'))return;
 const game=games[id]!;
 if(!game.visible)return;
 const category=old?parts[2]:id==='redm'&&!Object.hasOwn(sections,view)?view:undefined;
 if(category&&!sectionNames.has(category)&&!Object.hasOwn(game.categories,category))return;
 if(!category&&!Object.hasOwn(sections,view))return;
 return {game,section:category?'store':view,category};
}
type Filters={game?:string;framework?:string;category?:string;c?:string;q?:string;search?:string;kind?:string;sort?:string;page?:string;min?:string;max?:string;slug?:string;type?:string};
type Destination=NonNullable<ReturnType<typeof destination>>;
export function gameFilters(route:Destination,p:Filters){
 const {game:g,section}=route,id=g.id;
 const chosen=p.category||p.c||'all',cat=route.category||chosen;
 const frame=p.framework||'all',term=(p.q||p.search||'').trim().toLowerCase();
 if((!['','free','store'].includes(section)&&Object.keys(p).some(k=>k!=='game'&&k!=='framework'))||
    (p.game&&p.game!=='all'&&p.game!==id)||p.type||p.slug||(p.c&&p.category&&p.c!==p.category)||
    (p.search&&p.q&&p.q!==p.search)||(route.category&&chosen!=='all'&&cat!==chosen)||
    (chosen!=='all'&&!Object.hasOwn(g.categories,chosen)&&chosen!==route.category)||
    (frame!=='all'&&!g.frameworks.some(f=>f.toLowerCase().replaceAll(' ','-')===frame))||
    (p.min&&p.max&&+p.min>+p.max))return null;
 const onlyFree=section==='free'||p.kind==='free';
 if(section==='free'&&(p.kind==='paid'||(cat!=='all'&&cat!=='free-assets')))return null;
 const retired=route.category&&!Object.hasOwn(g.categories,route.category)?route.category:undefined;
 return {cat:retired?'all':cat,frame,term,onlyFree,retired};
}
export function renderGame(route:Destination,p:Filters,art:string){
 const filters=gameFilters(route,p);
 if(!filters)return null;
 const {cat,frame,term,onlyFree,retired}=filters;
 const {game:g,section}=route,id=g.id,name=g.name,root='/games/'+id;
 const setup=frame==='all'?'':'?framework='+frame;
 const jump=(key:string)=>root+(key?'/'+key:'')+setup;
 // Static flags can deny an action. Only a validated public response can enable it.
 const ask=(intent:'service'|'product'|'support',key:string,label:string)=>{
   const request=intent+'/'+key+(setup?'#setup-'+frame:'');
   return '<a class="gw-action" aria-disabled="true" data-request="'+esc(request)+'">'+esc(label)+'<span> · unavailable</span></a>';
 };
 const nav=Object.entries(sections).map(([key,title])=>`<a href="${jump(key)}"${key===section?' aria-current="page"':''}>${title}</a>`).join('');
 const switcher=Object.values(games).filter(x=>x.visible&&x.id!==id).map(x=>link('/games/'+x.id,x.name)).join('');
 const service=(key:string,label:string)=>g.open?ask('service',key,label):link(jump('support'),'Service enquiries paused · Support');
 const primary=id==='fivem'||id==='redm';
 const reason=(key:string)=>Object.hasOwn(g.categories,key)?g.categories[key]!:sectionNames.get(key)??'Resource';
 const options=Object.entries(g.categories).map(([k,v])=>`<option value="${k}"${cat===k?' selected':''}>${esc(v)}</option>`).join('');
 const platforms=g.frameworks.map(label=>{
   const key=label.toLowerCase().replaceAll(' ','-');
   return '<option value="'+esc(key)+'"'+(key===frame?' selected':'')+'>'+esc(label)+'</option>';
 }).join('');
 const matches=Object.keys(g.categories).filter(k=>(!onlyFree||k==='free-assets')&&(cat==='all'||cat===k)&&
   (!term||(name+' '+reason(k)+' '+k).toLowerCase().includes(term))&&p.kind!=='paid'&&!(Number(p.page)>1)&&!Number(p.min));
 if(p.sort==='az'||p.sort==='za')matches.sort((a,b)=>reason(a).localeCompare(reason(b))*(p.sort==='az'?1:-1));
 const catalogue=`<section id="resources"><h2>${onlyFree?'Free resources':name+' resources'}</h2>
 ${retired?'<p>'+esc(reason(retired))+' are no longer listed separately for '+esc(name)+'. Choose a current category below.</p>':''}
 <p>Choose a category to ask about availability and compatibility. These are request categories. The artwork illustrates the game.</p>
 <form class="gw-filter" action="${root+(section==='free'?'/free':'/store')}" method="get">
 <label>Find a resource<input type="search" name="q" maxlength="100" value="${esc(p.q||p.search||'')}"></label>
 ${section==='free'?'':`<label>Category<select name="category"><option value="all">All categories</option>${options}</select></label>`}
 ${g.frameworks.length>2||setup?'<label>Framework or edition<select name="framework"><option value="all">Any setup</option>'+platforms+'</select></label>':''}
 <button>Filter</button>${link(root+(section==='free'?'/free':'/store'),'Reset')}</form>
 <div class="gw-cards">${matches.map(k=>`<article id="category-${k}"><h3>${esc(reason(k))}</h3><p>${esc(g.question)} · ${name}</p>${g.products?ask('product',k,'Request '+reason(k).toLowerCase()):'Product enquiries paused'}</article>`).join('')||
 `<article><h3>No matching resources</h3><p>Try a broader search or describe what you need.</p>${g.products?ask('product','other','Request a resource'):link(jump('support'),'Contact support')}</article>`}</div></section>`;
 const services=`<section><h2>${name} ${section==='servers'?'server planning':'services'}</h2><p>${esc(g.intro)} Send a short description only. Keep credentials, logs and private links out. We confirm scope before work. Hosting and third-party licences are separate.</p><div class="gw-cards">${Object.entries(g.services).filter(([k])=>section!=='servers'||['build','recovery','maintenance','assessment'].includes(k)).map(([k,t])=>{
  const [problem,outcome]=offers[k]!;
  return `<article><h3>${esc(t)}</h3><p>${problem} ${outcome}</p>${service(k,t)}</article>`;
 }).join('')}</div></section>`;
 const support=`<section><h2>${name} support</h2><p>Already working with us? Continue your case or open a separate ticket. Keep your access code private.</p><div class="gw-cards">${Object.entries(g.support).map(([k,t])=>`<article><h3>${t}</h3>${g.help?ask('support',k,'Open ticket'):link('https://support.kwelq.com/contact','Contact options')}</article>`).join('')}</div></section>`;
 const tools=`<section><h2>Server tools</h2><div class="gw-row">${link('/tools/launch-checklist','Launch checklist →')}${link('/tools/load-order','Resource load planner →')}</div></section>`;
 const tips=`<section><h2>${name} guides</h2><p>${esc(g.intro)}</p><div class="gw-cards">${g.guides.map(k=>link('https://docs.kwelq.com/'+k+'#from-'+id+setup,guides[k]!+' ↗')).join('')}</div></section>`;
 const track=`<section><h2>Track a request</h2><p>Use the private access code supplied for your case. If you only have a reference, include it in a support request. Never share your access code.</p>${link('https://requests.kwelq.com/case','Open my case ↗','gw-action')}</section>`;
 const filtered=Object.keys(p).some(k=>k!=='game'&&k!=='framework');
 const content:Record<string,string>={'':(filtered?catalogue:services)+tools,store:catalogue,services,servers:services,free:catalogue+tools,guides:tips+tools,support:support+track,status:track+support};
 const title=name+' · '+(route.category?reason(route.category):sections[section]);
 const page=article(title,g.intro,`<div class="wrap gw gw-${g.theme}${g.motion?' gw-motion':''}" data-game="${id}">
 <div class="gw-top">${link('/#games','← All games')}<details><summary>Switch game</summary><div>${switcher}</div></details>${link(jump('status'),'Track a request')}</div>
 <section class="gw-cover">${art}<div class="gw-copy"><span>${esc(g.scene)} / ${esc(sections[section]!)}</span><h1>${name}</h1>
 <p>${esc(g.hero)}</p><div class="gw-row">${primary?service('build','Build my '+name+' server')+service('recovery',id==='redm'?'Fix my RedM server':'Fix my server'):service('assessment','Check service availability')}</div></div></section>
 <nav class="game-nav" aria-label="${name} navigation">${nav}</nav>
 <div class="gw-row">${primary?service('custom',id==='fivem'?'Request a custom script':'Request custom work'):link(jump('store'),'Explore '+name+' resources →')}${g.help?ask('support','order',id==='fivem'?'Get help with an order':'Existing order support'):link(jump('status'),'Track a request')}</div>
 ${content[section]}${!section&&!filtered?catalogue:''}</div>`);
 return setup?{...page,gameFramework:frame}:page;
}
