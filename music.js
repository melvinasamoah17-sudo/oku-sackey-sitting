/* Soft background music with an on/off button.
   content.js  music: ""                       ten quiet pieces played by the browser itself (no download)
               music: "music/hymn.mp3"         one recording, repeated
               music: ["music/1.mp3", ...]     several recordings, one after another
               music: false                    no music
   While the music is off, the button gently follows the visitor's mouse or finger so it is easy to find. */
{
const B = window.BOOK;
if (B.music !== false) {
const PREF = "gathering:music";
const wants = () => { try { return localStorage.getItem(PREF) !== "off" } catch { return true } };
const remember = on => { try { localStorage.setItem(PREF, on ? "on" : "off") } catch {} };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- recordings ---------- */
function filePlayer(list) {
  let i = Math.floor(Math.random() * list.length), fade;
  const a = new Audio(list[i]); a.preload = "none"; a.volume = 0; a.loop = list.length === 1;
  a.onended = () => { i = (i + 1) % list.length; a.src = list[i]; a.play().catch(() => {}); };
  const ramp = (to, done) => { clearInterval(fade); fade = setInterval(() => {
    a.volume = Math.max(0, Math.min(1, a.volume + (to > a.volume ? .04 : -.06)));
    if (Math.abs(a.volume - to) < .05) { a.volume = to; clearInterval(fade); done && done(); }
  }, 80); };
  return {
    // resolves true once sound is really playing, false if the browser blocked it
    start() { return a.play().then(() => (ramp(.55), true), () => false); },
    stop() { ramp(0, () => a.pause()); },
  };
}

/* ---------- ten pieces played by the browser ----------
   Each piece: key (lowest note of the scale), seconds per chord, chords as scale steps (1 = home chord),
   the instrument for the tune, and the tune: one line per chord of "beat:step" (beats 0–7, step 1–7 of the scale,
   # = raised, ' = one octave up, , = one octave down). Each piece is played twice, then the next one follows. */
const PIECES = [
  { title: "Evening light",     key: 57, bar: 7.5, voice: "piano",
    chords: [1, 6, 3, 7, 1, 4, 6, 5],
    tune: ["0:5' 3:3' 5:2' 6:1'", "0:3' 3:1' 6:6", "0:7, 2:3' 4:5' 6:4'", "0:2' 4:7 6:4'",
           "0:3' 2:2' 4:1' 6:5'", "0:6' 3:4' 6:3'", "0:3' 2:1' 4:3' 6:4'", "0:2' 3:7# 6:2'"] },
  { title: "Still waters",      key: 50, bar: 8.5, voice: "strings",
    chords: [1, 4, 7, 3, 6, 4, 5, 1],
    tune: ["0:1' 4:2'", "0:3' 4:4'", "0:5' 4:4'", "0:3' 4:2'", "0:3' 4:1'", "0:6 4:1'", "0:2' 2:7# 4:6 6:7#", "0:1'"] },
  { title: "Homeward",          key: 52, bar: 7,   voice: "flute",
    chords: [1, 3, 4, 1, 6, 3, 4, 5],
    tune: ["0:5 2:1' 4:2' 6:3'", "0:5' 3:3' 6:2'", "0:1' 2:6 4:1' 6:4'", "0:3' 4:1'",
           "0:3' 2:4' 4:3' 6:1'", "0:5' 4:3'", "0:4' 2:3' 4:2' 6:1'", "0:7# 4:2' 6:7#"] },
  { title: "Remembrance",       key: 48, bar: 8,   voice: "piano",
    chords: [1, 7, 6, 5, 4, 1, 4, 5],
    tune: ["0:3' 1:2' 2:1' 4:5", "0:7 2:2' 4:4' 6:2'", "0:1' 2:3' 4:6' 6:5'", "0:7# 4:5",
           "0:6 2:1' 4:4' 6:3'", "0:3' 2:5' 4:3' 6:1'", "0:1' 2:6 4:4 6:6", "0:5 2:7# 4:2' 6:7#"] },
  { title: "Lanterns",          key: 55, bar: 6.5, voice: "bell",
    chords: [1, 6, 4, 5, 1, 6, 2, 5],
    tune: ["0:1'' 2:5' 4:3' 6:5'", "0:3' 2:1' 4:6 6:1'", "0:6 2:1' 4:4' 6:6'", "0:5' 2:7#' 4:2'' 6:7#'",
           "0:1'' 2:7' 4:5' 6:3'", "0:1' 2:3' 4:6' 6:3'", "0:4' 2:6' 4:2' 6:4'", "0:2' 4:7# 6:5"] },
  { title: "Quiet hill",        key: 53, bar: 9,   voice: "organ",
    chords: [1, 4, 1, 5, 6, 4, 1, 5],
    tune: ["0:5 4:1'", "0:1' 2:6 4:4", "0:3 4:5", "0:7#, 4:2", "0:1 4:3", "0:4 2:6 4:1'", "0:5 2:3 4:2", "0:7#, 4:2"] },
  { title: "Morning will come", key: 59, bar: 7,   voice: "piano",
    chords: [1, 3, 7, 4, 6, 3, 4, 5],
    tune: ["0:1' 2:3' 4:5' 6:3'", "0:3' 2:5' 4:7 6:5'", "0:2' 2:4' 4:7' 6:5'", "0:4' 2:6' 4:1'' 6:6'",
           "0:3' 4:1'", "0:5' 2:3' 4:2' 6:3'", "0:4' 2:3' 4:1' 6:6", "0:7# 2:2' 4:4' 6:2'"] },
  { title: "Rest",              key: 57, bar: 8,   voice: "flute",
    chords: [6, 4, 1, 5, 6, 4, 3, 5],
    tune: ["0:3' 4:1'", "0:6 2:1' 4:4'", "0:3' 4:5'", "0:2' 4:7#", "0:1' 2:3' 4:6'", "0:4' 4:1'", "0:7 2:5 4:3'", "0:2' 4:7#"] },
  { title: "Psalm",             key: 50, bar: 8.5, voice: "organ",
    chords: [1, 6, 4, 5, 1, 4, 5, 1],
    tune: ["0:1' 2:1' 4:7 6:1'", "0:3' 4:1'", "0:6 2:1' 4:6 6:4", "0:5 4:7#,",
           "0:1' 2:2' 4:3' 6:1'", "0:4' 2:3' 4:2' 6:1'", "0:7# 2:1' 4:2'", "0:1'"] },
  { title: "Peace",             key: 52, bar: 8,   voice: "strings",
    chords: [1, 4, 6, 3, 4, 1, 2, 5],
    tune: ["0:5' 4:3'", "0:4' 4:1'", "0:1' 4:6", "0:5 4:7", "0:6 4:1'", "0:3' 4:5'", "0:4' 4:2'", "0:7# 4:2'"] },
];

function synthPlayer() {
  let ctx, out, verb, bus, timer, next = 0, active = false;
  let piece = Math.floor(Math.random() * PIECES.length), barNo = 0;   // each guest starts on a different piece
  const MINOR = [0, 2, 3, 5, 7, 8, 10];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // a scale step (1, 2, 3 …, may go past 7) to a note number; sharp = raised a half step (the leading note)
  const step = (key, s, sharp) => { const i = s - 1; return key + 12 * Math.floor(i / 7) + MINOR[((i % 7) + 7) % 7] + (sharp ? 1 : 0); };
  // three notes stacked on a scale step; chord 5 uses the raised 7th, which gives minor keys their pull home
  const chordNotes = (key, s) => [s, s + 2, s + 4].map(x => step(key, x, s === 5 && (x - 1) % 7 === 6));
  const parse = str => str.trim().split(/\s+/).map(t => {
    const [b, n] = t.split(":");
    const m = n && n.match(/^(\d)(#?)([',]*)$/); if (!m) return null;
    const oct = [...m[3]].reduce((o, c) => o + (c === "'" ? 1 : -1), 0);
    return { beat: +b, s: +m[1], sharp: !!m[2], oct };
  }).filter(Boolean);

  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    try { ctx = new AC({ latencyHint: "playback" }) } catch { ctx = new AC() }   // bigger sound buffer = no crackles on phones
    out = ctx.createGain(); out.gain.value = 0;
    // a gentle leveller (slow to react, so it never squashes or crackles the low notes)
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = .05; comp.release.value = .4;
    out.connect(comp).connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 3), imp = ctx.createBuffer(2, len, ctx.sampleRate);   // a hall-like echo
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6 * .5; }
    verb = ctx.createConvolver(); verb.buffer = imp;
    verb.connect(out);
  }
  // every play gets its own path to the speakers, so notes queued before a stop can be cut off cleanly
  // (otherwise turning the music off and on again played two sets of notes on top of each other)
  function newBus() {
    const dry = ctx.createGain(), wet = ctx.createGain();
    wet.gain.value = .5; dry.connect(out); wet.connect(verb);
    return { dry, wet };
  }
  function tone(freq, t, { type = "triangle", peak = .05, attack = 2, hold = 0, release = 3, cutoff = 1100, detune = 0, vibrato = 0 }) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), end = t + attack + hold + release + .1;
    o.type = type; o.frequency.value = freq; o.detune.value = detune;
    if (vibrato) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = vibrato;
      l.connect(lg).connect(o.detune); l.start(t); l.stop(end); }
    f.type = "lowpass"; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + hold + release);
    o.connect(f).connect(g); g.connect(bus.dry); g.connect(bus.wet);
    o.start(t); o.stop(end);
  }
  const VOICES = {   // how the tune sounds
    piano:   (f, t)      => { tone(f, t, { type: "sine", peak: .075, attack: .02, release: 3.2, cutoff: 2400 });
                              tone(f * 2, t, { type: "sine", peak: .013, attack: .02, release: 1.6, cutoff: 3000 }); },
    bell:    (f, t)      => { tone(f, t, { type: "sine", peak: .05, attack: .012, release: 2.6, cutoff: 4000 });
                              tone(f * 3, t, { type: "sine", peak: .012, attack: .012, release: .9, cutoff: 5000 }); },
    strings: (f, t, len) => { tone(f, t, { type: "sawtooth", peak: .02, attack: .9, hold: len * .6, release: 1.8, cutoff: 1500, vibrato: 9 });
                              tone(f, t, { type: "sawtooth", peak: .016, attack: 1, hold: len * .6, release: 1.8, cutoff: 1300, detune: 9 }); },
    flute:   (f, t, len) => tone(f, t, { type: "triangle", peak: .06, attack: .25, hold: len * .55, release: 1.2, cutoff: 2600, vibrato: 7 }),
    organ:   (f, t, len) => { tone(f, t, { type: "sine", peak: .045, attack: .3, hold: len * .7, release: 1.4, cutoff: 2000 });
                              tone(f * 2, t, { type: "sine", peak: .016, attack: .3, hold: len * .7, release: 1.2, cutoff: 2400 }); },
  };
  // plays one chord of the current piece at time t; returns how long until the next one
  function playBar(t) {
    const P = PIECES[piece], n = P.chords.length, round = Math.floor(barNo / n), i = barNo % n, BAR = P.bar;
    const notes = chordNotes(P.key - 12, P.chords[i]);
    tone(hz(notes[0] - 12), t, { type: "sine", peak: .07, attack: 1.5, hold: BAR - 2, cutoff: 500 });     // low note
    notes.forEach(m => { tone(hz(m), t, { peak: .024, hold: BAR - 2, detune: -7 }); tone(hz(m), t, { peak: .024, hold: BAR - 2, detune: 7 }); });
    const tune = parse(P.tune[i]);
    tune.forEach((x, k) => {
      const len = ((tune[k + 1]?.beat ?? 8) - x.beat) * BAR / 8;
      // second time round the tune sits an octave lower, like an echo
      const m = step(P.key, x.s, x.sharp) + 12 * x.oct - (round ? 12 : 0);
      VOICES[P.voice](hz(m), t + x.beat * BAR / 8 + Math.random() * .03, len);
    });
    if (++barNo >= n * 2) { barNo = 0; piece = (piece + 1) % PIECES.length; return BAR + 3; }   // a short pause between pieces
    return BAR;
  }
  function schedule() {
    // if the phone or a background tab paused the timer, skip what was missed instead of
    // playing all the missed notes at once (that burst was the loud glitch)
    if (next < ctx.currentTime + .05) next = ctx.currentTime + .1;
    while (next < ctx.currentTime + 6) next += playBar(next);
  }
  return {
    // resolves true once sound is really playing, false if the browser blocked it
    async start() {
      if (!ctx) setup();
      ctx.resume().catch(() => {});                 // must be called straight from the tap
      for (let i = 0; i < 12 && ctx.state !== "running"; i++) await wait(50);
      if (ctx.state !== "running") return false;
      if (active) return true;
      active = true;
      bus = newBus(); next = 0;
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(1, now + 3);
      schedule(); clearInterval(timer); timer = setInterval(schedule, 1000);
      return true;
    },
    stop() {
      if (!ctx || !active) return;
      active = false;
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(0, now + 1.5);
      clearInterval(timer);
      const old = bus;
      setTimeout(() => { old.dry.disconnect(); old.wet.disconnect(); if (!active) ctx.suspend(); }, 1700);
    },
    _pieces: PIECES, _parse: parse,   // for testing
  };
}

