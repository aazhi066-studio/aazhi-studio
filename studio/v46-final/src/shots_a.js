// v46 part A: lines 0-1 (0 .. L(2)). AAZHI 38 #14 Nagapattinam: the Chudamani Vihara and the old brick tower pulled down in 1867.
// Episode device: THE BRICK TOWER COMING DOWN (one tall tapering square brick tower, three stepped storeys, plain flat top,
// dark window slits, no finial / symbol).
// HOOK (line 0): s1 low angle up the brick tower against a storm-teal sky, the top course already breaking, bricks tumbling toward
// camera with dust puffs, brick-dust orange flash + shake at 0.05; TORN DOWN?. s2 wide: the whole tower alone on its sandy rise by a
// storm-teal sea, palms bending in the wind, wind streaks, slow push. s3 a blank cream paper with a plain red wax blob slaps down on a
// dark wooden desk in a shaft of grey light; 1867 + ILLUSTRATION. Line 1 (calm): drawMini card over the dimmed storm sea, then the
// NAGAPATTINAM poster (busy old port, harbour mouth between two sand spits, sailing ships with plain sails, palms, the brick tower small
// on the shore, saffron sky) + STOP 14 / 38; a sea wave washes up the frame onto the map zoom until L(2).
// C's final loop shot copies towerLow() look locally (same low angle, same sky).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const BRICK = '#A4472E', BRICK_DK = '#7A3322', MORTAR = 'rgba(236,214,184,0.5)', BRICK_HI = '#C2603F';
const TEAL = '#16343C', TEAL_DK = '#0D2228', TEAL_M = '#2A5258', DUSTO = '#D9733A', DUST_L = '#EBB07E';
const STORM = ['#0D2228', '#16343C', '#22464B', '#4F4D42', '#9A5934', DUSTO];
const SAFF = ['#F8DE9A', '#F4C76F', '#EFA955', '#E68F45'];
const WOOD = '#3A2518', WOOD_DK = '#26170E', WOOD_L = '#4E3322', PAPER = '#F3E7CA', WAX = '#A8262A', WAX_DK = '#741A1D';
const OCHRE = '#C9A15A', HULL = '#4A2E1C', HULL_DK = '#2F1C10', PALMC = '#2C5A3A';

