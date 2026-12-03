(function () {
  var M = window.Meridian;
  var doc = document;
  doc.documentElement.classList.add('js');
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }

  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var q = new URLSearchParams(location.search);
  var freezeAt = q.has('t') ? parseFloat(q.get('t')) : null;

  /* ---------- hero ---------- */
  var canvas = $('#stage'), poster = $('#poster'), caption = $('#caption'), pauseBtn = $('#pauseBtn'), hero = $('#hero');
  var h = null, heroVisible = true, tabVisible = !doc.hidden;

  function showPoster() { poster.hidden = false; canvas.style.display = 'none'; pauseBtn.hidden = true; }

  h = M.initHero(canvas, {
    freezeAt: freezeAt,
    preserve: q.has('shot'),
    isStatic: mq.matches,
    onLabel: function (txt) { caption.textContent = txt; }
  });
  M.hero = h;
  if (!h) { showPoster(); } else if (mq.matches) {
    h.setStatic(true);
    pauseBtn.hidden = true;
    caption.textContent = 'FORM 01 / 03 \u2014 AXIS TOWER';
  }

  function sync() {
    if (!h) return;
    var on = heroVisible && tabVisible;
    h.active = on && (!mq.matches || true);
    if (h.active) M.loop.kick();
  }
  if (h) {
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
    doc.addEventListener('visibilitychange', function () { tabVisible = !doc.hidden; sync(); });
    mq.addEventListener && mq.addEventListener('change', function () {
      h.setStatic(mq.matches);
      pauseBtn.hidden = mq.matches;
      if (mq.matches) caption.textContent = 'FORM 01 / 03 \u2014 AXIS TOWER';
      sync();
    });
    window.addEventListener('pagehide', function () { h.dispose(); });
    sync();
  }
  pauseBtn.addEventListener('click', function () {
    if (!h) return;
    var p = !h.isPaused();
    h.setPaused(p);
    pauseBtn.textContent = p ? 'Play' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
  });

  /* ---------- nav ---------- */
  var bar = $('.bar'), nav = $('#nav'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    bar.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    doc.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 900 && nav.classList.contains('open')) setMenu(false); });

  var links = $$('a', nav);
  var secs = ['statement', 'residences', 'gallery', 'enquire'].map(function (id) { return doc.getElementById(id); });
  function onScroll() {
    bar.classList.toggle('solid', window.scrollY > window.innerHeight * 0.6);
    var y = window.scrollY + window.innerHeight * 0.35, cur = -1;
    secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !mq.matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rev.forEach(function (n) { io.observe(n); });
  } else rev.forEach(function (n) { n.classList.add('in'); });

  /* ---------- residence art ---------- */
  $$('[data-art]').forEach(function (n) { n.innerHTML = M.renderArt(n.getAttribute('data-art')); });

  /* ---------- gallery ---------- */
  var grid = $('#grid'), tiles = M.tiles, lb = $('#lb'), lbArt = $('#lbArt'), lbCap = $('#lbCap'), lbIdx = 0, lastFocus = null;
  tiles.forEach(function (t, i) {
    var li = doc.createElement('li');
    li.setAttribute('data-cat', t.cat);
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'tile';
    b.setAttribute('aria-label', 'Open ' + t.title + ', ' + t.sub);
    b.innerHTML = '<span class="art">' + M.renderTile(t) + '</span><span class="cap" style="color:' + (t.id === 'glass' || t.id === 'steel' ? '#f4f3ef' : '#101010') + '"><span>' + t.title + '</span><span>' + t.sub + '</span></span>';
    b.addEventListener('click', function () { openLb(i); });
    li.appendChild(b); grid.appendChild(li);
  });
  $$('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-f');
      $$('.chip').forEach(function (x) { var on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('li', grid).forEach(function (li) { li.hidden = !(f === 'all' || li.getAttribute('data-cat') === f); });
    });
  });
  function visibleIdx() { var r = []; $$('li', grid).forEach(function (li, i) { if (!li.hidden) r.push(i); }); return r; }
  function showLb(i) {
    lbIdx = i; var t = tiles[i];
    lbArt.innerHTML = M.renderTile(t);
    lbCap.innerHTML = '<span>' + t.title + '</span><span>' + t.sub + '</span>';
  }
  function openLb(i) { lastFocus = doc.activeElement; showLb(i); lb.hidden = false; doc.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb() { lb.hidden = true; doc.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  function step(d) { var v = visibleIdx(); var p = v.indexOf(lbIdx); showLb(v[(p + d + v.length) % v.length]); }
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { step(-1); });
  $('#lbNext').addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  doc.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {
      var f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- enquiry ---------- */
  var form = $('#form'), done = $('#done'), sel = $('#f-res'), msg = $('#f-msg'), count = $('#count');
  $$('[data-enquire]').forEach(function (b) {
    b.addEventListener('click', function () {
      sel.value = b.getAttribute('data-enquire');
      clearErr(sel);
      var t = $('#enquire');
      t.scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, mq.matches ? 0 : 700);
    });
  });
  msg.addEventListener('input', function () { count.textContent = msg.value.length + ' / 500'; });

  function setErr(el, text) {
    var f = el.closest('.field'), e = doc.getElementById('e-' + ({ 'f-name': 'name', 'f-email': 'email', 'f-phone': 'phone', 'f-res': 'res', 'f-msg': 'msg', 'f-ok': 'ok' })[el.id]);
    if (f) f.classList.toggle('bad', !!text);
    el.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (e) e.textContent = text || '';
    return !text;
  }
  function clearErr(el) { setErr(el, ''); }
  var rules = {
    'f-name': function (v) { return v.trim().length < 2 ? 'Please enter your full name.' : ''; },
    'f-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address.'; },
    'f-phone': function (v) { v = v.trim(); if (!v) return ''; var d = v.replace(/\D/g, ''); return /^[+\d\s().-]+$/.test(v) && d.length >= 7 && d.length <= 15 ? '' : 'Enter a phone number with 7 to 15 digits.'; },
    'f-res': function (v) { return v ? '' : 'Choose a residence.'; },
    'f-msg': function (v) { return v.length > 500 ? 'Keep the message under 500 characters.' : ''; },
    'f-ok': function (v, el) { return el.checked ? '' : 'Please confirm to continue.'; }
  };
  function check(el) { return setErr(el, rules[el.id](el.value, el)); }
  Object.keys(rules).forEach(function (id) {
    var el = doc.getElementById(id);
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox' ? true : false) check(el); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    Object.keys(rules).forEach(function (id) { var el = doc.getElementById(id); if (!check(el) && !bad) bad = el; });
    if (bad) { bad.focus(); return; }
    var n = (Math.floor(Math.random() * 9000) + 1000);
    var ref = 'MRD-' + new Date().getFullYear() + '-' + n;
    var rec = { ref: ref, name: $('#f-name').value.trim(), email: $('#f-email').value.trim(), phone: $('#f-phone').value.trim(), residence: sel.value, message: msg.value.trim(), at: new Date().toISOString() };
    try { var all = JSON.parse(localStorage.getItem('meridian_enquiries') || '[]'); all.push(rec); localStorage.setItem('meridian_enquiries', JSON.stringify(all)); } catch (err) { /* storage may be blocked */ }
    $('#doneTitle').textContent = 'Thank you, ' + rec.name.split(/\s+/)[0] + '.';
    $('#doneText').textContent = 'Your enquiry about ' + (sel.value === 'Not sure yet' ? 'the Meridian residences' : sel.value) + ' is recorded for ' + rec.email + '. This is a concept site, so nothing has been sent and nobody will contact you.';
    $('#doneRef').textContent = 'REFERENCE ' + ref;
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('#again').addEventListener('click', function () {
    form.reset(); count.textContent = '0 / 500';
    $$('input,select,textarea', form).forEach(clearErr);
    done.hidden = true; form.hidden = false; $('#f-name').focus();
  });

  /* back to top */
  $('#toTop').addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: mq.matches ? 'auto' : 'smooth' }); });
  $('.mark').addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: mq.matches ? 'auto' : 'smooth' }); });
})();
