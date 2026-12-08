/* Sea Circuit — DE Home 2026 (DE identity) effects: charging bar, counters, video guard. No DOM changes outside .sch except the bar. */
(function () {
  if (window.__dxFx) return; window.__dxFx = 1;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1) شريط الشحن أعلى الصفحة */
  var bar = document.createElement('div');
  bar.className = 'dxx-bat';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i>';
  var fill = bar.firstChild, ticking = false;
  function onHome() { return !!document.querySelector('.dx'); }
  var scroller = null;
  function metrics() {
    var el = scroller, d = document.scrollingElement || document.documentElement;
    if (el && el.scrollHeight - el.clientHeight > 200) return [el.scrollTop, el.scrollHeight - el.clientHeight];
    var top = window.pageYOffset || d.scrollTop || document.body.scrollTop || 0;
    return [top, Math.max(d.scrollHeight, document.body.scrollHeight) - window.innerHeight];
  }
  function upd() {
    ticking = false;
    var show = onHome();
    if (show && !bar.parentNode) document.body.appendChild(bar);
    bar.style.display = show ? '' : 'none';
    if (!show) return;
    var lang = (document.documentElement.lang || '').toLowerCase();
    var en = lang.indexOf('en') === 0 || document.body.className.indexOf('en') > -1 && document.body.className.indexOf('ar') < 0;
    bar.classList.toggle('rtl', !en);
    var m = metrics(), p = m[1] > 0 ? Math.min(1, Math.max(0, m[0] / m[1])) : 0;
    fill.style.width = (p * 100).toFixed(2) + '%';
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
  document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.nodeType === 1 && t !== document.body && t !== document.documentElement) scroller = t; req(); }, { capture: true, passive: true });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);

  /* 2) عدّاد الأرقام */
  function count(el) {
    var raw = el.textContent.trim(), m = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m || RM) return;
    var num = m[1].replace(/,/g, ''), target = parseFloat(num), suf = m[2];
    if (!target) return;
    var dec = (num.split('.')[1] || '').length, comma = m[1].indexOf(',') > -1;
    function fmt(v) { var s = v.toFixed(dec); return comma ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : s; }
    var t0 = null, dur = target > 100 ? 1400 : 1000;
    el.style.minWidth = el.offsetWidth + 'px';
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(target * e) + suf;
      if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
    }
    el.textContent = fmt(0) + suf;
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
    document.querySelectorAll('.dx-proof b bdi:not([data-x])').forEach(function (el) {
      el.setAttribute('data-x', '1'); if (io) io.observe(el);
    });
    document.querySelectorAll('.dx video:not([data-x])').forEach(function (v) {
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

(function(){if(window.__dxJump)return;window.__dxJump=1;
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#dx-"]');if(!a)return;
var t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;e.preventDefault();e.stopPropagation();
t.scrollIntoView({behavior:'smooth',block:'start'});},true);})();
