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
  var IMG = '/assets/images/thinking/seo-for-travel-agencies/yacht-golden-hour-cape-town-oct-2026-1280.webp';
  var IMG_SM = '/assets/images/thinking/seo-for-travel-agencies/yacht-golden-hour-cape-town-oct-2026-640.webp';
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

  /* Events: works with the existing data-umami-event links and umami.track() calls. */
  function track(name, params) {
    var key = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
    if (gaLoaded) gtag('event', key, params || {});
    else if (read() === 'yes') queue.push([key, params || {}]);
  }
  window.umami = window.umami || { track: track };
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-umami-event],[data-track]');
    if (el) track(el.getAttribute('data-track') || el.getAttribute('data-umami-event'), { page: location.pathname });
  }, true);

  var CSS = '' +
    '.hcc{position:fixed;left:32px;bottom:32px;z-index:105;width:min(480px,calc(100vw - 64px));border-radius:2px;overflow:hidden;background:#0C1520;color:#FAF8F4;font-family:"Plus Jakarta Sans","Helvetica Neue",sans-serif;font-weight:300;-webkit-font-smoothing:antialiased;box-shadow:0 30px 80px -20px rgba(12,21,32,.55);opacity:0;transform:translateY(24px);transition:opacity 1.2s cubic-bezier(.16,1,.3,1),transform 1.4s cubic-bezier(.16,1,.3,1);visibility:hidden}' +
    '.hcc.is-in{opacity:1;transform:none;visibility:visible}' +
    '.hcc.is-out{opacity:0;transform:translateY(16px);transition-duration:.6s}' +
    '.hcc__img{position:relative;height:200px;background:#1A2633 center/cover no-repeat}' +
    '.hcc__img::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,21,32,0) 40%,rgba(12,21,32,.9) 100%)}' +
    '.hcc__cap{position:absolute;right:16px;bottom:12px;z-index:1;font-size:11px;letter-spacing:.04em;color:#C9CDD2}' +
    '.hcc__body{padding:28px 32px 30px}' +
    '.hcc__kick{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#8BBDC9}' +
    '.hcc__kick i{display:block;width:22px;height:1px;background:#8BBDC9}' +
    '.hcc h2{margin:0 0 14px;font-family:"Tenor Sans","Helvetica Neue",sans-serif;font-weight:400;font-size:26px;line-height:1.15;letter-spacing:-.01em;color:#FAF8F4;text-wrap:balance}' +
    '.hcc p{margin:0 0 22px;font-size:14px;line-height:1.75;color:#C9CDD2;text-wrap:pretty}' +
    '.hcc__btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.hcc button{height:46px;border-radius:2px;border:1px solid rgba(250,248,244,.5);background:transparent;color:#FAF8F4;font:500 13px/1 "Plus Jakarta Sans","Helvetica Neue",sans-serif;letter-spacing:.02em;cursor:pointer;transition:background .3s ease,color .3s ease,border-color .3s ease}' +
    '.hcc button:hover{background:#FAF8F4;color:#0C1520;border-color:#FAF8F4}' +
    '.hcc button:focus-visible,.hcc a:focus-visible{outline:2px solid #8BBDC9;outline-offset:3px}' +
    '.hcc__more{display:inline-block;margin-top:16px;font-size:12px;color:#A9B0B8;text-decoration:underline;text-underline-offset:3px}' +
    '.hcc__more:hover{color:#FAF8F4}' +
    '@media (max-width:600px){.hcc{left:12px;right:12px;bottom:12px;width:auto}.hcc__img{height:132px}.hcc__body{padding:22px 22px 24px}.hcc h2{font-size:22px}}' +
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
    var small = window.matchMedia('(max-width:600px)').matches;
    banner.innerHTML =
      '<div class="hcc__img" style="background-image:url(' + (small ? IMG_SM : IMG) + ')" role="img" aria-label="A motor yacht at golden hour off Cape Town, South Africa">' +
        '<span class="hcc__cap">Golden hour · Cape Town, South Africa · October 2026</span></div>' +
      '<div class="hcc__body">' +
        '<p class="hcc__kick"><i></i>Cookies</p>' +
        '<h2>We couldn&rsquo;t market you if we couldn&rsquo;t market us.</h2>' +
        '<p>With your OK, Google Analytics shows us which pages are read and how people find us. We see totals and trends, never your name, and nothing is used for advertising. Say no and the site works just the same.</p>' +
        '<div class="hcc__btns"><button type="button" data-c="yes">Accept analytics</button><button type="button" data-c="no">No thanks</button></div>' +
        '<a class="hcc__more" href="/legal/#cookies">How we use cookies</a>' +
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
