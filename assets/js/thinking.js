/* High Elm Studio — Thinking page.
   Plays the Norway film on a silent loop behind the hero, like the home page.

   To switch the film on: add the trimmed loops to /assets/video
   (norway.mp4 at 1920 wide, norway-720.mp4 for phones; same export recipe as
   /assets/video/README.md) and set data-film="norway" on .tk-hero in
   /thinking/index.html. Until then, and for anyone who turns motion off,
   the three stills keep fading in CSS and this script does nothing. */
(function () {
  const hero = document.querySelector('.tk-hero');
  if (!hero) return;
  const name = hero.getAttribute('data-film');
  if (!name || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const media = hero.querySelector('.tk-hero__media');
  const shade = hero.querySelector('.tk-hero__shade');
  const small = matchMedia('(max-width: 900px)').matches;

  const video = document.createElement('video');
  video.className = 'tk-hero__video';
  ['muted', 'autoplay', 'loop', 'playsinline'].forEach((a) => video.setAttribute(a, ''));
  video.muted = true;
  video.preload = 'auto';
  video.tabIndex = -1;
  video.setAttribute('aria-hidden', 'true');
  video.poster = '/assets/posters/norway.jpg';

  const source = document.createElement('source');
  source.src = '/assets/video/' + name + (small ? '-720' : '') + '.mp4';
  source.type = 'video/mp4';
  video.appendChild(source);

  // Fade the film in over the stills once it is really playing.
  const reveal = () => video.classList.add('is-loaded');
  video.addEventListener('playing', reveal);
  // A missing file or a refused play: remove it and leave the stills.
  const giveUp = () => video.remove();
  source.addEventListener('error', giveUp);
  video.addEventListener('error', giveUp);

  media.insertBefore(video, shade);
  const p = video.play();
  if (p && p.catch) p.catch(giveUp);

  // Pause when the hero is off screen, to save battery and data.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (!video.isConnected) return;
      if (e.isIntersecting) video.play().catch(() => {}); else video.pause();
    }).observe(hero);
  }
})();
