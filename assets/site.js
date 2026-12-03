/* Rohith Gopinath — small progressive enhancements.
   Fades content in as it scrolls into view and keeps the footer year current.
   Everything still shows if this file fails to load. */
(function () {
  document.querySelectorAll('.y').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var targets = document.querySelectorAll(
    'main section .section-head, main .feature, main .card, main .empty, main .timeline li, main .cols > div, main section > p, main .books li, main .now li'
  );
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  targets.forEach(function (el, i) {
    el.classList.add('reveal');
    // gentle stagger for siblings in the same row
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = Math.min(idx, 4) * 70 + 'ms';
    io.observe(el);
  });
})();
