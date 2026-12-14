/* Счётчик просмотров статей блога. Данные хранятся в бесплатном сервисе Abacus.
   Один браузер засчитывается не чаще раза в сутки на статью, чтобы обновления страницы не накручивали счётчик. */
(function () {
  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'jaguar-football-ru';
  var DAY = 864e5;

  function show(el, n) {
    if (!(n >= 0)) n = 0;
    el.querySelector('.views-num').textContent = n.toLocaleString('ru-RU');
    el.classList.add('is-ready');
  }
  function load(path, el) {
    // Новая статья, которую ещё никто не открыл, сервис отдаёт как 404: показываем 0.
    fetch(API + path).then(function (r) { return r.ok ? r.json() : (r.status === 404 ? { value: 0 } : null); })
      .then(function (d) { if (d) show(el, d.value); })
      .catch(function () {});
  }
  function seenRecently(key) {
    try {
      var t = parseInt(localStorage.getItem('v:' + key), 10);
      if (t && Date.now() - t < DAY) return true;
      localStorage.setItem('v:' + key, String(Date.now()));
    } catch (e) {}
    return false;
  }

  // Страница статьи: засчитываем просмотр и показываем число
  var page = document.querySelector('article .views[data-slug]');
  if (page) {
    var slug = page.dataset.slug;
    load((seenRecently(slug) ? '/get/' : '/hit/') + NS + '/' + slug, page);
  }

  // Список статей: только читаем числа, когда карточка появляется на экране
  var cards = document.querySelectorAll('.posts .card');
  if (!cards.length) return;
  function cardSlug(a) { var m = a.getAttribute('href').match(/\/blog\/([^\/]+)\//); return m && m[1]; }
  function fill(a) {
    var el = a.querySelector('.views'), s = cardSlug(a);
    if (el && s) load('/get/' + NS + '/' + s, el);
  }
  if (!('IntersectionObserver' in window)) { cards.forEach(fill); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } });
  }, { rootMargin: '200px' });
  cards.forEach(function (a) { io.observe(a); });
})();
