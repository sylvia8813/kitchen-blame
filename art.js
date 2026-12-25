/* Drawing. The kitchen uses 48 units per cell; every shape is made here, with no image files. */
const Art = (() => {
let x = null; // the 2D context being drawn on
const disc = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
const oval = (a, b, r, s, c, t = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, s, t, 0, 7); x.fill(); };
const box = (a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const line = (c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.stroke(); };
/* ---------- food, about 26 units across ---------- */
const FOOD = {
  k() { x.save(); x.rotate(-.6); box(-14, -5.5, 28, 11, 6, '#2f7d32'); box(-12, -4, 24, 4, 2, '#5fae4a'); disc(14, 0, 2.5, '#d9c34a'); x.restore(); },
  K() { for (const [a, b] of [[-7, 3], [6, 4], [0, -5]]) { disc(a, b, 7.5, '#2f7d32'); disc(a, b - .5, 6, '#cdeb9a'); for (let i = 0; i < 5; i++) disc(a + Math.cos(i * 1.257) * 3, b - .5 + Math.sin(i * 1.257) * 3, .9, '#fbffe8'); } },
  t() { disc(0, 1, 12, '#d8321f'); oval(-4, -4, 4, 2.5, '#ff8d76', -.5); for (let i = 0; i < 5; i++) { x.save(); x.translate(0, -8); x.rotate(i * 1.257); oval(0, -4, 1.8, 4.5, '#3f8f3a'); x.restore(); } },
  T() { for (const [a, b, r] of [[-6, 3, .2], [7, 2, -.3], [0, -6, 0]]) { x.save(); x.translate(a, b); x.rotate(r); disc(0, 0, 8, '#d8321f'); disc(0, 0, 6.3, '#ff7a5e'); for (let i = 0; i < 3; i++) oval(Math.cos(i * 2.09) * 3.2, Math.sin(i * 2.09) * 3.2, 1.8, 1.8, '#ffd98a'); x.restore(); } },
  m() { x.save(); x.rotate(-.25); box(-14, -9, 28, 19, 8, '#c9475b'); box(-14, -9, 28, 16, 8, '#ef8193'); line('#fff0ea', 3, [-8, -3], [-1, 1], [8, -3]); line('#fff0ea', 2.4, [-6, 4], [4, 5]); x.restore(); },
  c() { for (const [a, b] of [[-7, 4], [6, 5], [0, -5]]) { box(a - 7, b - 4.5, 15, 10, 3, '#c9475b'); box(a - 7, b - 5, 15, 8, 3, '#ef8193'); line('#fff0ea', 2, [a - 4, b - 1], [a + 5, b - 2]); } },
  M() { for (const [a, b] of [[-7, 4], [6, 5], [0, -5]]) { box(a - 7, b - 4.5, 15, 10, 3, '#5c2c12'); box(a - 7, b - 5, 15, 8, 3, '#a35a28'); line('#e8a35f', 2, [a - 4, b - 2], [a + 4, b - 3]); } },
  n() { x.save(); x.rotate(.5); for (let i = -4; i < 5; i++) line(i % 2 ? '#e9c46a' : '#fbe29a', 2.6, [-13, i * 2], [13, i * 2]); box(-3.5, -11, 7, 22, 2, '#c33b2b'); x.restore(); },
  N() { disc(0, 1, 13, '#e2b34d'); for (const [r, s] of [[10.5, 0], [7, 1.2], [3.6, 2.6]]) { x.strokeStyle = '#fff0b8'; x.lineWidth = 2.4; x.beginPath(); x.arc(0, 1, r, s, s + 5.2); x.stroke(); } },
  B() { box(-14, 0, 28, 11, 7, '#d9c7a3'); box(-14, -10, 28, 17, 9, '#fff9ea'); line('#d9c7a3', 1.8, [-11, 1.5], [12, 1.5]); oval(-4, -6, 5, 1.8, '#fff'); },
  x() { disc(-4, 2, 9, '#1f1a1a'); disc(6, 3, 8, '#2c2524'); disc(1, -5, 7, '#3a302e'); disc(3, -6, 1.8, '#ff7a2e'); disc(-5, 1, 1.4, '#ff7a2e'); }
};
function plate(parts, dirty) {
  oval(0, 5, 18, 12, '#0003'); oval(0, 2, 18, 12.5, '#c9d6dc'); oval(0, 0, 18, 12.5, '#fdfefe'); oval(0, .5, 12, 8, '#e6eef1');
  if (dirty) { oval(-3, 0, 7, 4, '#9b6a35', .3); oval(6, 3, 3, 2, '#c0392b'); disc(4, -3, 1.6, '#4b7d32'); }
  const order = ['N', 'B', 'M', 'K', 'T'].filter(c => parts.includes(c));
  order.forEach((c, i) => { x.save(); const n = order.length, wide = n > 1 && !(i === 0 && 'NB'.includes(c)); x.translate(wide ? (i - (n - 1) / 2) * (n > 2 ? 9 : 11) : 0, -3 - i * 3.5); const s = i === 0 && 'NB'.includes(c) ? .95 : .62; x.scale(s, s); FOOD[c](); x.restore(); });
}
function item(code, a, b, s = 1) {
  if (!code) return; x.save(); x.translate(a, b); x.scale(s, s);
  if (code[0] === 'p') plate(code.slice(1)); else if (code === 'd') plate('', true); else FOOD[code]?.();
  x.restore();
}
/* ---------- the two cooks; dx, dy is where they look ---------- */
function cook(i, a, b, p, clock, o = {}) {
  const run = p.mv ? Math.sin(clock * 16 + i) : 0, hop = Math.abs(run) * 3, back = p.dy < -.5, lx = p.dx * 5, ly = p.dy * 2;
  x.save(); x.translate(a, b); oval(0, 11, 15, 7, '#0003');
  if (o.me) { x.strokeStyle = i ? '#1f7fd0' : '#d3222a'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 11, 18, 9, 0, 0, 7); x.stroke(); }
  oval(-6, 11 - Math.max(0, run) * 4, 5, 4, i ? '#f28c18' : '#5d3517'); oval(6, 11 - Math.max(0, -run) * 4, 5, 4, i ? '#f28c18' : '#5d3517');
  x.translate(0, -hop); x.rotate(run * .05 + (o.dizzy ? Math.sin(clock * 22) * .16 : 0));
  const behind = p.h && back, hold = () => item(p.h, p.dx * 15, 1 + p.dy * 6, .86);
  if (behind) hold();
  const skin = o.dizzy ? '#a9c46a' : i ? '#ffffff' : '#b8753f';
  if (i) { oval(-p.dx * 13, 4, 6, 4, skin, p.dx * .5); oval(0, 1, 13.5, 12.5, skin); } else oval(0, 1, 14, 12.5, skin);
  if (!back) { box(-8 + lx * .7, -2, 16, 13, 4, i ? '#2f8fe0' : '#e4402f'); box(-4 + lx * .7, 3, 8, 5, 2, '#ffffff66'); } else line(i ? '#2f8fe0' : '#e4402f', 3, [-11, 2], [11, 2]);
  x.translate(lx * .5, -13 + ly * .5);
  if (i) {
    disc(0, 0, 11.5, skin);
    if (!back) { disc(-4.5 + lx, -1, 1.9, '#222'); disc(4.5 + lx, -1, 1.9, '#222'); oval(lx * 1.5, 4.5, 6, 3.4, '#f28c18'); line('#b85e08', 1, [lx * 1.5 - 4, 4.8], [lx * 1.5 + 4, 4.8]); }
    box(-12, -8.5, 24, 5, 2, '#2f8fe0'); box(-12, -8.5, 24, 2, 1, '#8cc6f5'); if (back) { oval(-4, -2, 2.5, 5, '#2f8fe0', .4); oval(4, -2, 2.5, 5, '#2f8fe0', -.4); } line(skin, 3, [0, -11], [2, -15], [5, -15]);
  } else {
    disc(-9, -7, 3.6, '#7d4820'); disc(9, -7, 3.6, '#7d4820'); box(-12, -10, 24, 21, 10, skin);
    if (!back) { disc(-6.5 + lx, -2, 1.9, '#20120a'); disc(6.5 + lx, -2, 1.9, '#20120a'); box(-6.5 + lx * 1.3, 0, 13, 9.5, 5, '#8a5229'); disc(-2.4 + lx * 1.3, 3, 1.2, '#2c170a'); disc(2.4 + lx * 1.3, 3, 1.2, '#2c170a'); }
    box(-9, -14, 18, 7, 2, '#fff'); for (const q of [-6, 0, 6]) disc(q, -16, 5.6, '#fff'); line('#d9dfe2', 1.4, [-8, -9], [8, -9]);
  }
  x.translate(-lx * .5, 13 - ly * .5);
  if (p.h && !behind) hold();
  x.restore();
}
/* ---------- customers: head only ---------- */
const FUR = ['#f2a65a', '#7cc05a', '#f7a8b8', '#8d6e63', '#e9e4f0'];
function guest(k, a, b, s, anger, clock) {
  k %= 5; x.save(); x.translate(a + (anger > .75 ? Math.sin(clock * 40) * 1.6 : 0), b); x.scale(s, s); const f = FUR[k];
  if (k === 0) { x.fillStyle = f; x.beginPath(); x.moveTo(-14, -4); x.lineTo(-13, -20); x.lineTo(-2, -11); x.lineTo(2, -11); x.lineTo(13, -20); x.lineTo(14, -4); x.fill(); }
  if (k === 1) { disc(-8, -11, 6.5, f); disc(8, -11, 6.5, f); }
  if (k === 2) { oval(-11, -11, 5, 7, '#e58398', -.6); oval(11, -11, 5, 7, '#e58398', .6); }
  if (k === 3) { disc(-11, -10, 6, f); disc(11, -10, 6, f); disc(-11, -10, 3, '#c9a58f'); disc(11, -10, 3, '#c9a58f'); }
  if (k === 4) { oval(-6, -20, 4.2, 12, f, -.15); oval(6, -20, 4.2, 12, f, .15); oval(-6, -20, 2, 8, '#f7b9c9', -.15); oval(6, -20, 2, 8, '#f7b9c9', .15); }
  oval(0, 0, 16, 14, f); if (anger > .6) { x.globalAlpha = Math.min(1, (anger - .6) * 2); oval(0, 0, 16, 14, '#e0301e'); x.globalAlpha = 1; }
  const e = k === 1 ? -11 : -3; for (const q of [-1, 1]) { const w = k === 1 ? 8 : 6; if (k === 1) disc(q * w, e, 4, '#fff'); disc(q * w, e, 2.2, '#241a1a'); if (anger > .5) line('#241a1a', 2.2, [q * (w + 4), e - 7], [q * (w - 3), e - 3.5]); }
  if (k === 2) { oval(0, 3, 6, 4.4, '#e58398'); disc(-2, 3, 1.1, '#8d3b50'); disc(2, 3, 1.1, '#8d3b50'); } else if (k !== 1) { if (k === 3) oval(0, 4, 7, 5, '#c9a58f'); oval(0, 2, 2.4, 1.7, '#4a2c2a'); }
  x.strokeStyle = '#3a2323'; x.lineWidth = 1.8; x.beginPath(); if (anger > .5) x.arc(0, 11, 4, 3.5, 5.9); else x.arc(0, 5.5, 4, .4, 2.7); x.stroke(); x.restore();
}
/* ---------- kitchen ---------- */
const TOP = { '#': '#2f9c8c', C: '#2f9c8c', P: '#2f9c8c', R: '#2f9c8c', O: '#ffb627', X: '#2f9c8c', S: '#3a3f4a', W: '#2f9c8c' };
function floor() { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.fillStyle = (r + c) % 2 ? '#f6dfb4' : '#fdeecb'; x.fillRect(c * 48, r * 48, 48.5, 48.5); } }
function station(S, t, c, r, clock, open) {
  const a = c * 48, b = r * 48 - 8; x.save(); x.translate(a, b);
  const crate = 'ktmnb'.includes(t); x.fillStyle = crate ? '#a8662f' : TOP[t]; x.fillRect(-.3, 0, 48.6, 48.6);
  x.fillStyle = '#ffffff30'; x.fillRect(0, 0, 48, 3);
  if (open) { x.fillStyle = crate ? '#7b451b' : t === 'S' ? '#23262e' : t === 'O' ? '#d98a00' : '#1c6b60'; x.fillRect(-.3, 44, 48.6, 12); x.fillStyle = '#0002'; x.fillRect(-.3, 56, 48.6, 5); }
  x.strokeStyle = '#0000001f'; x.lineWidth = 1; x.strokeRect(.5, .5, 47, 43);
  x.translate(24, 22);
  if (crate) { box(-20, -18, 40, 36, 5, '#6d3d17'); box(-17, -15, 34, 30, 4, '#8a5426'); const g = t === 'b' ? 'B' : t; for (const [p, q] of [[-7, -6], [8, -4], [0, 6]]) item(g, p, q, .74); }
  if (t === 'C') { box(-19, -14, 38, 30, 5, '#a86b35'); box(-19, -16, 38, 29, 5, '#e6b877'); line('#cf9a55', 1.5, [-14, -6], [12, -6]); line('#cf9a55', 1.5, [-12, 4], [14, 4]); x.save(); x.translate(14, -11); x.rotate(.7); box(-2, -3, 15, 7, 2, '#dfe7ea'); box(-10, -2, 9, 5, 2, '#5a2f16'); x.restore(); }
  if (t === 'S') { disc(0, 0, 18, '#1d2027'); x.strokeStyle = '#ff7a2e'; x.lineWidth = 2; x.globalAlpha = .55 + Math.sin(clock * 9) * .2; x.beginPath(); x.arc(0, 0, 17, 0, 7); x.stroke(); x.globalAlpha = 1; box(10, 6, 17, 6, 3, '#6b3a1a'); disc(0, -1, 15.5, '#8d97a5'); disc(0, -1, 13, '#4b5361'); }
  if (t === 'P') { const n = S.clean, some = Sim.LV[S.lv].plates == null; for (let i = 0; i < (some ? 4 : n); i++) item('p', 0, 6 - i * 4, .95); if (!some && !n) { x.setLineDash([4, 4]); x.strokeStyle = '#fff9'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 2, 16, 11, 0, 0, 7); x.stroke(); x.setLineDash([]); } }
  if (t === 'R') { box(-20, -15, 40, 32, 5, '#c0453a'); box(-17, -12, 34, 26, 4, '#8f2c24'); for (let i = 0; i < Math.min(5, S.dirty); i++) item('d', 0, 5 - i * 4, .9); }
  if (t === 'W') { box(-20, -16, 40, 34, 6, '#dfe7ea'); box(-16, -12, 32, 26, 5, '#59b7dd'); for (let i = 0; i < 6; i++) disc(-10 + i * 4 + Math.sin(clock * 2 + i) * 2, -3 + (i * 7) % 12, 2 + i % 3, '#ffffffcc'); line('#8d97a5', 4, [0, -17], [0, -10], [0, -8]); }
  if (t === 'O') { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#fff6dd' : '#e4402f'; x.fillRect(-24 + i * 8, -22, 8.2, 9); disc(-20 + i * 8, -13, 4, i % 2 ? '#fff6dd' : '#e4402f'); } line('#fff', 3.5, [0, 13], [0, -4]); line('#fff', 3.5, [-6, 2], [0, -5], [6, 2]); }
  if (t === 'X') { box(-14, -14, 28, 32, 5, '#5b6472'); oval(0, -12, 16, 7, '#7e8999'); oval(0, -12, 12, 4.6, '#20242b'); }
  x.restore();
}
function flame(a, b, clock, s) { x.save(); x.translate(a, b); x.scale(s, s); for (const [w, h, c] of [[17, 40, '#e4402f'], [12, 29, '#ff8b1f'], [7, 17, '#ffe066']]) { const k = Math.sin(clock * 13 + w) * 4; x.fillStyle = c; x.beginPath(); x.moveTo(-w, 6); x.quadraticCurveTo(-w - 3, -h * .45, k, -h); x.quadraticCurveTo(w + 3, -h * .45, w, 6); x.quadraticCurveTo(0, 15, -w, 6); x.fill(); } x.restore(); }
function meter(a, b, v, c, w = 36) { box(a - w / 2 - 2, b - 5, w + 4, 10, 5, '#2b1015'); if (v > .02) box(a - w / 2, b - 3, Math.max(6, w * Math.min(1, v)), 6, 3, c); }
/* A picture of an item for the recipe list */
const cache = {};
function icon(code) { if (cache[code]) return cache[code]; const c = document.createElement('canvas'), old = x; c.width = c.height = 88; x = c.getContext('2d'); x.scale(2, 2); item(code, 22, 24, 1.1); x = old; return cache[code] = c.toDataURL(); }
return { use: c => { x = c; }, disc, oval, box, line, item, cook, guest, floor, station, flame, meter, icon };
})();
