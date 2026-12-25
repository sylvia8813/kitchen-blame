/* Every sound is synthesised here; there are no audio files. */
const Sound = (() => {
let ac = null, noise = null, out = null, song = null, beat = 0, nextT = 0, level = 0, mood = () => ({ on: false, hot: false, key: 0 });
const hz = n => 440 * 2 ** ((n - 69) / 12);
function wake() {
  if (level === 2) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor();
      const m = ac.createGain(); m.gain.value = .7; out.connect(m).connect(ac.destination); song = ac.createGain(); song.connect(out);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    song.gain.setTargetAtTime(level ? 0 : .5, ac.currentTime, .05);
  } catch {}
}
const live = () => ac && ac.state === 'running' && level < 2;
function env(v, t, len, to) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(to); return g; }
function tone(f, len, type = 'triangle', v = .16, wait = 0, to = f, bus = out) {
  if (!live()) return; const t = ac.currentTime + wait, o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(env(v, t, len, bus)); o.start(t); o.stop(t + len + .02);
}
function hiss(f, to, len, v, wait = 0, bus = out, Q = 1) {
  if (!live()) return; const t = ac.currentTime + wait, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = Q;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); s.connect(b); b.connect(env(v, t, len, bus)); s.start(t, Math.random() * .4); s.stop(t + len + .02);
}
/* flavours: [length, start pitch, end pitch, flutter start, flutter end, filter] */
const GASES = [[.5, 120, 70, 26, 14, 700], [.28, 210, 330, 34, 46, 1500], [1, 95, 58, 22, 9, 520], [.7, 150, 85, 12, 30, 900], [.42, 80, 130, 18, 38, 620], [.2, 300, 180, 50, 30, 1800]];
function toot(i, v = .5) {
  if (!live()) return;
  const [len, a, b, fa, fb, cut] = GASES[i % GASES.length], t = ac.currentTime + .01, j = .9 + Math.random() * .2, lp = ac.createBiquadFilter(), flap = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), all = [l];
  for (const [type, k] of [['sawtooth', 1], ['square', .503]]) { const q = ac.createOscillator(); q.type = type; q.frequency.setValueAtTime(a * j * k, t); q.frequency.exponentialRampToValueAtTime(b * j * k, t + len); q.connect(lp); all.push(q); }
  lp.type = 'lowpass'; lp.Q.value = 5; lp.frequency.setValueAtTime(cut * 1.5, t); lp.frequency.exponentialRampToValueAtTime(cut * .6, t + len);
  flap.gain.value = .5; l.type = 'square'; l.frequency.setValueAtTime(fa * j, t); l.frequency.linearRampToValueAtTime(fb * j, t + len); lg.gain.value = .45; l.connect(lg).connect(flap.gain);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + len * .7); g.gain.exponentialRampToValueAtTime(.001, t + len);
  lp.connect(flap).connect(g).connect(out); for (const q of all) { q.start(t); q.stop(t + len + .02); }
}
const seq = (ns, gap, len, type, v) => ns.forEach((n, i) => tone(n, len, type, v, i * gap));
const FX = {
  take: () => tone(520, .05, 'square', .06, 0, 1040), put: () => tone(360, .06, 'square', .06, 0, 180), plate: () => seq([988, 1319], .06, .1, 'square', .06),
  chop: () => { hiss(3200, 1200, .04, .4); tone(240, .04, 'square', .08, 0, 90); }, wash: () => hiss(900 + Math.random() * 900, 2600, .12, .25, 0, undefined, 4),
  done: () => seq([659, 988, 1319], .045, .08, 'square', .07), no: () => tone(110, .1, 'square', .09), wrong: () => seq([196, 185, 147], .1, .11, 'square', .1),
  sizzle: () => hiss(5200, 3000, .7, .3), cooked: () => seq([1319, 1319, 1760], .08, .09, 'square', .07), smoke: () => seq([1047, 1047, 1047], .12, .06, 'square', .09),
  fire: () => { hiss(300, 1800, .7, .6); seq([880, 587, 880, 587, 880, 587], .1, .1, 'square', .09); }, whoosh: () => hiss(400, 2600, .35, .5), pat: () => hiss(700, 200, .1, .5), out: () => hiss(4500, 700, .6, .35),
  bin: () => { tone(300, .16, 'square', .08, 0, 50); hiss(600, 200, .12, .3); }, order: () => seq([784, 784, 1047], .08, .08, 'square', .07), back: () => tone(1400, .06, 'square', .05),
  ok: () => seq([523, 659, 784, 1047, 1568], .05, .1, 'square', .08),
  flip: () => { tone(220, .45, 'square', .14, 0, 40); for (let i = 0; i < 6; i++) hiss(2500 + Math.random() * 3500, 1500, .12, .4, .15 + i * .06, undefined, 6); },
  warn: () => seq([740, 988, 740, 988, 740, 988], .15, .12, 'square', .07), swap: () => seq([262, 392, 523, 784, 1047, 1568], .04, .07, 'square', .1),
  urge: () => { tone(880, .05, 'square', .07); tone(110, .09, 'triangle', .3, 0, 60); }, tick: () => tone(523, .1, 'square', .08), go: () => tone(1047, .3, 'square', .08), win: () => seq([523, 523, 523, 698, 880, 784, 880, 1047], .11, .13, 'square', .09), dead: () => { toot(2, .4); seq([440, 415, 392, 370, 349, 262], .15, .16, 'square', .09); }
};
const voice = i => { if (i) { tone(760, .09, 'sawtooth', .08, 0, 520); tone(700, .13, 'sawtooth', .08, .13, 430); } else { tone(300, .16, 'triangle', .2, 0, 460); tone(420, .14, 'triangle', .16, .17, 300); } };
/* The tune: a minor-key chiptune for three "channels" and noise drums. 8 bars of sixteenths; . is a rest, numbers are semitones above the key. */
const TUNE = `0 . 0 3 . 0 5 . 7 . 5 3 . 0 3 .  0 . 0 3 . 0 -2 . -5 . . . . . -2 .  0 . 0 3 . 5 8 . 7 . 5 3 . 5 . .  7 . 5 . 3 . 5 . 2 . . -2 . 2 5 7
  12 . 12 10 . 7 10 . 12 . 10 7 . 5 7 .  5 . 3 0 . 3 5 . 7 . . . . 7 8 10  12 . 8 . 5 . 8 . 12 . 15 . 12 . 8 .  11 . 7 . 4 . 7 . 11 . 14 . 11 7 4 2`.trim().split(/\s+/).map(v => v === '.' ? null : +v);
