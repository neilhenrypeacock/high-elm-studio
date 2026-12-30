/* High Elm Studio — work.
   The pieces themselves are in /work/index.html, so the page is complete the
   moment it arrives (30 Dec 2026; they used to be drawn by this script, which
   made the page jump). This file fades in the stills, opens the player and
   runs the Show more button. */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const library = $('#library');
  if (!library) return;

  // poster.js draws the constellation that sits behind each still while it
  // loads. Without it the frame is simply empty until then.
  $$('.piece', library).forEach((el) => {
    const img = $('.poster img', el);
    const ph = $('.poster__ph', el);
    const shown = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) shown();
    else {
      if (ph && window.HES && window.HES.posterCover) ph.innerHTML = window.HES.posterCover(img.getAttribute('src').split('/').pop());
      img.addEventListener('load', shown);
    }
    const { ig, vimeo, yt, title } = el.dataset;
    if (ig || vimeo || yt) el.addEventListener('click', () => openPlayer({ ig, vimeo, yt }, title));
  });

  /* --- Show more --------------------------------------------------------- */
  const more = $('#work-more');
  if (more) {
    const waiting = $$('.group__grid--more, .group--more');
    const label = more.textContent;
    more.addEventListener('click', () => {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show less' : label;
      waiting.forEach((g) => { g.hidden = !open; });
      if (!open) library.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ======================================================================
     REEL PLAYER
     ====================================================================== */

  const reel = $('#reel');
  const reelFrame = $('#reel-frame');
  const reelClose = $('#reel-close');
  const hasReel = !!(reel && reelFrame && reelClose);
  let lastFocus = null;

  function frameFor(player, title) {
    if (player.ig) return ['9 / 16', '<iframe src="https://www.instagram.com/reel/' + esc(player.ig) + '/embed/" title="' + esc(title) + '" allow="autoplay; encrypted-media"></iframe>'];
    if (player.yt) return ['16 / 9', '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(player.yt) + '?autoplay=1&rel=0&modestbranding=1" title="' + esc(title) + '" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>'];
    return ['16 / 9', '<iframe src="https://player.vimeo.com/video/' + esc(player.vimeo) + '?autoplay=1&dnt=1&title=0&byline=0&portrait=0" title="' + esc(title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'];
  }

  function openPlayer(player, title) {
    if (!hasReel) return;
    lastFocus = document.activeElement;
    const [ratio, html] = frameFor(player, title);
    const portrait = ratio === '9 / 16';
    // Portrait reels are sized off the viewport height, films off its width.
    reelFrame.style.aspectRatio = ratio;
    reelFrame.style.height = portrait ? 'min(86vh, 760px)' : 'auto';
    reelFrame.style.width = portrait ? 'auto' : 'min(1200px, 100%, calc((100vh - 160px) * 16 / 9))';
    reelFrame.innerHTML = html;
    reel.setAttribute('aria-label', title);
    reel.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    reelClose.focus();
  }

  function closeReel() {
    if (!hasReel || reel.hidden) return;
    reel.hidden = true;
    reelFrame.innerHTML = '';
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (hasReel) {
    reelClose.addEventListener('click', closeReel);
    reel.addEventListener('click', (e) => { if (!e.target.closest('.reel__frame')) closeReel(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReel(); });
  }
})();
