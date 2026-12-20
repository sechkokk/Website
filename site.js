/* =====================================================================
   SITE.JS — меню, бургер, подсветка раздела, обработчики кнопок
   Подключать перед </body>:  <script src="site.js"></script>
   ===================================================================== */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var header   = $('#siteHeader');
  var nav      = $('#siteNav');
  var burger   = $('#burger');
  var backdrop = $('#navBackdrop');
  var toTopBtn = $('#toTop');
  var mobileMQ = window.matchMedia('(max-width: 960px)');
  var solid    = header && header.hasAttribute('data-solid');   // шапка всегда «стеклянная» (например, на странице школы)

  /* ---------------------------------------------------------------
     1. БУРГЕР-МЕНЮ: открыть / закрыть
     --------------------------------------------------------------- */
  function isOpen() { return nav.classList.contains('open'); }

  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
    document.body.classList.toggle('menu-open', open);          // блокируем прокрутку страницы под меню
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (open) {
      setTimeout(function () { var first = $('.nav-link', nav); if (first) first.focus({ preventScroll: true }); }, 380);
    }
  }

  if (header && nav && burger && backdrop) {
    // клик по бургеру — переключаем вид меню
    burger.addEventListener('click', function () { setMenu(!isOpen()); });

    // клик по затемнению — закрываем
    backdrop.addEventListener('click', function () { setMenu(false); });

    // клик по пункту меню — закрываем (на мобильном)
    nav.addEventListener('click', function (e) {
      if (e.target.closest('.nav-link') && mobileMQ.matches) setMenu(false);
    });

    // клавиатура: Esc закрывает, Tab не выходит за пределы открытого меню
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { setMenu(false); burger.focus(); return; }
      if (e.key === 'Tab') {
        var f = $$('.nav-link', nav).concat([burger]);
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // если окно растянули до десктопа — убираем мобильное состояние
    var onMQ = function (e) { if (!e.matches) setMenu(false); };
    if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', onMQ); else mobileMQ.addListener(onMQ);
  }

  /* ---------------------------------------------------------------
     2. СОСТОЯНИЕ ПРИ ПРОКРУТКЕ: шапка, кнопка «наверх», активный пункт
     --------------------------------------------------------------- */
  function scrollTop() {
    return Math.max(window.pageYOffset || 0, document.documentElement.scrollTop || 0, document.body.scrollTop || 0);
  }
  var spyLinks = $$('.nav-link[href^="#"]').map(function (a) {
    return { a: a, el: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (x) { return x.el; });

  function update() {
    var y = scrollTop();
    if (header) header.classList.toggle('scrolled', solid || y > 60);
    if (toTopBtn) toTopBtn.classList.toggle('show', y > 520);

    // подсветка пункта меню текущего раздела
    if (spyLinks.length) {
      var mark = window.innerHeight * 0.35, current = null;
      spyLinks.forEach(function (x) { if (x.el.getBoundingClientRect().top <= mark) current = x; });
      var atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = spyLinks[spyLinks.length - 1];
      spyLinks.forEach(function (x) {
        var on = x === current;
        x.a.classList.toggle('active', on);
        if (on) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current');
      });
    }
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { update(); ticking = false; }); } }
  document.addEventListener('scroll', onScroll, true);   // capture: ловим прокрутку и окна, и body
  window.addEventListener('resize', onScroll);
  update();

  /* ---------------------------------------------------------------
     3. ОБРАБОТЧИКИ КНОПОК
     --------------------------------------------------------------- */
  // всплывающее уведомление
  var toastEl = null, toastTimer = 0;
  function toast(msg, ms) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'gw-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2800);
  }

  // плавный скролл к разделу
  function goTo(selector) {
    var el = $(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return el;
  }

  // подсветка карточек после перехода
  function pulse(selector) {
    $$(selector).forEach(function (card, i) {
      setTimeout(function () {
        card.classList.remove('gw-pulse'); void card.offsetWidth; card.classList.add('gw-pulse');
        setTimeout(function () { card.classList.remove('gw-pulse'); }, 1600);
      }, 500 + i * 160);
    });
  }

  // копирование в буфер обмена
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (err) { rej(err); }
      document.body.removeChild(t);
    });
  }

  // ЕДИНЫЙ обработчик кликов (делегирование)
  document.addEventListener('click', function (e) {

    // а) кнопки с data-scroll: «Заказать букет», «Сезонная коллекция», «Листать ниже», «Записаться»…
    var sc = e.target.closest('[data-scroll]');
    if (sc) {
      e.preventDefault();
      if (isOpen()) setMenu(false);
      goTo(sc.getAttribute('data-scroll'));
      if (sc.hasAttribute('data-toast')) toast(sc.getAttribute('data-toast'));
      if (sc.hasAttribute('data-pulse')) pulse(sc.getAttribute('data-pulse'));
      return;
    }

    // б) «наверх»
    if (e.target.closest('#toTop')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (document.body.scrollTo) document.body.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // в) «Копировать» (телефон, адрес…)
    var cp = e.target.closest('[data-copy]');
    if (cp) {
      copyText(cp.getAttribute('data-copy'))
        .then(function () { toast('Скопировано: ' + cp.getAttribute('data-copy') + ' ✿'); })
        .catch(function () { toast('Не удалось скопировать — выделите вручную'); });
    }
  });

  // ripple-эффект на кнопках
  var RIPPLE = '.btn-primary,.btn-outline,.school-button,.glass-link,.copy-btn,.footer-btn,.nav-cta,.btn,.to-top';
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest(RIPPLE); if (!b) return;
    b.classList.add('ripple-host');
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    var s = document.createElement('span'); s.className = 'gw-ripple';
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s);
    s.addEventListener('animationend', function () { s.remove(); });
  });
})();
