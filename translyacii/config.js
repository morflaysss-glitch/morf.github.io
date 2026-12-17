/* Настройки трансляций. Заполняются один раз после настройки сервера
   (инструкция: integrations/translyacii/README.md). */
window.LIVE_CONFIG = {
  // Адрес своего видеосервера (MediaMTX + coturn), например 'https://live.jaguar-football.ru'.
  // Пока пусто, страница показывает «Трансляций пока нет».
  server: '',
  // Имя потока на сервере. Должно совпадать с mediamtx.yml.
  path: 'trenirovka',
  // URL веб-приложения Apps Script «Ягуар трансляции» (проверка имени ребёнка и выдача доступа).
  accessEndpoint: '',
  // Тот же адрес, что принимает заявки с главной (js/main.js): гости попадают в общую таблицу заявок.
  leadEndpoint: 'https://script.google.com/macros/s/AKfycbzXRl0T0jIzmMeFy-k9hgJxwtzdCk-GmS0NgIKnrWY0cS5RijlhqVcWx5009A5vlpex/exec'
};
