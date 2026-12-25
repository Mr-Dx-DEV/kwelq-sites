/* What the owner changed in the admin: categories, menu, home page, packs, texts, pictures and the notice.
   It runs before the shop is drawn. The shop is complete without it, and starts with its own content when there is no answer. */
(function () {
  'use strict';
  var D = window.SHOP, id = D.site.id, API = 'https://requests.kwelq.com/content/', PICTURES = 'https://requests.kwelq.com/pictures/';
  var KEPT = 'kwelq-' + id + '-content', DRAFT = 'kwelq-' + id + '-draft', PLACE = 'kwelq-' + id + '-place';
  var ORDER = ['trust', 'strip', 'categories', 'featured', 'feats', 'packs', 'buying', 'join', 'help', 'reviews'], SHAPE = ['categories', 'menu', 'home', 'packs', 'tip'];
  // The games that the admin can edit.
  var open = ['fivem', 'redm', 'minecraft'].indexOf(id) >= 0, framed = open && window.LIVE.framed;
  D.home.order = ORDER; D.home.hidden = [];
  var copy = function (x) { return JSON.parse(JSON.stringify(x)); };
  // The shop's own content, which the editor starts from.
  var base = copy({
    categories: D.categories.map(function (c) { return { slug: c.slug, name: c.name, text: c.text, icon: c.icon, photo: c.photo || '', hidden: false, own: false, subs: c.subs.map(function (s) { return [s[0], s[1]]; }) }; }),
    menu: D.site.nav.map(function (n) { return { name: n[1], slugs: [].concat(n[0]) }; }),
    home: { title: D.home.title, sub: '', order: ORDER, hidden: [] }, packs: D.packs, tip: D.tip
  });
  var shape = function (d) { var out = {}; SHAPE.forEach(function (k) { if (d[k] !== undefined) out[k] = d[k]; }); return JSON.stringify(out); };
  // Signs that could become markup never come from the admin. A category with one is left as the shop has it.
  var safe = function (x) { return !/[<>]/.test(JSON.stringify(x)); };
  var picture = function (v) { return /^(https:\/\/requests\.kwelq\.com\/pictures\/[\w-]+|images\/[\w./-]+)$/.test(v) && v.indexOf('..') < 0; };
  function apply(d) {
    if (Array.isArray(d.categories) && d.categories.length) {
      var had = D.categories, left = had.slice();
      var next = d.categories.filter(function (c) { return safe(c) && /^[a-z0-9-]+$/.test(c.slug); }).map(function (c) {
        var old = had.find(function (x) { return x.slug === c.slug; }) || { subs: [] };
        left = left.filter(function (x) { return x !== old; });
        return { slug: c.slug, name: c.name, text: c.text, icon: c.icon, hidden: c.hidden === true, photo: c.photo && picture(c.photo) ? c.photo : old.photo,
          // A section keeps its own icon and photo.
          subs: c.subs.map(function (s) { var was = old.subs.find(function (x) { return x[0] === s[0]; }); return was ? [s[0], s[1]].concat(was.slice(2)) : s; }) };
      });
      D.categories = next.concat(left);
      D.categories.forEach(function (c) { if (!D.details[c.slug]) D.details[c.slug] = []; });
    }
    if (Array.isArray(d.menu) && safe(d.menu)) D.site.nav = d.menu.map(function (m) { return [m.slugs, m.name]; });
    if (d.home && safe(d.home)) {
      D.home.title = d.home.title; D.home.own = d.home.sub; D.home.hidden = d.home.hidden;
      D.home.order = d.home.order.concat(ORDER.filter(function (k) { return d.home.order.indexOf(k) < 0; }));
    }
    if (Array.isArray(d.packs) && safe(d.packs)) D.packs = d.packs;
    if (d.tip === null || d.tip && safe(d.tip) && /^https:\/\//.test(d.tip.url)) D.tip = d.tip;
  }
  var read = function (store, key) { try { return JSON.parse(store.getItem(key)); } catch (e) { return null; } };
  var write = function (store, key, x) { try { store.setItem(key, JSON.stringify(x)); return true; } catch (e) { return false; } };
  function ask() {
    return Promise.race([
      fetch(API + id, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { if (!r.ok) throw Error('No answer'); return r.json(); }).then(function (r) { write(localStorage, KEPT, r.data || {}); return r.data || {}; }),
      new Promise(function (_, no) { setTimeout(no, 900); })
    ]).catch(function () { return read(localStorage, KEPT) || {}; });
  }
  window.CONTENT = {
    icons: {},
    ready: function (start) {
      var draft = framed && read(sessionStorage, DRAFT), begin = function (d) {
        try { apply(d); } catch (e) { d = {}; }
        var drawn = shape(d), timer;
        start();
        // A drawn picture of a category cannot be swapped by itself, and a product's picture belongs to the product.
        base.icons = window.CONTENT.icons;
        window.LIVE.start({ place: id, base: base, data: d,
          kind: function (src) { return src === D.home.all || D.categories.some(function (c) { return c.photo === src; }) ? 'drawn' : 'product'; },
          // The packs stand on their own page. Every other list shows on the home page.
          look: function (part) {
            var to = window.ROUTES.path(part === 'offers' ? 'payment' : 'home');
            if (!document.documentElement.dataset.routes || location.pathname === to) return false;
            location.assign(to); return true;
          },
          // The order of categories, the menu and the home page need a fresh start. Texts and pictures do not.
          draft: function (next) {
            clearTimeout(timer);
            if (shape(next) === drawn) return false;
            timer = setTimeout(function () { if (write(sessionStorage, DRAFT, next)) { write(sessionStorage, PLACE, [location.href, scrollY]); location.reload(); } }, 350);
            return true;
          } });
        var place = framed && read(sessionStorage, PLACE);
        if (place && place[0] === location.href) { scrollTo(0, place[1]); sessionStorage.removeItem(PLACE); }
      };
      if (draft) begin(draft); else if (open) ask().then(begin); else begin({});
    }
  };
})();
