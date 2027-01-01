/* High Elm Studio — Thinking page.
   1. The walk: scrolling moves you forward through Neil's photographs while
      lines from the articles pass in front, ending inside the newest article.
   2. The drift: pictures lag a little, lines run a little ahead, cards stay put.
   3. The night sky: one elm leaf drawn as a constellation.
   4. The list: filter by subject.
   Nothing takes over the scroll. With reduced motion, 1 to 3 stay still. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, r) => (r || document).querySelector(q);
  const $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  /* --- 4. The list --- */
  const filter = $('.tw-filter');
  if (filter) {
    filter.hidden = false;
    filter.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', filter).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('.tw-list li').forEach((li) => { li.hidden = b.dataset.show !== 'all' && li.dataset.topic !== b.dataset.show; });
      schedule(true);
    });
  }

  /* --- The corner pill: on once the opening title has gone, off at the list --- */
  const stay = $('.tw-pill--stay'), opening = $('.tw-open .tw-pill'), list = $('#every-article');
  function drawPill(H) {
    const o = opening.getBoundingClientRect(), gone = o.bottom < 0 || +getComputedStyle($('.tw-open')).opacity < .1;
    stay.classList.toggle('is-on', gone && list.getBoundingClientRect().top > H * .6);
  }

  /* --- 1. The walk --- */
  const walk = $('.tw-walk');
  if (!calm && walk) walk.classList.add('is-walk');
  const pics = $$('.tw-pic').map((el) => ({ el, x: +el.dataset.x, y: +el.dataset.y, z: +el.dataset.z }));
  const open = $('.tw-open'), says = $$('.tw-say'), last = $('.tw-last'), lastPic = $('.tw-last__pic');
  const lastCard = last && $('.tw-card', last), veil = $('.tw-veil'), credit = $('.tw-credit');
  // Where each line comes and goes, as a share of the walk.
  const SAY = [[.13, .33], [.34, .53], [.54, .74]];
  const DEPTH = 5.4;

  function drawWalk(p, W, H) {
    const cam = DEPTH * clamp(p / .8);
    pics.forEach(({ el, x, y, z }) => {
      const d = z - cam, s = 1 / Math.max(.25, d + 1);
      const o = step(2.5, 1.5, d) * step(-.72, -.4, d) * (1 - step(.7, .8, p));
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < .004 ? 'hidden' : 'visible';
      if (o >= .004) el.style.transform = `translate(-50%,-50%) translate3d(${(x * s * W / 100).toFixed(1)}px,${(y * s * H / 100).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    });
    const show = (el, o, s) => {
      el.style.opacity = o.toFixed(3); el.style.transform = `scale(${s.toFixed(4)})`;
      el.style.visibility = o < .02 ? 'hidden' : 'visible';
    };
    show(open, 1 - step(.05, .13, p), 1 + .5 * step(0, .14, p));
    let words = 1 - step(.05, .13, p);
    says.forEach((el, i) => {
      const [a, b] = SAY[i], w = b - a, t = (p - a) / w;
      const o = step(0, .22, t) * (1 - step(.82, 1, t));
      // Comes near, holds while it is read, then passes you.
      show(el, o, mix(.8, 1, step(0, .3, t)) + .05 * clamp(t) + .45 * step(.78, 1, t));
      words = Math.max(words, o);
    });
    veil.style.opacity = words.toFixed(3);
    // The newest article starts as a far-off light and becomes the whole view.
    const g = step(.68, .9, p), vis = step(.68, .73, p);
    last.style.visibility = vis < .01 ? 'hidden' : 'visible';
    lastPic.style.opacity = vis.toFixed(3);
    lastPic.style.transform = `scale(${mix(.14, 1, g).toFixed(4)})`;
    const c = step(.88, .94, p);
    lastCard.style.opacity = c.toFixed(3);
    lastCard.style.visibility = c < .02 ? 'hidden' : 'visible';
    lastCard.style.transform = `translate3d(0,${((1 - c) * 40).toFixed(1)}px,0)`;
    credit.style.opacity = (1 - step(.02, .1, p)).toFixed(3);
  }

  /* --- 2. The drift --- */
  let drifts = [];
  const docTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  function measure() {
    drifts = calm ? [] : $$('[data-drift]').map((el) => ({ el, k: +el.dataset.drift, mid: docTop(el) + el.offsetHeight / 2, h: el.offsetHeight }));
  }
  function drawDrift(y, H, k) {
    drifts.forEach((d) => {
      const off = y + H / 2 - d.mid;
      if (Math.abs(off) > H * 1.2 + d.h) return;
      d.el.style.transform = `translate3d(0,${(clamp(off, -H, H) * d.k * k).toFixed(1)}px,0)`;
    });
  }

  /* --- 3. The night sky --- */
  const sky = $('.tw-stars');
  let stars = null;
  // An upright elm leaf: outline, midrib and veins, in a 1 by 1.5 box.
  const OUT = [[.5, 0], [.68, .13], [.84, .33], [.93, .56], [.88, .82], [.72, 1.03], [.52, 1.15], [.3, 1.06], [.13, .87], [.06, .62], [.13, .37], [.3, .15]];
  const RIB = [[.5, 0], [.5, .22], [.5, .44], [.51, .66], [.51, .88], [.52, 1.15], [.56, 1.42]];
  const PATHS = [RIB, [...OUT, OUT[0]], [RIB[2], OUT[2]], [RIB[2], OUT[10]], [RIB[3], OUT[3]], [RIB[3], OUT[9]], [RIB[4], OUT[4]], [RIB[4], OUT[8]]];
  function makeSky() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = sky.offsetWidth, H = sky.offsetHeight;
    sky.width = W * dpr; sky.height = H * dpr;
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const n = Math.round(clamp(W * H / 3200, 160, 520));
    stars = { dpr, W, H, top: docTop(sky), dust: Array.from({ length: n }, () => [rnd() * W, rnd() * H, .35 + rnd() * .8, .15 + rnd() * .5]) };
  }
  function drawSky(y, H) {
    const t = calm ? 1 : clamp((y + H - stars.top - H * .35) / (stars.H * .75));
    const g = sky.getContext('2d'), small = stars.W < 900;
    g.setTransform(stars.dpr, 0, 0, stars.dpr, 0, 0); g.clearRect(0, 0, stars.W, stars.H);
    stars.dust.forEach(([x, yy, r, a]) => { g.fillStyle = `rgba(250,248,244,${a})`; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); });
    const h = small ? stars.H * .46 : Math.min(stars.H * .72, stars.W * .5), w = h / 1.5;
    const ox = small ? stars.W - w * .78 : stars.W * .77 - w / 2, oy = small ? stars.H * .07 : (stars.H - h) / 2;
    const P = ([a, b]) => [ox + a * w, oy + b * w];
    g.lineWidth = 1;
    PATHS.forEach((path, i) => {
      const segs = path.length - 1, q = clamp((t - i * .07) / .45) * segs;
      for (let j = 0; j < segs; j++) {
        const k = clamp(q - j); if (!k) break;
        const a = P(path[j]), b = P(path[j + 1]);
        g.strokeStyle = `rgba(169,207,216,${small ? .28 : .42})`;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(mix(a[0], b[0], k), mix(a[1], b[1], k)); g.stroke();
      }
    });
    [...OUT, ...RIB].forEach((pt, i) => {
      const [x, yy] = P(pt), on = mix(.35, 1, step(i * .025, i * .025 + .2, t)), r = 1.5 + (i % 4) * .45;
      const glow = g.createRadialGradient(x, yy, 0, x, yy, r * 7);
      glow.addColorStop(0, `rgba(196,173,124,${.4 * on})`); glow.addColorStop(1, 'rgba(196,173,124,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(x, yy, r * 7, 0, 7); g.fill();
      g.fillStyle = `rgba(250,248,244,${on})`; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill();
    });
  }

  /* --- One loop, asleep unless the page is moving --- */
  let y = scrollY, raf = 0, stale = true;
  function frame() {
    raf = 0;
    const H = innerHeight, W = innerWidth, to = scrollY;
    if (stale) { measure(); if (sky) makeSky(); y = to; stale = false; }
    y = Math.abs(to - y) < .4 || Math.abs(to - y) > H * 2 ? to : y + (to - y) * .16;
    if (!calm) {
      if (walk) {
        const top = docTop(walk), run = walk.offsetHeight - H;
        if (y < top + run + H) drawWalk(clamp((y - top) / run), W, H);
      }
      drawDrift(y, H, W < 900 ? .5 : 1);
    }
    if (sky && y + H > stars.top && y < stars.top + stars.H) drawSky(y, H);
    drawPill(H);
    if (y !== to) schedule();
  }
  function schedule(remeasure) { if (remeasure) stale = true; if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', () => schedule(), { passive: true });
  // Phones fire resize as the address bar hides: only a change of width counts.
  let rw = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== rw || matchMedia('(pointer: fine)').matches) { rw = innerWidth; schedule(true); } });
  addEventListener('load', () => schedule(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => schedule(true));
  schedule(true);

  /* Keyboard: tabbing to a line in the walk takes you to where it is shown. */
  if (!calm && walk) {
    const go = (p) => scrollTo({ top: docTop(walk) + p * (walk.offsetHeight - innerHeight), behavior: 'instant' });
    addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const stops = [...says.map((el, i) => [el, mix(SAY[i][0], SAY[i][1], .5)]), [$('a', lastCard), .97]];
      const at = stops.findIndex(([el]) => el === document.activeElement), next = at + (e.shiftKey ? -1 : 1);
      const fromMenu = at < 0 && !e.shiftKey && document.activeElement.tagName === 'HES-MENU' && scrollY < innerHeight;
      if ((at < 0 && !fromMenu) || !stops[next]) return;
      const [el, p] = stops[next];
      e.preventDefault(); go(p); y = scrollY; frame(); el.focus({ preventScroll: true });
    });
  }
})();
