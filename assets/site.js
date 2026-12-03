/* Rohith Gopinath — small progressive enhancements:
   the menu overlay, a quiet fade-in on scroll, and the footer year.
   Everything still works and shows if this file fails to load. */
(function () {
  document.querySelectorAll('.y').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  // menu overlay
  var menu = document.getElementById('menu');
  var openers = document.querySelectorAll('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    openers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    if (open) { var c = menu.querySelector('.close'); if (c) c.focus(); }
    else if (openers[0]) openers[0].focus();
  }
  openers.forEach(function (b) { b.addEventListener('click', function () { setMenu(true); }); });
  if (menu) {
    menu.querySelectorAll('.close, a').forEach(function (el) {
      el.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });
  }

  // fade-in on scroll
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var targets = document.querySelectorAll('section .entry, section .fig, section .cell, section .empty, .timeline li');
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  targets.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
})();
