/* Bantay Sort — tiny sound + vibration helper. All sounds are generated, no audio files. */
(function (root) {
  'use strict';
  var ctx = null, on = true, hapt = true;
  function ac() {
    if (!ctx) { var C = root.AudioContext || root.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!on) return; var a = ac(); if (!a) return;
    var t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  var S = {
    pick: function () { tone(520, 0.09, 'sine', 0.10, 0, 760); },
    drop: function () { tone(300, 0.12, 'triangle', 0.14, 0, 170); },
    bad: function () { tone(170, 0.16, 'square', 0.05, 0, 120); },
    tube: function () { tone(660, 0.1, 'sine', 0.12); tone(880, 0.12, 'sine', 0.12, 0.08); tone(1175, 0.18, 'sine', 0.1, 0.17); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.13, i * 0.1); }); },
    fail: function () { tone(392, 0.2, 'sawtooth', 0.06); tone(294, 0.3, 'sawtooth', 0.06, 0.18); },
    coin: function () { tone(988, 0.07, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); },
    tick: function () { tone(1200, 0.03, 'square', 0.03); },
    click: function () { tone(440, 0.05, 'sine', 0.06); },
    undo: function () { tone(420, 0.1, 'sine', 0.08, 0, 300); }
  };
  function vibrate(ms) {
    if (!hapt) return;
    try {
      if (root.AndroidAds && root.AndroidAds.vibrate) root.AndroidAds.vibrate(ms);
      else if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {}
  }
  root.Sfx = {
    play: function (n) { if (S[n]) { try { S[n](); } catch (e) {} } },
    vibrate: vibrate,
    setSound: function (v) { on = !!v; }, setHaptics: function (v) { hapt = !!v; },
    unlock: function () { if (on) ac(); },
    pause: function () { if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) {} } }
  };
})(window);
