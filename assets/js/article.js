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


  // --- The cluster in orbit ----------------------------------------------------
  // Pages circle the destination on two tilted rings, frame by frame, so the
  // motion is smooth. Pages at the back are a little smaller and fainter and
  // pass behind the centre. Only runs while it is on screen.
  var orb = document.querySelector('.orb');
  if (orb && !still && window.requestAnimationFrame) {
    var svg = orb.querySelector('svg');
    var CX = +orb.getAttribute('data-cx'), CY = +orb.getAttribute('data-cy');
    var rings = {};
    ['in', 'out'].forEach(function (k) { var v = orb.getAttribute('data-' + k).split(',').map(Number); rings[k] = { rx: v[0], t: v[1], per: v[2] }; });
    var back = svg.querySelector('.orb__back'), front = svg.querySelector('.orb__front');
    var nodes = [].slice.call(svg.querySelectorAll('.orb__node')).map(function (g) {
      return { g: g, ring: rings[g.getAttribute('data-ring')], a0: +g.getAttribute('data-a0') * Math.PI / 180, x: 0, y: 0, z: 0, behind: false };
    });
    var lines = [].slice.call(svg.querySelectorAll('.orb__ln, .orb__link')).map(function (l) {
      return { l: l, a: l.getAttribute('data-a'), b: +l.getAttribute('data-b'), spoke: l.classList.contains('orb__ln') };
    });
    var running = false, t0 = null, tPrev = 0, tAcc = 0, shownAt = 0;
    function place(t) {
      nodes.forEach(function (n) {
        var a = n.a0 + (t / n.ring.per) * Math.PI * 2;
        n.x = CX + n.ring.rx * Math.cos(a);
        n.y = CY + n.ring.rx * n.ring.t * Math.sin(a);
        n.z = Math.sin(a);                       // -1 at the back, 1 at the front
        var sc = 0.82 + 0.18 * (n.z + 1) / 2;
        n.g.setAttribute('transform', 'translate(' + n.x.toFixed(2) + ' ' + n.y.toFixed(2) + ') scale(' + sc.toFixed(3) + ')');
        n.g.style.setProperty('--depth', (0.55 + 0.45 * (n.z + 1) / 2).toFixed(3));
        var behind = n.z < -0.15;
        // Swap layers only once the opening fade is over (moving restarts it)
        if (behind !== n.behind && orb.classList.contains('is-settled')) { n.behind = behind; (behind ? back : front).appendChild(n.g); }
      });
      lines.forEach(function (L) {
        var A = L.a === 'c' ? { x: CX, y: CY, z: 0 } : nodes[+L.a], B = nodes[L.b];
        L.l.setAttribute('x1', A.x.toFixed(2)); L.l.setAttribute('y1', A.y.toFixed(2));
        L.l.setAttribute('x2', B.x.toFixed(2)); L.l.setAttribute('y2', B.y.toFixed(2));
        L.l.style.opacity = (0.45 + 0.55 * ((A.z + B.z) / 2 + 1) / 2).toFixed(3);
      });
    }
    function tick(now) {
      if (!running) return;
      if (t0 === null) { t0 = now; tPrev = now; }
      tAcc += Math.min(now - tPrev, 50) / 1000;  // no jump after a pause
      tPrev = now;
      if (!shownAt && orb.hasAttribute('data-shown')) shownAt = now;
      if (shownAt && now - shownAt > 3600) orb.classList.add('is-settled');
      place(tAcc);
      window.requestAnimationFrame(tick);
    }
    function run(on) {
      if (on === running) return;
      running = on;
      if (on) { tPrev = performance.now(); window.requestAnimationFrame(tick); }
    }
    place(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { run(e.isIntersecting && !document.hidden); }); }, { rootMargin: '80px' }).observe(orb);
      document.addEventListener('visibilitychange', function () { if (document.hidden) run(false); else { var r = orb.getBoundingClientRect(); run(r.bottom > 0 && r.top < window.innerHeight); } });
    } else { run(true); }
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
