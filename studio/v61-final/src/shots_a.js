// v61 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #29 Kallakurichi: the poet and the river rock (Kapilar, Tirukoilur).
// Episode device: THE LAMPS (Kapilar's clay lamp with one ember flame, the daughters' two tiny lamps).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                            colour code object (ART.md hexes): sand sandSh ch chDeep bank bankDk rock rockSh rockHi temple
//                                dusk1-4 night moon fire1-3 day1-3 wall groove dhoti shawl topknot rose saffron king gold indigo
//                                ink cream clay clayDk skin skinSh leaf jasmine
//   DAY, DUSK, NIGHT             sky band arrays (golden day / dusk / indigo night).
//   riverBg(lt, o={})            Pennai river landscape. o.sky bands (default DAY), o.sun [x,y,r] | null (default [760, y-280, 130]),
//                                o.sunCol, o.y horizon (default 900), o.temple bool (plain gopuram on the far bank, default true),
//                                o.templeX (default 250), o.templeS scale (default 1), o.night bool (stars + moon at o.moon [x,y,r],
//                                default [800,330,62]; all colours darkened), o.pan px parallax, o.near bool (green bank corners at
//                                the bottom, default true), o.tint [hex,k] colour wash, o.channels (array of channel defs, see CH0).
//   rock(x, y, s, lt, o={})      Kapilar rock: rounded pink-grey granite boulder ~620*s wide, ~360*s tall, y = base. Soft pool +
//                                reflection under it (o.pool default true). o.glow 0..1 warm fire light, o.shrine bool (tiny plain
//                                white block on top), o.night bool / o.tint [hex,k] (darken / wash). top of the boulder = (x-20*s, y-362*s).
//   kapilar(x, y, s, lt, o={})   faceless Kapilar (y = feet, ~300*s tall, faces right; o.flip faces left). o.pose 'stand'|'walk'|'sit'
//                                (seat top at y-100*s)|'give' (arms forward, lamp held out)|'climb'; o.lamp (default true),
//                                o.lampFlame 0..1, o.lampWind -1..1, o.back bool (seen from behind), o.a alpha, o.night/o.tint, o.phase.
//   lamp(x, y, s, lt, o={})      clay oil lamp, ~60*s wide, x = centre, y = base; flame at (x+34*s, y-22*s). o.flame 0..1, o.wind -1..1,
//                                o.a alpha, o.glow (default true), o.seed (flicker phase).
//   daughters(x, y, s, lt, o={}) two faceless sisters holding hands (rose left, saffron right), y = feet, ~230*s tall, each with a
//                                tiny lamp. o.wind -1..1, o.flame 0..1, o.walk bool, o.a, o.night/o.tint.
//   a1Flame(lt)                  the hook (full frame incl. shake + vignette; caller adds P.grain(); P.border()). Continuous for lt in
//                                [-2, 1.2]: lt < -0.15 = the rock at night with only a tiny lamp glow on top; from -0.15 the flame
//                                column flares (already ~65% at lt = 0, frame 0 moving), bursts at ~0 / 0.05, shake from 0.05.
//   EXTRA helpers: flameColumn(x, y, h, w, lt, k=1) tall layered flame, base at (x,y) | sparks(x, y, w, h, lt, n, k=1) rising
//                  sparks (continuous in lt) | egret(x, y, s, lt, o={fly}) | neem(x, y, s, lt, col, seed) round-canopy tree (y = ground)
//                  | palmyra(x, y, s, lt, col) | glow(x, y, r, 'r,g,b', a)
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  sand: '#E6CFA0', sandSh: '#C9AE7C', ch: '#5E9FB3', chDeep: '#3C7489', bank: '#4F7A4A', bankDk: '#2F4A32',
  rock: '#A8948C', rockSh: '#76665F', rockHi: '#C9B8AC', temple: '#B98B5E',
  dusk1: '#3B2E4E', dusk2: '#7A4E6A', dusk3: '#D8826A', dusk4: '#F2B27A', night: '#1A1C33', moon: '#F3EBD0',
  fire1: '#FFD15C', fire2: '#F59A3A', fire3: '#E0553A', day1: '#F6D38E', day2: '#F0B46A', day3: '#E69A5E',
  wall: '#9E8A78', groove: '#5E4E44', dhoti: '#EFE6D0', shawl: '#C7792E', topknot: '#BDB6AA', rose: '#D86A7A', saffron: '#E89A4E',
  king: '#2B2430', gold: '#E9B23C', indigo: '#3D4F8C', ink: '#1C1A22', cream: '#F6ECD2',
  clay: '#B5613A', clayDk: '#7E3A22', skin: '#7A5240', skinSh: '#5C3C2E', leaf: '#E3CC92', jasmine: '#F1EAD2',
};
export const DAY = [C.day1, C.day2, C.day3];
export const DUSK = [C.dusk1, C.dusk2, C.dusk3, C.dusk4];
export const NIGHT = ['#111326', C.night, '#262947'];
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const fract = (v) => v - Math.floor(v);
export function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const tinter = (o = {}) => { const tn = o.tint || null, nt = !!o.night; return (c) => { let v = c; if (tn) v = mix(v, tn[0], tn[1]); if (nt) v = mix(v, C.night, 0.62); return v; }; };

