// Only the Store homepage mounts the gallery. The routes are ordinary links.
(() => {
  'use strict';
/* Kwelq Store · image scatter. No dependencies, network calls or perpetual render loop.
   stage is the visible 16:9 picture area. Its canvas must be above the images;
   an unchanged, sharp <img> is the sole image layer when the effect is idle. */
function KQParticles(stage, canvas) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(any-pointer: fine)');
    const samples = new WeakMap();
    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
    function smooth(t) {
      t = clamp(t, 0, 1);
      return t * t * (3 - 2 * t);
    }
    // The generous transparent fringe lets the image burst past the frame.
    Object.assign(canvas.style, {
      position: 'absolute', left: '-36%', top: '-55%', width: '172%', height: '210%',
      pointerEvents: 'none', maxWidth: 'none', maxHeight: 'none', opacity: '0'
    });
    canvas.setAttribute('aria-hidden', 'true');

    let width, height, pitch, rows, cols, x0, y0, dots, buffer, pixels;
    let job = null, hover = null, frame = 0, disposed = false;
    const canAnimate = () => !disposed && ctx && !reduce.matches && !document.hidden;

    function prepare() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!(w > 0 && h > 0)) return false;
      // Bounds the transparent surface and point count independently of a 4K/HiDPI screen.
      const coarse = !fine.matches;
      const scale = Math.min(coarse ? 1.4 : 1.65, Math.max(1.15, window.devicePixelRatio || 1),
        (coarse ? 600 : 1050) / w, (coarse ? 420 : 680) / h);
      const W = Math.round(w * scale), H = Math.round(h * scale);
      const C = Math.round(clamp(w / (coarse ? 3.3 : 2.8), 92, coarse ? 146 : 286));
      if (W === width && H === height && C === cols) return true;
      width = W;
      height = H;
      cols = C;
      rows = Math.round(cols * height / width);
      x0 = Math.round(width * 0.36);
      y0 = Math.round(height * 0.55);
      canvas.width = pitch = width + 2 * x0;
      canvas.height = height + 2 * y0;
      buffer = ctx.createImageData(pitch, canvas.height);
      pixels = new Uint32Array(buffer.data.buffer);

      // Jittered stratified samples keep small features. Bake tangential flow,
      // turbulent impulses and apparent depth once, outside the frame loop.
      dots = new Float32Array(cols * rows * 6);
      const rand = Math.random;
      for (let i = 0, j = 0; i < cols * rows; i++, j += 6) {
        const u = (i % cols + rand()) / cols - 0.5;
        const v = (Math.floor(i / cols) + rand()) / rows - 0.5;
        const speed = 0.29 + 0.68 * rand() ** 2;
        dots[j] = width * (0.5 + u) + x0;
        dots[j + 1] = height * (0.5 + v) + y0;
        dots[j + 2] = width * speed * ((rand() + rand() - 1) * 0.53 - v * 0.24 + u * 0.08);
        dots[j + 3] = width * speed * ((rand() + rand() - 1) * 0.44 + u * 0.24 + v * 0.08);
        dots[j + 4] = rand(); // Per-particle colour handover
        dots[j + 5] = rand() ** 2; // Depth
      }
      return true;
    }

    function sample(img) {
      if (!img || !img.naturalWidth) return null;
      const key = (img.currentSrc || img.src) + ':' + cols + 'x' + rows;
      const cached = samples.get(img);
      if (cached && cached.key === key) return cached;
      const bitmap = document.createElement('canvas');
      bitmap.width = cols;
      bitmap.height = rows;
      const c = bitmap.getContext('2d', { willReadFrequently: true });
      if (!c) return null;
      // Match the centred object-fit:cover rectangle for either source orientation.
      const scale = Math.max(cols / img.naturalWidth, rows / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      c.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
      let colors = null;
      try {
        const data = c.getImageData(0, 0, cols, rows).data;
        for (let i = 0; i < data.length; i += 4) {
          // Very dark colours need a little lift against the near-black background.
          data[i] = 13 + data[i] * 1.15;
          data[i + 1] = 13 + data[i + 1] * 1.15;
          data[i + 2] = 18 + data[i + 2] * 1.15;
          data[i + 3] = 180 + Math.random() * 75;
        }
        colors = new Uint32Array(data.buffer);
      } catch (_) {
        // Local file previews may disallow pixel reads. Draw small pieces directly instead.
      }
      const source = { key, colors, bitmap: colors ? null : bitmap };
      samples.set(img, source);
      return source;
    }

    // Stamp all points to a single reusable pixel buffer, avoiding per-dot fill styles.
    function stamp(x, y, n, color) {
      const p = x + y * pitch;
      pixels[p] = color;
      if (n < 2) return;
      pixels[p + 1] = pixels[p + pitch] = pixels[p + pitch + 1] = color;
      if (n < 3) return;
      pixels[p + 2] = pixels[p + pitch + 2] = color;
      pixels[p + 2 * pitch] = pixels[p + 2 * pitch + 1] = pixels[p + 2 * pitch + 2] = color;
    }

    function drawCloud(t, a, b) {
      const elapsed = Math.sin(Math.PI * t);
      const force = elapsed * elapsed;
      const arc = (t - 0.5) * 2.5;
      const vx = force * Math.cos(arc), vy = force * Math.sin(arc);
      const mix = smooth((t - 0.26) / 0.48);
      const direct = !a.colors || !b.colors;
      const step = direct ? Math.max(1, Math.ceil(cols * rows / 6000)) : 1;
      const bound = canvas.height - 3;
      const dense = width / cols;
      if (direct) ctx.clearRect(0, 0, pitch, canvas.height);
      else pixels.fill(0);
      for (let i = 0, j = 0; i < cols * rows; i += step, j += step * 6) {
        const dx = dots[j + 2], dy = dots[j + 3];
        const x = (dots[j] + dx * vx - dy * vy) | 0;
        const y = (dots[j + 1] + dx * vy + dy * vx) | 0;
        if (x < 0 || x >= pitch - 3 || y < 0 || y >= bound) continue;
        const source = dots[j + 4] < mix ? b : a;
        const n = 1 + ((dots[j + 5] * 2.7 + (dense - 2.5) * 0.58 * (1 - force)) | 0);
        if (source.colors) {
          if (direct) {
            // Mixed sources are rare. Reuse the original images in this path too.
            const img = source === a ? job.from : job.to;
            ctx.drawImage(img, i % cols * (img.naturalWidth / cols), Math.floor(i / cols) *
              (img.naturalHeight / rows), 1, 1, x, y, n + 1, n + 1);
          } else stamp(x, y, n, source.colors[i]);
        } else {
          ctx.drawImage(source.bitmap, i % cols, Math.floor(i / cols), 1, 1, x, y, n + 1, n + 1);
        }
      }
      if (!direct) ctx.putImageData(buffer, 0, 0);
      canvas.style.opacity = String(smooth(Math.min(t, 1 - t) / 0.19));
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    function resetHover() {
      if (!hover) return;
      hover.img.style.maskImage = hover.mask;
      hover.img.style.webkitMaskImage = hover.webMask;
      hover = null;
      canvas.style.opacity = '0';
      ctx.clearRect(0, 0, pitch, canvas.height);
    }

    function pointer(e) {
      if (job || !canAnimate() || !fine.matches || e.pointerType === 'touch') return;
      const img = stage.querySelector('img.is-current');
      if (!img || !img.naturalWidth) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (hover && hover.img !== img) resetHover();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      if (!hover) {
        try {
          if (!prepare()) return;
          const src = sample(img);
          if (!src) return;
          hover = { img, src, mask: img.style.maskImage, webMask: img.style.webkitMaskImage,
            x, y, level: 0, time: 0 };
        } catch (_) { return; }
      }
      hover.tx = x;
      hover.ty = y;
      hover.goal = 1;
      wake();
    }

    function leave() {
      if (!hover) return;
      hover.goal = 0;
      wake();
    }

    function drawBrush(now) {
      const h = hover;
      if (!canAnimate() || !fine.matches || !h.img.classList.contains('is-current')) {
        resetHover();
        return;
      }
      const dt = Math.max(1, Math.min((now - h.time) || 16, 40));
      h.time = now;
      const ease = 1 - Math.exp(-dt / 40);
      h.x += (h.tx - h.x) * ease;
      h.y += (h.ty - h.y) * ease;
      h.level += (h.goal - h.level) * (1 - Math.exp(-dt / (h.goal ? 82 : 105)));
      if (!h.goal && h.level < 0.025) {
        resetHover();
        return;
      }
      const rx = Math.min(0.128, Math.max(0.063, 65 / stage.clientWidth)) * h.level;
      const R = rx * width;
      const x = h.x * width + x0, y = h.y * height + y0;
      const mask = 'radial-gradient(circle ' + (rx * stage.clientWidth).toFixed(2) +
        'px at ' + (100 * h.x).toFixed(2) + '% ' + (100 * h.y).toFixed(2) +
        '%, transparent 0%, rgba(0,0,0,0.12) 41%, black 100%)';
      h.img.style.maskImage = h.img.style.webkitMaskImage = mask;
      // Touch only pixels close to the pointer. Erase the last patch during motion.
      const pad = Math.ceil(R * 1.7) + 5;
      const left = Math.floor(x) - pad, top = Math.floor(y) - pad, size = pad * 2;
      const colors = h.src.colors;
      if (h.last) ctx.clearRect(h.last.left, h.last.top, h.last.size, h.last.size);
      if (colors) {
        for (let yy = Math.max(0, top); yy < Math.min(canvas.height, top + size); yy++) {
          pixels.fill(0, yy * pitch + Math.max(0, left), yy * pitch + Math.min(pitch, left + size));
        }
      }
      const first = Math.max(0, Math.floor((y - R - y0) * rows / height)) * cols;
      const end = Math.min(rows, Math.ceil((y + R - y0) * rows / height)) * cols;
      for (let i = first; i < end; i++) {
        const j = 6 * i;
        const dx = dots[j] - x, dy = dots[j + 1] - y;
        const r2 = dx * dx + dy * dy;
        if (r2 >= R * R) continue;
        const distance = Math.sqrt(r2);
        const q = 1 - distance / R;
        const push = q * (0.55 + 0.58 * dots[j + 5]) * R / (1 + distance);
        const scatter = q * R * 0.53;
        const px = Math.round(x + dx * (1 + push) + scatter * (dots[j + 4] - 0.5) - dy * q * 0.5);
        const py = Math.round(y + dy * (1 + push) + scatter * (dots[j + 5] - 0.5) + dx * q * 0.5);
        const n = 1 + Math.floor(dots[j + 4] * 2.8);
        if (colors) stamp(px, py, n, colors[i]);
        else ctx.drawImage(h.src.bitmap, i % cols, Math.floor(i / cols), 1, 1, px, py, n, n);
      }
      if (colors) ctx.putImageData(buffer, 0, 0, left, top, size, size);
      h.last = { left, top, size };
      canvas.style.opacity = String(h.level);
      if (Math.abs(h.goal - h.level) > 0.006 ||
          Math.abs(h.tx - h.x) + Math.abs(h.ty - h.y) > 0.0005) wake();
    }

    function exchange(state) {
      if (state.swapped) return;
      state.swapped = true;
      state.swap();
    }

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      resetHover();
      if (!job) return;
      const state = job;
      job = null;
      canvas.style.opacity = '0';
      if (ctx && pitch) ctx.clearRect(0, 0, pitch, canvas.height);
      state.from.style.opacity = state.prev;
      state.to.style.opacity = state.next;
      exchange(state);
      state.done();
    }

    function render(now) {
      frame = 0;
      if (!job) {
        if (hover) drawBrush(now);
        return;
      }
      const s = job;
      const t = clamp((now - s.start) / 1420, 0, 1);
      if (t >= 1 || !canAnimate()) {
        clear();
        return;
      }
      const alpha = 1 - smooth(Math.min(t, 1 - t) / 0.245);
      s.from.style.opacity = String(t < 0.5 ? alpha : 0);
      s.to.style.opacity = String(t >= 0.5 ? alpha : 0);
      if (t >= 0.5) exchange(s);
      if (s !== job) return;
      try { drawCloud(t, s.a, s.b); } catch (_) { clear(); return; }
      wake();
    }

    function transition(fromImg, toImg, swap, done = () => {}) {
      clear();
      let a, b;
      if (canAnimate() && fromImg !== toImg) {
        try {
          if (prepare()) { a = sample(fromImg); b = sample(toImg); }
        } catch (_) { /* Static swap if drawing is unavailable. */ }
      }
      if (!a || !b) {
        swap();
        done();
        return;
      }
      job = { from: fromImg, to: toImg, swap, done, prev: fromImg.style.opacity,
        next: toImg.style.opacity, a, b, swapped: false, start: performance.now() };
      wake();
    }

    const events = { pointermove: pointer, pointerenter: pointer, pointerleave: leave, pointercancel: leave };
    for (const [name, handler] of Object.entries(events)) {
      stage.addEventListener(name, handler, { passive: true });
    }
    function destroy() {
      disposed = true;
      clear();
      for (const [name, handler] of Object.entries(events)) stage.removeEventListener(name, handler);
      dots = pixels = buffer = null;
      canvas.width = canvas.height = 1;
    }
    return { transition, destroy, clear };
  }
  const hero = document.querySelector('.kq-spotlight');
  if (!hero) return;
  const get = s => hero.querySelector(s);
  const all = s => [...hero.querySelectorAll(s)];
  const deck = get('.kq-deck'), stage = get('.kq-carousel'), picture = get('.kq-picture');
  const labels = all('.poster-label'), images = all('img.kq-poster'), picks = all('.kq-seek button');
  const code = get('.kq-lua'), pre = get('.kq-lua pre'), modes = all('[data-view]');
  const play = get('.kq-play'), expand = get('.kq-enlarge'), live = get('.kq-sr');
  const viewer = get('.kq-viewer'), controls = get('.kq-transport .kq-controls');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const fine = matchMedia('(any-pointer:fine)');
  const save = Boolean(navigator.connection?.saveData);
  const particles = KQParticles(picture,get('.kq-dust'));
  const count = images.length, interval = 5100;
  const tones = [
    ['#842b85','#3455dc'],['#b94926','#f28b38'],['#237844','#3778b8'],
    ['#6c299b','#6538d7'],['#128072','#0a69a7'],['#239985','#1d8197'],
    ['#ba3f22','#ba7620'],['#057475','#729532'],['#b55316','#8d4030']
  ];
  const pad = n => String(n).padStart(2,'0');
  const coding = () => !code.hidden;
  let savedPause=false;
  try{savedPause=localStorage.getItem('kq.pause')==='1'}catch{}
  let index = 0, target = 0, paused = save||savedPause, visible = false, generation = 0;
  let timer, prefetch, scrollFrame, elapsed, last = 0, startY = 0, height = 0, startPoint;
  const original = pre.querySelector('code');
  const repeat = original.cloneNode(true);
  repeat.hidden = true;
  repeat.setAttribute('aria-hidden','true');
  pre.append(repeat);

  function load(i) {
    const img = images[i];
    if (img.dataset.src) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      delete img.dataset.src;
      delete img.dataset.srcset;
    }
    return img;
  }

  function caption() {
    const lua = coding();
    const name = labels[index].querySelector('h2').textContent;
    const cover=get('.art-link');
    // An upcoming game has no site, so its picture opens nothing.
    const site=labels[index].querySelector('a');
    cover.hidden=!site;
    if(site)cover.href=site.href;
    cover.setAttribute('aria-label','Explore '+name+' artwork');
    play.hidden = reduced.matches;
    play.setAttribute('aria-pressed',String(paused));
    play.setAttribute('aria-label',(paused?'Play ':'Pause ')+(lua?'code scrolling':'game rotation'));
    play.title = play.getAttribute('aria-label');
    get('.kq-seek').hidden = lua;
    expand.hidden = lua || !viewer.showModal;
    live.setAttribute('aria-live',paused || reduced.matches ? 'polite' : 'off');
    const title = lua ? 'Lua example' : name+' · '+(index+1)+' of '+count;
    if (live.textContent !== title) live.textContent = title;
    const counter = '<b>'+pad(index+1)+'</b> / '+pad(count);
    controls.querySelector('.kq-index').innerHTML = lua ? 'Lines' : counter;
    controls.querySelectorAll('button').forEach((button,i) => {
      button.setAttribute('aria-label',lua?(i?'Scroll code down':'Scroll code up'):(i?'Next game':'Previous game'));
    });
    if (viewer.open) {
      const view = viewer.querySelector('img');
      view.sizes = 'min(94vw, 158dvh, 1664px)';
      view.srcset = images[index].srcset;
      view.src = images[index].src;
      view.alt = name+' concept illustration';
      viewer.querySelector('footer>span').textContent = name;
      viewer.querySelector('.kq-index').innerHTML = counter;
    }
    for (let i=0; i<count; i++) {
      if (i===index) picks[i].setAttribute('aria-current','true');
      else picks[i].removeAttribute('aria-current');
      labels[i].hidden = i!==index;
      images[i].classList.toggle('is-current',i===index);
    }
    hero.style.setProperty('--glow',tones[index][0]);
    hero.style.setProperty('--beam',tones[index][1]);
  }

  function scrollCode(now) {
    if (last) startY = (startY+Math.min(64,now-last)*.024)%height;
    last=now;
    pre.scrollTop=Math.round(startY);
    scrollFrame=requestAnimationFrame(scrollCode);
  }
  function stopTimers() {
    clearTimeout(timer);
    clearTimeout(prefetch);
    cancelAnimationFrame(scrollFrame);
    last=0;
    elapsed?.cancel();
    elapsed=null;
  }
  function schedule() {
    stopTimers();
    const active = visible && !document.hidden && !paused && !reduced.matches && !viewer.open;
    repeat.hidden = true;
    if (!active) return;
    if (coding()) {
      height=original.offsetHeight;
      if (height<=pre.clientHeight) return;
      startY=pre.scrollTop%height;
      repeat.hidden=false;
      scrollFrame=requestAnimationFrame(scrollCode);
      return;
    }
    const next=(index+1)%count;
    if (!save) prefetch=setTimeout(()=>load(next),interval-1500);
    const tick=picks[index].querySelector('i');
    try {
      if (tick.animate) elapsed=tick.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
        {duration:interval,fill:'forwards',pseudoElement:'::after'});
    } catch { /* Older browsers can leave the active marker static. */ }
    timer=setTimeout(()=>go(next,false),interval);
  }

  function reset() {
    ++generation;
    particles.clear();
    target=index;
    stage.classList.remove('is-turning');
    caption();
    schedule();
  }
  function pause() {
    paused=true;
    reset();
  }
  async function go(dest,manual=true) {
    const token=++generation;
    stopTimers();
    particles.clear();
    if (manual) paused=true;
    target=(dest+count)%count;
    caption();
    if (index===target) { schedule(); return; }
    const to=load(target);
    try { await to.decode(); } catch (_) { /* Broken art must not disable navigation. */ }
    if (token!==generation) return;
    const change=()=>{
      index=target;
      caption();
    };
    const finish=()=>{
      stage.classList.remove('is-turning');
      if (token===generation) schedule();
    };
    if (viewer.open || !visible || document.hidden || reduced.matches || !to.naturalWidth) {
      change(); finish(); return;
    }
    stage.classList.add('is-turning');
    particles.transition(images[index],to,change,finish);
  }
  function move(n) {
    if (coding()) {
      pause();
      if (n==='Home'||n==='End') pre.scrollTop=n==='Home'?0:pre.scrollHeight;
      else pre.scrollTop+=n*pre.clientHeight*.7;
    } else go(n==='Home'?0:n==='End'?count-1:target+n);
  }
  get('.kq-views').hidden=false;
  get('.kq-transport').hidden=false;
  // Make keyboard navigation stable. Only explicit play restarts rotation.
  stage.addEventListener('focusin',e=>{
    if (!paused && e.target.matches(':focus-visible') && !stage.contains(e.relatedTarget)) pause();
  });
  play.onclick=()=>{paused=!paused;try{localStorage.setItem('kq.pause',paused?'1':'0')}catch{}reset();};
  for (const group of all('.kq-controls')) {
    const [prev,next]=group.querySelectorAll('button');
    prev.onclick=()=>move(-1);
    next.onclick=()=>move(1);
  }
  picks.forEach((button,i)=>{button.onclick=()=>go(i);});
  modes.forEach((button,i)=>{
    button.onclick=()=>{
      if (coding()===Boolean(i)) return;
      code.hidden=!i;
      picture.hidden=Boolean(i);
      modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      reset();
    };
    button.onkeydown=e=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();e.stopPropagation();
      const b=modes[e.key==='Home'?0:e.key==='End'?1:1-i];
      b.focus();b.click();
    };
  });
  stage.addEventListener('keydown',e=>{
    if (e.target===pre || e.altKey || e.metaKey || e.ctrlKey) return;
    const n={ArrowLeft:-1,ArrowRight:1,Home:'Home',End:'End',...(coding()?{ArrowUp:-1,ArrowDown:1}:{})}[e.key];
    if (n) {e.preventDefault();move(n);}
  });
  expand.onclick=()=>{pause();viewer.showModal();caption();};
  get('.kq-close').onclick=()=>viewer.close();
  viewer.addEventListener('close',reset);
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
  let lastSwipe=-Infinity;
  picture.addEventListener('click',e=>{if(performance.now()-lastSwipe<420&&e.detail)e.preventDefault()},true);
  for (const el of [picture,viewer.querySelector('img')]) {
    el.addEventListener('pointerdown',e=>{
      if(e.isPrimary && e.pointerType!=='mouse') startPoint=[e.clientX,e.clientY,e.pointerId];
    },{passive:true});
    el.addEventListener('pointercancel',()=>{startPoint=null;});
    el.addEventListener('pointerup',e=>{
      if(!startPoint || e.pointerId!==startPoint[2]) return;
      const dx=e.clientX-startPoint[0],dy=e.clientY-startPoint[1];
      startPoint=null;
      if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4){lastSwipe=performance.now();move(dx<0?1:-1);}
    });
  }
  for (const type of ['focus','pointerdown','wheel','touchstart']) pre.addEventListener(type,pause,{passive:true});
  // A focused destination must never change under someone's pointer or keyboard.
  for(const link of picture.querySelectorAll('a')) {
    link.addEventListener('pointerenter',pause);
    link.addEventListener('focus',pause);
  }
  const sky=get('.kq-sky'), stars=sky.querySelector('canvas');
  function specks(){
    const ctx=stars.getContext('2d');
    if(!ctx) return;
    const w=stars.width=Math.min(sky.clientWidth,2350);
    if (!w) return;
    const h=stars.height=Math.round(w*sky.clientHeight/sky.clientWidth);
    let seed=97;
    const rand=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<Math.min(760,w*h/3500);i++) {
      const x=w*rand(),y=h*rand();
      ctx.fillStyle=['#ff9979','#7473ff','#bfcafa','#fff'][i%4];
      ctx.globalAlpha=(.09+rand()*.52)*(x<w*.45?.53:1);
      ctx.beginPath();ctx.arc(x,y,(.3+rand()*.87)*Math.max(1,w/1800),0,Math.PI*2);ctx.fill();
    }
  }
  specks();
  if('ResizeObserver' in window) {
    new ResizeObserver(specks).observe(sky);
    new ResizeObserver(()=>{if(coding())schedule();}).observe(pre);
  }
  let glowFrame=0,px=0,py=0;
  function light(){
    glowFrame=0;
    const r=hero.getBoundingClientRect();
    sky.style.setProperty('--mx',(px-r.left)+'px');
    sky.style.setProperty('--my',(py-r.top)+'px');
    sky.style.setProperty('--shine','1');
    const box=stage.getBoundingClientRect();
    const x=(px-box.left)/box.width-.5, y=(py-box.top)/box.height-.5;
    const inside=Math.max(Math.abs(x),Math.abs(y))<=.51 && !coding();
    deck.style.setProperty('--rx',(inside?-y*6:0)+'deg');
    deck.style.setProperty('--ry',(inside?x*7:0)+'deg');
  }
  function leave(){
    cancelAnimationFrame(glowFrame); glowFrame=0;
    sky.style.removeProperty('--shine');
    deck.style.removeProperty('--rx');deck.style.removeProperty('--ry');
  }
  hero.addEventListener('pointermove',e=>{
    if (reduced.matches || !fine.matches || e.pointerType!=='mouse' || viewer.open) return;
    px=e.clientX;py=e.clientY;
    if (!glowFrame) glowFrame=requestAnimationFrame(light);
  },{passive:true});
  hero.addEventListener('pointerleave',leave);
  reduced.addEventListener('change',()=>{leave();reset();});
  document.addEventListener('visibilitychange',reset);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      const showing=entries.at(-1).intersectionRatio>=.15;
      if (showing!==visible) {visible=showing;reset();}
    },{threshold:[0,.15]}).observe(stage);
  } else visible=true;
  reset();
})();
