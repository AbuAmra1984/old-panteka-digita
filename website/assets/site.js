/* Old Panteka Digital: hero slideshow, news carousel, scroll reveal. No storage, no tracking. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero slideshow (cross-fade + slow zoom)
  var hero = document.querySelector('.photo-hero .slides');
  if (hero && !reduce) {
    var imgs = hero.querySelectorAll('img'), h = 0;
    if (imgs.length > 1) setInterval(function () {
      imgs[h].classList.remove('on'); h = (h + 1) % imgs.length;
      imgs[h].loading = 'eager'; imgs[h].classList.add('on');
    }, 6500);
  }

  // News carousel
  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.track'), slides = c.querySelectorAll('.slide'),
        dots = c.querySelectorAll('.dots button'), bar = c.querySelector('.progress i'),
        pauseBtn = c.querySelector('.pause'), n = slides.length, i = 0, timer = null,
        DUR = 7000, userPaused = reduce, hover = false;
    c.style.setProperty('--dur', DUR + 'ms');
    function show(k) {
      i = (k + n) % n;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === i); s.setAttribute('aria-hidden', j === i ? 'false' : 'true');
        s.querySelectorAll('a,button').forEach(function (a) { a.tabIndex = j === i ? 0 : -1; }); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      restart();
    }
    function restart() {
      clearTimeout(timer); bar.classList.remove('run'); void bar.offsetWidth;
      if (userPaused || hover) { c.classList.add('paused'); return; }
      c.classList.remove('paused'); bar.classList.add('run');
      timer = setTimeout(function () { show(i + 1); }, DUR);
    }
    c.querySelector('.next').addEventListener('click', function () { show(i + 1); });
    c.querySelector('.prev').addEventListener('click', function () { show(i - 1); });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { show(j); }); });
    pauseBtn.addEventListener('click', function () {
      userPaused = !userPaused; pauseBtn.textContent = userPaused ? '▶' : '❚❚';
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play' : 'Pause'); restart();
    });
    if (reduce) { pauseBtn.textContent = '▶'; pauseBtn.setAttribute('aria-label', 'Play'); }
    c.addEventListener('mouseenter', function () { hover = true; clearTimeout(timer); c.classList.add('paused'); });
    c.addEventListener('mouseleave', function () { hover = false; restart(); });
    c.addEventListener('focusin', function () { hover = true; clearTimeout(timer); c.classList.add('paused'); });
    c.addEventListener('focusout', function () { hover = false; restart(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
    var x0 = null;
    c.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    c.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    show(0);
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    els.forEach(function (e) { io.observe(e); });
  } else els.forEach(function (e) { e.classList.add('in'); });
})();
