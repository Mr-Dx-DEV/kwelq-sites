/* Customer reviews at the end of every home page. The four sites and the game shops share this file.
   It shows the reviews the owner has approved. Their rating and total come from the server, which counts them.
   Where Kwelq offers its freelance services, the reviews of that work move along with them. */
(function(){
 var API='https://requests.kwelq.com',loaded=null,watch=null;
 // Buyers' own words from the owner's two freelance profiles, pasted in by the owner. Never write, shorten or improve one.
 // The section says that they rate freelance work, so nobody takes them for reviews of a shop, and Kwelq's own average leaves them out.
 var FREELANCE={sites:['fivem','redm','agency'],reviews:[
  {display:'Mikelb',place:'United Kingdom',country:'gb',subject:'Bug fixes',score:5,quote:'very fast and knows what he is doing'}
 ]};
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
  var li=el('li','rv-card'),head=el('div','rv-top');
  head.append(person(r),stars(r.score));li.append(head,el('blockquote','',r.quote));
  if(r.reply)li.append(el('div','rv-reply','Kwelq: '+r.reply));
  return li;
 }
 // A letter in a circle stands for the person, and a flag for the country they chose.
 function person(r){
  var who=el('div','rv-who'),name=el('div'),face=el('span','rv-face',(r.display||'?').charAt(0).toUpperCase());
  face.setAttribute('aria-hidden','true');
  for(var i=0,h=0;i<r.display.length;i++)h=(h*31+r.display.charCodeAt(i))%360;
  face.style.setProperty('--rv-hue',h);
  name.append(el('strong','',r.display),el('small','',[r.place,r.subject].filter(Boolean).join(' · ')));
  who.append(face,name);
  if(/^[a-z]{2}$/.test(r.country||'')){
   var flag=el('img');flag.src=API+'/flags/'+r.country+'.svg';flag.alt='';flag.width=flag.height=22;flag.loading='lazy';flag.onerror=function(){flag.remove()};who.append(flag);
  }
  return who;
 }
 function average(score){
  var n=el('span','rv-stars rv-avg','★★★★★');n.style.setProperty('--rv-part',score*20+'%');n.setAttribute('aria-hidden','true');return n;
 }
 function draw(box,data){
  var home=box.dataset.site,freelance=FREELANCE.sites.indexOf(home)>=0?FREELANCE.reviews:[],write,pause;
  var list=data.reviews.slice().sort(function(a,b){return (b.site===home)-(a.site===home)}).concat(freelance);
  box.replaceChildren();
  if(data.open){write=el('a','','Write a review');write.href=API+'/review'+(home?'#'+home:'')}
  // Nothing is claimed before there is a real review.
  if(!list.length&&!write)return;
  var inner=el('div',box.dataset.wrap||'wrap'),grid=el('div','rv-grid'),side=el('div','rv-side'),view=el('div','rv-view'),acts=el('div','rv-acts');
  if(!list.length&&write)write.textContent='Leave the first review';
  if(list.length){
   side.append(el('span','rv-eyebrow','Customer reviews'),el('h2','',/^(agency|store|docs|support)$/.test(home)?'What clients say about Kwelq':'What server owners say about Kwelq'));
   side.append(el('p','','Real feedback only, in our customers’ own words.'+(!freelance.length?'':data.total?' Some of it is about our freelance work.':' These reviews are about our freelance work.')));
  }else side.append(el('h2','','Be the first to review Kwelq'),el('p','','Bought something or worked with us? Tell others how it went. We show reviews from real customers only.'));
  if(data.total){
   var sum=el('p','rv-total');
   sum.append(el('strong','',data.average.toFixed(1)+' out of 5'),average(data.average),el('span','','from '+data.total+(data.total===1?' review':' reviews')));
   side.append(sum);
  }
  // The largest words belong to a customer: the first short top review.
  var top=list.length>3&&list.find(function(r){return r.score===5&&r.quote.length<=220});
  if(top){
   var said=el('figure','rv-lead'),by=el('figcaption');
   by.append(person(top));said.append(el('blockquote','','“'+top.quote+'”'),by);side.append(said);
  }
  side.append(acts);if(write)acts.append(write);
  grid.append(side,view);inner.append(grid);box.append(inner);box.hidden=false;
  box.classList.toggle('rv-none',!list.length);
  view.setAttribute('role','region');view.setAttribute('aria-label','Customer reviews');
  if(!list.length)return view.remove();
  // Two columns that move in opposite directions, or one on a narrow screen. A short list stands still.
  var narrow=matchMedia('(max-width:700px)'),moving=!still.matches;
  function fill(){
   var n=narrow.matches?1:2,tracks=[];
   view.replaceChildren();view.classList.remove('rv-short');
   for(var i=0;i<n;i++){
    var part=list.filter(function(r,k){return k%n===i}),track=el('div','rv-track'),set=el('ul','rv-set');
    if(!part.length)continue;
    part.forEach(function(r){set.append(card(r))});track.append(set);view.append(track);tracks.push([track,set]);
   }
   var enough=tracks.every(function(t){return t[1].offsetHeight>view.clientHeight});
   view.classList.toggle('rv-short',!enough);
   if(pause)pause.hidden=!enough;
   if(!enough){box.classList.remove('rv-moving','rv-still');view.removeAttribute('tabindex');return}
   tracks.forEach(function(t){
    // The second copy only closes the loop. Screen readers skip it.
    var copy=t[1].cloneNode(true);copy.setAttribute('aria-hidden','true');t[0].append(copy);
    t[0].style.setProperty('--rv-time',Math.max(20,Math.round(t[1].offsetHeight/28))+'s');
   });
   move(moving);
  }
  function move(on){
   moving=on;box.classList.toggle('rv-moving',on);box.classList.toggle('rv-still',!on);
   if(on){view.scrollTop=0;view.removeAttribute('tabindex')}else view.tabIndex=0;
   pause.textContent=on?'Pause':'Play';pause.setAttribute('aria-label',on?'Pause moving reviews':'Play moving reviews');
  }
  pause=el('button');pause.type='button';acts.append(pause);
  pause.addEventListener('click',function(){move(!moving)});
  fill();narrow.addEventListener('change',function(){if(box.isConnected&&view.isConnected)fill()});
  if(watch)watch.disconnect();
  if('IntersectionObserver' in window){
   watch=new IntersectionObserver(function(seen){box.classList.toggle('rv-away',!seen[0].isIntersecting)});
   watch.observe(box);
  }
 }
 function show(){
  var box=document.querySelector('[data-reviews]');
  if(!box)return;
  loaded=loaded||fetch(API+'/public/reviews',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(d){return d||{open:false,total:0,average:null,reviews:[]}});
  loaded.then(function(data){if(box.isConnected&&!box.firstChild)draw(box,data)});
 }
 window.REVIEWS={show:show};
 show();
})();
