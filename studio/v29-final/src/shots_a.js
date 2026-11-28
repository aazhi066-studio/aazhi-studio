// v29 worker A: script lines 0-3 (hook: the indigo wrapped BUNDLE slams onto the panel, brass cord SNAPS, a black crack runs to the bone
// queen who cracks; 1731 brass title; the Nayak king's throne, his crown lifts away; NO HEIR; the widow (bone, small crown) seats as REGENT
// beside the small bone boy (ADOPTED); the boy's own father (green) slides in, reaches for the throne, green pieces crowd her panel (REVOLT);
// Chanda Sahib (padauk, turban, sword) slides in big; his padauk army marches FROM ARCOT). Shots run 0 .. L(4).
import * as M from './inlay.js';
import { L, Wd } from './core/timing.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';

const P = M.PAL;

// ---------- local helpers ----------
// jagged crack path between two points
function jag(x0, y0, x1, y1, n, seed, amp = 40) {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = i === 0 || i === n ? 0 : (rnd(i * 7 + seed) - 0.5) * 2 * amp;
    return [lerp(x0, x1, u) + k, lerp(y0, y1, u) + (rnd(i * 3 + seed) - 0.5) * amp * 0.3]; });
}
// a black-lacquer crack line drawn in to p, with a hot brass-red tip
function crackLine(pts, p, w = 10) {
  if (p <= 0) return; const q = M.part(pts, p); if (q.length < 2) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); q.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])));
  ctx.strokeStyle = 'rgba(158,30,26,0.55)'; ctx.lineWidth = w + 8; ctx.stroke();
  ctx.strokeStyle = P.lacquer; ctx.lineWidth = w; ctx.stroke();
  if (p < 1) { const [tx, ty] = q[q.length - 1]; M.glow(tx, ty, 60, P.bloodHi, 0.8); }
}
// satinwood THRONE, base centre (x,y), scale s; p slides its pieces in
function throne(x, y, s = 1, p = 1, col = P.roseLt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  M.piece([[-120, -90], [-120, -420], [-60, -480], [0, -500], [60, -480], [120, -420], [120, -90]], col, clamp(p * 1.4), 0, -500);
  M.piece(M.rectPts(-150, -130, 300, 50), P.satinDk, clamp(p * 1.4 - 0.2), -400, 0);
  M.piece(M.rectPts(-140, -80, 36, 80), col, clamp(p * 1.4 - 0.3), 0, 300);
  M.piece(M.rectPts(104, -80, 36, 80), col, clamp(p * 1.4 - 0.35), 0, 300);
  M.brass([[-90, -110], [-90, -400], [0, -460], [90, -400], [90, -110]], clamp(p * 1.6 - 0.5), { w: 5 });
  ctx.restore();
}
// a loose crown piece (same shape as M.figure's crown), centred at (x,y), size s
const crownPts = (x, y, s) => [[-28, 28], [-30, -10], [-14, 10], [0, -18], [14, 10], [30, -10], [28, 28]].map(([a, b]) => [x + a * s, y + b * s]);
// a triangular veneer shard
const shard = (x, y, r, a0) => [0, 1, 2].map((i) => [x + Math.cos(a0 + i * 2.2) * r * (0.7 + rnd(i + x) * 0.5), y + Math.sin(a0 + i * 2.2) * r * (0.7 + rnd(i + y) * 0.5)]);

