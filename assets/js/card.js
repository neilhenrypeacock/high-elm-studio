/* ==========================================================================
   High Elm Studio — /hello/  (the business card page)
   01 Welcome: the homepage film fades in behind the photo once loaded.
   02 Contact: the floating card and the details form (lead.js sends it;
      the website-lead function saves it and emails both of us).
   03 Start here: a story that plays by itself. Ten chapters of fifteen
      seconds, colour that turns, and 90 dots drawing a shape for each.
   ========================================================================== */
(function () {
  'use strict';

  var SCENES = document.documentElement.getAttribute('data-anim') === 'scenes';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---- 01 The welcome film, after the page has loaded ------------------- */
  window.addEventListener('load', function () {
    var v = $('#arrive-film');
    if (!v) return;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    var show = function () { v.classList.add('is-on'); };
    v.addEventListener('playing', show);
    /* Phones in Low Power Mode refuse a film that starts by itself but allow
       one started from a touch: so try now, and again on the first touch. */
    var tryPlay = function () {
      if (!v.paused) return;
      try { var a = v.play(); if (a && a.catch) a.catch(function () { if (v.readyState >= 2) show(); }); } catch (e) {}
    };
    v.src = v.querySelector('source').getAttribute('data-src');
    v.load();
    tryPlay();
    v.addEventListener('canplay', tryPlay);
    ['touchstart', 'touchend', 'click'].forEach(function (t) { window.addEventListener(t, tryPlay, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
  });

  /* ---- Views: open, close, and the back button -------------------------- */
  var sheet = $('#contact'), film = $('#film');
  var lastFocus = null;

  function openSheet(push) {
    if (!sheet.hidden) return;
    lastFocus = document.activeElement;
    if (film.classList.contains('is-open')) Film.pause(true);
    sheet.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-open'); $('.cp-sheet__card', sheet).focus({ preventScroll: true }); }); });
    if (push !== false) history.pushState({ v: 'contact' }, '', '#contact');
  }
  function closeSheet(fromPop) {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    setTimeout(function () { sheet.hidden = true; }, 700);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    if (!fromPop && location.hash === '#contact') history.back();
  }
  function openFilm(push) {
    film.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { film.classList.add('is-open'); }); });
    Film.start();
    if (push !== false) history.pushState({ v: 'film' }, '', '#film');
  }
  function closeFilm(fromPop) {
    if (film.hidden) return;
    film.classList.remove('is-open');
    Film.stop();
    setTimeout(function () { film.hidden = true; }, 1000);
    if (!fromPop && location.hash === '#film') history.back();
  }

  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); if (o.dataset.open === 'contact') openSheet(); else openFilm(); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); closeSheet(); return; }
    if (e.target.closest('[data-close-film]')) { e.preventDefault(); closeFilm(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!sheet.hidden) closeSheet(); else if (!film.hidden) closeFilm();
  });
  window.addEventListener('popstate', function () {
    var h = location.hash;
    if (h !== '#contact') closeSheet(true);
    if (h !== '#film' && h !== '#contact') closeFilm(true);
    if (h === '#film' && film.hidden) openFilm(false);
    if (h === '#film' && !film.hidden) Film.pause(false);
  });
  /* A shared link straight to a view opens it. */
  if (location.hash === '#contact') { history.replaceState(null, '', location.pathname); setTimeout(openSheet, 400); }
  if (location.hash === '#film') { history.replaceState(null, '', location.pathname); setTimeout(openFilm, 400); }

  /* ---- 02 The details form --------------------------------------------- */
  var form = $('#lead');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#lead-err'), btn = $('#lead-send');
    var f = form.elements, bad = [];
    ['name', 'email'].forEach(function (k) { f[k].removeAttribute('aria-invalid'); });
    if (!f.name.value.trim()) bad.push('name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) bad.push('email');
    if (bad.length) {
      bad.forEach(function (k) { f[k].setAttribute('aria-invalid', 'true'); });
      err.textContent = bad[0] === 'name' ? 'Please add your name.' : 'Please check your email address.';
      err.hidden = false;
      f[bad[0]].focus();
      return;
    }
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Sending';
    var phone = f.phone.value.trim(), msg = f.message.value.trim();
    var data = {
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      company: f.company.value.trim(),
      message: (phone ? 'Phone: ' + phone + '\n' : '') + (msg || ''),
      website_url: f.website_url.value
    };
    var first = data.name.split(/\s+/)[0];
    window.HES.submitLead('card', data, 'From the business card page').then(function (how) {
      form.hidden = true;
      var s = $('#sent');
      $('#sent-h').textContent = 'Thank you, ' + first + '. Lovely to meet you.';
      if (how === 'mailto') $('#sent-p').textContent = 'Your email app has opened with your details. Press send and they will reach me.';
      s.hidden = false;
      s.focus({ preventScroll: true });
      s.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'Send';
      err.textContent = 'That did not go through. Please try again, or email neil@highelmstudio.com.';
      err.hidden = false;
    });
  });

  /* ---- 03 Start here: tap-through screens ------------------------------- */
  /* Each screen: which photo sits behind it (-1 none) and the shape the dots
     draw. The words are in the markup. */
  /* Each screen: its two colours (top, bottom), whether the words sit on a
     light ground, and the shape the dots draw. It opens in the dusk blue of
     the welcome film, then warms and lightens: glacier, sand, sage, amber. */
  var BEATS = [
    { c: ['#1B2F3B', '#35596A'], light: 0, sh: ['scatter', 'line', 'ellipses'], dur: 15 },
    { c: ['#4A7181', '#9BBFC8'], light: 0, sh: ['spiral', 'ring', 'rose'], dur: 15 },
    { c: ['#C4DADF', '#EAF0EE'], light: 1, sh: ['rings3', 'hub', 'hub'], dur: 15 },
    { c: ['#DCE8E6', '#F4F1E8'], light: 1, sh: ['line', 'wave', 'wave'], dur: 15 },
    { c: ['#E6EBE0', '#F8F3E8'], light: 1, sh: ['ring', 'three', 'three'], dur: 15 },
    { c: ['#EFE8D8', '#FAF5EA'], light: 1, sh: ['scatter', 'rings3', 'hub'], dur: 15 },
    { c: ['#F3E6D2', '#FAF5EC'], light: 1, sh: ['scatter', 'leaf', 'leaf'], dur: 15 },
    { c: ['#F1DFC8', '#FAF3E8'], light: 1, sh: ['spiral', 'ellipses', 'rose'], dur: 15 },
    { c: ['#EEDCC6', '#FAF6EF'], light: 1, sh: ['line', 'route', 'six'], dur: 15 },
    { c: ['#FAF8F4', '#E6EFEF'], light: 1, sh: ['ellipses', 'halo', 'halo'], dur: 0 }
  ];
  if (SCENES) [['coast'], ['compass'], ['lodge'], ['fire'], ['camps'], ['keys'], ['elm', 'elm', 'leaf'], ['globe'], ['map'], ['halo']].forEach(function (f, k) { BEATS[k].sh = f; });
  var FADE = 1;
  var LAST = BEATS.length - 1;
  var hex = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); };
  var rgb = function (c, o) { return 'rgb(' + Math.round(c[o]) + ',' + Math.round(c[o + 1]) + ',' + Math.round(c[o + 2]) + ')'; };
  var beatEls = $$('.cp-beat', film), bgCv = $('.cp-film__bg', film);
  var cv = $('.cp-film__dots', film), menu = $('#cp-menu');
  /* The words arrive one at a time, slowly, each line after the one before.
     Everything has landed by about eleven seconds, leaving time to read. */
  /* A page can group the slides into clips: data-stops lists the slides a
     clip ends on (it holds there until a tap), data-dur a slide's seconds. */
  var HOLDS = (document.documentElement.getAttribute('data-stops') || '').split(',').filter(Boolean).map(Number);
  var ACTS = HOLDS.length > 0;
  film.classList.toggle('cp-film--acts', ACTS);
  beatEls.forEach(function (el, k) { var d = parseFloat(el.getAttribute('data-dur')); if (d && BEATS[k]) BEATS[k].dur = d; });
  beatEls.forEach(function (ch, idx) {
    var D = (BEATS[idx] && BEATS[idx].dur) || 15;
    var plan = [], t = D < 10 ? 700 : 2200;
    $$('.cp-ln', ch).forEach(function (ln) {
      if (ln.classList.contains('cp-beat__go')) { plan.push([ln, null]); return; }
      var words;
      if (ln.hasAttribute('data-pre')) words = $$('.cp-w, .cp-dot', ln);
      else {
        var parts = ln.textContent.split(/\s+/).filter(Boolean);
        ln.setAttribute('aria-label', ln.textContent); ln.textContent = ''; words = [];
        parts.forEach(function (w, i) {
          var sp = document.createElement('span'); sp.className = 'cp-w'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = w;
          ln.appendChild(sp); if (i < parts.length - 1) ln.appendChild(document.createTextNode(' ')); words.push(sp);
        });
      }
      plan.push([ln, words, ln.classList.contains('cp-ln--lead') ? 230 : ln.hasAttribute('data-pre') ? 260 : 95]);
    });
    var total = 0;
    plan.forEach(function (pl) { total += pl[1] ? pl[1].length * pl[2] + 900 : 900; });
    var k = Math.min(1, (D * 600 - t) / total);
    plan.forEach(function (pl) {
      if (!pl[1]) { pl[0].style.setProperty('--d', Math.round(t) + 'ms'); return; }
      pl[1].forEach(function (w, i) { w.style.setProperty('--d', Math.round(t + i * pl[2] * k) + 'ms'); });
      t += (pl[1].length * pl[2] + 900) * k;
    });
  });

  var segs = [];
  var ACT = [];                       /* each clip: [first slide, last slide, seconds] */
  (function () {
    var line = $('.cp-bar__line', film); if (!line) return;
    var from = 0;
    (ACTS ? HOLDS.concat(HOLDS[HOLDS.length - 1] < BEATS.length - 1 ? [BEATS.length - 1] : []) : BEATS.map(function (b, k) { return k; })).forEach(function (to) {
      var secs = 0; for (var k = from; k <= to; k++) secs += BEATS[k].dur || 12;
      ACT.push([from, to, secs]); from = to + 1;
      var i = document.createElement('i'), b = document.createElement('b'); i.style.flexGrow = ACTS ? secs : 1; i.appendChild(b); line.appendChild(i); segs.push(b);
    });
  })();
  var N = SCENES ? 150 : 90;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); };
  var rnd = function (i) { var a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12345.678; return [a - Math.floor(a), b - Math.floor(b)]; };

  /* The leaf, sampled from the same path as the mark (as on /candide-ai). */
  var LEAF = (function () {
    var segs = [[30, 4, 42, 9, 50, 20], [50, 20, 58, 32, 59, 47], [59, 47, 60, 62, 55, 74], [55, 74, 48, 86, 30, 93], [30, 93, 12, 86, 5, 74], [5, 74, 0, 62, 1, 47], [1, 47, 2, 32, 10, 20], [10, 20, 18, 9, 30, 4]];
    var nOut = 48, pts = [];
    for (var k = 0; k < nOut; k++) {
      var f = k / nOut * segs.length, si = Math.floor(f), r = f - si, s = segs[si];
      pts.push([(1 - r) * (1 - r) * s[0] + 2 * (1 - r) * r * s[2] + r * r * s[4], (1 - r) * (1 - r) * s[1] + 2 * (1 - r) * r * s[3] + r * r * s[5]]);
    }
    for (var m = 0; m < 18; m++) pts.push([30, 8 + m / 17 * 82]);
    var V = [[30, 25, 44, 32], [30, 40, 49, 48], [30, 55, 50, 62], [30, 70, 46, 76], [30, 25, 16, 32], [30, 40, 11, 48], [30, 55, 10, 62], [30, 70, 14, 76]];
    for (var q = 0; pts.length < N; q++) { var vv = V[q % 8], lv = Math.floor(q / 8), fv = lv < 4 ? (lv + 1) / 4 : ((lv - 4) % 4 + 0.5) / 4; pts.push([vv[0] + (vv[2] - vv[0]) * fv, vv[1] + (vv[3] - vv[1]) * fv]); }
    return pts;
  })();

  /* ---- The picture scenes (the /hello/travel/ version) ---------------------
     Each scene is a few lines drawn in a box one unit wide (x and y from -0.5
     to 0.5), with the dots spread evenly along them. A scene can keep some
     dots back as "actors" that move: a rising sun, a key changing hands. */
  function circ(x, y, r, n, a0, a1, wob) {
    var p = [], A = a0 == null ? 0 : a0, B = a1 == null ? 6.283 : a1;
    for (var k = 0; k <= n; k++) { var a = A + (B - A) * k / n, rr = r * (wob ? 1 + 0.07 * Math.cos(7 * a) : 1); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
    return p;
  }
  function ell(x, y, rx, ry, n) { var p = []; for (var k = 0; k <= n; k++) { var a = 6.283 * k / n; p.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } return p; }
  /* A standing person, feet at (x, y), h tall. arm: 1 raised to the right, -1 raised to the left, 0 at rest. */
  function person(x, y, h, arm) {
    var sh = y - 0.62 * h, hip = y - 0.3 * h;
    return [
      circ(x, y - 0.85 * h, 0.13 * h, 8),
      [[x, y - 0.71 * h], [x, hip]],
      [[x - 0.13 * h, y], [x, hip], [x + 0.13 * h, y]],
      arm > 0 ? [[x - 0.17 * h, y - 0.36 * h], [x, sh], [x + 0.26 * h, y - 0.74 * h]]
        : arm < 0 ? [[x - 0.26 * h, y - 0.74 * h], [x, sh], [x + 0.17 * h, y - 0.36 * h]]
        : [[x - 0.17 * h, y - 0.36 * h], [x, sh], [x + 0.17 * h, y - 0.36 * h]]
    ];
  }
  /* Someone in a crowd: a head and shoulders. */
  function listener(x, y, s) { return [circ(x, y, 0.03 * s, 6), [[x - 0.055 * s, y + 0.085 * s], [x - 0.035 * s, y + 0.048 * s], [x, y + 0.04 * s], [x + 0.035 * s, y + 0.048 * s], [x + 0.055 * s, y + 0.085 * s]]]; }
  function house(x, y, w, h) {
    /* (x, y) is the middle of the floor. */
    return [
      [[x - w * 0.62, y - h * 0.55], [x, y - h], [x + w * 0.62, y - h * 0.55]],
      [[x - w * 0.5, y - h * 0.55], [x - w * 0.5, y], [x + w * 0.5, y], [x + w * 0.5, y - h * 0.55]]
    ];
  }
  function sample(paths, n) {
    var segs = [], total = 0, i, k;
    paths.forEach(function (p) { for (k = 0; k < p.length - 1; k++) { var d = Math.sqrt(Math.pow(p[k + 1][0] - p[k][0], 2) + Math.pow(p[k + 1][1] - p[k][1], 2)); segs.push([p[k], p[k + 1], d]); total += d; } });
    var out = [], si = 0, acc = 0;
    for (i = 0; i < n; i++) {
      var want = (i + 0.5) / n * total;
      while (si < segs.length - 1 && acc + segs[si][2] < want) { acc += segs[si][2]; si++; }
      var s = segs[si], f = s[2] ? (want - acc) / s[2] : 0;
      out.push([s[0][0] + (s[1][0] - s[0][0]) * f, s[0][1] + (s[1][1] - s[0][1]) * f]);
    }
    return out;
  }
  var flat = function (a) { return [].concat.apply([], a); };
  var sm = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
  var KEY = sample([circ(-0.05, 0, 0.032, 8), [[-0.018, 0], [0.075, 0]], [[0.045, 0], [0.045, 0.028]], [[0.07, 0], [0.07, 0.022]]], 14);
  var BOAT = sample([[[-0.065, 0], [-0.045, 0.03], [0.045, 0.03], [0.065, 0], [-0.065, 0]], [[0, 0], [0, -0.11]], [[0, -0.11], [0.055, -0.02], [0, -0.02]]], 20);
  var PIN = sample([circ(0, -0.07, 0.026, 8), [[-0.02, -0.052], [0, 0], [0.02, -0.052]]], 8);
  var HZ = 0.3;                      /* the horizon: the same line on every slide */
  var CAMPS = [-0.38, 0, 0.38];
  var STOPS = [[-0.46, 0.18], [-0.3, 0.06], [-0.12, 0.1], [0.04, -0.06], [0.2, -0.02], [0.4, -0.2]];
  var NEEDLE = function (t, e) { return -0.9 + 2.4 * Math.exp(-4.5 * e) * Math.cos(e * 22) + Math.sin(t * 1.3) * 0.02; };
  var boatX = function (e) { return -0.38 + 0.36 * sm(e * 1.15); };
  var lanternAt = function (e) {
    var p = cl((e - 0.3) / 0.6) * 2, a = Math.min(1, Math.floor(p)), g = sm((p - a - 0.15) / 0.7);
    return [CAMPS[a] + (CAMPS[a + 1] - CAMPS[a]) * g, HZ - 0.13 - Math.sin(g * 3.14) * 0.16, p];
  };
  var keyAt = function (e) { var g = sm((e - 0.45) / 0.3); return [0.17 + 0.12 * g, 0.05 - Math.sin(g * 3.14) * 0.07]; };
  var routeAt = function (f) {
    var p = cl(f) * 5, a = Math.min(4, Math.floor(p)), g = p - a;
    return [STOPS[a][0] + (STOPS[a + 1][0] - STOPS[a][0]) * g, STOPS[a][1] + (STOPS[a + 1][1] - STOPS[a][1]) * g];
  };
  var SC = {
    /* Between pictures everything rests on the horizon. */
    hz: { k: 0, paths: [[[-0.56, HZ], [0.56, HZ]]], trav: function (t, e) { return [-0.46, HZ - 0.02]; } },
    /* A coast at dawn: a boat crossing to the far shore as the sun comes up. */
    coast: {
      k: 34,
      paths: [[[0.08, HZ], [0.2, 0.13], [0.29, 0.2], [0.42, 0.02], [0.56, HZ]], [[-0.56, HZ], [-0.5, 0.21], [-0.42, HZ]], [[-0.34, 0.37], [-0.1, 0.37]], [[-0.16, 0.43], [0.2, 0.43]], [[0.1, 0.38], [0.34, 0.38]]],
      act: function (j, K, t, e) {
        if (j < 20) return [boatX(e) + BOAT[j][0] * 1.5, HZ - 0.05 + Math.sin(t * 1.1) * 0.006 + BOAT[j][1] * 1.5, 1];
        var a = (j - 20) / 14 * 6.283 + t * 0.1, y = 0.18 - 0.5 * sm(e * 1.4);
        return [0.16 + Math.cos(a) * 0.07, y + Math.sin(a) * 0.07, y < 0.12 ? 0.95 : 0];
      },
      trav: function (t, e) { return [boatX(e), HZ - 0.23 + Math.sin(t * 1.1) * 0.006]; }
    },
    /* A compass: the needle swings, then settles on the place. */
    compass: {
      k: 22,
      paths: [circ(0, -0.06, 0.3, 44), [[0, -0.36], [0, -0.3]], [[0, 0.18], [0, 0.24]], [[-0.3, -0.06], [-0.24, -0.06]], [[0.24, -0.06], [0.3, -0.06]], circ(0.263, -0.392, 0.03, 8)],
      act: function (j, K, t, e) {
        var a = NEEDLE(t, e), f = (j < 11 ? j : 21 - j) / 10, r = -0.11 + 0.35 * f, w = (j < 11 ? 1 : -1) * 0.016 * (1 - Math.abs(f - 0.3) * 1.4);
        return [Math.cos(a) * r - Math.sin(a) * w, -0.06 + Math.sin(a) * r + Math.cos(a) * w, 1];
      },
      trav: function (t, e) { var a = NEEDLE(t, e); return [Math.cos(a) * 0.25, -0.06 + Math.sin(a) * 0.25]; }
    },
    /* A lodge on a rise at dusk, its windows lighting one by one. */
    lodge: {
      k: 44,
      paths: flat([[[[-0.56, HZ], [-0.34, 0.24], [-0.3, 0.2], [0.3, 0.2], [0.34, 0.24], [0.56, HZ]]], house(0, 0.2, 0.52, 0.5), [[[-0.035, 0.2], [-0.035, 0.11], [0.035, 0.11], [0.035, 0.2]]], [[[0.14, -0.2], [0.14, -0.29], [0.19, -0.29], [0.19, -0.16]]]]),
      act: function (j, K, t, e) {
        var s = j % 11, c = Math.floor(j / 11), row = s < 6 ? 0 : 1, col = row ? s - 6 : s;
        var x = row ? -0.2 + col * 0.08 + (col > 1 ? 0.08 : 0) : -0.2 + col * 0.08, y = row ? 0.15 : 0.0;
        var g = sm((e * 15 - s * 0.8 - 4) / 2.5);
        return [x + (c % 2 ? 0.013 : -0.013), y + (c > 1 ? 0.016 : -0.016), 0.1 + 0.9 * g * (0.9 + 0.1 * Math.sin(t * 2 + s))];
      },
      trav: function (t, e) { var g = sm(e * 1.3); return [-0.46 + 0.4 * g, HZ - 0.03 - 0.08 * sm(g * 2.2 - 0.6)]; }
    },
    /* A campfire: one person telling the story, the others gathered round. */
    fire: {
      k: 30,
      paths: flat([person(-0.2, HZ, 0.33, 1), [[[-0.07, HZ], [0.07, 0.25]], [[-0.07, 0.25], [0.07, HZ]], [[-0.03, 0.25], [-0.045, 0.17], [0, 0.2], [0.01, 0.1], [0.045, 0.18], [0.03, 0.25]]],
        listener(0.2, 0.2, 1.1), listener(0.33, 0.17, 1.1), listener(0.46, 0.2, 1.1), listener(-0.4, 0.2, 1.1), listener(-0.52, 0.22, 1.1)]),
      act: function (j, K, t, e) {
        var r = rnd(j + 300), f = (r[0] + t * (0.12 + r[1] * 0.1)) % 1;
        return [Math.sin(f * 7 + j) * 0.03 * (1 + f * 2) + (r[1] - 0.5) * 0.03, 0.12 - f * 0.5, 0.95 * (1 - f) * sm(e * 4)];
      },
      trav: function (t, e) { return [-0.115, 0.045 + Math.sin(t * 1.5) * 0.008]; }
    },
    /* The story carried on: a lantern going from camp to camp, each fire lighting as it arrives. */
    camps: {
      k: 30,
      paths: flat(CAMPS.map(function (x) { return [[[x - 0.085, HZ], [x, HZ - 0.13], [x + 0.085, HZ]], [[x - 0.012, HZ], [x, HZ - 0.05], [x + 0.012, HZ]]]; }).concat([[circ(-0.19, HZ - 0.13, 0.19, 12, 3.6, 5.82)], [circ(0.19, HZ - 0.13, 0.19, 12, 3.6, 5.82)]])),
      act: function (j, K, t, e) {
        var c = j % 3, r = rnd(j + 400), f = (r[0] + t * (0.14 + r[1] * 0.1)) % 1, lit = c === 0 ? 1 : sm((lanternAt(e)[2] - c + 0.15) * 5);
        return [CAMPS[c] + Math.sin(f * 7 + j) * 0.02 * (1 + f), HZ - 0.15 - f * 0.26, 0.95 * (1 - f) * lit];
      },
      trav: function (t, e) { var p = lanternAt(e); return [p[0], p[1]]; }
    },
    /* The keys handed over on the step. */
    keys: {
      k: 14,
      paths: flat([house(-0.3, HZ, 0.34, 0.46), [[[-0.33, HZ], [-0.33, 0.19], [-0.27, 0.19], [-0.27, HZ]]], person(0.06, HZ, 0.36, 1), person(0.4, HZ, 0.36, -1)]),
      act: function (j, K, t, e) { var k = keyAt(e); return [k[0] + KEY[j][0] * 0.9, k[1] + Math.sin(t * 1.6) * 0.005 + KEY[j][1] * 0.9, 1]; },
      trav: function (t, e) { var k = keyAt(e); return [k[0] - 0.045, k[1]]; }
    },
    /* High Elm Farm: the elm, the farmhouse, birds lifting. */
    elm: {
      k: 15,
      paths: [circ(-0.12, -0.2, 0.25, 40, 0, 6.283, 1), [[-0.15, 0.04], [-0.16, HZ]], [[-0.09, 0.04], [-0.08, HZ]], [[-0.12, 0.06], [-0.12, -0.18]], [[-0.12, -0.04], [-0.23, -0.18]], [[-0.12, -0.1], [0, -0.24]],
        [[0.2, 0.15], [0.31, 0.06], [0.42, 0.15]], [[0.22, 0.15], [0.22, HZ]], [[0.4, 0.15], [0.4, HZ]], [[0.29, HZ], [0.29, 0.21], [0.33, 0.21], [0.33, HZ]], [[-0.45, 0.37], [-0.2, 0.37]], [[0.05, 0.39], [0.35, 0.39]]],
      act: function (j, K, t, e) {
        var b = Math.floor(j / 3), w = j % 3, g = sm((e - 0.35 - b * 0.05) / 0.6), flap = Math.sin(t * 5 + b) * 0.012;
        return [0.02 + b * 0.05 + g * (0.3 + b * 0.04) + (w - 1) * 0.022, -0.3 - b * 0.03 - g * 0.16 + (w === 1 ? 0.012 : flap), g > 0.02 ? 0.9 : 0];
      },
      trav: function (t, e) { return [0.31, 0.19]; }
    },
    /* The world, and a long way round it. */
    globe: {
      k: 18,
      paths: [circ(0, -0.08, 0.32, 40), ell(0, -0.08, 0.32, 0.09, 30), ell(0, -0.08, 0.13, 0.32, 30)],
      act: function (j, K, t, e) {
        var a = t * 0.45 - j * 0.07, x = Math.cos(a) * 0.46, y = Math.sin(a) * 0.15, c = Math.cos(-0.45), s = Math.sin(-0.45);
        return [x * c - y * s, -0.08 + x * s + y * c, j === 0 ? 0 : (Math.sin(a) > 0 ? 1 : 0.12) * (1 - j / K * 0.85)];
      },
      trav: function (t, e) { var a = t * 0.45, x = Math.cos(a) * 0.46, y = Math.sin(a) * 0.15, c = Math.cos(-0.45), s = Math.sin(-0.45); return [x * c - y * s, -0.08 + x * s + y * c]; }
    },
    /* The map: a route, and a pin dropped at each of six countries. */
    map: {
      k: 48,
      paths: [STOPS, [[-0.5, -0.1], [-0.4, -0.16], [-0.34, -0.1]], [[0.3, 0.16], [0.4, 0.1], [0.5, 0.16]], [[-0.1, -0.28], [0, -0.33], [0.08, -0.28]]],
      act: function (j, K, t, e) {
        var s = j % 6, m = Math.floor(j / 6), g = sm((e - 0.3 - s * 0.1) * 7), big = s === 5 ? 1.8 : 1, p = PIN[m];
        return [STOPS[s][0] + p[0] * big, STOPS[s][1] + p[1] * big - (1 - g) * 0.5, g * (s === 5 ? 1 : 0.8)];
      },
      trav: function (t, e) { return routeAt((e - 0.3) / 0.52); }
    }
  };
  Object.keys(SC).forEach(function (k) { SC[k].pts = sample(SC[k].paths, N - 30 - SC[k].k); });

  /* Where dot i wants to be in form s: [x, y, alpha]. These are the forms
     of the homepage dot field (the scatter, the line, the orbits that close
     in, the ring, the rose, the wave, the hub) plus a few of this page's own.
     e runs 0 to 1 over the slide, so a form keeps changing while it is held. */
  var SP = { a: [], ir: [], v: [] };
  for (var z = 0; z < N; z++) { SP.a.push(Math.random() * 6.283); SP.ir.push(0.12 + Math.random() * 0.62); SP.v.push(0.025 + Math.random() * 0.04); }
  var bursts = [], nextB = 0;

  function shape(s, i, G, t, lit, e) {
    var r = rnd(i), u = r[0], v = r[1], ph = rnd(i + 50)[0] * 6.283;
    var cx = G.cx, cy = G.cy, M = G.M, W = G.W, H = G.H, P = 6.283, k, an, rr;
    if (SC[s]) {
      /* The horizon (the first thirty dots) never moves. The picture draws
         itself along its lines, holds, and fades before the next. */
      var sc = SC[s], U = M * 1.06, q, on = e / 0.2;
      if (i < 30) return [cx + (-0.56 + 1.12 * i / 29) * U, cy + HZ * U, 0.75];
      var nb = N - 30 - sc.k;
      if (i - 30 < nb) { q = sc.pts[i - 30]; return [cx + q[0] * U, cy + q[1] * U, 0.9 * sm((on * 1.35 - (i - 30) / nb) * 4) * FADE]; }
      q = sc.act(i - 30 - nb, sc.k, t, e); return [cx + q[0] * U, cy + q[1] * U, q[2] * sm(on - 0.7) * FADE];
    }
    if (s === 'scatter') return [u * W + Math.sin(t * 1.7 + ph * 9) * 30, v * H * 0.72 + Math.cos(t * 1.3 + ph * 7) * 30, 0.5];
    if (s === 'line') return [W * (0.08 + 0.84 * u), cy + Math.sin(u * 14 + t * 0.5) * 5, 0.9];
    if (s === 'ellipses') {
      /* Three orbits, wide at first, drawing in as the slide goes on. */
      k = i % 3;
      rr = M * 0.34 + (M * (0.15 + 0.12 * k) - M * 0.34) * e + Math.sin(ph * 6 + t) * 3;
      an = u * P + t * (0.1 + e * 0.08) * (k % 2 ? 1 : -1);
      var rx = Math.max(rr * 1.25, W * 0.44 - (W * 0.44 - rr * 1.25) * e), ry = Math.max(rr, M * 0.52 - (M * 0.52 - rr) * e);
      return [cx + Math.cos(an) * rx, cy + Math.sin(an) * ry, 0.85];
    }
    if (s === 'spiral') return [cx + Math.cos(SP.a[i]) * SP.ir[i] * M * 0.85, cy + Math.sin(SP.a[i]) * SP.ir[i] * M * 0.85, 0.85];
    if (s === 'ring') { an = (i / N) * P + t * 0.06; rr = M * (0.4 + Math.sin(t * 0.8 + i) * 0.008); return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0.9]; }
    if (s === 'rose') { an = t * 0.1 + (i / N) * P; rr = M * 0.5 * Math.cos(3 * an); return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0.9]; }
    if (s === 'rings3') {
      k = i % 3; an = (Math.floor(i / 3) / 30) * P + t * (k % 2 ? -0.08 : 0.06);
      rr = M * (0.17 + k * 0.16 + Math.sin(t * 0.6 + k) * 0.012);
      return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0.85];
    }
    if (s === 'wave') {
      var c = i % 30, rw = Math.floor(i / 30), x = c / 29, env = 0;
      for (var b = 0; b < bursts.length; b++) env += bursts[b].a * Math.exp(-Math.pow((x - bursts[b].x) / bursts[b].w, 2));
      env = Math.min(1, env);
      return [W * 0.07 + x * W * 0.86, cy + (rw - 1) * 11 * (1 - env * 0.6) + Math.sin(x * 22 - t * 3 + rw * 0.7) * env * M * 0.3 * (rw === 1 ? 1 : 0.6), 0.9];
    }
    if (s === 'hub') {
      /* The homepage's hub and spokes: a centre joined to six gatherings. */
      var K = 6, rad = M * 0.44, hubR = M * 0.09, nodeR = M * 0.038, nH = 12, nN = 27;
      var nA = function (q) { return q * P / K - 1.5708; };
      var NP = function (q) { return [cx + Math.cos(nA(q)) * rad, cy + Math.sin(nA(q)) * rad]; };
      if (i < nH) { an = (i / nH) * P + t * 0.15; return [cx + Math.cos(an) * hubR, cy + Math.sin(an) * hubR, 0.95]; }
      if (i < nH + nN) {
        var j = i - nH, kk = j % K, c1 = NP(kk), pr1 = nodeR * (1 + Math.max(0, Math.sin(t * 2.4 - kk * 1.05)) * 0.35);
        an = (Math.floor(j / K) / 5) * P - t * 0.25;
        return [c1[0] + Math.cos(an) * pr1, c1[1] + Math.sin(an) * pr1, 0.9];
      }
      var j2 = i - nH - nN, rt = j2 % 12, s1 = ((Math.floor(j2 / 12) / 5) + t * 0.07) % 1, A, B, dx, dy, d;
      if (rt < K) {
        var c2 = NP(rt); dx = c2[0] - cx; dy = c2[1] - cy; d = Math.sqrt(dx * dx + dy * dy);
        A = [cx + dx / d * hubR * 1.25, cy + dy / d * hubR * 1.25]; B = [c2[0] - dx / d * nodeR * 1.6, c2[1] - dy / d * nodeR * 1.6];
        if (rt % 2) s1 = 1 - s1;
      } else {
        var a2 = NP(rt - K), b2 = NP((rt - K + 1) % K); dx = b2[0] - a2[0]; dy = b2[1] - a2[1]; d = Math.sqrt(dx * dx + dy * dy);
        A = [a2[0] + dx / d * nodeR * 1.6, a2[1] + dy / d * nodeR * 1.6]; B = [b2[0] - dx / d * nodeR * 1.6, b2[1] - dy / d * nodeR * 1.6];
      }
      return [A[0] + (B[0] - A[0]) * s1, A[1] + (B[1] - A[1]) * s1, 0.7];
    }
    if (s === 'three') {
      /* Three gatherings that light in turn, then pass dots around the loop. */
      k = i % 3;
      var c3 = [cx + (k - 1) * M * 0.44, cy + (k === 1 ? -M * 0.14 : M * 0.1)];
      if (e > 0.6 && i % 4 === 0) {
        var f = ((v + t * 0.1) % 1), k2 = (k + 1) % 3, c4 = [cx + (k2 - 1) * M * 0.44, cy + (k2 === 1 ? -M * 0.14 : M * 0.1)];
        return [c3[0] + (c4[0] - c3[0]) * f, c3[1] + (c4[1] - c3[1]) * f - Math.sin(f * Math.PI) * M * 0.12, 0.9];
      }
      an = u * P + t * 0.35; rr = M * 0.13 * Math.sqrt(v);
      return [c3[0] + Math.cos(an) * rr, c3[1] + Math.sin(an) * rr, k <= lit ? 0.9 : 0.22];
    }
    if (s === 'leaf') {
      /* The leaf of the mark, drawn in dots, breathing a little. */
      var L = LEAF[i], hh = M * 1.02 * (1 + 0.012 * Math.sin(t * 0.7));
      return [cx + (L[0] - 30) / 89 * hh + Math.sin(t * 0.9 + ph) * 1.2, cy + (L[1] - 48.5) / 89 * hh + Math.cos(t * 0.8 + ph) * 1.2, 0.9];
    }
    if (s === 'route') {
      /* A journey line that climbs across the screen, a traveller on it. */
      var uu = i / (N - 1), head = (t * 0.12) % 1;
      return [W * 0.07 + uu * W * 0.86, cy + M * 0.26 - uu * M * 0.52 + Math.sin(uu * P * 1.25 + t * 0.35) * M * 0.13, Math.abs(uu - head) < 0.06 ? 1 : 0.55];
    }
    if (s === 'six') {
      /* Six places along the way; the last one is where we are now. */
      k = i % 6;
      var big = k === 5 ? 1.9 : 1, c6 = [W * 0.1 + k * W * 0.16, cy + M * 0.22 - k * M * 0.09];
      an = u * P + t * (k % 2 ? -0.3 : 0.3); rr = M * 0.055 * big * Math.sqrt(v) * (1 + 0.1 * Math.sin(t * 1.2 + k));
      return [c6[0] + Math.cos(an) * rr, c6[1] + Math.sin(an) * rr, k === 5 ? 1 : 0.6];
    }
    if (s === 'halo') {
      /* A quiet ring of dots turning around the mark. */
      an = i / N * P + t * 0.05; rr = M * 0.52 * (1 + 0.02 * Math.sin(t * 0.7 + i * 0.5));
      return [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, 0.55];
    }
    return [cx, cy, 0];
  }

  var Film = {
    raf: 0, beat: 0, elapsed: 0, last: 0, playing: true, P: null, col: null,
    start: function () {
      this.P = null; this.last = 0; this.play(true);
      this.go(0);
      cancelAnimationFrame(this.raf);
      this.raf = requestAnimationFrame(this.tick.bind(this));
      clearInterval(this.timer);
      this.timer = setInterval(this.clock.bind(this), 250);
    },
    stop: function () { cancelAnimationFrame(this.raf); clearInterval(this.timer); this.raf = 0; showMenu(false); },
    pause: function () {},
    play: function (on) {
      this.playing = on;
      film.classList.toggle('is-paused', !on);
      var pb = $('[data-play]', film); if (pb) pb.setAttribute('aria-label', on ? 'Pause' : 'Play');
    },
    go: function (b) {
      b = Math.max(0, Math.min(LAST, b));
      if (b !== this.beat || !this.elapsed) this.moved = true;
      this.beat = b;
      this.elapsed = 0;
      beatEls.forEach(function (e, k) {
        var was = e.classList.contains('is-on');
        e.classList.remove('is-out');
        if (was && k !== b) { e.classList.add('is-out'); setTimeout(function () { e.classList.remove('is-out'); }, 1500); }
      });
      beatEls.forEach(function (e, k) { e.classList.toggle('is-on', k === b); e.setAttribute('aria-hidden', k === b ? 'false' : 'true'); });
      film.classList.toggle('is-light', !!BEATS[b].light);
      film.classList.toggle('is-hinting', b < 2 && !ACTS);
      this.waiting = false; film.classList.remove('is-waiting');
      film.classList.toggle('is-last', b === LAST);
      film.classList.toggle('is-first', b === 0);
    },
    step: function (d) {
      if (d > 0 && this.beat === LAST) return;
      if (d < 0 && this.beat === 0) return;
      this.en = 1;
      this.go(this.beat + d);
    },
    /* The clock runs on real time. It is called from the screen refresh and
       from a plain timer, so chapters turn on time even on a phone that slows
       or pauses screen refreshes. */
    clock: function () {
      var now = Date.now();
      var dt = this.last ? Math.min(1, (now - this.last) / 1000) : 0;
      this.last = now;
      var held = !this.playing || !menu.hidden || !sheet.hidden || document.hidden;
      if (!held) this.elapsed += dt;
      var since = this.elapsed, dur = BEATS[this.beat].dur, b = this.beat;
      if (dur && since >= dur) {
        if (HOLDS.indexOf(b) < 0) this.go(b + 1);
        else if (!this.waiting) { this.waiting = true; film.classList.add('is-waiting'); }
      }
    },
    tick: function (now) {
      this.raf = requestAnimationFrame(this.tick.bind(this));
      this.frames = (this.frames || 0) + 1;
      this.clock();
      var B = BEATS[this.beat], pr = B.dur ? Math.min(1, this.elapsed / B.dur) : Math.min(1, this.elapsed / 12);
      var lit = Math.floor((pr - 0.42) * 12);
      for (var sg = 0; sg < segs.length; sg++) {
        var ac = ACT[sg], done = 0;
        if (this.beat > ac[1]) done = 1;
        else if (this.beat >= ac[0]) { for (var bk = ac[0]; bk < this.beat; bk++) done += BEATS[bk].dur || 12; done = Math.min(1, (done + Math.min(this.elapsed, B.dur || 12)) / ac[2]); }
        segs[sg].style.width = (done * 100).toFixed(1) + '%';
      }
      FADE = B.dur && HOLDS.indexOf(this.beat) < 0 ? 1 - sm((pr - 0.94) / 0.06) : 1;
      try { this.paint(B, pr); this.draw(B.sh, lit, pr); } catch (err) { this.err = String(err); }
    },
    /* The ground: two colours eased towards the screen's own, slowly. */
    paint: function (B, pr) {
      var tgt = hex(B.c[0]).concat(hex(B.c[1]), B.light ? [12, 21, 32] : [250, 248, 244]);
      if (!this.col) this.col = tgt.slice();
      for (var k = 0; k < 9; k++) this.col[k] += (tgt[k] - this.col[k]) * 0.035;
      /* Painted small and stretched by the browser: soft, and light on a phone. */
      var W = 36, H = 72;
      if (bgCv.width !== W) { bgCv.width = W; bgCv.height = H; }
      var g = bgCv.getContext('2d'), c = this.col;
      var gr = g.createLinearGradient(0, 0, W * 0.3, H);
      gr.addColorStop(0, rgb(c, 0)); gr.addColorStop(1, rgb(c, 3));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      /* A soft light behind the shape, swelling as the slide goes on. */
      var t = performance.now() / 1000, lx = W * (0.5 + 0.12 * Math.sin(t * 0.09)), ly = H * (0.3 + 0.04 * Math.cos(t * 0.07));
      var rg = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * (0.45 + 0.3 * pr));
      rg.addColorStop(0, 'rgba(255,250,240,' + (0.2 + 0.18 * pr).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
    },
    /* The dots, drawn as on the homepage: small, leaving a short trail, with
       fine threads between neighbours. Each slide moves through its forms in
       turn, and a new slide glides the dots over rather than jumping. */
    draw: function (forms, lit, pr) {
      var W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      var now = performance.now(), dt = this.lt ? Math.min(0.05, (now - this.lt) / 1000) : 0.016; this.lt = now;
      this.en = (this.en || 0) * 0.95;
      this.t = (this.t || 0) + dt * (1 + this.en * 1.5);
      var t = this.t, i, q;

      for (i = 0; i < N; i++) {
        SP.ir[i] -= SP.v[i] * dt; SP.a[i] += (0.12 / Math.max(0.08, SP.ir[i])) * dt;
        if (SP.ir[i] < 0.06) { SP.ir[i] = 0.62 + Math.random() * 0.12; SP.a[i] = Math.random() * 6.283; }
      }
      if (t > nextB) { bursts.push({ x: -0.15, a: 0.45 + Math.random() * 0.55, w: 0.05 + Math.random() * 0.06 }); nextB = t + 1.1 + Math.random() * 1.4; }
      for (i = 0; i < bursts.length; i++) bursts[i].x += dt * 0.11;
      while (bursts.length && bursts[0].x > 1.2) bursts.shift();

      /* The shape is the picture: large, in the upper part, above the words. */
      var sm = H < 700, G = { W: W, H: H, cx: W / 2, cy: H * (sm ? 0.22 : 0.25), M: Math.min(W * 0.84, H * (sm ? 0.3 : 0.36)) };
      if (!this.P) { this.P = []; for (i = 0; i < N; i++) this.P.push([W / 2 + (rnd(i)[0] - 0.5) * 24, G.cy + (rnd(i)[1] - 0.5) * 24, 0, 0, 0]); this.moved = true; }
      if (this.moved) {
        this.moved = false; this.t0 = t;
        for (i = 0; i < N; i++) { q = this.P[i]; q[3] = q[0]; q[4] = q[1]; }
        /* A picture does not crawl into the next one: it goes, and the new one is drawn. */
        if (SCENES) { this.t0 = -99; var keep = SC[forms[0]] ? 30 : 0; for (i = keep; i < N; i++) this.P[i][2] = 0; }
      }
      var ez = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
      var gl = Math.min(1, (t - this.t0) / 2.8), ge = ez(gl);

      /* Which two forms we are between, as the homepage does with its steps. */
      var n = forms.length, sfx = pr * n, j0 = Math.min(n - 1, Math.floor(sfx));
      var fr = j0 >= n - 1 ? 0 : cl((sfx - j0 - 0.3) / 0.62), ee = ez(fr);
      var e = pr * pr * (3 - 2 * pr), en = this.en;

      var g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = SCENES ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.2)';
      g.fillRect(0, 0, cv.width, cv.height);
      g.globalCompositeOperation = 'source-over';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      var c = this.col || [0, 0, 0, 0, 0, 0, 250, 248, 244], ink = Math.round(c[6]) + ',' + Math.round(c[7]) + ',' + Math.round(c[8]);
      var light = c[6] < 128, base = light ? 0.72 : 0.95;
      for (i = 0; i < N; i++) {
        var A = shape(forms[j0], i, G, t, lit, e), B = ee > 0 ? shape(forms[j0 + 1], i, G, t, lit, e) : A;
        var gx = A[0] + (B[0] - A[0]) * ee, gy = A[1] + (B[1] - A[1]) * ee, ga = A[2] + (B[2] - A[2]) * ee;
        if (en > 0.02) { gx += (gx - G.cx) * en * 0.35; gy += (gy - G.cy) * en * 0.35; }
        q = this.P[i];
        if (gl < 1) { q[0] = q[3] + (gx - q[3]) * ge; q[1] = q[4] + (gy - q[4]) * ge; } else { q[0] = gx; q[1] = gy; }
        q[2] += (ga - q[2]) * 0.06;
        g.fillStyle = 'rgba(' + ink + ',' + (q[2] * base).toFixed(3) + ')';
        g.beginPath(); g.arc(q[0], q[1], 1.5, 0, 6.283); g.fill();
      }
      /* The traveller: one brighter dot that makes the whole journey. */
      if (SCENES) {
        var U2 = G.M * 1.06, ta = SC[forms[j0]], tb = SC[forms[Math.min(n - 1, j0 + 1)]];
        var pa = ta && ta.trav ? ta.trav(t, e) : null, pb = tb && tb.trav ? tb.trav(t, e) : null, mix = pa && pb ? ee : pb ? 1 : 0;
        var tp = pa || pb, T = this.T || (this.T = [G.cx - 0.46 * U2, G.cy + HZ * U2, 0]);
        if (tp) {
          var tx = pa && pb ? pa[0] + (pb[0] - pa[0]) * ee : tp[0], ty = pa && pb ? pa[1] + (pb[1] - pa[1]) * ee : tp[1];
          T[0] += (G.cx + tx * U2 - T[0]) * 0.07; T[1] += (G.cy + ty * U2 - T[1]) * 0.07;
        }
        T[2] += (((pa && !pb) ? 1 - ee : (!pa && pb) ? ee : tp ? 1 : 0) - T[2]) * 0.05;
        g.fillStyle = 'rgba(' + ink + ',' + (T[2] * 0.16).toFixed(3) + ')'; g.beginPath(); g.arc(T[0], T[1], 8, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(' + ink + ',' + T[2].toFixed(3) + ')'; g.beginPath(); g.arc(T[0], T[1], 3.1, 0, 6.283); g.fill();
      }
      /* Threads. In the pictures a dot joins only the next dot on its own
         line, so the drawing reads as fine lines, not webs. */
      g.lineWidth = SCENES ? 0.8 : 0.6;
      g.strokeStyle = 'rgba(' + ink + ',' + (base * (SCENES ? 0.5 : 0.2)).toFixed(3) + ')';
      g.beginPath();
      var P = this.P, lines = 0, dx, dy;
      if (SCENES && SC[forms[j0]] && ee === 0) {
        var lim = N - 1;
        for (var m2 = 0; m2 < lim; m2++) {
          if (m2 === 29) continue;
          dx = P[m2][0] - P[m2 + 1][0]; dy = P[m2][1] - P[m2 + 1][1];
          if (dx * dx + dy * dy < 500 && P[m2][2] > 0.25 && P[m2 + 1][2] > 0.25) { g.moveTo(P[m2][0], P[m2][1]); g.lineTo(P[m2 + 1][0], P[m2 + 1][1]); }
        }
      } else {
        var near = SCENES ? 470 : 1500, cap = SCENES ? 2600 : 900;
        for (var m = 0; m < N && lines < cap; m++) for (var k = m + 1; k < N; k++) {
          dx = P[m][0] - P[k][0]; dy = P[m][1] - P[k][1];
          if (dx * dx + dy * dy < near && P[m][2] > 0.3 && P[k][2] > 0.3) { g.moveTo(P[m][0], P[m][1]); g.lineTo(P[m][0] - dx, P[m][1] - dy); lines++; }
        }
      }
      g.stroke();
    }
  };

  function showMenu(on) {
    menu.hidden = !on;
    $$('[aria-controls="cp-menu"]', film).forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  }

  film.addEventListener('click', function (e) {
    var s = e.target.closest('[data-step]');
    if (s) { e.preventDefault(); Film.step(+s.dataset.step); return; }
    var ln = e.target.closest('.cp-bar__line');
    if (ln && ACT.length) {
      /* A tap on the progress line jumps to the start of that chapter. */
      var kids = ln.children, x = e.clientX;
      for (var q = 0; q < kids.length; q++) { var r = kids[q].getBoundingClientRect(); if (x <= r.right + 2 || q === kids.length - 1) { Film.en = 1; Film.play(true); Film.go(ACT[q][0]); break; } }
      return;
    }
    if (e.target.closest('[data-play]')) { e.preventDefault(); Film.play(!Film.playing); return; }
    if (e.target.closest('[data-menu]')) { e.preventDefault(); showMenu(menu.hidden); return; }
    if (e.target.closest('[data-menu-go]')) { e.preventDefault(); showMenu(false); Film.play(true); Film.go(0); return; }
    if (e.target.closest('#cp-menu [data-open]')) showMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (film.hidden || !sheet.hidden || !menu.hidden) return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); Film.step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); Film.step(-1); }
  });
  /* A swipe works too: left for on, right for back. */
  var sx = null;
  film.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  film.addEventListener('touchend', function (e) {
    if (sx == null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 60 && menu.hidden) Film.step(dx < 0 ? 1 : -1);
  });
  if (/[?&]debug/.test(location.search)) {
    var dbg = document.createElement('div'); dbg.className = 'cp-debug'; document.body.appendChild(dbg);
    var lastF = 0;
    setInterval(function () {
      var f = Film.frames || 0, fps = f - lastF; lastF = f;
      dbg.textContent = 'v14  reduce motion: ' + (RM ? 'ON' : 'off') + '\nslide ' + (Film.beat + 1) + '  ' + Film.elapsed.toFixed(1) + 's  ' + fps + ' fps' +
        '\n' + (Film.err || 'no errors') + '\n' + window.innerWidth + 'x' + window.innerHeight + ' @' + (window.devicePixelRatio || 1) +
        '\n' + navigator.userAgent.replace(/^.*?\((.*?)\).*$/, '$1').slice(0, 44);
    }, 1000);
  }
})();
