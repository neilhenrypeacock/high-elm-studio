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
  var IMG = '/assets/images/thinking/seo-for-travel-agencies/fjord-panorama-northern-norway-1800.webp';
  var IMG_SM = '/assets/images/thinking/seo-for-travel-agencies/fjord-panorama-northern-norway-640.webp';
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
    '.hcc{position:fixed;left:0;right:0;bottom:0;z-index:105;display:block;color:#FAF8F4;background:#0C1520 center 60%/cover no-repeat;font-family:"Plus Jakarta Sans","Helvetica Neue",sans-serif;font-weight:300;-webkit-font-smoothing:antialiased;border-top:1px solid rgba(250,248,244,.12);opacity:0;transform:translateY(100%);transition:opacity 1.2s cubic-bezier(.16,1,.3,1),transform 1.4s cubic-bezier(.16,1,.3,1);visibility:hidden}' +
    '.hcc::before{content:"";position:absolute;inset:0;background:rgba(12,21,32,.78)}' +
    '.hcc.is-in{opacity:1;transform:none;visibility:visible}' +
    '.hcc.is-out{opacity:0;transform:translateY(100%);transition-duration:.7s}' +
    '.hcc__in{position:relative;box-sizing:border-box;max-width:1280px;margin:0 auto;min-height:max(200px,24vh);padding:40px 40px;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.3fr) auto;gap:24px 56px;align-items:center}' +
    '.hcc__kick{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:11px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#8BBDC9}' +
    '.hcc__kick i{display:block;width:22px;height:1px;background:#8BBDC9}' +
    '.hcc h2{margin:0;font-family:"Tenor Sans","Helvetica Neue",sans-serif;font-weight:400;font-size:clamp(22px,1.9vw,28px);line-height:1.15;letter-spacing:-.01em;color:#FAF8F4;text-wrap:balance}' +
    '.hcc p.hcc__txt{margin:0;font-size:14px;line-height:1.75;color:#C9CDD2;text-wrap:pretty}' +
    '.hcc__more{display:inline-block;margin-top:8px;font-size:12px;color:#A9B0B8;text-decoration:underline;text-underline-offset:3px}' +
    '.hcc__more:hover{color:#FAF8F4}' +
    '.hcc__btns{display:flex;gap:10px}' +
    '.hcc button{height:48px;min-width:168px;padding:0 22px;border-radius:2px;border:1px solid rgba(250,248,244,.55);background:transparent;color:#FAF8F4;font:500 13px/1 "Plus Jakarta Sans","Helvetica Neue",sans-serif;letter-spacing:.02em;cursor:pointer;transition:background .3s ease,color .3s ease,border-color .3s ease}' +
    '.hcc button:hover{background:#FAF8F4;color:#0C1520;border-color:#FAF8F4}' +
    '.hcc button:focus-visible,.hcc a:focus-visible{outline:2px solid #8BBDC9;outline-offset:3px}' +
    '@media (max-width:1100px){.hcc__in{grid-template-columns:minmax(0,1fr) auto;gap:16px 40px}.hcc__copy{grid-column:1/-1;grid-row:2}.hcc__btns{grid-row:1;grid-column:2;flex-direction:column}}' +
    '@media (max-width:700px){.hcc__in{display:flex;flex-direction:column;min-height:52vh;justify-content:center;padding:30px 24px calc(44px + env(safe-area-inset-bottom))}.hcc__kick{margin-bottom:14px}.hcc h2{font-size:25px;margin-bottom:14px}.hcc p.hcc__txt{font-size:15px}.hcc__btns{order:3;display:grid;grid-template-columns:1fr 1fr;margin-top:24px}.hcc button{min-width:0;height:54px;font-size:14px}.hcc__copy{display:contents}.hcc__more{order:4;margin-top:18px;align-self:center}}' +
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
    banner.style.backgroundImage = 'url(' + (small ? IMG_SM : IMG) + ')';
    banner.innerHTML =
      '<div class="hcc__in">' +
        '<div><p class="hcc__kick"><i></i>Cookies</p>' +
        '<h2>We couldn&rsquo;t market you if we couldn&rsquo;t market us.</h2></div>' +
        '<div class="hcc__copy"><p class="hcc__txt">With your OK, Google Analytics shows us which pages are read and how people find us. We see totals and trends, never your name, and nothing is used for advertising. Say no and the site works just the same.</p>' +
        '<a class="hcc__more" href="/legal/#cookies">How we use cookies</a></div>' +
        '<div class="hcc__btns"><button type="button" data-c="yes">Accept analytics</button><button type="button" data-c="no">No thanks</button></div>' +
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
