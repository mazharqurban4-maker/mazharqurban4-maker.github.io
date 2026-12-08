/* Bantay Sort — game screens and play logic. */
(function () {
  'use strict';
  var E = window.Engine, Ads = window.Ads, Sfx = window.Sfx;
  var $ = function (id) { return document.getElementById(id); };
  var TEST = /[?&]test=1/.test(location.search);
  var VERSION = '1.0.0';

  // ---------- data ----------
  var COLORS = [['#ff5a5f', '#a8242a'], ['#ffc233', '#b37a00'], ['#35c98f', '#167a52'], ['#4d9bff', '#1f5fc0'], ['#a66bff', '#5b2bb0'],
    ['#ff8a3d', '#b34f0e'], ['#2ec4d6', '#0f7482'], ['#ff6fb5', '#b02a70'], ['#b7d84a', '#6a8512'], ['#c9ced9', '#737a8c']];
  var MODES = {
    classic: { name: 'Classic', desc: 'No clock. Sort at your own pace.', unlock: 0 },
    timed: { name: 'Time Rush', desc: 'Finish before the clock runs out.', unlock: 4 },
    moves: { name: 'Move Limit', desc: 'Solve it in a set number of moves.', unlock: 7 },
    mystery: { name: 'Mystery', desc: 'Hidden marbles show when uncovered.', unlock: 10 }
  };
  var MODE_ORDER = ['classic', 'timed', 'moves', 'mystery'];
  var SKINS = {
    ball: [{ id: 'glossy', name: 'Glossy', price: 0 }, { id: 'candy', name: 'Candy', price: 150 }, { id: 'gem', name: 'Gems', price: 300 }, { id: 'neon', name: 'Neon', price: 400 }],
    tube: [{ id: 'glass', name: 'Glass', price: 0 }, { id: 'wood', name: 'Wood', price: 150 }, { id: 'neon', name: 'Neon', price: 250 }, { id: 'gold', name: 'Gold', price: 400 }],
    bg: [{ id: 'midnight', name: 'Midnight', price: 0 }, { id: 'sunset', name: 'Sunset', price: 100 }, { id: 'forest', name: 'Forest', price: 200 }, { id: 'ocean', name: 'Ocean', price: 200 }, { id: 'bazaar', name: 'Bazaar', price: 300 }]
  };
  var WHEEL = [20, 50, 30, 100, 40, 200, 25, 60];
  var FREE_UNDO = 5, FREE_HINT = 3, UNDO_PACK_COST = 20, HINT_COST = 25, MAX_EXTRA_SPINS = 3, MAX_FREE_COIN_ADS = 5, FREE_COIN_AD = 40, DAILY_REWARD = 100;
  var IC = {
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5L3.500 9.500 8 14"/><path d="M4 9.500h9.500a6 6 0 0 1 0 12H9"/></svg>',
    hint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.300 1 2.100h5c0-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z"/></svg>',
    tube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7M8.500 3v14a3 3 0 0 0 6 0V3M19 8v6M16 11h6" transform="translate(-3 0)"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.600-5.900"/><path d="M20 4v5h-5"/></svg>',
    daily: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
    spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17M6 6l12 12M18 6L6 18"/></svg>',
    skin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="8" cy="9" r="4.500"/><circle cx="16.500" cy="14.500" r="4.500"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="9" width="17" height="11.500" rx="2"/><path d="M12 9v11.500M3.500 13.500h17M12 9C9 9 7 7.500 7.500 5.500S11 4 12 9zM12 9c3 0 5-1.500 4.500-3.500S13 4 12 9z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/></svg>'
  };

  // ---------- saved progress ----------
  var KEY = 'bantay_sort_v1';
  function freshSave() {
    return { v: 1, coins: 60, mode: 'classic', levels: { classic: 1, timed: 1, moves: 1, mystery: 1 }, stars: {},
      owned: { ball: ['glossy'], tube: ['glass'], bg: ['midnight'] }, sel: { ball: 'glossy', tube: 'glass', bg: 'midnight' },
      set: { sound: true, haptics: true, marks: false },
      daily: { last: '', streak: 0 }, spin: { day: '', free: false, extra: 0 }, freeAds: { day: '', n: 0 }, resume: {}, wins: 0 };
  }
  var S = loadSave();
  function loadSave() {
    var d = freshSave();
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && raw.v === 1) {
        for (var k in d) if (raw[k] !== undefined && raw[k] !== null) d[k] = (typeof d[k] === 'object' && !Array.isArray(d[k])) ? Object.assign(d[k], raw[k]) : raw[k];
      }
    } catch (e) {}
    if (!MODES[d.mode]) d.mode = 'classic';
    d.coins = Math.max(0, d.coins | 0);
    return d;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function nowMs() { return window.__fakeNow ? window.__fakeNow() : Date.now(); }
  function today() { var d = new Date(nowMs()); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function yesterday() { var d = new Date(nowMs() - 86400000); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addCoins(n) { S.coins += n; persist(); paintCoins(); if (n > 0) Sfx.play('coin'); }
  function paintCoins() { var a = document.querySelectorAll('[data-coins]'); for (var i = 0; i < a.length; i++) a[i].textContent = S.coins; }
  function modeUnlocked(m) { return S.levels.classic > MODES[m].unlock; }

  // ---------- small UI helpers ----------
  var toastT = 0;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2200); }
  var sheetClosable = true, sheetOnClose = null;
  function sheet(html, opts) {
    opts = opts || {};
    sheetClosable = opts.closable !== false; sheetOnClose = opts.onClose || null;
    $('sheet').innerHTML = html; $('overlay').hidden = false;
    return $('sheet');
  }
  function closeSheet() { $('overlay').hidden = true; $('sheet').innerHTML = ''; var f = sheetOnClose; sheetOnClose = null; if (f) f(); }
  function tap(el, fn) { el.addEventListener('click', function (ev) { Sfx.unlock(); fn(ev); }); }
  function confetti() {
    var c = $('confetti'), html = '';
    for (var i = 0; i < 26; i++) html += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + COLORS[i % 8][0] + ';animation-delay:' + (Math.random() * 0.4).toFixed(2) + 's;animation-duration:' + (1.1 + Math.random() * 0.7).toFixed(2) + 's"></i>';
    c.innerHTML = html; setTimeout(function () { c.innerHTML = ''; }, 2300);
  }
  function applySkins() {
    $('app').className = 'bg-' + S.sel.bg + ' balls-' + S.sel.ball + ' tubes-' + S.sel.tube + (S.set.marks ? ' marks' : '');
    Sfx.setSound(S.set.sound); Sfx.setHaptics(S.set.haptics);
  }

  // ---------- screens ----------
  var screen = 'home', pageBack = null;
  function show(name) {
    screen = name;
    $('scrHome').hidden = name !== 'home'; $('scrGame').hidden = name !== 'game'; $('scrPage').hidden = name !== 'page';
    Ads.setBanner(name === 'game');                       // banner only on the play screen, in its own strip
    document.body.classList.toggle('native-banner', name === 'game' && Ads.isNative() && Ads.config().adsEnabled);
    if (name !== 'game') stopTimer();
    paintCoins();
  }
  function goHome() { saveResume(); G = null; renderHome(); show('home'); }
  function page(title, html, back) { $('pTitle').textContent = title; $('pBody').innerHTML = html; pageBack = back || goHome; show('page'); $('pBody').scrollTop = 0; }

  function renderHome() {
    var g = $('modeGrid'); g.innerHTML = '';
    MODE_ORDER.forEach(function (m) {
      var ok = modeUnlocked(m), b = document.createElement('button');
      b.className = 'mode' + (S.mode === m ? ' sel' : '') + (ok ? '' : ' locked'); b.dataset.mode = m;
      b.innerHTML = '<span class="lv">' + (ok ? 'Level ' + S.levels[m] : 'Locked') + '</span><b>' + MODES[m].name + '</b><small>' +
        (ok ? MODES[m].desc : 'Reach Classic level ' + (MODES[m].unlock + 1) + ' to unlock.') + '</small>';
      tap(b, function () {
        if (!ok) { toast('Reach Classic level ' + (MODES[m].unlock + 1) + ' to unlock ' + MODES[m].name + '.'); return; }
        S.mode = m; persist(); Sfx.play('click'); renderHome();
      });
      g.appendChild(b);
    });
    $('btnPlay').textContent = 'Play ' + MODES[S.mode].name + ' · Level ' + S.levels[S.mode];
    var dDone = S.daily.last === today();
    $('dailyState').textContent = dDone ? 'Done today · streak ' + S.daily.streak : 'New puzzle · +' + DAILY_REWARD + ' coins';
    document.querySelector('[data-go=daily]').classList.toggle('ready', !dDone);
    var sp = spinState();
    $('spinState').textContent = sp.free ? 'Free spin ready' : (sp.extraLeft > 0 ? 'Extra spin with an ad' : 'Come back tomorrow');
    document.querySelector('[data-go=spin]').classList.toggle('ready', sp.free);
    var fa = freeAdsLeft();
    $('freeState').textContent = fa > 0 ? 'Watch an ad · +' + FREE_COIN_AD : 'Come back tomorrow';
  }

  // ---------- the puzzle ----------
  var G = null, ballSeq = 0, timerId = 0, busy = false;
  function buildGame(mode, level, daySeed) {
    var gen = E.generate(mode, level, daySeed || '');
    if (!gen) gen = E.generate('classic', 3);
    var rule = mode === 'daily' ? 'classic' : mode;
    var g = { mode: mode, rule: rule, level: level, cap: gen.cap, par: gen.par, colors: gen.colors, moves: 0, history: [], sel: -1,
      undoLeft: FREE_UNDO, hintLeft: FREE_HINT, extraUsed: false, rescueUsed: false, over: false, tubes: [], extraIdx: -1,
      limit: 0, timeLeft: 0, startTubes: gen.tubes.map(function (t) { return t.slice(); }) };
    g.tubes = gen.tubes.map(function (t) {
      return t.map(function (c, i) { return { c: c, id: ++ballSeq, hid: rule === 'mystery' && i < t.length - 1 }; });
    });
    if (rule === 'moves') g.limit = Math.ceil(gen.par * 1.4) + 3;
    if (rule === 'timed') g.timeLeft = Math.round(25 + gen.par * 3.5);
    return g;
  }
  function plain(g) { return g.tubes.map(function (t) { return t.map(function (b) { return b.c; }); }); }
  function resumeKey(g) { return g.mode + ':' + g.level; }
  function saveResume() {
    if (!G || G.over || G.moves === 0) return;
    S.resume = { k: resumeKey(G), day: G.mode === 'daily' ? today() : '', moves: G.moves, undoLeft: G.undoLeft, hintLeft: G.hintLeft, extraUsed: G.extraUsed, rescueUsed: G.rescueUsed,
      extraIdx: G.extraIdx, limit: G.limit, timeLeft: G.timeLeft, tubes: G.tubes.map(function (t) { return t.map(function (b) { return [b.c, b.hid ? 1 : 0]; }); }) };
    persist();
  }
  function tryResume(g) {
    var r = S.resume;
    if (!r || r.k !== resumeKey(g) || !Array.isArray(r.tubes)) return;
    if (g.mode === 'daily' && r.day !== today()) return;
    // sanity check: same marbles as the generated level
    var count = {}, ok = true, n = 0;
    r.tubes.forEach(function (t) { t.forEach(function (b) { count[b[0]] = (count[b[0]] || 0) + 1; n++; }); if (t.length > g.cap) ok = false; });
    for (var c = 0; c < g.colors; c++) if (count[c] !== g.cap) ok = false;
    if (!ok || n !== g.colors * g.cap) return;
    g.tubes = r.tubes.map(function (t) { return t.map(function (b) { return { c: b[0], id: ++ballSeq, hid: !!b[1] }; }); });
    g.moves = r.moves | 0; g.undoLeft = r.undoLeft | 0; g.hintLeft = r.hintLeft | 0; g.extraUsed = !!r.extraUsed; g.rescueUsed = !!r.rescueUsed;
    g.extraIdx = typeof r.extraIdx === 'number' ? r.extraIdx : -1;
    if (g.rule === 'moves') g.limit = r.limit | 0 || g.limit;
    if (g.rule === 'timed') g.timeLeft = Math.max(10, r.timeLeft | 0);
    g.resumed = true;
  }
  function startLevel(mode, level, opts) {
    opts = opts || {};
    closeSheet();
    G = buildGame(mode, level, mode === 'daily' ? today() : '');
    if (!opts.fresh) tryResume(G); else if (S.resume && S.resume.k === resumeKey(G)) { S.resume = {}; persist(); }
    $('gTitle').textContent = mode === 'daily' ? 'Daily Challenge' : 'Level ' + level;
    $('gMode').textContent = mode === 'daily' ? today() : MODES[mode].name;
    var tip = '';
    if (mode === 'classic' && level === 1) tip = 'Tap a tube to lift its top marble, then tap another tube to drop it.';
    else if (mode === 'classic' && level === 2) tip = 'A marble can only land on the same colour or in an empty tube.';
    else if (G.rule === 'mystery' && level <= 2) tip = 'Grey marbles are hidden. Uncover one to see its colour.';
    else if (G.rule === 'timed' && level === 1) tip = 'Sort every colour before the clock reaches zero.';
    else if (G.rule === 'moves' && level === 1) tip = 'Plan ahead. You only have a set number of moves.';
    $('gTip').textContent = tip; $('gTip').hidden = !tip;
    show('game');
    layout(); renderBoard(); paintHud(); paintTools();
    if (G.rule === 'timed') startTimer();
    if (G.resumed) toast('Continuing where you left off');
  }

  function layout() {
    if (!G) return;
    var board = $('board'), n = G.tubes.length, rows = n <= 6 ? 1 : 2, per = Math.ceil(n / rows);
    var W = board.clientWidth - 16, H = board.clientHeight;
    var bw = (W / per - 12) / 1.24;
    var bh = (H - 14 * rows - 14) / (rows * G.cap + (rows - 1) * 1.25 + 1.2);
    var b = Math.floor(Math.max(22, Math.min(bw, bh, 56)));
    $('app').style.setProperty('--b', b + 'px');
    G.b = b; G.rows = rows; G.per = per;
  }
  function ballEl(b) {
    var el = document.createElement('div');
    el.className = 'ball' + (b.hid ? ' hid' : ''); el.id = 'b' + b.id;
    el.style.setProperty('--c', COLORS[b.c][0]); el.style.setProperty('--d', COLORS[b.c][1]);
    el.innerHTML = '<i>' + (b.c + 1) + '</i>';
    return el;
  }
  function slotBottom(i) { return (4 + i * G.b) + 'px'; }
  function renderBoard() {
    var board = $('board'); board.innerHTML = '';
    var n = G.tubes.length, row = null;
    for (var t = 0; t < n; t++) {
      if (t % G.per === 0) { row = document.createElement('div'); row.className = 'row'; board.appendChild(row); }
      var tube = document.createElement('div');
      tube.className = 'tube' + (t === G.extraIdx ? ' extra' : ''); tube.dataset.t = t;
      G.tubes[t].forEach(function (b, i) { var el = ballEl(b); el.style.bottom = slotBottom(i); tube.appendChild(el); });
      row.appendChild(tube);
    }
    markDone(false);
  }
  function tubeEl(t) { return $('board').querySelector('.tube[data-t="' + t + '"]'); }
  function tubeComplete(t) { var a = G.tubes[t]; if (a.length !== G.cap) return false; for (var i = 1; i < a.length; i++) if (a[i].c !== a[0].c || a[i].hid) return false; return !a[0].hid; }
  function markDone(sound) {
    var any = false;
    for (var t = 0; t < G.tubes.length; t++) {
      var el = tubeEl(t), done = tubeComplete(t);
      if (done && !el.classList.contains('done')) any = true;
      el.classList.toggle('done', done);
    }
    if (any && sound) { Sfx.play('tube'); Sfx.vibrate(18); }
  }
  function clearHints() { var a = $('board').querySelectorAll('.hint-from,.hint-to'); for (var i = 0; i < a.length; i++) a[i].classList.remove('hint-from', 'hint-to'); }
  function liftPx(t) { return -((G.cap - G.tubes[t].length) * G.b + G.b * 0.95 + 10); }
  function setLift(t, on) {
    var a = G.tubes[t]; if (!a.length) return;
    var el = $('b' + a[a.length - 1].id); if (!el) return;
    el.classList.toggle('lift', on); el.style.transform = on ? 'translateY(' + liftPx(t) + 'px)' : '';
  }
  function onTube(t) {
    if (!G || G.over || busy || Ads.isOpen()) return;
    clearHints();
    if (G.sel === -1) {
      if (!G.tubes[t].length) return;
      if (tubeComplete(t)) { Sfx.play('bad'); return; }
      G.sel = t; setLift(t, true); Sfx.play('pick'); Sfx.vibrate(8); return;
    }
    if (G.sel === t) { setLift(t, false); G.sel = -1; return; }
    var from = G.sel;
    if (E.canMove(plain(G), G.cap, from, t)) { doMove(from, t); return; }
    // not allowed: if the tapped tube has marbles, switch selection to it; otherwise shake
    var te = tubeEl(t); te.classList.remove('shake'); void te.offsetWidth; te.classList.add('shake');
    Sfx.play('bad'); Sfx.vibrate(30);
    if (G.tubes[t].length && !tubeComplete(t)) { setLift(from, false); G.sel = t; setLift(t, true); }
  }
  function doMove(from, to) {
    var ball = G.tubes[from][G.tubes[from].length - 1];
    var el = $('b' + ball.id), srcTube = tubeEl(from), dstTube = tubeEl(to);
    var first = el.getBoundingClientRect(), srcTop = srcTube.getBoundingClientRect().top, dstTop = dstTube.getBoundingClientRect().top;
    G.tubes[from].pop(); G.tubes[to].push(ball);
    var revealed = null, below = G.tubes[from][G.tubes[from].length - 1];
    if (below && below.hid) { below.hid = false; revealed = below.id; var be = $('b' + below.id); if (be) be.classList.remove('hid'); }
    G.history.push({ f: from, t: to, rev: revealed });
    G.moves++; G.sel = -1;
    el.classList.remove('lift'); el.classList.add('moving'); el.style.transform = '';
    el.style.bottom = slotBottom(G.tubes[to].length - 1); dstTube.appendChild(el);
    var last = el.getBoundingClientRect(), dx = first.left - last.left, dy = first.top - last.top;
    var upSrc = (srcTop - G.b - 8) - last.top, upDst = (dstTop - G.b - 8) - last.top;
    var done = function () { el.classList.remove('moving'); };
    if (el.animate) {
      var a = el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(' + dx + 'px,' + upSrc + 'px)', offset: 0.18 },
        { transform: 'translate(0px,' + upDst + 'px)', offset: 0.62 }, { transform: 'translate(0,0)' }], { duration: TEST ? 1 : 230, easing: 'ease-in-out' });
      a.onfinish = done; a.oncancel = done;
    } else done();
    Sfx.play('drop'); Sfx.vibrate(10);
    markDone(true); paintHud(); paintTools(); saveResume();
    afterMove();
  }
  function afterMove() {
    if (E.isSolved(plain(G), G.cap)) { win(); return; }
    if (G.rule === 'moves' && G.moves >= G.limit) { fail('moves'); return; }
    if (!anyUsefulMove()) setTimeout(function () { if (G && !G.over && !anyUsefulMove()) stuck(); }, 350);
  }
  function anyUsefulMove() {
    var p = plain(G), n = p.length;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      if (!E.canMove(p, G.cap, i, j)) continue;
      if (p[j].length === 0 && E.isUniform(p[i])) continue;     // moving a pure stack to an empty tube changes nothing
      return true;
    }
    return false;
  }
  function paintHud() {
    $('hudMoves').textContent = 'Moves ' + G.moves;
    var goal = $('hudGoal'); goal.classList.remove('warn');
    if (G.rule === 'moves') { var left = G.limit - G.moves; goal.hidden = false; goal.textContent = left + ' left'; goal.classList.toggle('warn', left <= 3); }
    else if (G.rule === 'timed') { goal.hidden = false; paintTime(); }
    else goal.hidden = true;
  }
  function paintTime() {
    var s = Math.max(0, G.timeLeft), el = $('hudGoal');
    el.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); el.classList.toggle('warn', s <= 10);
  }
  function paintTools() {
    $('tUndoN').textContent = G.undoLeft > 0 ? G.undoLeft : UNDO_PACK_COST + ' coins';
    $('tHintN').textContent = G.hintLeft > 0 ? G.hintLeft : HINT_COST + ' coins';
    $('tUndo').disabled = !G.history.length;
    $('tTube').disabled = G.extraUsed;
    $('tTubeN').textContent = G.extraUsed ? 'Used' : 'Ad';
  }
  function startTimer() {
    stopTimer();
    timerId = setInterval(function () {
      if (!G || G.over || G.rule !== 'timed' || Ads.isOpen() || !$('overlay').hidden || document.hidden || paused) return;
      G.timeLeft--; paintTime();
      if (G.timeLeft <= 10 && G.timeLeft > 0) Sfx.play('tick');
      if (G.timeLeft <= 0) fail('time');
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = 0; } }

  // ---------- tools ----------
  function undo() {
    if (!G || G.over || !G.history.length) return;
    if (G.undoLeft <= 0) {
      if (S.coins < UNDO_PACK_COST) { toast('Not enough coins for more undos.'); return; }
      addCoins(-UNDO_PACK_COST); G.undoLeft = FREE_UNDO; toast('5 more undos for ' + UNDO_PACK_COST + ' coins');
    }
    if (G.sel !== -1) { setLift(G.sel, false); G.sel = -1; }
    clearHints();
    var h = G.history.pop(), ball = G.tubes[h.t].pop();
    if (h.rev !== null) { var top = G.tubes[h.f][G.tubes[h.f].length - 1]; if (top && top.id === h.rev) { top.hid = true; var te = $('b' + top.id); if (te) te.classList.add('hid'); } }
    G.tubes[h.f].push(ball);
    var el = $('b' + ball.id); el.style.transform = ''; el.classList.remove('lift');
    el.style.bottom = slotBottom(G.tubes[h.f].length - 1); tubeEl(h.f).appendChild(el);
    G.undoLeft--; if (G.rule !== 'moves') G.moves = Math.max(0, G.moves - 1);
    Sfx.play('undo'); markDone(false); paintHud(); paintTools(); saveResume();
  }
  function hint() {
    if (!G || G.over) return;
    if (G.hintLeft <= 0 && S.coins < HINT_COST) { toast('Not enough coins for a hint.'); return; }
    var sol = E.solve(plain(G), G.cap, 45000);
    if (!sol || !sol.moves.length) { toast('No way through from here. Try Undo, Restart or + Tube.'); return; }
    if (G.hintLeft > 0) G.hintLeft--; else addCoins(-HINT_COST);
    if (G.sel !== -1) { setLift(G.sel, false); G.sel = -1; }
    clearHints();
    var m = sol.moves[0]; tubeEl(m[0]).classList.add('hint-from'); tubeEl(m[1]).classList.add('hint-to');
    G.lastHint = m; Sfx.play('click'); paintTools();
  }
  function addTube(free) {
    if (!G || G.extraUsed) return Promise.resolve(false);
    var go = function () {
      G.extraUsed = true; G.tubes.push([]); G.extraIdx = G.tubes.length - 1; G.over = false;
      if (G.sel !== -1) G.sel = -1;
      layout(); renderBoard(); paintTools(); saveResume(); toast('Extra tube added');
      return true;
    };
    if (free) return Promise.resolve(go());
    return Ads.showRewarded().then(function (ok) { if (!ok) { toast('No reward. The ad was not finished or is not ready yet.'); return false; } return go(); });
  }
  function askTube() {
    if (!G || G.over || G.extraUsed) return;
    var s = sheet('<h2>Extra tube</h2><p>Add one empty tube to this level by watching a short ad.</p><button class="btn" id="xYes">Watch ad<span class="ad-tag">AD</span></button><button class="btn ghost" id="xNo">No thanks</button>');
    tap(s.querySelector('#xYes'), function () { closeSheet(); addTube(false); });
    tap(s.querySelector('#xNo'), closeSheet);
  }
  function restart() {
    if (!G) return;
    var s = sheet('<h2>Restart level?</h2><p>The marbles go back to where they started.</p><button class="btn" id="rYes">Restart</button><button class="btn ghost" id="rNo">Keep playing</button>');
    tap(s.querySelector('#rYes'), function () { startLevel(G.mode, G.level, { fresh: true }); });
    tap(s.querySelector('#rNo'), closeSheet);
  }

  // ---------- end of level ----------
  function starsFor(g) { return g.moves <= Math.ceil(g.par * 1.25) ? 3 : (g.moves <= Math.ceil(g.par * 1.7) ? 2 : 1); }
  function starsHtml(n) { var h = '<div class="stars">'; for (var i = 0; i < 3; i++) h += IC.star.replace('<svg', '<svg class="' + (i < n ? 'on' : '') + '"'); return h + '</div>'; }
  function win() {
    G.over = true; stopTimer(); S.resume = {};
    var st = starsFor(G), isDaily = G.mode === 'daily', reward, firstDaily = false;
    if (isDaily) {
      firstDaily = S.daily.last !== today();
      if (firstDaily) { S.daily.streak = (S.daily.last === yesterday()) ? S.daily.streak + 1 : 1; S.daily.last = today(); }
      reward = firstDaily ? DAILY_REWARD + Math.min(S.daily.streak - 1, 6) * 10 : 10;
    } else {
      reward = 10 + st * 5;
      var k = G.mode + ':' + G.level; S.stars[k] = Math.max(S.stars[k] || 0, st);
      if (G.level === S.levels[G.mode]) S.levels[G.mode] = G.level + 1;
    }
    S.wins++; S.coins += reward; persist(); paintCoins();
    Ads.levelFinished();
    Sfx.play('win'); Sfx.vibrate(60); confetti();
    var mode = G.mode, level = G.level, doubled = false;
    setTimeout(function () {
      var unlockMsg = '';
      MODE_ORDER.forEach(function (m) { if (!isDaily && mode === 'classic' && level === MODES[m].unlock && MODES[m].unlock > 0) unlockMsg = '<p><b>' + MODES[m].name + '</b> mode is now unlocked.</p>'; });
      var s = sheet('<h2>' + (isDaily ? 'Daily solved!' : 'Level ' + level + ' clear!') + '</h2>' + starsHtml(st) +
        '<p>' + G.moves + ' moves' + (isDaily && firstDaily ? ' · day streak ' + S.daily.streak : '') + '</p>' +
        '<div class="reward"><i class="coin"></i><span id="wCoins">+' + reward + '</span></div>' + unlockMsg +
        '<button class="btn green" id="wDouble">Double coins<span class="ad-tag">AD</span></button>' +
        '<button class="btn" id="wNext">' + (isDaily ? 'Done' : 'Next level') + '</button>' +
        (isDaily ? '' : '<button class="btn ghost" id="wHome">Home</button>'), { closable: false });
      tap(s.querySelector('#wDouble'), function () {
        if (doubled) return;
        Ads.showRewarded().then(function (ok) {
          if (!ok) { toast('No reward. The ad was not finished or is not ready yet.'); return; }
          doubled = true; addCoins(reward); s.querySelector('#wCoins').textContent = '+' + reward * 2; s.querySelector('#wDouble').hidden = true;
        });
      });
      tap(s.querySelector('#wNext'), function () {
        // A full-screen ad may show here, between levels, only when config.json allows it.
        var after = function () { if (isDaily) { closeSheet(); goHome(); } else startLevel(mode, level + 1, { fresh: true }); };
        (doubled ? Promise.resolve(false) : Ads.maybeInterstitial()).then(after);
      });
      var h = s.querySelector('#wHome'); if (h) tap(h, function () { closeSheet(); goHome(); });
    }, TEST ? 60 : 650);
  }
  function fail(why) {
    if (!G || G.over) return;
    G.over = true; stopTimer(); Sfx.play('fail'); Sfx.vibrate(80);
    // Shown a moment later so the finger that made the last move cannot press a button by accident.
    setTimeout(function () { if (G && G.over) failSheet(why); }, TEST ? 60 : 450);
  }
  function failSheet(why) {
    var canRescue = !G.rescueUsed, label = why === 'time' ? '+30 seconds' : '+5 moves';
    var s = sheet('<h2>' + (why === 'time' ? 'Time is up' : 'Out of moves') + '</h2><p>' + (why === 'time' ? 'The clock ran out before every colour was sorted.' : 'You used all your moves for this level.') + '</p>' +
      (canRescue ? '<button class="btn green" id="fMore">' + label + '<span class="ad-tag">AD</span></button>' : '') +
      '<button class="btn" id="fRetry">Try again</button><button class="btn ghost" id="fHome">Home</button>', { closable: false });
    var m = s.querySelector('#fMore');
    if (m) tap(m, function () {
      Ads.showRewarded().then(function (ok) {
        if (!ok) { toast('No reward. The ad was not finished or is not ready yet.'); return; }
        G.rescueUsed = true; G.over = false; if (why === 'time') { G.timeLeft = 30; startTimer(); } else G.limit += 5;
        closeSheet(); paintHud();
      });
    });
    tap(s.querySelector('#fRetry'), function () { startLevel(G.mode, G.level, { fresh: true }); });
    tap(s.querySelector('#fHome'), function () { closeSheet(); G.over = true; S.resume = {}; persist(); goHome(); });
  }
  function stuck() {
    var s = sheet('<h2>No moves left</h2><p>Nothing useful can be moved. Undo a few steps, add a tube, or start the level again.</p>' +
      (G.history.length ? '<button class="btn" id="sUndo">Undo last move</button>' : '') +
      (G.extraUsed ? '' : '<button class="btn green" id="sTube">Add a tube<span class="ad-tag">AD</span></button>') +
      '<button class="btn ghost" id="sRestart">Restart level</button>');
    var u = s.querySelector('#sUndo'); if (u) tap(u, function () { closeSheet(); undo(); });
    var t = s.querySelector('#sTube'); if (t) tap(t, function () { closeSheet(); addTube(false); });
    tap(s.querySelector('#sRestart'), function () { startLevel(G.mode, G.level, { fresh: true }); });
  }

  // ---------- pages ----------
  function levelPage() {
    var m = S.mode, cur = S.levels[m], from = Math.max(1, cur - 34), h = '<p class="note" style="margin:0 0 12px">' + MODES[m].name + ' · you are on level ' + cur + '. Tap an earlier level to replay it.</p><div class="lv-grid">';
    for (var i = from; i <= cur + 5; i++) {
      var st = S.stars[m + ':' + i] || 0;
      h += '<button data-l="' + i + '" class="' + (i === cur ? 'cur' : (i > cur ? 'lock' : '')) + '">' + i + '<small>' + (st ? '★★★'.slice(0, st) : '&nbsp;') + '</small></button>';
    }
    page('Levels', h + '</div>');
    $('pBody').querySelectorAll('button[data-l]').forEach(function (b) {
      tap(b, function () { var l = +b.dataset.l; if (l > cur) { toast('Finish level ' + cur + ' first.'); return; } startLevel(m, l, { fresh: l !== cur }); });
    });
  }
  var shopTab = 'ball';
  function shopPage() {
    var h = '<div class="tabs"><button data-tab="ball" class="' + (shopTab === 'ball' ? 'on' : '') + '">Marbles</button><button data-tab="tube" class="' + (shopTab === 'tube' ? 'on' : '') + '">Tubes</button><button data-tab="bg" class="' + (shopTab === 'bg' ? 'on' : '') + '">Backgrounds</button></div><div class="skin-grid">';
    SKINS[shopTab].forEach(function (k) {
      var own = S.owned[shopTab].indexOf(k.id) >= 0, on = S.sel[shopTab] === k.id, pv;
      if (shopTab === 'ball') pv = '<div class="pv balls-' + k.id + '">' + [0, 3, 2].map(function (c) { return '<div class="ball" style="--c:' + COLORS[c][0] + ';--d:' + COLORS[c][1] + '"></div>'; }).join('') + '</div>';
      else if (shopTab === 'tube') pv = '<div class="pv tubes-' + k.id + '"><div class="tube"></div><div class="tube"></div></div>';
      else pv = '<div class="pv bg-' + k.id + '"></div>';
      h += '<div class="skin' + (on ? ' on' : '') + '">' + pv + '<b>' + k.name + '</b><button class="btn' + (own ? ' ghost' : '') + '" data-skin="' + k.id + '"' + (on ? ' disabled' : '') + '>' +
        (on ? 'In use' : (own ? 'Use' : '<i class="coin" style="width:16px;height:16px;vertical-align:-3px"></i> ' + k.price)) + '</button></div>';
    });
    page('Skins', h + '</div><p class="note">Skins are bought with coins you win in the game. Nothing here costs real money.</p>');
    $('pBody').querySelectorAll('[data-tab]').forEach(function (b) { tap(b, function () { shopTab = b.dataset.tab; shopPage(); }); });
    $('pBody').querySelectorAll('[data-skin]').forEach(function (b) {
      tap(b, function () {
        var id = b.dataset.skin, k = SKINS[shopTab].filter(function (x) { return x.id === id; })[0];
        if (S.owned[shopTab].indexOf(id) < 0) {
          if (S.coins < k.price) { toast('You need ' + (k.price - S.coins) + ' more coins.'); Sfx.play('bad'); return; }
          S.coins -= k.price; S.owned[shopTab].push(id); Sfx.play('coin');
        }
        S.sel[shopTab] = id; persist(); applySkins(); shopPage();
      });
    });
  }
  function settingsPage() {
    var sw = function (k, label, sub) { return '<button class="rowi" data-set="' + k + '"><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="sw' + (S.set[k] ? ' on' : '') + '"></span></button>'; };
    var cfg = Ads.config();
    page('Settings', '<div class="list">' + sw('sound', 'Sound') + sw('haptics', 'Vibration') + sw('marks', 'Number marks', 'Shows a number on every marble. Helps if colours are hard to tell apart.') +
      '<button class="rowi" id="sHow"><span>How to play</span><span>›</span></button>' +
      '<button class="rowi" id="sPriv"><span>Privacy policy</span><span>›</span></button>' +
      '<button class="rowi" id="sReset"><span>Reset progress<small>Clears levels, coins and skins on this phone.</small></span><span>›</span></button></div>' +
      '<p class="note">Bantay Sort ' + VERSION + ' · progress is saved on this device only.<br>Ads: ' + (cfg.adsEnabled ? 'on' : 'off') + ' · full-screen ad after every ' + cfg.interstitialEvery + ' levels, at least ' + cfg.interstitialMinGapSec + ' s apart, from level ' + cfg.firstInterstitialLevel + ' (' + Ads.configSource() + ').</p>');
    $('pBody').querySelectorAll('[data-set]').forEach(function (b) {
      tap(b, function () { var k = b.dataset.set; S.set[k] = !S.set[k]; persist(); applySkins(); if (k === 'haptics' && S.set[k]) Sfx.vibrate(25); if (k === 'sound' && S.set[k]) Sfx.play('click'); settingsPage(); });
    });
    tap($('sHow'), howTo);
    tap($('sPriv'), privacy);
    tap($('sReset'), function () {
      var s = sheet('<h2>Reset everything?</h2><p>All levels, coins and skins on this phone will be cleared. This cannot be undone.</p><button class="btn" id="zYes">Yes, reset</button><button class="btn ghost" id="zNo">Cancel</button>');
      tap(s.querySelector('#zYes'), function () { S = freshSave(); persist(); applySkins(); closeSheet(); goHome(); toast('Progress cleared'); });
      tap(s.querySelector('#zNo'), closeSheet);
    });
  }
  function howTo() {
    var s = sheet('<h2>How to play</h2><ol><li>Tap a tube to lift its top marble.</li><li>Tap another tube to drop it. It must land on the same colour or in an empty tube.</li><li>Fill every tube with one colour to clear the level.</li></ol>' +
      '<p class="left"><b>Undo</b> takes back a move. <b>Hint</b> shows the next good move. <b>+ Tube</b> adds one empty tube after a short ad.</p><button class="btn" id="hOk">Got it</button>');
    tap(s.querySelector('#hOk'), closeSheet);
  }
  function privacy() {
    var url = '';
    try { if (window.AndroidAds && AndroidAds.privacyUrl) url = AndroidAds.privacyUrl() || ''; } catch (e) {}
    if (!url) url = window.BANTAY_PRIVACY_URL || '';
    if (/^https:\/\//.test(url)) { try { if (window.AndroidAds && AndroidAds.openUrl) AndroidAds.openUrl(url); else window.open(url, '_blank', 'noopener'); } catch (e) {} return; }
    var s = sheet('<h2>Privacy</h2><p class="left">Your levels, coins and settings are stored only on this phone. The game has no account and we do not collect your name, contacts or location.</p>' +
      '<p class="left">The Android app shows adverts through Google AdMob. Google may use the device advertising ID and similar data to show and measure ads. You can reset or delete that ID in your phone\'s Google settings.</p><button class="btn" id="pvOk">Close</button>');
    tap(s.querySelector('#pvOk'), closeSheet);
  }
  function dailyPage() {
    var done = S.daily.last === today(), alive = done || S.daily.last === yesterday(), streak = alive ? S.daily.streak : 0, dots = '';
    for (var i = 1; i <= 7; i++) dots += '<span class="' + (i <= Math.min(streak, 7) ? 'on' : '') + '">' + i + '</span>';
    page('Daily Challenge', '<div class="center"><p class="bigtxt">One special puzzle every day, the same for every player.</p><div class="streak">' + dots + '</div>' +
      '<p class="bigtxt">' + (done ? 'Solved today. Come back tomorrow for a new one.' : 'Solve it for <b>+' + (DAILY_REWARD + Math.min(streak, 6) * 10) + ' coins</b>.') + '</p>' +
      '<p class="note">Day streak: ' + streak + '. Each day in a row adds 10 coins, up to +60.</p><button class="btn big" id="dGo" style="margin-top:16px">' + (done ? 'Play again (no reward)' : 'Play today\'s puzzle') + '</button></div>');
    tap($('dGo'), function () { var d = new Date(nowMs()); startLevel('daily', d.getDate() + d.getMonth() * 31, {}); });
  }
  function spinState() {
    if (S.spin.day !== today()) { S.spin = { day: today(), free: false, extra: 0 }; }
    return { free: !S.spin.free, extraLeft: MAX_EXTRA_SPINS - S.spin.extra };
  }
  function freeAdsLeft() { if (S.freeAds.day !== today()) S.freeAds = { day: today(), n: 0 }; return MAX_FREE_COIN_ADS - S.freeAds.n; }
  var wheelRot = 0, spinning = false;
  function spinPage() {
    var st = spinState(), labels = '';
    WHEEL.forEach(function (v, i) { labels += '<span style="transform:rotate(' + (i * 45 + 22.5) + 'deg)"><b>' + v + '</b></span>'; });
    page('Lucky Spin', '<div class="center"><div class="wheel-wrap"><div class="wheel-pin"></div><div class="wheel" id="wheel" style="transform:rotate(' + wheelRot + 'deg)">' + labels + '</div><div class="wheel-hub"></div></div>' +
      '<p class="bigtxt" id="spinMsg">' + (st.free ? 'Your free spin for today is ready.' : (st.extraLeft > 0 ? 'Free spin used. ' + st.extraLeft + ' extra spin' + (st.extraLeft > 1 ? 's' : '') + ' left today.' : 'No spins left today. Come back tomorrow.')) + '</p>' +
      (st.free ? '<button class="btn big" id="spGo" style="margin-top:14px">Spin</button>' : (st.extraLeft > 0 ? '<button class="btn green" id="spAd" style="margin-top:14px">Extra spin<span class="ad-tag">AD</span></button>' : '')) +
      '<p class="note">Every slice is a coin prize. One free spin a day, and up to ' + MAX_EXTRA_SPINS + ' more by choosing to watch an ad.</p></div>');
    var go = $('spGo'), ad = $('spAd');
    if (go) tap(go, function () { if (spinning) return; S.spin.free = true; persist(); doSpin(); });
    if (ad) tap(ad, function () {
      if (spinning) return;
      Ads.showRewarded().then(function (ok) { if (!ok) { toast('No reward. The ad was not finished or is not ready yet.'); return; } S.spin.extra++; persist(); doSpin(); });
    });
  }
  function doSpin() {
    spinning = true;
    var idx = typeof window.__spinIndex === 'number' ? window.__spinIndex : Math.floor(Math.random() * WHEEL.length);
    var w = $('wheel'), b1 = $('spGo'), b2 = $('spAd'); if (b1) b1.disabled = true; if (b2) b2.disabled = true;
    var target = 360 - (idx * 45 + 22.5), base = Math.ceil(wheelRot / 360) * 360 + 360 * 5;
    wheelRot = base + target;
    if (TEST) w.style.transition = 'none';
    w.style.transform = 'rotate(' + wheelRot + 'deg)';
    var ticks = 0, tk = setInterval(function () { if (++ticks > 16) clearInterval(tk); else Sfx.play('tick'); }, 210);
    setTimeout(function () {
      clearInterval(tk); spinning = false;
      var prize = WHEEL[idx]; addCoins(prize); Sfx.vibrate(40); confetti();
      var s = sheet('<h2>You won</h2><div class="reward"><i class="coin"></i><span>+' + prize + '</span></div><button class="btn" id="spOk">Collect</button>', { onClose: function () { if (screen === 'page') spinPage(); } });
      tap(s.querySelector('#spOk'), closeSheet);
    }, TEST ? 30 : 4200);
  }
  function freeCoins() {
    if (freeAdsLeft() <= 0) { toast('That is all for today. Come back tomorrow.'); return; }
    var s = sheet('<h2>Free coins</h2><p>Watch one short ad to get <b>+' + FREE_COIN_AD + ' coins</b>. ' + freeAdsLeft() + ' left today.</p><button class="btn green" id="fcYes">Watch ad<span class="ad-tag">AD</span></button><button class="btn ghost" id="fcNo">Not now</button>');
    tap(s.querySelector('#fcYes'), function () {
      closeSheet();
      Ads.showRewarded().then(function (ok) { if (!ok) { toast('No reward. The ad was not finished or is not ready yet.'); return; } S.freeAds.n++; addCoins(FREE_COIN_AD); toast('+' + FREE_COIN_AD + ' coins'); renderHome(); });
    });
    tap(s.querySelector('#fcNo'), closeSheet);
  }

  // ---------- wiring ----------
  function fillIcons() {
    var map = { 'ic-gear': 'gear', 'ic-back': 'back', 'ic-undo': 'undo', 'ic-hint': 'hint', 'ic-tube': 'tube', 'ic-restart': 'restart', 'ic-daily': 'daily', 'ic-spin': 'spin', 'ic-skin': 'skin', 'ic-gift': 'gift' };
    for (var cls in map) { var a = document.getElementsByClassName(cls); for (var i = 0; i < a.length; i++) a[i].innerHTML = IC[map[cls]]; }
  }
  var paused = false;
  function back() {                       // returns true when the game handled the back button
    if (Ads.isOpen()) return true;
    if (!$('overlay').hidden) { if (sheetClosable) closeSheet(); return true; }
    if (screen === 'page') { (pageBack || goHome)(); return true; }
    if (screen === 'game') { goHome(); return true; }
    return false;
  }
  window.BantayNative = window.BantayNative || {};
  window.BantayNative.onBack = back;
  window.BantayNative.onPause = function () { paused = true; saveResume(); Sfx.pause(); };
  window.BantayNative.onResume = function () { paused = false; if (screen === 'home') renderHome(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { saveResume(); Sfx.pause(); } });
  window.addEventListener('pagehide', saveResume);
  var rz = 0;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (G && screen === 'game') { var sel = G.sel; G.sel = -1; layout(); renderBoard(); if (sel >= 0) { G.sel = sel; setLift(sel, true); } } }, 120); });

  function boot() {
    fillIcons(); applySkins(); renderHome(); show('home');
    $('board').addEventListener('pointerdown', function (ev) {
      var t = ev.target.closest ? ev.target.closest('.tube') : null;
      if (!t) return; ev.preventDefault(); Sfx.unlock(); onTube(+t.dataset.t);
    });
    tap($('btnPlay'), function () { Sfx.play('click'); startLevel(S.mode, S.levels[S.mode], {}); });
    tap($('btnBack'), goHome); tap($('btnPageBack'), function () { (pageBack || goHome)(); });
    tap($('tUndo'), undo); tap($('tHint'), hint); tap($('tTube'), askTube); tap($('tRestart'), restart);
    tap($('btnFreeCoins'), freeCoins);
    tap($('gTitle'), function () { if (G && G.mode !== 'daily') { saveResume(); levelPage(); } });
    document.querySelectorAll('[data-go]').forEach(function (b) {
      tap(b, function () { Sfx.play('click'); var g = b.dataset.go; if (g === 'shop') shopPage(); else if (g === 'settings') settingsPage(); else if (g === 'daily') dailyPage(); else if (g === 'spin') spinPage(); });
    });
    $('overlay').addEventListener('click', function (ev) { if (ev.target === $('overlay') && sheetClosable) closeSheet(); });
    Ads.init().then(function () { show(screen); });
  }
  // Used by the automated tests only.
  window.Game = { state: function () { return G; }, save: function () { return S; }, plain: function () { return G ? plain(G) : null; }, start: startLevel, home: goHome,
    setSave: function (fn) { fn(S); persist(); applySkins(); if (screen === 'home') renderHome(); paintCoins(); }, screen: function () { return screen; }, back: back };
  boot();
})();
