/* High Elm Studio — who we are.
   Soft, slow motion only: words fade up as they arrive, the belief lines
   brighten with the scroll, the Norfolk horizon draws in under a rising sun,
   the road fills as you travel it, the numbers count up once, and the value
   stack opens on a single line. Under reduced motion everything simply shows. */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const cl = (v) => Math.max(0, Math.min(1, v));
  const ez = (t) => 1 - Math.pow(1 - t, 3);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(0.16,1,0.3,1)';

  /* --- Reveals: slower than the rest of the site, on purpose ------------- */
  function show(el) { el.dataset.shown = '1'; el.style.opacity = '1'; el.style.transform = 'none'; }

  function prime() {
    if (reduced) { $$('[data-reveal]').forEach(show); return; }
    $$('[data-reveal]:not([data-primed])').forEach((el) => {
      el.dataset.primed = '1';
      const t = el.dataset.reveal, d = (+el.dataset.delay || 0) + 'ms';
      el.style.opacity = t === 'rise' ? '1' : '0';
      el.style.transform = t === 'rise' ? 'translateY(105%)' : 'translateY(28px)';
      el.style.transition = 'opacity 1100ms ' + EASE + ' ' + d + ', transform ' + (t === 'rise' ? 1300 : 1100) + 'ms ' + EASE + ' ' + d;
    });
  }

  /* --- Once-only arrivals (stops, countries, numbers) -------------------- */
  const stops = $$('.road__stop');
  const places = $('.places');
  const counts = $$('[data-count]');

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const to = +el.dataset.count;
    if (reduced || to < 2) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1800;
    const step = (now) => {
      const p = cl((now - t0) / dur);
      el.textContent = Math.round(ez(p) * to);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  /* --- Scroll-linked pieces --------------------------------------------- */
  const horizon = $('#horizon');
  const sun = $('#sun');
  const route = $('#route');
  const lines = $$('[data-glow]');
  let raf = null;

  function tick() {
    raf = null;
    const vh = innerHeight;

    if (!reduced) {
      $$('[data-reveal][data-primed]:not([data-shown])').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > -50) show(el);
      });
    }

    stops.forEach((el) => { if (el.getBoundingClientRect().top < vh * 0.88) el.classList.add('is-in'); });
    if (places && places.getBoundingClientRect().top < vh * 0.9) places.classList.add('is-in');
    counts.forEach((el) => { if (el.getBoundingClientRect().top < vh * 0.9) countUp(el); });

    // Each belief line brightens as it travels from the bottom third to the middle.
    lines.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = reduced ? 1 : cl((vh * 0.85 - r.top) / (vh * 0.35));
      el.style.opacity = (0.16 + 0.84 * ez(p)).toFixed(3);
    });

    if (horizon) {
      const r = horizon.getBoundingClientRect();
      const p = reduced ? 1 : cl((vh - r.top) / (vh * 0.6));
      horizon.style.transform = 'scaleX(' + ez(p).toFixed(3) + ')';
      if (sun) {
        const s = cl((p - 0.55) / 0.45);
        sun.style.opacity = s.toFixed(3);
        sun.style.transform = 'translateY(' + ((1 - ez(s)) * 36).toFixed(1) + 'px)';
      }
    }

    if (route) {
      const box = route.parentElement.getBoundingClientRect();
      const mid = vh * 0.6;
      const p = cl((mid - box.top) / box.height);
      route.style.height = (p * 100).toFixed(2) + '%';
      $$('.road__dot').forEach((d) => d.classList.toggle('is-passed', d.getBoundingClientRect().top < mid));
    }
  }

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // The countries fade in one after another.
  if (places) $$('li', places).forEach((li, i) => { li.style.transitionDelay = (i * 90) + 'ms'; });

  prime();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  requestAnimationFrame(tick);
  setTimeout(tick, 400);

  /* --- Value stack: one line that opens --------------------------------- */
  const toggle = $('.stack__toggle');
  const body = $('#stack-body');
  if (toggle && body) {
    // Stagger: every heading and line gets its own delay, top to bottom.
    $$('.stack__group h3, .stack__group li, .stack__foot', body).forEach((el, n) => {
      el.style.setProperty('--d', (250 + n * 55) + 'ms');
    });
    body.setAttribute('aria-hidden', 'true');
    body.inert = true;

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      body.setAttribute('aria-hidden', String(!open));
      body.inert = !open;
      if (open) {
        body.style.height = body.scrollHeight + 'px';
        body.dataset.open = '1';
        // Only the body's own height ends the opening; the lines inside fire their own events.
        const done = (e) => {
          if (e && (e.target !== body || e.propertyName !== 'height')) return;
          if (body.dataset.open) body.style.height = 'auto';
          body.removeEventListener('transitionend', done);
        };
        body.addEventListener('transitionend', done);
        if (reduced) done();
      } else {
        body.style.height = body.scrollHeight + 'px';
        body.offsetHeight; // fix the start height before closing
        delete body.dataset.open;
        body.style.height = '0px';
      }
      if (window.umami && open) try { umami.track('Who we are value stack opened'); } catch (e) {}
    });
  }

  /* --- Film player (same behaviour as the Work page) -------------------- */
  const reel = $('#reel'), frame = $('#reel-frame'), closeBtn = $('#reel-close');
  let lastFocus = null;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function openFilm(btn) {
    const title = btn.dataset.title || '';
    let ratio = '16 / 9', html;
    if (btn.dataset.ig) {
      ratio = '9 / 16';
      html = '<iframe src="https://www.instagram.com/reel/' + esc(btn.dataset.ig) + '/embed/" title="' + esc(title) + '" allow="autoplay; encrypted-media"></iframe>';
    } else if (btn.dataset.yt) {
      html = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(btn.dataset.yt) + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(title) + '" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>';
    } else {
      html = '<iframe src="https://player.vimeo.com/video/' + esc(btn.dataset.vimeo) + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0" title="' + esc(title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    const portrait = ratio === '9 / 16';
    lastFocus = btn;
    frame.style.aspectRatio = ratio;
    frame.style.height = portrait ? 'min(86vh, 760px)' : 'auto';
    frame.style.width = portrait ? 'auto' : 'min(1200px, 100%, calc((100vh - 160px) * 16 / 9))';
    frame.innerHTML = html;
    reel.setAttribute('aria-label', title);
    reel.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeFilm() {
    if (!reel || reel.hidden) return;
    reel.hidden = true;
    frame.innerHTML = '';
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  if (reel && frame && closeBtn) {
    $$('.film').forEach((b) => b.addEventListener('click', () => openFilm(b)));
    closeBtn.addEventListener('click', closeFilm);
    reel.addEventListener('click', (e) => { if (!e.target.closest('.reel__frame')) closeFilm(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFilm(); });
  }
})();
