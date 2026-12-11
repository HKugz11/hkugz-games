// HKugz Games on iPhone and iPad. Does nothing on other devices (add ?phone=1 to a page to try it on a computer).
// On game pages (data-mode="game"): no pinch or double-tap zoom, no long-press pop-ups, no page bouncing.
// Everywhere: opening from the Home Screen runs full screen, and Safari visitors get a small tip about that.
(function () {
  var q = location.search.match(/[?&]phone=([01])/);
  var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!(q ? q[1] === '1' : ios)) return;

  var me = document.currentScript, game = !!me && me.getAttribute('data-mode') === 'game';
  var root = me ? me.src.replace(/assets\/phone\.js.*$/, '') : './';
  var standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var head = document.head || document.documentElement;

  function meta(name, content) {
    if (document.querySelector('meta[name="' + name + '"]')) return;
    var m = document.createElement('meta'); m.name = name; m.content = content; head.appendChild(m);
  }
  meta('apple-mobile-web-app-capable', 'yes');
  meta('mobile-web-app-capable', 'yes');
  meta('apple-mobile-web-app-status-bar-style', 'black');
  meta('apple-mobile-web-app-title', 'HKugz Games');
  if (!document.querySelector('link[rel="apple-touch-icon"]')) {
    var icon = document.createElement('link'); icon.rel = 'apple-touch-icon'; icon.href = root + 'assets/apple-touch-icon.png'; head.appendChild(icon);
  }

  var css = document.createElement('style');
  css.textContent =
    'html{-webkit-text-size-adjust:100%;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    'input,select,textarea{font-size:16px!important}' +            // smaller text makes Safari zoom in when you tap a box
    (game ? 'html,body{overscroll-behavior:none}' +
      'body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
      'input,textarea{-webkit-user-select:text;user-select:text}' : '') +
    '.hk-tip{position:fixed;z-index:2147483000;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));max-width:430px;margin:0 auto;display:flex;gap:10px;align-items:center;padding:11px 12px 11px 15px;border-radius:16px;background:#fff;color:#14202e;border:3px solid #d6202c;box-shadow:0 8px 24px rgba(0,0,0,.35);font:600 14px/1.35 -apple-system,system-ui,sans-serif;text-align:left}' +
    '.hk-tip b{color:#d6202c}.hk-tip button{flex:none;margin:0 0 0 auto!important;padding:0!important;width:34px!important;min-width:0!important;height:34px;border:0!important;border-radius:50%!important;background:#eef1f5!important;box-shadow:none!important;text-shadow:none!important;color:#14202e!important;font:700 18px/1 system-ui!important;cursor:pointer}' +
    '.hk-home{position:fixed;z-index:2147482000;left:8px;top:8px;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;text-decoration:none;font:700 20px/1 system-ui}';
  head.appendChild(css);

  if (game) {
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
      document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
    });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    if (standalone) {   // no Safari back button when opened from the Home Screen
      if (game && !document.querySelector('a[href^="../../"]')) {
        var a = document.createElement('a'); a.className = 'hk-home'; a.href = root; a.textContent = '‹'; a.setAttribute('aria-label', 'All games'); document.body.appendChild(a);
      }
      return;
    }
    var seen = 0;
    try { seen = +localStorage.getItem('hk-phone-tip') || 0; } catch (e) {}
    if (seen >= 3) return;
    var tip = document.createElement('div'); tip.className = 'hk-tip'; tip.setAttribute('role', 'status');
    tip.innerHTML = '<span>Want <b>full screen</b>? In Safari tap <b>Share</b>, then <b>Add to Home Screen</b>. To bring your scores, copy them on the Save codes page.</span>';
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Close');
    function save(n) { try { localStorage.setItem('hk-phone-tip', n); } catch (e) {} }
    x.addEventListener('click', function () { save(3); tip.remove(); });
    tip.appendChild(x); document.body.appendChild(tip); save(seen + 1);
    setTimeout(function () { tip.remove(); }, 12000);
  });
})();
