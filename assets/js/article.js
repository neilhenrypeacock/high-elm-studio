/* High Elm Studio: Thinking article.
   - Blocks fade in once as they come into view ([data-reveal]).
   - Story moments ([data-moment]) play once on their own clock, never tied
     to scroll speed: the cluster draws, the squares fade in, the quote comes
     into focus, the leaf appears.
   - Highlight notes open on hover, keyboard focus and tap.
   - Plain-words notes (button.term) do the same, placed beside the word.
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

  root.classList.add('art-ready');
})();
