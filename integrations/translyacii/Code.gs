/**
 * «Ягуар трансляции»: проверка имени ребёнка и выдача кода эфира.
 * Отдельный проект Apps Script, привязанный к той же Google-таблице, что и заявки.
 * Существующий скрипт заявок не трогаем.
 *
 * Свойства скрипта (Настройки проекта → Свойства скрипта):
 *   LIVE_ROOM — секретный код эфира (от 12 символов). Тот же код тренер вводит
 *               на странице /translyacii/efir/. Его получают только те, кто прошёл проверку.
 *
 * В таблице нужен лист «Ученики»: в колонке A имя и фамилия каждого ребёнка,
 * по одному в строке (например «Миша Иванов»). Первая строка — заголовок.
 */

var SITE_ORIGIN = 'https://jaguar-football.ru';
var STUDENTS_SHEET = 'Ученики';

function normalize_(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я\s-]/g, ' ')
    .split(/\s+/)
    .filter(String)
    .sort()          // порядок «имя фамилия» / «фамилия имя» не важен
    .join(' ');
}

function isStudent_(child) {
  var key = normalize_(child);
  if (key.split(' ').length < 2) return false;
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STUDENTS_SHEET);
  if (!sheet || sheet.getLastRow() < 2) return false;
  var names = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < names.length; i++) {
    if (normalize_(names[i][0]) === key) return true;
  }
  return false;
}

// Не больше 20 попыток угадать имя за 10 минут со всего сайта
function tooManyTries_() {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get('tries') || 0) + 1;
  cache.put('tries', String(n), 600);
  return n > 20;
}

function reply_(data) {
  var html = '<script>window.top.postMessage(' + JSON.stringify(data) + ', ' + JSON.stringify(SITE_ORIGIN) + ');</script>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var out = { type: 'jaguar-live', requestId: String(p.requestId || ''), ok: false };
  var props = PropertiesService.getScriptProperties();

  if (p.action === 'parent') {
    if (tooManyTries_()) {
      out.error = 'Слишком много попыток. Подождите 10 минут или позвоните: +7 (909) 793-58-77';
    } else if (isStudent_(p.child)) {
      out.ok = true;
    } else {
      out.error = 'Не нашли ребёнка в списке. Проверьте написание или позвоните: +7 (909) 793-58-77';
    }
  } else if (p.action === 'guest') {
    // Заявку гостя уже записал основной скрипт заявок (с пометкой «Просмотр трансляции»).
    // Проверяем, что заявка с таким requestId правда есть в таблице: без заявки доступа нет.
    var leadId = String(p.leadId || '');
    out.ok = /^[0-9a-f-]{36}$/.test(leadId) &&
      SpreadsheetApp.getActiveSpreadsheet().createTextFinder(leadId).matchEntireCell(true).findNext() !== null;
    if (!out.ok) out.error = 'Заявка не найдена.';
  }

  if (out.ok) {
    out.room = props.getProperty('LIVE_ROOM') || '';
    if (out.room.length < 12) { out.ok = false; out.room = ''; out.error = 'Доступ ещё не настроен.'; }
  }
  return reply_(out);
}
