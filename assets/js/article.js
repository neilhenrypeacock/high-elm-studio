/* High Elm Studio: Thinking article.
   - Blocks fade in once as they come into view ([data-reveal]).
   - Story moments ([data-moment]) play once on their own clock, never tied
     to scroll speed: the cluster opens and turns slowly, the squares fade in, the quote comes
     into focus, the leaf appears.
   - Highlight notes open on hover, keyboard focus and tap.
   - Plain-words notes (button.term) do the same, placed beside the word.
   - 6,000: a counter you scroll through (the section holds still meanwhile).
   - Floating bar: on this page, menu, start here.
   Reduced motion: everything is shown at once (CSS does the rest). */
(function () {
  'use strict';
  var root = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = [].slice.call(document.querySelectorAll('[data-reveal], [data-moment]'));

  function show(el) {
    el.setAttribute('data-shown', '');
    // The cluster lines go back to their dotted look once drawn.
    if (el.classList.contains('cluster__draw') && !still) {
      setTimeout(function () { el.setAttribute('data-done', ''); }, 5600);
    }
  }

  if (still || !('IntersectionObserver' in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
    // Anything still hidden shows before printing.
    window.addEventListener('beforeprint', function () { items.forEach(show); });
  }

  // --- Highlight notes ------------------------------------------------------
  [].slice.call(document.querySelectorAll('.note')).forEach(function (note) {
    var btn = note.querySelector('.note__btn');
    var tip = note.querySelector('.note__tip');
    if (!btn || !tip) return;

    function place() {
      // Keep the note inside the screen on narrow phones.
      note.style.setProperty('--shift', '0px');
      var r = tip.getBoundingClientRect();
      var pad = 16, shift = 0;
      if (r.left < pad) shift = pad - r.left;
      else if (r.right > window.innerWidth - pad) shift = window.innerWidth - pad - r.right;
      note.style.setProperty('--shift', shift + 'px');
    }
    function open(on) {
      note.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) place();
    }

    btn.addEventListener('click', function () { open(!note.classList.contains('is-open')); });
    btn.addEventListener('focus', place);
    note.addEventListener('mouseenter', place);
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); } });
    document.addEventListener('click', function (e) { if (!note.contains(e.target)) open(false); });
    btn.addEventListener('blur', function () { open(false); });
  });


  // --- The cluster in orbit -------------------------------------------------
  // Drawn on a canvas, in the manner of the home page's dot field. Fine dust
  // spirals slowly in towards the destination and is reborn at the edge. The
  // cluster's pages and formats (articles, a reel, a film, an email) circle it
  // on tilted orbits that breathe in and out, so they seem to circle in. Any
  // two that come close are joined by a thread. Pages at the back are smaller
  // and fainter and pass behind the centre. It gathers in from wide when it
  // first comes into view, and only runs while on screen.
  var orbit = document.querySelector('.orbit');
  if (orbit && orbit.querySelector('canvas')) {
    var cv = orbit.querySelector('canvas'), ctx = cv.getContext('2d');
    var list = orbit.querySelector('.orbit__list');
    var coreLabel = list.getAttribute('data-core');
    var ICON = {
      article: 'M7 3h7l4 4v14H7z M14 3v4h4 M9.5 12h6 M9.5 15h6 M9.5 18h4',
      instagram: 'M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3z M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0z M17.3 6.7h.01',
      youtube: 'M3 9c0-1.7 1.2-3.1 2.9-3.3C8 5.4 10 5.3 12 5.3s4 .1 6.1.4C19.8 5.9 21 7.3 21 9v6c0 1.7-1.2 3.1-2.9 3.3-2.1.3-4.1.4-6.1.4s-4-.1-6.1-.4C4.2 18.1 3 16.7 3 15z M10.2 9.3v5.4l4.6-2.7z',
      email: 'M3 6h18v12H3z M3.5 6.5L12 13l8.5-6.5'
    };
    var paths = {};
    if (window.Path2D) Object.keys(ICON).forEach(function (k) { paths[k] = new Path2D(ICON[k]); });
    var hair = String.fromCharCode(8202);
    var caps = function (t) { return t.toUpperCase().split('').join(hair); };
    var items = [].slice.call(list.querySelectorAll('li')).map(function (li, i, all) {
      var n = all.length, kind = li.getAttribute('data-kind');
      // Articles on the inner orbits, the other formats further out
      var outer = kind !== 'article';
      return {
        kind: kind, tag: li.getAttribute('data-tag') || '', title: li.textContent.replace(/^[^:]*:\s*/, ''),
        r0: outer ? 0.47 : 0.29,
        a: 0, ring: outer ? 'out' : 'in',
        ph: i * 1.7, x: 0, y: 0, z: 0, s: 1
      };
    });
    // Spread each ring's members evenly round it
    ['in', 'out'].forEach(function (rg, ri) {
      var m = items.filter(function (n) { return n.ring === rg; });
      m.forEach(function (n, k) { n.a = (k / m.length) * Math.PI * 2 + ri * 0.5; });
    });
    var DUST = 95, dust = [];
    for (var d = 0; d < DUST; d++) dust.push({ a: Math.random() * 6.283, r: 0.08 + Math.random() * 0.5, v: 0.006 + Math.random() * 0.012, x: 0, y: 0, z: 0 });
    var W = 0, H = 0, dpr = 1, S = 0, CXc = 0, CYc = 0, TILT = 0.72;
    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      S = Math.min((W - (W < 500 ? 70 : 150)) / 0.96, (H - 90) / (0.96 * TILT));
      CXc = W / 2; CYc = H * 0.5;
    }
    var t = 0, last = 0, born = -1, live = false, raf = 0;
    var easeInOut = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    function frame(now, dt) {
      t += dt;
      var g = born < 0 ? 0 : Math.min(1, (t - born) / 3.6), ge = easeInOut(g);  // gather in
      var alpha = born < 0 ? 0 : Math.min(1, (t - born) / 1.6);
      // trails, as on the home page
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = still ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.scale(dpr, dpr);

      // Dust: spirals in, reborn at the edge
      for (var i = 0; i < dust.length; i++) {
        var p = dust[i];
        if (!still) { p.r -= p.v * dt; p.a += (0.05 / Math.max(0.06, p.r)) * dt; if (p.r < 0.05) { p.r = 0.5 + Math.random() * 0.12; p.a = Math.random() * 6.283; } }
        var spread = 1 + (1 - ge) * 1.2;
        p.x = CXc + Math.cos(p.a) * p.r * S * spread; p.y = CYc + Math.sin(p.a) * p.r * S * TILT * spread; p.z = Math.sin(p.a);
      }
      // Pages and formats: tilted orbits that breathe in and out
      items.forEach(function (n) {
        var breathe = 1 - 0.14 * (0.5 + 0.5 * Math.sin(t * 0.11 + n.ph));
        var r = n.r0 * breathe * (1 + (1 - ge) * 0.9);
        if (!still) n.a += (0.014 / Math.pow(n.r0, 1.5)) * dt;
        n.x = CXc + Math.cos(n.a) * r * S; n.y = CYc + Math.sin(n.a) * r * S * TILT; n.z = Math.sin(n.a);
        n.s = 0.78 + 0.22 * (n.z + 1) / 2;
      });

      // Threads between dust that comes close
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(250,248,244,' + (0.1 * alpha).toFixed(3) + ')';
      ctx.beginPath();
      var md = S * 0.065, md2 = md * md;
      for (i = 0; i < dust.length; i++) for (var j = i + 1; j < dust.length; j++) {
        var dx = dust[i].x - dust[j].x, dy = dust[i].y - dust[j].y;
        if (dx * dx + dy * dy < md2) { ctx.moveTo(dust[i].x, dust[i].y); ctx.lineTo(dust[j].x, dust[j].y); }
      }
      ctx.stroke();
      // Dust
      ctx.fillStyle = 'rgba(250,248,244,' + (0.55 * alpha).toFixed(3) + ')';
      for (i = 0; i < dust.length; i++) { ctx.beginPath(); ctx.arc(dust[i].x, dust[i].y, 0.8 + 0.5 * (dust[i].z + 1) / 2, 0, 6.283); ctx.fill(); }

      // Threads between the pages: any two within reach, fading with distance
      var reach = S * 0.36;
      for (i = 0; i < items.length; i++) for (j = i + 1; j < items.length; j++) {
        var A = items[i], B = items[j], dd = Math.hypot(A.x - B.x, A.y - B.y);
        if (dd < reach) {
          var k = 1 - dd / reach, dep = 0.5 + 0.5 * ((A.z + B.z) / 2 + 1) / 2;
          ctx.strokeStyle = 'rgba(169,207,216,' + (0.5 * k * dep * alpha).toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
        }
      }
      // A faint spoke from each page to the destination
      items.forEach(function (n) {
        ctx.strokeStyle = 'rgba(250,248,244,' + (0.09 * alpha * (0.6 + 0.4 * (n.z + 1) / 2)).toFixed(3) + ')';
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(CXc, CYc); ctx.lineTo(n.x, n.y); ctx.stroke();
      });

      // Each channel has its own shape: articles are circles, Instagram a
      // rounded square, YouTube a wide frame, email an envelope. Formats are
      // larger and carry their channel name above the title.
      var shape = function (n, R) {
        var k = n.kind;
        ctx.beginPath();
        if (k === 'article') { ctx.arc(n.x, n.y, R, 0, 6.283); return; }
        var w = k === 'youtube' ? R * 2.5 : k === 'email' ? R * 2.3 : R * 2, h = k === 'youtube' ? R * 1.5 : k === 'email' ? R * 1.6 : R * 2, r = k === 'instagram' ? R * 0.55 : R * 0.3;
        var x = n.x - w / 2, y = n.y - h / 2;
        ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      };
      var drawNode = function (n) {
        var dep = 0.45 + 0.55 * (n.z + 1) / 2, a = alpha * dep, art = n.kind === 'article';
        var R = (art ? 14 : 18) * n.s, col = art ? '250,248,244' : '169,207,216';
        ctx.fillStyle = art ? '#0C1520' : 'rgba(20,38,52,1)';
        ctx.strokeStyle = 'rgba(' + col + ',' + ((art ? 0.5 : 0.75) * a).toFixed(3) + ')';
        ctx.lineWidth = art ? 0.8 : 1;
        shape(n, R); ctx.fill(); ctx.stroke();
        if (!art) { ctx.save(); ctx.shadowColor = 'rgba(169,207,216,' + (0.45 * a).toFixed(3) + ')'; ctx.shadowBlur = 14; shape(n, R); ctx.stroke(); ctx.restore(); }
        if (paths[n.kind]) {
          ctx.save(); ctx.translate(n.x, n.y); var sc = (art ? 0.6 : 0.75) * n.s; ctx.scale(sc, sc); ctx.translate(-12, -12);
          ctx.strokeStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
          ctx.lineWidth = 1.25 / sc * 0.85; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.stroke(paths[n.kind]); ctx.restore();
        }
        // On small screens only the pieces at the front carry words
        var la = W < 500 ? Math.max(0, Math.min(1, (n.z + 0.1) / 0.5)) : 1;
        if (la <= 0.01) return;
        var fs = (W < 500 ? 8 : 9) * n.s, top = n.y + (n.kind === 'youtube' ? R * 0.75 : n.kind === 'email' ? R * 0.8 : R) + 7;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(12,21,32,' + (0.9 * alpha * la).toFixed(3) + ')';
        if (!art) {
          ctx.font = '500 ' + (fs * 0.92).toFixed(1) + "px 'Plus Jakarta Sans', sans-serif";
          ctx.strokeText(caps(n.tag), n.x, top);
          ctx.fillStyle = 'rgba(169,207,216,' + (0.95 * a * la).toFixed(3) + ')';
          ctx.fillText(caps(n.tag), n.x, top);
          top += fs * 1.55;
          ctx.font = (fs * 1.35).toFixed(1) + "px 'Tenor Sans', sans-serif";
          ctx.strokeText(n.title, n.x, top);
          ctx.fillStyle = 'rgba(250,248,244,' + (0.95 * a * la).toFixed(3) + ')';
          ctx.fillText(n.title, n.x, top);
        } else {
          ctx.font = '500 ' + fs.toFixed(1) + "px 'Plus Jakarta Sans', sans-serif";
          ctx.strokeText(caps(n.title), n.x, top);
          ctx.fillStyle = 'rgba(250,248,244,' + (0.8 * a * la).toFixed(3) + ')';
          ctx.fillText(caps(n.title), n.x, top);
        }
      };
      var back = items.filter(function (n) { return n.z < 0; }).sort(function (a, b) { return a.z - b.z; });
      var front = items.filter(function (n) { return n.z >= 0; }).sort(function (a, b) { return a.z - b.z; });
      back.forEach(drawNode);

      // The destination, with a small ring of its own
      var pulse = 1 + 0.06 * Math.sin(t * 0.9);
      var grd = ctx.createRadialGradient(CXc, CYc, 0, CXc, CYc, 46 * pulse);
      grd.addColorStop(0, 'rgba(169,207,216,' + (0.42 * alpha).toFixed(3) + ')'); grd.addColorStop(1, 'rgba(169,207,216,0)');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(CXc, CYc, 46 * pulse, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(250,248,244,' + alpha.toFixed(3) + ')';
      for (i = 0; i < 18; i++) { var an = (i / 18) * 6.283 + t * 0.25; ctx.beginPath(); ctx.arc(CXc + Math.cos(an) * 20, CYc + Math.sin(an) * 20 * 0.55, 0.9, 0, 6.283); ctx.fill(); }
      ctx.beginPath(); ctx.arc(CXc, CYc, 4.5, 0, 6.283); ctx.fill();
      ctx.font = "400 17px 'Tenor Sans', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(12,21,32,' + (0.85 * alpha).toFixed(3) + ')';
      ctx.strokeText(coreLabel, CXc, CYc + 22);
      ctx.fillText(coreLabel, CXc, CYc + 22);

      front.forEach(drawNode);
      ctx.restore();
    }
    function loop(now) {
      if (!live) { raf = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (born < 0 && orbit.hasAttribute('data-shown')) born = t;
      frame(now, dt);
      raf = window.requestAnimationFrame(loop);
    }
    function run(on) {
      if (still) { if (on) { born = -10; t = 0; frame(0, 0); } return; }
      live = on; last = 0;
      if (on && !raf) raf = window.requestAnimationFrame(loop);
    }
    size();
    window.addEventListener('resize', function () { size(); if (still) frame(0, 0); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (still) frame(0, 0); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { run(e.isIntersecting && !document.hidden); }); }, { rootMargin: '60px' }).observe(orbit);
      document.addEventListener('visibilitychange', function () { if (document.hidden) run(false); else { var r = orbit.getBoundingClientRect(); run(r.bottom > 0 && r.top < window.innerHeight); } });
    } else run(true);
  }

  // --- Plain words: the small "i" notes on technical terms -----------------
  // The note text is real text in the page (Google reads it). Here we only
  // place it beside the word, so it is never cut off by the layout.
  var openTerm = null;
  function placeTip(btn, tip) {
    var r = btn.getBoundingClientRect();
    var w = tip.offsetWidth, h = tip.offsetHeight, pad = 16;
    var x = Math.min(Math.max(r.left, pad), window.innerWidth - w - pad);
    var y = r.top - h - 10;
    if (y < pad) y = r.bottom + 10;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function termTip(btn) { return document.getElementById(btn.getAttribute('aria-describedby')); }
  function openT(btn, on) {
    var tip = termTip(btn);
    if (!tip) return;
    if (on && openTerm && openTerm !== btn) openT(openTerm, false);
    btn.classList.toggle('is-open', on);
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { placeTip(btn, tip); if (openTerm !== btn) btn._at = Date.now(); openTerm = btn; } else if (openTerm === btn) { openTerm = null; }
    tip.classList.toggle('is-open', on);
  }
  [].slice.call(document.querySelectorAll('button.term')).forEach(function (btn) {
    btn.addEventListener('mouseenter', function () { openT(btn, true); });
    btn.addEventListener('mouseleave', function () { openT(btn, false); });
    btn.addEventListener('focus', function () { openT(btn, true); });
    btn.addEventListener('blur', function () { openT(btn, false); });
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      // A tap fires a hover first: keep the note open rather than closing it again.
      if (btn.classList.contains('is-open') && Date.now() - (btn._at || 0) < 600) return;
      openT(btn, !btn.classList.contains('is-open'));
    });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape') openT(btn, false); });
  });
  document.addEventListener('click', function () { if (openTerm) openT(openTerm, false); });
  window.addEventListener('scroll', function () { if (openTerm) openT(openTerm, false); }, { passive: true });

  // --- 6,000: a counter you scroll through -----------------------------------
  // The section is tall and its inside holds still. As you scroll, the count
  // runs from 0 to 6,000 and the stars come out with it; then the words.
  var six = document.querySelector('.six');
  if (six && !still && window.requestAnimationFrame) {
    six.classList.add('is-live');
    var num = six.querySelector('.six__num');
    var stars = [].slice.call(six.querySelectorAll('.six__sky circle')).map(function (c) {
      return { el: c, at: parseFloat(c.getAttribute('data-at')) || 0, on: false };
    }).sort(function (a, b) { return a.at - b.at; });
    var shown = 0, target = 0, ticking = false;
    var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    num.textContent = '0';
    function progress() {
      var r = six.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      return { p: span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1, r: r };
    }
    function frame() {
      var st = progress(), p = st.p;
      var c = Math.min(1, p / 0.62);
      var e = c * c * (3 - 2 * c); // slow start, faster middle, gentle stop
      target = 6000 * e;
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.5) shown = target;
      num.textContent = fmt(shown);
      var lit = shown / 6000;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], want = s.at <= lit && lit > 0;
        if (want !== s.on) { s.on = want; s.el.classList.toggle('on', want); s.el.classList.toggle('new', want); }
      }
      six.classList.toggle('s-label', p > 0.03);
      six.classList.toggle('s-hint', p > 0.01 && p < 0.45);
      six.classList.toggle('s-done', shown >= 5999.5);
      six.classList.toggle('s-words', p > 0.72);
      var near = st.r.bottom > -200 && st.r.top < window.innerHeight + 200;
      ticking = near && shown !== target;
      if (ticking) window.requestAnimationFrame(frame);
    }
    var kick = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(frame); } };
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    kick();
  }

  // --- Floating bar: where you are, jump around, menu, start here ------------
  var bar = document.querySelector('.qbar');
  if (bar) {
    var mini = bar.querySelector('.qbar__mini');
    var tocBtn = bar.querySelector('.qbar__toc');
    var nowEl = bar.querySelector('.qbar__now');
    var links = [].slice.call(bar.querySelectorAll('.qbar__panel a'));
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var darks = [].slice.call(document.querySelectorAll('.hero, .pq, .six, .method, .close, .bleed'));
    var hero = document.querySelector('.hero');
    var close = document.getElementById('contact');
    var hoverable = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var leaveT = null;
    var labelOf = function (a) { return a.textContent.replace(/^\s*\d+\s*/, ''); };
    function setOpen(on) {
      bar.classList.toggle('is-open', on);
      tocBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    function setExp(on) {
      bar.classList.toggle('is-exp', on);
      mini.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (!on) setOpen(false);
    }
    function update() {
      var vh = window.innerHeight, y = window.scrollY;
      var doc = document.documentElement.scrollHeight - vh;
      bar.style.setProperty('--p', doc > 0 ? Math.min(1, y / doc) : 0);
      var past = hero ? hero.getBoundingClientRect().bottom < vh * 0.25 : y > 400;
      var atClose = close ? close.getBoundingClientRect().top < vh * 0.85 : false;
      var inSix = false;
      if (six && six.classList.contains('is-live')) {
        var r6 = six.getBoundingClientRect();
        inSix = r6.top <= 1 && r6.bottom >= vh - 1;
      }
      var on = past && !atClose && !inSix;
      bar.classList.toggle('is-on', on);
      if (!on) setExp(false);
      // Light line on dark sections, dark line on light ones
      var lineY = vh - 30, dark = false;
      darks.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.top < lineY && r.bottom > lineY) dark = true; });
      bar.classList.toggle('is-dark', dark);
      var cur = 0;
      for (var i = 0; i < heads.length; i++) { if (heads[i] && heads[i].getBoundingClientRect().top < vh * 0.4) cur = i; }
      links.forEach(function (a, i) { a.classList.toggle('is-now', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (links[cur]) nowEl.textContent = labelOf(links[cur]);
    }
    // Desktop: hovering the line opens the bar; it folds away a moment after you leave.
    if (hoverable) {
      bar.addEventListener('mouseenter', function () { clearTimeout(leaveT); setExp(true); });
      bar.addEventListener('mouseleave', function () { clearTimeout(leaveT); leaveT = setTimeout(function () { setExp(false); }, 500); });
    }
    // Phones (and keyboards): tap the line to open the bar.
    mini.addEventListener('click', function (e) { e.stopPropagation(); setExp(true); });
    bar.addEventListener('focusin', function () { setExp(true); });
    tocBtn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!bar.classList.contains('is-open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setExp(false); }); });
    bar.querySelector('.qbar__menu').addEventListener('click', function () {
      setExp(false);
      var m = document.querySelector('hes-menu');
      var b = m && m.shadowRoot && m.shadowRoot.querySelector('button.b');
      if (b) b.click();
    });
    document.addEventListener('click', function (e) { if (!bar.contains(e.target)) setExp(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (bar.classList.contains('is-open')) { setOpen(false); tocBtn.focus(); }
      else if (bar.classList.contains('is-exp')) { setExp(false); }
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  root.classList.add('art-ready');
})();
