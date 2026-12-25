/* Customer reviews at the end of every home page. The four sites and the game shops share this file.
   It shows the reviews the owner has approved. Their rating and total come from the server, which counts them.
   Where Kwelq offers its freelance services, the reviews of that work move along with them.
   They are in freelance-reviews.js. The text says what they are about, so nobody takes them for reviews of a shop, and Kwelq's
   own average leaves them out. */
(function(){
 var API='https://requests.kwelq.com',loaded=null,watch=null;
 var FREELANCE=['fivem','redm','agency'],SET=8;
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
  head.append(person(r),r.score%1?partial(r.score):stars(r.score));li.append(head,el('blockquote','',r.quote));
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
 // Part of a star, as in 4.7.
 function partial(score){var n=average(score);n.removeAttribute('aria-hidden');n.setAttribute('role','img');n.setAttribute('aria-label',score+' out of 5');return n}
 function average(score){
  var n=el('span','rv-stars rv-avg','★★★★★');n.style.setProperty('--rv-part',score*20+'%');n.setAttribute('aria-hidden','true');return n;
 }
 function written(){
  var land;try{land=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
  return (window.KQ_FREELANCE||[]).map(function(r){return {display:r[0],country:r[1],place:land?land.of(r[1].toUpperCase()):'',score:r[2],subject:r[3],quote:r[4]}});
 }
 function draw(box,data){
  var home=box.dataset.site,freelance=FREELANCE.indexOf(home)>=0?written():[],write,pause;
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
  // The largest words belong to a customer: a short top review that still says something.
  var short=list.filter(function(r){return r.score===5&&r.quote.length<=220}),top=list.length>3&&(short.find(function(r){return r.quote.length>=60})||short[0]);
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
  // The page holds two sets of cards for each column. When one has moved out of sight, the next one takes its place.
  var narrow=matchMedia('(max-width:700px)'),moving=!still.matches,runs=[],held=false,away=false;
  function cards(reviews){var set=el('ul','rv-set');reviews.forEach(function(r){set.append(card(r))});return set}
  function fill(){
   var n=narrow.matches?1:2,columns=[];
   runs.forEach(function(r){r.stop()});runs=[];
   view.replaceChildren();view.classList.remove('rv-short');view.scrollTop=0;
   for(var i=0;i<n;i++){
    var part=list.filter(function(r,k){return k%n===i}),track=el('div','rv-track');
    if(!part.length)continue;
    track.append(cards(part.slice(0,SET)));view.append(track);columns.push([track,part]);
   }
   var enough=columns.every(function(c){return c[0].offsetHeight>view.clientHeight});
   view.classList.toggle('rv-short',!enough);
   if(pause)pause.hidden=!enough;
   box.classList.toggle('rv-moving',enough&&moving);box.classList.toggle('rv-still',enough&&!moving);
   if(enough&&!moving)view.tabIndex=0;else view.removeAttribute('tabindex');
   if(enough&&moving)runs=columns.map(function(c,k){return run(c[0],c[1],k%2===1)});
   else columns.forEach(function(c){c[0].replaceChildren(cards(c[1]))});
   sync();
  }
  // Moves one column a set further, again and again. down: the cards come from the top.
  function run(track,part,down){
   var at=0,size=Math.min(SET,part.length),now=null,over=false;
   function next(){
    var set=[];
    for(var i=0;i<size;i++)set.push(part[(at+i)%part.length]);
    at=(at+size)%part.length;set=cards(set);
    // Cards that are still on their way in. Screen readers skip them.
    set.setAttribute('aria-hidden','true');
    if(down)track.prepend(set);else track.append(set);
   }
   function step(){
    if(over||!track.isConnected)return;
    if(now)(down?track.lastChild:track.firstChild).remove();
    next();
    var far=track.lastChild.offsetTop-track.firstChild.offsetTop,ends=['translateY(0)','translateY('+-far+'px)'];
    (down?track.lastChild:track.firstChild).removeAttribute('aria-hidden');
    now=track.animate({transform:down?ends.reverse():ends},{duration:far/28*1000});
    now.onfinish=step;sync();
   }
   track.replaceChildren();next();step();
   return {play:function(on){if(now)on?now.play():now.pause()},stop:function(){over=true;if(now)now.cancel()}};
  }
  function sync(){var on=moving&&!held&&!away;runs.forEach(function(r){r.play(on)})}
  function move(on){moving=on;fill();label()}
  function label(){pause.textContent=moving?'Pause':'Play';pause.setAttribute('aria-label',moving?'Pause moving reviews':'Play moving reviews')}
  pause=el('button');pause.type='button';acts.append(pause);
  pause.addEventListener('click',function(){move(!moving)});
  label();fill();
  view.addEventListener('mouseenter',function(){held=true;sync()});view.addEventListener('mouseleave',function(){held=false;sync()});
  narrow.addEventListener('change',function(){if(box.isConnected&&view.isConnected)fill()});
  if(watch)watch.disconnect();
  if('IntersectionObserver' in window){
   watch=new IntersectionObserver(function(seen){away=!seen[seen.length-1].isIntersecting;sync()});
   watch.observe(box);
  }
 }
 function show(){
  var box=document.querySelector('[data-reviews]');
  if(!box)return;
  loaded=loaded||fetch(API+'/public/reviews',{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(d){return d||{open:false,total:0,average:null,reviews:[]}});
  var home=box.dataset.site,words=FREELANCE.indexOf(home)<0||window.KQ_FREELANCE?null:new Promise(function(done){
   var s=el('script');s.src=(home==='agency'?'/':'js/')+'freelance-reviews.js';s.onload=s.onerror=done;document.head.append(s);
  });
  Promise.all([loaded,words]).then(function(all){var data=all[0];if(box.isConnected&&!box.firstChild)draw(box,data)});
 }
 window.REVIEWS={show:show};
 show();
})();