// ---------- local shapes ----------
// tapering square brick tower, 3 stepped storeys, flat top. (cx, base) = ground centre. h = height, wb = base width.
// o.taper top/base width, o.p perspective exponent (>1 compresses courses toward the top), o.cut = fraction of height broken off
// the top (jagged), o.rows = number of brick courses, o.slits = draw window slits, o.side = darker side-face fraction.
function tower(cx, base, h, wb, o = {}) {
  const taper = o.taper ?? 0.6, p = o.p ?? 1, rows = o.rows ?? 54, cut = o.cut ?? 0, side = o.side ?? 0.22;
  const ym = (u) => base - h * (1 - Math.pow(1 - u, p)) / (1 - Math.pow(0, p));
  const wm = (u) => lerp(wb, wb * taper, u);
  const ST = [0, 0.42, 0.74, 1], inset = 0.07;
  // outline path (storeys with small steps)
  const path = new Path2D();
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const u0 = ST[i], u1 = ST[i + 1], k = 1 - inset * i;
    pts.push([u0, wm(u0) * k / 2], [u1, wm(u1) * k / 2]);
  }
  path.moveTo(cx - pts[0][1], ym(pts[0][0]));
  for (const [u, hw] of pts) path.lineTo(cx - hw, ym(u));
  for (let i = pts.length - 1; i >= 0; i--) path.lineTo(cx + pts[i][1], ym(pts[i][0]));
  path.closePath();
  ctx.save();
  // jagged break at the top
  if (cut > 0) {
    const yc = ym(1 - cut), notch = (ym(1 - cut) - ym(1 - cut + 2 / rows)) || 14, cw = wm(1 - cut) * 0.16;
    const clip = new Path2D(); clip.moveTo(-400, H + 400); clip.lineTo(-400, yc);
    for (let x = -400, i = 0; x <= W + 400; x += cw, i++) { const yy = yc + Math.floor(rnd(i * 3.7 + 1) * 3) * notch * 0.5; clip.lineTo(x, yy); clip.lineTo(x + cw, yy); }
    clip.lineTo(W + 400, H + 400); clip.closePath(); ctx.clip(clip);
  }
  ctx.fillStyle = BRICK; ctx.fill(path);
  ctx.save(); ctx.clip(path);
  // courses: darker bands, mortar lines, staggered joints
  for (let r = 0; r < rows; r++) {
    const u0 = r / rows, u1 = (r + 1) / rows, y0 = ym(u0), y1 = ym(u1), hh = y0 - y1;
    if (r % 6 === 3 || r % 6 === 4) { ctx.fillStyle = BRICK_DK; ctx.globalAlpha = r % 6 === 3 ? 0.9 : 0.45; ctx.fillRect(cx - wb, y1, wb * 2, hh); ctx.globalAlpha = 1; }
    else if (rnd(r * 1.3) > 0.7) { ctx.fillStyle = BRICK_HI; ctx.globalAlpha = 0.35; ctx.fillRect(cx - wb, y1, wb * 2, hh); ctx.globalAlpha = 1; }
    ctx.fillStyle = MORTAR; ctx.fillRect(cx - wb, y1, wb * 2, Math.max(1.5, hh * 0.13));
    const w = wm(u0), bw = Math.max(10, hh * 2.3), off = r % 2 ? bw / 2 : 0;
    for (let x = cx - w / 2 - off; x < cx + w / 2; x += bw) ctx.fillRect(x, y1, Math.max(1.2, hh * 0.1), hh);
  }
  // side face shade + storey ledges
  for (let i = 0; i < 3; i++) {
    const u0 = ST[i], u1 = ST[i + 1], k = 1 - inset * i, a0 = wm(u0) * k / 2, a1 = wm(u1) * k / 2;
    ctx.fillStyle = 'rgba(50,16,8,0.38)'; ctx.beginPath();
    ctx.moveTo(cx + a0 * (1 - side * 2), ym(u0)); ctx.lineTo(cx + a1 * (1 - side * 2), ym(u1)); ctx.lineTo(cx + a1, ym(u1)); ctx.lineTo(cx + a0, ym(u0)); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  for (let i = 1; i < 3; i++) {
    const u = ST[i], hw = wm(u) * (1 - inset * (i - 1)) / 2 + 6, y = ym(u), th = Math.max(5, (ym(u - 0.02) - y));
    ctx.fillStyle = BRICK_DK; ctx.fillRect(cx - hw, y - th * 0.2, hw * 2, th);
    ctx.fillStyle = 'rgba(236,214,184,0.35)'; ctx.fillRect(cx - hw, y - th * 0.2, hw * 2, Math.max(1.5, th * 0.2));
  }
  // plain flat top cap
  if (cut <= 0) { const hw = wm(1) * (1 - inset * 2) / 2 + 8, y = ym(1), th = Math.max(5, ym(0.98) - y); ctx.fillStyle = BRICK_DK; ctx.fillRect(cx - hw, y - th * 0.6, hw * 2, th); }
  // small dark window slits
  if (o.slits !== false) {
    ctx.fillStyle = '#2A120B';
    for (const [u, n] of [[0.2, 1], [0.56, 2], [0.86, 1]]) {
      const w = wm(u), sh = (ym(u - 0.05) - ym(u + 0.05)), sw = Math.max(3, w * 0.05);
      for (let j = 0; j < n; j++) { const x = cx + (n === 1 ? -w * 0.06 : (j ? w * 0.08 : -w * 0.2)); ctx.fillRect(x, ym(u + 0.05), sw, sh); }
    }
  }
  ctx.restore();
  return { top: ym(1 - cut), ym, wm };
}

