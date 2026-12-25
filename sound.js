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
  take: () => tone(420, .07, 'triangle', .16, 0, 620), put: () => tone(300, .08, 'triangle', .2, 0, 170), plate: () => seq([1250, 1680], .05, .12, 'sine', .12),
  chop: () => { hiss(2600, 900, .05, .4); tone(190, .05, 'square', .09, 0, 110); }, wash: () => hiss(900 + Math.random() * 900, 2600, .12, .25, 0, undefined, 4),
  done: () => seq([880, 1175], .07, .12, 'triangle', .15), no: () => tone(150, .12, 'square', .08), wrong: () => seq([220, 165], .13, .16, 'sawtooth', .12),
  sizzle: () => hiss(5200, 3000, .7, .3), cooked: () => seq([1568, 1568, 2093], .09, .16, 'sine', .15), smoke: () => seq([990, 990, 990], .14, .08, 'square', .09),
  fire: () => { hiss(300, 1800, .7, .6); seq([740, 560, 740, 560], .16, .14, 'sawtooth', .1); }, whoosh: () => hiss(400, 2600, .35, .5), pat: () => hiss(700, 200, .1, .5), out: () => hiss(4500, 700, .6, .35),
  bin: () => { tone(120, .15, 'square', .12, 0, 60); hiss(600, 200, .15, .3); }, order: () => seq([1319, 1047], .13, .3, 'sine', .15), back: () => tone(1500, .1, 'sine', .1),
  ok: () => { seq([1047, 1319, 1568], .07, .2, 'triangle', .16); hiss(8000, 6000, .2, .15, .2); },
  flip: () => { tone(190, .4, 'sawtooth', .22, 0, 50); for (let i = 0; i < 6; i++) hiss(2500 + Math.random() * 3500, 1500, .12, .4, .15 + i * .06, undefined, 6); },
  warn: () => seq([660, 660, 660], .3, .15, 'square', .09), swap: () => { tone(300, .35, 'sine', .25, 0, 1400); tone(1400, .35, 'sine', .15, .1, 300); },
  tick: () => tone(440, .12, 'square', .07), go: () => tone(780, .3), win: () => seq([523, 659, 784, 1047, 1319], .12, .3, 'triangle', .18), dead: () => { toot(2, .4); [392, 330, 262, 196].forEach((f, i) => tone(f, .25, 'triangle', .18, .3 + i * .2)); }
};
const voice = i => { if (i) { tone(760, .09, 'sawtooth', .08, 0, 520); tone(700, .13, 'sawtooth', .08, .13, 430); } else { tone(300, .16, 'triangle', .2, 0, 460); tone(420, .14, 'triangle', .16, .17, 300); } };
/* the tune: 8 bars of eighth notes in a five-note scale; -1 is a rest, numbers are semitones above the key */
const TUNE = [0, -1, 4, 7, 9, -1, 7, 4, 2, -1, 4, 2, 0, -1, -3, -1, 0, 0, 4, 7, 9, 12, 9, 7, 4, -1, 2, 4, 2, -1, -1, 7, 12, -1, 9, 12, 14, -1, 12, 9, 7, -1, 9, 7, 4, -1, 2, 4, 0, 2, 4, 7, 9, 7, 4, 2, 0, -1, -3, 2, 0, -1, -1, -1];
const BASS = [0, 7, 0, 7, 9, 0, 0, 7], KEYS = [60, 62, 57, 64, 59, 65];
setInterval(() => {
  if (!live() || level || document.hidden) { nextT = 0; return; }
  const now = ac.currentTime, { on, hot, key } = mood(), len = 60 / (hot ? 172 : on ? 138 : 112) / 2; if (nextT < now) nextT = now + .05;
  while (nextT < now + .25) {
    const w = nextT - now, i = beat % 64, k = KEYS[key], n = TUNE[i], b = k + BASS[i >> 3], f = n > -1 || n < -1 ? hz(k + n + 12) : 0;
    if (f) tone(f, .16, 'square', .045, w, f, song);
    if (f && on) tone(f * 2, .08, 'sine', .05, w, f * 2, song);
    if (i % 2 === 0) { const q = hz(b - 24 + (i % 4 ? 7 : 0)); tone(q, .2, 'triangle', .3, w, q, song); } else for (const c of [0, 4, 7]) tone(hz(b + c), .07, 'triangle', .04, w, hz(b + c), song);
    if (on) { hiss(7000, 5000, .03, i % 2 ? .09 : .04, w, song); if (i % 8 === 4) hiss(1900, 900, .1, .16, w, song); if (i % 16 === 14) { tone(900, .05, 'sine', .12, w, 900, song); tone(1200, .05, 'sine', .12, w + len / 2, 1200, song); } }
    beat++; nextT += len;
  }
}, 80);
return { wake, toot, voice, fx: k => FX[k]?.(), set level(v) { level = v; if (v === 2) ac?.suspend().catch(() => {}); else wake(); }, sleep: () => ac?.suspend().catch(() => {}), set mood(f) { mood = f; }, get info() { return { state: ac?.state, beat, level }; } };
})();
