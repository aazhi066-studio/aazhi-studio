// v31 worker C: script lines 7-9 (Kayathar, the tamarind tree, the empty noose / freedom fighter or own taxes / who do you blame + "watch again: the rope").
// String Art: Nails & Thread on a Laterite Board. The noose is ALWAYS empty: no body, no neck, no figure under it.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T, L, Le, Wd } from './core/timing.js';
import { rgba } from './art.js';
import * as S from './strings.js';
const P = S.PAL;

// ---------- local helpers ----------
// a coiled jute rope lying in a corner (the motif, quietly present)
function coil(x, y, s, lt, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(lt * 0.8) * 0.03);
  for (let i = 0; i < 4; i++) {
    const rx = 120 - i * 22, ry = 44 - i * 7, yy = -i * 14;
    ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(4, yy + 6, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = P.juteDk; ctx.beginPath(); ctx.ellipse(0, yy, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = P.jute; ctx.stroke();
  }
  ctx.restore();
}
// string-art horizon: a red curve envelope wound between two nail lines (dusk over Kayathar)
function dusk(p, a = 0.8) {
  const A = [[60, 820], [60, 200]], B = [[60, 200], [1020, 200]];
  const C2 = [[1020, 820], [1020, 200]];
  S.hatch(A, B, p, { col: P.red, n: 22, a: 0.6 * a, w: 1.6 });
  S.hatch(C2, [[1020, 200], [60, 200]], p, { col: P.redHi, n: 22, a: 0.45 * a, w: 1.4 });
}
// a loose white thread (the chief's turban cloth) drifting down and settling on the ground
function turbanThread(x, y0, y1, lt, t0, dur = 1.2) {
  if (lt < t0) return;
  const k = eo(clamp((lt - t0) / dur)), y = lerp(y0, y1, k), amp = lerp(40, 6, k), sw = Math.sin(lt * 4) * 30 * (1 - k);
  const pts = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([x + sw + (u - 0.5) * lerp(60, 200, k), y - (1 - k) * u * 120 + Math.sin(u * 9 + lt * 6) * amp]); }
  S.thread(pts, 1, { col: P.white, w: 3, nails: false, glow: 0.3 });
}
const bump = (lt, t0, w) => { const u = (lt - t0) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };

// shared tamarind + rope geometry (c3, c10, c11 echo each other)
const TX = 300, TY = 1450, TS = 1.2;

// the three candidates (line 9)
const CAND = [
  { x: 200, y: 1080, kind: 'pudu', tag: 'PUDUKOTTAI', ty: 700 },
  { x: 540, y: 1000, kind: 'rival', tag: 'ETTAPPAN?', ty: 470 },
  { x: 880, y: 1080, kind: 'redcoat', tag: 'BRITISH', ty: 700 },
];
const HUB = [540, 1300];
const CCOL = { pudu: P.ochre, rival: P.grey, redcoat: P.indigo };
function blameBoard(lt, t0, o = {}) {
  const k = o.k ?? 1, plk = o.plk || [];
  // threads from each candidate to the central nail
  CAND.forEach((c, i) => {
    const from = c.kind === 'rival' ? [c.x, c.y + 10] : [c.x + (c.x < 540 ? 40 : -40), c.y - 150];
    const v = plk.reduce((s, tp) => s + S.pluck(lt, tp + i * 0.08, 12, 0.7), 0);
    S.thread([from, HUB], seg(k, 0.45 + i * 0.12, 0.75 + i * 0.12), { col: CCOL[c.kind], w: 3, vib: v, lt, glow: 0.4 });
  });
  CAND.forEach((c, i) => {
    const pk = seg(k, 0.05 + i * 0.12, 0.55 + i * 0.12);
    // hung on a nail: short thread from a nail above the figure
    const top = c.y - 264 - (c.kind === 'rival' ? 0 : 40);
    if (c.kind !== 'rival') S.thread([[c.x, top - 60], [c.x - 30, top + 10]], pk, { col: P.white, w: 2 });
    const sway = Math.sin(lt * 1.6 + i * 2) * 0.012;
    ctx.save(); ctx.translate(c.x, top - 60); ctx.rotate(sway); ctx.translate(-c.x, -(top - 60));
    S.figure(c.x, c.y, 0.8, { kind: c.kind, p: pk, dir: c.x < 540 ? 1 : c.x > 540 ? -1 : 1 });
    ctx.restore();
    S.tag(c.tag, c.x, c.ty, { s: 0.55, size: 56, p: S.pop(lt, t0 + 0.25 + i * 0.18, 0.3) });
  });
  S.nail(HUB[0], HUB[1], 2.4); S.glow(HUB[0], HUB[1], 70, P.red, 0.5 + 0.2 * Math.sin(lt * 6));
}

