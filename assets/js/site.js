/* Kompkin – small progressive enhancements. Every page works without JS. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
  }
  document.querySelectorAll('.sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.parentElement;
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });

  // Rotator used by the hero slider and the quotes
  function rotate(items, dots, ms) {
    if (items.length < 2) return;
    var i = 0, timer;
    function show(n) {
      items[i].classList.remove('is-active');
      if (dots[i]) dots[i].removeAttribute('aria-current');
      i = (n + items.length) % items.length;
      items[i].classList.add('is-active');
      if (dots[i]) dots[i].setAttribute('aria-current', 'true');
    }
    function start() { if (!reduce) timer = setInterval(function () { show(i + 1); }, ms); }
    dots.forEach(function (d, n) { d.addEventListener('click', function () { clearInterval(timer); show(n); start(); }); });
    start();
  }
  var hero = document.querySelector('.hero');
  if (hero) rotate([].slice.call(hero.querySelectorAll('.slide')), [].slice.call(hero.querySelectorAll('.slide-dots button')), 5000);
  var thoughts = document.querySelector('[data-rotate]');
  if (thoughts) rotate([].slice.call(thoughts.children), [], 7000);

  // Lightbox for gallery images
  var box = document.querySelector('.lightbox');
  if (box && box.showModal) {
    var bimg = box.querySelector('img'), cap = box.querySelector('.lightbox-caption');
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.zoom');
      if (!a) return;
      e.preventDefault();
      bimg.src = a.getAttribute('href');
      bimg.alt = a.dataset.caption || '';
      cap.textContent = a.dataset.caption || '';
      box.showModal();
    });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.lightbox-close')) box.close(); });
  }

  // YouTube: load the player only when clicked
  document.querySelectorAll('button.yt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + btn.dataset.id + '?autoplay=1&rel=0';
      f.title = btn.getAttribute('aria-label').replace(/^Play: /, '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });

  // Form result message (?sent=1 or ?error=1 after submit)
  var q = new URLSearchParams(location.search);
  var status = q.has('sent') ? 'sent' : q.has('error') ? 'error' : null;
  if (status) {
    var msg = document.querySelector('[data-status="' + status + '"]');
    if (msg) msg.hidden = false;
  }
})();
