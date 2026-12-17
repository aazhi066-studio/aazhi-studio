// v68 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #36 Chengalpattu: the Seven Pagodas of Mamallapuram, legend vs record.
// Episode device: THE TIDE THAT PULLS BACK + THE SEVEN OUTLINES (one solid granite temple, six pale cyan ghost outlines).
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the CURRENT transform; they never call grain/border):
//   C                                   colour code (ART.md): sea[3] (deep, teal, light) foam wet sand sandDk granite[3] (mid, dark, lit)
//                                       granShadow brick mortar dawn[3] sun dusk[3] night[2] moon ghost navy skin veshti page cover
//                                       crimson ink cream  + extras: hull, sail, kelp, gold
//   shoreTemple(x, y, s, lt, o={})      two plain stepped granite towers (tall ~520*s, short ~330*s) + low hall on a rock plinth.
//                                       y = base line (bottom of the plinth). Width ~ 760*s. o.light 'right'(default)|'left',
//                                       o.wet 0..1, o.a, o.tint [hex, k] (e.g. ['#5A7AA8', .45] for cold moonlight).
//                                       Returns { top: [x, y] of the tall tower's finial, w }.
//   ghostTower(x, y, s, lt, o={})       one lost temple: pale cyan dashed stepped-tower outline ~420*s tall (~170*s wide) + soft glow.
//                                       o.flicker 0..1, o.a, o.solid 0..1 (plain granite fill), o.brick 0..1 (red brick + mortar),
//                                       o.seed (default from x). y = base.
//   seaPlane(yWater, lt, o={})          full-width flat sea from yWater down. o.night, o.calm 0..1, o.edge 0..1 (foam line at yWater,
//                                       default 1), o.moonX (night glints column, default 760), o.reflect fn(ctx) drawn mirrored about
//                                       yWater + wobbled at o.reflectA (default .45), o.cols [far, mid, near] override.
//   seabed(y0, y1, lt, o={})            exposed wet seabed between y0 (far waterline) and y1 (near), perspective. o.stones 0..1 reveals
//                                       3 rows of cut granite blocks + loose blocks; o.water 0..1 water slides back in from y0 toward y1.
//   sunkenCity(x, y, s, lt, o={})       9 stepped towers + flat walls, ~1000*s wide, tallest ~470*s, y = ground. o.water 0..1 (sea rises
//                                       from y to above the tallest tip; covers down to y + o.below, default 240*s), o.ghost (cyan
//                                       dashed), o.a. Returns { top } (y of the tallest finial).
//   a1Hook(lt)                          the hook shot (full frame incl. shake). Continuous for lt in [-2, 1.5]. Slam at A1.tS (0.45).
//   EXTRAS: A1 {tS}, tower(x, y, w, h, o) generic stepped tower, ship(x, y, s, lt, o) flagless ship (o.flip = sail to the LEFT),
//           glow(x, y, r, hex, a), fin() grain + border in identity transform.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, setCtx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  sea: ['#16484F', '#2E7A7E', '#5FA8A3'], foam: '#F3EEDF',
  wet: '#7A6A55', sand: '#D9C09A', sandDk: '#A88E68',
  granite: ['#8E8A86', '#6E6A68', '#C9BFB0'], granShadow: '#4B4746',
  brick: '#A9473A', mortar: '#D8B49A',
  dawn: ['#F6D9A6', '#EEAE80', '#E07A55'], sun: '#FBE3A1',
  dusk: ['#E0794A', '#9C3E52', '#3E2A4A'],
  night: ['#101A2E', '#1E2F4E'], moon: '#F3EBD0',
  ghost: '#BFE6E2',
  navy: '#2C3A5C', skin: '#6B4630', veshti: '#EFE6D0', page: '#EFE6D0', cover: '#5A3A28',
  crimson: '#C8243A', ink: '#1A1414', cream: '#F4ECD8',
  // extras
  hull: '#4A3428', sail: '#F1E6CC', kelp: '#3D4A2E', gold: '#E9B23C',
};
export const A1 = { tS: 0.45 };
const mix = P.mix;

// ---------- local primitives ----------
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
const path = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
const poly = (pts, col) => { ctx.fillStyle = col; path(pts); ctx.fill(); };
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };

export function glow(x, y, r, hex, a) {
  if (a <= 0 || r <= 0) return;
  const rgb = hexRgb(hex);
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function fin() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; P.grain(); P.border(); ctx.restore(); }

// ---------- stepped tower geometry ----------
// outline of a plain stepped pyramidal tower, local coords: base centre (0,0), up = -y. Returns {pts, ledges:[{y,w,h}], body}
function towerGeom(w, h, n = 4) {
  const bodyH = 0.3 * h, tierH = (0.56 * h) / n, left = [[-w / 2, 0], [-w / 2, -bodyH]], ledges = [];
  let y = -bodyH;
  for (let i = 0; i < n; i++) {
    const tw = lerp(0.84, 0.36, n > 1 ? i / (n - 1) : 0) * w, lw = tw + 0.08 * w, lh = tierH * 0.24;
    left.push([-lw / 2, y], [-lw / 2, y - lh], [-tw / 2, y - lh], [-tw / 2, y - tierH]);
    ledges.push({ y, w: lw, h: lh, tw, th: tierH });
    y -= tierH;
  }
  const cw = 0.3 * w;
  left.push([-cw * 0.4, y], [-cw / 2, y - 0.035 * h], [-cw * 0.44, y - 0.075 * h], [-cw * 0.2, y - 0.1 * h]);
  y -= 0.1 * h;
  left.push([-0.035 * w, y], [-0.035 * w, y - 0.025 * h], [0, y - 0.04 * h]);
  const right = left.slice(0, -1).reverse().map(([x, yy]) => [-x, yy]);
  return { pts: [...left, ...right], ledges, bodyH, top: -h };
}

