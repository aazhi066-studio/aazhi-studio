// v62 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #30 Villupuram: the king who would not pay (Raja Desingu of Gingee, 1714).
// Episode device: THE TWO HORSES (Desingu's dark bay + Mahabat Khan's white-grey, always side by side).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                          colour code (ART.md): hill hillSh hillHi scrub wall wallSh earth earthDk dust day[3] dusk[4] night moon
//                              fire[3] dawn[3] palar desingu turban gold bay saddle mahabat white nawab army armyDk queen
//                              + extras: ink cream skin steel stone
//   horse(x, y, s, lt, o={})   flat gouache horse in SIDE VIEW, faces RIGHT (o.flip faces left). y = hoof ground line, ~420*s long
//                              (nose to buttock, tail extra), ~330*s tall at the poll. o.col body (default C.bay), o.mane colour,
//                              o.gait 'gallop'|'walk'|'stand', o.phase (cycle offset, 0..1), o.speed (gait rate multiplier),
//                              o.saddle colour|null (default C.saddle), o.rider null|'desingu'|'mahabat'|'army', o.sword (desingu
//                              raises a plain curved sword), o.spear (army: default true), o.dust bool (puffs behind the hooves),
//                              o.dustCol, o.shadow px (long shadow length on the ground, + = toward screen right, default 0 = small
//                              pool), o.a alpha, o.tint [hex,k] colour wash (all parts), o.head angle override (rad, + = lower).
//   gingeeBg(lt, o={})         Gingee landscape: banded sky (o.sky, default C.day), o.sun [x,y,r]|null (default [800,430,110]),
//                              o.sunCol, three big rounded granite boulder-hills (tallest centre-left with a small plain tower) with
//                              zigzag walls climbing between them, scrub, a low front wall, red-ochre plain from the hill foot
//                              (o.y - 200) down to the bottom (darker near band from o.y). o.y default 1300. o.night (stars + moon,
//                              all darkened), o.moon [x,y,r], o.pan px parallax, o.zoom extra scale around the hills (e.g. 0.1),
//                              o.tint [hex,k]. Returns { base, tower:[x,y] } (hill foot y and the tower top, after pan/zoom).
//   plainBg(lt, o={})          open red-ochre plain to a low horizon at o.y (default 980). o.sky bands (default C.dusk), o.sun [x,y,r]
//                              (default [540, y-150, 210], blood-orange) or null, o.sunCol, o.dust 0..1 drifting haze, o.hills bool
//                              (tiny far Gingee hills on the horizon), o.scroll px (ground tufts + furrows slide, for tracking
//                              shots: + moves them right), o.tint [hex,k].
//   a1Charge(lt)               the hook (full frame incl. shake + vignette; caller adds P.grain(); P.border()). Continuous for lt in
//                              [-2, 1.2]: battle dusk, low camera; Desingu (front) and Mahabat (behind) gallop toward screen-left,
//                              sword raised; a wall of grey-violet riders rises on the horizon ahead of them; burst + shake at 0.05.
//   EXTRA: kite(x, y, s, lt, seed) soaring black kite silhouette | rider tokens: token(x, y, r, lt, o) | dustPuffs(x, y, w, lt, k, n)
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  hill: '#A89A8C', hillSh: '#7A6C62', hillHi: '#CDBFB0', scrub: '#6E8A4E', wall: '#B9A486', wallSh: '#8C7A62',
  earth: '#C77A45', earthDk: '#A65F35', dust: '#E2B27E',
  day: ['#F6D38E', '#F0B46A', '#E69A5E'], dusk: ['#3A2638', '#7E3B3F', '#D2603C', '#F29A4F'],
  night: '#16182E', moon: '#F3EBD0', fire: ['#FFD15C', '#F59A3A', '#E0553A'], dawn: ['#F7E2C2', '#EDB9A0', '#B9C9D8'], palar: '#8DB6C6',
  desingu: '#E58A2E', turban: '#F3E6C8', gold: '#E9B23C', bay: '#5A3A2A', saddle: '#B8322E', mahabat: '#2E6F86', white: '#DCD6CC',
  nawab: '#7A2E3A', army: '#5B5470', armyDk: '#3E3850', queen: '#C24A63',
  ink: '#1C1A22', cream: '#F6ECD2', skin: '#5E4034', steel: '#E6E2D8', stone: '#8E8076',
};
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const fract = (v) => v - Math.floor(v);
const lum = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) / 255; };
const tinter = (o = {}) => { const tn = o.tint || null, nt = !!o.night; return (c) => { let v = c; if (tn) v = mix(v, tn[0], tn[1]); if (nt) v = mix(v, C.night, 0.6); return v; }; };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const dir = (a) => [Math.sin(a), Math.cos(a)]; // angle from straight down, + = forward (+x)
const add2 = (p, a, len) => { const [dx, dy] = dir(a); return [p[0] + dx * len, p[1] + dy * len]; };

// ======================================================================= DUST
export function dustPuffs(x, y, w, lt, k = 1, n = 8, col = C.dust, sp = 1.4) {
  if (k <= 0) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const q = fract(lt * sp + i / n + rnd(i * 2.3) * 0.1), r = (16 + rnd(i * 3.1) * 16) + q * 60;
    ctx.globalAlpha = k * 0.55 * (1 - q) * Math.min(1, q * 6);
    ell(x + q * w + (rnd(i * 5.7) - 0.5) * 30, y - 10 - q * 46 - rnd(i * 1.9) * 26, r * 1.35, r * 0.8, col);
  }
  ctx.restore();
}

