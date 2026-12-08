/* Bantay Sort — ads layer.
   One place that decides WHEN an ad may show. It talks to the Android app through the
   "AndroidAds" bridge; in a normal browser it shows clearly labelled "Test Ad" placeholders.

   Timing comes from config.json (remote first, bundled copy as fallback):
     adsEnabled              true / false — master switch
     interstitialEvery       show a full-screen ad after every N finished levels
     interstitialMinGapSec   never two full-screen ads closer than this many seconds
     firstInterstitialLevel  no full-screen ad before this many levels have been finished

   AdMob policy kept here on purpose:
     - no ad when the app opens or closes, none during play; full-screen ads only between levels
     - rewarded ads only after the player taps a button that says so
     - the banner sits in its own strip, away from the game buttons                              */
(function (root) {
  'use strict';
  var DEFAULTS = { adsEnabled: true, interstitialEvery: 3, interstitialMinGapSec: 90, firstInterstitialLevel: 3 };
  var cfg = clone(DEFAULTS), cfgSource = 'built-in';
  var native = !!(root.AndroidAds && root.AndroidAds.isNative && root.AndroidAds.isNative());
  var TEST = /[?&]test=1/.test(root.location ? root.location.search : '');
  var KEY = 'bantay_sort_ads_v1';
  var st = load();
  var pendingReward = null, pendingInter = null, bannerOn = false, adOpen = false;

  function clone(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { sinceAd: s.sinceAd | 0, lastAt: +s.lastAt || 0, finished: s.finished | 0, shown: s.shown | 0 }; }
    catch (e) { return { sinceAd: 0, lastAt: 0, finished: 0, shown: 0 }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function now() { return root.__fakeNow ? root.__fakeNow() : Date.now(); }

  function applyConfig(j, source) {
    if (!j || typeof j !== 'object') return false;
    var c = clone(DEFAULTS);
    if (typeof j.adsEnabled === 'boolean') c.adsEnabled = j.adsEnabled;
    ['interstitialEvery', 'interstitialMinGapSec', 'firstInterstitialLevel'].forEach(function (k) {
      var v = Number(j[k]); if (isFinite(v) && v >= 0) c[k] = Math.floor(v);
    });
    if (c.interstitialEvery < 1) c.interstitialEvery = 1;
    cfg = c; cfgSource = source; return true;
  }
  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  // Remote config first (so ad timing can be changed without a new app version), then the bundled file, then built-in numbers.
  function init() {
    var remote = '';
    try { if (native && root.AndroidAds.configUrl) remote = root.AndroidAds.configUrl() || ''; } catch (e) {}
    if (!remote && root.BANTAY_CONFIG_URL) remote = root.BANTAY_CONFIG_URL;
    var local = function () {
      return fetchJson('config.json').then(function (j) { applyConfig(j, 'bundled config.json'); }).catch(function () { cfgSource = 'built-in'; });
    };
    var p = remote && /^https:\/\//.test(remote)
      ? fetchJson(remote).then(function (j) { if (!applyConfig(j, 'remote')) throw new Error('bad'); }).catch(local)
      : local();
    return p.then(function () { if (bannerOn) setBanner(true); return cfg; });
  }

  // ---- banner ----
  function setBanner(on) {
    bannerOn = !!on;
    var show = bannerOn && cfg.adsEnabled;
    if (native) { try { root.AndroidAds.setBannerVisible(show); } catch (e) {} return; }
    var el = document.getElementById('adBanner'); if (el) el.hidden = !show;
    document.body.classList.toggle('has-banner', show);
  }

  // ---- interstitial ----
  function shouldShowInterstitial() {
    if (!cfg.adsEnabled) return false;
    if (st.finished < cfg.firstInterstitialLevel) return false;
    if (st.sinceAd < cfg.interstitialEvery) return false;
    if (st.lastAt && now() - st.lastAt < cfg.interstitialMinGapSec * 1000) return false;
    return true;
  }
  // Called once for every finished level.
  function levelFinished() { st.finished++; st.sinceAd++; save(); }
  // Called between levels (after the player taps "Next"). Resolves when the game may continue.
  function maybeInterstitial() {
    if (!shouldShowInterstitial()) return Promise.resolve(false);
    return showInterstitial();
  }
  function markShown() { st.sinceAd = 0; st.lastAt = now(); st.shown++; save(); }
  function showInterstitial() {
    if (adOpen) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var done = function (shown) { adOpen = false; pendingInter = null; if (shown) markShown(); resolve(!!shown); };
      adOpen = true;
      if (native) {
        var ready = true; try { ready = root.AndroidAds.isInterstitialReady(); } catch (e) {}
        if (!ready) { try { root.AndroidAds.showInterstitial(); } catch (e) {} return done(false); }   // asks native to load one for next time
        pendingInter = done;
        try { root.AndroidAds.showInterstitial(); } catch (e) { done(false); }
        setTimeout(function () { if (pendingInter === done) done(false); }, 120000);
      } else placeholder('Interstitial', false, function () { done(true); });
    });
  }

  // ---- rewarded (only ever called from a button the player tapped) ----
  function rewardedReady() {
    if (!native) return true;
    try { return !!root.AndroidAds.isRewardedReady(); } catch (e) { return false; }
  }
  function showRewarded() {
    if (adOpen) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var done = function (earned) { adOpen = false; pendingReward = null; resolve(!!earned); };
      adOpen = true;
      if (native) {
        pendingReward = done;
        try { root.AndroidAds.showRewarded(); } catch (e) { done(false); }
        setTimeout(function () { if (pendingReward === done) done(false); }, 180000);
      } else placeholder('Rewarded', true, done);
    });
  }

  // Browser-only stand-in so the flow can be seen and tested without the Android app.
  function placeholder(kind, rewarded, cb) {
    var wait = TEST ? 0 : (rewarded ? 3 : 2);
    var el = document.createElement('div');
    el.className = 'test-ad';
    el.innerHTML = '<div class="test-ad-box"><div class="test-ad-tag">TEST AD</div><h3>' + kind + ' ad placeholder</h3>' +
      '<p>This is not a real advert. In the Android app a Google AdMob ' + kind.toLowerCase() + ' ad appears here.</p>' +
      '<button type="button" class="btn test-ad-close" disabled></button>' +
      (rewarded ? '<button type="button" class="btn ghost test-ad-skip">Close without reward</button>' : '') + '</div>';
    document.body.appendChild(el);
    var btn = el.querySelector('.test-ad-close'), skip = el.querySelector('.test-ad-skip');
    var left = wait;
    function tick() {
      if (left > 0) { btn.textContent = (rewarded ? 'Reward in ' : 'Close in ') + left + '…'; left--; setTimeout(tick, 1000); }
      else { btn.disabled = false; btn.textContent = rewarded ? 'Close — reward earned' : 'Close ad'; }
    }
    tick();
    btn.onclick = function () { el.remove(); cb(true); };
    if (skip) skip.onclick = function () { el.remove(); cb(false); };
  }

  // Callbacks the Android app fires.
  root.BantayNative = root.BantayNative || {};
  root.BantayNative.onRewardedResult = function (earned) { if (pendingReward) pendingReward(earned); };
  root.BantayNative.onInterstitialClosed = function (shown) { if (pendingInter) pendingInter(shown); };

  root.Ads = {
    init: init, setBanner: setBanner, levelFinished: levelFinished, maybeInterstitial: maybeInterstitial,
    shouldShowInterstitial: shouldShowInterstitial, showRewarded: showRewarded, rewardedReady: rewardedReady,
    isNative: function () { return native; }, isOpen: function () { return adOpen; },
    config: function () { return clone(cfg); }, configSource: function () { return cfgSource; },
    state: function () { return clone(st); }, _applyConfig: applyConfig,
    _reset: function () { st = { sinceAd: 0, lastAt: 0, finished: 0, shown: 0 }; save(); }
  };
})(window);
