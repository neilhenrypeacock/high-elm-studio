/* High Elm Studio — /hello/ (the business card page).
   1. The still shows first; the film is only fetched once the page has
      loaded, then fades in behind the words.
   2. Soft reveals, a count-up, a thread through "How we work", and a
      value stack whose cards settle on top of each other.
   3. The form sends through lead.js, like the Contact page. */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 1. Film, loaded late ---------------------------------------------- */
  const arrive = $('#arrive');
  const conn = navigator.connection || {};
  const saveData = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');

  function mountFilm() {
    if (!arrive || reduced || saveData) return;
    const v = document.createElement('video');
    v.className = 'arrive__video';
    ['muted', 'autoplay', 'loop', 'playsinline', 'webkit-playsinline', 'disablepictureinpicture', 'disableremoteplayback']
      .forEach((a) => v.setAttribute(a, ''));
    v.muted = true;
    v.defaultMuted = true;
    v.preload = 'auto';
    v.tabIndex = -1;
    v.setAttribute('aria-hidden', 'true');
    const src = document.createElement('source');
    src.src = innerWidth < 1024 ? '/assets/video/hero-720.mp4' : '/assets/video/hero.mp4';
    src.type = 'video/mp4';
    v.appendChild(src);

    const show = () => v.classList.add('is-on');
    v.addEventListener('playing', show);
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0.05 && !v.paused) show(); });
    src.addEventListener('error', () => v.remove());

    arrive.insertBefore(v, $('.arrive__scrim', arrive));

    const tryPlay = () => { if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
    tryPlay();
    // Low Power Mode refuses autoplay but allows it after a touch.
    ['touchstart', 'pointerdown', 'keydown'].forEach((t) => addEventListener(t, tryPlay, { once: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tryPlay(); });
  }

  const later = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 400));
  if (document.readyState === 'complete') later(mountFilm);
  else addEventListener('load', () => later(mountFilm), { once: true });

  /* --- 2. Reveals --------------------------------------------------------- */
  const counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const to = +el.dataset.count;
    if (reduced || to < 2) return;
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  const items = $$('[data-reveal]');
  items.forEach((el) => {
    if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay + 'ms');
    el.setAttribute('data-primed', '');
  });
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.setAttribute('data-shown', '');
        $$('[data-count]', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.setAttribute('data-shown', ''));
  }

  /* --- Scroll-linked: the interlude, the steps thread, the stacking cards - */
  const line = $('#interlude');
  let words = [];
  if (line && !reduced) {
    line.innerHTML = line.innerHTML.split(/(\s+)/).map((w) => /^\s+$/.test(w) || !w ? w : '<span class="w">' + w + '</span>').join('');
    words = $$('.w', line);
  }
  const steps = $('#steps');
  const cards = $$('#deck .card');

  function onScroll() {
    const vh = innerHeight;
    if (words.length) {
      const r = line.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = p * words.length;
      words.forEach((w, i) => w.style.setProperty('--wo', (0.18 + 0.82 * Math.min(1, Math.max(0, lit - i))).toFixed(3)));
    }
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      steps.style.setProperty('--p', p.toFixed(3));
    }
    // Each card shrinks and dims a touch as the next one slides over it.
    for (let i = 0; i < cards.length - 1; i++) {
      const a = cards[i].getBoundingClientRect();
      const b = cards[i + 1].getBoundingClientRect();
      const gap = b.top - a.top;
      const k = Math.min(1, Math.max(0, 1 - gap / (a.height || 1)));
      cards[i].style.setProperty('--s', (1 - k * 0.05).toFixed(4));
      cards[i].style.setProperty('--o', (1 - k * 0.65).toFixed(3));
    }
  }
  if (!reduced) {
    let ticking = false;
    const schedule = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    onScroll();
  }

  /* --- 3. The form -------------------------------------------------------- */
  const form = $('#lead');
  const err = $('#lead-err');
  const send = $('#lead-send');
  const sent = $('#sent');
  if (!form) return;

  const isLetter = !!$('#interlude') || !!$('#v-contact');
  const INBOX = (window.HES && window.HES.leadInbox) || 'neil@highelmstudio.com';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    err.hidden = true;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      err.textContent = 'Please add your name and a valid email address so ' + (isLetter ? 'I' : 'Neil') + ' can reply.';
      err.hidden = false;
      (!name ? form.name : form.email).focus();
      return;
    }
    const phone = form.phone.value.trim();
    const msg = form.message.value.trim();
    const data = {
      name,
      email,
      company: form.company.value.trim(),
      message: ['From the business card page (' + location.pathname + ').', msg, phone ? 'Phone: ' + phone : ''].filter(Boolean).join('\n\n')
    };

    const submit = window.HES && window.HES.submitLead
      ? window.HES.submitLead('talk', data, 'Business card: message from ' + name)
      : Promise.reject(new Error('lead.js did not load'));

    send.disabled = true;
    submit
      .then((how) => {
        if (window.umami) umami.track('Contact message sent', { page: 'hello' });
        form.hidden = true;
        sent.hidden = false;
        if (how === 'mailto') {
          $('#sent-line').textContent = 'Your email app should have opened with this message ready to send. If it didn’t, write to ' + INBOX + '.';
        }
        sent.focus({ preventScroll: true });
        sent.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      })
      .catch(() => {
        err.innerHTML = 'Something went wrong sending that. Please email <a href="mailto:' + INBOX + '">' + INBOX + '</a>' + (isLetter ? ' and I’ll pick it up.' : ' and Neil will pick it up.');
        err.hidden = false;
      })
      .finally(() => { send.disabled = false; });
  });
})();

