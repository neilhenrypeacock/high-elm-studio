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

  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---- 01 The welcome film, after the page has loaded ------------------- */
  window.addEventListener('load', function () {
    var v = $('#arrive-film');
    if (!v || RM) return;
    var conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    var s = v.querySelector('source');
    s.src = s.dataset.src;
    v.load();
    v.addEventListener('canplay', function () { v.play().then(function () { v.classList.add('is-on'); }).catch(function () {}); }, { once: true });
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
    { c: ['#1B2F3B', '#35596A'], light: 0, sh: 'drift', dur: 15 },
    { c: ['#4A7181', '#9BBFC8'], light: 0, sh: 'route', dur: 15 },
    { c: ['#C4DADF', '#EAF0EE'], light: 1, sh: 'scatter', dur: 15 },
    { c: ['#DCE8E6', '#F4F1E8'], light: 1, sh: 'ring', dur: 15 },
    { c: ['#E6EBE0', '#F8F3E8'], light: 1, sh: 'three', dur: 15 },
    { c: ['#EFE8D8', '#FAF5EA'], light: 1, sh: 'hub', dur: 15 },
    { c: ['#F3E6D2', '#FAF5EC'], light: 1, sh: 'drift', dur: 15 },
    { c: ['#F1DFC8', '#FAF3E8'], light: 1, sh: 'route', dur: 15 },
    { c: ['#EEDCC6', '#FAF6EF'], light: 1, sh: 'ring', dur: 15 },
    { c: ['#FAF8F4', '#E6EFEF'], light: 1, sh: 'leaf', dur: 0 }
  ];
  var LAST = BEATS.length - 1;
  var hex = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.substr(k, 2), 16); }); };
  var rgb = function (c, o) { return 'rgb(' + Math.round(c[o]) + ',' + Math.round(c[o + 1]) + ',' + Math.round(c[o + 2]) + ')'; };
  var beatEls = $$('.cp-beat', film), bgCv = $('.cp-film__bg', film);
  var cv = $('.cp-film__dots', film), segsEl = $('.cp-segs', film);
  var playBtn = $('[data-play]', film), menu = $('#cp-menu');
  var backBtn = $('.cp-arrow--back', film), nextBtn = $('.cp-arrow--next', film);
  segsEl.innerHTML = BEATS.map(function () { return '<i><b></b></i>'; }).join('');
  var segs = $$('i', segsEl);
  /* Each chapter's lines arrive one at a time, spread over its first half. */
  beatEls.forEach(function (ch, k) {
    var lines = $$('.cp-ln', ch);
    var gap = Math.min(2200, 8500 / Math.max(1, lines.length));
    lines.forEach(function (ln, i) { ln.style.setProperty('--d', Math.round(1100 + i * gap) + 'ms'); });
  });

  var N = 90;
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
    for (var q = 0; pts.length < N; q++) { var vv = V[q % 8], fv = (Math.floor(q / 8) + 1) / 4; pts.push([vv[0] + (vv[2] - vv[0]) * fv, vv[1] + (vv[3] - vv[1]) * fv]); }
    return pts;
  })();

  /* Target [x, y, alpha] for dot i in shape s, at time t. */
  function target(s, i, G, t, lit) {
    var r = rnd(i), cx = G.cx, cy = G.cy, M = G.M, P = Math.PI * 2;
    if (s === 'drift') return [r[0] * G.W + Math.sin(t * 0.25 + i) * 24, r[1] * G.H + Math.cos(t * 0.22 + i) * 24, 0.55];
    if (s === 'ring') { var a = i / N * P + t * 0.05; return [cx + Math.cos(a) * M * 0.42, cy + Math.sin(a) * M * 0.42, 0.55]; }
    if (s === 'route') {
      var u = i / (N - 1), x = cx - M * 0.5 + u * M;
      var y = cy + M * 0.25 - u * M * 0.5 + Math.sin(u * P * 1.2) * M * 0.12;
      var head = (t * 0.18) % 1, near = Math.abs(u - head) < 0.06;
      return [x, y, near ? 0.95 : 0.4];
    }
    if (s === 'three') {
      var k = i % 3, c = [cx + (k - 1) * M * 0.42, cy], ar = r[0] * P + t * 0.3, rr = M * 0.12 * Math.sqrt(r[1]);
      return [c[0] + Math.cos(ar) * rr, c[1] + Math.sin(ar) * rr, k <= lit ? 0.9 : 0.18];
    }
    if (s === 'hub') {
      if (i < 12) { var ah = r[0] * P + t * 0.5, rh = M * 0.05 * Math.sqrt(r[1]); return [cx + Math.cos(ah) * rh, cy + Math.sin(ah) * rh, 0.95]; }
      var sp = i % 6, an = sp / 6 * P - Math.PI / 2, nd = [cx + Math.cos(an) * M * 0.42, cy + Math.sin(an) * M * 0.42];
      if (i < 42) { var ak = r[0] * P + t * 0.4, rk = M * 0.04 * Math.sqrt(r[1]); return [nd[0] + Math.cos(ak) * rk, nd[1] + Math.sin(ak) * rk, 0.8]; }
      var fl = (r[0] + t * 0.12) % 1; return [cx + (nd[0] - cx) * fl, cy + (nd[1] - cy) * fl, 0.25 + 0.5 * Math.sin(fl * Math.PI)];
    }
    if (s === 'scatter') { var sa = r[0] * P + t * (0.05 + r[1] * 0.1), sr = M * (0.15 + 0.5 * r[1]); return [cx + Math.cos(sa) * sr * 1.1 + Math.sin(t * 0.7 + i) * 10, cy + Math.sin(sa) * sr + Math.cos(t * 0.6 + i) * 10, 0.5]; }
    if (s === 'one') { var ao = r[0] * P + t * 0.2, ro = M * 0.16 * Math.sqrt(r[1]); return [cx + Math.cos(ao) * ro, cy + Math.sin(ao) * ro, 0.75]; }
    if (s === 'leaf') { var L = LEAF[i], sc = M * 0.8 / 89; return [cx + (L[0] - 30) * sc + Math.sin(t * 0.8 + i) * 0.6, cy + (L[1] - 48.5) * sc, 0.9]; }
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
      playBtn.textContent = on ? 'Pause' : 'Play';
      playBtn.setAttribute('aria-label', on ? 'Pause the story' : 'Play the story');
    },
    go: function (b) {
      b = Math.max(0, Math.min(LAST, b));
      this.beat = b;
      this.elapsed = 0;
      beatEls.forEach(function (e, k) {
        var was = e.classList.contains('is-on');
        e.classList.remove('is-out');
        if (was && k !== b) { e.classList.add('is-out'); setTimeout(function () { e.classList.remove('is-out'); }, 1500); }
      });
      beatEls.forEach(function (e, k) { e.classList.toggle('is-on', k === b); e.setAttribute('aria-hidden', k === b ? 'false' : 'true'); });
      film.classList.toggle('is-light', !!BEATS[b].light);
      backBtn.disabled = b === 0;
      nextBtn.disabled = b === LAST;
      film.classList.toggle('is-last', b === LAST);
    },
    step: function (d) {
      if (d > 0 && this.beat === LAST) return;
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
      for (var k = 0; k < segs.length; k++) segs[k].firstChild.style.width = (k < b ? 100 : k > b ? 0 : (dur ? Math.min(100, since / dur * 100) : 100)) + '%';
      if (dur && since >= dur) this.go(b + 1);
    },
    tick: function (now) {
      this.raf = requestAnimationFrame(this.tick.bind(this));
      this.frames = (this.frames || 0) + 1;
      this.clock();
      var lit = BEATS[this.beat].sh === 'three' ? Math.min(2, Math.floor(this.elapsed - 0.5)) : -1;
      try { this.paint(BEATS[this.beat]); this.draw(BEATS[this.beat].sh, lit, now / 1000); } catch (err) { this.err = String(err); }
    },
    /* The ground: two colours eased towards the screen's own, slowly. */
    paint: function (B) {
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
      /* A soft light that drifts, like sun through a window. */
      var t = performance.now() / 1000, lx = W * (0.5 + 0.25 * Math.sin(t * 0.07)), ly = H * (0.32 + 0.1 * Math.cos(t * 0.05));
      var rg = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.7);
      rg.addColorStop(0, 'rgba(255,250,240,0.22)'); rg.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
    },
    draw: function (sh, lit, t) {
      var W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      var g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      /* The shapes sit low on the page, under the words. */
      var G = { W: W, H: H, cx: W / 2, cy: H * 0.8, M: Math.min(W * 0.72, H * 0.24) };
      var c = this.col || [0, 0, 0, 0, 0, 0, 250, 248, 244], ink = Math.round(c[6]) + ',' + Math.round(c[7]) + ',' + Math.round(c[8]);
      if (!this.P) this.P = [];
      var pts = [];
      for (var i = 0; i < N; i++) {
        var tg = target(sh, i, G, t, lit), q = this.P[i];
        if (!q) q = this.P[i] = [tg[0], tg[1], 0];
        var sp = 0.025 + rnd(i + 9)[0] * 0.02;
        q[0] += (tg[0] - q[0]) * sp; q[1] += (tg[1] - q[1]) * sp; q[2] += (tg[2] - q[2]) * 0.05;
        pts.push(q);
        g.fillStyle = 'rgba(' + ink + ',' + (q[2] * 0.32).toFixed(3) + ')';
        g.beginPath(); g.arc(q[0], q[1], 1.6, 0, 7); g.fill();
      }
      if (sh !== 'drift') {
        g.lineWidth = 0.6;
        for (var m = 0; m < N; m++) for (var c = m + 1; c < N; c++) {
          var dx = pts[m][0] - pts[c][0], dy = pts[m][1] - pts[c][1], d2 = dx * dx + dy * dy;
          if (d2 > 1600) continue;
          var al = (1 - Math.sqrt(d2) / 40) * Math.min(pts[m][2], pts[c][2]) * 0.35;
          if (al < 0.02) continue;
          g.strokeStyle = 'rgba(' + ink + ',' + (al * 0.3).toFixed(3) + ')';
          g.beginPath(); g.moveTo(pts[m][0], pts[m][1]); g.lineTo(pts[c][0], pts[c][1]); g.stroke();
        }
      }
    }
  };

  function showMenu(on) {
    menu.hidden = !on;
    $$('[aria-controls="cp-menu"]', film).forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  }

  film.addEventListener('click', function (e) {
    var s = e.target.closest('[data-step]');
    if (s) { e.preventDefault(); Film.step(+s.dataset.step); return; }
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
      dbg.textContent = 'v6  reduce motion: ' + (RM ? 'ON' : 'off') + '\nslide ' + (Film.beat + 1) + '  ' + Film.elapsed.toFixed(1) + 's  ' + fps + ' fps' +
        '\n' + (Film.err || 'no errors') + '\n' + window.innerWidth + 'x' + window.innerHeight + ' @' + (window.devicePixelRatio || 1) +
        '\n' + navigator.userAgent.replace(/^.*?\((.*?)\).*$/, '$1').slice(0, 44);
    }, 1000);
  }
})();
