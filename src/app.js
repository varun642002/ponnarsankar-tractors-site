/* Words a script writes are not in the HTML, so the build's Tamil dictionary
   never sees them. Each one is given in both languages where it is written. */
const say = (en, ta) => (document.documentElement.lang === 'ta' ? ta : en);

/* Tell the stylesheet how tall the sticky header actually is, so a jump to a
   #section lands below it rather than behind it. It is measured rather than
   guessed because the header's height moves with the viewport width and again
   when the webfont lands. */
(function () {
  var head = document.querySelector('.site-head');
  if (!head) return;
  var apply = function () {
    document.documentElement.style.setProperty('--head-h', Math.round(head.getBoundingClientRect().height) + 'px');
  };
  apply();
  if (window.ResizeObserver) new ResizeObserver(apply).observe(head);
  else window.addEventListener('resize', apply);
  /* the webfont can change the height after first paint */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
})();

(function () {
  var root = document.documentElement;
  var stillness = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- figures count up the first time they are seen ---------- */
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  if (counters.length && !stillness && 'IntersectionObserver' in window) {
    var run = function (el) {
      var target = Number(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var started = null;
      var step = function (now) {
        if (started === null) started = now;
        var t = Math.min((now - started) / 900, 1);
        // ease out, so it slows into the real number rather than stopping dead
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        watcher.unobserve(e.target);
        run(e.target);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { watcher.observe(el); });
  }

  /* ---------- navigation ---------- */
  var burger = document.getElementById('burger');
  var drawer = document.getElementById('drawer');
  if (burger && drawer) {
    // the button's own word is already in the page's language
    var menuWord = burger.textContent;
    var closeWord = say('Close', 'மூடு');
    var setDrawer = function (open) {
      // hang the panel under the bar, wherever the ticker above has left it
      if (open) drawer.style.top = Math.round(burger.closest('header').getBoundingClientRect().bottom + 6) + 'px';
      drawer.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.textContent = open ? closeWord : menuWord;
      root.classList.toggle('drawer-open', open);
    };
    burger.addEventListener('click', function () { setDrawer(drawer.hidden); });
    // A link to the page you are already on does not navigate, so close it here.
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDrawer(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) { setDrawer(false); burger.focus(); }
    });
  }

  /* ---------- hero carousel ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  if (slides.length > 1) {
    var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));
    var index = 0;
    var timer = null;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Each dot carries a bar that fills over the seven seconds until the next
    // slide, so the row shows how long is left rather than only where you are.
    // It is driven here rather than in CSS because the clock it has to agree
    // with lives here: hovering the hero clears the timer, and leaving starts
    // a fresh one, so the bar has to start again too.
    var fills = reduced ? [] : dots.map(function (d) {
      var f = document.createElement('i');
      f.className = 'dot-fill';
      d.appendChild(f);
      return f;
    });
    if (fills.length) {
      var nav = document.querySelector('.slide-nav');
      if (nav) nav.classList.add('has-fill');
    }
    var clearFills = function () {
      fills.forEach(function (f) {
        f.style.transition = 'none';
        f.style.transform = 'scaleX(0)';
      });
    };
    var runFill = function () {
      clearFills();
      var f = fills[index];
      if (!f) return;
      void f.offsetWidth; // commit the reset before the long transition
      f.style.transition = 'transform 7s linear';
      f.style.transform = 'scaleX(1)';
    };

    var status = document.getElementById('slide-status');
    var pauseBtn = document.getElementById('slide-pause');
    // Moving content has to be stoppable; someone who reduces motion gets it
    // stopped from the start.
    var paused = reduced;

    /* Slides after the first ship with their picture in data-src, so that the
       browser does not spend the visitor's connection on three photographs
       when only one is on screen. This puts the picture back the moment a
       slide is wanted, and then warms the one after it, so moving on never
       lands on an empty frame. */
    var fillSlide = function (i) {
      var s = slides[i];
      if (!s) return;
      var im = s.querySelector('img[data-src]');
      if (!im) return;
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
      im.removeAttribute('data-src');
      im.removeAttribute('data-srcset');
    };

    var show = function (next, announce) {
      index = (next + slides.length) % slides.length;
      fillSlide(index);
      // The one after it is warmed so the change is instant — but only once
      // the page has finished loading. On a slow connection the whole point
      // of deferring was to keep the first picture's bytes to itself, and an
      // idle callback can fire before load and take them back.
      var warm = function () {
        var after = function () { fillSlide((index + 1) % slides.length); };
        if (window.requestIdleCallback) requestIdleCallback(after, { timeout: 3000 });
        else setTimeout(after, 600);
      };
      if (document.readyState === 'complete') warm();
      else window.addEventListener('load', warm, { once: true });
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === index);
        s.setAttribute('aria-hidden', String(i !== index));
      });
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', String(i === index)); });
      if (!paused) runFill();
      if (announce && status) {
        var label = slides[index].querySelector('.eyebrow');
        status.textContent =
          say('Slide ' + (index + 1) + ' of ' + slides.length, 'படம் ' + (index + 1) + ' / ' + slides.length) +
          (label ? ': ' + label.textContent.trim() : '');
      }
    };
    var start = function () {
      stop();
      if (paused) return;
      runFill();
      timer = setInterval(function () { show(index + 1, true); }, 7000);
    };
    var stop = function () {
      if (timer) clearInterval(timer);
      timer = null;
      clearFills();
    };

    if (pauseBtn) {
      // drawn, not typed: a glyph here would drag two more characters into the
      // font subsets for the sake of an icon
      var PLAY = '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M3 1l10 6-10 6z" fill="currentColor"/></svg>';
      var PAUSE = '<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true" focusable="false"><rect x="2" y="1" width="3.5" height="12" fill="currentColor"/><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor"/></svg>';
      var renderPause = function () {
        pauseBtn.innerHTML = paused ? PLAY : PAUSE;
        pauseBtn.setAttribute('aria-label', paused
          ? say('Play the slideshow', 'படக்காட்சியை இயக்கு')
          : say('Pause the slideshow', 'படக்காட்சியை நிறுத்து'));
      };
      renderPause();
      pauseBtn.addEventListener('click', function () {
        paused = !paused;
        renderPause();
        if (paused) stop(); else start();
      });
    }

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { show(i, true); start(); });
    });
    var prev = document.getElementById('slide-prev');
    var next = document.getElementById('slide-next');
    if (prev) prev.addEventListener('click', function () { show(index - 1, true); start(); });
    if (next) next.addEventListener('click', function () { show(index + 1, true); start(); });

    var hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', start);
      hero.addEventListener('focusin', stop);
    }
    show(0, false);
    start();
  }

  /* ---------- a light under the pointer on the cards ---------- */
  // One listener on the document rather than two per card: there are fourteen
  // of them on the products page. Fine pointers only — on a touch screen the
  // light would land wherever the last tap was and stay there.
  if (!stillness && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.card') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', Math.round(((e.clientX - r.left) / r.width) * 100) + '%');
      card.style.setProperty('--my', Math.round(((e.clientY - r.top) / r.height) * 100) + '%');
    }, { passive: true });
  }

  /* ---------- copy a phone number ---------- */
  function selectText(btn) {
    var span = btn.parentNode.querySelector('.tel-num');
    if (!span) return;
    var range = document.createRange();
    range.selectNodeContents(span);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    btn.textContent = say('Selected', 'தேர்வானது');
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.copy') : null;
    if (!btn) return;
    var value = btn.getAttribute('data-copy');
    var restore = function () { setTimeout(function () { btn.textContent = say('Copy', 'நகலெடு'); }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () {
        btn.textContent = say('Copied', 'நகலானது');
        btn.classList.add('is-done');
        setTimeout(function () { btn.classList.remove('is-done'); }, 500);
        restore();
      }, function () { selectText(btn); restore(); });
    } else {
      selectText(btn);
      restore();
    }
  });
  /* ---------- counting taps ---------- */
  // One note per tap on a Call or WhatsApp button, so the shop can see which
  // pages bring work in. It says which button and which page, never who, and
  // never anything typed. functions/api/click.js keeps the daily totals.
  // A beacon outlives the page, which matters when the tap opens another app.
  function count(kind, about) {
    try {
      navigator.sendBeacon('/api/click', JSON.stringify({
        kind: kind,
        about: about || '',
        page: location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/'),
      }));
    } catch (err) { /* the button must work whether or not it is counted */ }
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('tel:') === 0) return count('call', href.slice(4));
    if (!/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return;
    // which machine: its own card on a range page, or the range's card
    var model = a.closest('.model[id]');
    var card = a.closest('.card');
    var open = card && card.querySelector('.card-open');
    count('whatsapp', model ? model.id : open ? open.getAttribute('href').split('/').pop().replace('.html', '') : '');
  });

  /* ---------- enquiry form ---------- */
  // There is no server behind this. Rather than ask someone to copy text into
  // WhatsApp themselves, the form writes the message and opens a chat with the
  // branch they picked, already filled in. Nothing is sent until they press
  // send in WhatsApp, so the page never holds their details.
  var form = document.getElementById('enquiry');
  var note = document.getElementById('form-note');
  if (form && note) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var name = String(d.get('name') || '').trim();
      var phone = String(d.get('phone') || '').trim();
      form.elements.name.setAttribute('aria-invalid', String(!name));
      form.elements.phone.setAttribute('aria-invalid', String(!phone));
      if (!name || !phone) {
        note.className = 'form-note';
        note.textContent = say('Add your name and phone number so we can call you back.',
          'நாங்கள் உங்களைத் திரும்ப அழைக்க, உங்கள் பெயரையும் தொலைபேசி எண்ணையும் எழுதுங்கள்.');
        (name ? form.elements.phone : form.elements.name).focus();
        return;
      }
      var branch = String(d.get('branch') || '');
      var fixing = String(d.get('mode') || 'buy') === 'fix';

      // The message says which of the two it is in its first line, so whoever
      // picks up the phone knows before reading any of it whether this is a
      // sale or a machine standing in a field.
      var lines = [
        fixing
          ? say('Repair or spares — Ponnar Sankar Tractor Spares', 'பழுது அல்லது உதிரி பாகம் — பொன்னர் சங்கர் டிராக்டர் ஸ்பேர்ஸ்')
          : say('Enquiry for Ponnar Sankar Tractor Spares', 'விசாரணை — பொன்னர் சங்கர் டிராக்டர் ஸ்பேர்ஸ்'),
        say('Name: ', 'பெயர்: ') + name,
        say('Phone: ', 'தொலைபேசி: ') + phone,
      ];
      if (fixing) {
        var own = String(d.get('own') || '').trim();
        var fault = String(d.get('fault') || '').trim();
        lines.push(say('Machine: ', 'இயந்திரம்: ') + (own || say('not stated', 'குறிப்பிடவில்லை')));
        if (fault) lines.push(say('Fault: ', 'பழுது: ') + fault);
        lines.push(say('Branch: ', 'கிளை: ') + branch);
        lines.push(say('Can bring it in: ', 'கொண்டு வர முடியுமா: ') + d.get('bring'));
      } else {
        var extra = String(d.get('message') || '').trim();
        lines.push(say('Machine: ', 'இயந்திரம்: ') + (d.get('machine') || say('not decided yet', 'இன்னும் முடிவு செய்யவில்லை')));
        lines.push(say('Branch: ', 'கிளை: ') + branch);
        if (extra) lines.push(say('Details: ', 'விவரம்: ') + extra);
      }
      var text = lines.join('\n');

      // the branch select carries its own number; the head office answers for
      // any option that does not
      var sel = form.querySelector('#f-branch');
      var opt = sel && sel.options[sel.selectedIndex];
      var to = (opt && opt.getAttribute('data-wa')) || form.getAttribute('data-wa') || '';
      var href = 'https://wa.me/' + to.replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(text);

      count('enquiry');
      var win = window.open(href, '_blank', 'noopener');
      note.className = 'form-ok';
      if (win) {
        note.textContent = say(
          'Opening WhatsApp with your ' + (fixing ? 'repair request' : 'enquiry') +
            ' to ' + branch + '. Press send there and we will call you back.',
          branch + ' கிளைக்கான உங்கள் ' + (fixing ? 'பழுது கோரிக்கையுடன்' : 'விசாரணையுடன்') +
            ' வாட்ஸ்அப் திறக்கிறது. அங்கே அனுப்பு பொத்தானை அழுத்துங்கள்; நாங்கள் உங்களை அழைக்கிறோம்.'
        ) + '\n\n' + text;
      } else {
        // a blocked popup must not lose what they typed
        note.textContent = say(
          'Your browser blocked the WhatsApp window. Copy this and send it to ' + to + ':',
          'உங்கள் பிரவுசர் வாட்ஸ்அப்பைத் திறக்க விடவில்லை. இதை நகலெடுத்து ' + to + ' என்ற எண்ணுக்கு அனுப்புங்கள்:'
        ) + '\n\n' + text;
      }
    });
  }
})();

