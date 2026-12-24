/* The chat in the corner of every Kwelq site. The four sites and the game shops share this file.
   Answers come from chat.kwelq.com. The talk stays in this browser tab and is gone when it closes. */
(function(){
 var API='https://chat.kwelq.com/ask',MAX=500,KEY='kwelq-chat';
 var shop=window.SHOP&&window.SHOP.site;
 var host=/^(?:(\w+)\.)?kwelq\.com$/.exec(location.hostname);
 var site=shop?shop.id:host?host[1]||'agency':(/\b(agency|store|docs|support)\b/.exec(document.body&&document.body.className)||[])[1];
 if(!site)return;
 var NAMES={agency:'Kwelq',store:'Kwelq Store',docs:'Kwelq Docs',support:'Kwelq Support'};
 var ASKS={agency:['How much does it cost?','Finish my app','Discount code'],store:['Which games?','Can I buy now?','Discount code'],docs:['How do I install?','My script has an error','Talk to a person'],support:['Where is my order?','Track my request','Talk to a person']};
 var name=shop?'Kwelq '+shop.name:NAMES[site],asks=ASKS[site]||['Can I buy now?','Custom script','Discount code'];
 var log=[],busy=false,panel,list,form,input,send,opener;
 function el(tag,cls,text){
  var n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
 }
 function icon(d){
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',d);s.append(p);return s;
 }
 function keep(open){
  try{sessionStorage.setItem(KEY,JSON.stringify({open:open,log:log.slice(-30)}))}catch(e){}
 }
 // Only Kwelq's own pages become links, whatever the answer says.
 function safe(href){
  try{var u=new URL(href);return u.protocol==='https:'&&/(^|\.)kwelq\.com$/.test(u.hostname)?u:null}catch(e){return null}
 }
 function day(iso){return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}
 function copy(code,button){
  var done=function(){button.textContent='Copied'};
  if(navigator.clipboard)navigator.clipboard.writeText(code).then(done,function(){getSelection().selectAllChildren(button.previousSibling)});
  else getSelection().selectAllChildren(button.previousSibling);
 }
 function bubble(m){
  var row=el('div','kc-msg '+(m.me?'kc-me':'kc-it'));
  row.append(el('span','kc-sr',m.me?'You: ':'Kwelq helper: '),el('p','',m.text));
  (m.codes||[]).forEach(function(c){
   var box=el('div','kc-code'),line=el('div'),b=el('button','','Copy');
   b.type='button';b.setAttribute('aria-label','Copy code '+c.code);
   line.append(el('strong','',c.code),b);
   box.append(line,el('small','',c.text+(c.ends?'. Ends '+day(c.ends):'')));
   b.addEventListener('click',function(){copy(c.code,b)});row.append(box);
  });
  var links=(m.links||[]).filter(function(l){return l&&safe(l[1])});
  if(links.length){
   var nav=el('div','kc-links');
   links.forEach(function(l){
    var a=el('a','',l[0]),u=safe(l[1]);a.href=u.href;
    if(u.hostname!==location.hostname){a.target='_blank';a.rel='noopener';a.append(el('span','kc-sr',' (opens in a new tab)'))}
    nav.append(a);
   });
   row.append(nav);
  }
  if(m.ai)row.append(el('small','kc-note','Written by AI. Check important details with support.'));
  return row;
 }
 function chips(items){
  var box=el('div','kc-asks');
  items.forEach(function(t){
   var b=el('button','',t);b.type='button';
   b.addEventListener('click',function(){ask(t)});box.append(b);
  });
  return box;
 }
 function down(){list.scrollTop=list.scrollHeight}
 function draw(){
  list.replaceChildren(bubble({text:'Hi! I am the automatic helper for '+name+'. Ask me where to find something, how things work, or for a discount code. English and বাংলা both work.'}));
  log.forEach(function(m){list.append(bubble(m))});
  var last=log[log.length-1];
  if(!last||last.asks)list.append(chips(last&&last.asks||asks));
  down();
 }
 function request(text){
  var before=log.filter(function(m){return m.me}).slice(-3,-1).map(function(m){return m.text}),q={site:site,text:text,before:before};
  if(window.KWELQ_CHAT)return window.KWELQ_CHAT(q);
  return fetch(API,{method:'POST',credentials:'omit',headers:{'content-type':'application/json'},body:JSON.stringify(q)}).then(function(r){
   if(r.status===429)throw Error('slow');
   if(!r.ok)throw Error('closed');
   return r.json();
  });
 }
 function ask(text){
  text=text.trim().slice(0,MAX);
  if(!text||busy)return;
  busy=true;send.disabled=true;
  log.push({me:true,text:text});draw();keep(true);
  var wait=el('div','kc-msg kc-it kc-wait');wait.append(el('span','kc-sr','Looking for an answer'),el('i'),el('i'),el('i'));list.append(wait);down();
  request(text).then(function(a){
   if(!a||typeof a.text!=='string')throw Error('closed');
   log.push({text:a.text,links:a.links,codes:a.codes,asks:a.asks,ai:a.ai});
  }).catch(function(e){
   log.push(e.message==='slow'?{text:'That was a lot of questions. Please wait a minute and ask again.'}:{text:'I cannot answer right now. A person can help you through support.',links:[['Get support','https://support.kwelq.com/contact']]});
  }).then(function(){busy=false;send.disabled=false;draw();keep(!panel.hidden)});
 }
 function show(open,quiet){
  panel.hidden=!open;opener.setAttribute('aria-expanded',open);opener.classList.toggle('kc-on',open);
  opener.setAttribute('aria-label',open?'Close chat':'Open chat');
  keep(open);
  if(open){down();if(!quiet)input.focus()}else if(!quiet)opener.focus();
 }
 function start(){
  var box=el('div','kc'),head=el('div','kc-head'),title=el('div'),shut=el('button','kc-shut'),label=el('label','kc-sr','Your question'),foot=el('p','kc-foot','Some answers use AI. Do not share passwords or card details.');
  box.setAttribute('translate','no');if(shop)box.classList.add('kc-shop');
  opener=el('button','kc-open');opener.type='button';opener.setAttribute('aria-controls','kc-panel');
  opener.append(icon('M21 11.500a8 8 0 0 1-8.500 8 9.500 9.500 0 0 1-3.800-.8L3 20.500l1.700-4.700A7.600 7.600 0 0 1 3.500 11.500a8.500 8.500 0 0 1 9-8 8.300 8.300 0 0 1 8.500 8zM8.500 11.500h.01M12.300 11.500h.01M16 11.500h.01'),icon('M6 6l12 12M18 6 6 18'));
  panel=el('section','kc-panel');panel.id='kc-panel';panel.setAttribute('aria-label','Chat with the Kwelq helper');
  title.append(el('strong','','Kwelq helper'),el('small','',name));
  shut.type='button';shut.setAttribute('aria-label','Close chat');shut.append(icon('M6 6l12 12M18 6 6 18'));head.append(title,shut);
  list=el('div','kc-list');list.setAttribute('role','log');list.setAttribute('aria-live','polite');list.tabIndex=0;list.setAttribute('aria-label','Messages');
  form=el('form','kc-form');input=el('input');input.id='kc-text';input.maxLength=MAX;input.autocomplete='off';input.placeholder='Ask a question';label.htmlFor='kc-text';
  send=el('button');send.type='submit';send.setAttribute('aria-label','Send');send.append(icon('M4 12h15M13 6l6 6-6 6'));
  form.append(label,input,send);panel.append(head,list,form,foot);box.append(panel,opener);document.body.append(box);
  var old={};try{old=JSON.parse(sessionStorage.getItem(KEY)||'{}')}catch(e){}
  if(Array.isArray(old.log))log=old.log.filter(function(m){return m&&typeof m.text==='string'});
  draw();
  // A phone shows the chat over the whole page, so it waits for a tap there.
  show(!!old.open&&!matchMedia('(max-width:560px)').matches,true);
  opener.addEventListener('click',function(){show(panel.hidden)});
  shut.addEventListener('click',function(){show(false)});
  form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=input.value;input.value='';ask(t);input.focus()});
  panel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();show(false)}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
