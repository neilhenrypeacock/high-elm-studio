/* The floating "Start here" pill (28 Dec 2026).
   Slides in from the right once the reader has passed the related articles, shows the article's
   own invitation, then folds down to "Start here" as they read on. It steps aside whenever the same
   invitation is already on screen, at the end of the article, and for the cookie notice on small screens.
   The cross puts it away for the rest of the visit. */
(function () {
  var pill = document.querySelector('.pill');
  var rel = document.querySelector('.rel');
  if (!pill || !rel) return;
  var KEY = 'hes-pill-closed', closed = false;
  try { closed = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (closed) return;
  var link = pill.querySelector('.pill__a');
  var end = document.getElementById('contact') || document.querySelector('.article__cta');
  var invites = [].slice.call(document.querySelectorAll('.art .cta, .cost, .signoff .cta'));
  var six = document.querySelector('.six');
  var shownAt = null, ticking = false;

  function onScreen(el, vh) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; }
  function update() {
    ticking = false;
    if (closed) return;
    var vh = window.innerHeight, y = window.scrollY;
    var cookies = document.querySelector('.hcc.is-in');
    var on = rel.getBoundingClientRect().bottom < vh * 0.55 &&
      !(end && end.getBoundingClientRect().top < vh) &&
      !invites.some(function (el) { return onScreen(el, vh); }) &&
      !(six && onScreen(six, vh)) &&
      !(cookies && window.innerWidth < 1240);
    if (shownAt === null && on) shownAt = y;
    pill.classList.toggle('is-on', on);
    pill.classList.toggle('is-small', shownAt !== null && y > shownAt + vh * 0.7);
  }
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  pill.querySelector('.pill__x').addEventListener('click', function () {
    closed = true;
    pill.classList.remove('is-on');
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  // The cookie notice comes and goes without a scroll.
  document.addEventListener('click', function () { setTimeout(kick, 700); });
  kick();
})();
