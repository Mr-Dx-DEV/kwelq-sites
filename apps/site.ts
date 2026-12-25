import {publicMedia} from './public-media.mjs';
import { Hono } from 'hono';
import { z } from 'zod';
import { escapeHtml as esc } from './escape';
import { asset, discoverable, article, cards, favicon, layout, link, plans, prose, search, url, type Article, type Site, type Pages } from './ui';
import { agencyRedirect } from './hosts.mjs';
import { changes, edit } from './live';

export type Bindings = {ASSETS:{fetch(request:Request):Promise<Response>}};
type Extension = {
  paths:string[];
  params?:readonly string[];
  search?:(q:string,hits:string[])=>Article;
  searchText?:(path:string)=>string;
  render:(request:Request,env:Bindings)=>Promise<Response|Article|null>;
};
const query=z.strictObject({q:z.string().trim().min(1).max(80)});
export const headers={
  'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow',
  'Content-Security-Policy':"default-src 'none'; style-src 'self'; img-src 'self' https://requests.kwelq.com/flags/ https://requests.kwelq.com/pictures/; font-src 'self'; script-src 'self'; connect-src https://requests.kwelq.com/count https://requests.kwelq.com/public/ https://requests.kwelq.com/content/ https://requests.kwelq.com/helpful https://chat.kwelq.com/ask https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json; frame-ancestors https://admin.kwelq.com; base-uri 'none'; form-action 'self'; object-src 'none'",
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin',
  'Permissions-Policy':'microphone=(), camera=(), geolocation=()',
};
export function site(id:Site, home:Article, pages:Pages, extra?:Extension) {
  const app = new Hono<{Bindings:Bindings}>();
  const sitemap=['/',...Object.keys(pages),...extra?.paths??[]].filter(path=>discoverable(id,path)).map(path=>'<url><loc>'+esc(url(id,path))+'</loc></url>').join('');
  app.onError((_,c)=>c.text('Page unavailable',503,headers));
  app.all('*',async c=>{
    for(const [k,v] of Object.entries(headers)) c.header(k,v);
    const req=c.req.raw;
    const u=new URL(req.url);
    const path=u.pathname;
    if(!['GET','HEAD'].includes(req.method)) return c.text('Method not allowed',405,{Allow:'GET, HEAD'});
    const alias=id==='agency' && agencyRedirect(req.url,req.method);
    if(alias) return c.redirect(alias.location,301);
    if(u.origin!==plans[id].origin) return c.text('Unknown host',404);
    // The editor in the admin shows the page in a frame. It gets the original words and adds the draft itself.
    const send=async(html:string,status:200|404=200)=>{
      const own=req.headers.get('Sec-Fetch-Dest')==='iframe'?null:await changes(id);
      return c.html(own?edit(html,own):html,status);
    };
    const renderPage=(p:Article)=>{
      const index=discoverable(id,path)&&!u.search;
      if(index)c.header('X-Robots-Tag','index, follow');
      return send(layout(id,path,p,index));
    };
    if(path==='/index.html') return c.redirect('/',301);
    if(path==='/favicon.svg') return c.body(favicon(id),200,{'Content-Type':'image/svg+xml'});
    if(path==='/robots.txt') return c.text('User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: '+url(id,'/sitemap.xml')+'\n');
    if(path==='/sitemap.xml') return c.body('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap+'</urlset>',200,{'Content-Type':'application/xml'});
    if(publicMedia[id].some(file=>'/'+file===path)||['/site.css','/site.js','/appearance.js'].includes(path)||id==='agency'&&path==='/freelance-reviews.js') {
      const file=await c.env.ASSETS.fetch(new Request(url(id,path)));
      if(file.status!==200 || !file.body)return c.text('Missing asset',404);
      // Only the exact current version may be kept for a year. During a release or a
      // rollback, an address from another version must not store these bytes.
      const version=u.searchParams.get('v');
      const cache=version?(asset(path)===path+'?v='+version?'public, max-age=31536000, immutable':'no-store'):
        /\.(?:woff2|webp)$/.test(path)?'public, max-age=2592000':'no-cache';
      return c.body(file.body,200,{'Content-Type':file.headers.get('content-type')!,'Cache-Control':cache});
    }
    // Search, catalogue filters and nothing else. Drop referral tags and unknown parameters
    // instead of refusing the visit, and send a trailing slash to the canonical address.
    const page=Object.hasOwn(pages,path)?pages[path]:undefined;
    const searching=path==='/search' && (id==='docs'||id==='support');
    const trimmed=path.replace(/\/+$/,'')||'/';
    const known=trimmed==='/search'&&(id==='docs'||id==='support')?['q']:
      trimmed==='/'||Object.hasOwn(pages,trimmed)?[]:extra?.params??[];
    const unknown=[...new Set(u.searchParams.keys())].filter(key=>!known.includes(key));
    if(unknown.length || trimmed!==path){
      for(const key of unknown)u.searchParams.delete(key);
      // Build from the fixed origin so a path beginning with // cannot change the host.
      return c.redirect(url(id,trimmed)+(u.searchParams.size?'?'+u.searchParams:''),unknown.length?302:301);
    }
    if(u.searchParams.size && (u.searchParams.size!==new Set(u.searchParams.keys()).size || u.search.length>1500)) return c.text('Invalid query',400);
    if(searching){
      const parsed=query.safeParse(Object.fromEntries(u.searchParams));
      if(!parsed.success) return c.text('Enter a search term up to 80 characters.',400);
      const terms=parsed.data.q.toLowerCase().split(/\s+/);
      const hits=Object.entries(pages).flatMap(([path,p])=>{
        const heading=(path+' '+p.title).toLowerCase();
        const guide=extra?.searchText?.(path)??p.body.replace(/<[^>]*>/g,' ');
        const text=[heading,p.summary,guide].join(' ').toLowerCase();
        if(!terms.every(term=>text.includes(term)))return [];
        return [{path,weight:terms.filter(term=>heading.includes(term)).length}];
      }).sort((a,b)=>b.weight-a.weight).map(hit=>hit.path);
      if(extra?.search) return send(layout(id,path,extra.search(parsed.data.q,hits)));
      const body=search('Search again',parsed.data.q)+(hits.length?'<p role="status">'+hits.length+' matching article'+(hits.length===1?'':'s')+'</p>'+cards(pages,hits):
        '<p role="status">No matches. Try a shorter phrase or choose a help topic.</p><div class="actions">'+
        link('/agency','Agency enquiries')+link('/products','Kwelq Store product help')+link('/knowledge','Knowledge base')+'</div>');
      return send(layout(id,path,article('Search','Search results','<section class="wrap band support-results"><h1>Results for “'+esc(parsed.data.q)+'”</h1>'+body+'</section>')));
    }
    if(path==='/' || page) {
      if(!page)return renderPage(home);
      const custom=id==='docs'||(id==='agency'&&path==='/contact');
      const label={agency:'Kwelq',store:'Kwelq Store',docs:'Documentation',support:'Support'}[id];
      return renderPage(custom?page:{...page,body:prose(label,page)});
    }
    const result=await extra?.render(req,c.env);
    if(result instanceof Response) {
      const copy=new Headers(result.headers);
      for(const [k,v] of Object.entries(headers)) copy.set(k,v);
      return new Response(result.body,{status:result.status,headers:copy});
    }
    if(result) return renderPage(result);
    return send(layout(id,'/404',article('Page unavailable','Page unavailable','<div class="wrap copy"><h1>Page unavailable</h1>'+link('/','Back home →','button')+'</div>')),404);
  });
  return app;
}
