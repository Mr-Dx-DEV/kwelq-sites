/* Sends the request form to requests.kwelq.com. That host decides if a form is open, checks the visitor and stores the request. */
(function () {
  'use strict';
  var API = 'https://requests.kwelq.com/shop/' + window.SHOP.site.id + '/', loading = null, widget = null;
  // One attempt keeps its number until the text changes, so a retry cannot arrive twice.
  var attempt = { text: '', id: '' };
  function answer(r) {
    return r.json().then(function (d) { if (!r.ok) throw Error(d.error || 'Please check your details.'); return d; });
  }
  function turnstile() {
    return loading = loading || new Promise(function (ok, fail) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = function () { if (window.turnstile) ok(window.turnstile); else fail(Error('No check')); };
      s.onerror = function () { loading = null; s.remove(); fail(Error('No check')); };
      document.head.appendChild(s);
    });
  }
  function stop() {
    if (widget !== null && window.turnstile) window.turnstile.remove(widget);
    widget = null;
  }
  // Resolves only when the form is open and the visitor check has loaded.
  function open(path, data) {
    stop();
    return Promise.all([fetch(API + path, { credentials: 'omit' }).then(answer), turnstile()]).then(function (all) {
      var form = all[0], check = all[1], token = '', changed = function () {};
      if (!form.open) throw Error('Paused');
      var body = { email: data.email, title: form.title, notes: data.notes, company: '', consent: true, gameDetails: Object.assign({ revision: form.revision }, data.details) };
      var text = path + JSON.stringify(body);
      if (attempt.text !== text) attempt = { text: text, id: crypto.randomUUID() };
      var set = function (t) { token = t; changed(!!t); };
      return {
        check: function (box, ready, failed) {
          changed = ready;
          widget = check.render(box, {
            sitekey: form.sitekey, action: form.kind, size: 'flexible', theme: document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
            callback: set, 'expired-callback': function () { set(''); }, 'error-callback': function () { set(''); stop(); failed(); return true; }
          });
        },
        send: function () {
          var used = token;
          token = '';
          return fetch(API + path, {
            method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.assign({ token: used, submission: attempt.id }, body))
          }).then(answer, function () { throw Error('We could not confirm that it arrived. Send it again with the same text.'); }).then(function (d) {
            stop(); attempt = { text: '', id: '' };
            return d.reference;
          }, function (e) {
            // A used check cannot be sent twice, so the button waits for a new one.
            if (widget !== null) check.reset(widget);
            throw e;
          });
        }
      };
    });
  }
  window.SEND = { open: open, stop: stop, turnstile: turnstile };
})();
