/* Bantay Sort — puzzle engine (level generator + solver).
   Shared by the game (browser / Android WebView) and by the Node test scripts. */
(function (root) {
  'use strict';

  // Small seeded random generator (mulberry32) so a level number always gives the same puzzle.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  var MODES = ['classic', 'timed', 'moves', 'mystery'];

  // Difficulty curve: how many colours a level has.
  function params(mode, level) {
    var c;
    if (level <= 1) c = 2; else if (level <= 3) c = 3; else if (level <= 7) c = 4;
    else if (level <= 14) c = 5; else if (level <= 25) c = 6; else if (level <= 45) c = 7;
    else if (level <= 80) c = 8; else if (level <= 140) c = 9; else c = 10;
    if (level > 10 && level % 5 === 0) c = Math.max(4, c - 1);      // a lighter level every 5th
    if (mode === 'mystery') c = Math.min(c, 8);                     // hidden balls are hard enough
    if (mode === 'timed') c = Math.min(c, 9);
    if (mode === 'daily') c = 7 + (level % 3);                      // 7..9 colours
    return { colors: c, empty: 2, cap: 4 };
  }

  function isUniform(t) { for (var i = 1; i < t.length; i++) if (t[i] !== t[0]) return false; return true; }
  function isSolved(tubes, cap) {
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i];
      if (t.length === 0) continue;
      if (t.length !== cap || !isUniform(t)) return false;
    }
    return true;
  }
  function canMove(tubes, cap, from, to) {
    if (from === to) return false;
    var a = tubes[from], b = tubes[to];
    if (!a || !b || a.length === 0 || b.length >= cap) return false;
    return b.length === 0 || b[b.length - 1] === a[a.length - 1];
  }
  function keyOf(tubes) {
    var parts = new Array(tubes.length);
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i], s = '';
      for (var j = 0; j < t.length; j++) s += String.fromCharCode(65 + t[j]);
      parts[i] = s;
    }
    parts.sort();
    return parts.join('|');
  }
  // Lower bound on remaining moves: every ball sitting above the sorted bottom run must move.
  function heuristic(tubes) {
    var h = 0;
    for (var i = 0; i < tubes.length; i++) {
      var t = tubes[i]; if (!t.length) continue;
      var k = 1; while (k < t.length && t[k] === t[0]) k++;
      h += t.length - k;
    }
    return h;
  }

  // Weighted A* search. Returns { moves:[[from,to],...], nodes } or null when not solved within maxNodes.
  function solve(tubesIn, cap, maxNodes) {
    maxNodes = maxNodes || 60000;
    var start = tubesIn.map(function (t) { return t.slice(); });
    if (isSolved(start, cap)) return { moves: [], nodes: 0 };
    var W = 2;
    var heap = [], seen = Object.create(null), nodes = 0;
    function push(n) {
      heap.push(n); var i = heap.length - 1;
      while (i > 0) { var p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; }
      heap[i] = n;
    }
    function pop() {
      var top = heap[0], last = heap.pop();
      if (heap.length) {
        var i = 0, n = heap.length;
        for (;;) {
          var l = 2 * i + 1, r = l + 1, m = i;
          var best = last.f;
          if (l < n && heap[l].f < best) { m = l; best = heap[l].f; }
          if (r < n && heap[r].f < best) { m = r; }
          if (m === i) break;
          heap[i] = heap[m]; i = m;
        }
        heap[i] = last;
      }
      return top;
    }
    var h0 = heuristic(start);
    push({ s: start, g: 0, f: W * h0, p: null, m: null });
    seen[keyOf(start)] = 0;
    while (heap.length) {
      var cur = pop();
      if (++nodes > maxNodes) return null;
      var s = cur.s, n = s.length;
      var usedEmpty = false;
      for (var j = 0; j < n; j++) {
        var tj = s[j];
        if (tj.length >= cap) continue;
        var emptyJ = tj.length === 0;
        if (emptyJ) { if (usedEmpty) continue; usedEmpty = true; }
        for (var i = 0; i < n; i++) {
          if (i === j) continue;
          var ti = s[i];
          if (!ti.length) continue;
          var ball = ti[ti.length - 1];
          if (!emptyJ && tj[tj.length - 1] !== ball) continue;
          var uni = isUniform(ti);
          if (uni && (ti.length === cap || emptyJ)) continue;   // never break a finished tube / shuffle a pure tube into an empty one
          var ns = s.slice();
          ns[i] = ti.slice(0, ti.length - 1);
          ns[j] = tj.concat(ball);
          var g = cur.g + 1, k = keyOf(ns);
          if (seen[k] !== undefined && seen[k] <= g) continue;
          seen[k] = g;
          var node = { s: ns, g: g, f: 0, p: cur, m: [i, j] };
          if (isSolved(ns, cap)) {
            var out = [], q = node;
            while (q.p) { out.push(q.m); q = q.p; }
            out.reverse();
            return { moves: out, nodes: nodes };
          }
          node.f = g + W * heuristic(ns);
          push(node);
        }
      }
    }
    return null;
  }

  // Build a level. Tries seeds until the solver proves the deal is solvable.
  function generate(mode, level, seedExtra) {
    var p = params(mode, level);
    var base = hashStr('bantay:' + mode + ':' + level + ':' + (seedExtra || ''));
    for (var attempt = 0; attempt < 60; attempt++) {
      var r = rng(base + attempt * 7919);
      var deal = [];
      for (var c = 0; c < p.colors; c++) for (var k = 0; k < p.cap; k++) deal.push(c);
      for (var i = deal.length - 1; i > 0; i--) {
        var j = Math.floor(r() * (i + 1)); var tmp = deal[i]; deal[i] = deal[j]; deal[j] = tmp;
      }
      var tubes = [];
      for (var t = 0; t < p.colors; t++) tubes.push(deal.slice(t * p.cap, (t + 1) * p.cap));
      for (var e = 0; e < p.empty; e++) tubes.push([]);
      var done = 0;
      for (t = 0; t < p.colors; t++) if (isUniform(tubes[t])) done++;
      if (done > 0 && p.colors > 2) continue;            // no free finished tubes
      if (isSolved(tubes, p.cap)) continue;
      var sol = solve(tubes, p.cap, 80000);
      if (!sol) continue;
      if (sol.moves.length < Math.min(3, p.colors)) continue;
      return { mode: mode, level: level, cap: p.cap, colors: p.colors, tubes: tubes, par: sol.moves.length, attempt: attempt };
    }
    return null;
  }

  // Replays a move list and checks every step is legal and the end state is solved.
  function verifySolution(tubesIn, cap, moves) {
    var s = tubesIn.map(function (t) { return t.slice(); });
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      if (!canMove(s, cap, m[0], m[1])) return false;
      s[m[1]].push(s[m[0]].pop());
    }
    return isSolved(s, cap);
  }

  var api = { rng: rng, hashStr: hashStr, MODES: MODES, params: params, isUniform: isUniform, isSolved: isSolved,
    canMove: canMove, solve: solve, generate: generate, verifySolution: verifySolution, heuristic: heuristic };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
