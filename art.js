/* Pixel art, drawn by code: small sprites are painted once with hard-edged shapes, outlined, cached and then scaled up.
   One kitchen cell is 24 art pixels. Sprites are placed by whole pixels so the grid stays crisp. */
const Art = (() => {
const INK = '#150c26';
let x = null; // context of the low-resolution kitchen
const R = (g, a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
const E = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let y = Math.ceil(cy - ry - .5); y <= cy + ry; y++) { const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k <= 0) continue; const w = Math.sqrt(k) * rx, a = Math.round(cx - w), b = Math.round(cx + w); g.fillRect(a, y, b - a, 1); } };
const P = (g, c, ...pts) => { g.fillStyle = c; for (const [a, b] of pts) g.fillRect(a, b, 1, 1); };
const cache = new Map();
function sprite(key, w, h, paint, edge = INK) {
  let c = cache.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g);
  if (edge) { const d = g.getImageData(0, 0, w, h).data, on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > 0; g.fillStyle = edge; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) g.fillRect(a, b, 1, 1); }
  cache.set(key, c); return c;
}
const stamp = (c, a, b, flip) => { a = Math.round(a - c.width / 2); b = Math.round(b - c.height / 2); if (!flip) return x.drawImage(c, a, b); x.save(); x.translate(a + c.width, b); x.scale(-1, 1); x.drawImage(c, 0, 0); x.restore(); };
/* ---------- food, 18 x 18 ---------- */
const slab = (g, a, b, c, d, l) => { R(g, a, b, 7, 4, d); R(g, a, b, 7, 3, c); R(g, a + 1, b + 1, 5, 1, l); };
const FOOD = {
  k(g) { for (let i = 0; i < 9; i++) R(g, 3 + i, 11 - i, 4, 4, '#1f8a3f'); for (let i = 0; i < 9; i++) R(g, 4 + i, 11 - i, 1, 2, '#6fdc5c'); P(g, '#0f5a2c', [6, 12], [9, 9], [12, 6]); R(g, 13, 2, 2, 2, '#ffd84a'); },
  K(g) { for (const [a, b] of [[5.5, 11.5], [12.5, 11.5], [9, 5.5]]) { E(g, a, b, 3.6, 3.6, '#1f8a3f'); E(g, a, b, 2.5, 2.5, '#c9f59a'); R(g, Math.floor(a), Math.floor(b), 1, 1, '#6fdc5c'); } },
  t(g) { E(g, 9, 10.5, 6.5, 5.6, '#b3132f'); E(g, 8.6, 9.8, 6, 5, '#ff3b46'); R(g, 5, 7, 3, 2, '#ffb0a0'); R(g, 6, 4, 7, 2, '#2fae4d'); R(g, 9, 2, 1, 3, '#1f8a3f'); P(g, '#2fae4d', [5, 6], [13, 6], [9, 6]); },
  T(g) { for (const [a, b] of [[5.5, 11.5], [12.5, 11.5], [9, 5.5]]) { E(g, a, b, 3.6, 3.6, '#e01f3a'); E(g, a, b, 2.4, 2.4, '#ff8a70'); P(g, '#ffe08a', [Math.floor(a) - 1, Math.floor(b)], [Math.floor(a) + 1, Math.floor(b)]); } },
  m(g) { E(g, 9, 9.5, 7.2, 5.4, '#b83258'); E(g, 9, 8.6, 7, 4.8, '#ff6f91'); R(g, 5, 7, 5, 1, '#ffe3e3'); R(g, 9, 9, 5, 1, '#ffe3e3'); R(g, 4, 10, 3, 1, '#ffe3e3'); },
  c(g) { slab(g, 2, 10, '#ff6f91', '#b83258', '#ffe3e3'); slab(g, 9, 11, '#ff6f91', '#b83258', '#ffe3e3'); slab(g, 6, 4, '#ff6f91', '#b83258', '#ffe3e3'); },
  M(g) { slab(g, 2, 10, '#a8562a', '#5b2a18', '#ffb35c'); slab(g, 9, 11, '#a8562a', '#5b2a18', '#ffb35c'); slab(g, 6, 4, '#a8562a', '#5b2a18', '#ffb35c'); },
  n(g) { for (let i = 0; i < 5; i++) { R(g, 4 + i * 2, 2, 2, 14, i % 2 ? '#e0a63a' : '#ffe07a'); } R(g, 3, 8, 12, 3, '#ff3b7a'); R(g, 3, 8, 12, 1, '#ff9ac0'); },
  N(g) { E(g, 9, 10, 7, 5.5, '#d8942c'); E(g, 9, 9, 6.6, 5, '#ffd25c'); for (const [a, b, w] of [[4, 7, 6], [7, 9, 7], [4, 11, 7], [8, 5, 4]]) R(g, a, b, w, 1, '#d8942c'); P(g, '#fff3b8', [5, 6], [6, 6], [11, 8], [5, 10]); },
  B(g) { E(g, 9, 11.5, 7, 3.8, '#cbb8d8'); E(g, 9, 8.2, 7, 5, '#fffaf2'); R(g, 3, 10, 12, 1, '#b89fc8'); R(g, 5, 5, 3, 1, '#fff'); },
  x(g) { E(g, 8, 10, 6, 5, '#2a2230'); E(g, 11.5, 11.5, 4, 3.5, '#3b3142'); R(g, 7, 4, 4, 4, '#2a2230'); P(g, '#ff7a2e', [6, 9], [11, 12], [8, 12], [9, 6]); P(g, '#ffd84a', [7, 9]); }
};
/* small toppings that sit on a plate, centred on a, b */
const BIT = {
  N(g, a, b) { E(g, a, b, 6, 3.6, '#d8942c'); E(g, a, b - .8, 5.6, 3, '#ffd25c'); R(g, a - 4, b - 2, 5, 1, '#d8942c'); R(g, a - 1, b, 5, 1, '#d8942c'); },
  B(g, a, b) { E(g, a, b + 1, 6.4, 2.6, '#cbb8d8'); E(g, a, b - 1, 6.4, 3.2, '#fffaf2'); R(g, a - 5, b, 10, 1, '#b89fc8'); },
  M(g, a, b) { R(g, a - 3, b - 1, 6, 3, '#5b2a18'); R(g, a - 3, b - 2, 6, 3, '#a8562a'); R(g, a - 2, b - 1, 3, 1, '#ffb35c'); },
  K(g, a, b) { for (const q of [-2, 2]) { E(g, a + q, b - (q > 0 ? 1 : 0), 2.5, 2.5, '#1f8a3f'); E(g, a + q, b - (q > 0 ? 1 : 0), 1.5, 1.5, '#c9f59a'); } },
  T(g, a, b) { for (const q of [-2, 2]) { E(g, a + q, b - (q > 0 ? 1 : 0), 2.5, 2.5, '#e01f3a'); E(g, a + q, b - (q > 0 ? 1 : 0), 1.3, 1.3, '#ff8a70'); } }
};
/* a pot from above, with whatever is in it */
const pot = code => sprite('f' + code, 26, 22, g => {
  /* a deep soup pot: two ears, a tall side, and water as soon as noodles go in */
  R(g, 0, 8, 26, 4, '#5a6390'); R(g, 1, 8, 24, 1, '#dfe9fb'); R(g, 3, 9, 20, 7, '#8794bd'); E(g, 13, 16, 10, 5, '#8794bd'); R(g, 5, 11, 2, 8, '#c3cfec'); R(g, 19, 11, 2, 7, '#5a6390');
  E(g, 13, 8.5, 10.5, 7, '#dfe9fb'); E(g, 13, 8.5, 8.8, 5.6, '#39406b'); const q = code[1];
  if (q === 'n' || q === 'N') { E(g, 13, 9, 8.2, 4.8, '#4fb4ec'); E(g, 12, 8, 5, 2, '#9ddcff'); if (q === 'n') for (const a of [8, 11, 14, 17]) R(g, a, 4 + a % 3, 2, 8, a % 2 ? '#ffe07a' : '#e0a63a'); else BIT.N(g, 13, 9.5); P(g, '#fff', [6, 9], [19, 7], [16, 12]); }
  if (q === 'c' || q === 'M') for (const [a, b] of [[6, 6], [13, 5], [9, 9]]) slab(g, a, b, ...(q === 'c' ? ['#ff6f91', '#b83258', '#ffe3e3'] : ['#a8562a', '#5b2a18', '#ffb35c']));
  if (q === 'x') { E(g, 13, 8.5, 7.4, 4.6, '#1c1524'); E(g, 10, 7, 3, 2.2, '#3b3142'); P(g, '#ff7a2e', [9, 9], [15, 10], [13, 6]); P(g, '#ffd84a', [12, 9]); }
});
function food(code) {
  if (code[0] === 'o') return pot(code);
  if (code[0] !== 'p' && code !== 'd') return sprite('f' + code, 18, 18, g => FOOD[code]?.(g));
  return sprite('f' + code, 24, 20, g => {
    E(g, 12, 13, 10, 5.8, '#8fa6c8'); E(g, 12, 12, 10, 5.6, '#f4f8ff'); E(g, 12, 12, 7, 3.6, '#d3deef');
    if (code === 'd') { E(g, 11, 12, 4, 2, '#8a5a2c'); R(g, 14, 13, 3, 1, '#c43a2f'); P(g, '#3f8a3a', [8, 10], [15, 10], [16, 11]); return; }
    const p = ['N', 'B', 'M', 'K', 'T'].filter(c => code.includes(c, 1)), base = 'NB'.includes(p[0]) ? 1 : 0, n = p.length - base;
    p.forEach((c, i) => BIT[c](g, i < base ? 12 : 12 + Math.round(((i - base) - (n - 1) / 2) * 7), i < base ? 10 : base ? 7 : 11));
  });
}
const item = (code, a, b) => { if (code) stamp(food(code), a, b); };
/* ---------- the cooks: 0 is the black bear, 1 is the leopard cat; look is d, u or s (right) ---------- */
/* face: '' calm, z blink, g straining, j happy, o shocked */
function cookSprite(i, look, f, ill, face, wag) {
  return sprite(['c', i, look, f, ill, face, wag].join(), 30, 34, g => {
    const fur = ill ? '#8fb04a' : i ? '#e8ab58' : '#3a3a55', dark = ill ? '#5f7a2c' : i ? '#6b3f22' : '#26263c', band = i ? '#25c7e8' : '#ff3b5c', bandL = i ? '#a5f3ff' : '#ff9aac', s = look === 's' ? 4 : 0, y = f % 2 ? -1 : 0;
    const st = look === 's' ? [[0, 0], [3, -2], [0, 0], [-3, 0]][f] : [[0, 0], [0, -2], [0, 0], [0, 0]][f], sw = look === 's' ? [[0, 0], [-3, 0], [0, 0], [3, -2]][f] : [[0, 0], [0, 0], [0, 0], [0, -2]][f];
    R(g, 9 + st[0], 29 + st[1], 5, 3, dark); R(g, 16 + sw[0], 29 + sw[1], 5, 3, dark);
    if (i) { const t = look === 's' ? 3 : 22; for (let k = 0; k < 4; k++) R(g, t + (wag ? (3 - k >> 1) * (look === 's' ? -1 : 1) : 0), 20 + k * 2 + y, 4, 2, k % 2 ? dark : fur); }
    E(g, 15, 24.5 + y, 7, 6, fur);
    const arm = face === 'j' ? -7 : face === 'o' ? -4 : 0; for (const a of [6, 21]) { R(g, a, 21 + y + arm, 3, 6, dark); R(g, a, 25 + y + arm - (arm ? 5 : 0), 3, 2, i ? '#fff1d6' : '#e3b98c'); }
    if (look !== 'u') { if (i) { E(g, 15 + s / 2, 25 + y, 4, 4, '#fff1d6'); R(g, 10 + s / 2, 20 + y, 10, 3, band); R(g, 13 + s / 2, 23 + y, 4, 2, band); } else { const v = 15 + s / 2; for (let k = 0; k < 4; k++) { R(g, v - 5 + k, 20 + k + y, 2, 2, '#fff6dc'); R(g, v + 3 - k, 20 + k + y, 2, 2, '#fff6dc'); } } }
    else if (i) P(g, dark, [12, 23], [17, 24], [14, 27], [18, 21], [11, 26]);
    if (i) { for (const a of [5, 20]) { R(g, a, 4 + y, 5, 5, dark); R(g, a + 1, 2 + y, 3, 2, dark); R(g, a + 1, 5 + y, 3, 3, look === 'u' ? '#fff1d6' : '#ff9ab0'); } } else { E(g, 7, 5.5 + y, 3.4, 3.4, fur); E(g, 23, 5.5 + y, 3.4, 3.4, fur); if (look !== 'u') { E(g, 7, 6 + y, 1.6, 1.6, '#8a6a7a'); E(g, 23, 6 + y, 1.6, 1.6, '#8a6a7a'); } }
    E(g, 15, 12.5 + y, 10.5, 8.5, fur);
    if (look === 'u') { if (i) { for (const a of [11, 15, 19]) R(g, a - 1, 10 + y, 2, 6, dark); } }
    else {
      if (i) { R(g, 12 + s, 8 + y, 1, 3, dark); R(g, 17 + s, 8 + y, 1, 3, dark); if (!s) R(g, 6, 13 + y, 2, 1, dark); R(g, s ? 8 : 22, 13 + y, 2, 1, dark); }
      E(g, 15 + s * 1.25, 16.5 + y, i ? 5 : 4.6, 3.4, i ? '#fff1d6' : '#e3b98c'); R(g, 14 + Math.round(s * 1.25), 14 + y, 3, 2, i ? '#ff6f91' : INK); { const m = 14 + Math.round(s * 1.25); if (face === 'j') { R(g, m, 17 + y, 4, 2, INK); R(g, m + 1, 18 + y, 2, 1, '#ff5f7f'); } else if (face === 'o') R(g, m, 17 + y, 3, 3, INK); else if (face === 'g') { R(g, m - 1, 18 + y, 5, 1, INK); } else R(g, m + 1, 17 + y, 1, 1, INK); }
      for (const a of [9 + s, 18 + s]) { if (ill) { P(g, INK, [a, 11 + y], [a + 1, 12 + y], [a + 2, 13 + y], [a + 2, 11 + y], [a, 13 + y]); continue; }
        const lit = i ? INK : '#fff'; if (face === 'z') { R(g, a, 13 + y, 3, 1, lit); continue; } if (face === 'j') { P(g, lit, [a, 13 + y], [a + 1, 12 + y], [a + 2, 13 + y]); R(g, a, 14 + y, 3, 1, '#ff8fa8'); continue; } if (face === 'g') { const l = a < 13 + s; P(g, lit, [l ? a : a + 2, 11 + y], [a + 1, 12 + y], [l ? a : a + 2, 13 + y]); R(g, a, 15 + y, 3, 1, '#ff5f7f'); continue; }
        if (face === 'o') { R(g, a - 1, 10 + y, 4, 5, '#fff'); R(g, a, 12 + y, 1, 2, INK); continue; } R(g, a, 11 + y, 3, 4, '#fff'); R(g, a + (s ? 1 : a < 15 ? 1 : 0), 12 + y, 2, 3, INK); }
    }
    R(g, 5, 6 + y, 20, 3, band); R(g, 6, 6 + y, 18, 1, bandL); if (look !== 'd') { const a = look === 's' ? 2 : 13; R(g, a, 8 + y, 4, 3, band); R(g, a + (look === 's' ? -1 : 1), 11 + y, 2, 3, bandL); }
  });
}
function cook(i, a, b, p, clock, o = {}) {
  a = Math.round(a); b = Math.round(b); const side = Math.abs(p.dx) > Math.abs(p.dy) * 1.1, look = side ? 's' : p.dy < 0 ? 'u' : 'd', f = p.mv ? Math.floor(clock * 11 + i * 2) % 4 : 0, left = side && p.dx < 0;
  const joy = o.joy > 0 ? Math.round(Math.abs(Math.sin(o.joy * 9)) * 7) : 0, face = o.gas > 0 ? 'g' : o.joy > 0 ? 'j' : o.scared ? 'o' : (clock * .9 + i * .37) % 3 < .13 ? 'z' : '';
  /* squash and stretch, in whole pixels: breathing, landing, pushing one out */
  const q = o.gas > 0 ? Math.round(Math.sin(o.gas * 28) * 3) : o.work > 0 ? Math.round(o.work * 2) : !p.mv && Math.sin(clock * 3.4 + i) > .4 ? 1 : 0;
  x.globalAlpha = .35; E(x, a, b + 6, 9 - joy / 3, 3.5, INK); x.globalAlpha = 1;
  if (o.me) { const c = i ? '#25c7e8' : '#ff3b5c'; for (let k = 0; k < 16; k++) { const t = k * Math.PI / 8 + clock * 1.5; if (k % 4 < 3) R(x, Math.round(a + Math.cos(t) * 12), Math.round(b + 6 + Math.sin(t) * 5), 2, 2, c); } }
  const hold = () => item(p.h, a + (look === 's' ? (left ? -9 : 9) : 0), b + (look === 'u' ? -3 : 3) - (f % 2) - joy);
  if (p.h && look === 'u') hold();
  const c = cookSprite(i, look, f, !!o.dizzy, face, Math.sin(clock * 6) > 0), w = c.width + q, h = c.height - q, dx = o.dizzy ? Math.round(Math.sin(clock * 30)) : 0;
  x.save(); x.translate(a + dx, b + 8 - joy); if (left) x.scale(-1, 1); x.drawImage(c, -Math.round(w / 2), -h, w, h); x.restore();
  if (o.dizzy) for (let k = 0; k < 3; k++) { const t = clock * 6 + k * 2.1; R(x, Math.round(a + Math.cos(t) * 9), Math.round(b - 27 + Math.sin(t) * 3), 2, 2, '#ffe14a'); }
  if (o.scared && !o.dizzy) for (const k of [-1, 1]) { const t = (clock * 2 + k) % 1; R(x, a + k * Math.round(11 + t * 5), Math.round(b - 22 - t * 5), 2, 3, '#7fe3ff'); }
  if (p.h && look !== 'u') hold();
  /* the cleaver comes down on the board, or a sponge goes round */
  if (o.work > 0 && o.tool) { const m = a + Math.round(p.dx * 17), n = b - 6 + Math.round(p.dy * 14), u = Math.round((1 - o.work) * 9); if (o.tool === '切') { const k = Math.round(o.work * 9); R(x, m - 6, n - 9 + (9 - k), 11, 8, INK); R(x, m - 5, n - 8 + (9 - k), 9, 6, '#eef6ff'); R(x, m - 5, n - 3 + (9 - k), 9, 1, '#9db4d4'); R(x, m + 4, n - 8 + (9 - k), 5, 3, '#7a3f1e'); } else if (o.tool === '打') { const k = Math.round(o.work * 12); R(x, m - 6, n - 10 + (12 - k), 13, 8, INK); R(x, m - 5, n - 9 + (12 - k), 11, 6, '#4fa8ff'); R(x, m - 5, n - 9 + (12 - k), 11, 2, '#a9d8ff'); R(x, m - 1, n - 9 + (12 - k), 3, 6, '#ffd84a'); } else { R(x, m - 5 + u, n - 5, 9, 6, INK); R(x, m - 4 + u, n - 4, 7, 4, o.tool === '洗' ? '#ffd84a' : '#ff9ac0'); } }
}
/* ---------- customers from the night market: grandma, student, office worker, uncle, girl with buns ---------- */
function guest(k, mood, blink) {
  k %= 5; return sprite('g' + k + mood + !!blink, 26, 28, g => {
    const skin = mood === 2 ? '#ff6a4d' : mood ? '#ffb27a' : '#ffd0a0', hair = ['#b57aff', '#4a2c1c', '#2d2a44', '#8a8a9c', '#ff5fa8'][k];
    if (k === 0) for (const [a, b] of [[5, 9], [7, 5], [13, 3.5], [19, 5], [21, 9], [21, 14], [5, 14]]) E(g, a, b, 4.2, 4.2, hair);
    if (k === 4) { E(g, 5, 5, 4, 4, hair); E(g, 21, 5, 4, 4, hair); }
    if (k !== 3) E(g, 13, 11.5, 10, 9.5, hair);
    R(g, 7, 23, 12, 4, ['#ff9a3c', '#ffffff', '#e8eefc', '#fff', '#25c7e8'][k]); if (k === 2) R(g, 12, 23, 2, 4, '#ff3b5c');
    E(g, 13, 14.5, 8.6, 8.5, skin); R(g, 4, 14, 2, 3, skin); R(g, 20, 14, 2, 3, skin);
    if (k === 1) { R(g, 4, 6, 18, 5, '#ffd84a'); R(g, 6, 3, 14, 3, '#ffd84a'); R(g, 3, 10, 20, 2, '#e09a1c'); R(g, 11, 6, 4, 3, '#fff'); }
    if (k === 2) R(g, 5, 6, 16, 4, hair); if (k === 4) { R(g, 5, 7, 16, 3, hair); R(g, 5, 10, 3, 4, hair); R(g, 18, 10, 3, 4, hair); }
    if (k === 3) { R(g, 4, 11, 2, 5, hair); R(g, 20, 11, 2, 5, hair); R(g, 9, 7, 4, 1, '#fff2dc'); }
    for (const a of [9, 15]) { R(g, a, blink ? 15 : 13, 2, blink ? 1 : 3, INK); if (mood) P(g, INK, ...(a < 12 ? [[a - 2, 10], [a - 1, 10], [a, 11], [a + 1, 11], [a + 2, 12]] : [[a + 3, 10], [a + 2, 10], [a + 1, 11], [a, 11], [a - 1, 12]])); }
    if (k === 0 || k === 2) { for (const a of [7, 14]) { R(g, a, 12, 5, 1, '#39406b'); R(g, a, 16, 5, 1, '#39406b'); } R(g, 12, 13, 2, 1, '#39406b'); }
    if (k === 3) R(g, 9, 17, 8, 2, '#5a5266');
    if (mood === 2) { R(g, 10, 19, 6, 3, INK); R(g, 11, 19, 4, 1, '#fff'); } else if (mood) R(g, 10, 20, 6, 1, INK); else { R(g, 10, 19, 6, 1, INK); R(g, 11, 20, 4, 1, '#e0405a'); }
    if (!mood && k !== 3) { R(g, 6, 17, 2, 1, '#ff8f8f'); R(g, 18, 17, 2, 1, '#ff8f8f'); }
  });
}
/* ---------- kitchen ---------- */
const TUB = { k: ['#2f7de0', '#1b4f9c'], t: ['#ffc42e', '#c07f0e'], m: ['#ff4a5e', '#a81f3c'], n: ['#b76bff', '#7434b8'], b: ['#ff86b8', '#b8467c'] };
const floor = () => { for (let r = 0; r < Sim.ROWS; r++) for (let c = 0; c < Sim.COLS; c++) { const a = c * 24, b = r * 24, d = (r + c) % 2; R(x, a, b, 24, 24, d ? '#77709f' : '#827bab'); R(x, a, b, 24, 1, d ? '#827bab' : '#918ab9'); R(x, a, b + 23, 24, 1, '#6a638f'); if ((r * 5 + c * 3) % 7 === 0) { R(x, a + 6, b + 9, 3, 1, '#6a638f'); R(x, a + 14, b + 16, 2, 1, '#918ab9'); } } };
function top(t, open) {
  return sprite('s' + t + open, 24, 32, g => {
    const tub = TUB[t], main = tub ? tub[0] : t === 'S' ? '#3c3f5c' : t === 'O' ? '#ffb52e' : '#b9c9e2', side = tub ? tub[1] : t === 'S' ? '#23243a' : t === 'O' ? '#c2700e' : '#6b7ba4';
    R(g, 0, 0, 24, 24, main); R(g, 0, 0, 24, 1, '#ffffff90'); R(g, 0, 0, 1, 24, '#ffffff40'); R(g, 23, 0, 1, 24, '#00000028');
    if (open) { R(g, 0, 21, 24, 7, side); R(g, 0, 21, 24, 1, INK); R(g, 0, 28, 24, 2, '#150c2660'); if (!tub && t !== 'S') { R(g, 3, 24, 7, 2, '#ffffff30'); R(g, 14, 24, 7, 2, '#ffffff30'); } if (tub) for (let i = 0; i < 4; i++) R(g, 3 + i * 5, 23, 3, 3, INK); }
    else if (t === '#') { R(g, 0, 23, 24, 1, '#8fa2c4'); }
    if (tub) { R(g, 2, 2, 20, 17, INK); R(g, 3, 3, 18, 15, tub[1]); const f = food(t === 'b' ? 'B' : t); g.drawImage(f, -1, -2); g.drawImage(f, 7, -1); g.drawImage(f, 3, 3); R(g, 0, 18, 24, 3, tub[0]); for (let i = 0; i < 5; i++) R(g, 2 + i * 5, 19, 2, 1, tub[1]); }
    if (t === 'C') { R(g, 2, 3, 20, 16, INK); R(g, 3, 4, 18, 14, '#f2bf74'); R(g, 3, 16, 18, 2, '#b9793a'); R(g, 5, 7, 8, 1, '#d89a50'); R(g, 7, 12, 9, 1, '#d89a50'); R(g, 14, 1, 8, 6, INK); R(g, 15, 2, 6, 4, '#eef6ff'); R(g, 15, 5, 6, 1, '#9db4d4'); R(g, 20, 6, 2, 5, '#7a3f1e'); }
    if (t === 'S') { E(g, 12, 10.5, 10, 8.5, INK); }
    if (t === 'G') { R(g, 1, 2, 22, 17, INK); R(g, 2, 3, 20, 15, '#6b4aa8'); for (let i = 0; i < 5; i++) R(g, 2 + i * 4, 3, 2, 15, '#8d74d8'); }
    if (t === 'R') { R(g, 2, 2, 20, 17, INK); R(g, 3, 3, 18, 15, '#c43a5c'); R(g, 5, 5, 14, 11, '#7a1f3e'); }
    if (t === 'W') { R(g, 1, 2, 22, 17, INK); R(g, 2, 3, 20, 15, '#eef6ff'); R(g, 4, 5, 16, 11, '#1f9fe0'); R(g, 4, 5, 16, 2, '#1273b0'); R(g, 11, 0, 3, 7, '#7d8cb0'); R(g, 11, 0, 1, 7, '#dfe9fb'); }
    if (t === 'X') { E(g, 12, 15, 8, 5, INK); R(g, 4, 6, 16, 9, INK); R(g, 5, 7, 14, 9, '#2fae7a'); E(g, 12, 15, 7, 4, '#2fae7a'); R(g, 6, 9, 2, 7, '#86ecc0'); E(g, 12, 6.5, 8.5, 4, INK); E(g, 12, 6.5, 7.5, 3, '#54d69c'); E(g, 12, 6.5, 5.5, 2, INK); }
  }, null);
}
const sheet = {}; for (const t of '#CSRWXOktmnbP') sheet[t] = 1;
function station(S, t, c, r, clock, open) {
  const a = c * 24, b = r * 24 - 4, m = a + 12; x.drawImage(top(t, open), a, b);
  if (t === 'S') { const k = Math.floor(clock * 8); for (let i = 0; i < 10; i++) { const q = i * .628, h = (i + k) % 3; R(x, Math.round(m - 1 + Math.cos(q) * 8.5), Math.round(b + 9 + Math.sin(q) * 7) - h, 2, 2 + h, h ? '#3fd8ff' : '#2a7dff'); } E(x, m, b + 10, 6.5, 5.2, '#23243a'); for (const d of [-1, 1]) { R(x, m - 1, b + 10 + d * 5 - 1, 2, 3, '#7884ad'); R(x, m + d * 6 - 1, b + 9, 3, 2, '#7884ad'); } }
  if (t === 'G') { for (let i = 0; i < S.pots; i++) item('o', m, b + 11 - i * 4); if (!S.pots) R(x, m - 5, b + 9, 10, 2, '#4a3480'); }
  if (t === 'P') { const some = Sim.LV[S.lv].plates == null, n = some ? 4 : S.clean; for (let i = 0; i < n; i++) item('p', m, b + 12 - i * 3); if (!n) for (let i = 0; i < 12; i += 2) R(x, Math.round(m - 1 + Math.cos(i * .524) * 8), Math.round(b + 11 + Math.sin(i * .524) * 5), 2, 1, '#7d8cb0'); }
  if (t === 'R') for (let i = 0; i < Math.min(5, S.dirty); i++) item('d', m, b + 9 - i * 3);
  if (t === 'W') for (let i = 0; i < 7; i++) { const h = (clock * 3 + i * 1.7) % 6; R(x, a + 5 + (i * 5) % 14, Math.round(b + 14 - h), i % 3 ? 2 : 3, i % 3 ? 2 : 3, i % 2 ? '#fff' : '#bfeaff'); }
  if (t === 'O') { for (let i = 0; i < 6; i++) { R(x, a + i * 4, b - 7, 4, 6, i % 2 ? '#fff' : '#ff4f8b'); R(x, a + i * 4 + 1, b - 1, 2, 1, i % 2 ? '#fff' : '#ff4f8b'); } R(x, a, b - 8, 24, 1, INK); const h = Math.floor(clock * 4) % 2; for (let i = 0; i < 4; i++) R(x, m - 1 - i, b + 6 + i + h, 2 + i * 2, 1, '#fff'); R(x, m - 1, b + 10 + h, 2, 6, '#fff'); }
}
function flame(a, b, clock, s) {
  a = Math.round(a); b = Math.round(b); const k = Math.floor(clock * 10);
  for (const [w, h, c] of [[10, 22, '#e01f3a'], [7, 16, '#ff8a1f'], [4, 9, '#ffe14a']]) for (let i = -w; i < w; i += 2) { const q = Math.max(2, Math.round((h * (1 - Math.abs(i) / (w + 2)) + ((i * 7 + k * 5) % 5 + 5) % 5) * s)); R(x, a + i, b + 4 - q, 2, q, c); }
}
function meter(a, b, v, c, w = 18) { a = Math.round(a - w / 2); b = Math.round(b); R(x, a - 1, b - 2, w + 2, 5, INK); R(x, a, b - 1, w, 3, '#4a3f6b'); const n = Math.round(w * Math.min(1, v)); R(x, a, b - 1, n, 3, c); R(x, a, b - 1, n, 1, '#ffffff70'); }
const frame = (a, b) => { const c = '#fff'; for (const [p, q, w, h] of [[0, 0, 7, 2], [0, 0, 2, 7], [17, 0, 7, 2], [22, 0, 2, 7], [0, 19, 7, 2], [0, 14, 2, 7], [17, 19, 7, 2], [22, 14, 2, 7]]) R(x, a + p, b + q, w, h, c); };
/* ---------- the street behind the stall ---------- */
function street(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), rnd = n => { const v = Math.sin(n * 91.7) * 9301.3; return v - Math.floor(v); };
  ['#150d30', '#1f1242', '#331a56', '#532365', '#7c2f6c'].forEach((q, i, all) => { const u = h * .55 / all.length; R(g, 0, Math.floor(i * u), w, Math.ceil(u) + 1, q); if (i) for (let a = 0; a < w; a += 4) R(g, a, Math.floor(i * u) - 2, 2, 2, q); });
  for (let i = 0; i < w * h / 900; i++) P(g, i % 4 ? '#8d7fc0' : '#fff', [Math.floor(rnd(i) * w), Math.floor(rnd(i + 500) * h * .35)]);
  E(g, w * .82, h * .09, 8, 8, '#ffe9a8'); E(g, w * .82 + 3, h * .09 - 2, 7, 7, '#150d30');
  for (const [far, col, win] of [[.24, '#2c1950', '#6a4a9c'], [.34, '#1c1036', '#ffc75a']]) for (let a = -4, i = far * 100; a < w; i++) { const bw = 14 + Math.floor(rnd(i) * 16), t = Math.floor(h * far + rnd(i + 9) * h * .1); R(g, a, t, bw, h - t, col); for (let p = a + 3; p < a + bw - 3; p += 5) for (let q = t + 4; q < h; q += 7) if (rnd(p * 3.1 + q) > .55) R(g, p, q, 2, 3, win); a += bw + 1; }
  const y = Math.floor(h * .62); R(g, 0, y, w, h - y, '#241640'); for (let q = y; q < h; q += 8) { R(g, 0, q, w, 1, '#30204f'); for (let a = (q / 8 | 0) % 2 * 10; a < w; a += 20) R(g, a, q, 1, 8, '#30204f'); }
  return c;
}
/* people strolling past, 14 x 22 */
const walker = (k, f) => sprite(['w', k, f].join(), 14, 23, g => {
  const hair = ['#4a2c1c', '#ff5fa8', '#2d2a44', '#ffd84a', '#8a8a9c', '#b57aff'][k % 6], shirt = ['#25c7e8', '#ffd84a', '#ff4f8b', '#7fe08a', '#ff9a3c', '#e8eefc'][k * 5 % 6];
  E(g, 7, 5.5, 4.5, 4.5, hair); R(g, 6, 5, 5, 4, '#ffd0a0'); R(g, 9, 6, 1, 2, INK); R(g, 4, 10, 7, 7, shirt); R(g, 6, 11, 2, 5, '#00000030');
  if (f) { R(g, 3, 17, 3, 4, '#39406b'); R(g, 9, 17, 3, 3, '#39406b'); } else { R(g, 5, 17, 2, 5, '#39406b'); R(g, 8, 17, 2, 5, '#39406b'); }
  if (k % 3 === 0) { R(g, 11, 9, 2, 5, '#fff'); R(g, 11, 11, 2, 3, '#a8562a'); } else if (k % 3 === 1) { R(g, 11, 6, 1, 9, '#d8942c'); for (const b of [6, 9]) R(g, 10, b, 3, 2, '#e01f3a'); }
});
const crowd = (g, w, y, clock) => { for (let i = 0; i < 7; i++) { const v = 7 + (i * 5) % 9, span = w + 60, d = i % 2 ? 1 : -1, a = Math.round(((i * 71 + clock * v) % span) - 30), f = Math.floor(clock * v * .5 + i) % 2, c = walker(i, f); g.save(); g.translate(d > 0 ? a : w - a, y + (i * 3) % 7 - f); g.scale(d, 1); g.drawImage(c, -7, -23); g.restore(); } };
/* shop signs, some with a loose wire */
const SIGN = [['麵', '#ff4f8b'], ['茶', '#3fe0d8'], ['冰', '#7fb4ff'], ['炸', '#ffd84a'], ['湯', '#ff8a1f']];
const signs = (g, w, h, clock) => { g.textAlign = 'center'; g.font = '12px "Cubic 11","PingFang TC",monospace'; SIGN.forEach(([t, c], i) => { const a = Math.round(w * (.11 + i * .195)), b = Math.round(h * (.36 + (i * 7 % 3) * .06)), on = i % 2 ? Math.sin(clock * 2 + i) > -.8 : Math.sin(clock * 17 + i * 5) + Math.sin(clock * 3.1 + i) > -1.3; R(g, a - 10, b - 14, 20, 20, INK); R(g, a - 9, b - 13, 18, 18, on ? c : '#4a3f6b'); R(g, a - 8, b - 12, 16, 16, '#1c1036'); g.fillStyle = on ? c : '#5a4a78'; g.fillText(t, a, b); }); };
/* bulbs on a sagging wire, blinking */
function bulbs(g, w, y, clock) { for (let a = 0; a < w; a++) R(g, a, Math.round(y + Math.sin((a % 48) / 48 * Math.PI) * (7 + Math.sin(clock * 1.3 + (a / 48 | 0)))), 1, 1, '#0d0720'); for (let i = 0; i * 12 < w; i++) { const a = i * 12 + 5, b = Math.round(y + Math.sin((a % 48) / 48 * Math.PI) * (7 + Math.sin(clock * 1.3 + (a / 48 | 0)))), on = Math.sin(clock * 3 + i * 2.1) > -.5; R(g, a - 1, b + 1, 3, 4, on ? ['#ffd84a', '#ff4f8b', '#3fe0d8'][i % 3] : '#5a4a78'); if (on) R(g, a - 1, b + 1, 1, 1, '#fff'); } }
/* the walking stick: 0 is the base with four arrows, 1 is the knob */
const stick = k => (k ? sprite('knob', 21, 21, g => { E(g, 10.5, 10.5, 9.5, 9.5, '#b3265c'); E(g, 10.5, 9.8, 9.2, 8.6, '#ff4f8b'); E(g, 10, 7, 6, 3.6, '#ff9cc0'); })
  : sprite('base', 44, 44, g => { E(g, 22, 22, 21, 21, '#8d74d8'); E(g, 22, 22, 19, 19, '#2c1c56'); E(g, 22, 22, 13, 13, '#3d2a72'); for (let i = 0; i < 4; i++) for (const [a, b, w, h] of [[21 - i, 5 + i, 2 + i * 2, 1], [21 - i, 38 - i, 2 + i * 2, 1], [5 + i, 21 - i, 1, 2 + i * 2], [38 - i, 21 - i, 1, 2 + i * 2]]) R(g, a, b, w, h, '#c9b8f0'); })).toDataURL();