// one brick (local w x h), tumbling
function brick(x, y, s, rot, shade = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = P.mix(BRICK, BRICK_DK, shade); ctx.fillRect(-36, -16, 72, 32);
  ctx.fillStyle = BRICK_DK; ctx.fillRect(-36, 8, 72, 8); ctx.fillRect(22, -16, 14, 32);
  ctx.fillStyle = 'rgba(236,214,184,0.55)'; ctx.fillRect(-36, -16, 72, 4);
  ctx.restore();
}
// soft dust puffs rising/expanding around (x, y)
function dust(x, y, lt, o = {}) {
  const n = o.n || 8, sc = o.sc || 1, col = o.col || DUST_L, rate = o.rate || 1.2;
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const ph = (lt * rate + rnd(i + 3)) % 1, r = (30 + rnd(i) * 60) * (0.4 + ph * 1.4) * sc;
    ctx.globalAlpha = (o.a ?? 0.5) * (1 - ph);
    ctx.beginPath(); ctx.arc(x + (rnd(i + 11) - 0.5) * 260 * sc + (rnd(i + 5) - 0.5) * ph * 260 * sc, y + (o.dy ?? -120) * ph * sc, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// flat storm clouds drifting
function clouds(lt, y0, col, n = 5, sp = 40) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i + 2) * 1600 + lt * sp * (0.6 + rnd(i))) % 1700) - 300, y = y0 + rnd(i + 8) * 260, w = 260 + rnd(i + 4) * 260;
    ctx.beginPath(); ctx.ellipse(x, y, w, 40 + rnd(i) * 26, 0, 0, TAU); ctx.ellipse(x + w * 0.3, y - 30, w * 0.5, 44, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// coconut palm bending in the wind (rotates around its foot)
function bentPalm(x, y, s, lt, bend, col = TEAL_DK) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(bend + Math.sin(lt * 3.1 + x) * 0.05); P.palm(0, 0, s, lt * 2.5, col); ctx.restore();
}
// plain local sailing ship (no flag, no emblem): curved hull, 1-2 masts with rectangular sails. y = waterline.
function boat(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.7 + x * 0.01) * 5 * s); ctx.rotate(Math.sin(lt * 1.2 + x) * 0.03); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = o.hull || HULL; ctx.beginPath(); ctx.moveTo(-200, -60); ctx.quadraticCurveTo(-170, 10, -100, 12); ctx.lineTo(110, 12); ctx.quadraticCurveTo(190, 0, 220, -70); ctx.lineTo(120, -46); ctx.lineTo(-120, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = HULL_DK; ctx.fillRect(-140, -40, 270, 8);
  const masts = o.masts || [[-10, 330]];
  for (const [mx, mh] of masts) {
    ctx.fillStyle = HULL_DK; ctx.fillRect(mx - 4, -46 - mh, 8, mh);
    const sw = mh * 0.6, top = -46 - mh + 20, sh = mh * 0.72, bil = Math.sin(lt * 1.5 + mx) * 6;
    ctx.fillStyle = o.sail || OCHRE; ctx.beginPath(); ctx.moveTo(mx - sw / 2, top); ctx.lineTo(mx + sw / 2, top); ctx.quadraticCurveTo(mx + sw / 2 + 14 + bil, top + sh / 2, mx + sw / 2, top + sh); ctx.lineTo(mx - sw / 2, top + sh); ctx.quadraticCurveTo(mx - sw / 2 + 10 + bil, top + sh / 2, mx - sw / 2, top); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 1; k < 4; k++) ctx.fillRect(mx - sw / 2, top + (sh * k) / 4, sw, 4);
  }
  ctx.restore();
}
// hut with a thatched roof (y = ground)
function hut(x, y, s, col = '#E9D2A4', roof = '#9C7340') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.fillRect(-60, -70, 120, 70);
  ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-84, -64); ctx.lineTo(0, -130); ctx.lineTo(84, -64); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(40,20,10,0.55)'; ctx.fillRect(-14, -44, 28, 44);
  ctx.restore();
}