const ROOT = [0, 0, -4, -2, 0, 0, 5, 7], THIRD = [3, 3, 4, 4, 3, 3, 3, 4], KEYS = [69, 67, 71, 66, 72, 69], pulses = {};
/* a narrow pulse wave, the sound of old game consoles */
function pulse(f, len, duty, v, wait) {
  const w = pulses[duty] ??= (() => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty); return ac.createPeriodicWave(re, im); })();
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain(); o.setPeriodicWave(w); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(v * .55, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(song); o.start(t); o.stop(t + len + .01);
}
setInterval(() => {
  if (!live() || level || document.hidden) { nextT = 0; return; }
  const now = ac.currentTime, { on, hot, key } = mood(), len = 60 / (hot ? 168 : on ? 140 : 104) / 4; if (nextT < now) nextT = now + .05;
  while (nextT < now + .25) {
    const w = nextT - now, i = beat % 128, bar = i >> 4, s = i % 16, k = KEYS[key], n = TUNE[i], b = k + ROOT[bar];
    if (n !== null && (on || beat % 256 > 127)) { pulse(hz(k + n), len * 1.7, .25, .11, w); if (on) pulse(hz(k + n), len * 1.2, .125, .035, w + len * 1.5); }
    pulse(hz(b - 12 + [0, THIRD[bar], 7, 12][s % 4]), len * .8, .5, on ? .03 : .045, w);
    if (on ? s % 4 !== 1 : s % 8 === 0) { const q = hz(b - 36 + (s % 4 === 2 ? 12 : s === 15 ? 10 : 0)); tone(q, len * (on ? 1.3 : 5), 'triangle', .42, w, q, song); }
    if (on) { if (s % 8 === 0 || s === 10) tone(160, .09, 'square', .13, w, 42, song); if (s % 8 === 4) hiss(2600, 1400, .11, .32, w, song, .6); hiss(9000, 8000, s % 4 === 2 ? .06 : .025, .09, w, song); if (bar === 7 && s > 11) hiss(3000 - (s - 12) * 500, 900, .07, .3, w, song, .6); }
    beat++; nextT += len;
  }
}, 80);
return { wake, toot, voice, fx: k => FX[k]?.(), set level(v) { level = v; if (v === 2) ac?.suspend().catch(() => {}); else wake(); }, sleep: () => ac?.suspend().catch(() => {}), set mood(f) { mood = f; }, get info() { return { state: ac?.state, beat, level }; } };
})();
