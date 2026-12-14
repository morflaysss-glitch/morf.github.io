/* Новогоднее оформление: снег, снежные шапки на плашках и пролетающий Дед Мороз.
   Само выключается после 14 января 2027 — удалять ничего не нужно. */
(function () {
  if (Date.now() > new Date('2027-01-15T00:00:00+03:00').getTime()) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.textContent =
    '.ny-snow{position:fixed;inset:0;pointer-events:none;z-index:60}' +
    '.ny-cap{position:absolute;left:0;right:0;top:0;height:16px;pointer-events:none;z-index:2;' +
      'background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 120 16%27 preserveAspectRatio=%27none%27%3E%3Cpath d=%27M0 0h120v6c-6 0-7 6-13 6s-6-4-12-4-7 7-14 7-6-6-12-6-6 4-12 4-7-5-13-5-6 6-12 6-7-3-12-3-6 4-11 4-6-5-9-5V0z%27 fill=%27%23f4f8fb%27/%3E%3C/svg%3E") top/100% 100% no-repeat;' +
      'filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}' +
    '.ny-santa{position:fixed;top:12vh;left:0;width:260px;pointer-events:none;z-index:61;opacity:.95;' +
      'transform:translateX(-300px);will-change:transform}' +
    '.ny-santa.fly{animation:nySanta 11s linear forwards}' +
    '@keyframes nySanta{0%{transform:translate(-300px,40px) rotate(-4deg)}' +
      '50%{transform:translate(calc(50vw - 130px),-10px) rotate(-2deg)}' +
      '100%{transform:translate(calc(100vw + 40px),30px) rotate(-5deg)}}' +
    '@media (max-width:700px){.ny-santa{width:170px;top:9vh}.ny-cap{height:12px}}';
  document.head.appendChild(css);

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    // Снежные шапки на плашках главной и карточках блога
    var plates = document.querySelectorAll('[class*="rounded-[22px]"], .posts .card');
    plates.forEach(function (el) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      var cap = document.createElement('span');
      cap.className = 'ny-cap';
      cap.setAttribute('aria-hidden', 'true');
      el.insertBefore(cap, el.firstChild);
    });

    if (reduce) return;

    // Снег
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
    for (var i = 0; i < N; i++) flakes.push(make(true));
    function make(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 1 + Math.random() * 2.6,
               s: 0.35 + Math.random() * 0.9, w: Math.random() * 6.28, a: 0.45 + Math.random() * 0.5 };
    }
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

    // Дед Мороз на санях с оленями: первый раз через 8 секунд, дальше примерно раз в полторы минуты
    var s = document.createElement('div');
    s.className = 'ny-santa';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML =
      '<svg viewBox="0 0 260 80" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="#e9eef3">' +
        deer(178) + deer(214) +
      '</g>' +
      '<path d="M112 44 L164 40" stroke="#c9a24a" stroke-width="1.5"/>' +
      '<path d="M192 40 L200 40" stroke="#c9a24a" stroke-width="1.5"/>' +
      // сани
      '<path d="M30 52 Q32 34 52 34 L100 34 Q112 34 112 46 L112 54 Q112 60 104 60 L40 60 Q30 60 30 52Z" fill="#c62f2f"/>' +
      '<path d="M22 66 L108 66 Q124 66 126 54" stroke="#c9a24a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 60 L44 66 M96 60 L96 66" stroke="#c9a24a" stroke-width="2.5"/>' +
      // Дед Мороз
      '<path d="M66 36 Q64 18 76 16 Q88 18 86 36Z" fill="#d93636"/>' +
      '<circle cx="76" cy="14" r="6" fill="#f3d2b5"/>' +
      '<path d="M70 15 Q76 26 82 15 Q80 22 76 24 Q72 22 70 15Z" fill="#fff"/>' +
      '<path d="M69 10 Q76 0 85 8 L90 4" stroke="#d93636" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="91" cy="4" r="2.6" fill="#fff"/>' +
      // мешок с подарками
      '<path d="M40 36 Q36 22 46 20 Q56 22 54 36Z" fill="#8a5a2b"/>' +
      '</svg>';
    function deer(x) {
      return '<ellipse cx="' + x + '" cy="40" rx="15" ry="7"/>' +
        '<path d="M' + (x + 12) + ' 36 L' + (x + 18) + ' 26 L' + (x + 24) + ' 27 L' + (x + 21) + ' 33Z"/>' +
        '<path d="M' + (x + 19) + ' 26 l-2 -9 m2 9 l4 -8 m-6 2 l-4 -3 m8 1 l4 -3" stroke="#e9eef3" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (x - 10) + ' 45 l-6 10 M' + (x - 5) + ' 46 l2 11 M' + (x + 6) + ' 46 l-4 10 M' + (x + 11) + ' 44 l7 9" stroke="#e9eef3" stroke-width="2.4" stroke-linecap="round"/>';
    }
    document.body.appendChild(s);
    function fly() {
      s.classList.remove('fly'); void s.offsetWidth; s.classList.add('fly');
      setTimeout(fly, 80000 + Math.random() * 30000);
    }
    setTimeout(fly, 8000);
  });
})();
