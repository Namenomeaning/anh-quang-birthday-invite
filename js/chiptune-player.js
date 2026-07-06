// 8-bit chiptune "Happy Birthday" synth (Web Audio API).
// Melody is public-domain; synthesized live so no audio file / license needed.
// Wired to the Winamp-style transport buttons in index.html.

(function () {
  "use strict";

  // Note frequencies (equal temperament, Hz)
  var N = {
    G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25,
    D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

  // [frequency, duration in beats] — classic Happy Birthday, 3/4 time
  var MELODY = [
    [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.C5, 1], [N.B4, 2],
    [N.G4, 0.75], [N.G4, 0.25], [N.A4, 1], [N.G4, 1], [N.D5, 1], [N.C5, 2],
    [N.G4, 0.75], [N.G4, 0.25], [N.G5, 1], [N.E5, 1], [N.C5, 1], [N.B4, 1], [N.A4, 2],
    [N.F5, 0.75], [N.F5, 0.25], [N.E5, 1], [N.C5, 1], [N.D5, 1], [N.C5, 2],
    [null, 2], // breath before the loop repeats
  ];

  var SEC_PER_BEAT = 0.55; // ~109 bpm

  var ctx = null;
  var master = null;
  var playing = false;
  var noteIndex = 0;
  var noteTimer = null;   // setTimeout advancing to the next note
  var clockTimer = null;  // setInterval updating the LCD time
  var elapsedMs = 0;      // accumulated listening time
  var lastTick = 0;       // performance.now() of last clock update

  var els = {};

  function fmtTime(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function renderTime() {
    if (els.time) els.time.textContent = fmtTime(elapsedMs);
  }

  // Play one square-wave note with a click-free gain envelope
  function playNote(freq, durSec) {
    if (freq == null) return; // rest
    var t0 = ctx.currentTime;
    var t1 = t0 + durSec * 0.92; // small staccato gap
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.18, t0 + 0.012);
    g.gain.setValueAtTime(0.18, Math.max(t0 + 0.013, t1 - 0.05));
    g.gain.linearRampToValueAtTime(0, t1);
    osc.connect(g).connect(master);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }

  function scheduleNext() {
    if (!playing) return;
    var note = MELODY[noteIndex];
    var durSec = note[1] * SEC_PER_BEAT;
    playNote(note[0], durSec);
    noteTimer = setTimeout(function () {
      noteIndex = (noteIndex + 1) % MELODY.length;
      scheduleNext();
    }, durSec * 1000);
  }

  function tickClock() {
    var now = performance.now();
    elapsedMs += now - lastTick;
    lastTick = now;
    renderTime();
  }

  function setPlayingUI(on) {
    if (els.player) els.player.classList.toggle("playing", on);
    if (els.play) els.play.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function play() {
    if (playing) return;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return; // no Web Audio support — buttons become no-ops
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    playing = true;
    setPlayingUI(true);
    lastTick = performance.now();
    clockTimer = setInterval(tickClock, 250);
    scheduleNext();
  }

  function pause() {
    if (!playing) return;
    playing = false;
    setPlayingUI(false);
    clearTimeout(noteTimer);
    clearInterval(clockTimer);
    tickClock(); // capture final slice
  }

  function stop() {
    pause();
    noteIndex = 0;
    elapsedMs = 0;
    renderTime();
  }

  function restart() {
    stop();
    play();
  }

  function bind(id, handler) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("click", handler);
    return el;
  }

  els.player = document.getElementById("player");
  els.time = document.getElementById("playerTime");
  els.play = bind("btnPlay", play);
  bind("btnPause", pause);
  bind("btnStop", stop);
  bind("btnPrev", restart);
  bind("btnNext", restart);
})();
