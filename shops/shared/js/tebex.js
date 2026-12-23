/* Tebex Headless API. Only the public token is used here: never add the private key, because this file is public.
   API reference: https://docs.tebex.io/developers/headless-api/endpoints */
(function () {
  'use strict';
  var API = 'https://headless.tebex.io/api/accounts/', SLOT = 'kwelq-' + window.SHOP.site.id + '-basket';
  function call(path, body) {
    return fetch(API + encodeURIComponent(window.SHOP.tebex.token) + path, {
      method: body ? 'POST' : 'GET', credentials: 'omit', headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { if (!r.ok) throw Error('Tebex answered ' + r.status); return r.json(); });
  }
  function leave(url) {
    if (!/^https:\/\//.test(url || '')) throw Error('Tebex gave no address');
    location.assign(url);
  }
  // Descriptions come from the Tebex panel as HTML. Only plain formatting is kept.
  var KEEP = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, U: 1, UL: 1, OL: 1, LI: 1, H2: 1, H3: 1, H4: 1, CODE: 1, PRE: 1, BLOCKQUOTE: 1, A: 1 };
  var DROP = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, IFRAME: 1, OBJECT: 1, SVG: 1, MATH: 1, NOSCRIPT: 1, TEXTAREA: 1, TITLE: 1 };
  function clean(html) {
    var doc = new DOMParser().parseFromString(String(html || ''), 'text/html'), out = document.createElement('div');
    (function copy(from, to) {
      from.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.data)); return; }
        var tag = n.nodeType === 1 && n.tagName.toUpperCase();
        if (!tag || DROP[tag]) return;
        var next = to;
        if (KEEP[tag]) {
          next = document.createElement(tag);
          if (tag === 'A' && /^https:\/\//i.test(n.getAttribute('href') || '')) { next.href = n.getAttribute('href'); next.target = '_blank'; next.rel = 'noopener nofollow'; }
          to.appendChild(next);
        }
        copy(n, next);
      });
    })(doc.body, out);
    return out.innerHTML;
  }
  window.TEBEX = {
    // Name, price, pictures and description of every package, by its Tebex number.
    load: function () {
      return call('/packages').then(function (r) {
        var all = {};
        r.data.forEach(function (p) {
          var pics = (p.media || []).filter(function (m) { return m.type === 'image'; }).map(function (m) { return m.url; });
          if (p.image) pics.unshift(p.image);
          all[p.id] = { price: p.total_price, currency: p.currency, about: clean(p.description), pics: pics.filter(function (u, i) { return /^https:\/\/[^"'()\s]+$/.test(u) && pics.indexOf(u) === i; }) };
        });
        return all;
      });
    },
    // Step 1: make a basket, then let the buyer sign in with Cfx.re.
    start: function (back, done) {
      return call('/baskets', { complete_url: done, cancel_url: back, complete_auto_redirect: true }).then(function (r) {
        var id = r.data.ident;
        sessionStorage.setItem(SLOT, id);
        return call('/baskets/' + encodeURIComponent(id) + '/auth?returnUrl=' + encodeURIComponent(back + '?basket=ready')).then(function (list) {
          leave(list.length ? list[0].url : back + '?basket=ready');
        });
      });
    },
    // Step 2: back from sign-in, add the products and open the Tebex payment page.
    finish: function (ids) {
      var id = sessionStorage.getItem(SLOT);
      if (!id) return Promise.reject(Error('No basket'));
      return call('/baskets/' + encodeURIComponent(id)).then(function (r) {
        var have = (r.data.packages || []).map(function (p) { return p.id; });
        return ids.filter(function (x) { return have.indexOf(x) < 0; }).reduce(function (step, x) {
          return step.then(function () { return call('/' + encodeURIComponent(id) + '/packages', { package_id: String(x), quantity: 1 }); });
        }, Promise.resolve()).then(function () { leave(r.data.links.checkout); });
      });
    },
    // The return address alone proves nothing, so ask Tebex if the basket was paid.
    paid: function () {
      var id = sessionStorage.getItem(SLOT);
      if (!id) return Promise.resolve(false);
      return call('/baskets/' + encodeURIComponent(id)).then(function (r) { if (r.data.complete) sessionStorage.removeItem(SLOT); return r.data.complete === true; });
    }
  };
})();
