/* Site search, concatenated onto app.js at build time so it stays one request.
 *
 * The index is one JSON file of about 16KB, fetched the first time the panel
 * opens rather than on page load: a visitor who never searches pays nothing
 * for it. Scoring is deliberately plain — every word typed has to appear
 * somewhere in the record, and the order is decided by where the words landed:
 * a title beats a detail line, and the start of a title beats the middle of
 * one. A fuzzy matcher would be more code and would answer "165" with a blade
 * whose weight happens to be 1.65 kg.
 */
(function () {
  var openBtns = [].slice.call(document.querySelectorAll('[data-search-open]'));
  var openBtn = openBtns[0];
  var wrap = document.getElementById('search-wrap');
  var input = document.getElementById('search-input');
  var list = document.getElementById('search-results');
  var hint = document.getElementById('search-hint');
  if (!openBtn || !wrap || !input || !list) return;

  // Both ship hidden, so a visitor with no JavaScript is never shown a search
  // box that cannot search. Reaching this line means it can.
  openBtns.forEach(function (b) { b.hidden = false; });

  var tamil = document.documentElement.lang === 'ta';
  // the page ships the resting hint already in its own language
  var REST = hint.textContent;
  var base = document.body.getAttribute('data-base') || '';
  var records = null;
  var loading = null;
  var active = -1;
  var lastFocus = null;

  var load = function () {
    if (records) return Promise.resolve(records);
    if (!loading) {
      loading = fetch(base + 'search.json')
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (data) { records = data; return records; })
        .catch(function () { records = []; return records; });
    }
    return loading;
  };

  // A machine is more often what was meant than the page it happens to sit on,
  // so a tie between two equal matches is broken by what kind of thing it is.
  var KINDS = tamil
    ? { 'இயந்திரம்': 0, 'வகை': 1, 'வழிகாட்டி': 2, 'கேள்வி': 3, 'கிளை': 4, 'பக்கம்': 5 }
    : { Machine: 0, Range: 1, Guide: 2, Question: 3, Branch: 4, Page: 5 };

  var score = function (r, words) {
    var title = r.t.toLowerCase();
    var detail = (r.s || '').toLowerCase();
    var extra = (r.x || '').toLowerCase();
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var at = title.indexOf(w);
      if (at === 0) total += 100;
      else if (at > 0) total += 60;
      else if (detail.indexOf(w) >= 0) total += 25;
      else if (extra.indexOf(w) >= 0) total += 10;
      else return -1; // every word has to land somewhere, or it is not a match
    }
    return total - (KINDS[r.k] === undefined ? 9 : KINDS[r.k]);
  };

  var row = function (r, i) {
    // built as nodes, not as a string: a machine called 5" & 6" would other-
    // wise need escaping here as well as on the page that names it
    var link = document.createElement('a');
    link.href = base + r.u;
    var kind = document.createElement('i');
    kind.textContent = r.k;
    var title = document.createElement('b');
    title.textContent = r.t;
    var detail = document.createElement('span');
    detail.textContent = r.s || '';
    link.appendChild(kind);
    link.appendChild(title);
    link.appendChild(detail);
    var item = document.createElement('li');
    item.id = 'search-hit-' + i;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', 'false');
    item.appendChild(link);
    return item;
  };

  var render = function (query) {
    var words = query.toLowerCase().split(/\s+/).filter(Boolean);
    list.textContent = '';
    active = -1;
    input.removeAttribute('aria-activedescendant');

    if (!words.length) {
      input.setAttribute('aria-expanded', 'false');
      hint.textContent = REST;
      return;
    }

    var hits = [];
    var all = records || [];
    for (var i = 0; i < all.length; i++) {
      var s = score(all[i], words);
      if (s >= 0) hits.push([s, all[i]]);
    }
    hits.sort(function (a, b) { return b[0] - a[0]; });
    var shown = hits.slice(0, 8);
    input.setAttribute('aria-expanded', shown.length ? 'true' : 'false');

    if (!shown.length) {
      hint.textContent = tamil
        ? 'எதுவும் கிடைக்கவில்லை. ஒரு நிறுவனம், ஒரு அளவு அல்லது ஒரு ஊரைத் தேடிப் பாருங்கள்.'
        : 'Nothing matches that. Try a maker, a size, or a town.';
      return;
    }
    if (tamil) hint.textContent = shown.length === 1 ? 'ஒரு முடிவு.' : shown.length + ' முடிவுகள், மிகப் பொருத்தமானது முதலில்.';
    else hint.textContent = shown.length === 1 ? 'One match.' : shown.length + ' matches, best first.';
    for (var j = 0; j < shown.length; j++) list.appendChild(row(shown[j][1], j));
  };

  var mark = function (next) {
    var items = list.children;
    if (!items.length) return;
    if (active >= 0 && items[active]) items[active].setAttribute('aria-selected', 'false');
    active = (next + items.length) % items.length;
    items[active].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  };

  var close = function () {
    wrap.hidden = true;
    document.documentElement.style.removeProperty('overflow');
    input.value = '';
    render('');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };

  var open = function () {
    if (!wrap.hidden) return;
    lastFocus = document.activeElement;
    wrap.hidden = false;
    // the panel covers the page, so the page behind it must not scroll under it
    document.documentElement.style.overflow = 'hidden';
    load();
    input.focus();
  };

  openBtns.forEach(function (b) { b.addEventListener('click', open); });

  wrap.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-search-close')) close();
  });

  input.addEventListener('input', function () {
    load().then(function () { render(input.value.trim()); });
  });

  input.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); mark(active + 1); }
    else if (k === 'ArrowUp') { e.preventDefault(); mark(active - 1); }
    else if (k === 'Enter' && active >= 0 && list.children[active]) {
      e.preventDefault();
      list.children[active].querySelector('a').click();
    }
  });

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'Escape' && !wrap.hidden) { close(); return; }
    var el = e.target || {};
    var typing = /^(input|textarea|select)$/i.test(el.tagName || '') || el.isContentEditable;
    if (typing) return;
    // the two shortcuts people already have the habit of
    if (k === '/' || ((e.ctrlKey || e.metaKey) && (k === 'k' || k === 'K'))) {
      e.preventDefault();
      open();
    }
  });
})();