export function buildC(add, cue) {
  const l7 = L(7), l8 = L(8), l9 = L(9), end = T.dur;
  const tKay = Wd('kayathar', 7), tHang = Wd('hanged', 7), tTrad = Wd('tradition', 7), tTam = Wd('tamarind', 7);
  const tChief = Wd('chief', 8), tHis = Wd('his', 8), tTax = Wd('taxes', 8), tHist = Wd('historians', 8), tDis = Wd('disagree', 8);
  const tBlame = Wd('blame', 9), tTell = Wd('tell', 9), tBelow = Wd('below', 9), tWatch = Wd('watch', 9), tRope = Wd('rope', 9), tFirst = Wd('first', 9);

  // ---------------- line 7 ----------------
  // c1 - 16 OCT 1799: dusk envelope winds across a night board, date title, rope coil in the corner
  const a1 = l7;
  add({ id: 'c1_date', at: a1, cam: [540, 620], zoom: 0.1, note: 'night board, red string-art dusk envelope winds in, 16 OCT 1799 title + nail row hammered, rope coil bottom right',
    draw: (lt, d) => {
      S.board(lt, { tone: 'night' });
      dusk(seg(lt, 0, 1.2));
      const row = Array.from({ length: 11 }, (_, i) => [140 + i * 80, 900 + Math.sin(i * 0.9) * 8]);
      S.thread(row, seg(lt, 0.15, 1.3), { col: P.white, w: 3, vib: S.pluck(lt, 1.3, 8), lt });
      S.title('16 OCT', 540, 560, { size: 170, p: seg(lt, 0.25, 0.7) });
      S.title('1799', 540, 760, { size: 130, col: P.red, p: seg(lt, 0.5, 0.95), glow: 0.5 });
      coil(860, 1330, 0.9, lt);
      S.rope(1080, 1180, 900, 1300, { lt, slack: 20, w: 14 });
    } });
  cue(a1, 'slide', { gain: 0.5 }); cue(a1 + 0.3, 'tock', { gain: 0.6 }); cue(a1 + 0.55, 'tock', { gain: 0.5, pan: 0.3 });

  // c2 - KAYATHAR: the tamarind tree winds in, its long low branch, the rope starts to unroll
  const a2 = tKay;
  add({ id: 'c2_kayathar', at: a2, cam: [500, 900], zoom: 0.08, note: 'tamarind tree winds in nail to nail, branch to the right, rope begins to unroll from it, KAYATHAR tag nailed',
    draw: (lt, d) => {
      S.board(lt, { tone: 'night' });
      dusk(1, 0.5);
      const { bx, by } = S.tree(TX, TY, TS, { lt, p: seg(lt, 0, 0.85) });
      if (lt > 0.6) S.rope(bx, by, bx, by + 300, { lt, sway: 16, p: seg(lt, 0.6, d), w: 14 });
      S.tag('KAYATHAR', 780, 420, { s: 0.85, p: S.pop(lt, 0.2, 0.3), rot: 0.04 });
    } });
  cue(a2, 'slide', { gain: 0.6 }); cue(a2 + 0.2, 'pop', { gain: 0.6 }); cue(a2 + 0.45, 'tock', { gain: 0.4 });

  // c3 - HANGED: dark board, heavy stamp, the EMPTY noose sways under the branch, TRADITION SAYS
  const a3 = tHang;
  add({ id: 'c3_hanged', at: a3, cam: [620, 900], zoom: 0.1, note: 'dark board, HANGED stamp slams with shake + red flash, empty noose swaying from the tamarind branch, TRADITION SAYS tag',
    draw: (lt, d) => {
      S.board(lt, { tone: 'dark' });
      ctx.save(); S.shake(S.shk(lt, 0.05, 18, 0.45));
      const { bx, by } = S.tree(TX, TY, TS, { lt, leaves: 0.8 });
      S.rope(bx, by, bx, by + 300, { lt: lt + 0.7, sway: 26, w: 15, noose: true });
      S.stamp('HANGED', 540, 330, { s: 1.15, p: seg(lt, 0.02, 0.22) });
      S.tag('TRADITION SAYS', 760, 560, { s: 0.6, size: 60, p: S.pop(lt, tTrad - a3, 0.3), rot: -0.04 });
      ctx.restore();
      S.flash(0.55 * (1 - seg(lt, 0.05, 0.4)) * (lt > 0.05 ? 1 : 0));
    } });
  cue(a3 + 0.05, 'slam', { gain: 0.9 }); cue(a3 + 0.05, 'thud', { gain: 1 }); cue(a3 + 0.1, 'rumble', { gain: 0.5, dur: 1.2 }); cue(tTrad, 'pop', { gain: 0.5 });

  // c4 - TAMARIND TREE: wider, distant white chiefs watching, the turban thread falls to the ground, red sweep out
  const a4 = tTam;
  add({ id: 'c4_tamarind', at: a4, cam: [460, 1000], zoom: 0.07, note: 'night board, tree left, empty noose swaying, faint white faceless chiefs watching from the right distance, a white turban thread drifts to the ground, TAMARIND TREE tag, red sweep out',
    draw: (lt, d) => {
      S.board(lt, { tone: 'night' });
      const { bx, by } = S.tree(250, 1400, 1.0, { lt });
      S.rope(bx, by, bx, by + 250, { lt: lt + 1.5, sway: 20, w: 13, noose: true, nooseR: 40 });
      // distant assembled chiefs, far right, small and faint, facing the tree
      for (let i = 0; i < 4; i++) S.figure(810 + i * 70, 1420 - (i % 2) * 24, 0.34, { kind: 'chief', a: 0.55, dir: -1, p: seg(lt, 0.1 + i * 0.08, 0.7 + i * 0.08) });
      // ground line
      S.thread([[40, 1440], [1040, 1440]], seg(lt, 0, 0.6), { col: P.juteDk, w: 3 });
      turbanThread(bx - 150, by + 20, 1420, lt, 0.15, 1.2);
      S.tag('TAMARIND TREE', 700, 330, { s: 0.75, size: 60, p: S.pop(lt, 0.1, 0.3), rot: 0.03 });
      S.sweep(S.cut(lt, d) * 1.0);
    } });
  cue(a4 + 0.1, 'pop', { gain: 0.5 }); cue(a4 + 0.3, 'whoosh', { gain: 0.3 }); cue(l8 - 0.2, 'whoosh', { gain: 0.6 });

  // ---------------- line 8 ----------------
  // split board: FREEDOM FIGHTER? (left, white) | OWN TAXES? (right, coins)
  const chiefL = (lt, p, a = 1, raise = 1) => {
    const fx = 270, fy = 1320, s = 1.1, fist = [380, fy - 402 * (s / 1.1)];
    ctx.save(); ctx.globalAlpha *= a;
    // rays wound from the raised fist out to an arc of nails
    const arc = Array.from({ length: 15 }, (_, i) => { const an = -Math.PI + (i / 14) * Math.PI; return [fist[0] + Math.cos(an) * 260, fist[1] + Math.sin(an) * 230]; });
    const m = Math.floor(arc.length * clamp(p * 1.2 - 0.2));
    for (let i = 0; i < m; i++) S.thread([fist, arc[i]], 1, { col: P.white, w: 1.6, nails: false });
    S.nails(arc, clamp(p * 1.2 - 0.2), 0.8);
    S.figure(fx, fy, s, { kind: 'chief', arm: raise, p });
    ctx.restore();
  };
  const coinsR = (lt, p, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a;
    const box = S.rectPts(620, 1000, 400, 360);
    S.thread(box, seg(p, 0, 0.5), { col: P.white, w: 3, closed: true });
    S.coins(700, 1320, 8, seg(p, 0.1, 0.8), lt); S.coins(820, 1320, 11, seg(p, 0.2, 0.9), lt); S.coins(940, 1320, 6, seg(p, 0.3, 1), lt);
    ctx.restore();
  };
  const divider = (p) => S.thread([[540, 150], [540, 1440]], p, { col: P.red, w: 4, glow: 0.4 });

  // c5 - FREEDOM FIGHTER?: left half, the chief winds in with raised arm, rays of white thread
  const a5 = l8;
  add({ id: 'c5_freedom', at: a5, cam: [300, 900], zoom: 0.08, note: 'split board, red divider winds down, left: white faceless chief winds in, arm raised, white rays wound from the fist; FREEDOM FIGHTER? tag; right half faint coins',
    draw: (lt, d) => {
      S.board(lt);
      divider(seg(lt, 0, 0.6));
      coinsR(lt, 1, 0.25);
      chiefL(lt, seg(lt, 0.1, 1.3), 1, lerp(0.4, 1, eo(seg(lt, 0.4, 1.2))));
      S.tag('FREEDOM', 270, 330, { s: 0.75, p: S.pop(lt, 0.15, 0.3), rot: -0.03 });
      S.tag('FIGHTER?', 270, 480, { s: 0.75, p: S.pop(lt, 0.35, 0.3), rot: 0.03, hang: false });
    } });
  cue(a5, 'slide', { gain: 0.6 }); cue(a5 + 0.15, 'pop', { gain: 0.6 }); cue(a5 + 0.6, 'swell', { gain: 0.3, dur: 1.4 });

  // c6 - OWN TAXES?: right half, coins rain into stacks inside a thread fence
  const a6 = tHis;
  add({ id: 'c6_taxes', at: a6, cam: [800, 1000], zoom: 0.1, note: 'split board, camera slides right: pagoda coins drop into three stacks inside a white thread fence, OWN TAXES? tag; chief dim on the left',
    draw: (lt, d) => {
      S.board(lt);
      divider(1);
      chiefL(lt, 1, 0.35, 1);
      coinsR(lt, seg(lt, 0, 1.0), 1);
      S.tag('OWN', 820, 360, { s: 0.75, p: S.pop(lt, 0.1, 0.3), rot: 0.03 });
      S.tag('TAXES?', 820, 510, { s: 0.75, p: S.pop(lt, tTax - a6, 0.3), rot: -0.03, col: P.khaki, hang: false });
    } });
  cue(a6, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(a6 + 0.15 + i * 0.15, 'plop', { gain: 0.35, pan: 0.4 }); cue(tTax, 'pop', { gain: 0.6 });

  // c7 - HISTORIANS DISAGREE: a thread see-saw on a nail, chief on one end, coins on the other
  const a7 = tHist;
  add({ id: 'c7_disagree', at: a7, cam: [540, 900], zoom: 0.07, note: 'red board, thread see-saw rocking on a central nail: mini white chief vs coin stack; HISTORIANS DISAGREE stamp; beam plucked on "disagree"',
    draw: (lt, d) => {
      S.board(lt);
      const px = 540, py = 1050, Lb = 400;
      const th = 0.2 * Math.sin(lt * 2.8 + 0.6) + S.pluck(lt, tDis - a7, 0.06, 0.8);
      const lx = px - Math.cos(th) * Lb, ly = py - Math.sin(th) * Lb, rx = px + Math.cos(th) * Lb, ry = py + Math.sin(th) * Lb;
      // stand
      S.fill([[px, py], [px - 110, 1300], [px + 110, 1300]], 1, { col: P.white, a: 0.4, step: 5 });
      S.thread([[px, py], [px - 110, 1300], [px + 110, 1300]], 1, { col: P.white, w: 3, closed: true });
      S.thread([[lx, ly], [rx, ry]], seg(lt, 0, 0.4), { col: P.red, w: 6, glow: 0.4, vib: S.pluck(lt, tDis - a7, 10), lt });
      S.nail(px, py, 2.4);
      if (lt > 0.3) {
        ctx.save(); ctx.translate(lx + 60, ly); ctx.rotate(th); S.figure(0, 0, 0.6, { kind: 'chief', arm: 1, p: seg(lt, 0.3, 0.9) }); ctx.restore();
        ctx.save(); ctx.translate(rx - 60, ry); ctx.rotate(th); S.coins(0, -12, 7, seg(lt, 0.35, 0.9), lt); ctx.restore();
      }
      S.tag('FREEDOM?', 230, 1420, { s: 0.55, p: S.pop(lt, 0.5, 0.3), hang: false });
      S.tag('TAXES?', 850, 1420, { s: 0.55, p: S.pop(lt, 0.6, 0.3), hang: false, col: P.khaki });
      S.stamp('HISTORIANS', 540, 330, { s: 0.85, p: seg(lt, 0.05, 0.25), rot: -0.08 });
      S.stamp('DISAGREE', 560, 500, { s: 0.85, p: seg(lt, tDis - a7, tDis - a7 + 0.2), rot: 0.06 });
    } });
  cue(a7 + 0.05, 'slam', { gain: 0.7 }); cue(tDis, 'slam', { gain: 0.6 }); cue(tDis, 'zip', { gain: 0.5 });

  // ---------------- line 9 ----------------
  // c8 - WHO DO YOU BLAME?: three faceless candidates hung on nails, threads wound to a central nail
  const a8 = l9;
  add({ id: 'c8_blame', at: a8, cam: [540, 800], zoom: 0.08, note: 'red board, WHO DO YOU BLAME? title, ochre Pudukottai man / grey "?" rival / indigo redcoat wind in hung on nails, coloured threads wound to a central red nail',
    draw: (lt, d) => {
      S.board(lt);
      S.title('WHO DO YOU', 540, 190, { size: 92, p: seg(lt, 0, 0.35) });
      S.title('BLAME?', 540, 330, { size: 120, col: P.red, p: seg(lt, tBlame - a8, tBlame - a8 + 0.3), glow: 0.5 });
      blameBoard(lt, a8 + 0.0 - a8, { k: seg(lt, 0, 1.05) });
      coil(140, 1400, 0.55, lt, 0.8);
    } });
  cue(a8, 'slide', { gain: 0.5 }); cue(tBlame, 'pop', { gain: 0.7 }); [0.2, 0.4, 0.6].forEach((o, i) => cue(a8 + o, 'tock', { gain: 0.5, pan: (i - 1) * 0.6 }));

  // c9 - TELL ME BELOW: camera eases down, a red thread winds from the hub down to an arrow of nails at the bottom
  const a9 = tTell;
  add({ id: 'c9_below', at: a9, cam: [540, 1250], zoom: 0.1, note: 'same blame board, camera pushes toward the hub, candidate threads plucked, red thread winds down from the hub to a V of nails pointing at the captions',
    draw: (lt, d) => {
      S.board(lt);
      S.title('WHO DO YOU', 540, 190, { size: 92 });
      S.title('BLAME?', 540, 330, { size: 120, col: P.red, glow: 0.5 });
      blameBoard(lt, -5, { plk: [0.05, tBelow - a9] });
      const kd = seg(lt, 0.1, 0.6);
      S.thread([HUB, [540, 1440]], kd, { col: P.red, w: 5, glow: 0.6 });
      const bob = Math.sin(lt * 6) * 6;
      S.thread([[480, 1385 + bob], [540, 1440 + bob], [600, 1385 + bob]], seg(lt, 0.5, 0.8), { col: P.red, w: 5, glow: 0.6 });
    } });
  cue(a9, 'zip', { gain: 0.5 }); cue(a9 + 0.1, 'slide', { gain: 0.5 }); cue(tBelow, 'zip', { gain: 0.4 }); cue(tBelow + 0.1, 'tock', { gain: 0.5 });

  // c10 - WATCH AGAIN: the empty rope swaying on the tamarind branch, then on "rope" it snaps taut (red flash) and its loop catches a nail
  const a10 = tWatch, ts = tRope - a10;
  const NX = 930, NY = 1330;
  const ropeTaut = (lt, ts, w = 15, idle = 0) => {
    const { bx, by } = S.tree(TX, TY, TS, { lt });
    const e = eob(seg(lt, ts, ts + 0.18)), ef = clamp(e);
    const hx = bx + Math.sin((lt + 0.7) * 2.2) * 26 * (1 - ef), hy = by + 300;
    const ex = lerp(hx, NX, e), ey = lerp(hy, NY - 46, e);
    S.rope(bx, by, ex, ey, { lt, w, slack: (lt > ts ? S.pluck(lt, ts + 0.12, 22, 1.4) : 0) + idle, noose: true });
    S.nail(NX, NY - 30, 2.2 * (lt > ts ? 1 : eob(seg(lt, 0, 0.3))));
    return { bx, by };
  };
  add({ id: 'c10_rope', at: a10, cam: [640, 1100], zoom: 0.06, note: 'night board, tamarind + the empty noose swaying (echo of c3), WATCH AGAIN tag; on "rope" it snaps taut across the frame to a nail with a red flash (echo of frame 0)',
    draw: (lt, d) => {
      S.board(lt, { tone: 'night' });
      ctx.save(); S.shake(S.shk(lt, ts, 14, 0.4));
      ropeTaut(lt, ts);
      S.tag('WATCH AGAIN', 700, 330, { s: 0.75, size: 60, p: S.pop(lt, 0.05, 0.3), rot: -0.03 });
      S.tag('THE ROPE', 760, 500, { s: 0.75, size: 60, p: S.pop(lt, ts, 0.3), rot: 0.04, col: P.jute, hang: false });
      ctx.restore();
      if (lt > ts) { S.flash(0.55 * (1 - seg(lt, ts, ts + 0.4))); }
    } });
  cue(a10, 'swell', { gain: 0.35, dur: 1.2 }); cue(a10 + 0.05, 'pop', { gain: 0.4 });
  cue(tRope, 'zip', { gain: 0.8 }); cue(tRope + 0.02, 'thud', { gain: 1 }); cue(tRope + 0.02, 'slam', { gain: 0.6 });

  // c11 - final: slow push on the taut empty rope, held; last 0.4 s calm (main.js fades out)
  const a11 = tFirst;
  add({ id: 'c11_end', at: a11, cam: [700, 1120], zoom: 0.14, note: 'final: slow push along the taut empty rope from the tamarind branch to its nail, held, leaves sway, faint red glow fading; calm to the end',
    draw: (lt, d) => {
      S.board(lt + 3, { tone: 'night' });
      const lk = lt + 5; // already taut
      const { bx, by } = ropeTaut(lk, -1, 15, Math.sin(lt * 1.8) * 5);
      S.glow(NX, NY - 30, 160, P.red, 0.35 * (1 - seg(lt, 0, 1.2)) + 0.08);
      S.glow(bx, by, 120, P.redHi, 0.12);
    } });
  cue(a11, 'heartbeat', { gain: 0.35 }); cue(a11 + 0.1, 'bell', { gain: 0.25, dur: 1.5 });
}
