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
 const feed=document.querySelector('[data-editions]');
 const site=['agency','store','docs','support'].find(k=>document.body.classList.contains(k));
 if(!site||!feed)return;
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
 const endpoint=api+'/public/'+site;
 fetch(endpoint,options).then(r=>r.ok?r.json():null).then(data=>{
   if(data)editions(data.entries);
 }).catch(()=>{});
})();

;(()=>{
 if(!document.body.classList.contains('docs'))return;
 const from=location.hash.match(/^#from-(fivem|redm|minecraft)(\?framework=[a-z0-9-]{1,32})?$/);
 if(from){
   const back=document.createElement('a');
   back.href='https://'+from[1]+'.kwelq.com/guidelines';
   back.textContent='← Back to the game’s guidelines';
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
