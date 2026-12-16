/* Soft background music with an on/off button.
   If content.js names an audio file (music: "music/song.mp3") that file is played on a loop.
   Otherwise a slow, quiet piece in A minor is played by the browser itself (no download needed). */
{
const B = window.BOOK;
if (B.music !== false) {
const PREF = "gathering:music";
const wants = () => { try { return localStorage.getItem(PREF) !== "off" } catch { return true } };
const remember = on => { try { localStorage.setItem(PREF, on ? "on" : "off") } catch {} };

/* ---------- a recorded file ---------- */
function filePlayer(src) {
  const a = new Audio(src); a.loop = true; a.preload = "none"; a.volume = 0;
  let fade;
  const ramp = (to, done) => { clearInterval(fade); fade = setInterval(() => {
    a.volume = Math.max(0, Math.min(1, a.volume + (to > a.volume ? .04 : -.06)));
    if (Math.abs(a.volume - to) < .05) { a.volume = to; clearInterval(fade); done && done(); }
  }, 80); };
  return {
    start() { a.play().then(() => ramp(.55)).catch(() => {}); },
    stop() { ramp(0, () => a.pause()); },
  };
}

/* ---------- music played by the browser ---------- */
function synthPlayer() {
  let ctx, out, wet, timer, next = 0, bar = 0;
  const BAR = 7.5;                                           // seconds per chord: slow and calm
  // A minor: Am F C G | Am Dm F E   (each: bass, then three chord notes)
  const SONG = [[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62],
                [45,57,60,64],[38,57,62,65],[41,57,60,65],[40,56,59,64]];
  // a gentle tune over the chords: [beat in the bar (of 8), note]; 0 = rest
  const TUNE = [[[0,76],[3,72],[5,71],[6,69]],[[0,72],[3,69],[6,65]],[[0,67],[2,72],[4,76],[6,74]],[[0,71],[4,67],[6,74]],
                [[0,72],[2,71],[4,69],[6,76]],[[0,77],[3,74],[6,72]],[[0,72],[2,69],[4,72],[6,74]],[[0,71],[3,68],[6,71]]];
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    out.connect(comp).connect(ctx.destination);
    // a hall-like echo made from fading noise
    const len = ctx.sampleRate * 4.5, imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
    const verb = ctx.createConvolver(); verb.buffer = imp;
    wet = ctx.createGain(); wet.gain.value = .55;
    wet.connect(verb).connect(out);
  }
  function voice(freq, t, { type = "triangle", peak = .05, attack = 2, hold = BAR - 2, release = 3, cutoff = 1100, detune = 0 }) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = freq; o.detune.value = detune;
    f.type = "lowpass"; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + hold + release);
    o.connect(f).connect(g); g.connect(out); g.connect(wet);
    o.start(t); o.stop(t + attack + hold + release + .1);
  }
  function note(freq, t, peak = .07) {        // a soft piano-like note
    voice(freq, t, { type: "sine", peak, attack: .02, hold: 0, release: 3.2, cutoff: 2400 });
    voice(freq * 2, t, { type: "sine", peak: peak * .18, attack: .02, hold: 0, release: 1.6, cutoff: 3000 });
  }
  function playBar(i, t) {
    const [bass, ...chord] = SONG[i % SONG.length];
    voice(hz(bass), t, { type: "sine", peak: .07, attack: 1.5, cutoff: 500 });
    chord.forEach(m => { voice(hz(m), t, { peak: .028, detune: -7 }); voice(hz(m), t, { peak: .028, detune: 7 }); });
    // the tune rests every third time round, so it breathes
    if (Math.floor(i / SONG.length) % 3 !== 2)
      TUNE[i % TUNE.length].forEach(([beat, m]) => m && note(hz(m), t + beat * BAR / 8 + (Math.random() * .04)));
  }
  function schedule() {
    while (next < ctx.currentTime + BAR * 1.5) { playBar(bar++, next); next += BAR; }
  }
  return {
    start() {
      if (!ctx) setup();
      ctx.resume();
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(.9, now + 3);
      if (next < now) next = now + .1;
      schedule(); clearInterval(timer); timer = setInterval(schedule, 1000);
    },
    stop() {
      if (!ctx) return;
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(0, now + 1.5);
      clearInterval(timer);
      setTimeout(() => { if (!playing) { ctx.suspend(); next = 0; } }, 1700);
    },
  };
}

const player = B.music ? filePlayer(B.music) : synthPlayer();
let playing = false;

const btn = document.createElement("button");
btn.type = "button"; btn.className = "music";
btn.innerHTML = `<span class="bars" aria-hidden="true"><b></b><b></b><b></b></span>
  <svg class="note" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 18.5a3 3 0 1 1-2-2.83V5.5l12-2.5v12.5a3 3 0 1 1-2-2.83V7.1L9 8.8z"/></svg>
  <span class="lbl">Music</span>`;
const show = () => { btn.setAttribute("aria-pressed", playing); btn.classList.toggle("on", playing);
  btn.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on"); };
show();
document.body.appendChild(btn);

const start = () => { if (playing) return; playing = true; player.start(); show(); };
const stop = () => { playing = false; player.stop(); show(); };
btn.onclick = () => { playing ? stop() : start(); remember(playing); };

window.Music = {
  // called when the guest presses Enter on the sign-in screen
  begin() { if (wants()) start(); },
};
// returning guests: start on their first tap, unless they turned it off before
if (wants()) {
  const first = e => {
    if (btn.contains(e.target)) return;
    if (!document.getElementById("gate")?.classList.contains("hidden")) return;   // new guests: Enter starts it
    ["click", "keydown", "touchend"].forEach(t => removeEventListener(t, first, true));
    start();
  };
  ["click", "keydown", "touchend"].forEach(t => addEventListener(t, first, true));
}
}
}
