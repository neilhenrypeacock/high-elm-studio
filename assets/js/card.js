/* ==========================================================================
   High Elm Studio — /hello/  (the business card page)
   01 Welcome: the homepage film fades in behind the photo once loaded.
   02 Contact: the floating card and the details form (lead.js sends it;
      the website-lead function saves it and emails both of us).
   03 Meet Neil: a short self-playing film. Eight beats of text, three of
      Neil's own photos, and 90 dots that draw a shape for each beat.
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

  /* ---- 03 The film ----------------------------------------------------- */
  /* Each beat: how long it holds (s), which photo sits behind it (-1 none),
     and the shape the dots draw. */
  var BEATS = [
    { d: 5.0, ph: 0, sh: 'drift' },
    { d: 5.5, ph: 1, sh: 'drift' },
    { d: 6.0, ph: 2, sh: 'ring' },
    { d: 6.0, ph: -1, sh: 'route' },
    { d: 7.5, ph: -1, sh: 'three' },
    { d: 6.0, ph: -1, sh: 'hub' },
    { d: 5.5, ph: -1, sh: 'one' },
    { d: 12.0, ph: -1, sh: 'leaf' }
  ];
  var TOTAL = BEATS.reduce(function (a, b) { return a + b.d; }, 0);
  var beatEls = $$('.cp-beat', film), phEls = $$('.cp-film__ph img', film);
  var bar = $('.cp-film__bar i', film), cv = $('.cp-film__dots', film);
  var three = $$('.cp-beat--three .cp-beat__h span', film);
  var pauseBtn = $('.cp-film__pause', film);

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
    if (s === 'drift') return [r[0] * G.W + Math.sin(t * 0.25 + i) * 18, r[1] * G.H * 0.62 + Math.cos(t * 0.22 + i) * 18, 0.22];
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
    if (s === 'one') { var ao = r[0] * P + t * 0.2, ro = M * 0.16 * Math.sqrt(r[1]); return [cx + Math.cos(ao) * ro, cy + Math.sin(ao) * ro, 0.75]; }
    if (s === 'leaf') { var L = LEAF[i], sc = M * 0.8 / 89; return [cx + (L[0] - 30) * sc + Math.sin(t * 0.8 + i) * 0.6, cy + (L[1] - 48.5) * sc, 0.9]; }
    return [cx, cy, 0];
  }

  var Film = {
    raf: 0, t0: 0, el: 0, paused: false, beat: -1, P: null,
    start: function () {
      this.el = 0; this.beat = -1; this.paused = false; this.P = null;
      film.classList.remove('is-paused');
      pauseBtn.setAttribute('aria-label', 'Pause');
      this.t0 = performance.now();
      cancelAnimationFrame(this.raf);
      this.raf = requestAnimationFrame(this.tick.bind(this));
    },
    stop: function () { cancelAnimationFrame(this.raf); this.raf = 0; },
    pause: function (on) {
      if (on === this.paused) return;
      this.paused = on;
      film.classList.toggle('is-paused', on);
      pauseBtn.setAttribute('aria-label', on ? 'Play' : 'Pause');
      if (!on) this.t0 = performance.now() - this.el * 1000;
    },
    show: function (b) {
      this.beat = b;
      beatEls.forEach(function (e, k) { e.classList.toggle('is-on', k === b); });
      phEls.forEach(function (e, k) { e.classList.toggle('is-on', k === BEATS[b].ph); });
    },
    tick: function (now) {
      this.raf = requestAnimationFrame(this.tick.bind(this));
      if (!this.paused) this.el = (now - this.t0) / 1000;
      /* The film loops softly back to the start. */
      if (this.el >= TOTAL) { this.t0 = now; this.el = 0; }
      var acc = 0, b = 0;
      while (b < BEATS.length - 1 && this.el >= acc + BEATS[b].d) { acc += BEATS[b].d; b++; }
      var p = (this.el - acc) / BEATS[b].d;
      if (b !== this.beat) this.show(b);
      bar.style.width = (this.el / TOTAL * 100).toFixed(2) + '%';
      /* Find, win, keep light one at a time. */
      var lit = b === 4 ? Math.min(2, Math.floor(p * 3.6)) : -1;
      three.forEach(function (s, k) { s.classList.toggle('is-lit', k <= lit); });
      this.draw(BEATS[b].sh, lit, now / 1000);
    },
    draw: function (sh, lit, t) {
      var W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      var g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      var G = { W: W, H: H, cx: W / 2, cy: H * (W < 700 ? 0.33 : 0.36), M: Math.min(W * 0.78, H * 0.4) };
      if (!this.P) this.P = [];
      var pts = [];
      for (var i = 0; i < N; i++) {
        var tg = target(sh, i, G, RM ? 0 : t, lit), q = this.P[i];
        if (!q) q = this.P[i] = [tg[0], tg[1], 0];
        var sp = RM ? 1 : 0.025 + rnd(i + 9)[0] * 0.02;
        q[0] += (tg[0] - q[0]) * sp; q[1] += (tg[1] - q[1]) * sp; q[2] += (tg[2] - q[2]) * 0.05;
        pts.push(q);
        g.fillStyle = 'rgba(250,248,244,' + q[2].toFixed(3) + ')';
        g.beginPath(); g.arc(q[0], q[1], 1.6, 0, 7); g.fill();
      }
      /* Soft threads between near dots on the drawn shapes. */
      if (sh !== 'drift') {
        g.lineWidth = 0.6;
        for (var m = 0; m < N; m++) for (var c = m + 1; c < N; c++) {
          var dx = pts[m][0] - pts[c][0], dy = pts[m][1] - pts[c][1], d2 = dx * dx + dy * dy;
          if (d2 > 1600) continue;
          var al = (1 - Math.sqrt(d2) / 40) * Math.min(pts[m][2], pts[c][2]) * 0.35;
          if (al < 0.02) continue;
          g.strokeStyle = 'rgba(250,248,244,' + al.toFixed(3) + ')';
          g.beginPath(); g.moveTo(pts[m][0], pts[m][1]); g.lineTo(pts[c][0], pts[c][1]); g.stroke();
        }
      }
    }
  };

  pauseBtn.addEventListener('click', function () { Film.pause(!Film.paused); });
  /* Tap anywhere on the picture to pause or play. */
  film.addEventListener('click', function (e) {
    if (e.target.closest('button, a')) return;
    Film.pause(!Film.paused);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && !film.hidden) Film.pause(true); });
})();
