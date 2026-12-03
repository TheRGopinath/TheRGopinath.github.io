/* Rohith Gopinath — small progressive enhancement:
   cards and rows rise gently into place as they scroll into view.
   Everything still shows if this file fails to load. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var targets = document.querySelectorAll('main .feature, main .card, main .empty, main .timeline, main .stat, main .section-head, main .cols > div, main section > p');
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  targets.forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = Math.min(i, 3) * 80 + 'ms';
    el.classList.add('reveal');
    io.observe(el);
  });
})();
