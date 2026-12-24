/* Shapes and names made of thousands of small dots that fly in and come together. The four sites and the game shops share this file.
   An element with data-dots="name" shows the words in data-words ("Kwelq|FiveM", the second one in the accent colour).
   data-dots="mark" shows the Kwelq sign. The page is complete without them. */
(function(){
 var still=matchMedia('(prefers-reduced-motion: reduce)'),all=[],watch=null,FLY=1500,WAIT=700,REACH=74;
 var SIGN={
  shop:[40,40,[['M0 2h10v36H0zM13 2h9v12l9-12h9L27 20l13 18H29L13 17zM13 22l12 16H13z',0]]],
  ring:[274,268,[['M239 214 A133 134 0 1 0 192 254 L164 223 A94 96 0 1 1 211 185 Z',0],['M73 201V67H105V124L161 67H198Q204 68 201 74L144 133L118 158H105V201Z',0],['M118 158L144 132L274 266H218Z',1]]]
 };
 function mark(x,w,h,ink,accent){
  var s=window.SHOP?SIGN.shop:SIGN.ring,k=Math.min(w/s[0],h/s[1]),g=x.createLinearGradient(0,0,s[0],s[1]);
  g.addColorStop(0,accent);g.addColorStop(.55,ink);g.addColorStop(1,window.SHOP?accent:ink);
  x.translate((w-s[0]*k)/2,(h-s[1]*k)/2);x.scale(k,k);
  s[2].forEach(function(p){x.fillStyle=p[1]?accent:g;x.fill(new Path2D(p[0]))});
 }
 // The words fill the width. On a narrow screen each word gets its own line.
 function name(words,font){return function(x,w,h,ink,accent){
  var lines=w<560?words:[words.join(' ')],row=h/lines.length;
  x.textBaseline='alphabetic';
  lines.forEach(function(line,n){
   x.font='800 200px '+font;
   var m=x.measureText(line),up=m.actualBoundingBoxAscent,down=m.actualBoundingBoxDescent,k=Math.min(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),(row-(lines.length>1?8:0))/(up+down));
   x.save();x.translate((w-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)*k)/2,row*n+(row-(up+down)*k)/2+up*k);x.scale(k,k);
   if(words.length<2){var g=x.createLinearGradient(0,0,m.width,0);g.addColorStop(.35,ink);g.addColorStop(1,accent);x.fillStyle=g;x.fillText(line,0,0)}
   else if(lines.length>1){x.fillStyle=n?accent:ink;x.fillText(line,0,0)}
   else{x.fillStyle=ink;x.fillText(words[0]+' ',0,0);x.fillStyle=accent;x.fillText(words[1],x.measureText(words[0]+' ').width,0)}
   x.restore();
  });
 }}
 function make(spot,paint,o){
  o=o||{};
  var host=spot.closest('[data-dots-area]')||spot.parentNode,canvas=document.createElement('canvas'),x=canvas.getContext('2d'),me={spot:spot};
  if(!x)return null;
  var n=0,tx,ty,sx,sy,late,ox,oy,runs=[],size=2,W=0,H=0,dpr=1,t0=0,shown=false,frame=0,mx=-1e4,my=0,flakes=[];
  canvas.className='kd-canvas';canvas.setAttribute('aria-hidden','true');host.classList.add('kd-area');host.prepend(canvas);
  function build(){
   var a=host.getBoundingClientRect(),b=spot.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);
   if(!w||!h)return false;
   W=a.width;H=a.height;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   var c=document.createElement('canvas'),y=c.getContext('2d',{willReadFrequently:true}),css=getComputedStyle(spot),left=b.left-a.left,top=b.top-a.top;
   c.width=w;c.height=h;paint(y,w,h,css.color,css.getPropertyValue('--kd-accent').trim()||css.color);
   var d=y.getImageData(0,0,w,h).data,area=0,i,j,k,most=o.most||(innerWidth<700?4500:11000),groups={};
   for(i=3;i<d.length;i+=4)if(d[i]>127)area++;
   if(!area)return false;
   var step=Math.max(o.least||2.2,Math.sqrt(area/most)),list=[];
   size=step*.86;
   for(j=step/2;j<h;j+=step)for(i=step/2;i<w;i+=step){
    k=(Math.floor(j)*w+Math.floor(i))*4;if(d[k+3]<128)continue;
    // A few steps of each colour are enough, and each colour is then drawn in one go.
    var key='rgb('+(d[k]>>4)*17+','+(d[k+1]>>4)*17+','+(d[k+2]>>4)*17+')';
    (groups[key]=groups[key]||[]).push(left+i+(Math.random()-.5)*step*.7,top+j+(Math.random()-.5)*step*.7);
   }
   runs=[];Object.keys(groups).forEach(function(g){runs.push([g,groups[g].length/2]);list=list.concat(groups[g])});
   n=list.length/2;tx=new Float32Array(n);ty=new Float32Array(n);sx=new Float32Array(n);sy=new Float32Array(n);late=new Float32Array(n);ox=new Float32Array(n);oy=new Float32Array(n);
   for(i=0;i<n;i++){
    var turn=Math.random()*6.283,far=50+Math.sqrt(Math.random())*Math.max(170,Math.min(W*.36,460));
    tx[i]=list[i*2];ty[i]=list[i*2+1];sx[i]=tx[i]+Math.cos(turn)*far;sy[i]=ty[i]+Math.sin(turn)*far*.75+far*.25;late[i]=Math.random()*WAIT;
   }
   flakes=[];
   if(o.snow&&!still.matches)for(i=0;i<o.snow;i++)flakes.push([Math.random()*W,Math.random()*H,.8+Math.random()*1.5,9+Math.random()*20,Math.random()*6]);
   return true;
  }
  function draw(now){
   frame=0;if(!spot.isConnected)return drop();
   var past=now-t0,busy=past<FLY+WAIT,i=0,moving=false,grow=Math.min(1,past/350);
   x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
   runs.forEach(function(r){
    x.fillStyle=r[0];
    for(var end=i+r[1];i<end;i++){
     var t=busy?Math.max(0,Math.min(1,(past-late[i])/FLY)):1,e=1-Math.pow(1-t,3),px=tx[i],py=ty[i],s=size;
     if(e<1){var away=1-e,sway=Math.sin(past/420+late[i])*22*away;px+=(sx[i]-tx[i])*away+sway;py+=(sy[i]-ty[i])*away+sway*.6;s*=grow*(.7+.3*e)}
     // The dots step aside for the mouse and come back.
     var dx=tx[i]-mx,dy=ty[i]-my,gx=0,gy=0,q=dx*dx+dy*dy;
     if(q<REACH*REACH){q=Math.sqrt(q)||1;gx=dx/q*(REACH-q)*.55;gy=dy/q*(REACH-q)*.55}
     if(gx||gy||ox[i]||oy[i]){
      ox[i]+=(gx-ox[i])*.16;oy[i]+=(gy-oy[i])*.16;
      if(Math.abs(gx-ox[i])+Math.abs(gy-oy[i])>.08)moving=true;else{ox[i]=gx;oy[i]=gy}
      px+=ox[i];py+=oy[i];
     }
     x.fillRect(px-s/2,py-s/2,s,s);
    }
   });
   if(flakes.length){
    x.fillStyle='rgba(255,255,255,.4)';
    flakes.forEach(function(f){var fy=(f[1]+past/1000*f[3])%(H+10)-5;x.beginPath();x.arc(f[0]+Math.sin(past/1400+f[4])*9,fy,f[2],0,6.3);x.fill()});
   }
   if(busy||moving||flakes.length)go();
  }
  function go(){if(!frame)frame=requestAnimationFrame(draw)}
  function drop(){sizes.disconnect();if(watch)watch.unobserve(spot);if(frame)cancelAnimationFrame(frame);frame=0;canvas.remove();all=all.filter(function(m){return m!==me})}
  me.play=function(){if(shown||!build())return;shown=true;t0=still.matches||o.done?-1e6:performance.now();go()};
  // Away from the screen nothing is drawn. The dots fly in again on the next visit.
  me.rest=function(){shown=false;if(frame)cancelAnimationFrame(frame);frame=0};
  me.again=function(){if(shown&&build()){t0=-1e6;go()}};
  me.drop=drop;
  var sizes=new ResizeObserver(function(){var a=host.getBoundingClientRect();if(shown&&(Math.abs(a.width-W)>1||Math.abs(a.height-H)>1))me.again()});
  sizes.observe(host);
  host.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!shown||still.matches)return;var a=host.getBoundingClientRect();mx=e.clientX-a.left;my=e.clientY-a.top;go()},{passive:true});
  host.addEventListener('pointerleave',function(){mx=-1e4;if(shown)go()});
  all.push(me);
  if(!o.now){
   watch=watch||new IntersectionObserver(function(list){list.forEach(function(e){
    var m=all.find(function(m){return m.spot===e.target});if(!m)return;
    if(!e.isIntersecting)m.rest();else if(e.intersectionRatio>=.3)m.play();
   })},{threshold:[0,.3]});
   watch.observe(spot);
  }
  return me;
 }
 function scan(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window))return;
  // A redrawn part of the page takes its old dots with it.
  all.slice().forEach(function(m){if(!m.spot.isConnected)m.drop()});
  Array.prototype.forEach.call(document.querySelectorAll('[data-dots]'),function(spot){
   if(spot.dataset.on)return;
   spot.dataset.on='1';spot.hidden=false;
   if(spot.dataset.dots==='mark')return make(spot,mark);
   var font=getComputedStyle(spot).fontFamily,words=spot.dataset.words.split('|'),start=function(){if(spot.isConnected)make(spot,name(words,font))};
   document.fonts.load('800 40px '+font,words.join(' ')).then(start,start);
  });
 }
 new MutationObserver(function(){all.forEach(function(m){m.again()})}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-appearance']});
 window.DOTS={scan:scan,make:make,mark:mark};
 scan();
})();
