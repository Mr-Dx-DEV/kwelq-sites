/* The small review form under the reviews on a shop's home page. requests.kwelq.com checks the visitor and stores the review.
   It stays private until the owner publishes it. While the form is closed or unreachable, nothing is shown here. */
(function () {
  'use strict';
  var id = window.SHOP.site.id, API = 'https://requests.kwelq.com/shop/' + id + '/review';
  var loaded = null, box = null, check = null, widget = null, token = '', number = crypto.randomUUID(), sending = false;
  function answer(r) {
    return r.json().then(function (d) { if (!r.ok) throw Error(d.error || 'Please check your review.'); return d; });
  }
  function build(data) {
    var star = [5, 4, 3, 2, 1].map(function (n) {
      return '<input type="radio" name="score" value="' + n + '" id="rb' + n + '" required><label for="rb' + n + '"><span class="sr-only">' + n + (n > 1 ? ' stars' : ' star') + '</span></label>';
    }).join('');
    var field = function (label, name, more) { return '<div class="field"><label for="rb-' + name + '">' + label + '</label><input class="input" id="rb-' + name + '" name="' + name + '" required ' + more + '></div>'; };
    var n = document.createElement('div');
    n.className = 'rb rq';
    n.innerHTML = '<h2 tabindex="-1">Write a review</h2><p class="rb-sub">Bought something or worked with us? Tell others how it went, good or bad.</p>' +
      '<form><fieldset class="rb-stars"><legend class="sr-only">Your rating</legend><div>' + star + '</div></fieldset>' +
      '<div class="field"><label for="rb-quote">Your review</label><textarea class="input" id="rb-quote" name="quote" rows="3" required minlength="10" maxlength="800" placeholder="What did you get, and how did it go?"></textarea></div>' +
      '<div class="rb-more" hidden><div class="rb-two">' + field('Name to show', 'display', 'maxlength="46" autocomplete="nickname"') +
      '<div class="field"><label for="rb-country">Country</label><select class="input" id="rb-country" name="country" required autocomplete="country"><option value="">Choose</option></select></div></div>' +
      field('Product or service you used', 'subject', 'maxlength="72" autocomplete="off"') +
      '<p class="rb-private">Only we see these two. We use them to check that you are a customer.</p><div class="rb-two">' +
      field('Email address', 'email', 'type="email" maxlength="254" autocomplete="email"') +
      field('Order number or Discord name', 'proof', 'minlength="3" maxlength="300" autocomplete="off"') + '</div>' +
      '<label class="rq-ok"><input type="checkbox" name="consent" required><span>I am writing about my own experience. Kwelq may show my name, country, rating and review on its sites. I can have it removed by writing to support@kwelq.com from this address. <a href="https://kwelq.com/privacy" target="_blank" rel="noopener">Privacy</a></span></label>' +
      '<div class="rb-check"></div></div>' +
      '<button class="btn btn-primary" type="submit">Send review</button></form><p class="rb-note" role="status"></p>';
    data.countries.forEach(function (c) { n.querySelector('select').add(new Option(c[1], c[0])); });
    var form = n.querySelector('form');
    form.addEventListener('focusin', more);
    form.addEventListener('change', more);
    // One attempt keeps its number until something changes, so a retry cannot arrive twice.
    form.addEventListener('input', function () { number = crypto.randomUUID(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); send(form); });
    return { node: n, form: form, data: data };
  }
  function note(text) { box.node.querySelector('.rb-note').textContent = text; }
  // The other fields and the visitor check load when someone starts to write.
  function more() {
    box.node.querySelector('.rb-more').hidden = false;
    if (check) return;
    check = SEND.turnstile().then(function (t) {
      if (!box.node.isConnected) { check = null; return; }
      widget = t.render(box.node.querySelector('.rb-check'), {
        sitekey: box.data.sitekey, action: 'reviews', size: 'flexible', theme: document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
        callback: function (v) { token = v; }, 'expired-callback': function () { token = ''; }, 'error-callback': function () { token = ''; stop(); failed(); return true; }
      });
    }).catch(function () { check = null; failed(); });
  }
  function failed() {
    note('The visitor check did not load. You can also write your review here: ');
    var a = document.createElement('a');
    a.href = 'https://requests.kwelq.com/review#' + id;
    a.textContent = 'requests.kwelq.com/review';
    box.node.querySelector('.rb-note').append(a);
  }
  function stop() {
    if (widget !== null && window.turnstile) window.turnstile.remove(widget);
    widget = null; check = null; token = '';
  }
  function send(form) {
    if (sending) return;
    if (!token) { more(); note('Please wait for the check above the button to finish, then send again.'); return; }
    var d = Object.fromEntries(new FormData(form)), used = token, button = form.querySelector('[type=submit]');
    delete d['cf-turnstile-response'];
    token = ''; sending = true; button.disabled = true; note('Sending…');
    fetch(API, {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign(d, { score: Number(d.score), consent: true, company: '', site: id, token: used, submission: number }))
    }).then(answer, function () { throw Error('We could not confirm that it arrived. Send it again without changing anything.'); }).then(function () {
      stop(); form.hidden = true;
      note('Thank you. We check each review, and then it appears on this page.');
    }, function (e) {
      // A used check cannot be sent twice.
      if (widget !== null) window.turnstile.reset(widget);
      note(e.message);
    }).finally(function () { sending = false; button.disabled = false; });
  }
  function show() {
    var place = document.querySelector('[data-review-box]');
    // The visitor check does not survive a move. The text does.
    if (!box || !box.node.isConnected) stop();
    if (!place) return;
    loaded = loaded || fetch(API, { credentials: 'omit' }).then(answer).catch(function () { loaded = null; return null; });
    loaded.then(function (data) {
      if (!data || !data.open || !place.isConnected || place.firstChild) return;
      box = box || build(data);
      place.append(box.node);
      place.hidden = false;
      if (!box.form.hidden && !box.node.querySelector('.rb-more').hidden) more();
    });
  }
  // The button in the review strip opens this box when it is on the page.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-reviews] a[href*="/review"]');
    if (!a || !box || !box.node.isConnected || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    box.node.scrollIntoView({ block: 'center' });
    box.node.querySelector('h2').focus({ preventScroll: true });
  });
  window.REVIEWBOX = { show: show };
})();
