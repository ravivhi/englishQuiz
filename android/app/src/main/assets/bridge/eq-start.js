// Runs in the app's WebView before the game's own scripts (MainActivity injects it at document start).
(function () {
  // 1. No service worker: the files are already inside the app, and a worker would fetch the live site instead.
  try { delete Navigator.prototype.serviceWorker; } catch (e) {}

  // 2. Android's WebView has no Web Speech API: window.speechSynthesis is rebuilt here on top of the phone's own
  //    text-to-speech engine (the Java bridge EnglishQuizTTS), so the game's English words are still read aloud.
  var tts = window.EnglishQuizTTS;
  if (tts) {
    var Utterance = function (text) {
      this.text = text || ''; this.lang = 'en-US'; this.rate = 1; this.pitch = 1; this.voice = null; this.volume = 1;
      this.onend = null; this.onerror = null;
    };
    var english = [{ name: 'Android English', lang: 'en-US', localService: true, default: true, voiceURI: 'android-en' }];
    var seq = 0, pending = {};
    var synth = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices: function () { return tts.hasVoice() ? english : []; },
      speak: function (u) {
        var id = 'u' + (++seq);
        pending[id] = u;
        var vol = (u.volume === undefined || u.volume === null || isNaN(+u.volume)) ? 1 : +u.volume;
        tts.speak(String(u.text || ''), +u.rate || 1, +u.pitch || 1, vol, id);
      },
      cancel: function () { pending = {}; tts.stop(); },
      pause: function () {}, resume: function () {},
      addEventListener: function () {}, removeEventListener: function () {}
    };
    try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true }); }
    catch (e) { window.speechSynthesis = synth; }
    window.SpeechSynthesisUtterance = Utterance;
    // from Java: an utterance ended (or failed)
    window.__eqTtsDone = function (id) {
      var u = pending[id];
      delete pending[id];
      if (u && typeof u.onend === 'function') { try { u.onend({ type: 'end' }); } catch (e) {} }
    };
    // from Java: the engine is ready, the game may read the voice list again
    window.__eqVoicesReady = function () {
      if (typeof synth.onvoiceschanged === 'function') { try { synth.onvoiceschanged(); } catch (e) {} }
    };
  }

  // 3. The progress brought over from the old Chrome app (once, on the first start): written into this WebView's
  //    storage before the game reads it, together with the player's sign-in, so the name, friends and duels stay
  //    theirs (Firebase finds the sign-in under this key and keeps it).
  var app = window.EnglishQuizApp;
  var moved = app && app.takeMove();
  if (moved) {
    try {
      var m = JSON.parse(moved), data = JSON.parse(m.data || '{}');
      // it replaces what this app saved before the move (a game started empty), but only with real progress
      if (Object.keys(data).length) {
        Object.keys(localStorage).forEach(function (k) { if (/^englishquiz|^englishpractice/i.test(k)) localStorage.removeItem(k); });
        Object.keys(data).forEach(function (k) { try { localStorage.setItem(k, data[k]); } catch (e) {} });
      }
      if (m.auth) {
        // this app's own sign-in (made while it played empty) would win over the old one: it goes first
        try { indexedDB.deleteDatabase('firebaseLocalStorageDb'); } catch (e) {}
        localStorage.setItem('firebase:authUser:AIzaSyCGMszu_Wg7ttVZNehGT5wTyVnKQFRQopo:[DEFAULT]', m.auth);
      }
    } catch (e) {}
    app.moveRestored();
    // injected late (an old WebView): the game may have started already without it
    if (window.__eqLate) location.reload();
  }
})();
