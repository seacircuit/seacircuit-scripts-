/* Sea Circuit — DE Home 2026 effects: charging bar, counters, video guard. No DOM changes outside .sch except the bar. */
(function () {
  if (window.__schFx) return; window.__schFx = 1;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) شريط الشحن أعلى الصفحة */
  var bar = document.createElement('div');
  bar.className = 'schx-bat';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i><b></b>';
  var fill = bar.firstChild, ticking = false;
  function onHome() { return !!document.querySelector('.sch'); }
  function upd() {
    ticking = false;
    var show = onHome();
    if (show && !bar.parentNode) document.body.appendChild(bar);
    bar.style.display = show ? '' : 'none';
    if (!show) return;
    var lang = (document.documentElement.lang || '').toLowerCase();
    bar.classList.toggle('rtl', lang.indexOf('en') !== 0);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    fill.style.width = (p * 100).toFixed(2) + '%';
    bar.classList.toggle('full', p > 0.985);
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);

  /* 2) عدّاد الأرقام */
  function count(el) {
    var raw = el.textContent.trim(), m = raw.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[1].replace(/,/g, ''), 10), suf = m[2];
    if (RM || !target) return;
    var t0 = null, dur = target > 100 ? 1400 : 1000;
    el.style.minWidth = el.offsetWidth + 'px';
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * e) + suf;
      if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
    }
    el.textContent = '0' + suf;
    requestAnimationFrame(step);
  }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); count(e.target); } });
  }, { threshold: 0.6 }) : null;

  /* 3) الفيديو: يتوقف خارج الشاشة، ولا يعمل مع «تقليل الحركة» */
  var vio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !RM) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.25 }) : null;

  function scan() {
    document.querySelectorAll('.sch-proof b i:not([data-x])').forEach(function (el) {
      el.setAttribute('data-x', '1'); if (io) io.observe(el);
    });
    document.querySelectorAll('.sch video:not([data-x])').forEach(function (v) {
      v.setAttribute('data-x', '1'); v.muted = true;
      if (RM) { v.removeAttribute('autoplay'); v.pause(); }
      if (vio) vio.observe(v);
    });
    upd();
  }
  scan();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  setInterval(scan, 1500);
})();
