// v30 worker A: script lines 0-3 (t = 0 .. L(4)). "Cyanotype Sun-Print & Darkroom".
// Hook: the DOOR slams shut on the white robed figure (bolt, padlock swing, sun flash, LOCKED); the amber line under it dies on "nobody";
// the figure bleaches out (VANISHED?). Line 1: rinse into the name card (RAMALINGA, VALLALAR), 1823 over a photogram CHIDAMBARAM landscape.
// Line 2: rinse into VADALUR; the hungry queue with bowls, Ramalinga serves; DEVOTEES SAY; pot on the amber fire; 1867; STILL BURNS?.
// Line 3: blue night, moon; 30 JAN 1874; METTUKUPPAM; a small room, he walks to the open door and stops at the threshold.
import * as C from './cyano.js';
import { L, Wd } from './core/timing.js';
import { ctx, W, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { rgba } from './art.js';

const P = C.PAL;

// ---------- local helpers ----------
// palm tree subpaths (no beginPath): base (x,y), height h, lean, fronds sway with lt
function palmSub(x, y, h, lean, lt, seed = 0) {
  const tx = x + lean * h, ty = y - h, cx = x + lean * h * 0.15, cy = y - h * 0.55, tw = h * 0.035;
  ctx.moveTo(x - tw * 1.4, y); ctx.quadraticCurveTo(cx - tw, cy, tx - tw * 0.6, ty); ctx.lineTo(tx + tw * 0.6, ty);
  ctx.quadraticCurveTo(cx + tw, cy, x + tw * 1.4, y); ctx.closePath();
  const Lf = h * 0.42;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.46 + Math.sin(lt * 1.4 + i + seed) * 0.06, ex = tx + Math.cos(a) * Lf, ey = ty + Math.sin(a) * Lf * 0.7 + Lf * 0.38 * Math.abs(Math.cos(a));
    const mx = (tx + ex) / 2, my = (ty + ey) / 2 - Lf * 0.22, nx = -Math.sin(a) * Lf * 0.09, ny = Math.cos(a) * Lf * 0.09;
    ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx + nx, my + ny, ex, ey); ctx.quadraticCurveTo(mx - nx * 0.2, my - ny * 0.2 - Lf * 0.06, tx, ty); ctx.closePath();
  }
}
const palm = (x, y, h, lean, lt, seed, a = 1, p = 1) => C.expose(() => { ctx.beginPath(); palmSub(x, y, h, lean, lt, seed); }, p, { a });
// thatched hut subpaths: base centre (x,y), scale s, width factor wf
function hutSub(x, y, s, wf = 1) {
  const w = 80 * s * wf; ctx.rect(x - w, y - 90 * s, w * 2, 90 * s);
  ctx.moveTo(x - w - 34 * s, y - 82 * s); ctx.lineTo(x - w * 0.5, y - 172 * s); ctx.lineTo(x + w * 0.5, y - 172 * s); ctx.lineTo(x + w + 34 * s, y - 82 * s); ctx.closePath();
}
function hut(x, y, s, p = 1, wf = 1, doorCol = P.ink) {
  C.expose(() => { ctx.beginPath(); hutSub(x, y, s, wf); }, p);
  if (p > 0.5) { ctx.save(); ctx.globalAlpha = clamp(p * 2 - 1); ctx.fillStyle = doorCol; ctx.fillRect(x - 18 * s, y - 62 * s, 36 * s, 62 * s); ctx.restore(); }
}
// winding white river band
function river(y0, hh, lt, p = 1) {
  C.expose(() => { ctx.beginPath(); ctx.moveTo(-300, y0 + Math.sin(-300 * 0.006) * 30);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y0 + Math.sin(x * 0.006 + 0.5) * 30 - x * 0.04);
    for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, y0 + hh + Math.sin(x * 0.005 + 1.4) * 26 - x * 0.02);
    ctx.closePath(); }, p, { col: rgba(P.cyan, 0.55), halo: 0.2 });
  ctx.save(); ctx.globalAlpha = 0.5 * p; ctx.strokeStyle = P.cyanW; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const x = ((rnd(i * 3.1) * W + lt * 60) % (W + 200)) - 100, y = y0 + 20 + rnd(i * 5.3) * (hh - 30) - x * 0.03;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + rnd(i) * 40, y); ctx.stroke(); }
  ctx.restore();
}
// the CHIDAMBARAM photogram landscape (palms, river, huts, sun) - no temples
function land(lt, p) {
  C.expose(C.circPts(800, 470, 92, 40), seg(p, 0, 0.5), { halo: 0.8 });
  C.glow(800, 470, 260, P.cyanW, 0.25 * p);
  // far bank strip
  C.shape(() => { ctx.beginPath(); ctx.moveTo(-300, 980); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, 960 + Math.sin(x * 0.01) * 10 + rnd(x) * 6); ctx.lineTo(W + 300, 1010); ctx.lineTo(-300, 1010); ctx.closePath(); }, 0.35 * p, { halo: 0 });
  for (let i = 0; i < 6; i++) palm(60 + i * 190 + rnd(i) * 60, 985, 200 + rnd(i * 3) * 80, (rnd(i * 7) - 0.5) * 0.3, lt, i, 0.55, seg(p, 0.1 + i * 0.05, 0.7 + i * 0.05));
  river(1010, 140, lt, seg(p, 0.15, 0.7));
  hut(300, 1330, 1.0, seg(p, 0.3, 0.9)); hut(560, 1350, 1.2, seg(p, 0.35, 0.95), 1.3); hut(820, 1320, 0.9, seg(p, 0.4, 1));
  palm(110, 1420, 560, 0.12, lt, 11, 1, seg(p, 0.2, 0.8)); palm(990, 1440, 620, -0.16, lt, 12, 1, seg(p, 0.25, 0.85));
  C.shape(() => { ctx.beginPath(); ctx.moveTo(-300, 1420); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, 1400 + Math.sin(x * 0.008) * 12); ctx.lineTo(W + 300, 2300); ctx.lineTo(-300, 2300); ctx.closePath(); }, p, { col: rgba(P.cyanW, 0.75), halo: 0.2 });
}
// rising smoke / steam wisps
function wisps(x, y, lt, n = 4, a = 0.3, w = 12, rise = 360) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const u = (lt * 0.45 + i / n) % 1; ctx.beginPath();
    for (let k = 0; k <= 10; k++) { const v = k / 10; const px = x + (i - (n - 1) / 2) * 40 + Math.sin(v * 5 + lt * 1.5 + i) * 26 * v, py = y - v * rise * (0.4 + u);
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = rgba(P.cyanW, a * Math.sin(u * Math.PI)); ctx.lineWidth = w * (1 - u * 0.5); ctx.stroke(); }
  ctx.restore();
}
function stars(lt, n = 70, yMax = 1000, a = 1) {
  ctx.save(); ctx.shadowColor = P.cyanW; ctx.shadowBlur = 8;
  for (let i = 0; i < n; i++) { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * (1.5 + rnd(i) * 2) + i * 2.1));
    ctx.fillStyle = rgba(P.cyanW, a * tw * (0.4 + rnd(i * 4.4) * 0.6)); ctx.beginPath(); ctx.arc(rnd(i * 2.7) * W, 110 + rnd(i * 3.9) * (yMax - 110), 1.5 + rnd(i * 5.1) * 2.6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function embers(x, y, lt, n = 30, spread = 300, rise = 900, a = 1) {
  ctx.save(); ctx.shadowColor = P.amber; ctx.shadowBlur = 14;
  for (let i = 0; i < n; i++) { const per = 1.4 + rnd(i * 1.7) * 1.6, u = (((lt + rnd(i * 3.3) * per) / per) % 1 + 1) % 1;
    ctx.fillStyle = rgba(i % 3 ? P.amberHi : P.amber, a * (1 - u) * 0.95); ctx.beginPath();
    ctx.arc(x + (rnd(i * 5.9) - 0.5) * spread + Math.sin(lt * 2.4 + i) * 40 * u, y - u * rise * (0.6 + rnd(i * 7.1) * 0.5), 3 + rnd(i * 9.3) * 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// crescent moon (right-lit)
const moonPts = (cx, cy, r) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (i / 24) * Math.PI; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 - (i / 24) * Math.PI; pts.push([cx + Math.cos(a) * r * 0.32, cy + Math.sin(a) * r]); } return pts; };
const ILLU = (lt) => C.tag('ILLUSTRATION', 900, 150, 22, { s: C.pop(lt, 0.05), rot: 0.02, a: 0.9 });

export function buildA(add, cue) {
  const tRoom = Wd('room', 0), tNobody = Wd('nobody', 0), tSaw = Wd('saw', 0), tAgain = Wd('again', 0),
    t1 = L(1) - 0.25, tRam = Wd('ramalinga', 1) - 0.05, tVal = Wd('vallalar', 1) - 0.1, t1823 = Wd('eighteen', 1) - 0.05, tChid = Wd('chidambaram', 1) - 0.1,
    t2 = L(2) - 0.25, tVad = Wd('vadalur', 2), tFed = Wd('fed', 2) - 0.05, tHungry = Wd('hungry', 2), tDev = Wd('devotees', 2) - 0.1,
    tKitchen = Wd('kitchen', 2) - 0.1, tFire = Wd('fire', 2), t1867 = Wd('eighteen', 2) - 0.1, tStill = Wd('still', 2) - 0.1, tBurns = Wd('burns', 2),
    t3 = L(3) - 0.1, tThirt = Wd('thirtieth', 3), tE74 = Wd('eighteen', 3) - 0.1, tMett = Wd('mettukuppam', 3) - 0.1, tWalk = Wd('walked', 3) - 0.1,
    tSmall = Wd('small', 3), t4 = L(4);

  // ---------- line 0: HOOK ----------
  const HIT = 0.36, BOLT = 0.5, LOCK = 0.6;
  add({ id: 'a0_slam', at: 0, cam: [540, 960], zoom: 0.1,
    note: 'HOOK frame 0: white robed figure steps into the dark doorway as the door SLAMS (open 0.8->0 by 0.36 s), white flash + shake, bolt shoots, padlock swings, crack of light then amber line; LOCKED; ILLUSTRATION',
    draw: (lt) => {
      C.paper(lt, { tone: 'deep' });
      const u = clamp(lt / HIT), open = 0.8 * (1 - u * u), DX = 540, DY = 1290, S = 1.25;
      ctx.save(); C.shake(C.shk(lt, HIT, 48, 0.6)); const s2 = C.shk(lt, BOLT, 12, 0.25); ctx.translate(s2[0], s2[1]);
      const ck = lt < HIT ? 0 : Math.exp(-(lt - HIT) * 4.5);
      C.door(DX, DY, S, { open, bolt: eo(seg(lt, BOLT, BOLT + 0.1)), lock: true, lockSwing: lt - LOCK, crack: ck,
        light: lt < HIT ? 0 : clamp((lt - HIT) * 3) * (0.85 + 0.15 * Math.sin(lt * 31)) });
      if (open > 0.005) { // the figure, seen through the narrowing gap, receding into the room
        const g = 200 - 197 * Math.cos(open * 1.32);
        ctx.save(); ctx.translate(DX, DY); ctx.scale(S, S); ctx.beginPath(); ctx.rect(-g, -660, 2 * g, 660); ctx.clip();
        C.glow(0, -300, 340, P.cyanW, 0.35);
        C.figure(0, -10 - lt * 40, 1.75 - lt * 0.9, { kind: 'robed', walk: lt * 1.2 });
        ctx.restore();
      }
      ctx.restore();
      C.tag('LOCKED', 540, 270, 84, { s: C.pop(lt, LOCK), rot: -0.05 });
      ILLU(lt);
      C.vignette(0.5);
      C.sunFlash(lt, -0.1, 0.28); C.sunFlash(lt, HIT, 0.75);
    } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'swell', { gain: 0.5 }); cue(HIT, 'thud', { gain: 0.9 }); cue(BOLT, 'tock', { gain: 0.9 }); cue(LOCK, 'tock', { gain: 0.6, pan: 0.2 });

  const a1 = tRoom - 0.04;
  add({ id: 'a1_line', at: a1, cam: [540, 1150], zoom: 0.1,
    note: 'low close-up on the shut door: padlock still swinging, the amber line under the door flickers and dies on "nobody"',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      const tn = tNobody - a1 + 0.08, out = lt < tn ? 0.9 + 0.1 * Math.sin(lt * 23) : lt < tn + 0.4 ? (Math.sin(lt * 80) > 0.2 ? 0.75 : 0.08) * (1 - seg(lt, tn, tn + 0.4)) : 0;
      C.door(540, 1200, 2.3, { open: 0, bolt: 1, lock: true, lockSwing: lt + 0.75, light: out });
      ctx.save(); ctx.globalAlpha = 0.6 * seg(lt, tn + 0.3, d); ctx.fillStyle = P.ink; ctx.fillRect(-300, -300, W + 600, 2600); ctx.restore();
      ILLU(1);
      C.vignette(0.6);
    } });
  cue(tNobody + 0.1, 'heartbeat', { gain: 0.6 }); cue(tNobody + 0.45, 'tock', { gain: 0.4 });

  const a2 = tSaw - 0.05;
  add({ id: 'a2_bleach', at: a2, cam: [540, 860], zoom: 0.08,
    note: 'the white robed figure in front of the dim door over-exposes and bleaches to blank paper; VANISHED?; rinse covers at the end',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep' });
      ctx.save(); ctx.globalAlpha = 0.3; C.door(540, 1380, 1.3, { open: 0, bolt: 1, lock: true }); ctx.restore();
      C.figure(540, 1330, 2.3, { kind: 'robed', bleach: eio(seg(lt, 0.05, 0.8)) });
      C.tag('VANISHED?', 540, 300, 78, { s: C.pop(lt, tAgain - a2), rot: 0.04 });
      ILLU(1);
      C.lightLeak(lt, 0.3);
      C.rinse(eio(seg(lt, d - 0.35, d)), 'down');
    } });
  cue(a2, 'swell', { gain: 0.7 }); cue(a2 + 0.35, 'sparkle', { gain: 0.5 }); cue(t1 - 0.35, 'slide', { gain: 0.6 });

  // ---------- line 1: name card, 1823, Chidambaram ----------
  const card = (lt, fig = 1) => { C.glow(540, 700, 520, P.cyanW, 0.18 + 0.06 * Math.sin(lt * 2));
    C.figure(540, 930, 2.0, { kind: 'robed', p: fig }); };
  add({ id: 'a3_rinse', at: t1, cam: [540, 760], zoom: 0.08,
    note: 'rinse wipe uncovers a wet print: the faceless robed figure develops (name card begins), drips run',
    draw: (lt) => {
      C.paper(lt + 3, { tone: 'wet' });
      card(lt, seg(lt, 0.1, 0.95));
      C.drips(540, 120, lt, 8, { w: 900, len: 700 });
      C.rinse(1 + seg(lt, 0, 0.55), 'down');
    } });
  cue(t1, 'bubbles', { gain: 0.6 });

  add({ id: 'a4_ramalinga', at: tRam, cam: [540, 900], zoom: 0.07,
    note: 'name card: RAMALINGA title exposes letter by letter under the robed figure',
    draw: (lt) => {
      C.paper(lt + 4, { tone: 'blue' });
      card(lt);
      C.drips(540, 120, lt + 1.5, 8, { w: 900, len: 700, a: 0.6 });
      C.title('RAMALINGA', 540, 1110, 128, { p: seg(lt, 0, 0.7) });
      C.lightLeak(lt, 0.3);
    } });
  cue(tRam, 'sparkle', { gain: 0.6 });

  add({ id: 'a5_vallalar', at: tVal, cam: [540, 960], zoom: 0.07,
    note: 'sun flash: VALLALAR exposes big, RAMALINGA slides down small; halo blooms behind the figure',
    draw: (lt) => {
      C.paper(lt + 5, { tone: 'blue' });
      C.bloom(540, 640, 520, 0.35 + 0.1 * Math.sin(lt * 3));
      card(lt);
      const k = eo(seg(lt, 0, 0.4));
      C.title('RAMALINGA', 540, lerp(1110, 1250, k), lerp(128, 60, k), { a: lerp(1, 0.75, k) });
      C.title('VALLALAR', 540, 1100, 156, { p: seg(lt, 0.05, 0.7) });
      C.sunFlash(lt, 0, 0.55);
    } });
  cue(tVal, 'swell', { gain: 0.8 }); cue(tVal + 0.05, 'sparkle', { gain: 0.5 });

  add({ id: 'a6_1823', at: t1823, cam: [540, 800], zoom: 0.08,
    note: '1823 exposes in the sky while a photogram landscape develops (palms, river, huts, sun)',
    draw: (lt) => {
      C.paper(lt + 6, { tone: 'blue' });
      land(lt, seg(lt, 0, 1.3));
      C.title('1823', 540, 650, 240, { p: seg(lt, -0.2, 0.5) });
      C.lightLeak(lt, 0.3);
    } });
  cue(t1823, 'thud', { gain: 0.6 }); cue(t1823 + 0.05, 'sparkle', { gain: 0.4 });

  add({ id: 'a7_chidambaram', at: tChid, cam: [600, 1100], zoom: 0.1,
    note: 'closer pan over the riverside palms and huts; CHIDAMBARAM stamp; rinse wipe covers at the end',
    draw: (lt, d) => {
      C.paper(lt + 7, { tone: 'blue' });
      ctx.save(); ctx.translate(540, 1000); ctx.scale(1.3, 1.3); ctx.translate(-540 - 40 + lt * 50, -1000); land(lt + 2, 1); ctx.restore();
      C.tag('CHIDAMBARAM', 540, 330, 64, { s: C.pop(lt, 0.08), rot: -0.04 });
      C.tag('1823', 540, 440, 40, { s: C.pop(lt, 0.2), rot: 0.04, bg: P.cyanW });
      C.rinse(eio(seg(lt, d - 0.35, d)), 'right');
    } });
  cue(tChid, 'pop', { gain: 0.6 }); cue(t2 - 0.35, 'slide', { gain: 0.6, pan: -0.3 });

  // ---------- line 2: Vadalur, kitchen, fire ----------
  add({ id: 'a8_vadalur', at: t2, cam: [540, 1000], zoom: 0.08,
    note: 'rinse uncovers VADALUR: a long low kitchen shelter photogram, amber glow in its doorway, smoke rising',
    draw: (lt) => {
      C.paper(lt + 8, { tone: 'blue' });
      C.title('VADALUR', 540, 430, 160, { p: seg(lt, tVad - t2 - 0.05, tVad - t2 + 0.6) });
      wisps(540, 860, lt, 5, 0.28, 16, 420);
      C.expose(() => { ctx.beginPath(); hutSub(540, 1250, 1.9, 2.6); }, seg(lt, 0, 0.6));
      ctx.save(); ctx.globalAlpha = clamp(lt * 3); ctx.fillStyle = P.ink; ctx.fillRect(470, 1250 - 125, 140, 125); ctx.restore();
      C.glow(540, 1210, 150, P.amber, 0.55 + 0.1 * Math.sin(lt * 13)); ctx.fillStyle = rgba(P.amber, 0.6 + 0.15 * Math.sin(lt * 17)); ctx.fillRect(480, 1180, 120, 70);
      palm(120, 1300, 520, 0.1, lt, 3, 0.8, 1); palm(980, 1300, 480, -0.12, lt, 4, 0.8, 1);
      C.shape(C.rectPts(-300, 1250, W + 600, 900), 1, { col: rgba(P.cyanW, 0.7), halo: 0.2 });
      C.rinse(1 + seg(lt, 0, 0.55), 'right');
    } });
  cue(t2, 'bubbles', { gain: 0.6 }); cue(tVad, 'pop', { gain: 0.5 });

  add({ id: 'a9_serve', at: tFed, cam: [640, 1050], zoom: 0.08,
    note: 'a queue of hungry with bowls shuffles toward the pot on the fire; the robed figure ladles (arm); FED THE HUNGRY',
    draw: (lt) => {
      C.paper(lt + 9, { tone: 'blue' });
      C.fire(700, 1290, 0.55, lt); C.pot(700, 1240, 0.65, { lt });
      C.crowd(-60 + lt * 50, 560 + lt * 30, 1300, 6, lt, { s: 0.8, walk: true });
      C.figure(890, 1300, 1.15, { kind: 'robed', dir: -1, arm: 0.45 + 0.25 * Math.sin(lt * 5) });
      C.tag('FED THE HUNGRY', 540, 330, 60, { s: C.pop(lt, tHungry - tFed), rot: -0.03 });
      C.vignette(0.45);
    } });
  cue(tHungry, 'pop', { gain: 0.6 }); cue(tFed + 0.5, 'plop', { gain: 0.4 }); cue(tFed + 0.5, 'sizzle', { gain: 0.25 });

  add({ id: 'a10_devotees', at: tDev, cam: [540, 1100], zoom: 0.09,
    note: 'pale-cyan followers in a row, lit by a warm glow from below; DEVOTEES SAY stamp',
    draw: (lt) => {
      C.paper(lt + 10, { tone: 'blue' });
      C.glow(540, 1500, 700, P.amber, 0.22 + 0.04 * Math.sin(lt * 9));
      C.crowd(110, 970, 1320, 7, lt, { kind: 'follower', s: 1.0, p: 0.45 + 0.55 * seg(lt, 0, 0.5) });
      C.tag('DEVOTEES SAY', 540, 380, 66, { s: C.pop(lt, 0.1), rot: 0.03 });
      embers(540, 1500, lt, 14, 900, 700, 0.6);
    } });
  cue(tDev + 0.1, 'pop', { gain: 0.6 });

  add({ id: 'a11_kitchen', at: tKitchen, cam: [540, 1050], zoom: 0.1,
    note: 'the kitchen: big amber hearth fire with the white pot on it, steam and embers',
    draw: (lt) => {
      C.paper(lt + 11, { tone: 'deep' });
      C.fire(540, 1340, 1.9, lt); C.pot(540, 1120, 1.25, { lt });
      wisps(540, 900, lt, 3, 0.3, 18, 420);
      embers(540, 1250, lt, 20, 500, 900);
      C.vignette(0.5);
    } });
  cue(tFire, 'sizzle', { gain: 0.8 }); cue(tKitchen, 'whoosh', { gain: 0.4 });

  add({ id: 'a12_1867', at: t1867, cam: [540, 800], zoom: 0.08,
    note: '1867 exposes big over the low fire; small DEVOTEES SAY reminder',
    draw: (lt) => {
      C.paper(lt + 12, { tone: 'deep' });
      C.fire(540, 1390, 1.3, lt);
      embers(540, 1300, lt, 24, 600, 1000);
      C.tag('DEVOTEES SAY', 540, 260, 34, { s: C.pop(lt, 0.05), bg: P.cyanW });
      C.title('1867', 540, 600, 260, { p: seg(lt, -0.2, 0.5) });
      C.sunFlash(lt, 0, 0.35);
    } });
  cue(t1867, 'thud', { gain: 0.6 }); cue(t1867, 'sparkle', { gain: 0.4 });

  add({ id: 'a13_burns', at: tStill, cam: [540, 1150], zoom: 0.12,
    note: 'close on the flames, ember rush; STILL BURNS?; fades to night at the end',
    draw: (lt, d) => {
      C.paper(lt + 13, { tone: 'deep', edge: false });
      C.fire(540, 1450, 2.4, lt);
      embers(540, 1250, lt, 40, 800, 1100);
      C.bloom(540, 1100, 500, 0.15);
      C.tag('STILL BURNS?', 540, 380, 74, { s: C.pop(lt, 0.08), rot: -0.04 });
      ctx.save(); ctx.globalAlpha = seg(lt, d - 0.35, d); ctx.fillStyle = P.ink; ctx.fillRect(-300, -300, W + 600, 2600); ctx.restore();
    } });
  cue(tStill, 'sizzle', { gain: 0.6 }); cue(tBurns, 'heartbeat', { gain: 0.5 });

  // ---------- line 3: 30 Jan 1874, Mettukuppam, the small room ----------
  add({ id: 'a14_night', at: t3, cam: [540, 800], zoom: 0.08,
    note: 'blue night print: crescent moon develops, stars twinkle, palms on the horizon; 30 JAN exposes',
    draw: (lt) => {
      C.paper(lt + 14, { tone: 'deep' });
      stars(lt, 80, 1200);
      C.expose(moonPts(780, 420, 110), seg(lt, 0, 0.8), { halo: 0.9 }); C.glow(780, 420, 320, P.cyanW, 0.18);
      palm(140, 1420, 520, 0.1, lt, 5, 0.6); palm(930, 1440, 600, -0.14, lt, 6, 0.6); hut(560, 1430, 1.1, 0.6);
      C.shape(C.rectPts(-300, 1430, W + 600, 900), 0.5, { col: rgba(P.cyan, 0.6), halo: 0.1 });
      C.title('30 JAN', 540, 860, 190, { p: seg(lt, tThirt - t3 - 0.05, tThirt - t3 + 0.9) });
    } });
  cue(t3, 'rumble', { gain: 0.5 }); cue(tThirt, 'swell', { gain: 0.5 });

  add({ id: 'a15_1874', at: tE74, cam: [540, 800], zoom: 0.08,
    note: '1874 exposes huge with a sun flash; 30 JAN 1874 stamp',
    draw: (lt) => {
      C.paper(lt + 15, { tone: 'deep' });
      stars(lt + 3, 60, 1300, 0.8);
      C.expose(moonPts(860, 260, 70), 1, { halo: 0.6 });
      C.title('1874', 540, 760, 300, { p: seg(lt, -0.2, 0.6) });
      C.tag('30 JAN 1874', 540, 1040, 60, { s: C.pop(lt, 0.7), rot: -0.03 });
      C.sunFlash(lt, 0.05, 0.45);
    } });
  cue(tE74 + 0.05, 'thud', { gain: 0.8 }); cue(tE74 + 0.7, 'pop', { gain: 0.5 });

  add({ id: 'a16_mettukuppam', at: tMett, cam: [540, 1100], zoom: 0.09,
    note: 'METTUKUPPAM: a small white building at night, its door shut with an amber line; small followers wait',
    draw: (lt) => {
      C.paper(lt + 16, { tone: 'deep' });
      stars(lt + 6, 50, 700, 0.8);
      C.title('METTUKUPPAM', 540, 360, 96, { p: seg(lt, 0.05, 0.6) });
      C.expose([[170, 1300], [170, 770], [540, 640], [910, 770], [910, 1300]], seg(lt, 0, 0.45), { col: rgba(P.cyanW, 0.92) });
      C.door(540, 1300, 0.66, { open: 0, light: 0.8 + 0.2 * Math.sin(lt * 14) });
      C.shape(C.rectPts(-300, 1300, W + 600, 900), 0.6, { col: rgba(P.cyan, 0.5), halo: 0.1 });
      C.crowd(80, 300, 1420, 3, lt, { kind: 'follower', s: 0.55 }); C.crowd(790, 1010, 1420, 3, lt, { kind: 'follower', s: 0.55, dir: -1 });
      C.vignette(0.5);
    } });
  cue(tMett, 'chisel', { gain: 0.5 });

  add({ id: 'a17_threshold', at: tWalk, cam: [540, 1050], zoom: 0.14,
    note: 'a small room draws in; the robed figure walks away from us to the open door in the back wall and stops on the threshold',
    draw: (lt, d) => {
      C.paper(lt + 17, { tone: 'deep', edge: false });
      C.room(540, 900, 1040, 1500, seg(lt, 0, 0.7));
      C.door(540, 1228, 0.62, { open: 0.78 + 0.08 * eo(seg(lt, 0, 1.2)) });
      const u = eio(seg(lt, 0, d - 0.2));
      C.figure(540, lerp(1470, 1236, u), lerp(1.4, 0.9, u), { kind: 'robed', walk: lt * 0.9, p: seg(lt, 0, 0.3) * 0.5 + 0.5 });
      C.lightLeak(lt, 0.25);
      C.vignette(0.55);
    } });
  cue(tWalk, 'heartbeat', { gain: 0.5 }); cue(tSmall + 0.4, 'thud', { gain: 0.5 }); cue(t4 - 0.3, 'heartbeat', { gain: 0.6 });
}
