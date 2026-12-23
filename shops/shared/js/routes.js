/* Page addresses. The preview uses #keys, because it is one file.
   A real site sets data-routes="path" on <html> and gets a normal address for every page. */
(function () {
  'use strict';
  var FIXED = { home: '/', all: '/products', support: '/support', guidelines: '/guidelines', custom: '/custom-work', checkout: '/checkout', done: '/order-complete',
    tools: '/tools', 'tool-load-order': '/tools/load-order', 'tool-launch-checklist': '/tools/launch-checklist', faq: '/faq', track: '/track', community: '/community', payment: '/payment' };
  function path(key) {
    if (Object.prototype.hasOwnProperty.call(FIXED, key)) return FIXED[key];
    if (key.indexOf('p-') === 0) return '/products/' + key.slice(2);
    var q = /^request-(service|support)-([a-z]+)$/.exec(key);
    if (q) return (q[1] === 'service' ? '/custom-work/' : '/support/') + q[2];
    var c = key.indexOf('c-') === 0 && window.SHOP.categories.find(function (x) { return key === 'c-' + x.slug || key.indexOf('c-' + x.slug + '-') === 0; });
    return c ? '/' + c.slug + (key.length > c.slug.length + 2 ? '/' + key.slice(c.slug.length + 3) : '') : '';
  }
  // Returns '' for an address the shop does not have.
  function key(address) {
    var a = address.replace(/\/+$/, '') || '/', p = a.split('/');
    for (var k in FIXED) if (FIXED[k] === a) return k;
    if (p.length > 3) return '';
    if (p[1] === 'products') return 'p-' + p[2];
    if (p[1] === 'support' || p[1] === 'custom-work') return 'request-' + (p[1] === 'support' ? 'support-' : 'service-') + p[2];
    var c = window.SHOP.categories.find(function (x) { return x.slug === p[1]; });
    return c && (!p[2] || c.subs.some(function (s) { return s[0] === p[2]; })) ? 'c-' + p[1] + (p[2] ? '-' + p[2] : '') : '';
  }
  window.ROUTES = { path: path, key: key };
})();
