/* The window that opens when someone opens a Kwelq site. The four sites and the game shops share this file.
   The owner changes it, or turns it off, in the website editor of the admin. Until then each site shows its own words from OWN.
   What comes from the admin is added as text, never as HTML. */
(function(){
 var page=document.documentElement,place=page.dataset.place||(window.SHOP&&window.SHOP.site.id)||'',KEY='kwelq-popup',DAY=864e5;
 var game=function(name,title,line2,text,button,links){return {kicker:'Welcome to Kwelq '+name,title:title,line2:line2,text:text,button:button,links:links}};
 var OWN={
  fivem:game('FiveM','Build a server','players remember.','See our scripts, plan your launch with the free tools, or ask us to build what your server needs.',['Look around the shop','/products'],[['Free tools','/tools'],['Custom work','/custom-work'],['Get support','/support']]),
  redm:game('RedM','Build your','own frontier.','The free tools, the guides and our support are open now. You can also ask us to build what your server needs.',['Open the free tools','/tools'],[['Guidelines','/guidelines'],['Custom work','/custom-work'],['Get support','/support']]),
  minecraft:game('Minecraft','Build a world','people stay in.','The free tools, the guides and our support are open now. You can also ask us to build what your server needs.',['Open the free tools','/tools'],[['Guidelines','/guidelines'],['Custom work','/custom-work'],['Get support','/support']]),
  agency:{kicker:'Welcome to Kwelq',title:'Project stuck?',line2:'Let’s finish it.',text:'We build and repair websites, apps, automations and game servers. Tell us what works and what still fails.',button:['Start a project','https://requests.kwelq.com/enquiry'],links:[['Services','/services'],['Portfolio','/portfolio'],['Contact','/contact']]},
  store:{kicker:'Welcome to the Kwelq Store',title:'Pick your game.',line2:'Find its shop.',text:'FiveM, RedM and Minecraft each have their own Kwelq site, with free tools, guides and support.',button:['See all games','/#games'],links:[['FiveM','https://fivem.kwelq.com/'],['RedM','https://redm.kwelq.com/'],['Minecraft','https://minecraft.kwelq.com/']]}
 };
 // Somebody who needs help or is filling in a form is not interrupted.
 var QUIET=/^\/(support|track|checkout|payment|contact|quote|orders|refunds|privacy|legal|terms|custom-work\/|search)/;
 var data=null,box=null,dots=null,clock=0,timer=0,asked=false;
 function winter(){var d=new Date(),m=d.getMonth();return m===11||m===0&&d.getDate()<7}
 function own(){var d=OWN[place];return d?{on:true,look:winter()?'winter':'plain',every:'visit',kicker:d.kicker,title:d.title,line2:d.line2,text:d.text,links:d.links,button:d.button,code:'',ends:'',note:''}:null}
 function start(){return own()||{on:false,look:'plain',every:'visit',kicker:'Kwelq',title:'',line2:'',text:'',links:[],button:['',''],code:'',ends:'',note:''}}
 function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
 function art(html){var n=el('span');n.innerHTML=html;return n.firstChild}
 function link(cls,pair){
  var to=pair[1],a=el('a',cls,pair[0]);
  if(!/^(https:\/\/|\/(?!\/))/.test(to))to='/';
  // The preview of a shop is one page with # addresses.
  if(window.ROUTES&&page.dataset.routes!=='path'&&to[0]==='/')to='#'+(window.ROUTES.key(to)||'home');
  a.href=to;return a;
 }
 // The same window is not shown twice. A changed one counts as new.
 function sign(){var s=JSON.stringify([data.title,data.line2,data.text,data.code,data.ends]),h=0,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}
 function seen(){
  try{
   if(data.every==='visit')return sessionStorage.getItem(KEY)===sign();
   var was=(localStorage.getItem(KEY)||'').split(' ');
   return was[0]===sign()&&(data.every==='once'||Date.now()-Number(was[1])<DAY);
  }catch(e){return asked}
 }
 function keep(){asked=true;try{if(data.every==='visit')sessionStorage.setItem(KEY,sign());else localStorage.setItem(KEY,sign()+' '+Date.now())}catch(e){/* Storage is off */}}
 function over(){return !!data.ends&&!(Date.parse(data.ends)>Date.now())}
 function tick(cells){
  var left=Math.max(0,Math.floor((Date.parse(data.ends)-Date.now())/1000)),v=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
  if(!left&&!window.LIVE.framed)return close();
  cells.forEach(function(c,i){c.textContent=(v[i]<10?'0':'')+v[i]});
 }
 function copy(b){
  var done=function(){b.textContent='Copied'},code=box.querySelector('.kp-code strong');
  var pick=function(){var r=document.createRange(),s=getSelection();r.selectNodeContents(code);s.removeAllRanges();s.addRange(r);b.textContent='Selected'};
  if(navigator.clipboard)navigator.clipboard.writeText(data.code).then(done,pick);else pick();
 }
 function draw(){
  var inner=el('div','kp-in'),x=el('button','kp-x'),h=el('h2'),spot=el('div','kp-spot'),row;
  clearInterval(clock);if(dots)dots.drop();
  box.dataset.look=data.look;
  x.type='button';x.setAttribute('aria-label','Close');x.append(art('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'));x.addEventListener('click',close);
  if(data.look==='winter'){
   var wire='M0 4',bulbs=el('div','kp-bulbs'),i,b;
   bulbs.setAttribute('aria-hidden','true');
   for(i=0;i<5;i++)wire+=' Q'+(i*20+10)+' 40 '+(i+1)*20+' 4';
   for(i=0;i<15;i++){b=el('i');var u=(i%3+.5)/3;b.style.left=(Math.floor(i/3)+u)*20+'%';b.style.top=4+72*u*(1-u)+'px';bulbs.append(b)}
   inner.append(art('<svg class="kp-lights" viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d="'+wire+'"/></svg>'),bulbs);
  }
  h.id='kp-title';if(data.title)h.append(el('b','',data.title));if(data.line2)h.append(data.line2);
  if(data.kicker)inner.append(el('p','kp-kick',data.kicker));
  inner.append(h,spot);if(data.text)inner.append(el('p','kp-text',data.text));
  if(data.ends){
   row=el('div','kp-row kp-time');row.setAttribute('role','timer');
   var cells=['days','hours','min','sec'].map(function(n){var c=el('div'),v=el('b');c.append(v,el('span','',n));row.append(c);return v});
   inner.append(row);
  }else if((data.links||[]).length){row=el('div','kp-row');data.links.forEach(function(l){row.append(link('',l))});inner.append(row)}
  if(data.code){
   var ticket=el('div','kp-code'),words=el('div'),b2=el('button','','Copy');
   b2.type='button';b2.setAttribute('aria-label','Copy the code '+data.code);b2.addEventListener('click',function(){copy(b2)});
   words.append(el('small','','Your code'),el('strong','',data.code));ticket.append(words,b2);inner.append(ticket);
  }
  if(data.button&&data.button[0]){var go=link('kp-go',data.button);go.append(art('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'));inner.append(go)}
  if(data.note)inner.append(el('p','kp-note',data.note));
  inner.append(x);box.replaceChildren(inner);
  if(data.ends){tick(cells);clock=setInterval(function(){tick(cells)},1000)}
 }
 function show(){
  if(!data||!data.title&&!data.line2)return close();
  var again=!!box&&box.open;
  if(!box){
   box=el('dialog','kp');box.tabIndex=-1;box.autofocus=true;box.setAttribute('aria-labelledby','kp-title');box.setAttribute('translate','no');
   box.addEventListener('close',function(){clearInterval(clock);if(dots)dots.drop();dots=null});
   box.addEventListener('click',function(e){
    // A click beside the window lands on the dialog itself.
    if(e.target===box)return close();
    var a=e.target.closest('a');if(!a)return;
    if(window.LIVE.framed)e.preventDefault();
    if(!(e.ctrlKey||e.metaKey||e.shiftKey))close();
   });
  }
  if(!box.isConnected)document.body.append(box);
  draw();if(!box.open){box.showModal();box.focus({preventScroll:true})}
  if(window.DOTS&&'ResizeObserver' in window){dots=window.DOTS.make(box.querySelector('.kp-spot'),window.DOTS.mark,{now:true,done:again,most:innerWidth<700?1600:3000,least:1.7,snow:data.look==='winter'?(innerWidth<700?22:38):0});if(dots)dots.play()}
 }
 function close(){if(box&&box.open)box.close()}
 function busy(){return document.hidden||document.querySelector('dialog[open],.search-overlay:not([hidden]),.cd-wrap.open,.drawer-open,.kc-on')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).nodeName)}
 function wait(){
  clearTimeout(timer);
  timer=setTimeout(function(){
   if(!data||!data.on||over()||seen()||QUIET.test(location.pathname)||/^#bought=/.test(location.hash))return;
   if(busy())return wait();
   keep();show();
  },1100);
 }
 window.WELCOME={
  own:start(),
  // Called with the owner's version, or with nothing when there is none.
  set:function(d){
   data=d||own();
   if(window.LIVE.framed){if(box&&box.open)show();return}
   if(!asked)wait();
  },
  // In the editor the window opens only while it is being edited.
  look:function(on){if(on)show();else close()}
 };
})();