// ---------- scenes ----------
// s1 look (C copies it for the loop): low angle up the brick tower, storm teal -> brick-dust orange
const FLASH = 0.05;
function towerLow(lt, cut) {
  P.bg(lt, { bands: STORM, sun: null, horizon: 1900 });
  const gl = ctx.createRadialGradient(540, 1500, 80, 540, 1500, 900); gl.addColorStop(0, 'rgba(235,150,90,0.45)'); gl.addColorStop(1, 'rgba(235,150,90,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
  clouds(lt, 120, 'rgba(8,24,28,0.55)', 6, 120);
  const sway = Math.sin(lt * 1.1) * 6;
  const tw = tower(540 + sway, 2150, 1760, 1180, { taper: 0.3, p: 1.9, rows: 46, cut, side: 0.2 });
  // palms framing the bottom corners, thrashing
  bentPalm(-40, 2000, 1.9, lt, 0.35, '#0A1A1E'); bentPalm(1130, 2050, 1.7, lt + 1, -0.25, '#0A1A1E');
  return tw;
}
// bricks peeling off the top course and tumbling toward camera
function falling(lt, top, n = 9) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const t0 = -0.55 + i * 0.13 + rnd(i) * 0.08, u = lt - t0; if (u < 0 || u > 1.4) continue;
    list.push([u, i]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [u, i] of list) {
    const dir = (rnd(i + 7) - 0.5) * 2, x0 = 540 + dir * 120, y0 = top + 20;
    const x = x0 + dir * (220 * u + 520 * u * u), y = y0 + 180 * u + 1150 * u * u, s = 1.1 + 2.2 * u + 4.2 * u * u;
    brick(x, y, s, rnd(i + 2) * 3 + u * (3 + rnd(i) * 5) * (dir > 0 ? 1 : -1), rnd(i + 4) * 0.4);
    if (u < 0.5) dust(x0, y0, u, { n: 3, sc: 0.8, a: 0.55 * (1 - u * 2) });
  }
}
// wide storm shore with the tower alone on its sandy rise
const HZ2 = 1040;
function stormShore(lt) {
  P.bg(lt, { bands: STORM, sun: [760, HZ2 - 40, 120], sunCol: '#E79A5E', horizon: HZ2 });
  clouds(lt, 160, 'rgba(10,30,34,0.6)', 7, 90);
  P.sea(HZ2, lt * 1.6, { cols: [TEAL_M, TEAL, TEAL_DK], amp: 16, gap: 110 });
  // whitecaps
  ctx.fillStyle = 'rgba(234,242,228,0.6)';
  for (let i = 0; i < 16; i++) { const x = ((rnd(i) * 1300 - lt * 160 * (0.6 + rnd(i + 1))) % 1400 + 1400) % 1400 - 160, y = HZ2 + 40 + rnd(i + 3) * 420; ctx.fillRect(x, y, 50 + rnd(i + 5) * 70, 6); }
  // sandy rise
  ctx.fillStyle = G.sandDk; ctx.beginPath(); ctx.moveTo(-300, 1520); ctx.quadraticCurveTo(180, 1180, 540, 1150); ctx.quadraticCurveTo(900, 1170, W + 300, 1460); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, 1600); ctx.quadraticCurveTo(200, 1260, 540, 1200); ctx.quadraticCurveTo(880, 1230, W + 300, 1540); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,110,60,0.35)'; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 9) * W, 1320 + rnd(i + 2) * 400, 70, 6);
  tower(540, 1205, 700, 230, { taper: 0.62, rows: 40, side: 0.22 });
  bentPalm(120, 1330, 0.95, lt, 0.3, TEAL_DK); bentPalm(20, 1420, 1.15, lt + 0.7, 0.38, TEAL_DK);
  bentPalm(820, 1290, 0.8, lt + 1.3, 0.26, TEAL_DK); bentPalm(950, 1420, 1.2, lt + 2, 0.34, TEAL_DK);
  // wind streaks
  ctx.strokeStyle = 'rgba(234,242,228,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const x = ((rnd(i + 20) * 1400 + lt * 900) % 1600) - 300, y = 300 + rnd(i + 30) * 1100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y + 18); ctx.stroke(); }
}
// s3 desk: dark wooden desk in a shaft of grey light, blank paper with a plain red wax blob slaps down
const SLAP = 0.13;
function desk(lt) {
  P.bg(lt, { bands: [WOOD_DK, WOOD, WOOD_DK], sun: null, horizon: H });
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? WOOD : WOOD_L; ctx.fillRect(-300, -100 + i * 260, W + 600, 250);
    ctx.fillStyle = WOOD_DK; ctx.fillRect(-300, 150 + i * 260, W + 600, 10);
    ctx.strokeStyle = 'rgba(20,10,4,0.3)'; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-300, -40 + i * 260 + k * 50); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, -40 + i * 260 + k * 50 + Math.sin(x * 0.01 + i + k) * 8); ctx.stroke(); }
  }
  // the paper
  const k = clamp(lt / SLAP), drop = lt < SLAP ? Math.pow(k, 2) : 1;
  const sc = lerp(1.45, 1, drop) * (1 + (lt > SLAP ? 0.01 * Math.sin((lt - SLAP) * 30) * Math.exp(-(lt - SLAP) * 6) : 0));
  const rot = lerp(-0.22, -0.05, drop) + (lt > SLAP ? Math.sin(lt * 0.8) * 0.006 : 0), px = lerp(620, 540, drop), py = lerp(700, 860, drop);
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(8,4,2,0.5)'; ctx.fillRect(-300 + 22 * sc * (2 - drop), -380 + 30 * (2 - drop), 600, 760);
  ctx.fillStyle = PAPER; ctx.fillRect(-300, -380, 600, 760);
  ctx.fillStyle = 'rgba(160,130,90,0.18)'; ctx.fillRect(-300, -380, 600, 22); ctx.fillRect(-300, 120, 600, 4);
  // plain red wax blob (no seal design)
  ctx.fillStyle = WAX_DK; ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, r = 66 + Math.sin(i * 2.7) * 9; ctx.lineTo(150 + Math.cos(a) * r, 250 + Math.sin(a) * r * 0.92); } ctx.fill();
  ctx.fillStyle = WAX; ctx.beginPath(); ctx.ellipse(146, 244, 52, 46, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,170,0.35)'; ctx.beginPath(); ctx.ellipse(128, 226, 18, 10, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
  // dust puffing from under the edges on the slap
  if (lt > SLAP) { const u = lt - SLAP; dust(240, 1250, u, { n: 5, sc: 0.9, a: 0.45 * clamp(1 - u), col: '#BFB7A6', rate: 0.8, dy: -60 }); dust(840, 460, u + 0.3, { n: 5, sc: 0.8, a: 0.4 * clamp(1 - u), col: '#BFB7A6', rate: 0.8, dy: -60 }); }
  // grey light shaft from the upper left, slowly sliding
  const sx = Math.sin(lt * 0.9) * 40;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(170,180,175,0.22)';
  ctx.beginPath(); ctx.moveTo(-100 + sx, -100); ctx.lineTo(380 + sx, -100); ctx.lineTo(1240 + sx, 1500); ctx.lineTo(560 + sx, 1500); ctx.closePath(); ctx.fill();
  ctx.restore();
  // motes in the light
  ctx.fillStyle = 'rgba(230,230,220,0.6)';
  for (let i = 0; i < 26; i++) { const u = rnd(i + 40), y = ((rnd(i) * 1500 - lt * 40 * (0.5 + u)) % 1500 + 1500) % 1500, x = lerp(140, 900, y / 1500) + (u - 0.5) * 380 + sx + Math.sin(lt + i) * 12; ctx.fillRect(x, y, 4, 4); }
  P.vignette(0.6);
}
// NAGAPATTINAM poster: busy old port, saffron sky
const HZ5 = 880;
function portPoster(lt) {
  P.bg(lt, { bands: SAFF, sun: [300, 600, 170], sunCol: '#FCE7B0', horizon: HZ5 });
  // far sails on the horizon
  for (let i = 0; i < 4; i++) boat(((rnd(i) * 1200 + lt * 18) % 1300) - 100, HZ5 + 8, 0.16 + rnd(i + 2) * 0.06, lt + i, { sail: '#F6E6C0', hull: '#7A5A40' });
  P.sea(HZ5, lt, { cols: ['#3C9C9A', G.sea2, G.sea1], amp: 8, gap: 120 });
  // harbour mouth: two sand spits reaching toward each other
  ctx.fillStyle = G.sand;
  ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.quadraticCurveTo(200, 1040, 430, 1080); ctx.quadraticCurveTo(250, 1130, -300, 1160); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W + 300, 1060); ctx.quadraticCurveTo(860, 1020, 640, 1072); ctx.quadraticCurveTo(860, 1120, W + 300, 1130); ctx.closePath(); ctx.fill();
  P.palm(120, 1100, 0.32, lt, PALMC); P.palm(950, 1070, 0.3, lt + 1, PALMC);
  // ships entering / leaving through the mouth
  boat(lerp(560, 520, eio(clamp(lt / 3))), 1040, 0.36, lt, { masts: [[-60, 300], [70, 260]] });
  boat(1100 - ((lt * 30) % 900), 990, 0.22, lt + 2, { flip: true, sail: G.cream });
  // inner harbour basin + moored boats
  ctx.fillStyle = '#2D7F84'; ctx.fillRect(-300, 1130, W + 600, 260);
  ctx.strokeStyle = 'rgba(234,242,228,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const y = 1160 + i * 28, x = 100 + rnd(i) * 700 + Math.sin(lt + i) * 24; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 140, y); ctx.stroke(); }
  boat(220 + Math.sin(lt * 0.5) * 10, 1300, 0.55, lt + 0.5, { masts: [[0, 360]] });
  boat(560 + lt * 14, 1250, 0.42, lt + 1.1, { masts: [[-40, 300], [60, 250]], sail: '#E8D3A2', flip: true });
  // foreground shore: sand, warehouses, huts, the brick tower small on its rise, palms
  ctx.fillStyle = G.sandDk; ctx.beginPath(); ctx.moveTo(-300, 1370); ctx.quadraticCurveTo(540, 1330, W + 300, 1360); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, 1400); ctx.quadraticCurveTo(540, 1370, W + 300, 1395); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  P.foam(1385, lt);
  ctx.fillStyle = G.sandDk; ctx.beginPath(); ctx.moveTo(660, 1395); ctx.quadraticCurveTo(820, 1300, 980, 1395); ctx.closePath(); ctx.fill();
  tower(820, 1342, 330, 92, { taper: 0.62, rows: 26, side: 0.22 });
  hut(120, 1450, 0.8); hut(300, 1470, 0.7, '#EAD8AE', '#8A6538'); hut(470, 1455, 0.62);
  // a cart of goods rolling along the shore
  const cx = lerp(-80, 640, (lt * 0.12) % 1);
  ctx.fillStyle = '#7A5230'; ctx.fillRect(cx - 50, 1452, 100, 34); ctx.fillStyle = '#D9B46A'; ctx.beginPath(); ctx.ellipse(cx, 1450, 44, 20, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = HULL_DK; ctx.beginPath(); ctx.arc(cx, 1490, 18, 0, TAU); ctx.fill();
  P.palm(-20, 1560, 1.05, lt, PALMC); P.palm(1000, 1580, 0.95, lt + 2, PALMC); P.palm(620, 1500, 0.5, lt + 3, PALMC);
}