/* The video facade. The page ships a photograph and a button; the YouTube
   iframe — about half a megabyte, and cookies with it — is built only when
   somebody actually presses play. autoplay=1 is set because the click that
   builds the frame was itself the request to watch. */
(function () {
  for (const box of document.querySelectorAll('.video[data-video]')) {
    const btn = box.querySelector('.video-play');
    if (!btn) continue;
    btn.addEventListener('click', function () {
      const frame = document.createElement('iframe');
      frame.src =
        'https://www.youtube-nocookie.com/embed/' + box.dataset.video + '?autoplay=1&rel=0';
      // the button says "Play: <name>"; the frame is the video itself
      frame.title = box.dataset.title || say('Video', 'காணொளி');
      frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.loading = 'lazy';
      btn.replaceWith(frame);
    }, { once: true });
  }
})();

/* The customer films. Same facade as the channel videos above, for the same
   reason: five of them is thirty megabytes, and nobody should pay for one
   they did not ask to watch. The markup ships a link straight to the file,
   so with no JavaScript pressing it plays the video in the browser's own
   viewer rather than doing nothing; with JavaScript the link becomes an
   inline player. playsinline keeps iPhones from taking the video fullscreen,
   which on a rail of five would be jarring. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-video-file]'));
  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var video = document.createElement('video');
      video.src = link.getAttribute('data-video-file');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'auto';
      /* Only one plays at a time: five people talking over each other is not
         a review section. */
      video.addEventListener('play', function () {
        Array.prototype.forEach.call(document.querySelectorAll('video'), function (other) {
          if (other !== video) other.pause();
        });
      });
      link.parentNode.replaceChild(video, link);
      video.focus();
    }, { once: true });
  });
})();