const player = B.music ? filePlayer([].concat(B.music)) : synthPlayer();
let playing = false;

const btn = document.createElement("button");
btn.type = "button"; btn.className = "music";
btn.innerHTML = `<span class="bars" aria-hidden="true"><b></b><b></b><b></b></span>
  <svg class="note" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 18.5a3 3 0 1 1-2-2.83V5.5l12-2.5v12.5a3 3 0 1 1-2-2.83V7.1L9 8.8z"/></svg>
  <span class="lbl">Music</span>`;
document.body.appendChild(btn);

/* ---------- while the music is off, the button follows the mouse or finger ---------- */
const F = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
function aim(px, py) {
  if (playing) return;
  const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  if (Math.hypot(px - cx, py - cy) < 80) { F.tx = F.x; F.ty = F.y; return; }    // reaching for it: hold still
  const hx = cx - F.x, hy = cy - F.y;                                            // where it sits when at rest
  // settle just below and beside the pointer, always inside the screen
  const gx = Math.min(innerWidth - r.width / 2 - 8, Math.max(r.width / 2 + 8, px + (px > innerWidth - 220 ? -90 : 90)));
  const gy = Math.min(innerHeight - r.height / 2 - 8, Math.max(r.height / 2 + 8, py + 56));
  F.tx = gx - hx; F.ty = gy - hy;
  if (!F.raf) F.raf = requestAnimationFrame(glide);
}
function glide() {
  F.x += (F.tx - F.x) * .1; F.y += (F.ty - F.y) * .1;
  btn.style.transform = `translate(${F.x.toFixed(1)}px,${F.y.toFixed(1)}px)`;
  F.raf = Math.abs(F.tx - F.x) + Math.abs(F.ty - F.y) > .5 ? requestAnimationFrame(glide) : 0;
}
addEventListener("pointermove", e => aim(e.clientX, e.clientY), { passive: true });
addEventListener("pointerdown", e => { if (!btn.contains(e.target)) aim(e.clientX, e.clientY); }, { passive: true });
function goHome() {
  cancelAnimationFrame(F.raf); F.raf = 0;
  if (!F.x && !F.y) return;
  F.x = F.y = F.tx = F.ty = 0;
  btn.style.transition = "transform .8s cubic-bezier(.3,.7,.2,1)"; btn.style.transform = "";
  setTimeout(() => { btn.style.transition = ""; }, 850);
}

const show = () => {
  btn.setAttribute("aria-pressed", playing); btn.classList.toggle("on", playing);
  btn.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
  if (playing) goHome();
};
show();

const EVENTS = ["pointerdown", "pointerup", "touchend", "keydown", "click"];
const disarm = () => EVENTS.forEach(t => removeEventListener(t, onTouch, true));
// try to play; browsers only allow it on page load in some cases, otherwise on the first tap
const attempt = () => player.start().then(ok => { if (ok) { playing = true; show(); disarm(); } return ok; });
const stop = () => { playing = false; disarm(); player.stop(); show(); };
function onTouch(e) { if (!btn.contains(e.target) && wants()) attempt(); }

btn.onclick = () => {
  if (playing) { stop(); remember(false); return; }
  remember(true); playing = true; show();           // show it on straight away; corrected if blocked
  attempt().then(ok => { if (!ok) { playing = false; show(); } });
};
window.Music = { begin() { if (wants()) attempt(); }, player };

// as soon as the page opens: play if the browser allows it, and otherwise on the very first touch anywhere
if (wants()) { EVENTS.forEach(t => addEventListener(t, onTouch, true)); attempt(); }
}
}
