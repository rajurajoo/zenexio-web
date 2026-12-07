// Google tag with consent: advertising and analytics storage stay off until the visitor accepts.
(function () {
  var ID = 'GTM-KM8KLRQW', KEY = 'zx-consent';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  function state(v) {
    return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}

  gtag('consent', 'default', state(saved === 'yes' ? 'granted' : 'denied'));
  gtag('js', new Date());
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
  document.head.appendChild(s);

  // Google Analytics 4 (follows the same consent settings)
  var ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-HQJWLWM4JR';
  document.head.appendChild(ga);
  gtag('config', 'G-HQJWLWM4JR');

  // events used for conversion counting
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (a) dataLayer.push({ event: 'whatsapp_click' });
  });

  function ready() {
    // Google Ads conversion "CRM enquiry": only on the thank-you page shown after the ad form
    if (/crm-thank-you/.test(location.pathname)) gtag('event', 'conversion', { send_to: 'AW-18610608355/KyENCKn4oMQdEOOxnapF' });
    if (saved) return;
    var bar = document.createElement('div');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:100000;max-width:640px;margin:0 auto;background:#111;color:#fff;border-radius:16px;padding:16px 18px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35);display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    bar.innerHTML = '<span style="flex:1 1 280px">We use Google cookies to measure website visits and our advertising, only if you accept. <a href="/privacy" style="color:#c9ef81">Privacy Policy</a></span>';
    [['Decline', 'no', '#333', '#fff'], ['Accept', 'yes', '#c9ef81', '#000']].forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o[0];
      b.style.cssText = 'border:0;border-radius:10px;padding:9px 18px;font:600 14px system-ui,sans-serif;cursor:pointer;background:' + o[2] + ';color:' + o[3];
      b.onclick = function () {
        try { localStorage.setItem(KEY, o[1]); } catch (e) {}
        if (o[1] === 'yes') gtag('consent', 'update', state('granted'));
        bar.remove();
      };
      bar.appendChild(b);
    });
    document.body.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