export function buildA(add, cue) {
  const tFake = Wd('fake', 0), tKill = Wd('kill', 0), tQueen = Wd('queen', 0),
    t3 = L(1) - 0.05, tOne = Wd('one', 1) - 0.05, tNayak = Wd('nayak', 1), tDied = Wd('died', 1), tHeir = Wd('heir', 1),
    tWidow = Wd('widow', 1) - 0.1, tMeen = Wd('meenakshi', 1), tRuled = Wd('ruled', 1) - 0.1, tBoy = Wd('boy', 1), tAdopt = Wd('adopted', 1),
    t8 = L(2) - 0.05, tOwn = Wd('own', 2), tFather = Wd('father', 2), tBang = Wd('bangaru', 2),
    tWant = Wd('wanted', 2) - 0.05, tThrone = Wd('throne', 2), tRose = Wd('rose', 2) - 0.1,
    t11 = L(3) - 0.05, tChanda = Wd('chanda', 3), tSahib = Wd('sahib', 3), tArmy = Wd('army', 3) - 0.15, tArcot = Wd('arcot', 3);

  // ---------- line 0: HOOK ----------
  const sAt = tKill - 0.05;
  add({ id: 'a0_slam', at: 0, cam: [540, 820], zoom: 0.12,
    note: 'HOOK frame 0: indigo wrapped bundle SLAMS onto the dark panel (shake, flash, sawdust), brass cord SNAPS on "fake"; ILLUSTRATION tag',
    draw: (lt) => {
      M.panel(lt, { tone: 'dark' });
      ctx.save(); M.shake(M.shk(lt, 0, 40, 0.55)); const s2 = M.shk(lt, tFake, 18, 0.3); ctx.translate(s2[0], s2[1]);
      // impact ring of brass pins hammered round the landing spot
      M.brass(M.circPts(540, 820, 330, 64), eo(seg(lt, 0.02, 0.6)), { w: 5 });
      M.pins(M.circPts(540, 820, 330, 16), 16, seg(lt, 0.1, 0.7));
      // the slam: squash + rebound (already landing at frame 0)
      const b = Math.exp(-lt * 9) * Math.cos(lt * 26), sq = 1 + 0.16 * b;
      ctx.save(); ctx.translate(540, 900); ctx.scale(sq, 2 - sq); ctx.translate(-540, -900);
      M.bundle(540, 820, 1.7, { snap: eo(seg(lt, tFake, tFake + 0.3)), glow: 1 + 2 * seg(lt, tFake, tFake + 0.15) * (1 - seg(lt, tFake + 0.15, tFake + 0.6)) });
      ctx.restore();
      M.chips(540, 960, lt, 26, 3, P.satin); M.chips(540, 700, lt - tFake, 14, 9, P.brassHi);
      M.vignette(0.65);
      ctx.restore();
      M.tag('ILLUSTRATION', 230, 170, 30, { s: M.pop(lt, 0.15, 0.25) });
      M.flash(0.4 * clamp(1 - lt / 0.12), P.bloodHi); M.flash(0.35 * clamp(1 - Math.abs(lt - tFake) / 0.12), P.brassHi);
    } });
  cue(0, 'slam', { gain: 0.7 }); cue(0, 'thud', { gain: 0.7 }); cue(0.02, 'rumble', { gain: 0.45, dur: 1.6 });
  cue(0.12, 'chisel', { gain: 0.3 }); cue(tFake, 'zip', { gain: 0.5, pan: -0.3 }); cue(tFake + 0.02, 'pop', { gain: 0.5 });

  const qAt = tQueen - 0.05;
  add({ id: 'a1_crack', at: sAt, cam: [540, 760], zoom: 0.1,
    note: '"kill": the snapped bundle at top, a black lacquer crack races down the panel to a bone queen figure (small brass crown)',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      const tk = tKill - sAt; ctx.save(); M.shake(M.shk(lt, tk, 24, 0.4));
      M.bundle(540, 330, 0.9, { snap: 1, p: 1, glow: 0.6 });
      const path = jag(540, 420, 520, 1000, 12, 5, 70);
      crackLine(path, eo(seg(lt, tk, tk + 0.6)), 12);
      M.crack(400, 520, 280, 380, seg(lt, tk + 0.1, tk + 0.7), 21, P.lacquer, 4);
      const qx = 540 + Math.sin(lt * 3) * 4;
      M.figure(qx, 1420, 1.35, { crown: true, p: eo(seg(lt, 0, 0.35)), crack: seg(lt, tk + 0.55, tk + 0.9) });
      M.glow(540, 1050, 260, P.blood, 0.35 * seg(lt, tk + 0.5, tk + 0.9));
      M.vignette(0.6);
      ctx.restore();
      M.flash(0.3 * clamp(1 - Math.abs(lt - tk) / 0.1), P.bloodHi);
    } });
  cue(sAt, 'whoosh', { gain: 0.4, pan: 0.3 }); cue(tKill, 'slam', { gain: 0.55 }); cue(tKill + 0.05, 'chisel', { gain: 0.4, dur: 0.6 });
  cue(tKill + 0.6, 'tock', { gain: 0.4 });

  add({ id: 'a2_queen', at: qAt, cam: [540, 820], zoom: 0.14,
    note: '"queen": blood-tone panel flash, close on the bone queen, the crack splits her veneer, shards lift and fall; heartbeat',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'blood' });
      ctx.save(); M.shake(M.shk(lt, 0, 30, 0.45));
      M.glow(540, 800, 520, P.bloodHi, 0.3 + 0.1 * Math.sin(lt * 9));
      M.figure(540, 1440, 2.25, { crown: true, crack: clamp(0.55 + lt / d * 0.6) });
      // shards breaking off her shoulders and falling away
      for (let i = 0; i < 6; i++) { const sx = 400 + rnd(i * 5) * 280, sy = 850 + rnd(i * 9) * 300;
        M.lift(shard(sx, sy, 34, i), i % 2 ? P.bone : P.boneDk, clamp((lt - 0.15 - i * 0.09) / 0.7), i + 11); }
      crackLine(jag(540, 120, 560, 640, 8, 9, 50), 1, 10);
      M.vignette(0.7);
      ctx.restore();
      M.flash(0.6 * clamp(1 - lt / 0.22), P.bloodHi);
    } });
  cue(qAt, 'slam', { gain: 0.6 }); cue(qAt + 0.02, 'thud', { gain: 0.6 }); cue(qAt + 0.25, 'heartbeat', { gain: 0.45 });

  // ---------- line 1: 1731, the king dies, the widow rules ----------
  add({ id: 'a3_1731', at: t3, cam: [540, 760], zoom: 0.1,
    note: '"Seventeen thirty one": big brass inlay title 1731 hammered in, brass frame + pins draw round it, sheen sweep',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      M.brass(M.rectPts(150, 520, 780, 480), eo(seg(lt, 0, 0.8)), { w: 6 });
      M.pins(M.rectPts(150, 520, 780, 480), 14, seg(lt, 0.2, 0.9));
      M.title('1731', 540, 760, 230, { p: eo(seg(lt, 0.05, 0.75)), s: 1 + 0.03 * Math.sin(lt * 3) });
      M.brass([[260, 1080], [820, 1080]], eo(seg(lt, 0.4, 0.9)), { w: 8 });
      M.bundle(540, 1270, 0.55, { p: eo(seg(lt, 0.3, 0.7)), glow: 0.5 });
      M.sheen(seg(lt, 0.2, 1.0), 0.16);
      M.vignette(0.6);
      M.chips(540, 760, lt - 0.1, 16, 4, P.brassHi);
    } });
  cue(t3, 'whoosh', { gain: 0.4, pan: -0.4 }); cue(t3 + 0.1, 'thud', { gain: 0.5 }); cue(t3 + 0.15, 'sparkle', { gain: 0.3 }); cue(t3 + 0.3, 'zip', { gain: 0.25 });

  add({ id: 'a4_king', at: tOne, cam: [540, 900], zoom: 0.08,
    note: '"The Nayak king": satinwood throne pieces slide in, the king (satin veneer, brass crown) seats on it; MADURAI NAYAKS tag',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      M.brass(M.rectPts(130, 380, 820, 1020), eo(seg(lt, 0, 0.7)), { w: 4 });
      throne(540, 1300, 1.5, eo(seg(lt, 0, 0.5)));
      M.figure(470, 1280, 1.25, { col: P.satin, sit: true, crown: true, p: seg(lt, 0.25, 0.85) });
      M.tag('MADURAI NAYAKS', 540, 250, 50, { s: M.pop(lt, tNayak - tOne - 0.05, 0.3) });
      M.sheen(seg(lt, 0.4, 1.3), 0.12);
      M.vignette(0.6);
    } });
  cue(tOne, 'slide', { gain: 0.45, pan: 0.2 }); cue(tOne + 0.3, 'tock', { gain: 0.45 }); cue(tOne + 0.55, 'tock', { gain: 0.35 }); cue(tNayak, 'pop', { gain: 0.45 });

  const dAt = tDied - 0.1;
  add({ id: 'a5_died', at: dAt, cam: [540, 820], zoom: 0.1,
    note: '"died with no heir": the king\'s veneer lifts and falls away, his crown piece rises off and fades; empty throne; NO HEIR tag',
    draw: (lt) => {
      M.panel(lt, { tone: 'dark' });
      throne(540, 1300, 1.5, 1);
      M.figure(470, 1280, 1.25, { col: P.satin, sit: true, fall: eo(seg(lt, 0.05, 0.9)) });
      // the crown lifts away upward
      const k = eio(seg(lt, 0.05, 1.1)), cy = lerp(1280 - 200 * 1.25 - 46 * 1.25, 320, k);
      ctx.save(); ctx.globalAlpha = 1 - seg(lt, 0.8, 1.3); M.glow(470, cy, 140, P.brassHi, 0.5);
      M.veneer(crownPts(470 + 60 * k, cy, 1.25 + 0.6 * k), P.brass); ctx.restore();
      M.tag('NO HEIR', 540, 1420, 64, { s: M.pop(lt, tHeir - dAt - 0.05, 0.3), col: P.bloodHi, rot: -0.03 });
      M.vignette(0.65);
    } });
  cue(dAt, 'whoosh', { gain: 0.35 }); cue(dAt + 0.3, 'thud', { gain: 0.5 }); cue(dAt + 0.4, 'swell', { gain: 0.3, dur: 0.9 }); cue(tHeir, 'slam', { gain: 0.5 });

  add({ id: 'a6_widow', at: tWidow, cam: [540, 860], zoom: 0.12,
    note: '"his widow, Meenakshi": the bone queen (small brass crown) slides in and seats on the throne, brass arch inlay draws round her on "Meenakshi"',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      const tm = tMeen - tWidow;
      M.glow(540, 900, 420, P.brassHi, 0.25 * seg(lt, tm, tm + 0.4));
      throne(540, 1300, 1.5, 1);
      M.figure(470, 1280, 1.25, { sit: true, crown: true, p: seg(lt, 0.05, 0.6) });
      M.brass([[180, 1380], [180, 640], [540, 330], [900, 640], [900, 1380]], eo(seg(lt, tm, tm + 0.8)), { w: 7 });
      M.pins([[180, 1380], [180, 640], [540, 330], [900, 640], [900, 1380]], 9, seg(lt, tm + 0.2, tm + 0.9));
      M.sheen(seg(lt, 0.3, 1.3), 0.14);
      M.vignette(0.6);
    } });
  cue(tWidow, 'slide', { gain: 0.45, pan: -0.3 }); cue(tWidow + 0.3, 'tock', { gain: 0.45 }); cue(tMeen, 'zip', { gain: 0.3 }); cue(tMeen + 0.1, 'sparkle', { gain: 0.3 });

  add({ id: 'a7_regent', at: tRuled, cam: [540, 900], zoom: 0.08,
    note: '"ruled for a boy she adopted": queen seated left (REGENT), small bone boy slides in beside her, brass string links them on "adopted" (ADOPTED tag)',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      const tb = tBoy - tRuled, ta = tAdopt - tRuled;
      throne(380, 1300, 1.3, 1);
      M.figure(320, 1285, 1.1, { sit: true, crown: true });
      M.tag('REGENT', 360, 330, 60, { s: M.pop(lt, 0.05, 0.3), rot: -0.03 });
      const by = 1300 - Math.abs(Math.sin(lt * 4)) * 6 * seg(lt, tb + 0.5, tb + 0.6);
      M.figure(780, by, 0.75, { p: seg(lt, tb - 0.1, tb + 0.45) });
      M.brass([[470, 1050], [600, 990], [720, 1040]], eo(seg(lt, ta, ta + 0.5)), { w: 6 });
      M.tag('ADOPTED', 780, 800, 50, { s: M.pop(lt, ta + 0.1, 0.3), rot: 0.04 });
      M.glow(780, 1150, 200, P.brassHi, 0.25 * seg(lt, ta, ta + 0.4));
      M.sheen(seg(lt, 0.5, 2.2), 0.12);
      M.vignette(0.6);
    } });
  cue(tRuled, 'pop', { gain: 0.45 }); cue(tBoy - 0.05, 'slide', { gain: 0.4, pan: 0.4 }); cue(tBoy + 0.3, 'tock', { gain: 0.4, pan: 0.4 });
  cue(tAdopt, 'zip', { gain: 0.3 }); cue(tAdopt + 0.1, 'pop', { gain: 0.45 });

  // ---------- line 2: the boy's own father rises ----------
  add({ id: 'a8_father', at: t8, cam: [540, 920], zoom: 0.1,
    note: '"the boy\'s own father, Bangaru Tirumala": small bone boy at left, a big GREEN veneer figure slides in from the right; HIS OWN FATHER tag; brass link',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      const to = tOwn - t8, tf = tFather - t8, tg = tBang - t8;
      M.figure(300, 1350, 0.8 + 0.02 * Math.sin(lt * 4));
      M.figure(lerp(1300, 720, eob(seg(lt, tf - 0.3, tf + 0.3))), 1380, 1.75, { col: P.green, p: seg(lt, tf - 0.3, tf + 0.3) });
      M.brass([[380, 1150], [520, 1060], [620, 1060]], eo(seg(lt, tf + 0.3, tf + 0.7)), { w: 6, col: P.greenHi });
      M.tag('HIS OWN FATHER', 540, 260, 54, { s: M.pop(lt, to - 0.05, 0.3), col: P.greenHi });
      M.glow(720, 900, 380, P.greenHi, 0.2 * seg(lt, tg, tg + 0.4));
      M.sheen(seg(lt, tg - 0.2, tg + 0.8), 0.16);
      M.vignette(0.6);
    } });
  cue(t8, 'whoosh', { gain: 0.35 }); cue(tOwn, 'pop', { gain: 0.45 }); cue(tFather - 0.3, 'slide', { gain: 0.5, pan: 0.6 }); cue(tFather + 0.1, 'thud', { gain: 0.5, pan: 0.4 });
  cue(tBang, 'tock', { gain: 0.35 });

  add({ id: 'a9_throne', at: tWant, cam: [600, 820], zoom: 0.12,
    note: '"wanted the throne": the green figure (left) raises his arm toward the empty throne, the crown above it glints on "throne"',
    draw: (lt) => {
      M.panel(lt, { tone: 'dark' });
      const tt = tThrone - tWant;
      throne(720, 1300, 1.4, eo(seg(lt, 0, 0.4)));
      const cy = 620 + Math.sin(lt * 3) * 12;
      M.glow(720, cy, 200, P.brassHi, 0.3 + 0.4 * seg(lt, tt, tt + 0.2) * (1 - seg(lt, tt + 0.3, tt + 0.9)));
      M.veneer(crownPts(720, cy, 2.2), P.brass);
      M.brass([[660, cy + 40], [780, cy + 40]], 1, { w: 4 });
      M.figure(lerp(140, 300, eo(seg(lt, 0, 0.5))), 1380, 1.6, { col: P.green, arm: eo(seg(lt, 0.15, tt + 0.1)) });
      M.sheen(seg(lt, tt - 0.2, tt + 0.6), 0.18);
      M.vignette(0.65);
    } });
  cue(tWant, 'slide', { gain: 0.4, pan: -0.5 }); cue(tThrone, 'bell', { gain: 0.35 }); cue(tThrone + 0.05, 'sparkle', { gain: 0.3 });

  add({ id: 'a10_revolt', at: tRose, cam: [540, 860], zoom: 0.12,
    note: '"rose against her": the seated bone queen in a brass-framed panel; green veneer shards slam in from every edge and crowd her; REVOLT tag, panel cracks',
    draw: (lt) => {
      M.panel(lt, { tone: 'blood' });
      ctx.save(); M.shake(M.shk(lt, 0.1, 26, 0.4)); const s2 = M.shk(lt, 0.7, 14, 0.3); ctx.translate(s2[0], s2[1]);
      veneerFrame();
      throne(540, 1180, 1.05, 1);
      M.figure(495, 1168, 0.9, { sit: true, crown: true, crack: seg(lt, 0.8, 1.5) * 0.5 });
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + 0.3, r0 = 900, r1 = 440 + rnd(i * 3) * 60, k = seg(lt, 0.05 + (i % 7) * 0.08, 0.45 + (i % 7) * 0.08);
        const cx = 540 + Math.cos(a) * r1, cy = 900 + Math.sin(a) * r1 * 1.1;
        M.piece(shard(cx, cy, 70 + rnd(i) * 40, a), i % 2 ? P.green : P.greenHi, k, Math.cos(a) * (r0 - r1), Math.sin(a) * (r0 - r1));
      }
      M.crack(300, 430, 480, 300, seg(lt, 0.7, 1.4), 31, P.lacquer, 4);
      M.vignette(0.65);
      ctx.restore();
      M.tag('REVOLT', 540, 210, 76, { s: M.pop(lt, 0.1, 0.25), col: P.greenHi, rot: -0.04 });
      M.flash(0.3 * clamp(1 - Math.abs(lt - 0.1) / 0.1), P.greenHi);
    } });
  cue(tRose, 'whoosh', { gain: 0.4 }); cue(tRose + 0.1, 'slam', { gain: 0.6 }); cue(tRose + 0.3, 'tock', { gain: 0.35, pan: -0.5 }); cue(tRose + 0.45, 'tock', { gain: 0.35, pan: 0.5 });
  cue(tRose + 0.7, 'thud', { gain: 0.45 }); cue(tRose + 0.9, 'heartbeat', { gain: 0.35 });
  function veneerFrame() { M.veneer(M.rectPts(250, 500, 580, 780), P.roseDk); M.brass(M.rectPts(250, 500, 580, 780), 1, { w: 6 }); }

  // ---------- line 3: Chanda Sahib comes from Arcot ----------
  add({ id: 'a11_chanda', at: t11, cam: [600, 860], zoom: 0.12,
    note: '"Then Chanda Sahib came": a big PADAUK turbaned figure slides in from the right and raises his bone sword; CHANDA SAHIB tag; drum hits',
    draw: (lt) => {
      M.panel(lt, { tone: 'rose' });
      const tc = tChanda - t11, ts = tSahib - t11;
      ctx.save(); M.shake(M.shk(lt, tc + 0.2, 16, 0.3));
      M.glow(620, 950, 520, P.padaukHi, 0.25 * seg(lt, tc, tc + 0.5));
      const k = eob(seg(lt, 0, 0.5));
      M.figure(lerp(1400, 620, k), 1440, 2.3, { col: P.padauk, turban: true, turbanCol: P.padaukHi, sword: true, arm: eo(seg(lt, ts, ts + 0.5)), p: seg(lt, 0, 0.5) });
      M.brass([[110, 1450], [970, 1450]], eo(seg(lt, 0.2, 0.8)), { w: 6 });
      M.vignette(0.6);
      ctx.restore();
      M.tag('CHANDA SAHIB', 540, 230, 62, { s: M.pop(lt, tc, 0.3), col: P.padaukHi, rot: -0.03 });
      M.sheen(seg(lt, ts, ts + 0.8), 0.16);
    } });
  cue(t11, 'slide', { gain: 0.55, pan: 0.6 }); cue(tChanda + 0.2, 'drum', { gain: 0.6 }); cue(tChanda + 0.2, 'thud', { gain: 0.5 });
  cue(tSahib + 0.1, 'zip', { gain: 0.3 }); cue(tSahib + 0.4, 'drum', { gain: 0.5 });

  add({ id: 'a12_army', at: tArmy, cam: [540, 980], zoom: 0.1,
    note: '"with an army from Arcot": two rows of padauk turbaned soldiers march in across the panel along a brass road; FROM ARCOT tag; drums + rumble',
    draw: (lt) => {
      M.panel(lt, { tone: 'dark' });
      const ta = tArcot - tArmy;
      M.brass([[60, 1070], [1020, 1070]], eo(seg(lt, 0, 0.5)), { w: 5 });
      M.brass([[60, 1430], [1020, 1430]], eo(seg(lt, 0.1, 0.6)), { w: 5 });
      M.glow(540, 1200, 600, P.padaukHi, 0.18);
      M.army(-700, 760, 1060, 11, lt, { s: 0.48, march: 6, p: seg(lt, 0, 0.3) });
      M.army(-1000, 520, 1420, 8, lt + 0.3, { s: 0.66, march: 7.5, p: seg(lt, 0.05, 0.35) });
      // the leader rides ahead (padauk, turban, sword raised)
      M.figure(lerp(-200, 840, eo(seg(lt, 0, 1.4))), 1440 - Math.abs(Math.sin(lt * 6)) * 10, 1.25, { col: P.padauk, turban: true, turbanCol: P.padaukHi, sword: true, arm: 1 });
      M.tag('FROM ARCOT', 540, 420, 70, { s: M.pop(lt, ta - 0.05, 0.3), col: P.padaukHi, rot: 0.03 });
      M.sheen(seg(lt, ta, ta + 1), 0.12);
      M.vignette(0.6);
    } });
  cue(tArmy, 'drum', { gain: 0.6 }); cue(tArmy + 0.05, 'rumble', { gain: 0.5, dur: 1.8 }); cue(tArmy + 0.45, 'drum', { gain: 0.45 });
  cue(tArcot - 0.05, 'pop', { gain: 0.45 }); cue(tArcot, 'drum', { gain: 0.6 }); cue(tArcot + 0.45, 'drum', { gain: 0.45 });
}