// ======================================================================= HORSE
const GAITS = { gallop: { f: 2.2, A: 1, ph: [0, 0.09, 0.42, 0.52] }, walk: { f: 0.8, A: 0.32, ph: [0, 0.5, 0.25, 0.75] }, stand: { f: 0, A: 0, ph: [0, 0, 0, 0] } };
// leg chains (local coords, facing right, y up = negative). Return joint list.
function foreLeg(hip, th, A) {
  const s = Math.sin(th), l = Math.pow(Math.max(0, Math.cos(th)), 1.2);
  const u = A * 0.6 * s - 0.02, v = u - A * 1.9 * l, p = v + 0.35 - A * 1.0 * l;
  const k = add2(hip, u, 84), f = add2(k, v, 78), h = add2(f, p, 27);
  return { pts: [hip, k, f, h], end: p };
}
function hindLeg(hip, th, A) {
  const s = Math.sin(th), l = Math.max(0, Math.cos(th));
  const u = 0.5 + A * 0.45 * s, v = -0.5 + A * (0.4 * s - 0.35 * l), w = 0.04 + A * (0.4 * s + 0.75 * l), p = w + 0.45 + A * 0.5 * l;
  const k = add2(hip, u, 60), hk = add2(k, v, 74), f = add2(hk, w, 70), h = add2(f, p, 25);
  return { pts: [hip, k, hk, f, h], end: p };
}
function drawLeg(leg, col, hoofCol, widths) {
  const P0 = leg.pts;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < P0.length - 1; i++) { ctx.lineWidth = widths[i]; ctx.beginPath(); ctx.moveTo(P0[i][0], P0[i][1]); ctx.lineTo(P0[i + 1][0], P0[i + 1][1]); ctx.stroke(); }
  // knee / fetlock knobs
  circ(P0[P0.length - 2][0], P0[P0.length - 2][1], widths[widths.length - 1] * 0.62, col);
  // hoof: trapezoid along the pastern direction
  const [hx, hy] = P0[P0.length - 1], a = leg.end, [dx, dy] = dir(a), nx = dy, ny = -dx;
  poly([[hx + nx * 9 - dx * 2, hy + ny * 9 - dy * 2], [hx - nx * 8 - dx * 2, hy - ny * 8 - dy * 2], [hx - nx * 12 + dx * 13, hy - ny * 12 + dy * 13], [hx + nx * 10 + dx * 13, hy + ny * 10 + dy * 13]], hoofCol);
}
function rider(kind, lt, o, tn, gallop, ph) {
  const army = kind === 'army';
  const jama = tn(army ? C.army : kind === 'mahabat' ? C.mahabat : C.desingu);
  const jamaDk = mix(jama, '#1A1218', 0.35), skin = tn(army ? C.armyDk : C.skin), turb = tn(army ? C.armyDk : C.turban);
  const bob = gallop ? Math.sin(ph * TAU * 2) * 4 : 0;
  ctx.save(); ctx.translate(-6, -262 + bob);
  const lean = gallop ? 0.28 : 0.05;
  // far arm (reins)
  const sh = [Math.sin(lean) * 92 + 4, -Math.cos(lean) * 92];
  stroke([sh, [sh[0] + 46, sh[1] + 44], [84, -10]], jamaDk, 15);
  // jama skirt over the horse's side
  poly([[-38, 6], [30, 4], [44, 46], [-30, 50]], jama);
  // near leg (trouser + boot)
  stroke([[2, -4], [44, 30], [30, 82]], mix(jama, tn(C.cream), 0.25), 18); stroke([[30, 80], [46, 86]], tn('#2A2024'), 13);
  // torso
  ctx.save(); ctx.rotate(lean);
  poly([[-24, 4], [24, 4], [20, -60], [12, -94], [-14, -94], [-22, -58]], jama);
  poly([[-24, 4], [24, 4], [22, -14], [-23, -14]], jamaDk);
  // head (faceless) + turban
  circ(0, -112, 21, skin);
  if (army) {
    ctx.fillStyle = turb; ctx.beginPath(); ctx.arc(0, -118, 25, Math.PI, 0); ctx.fill(); poly([[-1, -146], [3, -164], [7, -146]], turb);
  } else {
    ell(-2, -128, 27, 16, turb);
    ell(-1, -122, 26, 6, mix(turb, '#000', 0.12));
    if (kind === 'desingu') stroke([[-24, -124], [24, -124]], tn(C.gold), 5);
    // fluttering turban tail
    const tt = []; for (let i = 0; i <= 5; i++) tt.push([-22 - i * 13, -126 + i * 4 + Math.sin(lt * 10 - i * 1.1) * (2 + i * 1.6)]);
    stroke(tt, turb, 8);
  }
  ctx.restore();
  // near arm
  const shN = [Math.sin(lean) * 86 + 2, -Math.cos(lean) * 86];
  if (kind === 'desingu' && o.sword) {
    const sw = Math.sin(lt * 3.1) * 0.06;
    const hand = [shN[0] + 34, shN[1] - 92];
    stroke([shN, [shN[0] + 22, shN[1] - 46], hand], jama, 17);
    ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(sw);
    // plain curved sword (talwar), pointing forward-up, no inscription
    ctx.fillStyle = tn(C.steel); ctx.beginPath(); ctx.moveTo(-4, -6); ctx.quadraticCurveTo(70, -70, 158, -58); ctx.quadraticCurveTo(80, -50, 6, 6); ctx.closePath(); ctx.fill();
    stroke([[-6, 10], [10, -12]], tn(C.gold), 8); circ(-10, 12, 6, tn(C.gold));
    ctx.restore();
    circ(hand[0], hand[1], 10, skin);
  } else if (army && o.spear !== false) {
    const hand = [shN[0] + 40, shN[1] + 26];
    stroke([shN, hand], jama, 15);
    stroke([[hand[0] - 110, hand[1] + 70], [hand[0] + 150, hand[1] - 118]], tn('#2A2430'), 6);
    const tip = [hand[0] + 150, hand[1] - 118];
    poly([[tip[0] - 8, tip[1] + 4], [tip[0] + 30, tip[1] - 26], [tip[0] + 4, tip[1] + 10]], tn(C.steel));
  } else {
    stroke([shN, [shN[0] + 40, shN[1] + 44], [88, -6]], jama, 16); circ(90, -6, 8, skin);
  }
  ctx.restore();
}
export function horse(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o);
  const gname = GAITS[o.gait] ? o.gait : 'gallop', g = GAITS[gname], A = g.A, gallop = gname === 'gallop';
  const ph = lt * g.f * (o.speed ?? 1) + (o.phase ?? 0);
  const col = tn(o.col || C.bay), light = lum(col) > 0.6;
  const shade = mix(col, light ? '#7E7468' : '#120C10', light ? 0.45 : 0.35), far = mix(col, light ? '#8E8478' : '#120C10', light ? 0.55 : 0.5);
  const mane = tn(o.mane || (light ? '#B4AA9C' : mix(o.col || C.bay, '#120C10', 0.6)));
  const hoof = tn('#2A2024');
  // legs (computed first: the lowest hoof sits on the ground line)
  const th = (i) => (ph + g.ph[i]) * TAU;
  const lHf = hindLeg([-96, -212], th(0), A), lHn = hindLeg([-110, -212], th(1), A);
  const lFf = foreLeg([84, -200], th(2), A), lFn = foreLeg([100, -200], th(3), A);
  let maxY = -1e9; for (const l of [lHf, lHn, lFf, lFn]) { const p = l.pts[l.pts.length - 1]; maxY = Math.max(maxY, p[1] + 10); }
  const pitch = gallop ? Math.sin(ph * TAU) * 0.035 : 0;
  const fl = o.flip ? -1 : 1;
  ctx.save(); ctx.globalAlpha *= a;
  // ground shadow (screen space)
  ctx.save(); ctx.globalAlpha *= 0.28; const sl = o.shadow || 0;
  ctx.fillStyle = '#2A1410'; ctx.beginPath(); ctx.ellipse(x + sl * s * 0.5, y + 4 * s, (200 + Math.abs(sl) * 0.5) * s, 16 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.translate(x, y); ctx.scale(fl * s, s);
  if (o.dust) dustPuffs(-150, 0, -260, lt, 1, 9, tn(o.dustCol || C.dust), gallop ? 1.6 : 0.6);
  ctx.translate(0, -maxY); ctx.rotate(-pitch);
  // far legs
  drawLeg(lHf, far, hoof, [40, 24, 16, 14]);
  drawLeg(lFf, far, hoof, [30, 18, 15, 13]);
  // tail
  const tw = gallop ? 1 : gname === 'walk' ? 0.35 : 0.15;
  const tsw = Math.sin(lt * (gallop ? 9 : 2.5)) * 14;
  const tEnd = [lerp(-180, -320, tw), lerp(-70, -205, tw) + tsw * tw + Math.sin(lt * 1.3) * 6 * (1 - tw)];
  const tMid = [lerp(-185, -255, tw), lerp(-170, -250, tw) - tsw * 0.4];
  ctx.fillStyle = mane; ctx.beginPath(); ctx.moveTo(-150, -252); ctx.quadraticCurveTo(tMid[0], tMid[1] - 18, tEnd[0], tEnd[1]);
  ctx.quadraticCurveTo(tMid[0] + 16, tMid[1] + 34, -158, -220); ctx.closePath(); ctx.fill();
  // body
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(-152, -246); ctx.bezierCurveTo(-110, -276, -30, -250, 40, -262); ctx.bezierCurveTo(110, -272, 162, -240, 150, -198);
  ctx.bezierCurveTo(140, -168, 100, -156, 60, -158); ctx.bezierCurveTo(0, -148, -60, -150, -104, -164); ctx.bezierCurveTo(-146, -176, -176, -212, -152, -246);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ell(-10, -128, 190, 44, shade); ctx.restore();
  circ(-112, -224, 50, col);
  // near hind leg (thigh merges into the quarter)
  drawLeg(lHn, col, hoof, [44, 25, 17, 14]);
  ctx.save(); ctx.globalAlpha *= 0.35; ell(-118, -208, 30, 22, shade, -0.4); ctx.restore();
  // neck + head
  const nod = gallop ? Math.sin(ph * TAU + 1.2) * 7 : 0;
  const poll = gallop ? [196, -320 + nod] : gname === 'walk' ? [186, -338 + nod] : [178, -350];
  const ha = o.head ?? (gallop ? 0.78 + Math.sin(ph * TAU + 1.2) * 0.06 : gname === 'walk' ? 1.0 : 1.12);
  const ca = Math.cos(ha), sa = Math.sin(ha);
  const hp = (px, py) => [poll[0] + px * ca - py * sa, poll[1] + px * sa + py * ca];
  const throat = hp(4, 34);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(30, -258);
  ctx.bezierCurveTo(80, -276, poll[0] - 70, poll[1] - 10, poll[0] - 12, poll[1] - 8);
  ctx.lineTo(throat[0], throat[1]);
  ctx.bezierCurveTo(throat[0] - 10, throat[1] + 40, 160, -230, 148, -200); ctx.lineTo(70, -214); ctx.closePath(); ctx.fill();
  // head
  const HEAD = [[-16, -8], [26, -16], [70, -14], [100, -6], [110, 6], [104, 20], [84, 22], [56, 24], [30, 38], [4, 36], [-16, 16]];
  poly(HEAD.map(([px, py]) => hp(px, py)), col);
  poly([[-6, -10], [-18, -40], [8, -14]].map(([px, py]) => hp(px, py)), col); // ear
  poly([[86, 18], [108, 16], [104, 22], [84, 24]].map(([px, py]) => hp(px, py)), shade); // muzzle shade
  // mane: flowing strands along the crest
  ctx.fillStyle = mane;
  for (let i = 0; i < 8; i++) {
    const t = i / 7, bx = lerp(poll[0] - 14, 36, t), by = lerp(poll[1] - 6, -262, t) - Math.sin(t * Math.PI) * 14;
    const fl2 = gallop ? 1 : 0.35, wv = Math.sin(lt * (gallop ? 12 : 3) - i * 0.9) * 8 * fl2;
    const len = 34 + t * 12;
    ctx.beginPath(); ctx.moveTo(bx + 10, by + 4); ctx.lineTo(bx - 12, by + 8);
    ctx.lineTo(bx - len * (0.5 + 0.6 * fl2), by - len * (0.25 * fl2) + len * (1 - fl2) * 0.8 + wv); ctx.closePath(); ctx.fill();
  }
  poly([[-4, -10], [20, -30], [12, -8]].map(([px, py]) => hp(px, py)), mane); // forelock
  // saddle cloth + saddle
  if (o.saddle !== null) {
    const sc = tn(o.saddle || C.saddle);
    poly([[-44, -262], [52, -268], [58, -196], [-40, -192]], sc);
    stroke([[-40, -194], [58, -198]], tn(C.gold), 6);
    poly([[-30, -262], [-26, -276], [34, -280], [44, -266]], tn('#3A2420'));
  }
  // rider
  if (o.rider) rider(o.rider, lt, o, tn, gallop, ph);
  // near fore leg (in front of the body + rider leg)
  drawLeg(lFn, col, hoof, [32, 19, 15, 13]);
  ctx.restore();
}

