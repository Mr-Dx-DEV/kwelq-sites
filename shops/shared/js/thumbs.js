/* The category pictures on the home page come together from flying dots when the visitor scrolls to them.
   Each dot has the colour of its place in the picture. The real picture then takes over, so nothing is lost without this file. */
(function () {
  'use strict';
  var FLY = 1250, WAIT = 650, FADE = 420, still = matchMedia('(prefers-reduced-motion: reduce)');
  var canvas = null, x = null, W = 0, H = 0, live = [], image = null, px = null, dirty = [0, 0], frame = 0, watch = null, turn = 0, last = 0;
  var little = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;

  function ink(r, g, b) { return little ? 0xff000000 | b << 16 | g << 8 | r : r << 24 | g << 16 | b << 8 | 255; }
  // The picture as dots: where each one lands inside the card, where it starts and when it leaves.
  function dots(img, w, h) {
    var step = Math.max(3, Math.sqrt(w * h / (innerWidth < 700 ? 4200 : 6500))), cols = Math.floor(w / step), rows = Math.floor(h / step);
    var c = document.createElement('canvas'), y = c.getContext('2d', { willReadFrequently: true });
    c.width = cols; c.height = rows;
    var k = Math.max(cols / img.naturalWidth, rows / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    y.imageSmoothingQuality = 'high';
    y.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
    var d = y.getImageData(0, 0, cols, rows).data, n = cols * rows, spread = Math.min(innerWidth * .3, 420);
    var o = { n: n, size: Math.max(2, Math.round(step * .82)), x: new Float32Array(n), y: new Float32Array(n), sx: new Float32Array(n), sy: new Float32Array(n), late: new Float32Array(n), ink: new Uint32Array(n), sky: new Uint32Array(n) };
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, far = 40 + Math.sqrt(Math.random()) * spread;
      o.x[i] = (i % cols + .5) * w / cols; o.y[i] = (Math.floor(i / cols) + .5) * h / rows;
      o.sx[i] = Math.cos(a) * far; o.sy[i] = Math.sin(a) * far * .8 + far * .35; o.late[i] = Math.random() * WAIT;
      // A dark dot would not be seen on its way, so it flies in a lighter shade of its colour.
      var red = d[i * 4], green = d[i * 4 + 1], blue = d[i * 4 + 2], lift = Math.max(1, Math.min(9, 175 / (Math.max(red, green, blue) + 1)));
      o.ink[i] = ink(red, green, blue); o.sky[i] = ink(red * lift | 0, green * lift | 0, blue * lift | 0);
    }
    return o;
  }
  function done(m) {
    m.box.classList.remove('td-wait', 'td-fly');
    live = live.filter(function (q) { return q !== m; });
  }
  function draw(now) {
    frame = 0;
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      W = canvas.width = innerWidth; H = canvas.height = innerHeight;
      image = x.createImageData(W, H); px = new Uint32Array(image.data.buffer); dirty = [0, 0];
    }
    // Only the rows that the last frame used are wiped.
    px.fill(0, dirty[0] * W, dirty[1] * W);
    var top = H, end = 0;
    live.slice().forEach(function (m) {
      var past = now - m.t0, r = m.box.getBoundingClientRect(), o = m.dots, s = o.size;
      // The picture fades in over the last landed dots.
      if (past > FLY + WAIT) m.box.classList.remove('td-wait');
      if (past > FLY + WAIT + FADE || !m.box.isConnected || r.bottom < -80 || r.top > H + 80) return done(m);
      if (past < 0 || past > FLY + WAIT + FADE * .8) return;
      for (var i = 0; i < o.n; i++) {
        var t = (past - o.late[i]) / FLY;
        if (t <= 0) continue;
        var away = t >= 1 ? 0 : Math.pow(1 - t, 3), colour = away > .012 ? o.sky[i] : o.ink[i], size = t < .12 ? Math.max(1, s * t / .12 | 0) : s;
        var left = r.left + o.x[i] + (o.sx[i] + Math.sin(past / 380 + o.late[i]) * 26) * away - size / 2 | 0;
        var up = r.top + o.y[i] + o.sy[i] * away - size / 2 | 0;
        if (left < 0 || up < 0 || left + size > W || up + size > H) continue;
        if (up < top) top = up;
        if (up + size > end) end = up + size;
        for (var b = 0; b < size; b++) for (var p = (up + b) * W + left, e = p + size; p < e; p++) px[p] = colour;
      }
    });
    x.clearRect(0, dirty[0], W, dirty[1] - dirty[0]);
    if (end > top) x.putImageData(image, 0, 0, 0, top, W, end - top);
    dirty = end > top ? [top, end] : [0, 0];
    if (live.length) frame = requestAnimationFrame(draw);
    else { canvas.remove(); canvas = image = px = null; }
  }
  function fly(box) {
    var img = box.querySelector('img'), r = box.getBoundingClientRect(), o;
    // A picture from another address cannot be read. It is shown as it is.
    try { o = dots(img, r.width, r.height); } catch (e) { return box.classList.remove('td-wait'); }
    if (!canvas) {
      canvas = document.createElement('canvas'); canvas.className = 'td-canvas'; canvas.setAttribute('aria-hidden', 'true');
      x = canvas.getContext('2d'); W = H = 0; document.body.append(canvas);
    }
    // Cards that come into view together start one after another.
    var now = performance.now();
    turn = now - last < 250 ? turn + 1 : 0; last = now;
    box.classList.add('td-fly');
    live.push({ box: box, dots: o, t0: now + turn * 110 });
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function start(box) {
    var img = box.querySelector('img'), late, show = function () { box.classList.remove('td-wait'); };
    if (img.complete && img.naturalWidth) return fly(box);
    if (img.complete) return show();
    late = setTimeout(function () { late = 0; show(); }, 3000);
    img.addEventListener('load', function () { if (late) { clearTimeout(late); if (box.isConnected) fly(box); } }, { once: true });
    img.addEventListener('error', function () { clearTimeout(late); show(); }, { once: true });
  }
  function scan() {
    if (watch) watch.disconnect();
    live.slice().forEach(done);
    if (still.matches || !('IntersectionObserver' in window) || window.LIVE.framed) return;
    watch = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { watch.unobserve(e.target); start(e.target); } });
    }, { threshold: .3 });
    document.querySelectorAll('.cat-media').forEach(function (box) { box.classList.add('td-wait'); watch.observe(box); });
  }
  window.THUMBS = { scan: scan };
})();
