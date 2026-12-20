(function () {
  'use strict';
  var form = document.getElementById('feedbackForm');
  var status = document.getElementById('feedbackStatus');
  if (!form || !status) return;

  form.addEventListener('submit', function (event) {
    if (form.action.indexOf('ВАШ_FORM_ID') !== -1) {
      event.preventDefault();
      status.textContent = 'Сначала подключите форму: замените ВАШ_FORM_ID на ID из личного кабинета Forminit (Getform).';
      status.style.color = '#904d49';
      return;
    }
    status.textContent = 'Отправляем ваш отзыв…';
  });
})();
