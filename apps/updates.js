(() => {
 const el=(tag,text,cls)=>{
   const n=document.createElement(tag);
   if(text!=null)n.textContent=text;
   if(cls)n.className=cls;
   return n;
 };
 const button=(label,action)=>{
   const b=el('button',label);
   b.type='button';b.addEventListener('click',action);return b;
 };
 const api='https://requests.kwelq.com';
 const options={credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'};
 const vote=document.querySelector('.kq-vote');
 if(vote){
   const buttons=[...vote.querySelectorAll('button')],note=vote.querySelector('[role=status]');
   const lock=value=>buttons.forEach(b=>b.disabled=value);
   const key='voted:'+location.pathname;
   try{if(sessionStorage.getItem(key)){lock(true);note.textContent='Feedback recorded.'}}catch{}
   buttons.forEach((b,i)=>b.addEventListener('click',async()=>{
     lock(true);
     try{
       const r=await fetch(api+'/helpful',{...options,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path:location.pathname,helpful:i===0})});
       if(!r.ok)throw Error();
       note.textContent='Thanks for your feedback.';
       try{sessionStorage.setItem(key,'1')}catch{}
     }catch{lock(false);note.textContent='Voting unavailable. Try again later.'}
   }));
 }
 const feed=document.querySelector('[data-editions]'),panel=document.querySelector('[data-reviews]');
 const site=['agency','store','docs','support'].find(k=>document.body.classList.contains(k));
 const game=document.querySelector('.gw[data-game]');
 if(game){
   const nav=game.querySelector('.game-nav'),current=nav?.querySelector('[aria-current]');
   if(current)nav.scrollLeft=current.getBoundingClientRect().left-nav.getBoundingClientRect().left-15;
 }
 if(!site||(!panel&&!feed&&!game))return;
 function display(data){
   if(!game||site!=='store')return;
   const config=data.games?.[game.dataset.game];
   if(!config||typeof config.hero!=='string'||typeof config.question!=='string'||!['open','help','products','motion'].every(k=>typeof config[k]==='boolean'))return;
   game.querySelector('.gw-copy p').textContent=config.hero;
   game.classList.toggle('gw-motion',config.motion);
   for(const a of game.querySelectorAll('a[data-request]')){
     const request=a.dataset.request;
     const kind=request.match(/^(service|support|product)\/[a-z0-9-]+(?:#setup-[a-z0-9-]+)?$/)?.[1];
     if(!kind)continue;
     if(kind==='product'&&a.closest('article')?.querySelector('p')&&a.closest('article').id)a.closest('article').querySelector('p').textContent=config.question;
     const enabled=config[{service:'open',support:'help',product:'products'}[kind]];
     a.querySelector('span').textContent=enabled?' ↗':' · paused';
     if(enabled){
       a.href=api+'/games/'+game.dataset.game+'/'+request;
       a.removeAttribute('aria-disabled');
     }
   }
 }
 function editions(rows){
   const kind=({'/portfolio':'Project','/services':'Service','/store':'Product'})[location.pathname];
   const entries=rows.filter(r=>!kind||kind===r.kind);
   if(!feed||!entries.length)return;
   const grid=el('div',null,'kq-cards');
   const filter=el('input');filter.type='search';filter.placeholder='Filter by name or platform';filter.setAttribute('aria-label',filter.placeholder);
   for(const r of entries){
     const card=el('article'),s=r.spec;
     if(site==='store'&&s.art){
       const img=el('img');img.src='/kq-'+encodeURIComponent(s.art)+'-512.webp';img.alt='';img.loading='lazy';card.append(img);
     }
     card.append(el('small',[r.kind,s.platform,s.version].filter(Boolean).join(' · ')),el('h3',r.title),el('p',r.copy));
     if(s.compatibility||s.licence||s.steps){
       const detail=el('details');detail.append(el('summary','Details'));
       for(const [key,v] of [['Compatibility',s.compatibility],['Licence',s.licence],['Next steps',s.steps]])if(v)detail.append(el('strong',key),el('p',v));
       card.append(detail);
     }
     const action={Product:['Request this item','order'],Service:['Discuss this service','enquiry'],Project:['Start a similar project','enquiry'],Guide:['Ask for help','ticket']}[r.kind];
     if(action){
       const a=el('a',action[0]+' ↗');a.href=api+'/'+action[1]+'#'+encodeURIComponent(r.title);card.append(a);
     }
     grid.append(card);
   }
   feed.append(el('h2',kind?'Latest '+kind.toLowerCase()+'s':'Latest updates'));
   const note=el('p');note.setAttribute('role','status');
   filter.addEventListener('input',()=>{
     let found=0;
     for(const n of grid.children)if(!(n.hidden=!n.textContent.toLowerCase().includes(filter.value.trim().toLowerCase())))found++;
     note.textContent=found?'':'No matches. Try a different name or platform.';
   });
   if(entries.length>1)feed.append(filter,note);
   feed.append(grid);feed.hidden=false;
 }
 function reviews(rows){
   if(!panel||!rows.length)return;
   for(let i=rows.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]];
   }
   rows.sort((a,b)=>Number(b.featured)-Number(a.featured));
   const bar=el('div',null,'tool-head'),grid=el('div',null,'kq-cards'),nav=el('div',null,'tool-actions');
   bar.append(el('h2','Customer reviews'),nav);
   const mobile=matchMedia('(max-width: 820px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
   let offset=0,paused=reduce.matches,start=null;
   const size=()=>Math.min(rows.length,mobile.matches?1:3);
   function render(step=0){
     offset=(offset+step+rows.length)%rows.length;
     nav.hidden=rows.length<=size();
     grid.replaceChildren();
     for(let i=0;i<size();i++){
       const r=rows[(offset+i)%rows.length],card=el('article');
       card.append(el('small',r.score+' / 5 · '+r.subject),el('blockquote',r.quote),el('strong',r.display));
       if(r.reply)card.append(el('p','Kwelq · '+r.reply));
       grid.append(card);
     }
   }
   const toggle=button('',()=>{paused=!paused;state()});
   function state(){toggle.textContent=paused?'Play':'Pause';grid.setAttribute('aria-live',paused?'polite':'off')}
   function move(n){paused=true;state();render(n)}
   nav.append(button('Previous',()=>move(-size())),toggle,button('Next',()=>move(size())));
   panel.append(bar,grid);panel.hidden=false;panel.tabIndex=0;
   panel.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-size():size())}});
   grid.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});
   grid.addEventListener('touchend',e=>{
     const dx=e.changedTouches[0].clientX-start;
     if(start!=null&&Math.abs(dx)>60)move(dx<0?size():-size());start=null;
   });
   mobile.addEventListener('change',()=>render());
   reduce.addEventListener('change',()=>{if(reduce.matches){paused=true;state()}});
   state();render();
   if(rows.length>1)setInterval(()=>{
     if(!paused&&!nav.hidden&&!document.hidden&&!panel.matches(':hover,:focus-within'))render(size());
   },8000);
 }
 const endpoint=api+'/public/'+site;
 if(game){
   // Keep a feed decision for at most one minute, only while this page is visible.
   let pending,timer;
   function revoke(){
     clearTimeout(timer);
     pending?.abort();
     for(const a of game.querySelectorAll('a[data-request]')){
       a.removeAttribute('href');
       a.setAttribute('aria-disabled','true');
       a.querySelector('span').textContent=' · unavailable';
     }
   }
   function refresh(){
     revoke();
     if(document.hidden)return;
     timer=setTimeout(refresh,60000);
     const controller=pending=new AbortController();
     fetch(endpoint,{...options,cache:'no-store',signal:controller.signal})
       .then(r=>r.ok?r.json():null)
       .then(data=>{if(data&&!controller.signal.aborted)display(data)})
       .catch(()=>{});
   }
   document.addEventListener('visibilitychange',refresh);
   window.addEventListener('pagehide',revoke);
   window.addEventListener('offline',revoke);
   window.addEventListener('online',refresh);
   window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
   refresh();
 }else{
   fetch(endpoint,options).then(r=>r.ok?r.json():null).then(data=>{
     if(data){editions(data.entries);reviews(data.reviews)}
   }).catch(()=>{});
 }
})();

;(()=>{
 if(!document.body.classList.contains('docs'))return;
 const from=location.hash.match(/^#from-(fivem|redm|minecraft|terraria|valheim|luanti|rust|ark|factorio)(\?framework=[a-z0-9-]{1,32})?$/);
 if(from){
   const back=document.createElement('a');
   back.href='https://store.kwelq.com/games/'+from[1]+'/guides'+(from[2]||'');
   back.textContent='← Back to game guides';
   back.className='wrap';document.querySelector('main')?.prepend(back);
 }
 const finder=document.querySelector('input[name=q]');
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&finder&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')){
   e.preventDefault();finder.focus();
  }
 });
 const btn=document.querySelector('[data-copy-guide]');
 if(!btn)return;
 const progress=document.createElement('progress');progress.className='guide-meter';progress.setAttribute('aria-label','Reading progress');progress.max=100;
 document.body.append(progress);
 function measure(){progress.value=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)}
 addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);measure();
 if(navigator.clipboard){
  btn.hidden=false;btn.onclick=async()=>{
   try{await navigator.clipboard.writeText(location.origin+location.pathname);btn.nextElementSibling.textContent='Link copied.'}
   catch{btn.nextElementSibling.textContent='Copy the address from your browser.'}
  };
 }
})();
