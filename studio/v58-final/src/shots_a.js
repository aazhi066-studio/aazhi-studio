// v58 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #26 Perambalur: Valikandapuram, July 1751, the fort that would not choose.
// Episode device: THE TWO FIRES (warm red-orange British camp fire LEFT, cold white-blue French camp fire RIGHT, the dark fort between).
// a1-run       0.00              grey-pink dawn smoke, ground-level camera: a red-coat line breaks and runs TOWARD camera away from
//                                the small fort on its hillock, tricorns fly off, dust; white-blue cannon flash on the rampart +
//                                crimson burst + shake at 0.05 (already moving at frame 0).
// a1b-tricorn  Wd(army,0)-0.1    extreme close in red dust: a black tricorn tumbles in and lands, dust puff, a boot steps past.
// a2-fort      Wd(run,0)-0.05    slow push-in on the fort on its hillock at grey dawn, smoke over the ramparts, tower window cold blue
//                                (WHY DID THEY RUN?).
// a3-mini      L(1)-0.5          drawMini ep 26 over a Perambalur travel poster (red earth, palmyras, granite hills) + STOP 26 / 38.
// a4-zoom      Wd(Stop,1)+0.3    drawZoom ep 26.
// a5-place     L(2)              hot afternoon wide: the fort on its hillock mid-distance, palmyras, a dust road (VALIKANDAPURAM, JULY 1751).
// a6-twoarmies L(3)              high wide at sunset: fort centre, red column from the left + red-orange fire, white column from the
//                                right + blue-white fire, both halt the same distance away (TWO ARMIES, ONE SMALL FORT).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   fortHill(x, y, s, lt, o)   THE VALIKANDAPURAM FORT on a low granite hillock. x = centre, y = ground line, ~760*s wide,
//       ~520*s tall to the tower top. o.window 0..1 tower window light (cold blue-white), o.gateGlow 0..1 cold glow in the gateway
//       (spills onto the path), o.gateOpen 0..1 timber doors swing open, o.smoke 0..1 smoke drifting over the ramparts,
//       o.night bool (dark night colours), o.tint [hex, k] colour wash, o.dusk 0..1 (violet-rose tint), o.flash 0..1 warm hit light. Gate centre = (x, y - 170*s).
//       Rampart top (walk) of the lower tier at y - 290*s (parapet top), x within +-240*s; low upper terrace top at y - 370*s, x within
//       +-175*s; round watch-tower x - 58*s, top y - 476*s, window at (x - 58*s, y - 410*s). Round drum bastions at x +-262*s, top y - 324*s.
//   redcoat(x, y, s, lt, o)    faceless British/Company soldier, y = feet, ~300*s tall incl. tricorn, faces +x (o.flip faces -x).
//       o.pose 'stand' | 'march' | 'run' | 'aim' | 'fall' (stumbling, never lying), o.front (front view: runs toward camera),
//       o.officer (gold sash + sword held low, no musket: Gingens), o.clive (bare head, dark hair, no tricorn, no musket),
//       o.hat false (tricorn knocked off), o.gun false (no musket), o.phase step offset (s), o.shade 0..1 darken, o.a alpha.
//   whitecoat(x, y, s, lt, o)  faceless French soldier, same API (white-grey coat, blue cuffs + collar).
//   trooper(x, y, s, lt, o)    faceless Indian soldier in plain earth colours + simple turban, same API (o.col coat, o.spear).
//   campFire(x, y, s, lt, o)   flat gouache camp fire, y = ground, ~150*s wide, flames ~190*s tall. o.side 'red' | 'blue',
//       o.out 0..1 (dies to a smoking dark heap), o.glow (default 1) ground glow multiplier.
//   plain1751(lt, o)           full-frame Perambalur plain: P.bg banded sky, far haze ridge, grey-violet granite boulder hills,
//       red-ochre earth, gold grass strips, palmyra palms, thorn scrub. o.sky [bands] (day default), o.y horizon (1150),
//       o.sun [x,y,r] | null, o.sunCol, o.night bool (night sky with stars, dark plain), o.pan px parallax, o.palms (default true),
//       o.road bool (pale dust road from the bottom to the horizon centre), o.tint [hex, k] optional land tint (dusk/dawn).
//   palmyra(x, y, s, lt, col)  straight-trunk fan palm (~420*s tall).   scrub(x, y, s, col)  thorn scrub clump.
//   puff(x, y, r, col, a)      flat smoke ball.     a1Run(lt) the a1 hook scene (full frame incl. vignette; add P.grain(); P.border()).
//       a1Run is continuous for lt in [-2, 1.5]: run a1Run(lt - k) to land exactly on frame 0 (lt = 0); the cannon flash / burst /
//       shake only fire around lt 0.05.
//   A                          colour code object (ART.md hexes).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const A = {
  red: '#B2322A', redDk: '#86241F', belt: '#F2EDE2', gold: '#D9A441', white: '#E6E1D4', whiteDk: '#BDB6A6', blue: '#2F4A7A',
  hat: '#1C1A22', skin: '#D8B08C', skinDk: '#B48E6C', hair: '#2E2420', breech: '#3A3440', breechW: '#D3CCBC', gaiter: '#1E1C22',
  musket: '#4A3226', barrel: '#2A2628', blade: '#C9CCD2',
  earthCoat: '#9A7350', earthCoat2: '#7E6A4E', turban: '#E9DFC8', dhoti: '#D8CDB4', skinIn: '#7A5238',
  governor: '#2E2A52', govTurban: '#EFE6CF',
  fireR: '#E2572B', fireRm: '#F39A45', fireRc: '#FFE0A0', fireB: '#BFD3F0', fireBo: '#86A8DA', fireBc: '#F4F8FF',
  earth: '#B4643A', earthDk: '#97502E', road: '#D9B27A', grass: '#D6B45A', grassDk: '#B89640', granite: '#7E7690', graniteHi: '#9A93AA',
  graniteDk: '#665F78', haze: '#B7AFC2', palmyra: '#3B3A2E', scrub: '#5E6B3A', scrubDk: '#4A5530',
  day1: '#F4D9A0', day2: '#EFC27A', dusk1: '#6A4E7A', dusk2: '#B8607A', dusk3: '#E89A6A', night: '#1C1E33', dawn1: '#C9B8C2', dawn2: '#8C8A92',
  wall: '#9A8470', wallSh: '#6E5C4E', wallHi: '#B39D86', door: '#3A2A20', doorDk: '#271B14', smoke: '#B9B4B8', smokeDk: '#8F8A90',
};
const mix = P.mix;
const DAYSKY = ['#F6E6BC', A.day1, '#F2CF8E', A.day2];
const DAWNSKY = ['#9C97A2', '#B4A8B4', A.dawn1, '#D8C6C4'];
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function puff(x, y, r, col = A.smoke, a = 0.85) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (const [ox, oy, k] of [[0, 0, 1], [-0.75, 0.25, 0.7], [0.8, 0.2, 0.75], [0.2, -0.45, 0.7]]) { ctx.moveTo(x + ox * r + k * r, y + oy * r); ctx.arc(x + ox * r, y + oy * r, k * r, 0, TAU); }
  ctx.fill(); ctx.restore();
}

