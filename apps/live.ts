import { escapeHtml as esc } from './escape';
// The owner's changes from the website editor: words, pictures, one notice and the welcome window. The page is complete without them.
type Changes={texts?:[string,string][],images?:[string,string][],notice?:{on:boolean,text:string,link:string,look:string},popup?:unknown};
const API='https://requests.kwelq.com/content/',PICTURES='https://requests.kwelq.com/pictures/',KEEP=60_000;
let kept:{at:number,data:Changes|null}|undefined;
async function ask(id:string){
  try{
    const r=await fetch(API+id,{signal:AbortSignal.timeout(900)});
    const body=r.ok?await r.json() as {data?:Changes}:null;
    if(body?.data)kept={at:Date.now(),data:body.data};
    else kept={at:Date.now(),data:kept?.data??null};
  }catch{kept={at:Date.now(),data:kept?.data??null}} // An old answer is better than none.
}
/** Null when the server never got an answer. Then the browser asks. */
export async function changes(id:string):Promise<Changes|null>{
  // One visit in a minute asks. A visit never waits for the answer of another one, which Workers do not allow.
  if(!kept||Date.now()-kept.at>KEEP)await ask(id);
  return kept?.data??null;
}
const names:Record<string,string>={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
const decode=(s:string)=>s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi,(all,d,x,n)=>d?String.fromCodePoint(Number(d)):x?String.fromCodePoint(parseInt(x,16)):names[n]??all);
const tidy=(s:string)=>s.replace(/\s+/g,' ').trim();
/** Puts the owner's words and pictures in a finished page. It works like live.js, so the editor and the site agree. */
export function edit(html:string,c:Changes):string{
  const texts=new Map(c.texts),images=new Map(c.images),start=html.indexOf('<body'),n=c.notice;
  let body=html.slice(start);
  if(texts.size||images.size)body=body.replace(/<(script|style|textarea|option)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g,(part,raw)=>{
    if(raw)return part;
    if(part[0]!=='<'){
      const next=texts.get(tidy(decode(part)));
      return next===undefined?part:next?part.match(/^\s*/)![0]+esc(next)+part.match(/\s*$/)![0]:'';
    }
    const src=/^<img\b/i.test(part)&&/\ssrc="([^"]*)"/.exec(part)?.[1];
    const next=src&&images.get(decode(src).split(/[?#]/)[0]!.replace(/^\/+/,''));
    return next&&(next.startsWith(PICTURES)||!/^[a-z]+:|^\/\//i.test(next))?part.replace(/\ssrcset="[^"]*"/,'').replace(/\ssrc="[^"]*"/,()=>' src="'+esc(next)+'"'):part;
  });
  if(n?.on&&n.text){
    const text=/^(?:https:\/\/|\/(?!\/))/.test(n.link)?'<a href="'+esc(n.link)+'">'+esc(n.text)+'</a>':esc(n.text);
    body=body.replace(/<header\b/,()=>'<div class="kw-note" role="note" data-look="'+esc(n.look)+'">'+text+'</div><header');
  }
  return html.slice(0,start).replace('<html ',()=>'<html data-live="1" '+(c.popup?'data-popup="'+esc(JSON.stringify(c.popup))+'" ':''))+body;
}
