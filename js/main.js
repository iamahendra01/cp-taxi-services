(function () {
  var PHONE_INTL = '919672328324';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var wa = function (text) { return 'https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text); };
  var body = document.body;

  /* ---------- Header: style change on scroll ---------- */
  var header = $('header');
  var OFF = ['border-border', 'bg-background/90', 'shadow-card', 'backdrop-blur-md'];
  var ON = ['border-transparent', 'bg-background'];
  function onScroll() {
    var s = window.scrollY > 12;
    OFF.forEach(function (c) { header.classList.toggle(c, s); });
    ON.forEach(function (c) { header.classList.toggle(c, !s); });
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var menu = $('#mobile-menu');
  function setMenu(open) {
    menu.hidden = !open;
    body.classList.toggle('lock', open);
  }
  $('#menu-open').addEventListener('click', function () { setMenu(true); });
  $$('[data-close-menu]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- Booking modal ---------- */
  var modal = $('#booking-modal');
  var form = $('#booking-form');
  var err = $('#booking-error');
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function openModal(trip) {
    form.reset();
    form.members.value = '2';
    form.date.min = today();
    err.hidden = true;
    var ok = $$('option', form.trip).some(function (o) { return o.value === trip || o.textContent === trip; });
    form.trip.value = ok ? trip : '';
    modal.hidden = false;
    body.classList.add('lock');
  }
  function closeModal() {
    modal.hidden = true;
    body.classList.remove('lock');
  }
  $$('[data-close-modal]').forEach(function (b) { b.addEventListener('click', closeModal); });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeModal();
      else if (!menu.hidden) setMenu(false);
    }
  });
  // every "Book Now" / "Get a custom quote" button opens the modal
  $$('button').forEach(function (b) {
    var t = b.textContent.trim();
    var isService = /Book this →$/.test(t);
    if (t !== 'Book Now' && t !== 'Get a custom quote' && !isService) return;
    b.addEventListener('click', function () {
      var card = b.closest('article');
      var h3 = (card || (isService ? b : null)) && $('h3', card || b);
      var name = h3 ? h3.textContent.trim() : '';
      var map = { 'Local Jaisalmer cab': 'Jaisalmer local cab', 'Airport & station transfers': 'Airport / railway transfer', 'Outstation taxi': 'Outstation taxi' };
      openModal(b.dataset.trip || (isService ? (map[name] || '') : name));
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = {
      name: form.name.value.trim(),
      phone: form.phone.value.replace(/\D/g, ''),
      trip: form.trip.value,
      date: form.date.value,
      members: form.members.value
    };
    var msg = null, n = parseInt(v.members, 10);
    if (!v.name) msg = 'Please enter your full name.';
    else if (v.phone.length !== 10) msg = 'Please enter a valid 10-digit mobile number.';
    else if (!v.trip) msg = 'Please choose a package or service.';
    else if (!v.date) msg = 'Please choose your travel date.';
    else if (v.date < today()) msg = 'Please choose today or a future date.';
    else if (!isFinite(n) || n < 1) msg = 'Please enter the number of travellers.';
    err.hidden = !msg;
    if (msg) { err.textContent = msg; return; }
    var text = ['*New Booking Enquiry*', '', 'Name: ' + v.name, 'Mobile: ' + v.phone, 'Trip: ' + v.trip,
      'Travel date: ' + v.date, 'Travellers: ' + v.members, '', 'Sent from CP Taxi Service Jaisalmer website'].join('\n');
    window.open(wa(text), '_blank', 'noopener');
    closeModal();
  });
  // quick-booking popup 5 seconds after the home page opens
  if (body.dataset.page === 'home') setTimeout(function () {
    if (!body.classList.contains('lock')) openModal('');
  }, 5000);

  /* ---------- Hero slideshow ---------- */
  var slides = $$('.hero-slide');
  var dots = $$('button[aria-label^="Show "]');
  var pauseBtn = $('#hero-pause');
  var pauseIcon = pauseBtn ? pauseBtn.innerHTML : '';
  var playIcon = '<svg viewBox="0 0 24 24" class="size-3.5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var cur = 0, paused = false, timer = null;
  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('active', k === cur); });
    dots.forEach(function (d, k) {
      var on = k === cur;
      d.classList.toggle('w-8', on);
      d.classList.toggle('bg-primary-glow', on);
      d.classList.toggle('w-3', !on);
      d.classList.toggle('bg-primary-foreground/50', !on);
    });
  }
  function start() { stop(); timer = setInterval(function () { show(cur + 1); }, 5000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  if (slides.length) dots.forEach(function (d, k) {
    d.addEventListener('click', function () { show(k); if (!paused) start(); });
  });
  if (pauseBtn) pauseBtn.addEventListener('click', function () {
    paused = !paused;
    pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    pauseBtn.innerHTML = paused ? playIcon : pauseIcon;
    if (paused) stop(); else start();
  });
  if (slides.length) start();

  /* ---------- Hero "Find my trip" form -> WhatsApp ---------- */
  if ($('#hero-form')) $('#hero-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var sel = $$('select', this).map(function (s) { return s.value || s.options[s.selectedIndex].text; });
    var text = ['Hello CP Taxi Service Jaisalmer, I want to plan a trip.', '', 'Where to: ' + sel[0], 'Travellers: ' + sel[1], 'Car: ' + sel[2]].join('\n');
    window.open(wa(text), '_blank', 'noopener');
  });

  /* ---------- Generic WhatsApp forms (plan trip / contact) ---------- */
  $$('form[data-wa-form]').forEach(function (f) {
    var box = $('[data-error]', f);
    var d = f.elements.date; if (d) d.min = today();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = f.elements, msg = null;
      if (!el.name.value.trim()) msg = 'Please enter your full name.';
      else if (el.phone.value.replace(/\D/g, '').length !== 10) msg = 'Please enter a valid 10-digit mobile number.';
      else if (el.date && el.date.value && el.date.value < today()) msg = 'Please choose today or a future date.';
      box.hidden = !msg;
      if (msg) { box.textContent = msg; return; }
      var lines = [f.dataset.title, ''];
      $$('[name]', f).forEach(function (i) {
        if (i.value && i.value.trim()) lines.push((i.dataset.label || i.name) + ': ' + i.value.trim());
      });
      lines.push('', 'Sent from CP Taxi Service Jaisalmer website');
      window.open(wa(lines.join('\n')), '_blank', 'noopener');
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('img', lb);
    $$('[data-lightbox]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        lbImg.src = a.getAttribute('href'); lbImg.alt = a.dataset.alt || '';
        lb.hidden = false; body.classList.add('lock');
      });
    });
    var closeLb = function () { lb.hidden = true; body.classList.remove('lock'); };
    lb.addEventListener('click', closeLb);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  }

  /* ---------- Scroll reveal ---------- */
  var items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
