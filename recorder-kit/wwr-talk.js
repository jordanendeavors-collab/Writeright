/* We Write Right: Talk, made on this phone.
   Tap Talk, say it, tap Stop. The sound is recorded in memory only (never saved, never sent),
   then the on-phone speech engine (Moonshine tiny, in /recorder-kit/words/) turns it into words
   and they land in the message box. The engine downloads once from this site (about 43 MB),
   is kept on the phone, and then Talk works with no signal. No other server is used.

   Needs, loaded first: /recorder-kit/bh-recorder.js and /recorder-kit/words/bh-words.js
   Use: WWRTalk({ button: el, input: textarea, onText: fn, toast: fn })
*/
(function (root) {
  'use strict';
  var ENGINE = 'm2', KEY = 'wwr.talk.engine', MAX_MS = 10 * 60 * 1000;

  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sentence(t) { t = String(t || '').trim(); if (!t) return ''; return t.charAt(0).toUpperCase() + t.slice(1) + (/[.?!]$/.test(t) ? '' : '.'); }

  function WWRTalk(o) {
    var R = root.BHRecorder, W = root.BHWords, btn = o && o.button, inp = o && o.input;
    var toast = (o && o.toast) || function () {}, onText = (o && o.onText) || function () {};
    if (!btn || !inp || !R || !W || !R.canRecord() || !W.supported()) return null;
    var lbl = btn.querySelector('span') || btn, rec = null, state = 'idle';

    function paint(s, text) {
      state = s;
      btn.classList.toggle('on', s === 'recording' || s === 'starting');
      btn.setAttribute('aria-label', s === 'recording' ? 'Stop talking' : s === 'words' ? 'Making words, tap to cancel' : 'Talk');
      lbl.textContent = text || (s === 'recording' ? 'Stop' : s === 'starting' ? 'Starting…' : s === 'stopping' ? 'Saving…' : s === 'words' ? 'Words…' : 'Talk');
    }

    function addWords(lines) {
      var said = lines.map(function (l) { return sentence(l.text); }).filter(Boolean).join(' ');
      if (!said) return false;
      var base = inp.value;
      inp.value = (base && !/\s$/.test(base) ? base + ' ' : base) + said;
      try { inp.scrollTop = inp.scrollHeight; } catch (e) {}
      onText();
      return true;
    }

    function makeWords(r) {
      rec = null;
      if (!r || !r.blob || !r.blob.size) { paint('idle'); return; }
      paint('words');
      W.run(r.blob, {
        onProgress: function (p) {
          if (p.stage === 'download') {
            var pc = p.total ? Math.min(99, Math.round(p.loaded / p.total * 100)) : 0;
            paint('words', 'Engine ' + pc + '%');
          } else if (p.stage === 'words') paint('words', 'Words ' + (p.done + 1) + '/' + p.of);
        }
      }).then(function (lines) {
        lsSet(KEY, ENGINE);
        paint('idle');
        if (!addWords(lines || [])) toast('No words heard. Try again a little closer to the phone.');
      }, function (e) {
        paint('idle');
        if (e && e.message === 'cancelled') toast('Stopped. Nothing was added.');
        else toast('Talk couldn’t make words: ' + ((e && e.message) || 'unknown problem'));
      });
    }

    function start() {
      W.downloaded().then(function (have) {
        if (!have && lsGet(KEY) !== ENGINE && !root.confirm('Talk turns what you say into words on this phone. Nothing you say is sent anywhere.\n\nThe first time, the phone downloads the speech engine from wewriteright.com (about ' + W.DOWNLOAD_MB + ' MB, one time). Use Wi-Fi if your data is limited. After that, Talk works with no signal.\n\nDownload it and start?')) return;
        paint('starting');
        rec = R.create({
          keep: false, label: 'Talk', source: 'talk', maxMs: MAX_MS,
          onState: function (s) { if (s === 'recording' || s === 'stopping') paint(s); },
          onTick: function (ms) { if (state === 'recording') lbl.textContent = 'Stop ' + R.clock(ms); },
          onError: function (e) { toast((e && e.message) || 'The microphone stopped.'); },
          onStop: makeWords
        });
        rec.start().catch(function (e) {
          rec = null; paint('idle');
          toast((e && e.message) || 'The microphone didn’t start.');
        });
      });
    }

    btn.hidden = false;
    paint('idle');
    btn.onclick = function () {
      if (state === 'recording' && rec) { rec.stop(); return; }
      if (state === 'words') { W.cancel(); return; }
      if (state !== 'idle' || W.busy()) return;
      start();
    };
    return { stop: function () { if (rec) rec.stop(); }, state: function () { return state; } };
  }

  WWRTalk.ENGINE = ENGINE;
  WWRTalk.KEY = KEY;
  root.WWRTalk = WWRTalk;
})(typeof window !== 'undefined' ? window : this);
