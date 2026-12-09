/* GameNova v2. Plain JS, no library. Two jobs:
   1. Ad places: stay hidden unless assets/ads-config.js turns them on.
   2. Download page: start the real APK download after a short moment. */
(function () {
  'use strict';

  /* ---------- 1. ad places ---------- */
  function setUpAds() {
    var cfg = window.GN_ADS;
    if (!cfg || cfg.enabled !== true || !cfg.client || cfg.network !== 'adsense') return; /* ads off: do nothing */
    var boxes = document.querySelectorAll('.gn-ad[data-slot]');
    var used = 0;
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var unit = cfg.slots && cfg.slots[box.getAttribute('data-slot')];
      if (!unit) continue; /* no ad unit for this place: it stays hidden */
      var label = document.createElement('span');
      label.className = 'gn-ad-label';
      label.textContent = 'Advertisement';
      var inner = document.createElement('div');
      inner.className = 'gn-ad-box';
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', cfg.client);
      ins.setAttribute('data-ad-slot', unit);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      inner.appendChild(ins);
      box.appendChild(label);
      box.appendChild(inner);
      box.hidden = false;
      used++;
    }
    if (!used) return;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfg.client);
    document.head.appendChild(s);
    for (var j = 0; j < used; j++) { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
  }

  /* ---------- 2. download page ---------- */
  function setUpDownload() {
    var card = document.getElementById('dl');
    if (!card) return;
    var url = card.getAttribute('data-file');
    var wait = parseInt(card.getAttribute('data-wait'), 10) || 4;
    var msg = document.getElementById('dl-msg');
    var bar = document.getElementById('dl-bar');
    var man = document.getElementById('dl-manual');
    var started = false;
    var timer = null;

    function done(text) { if (msg) msg.textContent = text; if (bar) bar.style.width = '100%'; }
    function start() {
      if (started) return;
      started = true;
      if (timer) clearInterval(timer);
      done('Your download should have started.');
      var a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', '');
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      try { sessionStorage.setItem('gn-dl:' + url, '1'); } catch (e) {}
    }

    /* the manual link always works straight away; tapping it cancels the automatic start */
    if (man) man.addEventListener('click', function () {
      started = true;
      if (timer) clearInterval(timer);
      done('Your download has started.');
      try { sessionStorage.setItem('gn-dl:' + url, '1'); } catch (e) {}
    });

    /* do not start the same file twice in one visit (back button, refresh) */
    var already = false;
    try { already = sessionStorage.getItem('gn-dl:' + url) === '1'; } catch (e) {}
    if (already || /[?&]auto=0\b/.test(location.search)) {
      started = true;
      if (msg) msg.textContent = already ? 'Your download already started. Use the link below to get the file again.' : 'Use the link below to get the file.';
      if (bar) bar.style.width = '100%';
      return;
    }

    var left = wait;
    function tick() {
      if (started) return;
      if (left <= 0) { start(); return; }
      if (msg) msg.textContent = 'Your download is starting in ' + left + (left === 1 ? ' second…' : ' seconds…');
      if (bar) bar.style.width = Math.round(100 * (wait - left + 1) / (wait + 1)) + '%';
      left--;
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  function go() { setUpAds(); setUpDownload(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
