/* Kwelq game shop. One script runs every game shop; js/data.js holds each shop's content.
   Markup follows the owner's FiveMDepot theme. */
(function () {
  'use strict';
  var D = window.SHOP, G = D.site, H = D.home, C = D.categories;
  // Samples exist only in a preview built with them. A shop with no product at all is EMPTY and says so.
  var DEMO = !D.listings.length && D.products.length > 0, SALES = D.listings.length > 0 && D.tebex.sales === true, CLOSED = !DEMO && !SALES;
  // Kwelq's own shop: products, prices and the two switches come from the admin. Orders are finished on the client site.
  var OPEN = { claims: false, sales: false }, CLIENT = 'https://client.kwelq.com/', waiting = false;
  var EMPTY = !DEMO && !D.listings.length;
  // Until sales open, listings show no price and Tebex is not contacted.
  var TOKEN = SALES && D.tebex.token;
  var state = TOKEN ? 'loading' : 'ready', word = DEMO ? 'sample ' : '';
  var P = DEMO ? D.products.map(function (p, i) {
    return { id: p[0].toLowerCase().replace(/[^a-z0-9]+/g, '-'), title: p[0], cat: p[1], sub: p[2], fw: p[3].split(','), price: p[4], free: !p[4], open: !p[4] || p[5] === 'open', order: i, pics: [] };
  }) : D.listings.map(function (p, i) {
    return { id: p.slug, tebex: p.tebex, url: p.url, title: p.title, cat: p.category, sub: p.section || '', fw: p.frameworks, price: p.type === 'free' ? 0 : null, free: p.type === 'free', open: p.type !== 'protected', order: i, pics: p.pictures || [], own: p.own, text: p.text, facts: p.details || [] };
  });
  // Free work from visitors, and items from sellers, for the open games. The owner accepts each one in the admin first.
  var SHARED = ['fivem', 'redm', 'minecraft'].indexOf(G.id) >= 0, FORMS = 'https://requests.kwelq.com/', shared = null;
  var SERVICES = G.name + ' Services';
  // How a buyer receives a product. The first set is only for a shop that still sells through Tebex.
  var KIND = SALES ? {
    open: { name: 'Open source', short: 'You get the full source files.', get: 'Tebex emails you a private download link after payment.' },
    locked: { name: 'Protected', short: 'Locked with Cfx.re asset escrow.', get: 'The resource is added to your Cfx.re account. Download it from the Cfx.re Portal.' },
    free: { name: 'Free', short: 'Open source, at no cost.', get: 'Download it from the product page.' }
  } : {
    open: { name: 'Open source', short: 'You get the full source files.', get: 'Download it from your dashboard right after payment, and again whenever you need it.' },
    locked: { name: 'Protected', short: 'Locked with Cfx.re asset escrow.', get: 'The resource is added to your Cfx.re account. Download it from the Cfx.re Portal.' },
    free: { name: 'Free', short: 'Open source, at no cost.', get: 'Claim it with your Kwelq account, then download it from your dashboard.' }
  };
  var kind = function (p) { return KIND[p.free ? 'free' : p.open ? 'open' : 'locked']; };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var RAW = {
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01M11 6.5h6M11 17.5h6"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    car: '<path d="M5 16H3v-4l2-5h11l3 5h2v4h-2"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M9.5 16.5h5M6 12h13"/>',
    home: '<path d="M3.5 10.5 12 3.5l8.5 7M5.5 9v11.5h13V9M10 20.5v-6h4v6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    building: '<path d="M4 21V5l8-3v19M12 8l8 3v10M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
    shirt: '<path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5M12 8s1.5-5 4-5a2.5 2.5 0 0 1 0 5"/>',
    weapon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
    horse: '<path d="M5 21h4c-1.500-3-3-6-3-9a6 6 0 0 1 12 0c0 3-1.500 6-3 9h4c1.500-3 2.500-6 2.500-9a9.500 9.500 0 0 0-19 0c0 3 1 6 2.500 9zM4.200 11h.01M6.500 6.200h.01M12 4.200h.01M17.500 6.200h.01M19.800 11h.01"/>',
    wheel: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="2.200"/><path d="M12 2.500v7.300M12 14.200v7.300M2.500 12h7.300M14.200 12h7.300M5.300 5.300l5.100 5.100M13.600 13.600l5.100 5.100M18.700 5.300l-5.100 5.100M10.400 13.600l-5.100 5.100"/>',
    hat: '<path d="M2 15c3 4.500 17 4.500 20 0-2 .3-3.300-.4-4-1.500C17.200 8 16 5 14 5c-1 0-1 1-2 1s-1-1-2-1c-2 0-3.200 3-4 8.500C5.300 14.600 4 15.300 2 15z"/><path d="M6 13.500c3.500 1.800 8.500 1.800 12 0"/>',
    chain: '<path d="M5 3c0 7 3 11 7 11s7-4 7-11"/><path d="m12 14 3 3.500-3 4-3-4z"/>',
    ems: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    box: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    bug: '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9 8a3 3 0 0 1 6 0M12 12v8M3 13h4M17 13h4M4 7l3.500 3M20 7l-3.500 3M4 20l3.500-3M20 20l-3.500-3"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="m21 16-5-5L5 20"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
    plan: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h6V3M9 14h12M14 14v7M14 9h7"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.500v2.500"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.600 2.600-2.400-.6-.6-2.400z"/>',
    doc: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8"/>',
    help: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    ask: '<circle cx="12" cy="12" r="9.500"/><path d="M9.200 9a2.900 2.900 0 0 1 5.600 1c0 1.900-2.800 2.500-2.800 4.200M12 17.500h.01"/>',
    track: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.700 12.400a2 2 0 0 0 2 1.600h8.600a2 2 0 0 0 2-1.500L22 7H6"/>',
    tag: '<path d="M12.600 2.600 21 11a2 2 0 0 1 0 2.800L13.800 21a2 2 0 0 1-2.800 0L2.600 12.600A2 2 0 0 1 2 11.200V4a2 2 0 0 1 2-2h7.200a2 2 0 0 1 1.400.600z"/><circle cx="7.500" cy="7.500" r="1.200"/>', plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    down: '<path d="m6 9 6 6 6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.900M16 3.100a4 4 0 0 1 0 7.800"/>',
    heart: '<path d="M12 20.500S3.500 15.500 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700c0 6.300-8.500 11.300-8.500 11.300z"/>',
    shield: '<path d="M12 2.500 20 5.500v6c0 5-3.400 8.500-8 10-4.600-1.500-8-5-8-10v-6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
    clock: '<circle cx="12" cy="12" r="9.500"/><path d="M12 6.500V12l3.500 2"/>',
    star: '<path d="m12 2 3.100 6.300 6.900 1-5 4.900 1.200 6.800L12 17.800 5.800 21l1.200-6.800-5-4.900 6.900-1z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'
  };
  var I = function (k) { return svg(RAW[k]); };
  var caret = I('down').replace('<svg', '<svg class="caret"');
  // Can this product go in the cart now?
  function ready(p) { return DEMO || (p.ours ? p.file && (p.free ? OPEN.claims : OPEN.sales) : SALES && !p.free); }
  // The client site signs the buyer in, checks every price again and finishes the order.
  function finish(ids) { return CLIENT + '#checkout=' + G.id + ':' + ids.join(); }
  function acts(p, big) {
    var size = big ? ' btn-lg btn-block' : ' btn-sm', add = '<button type="button" class="btn ' + (p.free ? 'btn-ghost' : 'btn-primary') + size + '" data-add="' + p.id + '" aria-label="Add ' + esc(p.title) + ' to cart"' + off(p) + '>' + I('cart') + 'Add to cart</button>';
    var name = p.free ? 'Claim' + (big ? ' for free' : '') : 'Buy now', look = 'class="btn ' + (p.free ? 'btn-primary' : 'btn-ghost') + size + '" aria-label="' + (p.free ? 'Claim ' : 'Buy ') + esc(p.title) + (p.free ? '' : ' now') + '"';
    var now = p.ours ? '<a ' + look + ' href="' + finish([p.id]) + '">' + name + '</a>' : '<button type="button" ' + look + ' data-buy="' + p.id + '"' + off(p) + '>' + name + '</button>';
    return p.free ? now + add : add + now;
  }
  // A price is only known once the shop has answered.
  function money(p) {
    if (p.free) return 'Free';
    if (p.ours ? !ready(p) : CLOSED || !DEMO && !SALES) return 'Not on sale yet';
    if (p.price === null) return state === 'loading' ? 'Loading price' : 'Not available';
    return DEMO ? '$' + p.price : new Intl.NumberFormat('en', { style: 'currency', currency: p.currency }).format(p.price);
  }
  // Sold only with a known price.
  var off = function (p) { return p.price === null ? ' disabled' : ''; };
  function total(items) {
    var paid = items.filter(function (p) { return !p.free; });
    if (!paid.length) return items.length ? 'Free' : '';
    if (!DEMO && !paid.every(ready)) paid = paid.filter(ready);
    if (paid.some(function (p) { return p.price === null; })) return '';
    var sum = paid.reduce(function (n, p) { return n + p.price; }, 0);
    return DEMO ? '$' + sum : paid.length ? new Intl.NumberFormat('en', { style: 'currency', currency: paid[0].currency }).format(sum) : '';
  }
  var cat = function (slug) { return C.find(function (c) { return c.slug === slug; }); };
  var count = function (c, s) { return P.filter(function (p) { return p.cat === c && (!s || p.sub === s); }).length; };
  var BUG = '#request-support-bug', STORE = 'https://store.kwelq.com/', CASE = 'https://requests.kwelq.com/case', DOCS = 'https://docs.kwelq.com/';

  // Drawn artwork where there is no cleared photo.
  function drawn(k) {
    return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 460"><defs><radialGradient id="g" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="' + G.ink[0] + '"/><stop offset=".55" stop-color="' + G.ink[1] + '"/><stop offset="1" stop-color="' + G.ink[2] + '"/></radialGradient></defs><rect width="640" height="460" fill="url(#g)"/><g transform="translate(212 122) scale(9)" fill="none" stroke="' + G.ink[3] + '" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">' + RAW[k] + '</g></svg>');
  }
  var catArt = function (c) { return c.photo || drawn(c.icon); };
  var section = function (p) { return cat(p.cat).subs.find(function (x) { return x[0] === p.sub; }); };
  // A section can bring its own photo or icon: [slug, label, icon, photo].
  function art(p) {
    if (p.pics && p.pics.length) return p.thumb || p.pics[0];
    var s = section(p);
    return s && s[3] ? s[3] : s && s[2] ? drawn(s[2]) : catArt(cat(p.cat));
  }

  // ---------- State ----------
  var F = { q: '', fw: '', kind: '', sort: 'featured' };
  var CART = 'kwelq-' + G.id + (DEMO ? '-preview-cart' : '-cart'), THEME = 'kwelq-' + G.id + '-theme';
  var mem = [];
  function item(id) { return P.find(function (p) { return p.id === id; }); }
  var cart = {
    get: function () { try { var a = JSON.parse(localStorage.getItem(CART) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return mem; } },
    // The stored list can hold products that have not loaded yet, so only this one is filtered.
    items: function () { return cart.get().map(item).filter(Boolean); },
    add: function (id) { var a = cart.get(); if (a.indexOf(id) >= 0) return true; if (cart.items().length >= 20) { toast('One order holds up to 20 products.'); return false; } cart.set(a.concat(id)); return true; },
    drop: function (ids) { cart.set(cart.get().filter(function (x) { return ids.indexOf(x) < 0; })); },
    set: function (a) { mem = a; try { localStorage.setItem(CART, JSON.stringify(a)); } catch (e) {} badge(); }
  };
  function badge() {
    var n = cart.items().length;
    document.querySelectorAll('[data-count-badge]').forEach(function (b) { b.textContent = n; b.style.display = n ? 'flex' : 'none'; });
  }
  // The theme is dark by default, whatever the viewer around the page uses.
  var root = document.documentElement, theme = 'dark';
  try { if (localStorage.getItem(THEME) === 'light') theme = 'light'; } catch (e) {}
  var hold = function () { if (root.getAttribute('data-theme') !== theme) root.setAttribute('data-theme', theme); };
  hold(); new MutationObserver(hold).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // Support topics and custom work are the only requests. Products are bought, never requested.
  function label(intent, key) {
    var list = { service: D.services, support: D.support }[intent];
    var v = Object.prototype.hasOwnProperty.call(list, key) ? list[key] : '';
    return Array.isArray(v) ? v[0] : v;
  }
  var PATHS = document.documentElement.getAttribute('data-routes') === 'path';
  var here = function () { return PATHS ? ROUTES.key(location.pathname) : location.hash.slice(1) || 'home'; };
  // Pages are written with #keys. On a real site they become normal addresses.
  function put(el, html) {
    el.innerHTML = PATHS ? html.replace(/ href="#([a-z0-9-]+)"/g, function (m, k) { return ' href="' + ROUTES.path(k) + '"'; }) : html;
  }
  function keyOf(a) {
    var h = a.getAttribute('href') || '';
    if (!PATHS) return h.charAt(0) === '#' ? h.slice(1) : '';
    return h.charAt(0) === '/' ? ROUTES.key(h) : '';
  }
  function go(key, swap) {
    if (!PATHS) { if (swap) history.replaceState(null, '', '#' + key); else location.hash = key; return; }
    history[swap ? 'replaceState' : 'pushState'](null, '', ROUTES.path(key));
    if (!swap) render();
  }
  function route() {
    var h = here();
    if (['support', 'guidelines', 'custom', 'checkout', 'done', 'tools', 'faq', 'track', 'payment'].indexOf(h) >= 0) return { view: h };
    if (h === 'community' && SHARED) return { view: h };
    if (h.indexOf('tool-') === 0 && KIT[h.slice(5)]) return { view: 'tool', key: h.slice(5) };
    if (h === 'all') return { view: 'list' };
    if (h.indexOf('p-') === 0) return { view: 'product', p: item(h.slice(2)) };
    var q = /^request-(service|support)-([a-z]+)$/.exec(h);
    if (q && label(q[1], q[2])) return { view: 'request', intent: q[1], key: q[2] };
    if (h.indexOf('c-') === 0) {
      var c = C.find(function (x) { return h === 'c-' + x.slug || h.indexOf('c-' + x.slug + '-') === 0; });
      if (c) {
        var s = h.slice(3 + c.slug.length);
        return { view: 'list', cat: c, sub: c.subs.some(function (x) { return x[0] === s; }) ? s : '' };
      }
    }
    return { view: h === 'home' || !PATHS ? 'home' : 'missing' };
  }

  // ---------- Phone menu ----------
  // One category is open at a time: the current one, or on other pages the first one the shop names. A click changes it until the page does.
  var opened = null;
  function treeLink(href, icon, label, on, n) {
    return '<a href="' + href + '"' + (on ? ' aria-current="page"' : '') + ext(href) + '>' + icon + '<span class="tree-name">' + esc(label) + '</span>' + (n ? '<small>' + n + '</small>' : '') + '</a>';
  }
  function tree(r) {
    var current = r.cat || (r.p && cat(r.p.cat)), first = opened === null ? current ? current.slug : G.open[0] : opened;
    var tile = function (c) { return '<span class="tree-pic">' + (c.photo ? '<img src="' + c.photo + '" alt="" loading="lazy" decoding="async">' : I(c.icon)) + '</span>'; };
    return '<nav class="tree" aria-label="Shop">' +
      (EMPTY ? '' : '<button type="button" class="tree-find" data-find aria-label="Search the shop">' + I('search') + '<span class="tree-name">Search</span><kbd aria-hidden="true">/</kbd></button>') +
      '<div class="tree-scroll"><div class="tree-top">' +
      treeLink('#home', I('home'), 'Home', r.view === 'home') + treeLink('#all', I('grid'), 'Products', r.view === 'list' && !r.cat) + (SHARED ? treeLink('#community', I('users'), 'Community', r.view === 'community') : '') + '</div>' +
      '<h2>Categories</h2>' +
      C.map(function (c) {
        var on = c === current, open = c.slug === first, id = 'menu-' + c.slug, subs = c.subs.length || framed(c);
        return '<div class="tree-cat' + (on ? ' on' : '') + (open && subs ? ' open' : '') + '"><div class="tree-row">' + treeLink('#c-' + c.slug, tile(c), c.name, on && !r.sub && !r.p, count(c.slug)) +
          (subs ? '<button type="button" data-tree="' + c.slug + '" aria-expanded="' + open + '" aria-controls="' + id + '" aria-label="' + esc(c.name) + ' sections">' + I('down') + '</button>' : '') + '</div>' +
          (subs ? '<div class="tree-fold" id="' + id + '"><div class="tree-subs">' + (framed(c) ? byFramework(c) : '') + c.subs.map(function (s) {
            return treeLink('#c-' + c.slug + '-' + s[0], '', s[1], on && (r.p ? r.p.sub : r.sub) === s[0], count(c.slug, s[0]));
          }).join('') + '</div></div>' : '') + '</div>';
      }).join('') +
      '<h2>Work with Kwelq</h2><div class="tree-join">' + JOIN.map(function (j) { return treeLink(j[0], I(j[1]), j[4]); }).join('') + '</div>' +
      '<div class="tree-join" style="margin-top:6px">' + treeLink(CLIENT, I('user'), 'My account') + treeLink('#payment', I('heart'), 'Payment / Tips', r.view === 'payment') + '</div>' +
      '<h2>' + SERVICES + '</h2><div class="tree-more">' +
      treeLink('#support', I('help'), 'Support', r.view === 'support' || (r.intent === 'support' && r.key !== 'bug')) + treeLink(BUG, I('bug'), 'Report a bug', r.intent === 'support' && r.key === 'bug') +
      treeLink('#track', I('track'), 'Track a request', r.view === 'track') + treeLink('#guidelines', I('doc'), 'Guidelines', r.view === 'guidelines') +
      treeLink('#tools', I('sliders'), 'Free tools', r.view === 'tools' || r.view === 'tool') + treeLink('#faq', I('ask'), 'FAQ', r.view === 'faq') +
      treeLink('#custom', I('tool'), 'Custom work', r.view === 'custom' || r.intent === 'service') + '</div></div>' +
      '<div class="tree-foot"><a href="' + STORE + '#games"' + ext(STORE) + '>' + I('cube') + '<span class="tree-name">All games</span></a></div></nav>';
  }

  // ---------- Header and footer ----------
  var logo = '<span class="logo-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M0 2h10v36H0zM13 2h9v12l9-12h9L27 20l13 18H29L13 17zM13 22l12 16H13z"/></svg></span><span class="logo-text">Kwelq ' + G.name + '</span>';
  var MEGA = [
    ['#support', 'help', 'Support', 'Help with an order or an install', 'Get support'],
    [BUG, 'bug', 'Report a bug', 'Tell us what broke', 'Report a bug'],
    ['#track', 'track', 'Track a request', 'Open your case with your access code', 'Track it'],
    ['#guidelines', 'doc', 'Guidelines', 'Installing, configuring and updating', 'View guidelines'],
    ['#tools', 'sliders', 'Free tools', 'Plan the load order and the launch', 'Open the tools'],
    ['#faq', 'ask', 'FAQ', 'Buying, orders and game names', 'Read the answers'],
    ['#custom', 'tool', 'Custom work', 'Hire a developer for a one-off job', 'View options']
  ].concat(SHARED ? [['#community', 'users', 'Community', 'Free work shared by other makers', 'See the files']] : []);
  var ext = function (h) { return /^https/.test(h) ? ' target="_blank" rel="noopener"' : ''; };
  var APPLY = 'https://requests.kwelq.com/developers#' + window.SHOP.site.id;
  var SITES = [['fivem', 'FiveM', 'car'], ['redm', 'RedM', 'horse'], ['minecraft', 'Minecraft', 'cube']];
  // The top menu: each name opens a panel with its links in sections.
  function entry(m) { return '<a class="mp-link" href="' + m[0] + '"' + ext(m[0]) + '><span class="di">' + I(m[1]) + '</span><span><b>' + esc(m[2]) + '</b><small>' + esc(m[3]) + '</small></span></a>'; }
  function group(name, list) { return '<div class="mp-group"><h2>' + name + '</h2>' + list.map(entry).join('') + '</div>'; }
  function drop(id, name, body) {
    return '<div class="nav-item" data-menu="' + id + '"><button type="button" class="nav-link" aria-expanded="false" aria-controls="mp-' + id + '">' + esc(name) + caret + '</button><div class="mp mp-' + id + '" id="mp-' + id + '">' + body + '</div></div>';
  }
  // Selling and developer work: shown in the services panel, on the home page and in the phone menu.
  var JOIN = (SHARED ? [['https://client.kwelq.com/#sell', 'tag', 'Sell on Kwelq', 'Made something for ' + G.name + '? Apply as a seller. We check each item first.', 'Become a seller']] : [])
    .concat([[APPLY, 'code', 'Work as a developer', 'Send your skills, CV and contact details for paid project work.', 'Apply as a developer']]);
  var join = function () { return JOIN.map(function (j) { return '<a class="join" href="' + j[0] + '"' + ext(j[0]) + '><span class="di">' + I(j[1]) + '</span><span><b>' + j[2] + '</b><small>' + esc(j[3]) + '</small></span><span class="join-go">' + j[4] + ' →</span></a>'; }).join(''); };
  function catLink(c) { return '<a class="mp-link" href="#c-' + c.slug + '"><span class="di">' + I(c.icon) + '</span><span><b>' + esc(c.name) + '</b><small>' + esc(c.text) + '</small></span></a>'; }
  // Scripts are chosen by framework: each choice opens the list with that filter on.
  var framed = function (c) { return c.slug === 'scripts' && G.frameworks.length > 1; };
  var FW_ICONS = ['cube', 'grid', 'server', 'code'];
  function byFramework(c, full) {
    return G.frameworks.map(function (f, i) {
      var n = P.filter(function (p) { return p.cat === c.slug && p.fw.indexOf(f) >= 0; }).length, to = 'href="#c-' + c.slug + '" data-fw="' + f + '"';
      return full ? '<a class="mp-link" ' + to + '><span class="di">' + I(f === 'Standalone' ? 'code' : FW_ICONS[i]) + '</span><span><b>' + f + '</b><small>' + (n ? n + (n === 1 ? ' script' : ' scripts') : f === 'Standalone' ? 'No framework needed' : 'Scripts for ' + f) + '</small></span></a>' :
        '<a ' + to + '><span>' + f + '</span>' + (n ? '<small>' + n + '</small>' : '') + '</a>';
    }).join('');
  }
  function catBox(c) {
    return '<div class="mp-cat">' + catLink(c) + (c.subs.length ? '<div class="mp-subs">' + c.subs.map(function (s) { return '<a href="#c-' + c.slug + '-' + s[0] + '">' + esc(s[1]) + '</a>'; }).join('') + '</div>' : '') + '</div>';
  }
  // The bar: one category, or several under one name. Whatever it leaves out waits under More.
  var BAR = G.nav.map(function (n) { return { slugs: [].concat(n[0]), name: n[1] }; });
  var inBar = function (slug) { return BAR.find(function (b) { return b.slugs.indexOf(slug) >= 0; }); };
  function topMenu() {
    var by = function (h) { return MEGA.find(function (m) { return m[0] === h; }); };
    var rest = C.filter(function (c) { return !inBar(c.slug); });
    return '<nav class="nav" aria-label="Main">' + BAR.map(function (b) {
      var c = cat(b.slugs[0]);
      if (framed(c)) return drop(c.slug, b.name, '<div class="mp-group"><h2>Choose your framework</h2><div class="mp-fw">' + byFramework(c, true) + '</div></div><div class="mp-group"><h2>Or browse</h2><div class="mp-fw">' + entry(['#c-' + c.slug, 'grid', 'All scripts', 'Every framework']) + b.slugs.slice(1).map(cat).map(catLink).join('') + '</div></div>');
      if (b.slugs.length > 1) return drop(c.slug, b.name, '<div class="mp-cats' + (b.slugs.length % 2 ? '' : ' even') + '">' + b.slugs.map(cat).map(catBox).join('') + '</div>');
      return '<div class="nav-item" data-menu="' + c.slug + '"><a class="nav-link" href="#c-' + c.slug + '">' + esc(b.name) + '</a></div>';
    }).join('') +
      drop('services', SERVICES, group('Get help', [by('#support'), by(BUG), by('#track')]) + group('Guides and tools', [by('#guidelines'), by('#tools'), by('#faq')]) + group('Made for you', [by('#custom')]) + '<div class="mp-join">' + join() + '</div>') +
      drop('more', 'More', (rest.length ? '<div class="mp-group"><h2>More categories</h2>' + rest.map(catLink).join('') + '</div>' : '') +
        (SHARED ? group('Community', [by('#community'), [FORMS + 'share#' + G.id, 'plus', 'Share your work', 'Post a free script or map']]) : '') +
        group('Our game shops', SITES.filter(function (g) { return g[0] !== G.id; }).map(function (g) { return ['https://' + g[0] + '.kwelq.com/', g[2], g[1], 'Open the shop']; }).concat([[STORE + '#games', 'grid', 'All games', 'Open and upcoming games']]))) +
      '<div class="nav-item" data-menu="payment"><a class="nav-link nav-tip" href="#payment">' + I('heart') + '<span><span class="nav-wide">Payment / </span>Tips</span></a></div></nav>';
  }
  function header() {
    put($('site-promo'), '<div class="topbar"><span class="topbar-signal" aria-hidden="true"></span><span class="topbar-label">From Kwelq</span><span class="topbar-copy">' + (DEMO ? 'Preview · Sample products · No checkout' : EMPTY ? 'No products yet. The tools, guides and support are open.' : CLOSED ? 'Sales are not open yet. Have a look around.' : G.promo) + '</span><a href="' + (EMPTY ? '#tools">Free tools' : '#all">Explore') + ' →</a></div>');
    put($('site-header'), '<header class="header"><div class="container header-inner"><a class="logo" href="#home" aria-label="Kwelq ' + G.name + ' home">' + logo + '</a>' +
      topMenu() +
      '<div class="header-actions"><button class="icon-btn" id="searchBtn" type="button" aria-label="Search"' + (EMPTY ? ' hidden' : '') + '>' + I('search') + '</button>' +
      '<button class="icon-btn theme-btn" id="themeBtn" type="button" aria-label="Switch light or dark theme"><svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg></button>' +
      (EMPTY ? '' : '<button class="icon-btn cart-btn" type="button" data-open-cart aria-label="Cart">' + I('cart') + '<span class="cart-label">Cart</span><span class="badge-count" data-count-badge></span></button>') +
      '<a class="icon-btn account-entry" href="' + CLIENT + '" aria-label="My account">' + I('user') + '<span>My account</span></a>' +
      '<button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Open menu" aria-expanded="false">' + I('menu') + '</button></div></div></header>' +
      '<div class="drawer-backdrop" id="backdrop"></div><aside class="drawer" id="drawer" inert aria-label="Menu"><div class="drawer-head"><a class="logo" href="#home">' + logo + '</a><button class="icon-btn" id="drawerClose" type="button" aria-label="Close menu">' + I('close') + '</button></div><div id="drawerTree"></div></aside>' +
      '<div class="search-overlay" id="searchOverlay" role="dialog" aria-modal="true" aria-label="Search the shop" hidden><div class="search-panel"><form class="search-form" id="searchForm" role="search">' + I('search') + '<input id="searchInput" maxlength="100" placeholder="' + G.search + '" autocomplete="off" aria-label="Search"><button type="button" class="search-esc" id="searchClose">Esc</button></form>' +
      '<div class="search-cats"><span>Browse categories</span><div>' + C.map(function (c) { return '<a class="search-chip" href="#c-' + c.slug + '"><span class="di">' + I(c.icon) + '</span>' + esc(c.name) + '</a>'; }).join('') + '</div></div></div></div>');
    var li = function (h, t) { return '<li><a href="' + h + '"' + ext(h) + '>' + esc(t) + '</a></li>'; };
    put($('site-footer'), '<footer class="footer"><div class="container"><div class="footer-grid"><div class="footer-brand"><a class="logo" href="#home">' + logo + '</a><p>' + G.footer + '</p></div>' +
      '<div><h2>Products</h2><ul>' + C.slice(0, 4).map(function (c) { return li('#c-' + c.slug, c.name); }).join('') + '</ul></div>' +
      '<div><h2>More</h2><ul>' + C.slice(4).map(function (c) { return li('#c-' + c.slug, c.name); }).join('') + li('#all', 'All products') + '</ul></div>' +
      '<div><h2>' + SERVICES + '</h2><ul>' + MEGA.map(function (m) { return li(m[0], m[2]); }).join('') + li('#payment', 'Payment / Tips') + '</ul></div>' +
      '<div><h2>Kwelq</h2><ul>' + li(STORE + '#games', 'All games') + li(APPLY, 'Apply as a developer') + li('https://kwelq.com/', 'kwelq.com') + li('https://kwelq.com/privacy', 'Privacy') + '</ul></div></div>' +
      (DEMO ? '<p class="small muted" style="margin:18px 0 0">Preview. Products and prices are samples. Purchases and downloads are unavailable.</p>' : '') +
      '<div class="footer-bottom"><span>© 2026 Kwelq. All rights reserved.</span><span>' + G.legal + '</span></div></div></footer>');
  }

  // ---------- Cards ----------
  function card(p) {
    var c = cat(p.cat), s = section(p), to = 'href="#p-' + p.id + '"';
    return '<article class="product-card"><div class="pc-media"><a ' + to + ' tabindex="-1" aria-hidden="true"><img src="' + art(p) + '" alt="" loading="lazy"></a>' + (DEMO ? '<span class="pc-badge">Sample</span>' : '') + '</div><div class="pc-body">' +
      '<div class="pc-fw">' + p.fw.map(function (f) { return '<span class="chip">' + esc(f) + '</span>'; }).join('') + (!p.free ? '<span class="chip kind">' + kind(p).name + '</span>' : '') + '</div>' +
      '<a class="pc-title" ' + to + '>' + esc(p.title) + '</a><div class="pc-rating"><span>' + esc(c.name + (s ? ' / ' + s[1] : '')) + '</span></div>' +
      '<div class="pc-foot"><div class="price' + (p.free ? ' free' : p.price === null ? ' wait' : '') + '">' + money(p) + '</div>' +
      (ready(p) ? '' : '<a class="pc-claim" ' + to + '>Details</a>') + '</div>' + (ready(p) ? '<div class="pc-acts">' + acts(p) + '</div>' : '') + '</div></article>';
  }

  // ---------- Home ----------
  var TABS;
  function tabs() {
    TABS = { featured: ['Featured', DEMO ? H.featured : P.slice(0, 8).map(function (p) { return p.id; }), '#all'] };
    H.tabs.filter(function (k) { return count(k); }).forEach(function (k) { TABS[k] = [k === 'free' ? 'Free' : cat(k).name, null, '#c-' + k]; });
  }
  tabs();
  var tabItems = function (k) { return (TABS[k][1] ? TABS[k][1].map(item).filter(Boolean) : P.filter(function (p) { return p.cat === k; })).slice(0, 8).map(card).join(''); };
  function head(t, s, e) { return '<div class="section-head center reveal"><div><span class="eyebrow">' + e + '</span><h2 class="section-title">' + t + '</h2><p class="section-sub">' + s + '</p></div></div>'; }
  var job = function (j) { return '<a class="job" href="' + j[0] + '"><small>' + esc(j[1]) + '</small><h3>' + esc(j[2]) + '</h3><p>' + esc(j[3]) + '</p><span class="go">' + esc(j[4]) + ' →</span></a>'; };
  function home() {
    var packs = count('server-packs');
    var strip = C.map(function (c) { return '<a class="mq-item" href="#c-' + c.slug + '"><img src="' + catArt(c) + '" alt=""><span class="mq-label"><span class="di">' + I(c.icon) + '</span><span><b>' + esc(c.name) + '</b><small>Browse category</small></span></span></a>'; }).join('');
    var hl = function (l) { return '<span class="hl-line">' + (l[0] ? '<span class="hl-accent">' + l[0] + '</span>' : '') + esc(l[1]) + '</span>'; };
    var visual = H.terminal ? '<div class="hx-term-wrap"><div class="hx-term" role="img" aria-label="Animated terminal creating a script"><div class="hx-term-bar"><span class="r"></span><span class="y"></span><span class="g"></span><em>&gt;_ kwelq@terminal</em></div><div class="hx-term-body" id="term"></div></div></div>' :
      '<div class="scene"><img src="' + H.scene.image + '" srcset="' + H.scene.small + ' 896w, ' + H.scene.image + ' 1168w" sizes="(max-width: 1020px) 92vw, 46vw" alt="' + H.scene.alt + '"></div>';
    var open = EMPTY ? '<section class="section section-alt" id="now"><div class="container">' + head('Open now', 'You can use all of this today, at no cost', 'Start here') + '<div class="job-grid">' + [
      ['#tool-load-order', 'Free tool', KIT['load-order'][0], KIT['load-order'][1], 'Open the planner'], ['#tool-launch-checklist', 'Free tool', KIT['launch-checklist'][0], KIT['launch-checklist'][1], 'Open the checklist'],
      ['#guidelines', 'Guides', 'Guidelines', 'Install, configure, update and roll back a server safely.', 'View guidelines'], ['#support', 'Help', 'Support', 'Get help with an order, a project or a technical problem.', 'Get support'],
      ['#faq', 'Answers', 'FAQ', 'What you can buy, how orders work and what the game names mean.', 'Read the answers']].map(job).join('') + '</div></div></section>' : '';
    return '<section class="hx"><div class="hx-glow" aria-hidden="true"></div><div class="hx-grid" aria-hidden="true"></div><svg class="hx-curve" viewBox="0 0 900 120" aria-hidden="true"><path d="M10 40 C 300 0, 600 10, 880 90" fill="none" stroke="var(--accent)" stroke-opacity=".5" stroke-width="2"/><path d="M866 76 l16 15 -20 4" fill="none" stroke="var(--accent)" stroke-opacity=".7" stroke-width="2"/></svg>' +
      '<div class="container hx-inner"><div class="hx-copy"><span class="hx-live"><i></i>' + (DEMO ? 'Catalogue preview' : EMPTY ? 'Shop in preparation' : G.live) + '</span><h1 class="hx-title">' + H.title.map(hl).join('') + '</h1>' +
      '<svg class="hx-swoosh" viewBox="0 0 400 14" aria-hidden="true"><path d="M2 10 C 120 2, 260 2, 398 7" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/></svg>' +
      '<p class="hx-sub">' + (EMPTY ? 'No products are listed yet. Each one appears here when it is ready to show. The free tools, guides and support are open now.' : CLOSED && H.soon || H.sub) + '</p><p class="hx-checks">' + H.checks.map(function (c, i) { return '<span class="c' + i + '">✓ ' + c + '</span>'; }).join('<span class="dot">·</span>') + '</p>' +
      '<div class="hx-cta">' + (EMPTY ? '<a class="btn btn-primary btn-lg hx-main" href="#tools">Open the free tools <span aria-hidden="true">→</span></a><a class="btn btn-ghost btn-lg" href="#support">Get support</a>' : '<a class="btn btn-primary btn-lg hx-main" href="#all">Browse the store <span aria-hidden="true">→</span></a>') + (packs ? '<a class="btn btn-ghost btn-lg" href="#c-server-packs">View Server Packs</a>' : '') + '</div></div>' +
      visual + '</div></section>' +
      (EMPTY ? open : '<section class="trust"><div class="container"><div class="trust-grid reveal">' + H.trust.map(function (t) { return '<div class="trust-item ' + t[0] + '"><i class="trust-ico">' + I(t[1]) + '</i><b>' + t[2] + '</b><span>' + t[3] + '</span></div>'; }).join('') + '</div><div class="fw-strip reveal"><span>Works with</span>' + H.works.map(function (f) { return '<b>' + f + '</b>'; }).join('') + '</div></div></section>' +
      '<section class="marquee" aria-label="Categories"><div class="mq-track"><div class="mq-row">' + strip + '</div><div class="mq-row" aria-hidden="true">' + strip.replace(/<a /g, '<a tabindex="-1" ') + '</div></div></section>') +
      '<section class="section"><div class="container">' + (EMPTY ? head('What the shop will hold', 'The categories are ready. Products come later', 'Categories') : head('Shop by Category', 'Everything you need to build your server', 'Categories')) + '<div class="cat-grid">' + C.map(function (c) {
        return '<a class="cat-card reveal" href="#c-' + c.slug + '"><span class="cat-media"><img src="' + catArt(c) + '" alt="" loading="lazy"></span><span class="cat-body"><span class="ico">' + I(c.icon) + '</span><h3>' + esc(c.name) + '</h3><p>' + esc(c.text) + '</p>' + (c.subs.length ? '<span class="pc-fw">' + c.subs.slice(0, 3).map(function (s) { return '<span class="chip">' + esc(s[1]) + '</span>'; }).join('') + '</span>' : '') + '<span class="meta"><span>' + (count(c.slug) || DEMO ? count(c.slug) + ' ' + (DEMO ? 'samples' : count(c.slug) === 1 ? 'product' : 'products') : 'No products yet') + '</span><span class="go">Browse →</span></span></span></a>';
      }).join('') + (C.length % 4 ? '<a class="cat-card reveal" href="#all"><span class="cat-media"><img src="' + drawn('grid') + '" alt="" loading="lazy"></span><span class="cat-body"><span class="ico">' + I('grid') + '</span><h3>All Products</h3><p>Every category in one list, with filters.</p><span class="meta"><span>' + (EMPTY ? 'No products yet' : P.length + ' ' + (DEMO ? 'samples' : 'products')) + '</span><span class="go">Browse →</span></span></span></a>' : '') + '</div></div></section>' +
      (EMPTY ? '' : '<section class="section section-alt"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Shop</span><h2 class="section-title">Featured Resources</h2></div><div class="ptab-pills" role="group" aria-label="Product lists">' + Object.keys(TABS).map(function (k, i) { return '<button type="button" data-tab="' + k + '" aria-pressed="' + !i + '" class="' + (i ? '' : 'on') + '">' + TABS[k][0] + '</button>'; }).join('') + '</div></div><div class="product-grid" id="tabGrid">' + tabItems('featured') + '</div><div style="text-align:center;margin-top:26px"><a class="btn btn-ghost" id="tabMore" href="#all">View all →</a></div></div></section>' +
      '<section class="section fx"><div class="container"><div class="section-head center reveal"><div><h2 class="section-title fx-title">' + H.build[0] + '<span class="hl-accent">' + H.build[1] + '</span>' + H.build[2] + '</h2><p class="section-sub">Explore the resources and details that help you plan your next build.</p></div></div><div class="fx-grid">' + H.feats.map(function (f) { return '<div class="fx-card reveal"><span class="fx-ico">' + I(f[0]) + '</span><h3>' + esc(f[1]) + '</h3><p>' + f[2] + '</p></div>'; }).join('') + '</div></div></section>' +
      (packs ? '<section class="section"><div class="container"><div class="pack reveal"><div><span class="eyebrow">Server Packs</span><h2>Complete Server Packs</h2><p class="pack-sub">Explore complete builds for your next server</p><a class="btn btn-primary btn-lg" href="#c-server-packs">View Server Packs</a></div><div class="pack-benefits">' + ['Compare included systems', 'Review framework support', 'Explore pack details'].map(function (b) { return '<div class="pack-benefit">' + I('check') + b + '</div>'; }).join('') + '</div></div></div></section>' : '') +
      '<section class="section section-alt"><div class="container">' + head('How buying works', SALES ? 'Every payment goes through Tebex' : 'One account keeps your orders and files together', 'Checkout') + buying() + '</div></section>') +
      '<section class="section"><div class="container">' + head('Work with Kwelq', 'Sell what you make, or build for our clients', 'Join us') + '<div class="join-row">' + join() + '</div></div></section>' +
      '<section class="section section-alt"><div class="container">' + head('Need help?', 'Ask a question, report a problem or follow your request', G.name + ' Services') + '<div class="help-row">' + MEGA.slice(0, 4).map(entry).join('') + '</div></div></section>' +
      '<section class="rv" data-reviews data-site="' + G.id + '" data-wrap="container" hidden aria-label="Customer reviews"></section>';
  }

  // ---------- Listing ----------
  function found(r) {
    var q = F.q.trim().toLowerCase();
    var a = P.filter(function (p) {
      return (!r.cat || p.cat === r.cat.slug) && (!r.sub || p.sub === r.sub) && (!F.fw || p.fw.indexOf(F.fw) >= 0) && (!F.kind || kind(p) === KIND[F.kind]) &&
        (!q || (p.title + ' ' + cat(p.cat).name + ' ' + p.sub + ' ' + p.fw.join(' ')).toLowerCase().indexOf(q) >= 0);
    });
    var by = { low: function (a, b) { return a.price - b.price; }, high: function (a, b) { return b.price - a.price; }, az: function (a, b) { return a.title.localeCompare(b.title); } }[F.sort];
    return by ? a.sort(by) : a;
  }
  var opt = function (list, v) { return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); };
  function list(r) {
    var c = r.cat, s = c && c.subs.find(function (x) { return x[0] === r.sub; });
    return '<section class="page-hero' + (c ? ' has-art' : '') + '" id="catHero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span class="sep">/</span>' + (c ? '<a href="#all">Store</a><span class="sep">/</span>' + (s ? '<a href="#c-' + c.slug + '">' + esc(c.name) + '</a><span class="sep">/</span><span>' + esc(s[1]) + '</span>' : '<span>' + esc(c.name) + '</span>') : '<span>Store</span>') + '</nav>' +
      '<h1><span class="di di-lg">' + I(c ? c.icon : 'grid') + '</span>' + esc(s ? s[1] : c ? c.name : 'All products') + '</h1><p>' + esc(c ? c.text : 'Every ' + word + 'product in one place.') + '</p>' +
      (c && c.subs.length ? '<div class="subcats"><a class="subcat' + (r.sub ? '' : ' active') + '" style="padding-left:14px" href="#c-' + c.slug + '">All</a>' + c.subs.map(function (x) { return '<a class="subcat' + (r.sub === x[0] ? ' active' : '') + '" style="padding-left:14px" href="#c-' + c.slug + '-' + x[0] + '">' + esc(x[1]) + (EMPTY ? '' : '<small>' + count(c.slug, x[0]) + '</small>') + '</a>'; }).join('') + '</div>' : '') + '</div></section>' +
      (EMPTY ? '<section class="container listing"><div class="empty"><b>No products here yet</b>A product appears here when it is ready to show. The tools and guides are free to use now.<br><br><a class="btn btn-primary" href="#tools">Free tools</a> <a class="btn btn-ghost" href="#guidelines">Guidelines</a></div></section>' :
      '<section class="container listing"><div class="frow"><input class="input" id="fq" maxlength="100" value="' + esc(F.q) + '" placeholder="Search here…" aria-label="Search products">' +
      '<select class="input" id="ffw" aria-label="Framework">' + opt([['', 'All frameworks']].concat(G.frameworks.map(function (f) { return [f, f]; })), F.fw) + '</select>' +
      '<select class="input" id="fkind" aria-label="Type">' + opt([['', 'All types']].concat(P.some(function (p) { return !p.open; }) ? [['locked', 'Protected']] : [], [['open', 'Open source'], ['free', 'Free']]), F.kind) + '</select>' +
      '<select class="input" id="fsort" aria-label="Sort by">' + opt([['featured', 'Featured']].concat(CLOSED ? [] : [['low', 'Price: low to high'], ['high', 'Price: high to low']], [['az', 'Name: A to Z']]), F.sort) + '</select></div>' +
      '<div class="toolbar" style="margin-top:10px"><span class="count" id="count" aria-live="polite"></span></div><div class="product-grid" id="grid"></div></section>');
  }
  function fill() {
    var r = route(), a = found(r);
    if (!$('grid')) return;
    $('count').textContent = a.length + ' ' + word + (a.length === 1 ? 'product' : 'products');
    var empty = !DEMO && r.cat && !count(r.cat.slug, r.sub);
    put($('grid'), a.length ? a.map(card).join('') : empty ? '<div class="empty" style="grid-column:1/-1"><b>No products here yet</b>Have a look at the rest of the shop.<br><br><a class="btn btn-ghost" href="#all">All products</a></div>' : '<div class="empty" style="grid-column:1/-1"><b>' + (state === 'ready' ? 'No products found' : 'Nothing to show yet') + '</b>Try another word or clear the filters.<br><br><button type="button" class="btn btn-ghost" data-clear>Clear filters</button></div>');
  }

  // ---------- Product page ----------
  var ask = function (intent, key) { return '#request-' + intent + '-' + key; };
  var crumbs = function (list) {
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>' + list.map(function (l) { return '<span class="sep">/</span>' + (l[1] ? '<a href="' + l[1] + '">' + esc(l[0]) + '</a>' : '<span>' + esc(l[0]) + '</span>'); }).join('') + '</nav>';
  };
  // A real listing brings its own screenshots. Samples show the category picture and drawn artwork.
  function shots(p) {
    if (p.pics.length) return p.pics;
    if (!DEMO) return [art(p)];
    var s = section(p), a = [art(p), drawn((s && s[2]) || cat(p.cat).icon)];
    return a[0] === a[1] ? a.slice(1) : a;
  }
  function product(r) {
    var p = r.p;
    if (!p && waiting) return '<div class="container"><div class="empty" style="margin:60px 0" role="status"><h1 style="font-size:24px">Loading the product</h1></div></div>';
    if (!p) return '<div class="container"><div class="empty" style="margin:60px 0"><h1 style="font-size:24px">Product not found</h1><p>It may have been renamed or removed.</p><a class="btn btn-ghost" href="#all">Browse the store</a></div></div>';
    var c = cat(p.cat), s = section(p), pics = shots(p), trail = [[c.name, '#c-' + c.slug]];
    if (s) trail.push([s[1], '#c-' + c.slug + '-' + s[0]]);
    var near = P.filter(function (x) { return x !== p && x.cat === p.cat; }).sort(function (a, b) { return (b.sub === p.sub) - (a.sub === p.sub) || a.order - b.order; });
    near = near.concat(P.filter(function (x) { return x.cat !== p.cat && (!DEMO || H.featured.indexOf(x.id) >= 0); })).slice(0, 4);
    var tabs = DEMO ? [
      ['about', 'Description', '<div class="prose"><p>' + esc(p.title) + ' is a sample product, added to show how a listing looks. It is not for sale.</p><p>A real product has its own description, screenshots and video here.</p></div>'],
      ['details', 'Details', '<p class="muted" style="margin-bottom:14px">Each real listing in ' + esc(c.name) + ' answers these points:</p><ul class="feature-list">' + D.details[c.slug].map(function (f) { return '<li>' + I('check') + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>'],
      ['install', 'Installation', '<div class="prose"><p>Setup steps for the product go here. These guides apply to every resource:</p><ul>' + D.guides.slice(0, 3).map(function (g) { return '<li><a href="' + DOCS + g[0] + '" target="_blank" rel="noopener">' + esc(g[1]) + '</a></li>'; }).join('') + '</ul></div>'],
      ['get', 'How you get it', '<ol class="how">' + (!p.free ? steps([kind(p)]) : [['Open the page', 'Free resources need no payment.'], ['Download', 'The files are open source.']]).map(li).join('') + '</ol>'],
      ['reviews', 'Reviews', '<p class="muted">No reviews yet. Buyers can leave one after sales open.</p>']
    ] : [
      ['about', 'Description', '<div class="prose">' + (p.about || (p.text ? '<p>' + esc(p.text) + '</p>' : '')) + '</div>'],
      ['details', 'Details', '<ul class="feature-list">' + p.facts.map(function (f) { return '<li>' + I('check') + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>'],
      ['install', 'Installation', '<div class="prose"><p>Follow the steps in the resource first. These guides apply to every resource:</p>' + guideList() + '</div>'],
      ['get', 'How you get it', '<ol class="how">' + (p.free && p.url ? [['Open the download', 'Free resources need no payment.'], ['Install', 'The files are open source.']] : steps([kind(p)])).map(li).join('') + '</ol>']
    ].filter(function (t) { return t[0] !== 'details' || p.facts.length; });
    return '<div class="container"><div class="pd"><div><div class="gallery-main g-stage" id="stage"' + (pics.length > 1 ? ' role="group" aria-label="Product pictures"' : '') + '><div class="g-track">' + pics.map(function (x, i) { return '<div class="g-slide' + (i ? '' : ' on') + '"><img src="' + x + '" alt="' + (i ? '' : (DEMO ? 'Sample picture for ' : 'Picture of ') + esc(p.title)) + '" draggable="false"></div>'; }).join('') + '</div>' + (DEMO ? '<span class="pc-badge">Sample</span>' : '') + '' +
        (pics.length > 1 ? '<button type="button" class="gallery-nav prev" data-shot="-1" aria-label="Previous picture">‹</button><button type="button" class="gallery-nav next" data-shot="1" aria-label="Next picture">›</button><span class="g-count" id="shotNo">1 / ' + pics.length + '</span>' : '') + '</div>' +
        (pics.length > 1 ? '<div class="gallery-thumbs">' + pics.map(function (x, i) { return '<button type="button" data-shot="' + (i ? '1' : '-1') + '" data-at="' + i + '" class="' + (i ? '' : 'on') + '" aria-label="Show picture ' + (i + 1) + '"><img src="' + x + '" alt=""></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<aside class="buybox" aria-label="Buy">' + '<div>' + crumbs(trail) + '<h1>' + esc(p.title) + '</h1></div>' +
        '<div class="pc-fw">' + p.fw.map(function (f) { return '<span class="chip">' + esc(f) + '</span>'; }).join('') + '</div>' +
        '<div class="buy-price"><b class="' + (p.free ? 'up' : p.price === null ? 'wait' : '') + '">' + money(p) + '</b>' + (DEMO ? '<span class="muted small">Sample price</span>' : '') + '</div>' +
        '<div class="buy-kind">' + I(p.free ? 'gift' : p.open ? 'code' : 'lock') + '<span><b>' + kind(p).name + '</b>' + kind(p).short + ' ' + kind(p).get + '</span></div>' +
        '<div class="buy-stack">' + (ready(p) ? acts(p, true) : p.free && p.url ? '<a class="btn btn-primary btn-lg btn-block" href="' + p.url + '" target="_blank" rel="noopener">Download</a>' : '<button type="button" class="btn btn-primary btn-lg btn-block" disabled>' + (p.free ? 'Not open yet' : 'Not on sale yet') + '</button>') + '</div>' +
        '<dl class="facts"><div><dt>Category</dt><dd><a href="#c-' + c.slug + '">' + esc(c.name) + '</a></dd></div><div><dt>Section</dt><dd>' + (s ? '<a href="#c-' + c.slug + '-' + s[0] + '">' + esc(s[1]) + '</a>' : 'General') + '</dd></div>' + (p.fw.length ? '<div><dt>Works with</dt><dd>' + esc(p.fw.join(', ')) + '</dd></div>' : '') + '<div><dt>Type</dt><dd>' + kind(p).name + '</dd></div></dl>' +
        '<p class="buy-help">Already own it? <a href="' + BUG + '" data-about="' + p.id + '">Report a bug</a> or <a href="#support">get support</a>.</p></aside></div>' +
      '<section class="pd-tabs"><div class="ptabs" role="tablist" aria-label="Product information">' + tabs.map(function (t, i) { return '<button type="button" role="tab" id="tab-' + t[0] + '" data-ptab="' + t[0] + '" aria-controls="pane-' + t[0] + '" aria-selected="' + !i + '" tabindex="' + (i ? -1 : 0) + '" class="' + (i ? '' : 'on') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        tabs.map(function (t, i) { return '<div role="tabpanel" id="pane-' + t[0] + '" aria-labelledby="tab-' + t[0] + '"' + (i ? ' hidden' : '') + '>' + t[2] + '</div>'; }).join('') + '</section>' +
      (near.length ? '<section class="pd-near"><div class="section-head"><div><h2 class="section-title">Related resources</h2></div></div><div class="product-grid">' + near.map(card).join('') + '</div></section>' : '') + '</div>';
  }
  function shot(step) {
    var all = [].slice.call(document.querySelectorAll('#stage .g-slide')), now = all.findIndex(function (x) { return x.classList.contains('on'); });
    now = (now + step + all.length) % all.length;
    document.querySelector('#stage .g-track').style.transform = 'translateX(' + -100 * now + '%)';
    all.forEach(function (x, i) { x.classList.toggle('on', i === now); });
    document.querySelectorAll('.gallery-thumbs button').forEach(function (x, i) { x.classList.toggle('on', i === now); });
    $('shotNo').textContent = now + 1 + ' / ' + all.length;
  }
  function pick(b) {
    document.querySelectorAll('[data-ptab]').forEach(function (x) {
      var on = x === b;
      x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('pane-' + x.dataset.ptab).hidden = !on;
    });
  }

  // ---------- Services, guidelines and support ----------
  var out = function (h, t) { return '<a class="sv" href="' + h + '" target="_blank" rel="noopener">' + esc(t) + '<span aria-hidden="true">↗</span></a>'; };
  function top(icon, title, text, acts, trail, alone) {
    return '<section class="page-hero"><div class="container">' + crumbs(alone ? [[title]] : title === 'Support' ? [[SERVICES]] : [[SERVICES, '#support']].concat(trail || [], [[title]])) + '<h1><span class="di di-lg">' + I(icon) + '</span>' + esc(title) + '</h1><p>' + esc(text) + '</p>' + (acts || '') + '</div></section>';
  }
  function guideList() { return '<div class="sv-grid">' + D.guides.map(function (g) { return out(DOCS + g[0] + '#from-' + G.id, g[1]); }).join('') + '</div>'; }
  function supportList() {
    return '<div class="sv-grid">' + Object.keys(D.support).map(function (k) { return '<a class="sv" href="' + ask('support', k) + '">' + esc(label('support', k)) + '<span aria-hidden="true">→</span></a>'; }).join('') + '<a class="sv" href="#track">Track a request<span aria-hidden="true">→</span></a></div>';
  }
  function custom() {
    var flow = [['Send a request', 'Choose a service and describe the job in a few lines.'], ['Agree on the scope', 'We review it and confirm the work, price and timing with you.'], ['Work starts', 'Paid work begins only after you agree. Track it with your reference.']];
    return top('tool', 'Custom work', 'Hire a developer for a one-off job on your server.' + (EMPTY ? '' : ' Ready-made products are in the shop.')) +
      '<div class="container sv-page"><section class="sv-block"><h2>What do you need?</h2><p>Pick the closest match. The form opens with it selected.</p><div class="job-grid">' + Object.keys(D.services).map(function (k) {
        var s = D.services[k];
        return job([ask('service', k), s[1], s[0], s[2], 'Send a request']);
      }).join('') + '</div></section><section class="sv-block"><h2>How it works</h2><ol class="how">' + flow.map(li).join('') + '</ol></section>' +
      '<section class="sv-block"><h2>Are you a developer?</h2><p>Tell us what you build for ' + G.name + '. We email you when a job fits your skills.</p><div class="sv-grid"><a class="sv" href="' + APPLY + '" target="_blank" rel="noopener">Apply to work with Kwelq<span aria-hidden="true">↗</span></a></div></section></div>';
  }
  function guidelines() {
    return top('doc', 'Guidelines', 'Read these before you install or change a resource.') + '<div class="container sv-page"><section class="sv-block"><h2>Guides</h2><p>They open on the Kwelq docs site.</p>' + guideList() + '</section>' +
      '<section class="sv-block"><h2>Before you install</h2><ol class="how">' + [['Check compatibility', 'Compare the game version, the ' + G.setup + ' and the dependencies with your server.'], ['Read the licence', 'Look for what it allows on changes, sharing and commercial use, even for free items.'], ['Test it alone', 'Back up your configuration and try it in a private place before you change a live server.']].map(li).join('') + '</ol></section>' +
      '<section class="sv-block"><h2>Before you report a problem</h2><ul class="feature-list">' + ['Say what you did, what you expected and what happened.', 'Name the framework and the version if you know them.', 'Leave out passwords, keys, tokens and payment details.', 'Keep files, private links and database exports private.'].map(function (t) { return '<li>' + I('check') + '<span>' + t + '</span></li>'; }).join('') + '</ul></section></div>';
  }
  function support() {
    return top('help', 'Support', 'Get help with an order, a project or a technical problem.') + '<div class="container sv-page"><section class="sv-block"><h2>What is it about?</h2><p>Have your reference ready if you have one. It starts with EN, OR or TK.</p>' + supportList() + '</section>' +
      '<section class="sv-block"><h2>Try a guide first</h2><p>Many setup problems are covered here.</p>' + guideList() + '</section>' +
      '<section class="sv-block"><h2>Free tools and answers</h2><p>Plan a change before you make it, or look for a quick answer.</p><div class="sv-grid"><a class="sv" href="#tools">Free tools<span aria-hidden="true">→</span></a><a class="sv" href="#faq">FAQ<span aria-hidden="true">→</span></a>' + (EMPTY ? '' : '<a class="sv" href="#c-free">Free resources<span aria-hidden="true">→</span></a>') + '</div></section></div>';
  }
  function track() {
    return top('track', 'Track a request', 'Open your case with the private access code you were given.', '<div class="page-acts"><a class="btn btn-primary btn-lg" href="' + CASE + '" target="_blank" rel="noopener">Open my case ↗</a></div>') +
      '<div class="container sv-page"><section class="sv-block"><h2>Good to know</h2><ul class="feature-list">' + ['Your case opens on requests.kwelq.com, the same place the forms send to.', 'Keep the access code private. Anyone who has it can open your case.', 'A reference starts with EN, OR or TK. It is not the access code.'].map(function (t) { return '<li>' + I('check') + '<span>' + t + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sv-block"><h2>Only have a reference?</h2><p>Put it in a support request and we continue from there.</p>' + '<div class="sv-grid"><a class="sv" href="' + ask('support', 'order') + '">Existing order<span aria-hidden="true">→</span></a><a class="sv" href="' + ask('support', 'project') + '">Existing project<span aria-hidden="true">→</span></a></div></section></div>';
  }
  function community() {
    return top('users', 'Community', 'Free scripts, maps and servers for ' + G.name + ', shared by the people who made them.', '<div class="page-acts"><a class="btn btn-primary btn-lg" href="' + FORMS + 'share#' + G.id + '" target="_blank" rel="noopener">Share your work ↗</a><a class="btn btn-ghost btn-lg" href="https://client.kwelq.com/#sell" target="_blank" rel="noopener">Sell your work ↗</a></div>') +
      '<div class="container sv-page"><section class="sv-block"><h2>Free files</h2><p>Kwelq checks each file before it is listed, but other people made them and keep them in their own storage. Scan a file and test it in a private place before you use it.</p><div class="job-grid" id="shared" aria-live="polite"></div></section>' +
      '<section class="sv-block"><h2>Before you share</h2><ul class="feature-list">' + ['Share only work you made, or work whose licence lets you share it.', 'Use storage that keeps files for good, such as Google Drive, GitHub, Dropbox or MEGA. Links that expire after some days are not accepted.', 'Anyone must be able to open the link without signing in.', 'Your work appears here after we have checked it.'].map(function (t) { return '<li>' + I('check') + '<span>' + t + '</span></li>'; }).join('') + '</ul></section></div>';
  }
  // The feed holds text from strangers. Every value is escaped, and only a normal https address becomes a link.
  function feed() {
    return fetch(FORMS + 'community/' + G.id, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw Error('No answer'); return r.json(); });
  }
  function showShared() {
    var box = $('shared'), note = function (b, t) { box.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>' + b + '</b>' + t + '</div>'; };
    var draw = function () {
      var list = shared.filter(function (x) { return /^https:\/\/[^\s"'<>]+$/.test(x.link); });
      if (!list.length) return note('No files yet', 'Be the first to share something you made.');
      box.innerHTML = list.map(function (x) {
        return '<article class="job shared"><small>' + esc(x.category) + ' · by ' + esc(x.author) + '</small><h3>' + esc(x.title) + '</h3><p>' + esc(x.summary) + '</p><div class="pc-fw"><span class="chip">' + esc(x.framework) + '</span><span class="chip kind">' + esc(x.licence) + '</span></div>' +
          '<div class="shared-foot"><a class="btn btn-primary" href="' + esc(x.link) + '" target="_blank" rel="noopener noreferrer nofollow ugc" aria-label="Open ' + esc(x.title) + '">Open ↗</a><span>' + esc(new URL(x.link).hostname.replace(/^www\./, '')) + '</span><a href="' + FORMS + 'share/report#' + G.id + '/' + esc(x.id) + '" target="_blank" rel="noopener" aria-label="Report ' + esc(x.title) + '">Report</a></div></article>';
      }).join('');
    };
    if (shared) return draw();
    note('Loading', 'One moment.');
    feed().then(function (d) { shared = d.items; if ($('shared')) { box = $('shared'); draw(); } }, function () { if ($('shared')) { box = $('shared'); note('The files could not be loaded', 'Reload the page to try again.'); } });
  }
  // An accepted seller's item becomes a normal product. Tebex gives its price and sends the file, so no address is needed here.
  function addSold(d) {
    var names = { 'mlos-maps': 'maps', 'ui-and-hud': 'scripts', 'in-game-items': 'scripts', bundles: 'server-packs', props: 'maps' };
    (d.paid || []).forEach(function (x) {
      var c = cat(names[x.kind] || x.kind) || C[0], id = 'by-' + x.id;
      if (!item(id)) P.push({ id: id, tebex: x.package, title: x.title, cat: c.slug, sub: '', fw: [x.framework], price: null, free: false, open: true, own: true, order: P.length, pics: [], text: x.summary, facts: ['Made and sold by ' + x.seller + ' through Kwelq'] });
    });
  }
  function faq() {
    var now = SALES ? 'Yes. Pick a product and pay through Tebex. Each product page says how you get the files.' : OPEN.sales ? 'Yes. Add products to your cart or press Buy now, sign in, and pay. The files are in your dashboard right after payment.' : OPEN.claims ? 'Free products are open: press Claim on one. Paid products are not on sale yet.' : EMPTY ? 'Not yet. No products are listed. The free tools and guides are open.' : DEMO ? 'Not yet. This is a preview with sample products.' : 'Not yet. You can read about each product, but sales are not open.';
    var list = [
      ['Can I buy something now?', now],
      ['How do I get a product after I pay?', !SALES ? 'Open <a href="' + CLIENT + '#downloads">Downloads</a> in your dashboard. Everything you bought or claimed is there, and you can download it again whenever you need it.' : G.cfx ? KIND.locked.name + ': ' + KIND.locked.get + ' ' + KIND.open.name + ': ' + KIND.open.get : 'Tebex takes the payment and emails you a private download link.'],
      ['Do I need an account?', 'Yes, to claim or buy. Enter your email, then the code we send you. There is no password.'],
      ['Do I have to send a request to buy a product?', 'No. Products are bought in the shop. The forms are only for support, bug reports and custom work.'],
      ['Where can I ask about an existing order?', 'Read the <a href="https://support.kwelq.com/orders" target="_blank" rel="noopener">order support guide</a>, or send an <a href="' + ask('support', 'order') + '">order support request</a>. Keep payment and account details private.'],
      ['How do I follow my request?', 'Open <a href="#track">Track a request</a> and use your private access code.'],
      ['Do the free tools change my server?', 'No. They run in your browser, and what you type stays in the tab.'],
      ['Is this an official ' + G.name + ' site?', 'No. ' + G.legal + ' The name shows which game the products are for. The game pictures are original concept art.']
    ];
    return top('ask', 'FAQ', 'Short answers about the shop, orders and the free tools.') + '<div class="container sv-page"><section class="sv-block qa">' + list.map(function (q) { return '<details><summary>' + esc(q[0]) + I('down') + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</section>' +
      '<section class="sv-block"><h2>Still stuck?</h2><p>Tell us what you need, or write to support@kwelq.com.</p><div class="page-acts"><a class="btn btn-primary" href="#support">Get support</a></div></section></div>';
  }

  // ---------- Free tools ----------
  var KIT = {
    'load-order': [G.part.charAt(0).toUpperCase() + G.part.slice(1) + ' load planner', 'List your ' + G.part + 's and what each one needs. Get a safe start order, and see what is missing.'],
    'launch-checklist': ['Server launch checklist', 'Check backups, access, testing and recovery before you go live. Export it as a text file.']
  };
  function tools() {
    return top('sliders', 'Free tools', 'Plan a change before you make it. No sign-in, download or server connection.') + '<div class="container sv-page"><section class="sv-block"><div class="job-grid">' +
      Object.keys(KIT).map(function (k) { return job(['#tool-' + k, 'Free', KIT[k][0], KIT[k][1], 'Open']); }).join('') + '</div></section></div>';
  }
  function tool(r) {
    var plan = r.key === 'load-order';
    return top(plan ? 'sliders' : 'check', KIT[r.key][0], KIT[r.key][1], '', [['Free tools', '#tools']]) + '<div class="container sv-page"><div class="kit" id="kit" data-kit="' + r.key + '"><div class="rq">' +
      (plan ? '<label class="field"><span>One ' + G.part + ' per line</span><textarea class="input" id="kitIn" rows="9" maxlength="12000" spellcheck="false" autocomplete="off">' + G.example.join('\n') + '</textarea><small>Put a colon after the name, then what it needs. Separate those with commas.</small></label>' :
        '<fieldset class="kit-list"><legend>Before the launch</legend>' + TOOLS.checks.map(function (c) { return '<label><input type="checkbox"><span>' + c + '</span></label>'; }).join('') + '</fieldset><progress aria-label="Checks complete" max="' + TOOLS.checks.length + '" value="0"></progress>') +
      '</div><section class="rq" aria-labelledby="kitT"><h2 id="kitT">' + (plan ? 'Start order' : 'Report') + '</h2><pre id="kitOut" role="status"></pre><div class="page-acts"><button type="button" class="btn btn-primary" data-kit-save>Export text</button><button type="button" class="btn btn-ghost" data-kit-reset>Reset</button></div></section></div>' +
      '<p class="rq-note">What you enter stays in this tab, so export it before you leave. Check the result on your own server. <a href="' + DOCS + 'products" target="_blank" rel="noopener">Instructions ↗</a> · <a href="' + ask('support', 'technical') + '">Get help</a></p></div>';
  }
  function kit() {
    var box = $('kit'), text = $('kitIn'), ok = true, out;
    if (!box) return;
    if (text) {
      try { out = TOOLS.order(text.value, G.part).map(function (n, i) { return i + 1 + '. ' + n; }).join('\n'); } catch (e) { out = e.message; ok = false; }
    } else {
      var all = [].slice.call(box.querySelectorAll('input')), n = all.filter(function (x) { return x.checked; }).length;
      box.querySelector('progress').value = n;
      out = n + ' of ' + all.length + ' checks complete\n' + all.map(function (x) { return (x.checked ? '[x] ' : '[ ] ') + x.parentNode.textContent; }).join('\n');
    }
    $('kitOut').textContent = out; $('kitOut').classList.toggle('bad', !ok);
    box.querySelector('[data-kit-save]').disabled = !ok;
  }
  function kitSave() {
    var a = document.createElement('a');
    a.download = 'kwelq-' + $('kit').dataset.kit + '.txt';
    a.href = URL.createObjectURL(new Blob([$('kitOut').textContent + '\n'], { type: 'text/plain' })); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ---------- Buying ----------
  // Files are only ever sent after payment or a claim, so this site must never hold a download address for a paid product.
  function li(s) { return '<li><b>' + s[0] + '</b><p>' + s[1] + '</p></li>'; }
  function steps(kinds) {
    if (!SALES) return [kinds[0] === KIND.free ? ['Press Claim', 'Or add several products to your cart first.'] : ['Press Buy now', 'Or add several products to your cart first.'], ['Sign in', 'Enter your email, then the code we send you. A new account is made for you.'],
      kinds.some(function (k) { return k !== KIND.free; }) ? ['Pay', 'You see the final price, with your coupon, before you pay.'] : ['Add your contact details', 'We ask for your phone number, Discord ID and server invite.'], ['Get your files', 'Open Downloads in your dashboard at any time.']];
    return (G.cfx ? [['Sign in with Cfx.re', 'Tebex uses it to know which account the order belongs to.']] : []).concat([['Pay on Tebex', 'Tebex shows the final price and takes the payment.']],
      kinds.map(function (k) { return [kinds.length > 1 ? 'Get your files: ' + k.name.toLowerCase() : 'Get your files', k.get]; }));
  }
  function buying() {
    return '<div class="kinds reveal">' + (!SALES ? ['open', 'free'] : G.cfx ? ['locked', 'open'] : ['open']).map(function (k) {
      return '<div><h3>' + I(k === 'open' ? 'code' : k === 'free' ? 'gift' : 'lock') + KIND[k].name + '</h3><p>' + KIND[k].short + '</p><ol class="how">' + steps([KIND[k]]).map(li).join('') + '</ol><button type="button" class="btn btn-ghost" data-kind="' + k + '">Browse ' + (k === 'free' ? 'free products' : KIND[k].name.toLowerCase()) + '</button></div>';
    }).join('') + '</div>';
  }
  function checkout() {
    var items = cart.items(), kinds = [KIND.locked, KIND.open, KIND.free].filter(function (k) { return items.some(function (p) { return kind(p) === k; }); });
    var hero = '<section class="page-hero"><div class="container">' + crumbs([['Store', '#all'], ['Checkout']]) + '<h1><span class="di di-lg">' + I('cart') + '</span>Checkout</h1><p>' + (SALES ? 'Check your order, then pay on Tebex.' : DEMO ? 'This preview shows the steps. No payment is taken.' : CLOSED ? 'Orders are not open yet.' : 'Check your order, then sign in to finish it.') + '</p></div></section>';
    if (CLOSED) return hero + '<div class="container"><div class="empty" style="margin:48px 0 80px"><b>Nothing can be bought yet</b>You can still look at every product.<br><br><a class="btn btn-primary" href="#all">Browse the store</a></div></div>';
    if (!items.length) return hero + '<div class="container"><div class="empty" style="margin:48px 0 80px"><b>Your cart is empty</b>Add a product to see the checkout steps.<br><br><a class="btn btn-primary" href="#all">Browse the store</a></div></div>';
    return hero + '<div class="container ck"><div><h2>Your order</h2><div class="ck-list">' + items.map(function (p) {
      return '<div class="ck-line"><img src="' + art(p) + '" alt=""><div><a href="#p-' + p.id + '">' + esc(p.title) + '</a><p>' + kind(p).name + '. ' + kind(p).get + '</p></div><div><b>' + money(p) + '</b><br><button type="button" data-rm="' + p.id + '" aria-label="Remove ' + esc(p.title) + '">Remove</button></div></div>';
    }).join('') + '</div><h2>What happens next</h2><ol class="how">' + steps(kinds).slice(SALES ? 0 : 1).map(li).join('') + '</ol></div>' +
      '<aside class="ck-side" aria-label="Order total"><h2>Summary</h2><div class="ck-sum"><span>' + (DEMO ? 'Sample total' : 'Total') + '</span><span>' + total(items) + '</span></div>' + (SALES || DEMO ? '<button type="button" class="btn btn-primary btn-lg btn-block" data-pay' + (SALES && state === 'ready' ? '' : ' disabled') + '>' + (SALES ? 'Pay with Tebex' : 'Continue') + '</button><p id="payNote" role="status">' + (SALES ? G.cfx ? 'You sign in with Cfx.re on the next page.' : 'You pay on the next page.' : 'Payment is closed until the shop has real products.') + '</p>' : next(items)) + '</aside></div>';
  }

  // The button that takes the cart to the client site.
  function next(items) {
    var now = items.filter(ready), paid = now.some(function (p) { return !p.free; }), left = items.length - now.length;
    return (now.length ? '<a class="btn btn-primary btn-lg btn-block" href="' + finish(now.map(function (p) { return p.id; })) + '">' + (paid ? 'Checkout' : 'Claim now') + '</a>' : '<button type="button" class="btn btn-primary btn-lg btn-block" disabled>Not open yet</button>') +
      '<p>' + (left && now.length ? (left === 1 ? 'One product is' : left + ' products are') + ' not on sale yet and stay in your cart.' : 'You sign in on the next page. Coupons go there too.') + '</p>';
  }
  var onSale = function () { return cart.items().filter(function (p) { return !p.free && p.price !== null; }).map(function (p) { return p.tebex; }); };
  function pay(back) {
    var b = document.querySelector('[data-pay]'), ids = onSale();
    if (!SALES || !b || !ids.length) return;
    b.disabled = true; $('payNote').textContent = back ? 'Opening the Tebex payment page…' : 'Opening Tebex…';
    var at = location.origin + ROUTES.path('checkout');
    (back ? TEBEX.finish(ids) : TEBEX.start(at, location.origin + ROUTES.path('done'))).catch(function () {
      if (!b.isConnected) return;
      b.disabled = false; $('payNote').textContent = 'Tebex did not answer, and you have not been charged here. Try again.';
    });
  }
  function done() {
    TEBEX.paid().then(function (ok) {
      if (!$('doneT')) return;
      if (ok) cart.set([]);
      $('doneT').textContent = ok ? 'Payment received' : 'We could not confirm this payment';
      $('doneP').textContent = ok ? 'Tebex has emailed your receipt. Your files arrive the way each product page says.' : 'If you paid, check the email from Tebex before you try again. Support can help with the order number in it.';
    }, function () { if ($('doneT')) { $('doneT').textContent = 'We could not reach Tebex'; $('doneP').textContent = 'Check the email from Tebex before you pay again.'; } });
    return '<section class="page-hero"><div class="container"><h1 id="doneT" role="status">Checking your payment…</h1><p id="doneP"></p><div class="page-acts"><a class="btn btn-primary" href="#all">Back to the store</a><a class="btn btn-ghost" href="#support">Get support</a></div></div></section>';
  }
  function missing() {
    return '<div class="container"><div class="empty" style="margin:60px 0"><h1 style="font-size:24px">Page not found</h1><p>Check the address, or start from the store.</p><a class="btn btn-ghost" href="#all">Browse the store</a></div></div>';
  }

  // ---------- Request form ----------
  // Same fields and limits as the live form. Kept in memory only, never in storage.
  var R = {};
  function request(r) {
    var service = r.intent === 'service', bug = r.key === 'bug', list = service ? D.services : D.support;
    var field = function (name, inner, hint) { return '<label class="field"><span>' + name + '</span>' + inner + (hint ? '<small>' + hint + '</small>' : '') + '</label>'; };
    var pickOne = function (n, a, v) { return '<select class="input" name="' + n + '">' + opt(a.map(function (x) { return [x, x]; }), v) + '</select>'; };
    return top(service ? 'tool' : bug ? 'bug' : 'help', service ? 'Custom work request' : bug ? 'Report a bug' : 'Support request', bug ? 'Tell us what it is and what went wrong.' : service ? D.form.intro : 'Tell us what you need help with. Include your order or request reference if you have one.') +
      '<div class="container rq-page"><form id="rq" class="rq" novalidate>' +
        field(service ? 'Service' : 'Topic', '<select class="input" name="key">' + opt(Object.keys(list).map(function (k) { return [k, esc(label(r.intent, k))]; }), r.key) + '</select>') +
        field('Email address', '<input class="input" name="email" type="email" required maxlength="254" autocomplete="email">', 'We reply to this address.') +
        (service || EMPTY ? '' : field('Product (optional)', '<select class="input" name="about"><option value="">Choose a product</option>' + opt(P.map(function (p) { return [p.id, esc(p.title)]; }), '') + '</select>')) +
        '<div class="rq-two">' + field('Framework or edition', pickOne('framework', D.form.frameworks, 'Not sure')) + field(D.form.question + ' (optional)', '<input class="input" name="version" maxlength="80">') + '</div>' +
        (service ? '<div class="rq-two">' + field('Server stage', pickOne('stage', ['Not sure', 'New', 'Existing'], 'Not sure')) + field('Timeline (optional)', '<input class="input" name="timeline" maxlength="80">') + '</div>' : '') +
        field(bug ? 'What happened' : 'Details', '<textarea class="input" name="notes" rows="7" required minlength="10" maxlength="3000"></textarea>', (bug ? 'Say what you did, what you expected and any console error. ' : '') + 'Leave out passwords, payment details and private links.') +
        '<label class="rq-ok"><input type="checkbox" name="consent" required><span>I agree that Kwelq may store my email and message to handle this request. <a href="https://kwelq.com/privacy" target="_blank" rel="noopener">Privacy</a></span></label>' +
        '<p class="rq-err" id="rqErr" role="alert"></p><button type="submit" class="btn btn-primary btn-lg">Review request</button></form>' +
      '<section class="rq rq-sheet" id="sheet" hidden aria-labelledby="sheetT"><h2 id="sheetT" tabindex="-1">Check your request</h2><pre id="sheetText"></pre><div id="sheetLive"></div><div id="sheetManual"><p class="rq-note"><b>Nothing has been sent.</b> This page can’t submit a request right now. Copy your text, then paste it into the current form.</p>' +
        '<div class="page-acts"><button type="button" class="btn btn-primary" data-copy>Copy details</button><a class="btn btn-ghost" id="sheetGo" target="_blank" rel="noopener">Open the current form</a><button type="button" class="btn btn-ghost" data-edit>Edit</button></div></div></section>' +
      '<aside class="rq-side"><h2>What happens next</h2><ol class="how"><li><b>You get a reference</b><p>Keep it. It opens your request later.</p></li><li><b>We review it</b><p>' + (service ? 'We confirm availability and scope after review.' : 'We reply by email with the next step.') + '</p></li><li><b>' + (service ? 'You decide' : 'We follow up') + '</b><p>' + (service ? 'No purchase is made here. Paid work needs your agreement first.' : 'We may ask for more detail. You can add to your request at any time.') + '</p></li></ol><a class="sv" href="#track">Track a request<span aria-hidden="true">→</span></a></aside></div>';
  }
  function keep() {
    var f = $('rq').elements;
    ['email', 'about', 'framework', 'version', 'stage', 'timeline', 'notes'].forEach(function (n) { if (f[n]) R[n] = f[n].value; });
    var r = route();
    // Only the selected topic changes, so the form is not drawn again.
    if (f.key.value !== r.key) { go(ask(r.intent, f.key.value).slice(1), true); render(true); $('rq').elements.key.focus(); }
  }
  function fillForm() {
    var f = $('rq').elements;
    Object.keys(R).forEach(function (n) { if (f[n] && R[n]) f[n].value = R[n]; });
  }
  function sheet(on) { $('sheet').hidden = !on; $('rq').hidden = on; if (!on) SEND.stop(); }
  // Sends from the real site. The preview, a paused form or a failed connection keeps the copy and paste way.
  function connect(r, f) {
    var live = $('sheetLive'), manual = $('sheetManual');
    live.innerHTML = '';
    manual.hidden = PATHS;
    if (!PATHS) return;
    var fall = function () { if (live.isConnected) { live.innerHTML = ''; manual.hidden = false; } };
    live.innerHTML = '<p class="rq-note" role="status">Connecting…</p>';
    var details = { framework: f.framework.value, version: f.version.value.trim() };
    if (f.stage) details.stage = f.stage.value;
    if (f.timeline && f.timeline.value.trim()) details.timeline = f.timeline.value.trim();
    if (f.about && f.about.value) details.product = item(f.about.value).title;
    SEND.open(r.intent + '/' + r.key, { email: f.email.value.trim(), notes: f.notes.value.trim(), details: details }).then(function (form) {
      if (!live.isConnected || $('sheet').hidden) return;
      live.innerHTML = '<div class="rq-check" id="sheetCheck"></div><p class="rq-err" id="sendErr" role="alert"></p><div class="page-acts"><button type="button" class="btn btn-primary" id="sendGo" disabled>Send request</button><button type="button" class="btn btn-ghost" data-edit>Edit</button></div>';
      var go = $('sendGo'), err = $('sendErr');
      form.check($('sheetCheck'), function (ready) { go.disabled = !ready; }, fall);
      go.addEventListener('click', function () {
        go.disabled = true; go.textContent = 'Sending…'; err.textContent = '';
        form.send().then(function (reference) {
          R = {};
          $('sheet').innerHTML = '<h2 id="sheetT" tabindex="-1">We received your request</h2><p class="rq-note">Your reference is <b>' + esc(reference) + '</b>. Keep it for any follow-up. We reply by email.</p>';
          $('sheetT').focus();
        }, function (e) { go.textContent = 'Send request'; err.textContent = e.message; });
      });
    }).catch(fall);
  }
  function review() {
    var form = $('rq'), f = form.elements, r = route(), bad = null;
    [['email', 'Enter a valid email address.'], ['notes', 'Write at least 10 characters in the message.'], ['consent', 'Tick the box so we may store your message.']].forEach(function (x) {
      var ok = f[x[0]].checkValidity() && (x[0] !== 'notes' || f.notes.value.trim().length >= 10);
      f[x[0]].setAttribute('aria-invalid', !ok);
      if (!ok && !bad) bad = x;
    });
    $('rqErr').textContent = bad ? bad[1] : '';
    if (bad) return f[bad[0]].focus();
    keep(); r = route();
    var lines = [G.name + ' · ' + label(r.intent, r.key), 'Email · ' + f.email.value, 'Framework or edition · ' + f.framework.value];
    if (f.about && f.about.value) lines.push('Product · ' + item(f.about.value).title);
    if (f.version.value) lines.push(D.form.question + ' · ' + f.version.value);
    if (f.stage) lines.push('Server stage · ' + f.stage.value);
    if (f.timeline && f.timeline.value) lines.push('Timeline · ' + f.timeline.value);
    $('sheetText').textContent = lines.concat('', f.notes.value.trim()).join('\n');
    $('sheetGo').href = 'https://requests.kwelq.com/games/' + G.id + '/' + r.intent + '/' + (r.key === 'bug' ? 'technical' : r.key) + '#setup-' + f.framework.value.toLowerCase().replace(/ /g, '-');
    sheet(true); connect(r, f); $('sheetT').focus();
  }
  // The current form has its own boxes for the other fields, so only the message and the product name are copied.
  function copy() {
    var f = $('rq').elements, text = (f.about && f.about.value ? 'Product · ' + item(f.about.value).title + '\n\n' : '') + f.notes.value.trim();
    var manual = function () { getSelection().selectAllChildren($('sheetText')); toast('Text selected. Copy it from here.'); };
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(text).then(function () { toast('Details copied.'); }, manual);
  }

  // ---------- Payment and tips ----------
  // Tips are gifts, so they cannot go through Tebex: its Acceptable Use Policy (1.8) bans payments that buy nothing.
  // Set this to { name: 'Service name', url: 'https://…' } to open tips. Until then the form says that they are closed.
  var TIP = null;
  // The owner's monthly developer packs: name, dollars a month, what it holds, what it leaves out, days of notice to cancel, hours a month.
  var PACKS = [
    ['Dev Support Pack', 280, ['Joins you on Discord voice when needed', 'Script setup, configuration and fixing', 'Small vibe code fixes', 'Light optimization', 'Database fixes', '24/7 Discord DM support'], ['No custom scripts', 'No player ticket support'], 2, 15],
    ['Full Server Management', 450, ['Joins you on Discord voice when needed', 'Custom script writing and building', 'Vibe code fixes', 'Repair of projects you built with AI', 'Full developer ticket support', 'Direct player communication', 'Deep optimization', 'Anti-duplication and exploit protection', '24/7 Discord and ticket support'], [], 10, 60],
    ['Premium Partner Pack', 650, ['Joins you on Discord voice when needed', '2–4 custom scripts monthly', 'Your own ideas, planned and built', 'Vibe code and AI project repair', 'Full player ticket handling', 'Weekly updates', 'Advanced optimization', G.cfx ? 'Custom UI / NUI' : 'Custom UI', 'Event-day support', 'Emergency priority fixes', 'Monthly performance report'], [], 10, 90]
  ];
  // What the monthly hours can be used for: icon, name, text.
  var WORK = [
    ['code', 'Script writing', 'New scripts written for the way your server works.'],
    ['box', 'Script building', 'Jobs, shops, menus and systems, from plan to working script.'],
    ['bug', 'Vibe code fixes', 'Code that an AI wrote and nobody can get to run.'],
    ['tool', 'AI project repair', 'Started something with AI and got stuck? We find the faults and finish it.'],
    ['star', 'Work on any idea', 'Bring a rough idea. We plan it with you, then build it.'],
    ['image', 'Custom UI', 'Menus, HUDs and screens in your own style.'],
    ['sliders', 'Optimization', 'Find what slows the server down and fix it.'],
    ['server', 'Database work', 'Repair saved data, slow queries and broken tables.']
  ];
  function payment() {
    var shut = !TIP && PATHS;
    return top('heart', 'Payment and tips', 'Leave a tip, or hire a developer for your server by the month.', '<div class="page-acts"><button type="button" class="btn btn-ghost btn-lg" data-to="packs">See the monthly packs</button></div>', null, true) +
      '<div class="container sv-page"><section class="tip" aria-labelledby="tipT"><form id="tip" novalidate><h2 id="tipT">Support Kwelq ' + G.name + '</h2>' +
        '<div class="tip-amount"><label><span aria-hidden="true">$</span><input id="tipSum" inputmode="decimal" autocomplete="off" maxlength="7" placeholder="Enter amount" aria-label="Amount in US dollars" aria-describedby="tipErr"></label><div>' +
          [25, 50, 100].map(function (n) { return '<button type="button" data-tip="' + n + '" aria-label="Add ' + n + ' dollars">+' + n + '</button>'; }).join('') + '</div></div>' +
        '<textarea id="tipNote" rows="4" maxlength="300" placeholder="Say something nice…" aria-label="Message (optional)"></textarea>' +
        '<label class="tip-month"><input type="checkbox" id="tipMonth"><span>Make this monthly</span></label>' +
        '<p class="rq-err" id="tipErr" role="alert"></p><button type="submit" class="btn btn-primary btn-lg btn-block"' + (shut ? ' disabled' : '') + '>Support</button>' +
        '<p class="tip-hint">' + (shut ? '<b>Tips are not open yet.</b> No payment can be made here for now.' : 'A tip is a gift. It does not buy a product or a service.') + '</p></form>' +
        '<div id="tipNext" hidden><h2 id="tipNextT" tabindex="-1"></h2><p id="tipNextP"></p><blockquote id="tipSaid"></blockquote><div class="page-acts">' +
          (TIP ? '<a class="btn btn-primary btn-lg" href="' + TIP.url + '" target="_blank" rel="noopener">Continue to ' + TIP.name + ' ↗</a>' : '') + '<button type="button" class="btn btn-ghost btn-lg" data-tip-back>Change</button></div></div></section>' +
      '<section class="sv-block" id="packs"><h2>Monthly developer packages</h2><p>A developer who looks after your ' + G.name + ' server every month. Each pack covers one server.</p><div class="packs">' + PACKS.map(function (p, i) {
        var line = function (icon, t, cls) { return '<li' + (cls ? ' class="' + cls + '"' : '') + '>' + I(icon) + '<span>' + esc(t) + '</span></li>'; };
        return '<article class="pk pk-' + i + '">' + (i === 1 ? '<span class="pk-tag">Popular</span>' : '') + '<h3>' + p[0] + '</h3><div class="pk-price"><b>$' + p[1] + '</b><span>/ month</span></div><p class="pk-hours">' + I('clock') + '<span><b>Up to ' + p[5] + ' hours</b> of support a month</span></p>' +
          '<ul class="feature-list">' + p[2].map(function (t) { return line('check', t); }).join('') + p[3].map(function (t) { return line('close', t, 'pk-no'); }).join('') + line('doc', 'Cancel anytime with ' + p[4] + '-day notice', 'pk-no') + '</ul>' +
          '<a class="btn ' + (i === 1 ? 'btn-primary' : 'btn-ghost') + ' btn-lg btn-block" href="' + ask('service', D.services.maintenance ? 'maintenance' : Object.keys(D.services)[0]) + '" data-pack="' + i + '" aria-label="Get started with ' + p[0] + '">Get started</a></article>';
      }).join('') + '</div></section><section class="sv-block"><h2>What we can build and fix</h2><p>Every pack covers small fixes, light optimization and database work. New scripts and AI project repair start with Full Server Management. Custom UI and work on your own ideas come with Premium Partner.</p><div class="work">' + WORK.map(function (w) { return '<div><span class="di">' + I(w[0]) + '</span><h3>' + w[1] + '</h3><p>' + w[2] + '</p></div>'; }).join('') + '</div><div class="promise"><span class="di di-lg">' + I('shield') + '</span><h2>Bug Fix Promise</h2><p>All bugs fixed within 24 hours (normal priority).<br>Critical issues fixed ASAP.</p></div></section>' +
      '<section class="sv-block"><h2>How a monthly pack starts</h2><ol class="how">' + [['Choose a pack', 'Send a short note about your server. No payment is taken at this step.'], ['Agree on the start', 'We confirm the price, the start date and what comes first in writing.'], ['Work starts', 'Your support begins on the agreed day.']].map(li).join('') + '</ol></section></div>';
  }
  function tip() {
    var sum = $('tipSum').value.trim(), n = Number(sum), ok = /^\d+(\.\d{1,2})?$/.test(sum) && n >= 1 && n <= 1000, note = $('tipNote').value.trim();
    $('tipSum').setAttribute('aria-invalid', !ok);
    $('tipErr').textContent = ok ? '' : 'Enter an amount from $1 to $1,000.';
    if (!ok) return $('tipSum').focus();
    $('tipNextT').textContent = '$' + n.toFixed(2).replace('.00', '') + ($('tipMonth').checked ? ' a month' : ' once');
    $('tipNextP').textContent = TIP ? 'You pay on ' + TIP.name + '. Enter the same amount there' + (note ? ' and paste your message.' : '.') : 'Preview: the payment page opens from here once a payment account is connected.';
    $('tipSaid').textContent = note; $('tipSaid').hidden = !note;
    $('tip').hidden = true; $('tipNext').hidden = false; $('tipNextT').focus();
  }
  function choosePack(i) {
    var p = PACKS[i], old = (R.notes || '').replace(/^Monthly pack: .*\n*/, '');
    R.notes = 'Monthly pack: ' + p[0] + ' ($' + p[1] + ' a month, up to ' + p[5] + ' hours)\n\n' + old;
    R.stage = 'Existing';
  }

  // ---------- Terminal ----------
  var LUA = H.terminal ? H.terminal.lua : [], STEPS = H.terminal ? H.terminal.steps : [];
  function lua(l) {
    if (/^\s*--/.test(l)) return '<span class="t-com">' + esc(l) + '</span>';
    return esc(l).replace(/&#39;.*?&#39;/g, function (m) { return '\u0001' + m + '\u0002'; })
      .split(/(\u0001.*?\u0002)/).map(function (x) {
        return x[0] === '\u0001' ? '<span class="t-str">' + x.slice(1, -1) + '</span>' :
          x.replace(/\b(local|function|if|then|end|not|return)\b|\b(RegisterNetEvent|TriggerClientEvent|print|exports|MySQL\.update)\b/g, function (m, k) { return '<span class="' + (k ? 't-kw' : 't-fn') + '">' + m + '</span>'; });
      }).join('');
  }
  var timer = 0;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function terminal() {
    clearTimeout(timer);
    var b = $('term'), i = 0, pre = '<span class="t-arrow">→</span> <span class="t-tilde">~</span> ';
    if (!b) return;
    var line = function (k, h) { var d = document.createElement('div'); d.className = 't-line t-' + k; d.innerHTML = h; b.appendChild(d); return d; };
    if (calm) { STEPS.forEach(function (s) { line(s[0], s[0] === 'code' ? LUA.map(lua).join('\n') : (s[0] === 'cmd' ? pre : '') + esc(s[1])); }); return; }
    (function next() {
      if (!b.isConnected) return;
      if (i >= STEPS.length) { line('cmd', pre + '<span class="t-caret"></span>'); timer = setTimeout(function () { b.innerHTML = ''; i = 0; next(); }, 4200); return; }
      var s = STEPS[i++], n = 0;
      if (s[0] === 'cmd') {
        var el = line('cmd', pre + '<span></span><span class="t-caret"></span>'), t = el.children[2];
        (function type() { t.textContent = s[1].slice(0, ++n); if (n < s[1].length) timer = setTimeout(type, 28 + Math.random() * 40); else { el.lastChild.remove(); timer = setTimeout(next, 380); } })();
      } else if (s[0] === 'code') {
        var box = line('code', '');
        (function add() { box.insertAdjacentHTML('beforeend', (n ? '\n' : '') + lua(LUA[n++])); timer = setTimeout(n < LUA.length ? add : next, n < LUA.length ? 120 : 500); })();
      } else { line(s[0], esc(s[1])); timer = setTimeout(next, 600); }
    })();
  }

  // ---------- Cart drawer ----------
  var cd, back;
  function drawCart(fresh) {
    var items = cart.items();
    cd.querySelector('h2').textContent = 'Your cart' + (items.length ? ' (' + items.length + ')' : '');
    put(cd.querySelector('.cd-body'), items.length ? items.map(function (p) {
      return '<div class="cd-line' + (p.id === fresh ? ' new' : '') + '"><img src="' + art(p) + '" alt=""><div class="cd-info"><a class="cd-title" href="#p-' + p.id + '">' + esc(p.title) + '</a><span class="cd-meta">' + (DEMO ? 'Sample · ' : '') + kind(p).name + '</span></div><div class="cd-price"><b>' + money(p) + '</b><button type="button" data-rm="' + p.id + '" aria-label="Remove ' + esc(p.title) + '">Remove</button></div></div>';
    }).join('') : '<div class="cd-empty"><div class="cd-empty-ico">' + I('cart') + '</div><b>Your cart is empty</b><span>' + (CLOSED ? 'Orders are not open yet. You can still look at every product.' : 'Add a product and it shows up here.') + '</span><a class="btn btn-primary" href="#all">Browse the store</a></div>');
    put(cd.querySelector('.cd-foot'), items.length ? '<div class="cd-row cd-total"><span>' + (DEMO ? 'Sample total' : 'Total') + '</span><span>' + total(items) + '</span></div>' + (SALES || DEMO ? '<a class="btn btn-primary btn-lg btn-block" href="#checkout">Go to checkout</a><p>' + (SALES ? 'Payment is handled by Tebex.' : 'No payment is taken yet.') + '</p>' : next(items)) : '');
  }
  function showCart(on, fresh) {
    if (!cd) {
      cd = document.createElement('div'); cd.className = 'cd-wrap'; cd.inert = true;
      cd.innerHTML = '<div class="cd-scrim" data-close-cart></div><aside class="cd" role="dialog" aria-modal="true" aria-label="Cart"><div class="cd-head"><h2></h2><button type="button" class="icon-btn" data-close-cart aria-label="Close cart">' + I('close') + '</button></div><div class="cd-body"></div><div class="cd-foot"></div></aside>';
      document.body.appendChild(cd);
    }
    if (on) { back = document.activeElement; drawCart(fresh); }
    cd.inert = !on; void cd.offsetWidth; cd.classList.toggle('open', on); document.body.classList.toggle('cd-lock', on);
    if (on) cd.querySelector('.cd-head button').focus(); else if (back && back.isConnected) back.focus();
  }
  function toast(m) {
    var b = document.querySelector('.toasts');
    if (!b) { b = document.createElement('div'); b.className = 'toasts'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = '<div class="toast">' + esc(m) + '</div>'; clearTimeout(toast.t); toast.t = setTimeout(function () { b.innerHTML = ''; }, 3000);
  }
  function menu(on) {
    var d = $('drawer'), had = d.contains(document.activeElement);
    d.inert = !on; document.body.classList.toggle('drawer-open', on); $('menuBtn').setAttribute('aria-expanded', on);
    if (on) $('drawerClose').focus(); else if (had) $('menuBtn').focus();
  }
  function search(on) {
    var o = $('searchOverlay');
    if (on === !o.hidden || EMPTY) return;
    o.hidden = !on; o.classList.toggle('open', on);
    if (on) { $('searchInput').value = F.q; $('searchInput').focus(); } else $('searchBtn').focus();
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -40px 0px' }) : null;

  // ---------- Render ----------
  var last = null;
  function trees() {
    var r = route(), now = r.cat ? r.cat.slug : r.p ? r.p.cat : r.view;
    if (now !== last) { opened = null; last = now; }
    put($('drawerTree'), tree(r));
  }
  function fold(b) {
    var on = b.getAttribute('aria-expanded') !== 'true'; opened = on ? b.dataset.tree : '';
    document.querySelectorAll('[data-tree]').forEach(function (x) { var yes = x.dataset.tree === opened; x.setAttribute('aria-expanded', yes); x.closest('.tree-cat').classList.toggle('open', yes); });
  }
  // The top menu opens under the mouse, or with a click, a tap or the keyboard.
  var shown = null, held = false, timer;
  function drops(item, hold) {
    clearTimeout(timer); held = Boolean(item && hold);
    if (shown === item) return;
    [shown, item].forEach(function (x) { if (x) { x.classList.toggle('open', x === item); if (x.lastChild !== x.firstChild) x.firstChild.setAttribute('aria-expanded', x === item); } });
    shown = item;
    // The panel opens under its name, and moves left only as far as the bar needs.
    if (item && item.lastChild !== item.firstChild) { var p = item.lastChild, bar = p.offsetParent; p.style.left = Math.max(0, Math.min(item.offsetLeft, bar.clientWidth - p.offsetWidth)) + 'px'; }
  }
  function hover(e) {
    if (e.pointerType !== 'mouse') return;
    var item = e.type === 'pointerover' && e.target.closest('[data-menu]');
    clearTimeout(timer);
    // A short wait lets the mouse cross the gap, or a corner, without losing the panel.
    if (item !== shown) timer = setTimeout(function () { drops(item || null); }, item && !shown ? 60 : 160);
  }
  function render(keep) {
    var r = route(), v = $('view');
    put(v, { home: home, custom: custom, checkout: checkout, guidelines: guidelines, support: support, product: product, request: request, list: list, done: done, track: track, community: community, payment: payment, faq: faq, tools: tools, tool: tool, missing: missing }[r.view](r));
    document.title = (r.view === 'home' ? '' : v.querySelector('h1').textContent + ' · ') + 'Kwelq ' + G.name + (PATHS ? '' : ' shop preview');
    if (r.view === 'request') fillForm();
    if (r.view === 'tool') kit();
    if (r.view === 'community') showShared();
    if (r.view === 'list') {
      fill();
      if (r.cat) $('catHero').style.setProperty('--art', 'url("' + new URL(art({ cat: r.cat.slug, sub: r.sub }), document.baseURI).href + '")');
    }
    trees(); terminal();
    if (r.view === 'home') REVIEWS.show();
    var h = here();
    document.querySelectorAll('.mp a').forEach(function (a) { if (keyOf(a) === h && (!('fw' in a.dataset) || a.dataset.fw === F.fw)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var now = r.cat ? r.cat.slug : r.p ? r.p.cat : '';
    var part = now ? (inBar(now) ? inBar(now).slugs[0] : 'more') : r.view === 'community' ? 'more' : r.view === 'payment' ? 'payment' : ['home', 'list', 'checkout', 'done', 'missing'].indexOf(r.view) < 0 ? 'services' : '';
    document.querySelectorAll('[data-menu]').forEach(function (x) { x.firstChild.classList.toggle('active', x.dataset.menu === part); });
    v.querySelectorAll('.reveal').forEach(function (e) { if (io) io.observe(e); else e.classList.add('in'); });
    if (!keep) scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var t = function (s) { return e.target.closest(s); }, b;
    if ((b = t('.nav [aria-controls]'))) return drops(shown === b.parentNode && held ? null : b.parentNode, true);
    if (!t('.mp') || t('a')) drops(null);
    if ((b = t('[data-tree]'))) return fold(b);
    if (t('[data-find]')) { menu(false); return search(true); }
    if ((b = t('[data-add]'))) { if (cart.add(b.dataset.add)) showCart(true, b.dataset.add); return; }
    if ((b = t('[data-rm]'))) { cart.drop([b.dataset.rm]); if (route().view === 'checkout') render(true); if (cd && cd.classList.contains('open')) { drawCart(); cd.querySelector('.cd-head button').focus(); } return; }
    if ((b = t('[data-buy]'))) { if (cart.add(b.dataset.buy)) go('checkout'); return; }
    if ((b = t('[data-about]'))) R.about = b.dataset.about;
    if ((b = t('[data-pack]'))) choosePack(+b.dataset.pack);
    if ((b = t('[data-tip]'))) { var sum = Math.min(1000, (parseFloat($('tipSum').value) || 0) + +b.dataset.tip); $('tipSum').value = String(+sum.toFixed(2)); $('tipErr').textContent = ''; $('tipSum').removeAttribute('aria-invalid'); return; }
    if (t('[data-tip-back]')) { $('tipNext').hidden = true; $('tip').hidden = false; $('tipSum').focus(); return; }
    if ((b = t('[data-to]'))) return $(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    if (t('[data-pay]')) return pay(false);
    if (t('[data-open-cart]')) return showCart(true);
    if (t('[data-close-cart]')) return showCart(false);
    if ((b = t('[data-kind]'))) { F = { q: '', fw: '', kind: b.dataset.kind, sort: 'featured' }; go('all'); return; }
    if (t('[data-clear]')) { F = { q: '', fw: '', kind: '', sort: F.sort }; render(true); return; }
    if ((b = t('[data-shot]'))) return shot(+b.dataset.shot);
    if ((b = t('[data-ptab]'))) return pick(b);
    if (t('[data-review]')) return review();
    if (t('[data-edit]')) { sheet(false); $('rq').elements.email.focus(); return; }
    if (t('[data-copy]')) return copy();
    if (t('[data-kit-save]')) return kitSave();
    if (t('[data-kit-reset]')) return render(true);
    if ((b = t('[data-tab]'))) { document.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); put($('tabGrid'), tabItems(b.dataset.tab)); $('tabMore').href = PATHS ? ROUTES.path(TABS[b.dataset.tab][2].slice(1)) : TABS[b.dataset.tab][2]; return; }
    if (t('#searchBtn')) return search(true);
    if (t('#searchClose') || e.target.id === 'searchOverlay') return search(false);
    if (t('#menuBtn')) return menu(true);
    if (t('#drawerClose') || e.target.id === 'backdrop') return menu(false);
    if (t('#themeBtn')) { theme = theme === 'light' ? 'dark' : 'light'; hold(); try { localStorage.setItem(THEME, theme); } catch (x) {} return; }
    if ((b = t('a.sr-only'))) { e.preventDefault(); $('view').focus(); return; }
    if ((b = t('a[href]')) && keyOf(b)) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var key = keyOf(b);
      // A search stays in place while its results are being opened.
      if (key.indexOf('p-') !== 0) F.q = '';
      if (b.closest('.nav, .drawer')) F.fw = b.dataset.fw || '';
      menu(false); if (!$('searchOverlay').hidden) search(false); if (cd && cd.classList.contains('open')) showCart(false);
      if (key === here()) { e.preventDefault(); render(); } else if (PATHS) { e.preventDefault(); go(key); }
    }
  });
  document.addEventListener('submit', function (e) { e.preventDefault(); if (e.target.id === 'rq') return review(); if (e.target.id === 'tip') return tip(); if (e.target.id !== 'searchForm') return; F.q = $('searchInput').value; search(false); if (here() === 'all') render(); else go('all'); });
  $('view').addEventListener('input', function (e) { var k = { fq: 'q', ffw: 'fw', fkind: 'kind', fsort: 'sort' }[e.target.id]; if (k) { F[k] = e.target.value; fill(); } if (e.target.form && e.target.form.id === 'rq') keep(); if (e.target.closest('#kit')) kit(); });
  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[data-ptab]'), step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (tab && step) { var all = [].slice.call(tab.parentNode.children), next = all[(all.indexOf(tab) + step + all.length) % all.length]; pick(next); next.focus(); return; }
    if (e.key === 'Escape') { if (shown) { var name = shown.firstChild; if (shown.contains(document.activeElement)) name.focus(); drops(null); } else if (!$('searchOverlay').hidden) search(false); else if (cd && cd.classList.contains('open')) showCart(false); else if (document.body.classList.contains('drawer-open')) menu(false); }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); search(true); }
  });
  addEventListener('scroll', function () { $('site-header').classList.toggle('is-compact', scrollY > 24); }, { passive: true });
  addEventListener(PATHS ? 'popstate' : 'hashchange', function () { render(); });
  function chrome() {
    drops(null); header(); badge();
    ['pointerover', 'pointerleave'].forEach(function (k) { document.querySelector('.nav').addEventListener(k, hover); });
    document.querySelector('.nav').addEventListener('focusout', function (e) { if (shown && e.relatedTarget && !shown.contains(e.relatedTarget)) drops(null); });
  }
  // The client site sends the buyer back with what was bought, so it leaves the cart.
  var bought = /^#bought=([a-z0-9,-]+)$/.exec(location.hash);
  if (bought) { cart.drop(bought[1].split(',')); history.replaceState(null, '', location.pathname + location.search); }
  chrome();
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(function () { return { F: F, R: R }; });
  var start = function (d) { if (d && d.F) { F = Object.assign(F, d.F); R = Object.assign(R, d.R); } if (SHARED && !DEMO && !SALES) waiting = true; render(); load(); };
  // Tebex owns the price, and the pictures and description unless the listing has its own.
  // A listing it does not know cannot be bought.
  // The admin's list replaces the listings in data.js, so the owner can change, move, hide and remove every product there.
  // A free product always stands in the free category. The owner's text is added as text, never as HTML.
  function addOwn(d) {
    var had = P.length;
    OPEN = { claims: d.claims === true, sales: d.sales === true };
    P = d.items.map(function (x, i) {
      var c = !x.price && cat('free') || cat(x.category) || C[0], ids = x.pictures || [], at = FORMS + 'pictures/';
      return { id: x.slug, title: x.title, cat: c.slug, sub: c.subs.some(function (s) { return s[0] === x.section; }) ? x.section : '', fw: x.frameworks || [], order: i, ours: true, open: true, file: x.ready === true,
        free: !x.price, price: x.price / 100, currency: d.currency, text: x.summary, facts: (x.points || []).concat(x.version ? 'Version ' + x.version : []),
        pics: ids.map(function (id) { return at + id; }), thumb: ids.length ? at + ids[0] + '-s' : '',
        about: [x.summary].concat(String(x.about || '').split(/\n+/)).filter(Boolean).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') };
    });
    EMPTY = !P.length; CLOSED = !OPEN.claims && !OPEN.sales;
    return had || P.length;
  }
  function own() {
    waiting = true;
    fetch(FORMS + 'products/' + G.id, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw Error('No answer'); return r.json(); }).then(function (d) {
      waiting = false;
      if (!addOwn(d)) return route().view === 'product' && render(true);
      tabs(); chrome();
      if (['request', 'payment'].indexOf(route().view) < 0) render(true);
    }).catch(function () { waiting = false; if (route().view === 'product') render(true); });
  }
  function load() {
    if (SHARED && !DEMO && !SALES) return own();
    if (!TOKEN) return;
    (SHARED ? feed().then(addSold).then(badge).catch(function () {}) : Promise.resolve()).then(TEBEX.load).then(function (all) {
      P.forEach(function (p) {
        var x = all[p.tebex];
        if (!p.free && x) { p.price = x.price; p.currency = x.currency; if (!p.own) { p.about = x.about; if (!p.pics.length) p.pics = x.pics; } }
      });
      state = 'ready';
    }, function () { state = 'failed'; }).then(function () {
      if (['request', 'done', 'payment'].indexOf(route().view) < 0) render(true);
      if (state === 'failed') toast('Prices could not be loaded. Reload the page to try again.');
      else if (here() === 'checkout' && location.search === '?basket=ready') { history.replaceState(null, '', location.pathname); pay(true); }
    });
  }
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
