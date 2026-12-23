/* Customer reviews at the end of every home page. The four sites and the game shops share this file.
   It shows only reviews the owner has approved. The rating and the total come from the server, which counts them. */
(function(){
 var API='https://requests.kwelq.com',loaded=null,watch=null;
 var still=matchMedia('(prefers-reduced-motion: reduce)');
 function el(tag,cls,text){
  var n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
 }
 function stars(score){
  var n=el('span','rv-stars','★★★★★'.slice(0,score)+'☆☆☆☆☆'.slice(score));
  n.setAttribute('role','img');n.setAttribute('aria-label',score+' out of 5');return n;
 }
 function card(r){
  var li=el('li','rv-card'),who=el('div','rv-who'),name=el('div');
  li.append(stars(r.score),el('blockquote','',r.quote));
  if(r.reply)li.append(el('div','rv-reply','Kwelq: '+r.reply));
  if(/^[a-z]{2}$/.test(r.country)){
   var flag=el('img');flag.src=API+'/flags/'+r.country+'.svg';flag.alt='';flag.width=flag.height=32;flag.loading='lazy';who.append(flag);
  }
  name.append(el('strong','',r.display),el('small','',[r.place,r.subject].filter(Boolean).join(' · ')));
  who.append(name);li.append(who);return li;
 }
 function draw(box,data){
  var home=box.dataset.site,inner=el('div',box.dataset.wrap||'wrap'),write;
  box.replaceChildren();
  if(data.open){write=el('a','','Write a review');write.href=API+'/review'+(home?'#'+home:'')}
  if(!data.total){
   // Nothing is claimed before there is a real review.
   if(!write)return;
   var card0=el('div','rv-empty'),acts0=el('div','rv-acts'),row=el('div','rv-stars','☆☆☆☆☆');
   row.setAttribute('aria-hidden','true');write.textContent='Leave the first review';acts0.append(write);
   card0.append(row,el('h2','','Be the first to review Kwelq'),el('p','','Bought something or worked with us? Tell others how it went. We show reviews from real customers only.'),acts0);
   inner.append(card0);box.append(inner);box.hidden=false;return;
  }
  var head=el('div','rv-head'),title=el('div'),sum=el('p','rv-total'),avg=el('span','rv-stars rv-avg','★★★★★'),acts=el('div','rv-acts'),pause=el('button');
  avg.style.setProperty('--rv-part',data.average*20+'%');
  sum.append(avg,el('strong','',data.average.toFixed(1)+' out of 5'),el('span','','from '+data.total+(data.total===1?' review':' reviews')));
  title.append(el('h2','','What customers say'),sum);
  avg.setAttribute('aria-hidden','true');
  pause.type='button';acts.append(pause);if(write)acts.append(write);
  head.append(title,acts);inner.append(head);
  var view=el('div','rv-view'),track=el('div','rv-track'),set=el('ul','rv-set');
  view.setAttribute('role','region');view.setAttribute('aria-label','Customer reviews');
  data.reviews.slice().sort(function(a,b){return (b.site===home)-(a.site===home)}).forEach(function(r){set.append(card(r))});
  // The second copy only closes the loop. Screen readers skip it.
  var copy=set.cloneNode(true);copy.setAttribute('aria-hidden','true');
  track.append(set,copy);view.append(track);box.append(inner,view);box.hidden=false;
  function move(on){
   box.classList.toggle('rv-moving',on);box.classList.toggle('rv-still',!on);
   if(on){view.scrollLeft=0;view.removeAttribute('tabindex')}else view.tabIndex=0;
   pause.textContent=on?'Pause':'Play';pause.setAttribute('aria-label',on?'Pause moving reviews':'Play moving reviews');
   // The same calm speed for a short and a long list.
   if(on)track.style.setProperty('--rv-time',Math.max(20,Math.round(track.scrollWidth/2/45))+'s');
  }
  pause.addEventListener('click',function(){move(!box.classList.contains('rv-moving'))});
  move(!still.matches);
  if(watch)watch.disconnect();
  if('IntersectionObserver' in window){
   watch=new IntersectionObserver(function(list){box.classList.toggle('rv-away',!list[0].isIntersecting)});
   watch.observe(box);
  }
 }
 function show(){
  var box=document.querySelector('[data-reviews]');
  if(!box)return;
  loaded=loaded||fetch(API+'/public/reviews',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  loaded.then(function(data){if(data&&box.isConnected&&!box.firstChild)draw(box,data)});
 }
 window.REVIEWS={show:show};
 show();
})();