// generic plain stepped tower. o.cols {mid, lit, dark}, o.light 'right'|'left', o.n tiers, o.door bool, o.wet 0..1
export function tower(x, y, w, h, o = {}) {
  const cols = o.cols || { mid: C.granite[0], lit: C.granite[2], dark: C.granite[1] }, g = towerGeom(w, h, o.n || 4), side = o.light === 'left' ? -1 : 1;
  ctx.save(); ctx.translate(x, y);
  path(g.pts); ctx.fillStyle = cols.mid; ctx.fill();
  ctx.save(); path(g.pts); ctx.clip();
  // lit plane on the light side, dark plane on the shadow edge
  ctx.fillStyle = cols.lit; ctx.fillRect(side > 0 ? w * 0.06 : -w / 2 - 2, -h - 10, w / 2 - w * 0.06 + 2, h + 12);
  ctx.fillStyle = cols.dark; ctx.fillRect(side > 0 ? -w / 2 - 2 : w * 0.3, -h - 10, w * 0.2 + 2, h + 12);
  // ledge shadows (each cornice throws a flat shadow strip on the tier below it) + cornice lit tops
  for (const l of g.ledges) {
    ctx.fillStyle = cols.dark; ctx.globalAlpha = 0.75; ctx.fillRect(-w / 2, l.y, w, Math.max(2, l.h * 0.55));
    ctx.globalAlpha = 1; ctx.fillStyle = mix(cols.lit, '#ffffff', 0.15); ctx.fillRect(-l.w / 2, l.y - l.h, l.w, Math.max(1.5, l.h * 0.28));
  }
  ctx.fillStyle = cols.dark; ctx.globalAlpha = 0.6; ctx.fillRect(-w / 2, -g.bodyH, w, Math.max(2, h * 0.018)); ctx.globalAlpha = 1;
  // plain pilasters on the body (flat vertical strips, no figures)
  ctx.fillStyle = mix(cols.mid, cols.dark, 0.5); ctx.globalAlpha = 0.45;
  for (const f of [-0.36, 0.36]) ctx.fillRect(f * w - w * 0.025, -g.bodyH, w * 0.05, g.bodyH);
  ctx.globalAlpha = 1;
  if (o.door) { ctx.fillStyle = mix(cols.dark, '#000000', 0.45); ctx.fillRect(-w * 0.09, -g.bodyH * 0.62, w * 0.18, g.bodyH * 0.62); }
  if (o.wet > 0) {
    ctx.globalAlpha = 0.22 * o.wet; ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 5; i++) ctx.fillRect(side * w * (0.1 + i * 0.07), -h * (0.1 + 0.15 * rnd(i + x)), Math.max(1.5, w * 0.012), h * (0.25 + 0.3 * rnd(i * 3 + x)));
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.restore();
  return g;
}

// ---------- shoreTemple ----------
export function shoreTemple(x, y, s, lt, o = {}) {
  const wet = clamp(o.wet || 0), tint = o.tint, side = o.light === 'left' ? -1 : 1;
  const tone = (c) => { let k = tint ? mix(c, tint[0], tint[1]) : c; if (wet) k = mix(k, '#2E2C2C', wet * 0.35); return k; };
  const cols = { mid: tone(C.granite[0]), lit: tone(C.granite[2]), dark: tone(C.granite[1]) }, sh = tone(C.granShadow);
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  // rock plinth (low, irregular, flat planes)
  poly([[x - 390 * s, y], [x - 360 * s, y - 50 * s], [x - 250 * s, y - 72 * s], [x + 120 * s, y - 78 * s], [x + 300 * s, y - 64 * s], [x + 385 * s, y - 30 * s], [x + 400 * s, y]], sh);
  poly([[x - 330 * s, y - 52 * s], [x - 250 * s, y - 72 * s], [x + 120 * s, y - 78 * s], [x + 300 * s, y - 64 * s], [x + 290 * s, y - 50 * s], [x - 300 * s, y - 44 * s]], cols.dark);
  const by = y - 66 * s;
  // short tower (left) + low flat hall between + tall tower (right)
  tower(x - 170 * s, by, 150 * s, 330 * s, { cols, light: o.light, n: 4, wet, door: true });
  ctx.fillStyle = cols.mid; ctx.fillRect(x - 110 * s, by - 120 * s, 190 * s, 120 * s);
  ctx.fillStyle = side > 0 ? cols.lit : cols.dark; ctx.fillRect(x - 110 * s, by - 132 * s, 190 * s, 16 * s);
  ctx.fillStyle = cols.dark; ctx.globalAlpha *= 0.7; ctx.fillRect(x - 110 * s, by - 116 * s, 190 * s, 10 * s); ctx.globalAlpha /= 0.7;
  tower(x + 120 * s, by, 205 * s, 520 * s, { cols, light: o.light, n: 5, wet, door: true });
  // low plain enclosure wall in front
  ctx.fillStyle = cols.dark; ctx.fillRect(x - 330 * s, by - 46 * s, 660 * s, 46 * s);
  ctx.fillStyle = cols.lit; ctx.fillRect(x - 336 * s, by - 54 * s, 672 * s, 10 * s);
  ctx.fillStyle = sh; ctx.globalAlpha *= 0.5; for (let i = 0; i < 9; i++) ctx.fillRect(x - 310 * s + i * 76 * s, by - 40 * s, 3 * s, 36 * s);
  ctx.restore();
  return { top: [x + 120 * s, by - 520 * s], w: 780 * s };
}

// ---------- ghostTower ----------
export function ghostTower(x, y, s, lt, o = {}) {
  const w = 170 * s, h = 420 * s, seed = o.seed ?? x * 0.013, fl = clamp(o.flicker ?? 0.5);
  const sh = 0.5 + 0.5 * Math.sin(lt * 9 + seed * 7) * Math.sin(lt * 3.3 + seed * 3), jit = (rnd(Math.floor(lt * 14) + seed * 31) - 0.5);
  const a = clamp((o.a ?? 1) * (1 - fl * 0.55 * sh - fl * 0.25 * Math.max(0, jit)));
  const solid = clamp(o.solid || 0), brick = clamp(o.brick || 0);
  if (a <= 0.01) return;
  const g = towerGeom(w, h, 4);
  ctx.save(); ctx.globalAlpha *= a;
  // soft glow
  ctx.save(); ctx.globalAlpha *= 0.35 * (1 - Math.max(solid, brick) * 0.6); glow(x, y - h * 0.45, h * 0.75, C.ghost, 0.5); ctx.restore();
  if (solid > 0) { ctx.save(); ctx.globalAlpha *= solid; tower(x, y, w, h, { n: 4, light: o.light }); ctx.restore(); }
  if (brick > 0) {
    ctx.save(); ctx.globalAlpha *= brick; ctx.translate(x, y);
    path(g.pts); ctx.fillStyle = C.brick; ctx.fill(); ctx.clip();
    ctx.fillStyle = mix(C.brick, '#000000', 0.25); ctx.fillRect(-w / 2, -h, w * 0.22, h);
    ctx.fillStyle = mix(C.brick, '#FFFFFF', 0.12); ctx.fillRect(w * 0.08, -h, w * 0.42, h);
    ctx.strokeStyle = C.mortar; ctx.lineWidth = Math.max(1, 1.6 * s * 2); ctx.globalAlpha *= 0.85;
    const rh = Math.max(5, 15 * s);
    for (let r = 0, yy = 0; yy > -h; r++, yy -= rh) {
      ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke();
      for (let xx = -w / 2 + (r % 2 ? rh * 1.1 : 0); xx < w / 2; xx += rh * 2.2) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy - rh); ctx.stroke(); }
    }
    ctx.restore();
  }
  // dashed outline
  const oa = 1 - Math.max(solid, brick) * 0.75;
  if (oa > 0) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= oa;
    if (o.halo ?? true) { // dark under-stroke so the pale outline reads on light skies too
      ctx.save(); ctx.strokeStyle = 'rgba(22,40,58,0.45)'; ctx.lineWidth = Math.max(6, 15 * s); ctx.lineJoin = 'round'; path(g.pts); ctx.stroke(); ctx.restore();
    }
    ctx.shadowColor = 'rgba(191,230,226,0.9)'; ctx.shadowBlur = 14 * s + 4;
    ctx.strokeStyle = C.ghost; ctx.lineWidth = Math.max(3, 7 * s); ctx.lineJoin = 'round';
    ctx.setLineDash([Math.max(4, 18 * s), Math.max(3, 11 * s)]); ctx.lineDashOffset = -lt * 30 * s;
    path(g.pts); ctx.stroke();
    ctx.lineWidth = Math.max(1.5, 4 * s); ctx.globalAlpha *= 0.6;
    for (const l of g.ledges) { ctx.beginPath(); ctx.moveTo(-l.w / 2, l.y - l.h); ctx.lineTo(l.w / 2, l.y - l.h); ctx.stroke(); }
    ctx.setLineDash([]); ctx.restore();
  }
  ctx.restore();
}

