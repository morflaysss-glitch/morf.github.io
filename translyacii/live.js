(function () {
  'use strict';
  var C = window.LIVE_CONFIG || {};
  var STORE = 'jaguarLiveAccess';
  var ACCESS_HOURS = 12;
  var PHONE = '+7 (909) 793-58-77';
  var PEER_OPTS = Object.assign({ config: { iceServers: C.iceServers }, debug: 0 }, C.peerServer || {});

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var statusEl = $('#status');
  var accessBox = $('#access');
  var playerBox = $('#player-box');
  var video = $('#video');
  var overlay = $('#overlay');
  var overlayText = $('#overlay-text');
  var unmuteBtn = $('#unmute');
  var fsBtn = $('#fullscreen');
  var wasLive = false;
  var watching = null; // { room, peer, conn, call, timer }

  document.getElementById('year').textContent = new Date().getFullYear();

  function goal(name) { if (typeof window.ym === 'function') window.ym(113703140, 'reachGoal', name); }

  /* ---------- Статус эфира ----------
     Телефон тренера во время эфира держит публичный «маячок» statusId.
     Удалось подключиться к нему — эфир идёт. */
  function setStatus(state, text) {
    statusEl.dataset.state = state;
    statusEl.querySelector('span').textContent = text;
  }
  function showIdleStatus() {
    if (wasLive) setStatus('ended', 'Трансляция завершена');
    else setStatus('off', 'Сейчас трансляции нет');
  }

  var probePeer = null;
  function pollStatus() {
    if (watching || typeof Peer !== 'function') return; // зритель уже подключён: статус ведёт плеер
    if (!probePeer || probePeer.destroyed) {
      probePeer = new Peer(PEER_OPTS);
      probePeer.on('open', probe);
      probePeer.on('error', function (e) {
        if (e.type === 'peer-unavailable') showIdleStatus();
      });
    } else if (probePeer.open) probe();
    else if (probePeer.disconnected) probePeer.reconnect();
  }
  function probe() {
    var c = probePeer.connect(C.statusId, { reliable: true });
    var t = setTimeout(function () { c.close(); }, 8000);
    c.on('open', function () {
      clearTimeout(t);
      wasLive = true;
      setStatus('live', 'Идёт трансляция тренировки');
      setTimeout(function () { c.close(); }, 500);
    });
  }
  pollStatus();
  setInterval(pollStatus, 15000);

  /* ---------- Доступ ---------- */
  function loadAccess() {
    try {
      var a = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (a && a.room && a.exp > Date.now()) return a;
    } catch (e) { /* ignore */ }
    localStorage.removeItem(STORE);
    return null;
  }
  function saveAccess(room) {
    var a = { room: room, exp: Date.now() + ACCESS_HOURS * 3600 * 1000 };
    try { localStorage.setItem(STORE, JSON.stringify(a)); } catch (e) { /* ignore */ }
    return a;
  }

  /* ---------- Плеер ---------- */
  function showOverlay(text) { overlayText.textContent = text; overlay.hidden = false; }
  function showWaiting() {
    video.srcObject = null;
    unmuteBtn.hidden = true;
    fsBtn.hidden = true;
    if (wasLive) {
      setStatus('ended', 'Трансляция завершена');
      showOverlay('Трансляция завершена. Спасибо, что смотрели!');
    } else {
      setStatus('off', 'Сейчас трансляции нет');
      showOverlay('Сейчас трансляции нет. Как только тренер включит эфир, видео появится здесь само.');
    }
  }

  function startPlayer(access) {
    accessBox.hidden = true;
    playerBox.hidden = false;
    if (probePeer) { probePeer.destroy(); probePeer = null; }
    showOverlay('Подключаемся к трансляции…');

    var w = watching = { room: access.room, peer: new Peer(PEER_OPTS), conn: null, call: null, timer: null };
    function retry(sec) {
      clearTimeout(w.timer);
      if (watching === w) w.timer = setTimeout(join, sec * 1000);
    }
    function join() {
      if (watching !== w) return;
      if (w.peer.disconnected && !w.peer.destroyed) { w.peer.reconnect(); return; }
      if (!w.peer.open) return;
      var conn = w.conn = w.peer.connect(w.room, { reliable: true });
      conn.on('data', function (msg) {
        if (!msg || !msg.type) return;
        if (msg.type === 'full') {
          w.full = true;
          setStatus('live', 'Идёт трансляция тренировки');
          showOverlay('Сейчас эфир смотрит максимальное число зрителей. Попробуем подключиться снова через полминуты.');
          retry(30);
        } else if (msg.type === 'end') {
          wasLive = true;
          showWaiting();
        }
      });
      conn.on('close', function () {
        if (w.call) { w.call.close(); w.call = null; }
        if (w.full) { w.full = false; return; } // уже ждём свободного места
        showWaiting();
        retry(10);
      });
    }
    w.peer.on('open', join);
    w.peer.on('disconnected', function () {
      setTimeout(function () { if (!w.peer.destroyed && w.peer.disconnected) w.peer.reconnect(); }, 3000);
    });
    w.peer.on('error', function (e) {
      if (e.type === 'peer-unavailable') { showWaiting(); retry(10); }
      else retry(10);
    });
    w.peer.on('call', function (call) {
      w.call = call;
      call.answer();
      call.on('stream', function (stream) {
        if (video.srcObject !== stream) video.srcObject = stream;
        wasLive = true;
        setStatus('live', 'Идёт трансляция тренировки');
        overlay.hidden = true;
        fsBtn.hidden = false;
        unmuteBtn.hidden = !video.muted;
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* автозапуск без звука разрешён везде */ });
      });
      call.on('close', function () { showWaiting(); });
    });
  }

  function stopPlayer() {
    if (!watching) return;
    clearTimeout(watching.timer);
    watching.peer.destroy();
    watching = null;
    video.srcObject = null;
  }

  unmuteBtn.addEventListener('click', function () {
    video.muted = false;
    video.play();
    unmuteBtn.hidden = true;
  });
  fsBtn.addEventListener('click', function () {
    if (video.requestFullscreen) video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); // iPhone
  });
  $('#logout').addEventListener('click', function () {
    stopPlayer();
    localStorage.removeItem(STORE);
    showForms();
    pollStatus();
  });

  /* ---------- Формы ---------- */
  var tabs = document.querySelectorAll('.tab');
  var parentForm = $('#parent-form');
  var guestForm = $('#guest-form');

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); });
      parentForm.hidden = t.dataset.tab !== 'parent';
      guestForm.hidden = t.dataset.tab !== 'guest';
    });
  });

  function showForms(msg) {
    playerBox.hidden = true;
    accessBox.hidden = false;
    if (msg) showError(parentForm, msg);
  }

  function showError(form, msg, field) {
    var box = form.querySelector('.error');
    box.textContent = msg;
    box.hidden = false;
    if (field) {
      field.classList.add('is-bad');
      field.focus();
      field.addEventListener('input', function clear() { field.classList.remove('is-bad'); field.removeEventListener('input', clear); });
    }
  }
  function clearError(form) { form.querySelector('.error').hidden = true; }

  function busy(form, on) {
    var b = form.querySelector('button[type="submit"]');
    b.disabled = on;
    b.textContent = on ? 'Проверяем…' : 'Смотреть трансляцию';
  }

  /* Отправка в Apps Script через скрытый iframe (как форма записи на главной):
     без CORS, телефон не попадает в URL. Ответ приходит через postMessage. */
  function postToScript(endpoint, data, replyType) {
    return new Promise(function (resolve, reject) {
      var frame = document.createElement('iframe');
      frame.name = 'live-' + crypto.randomUUID();
      frame.hidden = true;
      frame.title = 'Отправка';
      var form = document.createElement('form');
      form.hidden = true;
      form.method = 'POST';
      form.action = endpoint;
      form.target = frame.name;
      Object.keys(data).forEach(function (k) {
        var i = document.createElement('input');
        i.type = 'hidden'; i.name = k; i.value = data[k];
        form.appendChild(i);
      });
      function finish(reply) {
        clearTimeout(timer);
        window.removeEventListener('message', receive);
        form.remove(); frame.remove();
        if (reply) resolve(reply); else reject(new Error('timeout'));
      }
      function receive(e) {
        if (!/^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com)$/.test(e.origin)) return;
        var r = e.data;
        if (!r || r.type !== replyType || r.requestId !== data.requestId) return;
        finish(r);
      }
      window.addEventListener('message', receive);
      var timer = setTimeout(function () { finish(null); }, 45000);
      document.body.appendChild(frame);
      document.body.appendChild(form);
      form.submit();
    });
  }

  function validEndpoint(u) { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u || ''); }

  // Родитель ученика: сверяем имя со списком учеников
  parentForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError(parentForm);
    var f = parentForm.elements.child;
    var child = f.value.trim().replace(/\s+/g, ' ');
    if (child.split(' ').length < 2) return showError(parentForm, 'Напишите имя и фамилию ребёнка.', f);
    if (!validEndpoint(C.accessEndpoint)) return showError(parentForm, 'Вход пока не настроен. Позвоните нам: ' + PHONE);
    busy(parentForm, true);
    postToScript(C.accessEndpoint, { action: 'parent', child: child, requestId: crypto.randomUUID() }, 'jaguar-live')
      .then(function (r) {
        busy(parentForm, false);
        if (!r.ok) return showError(parentForm, r.error || 'Не нашли ребёнка в списке. Проверьте написание или позвоните: ' + PHONE, f);
        goal('live_parent');
        startPlayer(saveAccess(r.room));
      })
      .catch(function () {
        busy(parentForm, false);
        showError(parentForm, 'Не удалось проверить. Попробуйте ещё раз или позвоните: ' + PHONE);
      });
  });

  // Гость: заявка уходит в общую таблицу заявок, затем открывается эфир
  var phone = guestForm.elements.phone;
  function formatPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    var out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }
  phone.addEventListener('input', function () { phone.value = formatPhone(phone.value); });
  phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 ('; });
  phone.addEventListener('blur', function () { if (phone.value.replace(/\D/g, '').length <= 1) phone.value = ''; });

  var guestRequestId = '';
  guestForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError(guestForm);
    var f = guestForm.elements;
    if (f.name.value.trim().length < 2) return showError(guestForm, 'Укажите, пожалуйста, ваше имя.', f.name);
    if (f.phone.value.replace(/\D/g, '').length !== 11) return showError(guestForm, 'Введите номер телефона полностью.', f.phone);
    if (!f.age.value) return showError(guestForm, 'Выберите возраст ребёнка.', f.age);
    if (!f.agree.checked) return showError(guestForm, 'Нужно согласие на обработку персональных данных.');
    if (!validEndpoint(C.leadEndpoint) || !validEndpoint(C.accessEndpoint)) return showError(guestForm, 'Просмотр пока не настроен. Позвоните нам: ' + PHONE);
    if (!guestRequestId) guestRequestId = crypto.randomUUID();
    busy(guestForm, true);

    var lead = {
      // Значение, начинающееся с = + - @, Google-таблица выполнит как формулу: экранируем апострофом
      name: f.name.value.trim().replace(/^[=+\-@\t\r]/, "'$&"),
      phone: f.phone.value,
      age: f.age.value,
      branch: 'Манеж «Обводный»',
      plan: 'Просмотр трансляции',
      agree: 'yes',
      website: f.website.value,
      requestId: guestRequestId
    };
    postToScript(C.leadEndpoint, lead, 'jaguar-signup')
      .then(function (r) {
        if (!r.ok) throw new Error('lead');
        goal('zayavka');
        goal('live_guest');
        return postToScript(C.accessEndpoint, { action: 'guest', leadId: guestRequestId, requestId: crypto.randomUUID() }, 'jaguar-live');
      })
      .then(function (r) {
        busy(guestForm, false);
        if (!r.ok) throw new Error('access');
        guestRequestId = '';
        startPlayer(saveAccess(r.room));
      })
      .catch(function () {
        busy(guestForm, false);
        showError(guestForm, 'Не удалось отправить. Попробуйте ещё раз или позвоните: ' + PHONE);
      });
  });

  /* ---------- Старт ---------- */
  var saved = loadAccess();
  if (saved) startPlayer(saved);
})();
