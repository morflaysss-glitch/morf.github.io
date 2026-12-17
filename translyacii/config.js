/* Настройки трансляций (инструкция: integrations/translyacii/README.md).
   Эфир идёт напрямую с телефона тренера к зрителям по WebRTC.
   Соединение устанавливают бесплатные публичные серверы PeerJS (сигнальный и TURN),
   своего сервера не нужно. */
window.LIVE_CONFIG = {
  // Публичный адрес «статуса эфира»: по нему сайт видит, идёт ли сейчас трансляция.
  // Само видео по нему не отдаётся. Сайт и страница тренера берут его отсюда.
  statusId: 'jaguar-football-live-status-v1',
  // Сколько зрителей одновременно выдержит телефон. Каждый зритель — отдельная копия видео.
  maxViewers: 4,
  // URL веб-приложения Apps Script «Ягуар трансляции» (проверка имени ребёнка и выдача кода эфира).
  accessEndpoint: '',
  // Тот же адрес, что принимает заявки с главной (js/main.js): гости попадают в общую таблицу заявок.
  leadEndpoint: 'https://script.google.com/macros/s/AKfycbzXRl0T0jIzmMeFy-k9hgJxwtzdCk-GmS0NgIKnrWY0cS5RijlhqVcWx5009A5vlpex/exec',
  // Свой сигнальный сервер PeerJS, если понадобится: { host: '...', port: 443, path: '/', secure: true }.
  // null — бесплатный публичный 0.peerjs.com.
  peerServer: null,
  // STUN/TURN: STUN Google и Cloudflare + бесплатный TURN PeerJS
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }
  ]
};