// ---------- seaPlane ----------
let OFF = null;
function offscreen() {
  if (!OFF) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF = c; }
  return OFF;
}
export function seaPlane(yWater, lt, o = {}) {
  const night = !!o.night, calm = clamp(o.calm ?? 0.3), depth = Math.max(10, H + 300 - yWater);
  const cols = o.cols || (night ? ['#1F4F5A', '#123A44', '#0A2730'] : [mix(C.sea[2], C.sea[1], 0.35), C.sea[1], C.sea[0]]);
  ctx.fillStyle = cols[0]; ctx.fillRect(-300, yWater, W + 600, depth);
  // wave bands (thicker nearer)
  const bands = [[0.06, cols[0], cols[1], 0.5], [0.16, cols[1], cols[1], 0], [0.36, cols[1], cols[2], 0.55], [0.62, cols[2], cols[2], 0]];
  bands.forEach(([f, c1, c2, k], i) => {
    const yy = yWater + f * f * 0 + f * Math.min(depth, 1100), amp = (2 + 10 * f * 2) * (1 - calm * 0.75);
    ctx.beginPath(); ctx.moveTo(-300, H + 300);
    for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, yy + Math.sin(x * (0.012 - f * 0.004) + lt * (1.1 + i * 0.3) + i * 2) * amp);
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = k ? mix(c1, c2, k) : c1; ctx.fill();
  });
  // reflection (mirrored about yWater, wobbled strips)
  if (o.reflect) {
    const off = offscreen(), g = off.getContext('2d'), main = ctx;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.setTransform(1, 0, 0, -1, 0, 2 * yWater);
    setCtx(g); try { o.reflect(g); } finally { setCtx(main); g.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.save(); ctx.globalAlpha *= o.reflectA ?? 0.45;
    const sh = 10;
    for (let yy = yWater; yy < Math.min(H, yWater + 900); yy += sh) {
      const dd = (yy - yWater) / 400, dx = Math.sin(yy * 0.07 + lt * 2.6) * (2 + 10 * dd) * (1 - calm * 0.5);
      ctx.drawImage(off, 0, yy, W, sh, dx, yy, W, sh);
    }
    ctx.restore();
  }
  // moving highlight dashes
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const f = rnd(i * 1.7 + 3), yy = yWater + f * f * Math.min(depth, 1100) + 6, sp = (12 + 30 * f) * (i % 2 ? 1 : -1);
    const len = (14 + 90 * f) * (0.6 + rnd(i) * 0.8), x = fract(rnd(i * 5.3) + lt * sp / 1400) * (W + 400) - 200;
    ctx.globalAlpha = (0.2 + 0.25 * Math.sin(lt * 2 + i)) * (1 - calm * 0.4);
    ctx.fillStyle = night ? '#4E8790' : C.sea[2]; ctx.fillRect(x, yy, len, Math.max(2, 2 + 5 * f));
  }
  ctx.restore();
  if (night) {
    const mx = o.moonX ?? 760; ctx.save(); ctx.fillStyle = C.moon;
    for (let i = 0; i < 26; i++) {
      const f = i / 26, yy = yWater + 8 + f * f * 700, ww = (20 + 80 * f) * (0.5 + 0.5 * Math.sin(lt * 3 + i * 1.9));
      ctx.globalAlpha = 0.5 * (1 - f * 0.6); ctx.fillRect(mx - ww / 2 + Math.sin(i * 2.1 + lt) * 30 * f, yy, ww, 2 + 4 * f);
    }
    ctx.restore();
  }
  // foam edge at yWater
  const ea = o.edge ?? 1;
  if (ea > 0) {
    ctx.save(); ctx.globalAlpha *= ea * (night ? 0.45 : 0.8); ctx.strokeStyle = C.foam; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 16) { const yy = yWater + Math.sin(x * 0.03 + lt * 2) * 1.5; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.stroke(); ctx.restore();
  }
}