// ======================================================================= BIRDS
export function kite(x, y, s = 1, lt = 0, seed = 0) {
  const f = Math.sin(lt * 2.2 + seed * 3) * 0.5 + 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#3A2C28';
  ctx.beginPath(); ctx.moveTo(-70, -10 - f * 14); ctx.quadraticCurveTo(-30, -8 - f * 6, 0, 0); ctx.quadraticCurveTo(30, -8 - f * 6, 70, -10 - f * 14);
  ctx.quadraticCurveTo(30, 6, 6, 10); ctx.lineTo(10, 26); ctx.lineTo(0, 22); ctx.lineTo(-10, 26); ctx.lineTo(-6, 10); ctx.quadraticCurveTo(-30, 6, -70, -10 - f * 14); ctx.fill();
  ctx.restore();
}

// ======================================================================= GINGEE LANDSCAPE
const HILLS = [
  { x: 205, w: 450, h: 370, seed: 1.3 },
  { x: 495, w: 540, h: 570, seed: 2.7, tower: true },
  { x: 865, w: 470, h: 430, seed: 4.1 },
];
const hillTop = (hl, base, x) => { const u = Math.abs((x - hl.x) / (hl.w / 2)); return u >= 1 ? base : base - hl.h * Math.pow(1 - Math.pow(u, 2.3), 0.55); };
function zigzag(p0, p1, n, amp) {
  const out = [], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  for (let i = 0; i <= n; i++) { const t = i / n, o = i === 0 || i === n ? 0 : (i % 2 ? amp : -amp); out.push([p0[0] + dx * t + nx * o, p0[1] + dy * t + ny * o]); }
  return out;
}
function wallRun(pts, tn, w = 18) {
  stroke(pts.map(([x, y]) => [x + 3, y + 7]), tn(C.wallSh), w + 8);
  stroke(pts, tn(C.wall), w);
  // little square bastions at the zigzag corners
  for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; ctx.fillStyle = tn(C.wallSh); ctx.fillRect(x - w * 0.55 + 3, y - w * 0.9 + 6, w * 1.1, w * 1.5); ctx.fillStyle = tn(C.wall); ctx.fillRect(x - w * 0.55, y - w * 0.9, w * 1.1, w * 1.4); }
  // merlons
  ctx.fillStyle = tn(C.wall);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len / 20);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; ctx.fillRect(x0 + (x1 - x0) * t - 4, y0 + (y1 - y0) * t - w / 2 - 9, 8, 10); }
  }
}
function drawHill(hl, base, tn) {
  const N = 40, pts = [];
  for (let i = 0; i <= N; i++) {
    const x = hl.x - hl.w / 2 - 30 + (i / N) * (hl.w + 60);
    const lump = Math.abs(Math.sin(i * 0.75 + hl.seed * 3)) * 16 * Math.sin((i / N) * Math.PI);
    pts.push([x, Math.min(base + 10, hillTop(hl, base, x) - lump)]);
  }
  const path = (dx, dy, k) => { ctx.beginPath(); ctx.moveTo(hl.x + (pts[0][0] - hl.x) * k + dx, base + 40); pts.forEach(([x, y]) => ctx.lineTo(hl.x + (x - hl.x) * k + dx, base - (base - y) * k + dy)); ctx.lineTo(hl.x + (pts[N][0] - hl.x) * k + dx, base + 40); ctx.closePath(); };
  path(0, 0, 1); ctx.fillStyle = tn(C.hillSh); ctx.fill();
  ctx.save(); ctx.clip();
  // lit dome = the same silhouette shifted left/down: leaves a crescent of shade on the right flank (light from the left)
  path(-hl.w * 0.16, hl.h * 0.05, 0.98); ctx.fillStyle = tn(C.hill); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const u = rnd(hl.seed * 10 + i) * 1.6 - 0.8, bx = hl.x + u * hl.w / 2, top = hillTop(hl, base, bx), by = lerp(top + 30, base, rnd(hl.seed * 7 + i * 1.7) * 0.85);
    const r = 30 + rnd(hl.seed + i * 3.3) * 46;
    ell(bx + r * 0.25, by + r * 0.2, r, r * 0.75, tn(C.hillSh));
    ell(bx, by, r, r * 0.72, tn(u < 0.25 ? C.hill : mix(C.hill, C.hillSh, 0.5)));
    if (u < 0.2) ell(bx - r * 0.3, by - r * 0.3, r * 0.45, r * 0.25, tn(C.hillHi));
  }
  // big highlight along the upper-left of the dome
  ctx.globalAlpha *= 0.85; ell(hl.x - hl.w * 0.2, base - hl.h * 0.72, hl.w * 0.16, hl.h * 0.12, tn(C.hillHi), -0.5);
  ctx.restore();
  // scrub clumps on the lower slopes
  for (let i = 0; i < 14; i++) {
    const u = rnd(hl.seed * 3 + i * 2.1) * 1.8 - 0.9, bx = hl.x + u * hl.w / 2, top = hillTop(hl, base, bx);
    const by = lerp(top + 20, base, 0.45 + rnd(hl.seed + i) * 0.55), r = 10 + rnd(i * 4.4 + hl.seed) * 16;
    ell(bx + 4, by + 3, r * 1.3, r * 0.8, tn(mix(C.scrub, '#203018', 0.4))); ell(bx, by, r * 1.2, r * 0.8, tn(C.scrub));
  }
}
export function gingeeBg(lt = 0, o = {}) {
  const tn = tinter(o), oy = o.y ?? 1300, base = oy - 200, pan = o.pan || 0, z = 1 + (o.zoom || 0);
  const night = !!o.night;
  const sky = o.sky || (night ? ['#0F1124', C.night, '#262947'] : C.day);
  P.bg(lt, { bands: sky, sun: night ? null : (o.sun === undefined ? [800, 430, 110] : o.sun), sunCol: o.sunCol || '#FBE7B0', horizon: base });
  if (night) {
    for (let i = 0; i < 70; i++) { const x = rnd(i) * W, yy = rnd(i + 99) * (base - 300), aa = 0.4 + 0.35 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(246,236,210,${aa})`; ctx.fillRect(x, yy, 4, 4); }
    const [mx, my, mr] = o.moon || [820, 330, 62]; glow(mx, my, mr * 3, '243,235,208', 0.18); circ(mx, my, mr, C.moon);
  }
  // far low range
  ctx.save(); ctx.translate(pan * 0.3, 0);
  P.hills(base - 30, tn(mix(sky[sky.length - 1], C.hillSh, 0.45)), 2.2, 50);
  ctx.restore();
  // the three hills + walls
  ctx.save(); ctx.translate(540 + pan * 0.6, base); ctx.scale(z, z); ctx.translate(-540, -base);
  const [h1, h2, h3] = HILLS;
  const skyT = sky[sky.length - 1], far = (c) => mix(tn(c), tn(skyT), 0.16);
  drawHill(h1, base, far); drawHill(h3, base, far);
  // back walls between hills (behind the tall hill)
  wallRun(zigzag([h2.x + 150, hillTop(h2, base, h2.x + 150) + 30], [h3.x - 130, hillTop(h3, base, h3.x - 130) + 20], 6, 16), tn, 14);
  drawHill(h2, base, tn);
  // walls climbing: from the left hill down into the saddle and up the tall hill to the tower
  const wA = zigzag([h1.x + 40, hillTop(h1, base, h1.x + 40) + 18], [h1.x + 160, base - 70], 4, 14);
  const wB = zigzag([h1.x + 160, base - 70], [h2.x - 120, hillTop(h2, base, h2.x - 120) + 26], 4, 18);
  const wC = zigzag([h2.x - 120, hillTop(h2, base, h2.x - 120) + 26], [h2.x - 18, hillTop(h2, base, h2.x - 18) + 34], 5, 22);
  wallRun([...wA, ...wB.slice(1), ...wC.slice(1)], tn, 20);
  const wD = zigzag([h2.x + 60, hillTop(h2, base, h2.x + 60) + 40], [h2.x + 175, hillTop(h2, base, h2.x + 175) + 40], 4, 16);
  const wE = zigzag([h2.x + 175, hillTop(h2, base, h2.x + 175) + 40], [h3.x - 40, hillTop(h3, base, h3.x - 40) + 30], 5, 18);
  wallRun([...wD, ...wE.slice(1)], tn, 20);
  // plain tower / granary on the tallest summit
  const tx = h2.x + 4, ty = hillTop(h2, base, tx) + 14;
  poly([[tx - 40, ty], [tx - 34, ty - 104], [tx + 34, ty - 104], [tx + 40, ty]], tn(C.wall));
  poly([[tx + 8, ty], [tx + 6, ty - 104], [tx + 34, ty - 104], [tx + 40, ty]], tn(C.wallSh));
  poly([[tx - 46, ty - 104], [tx + 46, ty - 104], [tx + 40, ty - 118], [tx - 40, ty - 118]], tn(mix(C.wall, '#fff', 0.15)));
  ctx.fillStyle = tn(C.wall); for (let i = -36; i <= 28; i += 16) ctx.fillRect(tx + i, ty - 130, 9, 13);
  ctx.fillStyle = tn('#4A3E34'); ctx.beginPath(); ctx.roundRect(tx - 12, ty - 70, 16, 34, [8, 8, 0, 0]); ctx.fill();
  // low front curtain wall along the hill foot
  const fw = []; for (let x = -80; x <= W + 80; x += 60) fw.push([x, base - 18 + Math.sin(x * 0.01) * 6]);
  wallRun(fw, tn, 22);
  ctx.restore();
  const towerScr = [540 + pan * 0.6 + (tx - 540) * z, base + (ty - 130 - base) * z];
  // plain
  ctx.save(); ctx.translate(pan, 0);
  ctx.fillStyle = tn(C.earth); ctx.fillRect(-400 - pan, base, W + 800, H - base + 300);
  ctx.fillStyle = tn(mix(C.earth, C.dust, 0.35)); ctx.fillRect(-400 - pan, base, W + 800, 26);
  ctx.fillStyle = tn(C.earthDk); ctx.fillRect(-400 - pan, oy, W + 800, H - oy + 300);
  // scrub + stones on the plain
  for (let i = 0; i < 26; i++) {
    const u = rnd(i * 3.7 + 1), yy = lerp(base + 30, H, Math.pow(rnd(i * 1.9 + 4), 1.3)), sc = 0.4 + (yy - base) / 600;
    const xx = ((u * (W + 600) - 300 - pan * (sc - 1)) % (W + 600) + W + 600) % (W + 600) - 300;
    ell(xx + 10 * sc, yy + 4 * sc, 22 * sc, 6 * sc, tn('#8A4E2C'));
    ell(xx, yy - 8 * sc, 20 * sc, 12 * sc, tn(i % 3 ? C.scrub : mix(C.scrub, C.earthDk, 0.4)));
  }
  // dry furrow strokes
  ctx.strokeStyle = tn(mix(C.earth, C.dust, 0.5)); ctx.lineWidth = 4; ctx.globalAlpha = 0.5;
  for (let i = 0; i < 16; i++) { const yy = lerp(base + 40, H, rnd(i * 5.3)), x0 = rnd(i * 2.9) * W - 100; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + 120 + rnd(i) * 160, yy + 2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.restore();
  return { base, tower: towerScr };
}

// ======================================================================= BATTLE PLAIN
export function plainBg(lt = 0, o = {}) {
  const tn = tinter(o), hy = o.y ?? 980, sky = o.sky || C.dusk, scroll = o.scroll || 0;
  const sun = o.sun === undefined ? [540, hy - 150, 210] : o.sun;
  P.bg(lt, { bands: sky, sun: null, horizon: hy });
  if (sun) {
    const [sx, sy, sr] = sun, sc = o.sunCol || '#F06A3A';
    glow(sx, sy, sr * 2.6, '242,120,64', 0.35);
    ctx.save(); ctx.globalAlpha = 0.3; circ(sx, sy, sr * 1.25 + Math.sin(lt * 2) * 5, sc); ctx.restore();
    circ(sx, sy, sr, sc);
  }
  if (o.hills) {
    const hc = tn(mix(sky[sky.length - 1], C.hillSh, 0.55));
    for (const [x, w, h] of [[780, 70, 34], [840, 90, 56], [905, 72, 38]]) { ctx.fillStyle = hc; ctx.beginPath(); ctx.ellipse(x, hy + 2, w / 2, h, 0, Math.PI, 0); ctx.fill(); }
  }
  // ground
  ctx.fillStyle = tn(C.earth); ctx.fillRect(-300, hy, W + 600, H - hy + 300);
  ctx.fillStyle = tn(mix(C.earth, C.dust, 0.55)); ctx.fillRect(-300, hy, W + 600, 18);
  ctx.fillStyle = tn(mix(C.earth, C.dust, 0.25)); ctx.fillRect(-300, hy + 18, W + 600, 40);
  ctx.fillStyle = tn(C.earthDk); ctx.fillRect(-300, hy + (H - hy) * 0.55, W + 600, H);
  // tufts with long shadows (sun behind: shadows run toward the camera)
  const sx = sun ? sun[0] : 540;
  for (let i = 0; i < 34; i++) {
    const dz = Math.pow(rnd(i * 2.3 + 7), 1.6), yy = hy + 20 + dz * (H - hy), sc = 0.25 + dz * 1.6;
    const span = W + 400, xx = (((rnd(i * 4.1) * span + scroll * sc) % span) + span) % span - 200;
    const sl = (xx - sx) * 0.25 * sc;
    ctx.fillStyle = tn('#7A3E24'); ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.moveTo(xx - 10 * sc, yy); ctx.lineTo(xx + 10 * sc, yy); ctx.lineTo(xx + sl + 26 * sc, yy + 60 * sc); ctx.lineTo(xx + sl - 2 * sc, yy + 64 * sc); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    poly([[xx - 16 * sc, yy], [xx - 8 * sc, yy - 22 * sc], [xx, yy - 6 * sc], [xx + 6 * sc, yy - 26 * sc], [xx + 16 * sc, yy]], tn(i % 2 ? '#8E6A3A' : '#6E6A3A'));
  }
  // furrow streaks
  ctx.strokeStyle = tn(mix(C.earth, C.dust, 0.45)); ctx.globalAlpha = 0.55;
  for (let i = 0; i < 20; i++) {
    const dz = rnd(i * 6.1 + 3), yy = hy + 30 + dz * dz * (H - hy), sc = 0.3 + dz * 1.5, span = W + 600;
    const xx = (((rnd(i * 1.7) * span + scroll * sc) % span) + span) % span - 300;
    ctx.lineWidth = 3 + sc * 3; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 160 * sc, yy + 1); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // drifting dust haze
  const dk = clamp(o.dust ?? 0.4);
  if (dk > 0) {
    ctx.save();
    for (let i = 0; i < 7; i++) {
      const yy = hy - 30 + i * 70 + Math.sin(lt * 0.7 + i) * 10, xx = ((lt * (30 + i * 9) + rnd(i) * 900 + scroll * 0.3) % 1500) - 250;
      ctx.globalAlpha = dk * (0.16 + 0.06 * Math.sin(lt + i));
      ell(xx, yy, 420 + i * 30, 40 + i * 6, tn(C.dust)); ell(xx - 900, yy + 12, 380, 36 + i * 5, tn(C.dust));
    }
    ctx.restore();
  }
}

// ======================================================================= ARMY WALL (shared by a1 / a1b)
function armyRows(lt, hy, rows, flip, rise = 1) {
  for (const r of rows) {
    const yy = hy + r.dy + (1 - rise) * r.h;
    for (let i = 0; i < r.n; i++) {
      const xx = r.x0 + i * r.gap + (rnd(i * 3.3 + r.dy) - 0.5) * r.gap * 0.4;
      horse(xx, yy, r.s, lt, { col: r.col || C.armyDk, rider: 'army', saddle: null, flip, phase: rnd(i * 1.7 + r.dy), gait: r.gait || 'gallop', speed: 0.8 });
    }
  }
}

// ======================================================================= A1 HOOK
export function a1Charge(lt) {
  const pre = Math.max(0, -lt);
  const [sx, sy] = P.shk(lt, 0.05, 22, 0.5);
  const push = 1 + 0.045 * clamp((lt + 2) / 3.2);
  ctx.save(); ctx.translate(sx, sy); ctx.translate(540, 1200); ctx.scale(push, push); ctx.translate(-540, -1200);
  const hy = 1080;
  plainBg(lt, { y: hy, sun: [720, hy - 120, 230], dust: 0.55, scroll: lt * 700, hills: false });
  // the wall of riders rising over the horizon ahead (left), facing right toward the two friends
  const rise = eo(clamp((lt + 1.6) / 1.9));
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, hy + 300 + 6); ctx.clip();
  armyRows(lt, hy, [
    { n: 16, x0: -80, gap: 74, s: 0.17, dy: -2, h: 70, col: mix(C.army, C.dusk[2], 0.35) },
    { n: 13, x0: -120, gap: 92, s: 0.21, dy: 6, h: 90, col: C.army },
  ], false, rise);
  ctx.restore();
  dustPuffs(-100, hy + 30, 1200, lt * 0.5, 0.7, 10, C.dust, 0.4);
  // the two friends
  const xD = 520 + pre * 150 - lt * 25, sD = 1.22 * (1 - pre * 0.06);
  const xM = xD + 210 * (sD / 1.22), sM = 0.98 * (1 - pre * 0.06);
  horse(xM, 1265, sM, lt, { col: C.white, rider: 'mahabat', flip: true, dust: true, phase: 0.37, shadow: 260 });
  horse(xD, 1395, sD, lt, { col: C.bay, rider: 'desingu', sword: true, flip: true, dust: true, phase: 0, shadow: 300 });
  // hit: sword glint + orange burst
  P.burst(130, hy - 20, lt, 0.05, { col: '#EB7A2B', r: 260, n: 14 });
  P.burst(xD - 211 * sD, 1395 - 505 * sD, lt, 0.08, { col: C.fire[0], r: 120, n: 10 });
  // foreground dust kicked toward camera
  dustPuffs(xD + 120, 1440, 500, lt, 0.8, 7, mix(C.dust, C.earth, 0.3), 1.1);
  ctx.restore();
  P.vignette(0.4);
}

// ======================================================================= A1b WALL
function a1bWall(lt) {
  const [sx, sy] = P.shk(lt, 0.02, 16, 0.4);
  ctx.save(); ctx.translate(sx, sy);
  const hy = 1180;
  plainBg(lt, { y: hy, sun: [540, hy - 260, 250], dust: 0.5, scroll: lt * 200 });
  armyRows(lt, hy, [
    { n: 12, x0: -40, gap: 100, s: 0.3, dy: -60, h: 0, col: mix(C.army, C.dusk[2], 0.4) },
    { n: 10, x0: -90, gap: 130, s: 0.42, dy: 0, h: 0, col: C.army },
    { n: 7, x0: -160, gap: 200, s: 0.66, dy: 120, h: 0, col: C.armyDk },
  ], true, 1);
  dustPuffs(-200, hy + 180, 1500, lt, 0.8, 12, C.dust, 0.6);
  ctx.restore();
  P.vignette(0.45);
}

// ======================================================================= A1c COUNT
export function token(x, y, r, lt, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circ(6, 8, r, 'rgba(20,10,16,0.45)'); circ(0, 0, r, o.bg || C.cream); circ(0, 0, r * 0.86, o.ring || mix(o.bg || C.cream, '#000', 0.08));
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.clip();
  horse(r * 0.02, r * 0.66, r / 330, lt, { col: o.horse || C.bay, rider: o.rider || 'desingu', saddle: o.saddle ?? null, flip: true, phase: o.phase || 0, sword: o.sword, spear: true });
  ctx.restore();
}
function a1cCount(lt, d) {
  // left: warm cream panel, right: dark dusk panel; a ragged brush seam between
  P.bg(lt, { bands: [C.dusk[0], C.dusk[1]], sun: null, horizon: 1920 });
  ctx.fillStyle = C.dusk[0]; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.day[0]; ctx.beginPath(); ctx.moveTo(-300, -300);
  for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(330 + Math.sin(y * 0.05) * 12 + rnd(y) * 14, y);
  ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.day[1]; ctx.fillRect(-300, 1060, 640, 900);
  // ONE saffron rider
  const k1 = P.pop(lt, 0, 0.3);
  token(170, 820, 120 * k1, lt, { bg: C.desingu, horse: C.bay, rider: 'desingu', sword: true, k: k1 > 0 ? 1 : 0 });
  P.title('1', 170, 1030, 110, C.ink, { shadow: null, a: k1 });
  // 20 grey-violet riders, row by row
  const cols = 4, rows = 5;
  for (let r = 0; r < rows; r++) {
    const t0 = 0.12 + r * 0.17;
    const k = P.pop(lt, t0, 0.22);
    for (let c = 0; c < cols; c++) {
      const xx = 460 + c * 152, yy = 450 + r * 172 - (1 - clamp((lt - t0) / 0.15)) * 140;
      token(xx, yy, 66, lt, { bg: '#CBC3D3', ring: '#B7AEC2', horse: C.armyDk, rider: 'army', phase: rnd(r * 4 + c), k: k > 0 ? 1 : 0 });
    }
  }
  P.title('20', 690, 1360, 120, C.cream, { a: P.pop(lt, 0.9, 0.25), shadow: C.ink });
  P.tag('20 TIMES BIGGER?', 540, 260, lt, 0.05, { size: 70, bg: C.saddle, rot: -0.03 });
  P.vignette(0.3);
}

// ======================================================================= A5 GINGEE WIDE
function a5Gingee(lt, d) {
  const { tower } = gingeeBg(lt, { pan: -lt * 10, zoom: 0.02 * lt / Math.max(1, d) });
  for (let i = 0; i < 3; i++) {
    const a = lt * (0.5 + i * 0.12) + i * 2.1, rx = 170 + i * 70, ry = 50 + i * 16;
    kite(tower[0] + Math.cos(a) * rx, tower[1] - 10 - i * 50 + Math.sin(a) * ry, 0.75 - i * 0.12, lt, i);
  }
  // two tiny riders crossing the plain far below (the two horses, small)
  horse(140 + lt * 30, 1255, 0.16, lt, { col: C.white, rider: 'mahabat', walk: true, gait: 'walk', phase: 0.3 });
  horse(186 + lt * 30, 1268, 0.17, lt, { col: C.bay, rider: 'desingu', gait: 'walk' });
}

// ======================================================================= A6 DESINGU ON THE LEDGE
function a6Ledge(lt, d) {
  const sky = ['#5A3048', '#B5503E', '#E98A4C', '#F6C27A'];
  P.bg(lt, { bands: sky, sun: [300, 860, 150], sunCol: '#FBD27A', horizon: 1000 });
  // far plain below, seen from high up (horizon high)
  ctx.fillStyle = mix(C.earth, '#B5503E', 0.3); ctx.fillRect(-300, 1000, W + 600, 900);
  P.hills(1004, mix(C.hillSh, '#B5503E', 0.5), 3.3, 26);
  ctx.fillStyle = mix(C.earth, '#E98A4C', 0.25); ctx.fillRect(-300, 1030, W + 600, 900);
  for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.25; ell(rnd(i * 3) * W, 1060 + i * 30, 200 + rnd(i) * 200, 8, '#F6C27A'); }
  ctx.globalAlpha = 1;
  // tiny far villages / scrub dots
  for (let i = 0; i < 30; i++) ell(rnd(i * 7.1) * W, 1050 + rnd(i * 2.2) * 240, 10, 4, mix(C.scrub, '#5A3048', 0.4));
  // the granite ledge (foreground, right) with a stretch of wall
  const hs = (c) => mix(c, '#E07A4A', 0.18);
  ctx.fillStyle = hs(C.hillSh);
  ctx.beginPath(); ctx.moveTo(180, H + 50); ctx.bezierCurveTo(200, 1420, 300, 1320, 420, 1300); ctx.lineTo(W + 100, 1240); ctx.lineTo(W + 100, H + 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = hs(C.hill);
  ctx.beginPath(); ctx.moveTo(230, H + 50); ctx.bezierCurveTo(250, 1440, 330, 1345, 440, 1322); ctx.lineTo(W + 100, 1270); ctx.lineTo(W + 100, H + 50); ctx.closePath(); ctx.fill();
  ell(560, 1390, 150, 40, hs(C.hillHi)); ell(860, 1450, 220, 60, hs(mix(C.hill, C.hillSh, 0.4)));
  ell(700, 1600, 260, 90, hs(C.hillSh)); ell(380, 1560, 90, 30, hs(C.hillHi));
  // parapet wall along the back of the ledge (right), merlons against the sky
  wallRun([[600, 1262], [760, 1250], [900, 1236], [1140, 1214]], (c) => hs(c), 34);
  // Desingu's dark bay horse (standing, facing left toward the plain, head low, mane and tail lifting in the wind)
  const wind = 0.6 + 0.4 * Math.sin(lt * 1.7);
  horse(790, 1316, 0.8, lt, { col: C.bay, gait: 'stand', flip: true, head: 1.25 + Math.sin(lt * 0.9) * 0.05, shadow: 160 });
  // the man: faceless, in profile/back view, saffron jama, cream turban with a gold band, its tail lifting in the wind
  const px = 470, py = 1322, s = 0.95;
  const tt = []; for (let i = 0; i <= 6; i++) tt.push([px + 24 * s + i * 15, py - 340 * s + i * 7 + Math.sin(lt * 4 - i * 0.9) * (2 + i * 2.2) * wind]);
  stroke(tt, mix(C.turban, '#C9A880', 0.3), 11);
  const sh = []; for (let i = 0; i <= 5; i++) sh.push([px + 40 * s + i * 12, py - 160 * s + i * 8 + Math.sin(lt * 3.2 - i) * (2 + i * 2.6) * wind]);
  stroke(sh, C.saddle, 11);
  P.person(px, py, s, { col: C.desingu, hat: 'turban', hatCol: C.turban, flip: true });
  stroke([[px - 38 * s, py - 342 * s], [px + 38 * s, py - 342 * s]], C.gold, 5);
  // drifting dust / light motes
  ctx.save(); for (let i = 0; i < 14; i++) { const q = fract(lt * 0.08 + rnd(i)); ctx.globalAlpha = 0.35 * Math.sin(q * Math.PI); circ(W - q * (W + 200), 600 + rnd(i * 3) * 700, 3 + rnd(i) * 3, '#FBE7B0'); } ctx.restore();
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { army: Wd('army', 0), twenty: Wd('twenty', 0), stop: Wd('Stop', 1), gingee: Wd('Gingee', 2), y1714: Wd('1714', 2),
    tej: Wd('Tej', 3), tamils: Wd('Tamils', 3), des: Wd('Desingu', 3) };
  const a1b = t.army - 0.05, a1c = t.twenty - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-charge', at: 0, cam: [540, 1150], zoom: 0.04, note: 'battle dusk, low camera at hoof level: Desingu (saffron, cream turban, plain curved sword raised) on his dark bay with a red saddle cloth, and Mahabat Khan (teal, white-grey horse) behind him, galloping toward screen-left in side view with dust and long shadows; on the horizon ahead a wall of grey-violet faceless riders with spear tips rises; gold + orange bursts and shake at 0.05', draw: (lt) => {
    a1Charge(lt); P.grain(); P.border();
  } });
  cue(0, 'drum', { gain: 0.7 }); cue(0.05, 'rumble', { gain: 0.7 }); cue(0.4, 'slam', { gain: 0.4 });

  add({ id: 'a1b-wall', at: a1b, cam: [540, 1100], zoom: 0.04, note: 'hard cut, low angle: three rows of grey-violet faceless riders with spear tips fill the horizon against a huge blood-orange sun, dust, shake', draw: (lt) => {
    a1bWall(lt); P.grain(); P.border();
  } });
  cue(a1b + 0.02, 'rumble', { gain: 0.8 });

  add({ id: 'a1c-count', at: a1c, cam: [540, 860], zoom: 0.03, note: 'split frame: left a pale-gold panel with ONE saffron rider token (1), right a dark dusk panel where 20 grey-violet rider tokens slam in row by row (20); tag 20 TIMES BIGGER?', draw: (lt, d) => {
    a1cCount(lt, d); P.grain(); P.border();
  } });
  for (let r = 0; r < 5; r++) cue(a1c + 0.12 + r * 0.17, 'pop', { gain: 0.45 });
  cue(t.twenty, 'heartbeat', { gain: 0.4 });

  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Villupuram 30 / 38) over a golden Gingee travel poster (three granite hills, zigzag walls, tower); STOP 30 / 38 ticket', draw: (lt) => {
    gingeeBg(lt, { y: 1450, pan: -lt * 14, sun: [820, 380, 110] });
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), C.night);
    drawMini(ctx, TNS.TN, { ep: 30, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 30);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Villupuram (ep 30)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 30, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  add({ id: 'a5-gingee', at: a5, cam: [540, 900], zoom: 0.035, note: 'golden wide of Gingee: three big rounded granite boulder-hills with zigzag walls climbing between them, a small plain tower on the tallest, black kites circling it, scrub, a low front wall, red-ochre plain with two tiny riders (dark bay + white) walking; slow push (GINGEE FORT, 1714)', draw: (lt, d) => {
    a5Gingee(lt, d);
    P.tag('GINGEE FORT', 540, 250, lt, t.gingee - a5, { size: 84, bg: C.saddle, rot: -0.03 });
    P.tag('1714', 830, 1380, lt, t.y1714 - a5, { size: 76, bg: C.mahabat, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(t.gingee, 'slide', { gain: 0.45 }); cue(t.y1714, 'swell', { gain: 0.35 });

  add({ id: 'a6-desingu', at: a6, cam: [560, 1150], zoom: 0.035, note: 'sunset, high on a granite ledge with a stretch of zigzag wall: faceless Desingu (saffron jama, cream turban with gold band, its tail and a red sash moving in the wind, sword at the hip) stands in profile beside his standing dark bay horse, both looking left over the vast plain far below and a low sun (TEJ SINGH -> DESINGU, RAJPUT · TAMIL BALLADS)', draw: (lt, d) => {
    a6Ledge(lt, d);
    if (lt < t.des - a6) P.tag('TEJ SINGH', 540, 300, lt, t.tej - a6, { size: 84, bg: C.desingu, rot: -0.03 });
    else P.tag('DESINGU', 540, 300, lt, t.des - a6, { size: 96, bg: C.desingu, rot: -0.03 });
    P.tag('RAJPUT · TAMIL BALLADS', 540, 440, lt, t.tamils - a6, { size: 40, bg: C.armyDk, rot: 0.02 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(t.tej, 'bell', { gain: 0.3 }); cue(t.des, 'slide', { gain: 0.4 });
}
