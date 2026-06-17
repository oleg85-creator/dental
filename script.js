/* =========================================================
   Dr. OGARKO Dental Clinic — script.js
   Vanilla JS • scroll reveal • mobile menu • form validation
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Поточний рік у футері ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Мінімальна дата у формі = сьогодні ---------- */
  var dateInput = document.getElementById('date');
  if (dateInput) {
    var today = new Date();
    var iso = today.toISOString().split('T')[0];
    dateInput.min = iso;
  }

  /* ---------- Хедер: зміна стилю при скролі ---------- */
  var header = document.getElementById('header');
  var scrollProgress = document.getElementById('scrollProgress');
  var callBar = document.querySelector('.call-bar');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 30);

    // Прогрес прокрутки
    if (scrollProgress) {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var pct = max > 0 ? (y / max) * 100 : 0;
      scrollProgress.style.width = pct + '%';
    }

    // Sticky call bar на мобільному — показуємо після hero
    if (callBar) callBar.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобільне меню (burger) ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // Закриваємо меню після кліку на пункт
    nav.querySelectorAll('.nav__link').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
    // Закриваємо при кліку поза меню
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') &&
          !nav.contains(e.target) && !burger.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ---------- Scroll reveal анімації (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          // невелика каскадна затримка для сусідніх елементів
          var delay = entry.target.dataset.delay || (i % 4) * 80;
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Плавний скрол по якорях ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = 76; // висота фіксованого хедера
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ---------- Маска / нормалізація телефону ---------- */
  var phoneInput = document.getElementById('phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      // дозволяємо лише цифри, +, пробіли, дужки та дефіси
      this.value = this.value.replace(/[^\d+()\-\s]/g, '');
    });
  }

  /* ---------- Валідація форми + success message ---------- */
  var form = document.getElementById('bookingForm');
  var success = document.getElementById('bookingSuccess');

  function setError(field, hasError) {
    var wrap = field.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', hasError);
  }

  function validateField(field) {
    var val = (field.value || '').trim();
    var ok = true;
    if (field.id === 'phone') {
      var digits = val.replace(/\D/g, '');
      ok = digits.length >= 9; // достатньо цифр для номера
    } else {
      ok = val !== '';
    }
    setError(field, !ok);
    return ok;
  }

  if (form) {
    var fields = ['name', 'phone', 'service', 'date'].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    // живе очищення помилки при введенні
    fields.forEach(function (field) {
      var ev = (field.tagName === 'SELECT') ? 'change' : 'input';
      field.addEventListener(ev, function () {
        if (field.closest('.field').classList.contains('has-error')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var allValid = true;
      fields.forEach(function (field) {
        if (!validateField(field)) allValid = false;
      });
      if (!allValid) {
        var firstError = form.querySelector('.field.has-error input, .field.has-error select');
        if (firstError) firstError.focus();
        return;
      }

      // Псевдо-аналітика: подія конверсії (placeholder для Google Analytics)
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'booking',
          event_label: (document.getElementById('service') || {}).value || ''
        });
      }
      // лог для розробника (замініть на реальну відправку на бекенд)
      console.log('[Dr. OGARKO] Нова заявка:', {
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        service: document.getElementById('service').value,
        date: document.getElementById('date').value
      });

      // Показуємо повідомлення про успіх (без бекенда)
      if (success) {
        success.hidden = false;
        // прибираємо фокус з полів
        if (document.activeElement) document.activeElement.blur();
      }
      form.reset();
    });
  }

  /* ---------- Активний пункт навігації при скролі ---------- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav__link');
  if ('IntersectionObserver' in window && navLinks.length) {
    var navIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            link.style.color = (link.getAttribute('href') === '#' + id)
              ? 'var(--blue-700)' : '';
          });
        }
      });
    }, { threshold: 0.5 });
    sections.forEach(function (s) { navIo.observe(s); });
  }
})();
