(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  // Enquiries from the quote form are addressed to this inbox.
  // Keep in sync with the email shown in index.html (contact section, footer, structured data).
  var CONTACT_EMAIL = 'info@vectorhvac.co.uk';

  // ---- Mobile navigation ----
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  function setNav(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setNav(!nav.classList.contains('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
  });

  // ---- Active nav link on scroll ----
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll(':scope > .container > ul > li > a'));
  var sectionMap = navLinks
    .map(function (a) {
      var id = a.getAttribute('href').slice(1);
      return { link: a, el: id === 'top' ? document.querySelector('.hero') : document.getElementById(id) };
    })
    .filter(function (s) { return s.el; });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sectionMap.forEach(function (s) {
          s.link.classList.toggle('active', s.el === entry.target);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionMap.forEach(function (s) { spy.observe(s.el); });

    // ---- Reveal on scroll ----
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // ---- "Request a quote" links pre-select the service ----
  var select = document.getElementById('service-select');
  document.querySelectorAll('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      select.value = a.getAttribute('data-service');
    });
  });

  // ---- Quote form: validate, then open the visitor's email app ----
  // To receive enquiries without the visitor's email app, swap this for a form
  // service (e.g. Formspree / Netlify Forms) by setting the form's action URL.
  var form = document.getElementById('quote-form');
  var note = form.querySelector('.form-note');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var phone = form.elements.phone;
    var email = form.elements.email;
    var ok = true;

    [name, phone].forEach(function (f) {
      var bad = !f.value.trim();
      f.classList.toggle('invalid', bad);
      if (bad) ok = false;
    });
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.classList.add('invalid'); ok = false;
    } else {
      email.classList.remove('invalid');
    }

    if (!ok) {
      note.textContent = 'Please add your name and phone number (and a valid email if provided).';
      note.classList.add('error');
      return;
    }

    var d = form.elements;
    var subject = 'Quote request: ' + d.service.value + ' (' + d.property.value + ')';
    var body = [
      'Name: ' + d.name.value,
      'Phone: ' + d.phone.value,
      'Email: ' + d.email.value,
      'Postcode: ' + d.postcode.value,
      'Service: ' + d.service.value,
      'Property: ' + d.property.value,
      '',
      d.message.value
    ].join('\n');

    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    note.classList.remove('error');
    // Company phone number: keep in sync with the tel: links and numbers in index.html.
    note.textContent = 'Thanks! Your email app should open with the details filled in. Prefer to talk? Call 078234 24799.';
  });

  // ---- Footer year ----
  document.getElementById('year').textContent = new Date().getFullYear();
})();
