/* Counts opened pages for the owner's report, as daily totals. It sends the page path, the host the visitor came from and whether a visit begins.
   No cookie, number or address is kept. The admin's editor and browsers that ask not to be tracked are left out. */
window.COUNT = (function () {
  var last = null;
  return function (view) {
    var path = location.pathname.replace(/(.)\/$/, '$1');
    if (view === 'missing' || path === last || !/\.kwelq\.com$/.test(location.hostname)) return;
    var first = last === null, from = '';
    last = path;
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || window.top !== window.self) return;
    if (first) {
      try { from = new URL(document.referrer).hostname; } catch (e) { from = ''; }
      var way = (performance.getEntriesByType('navigation')[0] || {}).type;
      first = from !== location.hostname && way !== 'reload' && way !== 'back_forward';
    }
    fetch('https://requests.kwelq.com/count', { method: 'POST', referrerPolicy: 'no-referrer', credentials: 'omit', headers: { 'Content-Type': 'text/plain' },
      body: path + '\n' + (first ? from : '') + '\n' + (first ? 1 : 0), keepalive: true, redirect: 'error' }).catch(function () {});
  };
})();