/* Customer reviews, shown one at a time. Its own scope, like the facade
   above, so nothing it declares reaches the page or the search script that
   build.mjs concatenates after this file. */
(function () {
  /* ---------- customer reviews, one at a time ---------- */
  /* Only wired up when there is more than one to show: with a single review
     the markup ships no controls at all, so there is nothing to bind. */
  var voices = Array.prototype.slice.call(document.querySelectorAll('.voice'));
  if (voices.length > 1) {
    var vIndex = 0;
    var vTimer = null;
    var vPaused = false;
    var vDots = Array.prototype.slice.call(document.querySelectorAll('.voice-dot'));
    var vStatus = document.getElementById('voice-status');
    var vQuiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
    var vShow = function (next, announce) {
      vIndex = (next + voices.length) % voices.length;
      voices.forEach(function (v, i) { v.hidden = i !== vIndex; });
      vDots.forEach(function (d, i) { d.setAttribute('aria-selected', i === vIndex); });
      // Announced only when the reader moved, not on every tick of the timer:
      // a live region that fires by itself every few seconds talks over the
      // page the visitor is actually reading.
      if (announce && vStatus) {
        vStatus.textContent = say('Review ' + (vIndex + 1) + ' of ' + voices.length, 'கருத்து ' + (vIndex + 1) + ' / ' + voices.length);
      }
    };
  
    var vStart = function () {
      if (vQuiet || vPaused) return;
      vStop();
      vTimer = setInterval(function () { vShow(vIndex + 1, false); }, 8000);
    };
    var vStop = function () { if (vTimer) { clearInterval(vTimer); vTimer = null; } };
  
    var vStep = function (by) { vShow(vIndex + by, true); vStart(); };
    var prevV = document.getElementById('voice-prev');
    var nextV = document.getElementById('voice-next');
    if (prevV) prevV.addEventListener('click', function () { vStep(-1); });
    if (nextV) nextV.addEventListener('click', function () { vStep(1); });
    vDots.forEach(function (d) {
      d.addEventListener('click', function () { vShow(Number(d.getAttribute('data-go')), true); vStart(); });
    });
  
    var pauseV = document.getElementById('voice-pause');
    if (pauseV) {
      pauseV.addEventListener('click', function () {
        vPaused = !vPaused;
        pauseV.setAttribute('aria-pressed', vPaused);
        pauseV.setAttribute('aria-label', vPaused
          ? say('Play the reviews', 'கருத்துகளை இயக்கு')
          : say('Pause the reviews', 'கருத்துகளை நிறுத்து'));
        pauseV.innerHTML = vPaused ? '&#9654;' : '&#10073;&#10073;';
        if (vPaused) vStop(); else vStart();
      });
    }
  
    // Stop while someone is reading one, by pointer or by keyboard. A touch
    // screen keeps :hover after a tap, so this is bound to real events rather
    // than done in CSS, the way the ticker had to be.
    var wrap = document.getElementById('voices');
    if (wrap) {
      wrap.addEventListener('mouseenter', vStop);
      wrap.addEventListener('mouseleave', vStart);
      wrap.addEventListener('focusin', vStop);
      wrap.addEventListener('focusout', vStart);
    }
    vStart();
  }
})();
