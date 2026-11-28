/* High Elm Studio: Thinking article.
   - Blocks fade in once as they come into view ([data-reveal]).
   - Story moments ([data-moment]) play once on their own clock, never tied
     to scroll speed: the cluster draws, the squares fade in, the quote comes
     into focus, the leaf appears.
   - Highlight notes open on hover, keyboard focus and tap.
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

  root.classList.add('art-ready');
})();