// ---------- seabed ----------
export function seabed(y0, y1, lt, o = {}) {
  const span = y1 - y0, py = (v) => y0 + span * Math.pow(v, 1.5), sc = (v) => 0.25 + 0.75 * v;
  const stones = clamp(o.stones || 0), water = clamp(o.water || 0);
  // banded wet sand, darker + bluer far away
  for (let i = 0; i < 6; i++) { const v = i / 6; ctx.fillStyle = mix(mix(C.wet, C.sea[0], 0.3 * (1 - v)), '#5E5040', 0.25 * (i % 2)); ctx.fillRect(-300, py(v), W + 600, py((i + 1) / 6) - py(v) + 2); }
  // ripple lines
  ctx.save(); ctx.strokeStyle = mix(C.wet, '#000000', 0.25); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 16; i++) {
    const v = (i + 0.5) / 16, yy = py(v); ctx.lineWidth = 1 + 3 * v; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 20) { const q = yy + Math.sin(x * 0.02 / sc(v) + i) * 4 * sc(v); x === -300 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); }
    ctx.stroke();
  }
  ctx.restore();
  // puddles reflecting the sky
  for (let i = 0; i < 9; i++) {
    const v = 0.12 + 0.85 * rnd(i * 2.3 + 1), x = rnd(i * 4.1 + 7) * (W + 200) - 100, rx = (50 + 80 * rnd(i)) * sc(v), yy = py(v);
    ell(x, yy, rx, rx * 0.16, mix(C.sea[2], '#DCEBE6', 0.35));
    ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * Math.sin(lt * 2 + i); ctx.fillStyle = '#F4F8F2'; ctx.fillRect(x - rx * 0.5, yy - 1, rx * 0.6, Math.max(1.5, 3 * sc(v))); ctx.restore();
  }
  // glistening streaks
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const v = rnd(i * 3.7 + 2), x = rnd(i * 1.3 + 5) * (W + 200) - 100, len = (50 + 160 * rnd(i + 8)) * sc(v);
    ctx.globalAlpha = clamp(0.15 + 0.3 * Math.sin(lt * 2.4 + i * 1.7)); ctx.fillStyle = '#EEE6D2'; ctx.fillRect(x, py(v), len, Math.max(1.5, 4 * sc(v)));
  }
  ctx.restore();
  // kelp strands lying on the sand
  ctx.save(); ctx.strokeStyle = C.kelp; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const v = 0.2 + 0.78 * rnd(i * 5.9 + 4), x = rnd(i * 2.9 + 11) * W, yy = py(v), k = sc(v), len = 90 * k;
    ctx.lineWidth = 3 + 6 * k; ctx.beginPath();
    for (let j = 0; j <= 8; j++) { const u = j / 8, xx = x + u * len, q = yy + Math.sin(u * 7 + i + lt * 0.8) * 7 * k; j ? ctx.lineTo(xx, q) : ctx.moveTo(xx, q); }
    ctx.stroke();
  }
  ctx.restore();
  // cut granite blocks: three buried wall lines + loose blocks
  if (stones > 0) {
    const rows = [[0.32, -80, 9, 0.05], [0.52, 40, 8, -0.03], [0.76, -140, 7, 0.04]];
    rows.forEach(([v, x0, n, tilt], r) => {
      const k = sc(v), bw = 118 * k, bh = 44 * k, gap = 8 * k;
      for (let j = 0; j < n; j++) {
        const th = r * 0.14 + (j / n) * 0.55, a = seg(stones, th, th + 0.25); if (a <= 0) continue;
        const bx = x0 + j * (bw + gap) + W * 0.08, byy = py(v) + j * (bw + gap) * tilt - (1 - eo(a)) * -bh * 0.6;
        blockAt(bx, byy, bw, bh, k, a, r * 10 + j);
      }
    });
    for (let i = 0; i < 4; i++) {
      const a = seg(stones, 0.5 + i * 0.1, 0.75 + i * 0.1); if (a <= 0) continue;
      const v = 0.42 + 0.5 * rnd(i * 7.7 + 3), k = sc(v);
      ctx.save(); ctx.translate(rnd(i * 3.3 + 1) * W * 0.85 + 60, py(v) + 30 * k); ctx.rotate((rnd(i) - 0.5) * 0.6);
      blockAt(0, 0, 90 * k, 40 * k, k, a, 50 + i); ctx.restore();
    }
  }
  // water sliding back in from the far side
  if (water > 0) {
    const wy = lerp(y0, y1, water * water * 0.4 + water * 0.6);
    ctx.save(); ctx.globalAlpha *= 0.88;
    ctx.beginPath(); ctx.moveTo(-300, y0 - 4);
    ctx.lineTo(W + 300, y0 - 4);
    for (let x = W + 300; x >= -300; x -= 20) ctx.lineTo(x, wy + Math.sin(x * 0.018 + lt * 2.4) * 10 + Math.sin(x * 0.05 - lt * 3) * 4);
    ctx.closePath();
    const gg = ctx.createLinearGradient(0, y0, 0, wy); gg.addColorStop(0, C.sea[0]); gg.addColorStop(1, mix(C.sea[1], C.sea[2], 0.5));
    ctx.fillStyle = gg; ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = C.foam; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 16) { const q = wy + Math.sin(x * 0.018 + lt * 2.4) * 10 + Math.sin(x * 0.05 - lt * 3) * 4; x === -300 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); }
    ctx.stroke(); ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const q = wy - 22 + Math.sin(x * 0.02 + lt * 2) * 6; x === -300 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); } ctx.stroke();
    ctx.restore();
  }
}
function blockAt(x, y, w, h, k, a, seed) {
  ctx.save(); ctx.globalAlpha *= a;
  ell(x + w / 2, y + h + 2 * k, w * 0.6, h * 0.25, 'rgba(40,32,26,0.45)');
  poly([[x, y], [x + w, y], [x + w + 10 * k, y - 12 * k], [x + 10 * k, y - 12 * k]], C.granite[2]);
  ctx.fillStyle = mix(C.granite[0], C.wet, 0.25); ctx.fillRect(x, y, w, h);
  poly([[x + w, y], [x + w + 10 * k, y - 12 * k], [x + w + 10 * k, y + h - 12 * k], [x + w, y + h]], C.granShadow);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + w * 0.1, y + 3 * k, w * (0.3 + 0.3 * rnd(seed)), Math.max(1, 2.5 * k));
  ctx.fillStyle = mix(C.granite[1], C.wet, 0.3); ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.restore();
}