const table = () => sprite('table', 40, 24, g => { R(g, 2, 4, 36, 5, '#c4763a'); R(g, 2, 4, 36, 2, '#f2bf74'); R(g, 6, 9, 3, 13, '#7a3f1e'); R(g, 31, 9, 3, 13, '#7a3f1e'); });
/* pictures for the buttons, 18 x 18 */
const MARK = {
  hand(g) { const c = '#fff4dc'; for (const [a, b, h] of [[4, 4, 7], [7, 2, 9], [10, 3, 8], [13, 5, 6]]) R(g, a, b, 2, h, c); R(g, 4, 9, 11, 6, c); R(g, 2, 9, 2, 3, c); R(g, 6, 15, 7, 1, c); R(g, 5, 13, 9, 1, '#e3b98c'); },
  fling(g) { for (let i = 0; i < 9; i++) R(g, 2 + i, 13 - Math.round(Math.sin(i / 8 * 2.4) * 7), 2, 2, i % 2 ? '#fff4dc' : '#ffd84a'); E(g, 13, 9, 3.6, 3.6, '#2fae4d'); E(g, 13, 9, 2.2, 2.2, '#c9f59a'); },
  knife(g) { for (let i = 0; i < 8; i++) R(g, 8 + i, 2 + i * 0 + (8 - i), 2, 3 + (i > 5 ? -1 : 0), '#eef6ff'); for (let i = 0; i < 8; i++) R(g, 5 + i, 10 - i, 5, 2, '#eef6ff'); for (let i = 0; i < 4; i++) R(g, 2 + i, 14 - i, 3, 2, '#7a3f1e'); },
  soap(g) { R(g, 3, 8, 12, 7, '#ffd84a'); R(g, 3, 13, 12, 2, '#d8942c'); for (const [a, b, q] of [[6, 5, 2.5], [11, 4, 3], [14, 8, 2]]) E(g, a, b, q, q, '#dff6ff'); },
  drop(g) { R(g, 8, 2, 2, 3, '#3fb8ff'); R(g, 7, 4, 4, 3, '#3fb8ff'); E(g, 9, 10.5, 5, 5, '#3fb8ff'); R(g, 6, 9, 2, 4, '#c8f0ff'); },
  up(g) { for (let i = 0; i < 6; i++) R(g, 8 - i, 3 + i, 2 + i * 2, 1, '#fff'); R(g, 7, 9, 4, 6, '#fff'); },
  bin(g) { R(g, 3, 4, 12, 2, '#fff'); R(g, 7, 2, 4, 2, '#fff'); R(g, 4, 7, 10, 9, '#fff'); for (const a of [6, 9, 12]) R(g, a, 9, 1, 5, '#6b7ba4'); },
  gas(g) { E(g, 6, 10, 4.5, 4, '#f4ffe0'); E(g, 11, 7, 4.5, 4, '#f4ffe0'); E(g, 12.5, 12, 4, 3, '#f4ffe0'); R(g, 5, 9, 3, 1, '#8dc43a'); R(g, 11, 6, 3, 1, '#8dc43a'); R(g, 10, 12, 3, 1, '#8dc43a'); },
  rat(g) { g.drawImage(rat(0), -4, 2); },
  horn(g) { for (let i = 0; i < 8; i++) R(g, 4 + i, 7 - (i >> 1), 1, 4 + (i >> 1) * 2, '#fff'); R(g, 5, 11, 3, 4, '#fff'); for (const [a, b] of [[14, 4], [15, 8], [14, 12]]) R(g, a, b, 2, 1, '#fff'); }
};
const mark = k => sprite('mark' + k, 18, 18, g => MARK[k](g)).toDataURL();
const face = (i, happy) => cookSprite(i, 'd', 0, false, happy ? 'j' : '', false).toDataURL();
/* the thief */
const rat = f => sprite('rat' + f, 24, 15, g => {
  R(g, 0, 4 + f, 2, 2, '#ff9ac0'); R(g, 1, 6 + f, 3, 2, '#ff9ac0'); R(g, 3, 8, 3, 2, '#ff9ac0');
  E(g, 11, 8.5, 7, 4.6, '#8b8798'); E(g, 10, 7, 5, 2.4, '#aba7b8'); E(g, 18, 9, 4, 3.4, '#8b8798'); E(g, 16, 4.5, 2.6, 2.6, '#8b8798'); E(g, 16, 4.8, 1.4, 1.4, '#ff9ac0');
  R(g, 18, 7, 2, 2, '#1c1524'); R(g, 18, 7, 1, 1, '#fff'); R(g, 21, 9, 2, 2, '#ff6f9b'); for (const a of f ? [7, 14] : [9, 12]) R(g, a, 12, 3, 2, '#ff9ac0');
});
function thief(r, clock) {
  const a = Math.round(r.x * 24), b = Math.round(r.y * 24), run = r.a !== 'eat', f = Math.floor(clock * (run ? 14 : 5)) % 2; x.globalAlpha = .35; E(x, a, b + 6, 8, 3, INK); x.globalAlpha = 1;
  stamp(rat(f), a, b - (run ? f : 0), r.dx < 0); if (r.h) item(r.h, a + r.dx * 6, b - 8); if (Math.floor(clock * 5) % 2) { R(x, a - 2, b - 19, 4, 7, INK); R(x, a - 1, b - 18, 2, 4, '#ff3b5c'); R(x, a - 1, b - 13, 2, 1, '#ff3b5c'); }
}
const hole = (a, b) => { E(x, a, b + 4, 9, 4.5, '#4a4270'); E(x, a, b + 4, 7.5, 3.5, '#150c26'); };
const icons = {};
const icon = code => icons[code] ??= food(code).toDataURL();
/* a bouncing arrow over the thing you need next */
const point = (a, b, clock) => { const h = Math.floor(clock * 5) % 3; for (const [q, c] of [[1, INK], [0, '#ffd84a']]) { R(x, a - 2 - q, b - 12 + h - q, 4 + q * 2, 5 + q, c); for (let i = 0; i < 5; i++) R(x, a - 5 + i - q, b - 7 + h + i, 10 - i * 2 + q * 2, 1 + q, c); } };
return { use: c => { x = c; x.imageSmoothingEnabled = false; }, R, item, food, cook, guest, floor, station, face, rat, thief, hole, flame, meter, frame, street, crowd, signs, bulbs, table, icon, point, stick, mark, INK };
})();