// ======================================================================= FIRE: lamp, flame column, sparks
function flameShape(bx, by, h, w, lt, ph, tipX) {
  const N = 18, L0 = [], R0 = [];
  for (let j = 0; j <= N; j++) {
    const v = j / N, yy = by - v * h;
    const hw = (w / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.82 + 0.18)), 0.9) * Math.pow(1 - v, 0.35);
    const cx = bx + tipX * v * v + Math.sin(v * 5.5 - lt * 7 + ph) * w * 0.1 * v;
    const wob = Math.sin(v * 9 - lt * 11 + ph * 2) * w * 0.05 * v;
    L0.push([cx - hw + wob, yy]); R0.push([cx + hw + wob, yy]);
  }
  ctx.beginPath(); ctx.moveTo(L0[0][0], L0[0][1]); for (const p of L0) ctx.lineTo(p[0], p[1]);
  for (let j = R0.length - 1; j >= 0; j--) ctx.lineTo(R0[j][0], R0[j][1]); ctx.closePath(); ctx.fill();
}
export function flameColumn(x, y, h, w, lt, k = 1) {
  if (k <= 0 || h <= 2) return;
  glow(x, y - h * 0.45, Math.max(h, w) * 1.1, '245,154,58', 0.45 * k);
  glow(x, y - h * 0.3, w * 1.6, '255,209,92', 0.55 * k);
  const sway = Math.sin(lt * 2.3) * w * 0.25;
  const layers = [[C.fire3, 1, 0], [C.fire2, 0.8, 1.3], [C.fire1, 0.58, 2.6], ['#FFF3C4', 0.32, 3.9]];
  ctx.save(); ctx.globalAlpha *= clamp(k * 1.4);
  for (const [col, f, ph] of layers) {
    ctx.fillStyle = col;
    flameShape(x, y + 4, h * (0.55 + 0.45 * f) * (1 + Math.sin(lt * 9 + ph) * 0.04), w * f, lt, ph, sway * (1.2 - f * 0.4));
  }
  // detached tongues rising off the tip
  for (let i = 0; i < 4; i++) {
    const q = fract(lt * 1.3 + i * 0.27), tx = x + sway + Math.sin(lt * 3 + i * 2) * w * 0.2, ty = y - h * (0.75 + q * 0.5), r = w * 0.09 * (1 - q);
    ctx.globalAlpha = clamp(k * 1.4) * (1 - q); ctx.fillStyle = i % 2 ? C.fire2 : C.fire1;
    ctx.beginPath(); ctx.moveTo(tx, ty - r * 3); ctx.quadraticCurveTo(tx + r, ty, tx, ty + r); ctx.quadraticCurveTo(tx - r, ty, tx, ty - r * 3); ctx.fill();
  }
  ctx.restore();
}
export function sparks(x, y, w, h, lt, n = 40, k = 1) {
  if (k <= 0) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const per = 1.6 + rnd(i * 3.7) * 1.6, q = fract(lt / per + rnd(i * 1.3)), sx = x + (rnd(i * 5.1) - 0.5) * w * (0.25 + q) + Math.sin(lt * 2.5 + i) * 26 * q;
    const sy = y - q * h * (0.6 + rnd(i * 2.2) * 0.4), r = (2 + rnd(i * 7.3) * 5) * (1 - q * 0.7);
    ctx.globalAlpha = clamp(k) * (1 - q) * (0.6 + 0.4 * Math.sin(lt * 17 + i));
    circ(sx, sy, r, i % 3 === 0 ? '#FFF3C4' : i % 3 === 1 ? C.fire1 : C.fire2);
  }
  ctx.restore();
}
export function lamp(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const fl = clamp(o.flame ?? 1), wind = clamp(o.wind ?? 0, -1, 1), seed = o.seed ?? (x * 0.37 + y * 0.11);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  const fx = 34, fy = -22;
  if (fl > 0 && o.glow !== false) { glow(fx, fy - 14, 170 * fl, '255,180,80', 0.35 * fl); glow(fx, fy - 10, 60 * fl, '255,220,140', 0.5 * fl); }
  ell(2, 2, 36, 5, 'rgba(30,12,6,0.3)');
  // body: shallow bowl with a pinched spout to the right
  const body = () => { ctx.beginPath(); ctx.moveTo(-30, -18); ctx.quadraticCurveTo(-29, 2, -2, 2); ctx.quadraticCurveTo(22, 2, 27, -12); ctx.lineTo(41, -22); ctx.lineTo(22, -21); ctx.closePath(); };
  body(); ctx.fillStyle = C.clay; ctx.fill();
  ctx.save(); body(); ctx.clip(); ell(4, 6, 40, 12, C.clayDk); ctx.restore();
  ell(-3, -18, 27, 5, '#5A2A18'); ell(-5, -18, 18, 3, '#C98A3A');
  stroke([[-28, -19], [22, -20]], mix(C.clay, '#FFE0B0', 0.35), 2);
  rect(fx - 2, fy - 4, 4, 6, '#3A2014');
  if (fl > 0) {
    let h = 34 * fl * (0.86 + 0.09 * Math.sin(lt * 11 + seed) + 0.06 * Math.sin(lt * 23 + seed * 2));
    h *= 1 - 0.3 * Math.abs(wind);
    const tip = wind * h * 0.75 + Math.sin(lt * 7 + seed) * 2.5 * fl, w = 15 * fl * (1 + Math.abs(wind) * 0.2);
    const tear = (sc, col) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx, fy + 2);
      ctx.bezierCurveTo(fx - w * sc, fy - h * sc * 0.2, fx + tip * sc * 0.4 - w * sc * 0.5, fy - h * sc * 0.75, fx + tip * sc, fy - h * sc);
      ctx.bezierCurveTo(fx + tip * sc * 0.4 + w * sc * 0.5, fy - h * sc * 0.75, fx + w * sc, fy - h * sc * 0.2, fx, fy + 2); ctx.fill();
    };
    tear(1, C.fire2); tear(0.72, C.fire1); tear(0.38, '#FFF6D8');
  } else {
    ctx.save(); ctx.globalAlpha *= 0.5; stroke([[fx, fy], [fx + 4 + Math.sin(lt * 3) * 3, fy - 20], [fx - 2, fy - 40]], '#BDB6AA', 2); ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= TREES, BIRDS
export function neem(x, y, s = 1, lt = 0, col = C.bankDk, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tk = mix(col, '#2A1C16', 0.35), sw = Math.sin(lt * 0.9 + seed) * 4;
  poly([[-26, 0], [-14, -150], [-30, -260], [-6, -262], [4, -170], [20, -250], [36, -244], [16, -150], [24, 0]], tk);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI + Math.PI, r = 110 + rnd(seed + i) * 60;
    const cx = Math.cos(a) * r * 1.15 + sw * (0.5 + rnd(i)), cy = -300 + Math.sin(a) * r * 0.7 - rnd(seed * 3 + i) * 40;
    circ(cx, cy + 10, 70 + rnd(seed + i * 2) * 40, mix(col, '#000', 0.12));
  }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI + Math.PI, r = 100 + rnd(seed + i) * 60;
    const cx = Math.cos(a) * r * 1.1 + sw * (0.5 + rnd(i)), cy = -310 + Math.sin(a) * r * 0.7 - rnd(seed * 3 + i) * 40;
    circ(cx, cy, 64 + rnd(seed + i * 2) * 38, col);
  }
  circ(sw, -330, 120, col);
  ctx.restore();
}
export function palmyra(x, y, s = 1, lt = 0, col = C.bankDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-10, 0], [-6, -420], [6, -420], [10, 0]], mix(col, '#3A2A20', 0.3));
  ctx.translate(0, -430); ctx.rotate(Math.sin(lt * 1.1 + x) * 0.03);
  // fan leaves: a stalk, then a round fan of stiff spikes at its end
  const fan = (a, len, fr, c) => {
    ctx.save(); ctx.rotate(a); stroke([[0, 0], [len, 0]], c, 5);
    ctx.translate(len, 0); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let j = 0; j <= 10; j++) { const b = -0.75 + (j / 10) * 1.5, r = (j % 2 ? fr * 0.7 : fr) * (0.85 + 0.15 * Math.cos(b * 2)); ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  const dk = mix(col, '#000', 0.22);
  for (const a of [0.35, 1.0, 2.15, 2.8]) fan(a + Math.sin(lt * 1.2 + a) * 0.03, 46, 52, dk);
  for (let i = 0; i < 7; i++) fan(-Math.PI * 0.96 + (i / 6) * Math.PI * 0.92 + rnd(i * 3.3) * 0.18 + Math.sin(lt * 1.4 + i) * 0.03, 48 + rnd(i) * 22, 58 + rnd(i * 2) * 12, col);
  circ(0, 6, 16, mix(col, '#1A1210', 0.5));
  ctx.restore();
}
export function egret(x, y, s = 1, lt = 0, o = {}) {
  const col = o.col || '#F7F3EA', seed = o.seed ?? x * 0.01;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (o.fly) {
    const f = Math.sin(lt * 7 + seed * 5);
    ell(0, 0, 26, 7, col); stroke([[20, -2], [34, -6]], col, 5); stroke([[34, -6], [44, -5]], '#E9B23C', 3);
    stroke([[-24, 0], [-42, 3]], '#2A2420', 2);
    poly([[-8, -2], [10, -2], [4 - f * 4, -10 - f * 30], [-14 - f * 4, -8 - f * 26]], col);
    poly([[-8, 2], [10, 2], [6, 6 + f * 10], [-12, 4 + f * 8]], mix(col, '#B8B0A0', 0.4));
  } else {
    const bob = Math.sin(lt * 1.6 + seed * 3) * 3;
    stroke([[-4, -18], [-6, 30]], '#2A2420', 2.5); stroke([[6, -18], [8, 30]], '#2A2420', 2.5);
    ell(0, -28, 26, 13, col, -0.25);
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(16, -36); ctx.quadraticCurveTo(30 + bob, -52, 18, -66); ctx.quadraticCurveTo(10, -78, 22, -84); ctx.stroke();
    circ(23, -84, 6, col); stroke([[27, -84], [46, -80]], '#E9B23C', 3);
    ell(1, -24, 18, 7, mix(col, '#B8B0A0', 0.35), -0.25);
  }
  ctx.restore();
}

