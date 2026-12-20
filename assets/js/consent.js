/* High Elm Studio: cookie consent and Google Analytics.
   Nothing from Google loads until a visitor says yes.
   The choice is kept for 12 months, then we ask again.
   Change it any time from /legal/#cookies (window.hesCookies.open()). */
(function () {
  if (window.hesCookies) return;

  var GA_ID = 'G-F8HWGGJX59';
  var KEY = 'hes_consent';
  var YEAR = 365 * 24 * 60 * 60 * 1000;
  var LIVE = /(^|\.)highelmstudio\.com$/.test(location.hostname);
  var gaLoaded = false;
  var queue = [];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.c === 'yes' || v.c === 'no') && Date.now() - v.t < YEAR) return v.c;
    } catch (e) {}
    return null;
  }
  function save(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  function loadGA() {
    if (gaLoaded || !LIVE || GA_ID.indexOf('XXXX') > -1) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    queue.forEach(function (q) { gtag('event', q[0], q[1]); });
    queue = [];
  }

  function clearGA() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) {
        ['', '; domain=.highelmstudio.com', '; domain=highelmstudio.com'].forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  /* Events: the same data-umami-event links Umami counts are also sent to Google Analytics. */
  function track(name, params) {
    var key = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
    if (gaLoaded) gtag('event', key, params || {});
    else if (read() === 'yes') queue.push([key, params || {}]);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-umami-event],[data-track]');
    if (el) track(el.getAttribute('data-track') || el.getAttribute('data-umami-event'), { page: location.pathname });
  }, true);

  var CSS = '' +
    '.hcc{position:fixed;left:16px;bottom:16px;z-index:105;max-width:min(560px,calc(100vw - 32px));box-sizing:border-box;color:#FAF8F4;background:rgba(12,21,32,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(250,248,244,.14);border-radius:999px;font-family:"Plus Jakarta Sans","Helvetica Neue",sans-serif;font-weight:300;-webkit-font-smoothing:antialiased;box-shadow:0 10px 30px rgba(12,21,32,.18);opacity:0;transform:translateY(12px);transition:opacity 1s cubic-bezier(.16,1,.3,1),transform 1s cubic-bezier(.16,1,.3,1);visibility:hidden}' +
    '.hcc.is-in{opacity:1;transform:none;visibility:visible}' +
    '.hcc.is-out{opacity:0;transform:translateY(12px);transition-duration:.5s}' +
    '.hcc__in{display:flex;align-items:center;gap:6px 14px;padding:8px 8px 8px 20px}' +
    '.hcc__txt{margin:0;font-size:13px;line-height:1.45;color:#C9CDD2}' +
    '.hcc__txt a{color:#FAF8F4;text-decoration:underline;text-underline-offset:3px}' +
    '.hcc__btns{display:flex;gap:6px;flex-shrink:0}' +
    '.hcc button{height:36px;padding:0 16px;border-radius:999px;border:1px solid rgba(250,248,244,.4);background:transparent;color:#FAF8F4;font:500 12.5px/1 "Plus Jakarta Sans","Helvetica Neue",sans-serif;letter-spacing:.01em;cursor:pointer;transition:background .3s ease,color .3s ease,border-color .3s ease}' +
    '.hcc button[data-c="yes"]{background:#FAF8F4;color:#0C1520;border-color:#FAF8F4}' +
    '.hcc button:hover{background:#A8C8BA;color:#0C1520;border-color:#A8C8BA}' +
    '.hcc button:focus-visible,.hcc a:focus-visible{outline:2px solid #A8C8BA;outline-offset:3px}' +
    '@media (max-width:560px){.hcc{left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:none;border-radius:22px}.hcc__in{flex-wrap:wrap;padding:14px 14px 14px 18px}.hcc__btns{width:100%}.hcc button{flex:1;height:42px}}' +
    '@media (prefers-reduced-motion:reduce){.hcc,.hcc.is-out{transition:opacity .3s ease;transform:none}}';

  var banner;
  function build() {
    if (banner) return banner;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    banner = document.createElement('section');
    banner.className = 'hcc';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML =
      '<div class="hcc__in">' +
        '<p class="hcc__txt">May we count visits with Google Analytics? Never your name, never ads. <a href="/legal/#cookies">More</a></p>' +
        '<div class="hcc__btns"><button type="button" data-c="yes">Yes</button><button type="button" data-c="no">No thanks</button></div>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]');
      if (!b) return;
      choose(b.getAttribute('data-c'));
    });
    document.body.appendChild(banner);
    return banner;
  }

  function show(delay) {
    var b = build();
    b.classList.remove('is-out');
    setTimeout(function () { b.classList.add('is-in'); }, delay || 0);
  }
  function hide() {
    if (!banner) return;
    banner.classList.add('is-out');
    banner.classList.remove('is-in');
  }

  function choose(c) {
    save(c);
    if (c === 'yes') loadGA();
    else { clearGA(); if (gaLoaded) location.reload(); }
    hide();
  }

  window.hesCookies = {
    open: function () { show(0); },
    choice: read,
    track: track
  };

  function init() {
    var c = read();
    if (c === 'yes') loadGA();
    else if (c === null) show(1400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