// ---------- sunkenCity ----------
const CITY_BACK = [[-360, 300], [-150, 360], [80, 330], [300, 290]];
const CITY_FRONT = [[-440, 250], [-250, 340], [-20, 470], [210, 380], [420, 260]];
export function sunkenCity(x, y, s, lt, o = {}) {
  const ghost = !!o.ghost, water = clamp(o.water || 0), top = y - 490 * s;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  const back = { mid: mix(C.granite[0], C.dawn[1], 0.25), lit: mix(C.granite[2], C.dawn[0], 0.3), dark: mix(C.granite[1], C.dawn[1], 0.2) };
  if (ghost) {
    for (const [dx, hh] of CITY_BACK) ghostTower(x + dx * s, y - 50 * s, (hh / 420) * s, lt, { flicker: o.flicker ?? 0.3, a: 0.7, seed: dx });
    ghostWall(x - 500 * s, y - 20 * s, 1000 * s, 60 * s, s, lt);
    for (const [dx, hh] of CITY_FRONT) ghostTower(x + dx * s, y, (hh / 420) * s, lt, { flicker: o.flicker ?? 0.3, seed: dx + 3 });
  } else {
    ctx.fillStyle = back.dark; ctx.fillRect(x - 500 * s, y - 120 * s, 1000 * s, 80 * s);
    for (const [dx, hh] of CITY_BACK) tower(x + dx * s, y - 50 * s, hh * 0.42 * s, hh * s, { cols: back, n: 4 });
    ctx.fillStyle = back.mid; ctx.fillRect(x - 520 * s, y - 70 * s, 1040 * s, 70 * s);
    ctx.fillStyle = back.lit; ctx.fillRect(x - 526 * s, y - 78 * s, 1052 * s, 10 * s);
    for (const [dx, hh] of CITY_FRONT) tower(x + dx * s, y, hh * 0.42 * s, hh * s, { n: hh > 400 ? 5 : 4, door: true });
    ctx.fillStyle = C.granite[1]; ctx.fillRect(x - 540 * s, y - 34 * s, 1080 * s, 34 * s);
    ctx.fillStyle = C.granite[2]; ctx.fillRect(x - 546 * s, y - 40 * s, 1092 * s, 8 * s);
  }
  if (water > 0) {
    const wy = lerp(y + 6 * s, top - 40 * s, eio(water)), below = y + (o.below ?? 240 * s);
    const wave = (xx) => wy + Math.sin(xx * 0.012 / Math.max(0.3, s) + lt * 2.2) * 9 * s + Math.sin(xx * 0.04 - lt * 3) * 3 * s;
    const x0 = Math.min(-300, x - 700 * s), x1 = Math.max(W + 300, x + 700 * s);
    ctx.beginPath(); ctx.moveTo(x0, below);
    for (let xx = x0; xx <= x1; xx += 18) ctx.lineTo(xx, wave(xx));
    ctx.lineTo(x1, below); ctx.closePath();
    const gg = ctx.createLinearGradient(0, wy, 0, below); gg.addColorStop(0, C.sea[1]); gg.addColorStop(1, C.sea[0]);
    ctx.fillStyle = gg; ctx.fill();
    // inner wave bands
    ctx.save(); ctx.fillStyle = C.sea[2]; ctx.globalAlpha = 0.35;
    for (let i = 0; i < 14; i++) { const yy = wy + 20 * s + rnd(i * 2.1) * Math.max(0, below - wy - 30 * s), xx = x0 + fract(rnd(i * 3.3) + lt * 0.05 * (i % 2 ? 1 : -1)) * (x1 - x0); ctx.fillRect(xx, yy, 120 * s, 5 * s + 1); }
    ctx.restore();
    // bubbles over submerged tips
    ctx.save(); ctx.strokeStyle = C.foam; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) { const u = fract(lt * 0.6 + rnd(i)), bx = x + (rnd(i * 4.4) - 0.5) * 900 * s, by = lerp(below - 40 * s, wy + 10, u); if (by < wy + 6) continue; ctx.globalAlpha = 0.6 * (1 - u * 0.5); ctx.beginPath(); ctx.arc(bx + Math.sin(lt * 4 + i) * 6, by, (3 + 6 * rnd(i * 9)) * Math.max(0.5, s), 0, TAU); ctx.stroke(); }
    ctx.restore();
    // foam edge
    ctx.save(); ctx.strokeStyle = C.foam; ctx.lineWidth = Math.max(4, 12 * s); ctx.lineCap = 'round'; ctx.beginPath();
    for (let xx = x0; xx <= x1; xx += 16) { const q = wave(xx); xx === x0 ? ctx.moveTo(xx, q) : ctx.lineTo(xx, q); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  return { top };
}
function ghostWall(x, y, w, h, s, lt) {
  ctx.save(); ctx.strokeStyle = C.ghost; ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(2, 6 * s); ctx.setLineDash([16 * s + 3, 10 * s + 2]); ctx.lineDashOffset = -lt * 20;
  ctx.shadowColor = 'rgba(191,230,226,0.8)'; ctx.shadowBlur = 10; ctx.strokeRect(x, y - h, w, h); ctx.setLineDash([]); ctx.restore();
}

// ---------- flagless ship ----------
export function ship(x, y, s = 1, lt = 0, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.8 + x * 0.01) * 6 * s); ctx.rotate(Math.sin(lt * 1.3 + 1) * 0.025); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = o.hull || C.hull;
  ctx.beginPath(); ctx.moveTo(-240, -78); ctx.lineTo(-170, -70); ctx.lineTo(220, -86); ctx.lineTo(270, -120); ctx.lineTo(250, -70); ctx.lineTo(190, 10); ctx.lineTo(-180, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(C.hull, '#000000', 0.3); ctx.fillRect(-190, -40, 380, 10);
  ctx.fillStyle = C.ink; ctx.fillRect(-4, -470, 8, 400); ctx.fillRect(-124, -390, 6, 320); ctx.fillRect(116, -370, 6, 290);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -470); ctx.lineTo(270, -120); ctx.moveTo(0, -470); ctx.lineTo(-230, -80); ctx.stroke();
  const sail = o.sail || C.sail, sd = mix(sail, '#8C7A5A', 0.3), bil = Math.sin(lt * 1.5) * 6;
  for (const [mx, tp, w, h] of [[0, -450, 170, 150], [0, -280, 210, 175], [-121, -370, 120, 120], [119, -350, 110, 120]]) {
    ctx.fillStyle = sail; ctx.beginPath(); ctx.moveTo(mx - w / 2, tp); ctx.quadraticCurveTo(mx, tp + 18, mx + w / 2, tp); ctx.lineTo(mx + w / 2 + 8, tp + h); ctx.quadraticCurveTo(mx + bil, tp + h + 30, mx - w / 2 - 8, tp + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sd; ctx.fillRect(mx - w / 2 - 4, tp + h * 0.55, w + 8, 4);
  }
  ctx.restore();
}