export function buildA(add, cue) {
  const t = { down: Wd('down', 0), anc: Wd('ancient', 0), y67: Wd('1867', 0), stop: Wd('stop', 1), naga: Wd('nagapattinam', 1) };
  const a2 = t.anc - 0.1, a3 = t.y67 - 0.15, aMini = Le(0) + 0.05, a5 = L(1) + 0.3, zoomAt = t.naga + 0.1;

  // A1 · 0.0 HOOK: low angle up the brick tower, the top course already breaking, bricks tumbling toward camera
  add({ id: 'a1-tower-break', at: 0, cam: [540, 600], zoom: 0.06, note: 'low angle up the tall tapering brick tower against a storm-teal to brick-dust-orange sky, the top course already breaking: bricks tumble toward camera with dust puffs, brick-dust orange flash + shake at 0.05; TORN DOWN? tag', draw: (lt) => {
    const [sx, sy] = P.shk(lt, FLASH, 30, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    const cut = 0.035 + 0.05 * eo(clamp(lt / 0.9));
    const tw = towerLow(lt, cut);
    dust(540, tw.top, lt, { n: 9, sc: 1.4, a: 0.55, col: DUST_L, rate: 1.4 });
    P.burst(540, tw.top + 10, lt, FLASH, { col: DUSTO, r: 520, n: 14 });
    falling(lt, tw.top, 10);
    ctx.restore();
    P.flash(0.5 * (lt < FLASH ? 0 : 1 - clamp((lt - FLASH) / 0.25)), DUSTO);
    P.tag('TORN DOWN?', 540, 1320, lt, t.down, { size: 96, bg: BRICK_DK, rot: -0.05 });
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.9, dur: 1.2 });

  // A2 · wide: the whole tower alone on its sandy rise by a storm-teal sea, palms bending, slow push
  add({ id: 'a2-tower-storm', at: a2, cam: [540, 900], zoom: 0.05, note: 'wide: the whole three-storey brick tower alone on a low sandy rise by a storm-teal sea, whitecaps, palms bending in the wind, wind streaks, storm clouds drifting, slow push in', draw: (lt) => {
    stormShore(lt);
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 });

  // A3 · a blank cream paper with a plain red wax blob slaps down on a dark desk in grey light; 1867 + ILLUSTRATION
  add({ id: 'a3-order-slap', at: a3, cam: [540, 860], zoom: 0.05, note: 'a blank cream paper with a plain red wax blob slaps down on a dark wooden desk in a sliding shaft of grey light, dust puffs, motes; big 1867 tag, small ILLUSTRATION tag', draw: (lt) => {
    const [sx, sy] = P.shk(lt, SLAP, 14, 0.3);
    ctx.save(); ctx.translate(sx, sy); desk(lt); ctx.restore();
    P.tag('1867', 540, 300, lt, t.y67 - a3, { size: 150, bg: BRICK_DK, rot: -0.04 });
    P.tag('ILLUSTRATION', 820, 1420, lt, 0.1, { size: 30, bg: TEAL_M, rot: 0 });
    P.grain(); P.border();
  } });
  cue(a3 + SLAP, 'thud', { gain: 0.9 });

  // A4 · mini series card over the dimmed storm sea
  add({ id: 'a4-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'line 1 micro-context: drawMini series card (Nagapattinam 14 / 38) over the dimmed storm-teal sea with the tower (Le(0)+0.05 -> L(1)+0.3)', draw: (lt, d, tt) => {
    stormShore(tt - a2);
    P.flash(0.45, TEAL_DK);
    drawMini(ctx, TNS.TN, { ep: 14, lt: lt + 0.05, d: d + 0.05, w: 640, h: 800, y: 800 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A5 · NAGAPATTINAM port poster + STOP 14 / 38, then a wave washes up the frame onto the map zoom
  add({ id: 'a5-port-zoom', at: a5, cam: [540, 1000], zoom: 0.035, note: 'NAGAPATTINAM poster: busy old port under a saffron sky, harbour mouth between two sand spits, ships with plain ochre/cream sails gliding in and out, moored boats, huts, a rice cart, palms, the brick tower small on its rise on the shore; STOP 14 / 38 ticket; a sea wave washes up the frame onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      portPoster(pt);
      ctx.save(); ctx.translate(780, 470); P.ticket(0, 0, pt, t.stop - a5, 14); ctx.restore();
      const k = P.pop(pt, 0.15, 0.4);
      if (k > 0) P.title('NAGAPATTINAM', 540, 230, 104, G.cream, { sc: k, track: 4, shadow: BRICK_DK });
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 14, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.7)); if (p >= 1) return;
    const edge = (x) => lerp(H + 260, -420, p) + Math.sin(x * 0.009 + z * 7) * 46 + Math.sin(x * 0.023 - z * 5) * 18;
    // the poster survives above the rising wave front
    ctx.save(); ctx.beginPath(); ctx.moveTo(-300, -400);
    for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, edge(x));
    ctx.lineTo(W + 300, -400); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    // the wave body (teal band) + foam crest riding the front
    ctx.save(); ctx.globalAlpha = 1 - p * 0.6;
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, edge(x)); for (let x = W + 300; x >= -300; x -= 20) ctx.lineTo(x, edge(x) + 150 + Math.sin(x * 0.015) * 20); ctx.closePath();
    ctx.fillStyle = TEAL_M; ctx.fill();
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const y = edge(x); x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = G.foam; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.3, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.5 });
}
