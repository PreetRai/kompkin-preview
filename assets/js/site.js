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

  // Page headlines (home hero and inner banners): wrap each word so it can rise in on its own
  var h1 = document.querySelector('.hero-text h1, .banner h1');
  if (h1 && !reduce) {
    var words = h1.textContent.trim().split(/\s+/);
    var esc = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = words.map(function (w, n) {
      return '<span class="w" aria-hidden="true"><span style="--w:' + n + '">' + w.replace(/[&<>]/g, function (c) { return esc[c]; }) + '</span></span>';
    }).join(' ');
  }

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

  // Scroll reveals for groups of images, cards and blocks (skipped for reduced motion)
  if (!reduce && 'IntersectionObserver' in window) {
    var groups = '.split > *, .cards > *, .gallery > *, .quotes > *, .timeline > li, .videos > *, .faq > details, .section-head, .standout, .standout-mr, .logos-wrap, .with-aside > *, .thoughts';
    var els = [].slice.call(document.querySelectorAll(groups)).filter(function (el) { return !el.closest('.hero'); });
    document.documentElement.classList.add('motion');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) {
      var siblings = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--i', Math.min(siblings, 6));
      el.classList.add('rv');
      io.observe(el);
    });
  }

  // Client logos: duplicate the row once so it can scroll in a seamless loop
  var logos = document.querySelector('.logos-wrap .logos');
  if (logos && !reduce) {
    [].slice.call(logos.children).forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      logos.appendChild(c);
    });
    logos.classList.add('marquee');
  }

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
