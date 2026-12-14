/* Новогоднее оформление «Ягуара»: снегопад, колпак на логотипе,
   сани Деда Мороза с оленями, пряничные человечки сбоку и ноги Деда Мороза в сугробе.
   Само выключается после 14 января 2027 — удалять ничего не нужно. */
(function () {
  if (Date.now() > new Date('2027-01-15T00:00:00+03:00').getTime()) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function uri(svg) { return 'data:image/svg+xml,' + encodeURIComponent(svg); }

  /* ---------- Картинки ---------- */

  var HAT = uri(
    '<svg xmlns="' + NS + '" viewBox="0 0 100 86">' +
    '<defs>' +
    '<linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0353d"/><stop offset=".5" stop-color="#c8121c"/><stop offset="1" stop-color="#7d0a10"/></linearGradient>' +
    '<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b40f18"/><stop offset="1" stop-color="#6e070c"/></linearGradient>' +
    '<radialGradient id="w" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1f3f5"/><stop offset="1" stop-color="#c7ced6"/></radialGradient>' +
    '<filter id="f" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>' +
    '<filter id="s" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-color="#000" flood-opacity=".35"/></filter>' +
    '</defs>' +
    '<g filter="url(#s)">' +
    '<path d="M60 16C76 16 88 30 89 48c1 8-1 15-3 21l-6-1c1-6 1-12-1-18-2-8-7-15-15-19z" fill="url(#t)"/>' +
    '<path d="M12 60C13 38 24 19 42 13c10-3 20-3 26 1 5 4 6 10 2 15-2-2-5-3-8-2 3 8 6 17 8 29z" fill="url(#r)"/>' +
    '<path d="M42 13c13-4 26-2 32 6-8-3-18-4-28 0-10 4-17 12-21 22 2-13 8-24 17-28z" fill="#ff6b6b" opacity=".35"/>' +
    '<path d="M52 22c6 8 10 20 12 34-6-10-9-22-12-34z" fill="#7d0a10" opacity=".35"/>' +
    '<g filter="url(#f)"><circle cx="85" cy="71" r="9.5" fill="url(#w)"/>' +
    '<rect x="5" y="52" width="74" height="21" rx="10.5" fill="url(#w)"/></g>' +
    '</g></svg>');

  // Олень в прыжке (смотрит вправо). Ноги отдельными группами — они скачут.
  function deer(x, y, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(.92)">' +
      '<g class="ny-deer" style="animation-delay:' + delay + 's">' +
        '<g class="ny-leg-b" style="animation-delay:' + delay + 's">' +
          '<path d="M36 39 L24 47 L11 47" class="ny-limb"/><path d="M40 41 L30 52 L17 55" class="ny-limb"/></g>' +
        '<g class="ny-leg-f" style="animation-delay:' + delay + 's">' +
          '<path d="M76 39 L88 46 L97 42" class="ny-limb"/><path d="M72 41 L83 51 L93 51" class="ny-limb"/></g>' +
        '<path d="M27 33C30 24 48 22 68 23c9 0 16 3 18 8 2 7-3 12-11 13-16 2-33 2-42-1-6-2-8-6-6-10z"/>' +
        '<path d="M75 28c5-7 9-12 12-16l7 2c-3 8-6 15-9 23z"/>' +
        '<path d="M86 9c4-4 10-4 14-1l9 4c2 2 0 5-3 4l-8 1c-5 1-9 0-12-3z"/>' +
        '<path d="M90 8l-6-4 5 7z"/>' +
        '<path d="M28 33c-5-3-8-6-6-8 4 1 6 4 8 6z"/>' +
        '<path d="M93 6C91-1 87-5 82-9M89 0l-6-1M87-4l2-7M96 5c2-7 4-11 8-15M99-1l5-2M101-5l-1-7" class="ny-antler"/>' +
        // точки упряжи: грудь и круп — двигаются вместе с оленем
        '<circle class="ny-anc-f" cx="76" cy="40" r=".6" fill="none"/><circle class="ny-anc-b" cx="34" cy="38" r=".6" fill="none"/>' +
      '</g></g>';
  }

  var SLEIGH =
    '<svg xmlns="' + NS + '" viewBox="0 -24 470 104" class="ny-sleigh-svg">' +
    // упряжь
    '<path d="M86 22 C120 36 146 46 222 48 M222 48 C250 50 268 50 318 48 M318 48 C346 47 362 47 414 46" class="ny-rein ny-rein-live"/>' +
    deer(150, 6, 0) + deer(246, 4, -.18) + deer(342, 2, -.36) +
    // сани
    '<path d="M10 40C8 28 14 21 24 21l6 9h62c8 0 12-4 16-10 4-4 10-2 8 4-4 12-14 22-30 24H24c-8 0-13-3-14-8z"/>' +
    '<path d="M3 58h97c12 0 20-6 20-14 0-4-4-4-4 0" class="ny-runner"/>' +
    '<path d="M30 47v11M80 47v11" class="ny-runner"/>' +
    // мешок и подарки
    '<path d="M13 25C7 11 15 1 25 2c10 0 14 12 8 23z"/>' +
    '<rect x="32" y="13" width="12" height="12" rx="1"/><rect x="37" y="5" width="9" height="9" rx="1"/>' +
    '<path d="M41 5c-3-4-6-2-4 0M42 5c3-4 6-2 4 0" class="ny-thin"/>' +
    // Дед Мороз
    '<path d="M46 31c-2-12 4-21 14-21s14 8 12 21z"/>' +
    '<circle cx="62" cy="6" r="6.2"/>' +
    '<path d="M64 7c6 2 7 8 2 13-3-4-4-8-2-13z"/>' +
    '<path d="M56 4c0-9 9-12 13-8l1 6z"/>' +
    '<path d="M58-2c-6-4-11-2-13 4" class="ny-hat-tail"/><circle cx="44.5" cy="3.5" r="3.2"/>' +
    '<path d="M66 18 L84 22" class="ny-arm"/>' +
    '<g class="ny-wave"><path d="M66 15 L76 4 L80-3" class="ny-arm"/><circle cx="80.5" cy="-4.5" r="3.6"/></g>' +
    '</svg>';

  var GINGER =
    '<svg xmlns="' + NS + '" viewBox="0 0 100 124" class="ny-ginger-svg">' +
    '<g stroke="#9b5a26" stroke-width="27" stroke-linecap="round" fill="none">' +
      '<path d="M50 46v26M50 70L32 104M50 70l18 34M50 52L20 44"/><path class="ny-g-arm" d="M50 52l28-16"/></g>' +
    '<circle cx="50" cy="26" r="21" fill="#9b5a26"/>' +
    '<g stroke="#c9813f" stroke-width="23" stroke-linecap="round" fill="none">' +
      '<path d="M50 46v26M50 70L32 104M50 70l18 34M50 52L20 44"/><path class="ny-g-arm" d="M50 52l28-16"/></g>' +
    '<circle cx="50" cy="26" r="19" fill="#c9813f"/>' +
    '<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M42 33c5 4 11 4 16 0"/>' +
      '<path d="M15 39l3 5 3-5 3 5"/><path class="ny-g-arm" d="M76 31l3 5 4-3 1 6"/>' +
      '<path d="M24 101l3 5 3-5 3 5M64 102l3 5 3-5 3 5"/></g>' +
    '<circle cx="43" cy="23" r="2.6" fill="#fff"/><circle cx="57" cy="23" r="2.6" fill="#fff"/>' +
    '<path d="M44 45l6 3 6-3v6l-6-3-6 3z" fill="#fff"/>' +
    '<circle cx="50" cy="58" r="3" fill="#2f9e5b"/><circle cx="50" cy="68" r="3" fill="#d6303a"/>' +
    '</svg>';

  // Ноги Деда Мороза торчат из сугроба
  function leg(x, cls, flip) {
    return '<g transform="translate(' + x + ' 66)"><g class="' + cls + '">' +
      '<path d="M-9 4 L-8-30 Q0-37 8-30 L9 4z" fill="url(#ny-red)"/>' +
      '<rect x="-10" y="-40" width="20" height="10" rx="5" fill="#f3f7fa"/>' +
      '<g transform="scale(' + flip + ' 1)"><path d="M-8-40 L-9-54 Q-7-61 1-61 L11-59 Q16-57 14-52 L8-48 L8-40z" fill="#15171a"/>' +
      '<path d="M-6-56 Q-2-60 4-59" stroke="#5b6168" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    '</g></g>';
  }
  var LEGS =
    '<svg xmlns="' + NS + '" viewBox="0 0 120 92" class="ny-legs-svg">' +
    '<defs><linearGradient id="ny-red" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3141f"/><stop offset=".5" stop-color="#e2303a"/><stop offset="1" stop-color="#a5121c"/></linearGradient>' +
    '<linearGradient id="ny-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfdfeb"/></linearGradient></defs>' +
    leg(47, 'ny-kick-a', -1) + leg(73, 'ny-kick-b', 1) +
    '<path d="M2 92C4 78 14 70 26 71c4-8 14-12 23-8 6-6 18-6 24 0 9-4 19 0 22 8 12-1 21 7 23 21z" fill="url(#ny-snow)"/>' +
    '<path d="M30 78c6-3 12-3 16 0M70 76c6-2 11-1 15 2" stroke="#b9cddb" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<circle class="ny-puff ny-p1" cx="40" cy="64" r="2.2" fill="#fff"/><circle class="ny-puff ny-p2" cx="82" cy="62" r="1.8" fill="#fff"/><circle class="ny-puff ny-p3" cx="60" cy="60" r="1.6" fill="#fff"/>' +
    '</svg>';

  /* ---------- Стили ---------- */

  var css = document.createElement('style');
  css.textContent =
    '.ny-snow{position:fixed;inset:0;pointer-events:none;z-index:60}' +
    '.ny-logo{position:relative;display:inline-block;line-height:0;flex-shrink:0}' +
    '.ny-logo::after{content:"";position:absolute;width:46px;height:40px;left:8px;top:-24px;pointer-events:none;' +
      'background:url("' + HAT + '") center/contain no-repeat;transform:rotate(18deg);filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}' +
    // сани
    '.ny-sleigh{position:fixed;left:0;top:0;width:520px;pointer-events:none;z-index:61;will-change:transform;display:none}' +
    '.ny-sleigh-svg{display:block;width:100%;height:auto;overflow:visible;fill:#03101a;' +
      'filter:drop-shadow(0 0 1.5px rgba(160,225,240,.9)) drop-shadow(0 0 10px rgba(79,198,221,.45))}' +
    '.ny-limb{fill:none;stroke:#03101a;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round}' +
    '.ny-antler{fill:none;stroke:#03101a;stroke-width:2.2;stroke-linecap:round}' +
    '.ny-rein{fill:none;stroke:#03101a;stroke-width:1.6}' +
    '.ny-runner{fill:none;stroke:#03101a;stroke-width:3.4;stroke-linecap:round}' +
    '.ny-thin{fill:none;stroke:#03101a;stroke-width:1.6}' +
    '.ny-hat-tail{fill:none;stroke:#03101a;stroke-width:4.5;stroke-linecap:round}' +
    '.ny-arm{fill:none;stroke:#03101a;stroke-width:5;stroke-linecap:round}' +
    '.ny-deer{animation:nyBob .45s ease-in-out infinite alternate}' +
    '.ny-leg-f{transform-origin:76px 39px;animation:nyFront .45s ease-in-out infinite alternate}' +
    '.ny-leg-b{transform-origin:37px 39px;animation:nyBack .45s ease-in-out infinite alternate}' +
    '.ny-wave{transform-origin:66px 15px;animation:nyWave .5s ease-in-out infinite alternate}' +
    '@keyframes nyBob{from{transform:translateY(-2px) rotate(-3deg)}to{transform:translateY(3px) rotate(3deg)}}' +
    '@keyframes nyFront{from{transform:rotate(-28deg)}to{transform:rotate(22deg)}}' +
    '@keyframes nyBack{from{transform:rotate(24deg)}to{transform:rotate(-26deg)}}' +
    '@keyframes nyWave{from{transform:rotate(-25deg)}to{transform:rotate(20deg)}}' +
    // пряничные человечки
    '.ny-ginger{position:fixed;width:120px;pointer-events:none;z-index:59;transition:transform .7s cubic-bezier(.3,1.4,.5,1)}' +
    '.ny-ginger.right{right:0;transform:translateX(120%) rotate(-28deg);transform-origin:100% 100%}' +
    '.ny-ginger.left{left:0;transform:translateX(-120%) rotate(28deg) scaleX(-1);transform-origin:0 100%}' +
    '.ny-ginger.right.show{transform:translateX(38%) rotate(-28deg)}' +
    '.ny-ginger.left.show{transform:translateX(-38%) rotate(28deg) scaleX(-1)}' +
    '.ny-ginger-svg{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}' +
    '.ny-ginger.show .ny-g-arm{transform-origin:50px 52px;animation:nyHi .35s ease-in-out .5s 6 alternate}' +
    '@keyframes nyHi{from{transform:rotate(0)}to{transform:rotate(-24deg)}}' +
    // ноги в сугробе
    '.ny-legs{position:absolute;left:50%;bottom:calc(100% - 3px);width:36px;margin-left:-18px;pointer-events:none;z-index:3;display:block}' +
    '.ny-legs-svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}' +
    '.ny-kick-a{animation:nyKickA 1.6s ease-in-out infinite}' +
    '.ny-kick-b{animation:nyKickB 1.6s ease-in-out infinite}' +
    '@keyframes nyKickA{0%,100%{transform:rotate(-14deg)}25%{transform:rotate(-30deg)}50%{transform:rotate(-8deg)}70%{transform:rotate(-22deg)}}' +
    '@keyframes nyKickB{0%,100%{transform:rotate(12deg)}20%{transform:rotate(4deg)}45%{transform:rotate(30deg)}75%{transform:rotate(10deg)}}' +
    '.ny-puff{opacity:0;animation:nyPuff 1.6s ease-out infinite}' +
    '.ny-p2{animation-delay:.7s}.ny-p3{animation-delay:1.1s}' +
    '@keyframes nyPuff{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}100%{opacity:0;transform:translate(0,-22px)}}' +
    '.ny-p1{--dx:-8px}' +
    '@media (max-width:700px){.ny-sleigh{width:300px}.ny-ginger{width:80px}}';
  document.head.appendChild(css);

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    /* Колпак на логотип */
    var logo = document.querySelector('header img[src*="logo.png"]');
    if (logo && !logo.parentNode.classList.contains('ny-logo')) {
      var w = document.createElement('span');
      w.className = 'ny-logo';
      logo.parentNode.insertBefore(w, logo);
      w.appendChild(logo);
    }
    /* Ноги Деда Мороза в сугробе над пунктом «Блог» в меню */
    document.querySelectorAll('header a[href="blog/"], header a[href="/blog/"]').forEach(function (a) {
      if (a.closest('#mobile-menu')) return;
      a.style.position = 'relative';
      var legs = document.createElement('span');
      legs.className = 'ny-legs';
      legs.setAttribute('aria-hidden', 'true');
      legs.innerHTML = LEGS;
      a.appendChild(legs);
    });

    if (reduce) return;

    /* ---------- Снегопад ---------- */
    var c = document.createElement('canvas');
    c.className = 'ny-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var flakes = [];
    function size() {
      W = innerWidth; H = innerHeight;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size(); addEventListener('resize', size);
    function make(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: 1 + Math.random() * 2.6,
               s: 0.35 + Math.random() * 0.9, w: Math.random() * 6.28, a: 0.45 + Math.random() * 0.5, vx: 0, vy: 0 };
    }
    for (var i = 0, N = W < 700 ? 28 : 55; i < N; i++) flakes.push(make(true));

    /* ---------- Сани ---------- */
    var sl = document.createElement('div');
    sl.className = 'ny-sleigh';
    sl.setAttribute('aria-hidden', 'true');
    sl.innerHTML = SLEIGH;
    document.body.appendChild(sl);
    var flight = null; // {t0, dur, y0}
    // Поводья пересчитываются каждый кадр по реальному положению оленей
    var svgEl = sl.querySelector('svg'), rein = sl.querySelector('.ny-rein-live');
    var ancF = sl.querySelectorAll('.ny-anc-f'), ancB = sl.querySelectorAll('.ny-anc-b');
    function local(el, inv) {
      var r = el.getBoundingClientRect(), pt = svgEl.createSVGPoint();
      pt.x = r.left + r.width / 2; pt.y = r.top + r.height / 2;
      return pt.matrixTransform(inv);
    }
    function sag(a, b, k) {
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + k;
      return ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
    }
    function updateReins() {
      var m = svgEl.getScreenCTM(); if (!m) return;
      var inv = m.inverse(), hand = { x: 86, y: 22 };
      // от руки Деда Мороза к первому оленю, дальше от груди каждого оленя к крупу следующего
      var b0 = local(ancB[0], inv), f0 = local(ancF[0], inv);
      var d = 'M' + hand.x + ' ' + hand.y + sag(hand, b0, 8) + ' L' + f0.x.toFixed(1) + ' ' + f0.y.toFixed(1);
      for (var i = 1; i < ancF.length; i++) {
        var pf = local(ancF[i - 1], inv), b = local(ancB[i], inv), f = local(ancF[i], inv);
        d += ' M' + pf.x.toFixed(1) + ' ' + pf.y.toFixed(1) + sag(pf, b, 4) + ' L' + f.x.toFixed(1) + ' ' + f.y.toFixed(1);
      }
      rein.setAttribute('d', d);
    }
    function launch() {
      flight = { t0: performance.now(), dur: W < 700 ? 7000 : 10000, y0: H * (0.16 + Math.random() * 0.14) };
      sl.style.display = 'block';
      setTimeout(launch, 75000 + Math.random() * 35000);
    }
    setTimeout(launch, 6000);

    var run = true;
    document.addEventListener('visibilitychange', function () { run = !document.hidden; if (run) requestAnimationFrame(tick); });

    function tick(now) {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);

      // где сейчас сани
      var sx = -1e4, sy = -1e4, sw = 0, sh = 0;
      if (flight) {
        var p = (now - flight.t0) / flight.dur;
        if (p >= 1) { flight = null; sl.style.display = 'none'; }
        else {
          sw = sl.offsetWidth; sh = sw * 104 / 470;
          sx = -sw + p * (W + sw * 2);
          sy = flight.y0 - p * H * 0.08 + Math.sin(p * Math.PI * 2) * 14;
          var tilt = -3 + Math.cos(p * Math.PI * 2) * -2.5;
          sl.style.transform = 'translate(' + sx + 'px,' + sy + 'px) rotate(' + tilt + 'deg)';
          updateReins();
        }
      }

      // снежинки: падают, а от саней разлетаются в стороны
      var cx = sx + sw / 2, cy = sy + sh / 2, rx = sw * 0.75, ry = sh * 2.4;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (flight) {
          var dx = (f.x - cx) / rx, dy = (f.y - cy) / ry, d2 = dx * dx + dy * dy;
          if (d2 < 1) {
            var d = Math.sqrt(d2) || 0.01, push = (1 - d) * 7;
            f.vx += dx / d * push; f.vy += dy / d * push;
          }
        }
        f.vx *= 0.965; f.vy *= 0.965;
        f.y += f.s + f.vy; f.w += 0.012; f.x += Math.sin(f.w) * 0.4 + f.vx;
        if (f.y > H + 5 || f.x < -20 || f.x > W + 20) flakes[i] = make(false);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    /* ---------- Пряничные человечки выглядывают сбоку при прокрутке ---------- */
    var g = document.createElement('div');
    g.setAttribute('aria-hidden', 'true');
    g.innerHTML = GINGER;
    document.body.appendChild(g);
    var lastY = scrollY, lastPeek = 0, busy = false;
    addEventListener('scroll', function () {
      var now = Date.now();
      if (busy || now - lastPeek < 7000 || Math.abs(scrollY - lastY) < 500) return;
      busy = true; lastPeek = now; lastY = scrollY;
      var side = Math.random() < 0.5 ? 'left' : 'right';
      g.className = 'ny-ginger ' + side;
      g.style.top = (30 + Math.random() * 40) + 'vh';
      void g.offsetWidth;
      g.classList.add('show');
      setTimeout(function () { g.classList.remove('show'); setTimeout(function () { busy = false; }, 800); }, 3200);
    }, { passive: true });
  });
})();
