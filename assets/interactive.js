/* Rohith Gopinath — interactive layer.
   A custom cursor, magnetic buttons, a spotlight that follows the pointer
   on cards, headings that rise in word by word, playful letters on the
   name, gentle parallax, and a reading-progress line.
   Pointer effects run only on devices with a fine pointer. Everything is
   switched off for people who prefer reduced motion, and the site works
   the same without this file. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doc = document.documentElement;

  /* ---------- styles for everything below ---------- */
  var css = [
    '.ix-progress{position:fixed;left:0;top:0;height:2px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#9B111E,#B5263E,#E9A9AE);z-index:60;pointer-events:none}',
    '.ix-cursor .ix-dot,.ix-cursor .ix-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:70;border-radius:50%;will-change:transform}',
    '.ix-cursor .ix-dot{width:6px;height:6px;margin:-3px 0 0 -3px;background:#B5263E}',
    '.ix-cursor .ix-ring{width:36px;height:36px;margin:-18px 0 0 -18px;border:1.5px solid rgba(181,38,62,.55);transition:width .35s cubic-bezier(.22,.8,.24,1),height .35s cubic-bezier(.22,.8,.24,1),margin .35s cubic-bezier(.22,.8,.24,1),background .35s,border-color .35s,opacity .3s}',
    '.ix-cursor.ix-hover .ix-ring{width:64px;height:64px;margin:-32px 0 0 -32px;background:rgba(233,169,174,.18);border-color:rgba(181,38,62,.25)}',
    '.ix-cursor.ix-down .ix-ring{width:28px;height:28px;margin:-14px 0 0 -14px}',
    '.ix-cursor.ix-out .ix-dot,.ix-cursor.ix-out .ix-ring{opacity:0}',
    '.ix-dark .ix-dot{background:#FBE4E3}.ix-dark .ix-ring{border-color:rgba(251,228,227,.6)}',
    '.ix-has-cursor,.ix-has-cursor a,.ix-has-cursor button{cursor:none}',
    '.ix-mag{transition:transform .5s cubic-bezier(.22,.8,.24,1)}',
    '.ix-spot{position:relative}',
    '.ix-spot::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(420px circle at var(--mx,50%) var(--my,50%),rgba(233,169,174,.22),transparent 45%);z-index:2}',
    '.ix-spot:hover::after{opacity:1}',
    '.ix-w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.12em;margin-bottom:-.12em}',
    '.ix-w > span{display:inline-block;transform:translateY(105%);transition:transform 1s cubic-bezier(.22,.8,.24,1)}',
    '.ix-in .ix-w > span{transform:none}',
    '.ix-l{display:inline-block;transition:transform .45s cubic-bezier(.3,1.6,.4,1),color .3s}',
    '.ix-l:hover{transform:translateY(-.12em) rotate(-6deg);color:#E9A9AE}',
    '.theme-personal .ix-l:hover{color:#B5263E}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- reading progress ---------- */
  var bar = document.createElement('div'); bar.className = 'ix-progress'; document.body.appendChild(bar);
  function onScroll() {
    var max = doc.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    parallax();
  }

  /* ---------- headings rise in word by word ---------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var i = 0;
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span'); w.className = 'ix-w';
        var inner = document.createElement('span'); inner.textContent = part;
        inner.style.transitionDelay = (i++ * 60) + 'ms';
        w.appendChild(inner); frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
  }
  var heads = document.querySelectorAll('main section h2, .section-head h2, .article h1');
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ix-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  heads.forEach(function (h) { if (!io) return; splitWords(h); io.observe(h); });

  /* ---------- playful letters on the big name ---------- */
  document.querySelectorAll('header h1, .hero h1').forEach(function (h) {
    var label = h.textContent.replace(/\s+/g, ' ').trim();
    h.setAttribute('aria-label', label);
    var walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      // keep each word together so lines still break between words
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var word = document.createElement('span'); word.style.whiteSpace = 'nowrap'; word.setAttribute('aria-hidden', 'true');
        Array.prototype.forEach.call(part, function (ch) {
          var s = document.createElement('span'); s.className = 'ix-l'; s.textContent = ch; word.appendChild(s);
        });
        frag.appendChild(word);
      });
      node.parentNode.replaceChild(frag, node);
    });
  });

  /* ---------- parallax: hero glow and the floating window drift on scroll ---------- */
  var peeks = document.querySelectorAll('.peek');
  var heroes = document.querySelectorAll('.hero');
  function parallax() {
    var y = scrollY;
    peeks.forEach(function (p) { p.style.translate = '0 ' + (y * -0.12).toFixed(1) + 'px'; });
    heroes.forEach(function (h) { h.style.setProperty('--py', (y * 0.15).toFixed(1) + 'px'); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!fine) return;

  /* ---------- custom cursor ---------- */
  var cur = document.createElement('div'); cur.className = 'ix-cursor ix-out';
  cur.innerHTML = '<div class="ix-ring"></div><div class="ix-dot"></div>';
  document.body.appendChild(cur); doc.classList.add('ix-has-cursor');
  var ring = cur.firstChild, dot = cur.lastChild;
  var mx = -100, my = -100, rx = -100, ry = -100;
  var darkBody = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
  function isDark(el) {
    // light cursor over the bordeaux landing page and the dark hero
    if (el && el.closest && el.closest('.hero:not(.theme-personal .hero)') && !el.closest('.peek')) return true;
    if (el && el.closest && el.closest('.win')) return false;
    if (darkBody && (+darkBody[0] + +darkBody[1] + +darkBody[2]) < 200) return true;
    return false;
  }
  addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    cur.classList.remove('ix-out');
    var t = e.target;
    cur.classList.toggle('ix-hover', !!(t.closest && t.closest('a,button,.card,.win,[data-menu-open]')));
    cur.classList.toggle('ix-dark', isDark(t));
  }, { passive: true });
  document.addEventListener('mouseleave', function () { cur.classList.add('ix-out'); });
  addEventListener('mousedown', function () { cur.classList.add('ix-down'); });
  addEventListener('mouseup', function () { cur.classList.remove('ix-down'); });
  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
    requestAnimationFrame(loop);
  })();

  /* ---------- magnetic buttons ---------- */
  document.querySelectorAll('.btn, .pill-link, .switch a, .topbar .home, .enter > span, .topbar nav a, footer a').forEach(function (el) {
    el.classList.add('ix-mag');
    var strength = el.matches('.topbar nav a, footer a') ? 0.18 : 0.32;
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) * strength;
      var y = (e.clientY - (r.top + r.height / 2)) * strength;
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });

  /* ---------- spotlight + tilt on cards ---------- */
  document.querySelectorAll('.card, .feature, .win, .timeline').forEach(function (el) {
    el.classList.add('ix-spot');
    var tilt = el.matches('.card');
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      if (tilt) el.style.transform = 'perspective(900px) translateY(-6px) rotateX(' + ((0.5 - py) * 3).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 4).toFixed(2) + 'deg)';
    });
    el.addEventListener('mouseleave', function () { if (tilt) el.style.transform = ''; });
  });

  /* ---------- the hero glow leans toward the pointer ---------- */
  heroes.forEach(function (h) {
    h.addEventListener('mousemove', function (e) {
      var r = h.getBoundingClientRect();
      h.style.setProperty('--gx', (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + '%');
      h.style.setProperty('--gy', (((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(2) + '%');
    });
  });
  // the landing page background follows the pointer a little
  if (document.querySelector('.choices')) {
    addEventListener('mousemove', function (e) {
      doc.style.setProperty('--gx', ((e.clientX / innerWidth - 0.5) * 4).toFixed(2) + '%');
      doc.style.setProperty('--gy', ((e.clientY / innerHeight - 0.5) * 4).toFixed(2) + '%');
    }, { passive: true });
  }
})();