/* Two views (?review shows everything at once, for /hello/compare/). */
(function () {
  'use strict';
  const arrive = document.getElementById('arrive');
  const bar = document.getElementById('bar');
  const views = { welcome: document.getElementById('v-welcome'), contact: document.getElementById('v-contact') };
  if (!arrive || !bar || !views.welcome || !views.contact) return;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const video = () => arrive.querySelector('video');

  if (/[?&]review\b/.test(location.search)) {
    Object.values(views).forEach((v) => { v.hidden = false; v.classList.add('is-in'); });
    return;
  }

  let current = 'home';
  function show(name, instant) {
    if (!views[name]) name = 'home';
    if (name === current) return;
    const fade = instant || reduced ? 0 : 700;
    const from = current;
    current = name;
    const out = from === 'home' ? arrive : views[from];
    if (out) { out.classList.add('is-leaving'); out.classList.remove('is-in'); }
    setTimeout(() => {
      if (from === 'home') { arrive.hidden = true; arrive.classList.remove('is-leaving'); if (video()) video().pause(); }
      else views[from].hidden = true;
      body.classList.toggle('at-home', name === 'home');
      scrollTo(0, 0);
      if (name === 'home') {
        bar.classList.remove('is-in'); bar.hidden = true;
        arrive.hidden = false;
        const v = video(); if (v) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
        return;
      }
      bar.hidden = false;
      bar.querySelectorAll('[data-open]').forEach((a) => a.setAttribute('aria-current', String(a.dataset.open === name)));
      const view = views[name];
      view.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => { view.classList.add('is-in'); bar.classList.add('is-in'); }));
      dispatchEvent(new Event('scroll'));
    }, fade);
  }

  body.classList.add('at-home');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-open]');
    if (!a) return;
    e.preventDefault();
    const name = a.dataset.open;
    if (name === current) { scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
    history.pushState(null, '', name === 'home' ? location.pathname : '#' + name);
    show(name);
    if (window.umami) umami.track('Card page: ' + name);
  });
  addEventListener('popstate', () => show(location.hash.slice(1) || 'home'));
  const start = location.hash.slice(1);
  if (views[start]) show(start, true);
})();

/* Review mode (?review): small codes on each section, so Neil can give
   feedback as "A3" or "B6". Used by /hello/compare/. Costs nothing otherwise. */
(function () {
  'use strict';
  if (!/[?&]review\b/.test(location.search)) return;
  const letter = !!document.getElementById('interlude');
  const map = letter
    ? [['.arrive', 'B1'], ['.letter > .sec:nth-of-type(1)', 'B2'], ['.letter > .sec:nth-of-type(2)', 'B3'],
       ['.letter > .sec:nth-of-type(2) .photo', 'B4'], ['.letter > .sec:nth-of-type(3)', 'B5'], ['.interlude', 'B6'],
       ['.letter > .sec:nth-of-type(5)', 'B7'], ['.letter > .sec:nth-of-type(5) .photo', 'B8'],
       ['.letter > .sec:nth-of-type(6)', 'B9'], ['#talk', 'B10'], ['.end', 'B11']]
    : [['.arrive', 'A1'], ['#meet', 'A2'], ['.meet__photo', 'A3'], ['.facts', 'A4'], ['.press', 'A5'],
       ['.do', 'A6'], ['.how', 'A7'], ['.stack', 'A8'], ['.contact', 'A9'], ['#talk', 'A10'], ['.end', 'A11']];
  if (!letter) document.querySelectorAll('#deck .card').forEach((c, i) => map.push([c, 'A8.' + (i + 1)]));

  const css = document.createElement('style');
  css.textContent = '.rv-tag{position:absolute;top:8px;left:8px;z-index:50;padding:3px 7px;border-radius:2px;background:#E0A25B;color:#0C1520;font:600 11px/1 "Plus Jakarta Sans",sans-serif;letter-spacing:.04em;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.25)}';
  document.head.appendChild(css);
  map.forEach(([sel, code]) => {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const t = document.createElement('span');
    t.className = 'rv-tag';
    t.textContent = code;
    el.appendChild(t);
  });
})();
