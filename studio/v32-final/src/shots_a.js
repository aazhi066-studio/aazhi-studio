// v32 part A: lines 0-3 (0 .. L(4)). Hook smash, poems, Nannan of Ezhimalai, the guarded sacred mango tree.
import * as R from './riso.js';
import { ctx, W, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { INK } = R;

// small local helpers
const off = (o, f = 1) => [o[0] * f, o[1] * f];
function streaks(x, y, w, h, n, lt, col = INK.black) { // speed lines above a falling object
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const xx = x - w / 2 + rnd(i + 3) * w, hh = h * (0.4 + rnd(i + 7) * 0.6); ctx.fillRect(xx, y - hh - rnd(i) * 60, 8, hh); }
  ctx.restore();
}
function page(x, y, w, h, rot, lt, o = {}) { // an abstract poem sheet with verse rows
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.paperDk; ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.fillRect(-w / 2, -h / 2, w, h);
  R.htRect(-w / 2, -h / 2, w, h, o.age || INK.yellow, o.tone ?? 0.25, { cell: 14 });
  ctx.strokeStyle = INK.violet; ctx.lineWidth = 6; ctx.globalCompositeOperation = 'multiply'; ctx.strokeRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48);
  R.verse(-w / 2 + 60, -h / 2 + 90, w - 120, o.rows || 6, o.p ?? 1, { lt, col: o.col });
  ctx.restore();
}
function hangMango(px, py, s, a) { // mango swinging from its stem at (px,py)
  const k = 96 * s; R.mango(px - Math.sin(a) * k, py + Math.cos(a) * k, s, { rot: a });
}

