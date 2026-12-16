/* We Write Right speller: finds one clear fix for a word that isn't in the dictionary.
   Runs on the device. Uses WWR_SPELL (words, most common first). Weighs typing slips:
   swapped letters, doubled or missed letters, neighbouring keys and vowel mix-ups cost less. */
var WWRSPELL = (function () {
  var RANK = null, OK = null, N = 0;
  var A = 'abcdefghijklmnopqrstuvwxyz', V = 'aeiouy';
  var ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], POS = {};
  ROWS.forEach(function (r, y) { for (var x = 0; x < r.length; x++) POS[r[x]] = [x + y * 0.5, y]; });
  function near(a, b) { var p = POS[a], q = POS[b]; return p && q && Math.abs(p[0] - q[0]) <= 1.01 && Math.abs(p[1] - q[1]) <= 1; }
  function init() {
    if (RANK) return;
    RANK = new Map();
    var L = (typeof WWR_SPELL === 'string' ? WWR_SPELL : '').split(' ');
    for (var i = 0; i < L.length; i++) if (L[i] && !RANK.has(L[i])) RANK.set(L[i], i + 1);
    N = L.length;
    OK = new Set((typeof WWR_OK === 'string' ? WWR_OK : '').split(' '));
  }
  function rank(w) { init(); return RANK.get(w) || 0; }
  function known(w) { init(); return RANK.has(w) || OK.has(w); }
  function subCost(a, b) { return near(a, b) ? 0.7 : (V.indexOf(a) >= 0 && V.indexOf(b) >= 0) ? 0.75 : 1; }
  // All one-step changes of w, each with its cost: [word, cost]
  function edits1(w, out) {
    var n = w.length, i, j, c;
    for (i = 0; i < n; i++) {
      // extra letter typed (cheaper when it doubles its neighbour)
      out.push([w.slice(0, i) + w.slice(i + 1), (w[i] === w[i - 1] || w[i] === w[i + 1]) ? 0.5 : 0.9]);
      if (i < n - 1 && w[i] !== w[i + 1]) out.push([w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), i === 0 ? 0.1 : 0.6]); // a swap at the start pays the first-letter cost below
      for (j = 0; j < 26; j++) { c = A[j]; if (c !== w[i]) out.push([w.slice(0, i) + c + w.slice(i + 1), subCost(w[i], c)]); }
    }
    for (i = 0; i <= n; i++) for (j = 0; j < 26; j++) {
      c = A[j];
      // missed letter: cheaper when it doubles a neighbour, is a vowel, is the h of wh/ch/sh/th, or finishes a cut-off word
      out.push([w.slice(0, i) + c + w.slice(i), (c === w[i - 1] || c === w[i]) ? 0.5 : (c === 'h' && 'wcst'.indexOf(w[i - 1]) >= 0) ? 0.5 : V.indexOf(c) >= 0 ? 0.65 : i === n ? 0.7 : 0.8]);
    }
    // the first letter is rarely the slip
    for (i = 0; i < out.length; i++) if (out[i][0][0] !== w[0]) out[i][1] += 0.4;
    return out;
  }
  // American spellings win when the closest word is the British one
  var US = {};
  'licence:license colour:color favour:favor honour:honor behaviour:behavior centre:center theatre:theater metre:meter organise:organize realise:realize recognise:recognize apologise:apologize analyse:analyze travelled:traveled travelling:traveling cancelled:canceled cancelling:canceling defence:defense offence:offense grey:gray jewellery:jewelry programme:program tyre:tire cheque:check neighbour:neighbor labour:labor humour:humor'.split(' ').forEach(function (p) { p = p.split(':'); US[p[0]] = p[1]; });
  var K = 2.8, M = 0.4;
  var cache = new Map();
  /* Best fix for an unknown lowercase word, or null when there isn't one clear fix.
     opts.known(w): extra words to accept (learned words). opts.boost(w): score bonus (learned words, context). */
  function correct(w, opts) {
    init(); opts = opts || {};
    if (!w || w.length < 3 || w.length > 24 || /[^a-z']/.test(w) || known(w)) return null;
    if (opts.known && opts.known(w)) return null;
    var key = (opts.fast ? '~' : '') + w; if (!opts.boost && cache.has(key)) return cache.get(key);
    if (/(.)\1\1/.test(w)) { // a held key: grammmmer, thankssss, pleeease -> squeeze the run to two letters, then to one
      var two2 = w.replace(/(.)\1{2,}/g, '$1$1'), one1 = w.replace(/(.)\1{2,}/g, '$1');
      var pick = known(two2) ? two2 : known(one1) ? one1 : (correct(two2, opts) || correct(one1, opts));
      if (!opts.boost) cache.set(key, pick || null);
      return pick || null;
    }
    var best = {}, e1 = edits1(w, []), i, k, c, r;
    function take(c, cost) {
      if (c === w || !(cost < (best[c] || 9))) return;
      best[c] = cost;
    }
    for (i = 0; i < e1.length; i++) take(e1[i][0], e1[i][1]);
    var two = !opts.fast && w.length >= 4 && w.length <= 14;
    if (two) for (i = 0; i < e1.length; i++) {
      var e2 = edits1(e1[i][0], []);
      for (k = 0; k < e2.length; k++) { c = e2[k][0]; if (RANK.has(c)) take(c, e1[i][1] + e2[k][1]); }
    }
    // a word cut off before its -ing (missi, goi): treat the missing ng as one small slip
    if (/[^aeiou]i$/.test(w) && RANK.has(w + 'ng')) take(w + 'ng', 0.5);
    var scored = [];
    for (c in best) {
      r = RANK.get(c);
      var extra = opts.boost ? opts.boost(c) : 0;
      if (!r && !extra) continue;
      var cost = best[c];
      if (cost > 1.95) continue;
      var s = -Math.log((r || 60000) + 200) - K * cost + extra;
      if (cost > 1.1 && (r || 1e9) > 40000 && !extra) continue; // two slips away and a rare word: too much of a guess
      scored.push([c, s, cost]);
    }
    scored.sort(function (a, b) { return b[1] - a[1]; });
    if (opts.debug) return scored.slice(0, 5);
    var out = null;
    if (scored.length && (scored.length === 1 || scored[0][1] - scored[1][1] >= M || (scored[0][1] >= scored[1][1] && scored[0][2] <= scored[1][2] - 0.5))) out = scored[0][0];
    if (out && w.length <= 3 && best[out] > 0.6) out = null; // short words: only a clear slip like teh or adn
    if (out && w.length === 4 && best[out] > 0.9 && !(best[out] <= 1.4 && RANK.get(out) <= 300 && scored[1] && scored[0][1] - scored[1][1] >= 0.9)) out = null; // wikk -> will: two next-door keys, a very common word, a clear winner
    if (w.length >= 6 && (!out || best[out] >= 0.9)) { // two words run together: latertoday -> later today, pickedup -> picked up
      var bestSplit = null, bestSum = 1e9;
      for (i = 2; i <= w.length - 2; i++) {
        var a = w.slice(0, i), b = w.slice(i), ra = RANK.get(a), rb = RANK.get(b);
        if (ra && rb && ra <= 15000 && rb <= 15000 && (out ? ra <= 3000 && rb <= 3000 : true) && ra + rb < bestSum) { bestSum = ra + rb; bestSplit = a + ' ' + b; }
      }
      if (bestSplit) out = bestSplit;
    }
    if (out && US[out]) out = US[out];
    if (!opts.boost) cache.set(key, out);
    return out;
  }
  function suggestions(w, n) {
    init();
    var e1 = edits1(w, []), seen = {}, out = [];
    e1.forEach(function (p) { var r = RANK.get(p[0]); if (r && !seen[p[0]]) { seen[p[0]] = 1; out.push([p[0], -Math.log(r + 200) - 2.4 * p[1]]); } });
    out.sort(function (a, b) { return b[1] - a[1]; });
    return out.slice(0, n || 3).map(function (x) { return x[0]; });
  }
  // A word with letters skipped in the middle (punctio -> punctuation): same first five letters,
  // every typed letter in order, at most five letters missing, and one clear common word.
  var PRE = null, cut = new Map();
  function skipped(w) {
    if (w.length < 6 || w.length > 16) return null;
    if (cut.has(w)) return cut.get(w);
    if (!PRE) { PRE = new Map(); RANK.forEach(function (r, x) { if (x.length >= 7 && r <= 40000 && /^[a-z]+$/.test(x)) { var k = x.slice(0, 5), a = PRE.get(k); if (a) a.push(x); else PRE.set(k, [x]); } }); }
    var list = PRE.get(w.slice(0, 5)) || [], hits = [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (x.length <= w.length || x.length > w.length + 5) continue;
      for (var a = 0, b = 0; a < w.length && b < x.length; b++) if (w[a] === x[b]) a++;
      if (a === w.length) hits.push(x);
    }
    hits.sort(function (p, q) { return RANK.get(p) - RANK.get(q); });
    var out = hits.length && (hits.length === 1 || RANK.get(hits[1]) >= RANK.get(hits[0]) * 3) ? hits[0] : null;
    cut.set(w, out);
    return out;
  }
  function correct2(w, opts) {
    var r = correct(w, opts);
    if (r || (opts && (opts.fast || opts.debug || opts.boost))) return r;
    init();
    if (!w || /[^a-z]/.test(w) || known(w) || (opts && opts.known && opts.known(w))) return r;
    return skipped(w) || r;
  }
  return { correct: correct2, known: known, rank: rank, suggestions: suggestions, ready: function () { init(); return N > 0; }, _tune: function (k, m) { K = k; M = m; cache.clear(); } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = WWRSPELL;