// ======================================================================= RIVER BACKGROUND
const CH0 = [
  { xf: 520, xn: 290, amp: 150, fr: 4.2, ph: 0.5, wf: 12, wn: 230 },
  { xf: 650, xn: 930, amp: 110, fr: 5.0, ph: 2.0, wf: 9, wn: 150 },
  { xf: 390, xn: -90, amp: 80, fr: 3.2, ph: 1.0, wf: 7, wn: 130 },
];
function chanPts(c, y0, y1, pan, sc = 1) {
  const pts = [];
  for (let j = 0; j <= 40; j++) {
    const v = j / 40, yy = y0 + (y1 - y0) * Math.pow(v, 1.5);
    const cx = lerp(c.xf, c.xn, v) + Math.sin(v * c.fr + c.ph) * c.amp * (0.25 + v) - pan * (0.25 + 0.75 * v);
    pts.push([cx, yy, lerp(c.wf, c.wn, v * v) * sc]);
  }
  return pts;
}
function fillChan(pts, extra, col) {
  ctx.beginPath(); pts.forEach(([x, y, w], i) => (i ? ctx.lineTo(x - w / 2 - extra, y) : ctx.moveTo(x - w / 2 - extra, y)));
  for (let j = pts.length - 1; j >= 0; j--) ctx.lineTo(pts[j][0] + pts[j][2] / 2 + extra, pts[j][1]);
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function gopuram(x, y, s, col, sh) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rect(-150, -40, 300, 40, mix(col, sh, 0.3));
  rect(-150, -46, 300, 8, mix(col, '#FFF0D8', 0.2));
  const tiers = 7; let w0 = 160, yy = -40;
  for (let i = 0; i < tiers; i++) {
    const w1 = w0 * 0.86, h = i === 0 ? 62 : 34;
    poly([[-w0 / 2, yy], [-w1 / 2, yy - h], [w1 / 2, yy - h], [w0 / 2, yy]], col);
    poly([[w0 * 0.12, yy], [w1 * 0.12, yy - h], [w1 / 2, yy - h], [w0 / 2, yy]], sh);
    rect(-w1 / 2 - 4, yy - h - 5, w1 + 8, 6, mix(col, '#FFF0D8', 0.25));
    yy -= h + 5; w0 = w1;
  }
  ctx.beginPath(); ctx.roundRect(-w0 / 2 - 10, yy - 30, w0 + 20, 32, [16, 16, 2, 2]); ctx.fillStyle = col; ctx.fill();
  rect(4, yy - 26, w0 / 2 + 4, 26, sh);
  rect(-14, -40, 28, 40, mix(sh, '#2A1A10', 0.45));
  ctx.restore();
}
export function riverBg(lt = 0, o = {}) {
  const y = o.y ?? 900, pan = o.pan ?? 0, nt = !!o.night, nc = tinter(o), sky = o.sky || (nt ? NIGHT : DAY);
  if (nt) {
    P.bg(lt, { bands: sky, sun: null, horizon: y });
    for (let i = 0; i < 90; i++) { const sx = rnd(i * 1.3) * W, sy = 90 + rnd(i * 2.9 + 7) * (y - 190), a = 0.3 + 0.4 * Math.sin(lt * 2.2 + i * 1.7); ctx.fillStyle = `rgba(243,235,208,${clamp(a)})`; const z = i % 7 ? 3 : 6; ctx.fillRect(sx, sy, z, z); }
    const [mx, my, mr] = o.moon || [800, 330, 62];
    if (mr > 0) { glow(mx, my, mr * 3.2, '243,235,208', 0.22); circ(mx, my, mr, C.moon); circ(mx + mr * 0.3, my - mr * 0.15, mr * 0.22, mix(C.moon, '#C9C0A8', 0.35)); }
  } else P.bg(lt, { bands: sky, sun: o.sun === undefined ? [760, y - 280, 130] : o.sun, sunCol: o.sunCol || '#FFF0C8', horizon: y });
  const far = sky[sky.length - 1];
  // distant ridge
  ctx.save(); ctx.translate(-pan * 0.1, 0); P.hills(y + 8, nc(mix(far, '#6E5E80', 0.45)), 2.3, 46); ctx.restore();
  // far bank: tree line (neem clumps + palmyras) with aerial haze
  const tl = nc(mix(C.bankDk, far, 0.3)), tl2 = nc(mix(C.bank, far, 0.35));
  ctx.save(); ctx.translate(-pan * 0.2, 0);
  for (let i = 0; i < 26; i++) { const tx = -260 + i * 62 + rnd(i * 4.1) * 30, r = 22 + rnd(i * 2.3) * 30; circ(tx, y + 6 - r * 0.5, r, i % 3 ? tl : tl2); }
  for (let i = 0; i < 6; i++) palmyra(-120 + i * 260 + rnd(i * 9) * 90, y + 22, 0.18 + rnd(i * 3) * 0.06, lt, tl);
  ctx.restore();
  if (o.temple ?? true) gopuram((o.templeX ?? 250) - pan * 0.2, y + 26, 0.62 * (o.templeS ?? 1), nc(mix(C.temple, far, 0.15)), nc(mix(mix(C.temple, '#6A4A30', 0.4), far, 0.12)));
  rect(-300, y + 14, W + 600, 46, nc(C.bank));
  rect(-300, y + 14, W + 600, 8, nc(mix(C.bank, '#C8D890', 0.3)));
  // riverbed
  const yb = y + 56, yE = H + 60;
  rect(-300, yb, W + 600, yE - yb + 300, nc(C.sand));
  rect(-300, yb, W + 600, 10, nc(C.sandSh));
  // sand bars (shade lenses with perspective)
  for (let i = 0; i < 9; i++) {
    const v = 0.08 + rnd(i * 6.1) * 0.85, yy = yb + (yE - yb) * Math.pow(v, 1.5), cx = rnd(i * 3.3) * W - pan * (0.25 + 0.75 * v);
    ell(cx, yy, 80 + v * 300, 6 + v * 26, nc(mix(C.sand, C.sandSh, 0.55)));
  }
  // braided channels: wet edge, water, deep core, glints
  const chs = (o.channels || CH0).map((c) => chanPts(c, yb + 2, yE, pan));
  for (const p of chs) fillChan(p, 10, nc(C.sandSh));
  for (const p of chs) fillChan(p, 0, nc(C.ch));
  for (const p of chs) fillChan(p.map(([x, yy, w]) => [x + w * 0.08, yy, w * 0.42]), 0, nc(C.chDeep));
  ctx.save();
  chs.forEach((p, ci) => {
    for (let k = 0; k < 14; k++) {
      const v = fract(rnd(ci * 17 + k) + lt * 0.025), j = Math.min(39, Math.floor(v * 40)), [x, yy, w] = p[j];
      ctx.globalAlpha = 0.55 * Math.sin(v * Math.PI);
      rect(x - w * 0.3 + rnd(k * 3 + ci) * w * 0.3, yy, w * 0.25, 2 + v * 5, nt ? C.moon : '#F4F7EE');
    }
  });
  ctx.restore();
  // ripples + pebbles on the sand
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 26; i++) {
    const v = 0.15 + rnd(i * 2.7) * 0.85, yy = yb + (yE - yb) * Math.pow(v, 1.5), rx = ((rnd(i * 5.9) * (W + 400) - pan * v) % (W + 400) + W + 400) % (W + 400) - 200, w = 14 + v * 50;
    stroke([[rx - w, yy], [rx, yy - 3 - v * 4], [rx + w, yy]], nc(C.sandSh), 2 + v * 3);
  }
  ctx.restore();
  // near bank corners (green grass + dark scrub)
  if (o.near ?? true) {
    ctx.save(); ctx.translate(-pan * 1.1, 0);
    poly([[-300, H + 100], [-300, H - 330], [-40, H - 300], [160, H - 220], [260, H - 120], [300, H + 100]], nc(C.bank));
    poly([[-300, H + 100], [-300, H - 250], [80, H - 200], [200, H - 80], [220, H + 100]], nc(C.bankDk));
    poly([[W + 300, H + 100], [W + 300, H - 260], [W - 60, H - 230], [W - 170, H - 140], [W - 230, H + 100]], nc(C.bank));
    poly([[W + 300, H + 100], [W + 300, H - 180], [W - 90, H - 150], [W - 150, H + 100]], nc(C.bankDk));
    for (let i = 0; i < 18; i++) {
      const gx = i < 10 ? -40 + i * 28 : W - 200 + (i - 10) * 30, gy = i < 10 ? H - 300 + i * 18 : H - 220 + (i - 10) * 8, sw = Math.sin(lt * 1.5 + i) * 6;
      stroke([[gx, gy + 20], [gx + 8 + sw, gy - 40 - rnd(i) * 30]], nc(i % 2 ? C.bankDk : mix(C.bank, '#B8C880', 0.3)), 4);
    }
    ctx.restore();
  }
}