// ======================================================================= LANDSCAPE
export function palmyra(x, y, s = 1, lt = 0, col = A.palmyra) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(lt * 1.1 + x * 0.013) * 0.04;
  poly([[-13, 0], [13, 0], [8, -400], [-8, -400]], col);
  ctx.translate(0, -400); ctx.rotate(sw);
  // dead hanging fronds (skirt)
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; ctx.save(); ctx.rotate(a); poly([[-6, 0], [6, 0], [16, 70], [-10, 64]], mix(col, '#6E5A3A', 0.35)); ctx.restore(); }
  // fan crown: round fans on short stalks
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9 + Math.sin(lt * 1.4 + i) * 0.03, r = 70 + (i % 2) * 14;
    const fx = Math.cos(a) * r, fy = Math.sin(a) * r * 0.8;
    stroke([[0, 0], [fx * 0.6, fy * 0.6]], col, 6);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx * 0.55, fy * 0.55);
    for (let k = 0; k <= 8; k++) { const b = a - 0.9 + (k / 8) * 1.8, rr = k % 2 ? 58 : 66; ctx.lineTo(fx * 0.55 + Math.cos(b) * rr, fy * 0.55 + Math.sin(b) * rr); }
    ctx.closePath(); ctx.fill();
  }
  circ(0, 0, 20, col);
  ctx.restore();
}
export function scrub(x, y, s = 1, col = A.scrub) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[-30, 0], [-60, -50]], mix(col, '#000', 0.3), 5); stroke([[20, 0], [60, -46]], mix(col, '#000', 0.3), 5);
  ell(-40, -38, 52, 30, col); ell(30, -42, 58, 34, col); ell(-2, -62, 50, 32, mix(col, '#FFF', 0.08));
  ell(0, -6, 80, 12, mix(col, '#000', 0.25));
  ctx.restore();
}
function boulders(cx, base, w, h, seed, col, hi) {
  // a pile of rounded granite domes
  const n = 5;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, bx = cx + (u - 0.5) * w * 0.9 + (rnd(seed + i) - 0.5) * w * 0.12;
    const bh = h * (0.45 + 0.55 * Math.sin(u * Math.PI)) * (0.75 + 0.3 * rnd(seed + i * 3.3)), bw = w * (0.22 + 0.1 * rnd(seed + i * 1.7));
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(bx, base, bw, bh, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.ellipse(bx - bw * 0.2, base - bh * 0.55, bw * 0.45, bh * 0.28, -0.3, 0, TAU); ctx.fill();
  }
}
export function plain1751(lt = 0, o = {}) {
  const y = o.y ?? 1150, night = !!o.night, pan = o.pan || 0;
  const tint = o.tint || null;
  const nc = (c) => { let v = c; if (tint) v = mix(v, tint[0], tint[1]); if (night) v = mix(v, A.night, 0.72); return v; };
  if (night) {
    P.bg(lt, { bands: ['#121427', A.night, '#24264A', '#2E2F52'], sun: null, horizon: y });
    for (let i = 0; i < 90; i++) {
      const sx = rnd(i * 1.3) * W, sy = 120 + rnd(i * 2.9 + 5) * (y - 260), a = 0.35 + 0.35 * Math.sin(lt * 2.4 + i * 1.7);
      ctx.fillStyle = `rgba(246,240,220,${a})`; ctx.fillRect(sx, sy, i % 7 ? 3 : 5, i % 7 ? 3 : 5);
    }
  } else {
    P.bg(lt, { bands: o.sky || DAYSKY, sun: o.sun === undefined ? [780, y - 520, 120] : o.sun, sunCol: o.sunCol || '#FBEBC4', horizon: y });
  }
  // far haze ridge
  ctx.save(); ctx.translate(-pan * 0.15, 0);
  ctx.fillStyle = nc(A.haze); ctx.beginPath(); ctx.moveTo(-300, y + 10);
  for (let x = -300; x <= W + 400; x += 30) ctx.lineTo(x, y - 60 - 40 * Math.sin(x * 0.004 + 1.3) - 22 * Math.sin(x * 0.011));
  ctx.lineTo(W + 400, y + 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  // granite boulder hills
  ctx.save(); ctx.translate(-pan * 0.3, 0);
  boulders(120, y + 6, 420, 170, 3, nc(A.granite), nc(A.graniteHi));
  boulders(960, y + 6, 380, 210, 11, nc(A.granite), nc(A.graniteHi));
  boulders(560, y + 8, 260, 90, 21, nc(mix(A.granite, A.haze, 0.35)), nc(A.graniteHi));
  ctx.restore();
  // red-ochre earth
  rect(-300, y, W + 600, H + 300 - y, nc(A.earth));
  ctx.save(); ctx.translate(-pan * 0.6, 0);
  for (let i = 0; i < 9; i++) {
    const gy = y + 30 + i * i * 14 + 10, gx = rnd(i * 4.1) * W - 200;
    ctx.fillStyle = nc(i % 2 ? A.grass : A.grassDk); ctx.beginPath(); ctx.ellipse(gx, gy, 220 + i * 40, 8 + i * 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = nc(A.earthDk); ctx.beginPath(); ctx.ellipse(W - gx, gy + 20 + i * 6, 120 + i * 30, 5 + i * 2, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
  if (o.road) {
    ctx.fillStyle = nc(A.road); ctx.beginPath(); ctx.moveTo(540 - pan * 0.3 - 10, y + 4); ctx.lineTo(540 - pan * 0.3 + 10, y + 4);
    ctx.quadraticCurveTo(700, y + 240, 900, H + 300); ctx.lineTo(380, H + 300); ctx.quadraticCurveTo(560, y + 240, 540 - pan * 0.3 - 10, y + 4); ctx.closePath(); ctx.fill();
  }
  if (o.palms ?? true) {
    ctx.save(); ctx.translate(-pan * 0.5, 0);
    for (const [px, sc] of [[60, 0.5], [130, 0.42], [330, 0.3], [770, 0.34], [870, 0.46], [1010, 0.55]]) palmyra(px, y + 20, sc, lt, nc(A.palmyra));
    for (const [sx, sc] of [[240, 0.5], [680, 0.45], [980, 0.6]]) scrub(sx, y + 30, sc, nc(A.scrub));
    ctx.restore();
  }
}

// ======================================================================= THE FORT ON ITS HILLOCK
export function fortHill(x, y, s = 1, lt = 0, o = {}) {
  const night = !!o.night, dusk = clamp(o.dusk ?? 0), fl = clamp(o.flash ?? 0);
  const tn = o.tint || null;
  const nc = (c) => { let v = c; if (tn) v = mix(v, tn[0], tn[1]); if (dusk > 0) v = mix(v, '#6A4E7A', dusk * 0.45); if (night) v = mix(v, A.night, 0.62); if (fl > 0) v = mix(v, '#FFD9A0', fl * 0.35); return v; };
  const wall = nc(A.wall), sh = nc(A.wallSh), hi = nc(A.wallHi), rock = nc(A.granite), rockHi = nc(A.graniteHi), rockDk = nc(A.graniteDk);
  const win = clamp(o.window ?? 0), gg = clamp(o.gateGlow ?? 0), go = clamp(o.gateOpen ?? 0), smk = clamp(o.smoke ?? 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // ---- hillock
  poly([[-400, 4], [-350, -40], [-300, -92], [-240, -132], [-160, -160], [0, -172], [170, -162], [262, -126], [326, -70], [396, 4]], rock);
  poly([[90, -166], [170, -162], [262, -126], [326, -70], [396, 4], [150, 4], [190, -60]], rockDk);
  boulders(-300, 6, 200, 70, 7, rockHi, mix(rockHi, '#FFFFFF', 0.12));
  boulders(330, 6, 150, 56, 9, rock, rockHi);
  ell(-120, -110, 60, 22, rockHi); ell(60, -70, 80, 26, rockHi, 0.1);
  // path from the gate down the hill
  const road = nc(A.road);
  stroke([[0, -170], [-40, -140], [70, -96], [-30, -50], [40, 4]], road, 16);
  // ---- Carnatic granite + brick: plain brick parapets with low rounded merlons, round drum bastions, a round watch-tower
  const brick = nc('#9C5A3C'), brickSh = nc('#74412C');
  const parapet = (x0, x1, top, h = 22) => {
    rect(x0, top - h, x1 - x0, h, brick); rect(x0 + (x1 - x0) * 0.72, top - h, (x1 - x0) * 0.28, h, brickSh);
    ctx.fillStyle = brick; ctx.beginPath();
    for (let i = x0 + 4; i < x1 - 14; i += 26) { ctx.moveTo(i, top - h + 1); ctx.arc(i + 8, top - h + 1, 8, Math.PI, 0); }
    ctx.fill();
    for (let i = x0 + 20; i < x1 - 10; i += 52) rect(i, top - h + 7, 4, 9, nc('#2A1E1A'));
  };
  const drum = (cx, base, top, r, bat = 8) => {
    poly([[cx - r - bat, base], [cx + r + bat, base], [cx + r, top], [cx - r, top]], wall);
    poly([[cx + r * 0.35, base], [cx + r + bat, base], [cx + r, top], [cx + r * 0.3, top]], sh);
    ctx.save(); ctx.globalAlpha *= 0.3; ctx.strokeStyle = sh; ctx.lineWidth = 3;
    for (let k = 1; k < 4; k++) { const yy = lerp(top, base, k / 4); ctx.beginPath(); ctx.ellipse(cx, yy - 6, r + bat * k / 4, 8, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    ctx.restore();
    parapet(cx - r - 4, cx + r + 4, top, 24);
  };
  // upper terrace (low, behind)
  poly([[-185, -280], [185, -280], [175, -348], [-175, -348]], wall);
  poly([[70, -280], [185, -280], [175, -348], [70, -348]], sh);
  parapet(-178, 178, -348, 20);
  // round watch-tower with ONE window
  drum(-58, -360, -452, 42, 5);
  const wx = -58, wy = -410;
  if (win > 0) glow(wx, wy, 120 * (0.85 + 0.15 * win), '191,211,240', 0.55 * win);
  const wcol = mix(night ? '#0E0C14' : '#231C22', '#EAF2FF', win);
  ctx.fillStyle = wcol; ctx.beginPath(); ctx.moveTo(wx - 12, wy + 20); ctx.lineTo(wx - 12, wy - 6); ctx.arc(wx, wy - 6, 12, Math.PI, 0); ctx.lineTo(wx + 12, wy + 20); ctx.closePath(); ctx.fill();
  // ---- lower tier (front)
  poly([[-262, -166], [262, -166], [246, -270], [-246, -270]], wall);
  poly([[120, -166], [262, -166], [246, -270], [120, -270]], sh);
  parapet(-248, 248, -270, 20);
  rect(-262, -176, 524, 12, sh);
  ctx.save(); ctx.globalAlpha *= 0.25; for (let k = 0; k < 4; k++) rect(-250, -190 - k * 20, 500, 3, sh); ctx.restore();
  // round drum bastions
  for (const bx of [-262, 262]) drum(bx, -166, -300, 60, 10);
  // rocky footing over the wall base (the fort grows out of the hill)
  ctx.fillStyle = rock; ctx.beginPath(); ctx.moveTo(-300, -120);
  for (let i = 0; i <= 20; i++) { const u = i / 20, xx = lerp(-290, 290, u), cen = Math.abs(xx) < 56; ctx.lineTo(xx, cen ? -150 : -158 - 16 * rnd(i * 2.1 + 4) + Math.pow(Math.abs(xx) / 290, 4) * 40); }
  ctx.lineTo(300, -120); ctx.closePath(); ctx.fill();
  ell(-190, -146, 44, 12, rockHi); ell(150, -142, 30, 9, rockHi, 0.1);
  // ---- gateway (dark arch, heavy timber doors)
  const gx = 0, gb = -168, gw = 76, gh = 104, r = gw / 2;
  const arch = () => { ctx.beginPath(); ctx.moveTo(gx - r, gb); ctx.lineTo(gx - r, gb - gh + r); ctx.arc(gx, gb - gh + r, r, Math.PI, 0); ctx.lineTo(gx + r, gb); ctx.closePath(); };
  rect(gx - r - 14, gb - gh - 16, gw + 28, gh + 16, sh);
  ctx.fillStyle = mix(night ? '#0B0A10' : '#1A1418', '#E8F0FF', gg * 0.9); arch(); ctx.fill();
  ctx.save(); arch(); ctx.clip();
  if (gg > 0) glow(gx, gb - 30, 110, '255,255,255', 0.6 * gg);
  const leaf = r * (1 - go * 0.82), door = nc(A.door), doorDk = nc(A.doorDk);
  rect(gx - r, gb - gh, leaf, gh, door); rect(gx + r - leaf, gb - gh, leaf, gh, door);
  for (let k = 1; k < 3; k++) { rect(gx - r + leaf * k / 3 - 1.5, gb - gh, 3, gh, doorDk); rect(gx + r - leaf * k / 3 - 1.5, gb - gh, 3, gh, doorDk); }
  rect(gx - r, gb - 40, leaf, 6, doorDk); rect(gx + r - leaf, gb - 40, leaf, 6, doorDk);
  ctx.restore();
  if (gg > 0) {
    // cold light spilling out down the path
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(0, gb, 0, 0); g.addColorStop(0, `rgba(191,211,240,${0.75 * gg})`); g.addColorStop(1, 'rgba(191,211,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(gx - r * go, gb); ctx.lineTo(gx + r * go + 4, gb); ctx.lineTo(gx + 170, 0); ctx.lineTo(gx - 150, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(gx, gb - 40, 190, '191,211,240', 0.35 * gg);
  }
  // ---- smoke drifting over the ramparts
  if (smk > 0) {
    for (let i = 0; i < 7; i++) {
      const sp = 22 + rnd(i * 2.3) * 18, px = ((rnd(i * 5.1) * 900 + lt * sp) % 900) - 450, py = -300 - rnd(i * 3.7) * 160 - Math.sin(lt * 0.4 + i) * 8;
      const fade = Math.sin(clamp((px + 450) / 900) * Math.PI);
      puff(px, py, 46 + rnd(i * 1.9) * 34, nc(i % 2 ? A.smoke : A.smokeDk), 0.7 * smk * fade);
    }
  }
  ctx.restore();
}

// ======================================================================= SOLDIERS (faceless)
const dir = (a, l) => [Math.sin(a) * l, Math.cos(a) * l];
function limb(x0, y0, a1, l1, a2, l2, col, w) {
  const [dx1, dy1] = dir(a1, l1), x1 = x0 + dx1, y1 = y0 + dy1, [dx2, dy2] = dir(a2, l2), x2 = x1 + dx2, y2 = y1 + dy2;
  stroke([[x0, y0], [x1, y1], [x2, y2]], col, w); return [x2, y2, x1, y1];
}
function hatSide(hx, hy, col) {
  poly([[hx - 40, hy - 18], [hx - 30, hy - 34], [hx - 6, hy - 44], [hx + 22, hy - 40], [hx + 42, hy - 22], [hx + 18, hy - 26], [hx - 12, hy - 26]], col);
}
function hatFront(hx, hy, col) {
  // front-cocked tricorn seen from the front: the front corner dips down over the brow toward the viewer
  poly([[hx - 54, hy - 22], [hx - 30, hy - 46], [hx, hy - 52], [hx + 30, hy - 46], [hx + 54, hy - 22], [hx + 14, hy - 16], [hx, hy - 4], [hx - 14, hy - 16]], col);
  stroke([[hx - 54, hy - 22], [hx - 14, hy - 16], [hx, hy - 4], [hx + 14, hy - 16], [hx + 54, hy - 22]], '#D9D2C0', 4);
}
export function tricornHat(x, y, s = 1, rot = 0, col = A.hat) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // crown dome behind, three-cornered upturned brim in front with a pale braid edge
  ell(0, -22, 36, 26, mix(col, '#FFFFFF', 0.1));
  poly([[-74, 6], [-50, -30], [0, -46], [50, -30], [74, 6], [0, -8]], col);
  stroke([[-74, 6], [0, -8], [74, 6]], '#D9D2C0', 5);
  ctx.restore();
}
const side = (K) => (K.coat === A.white ? 'white' : 'other');
function kitOf(side, o) {
  if (side === 'red') return { coat: A.red, coatDk: A.redDk, cuff: A.redDk, collar: A.redDk, belts: A.belt, legs: A.breech, skin: A.skin, hat: 'tricorn' };
  if (side === 'white') return { coat: A.white, coatDk: A.whiteDk, cuff: A.blue, collar: A.blue, belts: null, legs: A.breechW, skin: A.skin, hat: 'tricorn' };
  const c = o.col || A.earthCoat; return { coat: c, coatDk: mix(c, '#000000', 0.25), cuff: mix(c, '#000000', 0.25), collar: null, belts: null, legs: A.dhoti, skin: A.skinIn, hat: 'turban' };
}
function soldier(side, x, y, s, lt, o) {
  const K = kitOf(side, o), sh = clamp(o.shade ?? 0);
  const c = (h) => (sh > 0 ? mix(h, '#15131C', sh * 0.75) : h);
  const coat = c(K.coat), coatDk = c(K.coatDk), cuff = c(K.cuff), legs = c(K.legs), legsDk = c(mix(K.legs, '#000000', 0.25)), gaiter = c(A.gaiter), skin = c(K.skin), hatCol = c(A.hat);
  const pose = o.pose || 'stand', front = !!o.front, officer = !!o.officer, clive = !!o.clive;
  const gun = o.gun ?? !(officer || clive), showHat = (o.hat ?? true) && !clive;
  const t = lt + (o.phase || 0);
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (front) { soldierFront(K, { coat, coatDk, cuff, legs, legsDk, gaiter, skin, hatCol, c }, pose, t, o, gun, showHat, officer, clive); ctx.restore(); return; }
  // ---- pose table (angles from straight down, + = forward)
  let lean = 0, bob = 0, L1 = [0, 0], L2 = [0, 0], A1 = [0.08, -0.05], A2 = [-0.05, -0.1], gunMode = 'shoulder';
  if (pose === 'march') {
    const p = Math.sin(t * 6.4); L1 = [0.32 * p, 0.32 * p - Math.max(0, -p) * 0.5]; L2 = [-0.32 * p, -0.32 * p - Math.max(0, p) * 0.5];
    A1 = [0.1, -0.1]; A2 = [-0.25 * p, -0.25 * p + 0.3]; bob = Math.abs(p) * 4;
  } else if (pose === 'run') {
    const p = Math.sin(t * 9.5); lean = 0.28; L1 = [0.75 * p + 0.1, 0.75 * p - 0.9 - 0.4 * Math.max(0, -p)]; L2 = [-0.75 * p + 0.1, -0.75 * p - 0.9 - 0.4 * Math.max(0, p)];
    A1 = [-0.8 * p + 0.3, -0.8 * p + 1.6]; A2 = [0.8 * p + 0.3, 0.8 * p + 1.6]; bob = Math.abs(p) * 12 - 6; gunMode = 'carry';
  } else if (pose === 'aim') {
    L1 = [0.3, 0.2]; L2 = [-0.28, -0.2]; A1 = [2.0, 1.75]; A2 = [1.7, 2.6]; gunMode = 'aim'; lean = 0.08;
  } else if (pose === 'fall') {
    const p = Math.sin(t * 3.2); lean = 0.55 + 0.08 * p; L1 = [0.7, 0.1]; L2 = [-0.7, -1.6]; A1 = [2.6 + 0.2 * p, 2.9]; A2 = [-2.3 - 0.2 * p, -2.6]; gunMode = 'drop'; bob = -10;
  }
  if (officer) { A1 = pose === 'run' ? A1 : pose === 'march' ? [0.3, 0.6] : [0.45, 0.75]; }
  const hip = [0, -128 - bob];
  // rotate torso around the hip: forward lean tips the top toward +x
  const rp = (px, py) => [hip[0] + px * Math.cos(lean) - py * Math.sin(lean), hip[1] + px * Math.sin(lean) + py * Math.cos(lean)];
  const shoulder = rp(4, -104), neck = rp(4, -118), head = rp(6, -142);
  // back leg + back arm
  const lw = 22;
  const bl = limb(hip[0] - 4, hip[1], L2[0], 64, L2[1], 62, legsDk, lw); stroke([[bl[0] - 2, bl[1]], [bl[2] + (bl[0] - bl[2]) * 0.4, bl[3] + (bl[1] - bl[3]) * 0.4]], c(mix(A.gaiter, '#000', 0.2)), lw + 1); stroke([[bl[0] - 6, bl[1]], [bl[0] + 18, bl[1]]], gaiter, 14);
  const ba = limb(shoulder[0] - 6, shoulder[1] + 6, A2[0] + lean, 50, A2[1] + lean, 46, coatDk, 18); circ(ba[0], ba[1], 8, skin);
  // musket on the back side (shoulder carry)
  if (gun && gunMode === 'shoulder') stroke([[shoulder[0] + 18, shoulder[1] + 74], [shoulder[0] + 4, shoulder[1] - 86]], c(A.musket), 8);
  // torso: coat with flared skirts
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean);
  poly([[-26, -110], [30, -110], [34, -6], [44, 34], [-40, 34], [-30, -6]], coat);
  poly([[-30, -6], [-40, 34], [-16, 34], [-12, -6]], coatDk);
  if (K.collar) rect(-18, -114, 40, 10, c(K.collar));
  if (K.belts) { stroke([[-22, -104], [26, -10]], c(K.belts), 7); stroke([[26, -104], [-22, -10]], c(K.belts), 7); }
  if (side === 'white') rect(-28, -30, 60, 6, c(A.blue));
  if (officer) { stroke([[-20, -106], [28, -20]], c(A.gold), 13); ell(28, -18, 10, 13, c(A.gold)); }
  ctx.restore();
  // front leg
  const fl = limb(hip[0] + 4, hip[1], L1[0], 64, L1[1], 62, legs, lw);
  stroke([[fl[0], fl[1]], [fl[2] + (fl[0] - fl[2]) * 0.45, fl[3] + (fl[1] - fl[3]) * 0.45]], gaiter, lw + 1); stroke([[fl[0] - 4, fl[1]], [fl[0] + 22, fl[1]]], gaiter, 14);
  // head (faceless) + hat
  circ(head[0], head[1], 24, skin);
  if (clive) { ctx.fillStyle = c(A.hair); ctx.beginPath(); ctx.arc(head[0], head[1], 26, Math.PI * 0.82, Math.PI * 2.05); ctx.lineTo(head[0] - 4, head[1] - 4); ctx.closePath(); ctx.fill(); ell(head[0] - 20, head[1] + 4, 9, 14, c(A.hair)); }
  else if (K.hat === 'turban') { ell(head[0], head[1] - 14, 30, 17, c(o.turban || A.turban)); }
  else if (showHat) hatSide(head[0], head[1], hatCol);
  // front arm + weapon
  const fa = limb(shoulder[0] + 4, shoulder[1] + 4, A1[0] + lean, 50, A1[1] + lean, 46, coat, 18);
  stroke([[fa[2] + (fa[0] - fa[2]) * 0.7, fa[3] + (fa[1] - fa[3]) * 0.7], [fa[0], fa[1]]], cuff, 19);
  circ(fa[0], fa[1], 9, skin);
  if (gun) {
    if (gunMode === 'aim') { const ang = A1[1] + lean; const [ux, uy] = dir(ang, 1); stroke([[fa[0] - ux * 70, fa[1] - uy * 70 + 6], [fa[0] + ux * 110, fa[1] + uy * 110]], c(A.musket), 9); stroke([[fa[0] + ux * 60, fa[1] + uy * 60 - 2], [fa[0] + ux * 150, fa[1] + uy * 150 - 2]], c(A.barrel), 5); }
    else if (gunMode === 'carry') { stroke([[fa[0] - 60, fa[1] + 30], [fa[0] + 70, fa[1] - 40]], c(A.musket), 8); }
    else if (gunMode === 'drop') { stroke([[fa[0] + 20, fa[1] - 60], [fa[0] + 80, fa[1] - 150]], c(A.musket), 8); }
  }
  if (officer) { const [ux, uy] = dir(0.55, 1); stroke([[fa[0], fa[1]], [fa[0] + ux * 100, fa[1] + uy * 100]], c(A.blade), 5); stroke([[fa[0] - uy * 12, fa[1] + ux * 12], [fa[0] + uy * 12, fa[1] - ux * 12]], c(A.gold), 5); }
  if (o.spear) { stroke([[fa[0] - 10, fa[1] + 80], [fa[0] + 20, fa[1] - 180]], c(A.musket), 6); poly([[fa[0] + 14, fa[1] - 178], [fa[0] + 26, fa[1] - 220], [fa[0] + 32, fa[1] - 174]], c(A.blade)); }
  ctx.restore();
}
function soldierFront(K, C, pose, t, o, gun, showHat, officer, clive) {
  const { coat, coatDk, cuff, legs, gaiter, skin, hatCol, c } = C;
  const run = pose === 'run' || pose === 'fall', p = Math.sin(t * (run ? 9.5 : 6.4));
  const bob = run ? Math.abs(p) * 14 - 7 : 0, tilt = pose === 'fall' ? 0.28 + 0.05 * p : 0.05 * p * (run ? 1 : 0.3);
  ctx.rotate(tilt * 0.4);
  const hy = -130 - bob;
  // legs: the lifted one is foreshortened (knee toward camera)
  for (const [sx, k] of [[-1, p], [1, -p]]) {
    const lift = run ? Math.max(0, k) : 0, len = 128 * (1 - lift * 0.4);
    const fx = sx * (16 + lift * 6), fy = hy + len;
    stroke([[sx * 14, hy], [fx, fy]], legs, 24); stroke([[fx, fy - len * 0.4], [fx, fy]], gaiter, 25); ell(fx, fy + 2, 16, 8, gaiter);
  }
  // coat
  poly([[-36, hy - 112], [36, hy - 112], [44, hy], [50, hy + 26], [-50, hy + 26], [-44, hy]], coat);
  // FRONT of the coat: open front with the waistcoat showing, lapels, buttons, skirts parted at the bottom, white neck stock
  const vest = c(side(K) === 'white' ? A.blue : '#E9DFC4');
  poly([[-12, hy - 110], [12, hy - 110], [14, hy + 2], [-14, hy + 2]], vest);
  stroke([[-16, hy - 108], [-18, hy - 30]], coatDk, 7); stroke([[16, hy - 108], [18, hy - 30]], coatDk, 7);
  for (let k = 0; k < 4; k++) circ(0, hy - 92 + k * 24, 3.5, c('#CFC8B8'));
  poly([[-8, hy + 2], [8, hy + 2], [24, hy + 26], [-24, hy + 26]], legs);
  rect(-14, hy - 122, 28, 12, c('#F2EEE4'));
  if (K.collar) { rect(-30, hy - 116, 14, 10, c(K.collar)); rect(16, hy - 116, 14, 10, c(K.collar)); }
  if (K.belts) { stroke([[-32, hy - 106], [30, hy - 12]], c(K.belts), 8); stroke([[32, hy - 106], [-30, hy - 12]], c(K.belts), 8); }
  if (officer) stroke([[-30, hy - 108], [34, hy - 20]], c(A.gold), 14);
  // arms swinging (forearms foreshortened when forward)
  for (const [sx, k] of [[-1, -p], [1, p]]) {
    const up = run ? k : 0.1 * k, ex = sx * (48 + 14 * Math.abs(up)), ey = hy - 70 + (run ? -up * 34 : 40), hx2 = ex + sx * 6, hy2 = ey + (run ? 30 - up * 40 : 44);
    stroke([[sx * 36, hy - 104], [ex, ey], [hx2, hy2]], coat, 20); stroke([[ex + (hx2 - ex) * 0.6, ey + (hy2 - ey) * 0.6], [hx2, hy2]], cuff, 21); circ(hx2, hy2, 10, skin);
    if (gun && sx > 0) stroke([[hx2 - 90, hy2 + 60], [hx2 + 60, hy2 - 110]], c(A.musket), 9);
  }
  if (pose === 'fall') { /* arms flung handled by tilt; nothing else */ }
  const hd = [0, hy - 140];
  circ(hd[0], hd[1], 26, skin);
  if (clive) { ctx.fillStyle = c(A.hair); ctx.beginPath(); ctx.arc(hd[0], hd[1], 28, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); }
  else if (K.hat === 'turban') ell(hd[0], hd[1] - 16, 32, 17, c(o.turban || A.turban));
  else if (showHat) hatFront(hd[0], hd[1], hatCol);
}
export function redcoat(x, y, s = 1, lt = 0, o = {}) { soldier('red', x, y, s, lt, o); }
export function whitecoat(x, y, s = 1, lt = 0, o = {}) { soldier('white', x, y, s, lt, o); }
export function trooper(x, y, s = 1, lt = 0, o = {}) { soldier('earth', x, y, s, lt, o); }

// ======================================================================= CAMP FIRE
export function campFire(x, y, s = 1, lt = 0, o = {}) {
  const blue = o.side === 'blue', out = clamp(o.out ?? 0), live = 1 - out, gm = o.glow ?? 1;
  const cO = blue ? A.fireBo : A.fireR, cM = blue ? A.fireB : A.fireRm, cC = blue ? A.fireBc : A.fireRc, rgb = blue ? '191,211,240' : '226,87,43';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (live > 0) { glow(0, -40, 330 * (0.9 + 0.05 * Math.sin(lt * 7)), rgb, 0.45 * live * gm); ell(0, 6, 170, 26, `rgba(${rgb},${0.28 * live * gm})`); }
  // logs / ash heap
  const ash = mix('#3A2A22', '#4A4646', out);
  stroke([[-70, 4], [60, -26]], ash, 22); stroke([[70, 4], [-60, -26]], ash, 22); ell(0, 0, 80 * (0.7 + 0.3 * out), 22 + out * 10, mix('#2A1E18', '#3E3A3A', out));
  // embers
  for (let i = 0; i < 6; i++) circ(-50 + i * 20, -4 - (i % 2) * 8, 6, mix(cO, '#4A4444', clamp(out * 1.3 - 0.2 * rnd(i))));
  // flames: flat layered tongues
  if (live > 0) {
    const fh = 190 * live;
    const tongue = (w, h, col, ph) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w, -6);
      for (let k = 0; k <= 4; k++) {
        const u = k / 4, bx = lerp(-w, w, u), tip = h * (0.55 + 0.45 * Math.sin(u * Math.PI)) * (0.85 + 0.15 * Math.sin(lt * 9 + k * 1.9 + ph));
        const sway = Math.sin(lt * 6 + k + ph) * 10;
        ctx.quadraticCurveTo(bx - w * 0.25, -tip * 0.5, bx + sway, -tip); ctx.quadraticCurveTo(bx + w * 0.2, -tip * 0.45, lerp(-w, w, Math.min(1, u + 0.12)), -10);
      }
      ctx.lineTo(w, -6); ctx.closePath(); ctx.fill();
    };
    tongue(72 * (0.6 + 0.4 * live), fh, cO, 0); tongue(52 * (0.6 + 0.4 * live), fh * 0.72, cM, 1.3); tongue(28, fh * 0.42, cC, 2.6);
    // sparks
    for (let i = 0; i < 6; i++) { const k = (lt * 0.8 + rnd(i * 3.3)) % 1; circ(Math.sin(i * 2.1 + lt * 2) * 30 * k + (rnd(i) - 0.5) * 60, -fh * 0.6 - k * 160, 5 * (1 - k), cC); }
  }
  // smoke from the dying heap
  if (out > 0) {
    for (let i = 0; i < 6; i++) {
      const k = (lt * 0.22 + i / 6) % 1;
      puff(Math.sin(k * 5 + i) * 26 + k * 60, -30 - k * 380, 20 + k * 60, i % 2 ? A.smoke : A.smokeDk, 0.6 * out * (1 - k));
    }
  }
  ctx.restore();
}

// ======================================================================= A1 · THE RUN (hook)
const RUN = [
  [1.25, -0.95, 0.0, 0], [1.55, 0.85, 0.31, 0], [1.95, -0.25, 0.62, 1], [2.35, 1.35, 0.17, 0], [2.75, -1.6, 0.48, 0], [3.2, 0.3, 0.05, 0],
  [3.7, -0.8, 0.77, 0], [4.3, 1.1, 0.36, 1], [5.0, -0.2, 0.58, 0], [5.8, 0.75, 0.22, 0], [6.6, -1.2, 0.69, 0], [7.4, 0.15, 0.4, 0],
];
const HOR = 960;
export function a1Run(lt) {
  const [dx, dy] = P.shk(lt, 0.05, 26, 0.55);
  ctx.save(); ctx.translate(dx, dy);
  // dawn smoke sky + plain, low ground-level camera
  plain1751(lt, { y: HOR, sky: DAWNSKY, sun: [300, 640, 90], sunCol: '#E9D4CC', palms: false, tint: ['#8C8A92', 0.28], pan: lt * 10 });
  palmyra(150 - lt * 4, HOR + 14, 0.42, lt, mix(A.palmyra, A.dawn2, 0.3)); palmyra(930 - lt * 4, HOR + 14, 0.5, lt, mix(A.palmyra, A.dawn2, 0.3));
  // the fort on its hillock behind them
  const fl = clamp(1 - Math.abs(lt - 0.12) / 0.25);
  fortHill(560, HOR + 30, 0.8, lt, { smoke: 1, window: 0, flash: fl * 0.6, tint: ['#8C8A92', 0.3] });
  // cannon flash on the left bastion (cold white-blue) + crimson burst in the field
  const bx = 560 - 262 * 0.8, by = HOR + 30 - 340 * 0.8;
  P.burst(bx, by, lt, 0.05, { col: A.fireB, r: 200, n: 12 });
  P.burst(bx, by, lt, 0.1, { col: '#FFFFFF', r: 90, n: 10 });
  P.burst(700, HOR + 90, lt, 0.08, { col: '#B3202F', r: 240, n: 14 });
  // gun smoke rolling off the rampart
  for (let i = 0; i < 5; i++) { const k = clamp((lt + 2.2 - i * 0.3) / 3); puff(bx - 40 - k * 160 - i * 30, by - 20 - k * 90 + i * 12, 40 + k * 70, i % 2 ? A.smoke : A.smokeDk, 0.75 * (1 - k * 0.6)); }
  // a slow smoke column rising from behind the ramparts
  for (let i = 0; i < 6; i++) { const q = ((lt + 3) * 0.12 + i / 6) % 1; puff(600 + q * 160 + Math.sin(q * 6 + i) * 30, HOR - 300 - q * 620, 50 + q * 110, i % 2 ? A.smoke : A.smokeDk, 0.55 * Math.sin(q * Math.PI)); }
  // haze over the field
  ctx.save(); ctx.globalAlpha = 0.25; rect(-300, HOR - 40, W + 600, 90, A.dawn1); ctx.restore();
  // the runners, far first
  const v = 1.05, list = RUN.map(([z0, X, ph, hatOff], i) => ({ z: z0 - v * lt, X: X * (1 + 0.04 * lt), ph, hatOff, i })).filter((r) => r.z > 0.62 && r.z < 9).sort((a, b) => b.z - a.z);
  for (const r of list) {
    const sc = 1.2 / r.z, fy = HOR + 460 / r.z, fx = 540 + (r.X * 330) / r.z;
    // dust kicked up behind the feet
    for (let k = 0; k < 3; k++) { const q = ((lt * 2.2 + r.ph + k / 3) % 1); puff(fx + (k - 1) * 40 * sc, fy - q * 60 * sc, (20 + q * 40) * sc, A.road, 0.55 * (1 - q)); }
    ell(fx, fy + 4 * sc, 60 * sc, 10 * sc, 'rgba(60,30,20,0.25)');
    const hk = lt - (-0.25 + r.ph * 0.4), hatGone = r.hatOff && hk > 0;
    redcoat(fx, fy, sc, lt, { pose: r.i === 4 ? 'fall' : 'run', front: true, phase: r.ph, hat: !hatGone, gun: r.i % 3 !== 1, shade: clamp((r.z - 2) * 0.06) });
    if (r.hatOff) {
      // tricorn flies up and back off the head
      const k = hk, sd = r.X > 0 ? 1 : -1;
      if (k > 0 && k < 1.4) tricornHat(fx + k * 90 * sc * sd, fy - 285 * sc - (k * 260 - k * k * 150) * sc, sc * 0.6 * (1 - 0.25 * k), k * 6 * sd);
    }
  }
  // foreground dust rolling toward camera
  for (let i = 0; i < 7; i++) {
    const k = (lt * 0.35 + i / 7) % 1, px = ((rnd(i * 2.7) * 1300 + lt * (i % 2 ? 60 : -50)) % 1300 + 1300) % 1300 - 110;
    puff(px, 1380 + i * 22 - k * 30, 70 + k * 90, i % 2 ? A.road : mix(A.road, A.earth, 0.4), 0.5 * Math.sin(k * Math.PI));
  }
  ctx.restore();
  P.flash(0.55 * clamp(1 - Math.abs(lt - 0.08) / 0.12), '#E8F0FF');
  P.vignette(0.5);
}

// ======================================================================= A1b · tricorn lands in red dust
function tricornDust(lt) {
  // ground at eye level: the red earth fills the frame, a strip of dawn sky at the top
  P.bg(lt, { bands: DAWNSKY, sun: null, horizon: 560 });
  rect(-300, 520, W + 600, H, mix(A.earth, A.dawn2, 0.15));
  for (let i = 0; i < 26; i++) { const y = 560 + rnd(i * 2.3) * 1000, x = rnd(i * 5.9) * W; ell(x, y, 10 + (y - 500) * 0.04, 4 + (y - 500) * 0.012, i % 3 ? A.earthDk : A.road); }
  // far red-coats running away across the horizon, smoke behind
  for (let i = 0; i < 4; i++) puff(200 + i * 240, 520, 70, i % 2 ? A.smoke : A.smokeDk, 0.6);
  for (let i = 0; i < 5; i++) redcoat(900 - i * 170 - lt * 260, 600 + (i % 2) * 14, 0.42, lt, { pose: 'run', flip: true, phase: i * 0.21, hat: i % 2 === 0, shade: 0.15 });
  // the tricorn tumbles in, bounces, lands
  const land = 0.12, k = clamp(lt / land);
  const hx = lerp(300, 560, k), hy = lt < land ? lerp(380, 1080, k * k) : 1080 - Math.max(0, Math.sin((lt - land) * 18)) * 40 * Math.exp(-(lt - land) * 9);
  ell(560, 1120, 220, 30, 'rgba(40,20,12,0.3)');
  tricornHat(hx, hy, 3.0, lt < land ? -2.2 + k * 2.4 : 0.2 * Math.exp(-(lt - land) * 8) * Math.sin((lt - land) * 30) + 0.06);
  // dust puff on landing
  const dk = clamp((lt - land) / 0.5);
  if (lt > land) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; puff(560 + Math.cos(a) * (100 + dk * 220), 1110 + Math.sin(a) * 30 * dk, 40 + dk * 40, A.road, 0.7 * (1 - dk)); }
  // a boot steps past in the foreground
  const bk = clamp((lt - 0.1) / 0.25), bxx = lerp(-200, 330, eo(bk)), byy = 1360 - Math.sin(bk * Math.PI) * 120;
  if (bk > 0) {
    // breeches + black gaiter with a button row, buckled shoe, red coat skirt above
    poly([[bxx - 40, byy - 640], [bxx + 90, byy - 640], [bxx + 70, byy - 330], [bxx - 30, byy - 330]], A.breech);
    poly([[bxx - 36, byy - 360], [bxx + 76, byy - 360], [bxx + 64, byy - 60], [bxx - 24, byy - 60]], A.gaiter);
    for (let k = 0; k < 6; k++) circ(bxx + 58, byy - 330 + k * 46, 6, '#CFC8B8');
    ctx.fillStyle = A.gaiter; ctx.beginPath(); ctx.moveTo(bxx - 30, byy - 80); ctx.lineTo(bxx + 70, byy - 80); ctx.quadraticCurveTo(bxx + 190, byy - 50, bxx + 196, byy); ctx.lineTo(bxx - 34, byy); ctx.closePath(); ctx.fill();
    rect(bxx + 40, byy - 66, 34, 22, '#BFB8A6');
    poly([[bxx - 130, byy - 900], [bxx + 170, byy - 900], [bxx + 190, byy - 560], [bxx - 140, byy - 540]], A.red);
    poly([[bxx + 100, byy - 900], [bxx + 170, byy - 900], [bxx + 190, byy - 560], [bxx + 110, byy - 556]], A.redDk);
  }
  if (bk >= 1) ell(410, 1372, 110, 20, mix(A.earthDk, '#000', 0.2));
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { army: Wd('army', 0), run: Wd('run', 0), stop: Wd('Stop', 1), y1751: Wd('1751', 2), fort: Wd('fort', 3) };
  const a1b = t.army - 0.1, a2 = t.run - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  // A1 · HOOK: the red line breaks and runs toward camera from the fort
  add({ id: 'a1-run', at: 0, cam: [540, 1000], zoom: 0.05, note: 'grey-pink dawn smoke, ground-level camera: a line of faceless red-coat soldiers breaks and runs toward camera away from the small granite-and-brick fort on its rocky hillock, tricorns flying off, dust; white-blue cannon flash on the left bastion + crimson burst + shake at 0.05', draw: (lt) => {
    a1Run(lt); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0.1, 'rumble', { gain: 0.8 }); cue(0.2, 'whoosh', { gain: 0.7 });

  // A1b · the tricorn lands in red dust, a boot steps past
  add({ id: 'a1b-tricorn', at: a1b, cam: [540, 1000], zoom: 0.06, note: 'extreme close at ground level in red dust: a black tricorn tumbles in and lands with a dust puff, a gaitered boot under a red coat-skirt steps past', draw: (lt) => {
    tricornDust(lt); P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a1b + 0.12, 'plop', { gain: 0.8 });

  // A2 · slow push-in on the fort at grey dawn, the window glowing cold blue
  add({ id: 'a2-fort', at: a2, cam: [540, 860], zoom: 0.04, note: 'slow push-in on the small fort on its granite hillock at grey dawn, smoke over the ramparts, the one tower window glowing cold blue (WHY DID THEY RUN?)', draw: (lt) => {
    plain1751(lt, { y: 1180, sky: DAWNSKY, sun: [820, 560, 80], sunCol: '#E9D4CC', palms: true, tint: ['#8C8A92', 0.35] });
    fortHill(540, 1210, 1.12, lt, { smoke: 1, window: 0.6 + 0.4 * Math.sin(lt * 3) ** 2, tint: ['#8C8A92', 0.3] });
    for (let i = 0; i < 4; i++) puff(120 + i * 280 + lt * 30, 1330 + (i % 2) * 40, 90, i % 2 ? A.smoke : A.smokeDk, 0.6);
    P.tag('WHY DID THEY RUN?', 540, 290, lt, 0.12, { size: 60, bg: A.red, rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2 + 0.1, 'swell', { gain: 0.4 });

  // A3 · mini map over the Perambalur poster + STOP 26 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Perambalur 26 / 38) over a Perambalur travel poster: hot cream-gold banded sky, big pale sun, grey-violet granite boulder hills, red-ochre plain, gold grass strips, palmyra palms, thorn scrub; STOP 26 / 38 ticket', draw: (lt) => {
    plain1751(lt, { pan: lt * 18, y: 1180, sun: [790, 330, 150] });
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), A.night);
    drawMini(ctx, TNS.TN, { ep: 26, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 26);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Perambalur (ep 26)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 26, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · hot afternoon wide: the fort on its hillock, palmyras, a dust road
  add({ id: 'a5-place', at: a5, cam: [540, 1050], zoom: 0.035, note: 'hot afternoon wide of the Perambalur plain: cream-gold sky, granite boulder hills, red-ochre earth, the small fort on its granite hillock mid-distance, a pale dust road winding up to it, palmyras framing, heat shimmer, slow pan (VALIKANDAPURAM, JULY 1751)', draw: (lt, d) => {
    const pan = 50 * eio(clamp(lt / d)) - 25;
    plain1751(lt, { y: 1000, pan, sun: [860, 470, 110], road: true });
    fortHill(540 - pan * 0.4, 1020, 0.78, lt, { window: 0 });
    // heat shimmer lines
    ctx.save(); ctx.globalAlpha = 0.18; for (let i = 0; i < 5; i++) stroke([[100 + i * 190, 1030 + Math.sin(lt * 3 + i) * 6], [200 + i * 190, 1026 + Math.cos(lt * 3 + i) * 6]], '#FFF6DC', 4); ctx.restore();
    // foreground palmyras and scrub (fast parallax)
    palmyra(70 - pan * 1.2, 1500, 1.05, lt); palmyra(1000 - pan * 1.2, 1560, 1.2, lt); scrub(860 - pan, 1420, 1.0); scrub(200 - pan, 1440, 0.8);
    P.tag('VALIKANDAPURAM', 540, 300, lt, 0.15, { size: 66, bg: A.wallSh, rot: -0.03 });
    P.tag('JULY 1751', 540, 460, lt, t.y1751 - a5, { size: 76, bg: A.red, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5 + 0.15, 'slide', { gain: 0.45 }); cue(t.y1751, 'pop', { gain: 0.45 });

  // A6 · two armies close in at sunset, the fort between them
  add({ id: 'a6-twoarmies', at: a6, cam: [540, 980], zoom: 0.035, note: 'high wide at sunset: the fort on its hillock in the centre; from the left a red-coat column with plain earth-colour troops halts and a red-orange camp fire flares up; from the right a white-coat column halts and a cold blue-white fire flares up; both stop the same distance from the fort (TWO ARMIES, ONE SMALL FORT)', draw: (lt, d) => {
    plain1751(lt, { y: 620, sky: ['#B8607A', A.dusk3, A.day2, A.day1], sun: [540, 560, 80], sunCol: '#FCE3B0', palms: true, tint: ['#B8607A', 0.1] });
    fortHill(540, 1000, 0.82, lt, { dusk: 0.15 });
    const k = eo(clamp(lt / 1.9)), fireK = eo(clamp((lt - 1.3) / 0.6));
    // long sunset shadows of the two halted groups
    campFire(140, 1330, 0.6 * fireK + 0.001, lt, { side: 'red' });
    campFire(940, 1330, 0.6 * fireK + 0.001, lt, { side: 'blue' });
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 4; i++) {
        const y = 1170 + r * 80 + (i % 2) * 10, sc = 0.32 + r * 0.04;
        const xl = lerp(-520, 0, k) + 220 + i * 62 + r * 16, xr = 1080 - (lerp(-520, 0, k) + 220 + i * 62 + r * 16);
        const pose = k < 0.97 ? 'march' : 'stand';
        if (r === 0) { trooper(xl, y, sc, lt, { pose, phase: i * 0.13, col: i % 2 ? A.earthCoat : A.earthCoat2, spear: true, gun: false }); trooper(xr, y, sc, lt, { pose, phase: i * 0.11, flip: true, col: i % 2 ? '#8A6E58' : A.earthCoat, spear: true, gun: false }); }
        else { redcoat(xl, y, sc, lt, { pose, phase: i * 0.13 + r * 0.07 }); whitecoat(xr, y, sc, lt, { pose, phase: i * 0.11 + r * 0.05, flip: true }); }
      }
    }
    P.tag('TWO ARMIES', 540, 250, lt, 0.12, { size: 76, bg: A.hat, rot: -0.04 });
    P.tag('ONE SMALL FORT', 540, 400, lt, t.fort - a6, { size: 70, bg: A.wallSh, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a6 + 0.1, 'drum', { gain: 0.45 }); cue(t.fort, 'pop', { gain: 0.4 });
}
