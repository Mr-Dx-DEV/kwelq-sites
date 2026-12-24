/* The owner's own texts, pictures, notice and welcome window. The four sites and the game shops share this file.
   Everything comes from the website editor in the admin. New words are added as text, never as HTML.
   Inside the admin's frame it also tells the editor what was clicked. Nowhere else can this happen: only that address is asked and heard. */
(function(){
 var ADMIN='https://admin.kwelq.com',PICTURES='https://requests.kwelq.com/pictures/';
 var framed=window.parent!==window,editing=false,data={},texts={},images={},was=new WeakMap(),had=new WeakMap(),frame=null,watch=null,hooks={};
 function tidy(s){return s.replace(/\s+/g,' ').trim()}
 function plain(src){return src.split(/[?#]/)[0].replace(/^\/+/,'')}
 function skip(n){var p=n.parentNode;return !p||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|OPTION)$/.test(p.nodeName)||p.closest('.kw-note,.kp,[translate=no]')}
 // The words of the site itself, also after the owner's words took their place.
 function first(n){var o=was.get(n);return o&&o.now===n.nodeValue?o.first:n.nodeValue}
 function word(n){
  var o=first(n),key=tidy(o);if(!key||skip(n))return;
  var next=Object.prototype.hasOwnProperty.call(texts,key)?(texts[key]?o.match(/^\s*/)[0]+texts[key]+o.match(/\s*$/)[0]:''):o;
  if(n.nodeValue!==next)n.nodeValue=next;
  if(next!==o)was.set(n,{first:o,now:next});else was.delete(n);
 }
 function image(i){
  var o=had.get(i),src=i.getAttribute('src')||'';
  if(!o||src!==o.now)o={src:src,set:i.getAttribute('srcset'),now:src};
  var key=plain(o.src),next=Object.prototype.hasOwnProperty.call(images,key)?images[key]:o.src;
  if(src!==next){
   o.now=next;had.set(i,o);i.setAttribute('src',next);
   if(next!==o.src)i.removeAttribute('srcset');else if(o.set)i.setAttribute('srcset',o.set);
  }
 }
 function walk(root){
  if(root.nodeType===3)return word(root);
  if(root.nodeType!==1)return;
  if(root.nodeName==='IMG')image(root);
  var t=document.createTreeWalker(root,4),list=[],n;
  while((n=t.nextNode()))list.push(n);
  list.forEach(word);Array.prototype.forEach.call(root.getElementsByTagName('img'),image);
 }
 function notice(){
  var n=data.notice,old=document.querySelector('.kw-note'),bar,a;
  if(old)old.remove();
  if(!n||!n.on||!n.text)return;
  bar=document.createElement('div');bar.className='kw-note';bar.dataset.look=n.look;bar.setAttribute('role','note');
  if(/^(https:\/\/|\/(?!\/))/.test(n.link||'')){a=document.createElement('a');a.href=n.link;a.textContent=n.text;bar.append(a)}else bar.textContent=n.text;
  document.body.insertBefore(bar,document.body.querySelector('.skip')?document.body.querySelector('.skip').nextSibling:document.body.firstChild);
 }
 function apply(d){
  data=d||{};texts={};images={};
  (data.texts||[]).forEach(function(t){texts[t[0]]=t[1]});
  (data.images||[]).forEach(function(t){if(t[1].indexOf(PICTURES)===0||!/^[a-z]+:|^\/\//i.test(t[1]))images[t[0]]=t[1]});
  notice();walk(document.body);if(window.WELCOME)window.WELCOME.set(data.popup);
  if(!watch&&(framed||(data.texts||[]).length||(data.images||[]).length)){
   watch=new MutationObserver(function(list){list.forEach(function(m){
    if(m.type==='characterData')word(m.target);
    else if(m.type==='attributes')image(m.target);
    else Array.prototype.forEach.call(m.addedNodes,walk);
   })});
   watch.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['src']});
  }
 }
 // ---------- Inside the editor ----------
 function mark(box){
  if(!frame){frame=document.createElement('div');var s=frame.style;s.position='fixed';s.zIndex='2147483647';s.pointerEvents='none';s.border='2px solid #4f66ff';s.borderRadius='6px';s.background='rgba(79,102,255,.12)';document.documentElement.append(frame)}
  frame.style.display=box?'block':'none';
  if(box){frame.style.left=box.left-4+'px';frame.style.top=box.top-4+'px';frame.style.width=box.width+8+'px';frame.style.height=box.height+8+'px'}
 }
 function words(root){var t=document.createTreeWalker(root,4),list=[],n;while((n=t.nextNode()))if(/[^\s→↗]/.test(first(n))&&!skip(n))list.push(n);return list}
 function area(n){var r=document.createRange();r.selectNodeContents(n);return r.getBoundingClientRect()}
 function inside(b,e){return e.clientX>=b.left-3&&e.clientX<=b.right+3&&e.clientY>=b.top-3&&e.clientY<=b.bottom+3}
 // The text or the picture under the pointer. A text wins over a picture behind it.
 function under(e){
  var stack=document.elementsFromPoint(e.clientX,e.clientY),i,j,kids;
  for(i=0;i<stack.length;i++){
   if(stack[i].closest('.kw-note'))return null;
   kids=stack[i].childNodes;
   for(j=0;j<kids.length;j++)if(kids[j].nodeType===3&&tidy(first(kids[j]))&&!skip(kids[j])&&inside(area(kids[j]),e))return {node:kids[j],box:area(kids[j])};
   if(stack[i].nodeName==='IMG')return {img:stack[i],box:stack[i].getBoundingClientRect()};
   // Beside the words, but still on a button with one text.
   if(/^(A|BUTTON)$/.test(stack[i].nodeName)&&(kids=words(stack[i])).length===1)return {node:kids[0],box:area(kids[0])};
  }
  return null;
 }
 function choose(hit){
  var out={kwelq:'pick'},all,n,key,o;
  if(hit.node){
   key=tidy(first(hit.node));all=document.createTreeWalker(document.body,4);out.places=0;
   while((n=all.nextNode()))if(!skip(n)&&tidy(first(n))===key)out.places++;
   out.kind='text';out.original=key;
  }else{
   o=had.get(hit.img);key=o&&o.now===hit.img.getAttribute('src')?o.src:hit.img.getAttribute('src')||'';
   out.kind=/^data:/.test(key)?'drawn':key.indexOf(PICTURES)===0?(hooks.kind?hooks.kind(key):'product'):'image';out.original=out.kind==='image'?plain(key):'picture';
  }
  parent.postMessage(out,ADMIN);
 }
 function hello(){if(framed)parent.postMessage({kwelq:'hello',place:hooks.place,path:location.pathname+location.hash,base:Object.assign({popup:window.WELCOME&&window.WELCOME.own},hooks.base)},ADMIN)}
 function start(options){
  hooks=options||{};
  if(options.data)apply(options.data);
  if(!framed)return;
  addEventListener('message',function(e){
   if(e.source!==parent||e.origin!==ADMIN||!e.data)return;
   if(e.data.kwelq==='look'){if(window.WELCOME)window.WELCOME.look(e.data.part==='popup');if(!e.data.part||e.data.part==='popup')return;if(hooks.look&&hooks.look(e.data.part))return;var part=document.querySelector('[data-part="'+String(e.data.part).replace(/[^a-z]/g,'')+'"]');if(part)part.scrollIntoView({block:'center'});return}
   if(e.data.kwelq!=='draft')return;
   editing=e.data.select===true;mark(null);
   if(hooks.draft&&hooks.draft(e.data.data||{}))return;
   apply(e.data.data);
  });
  ['click','mousedown','mouseup','pointerdown','submit','keydown'].forEach(function(type){addEventListener(type,function(e){
   if(!editing||e.target.closest&&e.target.closest('.kp')||type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;
   e.preventDefault();e.stopImmediatePropagation();
   if(type==='click'){var hit=under(e);if(hit){mark(hit.box);choose(hit)}}
  },true)});
  addEventListener('mousemove',function(e){if(editing){var hit=under(e);mark(hit&&hit.box);document.documentElement.style.cursor=hit?'pointer':''}else document.documentElement.style.cursor=''},{passive:true});
  addEventListener('scroll',function(){if(frame)mark(null)},{passive:true,capture:true});
  hello();addEventListener('popstate',hello);
 }
 window.LIVE={start:start,framed:framed,apply:apply};
 // The four sites put the owner's changes in the page before they send it. The browser only does it when the server could not.
 var place=document.documentElement.dataset.place;
 if(!place)return;
 if(framed)start({place:place});
 else if(document.documentElement.dataset.live==='1'){
  // The page holds the owner's words already. Only the window still has to know what it shows.
  var popup;try{popup=JSON.parse(document.documentElement.dataset.popup||'null')}catch(e){popup={on:false}}
  if(window.WELCOME)window.WELCOME.set(popup);
 }else fetch('https://requests.kwelq.com/content/'+place,{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.ok?r.json():null}).then(function(r){if(r&&r.data)start({place:place,data:r.data})}).catch(function(){});
})();
