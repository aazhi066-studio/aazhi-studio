// v32 part C: lines 7-10 (Paranar's curse -> the end on dark water).
import * as R from './riso.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { rgba } from './art.js';
import { T, L, Le, Wd } from './core/timing.js';
const { INK } = R;

// a print sheet (opaque newsprint card with a soft drop shadow), centred at x,y
function sheet(x, y, w, h, rot = 0, fn) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(38,34,36,0.22)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = rgba(INK.paperDk, 0.6); ctx.fillRect(-w / 2, h / 2 - 10, w, 10);
  if (fn) fn(w, h);
  ctx.restore();
}
const crossMark = (x, y, c = INK.black) => { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x + 18, y); ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 18); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke(); ctx.restore(); };
const fallY = (k) => 0.5 * 2600 * k * k; // gravity px for k seconds

export function buildC(add, cue) {
  const t7 = L(7), tName = Wd('name', 7), tKill7 = Wd('killed', 7), t8 = L(8), tCut = Wd('cut', 8), tChera = Wd('chera', 8);
  const tBattle = Wd('battle', 8), t9 = L(9), tWas = Wd('was', 9), tSch = Wd('scholars', 9), t10 = L(10), tTell = Wd('tell', 10);
  const tThen = Wd('then', 10), tFollow = Wd('follow', 10);
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 1 ── poet + verse sheet printing; PARANAR, CURSE ──────────────────────────
  S('c_poet', t7, { cam: [640, 760], zoom: 0.07, note: 'violet poet left, verse sheet prints line by line, CURSE splat' }, (lt, d) => {
    R.paper(lt);
    R.htRect(0, 1180, W, 400, INK.violet, 0.3, { cell: 18 });
    const tp = Wd('paranar', 7) - t7, tc = Wd('curse', 7) - t7;
    // verse sheet, plate-dropped
    const o = R.reg(lt, 0.05, 1.4);
    sheet(720 + o[0], 720 + o[1] * 0.5, 560, 820, 0.05 + Math.sin(lt * 0.8) * 0.01, (w, h) => {
      R.verse(-w / 2 + 50, -h / 2 + 90, w - 100, 11, seg(lt, 0.15, d - 0.2), { lt });
      crossMark(-w / 2 + 26, -h / 2 + 26); crossMark(w / 2 - 26, h / 2 - 30);
    });
    // curse splat across the sheet
    if (lt > tc) { R.splat(760, 900, 150, lt - tc, { seed: 4 }); }
    // poet, arm writing
    const po = R.reg(lt, 0, 1);
    R.plate(INK.violet, po, () => R.figure(250, 1360, 1.55, { kind: 'poet', arm: 0.55 + Math.sin(lt * 9) * 0.12 }));
    R.plate(INK.pink, [po[0] * -0.4 + 7, 5], () => R.figure(250, 1360, 1.55, { kind: 'poet', arm: 0.55 + Math.sin(lt * 9) * 0.12 }), { a: 0.25 });
    // the mango on the floor beside him
    R.mango(560, 1300 + Math.sin(lt * 2) * 6, 0.85, { rot: 0.2 + Math.sin(lt * 1.4) * 0.08 });
    R.tag('PARANAR', 250, 300, { p: (lt - tp) / 0.3, col: INK.violet, rot: -0.04 });
    R.tag('CURSE', 760, 1180, { p: (lt - tc) / 0.3, col: INK.pink, s: 1.3, rot: 0.06 });
    R.roller(R.cutOut(lt, d, 0.2), INK.violet);
  });
  cue(t7, 'slide', { gain: 0.7 }); cue(Wd('paranar', 7), 'pop', { gain: 0.6 }); cue(Wd('curse', 7), 'slam', { gain: 0.9 });

  // 2 ── NANNAN printed huge, plates dropping in ────────────────────────────────
  S('c_name', tName, { cam: [540, 760], zoom: 0.1, note: 'giant NANNAN title, teal chief halftone behind, plates drop' }, (lt, d) => {
    R.paper(lt);
    const b = R.bloom(lt, 0, 0.6);
    R.htPath(() => { ctx.arc(540, 760, 520, 0, TAU); }, INK.teal, 0.3 + 0.35 * b, { cell: 20 });
    R.plate(INK.yellow, R.reg(lt, 0.0, 1.2), () => { ctx.beginPath(); ctx.arc(540, 700, 360 * eo(clamp(lt / 0.5)), 0, TAU); ctx.fill(); });
    { const fo = R.reg(lt, 0.05, 1.5); R.figure(540 + fo[0], 1180 + fo[1], 1.6, { kind: 'chief', arm: 0.15, solid: true }); }
    R.plate(INK.black, [8, 6], () => R.figure(540, 1180, 1.6, { kind: 'chief', arm: 0.15 }), { a: 0.35 });
    const tn = Wd('nannan', 7) - tName;
    const tp = clamp((lt - tn + 0.15) / 0.3);
    const ro = R.reg(lt, tn - 0.15, 2);
    R.title('NANNAN', 540 + ro[0], 1270 + ro[1], { size: 210, p: tp, off: [10 + ro[0] * 0.5, 7], rot: -0.03 });
    R.mango(880, 380 + Math.sin(lt * 3) * 10, 0.7, { rot: lt * 0.6 });
    R.regmarks(0.5);
  });
  cue(tName, 'whoosh', { gain: 0.6 }); cue(Wd('nannan', 7), 'thud', { gain: 0.8 });

  // 3 ── print run: sheets stack, each over-stamped WOMAN-KILLER ─────────────
  S('c_run', tKill7 - 0.05, { cam: [540, 800], zoom: 0.06, note: 'print run: NANNAN sheets stack, WOMAN-KILLER stamped' }, (lt, d) => {
    R.paper(lt);
    R.htRect(0, 0, W, H, INK.pink, 0.18, { cell: 22 });
    const tw = Wd('woman', 7) - (tKill7 - 0.05);
    const N = 6;
    for (let i = 0; i < N; i++) {
      const ti = i * 0.24, k = eo(clamp((lt - ti) / 0.22)); if (lt < ti) break;
      const x = 540 + (rnd(i * 3) - 0.5) * 70, y = lerp(-600, 780 - i * 8, k), rot = (rnd(i * 7) - 0.5) * 0.16 * (1 - 0.5 * k) + (1 - k) * 0.4;
      sheet(x, y, 820, 900, rot, (w, h) => {
        R.title('NANNAN', 0, -200, { size: 150, off: [6 + i, 4] });
        R.verse(-300, 0, 600, 3, 1);
        const sp = i < N - 1 ? 1 : clamp((lt - tw) / 0.25);
        R.stamp('WOMAN-KILLER', 0, -90, { p: sp, rot: -0.14 + i * 0.02, s: 0.95 });
        crossMark(-w / 2 + 26, -h / 2 + 26); crossMark(w / 2 - 26, -h / 2 + 26);
      });
    }
    // mango rolling across the bottom of the stack
    const mx = lerp(-120, 1180, seg(lt, 0, d));
    R.mango(mx, 1330, 0.8, { rot: mx / 80 });
    R.roller(R.cutOut(lt, d, 0.22), INK.black);
  });
  cue(tKill7 - 0.05, 'slide', { gain: 0.5 }); for (let i = 1; i < 5; i++) cue(tKill7 - 0.05 + i * 0.24 + 0.15, 'tock', { gain: 0.35 });
  cue(Wd('woman', 7), 'slam', { gain: 0.9 }); cue(Le(7) + 0.1, 'zip', { gain: 0.4 });

  // 4 ── LATER POEMS: tree on the hill, axe-men walk in ─────────────────────
  S('c_later', t8, { cam: [540, 900], zoom: 0.08, note: 'wide: mango tree on Ezhimalai, black axe-men walk in, LATER POEMS' }, (lt, d) => {
    R.paper(lt);
    R.sun(860, 600, 110, INK.yellow);
    R.hills(lt, { y: 1180 });
    R.tree(470, 1020, 0.75, { lt, p: 1 });
    for (let i = 0; i < 3; i++) {
      const x = lerp(1120 + i * 120, 700 + i * 130, eo(seg(lt, i * 0.1, d)));
      R.figure(x, 1150 + i * 20, 0.62, { kind: 'warrior', dir: -1, walk: lt + i, axe: true, arm: 0.3 });
    }
    R.plate(INK.violet, R.reg(lt, 0, 1), () => { ctx.fillRect(110, 170, 860, 150); });
    sheet(540, 245, 820, 120, -0.02, () => R.verse(-370, -16, 740, 1, 1, { col: INK.violet }));
    R.tag('LATER POEMS', 540, 400, { p: (lt - 0.1) / 0.3, col: INK.violet, s: 1.1 });
    R.mango(470 + Math.sin(lt * 2) * 4, 1340, 0.45, { rot: lt });
  });
  cue(t8, 'whoosh', { gain: 0.6 }); cue(t8 + 0.1, 'pop', { gain: 0.5 }); cue(Wd('enemies', 8), 'drum', { gain: 0.5 });

  // 5 ── axe close-up: chop chop, tree falls, mangos drop ─────────────────────
  const t5 = tCut - 0.05;
  S('c_axe', t5, { cam: [480, 900], zoom: 0.05, note: 'close: two axe-men chop the trunk, tree topples right, mangos fall, TREE CUT' }, (lt, d) => {
    const hits = [0.05, 0.45, 0.85], tf = Wd('tree', 8) - t5, tdown = Wd('down', 8) - t5;
    const hit = hits.reduce((a, h) => (lt > h ? h : a), -9);
    ctx.save(); R.shake(R.shk(lt, hit, 14, 0.25)); if (lt > tdown) R.shake(R.shk(lt, tdown + 0.2, 22, 0.4));
    R.paper(lt);
    R.htRect(0, 1250, W, 400, INK.black, 0.3, { cell: 16 });
    const cut = eio(seg(lt, tf, tdown + 0.2));
    R.tree(470, 1260, 1.25, { lt, cut, fruit: cut > 0 ? 0 : 5 });
    // falling mangos
    if (cut > 0) for (let i = 0; i < 5; i++) {
      const k = lt - tf - i * 0.06, x = 470 + (-200 + i * 100) * 1.25 + k * (60 + i * 30), y = 1260 - 420 * 1.25 + fallY(Math.max(0, k)) ;
      R.mango(x, Math.min(y, 1300 + i * 25), 0.55, { rot: k * 4 + i });
    }
    // chips
    if (lt - hit < 0.4) for (let i = 0; i < 6; i++) { const k = lt - hit; ctx.fillStyle = INK.black; ctx.fillRect(470 + (rnd(i + hit * 10) - 0.4) * 300 * k * 2.5, 1100 - 300 * k + fallY(k) * 0.6 + i * 6, 14, 8); }
    R.splat(470, 1100, 60, lt - hits[2], { seed: 7 });
    // the two warriors, swing synced to hits
    const sw = (ph) => { const k = (lt - ph) % 0.4; return k < 0.12 ? lerp(1, 0.1, k / 0.12) : lerp(0.1, 1, clamp((k - 0.12) / 0.28)); };
    R.figure(150, 1440, 1.05, { kind: 'warrior', axe: true, arm: sw(hits[0] - 0.4) });
    R.figure(860, 1440, 1.0, { kind: 'warrior', axe: true, dir: -1, arm: sw(hits[0] - 0.2), a: cut > 0.6 ? 1 - (cut - 0.6) * 2 : 1 });
    R.tag('TREE CUT', 540, 300, { p: (lt - tdown) / 0.3, col: INK.pink, s: 1.3, rot: -0.05 });
    ctx.restore();
    R.roller(R.cutOut(lt, d, 0.2), INK.black);
  });
  [0.05, 0.45, 0.85].forEach((h) => cue(t5 + h, 'chisel', { gain: 0.6 }));
  cue(Wd('down', 8) + 0.15, 'slam', { gain: 0.9 }); cue(Wd('down', 8) + 0.2, 'rumble', { gain: 0.5 });

  // 6 ── Chera king vs Nannan: two ink plates collide ─────────────────────────
  const t6 = tChera - 0.08;
  S('c_clash', t6, { cam: [540, 900], zoom: 0.07, note: 'black Chera king R vs teal Nannan L, slabs slide and clash at KILLED' }, (lt, d) => {
    const tk = Wd('killed', 8) - t6;
    ctx.save(); R.shake(R.shk(lt, tk, 26, 0.5));
    R.paper(lt);
    const g = eio(clamp(lt / tk));
    const lx = lerp(-520, 0, g), rx = lerp(520, 0, g);
    R.htPath(() => { ctx.moveTo(-60, 140); ctx.lineTo(600, 140); ctx.lineTo(480, 1460); ctx.lineTo(-60, 1460); }, INK.teal, 0.5, { cell: 16, off: [lx, 0] });
    R.htPath(() => { ctx.moveTo(1140, 140); ctx.lineTo(560, 140); ctx.lineTo(440, 1460); ctx.lineTo(1140, 1460); }, INK.black, 0.4, { cell: 16, off: [rx, 0] });
    R.plate(INK.pink, [lx * 0.6 + 8, 6], () => R.figure(300, 1350, 1.35, { kind: 'chief', sword: true, arm: lerp(0.5, 0.9, g) }), { a: 0.4 });
    R.figure(300 + lx * 0.6, 1350, 1.35, { kind: 'chief', sword: true, arm: lerp(0.5, 0.9, g), solid: true });
    R.figure(780 + rx * 0.6, 1350, 1.4, { kind: 'king', dir: -1, sword: true, arm: lerp(0.5, 0.95, g), solid: true });
    R.crownIcon(780 + rx * 0.6, 340, 0.6 + 0.05 * Math.sin(lt * 6), INK.black);
    if (lt > tk) { R.splat(540, 760, 230, lt - tk, { seed: 3 }); R.flash(0.35 * (1 - clamp((lt - tk) / 0.3)), INK.pink); }
    R.tag('CHERA KING', 770, 470, { p: (lt - 0.15) / 0.3, col: INK.black, rot: 0.04 });
    ctx.restore();
  });
  cue(t6, 'slide', { gain: 0.6 }); cue(t6 + 0.15, 'pop', { gain: 0.5 }); cue(Wd('killed', 8), 'slam', { gain: 1 }); cue(Wd('killed', 8) + 0.02, 'thud', { gain: 0.8 });

  // 7 ── KILLED IN BATTLE: tear, teal crown tumbles ────────────────────────────
  const t7b = tBattle - 0.05;
  S('c_fall', t7b, { cam: [540, 820], zoom: 0.08, note: 'pink flood + paper tear, teal crown tumbles down, KILLED IN BATTLE' }, (lt, d) => {
    R.paper(lt, { tone: 'pink' });
    R.htRect(0, 0, W, H, INK.black, 0.15, { cell: 20 });
    R.splat(540, 820, 300, lt + 0.2, { seed: 9, col: INK.pink });
    R.sword(330, 1420, 1.7, 0.5 + lt * 0.05, INK.black);
    R.sword(750, 1420, 1.7, -0.5 - lt * 0.05, INK.black);
    const k = clamp(lt / 0.7), cy = lerp(500, 1250, eo(k)) - (k >= 1 ? 0 : Math.abs(Math.sin(k * 9)) * 30 * (1 - k));
    R.tear(seg(lt, 0.15, 0.6), { y: 860 + Math.sin(lt) * 6 });
    { const cx = 540 + Math.sin(lt * 3) * 20, cr = Math.sin(lt * 5) * 0.2 * (1 - k); ctx.save(); ctx.translate(cx, cy); ctx.rotate(cr); ctx.translate(-cx, -cy);
      ctx.fillStyle = INK.teal; ctx.beginPath(); [[-90, 40], [90, 40], [100, -50], [50, 0], [0, -70], [-50, 0], [-100, -50]].forEach(([a, b], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, cx + a * 1.3, cy + b * 1.3)); ctx.closePath(); ctx.fill(); ctx.restore(); }
    R.tag('KILLED IN BATTLE', 540, 400, { p: (lt - 0.1) / 0.3, col: INK.black, s: 1.05, rot: -0.03 });
    R.mango(880, 1330 + Math.sin(lt * 2) * 5, 0.6, { rot: 1.2 + lt * 0.4 });
    R.roller(R.cutOut(lt, d, 0.22), INK.violet);
  });
  cue(tBattle, 'thud', { gain: 0.7 }); cue(tBattle + 0.15, 'pop', { gain: 0.5 }); cue(t9 - 0.2, 'zip', { gain: 0.4 });

  // 8 ── ONLY POEMS: fan of verse sheets ───────────────────────────────────────
  S('c_only', t9, { cam: [540, 760], zoom: 0.09, note: 'top-down fan of verse sheets sliding in, mango on top, ONLY POEMS' }, (lt, d) => {
    R.paper(lt, { tone: 'teal' });
    R.htRect(0, 0, W, H, INK.black, 0.2, { cell: 24 });
    for (let i = 0; i < 5; i++) {
      const k = eo(clamp((lt - i * 0.12) / 0.35)), a = (i - 2) * 0.17 * k;
      ctx.save(); ctx.translate(540, 1400); ctx.rotate(a + Math.sin(lt * 0.7 + i) * 0.008);
      sheet(0, lerp(-1600, -640, k), 440, 700, 0, (w, h) => { R.verse(-w / 2 + 40, -h / 2 + 70, w - 80, 9, 1, { col: i % 2 ? INK.violet : INK.black }); });
      ctx.restore();
    }
    R.mango(540, 640 + Math.sin(lt * 2) * 8, 0.95, { rot: Math.sin(lt) * 0.15 });
    R.tag('ONLY POEMS', 540, 260, { p: (lt - 0.15) / 0.3, col: INK.violet, s: 1.25 });
  });
  cue(t9, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 3; i++) cue(t9 + i * 0.12 + 0.1, 'slide', { gain: 0.25 }); cue(t9 + 0.15, 'pop', { gain: 0.5 });

  // 9 ── SAME NANNAN?: misregistered silhouettes ───────────────────────────────
  const t9b = tWas - 0.05;
  S('c_same', t9b, { cam: [540, 850], zoom: 0.08, note: 'four misregistered teal Nannans drifting apart, big ?, SAME NANNAN?' }, (lt, d) => {
    R.paper(lt);
    const sp = eio(clamp(lt / 1.2));
    const cols = [INK.teal, INK.blue, INK.violet, INK.teal];
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 190 * sp + Math.sin(lt * 2 + i) * 10, dy = (i % 2 ? -30 : 30) * sp;
      R.plate(cols[i], [dx, dy], () => R.figure(540, 1380, 1.6 - i * 0.08, { kind: 'chief', arm: 0.2 + i * 0.15 }), { a: i === 3 ? 0.55 : 0.8 });
    }
    const tq = Wd('same', 9) - t9b;
    R.qmark(820, 520, 0.8, (lt - tq + 0.2) / 0.35);
    R.tag('SAME NANNAN?', 400, 300, { p: (lt - (Wd('nannan', 9) - t9b)) / 0.3, col: INK.teal, s: 1.15, rot: -0.05 });
    R.mango(170, 1360, 0.6, { rot: Math.sin(lt * 2) * 0.3 });
    R.regmarks(0.6);
  });
  cue(tWas, 'slide', { gain: 0.5 }); cue(Wd('same', 9), 'pop', { gain: 0.5 }); cue(Wd('nannan', 9), 'pop', { gain: 0.5 });

  // 10 ── NOT SURE: scholars at a giant sheet, stamp ────────────────────────────
  S('c_sure', tSch - 0.05, { cam: [540, 1000], zoom: 0.07, note: 'low angle: violet scholars before a giant blurred print, NOT SURE stamp' }, (lt, d) => {
    R.paper(lt, { tone: 'pink' });
    const o = R.reg(lt, 0, 0.7);
    sheet(540 + o[0] * 0.3, 640, 820, 900, -0.03, (w, h) => {
      // the doubted chief, printed with plates far apart
      const j = 24 + Math.sin(lt * 3) * 10;
      R.plate(INK.teal, [-j, 0], () => R.figure(0, 380, 1.4, { kind: 'chief' }), { a: 0.7 });
      R.plate(INK.blue, [j, 10], () => R.figure(0, 380, 1.4, { kind: 'chief' }), { a: 0.5 });
      R.verse(-w / 2 + 60, h / 2 - 150, w - 120, 2, 1);
    });
    for (let i = 0; i < 4; i++) R.figure(180 + i * 240, 1450, 0.62, { kind: 'elder', dir: i < 2 ? 1 : -1, arm: 0.35 + 0.25 * Math.sin(lt * 4 + i), solid: true });
    R.qmark(140, 560, 0.35, (lt - 0.1) / 0.3); R.qmark(950, 470, 0.3, (lt - 0.3) / 0.3);
    R.stamp('NOT SURE', 540, 700, { p: (lt - (Wd('not', 9) - tSch + 0.05)) / 0.25, s: 1.5, rot: -0.13 });
    R.mango(540, 1200 + Math.sin(lt * 2.2) * 6, 0.55, { rot: lt * 0.4 });
    R.roller(R.cutOut(lt, d, 0.22), INK.teal);
  });
  cue(tSch - 0.05, 'whoosh', { gain: 0.5 }); cue(Wd('not', 9), 'tock', { gain: 0.9 }); cue(Le(9) + 0.1, 'zip', { gain: 0.4 });

  // 11 ── JUSTICE (teal) / MURDER? (pink) split ───────────────────────────────
  S('c_split', t10, { cam: [540, 780], zoom: 0.06, note: 'horizontal split: teal JUSTICE top, pink MURDER? bottom, mango on the seam' }, (lt, d) => {
    R.paper(lt);
    const tm = Wd('murder', 10) - t10, seam = 780 + Math.sin(lt * 1.5) * 30 - 40 * eio(seg(lt, tm - 0.2, tm + 0.3)) * 0;
    const tilt = Math.sin(lt * 0.9) * 0.05;
    const kt = eo(clamp(lt / 0.35)), kb = eo(clamp((lt - (Wd('stolen', 10) - t10) + 0.1) / 0.4));
    R.plate(INK.teal, [lerp(-1100, 0, kt), 0], () => { ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(1180, -100); ctx.lineTo(1180, seam - 540 * tilt); ctx.lineTo(-100, seam + 540 * tilt); ctx.fill(); });
    R.plate(INK.pink, [lerp(1400, 0, kb), 0], () => { ctx.beginPath(); ctx.moveTo(-100, seam + 540 * tilt); ctx.lineTo(1180, seam - 540 * tilt); ctx.lineTo(1180, 2000); ctx.lineTo(-100, 2000); ctx.fill(); });
    R.htRect(0, 0, W, H, INK.black, 0.14, { cell: 20 });
    // top: tree + scale (justice);  bottom: splat + tear (murder)
    R.tree(880, 700, 0.36, { lt, fruit: 3, col: INK.black, p: kt });
    const sc = R.scale(200, 700, 0.3, { tilt: Math.sin(lt * 2) * 0.12 });
    if (lt > tm - 0.2) R.splat(820, 1220, 150, lt - tm + 0.2, { seed: 5, col: INK.black });
    R.title('JUSTICE', 540, 300, { size: 180, col: INK.black, p: lt / 0.35, off: [8, 6] });
    R.title('MURDER?', 470, 1040, { size: 170, col: INK.black, p: (lt - tm + 0.2) / 0.35, off: [8, 6] });
    R.mango(540, seam + Math.sin(lt * 3) * 6, 0.95, { rot: tilt * 4 + Math.sin(lt * 2) * 0.2 });
    R.regmarks(0.5);
  });
  cue(t10, 'slide', { gain: 0.7 }); cue(Wd('justice', 10) + 0.1, 'tock', { gain: 0.6 }); cue(Wd('murder', 10) - 0.2, 'slide', { gain: 0.6 }); cue(Wd('murder', 10), 'thud', { gain: 0.8 });

  // 12 ── JUSTICE OR MURDER? + arrow of mangos pointing down to the comments ──
  const t12 = tTell - 0.1;
  S('c_below', t12, { cam: [540, 600], zoom: 0.06, note: 'title JUSTICE OR MURDER? top, dotted arrow + mango dots bouncing down to captions' }, (lt, d) => {
    R.paper(lt);
    R.htRect(0, 640, W, 900, INK.teal, 0.35, { cell: 18 });
    const o = R.reg(lt, 0, 1.2);
    R.plate(INK.yellow, o, () => ctx.fillRect(60, 170, 960, 470));
    R.title('JUSTICE', 540, 300, { size: 150, p: lt / 0.3 });
    R.title('OR MURDER?', 540, 500, { size: 130, p: (lt - 0.08) / 0.3, col: INK.pink, off: [-7, 5] });
    const tb = Wd('below', 10) - t12;
    // dotted path down
    R.arrowCurve([[540, 700], [600, 900], [480, 1100], [540, 1330]], seg(lt, 0.05, tb + 0.15), INK.black, 16);
    const bob = Math.abs(Math.sin((lt - tb) * 8)) * 30 * (lt > tb ? 1 : 0);
    // chevrons
    for (let i = 0; i < 3; i++) {
      const a = clamp((lt - tb - i * 0.08) / 0.2); if (a <= 0) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK.pink; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const y = 1240 + i * 60 + bob; ctx.beginPath(); ctx.moveTo(430, y); ctx.lineTo(540, y + 80); ctx.lineTo(650, y); ctx.stroke(); ctx.restore();
    }
    R.mango(lerp(540, 540, 0), lerp(700, 1120, eob(seg(lt, 0.1, tb + 0.1))) + bob * 0.5, 0.8, { rot: lt * 2 });
  });
  cue(t12, 'whoosh', { gain: 0.6 }); cue(t12 + 0.1, 'tock', { gain: 0.5 }); cue(Wd('below', 10), 'plop', { gain: 0.7 });

  // 13 ── WATCH AGAIN: mini prints of the story rewind past ────────────────────
  const t13 = tThen - 0.05;
  S('c_again', t13, { cam: [540, 800], zoom: 0.05, note: 'rewind: strip of story prints slides right, mango circled in each' }, (lt, d) => {
    R.paper(lt, { tone: 'dark' });
    const scenes = [
      () => { R.tree(0, 160, 0.38, { lt, fruit: 5 }); R.mango(80, 0, 0.5); },
      () => { R.stream(lt, { y: 40, h: 160 }); R.mango(0, 60, 0.55, { rot: lt }); },
      () => { R.figure(-40, 160, 0.5, { kind: 'girl' }); R.mango(70, -20, 0.5); },
      () => { const p = R.scale(0, 170, 0.35); R.mango(p.rx, p.ry - 40, 0.5); R.doll(p.lx, p.ly, 0.35); },
      () => { R.tree(-30, 170, 0.38, { lt, fruit: 0, cut: 0.7 }); R.mango(90, 120, 0.5, { rot: 1 }); },
    ];
    const shift = lerp(-1400, 300, eio(seg(lt, 0, d)));
    for (let i = 0; i < scenes.length; i++) {
      const x = shift + i * 380, y = 800 + (i % 2 ? -50 : 50);
      if (x < -300 || x > 1380) continue;
      ctx.save();
      sheet(x, y, 340, 460, (i % 2 ? 0.05 : -0.05), (w, h) => {
        ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28); ctx.clip(); scenes[i](); ctx.restore();
      });
      ctx.restore();
    }
    // dotted ring tracking centre mango
    ctx.save(); ctx.strokeStyle = INK.yellow; ctx.lineWidth = 8; ctx.setLineDash([4, 18]); ctx.lineCap = 'round';
    ctx.lineDashOffset = -lt * 60; ctx.beginPath(); ctx.arc(540, 800, 230, 0, TAU); ctx.stroke(); ctx.restore();
    R.regmarks(0.5);
  });
  cue(t13, 'zip', { gain: 0.6 }); cue(Wd('again', 10), 'whoosh', { gain: 0.5 });

  // 14 ── the lone mango on dark water: slow push, calm ───────────────────────
  S('c_end', tFollow - 0.05, { cam: [540, 1150], zoom: 0.22, note: 'end: lone mango floats on dark water, slow push, dotted trail' }, (lt, d) => {
    R.paper(lt, { tone: 'dark' });
    R.glow(540, 700, 520, INK.yellow, 0.18);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = R.ht(INK.yellow, 0.5, { cell: 14 }); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(760, 560, 120, 0, TAU); ctx.fill();
    ctx.restore();
    R.stream(lt * 0.5, { y: 1080, h: 600, col: INK.teal, flow: 0.6 });
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = R.ht(INK.teal, 0.45, { cell: 16, ox: lt * 20 }); ctx.globalAlpha = 0.5; ctx.fillRect(0, 1090, W, 500);
    ctx.globalAlpha = 0.4; for (let i = 0; i < 7; i++) { const y = 1110 + i * 36, w = 140 - i * 16 + Math.sin(lt * 2 + i) * 15; ctx.fillStyle = INK.yellow; ctx.fillRect(760 - w / 2 + Math.sin(lt + i) * 10, y, w, 8); }
    ctx.restore();
    const mx = 540 + lt * 22, my = 1150 + Math.sin(lt * 1.8) * 10;
    // trail of dots behind it
    R.arrowCurve([[80, 1200], [260, 1170], [420, 1160], [mx - 90, my]], clamp(0.3 + lt / 1.2), INK.yellow, 9);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { const r = ((lt * 50 + i * 40) % 120) + 70; ctx.globalAlpha = 1 - (r - 70) / 120; ctx.beginPath(); ctx.ellipse(mx, my + 50, r, r * 0.22, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    R.mango(mx, my, 1.05, { rot: 0.3 + Math.sin(lt * 1.2) * 0.1 });
  });
  cue(tFollow, 'bubbles', { gain: 0.4 }); cue(Wd('mango', 10), 'bell', { gain: 0.5 }); cue(Wd('mango', 10) + 0.2, 'swell', { gain: 0.4, dur: 1.4 });
}
