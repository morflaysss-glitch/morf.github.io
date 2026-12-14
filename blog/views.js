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
  // Запросы идут по очереди (не больше двух одновременно), чтобы сервис не отбивал их за частоту.
  // Если ответа нет, пробуем ещё раз; статью, которую ещё никто не открывал, сервис не знает,
  // и браузер видит это как ошибку, поэтому в итоге показываем 0.
  var queue = [], active = 0;
  function pump() {
    while (active < 2 && queue.length) {
      var job = queue.shift(); active++;
      request(job.path, job.el, job.tries);
    }
  }
  function done() { active--; pump(); }
  function request(path, el, tries) {
    fetch(API + path)
      .then(function (r) {
        if (r.ok) return r.json();
        if (r.status === 404) return { value: 0 };
        throw new Error(r.status);
      })
      .then(function (d) { show(el, d && d.value); done(); })
      .catch(function () {
        done();
        if (tries < 2) setTimeout(function () { queue.push({ path: path.replace('/hit/', '/get/'), el: el, tries: tries + 1 }); pump(); }, 1500 * (tries + 1));
        else show(el, 0);
      });
  }
  function load(path, el) { queue.push({ path: path, el: el, tries: 0 }); pump(); }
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