// ======================================================================= THE ROCK
function rockPath() {
  ctx.beginPath(); ctx.moveTo(-312, 0);
  ctx.bezierCurveTo(-336, -120, -262, -252, -150, -312);
  ctx.bezierCurveTo(-80, -352, 20, -370, 92, -340);
  ctx.bezierCurveTo(200, -298, 300, -200, 316, -64);
  ctx.quadraticCurveTo(320, -10, 300, 0); ctx.closePath();
}
export function rock(x, y, s = 1, lt = 0, o = {}) {
  const nc = tinter(o), g = clamp(o.glow ?? 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.pool ?? true) {
    ell(0, 14, 470, 70, nc(C.sandSh)); ell(0, 14, 440, 58, nc(C.ch)); ell(30, 22, 330, 34, nc(C.chDeep));
    // reflection
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 14, 440, 58, 0, 0, TAU); ctx.clip();
    ctx.translate(0, 4); ctx.scale(1, -0.2); ctx.globalAlpha = 0.5; rockPath(); ctx.fillStyle = nc(mix(C.rockSh, C.chDeep, 0.4)); ctx.fill();
    ctx.restore();
    if (g > 0) { ctx.save(); ctx.globalAlpha = g; for (let i = 0; i < 7; i++) { const yy = 10 + i * 7, w = 120 - i * 12 + Math.sin(lt * 4 + i) * 20; rect(-40 - w / 2 + Math.sin(lt * 3 + i * 2) * 10, yy, w, 3, i % 2 ? C.fire1 : C.fire2); } ctx.restore(); }
    ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 5; i++) { const xx = -330 + i * 150 + Math.sin(lt * 1.3 + i) * 16; stroke([[xx, 26 + (i % 2) * 14], [xx + 60, 26 + (i % 2) * 14]], nc(mix(C.ch, '#FFFFFF', 0.45)), 3); } ctx.restore();
  }
  // side stones
  ell(-330, -6, 60, 30, nc(C.rockSh)); ell(-338, -14, 50, 22, nc(C.rock));
  ell(338, -10, 76, 44, nc(C.rockSh)); ell(326, -22, 62, 32, nc(C.rock)); ell(310, -34, 24, 10, nc(C.rockHi));
  // main boulder
  rockPath(); ctx.fillStyle = nc(C.rock); ctx.fill();
  ctx.save(); rockPath(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(50, -400); ctx.bezierCurveTo(170, -250, 110, -110, 180, 20); ctx.lineTo(420, 20); ctx.lineTo(420, -400); ctx.closePath(); ctx.fillStyle = nc(C.rockSh); ctx.fill();
  ell(-20, 4, 340, 40, nc(mix(C.rockSh, '#3A2E2C', 0.3)));
  ell(-150, -250, 120, 44, nc(C.rockHi), -0.55); ell(-60, -330, 70, 18, nc(C.rockHi), -0.15);
  ell(-230, -140, 40, 70, nc(mix(C.rock, C.rockHi, 0.5)), 0.2);
  // granite speckle
  for (let i = 0; i < 70; i++) { const px = -300 + rnd(i * 1.9) * 600, py = -360 + rnd(i * 3.7) * 360; circ(px, py, 2 + rnd(i) * 3, nc(i % 3 ? mix(C.rockSh, '#4A3E3A', 0.3) : C.rockHi)); }
  // cracks + exfoliation sheet lines
  stroke([[-40, -362], [-20, -300], [-36, -230], [-10, -150]], nc(mix(C.rockSh, '#3A2E2C', 0.4)), 4);
  stroke([[130, -300], [150, -220], [140, -150]], nc(mix(C.rockSh, '#3A2E2C', 0.5)), 3);
  ctx.strokeStyle = nc(mix(C.rock, C.rockHi, 0.6)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-30, 40, 300, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  // warm fire light from the top
  if (g > 0) {
    const gg = ctx.createRadialGradient(-20, -380, 10, -20, -380, 560);
    gg.addColorStop(0, `rgba(255,190,90,${0.75 * g})`); gg.addColorStop(0.5, `rgba(240,120,60,${0.35 * g})`); gg.addColorStop(1, 'rgba(240,120,60,0)');
    ctx.fillStyle = gg; ctx.fillRect(-340, -400, 680, 420);
  }
  ctx.restore();
  if (g > 0) {
    ctx.save(); ctx.globalAlpha = g * 0.9; rockPath(); ctx.clip();
    ctx.beginPath(); ctx.rect(-260, -380, 480, 200); ctx.clip();
    rockPath(); ctx.strokeStyle = C.fire1; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
  }
  if (o.shrine) {
    ell(-20, -362, 46, 8, nc(mix(C.rockSh, '#3A2E2C', 0.3)));
    rect(-46, -420, 52, 58, nc('#F2EEE4')); rect(-8, -420, 14, 58, nc('#D8D2C4'));
    rect(-54, -428, 68, 10, nc('#E6E0D2')); rect(-30, -394, 16, 32, nc('#4A3E3A'));
  }
  ctx.restore();
}

// ======================================================================= KAPILAR
function kapSide(lt, pose, hasLamp, o, nc) {
  const walk = pose === 'walk', sit = pose === 'sit', climb = pose === 'climb', give = pose === 'give';
  const sk = nc(C.skin), skS = nc(C.skinSh), dh = nc(C.dhoti), dhS = nc(mix(C.dhoti, '#9A8A70', 0.3)), sh = nc(C.shawl), shS = nc(mix(C.shawl, '#5A2A10', 0.3)), hr = nc(C.topknot);
  const ph = walk ? Math.sin(lt * 5.2 + (o.phase || 0)) : 0, bob = walk ? -Math.abs(Math.cos(lt * 5.2 + (o.phase || 0))) * 5 : 0;
  const hipY = sit ? -100 : climb ? -132 : -138 + bob, lean = climb ? 0.3 : sit ? 0.12 : 0.08;
  const lp = { flame: o.lampFlame ?? 1, wind: o.lampWind ?? 0, seed: 3.3 };
  // legs + dhoti
  if (sit) {
    stroke([[42, -64], [44, -6]], skS, 14); stroke([[56, -64], [58, -6]], sk, 15); ell(66, -4, 15, 6, sk);
    poly([[-32, hipY - 14], [24, hipY - 16], [66, -112], [70, -58], [40, -56], [38, -90], [-32, -88]], dh);
    stroke([[0, -108], [64, -100]], dhS, 4);
  } else if (climb) {
    stroke([[-6, -50], [-26, -4]], skS, 14); ell(-30, -3, 14, 6, skS);
    stroke([[42, -100], [50, -58]], sk, 15); ell(58, -56, 14, 6, sk);
    poly([[-28, hipY - 12], [26, hipY - 14], [56, -112], [46, -92], [8, -60], [-14, -46], [-30, -50]], dh);
    stroke([[0, -120], [44, -100]], dhS, 4);
  } else {
    const ff = 12 + ph * 26, bf = -10 - ph * 26;
    stroke([[bf * 0.5, -50], [bf, -6]], skS, 14); ell(bf + 6, -4, 14, 6, skS);
    stroke([[ff * 0.5, -50], [ff, -6]], sk, 15); ell(ff + 7, -4, 15, 6, sk);
    poly([[-27, hipY - 12], [27, hipY - 12], [38 + ph * 8, -46], [-32 + ph * 6, -48]], dh);
    stroke([[6, hipY], [10 + ph * 8, -50]], dhS, 4);
    rect(-27, hipY - 14, 54, 8, dhS);
  }
  // upper body
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
  // back arm (+ palm-leaf bundle)
  if (give) stroke([[0, -84], [28, -56], [60, -64]], skS, 11);
  else if (climb) { stroke([[0, -84], [-14, -50], [-10, -18]], skS, 11); if (hasLamp) lamp(-14, -10, 0.55, lt, lp); }
  else {
    const hx = sit ? 30 : -6 - ph * 22, hy = sit ? -22 : -10;
    stroke([[0, -84], [sit ? 20 : -12 - ph * 10, -48], [hx, hy]], skS, 11);
    if (!sit && o.leaves !== false) { ctx.save(); ctx.translate(hx, hy + 4); ctx.rotate(-0.25 - ph * 0.2); rect(-6, -10, 56, 14, nc(C.leaf)); rect(-6, -4, 56, 4, nc(mix(C.leaf, '#8A7040', 0.4))); rect(18, -12, 5, 18, nc('#6A4A2E')); ctx.restore(); }
  }
  // shawl tail behind
  const fl = Math.sin(lt * 2.4) * 5 + (o.lampWind ?? 0) * -10;
  poly([[-16, -92], [-30, -60], [-42 + fl, 24], [-26 + fl * 0.6, 26], [-18, -56]], shS);
  // torso
  poly([[-24, 8], [-22, -60], [-14, -90], [6, -98], [24, -90], [27, -50], [26, 8]], sk);
  poly([[-18, -92], [6, -100], [14, -90], [28, -24], [27, 8], [-26, 8], [-25, -56]], sh);
  stroke([[-6, -88], [16, -30]], shS, 4); stroke([[-14, -70], [4, -10]], shS, 3);
  rect(8, -110, 10, 16, sk);
  // head: grey hair at the back, topknot, small grey beard (no features)
  circ(13, -127, 24, hr); circ(19, -123, 22, sk); circ(4, -146, 10, hr);
  poly([[30, -114], [40, -110], [33, -94], [24, -100]], hr);
  // front arm
  if (give) { stroke([[12, -84], [44, -76], [76, -82]], sk, 11); if (hasLamp) lamp(80, -80, 0.55, lt, lp); }
  else if (climb) stroke([[12, -84], [42, -102], [70, -104]], sk, 11);
  else if (sit) { stroke([[12, -84], [34, -54], [54, -22]], sk, 11); if (hasLamp) lamp(52, -18, 0.55, lt, lp); }
  else if (hasLamp) { stroke([[12, -84], [26, -52], [48, -58]], sk, 11); lamp(50, -54, 0.55, lt, lp); }
  else stroke([[12, -84], [20 + ph * 14, -46], [22 + ph * 22, -10]], sk, 11);
  ctx.restore();
}
function kapBack(lt, pose, hasLamp, o, nc) {
  const walk = pose === 'walk', climb = pose === 'climb', sit = pose === 'sit';
  const sk = nc(C.skin), skS = nc(C.skinSh), dh = nc(C.dhoti), dhS = nc(mix(C.dhoti, '#9A8A70', 0.3)), sh = nc(C.shawl), shS = nc(mix(C.shawl, '#5A2A10', 0.3)), hr = nc(C.topknot);
  const ph = walk ? Math.sin(lt * 5.2 + (o.phase || 0)) : 0, bob = walk ? -Math.abs(Math.cos(lt * 5.2 + (o.phase || 0))) * 5 : 0;
  const hipY = sit ? -100 : -138 + bob;
  if (hasLamp && (o.lampFlame ?? 1) > 0) glow(18, hipY - 70, 190, '255,180,80', 0.35 * (o.lampFlame ?? 1));
  // legs
  const lyL = climb ? -64 : -Math.max(0, ph) * 16, lyR = climb ? 0 : -Math.max(0, -ph) * 16;
  stroke([[-13, -50], [-14, lyL - 6]], sk, 14); ell(-14, lyL - 3, 12, 6, skS);
  stroke([[13, -50], [14, lyR - 6]], sk, 14); ell(14, lyR - 3, 12, 6, skS);
  poly([[-29, hipY - 12], [29, hipY - 12], [34 + ph * 5, -46], [-34 + ph * 5, -46 + (climb ? -14 : 0)]], dh);
  stroke([[0, hipY], [ph * 5, -48]], dhS, 4); rect(-29, hipY - 14, 58, 8, dhS);
  ctx.save(); ctx.translate(0, hipY); if (climb) ctx.scale(1, 0.94);
  // arms
  const sw = ph * 14;
  if (climb) { stroke([[-24, -84], [-34, -46], [-36, -14]], sk, 11); if (hasLamp) lamp(-40, -8, 0.55, lt, { flame: o.lampFlame ?? 1, wind: o.lampWind ?? 0 }); stroke([[24, -84], [40, -118], [46, -150]], sk, 11); }
  else { stroke([[-24, -84], [-32 - sw * 0.3, -46], [-30 - sw, -8]], sk, 11); stroke([[24, -84], [32, -52], [hasLamp ? 26 : 30 + sw, hasLamp ? -40 : -8]], sk, 11); }
  // torso + shawl
  poly([[-27, 6], [-30, -70], [-23, -92], [23, -92], [30, -70], [27, 6]], sk);
  poly([[-28, -92], [-6, -94], [30, -22], [28, 6], [4, 6], [-30, -48]], sh);
  stroke([[-14, -84], [18, -16]], shS, 4);
  const fl = Math.sin(lt * 2.4) * 4 + (o.lampWind ?? 0) * -8;
  poly([[-27, -92], [-11, -92], [-14 + fl, -18], [-29 + fl, -22]], shS);
  rect(-7, -108, 14, 16, sk);
  circ(0, -122, 24, sk); ell(0, -128, 24, 20, hr); circ(0, -150, 11, hr);
  if (hasLamp && (o.lampFlame ?? 1) > 0) {
    ctx.save(); ctx.globalAlpha *= 0.55 * (o.lampFlame ?? 1);
    stroke([[27, 4], [30, -70], [23, -92]], C.fire1, 3); ctx.beginPath(); ctx.arc(0, -124, 24, -0.6, 0.9); ctx.strokeStyle = C.fire1; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
export function kapilar(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const pose = o.pose || 'stand', hasLamp = o.lamp ?? true, nc = tinter(o);
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.globalAlpha *= a;
  if (o.shadow !== false && pose !== 'sit') ell(0, 2, 56, 8, 'rgba(20,10,10,0.25)');
  if (o.back) kapBack(lt, pose, hasLamp, o, nc); else kapSide(lt, pose, hasLamp, o, nc);
  ctx.restore();
}

// ======================================================================= DAUGHTERS
function sister(dx, col, i, side, lt, o, nc) {
  const walk = !!o.walk, wind = clamp(o.wind ?? 0, -1, 1);
  const bob = walk ? -Math.abs(Math.sin(lt * 5 + i * 1.4)) * 4 : 0, sw = walk ? Math.sin(lt * 5 + i * 1.4) : 0;
  const c = nc(col), cD = nc(mix(col, '#3A1A20', 0.3)), cL = nc(mix(col, '#FFF0E0', 0.4)), sk = nc(C.skin), hair = nc('#2A2024');
  ell(dx - 9 + sw * 6, -3, 9, 5, nc(C.skinSh)); ell(dx + 9 - sw * 6, -3, 9, 5, nc(C.skinSh));
  // skirt + border
  poly([[dx - 20, -120 + bob], [dx + 20, -120 + bob], [dx + 34 + sw * 3, -6], [dx - 34 + sw * 3, -6]], c);
  poly([[dx - 32 + sw * 3, -22], [dx + 32 + sw * 3, -22], [dx + 34 + sw * 3, -6], [dx - 34 + sw * 3, -6]], nc(mix(col, C.gold, 0.45)));
  stroke([[dx, -118 + bob], [dx + sw * 3, -24]], cD, 3);
  // davani tail in the wind
  const tx = dx + (Math.abs(wind) > 0.05 ? wind * 54 : -side * 20), wv = Math.sin(lt * 6 + i) * 5;
  poly([[dx - 12, -176 + bob], [dx - 2, -174 + bob], [tx + 8 + wv, -136 + bob], [tx - 6 + wv * 1.4, -130 + bob]], cL);
  // torso + davani band
  poly([[dx - 18, -120 + bob], [dx - 17, -168 + bob], [dx - 10, -178 + bob], [dx + 10, -178 + bob], [dx + 17, -168 + bob], [dx + 18, -120 + bob]], cD);
  poly([[dx - 16, -176 + bob], [dx - 4, -178 + bob], [dx + 20, -128 + bob], [dx + 19, -114 + bob], [dx + 6, -116 + bob], [dx - 18, -152 + bob]], cL);
  rect(dx - 5, -188 + bob, 10, 12, sk);
  circ(dx, -198 + bob, 18, sk); ell(dx, -205 + bob, 19, 13, hair); ell(dx - side * 15, -198 + bob, 7, 12, hair);
  circ(dx - side * 13, -210 + bob, 4, nc(C.jasmine)); circ(dx - side * 17, -204 + bob, 3.5, nc(C.jasmine));
  // inner arm to the clasp, outer arm holding the lamp
  stroke([[dx - side * 15, -170 + bob], [dx - side * 22, -140 + bob], [0, -116]], sk, 8);
  stroke([[dx + side * 15, -170 + bob], [dx + side * 22, -142 + bob], [dx + side * 2, -132 + bob]], sk, 8);
  lamp(dx + side * 2 - 13, -126 + bob, 0.42, lt, { wind, flame: o.flame ?? 1, seed: i * 7.1 + 2 });
}
export function daughters(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const nc = tinter(o);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ell(0, 2, 100, 9, 'rgba(20,10,10,0.22)');
  sister(-46, C.rose, 0, -1, lt, o, nc); sister(46, C.saffron, 1, 1, lt, o, nc);
  circ(0, -116, 7, nc(C.skin));
  ctx.restore();
}

// ======================================================================= A1 · THE HOOK: the rock at night, the flame column flares
const a1K = (lt) => (lt < -0.15 ? 0 : eo(clamp((lt + 0.15) / 0.45)));
export function a1Flame(lt) {
  const [dx, dy] = P.shk(lt, 0.05, 26, 0.55), k = a1K(lt);
  const push = 1 + 0.06 * eio(clamp((lt + 2) / 3.2));
  ctx.save(); ctx.translate(dx, dy); ctx.translate(540, 980); ctx.scale(push, push); ctx.translate(-540, -980);
  riverBg(lt, { night: true, y: 940, moon: [850, 300, 46], templeX: 170, templeS: 0.8, channels: [
    { xf: 540, xn: 560, amp: 120, fr: 3.6, ph: 0.2, wf: 14, wn: 300 }, { xf: 720, xn: 1000, amp: 90, fr: 5, ph: 2, wf: 8, wn: 140 }, { xf: 330, xn: -60, amp: 60, fr: 3, ph: 1, wf: 7, wn: 120 }] });
  // warm light over the riverbed
  glow(520, 1100, 900, '245,140,60', 0.3 * k);
  const RX = 540, RY = 1300, RS = 1.2, tx = RX - 20 * RS, ty = RY - 362 * RS;
  rock(RX, RY, RS, lt, { glow: 0.12 + 0.88 * k, night: true });
  // the flame's reflection in the pool
  if (k > 0) { ctx.save(); ctx.globalAlpha = 0.6 * k; for (let i = 0; i < 9; i++) { const yy = RY + 40 + i * 16, w = (200 - i * 16) * k + Math.sin(lt * 5 + i) * 24; rect(tx - w / 2 + Math.sin(lt * 3 + i * 1.7) * 14, yy, w, 5, i % 3 ? C.fire2 : C.fire1); } ctx.restore(); }
  // the small lamp on the top (always there), then the column grows out of it
  lamp(tx - 20, ty + 4, 0.9, lt, { flame: 1 - k * 0.5, seed: 1.7 });
  const fh = lerp(30, 640, k) * (1 + Math.sin(lt * 4.3) * 0.04), fw = lerp(24, 210, k);
  P.burst(tx + 10, ty - 160, lt, -0.02, { col: C.fire3, r: 600, n: 14 });
  P.burst(tx + 10, ty - 160, lt, 0.05, { col: C.fire1, r: 380, n: 12 });
  flameColumn(tx + 10, ty + 2, fh, fw, lt, k);
  sparks(tx + 10, ty - fh * 0.5, 260, 900, lt, 46, clamp(k * 1.5));
  sparks(tx + 10, ty - 10, 120, 380, lt + 7, 14, 0.4 + 0.6 * k);
  ctx.restore();
  P.flash(lt >= 0 ? 0.16 * (1 - clamp((lt - 0.02) / 0.25)) : 0, '#FFE9C4');
  P.vignette(0.55);
}

// ======================================================================= A1b · stylus scratching a blank palm leaf by lamplight
function a1bLeaf(lt) {
  rect(-300, -300, W + 600, H + 600, '#2A1C1A');
  glow(300, 1150, 1200, '245,150,60', 0.42);
  // teak desk edge
  rect(-300, 1180, W + 600, 900, '#4A2E1E'); rect(-300, 1180, W + 600, 14, '#6A4428');
  for (let i = 0; i < 6; i++) stroke([[-300, 1240 + i * 60], [W + 300, 1236 + i * 60 + Math.sin(i) * 10]], '#3E2618', 4);
  // older leaves stacked under
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.06);
  for (const [oy, c] of [[90, '#B79A62'], [56, '#CDB07A']]) { ctx.beginPath(); ctx.roundRect(-600, oy - 60, 1200, 120, 60); ctx.fillStyle = c; ctx.fill(); }
  // the leaf
  ctx.beginPath(); ctx.roundRect(-600, -80, 1200, 160, 80); ctx.fillStyle = C.leaf; ctx.fill();
  ctx.save(); ctx.clip();
  const lg = ctx.createRadialGradient(-360, 260, 20, -360, 260, 900); lg.addColorStop(0, 'rgba(255,200,110,0.55)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = lg; ctx.fillRect(-600, -80, 1200, 160);
  for (let i = 0; i < 9; i++) stroke([[-600, -64 + i * 16], [600, -62 + i * 16]], i % 2 ? '#D2B97C' : '#EFDDAA', 2);
  rect(-600, 52, 1200, 28, 'rgba(120,80,30,0.18)');
  ctx.restore();
  circ(-470, 0, 12, '#3A2418'); stroke([[-470, 0], [-520, 120], [-500, 220]], '#8A5A30', 5);
  // scratches: hatch grooves (no letters), the newest row follows the stylus
  const head = -380 + (lt + 0.35) * 900;
  const rowAt = (ry, x0, x1, sd) => {
    for (let x = x0, i = 0; x < x1; x += 13 + rnd(sd + i) * 6, i++) {
      const h = 16 + rnd(sd + i * 3) * 14;
      stroke([[x, ry - h / 2], [x + 7, ry + h / 2]], '#6A5034', 3);
      if (i % 5 === 2) stroke([[x - 4, ry + h / 2 + 4], [x + 20, ry + h / 2 + 4]], '#7A6040', 2);
    }
  };
  rowAt(-46, -400, 540, 11); rowAt(-6, -400, 520, 37);
  const sx = Math.min(head, 540), sy = 36;
  rowAt(sy, -400, sx, 71);
  ctx.restore();
  // stylus + faceless hand from the top right (in screen space, follows the head)
  const a = -0.06, hx = 540 + Math.cos(a) * sx - Math.sin(a) * sy, hy = 900 + Math.sin(a) * sx + Math.cos(a) * sy;
  const jx = Math.sin(lt * 40) * 3;
  stroke([[hx + jx, hy], [hx + 150 + jx, hy - 300]], '#5A5450', 9); stroke([[hx + jx, hy], [hx + 40 + jx, hy - 80]], '#8A8480', 4);
  poly([[hx + 120, hy - 250], [hx + 200, hy - 300], [hx + 600, hy - 600], [hx + 700, hy - 400], [hx + 260, hy - 200]], C.skinSh);
  ell(hx + 170, hy - 270, 70, 48, C.skin, -0.5);
  stroke([[hx + 112, hy - 230], [hx + 150, hy - 260]], C.skin, 22); stroke([[hx + 130, hy - 210], [hx + 170, hy - 240]], C.skinSh, 18);
  // dust flicks at the tip
  for (let i = 0; i < 6; i++) { const q = fract(lt * 3 + i / 6); ctx.save(); ctx.globalAlpha = 1 - q; circ(hx - 10 - q * 40 * rnd(i), hy - 10 - q * 50 * rnd(i + 3), 2.5, '#F6E2A8'); ctx.restore(); }
  // the lamp flame in the near foreground
  lamp(190, 1330, 4.4, lt, { seed: 5, wind: Math.sin(lt * 3) * 0.15 });
  P.vignette(0.55);
}

// ======================================================================= A2 · moonlit riverbed, Kapilar from behind walks to the glowing rock
function a2Walk(lt, d) {
  riverBg(lt, { night: true, y: 860, moon: [720, 520, 70], templeX: 190, templeS: 0.85, channels: [
    { xf: 600, xn: 1060, amp: 90, fr: 4, ph: 0.4, wf: 10, wn: 260 }, { xf: 460, xn: 60, amp: 90, fr: 3.4, ph: 2.2, wf: 9, wn: 200 }] });
  const pulse = 0.25 + 0.08 * Math.sin(lt * 3.1);
  glow(560, 900, 360, '245,150,60', pulse * 0.8);
  rock(560, 1030, 0.52, lt, { glow: pulse, night: true });
  lamp(550, 1030 - 0.52 * 362 + 2, 0.5, lt, { seed: 9 });
  // footprints + his long moon shadow toward camera
  const k = clamp(lt / d), fy = 1470 - k * 70, fs = 1.18 - k * 0.08, fx = 520 + Math.sin(lt * 2.6) * 4;
  for (let i = 0; i < 12; i++) { const yy = fy + 40 + i * 44 + i * i * 2, xx = fx + (i % 2 ? 18 : -18) + i * 2; ell(xx, yy, 9 + i * 0.8, 4 + i * 0.4, mix(C.sandSh, C.night, 0.6)); }
  ctx.save(); ctx.globalAlpha = 0.4; poly([[fx - 24, fy], [fx + 24, fy], [fx + 56, fy + 300], [fx + 40, fy + 520], [fx - 30, fy + 520], [fx - 44, fy + 300]], '#0E1024'); ell(fx + 6, fy + 560, 46, 50, '#0E1024'); ctx.restore();
  kapilar(fx, fy, fs, lt, { pose: 'walk', back: true, night: false, tint: ['#2A2C4A', 0.35], shadow: false });
  P.tag('WALK INTO FIRE?', 540, 340, lt, Wd('fire', 0) - (Wd('walk', 0) - 0.05), { size: 70, bg: C.fire3, rot: -0.04 });
  P.vignette(0.5);
}

// ======================================================================= A5 · golden wide of the Pennai at Tirukoilur
function a5River(lt, d) {
  const pan = lt * 14;
  riverBg(lt, { y: 760, sun: [820, 470, 110], templeX: 250, templeS: 1.25, pan });
  // tiny figures on the far bank
  for (let i = 0; i < 3; i++) P.person(560 + i * 50 + lt * 6 - pan * 0.2, 808, 0.11, { col: i === 1 ? C.saffron : C.dhoti, pose: 'march', t: lt + i });
  rock(600 - pan * 0.5, 1200, 0.72, lt);
  // egrets standing in the channels, a flock crossing the sky
  for (const [ex, ey, es, f] of [[250, 1020, 0.7, 0], [330, 1060, 0.6, 1], [880, 1120, 0.75, 1], [180, 1330, 0.9, 0]]) egret(ex - pan * 0.6, ey, es, lt, { flip: !!f, seed: ex });
  for (let i = 0; i < 6; i++) egret(-80 + lt * 110 + i * 70 + (i % 2) * 30, 380 + i * 22 + Math.sin(lt * 2 + i) * 6 - (i % 3) * 18, 0.65, lt, { fly: true, seed: i });
  palmyra(990 - pan * 1.2, 1640, 1.15, lt, '#2A3E2C');
  palmyra(1060 - pan * 1.2, 1700, 0.95, lt + 1, C.bankDk);
}

// ======================================================================= A6 · dusk: Kapilar alone on a stone bench, the empty place
function garland(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const pts = []; for (let j = 0; j <= 28; j++) { const v = j / 28, a = v * Math.PI; pts.push([Math.cos(a) * 70 - 6, -Math.sin(a) * 10 + Math.sin(v * 9) * 2]); }
  for (let j = 0; j <= 28; j++) { const v = j / 28, a = Math.PI + v * Math.PI; pts.push([Math.cos(a) * 64 + 4, -Math.sin(a) * 6 - 2]); }
  pts.forEach(([px, py], i) => { circ(px, py - 4, 7, i % 4 ? '#E9DEC0' : '#C8B48A'); circ(px - 1.5, py - 6, 3, '#F6F0DE'); });
  ell(70, -4, 9, 5, '#6A7A4A', 0.3);
  ctx.restore();
}
function a6Friend(lt, d, t) {
  const HZ = 1010;
  P.bg(lt, { bands: DUSK, sun: [760, HZ - 70, 120], sunCol: '#FFD9A0', horizon: HZ });
  // the far hill (Parambu) greys out after 'lost'
  const gk = eio(clamp((lt - (t.lost - t.a6)) / 1.8));
  ctx.save(); ctx.globalAlpha = 1 - gk * 0.45;
  const hc = mix(mix(C.bank, C.dusk2, 0.35), '#8E8896', gk);
  ctx.beginPath(); ctx.moveTo(700, HZ + 4); ctx.bezierCurveTo(760, HZ - 110, 820, HZ - 170, 880, HZ - 168); ctx.bezierCurveTo(950, HZ - 160, 1000, HZ - 90, 1100, HZ + 4); ctx.closePath(); ctx.fillStyle = hc; ctx.fill();
  ctx.beginPath(); ctx.moveTo(840, HZ - 166); ctx.bezierCurveTo(900, HZ - 120, 940, HZ - 60, 1000, HZ + 4); ctx.lineTo(1100, HZ + 4); ctx.bezierCurveTo(1000, HZ - 90, 950, HZ - 160, 880, HZ - 168); ctx.closePath(); ctx.fillStyle = mix(hc, '#2A2030', 0.25); ctx.fill();
  ctx.restore();
  P.hills(HZ + 6, mix(C.dusk2, C.bankDk, 0.5), 4.1, 24);
  // dusty plain bands
  rect(-300, HZ + 30, W + 600, 900, mix(C.sandSh, C.dusk2, 0.45));
  rect(-300, HZ + 120, W + 600, 900, mix(C.sandSh, C.dusk2, 0.3));
  rect(-300, 1300, W + 600, 900, mix(C.sand, C.dusk3, 0.35));
  for (let i = 0; i < 10; i++) circ(80 + i * 110 + rnd(i) * 40, HZ + 26 - rnd(i * 2) * 10, 16 + rnd(i * 3) * 16, mix(C.bankDk, C.dusk2, 0.4));
  // the big tree framing the left and the top
  const tc = mix(C.bankDk, C.dusk1, 0.35);
  const bark = mix(tc, '#2A1C16', 0.35);
  // long limb reaching right across the top, leaf clusters hanging from it
  ctx.strokeStyle = bark; ctx.lineCap = 'round'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(150, 900); ctx.quadraticCurveTo(320, 380, 860, 250); ctx.stroke();
  ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(560, 320); ctx.quadraticCurveTo(700, 380, 780, 470); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const v = i / 11, bx = lerp(300, 1000, v), by = lerp(360, 200, v) + Math.sin(i * 2.1) * 40, sw = Math.sin(lt * 0.8 + i) * 4;
    circ(bx + sw, by + 18, 80 + rnd(i * 4) * 40, mix(tc, '#000', 0.14));
    circ(bx + sw, by, 70 + rnd(i * 4) * 36, i % 3 ? tc : mix(tc, C.bank, 0.18));
  }
  for (let i = 0; i < 5; i++) circ(700 + i * 50 + Math.sin(lt * 0.9 + i) * 4, 460 + (i % 2) * 40, 40 + rnd(i * 9) * 16, tc);
  neem(150, 1400, 2.1, lt, tc, 3);
  // ground shadow of the canopy
  ctx.save(); ctx.globalAlpha = 0.25; ell(420, 1400, 520, 40, '#2A1A2A'); ctx.restore();
  // stone bench
  const GY = 1450, ST = GY - 130;
  ell(590, GY + 4, 360, 24, 'rgba(30,15,25,0.35)');
  rect(340, ST + 30, 84, GY - ST - 30, '#7E6E68'); rect(388, ST + 30, 36, GY - ST - 30, '#655650');
  rect(760, ST + 30, 84, GY - ST - 30, '#7E6E68'); rect(808, ST + 30, 36, GY - ST - 30, '#655650');
  rect(290, ST, 600, 40, '#A8948C'); rect(290, ST, 600, 9, '#C9B8AC'); rect(290, ST + 32, 600, 9, '#76665F');
  // Kapilar seated, facing the empty place; lamp on the bench beside him
  kapilar(420, GY, 1.3, lt, { pose: 'sit', lamp: false, tint: [C.dusk2, 0.18] });
  lamp(575, ST, 1.1, lt, { seed: 4, wind: Math.sin(lt * 0.9) * 0.2 });
  // the empty place: wilted jasmine garland + fallen petals
  garland(745, ST, 1.18, lt);
  for (let i = 0; i < 7; i++) ell(640 + rnd(i) * 240, GY + 6 + rnd(i * 3) * 50, 6, 3.5, '#D8CCAA', rnd(i));
  // neem leaves drifting down
  for (let i = 0; i < 9; i++) {
    const q = fract(lt * 0.18 + rnd(i * 2.1)), lx = 200 + rnd(i * 5.3) * 800 + Math.sin(lt * 1.3 + i) * 40, ly = 300 + q * 1100;
    ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI); ell(lx, ly, 10, 4, i % 2 ? '#6E7A3A' : '#A89A4A', lt * 2 + i); ctx.restore();
  }
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { poet: Wd('poet', 0), walk: Wd('walk', 0), fire: Wd('fire', 0), stop: Wd('Stop', 1), tiru: Wd('Tirukoilur', 2), pennai: Wd('Pennai', 2),
    kap: Wd('Kapilar', 3), lost: Wd('lost', 3), pari: Wd('Pari', 3) };
  const a1b = t.poet - 0.05, a2 = t.walk - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);
  t.a6 = a6;

  // A1 · HOOK: night, the granite rock in the dark river, a flame column flares on top (no figure)
  add({ id: 'a1-flame', at: 0, cam: [540, 980], zoom: 0.05, note: 'night over the pale Pennai riverbed (stars, small moon, faint gopuram far left): the big pink-grey granite rock in a dark pool, a tall gold-orange flame column already flaring out of a tiny clay lamp on its top at frame 0, crimson + gold star bursts, shake, sparks rising to the stars, warm light on the rock and its reflection, slow push in (no figure)', draw: (lt) => {
    a1Flame(lt); P.grain(); P.border();
  } });
  cue(0, 'swell', { gain: 0.8 }); cue(0.05, 'sizzle', { gain: 0.7 });

  // A1b · close-up: a stylus scratching a blank palm leaf by lamplight
  add({ id: 'a1b-leaf', at: a1b, cam: [540, 980], zoom: 0.04, note: 'close-up in a dark warm room: a long blank palm leaf on a teak desk, a faceless hand drives an iron stylus along it leaving only hatch-scratch grooves (no letters), a big clay lamp flame glows in the near foreground', draw: (lt) => {
    a1bLeaf(lt); P.grain(); P.border();
  } });
  cue(a1b + 0.03, 'chisel', { gain: 0.35 });

  // A2 · moonlit riverbed, Kapilar from behind walking toward the glowing rock
  add({ id: 'a2-walk', at: a2, cam: [540, 1100], zoom: 0.04, note: 'moonlit riverbed: Kapilar (cream dhoti, ochre shawl, grey topknot) seen from behind walking away with the lamp glowing in front of him, footprints and a long shadow toward camera, the rock ahead faintly glowing with a tiny lamp on top, moon low behind it (WALK INTO FIRE?)', draw: (lt, d) => {
    a2Walk(lt, d); P.grain(); P.border();
  } });
  cue(t.fire, 'heartbeat', { gain: 0.45 });

  // A3 · mini map over a Kallakurichi travel poster + STOP 29 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Kallakurichi 29 / 38) over a golden Kallakurichi travel poster: banded gold sky and sun, the sandy Pennai with braided blue channels, the small granite rock, the plain gopuram on the far bank; STOP 29 / 38 ticket', draw: (lt) => {
    riverBg(lt, { y: 1000, sun: [800, 340, 130], templeX: 820, templeS: 1.1, pan: lt * 16 });
    rock(300 - lt * 10, 1300, 0.42, lt);
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), C.night);
    drawMini(ctx, TNS.TN, { ep: 29, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 29);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Kallakurichi (ep 29)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 29, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · golden wide of the Pennai at Tirukoilur
  add({ id: 'a5-river', at: a5, cam: [540, 1050], zoom: 0.035, note: 'golden wide of the Pennai at Tirukoilur: gold banded sky + sun, far green bank with neem clumps and palmyras, the plain stepped gopuram silhouette, tiny faceless figures on the bank, the broad pale sandy riverbed with braided blue channels, the rounded granite rock in a pool in the middle, white egrets standing in the channels and a flock crossing the sky, palmyras framing the right, slow parallax pan (TIRUKOILUR, PENNAI RIVER)', draw: (lt, d) => {
    a5River(lt, d);
    P.tag('TIRUKOILUR', 540, 290, lt, t.tiru - a5 + 0.15, { size: 84, bg: C.chDeep, rot: -0.03 });
    P.tag('PENNAI RIVER', 700, 1420, lt, t.pennai - a5, { size: 64, bg: C.bankDk, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5 + 0.15, 'slide', { gain: 0.45 }); cue(t.pennai, 'slide', { gain: 0.35 });

  // A6 · dusk: Kapilar sits alone on a stone bench; the empty place with a wilted garland; the far hill greys out
  add({ id: 'a6-friend', at: a6, cam: [560, 1150], zoom: 0.035, note: 'violet-rose dusk, low sun: a big dark neem tree frames the left and top, under it a granite stone bench; Kapilar sits alone at its left end facing right, his small clay lamp burning on the bench beside him, the right half EMPTY with a wilted jasmine garland and fallen petals; far on the horizon a small hill (Parambu) slowly greys out; neem leaves drift down (KAPILAR, PARI)', draw: (lt, d) => {
    a6Friend(lt, d, t);
    P.tag('KAPILAR', 420, 960, lt, t.kap - a6, { size: 70, bg: C.shawl, rot: -0.04 });
    P.tag('PARI', 760, 1130, lt, t.pari - a6, { size: 66, bg: '#6E6A78', rot: 0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(t.kap, 'bell', { gain: 0.35 }); cue(t.pari, 'bell', { gain: 0.25 });
}
