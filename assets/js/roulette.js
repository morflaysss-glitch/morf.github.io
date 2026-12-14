/* Новогодняя рулетка подарков «Ягуара».
   Окно показывается один раз на посетителя через несколько секунд после входа.
   Посетитель оставляет телефон и возраст ребёнка, крутит колесо и получает код подарка.
   Заявка с подарком и кодом уходит туда же, куда и обычная запись (Google-таблица).
   Само выключается после 14 января 2027. */
(function () {
  if (Date.now() > new Date('2027-01-15T00:00:00+03:00').getTime()) return;

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzXRl0T0jIzmMeFy-k9hgJxwtzdCk-GmS0NgIKnrWY0cS5RijlhqVcWx5009A5vlpex/exec';
  var SHOW_AFTER = 5000;
  var KEY = 'ny-wheel-2027';

  // Подарки: короткая подпись на колесе, полное название и вес (чем больше, тем чаще выпадает)
  var PRIZES = [
    { s: 'Наклейки',          n: 'Наклейки «Ягуара»',             w: 24 },
    { s: 'Абонемент',         n: 'Абонемент на 4 занятия',        w: 0.5 },
    { s: 'Медаль',            n: 'Медаль «Ягуар»',                w: 16 },
    { s: 'Конфеты',           n: 'Коробка конфет',                w: 4 },
    { s: 'Значок',            n: 'Значок «Ягуар»',                w: 16 },
    { s: '−10% на форму',     n: 'Скидка 10% на форму «Ягуара»',  w: 11.5 },
    { s: 'Мяч',               n: 'Футбольный мяч',                w: 2 },
    { s: 'Магнитик',          n: 'Магнитик «Ягуар»',              w: 16 },
    { s: 'Тайный подарок',    n: 'Тайный подарок от «Ягуара»',    w: 6 },
    { s: 'Тренировка 0 ₽',    n: 'Бесплатная тренировка',         w: 3.5 },
    { s: 'Золотой абонемент', n: 'Золотой абонемент «Ягуара»',    w: 0.5 }
  ];
  var COLORS = ['#10272d', '#4fc6dd', '#16343b', '#e3ad5c'];
  var TEXT = ['#ffffff', '#04232b', '#ffffff', '#2b1a04'];

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var saved = store(KEY) || {};

  /* ---------- Колесо ---------- */
  function wheelSvg() {
    var n = PRIZES.length, R = 150, out = '';
    for (var i = 0; i < n; i++) {
      var a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      var x0 = 160 + R * Math.cos(a0), y0 = 160 + R * Math.sin(a0), x1 = 160 + R * Math.cos(a1), y1 = 160 + R * Math.sin(a1);
      var c = i === n - 1 ? 3 : (i % 2 ? 1 : (i % 4 === 0 ? 0 : 2));
      out += '<path d="M160 160 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + 'Z" fill="' + COLORS[c] + '" stroke="rgba(255,255,255,.18)" stroke-width="1"/>';
      var mid = ((i + 0.5) / n) * 360;
      out += '<text transform="rotate(' + mid.toFixed(2) + ' 160 160) translate(160 25) rotate(90)" x="0" y="4" text-anchor="start" fill="' + TEXT[c] + '" font-size="' + (PRIZES[i].s.length > 15 ? 9 : 10.5) + '" font-weight="800">' + PRIZES[i].s + '</text>';
    }
    // снежинка в центре и ободок с огоньками
    var dots = '';
    for (var j = 0; j < 22; j++) {
      var a = j / 22 * 2 * Math.PI;
      dots += '<circle cx="' + (160 + 155 * Math.cos(a)).toFixed(1) + '" cy="' + (160 + 155 * Math.sin(a)).toFixed(1) + '" r="2.6" class="ny-w-bulb' + (j % 2 ? ' b2' : '') + '"/>';
    }
    return '<svg viewBox="0 0 320 320" class="ny-w-svg" aria-hidden="true">' +
      '<circle cx="160" cy="160" r="158" fill="#0b1e23" stroke="#4fc6dd" stroke-width="3"/>' +
      '<g class="ny-w-rot">' + out + '</g>' + dots +
      '<circle cx="160" cy="160" r="30" fill="#0b1e23" stroke="#4fc6dd" stroke-width="3"/>' +
      '<g stroke="#e9f6fa" stroke-width="2.2" stroke-linecap="round" fill="none">' +
        '<path d="M160 142v36M144.4 151l31.2 18M144.4 169l31.2-18"/>' +
        '<path d="M155 145l5 4 5-4M155 175l5-4 5 4M146.5 157l6-1-2-6M173.5 163l-6 1 2 6M146.5 163l6 1-2 6M173.5 157l-6-1 2-6"/></g>' +
      '</svg>';
  }

  /* ---------- Стили ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.ny-w-back{position:fixed;inset:0;z-index:100;background:rgba(2,10,12,.72);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .3s}' +
    '.ny-w-back.open{opacity:1}' +
    '.ny-w{position:relative;width:100%;max-width:400px;max-height:calc(100vh - 32px);overflow:auto;background:linear-gradient(180deg,#12303a,#0b1e23);border:1px solid #1b363d;border-radius:24px;' +
      'padding:22px 22px 20px;color:#fff;font-family:Manrope,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.5);transform:translateY(18px) scale(.97);transition:transform .35s}' +
    '.ny-w-back.open .ny-w{transform:none}' +
    '.ny-w-x{position:absolute;right:12px;top:12px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(4,15,17,.6);color:#fff;font-size:20px;line-height:1;cursor:pointer;z-index:2}' +
    '.ny-w-wheel{position:relative;width:min(280px,72vw);margin:4px auto 0}' +
    '.ny-w-svg{display:block;width:100%;height:auto;overflow:visible}' +
    '.ny-w-svg text{font-family:Manrope,system-ui,sans-serif}' +
    '.ny-w-rot{transform-origin:160px 160px;transition:transform 5.2s cubic-bezier(.12,.67,.1,1)}' +
    '.ny-w-pin{position:absolute;left:50%;top:-10px;width:30px;margin-left:-15px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))}' +
    '.ny-w-bulb{fill:#fff3c4;animation:nyBulb 1s steps(1) infinite}.ny-w-bulb.b2{animation-delay:.5s}' +
    '@keyframes nyBulb{0%{fill:#fff3c4}50%{fill:#e3ad5c}}' +
    '.ny-w h2{margin:16px 0 6px;font-family:Unbounded,system-ui,sans-serif;font-size:21px;line-height:1.2;font-weight:800;text-align:center}' +
    '.ny-w p.ny-w-sub{margin:0 0 14px;font-size:14px;line-height:1.45;color:#a9c0c5;text-align:center}' +
    '.ny-w input[type=tel],.ny-w select{width:100%;box-sizing:border-box;margin-bottom:10px;padding:13px 14px;border-radius:12px;border:1px solid #24464e;background:rgba(4,15,17,.7);color:#fff;font:inherit;font-size:15px;outline:none}' +
    '.ny-w input[type=tel]:focus,.ny-w select:focus{border-color:#4fc6dd}' +
    '.ny-w .bad{border-color:#ff8a80!important}' +
    '.ny-w-btn{width:100%;padding:15px;border:0;border-radius:999px;background:#4fc6dd;color:#04232b;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 10px 30px -10px rgba(79,198,221,.7)}' +
    '.ny-w-btn:disabled{opacity:.7;cursor:default}' +
    '.ny-w-agree{display:flex;gap:9px;align-items:flex-start;margin-top:12px;font-size:12px;line-height:1.4;color:#8aa3a9}' +
    '.ny-w-agree input{margin-top:1px;accent-color:#4fc6dd}' +
    '.ny-w-err{min-height:0;margin:8px 0 0;font-size:13px;color:#ff8a80;text-align:center}' +
    '.ny-w-win{text-align:center}' +
    '.ny-w-win .prize{margin:14px 0 4px;font-family:Unbounded,system-ui,sans-serif;font-size:19px;font-weight:800;color:#e3ad5c}' +
    '.ny-w-code{display:inline-block;margin:12px 0 10px;padding:10px 18px;border:2px dashed #4fc6dd;border-radius:14px;font-family:Unbounded,system-ui,sans-serif;font-size:24px;font-weight:800;letter-spacing:2px}' +
    '.ny-w-win p{margin:0;font-size:14px;line-height:1.5;color:#cfe0e4}' +
    '.ny-w-fab{position:fixed;left:16px;bottom:16px;z-index:90;display:flex;align-items:center;gap:8px;padding:11px 16px 11px 12px;border:0;border-radius:999px;background:#e3ad5c;color:#2b1a04;' +
      'font:700 14px Manrope,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 30px -8px rgba(227,173,92,.7)}' +
    '.ny-w-fab svg{width:22px;height:22px}' +
    '@media (max-width:420px){.ny-w{padding:18px 16px 16px}.ny-w h2{font-size:19px}}';
  document.head.appendChild(css);

  /* ---------- Окно ---------- */
  var back, wheelRot, built = false;
  function build() {
    if (built) return; built = true;
    back = document.createElement('div');
    back.className = 'ny-w-back';
    back.innerHTML =
      '<div class="ny-w" role="dialog" aria-modal="true" aria-labelledby="ny-w-title">' +
        '<button class="ny-w-x" type="button" aria-label="Закрыть">×</button>' +
        '<div class="ny-w-wheel">' + wheelSvg() +
          '<svg class="ny-w-pin" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C9 28 2 22 2 14a13 13 0 0126 0c0 8-7 14-13 25z" fill="#e3ad5c" stroke="#fff" stroke-width="2"/><circle cx="15" cy="14" r="4.5" fill="#fff"/></svg>' +
        '</div>' +
        '<div class="ny-w-body"></div>' +
      '</div>';
    document.body.appendChild(back);
    wheelRot = back.querySelector('.ny-w-rot');
    back.querySelector('.ny-w-x').addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && back.classList.contains('open')) close(); });
    if (saved.code) showWin(saved, false); else showForm();
  }

  function showForm() {
    var body = back.querySelector('.ny-w-body');
    body.innerHTML =
      '<h2 id="ny-w-title">Новогодний барабан подарков!</h2>' +
      '<p class="ny-w-sub">Оставьте телефон, крутите колесо и заберите подарок на тренировке. Подарок есть в каждом секторе.</p>' +
      '<form novalidate>' +
        '<input type="tel" name="phone" placeholder="+7 (___) ___-__-__" autocomplete="tel" inputmode="tel" aria-label="Телефон">' +
        '<select name="age" aria-label="Возраст ребёнка"><option value="" selected disabled>Возраст ребёнка</option>' +
          '<option>3 года</option><option>4 года</option><option>5 лет</option><option>6 лет</option><option>7 лет</option></select>' +
        '<div style="position:absolute;left:-10000px" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>' +
        '<button class="ny-w-btn" type="submit">Записаться на тренировку</button>' +
        '<label class="ny-w-agree"><input type="checkbox" name="agree" checked> <span>Согласен на обработку персональных данных</span></label>' +
        '<p class="ny-w-err" role="alert"></p>' +
      '</form>';
    var form = body.querySelector('form'), phone = form.phone, err = form.querySelector('.ny-w-err');
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '');
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d && d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var r = '+7';
      if (d.length > 1) r += ' (' + d.slice(1, 4);
      if (d.length >= 4) r += ') ' + d.slice(4, 7);
      if (d.length >= 7) r += '-' + d.slice(7, 9);
      if (d.length >= 9) r += '-' + d.slice(9, 11);
      phone.value = d ? r : '';
      phone.classList.remove('bad');
    });
    form.age.addEventListener('change', function () { form.age.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.textContent = '';
      if (phone.value.replace(/\D/g, '').length !== 11) { phone.classList.add('bad'); phone.focus(); err.textContent = 'Введите номер телефона полностью.'; return; }
      if (!form.age.value) { form.age.classList.add('bad'); err.textContent = 'Выберите возраст ребёнка.'; return; }
      if (!form.agree.checked) { err.textContent = 'Нужно согласие на обработку персональных данных.'; return; }
      var btn = form.querySelector('.ny-w-btn');
      btn.disabled = true; btn.textContent = 'Крутим…';
      spinAndSend(phone.value, form.age.value, form.website.value, function (ok) {
        if (!ok) { btn.disabled = false; btn.textContent = 'Записаться на тренировку'; err.textContent = 'Не получилось отправить. Попробуйте ещё раз или позвоните: +7 (909) 793-58-77.'; }
      });
    });
  }

  function pick() {
    var total = 0, i;
    for (i = 0; i < PRIZES.length; i++) total += PRIZES[i].w;
    var r = Math.random() * total;
    for (i = 0; i < PRIZES.length; i++) { r -= PRIZES[i].w; if (r < 0) return i; }
    return 0;
  }
  function makeCode() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = 'YG-';
    var buf = new Uint8Array(5); crypto.getRandomValues(buf);
    for (var i = 0; i < 5; i++) s += a[buf[i] % a.length];
    return s;
  }

  function spinAndSend(phone, age, website, fail) {
    var idx = pick(), code = makeCode(), n = PRIZES.length;
    var sent = null, spun = false;
    // колесо останавливается так, чтобы выбранный сектор оказался под указателем сверху
    var target = 360 * 6 + (360 - ((idx + 0.5) / n) * 360) + (Math.random() - 0.5) * (300 / n);
    wheelRot.style.transform = 'rotate(' + target + 'deg)';
    setTimeout(function () { spun = true; next(); }, 5300);
    send({ name: 'Новогодняя рулетка', phone: phone, age: age, branch: 'Манеж «Обводный»',
           plan: 'Рулетка: ' + PRIZES[idx].n + ', код ' + code, agree: 'yes', website: website, requestId: crypto.randomUUID() },
      function (ok) { sent = ok; next(); });
    function next() {
      if (!spun || sent === null) return;
      if (!sent) {
        wheelRot.style.transition = 'none'; wheelRot.style.transform = 'rotate(0deg)';
        void wheelRot.getBoundingClientRect(); wheelRot.style.transition = '';
        return fail(false);
      }
      var res = { idx: idx, prize: PRIZES[idx].n, code: code, at: Date.now() };
      saved = res; store(KEY, res);
      if (typeof window.ym === 'function') window.ym(113703140, 'reachGoal', 'zayavka');
      showWin(res, true);
    }
  }

  // Отправка тем же способом, что и форма записи на главной: POST в скрытый iframe, ответ через postMessage
  function send(data, cb) {
    var frame = document.createElement('iframe');
    frame.name = 'ny-wheel-' + data.requestId;
    frame.hidden = true;
    frame.title = 'Отправка заявки';
    var t = document.createElement('form');
    t.hidden = true; t.method = 'POST'; t.action = ENDPOINT; t.target = frame.name;
    Object.keys(data).forEach(function (k) {
      var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = data[k]; t.appendChild(i);
    });
    var timer = setTimeout(function () { done(false); }, 45000);
    function receive(e) {
      if (!/^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com)$/.test(e.origin)) return;
      var r = e.data;
      if (!r || r.type !== 'jaguar-signup' || r.requestId !== data.requestId) return;
      done(r.ok === true);
    }
    function done(ok) { clearTimeout(timer); removeEventListener('message', receive); t.remove(); frame.remove(); cb(ok); }
    addEventListener('message', receive);
    document.body.appendChild(frame); document.body.appendChild(t); t.submit();
  }

  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  function showWin(res, fresh) {
    var n = PRIZES.length;
    wheelRot.style.transition = fresh ? '' : 'none';
    if (!fresh) wheelRot.style.transform = 'rotate(' + (360 - ((res.idx + 0.5) / n) * 360) + 'deg)';
    back.querySelector('.ny-w-body').innerHTML =
      '<div class="ny-w-win">' +
        '<h2 id="ny-w-title">' + (fresh ? 'Поздравляем!' : 'Ваш подарок') + '</h2>' +
        '<div class="prize">' + esc(res.prize) + '</div>' +
        '<div class="ny-w-code">' + esc(res.code) + '</div>' +
        '<p>Предъявите этот код тренеру, когда придёте на тренировку, и заберите свой подарок. Мы перезвоним и подберём группу.</p>' +
        '<p style="margin-top:8px;font-size:12px;color:#8aa3a9">Сделайте скриншот, чтобы не потерять код. Акция до 14 января 2027.</p>' +
      '</div>';
    if (fab) fab.querySelector('span').textContent = 'Мой подарок';
  }

  function open() {
    build();
    back.style.display = 'flex';
    requestAnimationFrame(function () { back.classList.add('open'); });
    document.documentElement.style.overflow = 'hidden';
    if (!saved.seen) { saved.seen = 1; store(KEY, saved); }
  }
  function close() {
    back.classList.remove('open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { back.style.display = 'none'; }, 300);
    showFab();
  }

  /* Кнопка «Рулетка» в углу, чтобы вернуться к колесу после закрытия */
  var fab = null;
  function showFab() {
    if (fab) return;
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ny-w-fab';
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-7-4-6-1 1 2 6 1 6 1zm0 0c2-4 7-4 6-1-1 2-6 1-6 1z"/></svg><span>' + (saved.code ? 'Мой подарок' : 'Крутить рулетку') + '</span>';
    fab.addEventListener('click', open);
    document.body.appendChild(fab);
  }

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }
  ready(function () {
    if (saved.seen || saved.code) showFab();
    else setTimeout(open, SHOW_AFTER);
  });
})();