export function buildA(add, cue) {
  const t = {
    king: Wd('king', 0), killed: Wd('killed', 0), girl: Wd('girl', 0), eating: Wd('eating', 0), one: Wd('one', 0),
    so: L(1), tamil: Wd('tamil', 1), nearly: Wd('nearly', 1), years: Wd('years', 1),
    chief: Wd('chief', 2), nannan: Wd('nannan', 2), of: Wd('of', 2), ezh: Wd('ezhimalai', 2), coast: Wd('coast', 2), western: Wd('western', 2),
    chiefs: L(3), guarded: Wd('guarded', 3), sacred: Wd('sacred', 3), tree: Wd('tree', 3), mango: Wd('mango', 3), end: L(4),
  };

  // A1 · 0 → girl: the mango SMASHES down, pink splat, plate jolt; crown drops on "king", KILLED? on "killed"
  add({ id: 'a1-smash', at: 0, cam: [540, 800], zoom: 0.08, note: 'mango smash + crown + KILLED?', draw: (lt) => {
    const hit = 0.12, kg = t.king, kl = t.killed;
    R.paper(lt);
    const j = R.reg(lt, hit, 2.2);
    ctx.save(); R.shake(R.shk(lt, hit, 34, 0.45)); R.shake(R.shk(lt, kg + 0.05, 14, 0.3));
    // pink splat + flood behind the impact
    if (lt < 0.3) R.roller(lerp(0.45, 1, lt / 0.3), INK.yellow);
    if (lt < hit) R.flash(0.45, INK.pink);
    R.htRect(-50, 1180, W + 100, 270, INK.teal, 0.3 + R.bloom(lt, hit, 0.4) * 0.3, { cell: 18 });
    if (lt >= hit) R.plate(INK.pink, j, () => R.splat(540, 860, 420, lt - hit, { seed: 3 }));
    R.flash((1 - clamp((lt - hit) / 0.18)) * (lt >= hit ? 0.8 : 0), INK.pink);
    // the mango falls fast then squashes
    const fy = lt < hit ? lerp(560, 860, lt / hit) : 860, sq = lt < hit ? 1 : 1 - 0.18 * Math.max(0, Math.sin((lt - hit) * 22)) * Math.exp(-(lt - hit) * 6);
    if (lt < hit + 0.05) streaks(540, fy - 260, 380, 360, 9, lt);
    ctx.save(); ctx.translate(540, fy + 300); ctx.scale(1 / sq, sq); ctx.translate(-540, -fy - 300);
    R.plate(INK.teal, off(j, -0.6), () => R.mango(552, fy, 3.2, { rot: -0.25, a: 0.35 }));
    R.mango(540, fy, 3.2, { rot: -0.25 + Math.sin(lt * 3) * 0.04 });
    ctx.restore();
    // crown plate drop on "king"
    if (lt > kg) { const c = R.reg(lt, kg, 3); R.plate(INK.teal, [c[0], c[1] - 260 * (1 - eo(clamp((lt - kg) / 0.2)))], () => R.crownIcon(540, 300, 2.1)); R.plate(INK.pink, [c[0] * -0.4 + 12, c[1] * -0.4 + 8], () => R.crownIcon(540, 300, 2.1), { a: 0.55 }); }
    ctx.restore();
    // KILLED? on "killed"
    R.tag('KILLED?', 540, 1360, { p: R.pop(lt, kl, 0.25), col: INK.black, size: 104, rot: -0.05 });
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'thud', { gain: 1 }); cue(t.king, 'whoosh', { gain: 0.6 }); cue(t.king + 0.06, 'tock'); cue(t.killed, 'slam', { gain: 0.7 });

  // A2 · girl → one: small pink girl on a yellow sun, a huge teal chief shadow looming over her; she bites on "eating"
  add({ id: 'a2-girl', at: t.girl, cam: [540, 1000], zoom: 0.1, note: 'small girl under looming chief', draw: (lt) => {
    const e = t.eating - t.girl;
    R.paper(lt, { tone: 'cream' });
    R.htPath(() => ctx.arc(540, 1050, 420 * R.bloom(lt, 0, 0.35), 0, TAU), INK.yellow, 0.85, { cell: 16 });
    R.sun(540, 1050, 300 * eo(clamp(lt / 0.3)), INK.yellow);
    // looming chief silhouette from the left edge, sliding in
    const sx = lerp(-260, -60, eo(clamp(lt / 0.8)));
    R.plate(INK.teal, R.reg(lt, 0, 1.5), () => R.figure(sx + 140, 1500, 2.9, { kind: 'chief', arm: 0.15 + Math.sin(lt * 2) * 0.05 }), { a: 0.9 });
    R.htPath(() => ctx.rect(0, 1380, W, 120), INK.black, 0.5, { cell: 12 });
    // the girl (solid pink, small, faceless), mango in hand, bite appears on "eating"
    R.figure(700, 1390, 1.2, { kind: 'girl', walk: lt * 0.6 });
    const bt = clamp((lt - e) / 0.2);
    R.mango(780, 1020 + Math.sin(lt * 5) * 5, 0.7, { rot: 0.3, bite: bt * 0.8 });
    R.tag('ILLUSTRATION', 540, 170, { s: 0.55, col: INK.black, p: R.pop(lt, 0.05) });
    R.tag('GIRL', 720, 820, { s: 0.8, col: INK.pink, p: R.pop(lt, 0.15) });
  } });
  cue(t.girl, 'pop', { gain: 0.8 }); cue(t.girl, 'slide', { gain: 0.5 }); cue(t.eating, 'plop', { gain: 0.8 });

  // A3 · one mango: extreme close-up on pink flood, halftone burst, stamp ONE MANGO, roller out
  add({ id: 'a3-onemango', at: t.one, cam: [540, 760], zoom: 0.1, note: 'mango close-up ONE MANGO', draw: (lt, d) => {
    R.paper(lt, { tone: 'pink' });
    const b = R.bloom(lt, 0, 0.5);
    for (let i = 0; i < 3; i++) R.htPath(() => ctx.arc(540, 760, (260 + i * 170) * b + Math.sin(lt * 4 + i) * 10, 0, TAU), i % 2 ? INK.teal : INK.yellow, 0.7 - i * 0.18, { cell: 18 + i * 4 });
    const j = R.reg(lt, 0, 1.6);
    ctx.save(); ctx.translate(540, 760); ctx.rotate(Math.sin(lt * 2.4) * 0.08); ctx.translate(-540, -760);
    R.plate(INK.black, j, () => R.mango(556, 772, 4.2, { a: 0.25 }));
    R.mango(540, 760, 4.2 * (1 + 0.06 * (1 - eo(clamp(lt / 0.3)))), { rot: -0.15 });
    ctx.restore();
    R.stamp('ONE MANGO', 540, 1300, { p: clamp((lt - 0.1) / 0.18), col: INK.black, s: 1.25 });
    R.roller(R.cutOut(lt, d), INK.teal);
  } });
  cue(t.one, 'thud', { gain: 0.8 }); cue(t.one + 0.1, 'tock', { gain: 1 }); cue(t.so - 0.22, 'zip', { gain: 0.7 });

  // A4 · So say Tamil poems: a tall poem sheet, verse rows printing in, violet; tag TAMIL POEMS
  add({ id: 'a4-poems', at: t.so, cam: [540, 760], zoom: 0.08, note: 'verse sheet printing TAMIL POEMS', draw: (lt, d) => {
    R.paper(lt, { tone: 'teal' });
    const k = R.reg(lt, 0, 2), p = clamp(lt / (d * 0.6));
    ctx.save(); ctx.translate(k[0] * 2, k[1] * 2 + (1 - eo(clamp(lt / 0.3))) * 500);
    page(540, 800, 760, 1000, -0.04 + Math.sin(lt) * 0.01, lt, { rows: 11, p, tone: 0.15 });
    // the print bar moving down with the rows
    const by = 800 - 500 + 90 + p * 11 * 58 - 30;
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = R.ht(INK.pink, 0.7, { cell: 10 }); ctx.fillRect(150, by, 780, 26); ctx.restore();
    R.mango(810, 1190, 0.6, { rot: 0.4 });
    ctx.restore();
    R.tag('TAMIL POEMS', 540, 230, { p: R.pop(lt, t.tamil - t.so), col: INK.violet, size: 76 });
  } });
  cue(t.so, 'slide', { gain: 0.7 }); cue(t.tamil, 'pop', { gain: 0.9 }); cue(t.poems = Wd('poems', 1), 'tock', { gain: 0.4 });

  // A5 · nearly two thousand: split frame, teal flood top with a huge misprinted ~2,000, verse scrolling below
  add({ id: 'a5-2000', at: t.nearly, cam: [540, 700], zoom: 0.1, note: 'split flood ~2,000', draw: (lt) => {
    R.paper(lt);
    const split = 900 + Math.sin(lt * 3) * 12;
    R.htRect(0, 0, W, split, INK.pink, 0.15 + 0.3 * R.bloom(lt, 0, 0.6), { cell: 22 });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.teal; ctx.beginPath(); ctx.moveTo(-60, 2000); ctx.lineTo(W + 60, 2000);
    for (let x = W + 60; x >= -60; x -= 30) ctx.lineTo(x, split + Math.sin(x * 0.02 + lt * 6) * 22 + (rnd(x) - 0.5) * 18);
    ctx.closePath(); ctx.fill(); ctx.restore();
    const g = R.reg(lt, 0, 3.5);
    R.sun(540, 560, 300 * R.bloom(lt, 0, 0.3), INK.yellow);
    R.title('~2,000', 540, 560, { size: 210, col: INK.black, p: R.pop(lt, 0, 0.3), off: [g[0] + 12, g[1] + 9] });
    ctx.save(); ctx.beginPath(); ctx.rect(0, split + 40, W, 1450 - split - 40); ctx.clip();
    for (let i = 0; i < 2; i++) R.verse(120, split + 110 - lt * 120 + i * 300, 840, 5, 1, { lt, col: INK.black });
    ctx.restore();
    R.mango(900, 1330, 0.65, { rot: Math.sin(lt * 3) * 0.2 });
  } });
  cue(t.nearly, 'slam', { gain: 0.7 }); cue(Wd('thousand', 1), 'tock', { gain: 0.5 });

  // A6 · years old: overhead stack of ageing poem sheets fanning out, yellow age bloom, tag ~2,000 YEARS; roller out
  add({ id: 'a6-years', at: t.years, cam: [540, 820], zoom: 0.1, note: 'ageing poem sheets ~2,000 YEARS', draw: (lt, d) => {
    R.paper(lt, { tone: 'cream' });
    const f = eo(clamp(lt / 0.5)), age = R.bloom(lt, 0.1, 0.9);
    [[-0.32, -170, 0], [0.22, 160, 1], [-0.08, 0, 2]].forEach(([r, dx, i]) => page(540 + dx * f, 860 + i * 20, 600, 780, r * f, lt, { rows: 8, tone: 0.2 + age * 0.45, age: i === 2 ? INK.yellow : INK.orange }));
    R.mango(560, 980, 1.1, { rot: 0.5 + Math.sin(lt * 2) * 0.05 });
    R.tag('~2,000 YEARS', 540, 240, { p: R.pop(lt, 0.05), col: INK.black, size: 80 });
    R.roller(R.cutOut(lt, d, 0.25), INK.pink);
  } });
  cue(t.years, 'pop', { gain: 0.9 }); cue(t.years, 'whoosh', { gain: 0.4 }); cue(t.chief - 0.25, 'zip', { gain: 0.7 });

  // A7 · The chief was Nannan: teal chief rises (plate drop), big misprinted title NANNAN on "Nannan"
  add({ id: 'a7-nannan', at: t.chief, cam: [540, 700], zoom: 0.07, note: 'TITLE NANNAN + teal chief', draw: (lt) => {
    const nn = t.nannan - t.chief;
    R.paper(lt, { tone: 'cream' });
    R.htRect(0, 0, W, 1920, INK.pink, 0.35, { cell: 20 });
    R.htPath(() => ctx.arc(540, 900, 470, 0, TAU), INK.yellow, 0.9, { cell: 18 });
    R.sun(540, 900, 330, INK.yellow);
    const rise = (1 - eo(clamp(lt / 0.45))) * 700, c = R.reg(lt, 0.2, 1.5);
    R.plate(INK.black, [c[0] + 14, c[1] + rise + 10], () => R.figure(540, 1440, 2.0, { kind: 'chief', arm: 0.35 + Math.sin(lt * 2) * 0.04 }), { a: 0.2 });
    R.plate(INK.teal, [-c[0] * 0.5, rise], () => R.figure(540, 1440, 2.0, { kind: 'chief', arm: 0.35 + Math.sin(lt * 2) * 0.04, solid: true }));
    const aa = lerp(0.25, -2.3, 0.35 + Math.sin(lt * 2) * 0.04); R.mango(540 - c[0] * 0.5 + 2 * (30 - Math.sin(aa) * 130), 1440 + rise + 2 * (-300 + Math.cos(aa) * 130) - 50, 0.75, { rot: 0.2 });
    const g = R.reg(lt, nn, 4);
    ctx.save(); R.shake(R.shk(lt, nn, 16, 0.35));
    R.title('NANNAN', 540, 300, { size: 185, col: INK.black, p: R.pop(lt, nn, 0.3), off: [g[0] + 10, g[1] + 8], rot: -0.03 });
    ctx.restore();
    R.tag('THE CHIEF', 230, 520, { s: 0.6, rot: -0.06, col: INK.teal, p: R.pop(lt, 0.05) });
  } });
  cue(t.chief, 'whoosh', { gain: 0.8 }); cue(t.chief + 0.1, 'slide', { gain: 0.5 }); cue(t.nannan, 'slam', { gain: 0.9 });

  // A8 · lord of Ezhimalai: wide coast hill dropping in, tiny chief on the summit, tag EZHIMALAI
  add({ id: 'a8-ezhimalai', at: t.of, cam: [600, 800], zoom: 0.14, note: 'wide Ezhimalai hill', draw: (lt) => {
    R.paper(lt, { tone: 'cream' });
    R.htRect(0, 0, W, 1200, INK.pink, 0.2 + R.bloom(lt, 0, 0.8) * 0.2, { cell: 22 });
    R.sun(820, 420, 150, INK.yellow, { rays: 12, lt });
    const h = R.reg(lt, 0, 2.5);
    ctx.save(); ctx.translate(h[0], h[1] + (1 - eo(clamp(lt / 0.4))) * 300);
    R.hills(lt, { y: 1180 });
    R.figure(600, 805, 0.32, { kind: 'chief' });
    R.tree(440, 900, 0.22, { lt, fruit: 3 });
    ctx.restore();
    R.tag('EZHIMALAI', 540, 260, { p: R.pop(lt, t.ezh - t.of), col: INK.teal, size: 84 });
  } });
  cue(t.of, 'slide', { gain: 0.8 }); cue(t.ezh, 'pop', { gain: 0.9 }); cue(t.of, 'rumble', { gain: 0.4, dur: 1 });

  // A9 · on the western coast: overhead map, sea on the left, dotted route pointing west, tag WEST COAST; roller out
  add({ id: 'a9-coast', at: t.coast, cam: [540, 800], zoom: 0.1, note: 'overhead map WEST COAST', draw: (lt, d) => {
    R.paper(lt, { tone: 'cream' });
    // sea (left), moving ripple dashes
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.blue; ctx.fillRect(-60, -60, 700, 2100); ctx.restore();
    R.htRect(-60, -60, 700, 2100, INK.teal, 0.5, { cell: 18 });
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,250,235,0.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const yy = 150 + i * 85, x = 60 + ((rnd(i) * 400 - lt * 140) % 420 + 420) % 420; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 70, yy); ctx.stroke(); }
    ctx.restore();
    // land (right) with a wavy coastline
    const cx = 520 + (1 - eo(clamp(lt / 0.35))) * 400;
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.beginPath(); ctx.moveTo(W + 60, -60);
    for (let y = -60; y <= 2000; y += 40) ctx.lineTo(cx + Math.sin(y * 0.011) * 70 + Math.sin(y * 0.037 + 1) * 24, y);
    ctx.lineTo(W + 60, 2000); ctx.closePath(); ctx.fill(); ctx.restore();
    R.htRect(cx - 100, 0, 800, 1920, INK.teal, 0.3, { cell: 14 });
    R.plate(INK.teal, R.reg(lt, 0, 1), () => R.blob([[cx + 120, 900], [cx + 230, 720], [cx + 320, 760], [cx + 400, 640], [cx + 540, 900]]));
    R.arrowCurve([[980, 1180], [760, 1120], [520, 1160], [280, 1110]], clamp(lt / 0.6), INK.black, 18);
    R.mango(cx + 30, 820, 0.6, { rot: Math.sin(lt * 3) * 0.2 });
    R.tag('W', 170, 1110, { size: 130, col: INK.pink, p: R.pop(lt, 0.3) });
    R.tag('WEST COAST', 540, 260, { p: R.pop(lt, 0.05), col: INK.black, size: 84 });
    R.roller(R.cutOut(lt, d, 0.25), INK.yellow);
  } });
  cue(t.coast, 'whoosh', { gain: 0.8 }); cue(t.coast + 0.05, 'pop'); cue(t.coast + 0.1, 'bubbles', { gain: 0.4 }); cue(t.chiefs - 0.25, 'zip', { gain: 0.7 });

  // A10 · Chiefs then guarded a sacred tree: tree plate drop, spear guards march in on both sides, tag SACRED TREE
  add({ id: 'a10-guards', at: t.chiefs, cam: [540, 950], zoom: 0.06, note: 'guards around the mango tree', draw: (lt) => {
    const gd = t.guarded - t.chiefs;
    R.paper(lt, { tone: 'cream' });
    R.htRect(0, 1300, W, 300, INK.yellow, 0.85, { cell: 16 });
    R.htPath(() => ctx.arc(540, 760, 520 * R.bloom(lt, 0, 0.5), 0, TAU), INK.pink, 0.45, { cell: 20 });
    const k = R.reg(lt, 0, 2.5);
    R.plate(INK.black, [k[0] + 12, k[1] + 8], () => R.tree(540, 1320, 0.95, { p: clamp(lt / 0.35), lt, fruit: 5, col: INK.pink }), { a: 0.25 });
    ctx.save(); ctx.translate(-k[0] * 0.5, -k[1] * 0.5); R.tree(540, 1320, 0.95, { p: clamp(lt / 0.35), lt, fruit: 5 }); ctx.restore();
    for (let i = 0; i < 3; i++) {
      const m = eo(clamp((lt - gd * 0.5 - i * 0.08) / 0.55)), walk = m < 1 ? lt : null;
      R.figure(lerp(-160, 80 + i * 120, m), 1450 - i * 22, 0.72 - i * 0.06, { kind: 'guard', spear: true, walk, arm: 0.35, solid: true });
      R.figure(lerp(1240, 1000 - i * 120, m), 1450 - i * 22, 0.72 - i * 0.06, { kind: 'guard', spear: true, walk, arm: 0.35, dir: -1, solid: true });
    }
    R.tag('SACRED TREE', 540, 220, { p: R.pop(lt, t.sacred - t.chiefs), col: INK.teal, size: 84 });
  } });
  cue(t.chiefs, 'slide', { gain: 0.9 }); cue(t.guarded, 'drum', { gain: 0.8 }); cue(t.guarded + 0.25, 'drum', { gain: 0.6 }); cue(t.sacred, 'pop', { gain: 0.9 });

  // A11 · tree: low-angle close on the crown, halftone bloom on every mango, spear tips crossing the foreground
  add({ id: 'a11-bloom', at: t.tree, cam: [540, 800], zoom: 0.1, note: 'crown close, mango blooms', draw: (lt) => {
    R.paper(lt, { tone: 'teal' });
    const sw = Math.sin(lt * 1.3) * 6, s = 2.0, tx = 540, ty = 1760;
    R.tree(tx, ty, s, { lt, fruit: 5 });
    for (let i = 0; i < 5; i++) {
      const mx = tx + (-200 + i * 100 + sw) * s, my = ty + (-400 + (i % 2) * 60) * s, b = R.bloom(lt, 0.1 + i * 0.07, 0.45);
      ctx.save(); ctx.fillStyle = R.ht(INK.yellow, 0.75, { cell: 14 }); ctx.beginPath(); ctx.arc(mx, my, 160 * b, 0, TAU); ctx.fill(); ctx.restore();
      if (b > 0) R.mango(mx, my + Math.sin(lt * 2 + i) * 8, 0.84 * (1 + 0.1 * b), { rot: 0.3 * Math.sin(i * 2.1 + lt) });
    }
    // spear shafts sliding up from the foreground (guards just below frame)
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.black;
    [[160, -0.12], [380, 0.06], [720, -0.05], [930, 0.12]].forEach(([x, r], i) => {
      const up = eo(clamp((lt - i * 0.06) / 0.4)) * 320; ctx.save(); ctx.translate(x, 1560 - up); ctx.rotate(r);
      ctx.fillRect(-7, 0, 14, 600); ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(0, -80); ctx.lineTo(22, 4); ctx.fill(); ctx.restore(); });
    ctx.restore();
    R.tag('MANGO TREE', 540, 200, { s: 0.7, col: INK.black, p: R.pop(lt, 0.05) });
  } });
  cue(t.tree, 'sparkle', { gain: 0.8 }); cue(t.tree + 0.1, 'whoosh', { gain: 0.5 });

  // A12 · His was a mango: one mango hanging alone from a branch, swinging, yellow halftone glow, tag MANGO
  add({ id: 'a12-alone', at: t.mango, cam: [560, 880], zoom: 0.12, note: 'lone hanging mango', draw: (lt, d) => {
    R.paper(lt, { tone: 'teal' });
    const a = Math.sin(lt * 2.2) * 0.12 * Math.exp(-lt * 0.6) + Math.sin(lt * 1.1) * 0.03;
    ctx.save(); ctx.fillStyle = R.ht(INK.yellow, 0.55, { cell: 22 }); ctx.beginPath(); ctx.arc(560, 1000, 500 * R.bloom(lt, 0, 0.7), 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.fillStyle = R.ht(INK.paper, 0.35, { cell: 22, ox: 11, oy: 11 }); ctx.beginPath(); ctx.arc(560, 1000, 340 * R.bloom(lt, 0.15, 0.7), 0, TAU); ctx.fill(); ctx.restore();
    // branch
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = INK.black; ctx.lineCap = 'round'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(-60, 300); ctx.quadraticCurveTo(300, 560, 560, 680); ctx.stroke();
    ctx.fillStyle = INK.teal; [[120, 420, 0.5], [300, 540, -0.4], [440, 620, 0.6]].forEach(([x, y, r]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r + Math.sin(lt * 1.5 + x) * 0.06); ctx.beginPath(); ctx.ellipse(0, -50, 34, 80, 0, 0, TAU); ctx.fill(); ctx.restore(); });
    ctx.restore();
    hangMango(560, 680 + 20, 3.0, a);
    R.tag('MANGO', 560, 1390, { p: R.pop(lt, 0.15), col: INK.black, size: 90 });
    R.regmarks(0.4);
  } });
  cue(t.mango, 'bell', { gain: 0.7 }); cue(t.mango + 0.15, 'pop', { gain: 0.6 });
}
