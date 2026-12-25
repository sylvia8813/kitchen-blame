/* Rules of the kitchen. No drawing and no network here, so this file also runs in Node for tests.
   Items are short strings. Raw: k cucumber, t tomato, m meat, n noodles. Half done: c sliced raw meat.
   Ready for a plate: K, T, M (fried), N (boiled), B (bun). d dirty plate, p + ready parts = plate,
   o = pot, o + n or c = cooking, o + N or M = done, ox = burnt. Nothing cooks without a pot. */
const Sim = (() => {
const COLS = 14, ROWS = 6, SPEED = 4.2, BODY = .31;
const CHOP = { k: 'K', t: 'T', m: 'c' }, COOK = { c: 'M', n: 'N' }, READY = 'BKMNT';
const RECIPES = {
  K: '涼拌小黃瓜', T: '冰鎮番茄', KT: '番茄黃瓜盤', BK: '黃瓜刈包', BT: '番茄刈包', NT: '番茄麵', KN: '黃瓜涼麵',
  MN: '肉片麵', BKM: '黃瓜肉刈包', KMN: '黃瓜肉片麵', BMT: '番茄肉刈包'
};
/* add: dishes this level brings in. Every earlier dish stays on the menu, each customer orders a different one,
   and the level ends when the whole menu has been served, so goal is the length of the menu. */
/* Maps are wide to fill a phone held sideways. The bottom corners stay plain, because thumbs rest there.
   1 2 start spots, k t m n b crates, C board, S stove, G pot rack, P plates, R dirty plates come back, W sink, O serving window, X bin */
const LV = [
  { n: '第一天擺攤', tip: '盤子先放桌上，切好的菜放進去，再端到窗口。', gap: 13, wait: 50, add: ['K', 'T', 'KT', 'BK', 'BT'],
    m: ['#k#P##OO##P#t#', '#............#', 'b...1.##.2...b', '#.....##.....#', '#............#', '###CXXC#######'] },
  { n: '誰在顧火', tip: '先拿鍋子放上爐子，再把麵下鍋。煮太久會燒起來。', gap: 17, wait: 72, add: ['NT', 'KN'],
    m: ['#kt#P#OO#P#G##', '#............#', 'n..1..##..2..C', 'b.....##.....C', '#............#', '##X#SS#S######'] },
  { n: '一人一半', tip: '廚房被隔開了，東西放在中間的檯子傳過去。', gap: 21, wait: 88, door: 1, tip1: '中間的檯子擋路，只有一個缺口可以走。', add: ['MN'],
    m: ['#kt#C###POOSS#', '#......#.....G', 'm..1...#..2..b', 'n......#.....X', '#......#.....#', '####C#########'] },
  { n: '突然換班', tip: '每隔一陣子，兩人會突然對調位置。', gap: 22, wait: 92, swap: 28, door: 1, tip1: '每隔一陣子，你會突然被傳送到另一邊。', add: ['BKM'],
    m: ['#k#t#X##SSPOO#', '#......#.....G', 'm..1...#..2..b', 'n......#.....X', '#......#.....#', '###CC#########'] },
  { n: '洗碗地獄', tip: '盤子只有 3 個，用完要洗。', gap: 26, wait: 112, plates: 3, add: ['KMN'],
    m: ['#kt#P#OO#R#m##', '#............#', 'W..1..##..2..n', 'G.....##.....b', '#............#', '#X#CCSSS######'] },
  { n: '尖峰時間', tip: '隔開、換班、洗碗，全部一起來。', gap: 29, wait: 130, plates: 3, swap: 32, door: 1, tip1: '繞路、傳送、洗碗，全部一起來。', add: ['BMT'],
    m: ['#R#P#OO##ktCC#', '#......#.....m', 'W..1...#..2..n', 'G......#.....b', '#......#.....#', '###SS#X#######'] }
];
/* One cook alone gets a doorway through the kitchens that are split in two. */
let alone = false;
LV.reduce((menu, L) => { L.r = [...menu, ...L.add]; L.goal = L.r.length; return L.r; }, []);
for (const L of LV) L.one = L.door ? L.m.map((r, y) => y === 2 || y === 3 ? r.slice(0, 7) + '.' + r.slice(8) : r) : L.m;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tile = (lv, c) => { const t = LV[lv][alone ? 'one' : 'm'][Math.floor(c / COLS)]?.[c % COLS] ?? '#'; return t === '1' || t === '2' ? '.' : t; };
const solid = (lv, x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || tile(lv, y * COLS + x) !== '.';
const spawn = lv => ['1', '2'].map(k => { const y = LV[lv].m.findIndex(r => r.includes(k)); return { x: LV[lv].m[y].indexOf(k) + .5, y: y + .5 }; });

/* solo: one cook, more patient customers. It also picks which map tile() reads. */
function fresh(lv, solo) {
  alone = !!solo;
  return { phase: 'ready', lv, solo: alone, hp: 3, t: 0, pt: 0, served: 0, cells: {}, pr: {}, fire: {}, by: {}, orders: [], next: 0, oid: 0, bag: [...LV[lv].r],
    clean: LV[lv].plates ?? 0, pots: 3, dirty: 0, back: [], swapAt: LV[lv].swap ?? 0, ep: 0, evn: 0, ev: [], tries: 0,
    pl: spawn(lv).slice(0, solo ? 1 : 2).map(p => ({ ...p, dx: 0, dy: 1, vx: 0, vy: 0, h: '', mv: 0 })),
    st: [0, 1].map(() => ({ chop: 0, serve: 0, burn: 0, bin: 0, gas: 0 })), fa: [0, 0], say: [0, 0], sn: [0, 0] };
}
/* k: kind, i: player or -1, c: cell or -1. The last few travel with every update so the other phone misses none. */
function event(s, k, i = -1, c = -1) { s.ev.push([++s.evn, k, i, c]); if (s.ev.length > 10) s.ev.shift(); }
function start(s, lv) {
  const n = fresh(lv, s.solo);
  Object.assign(s, n, { phase: 'count', ep: s.ep + 1, evn: s.evn, ev: s.ev, fa: s.fa, say: s.say, sn: s.sn, tries: (s.lv === lv && s.phase !== 'win' ? s.tries : 0) + 1 });
}
/* ---------- moving ---------- */
function walk(lv, p, ix, iy, dt, other) {
  const q = Math.hypot(ix, iy);
  if (q > 1) { ix /= q; iy /= q; }
  p.mv = q > .15 ? 1 : 0;
  if (p.mv) { p.dx = ix / Math.min(1, q); p.dy = iy / Math.min(1, q); const z = Math.hypot(p.dx, p.dy); p.dx /= z; p.dy /= z; }
  p.x += ((p.mv ? ix * SPEED : 0) + p.vx) * dt; p.y += ((p.mv ? iy * SPEED : 0) + p.vy) * dt;
  const k = Math.exp(-6 * dt); p.vx *= k; p.vy *= k;
  if (other) { const dx = p.x - other.x, dy = p.y - other.y, d = Math.hypot(dx, dy); if (d < .46 && d > .001) { p.x += dx / d * (.46 - d) * .5; p.y += dy / d * (.46 - d) * .5; } }
  for (let n = 0; n < 2; n++) for (let y = Math.floor(p.y) - 1; y <= Math.floor(p.y) + 1; y++) for (let x = Math.floor(p.x) - 1; x <= Math.floor(p.x) + 1; x++) {
    if (!solid(lv, x, y)) continue;
    const cx = clamp(p.x, x, x + 1), cy = clamp(p.y, y, y + 1), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d < BODY && d > 0) { p.x += dx / d * (BODY - d); p.y += dy / d * (BODY - d); }
  }
}
const shove = (p, x, y) => { p.vx += x; p.vy += y; const v = Math.hypot(p.vx, p.vy); if (v > 13) { p.vx *= 13 / v; p.vy *= 13 / v; } };
/* true when q stands in the cloud behind p */
function downwind(p, x, y, r) { const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); return d < r && -(dx * p.dx + dy * p.dy) > d * .25; }
/* the station this player is facing, or -1 */
function target(lv, p) {
  let best = -1, top = -9;
  for (let y = Math.floor(p.y) - 1; y <= Math.floor(p.y) + 1; y++) for (let x = Math.floor(p.x) - 1; x <= Math.floor(p.x) + 1; x++) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || !solid(lv, x, y)) continue;
    const dx = x + .5 - p.x, dy = y + .5 - p.y, d = Math.hypot(dx, dy), dot = (dx * p.dx + dy * p.dy) / d;
    if (d > 1.3 || dot < .4) continue;
    const v = dot - d * .7; if (v > top) { top = v; best = y * COLS + x; }
  }
  return best;
}
/* ---------- hands ---------- */
const isPlate = h => h?.[0] === 'p', isPot = h => h?.[0] === 'o', done = h => isPot(h) && READY.includes(h[1] || '?'), isReady = h => h?.length === 1 && READY.includes(h);
function join(lv, plate, part) {
  if (!isPlate(plate) || !isReady(part) || plate.includes(part)) return '';
  const set = [...plate.slice(1), part].sort().join('');
  return LV[lv].r.some(r => [...set].every(c => r.includes(c))) ? 'p' + set : '';
}
/* What pressing "take / put" would do: [word, function], or null. The button label uses the word. */
function plan(s, i, c) {
  if (c < 0) return null;
  const p = s.pl[i], h = p.h, t = tile(s.lv, c), on = s.cells[c] || '', put = v => { if (v) s.cells[c] = v; else delete s.cells[c]; };
  /* food only goes onto a plate that stands on a counter; this is what you get for trying it the other way round */
  const hint = ['放桌上', () => event(s, 'noplate', i, c)];
  if (t === 'O') { if (!isPlate(h) || h === 'p') return null; return ['上菜', () => serve(s, i, c)]; }
  if (t === 'X') return !h || h === 'p' || h === 'd' || h === 'o' ? null : ['丟掉', () => { p.h = isPlate(h) ? 'p' : isPot(h) ? 'o' : ''; s.st[i].bin++; event(s, 'bin', i, c); }];
  if (t === 'G') {
    if (!h) return s.pots > 0 ? ['拿鍋子', () => { s.pots--; p.h = 'o'; event(s, 'pot', i, c); }] : null;
    return h === 'o' ? ['放回', () => { s.pots++; p.h = ''; event(s, 'pot', i, c); }] : null;
  }
  if (t === 'R') return !h && s.dirty > 0 ? ['收盤子', () => { s.dirty--; p.h = 'd'; event(s, 'take', i, c); }] : null;
  if (t === 'P') {
    const some = LV[s.lv].plates == null || s.clean > 0, use = () => { if (LV[s.lv].plates != null) s.clean--; };
    if (!h && some) return ['拿盤子', () => { use(); p.h = 'p'; event(s, 'take', i, c); }];
    if (h === 'p') return ['放回', () => { if (LV[s.lv].plates != null) s.clean++; p.h = ''; event(s, 'put', i, c); }];
    return isReady(h) || done(h) ? hint : null;
  }
  if ('ktmnb'.includes(t)) {
    const g = t === 'b' ? 'B' : t;
    if (!h) return ['拿', () => { p.h = g; event(s, 'take', i, c); }];
    if (h === g) return ['放回', () => { p.h = ''; event(s, 'put', i, c); }];
    if (h === 'o' && COOK[g]) return ['下鍋', () => { p.h = 'o' + g; event(s, 'put', i, c); }];
    return isPlate(h) && isReady(g) ? hint : null;
  }
  if (s.fire[c]) return null;
  /* pots work the same on a stove and on a counter, except that only a stove heats them */
  const heat = v => { put(v); delete s.pr[c]; delete s.by[c]; if (t === 'S' && v.length > 1 && v !== 'ox') { s.pr[c] = done(v) ? 1 : 0; s.by[c] = i; event(s, 'sizzle', i, c); } };
  if (t === 'S' && !on) return isPot(h) ? ['放鍋子', () => { heat(h); p.h = ''; event(s, 'pot', i, c); }] : COOK[h] ? ['缺鍋子', () => event(s, 'nopot', i, c)] : null;
  if (isPot(on)) {
    if (!h) return on.length > 1 && COOK[on[1]] && t === 'S' ? null : ['拿鍋子', () => { heat(''); p.h = on; event(s, 'pot', i, c); }];
    if (on === 'o' && COOK[h]) return ['下鍋', () => { p.h = ''; heat('o' + h); event(s, 'put', i, c); }];
    return isPlate(h) && done(on) ? hint : null;
  }
  if (isPot(h) && on) {
    if (h === 'o' && COOK[on]) return ['下鍋', () => { put(''); delete s.pr[c]; p.h = 'o' + on; event(s, 'put', i, c); }];
    const j = done(h) && join(s.lv, on, h[1]); return j ? ['倒出來', () => { put(j); p.h = 'o'; event(s, 'plate', i, c); }] : null;
  }
  /* counter, board, sink */
  if (!h) return on ? ['拿', () => { put(''); delete s.pr[c]; p.h = on; event(s, 'take', i, c); }] : null;
  if (!on) return t === 'W' && h !== 'd' ? null : ['放', () => { put(h); delete s.pr[c]; p.h = ''; event(s, 'put', i, c); }];
  const a = join(s.lv, on, h); if (a) return ['裝盤', () => { put(a); p.h = ''; event(s, 'plate', i, c); }];
  return isPlate(h) && isReady(on) ? hint : null;
}
function grab(s, i, c) { if (s.phase !== 'play') return; const a = plan(s, i, c); if (a) a[1](); else if (c >= 0) event(s, 'no', i, c); }
function serve(s, i, c) {
  const dish = s.pl[i].h.slice(1), k = s.orders.findIndex(o => o.r === dish);
  if (k < 0) return event(s, 'wrong', i, c);
  s.orders.splice(k, 1); s.pl[i].h = ''; s.served++; s.st[i].serve++; event(s, 'ok', i, c);
  if (LV[s.lv].plates != null) s.back.push(s.t + 4);
  if (s.served >= LV[s.lv].goal) { s.phase = 'win'; s.pt = 0; event(s, 'win'); }
}
/* what mashing the work button does here: 切, 洗, 拍火 or '' */
function work(s, c) { const t = tile(s.lv, c), on = s.cells[c]; return c < 0 ? '' : s.fire[c] ? '拍火' : t === 'C' && CHOP[on] ? '切' : t === 'W' && on === 'd' ? '洗' : ''; }
function act(s, i, c) {
  if (s.phase !== 'play') return;
  const w = work(s, c); if (!w) return;
  if (w === '拍火') { s.fire[c] -= 1 / 8; event(s, 'pat', i, c); if (s.fire[c] <= .01) { delete s.fire[c]; event(s, 'out', i, c); } return; }
  s.pr[c] = (s.pr[c] || 0) + 1 / 6; event(s, w === '切' ? 'chop' : 'wash', i, c);
  if (w === '切') s.st[i].chop++;
  if (s.pr[c] > .99) { s.cells[c] = w === '切' ? CHOP[s.cells[c]] : 'p'; delete s.pr[c]; event(s, 'done', i, c); }
}
/* Gas on a flame cooks faster, which is handy until it is not. Moving bodies is done by whoever owns them. */
function fart(s, i) {
  if (s.phase !== 'play') return;
  const p = s.pl[i]; s.fa[i]++; s.st[i].gas++;
  for (let c = 0; c < COLS * ROWS; c++) if (tile(s.lv, c) === 'S' && s.pr[c] != null && !s.fire[c] && downwind(p, (c % COLS) + .5, Math.floor(c / COLS) + .5, 1.8)) { s.pr[c] += s.pr[c] < 1 ? .2 : .1; s.by[c] = i; event(s, 'whoosh', i, c); }
}
/* ---------- time ---------- */
function order(s, rnd) {
  const r = s.bag.splice(Math.floor(rnd() * s.bag.length), 1)[0]; const max = (LV[s.lv].wait + (s.oid || !s.pots || s.lv < 1 ? 0 : 15)) * (s.solo ? 1.1 : 1);
  s.orders.push({ id: ++s.oid, r, t: max, max }); event(s, 'order');
}
function step(s, dt, rnd = Math.random) {
  const L = LV[s.lv]; s.pt += dt;
  if (s.phase === 'count') { if (s.pt > 2.4) { s.phase = 'play'; s.pt = 0; event(s, 'go'); } return; }
  if (s.phase !== 'play') return;
  s.t += dt;
  s.next -= dt;
  if (s.orders.length < 3 && s.served + s.orders.length < L.goal && (s.next <= 0 || !s.orders.length)) { order(s, rnd); s.next = L.gap * (s.solo ? 1.3 : 1) * (1 - .25 * s.served / L.goal); /* the queue speeds up as the night goes on */ }
  for (const o of [...s.orders]) if ((o.t -= dt) <= 0) {
    s.orders.splice(s.orders.indexOf(o), 1); s.bag.push(o.r); s.hp--; event(s, 'flip');
    if (s.hp <= 0) { s.phase = 'dead'; s.pt = 0; event(s, 'dead'); return; }
  }
  while (s.back.length && s.back[0] <= s.t) { s.back.shift(); s.dirty++; event(s, 'back'); }
  for (const k in s.cells) {
    const c = +k; if (tile(s.lv, c) !== 'S' || s.pr[c] == null) continue;
    const was = s.pr[c]; s.pr[c] += dt / (was < 1 ? 8 : 14 * (s.solo ? 1.5 : 1));
    if (s.pr[c] >= 1 && COOK[s.cells[c][1]]) { s.cells[c] = 'o' + COOK[s.cells[c][1]]; event(s, 'cooked', -1, c); }
    if (was < 1.55 && s.pr[c] >= 1.55) event(s, 'smoke', -1, c);
    if (s.pr[c] >= 2) { s.cells[c] = 'ox'; delete s.pr[c]; s.fire[c] = 1; s.st[s.by[c] ?? 0].burn++; event(s, 'fire', s.by[c] ?? 0, c); }
  }
  if (L.swap) {
    const was = s.swapAt; s.swapAt -= dt;
    if (was > 3 && s.swapAt <= 3) event(s, 'warn');
    if (s.swapAt <= 0) { const [a, b = spawn(s.lv).sort((p, q) => Math.hypot(q.x - a.x, q.y - a.y) - Math.hypot(p.x - a.x, p.y - a.y))[0]] = s.pl; [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; a.vx = a.vy = b.vx = b.vy = 0; s.ep++; s.swapAt = L.swap; event(s, 'swap'); }
  }
}
return { COLS, ROWS, LV, RECIPES, CHOP, COOK, clamp, tile, solid, fresh, start, walk, shove, downwind, target, plan, grab, work, act, fart, step, event, isPlate, isPot };
})();
if (typeof module !== 'undefined') module.exports = Sim;
