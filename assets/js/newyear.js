/* Новогоднее оформление: снегопад, сугробики на пунктах меню и колпак на логотипе.
   Само выключается после 14 января 2027 — удалять ничего не нужно. */
(function () {
  if (Date.now() > new Date('2027-01-15T00:00:00+03:00').getTime()) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Сугробик: неровная белая шапка с голубоватой тенью снизу
  var drift = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 12" preserveAspectRatio="none">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe8f2"/></linearGradient></defs>' +
    '<path d="M1 12C1 7 4 6 7 6c1-3 5-5 9-3 2-3 7-3 9 0 3-2 7-2 9 1 2-2 6-2 8 0 3-1 6 0 7 3 3 0 7 1 9 5z" fill="url(#g)"/>' +
    '<circle cx="14" cy="5" r="1" fill="#fff"/><circle cx="38" cy="5" r=".8" fill="#fff"/></svg>');

  // Колпак Деда Мороза
  var hat = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 56">' +
    '<defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".55" stop-color="#d81f2a"/><stop offset="1" stop-color="#9e1019"/></linearGradient>' +
    '<radialGradient id="w" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9e4ec"/></radialGradient></defs>' +
    '<path d="M8 44C10 26 20 10 36 6c8-2 16 2 18 10 1 5-2 9-4 12-2-5-6-8-10-7-6 1-8 10-8 23z" fill="url(#r)"/>' +
    '<path d="M36 6c8-2 16 2 18 10-4-5-10-7-16-4z" fill="#ff8080" opacity=".45"/>' +
    '<circle cx="51" cy="31" r="7" fill="url(#w)"/>' +
    '<rect x="3" y="40" width="40" height="13" rx="6.5" fill="url(#w)"/>' +
    '<circle cx="9" cy="44" r="1.3" fill="#c9d6e0"/><circle cx="20" cy="48" r="1.3" fill="#c9d6e0"/><circle cx="31" cy="44" r="1.3" fill="#c9d6e0"/><circle cx="38" cy="49" r="1.1" fill="#c9d6e0"/>' +
    '</svg>');

  var css = document.createElement('style');
  css.textContent =
    '.ny-snow{position:fixed;inset:0;pointer-events:none;z-index:60}' +
    '.ny-drift{position:relative}' +
    '.ny-drift::before{content:"";position:absolute;left:-4px;right:-4px;top:-4px;height:8px;pointer-events:none;' +
      'background:url("' + drift + '") bottom/100% 100% no-repeat;filter:drop-shadow(0 1px 1px rgba(0,0,0,.25))}' +
    '.ny-btn-drift::before{left:12px;right:12px;top:-6px;height:9px}' +
    '.ny-logo{position:relative;display:inline-block;line-height:0;flex-shrink:0}' +
    '.ny-logo::after{content:"";position:absolute;width:40px;height:35px;left:12px;top:-21px;pointer-events:none;' +
      'background:url("' + hat + '") center/contain no-repeat;transform:rotate(18deg);filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}';
  document.head.appendChild(css);

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    // Колпак на логотип в шапке
    var logo = document.querySelector('header img[src*="logo.png"]');
    if (logo && !logo.parentNode.classList.contains('ny-logo')) {
      var w = document.createElement('span');
      w.className = 'ny-logo';
      logo.parentNode.insertBefore(w, logo);
      w.appendChild(logo);
    }
    // Сугробики на пунктах меню и кнопке записи
    document.querySelectorAll('header nav a, header .main-nav a').forEach(function (a) {
      if (a.closest('#mobile-menu')) return;
      a.classList.add('ny-drift');
    });
    document.querySelectorAll('header .btn-primary, header a[href$="#signup"]').forEach(function (b) {
      if (b.closest('#mobile-menu')) return;
      b.classList.add('ny-drift', 'ny-btn-drift');
    });

    if (reduce) return;

    // Снегопад
    var c = document.createElement('canvas');
    c.className = 'ny-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
    function size() {
      W = innerWidth; H = innerHeight;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);
    var N = W < 700 ? 28 : 55;
    function make(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 1 + Math.random() * 2.6,
               s: 0.35 + Math.random() * 0.9, w: Math.random() * 6.28, a: 0.45 + Math.random() * 0.5 };
    }
    for (var i = 0; i < N; i++) flakes.push(make(true));
    var run = true;
    document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) tick(); });
    function tick() {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s; f.w += 0.012; f.x += Math.sin(f.w) * 0.4;
        if (f.y > H + 5) flakes[i] = make(false);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  });
})();