// ---------- a1Hook ----------
function stormSky(lt) {
  P.bg(lt, { bands: ['#241A30', C.dusk[2], '#5A2F4C', C.dusk[1], '#C2563F', C.dusk[0]], sun: null, horizon: 1020 });
  glow(760, 1010, 520, '#F2A15E', 0.55);
  // dark flat cloud banks drifting
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const y = 180 + i * 150, x = fract(rnd(i * 3.1) + lt * 0.02 * (1 + i * 0.3)) * 1600 - 300;
    ctx.fillStyle = i % 2 ? '#2A1E34' : '#3A2742'; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.ellipse(x, y, 420 + i * 40, 46 + i * 8, 0, 0, TAU); ctx.ellipse(x - 600, y + 30, 300, 40, 0, 0, TAU); ctx.ellipse(x + 520, y - 20, 260, 34, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function waveGeom(lt) {
  const tS = A1.tS, p = clamp((lt + 2) / (2 + tS)), ep = Math.pow(p, 1.25), base = 1180;
  const k = seg(ep, 0.4, 1);
  const crestX = lerp(1300, 660, ep), crestY = lerp(1060, 470, eo(clamp(ep * 1.1)));
  const lipX = crestX - lerp(40, 470, eio(k)), lipY = lerp(crestY + 30, base - 10, k * k);
  return { p, ep, k, crestX, crestY, lipX, lipY, base };
}
export function a1Hook(lt) {
  const tS = A1.tS, hit = lt >= tS - 0.02, after = seg(lt, tS, tS + 0.9);
  ctx.save();
  const [sx, sy] = P.shk(lt, tS - 0.03, 30, 0.6); ctx.translate(sx, sy);
  const kz = 1 + 0.05 * (lt + 2); ctx.translate(560, 1000); ctx.scale(kz, kz); ctx.translate(-560, -1000);
  stormSky(lt);
  // dark rough sea
  seaPlane(1020, lt * 1.6, { cols: ['#2A5C63', '#1C4B53', '#0F3439'], calm: 0, edge: 0.3 });
  const wg = waveGeom(lt);
  // the tower top (tower base deep under water) - gone after the slam
  if (lt < tS + 0.12) {
    const sink = Math.max(0, lt - tS) * 900;
    tower(560, 1560 + sink, 300, 760, { n: 5, cols: { mid: '#7C7774', lit: '#B9AE9F', dark: '#5A5654' }, light: 'right', wet: 1 });
  }
  // near chop over the tower base
  ctx.fillStyle = '#163E44'; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, wg.base + Math.sin(x * 0.02 + lt * 3) * 12 + Math.sin(x * 0.007 - lt * 1.4) * 14);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.strokeStyle = C.foam; ctx.globalAlpha = 0.55; ctx.lineWidth = 6; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 20) { const q = wg.base + Math.sin(x * 0.02 + lt * 3) * 12 + Math.sin(x * 0.007 - lt * 1.4) * 14; x === -300 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); }
  ctx.stroke(); ctx.restore();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#0F3237' : '#1E4E55'; ctx.fillRect(-300, wg.base + 80 + i * 120 + Math.sin(lt * 2 + i) * 10, W + 600, 40 + i * 12); }
  // the huge curling wave
  drawWave(lt, wg, after);
  // slam: foam mountain + bursts
  if (hit) {
    const t0 = tS - 0.07, f = clamp(1 - (lt - t0) / 0.35);
    P.burst(560, 1080, lt, t0, { col: C.foam, r: 620, n: 18 });
    P.burst(560, 1080, lt, t0 + 0.02, { col: '#F08A4B', r: 460, n: 14 });
    P.burst(560, 1080, lt, t0 + 0.05, { col: C.crimson, r: 260, n: 12 });
    foamMound(lt, t0);
    glow(560, 1060, 800, '#FFF2DA', 0.7 * f);
  }
  spray(lt, hit ? 1 + 1.2 * clamp(1 - (lt - tS) / 0.8) : 1);
  ctx.restore();
  P.vignette(0.45);
  // crimson / orange edge flash at the slam
  const ef = clamp(1 - Math.abs(lt - tS) / 0.3);
  if (ef > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150); g.addColorStop(0, 'rgba(200,36,58,0)'); g.addColorStop(0.6, `rgba(240,120,60,${0.35 * ef})`); g.addColorStop(1, `rgba(200,36,58,${0.75 * ef})`);
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  }
}
function drawWave(lt, g, after) {
  // collapse after the slam: the crest falls flat into a foam field
  const c = eo(after), k = g.k * (1 - c);
  const cx = lerp(g.crestX, 560, c), cy = lerp(g.crestY, g.base - 40, c), lx = lerp(g.lipX, -250, c), ly = lerp(g.lipY, g.base + 20, c);
  const body = '#123E45', tube = '#0B2A2F';
  const outline = () => {
    ctx.beginPath(); ctx.moveTo(W + 400, g.base + 60); ctx.lineTo(W + 400, g.base - 90 - 80 * (1 - c));
    ctx.quadraticCurveTo(cx + 380, cy + 40, cx, cy);
    ctx.bezierCurveTo(cx - 190, cy - 20 * (1 - c), lx - 40 * k, ly - 160 * k, lx, ly);
    ctx.bezierCurveTo(lx + 60, ly - 30 - 40 * k, cx - 80, cy + 70 + 40 * k, cx - 30, cy + 120 + 120 * k);
    ctx.bezierCurveTo(cx + 40, cy + 330, cx + 30, g.base - 130, cx - 110, g.base + 60);
    ctx.closePath();
  };
  ctx.save();
  // hollow of the curl (dark, see-through)
  if (k > 0.05) {
    ctx.save(); ctx.globalAlpha = 0.45 * k; ctx.fillStyle = tube; ctx.beginPath();
    ctx.moveTo(lx, ly); ctx.bezierCurveTo(lx + 60, ly - 30 - 40 * k, cx - 80, cy + 70 + 40 * k, cx - 30, cy + 120 + 120 * k);
    ctx.bezierCurveTo(cx + 40, cy + 330, cx + 30, g.base - 130, cx - 110, g.base + 60); ctx.lineTo(lx + 40, g.base + 60); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  outline(); ctx.fillStyle = body; ctx.fill();
  ctx.save(); outline(); ctx.clip();
  // lit face + lip (flat gouache bands following the curl)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2B6E72'; ctx.lineWidth = 170; ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.moveTo(cx - 30, cy + 120 + 120 * k); ctx.bezierCurveTo(cx + 40, cy + 330, cx + 30, g.base - 130, cx - 110, g.base + 60); ctx.stroke();
  ctx.strokeStyle = C.sea[2]; ctx.lineWidth = 60; ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.moveTo(cx - 20, cy + 130 + 120 * k); ctx.bezierCurveTo(cx + 30, cy + 330, cx + 20, g.base - 130, cx - 110, g.base + 60); ctx.stroke();
  ctx.strokeStyle = '#2B6E72'; ctx.lineWidth = 70; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(cx + 200, cy + 60); ctx.quadraticCurveTo(cx, cy - 10, cx - 120, cy + 20); ctx.bezierCurveTo(lx + 120, ly - 160 * k, lx + 20, ly - 60 * k, lx, ly); ctx.stroke();
  ctx.globalAlpha = 0.55; ctx.fillStyle = '#0C3136';
  for (let i = 0; i < 6; i++) { const yy = cy + 150 + i * 85 + Math.sin(lt * 3 + i) * 10; ctx.fillRect(cx + 170 + i * 30, yy, 700, 16 + i * 4); }
  ctx.restore();
  // foam crest along the top of the curl
  ctx.strokeStyle = C.foam; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(W + 400, g.base - 90 - 80 * (1 - c)); ctx.quadraticCurveTo(cx + 380, cy + 40, cx, cy);
  ctx.bezierCurveTo(cx - 190, cy - 20 * (1 - c), lx - 40 * k, ly - 160 * k, lx, ly); ctx.stroke();
  ctx.lineWidth = 8; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(cx + 300, cy + 150); ctx.quadraticCurveTo(cx + 140, cy + 50, cx - 20, cy + 40); ctx.stroke();
  ctx.globalAlpha = 1;
  // spindrift streaming back off the crest
  ctx.fillStyle = C.foam;
  for (let i = 0; i < 28; i++) {
    const u = fract(lt * 1.4 + rnd(i * 2.2)), tt = rnd(i * 5.1), bx = lerp(lx, cx + 300, tt) + u * 280, by = lerp(ly, cy, Math.min(1, tt * 1.6)) - u * 170 - 14;
    ctx.globalAlpha = 0.75 * (1 - u); ctx.beginPath(); ctx.arc(bx, by, 4 + 11 * rnd(i) * (1 - u), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function foamMound(lt, t0) {
  const k = clamp((lt - t0) / 0.5), r = eo(k);
  ctx.save();
  ctx.fillStyle = C.foam;
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI, rr = 120 + 320 * r * (0.6 + 0.5 * rnd(i)), bx = 560 + Math.cos(a) * rr * 1.2, by = 1150 + Math.sin(a) * rr * 0.9 + 60 * clamp((lt - t0 - 0.4) / 0.8);
    ctx.globalAlpha = 0.95 * (1 - clamp((lt - t0 - 0.5) / 0.9)); ctx.beginPath(); ctx.arc(bx, by, 60 + 110 * r * rnd(i * 3 + 1), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1 - clamp((lt - t0 - 0.6) / 0.9); ctx.beginPath(); ctx.ellipse(560, 1150, 260 + 380 * r, 70 + 90 * r, 0, 0, TAU); ctx.fill();
  // thrown spray blobs
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI * (0.1 + 0.8 * rnd(i * 1.9)), sp = 500 + 900 * rnd(i * 4.3), tt = Math.max(0, lt - t0);
    const bx = 560 + Math.cos(a) * sp * tt, by = 1100 + Math.sin(a) * sp * tt + 900 * tt * tt;
    ctx.globalAlpha = clamp(1 - tt / 1.1); ctx.beginPath(); ctx.arc(bx, by, 10 + 22 * rnd(i), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function spray(lt, amt) {
  // foam droplets flying past the lens (outward from the centre, growing)
  ctx.save(); ctx.fillStyle = C.foam;
  for (let i = 0; i < 22; i++) {
    const u = fract(lt / 1.1 + rnd(i * 3.7)), a = rnd(i * 1.3) * TAU, rr = 120 + u * u * 1300;
    const bx = 560 + Math.cos(a) * rr, by = 960 + Math.sin(a) * rr * 1.2, sz = (6 + u * 70) * (0.6 + rnd(i) * 0.8);
    ctx.globalAlpha = clamp(0.55 * Math.sin(u * Math.PI) * amt); ctx.beginPath(); ctx.ellipse(bx, by, sz, sz * 0.8, a, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// =====================================================================================================
// SHOTS (lines 0-3)
// =====================================================================================================
function sinkScene(lt, d) {
  // underwater: teal gradient, light shafts from the surface
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3E8A8A'); g.addColorStop(0.35, C.sea[1]); g.addColorStop(0.75, C.sea[0]); g.addColorStop(1, '#0A262B');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.fillStyle = '#E6F2E6';
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 190 + Math.sin(lt * 1.2 + i) * 30, w = 50 + 40 * rnd(i);
    ctx.globalAlpha = 0.09 + 0.05 * Math.sin(lt * 2 + i * 1.3);
    ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x + w, -100); ctx.lineTo(x + w * 3 + 180, 1700); ctx.lineTo(x + 120, 1700); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // surface ripple band
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#9FD0C8';
  for (let i = 0; i < 18; i++) ctx.fillRect(fract(rnd(i) + lt * 0.08) * 1300 - 150, 70 + (i % 3) * 22, 60 + 60 * rnd(i * 2), 6);
  ctx.restore();
  // six tower tops sinking
  const cols = { mid: mix(C.granite[0], C.sea[1], 0.45), lit: mix(C.granite[2], C.sea[2], 0.4), dark: mix(C.granite[1], C.sea[0], 0.5) };
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 168, y = 1330 + (i % 2) * 70 + lt * (110 + 20 * (i % 3)), s = i % 2 ? 0.9 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate((rnd(i * 2) - 0.5) * 0.12); tower(0, 0, 150 * s, 420 * s, { cols, n: 4, light: 'right' }); ctx.restore();
  }
  // depth haze over the lower part
  const hz = ctx.createLinearGradient(0, 1150, 0, 1600); hz.addColorStop(0, 'rgba(10,38,43,0)'); hz.addColorStop(1, 'rgba(10,38,43,0.95)');
  ctx.fillStyle = hz; ctx.fillRect(-300, 1150, W + 600, 1200);
  // bubbles rising
  ctx.save(); ctx.strokeStyle = '#DDF0EA'; ctx.lineWidth = 3;
  for (let i = 0; i < 40; i++) {
    const u = fract(lt * (0.5 + 0.4 * rnd(i)) + rnd(i * 7.1)), x = 120 + (i % 6) * 168 + (rnd(i * 3.1) - 0.5) * 120 + Math.sin(lt * 5 + i) * 8, y = lerp(1450, 150, u);
    ctx.globalAlpha = 0.75 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.arc(x, y, 5 + 14 * rnd(i * 5), 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function duskBeach(lt, o = {}) {
  const hz = o.hz ?? 1040;
  P.bg(lt, { bands: [C.dusk[2], '#6B3550', C.dusk[1], '#C2563F', C.dusk[0], '#EEA070'], sun: o.sun === undefined ? [760, hz - 20, 105] : o.sun, sunCol: '#F8C98A', horizon: hz });
  glow(o.sun === null ? 540 : 760, hz - 20, 520, '#F8C98A', 0.4);
  seaPlane(hz, lt, { cols: ['#7A5A6A', '#3E5866', '#1E3F4A'], calm: 0.5, edge: 0.4 });
  // sun path on the water
  ctx.save(); ctx.fillStyle = '#F8C98A';
  for (let i = 0; i < 14; i++) { const f = i / 14; ctx.globalAlpha = 0.45 * (1 - f * 0.5) * (0.6 + 0.4 * Math.sin(lt * 3 + i)); const ww = 30 + 140 * f; ctx.fillRect(760 - ww / 2 + Math.sin(i * 2.3) * 20, hz + 10 + f * f * 300, ww, 3 + 4 * f); }
  ctx.restore();
}
function beachFront(y, lt, col = C.sand, dk = C.sandDk) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.004 + 1) * 18);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; for (let i = 0; i < 14; i++) ctx.fillRect(rnd(i + 5) * W, y + 50 + rnd(i + 9) * 300, 70, 6);
  // wash line
  ctx.save(); ctx.strokeStyle = C.foam; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85; ctx.beginPath();
  const sw = Math.sin(lt * 1.2) * 10;
  for (let x = -300; x <= W + 300; x += 16) { const q = y + Math.sin(x * 0.004 + 1) * 18 + Math.sin(x * 0.02 + lt * 2) * 5 + sw; x === -300 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); }
  ctx.stroke(); ctx.restore();
}
function dawnPoster(lt) {
  P.bg(lt, { bands: [C.dawn[2], C.dawn[1], C.dawn[0], '#F8E6C2'], sun: [780, 1090, 150], sunCol: C.sun, horizon: 1150 });
  seaPlane(1150, lt, { calm: 0.4, edge: 0.6 });
  beachFront(1400, lt);
  shoreTemple(250, 1440, 0.5, lt, { light: 'right' });
}
function breakers(x0, x1, y, lt, s = 1) {
  // white waves breaking against the rocks (periodic splashes)
  ctx.save(); ctx.fillStyle = C.foam;
  for (let i = 0; i < 6; i++) {
    const per = 1.6, u = fract(lt / per + i * 0.37), x = lerp(x0, x1, (i + 0.5) / 6) + Math.sin(i * 3) * 30, h = Math.sin(u * Math.PI);
    ctx.globalAlpha = 0.9 * h;
    for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(x + (j - 2) * 26 * s, y - h * (40 + 60 * rnd(i * 5 + j)) * s, (16 + 18 * rnd(i + j * 3)) * s * (0.5 + h), 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 0.9; ctx.strokeStyle = C.foam; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = x0 - 60; x <= x1 + 60; x += 14) { const q = y + Math.sin(x * 0.05 + lt * 3) * 6; x === x0 - 60 ? ctx.moveTo(x, q) : ctx.lineTo(x, q); }
  ctx.stroke(); ctx.restore();
}

export function buildA(add, cue) {
  const t = {
    six: Wd('six', 0), here: Wd('here', 0), stop: Wd('Stop', 1), mam: Wd('Mamallapuram', 2), one: Wd('one', 2), seven: Wd('Seven', 3),
  };
  const dA6 = L(4) - L(3);
  const a1b = t.six - 0.05, a1c = t.here - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-hook', at: 0, cam: [540, 900], zoom: 0, note: 'stormy dusk sea far out, no land/people: the top of one granite stepped tower sticks out of the water and a huge dark-teal wave is already curling over it at frame 0 (push in, spray past the lens); at 0.45 the wave slams down: foam burst + crimson/orange edge flash + shake, the tower tip vanishes', draw: (lt) => {
    a1Hook(lt); fin();
  } });
  cue(0, 'whoosh', { gain: 0.8 }); cue(0, 'rumble', { gain: 0.35 }); cue(A1.tS, 'slam', { gain: 0.4 }); cue(A1.tS, 'thud', { gain: 0.8 });

  add({ id: 'a1b-sink', at: a1b, cam: [540, 1000], zoom: 0, note: 'hard cut: underwater, dark teal with light shafts: six stepped tower tops in a row sink slowly, bubbles rise, fast push', draw: (lt, d) => {
    const kz = 1 + 0.16 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 1000); ctx.scale(kz, kz); ctx.translate(-540, -1000);
    sinkScene(lt, d);
    ctx.restore();
    P.vignette(0.5); fin();
  } });
  cue(a1b, 'bubbles', { gain: 0.6 });

  add({ id: 'a1c-q', at: a1c, cam: [540, 1000], zoom: 0.04, note: 'hard cut: dusk beach, the one solid shoreTemple on the left, six ghost outlines flicker on the horizon across the sea; SIX TEMPLES?', draw: (lt, d) => {
    duskBeach(lt, { hz: 1040, sun: null });
    for (let i = 0; i < 6; i++) ghostTower(500 + i * 90, 1048, 0.46, lt, { flicker: 0.5, a: seg(lt, i * 0.015, 0.06 + i * 0.015), seed: i * 1.7 });
    beachFront(1360, lt, '#C89A72', '#9A7050');
    shoreTemple(280, 1430, 0.78, lt, { light: 'right', tint: ['#E0794A', 0.18] });
    P.tag('SIX TEMPLES?', 540, 330, lt, t.here - a1c, { size: 92, bg: C.crimson, rot: -0.04 });
    P.vignette(0.35); fin();
  } });
  cue(a1c + 0.02, 'whoosh', { gain: 0.35 }); cue(t.here + 0.05, 'heartbeat', { gain: 0.4 });

  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Chengalpattu 36 / 38) over a small dawn poster: teal sea bands, pale sand, small granite shore temple; STOP 36 / 38 ticket', draw: (lt, d) => {
    dawnPoster(lt);
    P.flash(0.18, '#1A1414');
    drawMini(ctx, TNS.TN, { ep: 36, lt, d: d + 0.3, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 36);
    fin();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.55 }); cue(t.stop + 0.2, 'tock', { gain: 0.45 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Chengalpattu (ep 36)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 36, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.4 });

  add({ id: 'a5-shore', at: a5, cam: [460, 1150], zoom: 0.035, note: 'golden dawn, wide: the shore temple (two plain stepped granite towers) on its rock plinth at the water\'s edge, white waves breaking on the rocks, big low sun disc over the sea; MAMALLAPURAM (CHENGALPATTU DISTRICT), ONE TEMPLE (ON THE SHORE, ABOUT 1,300 YEARS OLD)', draw: (lt, d) => {
    const hz = 1000;
    P.bg(lt, { bands: [C.dawn[1], '#F2C190', C.dawn[0], '#F8E6C2'], sun: [800, hz - 70, 165], sunCol: C.sun, horizon: hz });
    glow(800, hz - 70, 520, '#FBE3A1', 0.45);
    seaPlane(hz, lt, { calm: 0.35, edge: 0.5 });
    // sun glitter
    ctx.save(); ctx.fillStyle = C.sun;
    for (let i = 0; i < 16; i++) { const f = i / 16; ctx.globalAlpha = 0.5 * (0.6 + 0.4 * Math.sin(lt * 3 + i)); const ww = 40 + 160 * f; ctx.fillRect(800 - ww / 2 + Math.sin(i * 2.3) * 24, hz + 10 + f * f * 280, ww, 3 + 5 * f); }
    ctx.restore();
    // rocks at the water's edge + temple
    poly([[-300, 1300], [80, 1268], [700, 1290], [880, 1330], [W + 300, 1350], [W + 300, 1420], [-300, 1420]], C.granShadow);
    shoreTemple(430, 1330, 1.0, lt, { light: 'right', tint: ['#F2B880', 0.12] });
    breakers(20, 900, 1345, lt, 1);
    beachFront(1400, lt);
    P.tag('MAMALLAPURAM', 540, 250, lt, t.mam - a5, { size: 84, bg: C.crimson, rot: -0.03 });
    P.tag('CHENGALPATTU DISTRICT', 540, 360, lt, t.mam - a5 + 0.3, { size: 34, bg: C.ink, rot: 0.02 });
    P.tag('ONE TEMPLE', 610, 520, lt, t.one - a5, { size: 70, bg: C.sea[0], rot: 0.03 });
    P.tag('ON THE SHORE, ABOUT 1,300 YEARS OLD', 540, 620, lt, t.one - a5 + 0.3, { size: 30, bg: C.ink, rot: -0.02 });
    fin();
  } });
  cue(t.mam, 'swell', { gain: 0.3 }); cue(t.one, 'pop', { gain: 0.4 });

  add({ id: 'a6-sailors', at: a6, cam: [540, 1100], zoom: 0.035, note: 'from the sea: a flagless sailing ship (dark brown hull, cream sails) passes right to left in the foreground; on the far coast the one temple and, behind it, six small pale cyan stepped outlines appear one by one (seven in all); THE SEVEN PAGODAS (WHAT SAILORS CALLED THIS COAST)', draw: (lt, d) => {
    const hz = 1060;
    P.bg(lt, { bands: ['#2E4A66', '#46677F', '#6F8E9C', '#C79A86', C.dawn[1]], sun: [150, hz - 40, 70], sunCol: C.sun, horizon: hz });
    glow(150, hz - 40, 380, '#FBE3A1', 0.35);
    // far coast strip
    poly([[-300, hz], [-300, hz - 16], [300, hz - 22], [760, hz - 18], [W + 300, hz - 10], [W + 300, hz]], '#B9A27E');
    for (let i = 0; i < 6; i++) ghostTower(940 - i * 100, hz - 14, 0.42, lt, { flicker: 0.35, a: eo(seg(lt, ghostT(i), ghostT(i) + 0.25)), seed: i * 2.1 });
    shoreTemple(230, hz - 10, 0.42, lt, { light: 'left' });
    seaPlane(hz, lt, { calm: 0.2, edge: 0.5 });
    // ship passing right to left
    const shx = lerp(1450, -350, lt / dA6), shy = 1470;
    ctx.save(); ctx.strokeStyle = C.foam; ctx.lineWidth = 6; ctx.globalAlpha = 0.75;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(shx + 200 + i * 60, shy - 6 + i * 10); ctx.lineTo(shx + 300 + i * 90, shy + 4 + i * 14); ctx.stroke(); }
    ctx.restore();
    ship(shx, shy, 1.05, lt, { flip: true });
    P.tag('THE SEVEN PAGODAS', 540, 290, lt, t.seven - a6, { size: 66, bg: C.crimson, rot: -0.03 });
    P.tag('WHAT SAILORS CALLED THIS COAST', 540, 400, lt, t.seven - a6 + 0.3, { size: 32, bg: C.ink, rot: 0.02 });
    fin();
  } });
  cue(a6 + 0.1, 'slide', { gain: 0.35 });
  for (let i = 0; i < 6; i++) cue(a6 + ghostT(i), 'tock', { gain: 0.2 });
}
const ghostT = (i) => 0.95 + i * 0.16; // rightmost first, just after the ship's stern passes it
