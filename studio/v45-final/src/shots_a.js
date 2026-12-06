// v45 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #13 Tiruvarur, the legend of the bell of justice. Episode device: THE BELL OF JUSTICE
// (a large plain bronze bell, no writing, no symbol, on a plain wooden beam, with a long plain jute bell-rope).
// HOOK: s1 extreme low close on the bell in teal-night / burnt-orange light, already swinging toward camera; the clapper strikes at
// 0.1 s (burnt-orange star burst + flash + shake), gouache sound rings pulse out, a cream horned cow-head silhouette tugs the rope
// from below. s2 extreme low on a wide temple street at dusk: one huge spoked chariot wheel rolls toward camera, filling the frame,
// dust lifting; OWN SON?. s3 a tiny cream calf alone in a pool of light on the empty street, the wheel's long shadow sweeps past
// BESIDE it (never touching), the light snaps to teal; LEGEND + ILLUSTRATION. Mini card over the teal street. Line 1 (calm): cream
// poster, 38-district map (1-12 painted, Tiruvarur a dashed bronze outline with a tiny bronze bell waiting), AAZHI 38, pulse S -> N,
// EVERY DISTRICT, a still tank-water band along the foot. Line 2: TIRUVARUR poster (huge square temple tank with steps reflecting a
// far gopuram silhouette, coconut palms, green paddy, saffron-gold sky) + STOP 13 / 38; a soft ripple across the tank water opens
// onto the map zoom.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const TEAL_N = '#14303A', TEAL_DK = '#0B1C23', TEAL_M = '#2C5A63', BURNT = '#E07A3A', BURNT_L = '#F2A35E', BURNT_DK = '#9C4A22';
const BRONZE = '#B9822E', BRONZE_DK = '#7A5220', BRONZE_L = '#E2B465', TEAK = '#5A3A22', TEAK_DK = '#38230F', IRON = '#2B2624';
const JUTE = '#B89A62', JUTE_DK = '#8A7044', COW = '#EDE4D3', COW_DK = '#CDBFA6';
const SAFF = ['#F7DC97', '#F3C46E', '#EEA752', '#E58E45'], PADDY = '#6F9C3F', PADDY_DK = '#4D7A2D', PADDY_LT = '#8DB650';
const STONE = '#D2B27E', STONE_DK = '#A88759', WATER = '#3F8A86', WATER_DK = '#2A6668', PALMC = '#2C5A3A';
const CREAM = ['#F4E8CC', '#F1E2C1', '#EDDCB6'];

// ---------- local shapes ----------
// plain bronze bell hanging from a pivot (x, y) on the beam. ang = swing, clap = clapper angle relative to the bell.
// returns the clapper tip in screen coords (the jute rope hangs from it).
const BELL_L = 470;
function bell(x, y, s, ang, clap, col = BRONZE, dk = BRONZE_DK, li = BRONZE_L) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  // iron hanger
  ctx.fillStyle = IRON; ctx.fillRect(-16, -10, 32, 60); ctx.beginPath(); ctx.arc(0, -6, 26, Math.PI, 0); ctx.lineWidth = 12; ctx.strokeStyle = IRON; ctx.stroke();
  // open mouth (dark inside) behind the clapper
  ctx.fillStyle = TEAL_DK; ctx.beginPath(); ctx.ellipse(0, 505, 222, 46, 0, 0, TAU); ctx.fill();
  // clapper
  const cx = -Math.sin(clap) * (BELL_L - 60), cy = 80 + Math.cos(clap) * (BELL_L - 60);
  ctx.strokeStyle = IRON; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 80); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.arc(-Math.sin(clap) * BELL_L, 80 + Math.cos(clap) * BELL_L, 40, 0, TAU); ctx.fill();
  // body: crown -> shoulder -> flared lip (drawn as an outer shell so the mouth stays visible below)
  const body = new Path2D();
  body.moveTo(-74, 40); body.quadraticCurveTo(-84, 20, -40, 18); body.lineTo(40, 18); body.quadraticCurveTo(84, 20, 74, 40);
  body.quadraticCurveTo(150, 120, 160, 300); body.quadraticCurveTo(170, 430, 236, 500);
  body.quadraticCurveTo(0, 470, -236, 500);
  body.quadraticCurveTo(-170, 430, -160, 300); body.quadraticCurveTo(-150, 120, -74, 40); body.closePath();
  ctx.fillStyle = col; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = li; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(-90, 260, 38, 230, 0.05, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = dk; ctx.fillRect(-300, 120, 600, 18); ctx.fillRect(-300, 400, 600, 14); ctx.fillRect(-300, 440, 600, 10);
  ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(120, 300, 70, 260, -0.05, 0, TAU); ctx.fill();
  ctx.restore();
  // lip band
  ctx.strokeStyle = dk; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-236, 500); ctx.quadraticCurveTo(0, 470, 236, 500); ctx.stroke();
  ctx.restore();
  // clapper tip in screen space
  const lx = -Math.sin(clap) * BELL_L * s, ly = (80 + Math.cos(clap) * BELL_L) * s;
  return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)];
}
// plain wooden beam
function beam(y, h = 70, lt = 0) {
  ctx.fillStyle = TEAK_DK; ctx.fillRect(-300, y + 10, W + 600, h);
  ctx.fillStyle = TEAK; ctx.fillRect(-300, y, W + 600, h - 10);
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(-300, y + 6, W + 600, 8);
}
// jute bell-rope from (x0,y0) down to (x1,y1), slight sag, twisted texture
function jute(x0, y0, x1, y1, sag = 30, w = 22) {
  const mx = (x0 + x1) / 2 + sag, my = (y0 + y1) / 2;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = JUTE_DK; ctx.lineWidth = w + 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = JUTE; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = JUTE_DK; ctx.lineWidth = 4;
  for (let i = 1; i < 24; i++) {
    const u = i / 24, px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    ctx.beginPath(); ctx.moveTo(px - w * 0.45, py - 6); ctx.lineTo(px + w * 0.45, py + 6); ctx.stroke();
  }
  ctx.restore();
}
// concentric gouache sound rings pulsing out from (x, y)
function rings(x, y, lt, t0, o = {}) {
  const n = o.n || 4, sp = o.sp || 1500, col = o.col || BURNT_L, gap = o.gap || 0.12, life = o.life || 0.75;
  ctx.save(); ctx.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const k = (lt - t0 - i * gap) / life; if (k < 0 || k > 1) continue;
    const r = 60 + eo(k) * sp * (o.sc || 1);
    ctx.globalAlpha = (1 - k) * (o.a ?? 0.85);
    for (let j = 0; j < 3; j++) { ctx.lineWidth = (30 - j * 9) * (1 - k * 0.6); ctx.beginPath(); ctx.ellipse(x + j * 3, y - j * 2, r + j * 6, r * (o.squash || 1) + j * 4, 0, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}
// cream horned cow head silhouette in profile (no features), muzzle tilted up toward the rope; (x, y) = muzzle tip
function cowHead(x, y, s, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.fillStyle = P.mix(COW_DK, BURNT_DK, 0.45); // neck + hump behind, in shadow
  ctx.beginPath(); ctx.moveTo(110, 200); ctx.quadraticCurveTo(70, 420, 20, 700); ctx.lineTo(520, 700); ctx.quadraticCurveTo(500, 420, 430, 330);
  ctx.quadraticCurveTo(400, 230, 320, 250); ctx.quadraticCurveTo(280, 180, 220, 160); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COW;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-54, 52, -12, 84); ctx.lineTo(110, 192); ctx.quadraticCurveTo(172, 244, 242, 216);
  ctx.lineTo(254, 138); ctx.quadraticCurveTo(172, 38, 60, -12); ctx.quadraticCurveTo(10, -30, -30, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COW_DK; ctx.beginPath(); ctx.ellipse(-8, 30, 30, 22, 0.6, 0, TAU); ctx.fill(); // soft muzzle shade (no features)
  ctx.fillStyle = COW; ctx.beginPath(); ctx.ellipse(262, 196, 46, 20, 0.9, 0, TAU); ctx.fill();
  ctx.fillStyle = '#D8CBB2';
  ctx.beginPath(); ctx.moveTo(190, 104); ctx.quadraticCurveTo(170, 20, 214, -40); ctx.quadraticCurveTo(206, 40, 232, 124); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COW_DK;
  ctx.beginPath(); ctx.moveTo(228, 130); ctx.quadraticCurveTo(250, 40, 312, 8); ctx.quadraticCurveTo(286, 80, 256, 150); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// spoked wooden wheel with an iron rim, local radius r, rotation rot; sx = horizontal squash (3/4 view)
function wheel(x, y, r, rot, sx = 1, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(sx, 1); ctx.rotate(rot);
  ctx.strokeStyle = IRON; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.arc(0, 0, r * 0.955, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TEAK; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TEAK_DK; ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.arc(0, 0, r * 0.79, 0, TAU); ctx.stroke();
  ctx.strokeStyle = TEAK; ctx.lineWidth = r * 0.055; ctx.lineCap = 'butt';
  for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.16, Math.sin(an) * r * 0.16); ctx.lineTo(Math.cos(an) * r * 0.8, Math.sin(an) * r * 0.8); ctx.stroke(); }
  ctx.fillStyle = TEAK_DK; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill();
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU); ctx.fill();
  ctx.restore();
}
// far temple tower (gopuram) as a soft flat silhouette only: tiered trapezoid with a plain barrel roof, no finials, no figures
function gopuram(x, base, h, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  const wb = h * 0.62, wt = h * 0.26, n = 7;
  ctx.fillRect(x - wb * 0.55, base - h * 0.16, wb * 1.1, h * 0.16);
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, y0 = base - h * 0.16 - u0 * h * 0.7, y1 = base - h * 0.16 - u1 * h * 0.7;
    const w0 = lerp(wb, wt, u0), w1 = lerp(wb, wt, u1);
    ctx.beginPath(); ctx.moveTo(x - w0 / 2 - 6, y0); ctx.lineTo(x - w1 / 2, y1 + 6); ctx.lineTo(x + w1 / 2, y1 + 6); ctx.lineTo(x + w0 / 2 + 6, y0); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - w1 / 2 - 8, y1 + 2, w1 + 16, 8);
  }
  const yt = base - h * 0.86;
  ctx.beginPath(); ctx.moveTo(x - wt * 0.62, yt); ctx.quadraticCurveTo(x - wt * 0.62, yt - h * 0.12, x, yt - h * 0.13); ctx.quadraticCurveTo(x + wt * 0.62, yt - h * 0.12, x + wt * 0.62, yt); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// tiny cream calf, faceless; (x, y) = feet line, facing right
function calf(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(lt * 2.2) * 2;
  ctx.fillStyle = 'rgba(20,20,20,0.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 90, 12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = COW_DK; ctx.lineWidth = 15; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-50, 0], [-34, 1], [34, 2], [50, 3]]) { ctx.beginPath(); ctx.moveTo(lx, -80); ctx.lineTo(lx + Math.sin(lt * 1.5 + ph) * 1.5, -2); ctx.stroke(); }
  ctx.fillStyle = COW; ctx.beginPath(); ctx.roundRect(-74, -128 + b * 0.3, 140, 60, 28); ctx.fill();
  ctx.beginPath(); ctx.moveTo(44, -124); ctx.lineTo(76, -150 + b); ctx.lineTo(96, -134 + b); ctx.lineTo(66, -92); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(96, -146 + b); ctx.rotate(0.55); ctx.beginPath(); ctx.roundRect(-16, -18, 58, 34, 15); ctx.fill(); ctx.restore();
  ctx.fillStyle = COW_DK; ctx.beginPath(); ctx.ellipse(82, -166 + b, 18, 7, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = COW; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-70, -116); ctx.quadraticCurveTo(-90, -100 + Math.sin(lt * 4) * 6, -86, -72); ctx.stroke();
  ctx.restore();
}

// ---------- scenes ----------
const HIT = 0.1;
function bellAng(lt) {
  if (lt < HIT) return lerp(-0.5, 0.3, Math.pow(lt / HIT, 1.25));
  const u = lt - HIT; return 0.3 * Math.cos(u * 7.5) * Math.exp(-u * 1.6);
}
// s1: the extreme low bell close (the look C's final shot mirrors)
function bellClose(lt) {
  P.bg(lt, { bands: [TEAL_DK, TEAL_N, '#2A4A4C', '#7A5240', BURNT_DK, BURNT], sun: [540, 980, 330], sunCol: BURNT_L, horizon: 1500 });
  // warm glow behind the bell
  const gl = ctx.createRadialGradient(540, 720, 60, 540, 720, 760); gl.addColorStop(0, 'rgba(242,163,94,0.55)'); gl.addColorStop(1, 'rgba(242,163,94,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
  const ang = bellAng(lt), sc = 1.42 + 0.16 * Math.exp(-Math.pow((lt - HIT) / 0.14, 2));
  const clap = Math.max(-0.42, -ang * 1.25);
  const tip = bell(540, 215, sc, ang, clap);
  // the cow's head tugs the rope from below
  const tug = Math.max(0, Math.sin(lt * 9 + 0.6)) * 34;
  const hx = 560, hy = 1100 + tug;
  jute(tip[0], tip[1], hx - 4, hy + 14, (tip[0] - hx) * -0.15, 22);
  rings(tip[0], tip[1] - 220 * sc, lt, HIT, { n: 4, sp: 1300, col: BURNT_L, gap: 0.09, life: 0.6 });
  P.burst(tip[0] - 40, tip[1] - 40, lt, HIT, { col: BURNT, r: 560, n: 16 });
  P.burst(tip[0] - 40, tip[1] - 40, lt, HIT + 0.03, { col: '#FFD9A0', r: 230, n: 10 });
  cowHead(hx, hy, 1.0, 0.62 + tug * 0.002);
  beam(150, 90, lt);
}

// wide temple street at dusk, extreme low eye. k = 0 warm dusk .. 1 teal night
function street(lt, k, HZ = 980) {
  const m = (a, b) => P.mix(a, b, k);
  P.bg(lt, { bands: [m(TEAL_N, TEAL_DK), m('#35505A', TEAL_N), m('#9A6248', '#244650'), m(BURNT, '#2F5A60')], sun: [540, HZ - 70, 96], sunCol: m(BURNT_L, '#9CC6C0'), horizon: HZ });
  gopuram(540, HZ, 330, m('#6A4A48', '#1A3A42'), 0.85);
  // side houses: lime-washed walls with verandah pillars receding to the vanishing point
  const VX = 540;
  for (const side of [-1, 1]) {
    const xn = VX + side * 60, xf = side < 0 ? -300 : W + 300;
    const wall = side < 0 ? m(P.mix(G.cream, TEAL_N, 0.5), P.mix(G.cream, TEAL_DK, 0.8)) : m(P.mix(G.cream, BURNT, 0.35), P.mix(G.cream, TEAL_N, 0.7));
    ctx.fillStyle = wall; ctx.beginPath(); ctx.moveTo(xn, HZ); ctx.lineTo(xn, HZ - 50); ctx.lineTo(xf, HZ - 760); ctx.lineTo(xf, HZ + 230); ctx.closePath(); ctx.fill();
    ctx.fillStyle = m(TEAK_DK, '#0E1A1E'); ctx.beginPath(); ctx.moveTo(xn, HZ - 50); ctx.lineTo(xn, HZ - 60); ctx.lineTo(xf, HZ - 820); ctx.lineTo(xf, HZ - 700); ctx.closePath(); ctx.fill();
    ctx.fillStyle = m('rgba(40,24,20,0.5)', 'rgba(5,15,20,0.6)');
    for (let i = 0; i < 9; i++) {
      const u = Math.pow((i + 0.5) / 9, 2.1), x = lerp(xn, xf, u), top = lerp(HZ - 50, HZ - 700, u) + 30, bot = lerp(HZ, HZ + 230, u);
      ctx.fillRect(x - (4 + u * 26) / 2, top, 4 + u * 26, bot - top);
    }
  }
  // the street: dusty flagstones in perspective
  ctx.fillStyle = m('#B98A5C', '#2A4A4E'); ctx.beginPath(); ctx.moveTo(VX - 60, HZ); ctx.lineTo(VX + 60, HZ); ctx.lineTo(W + 300, HZ + 230); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.lineTo(-300, HZ + 230); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = m('rgba(90,50,30,0.3)', 'rgba(5,20,25,0.4)'); ctx.lineWidth = 3;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(VX + i * 10, HZ); ctx.lineTo(VX + i * 150, H + 300); ctx.stroke(); }
  for (let j = 1; j < 12; j++) { const y = HZ + Math.pow(j / 11, 2.2) * (H + 300 - HZ); ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
}
function dust(x, y, lt, n = 9, sc = 1, col = '#E8C9A0') {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const ph = (lt * 1.6 + rnd(i + 3)) % 1, r = (40 + rnd(i) * 70) * (0.5 + ph) * sc;
    ctx.globalAlpha = 0.5 * (1 - ph);
    ctx.beginPath(); ctx.arc(x + (rnd(i + 11) - 0.5) * 360 * sc + (rnd(i + 5) - 0.5) * ph * 200 * sc, y - ph * 160 * sc, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// s3 street with the calf in a pool of light and the wheel's shadow sweeping past beside it
function calfStreet(lt, snapT) {
  const k = lt < snapT ? 0 : 0.85 + 0.15 * eo(clamp((lt - snapT) / 0.3));
  street(lt, k, 900);
  const CX = 400, CY = 1250;
  // pool of light
  const pool = ctx.createRadialGradient(CX, CY - 20, 20, CX, CY - 20, 360);
  const pc = k > 0 ? '159,214,206' : '255,214,150';
  pool.addColorStop(0, `rgba(${pc},0.7)`); pool.addColorStop(0.6, `rgba(${pc},0.25)`); pool.addColorStop(1, `rgba(${pc},0)`);
  ctx.save(); ctx.translate(CX, CY - 20); ctx.scale(1, 0.38); ctx.translate(-CX, -(CY - 20)); ctx.fillStyle = pool; ctx.fillRect(CX - 400, CY - 420, 800, 800); ctx.restore();
  // the long wheel shadow sweeping down the street to the RIGHT of the calf (never touching it)
  const u = eio(clamp(lt / 0.62)), sx = lerp(1060, 800, u), sy = lerp(960, 1560, u);
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35); ctx.scale(0.36, 1);
  ctx.globalAlpha = 0.55; ctx.strokeStyle = '#0A161B'; ctx.fillStyle = '#0A161B';
  ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(0, 0, 420, 0, TAU); ctx.stroke();
  ctx.lineWidth = 22; for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU + lt * 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 400, Math.sin(an) * 400); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill();
  ctx.restore();
  calf(CX, CY, 1.15, lt);
}

// TIRUVARUR poster: square temple tank with steps reflecting a far gopuram silhouette, coconut palms, green paddy, saffron-gold sky
const HZ5 = 800;
function tankPoster(lt) {
  P.bg(lt, { bands: SAFF, sun: [640, 560, 170], sunCol: '#FCE7B0', horizon: HZ5 });
  gopuram(640, HZ5 - 20, 470, '#C98A55', 0.9);
  // paddy band behind the tank
  ctx.fillStyle = PADDY; ctx.fillRect(-300, HZ5 - 30, W + 600, 120);
  ctx.fillStyle = PADDY_LT; for (let i = 0; i < 14; i++) ctx.fillRect(-60 + i * 90 + Math.sin(lt * 1.4 + i) * 3, HZ5 - 10, 64, 20);
  ctx.fillStyle = PADDY_DK; ctx.fillRect(-300, HZ5 + 40, W + 600, 10);
  // the tank: concentric stepped trapezoids down to the water
  const top = HZ5 + 60, bot = 1700, n = 7;
  const ring = (u) => { const y0 = lerp(top, top + 120, u), y1 = lerp(bot, bot - 200, u), w0 = lerp(900, 560, u), w1 = lerp(1900, 1080, u); return [y0, y1, w0, w1]; };
  for (let i = 0; i < n; i++) {
    const [y0, y1, w0, w1] = ring(i / n);
    ctx.fillStyle = i % 2 ? STONE_DK : STONE; ctx.beginPath(); ctx.moveTo(540 - w0 / 2, y0); ctx.lineTo(540 + w0 / 2, y0); ctx.lineTo(540 + w1 / 2, y1); ctx.lineTo(540 - w1 / 2, y1); ctx.closePath(); ctx.fill();
  }
  const [wy0, wy1, ww0, ww1] = ring(1);
  const water = new Path2D(); water.moveTo(540 - ww0 / 2, wy0); water.lineTo(540 + ww0 / 2, wy0); water.lineTo(540 + ww1 / 2, wy1); water.lineTo(540 - ww1 / 2, wy1); water.closePath();
  ctx.save(); ctx.clip(water);
  const wg = ctx.createLinearGradient(0, wy0, 0, wy1); wg.addColorStop(0, '#E9B46A'); wg.addColorStop(0.35, WATER); wg.addColorStop(1, WATER_DK);
  ctx.fillStyle = wg; ctx.fillRect(-300, wy0, W + 600, wy1 - wy0);
  // reflected gopuram + sun, wobbling in slices
  for (let y = wy0; y < wy1; y += 14) {
    const off = Math.sin(y * 0.05 + lt * 2.4) * 6;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, y, W + 600, 14); ctx.clip(); ctx.translate(off, 0);
    ctx.translate(0, 2 * wy0); ctx.scale(1, -1); gopuram(640, wy0 - 4, 470 * 0.95, '#B07C50', 0.45);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(252,231,176,0.5)'; for (let i = 0; i < 6; i++) { const yy = wy0 + 40 + i * 26; ctx.fillRect(640 - 90 + i * 8 + Math.sin(lt * 2 + i) * 10, yy, 180 - i * 16, 6); }
  ctx.strokeStyle = 'rgba(234,242,228,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 10; i++) { const yy = wy0 + 60 + i * 60; ctx.beginPath(); ctx.moveTo(80 + rnd(i) * 400 + Math.sin(lt + i) * 20, yy); ctx.lineTo(260 + rnd(i) * 400 + Math.sin(lt + i) * 20, yy); ctx.stroke(); }
  ctx.restore();
  // coconut palms either side, swaying
  [[60, HZ5 + 70, 0.95], [190, HZ5 + 50, 0.7], [910, HZ5 + 60, 0.8], [1010, HZ5 + 80, 1.0]].forEach(([x, y, s], i) => P.palm(x, y, s, lt + i, PALMC));
}

export function buildA(add, cue) {
  const t = {
    crush: Wd('crush', 0), own: Wd('own', 0), calf: Wd('calf', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), tiru: Wd('tiruvarur', 2),
  };
  const a2 = t.crush - 0.1, a3 = t.calf - 0.15;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.tiru + 0.2;
  const SNAP = 0.3;

  // A1 · 0.0 HOOK: extreme low close, the bell swings in and strikes (burst + flash + shake), rings pulse, the cow tugs the rope
  add({ id: 'a1-bell-strike', at: 0, cam: [540, 700], zoom: 0.1, note: 'extreme low close on the plain bronze bell of justice under its wooden beam, teal-night sky to burnt orange: already swinging toward camera, the clapper strikes at 0.1 s (burnt-orange star burst + flash + shake), gouache sound rings pulse out; a cream horned cow-head silhouette tugs the jute bell-rope from below', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 32, 0.45);
    ctx.save(); ctx.translate(sx, sy);
    bellClose(lt);
    ctx.restore();
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.25)), '#FFD9A0');
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'bell', { gain: 1, dur: 1.4 }); cue(0, 'thud', { gain: 0.9 });

  // A2 · extreme low on the temple street at dusk: a huge spoked chariot wheel rolls toward camera, dust lifting; OWN SON?
  add({ id: 'a2-wheel-street', at: a2, cam: [540, 980], zoom: 0.08, note: 'extreme low angle on a wide empty temple street at dusk (lime-washed houses, far soft gopuram silhouette): one huge spoked teak chariot wheel with an iron rim rolls toward camera in 3/4 view until it fills the frame, dust lifting; OWN SON? tag', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, d - 0.25, 10, 0.25);
    ctx.save(); ctx.translate(sx, sy);
    street(lt, 0.15);
    const u = clamp(lt / d), z = lerp(4.2, 0.62, Math.pow(u, 0.8));
    const r = 640 / z, bottom = 980 + 520 / z, cx = lerp(620, 430, u), cy = bottom - r;
    // ground shadow + dust at the contact point
    ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#2A1A14'; ctx.beginPath(); ctx.ellipse(cx + r * 0.2, bottom, r * 0.7, r * 0.09, 0, 0, TAU); ctx.fill(); ctx.restore();
    dust(cx + r * 0.3, bottom, lt, 7, r / 380, '#D9B488');
    // a sliver of the teak chariot body above the wheel
    ctx.fillStyle = TEAK_DK; ctx.beginPath(); ctx.moveTo(cx + r * 0.1, cy - r * 0.55); ctx.lineTo(cx + r * 1.6, cy - r * 0.75); ctx.lineTo(cx + r * 1.6, cy - r * 0.2); ctx.lineTo(cx + r * 0.2, cy - r * 0.05); ctx.closePath(); ctx.fill();
    wheel(cx, cy, r, -lt * 7.5, 0.58);
    dust(cx - r * 0.3, bottom, lt + 0.4, 6, r / 300, '#E8C9A0');
    ctx.restore();
    P.tag('OWN SON?', 540, 300, lt, t.own - a2, { size: 112, bg: BURNT_DK, fg: G.cream, rot: -0.05 });
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'rumble', { gain: 0.9, dur: 1.1 });

  // A3 · the tiny calf alone in a pool of light; the wheel's long shadow sweeps past beside it; the light snaps to teal; LEGEND
  add({ id: 'a3-calf-shadow', at: a3, cam: [460, 1100], zoom: 0.06, note: 'a tiny cream calf standing alone in a pool of light on the empty temple street; the long shadow of the chariot wheel sweeps down the street beside it (not touching it) and the light snaps to teal; LEGEND title, ILLUSTRATION tag', draw: (lt) => {
    calfStreet(lt, SNAP);
    P.flash(0.35 * (lt < SNAP ? 0 : 1 - clamp((lt - SNAP) / 0.18)), '#9FD6CE');
    const k = P.pop(lt, SNAP - 0.05, 0.35);
    if (k > 0) P.title('LEGEND', 540, 330, 180, '#F4E8CC', { sc: k, track: 10, shadow: TEAL_DK });
    P.tag('ILLUSTRATION', 820, 1410, lt, 0.05, { size: 30, bg: TEAL_M, rot: 0 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3, 'swell', { gain: 0.75, dur: 1.0 });

  // A3b · mini series card over the teal street
  add({ id: 'a3b-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'drawMini series card (Tiruvarur 13 / 38) over the teal street with the calf', draw: (lt, d, tt) => {
    calfStreet(tt - a3, SNAP);
    P.flash(0.35, TEAL_DK);
    drawMini(ctx, TNS.TN, { ep: 13, lt: lt + 0.25, d: d + 0.35, w: 660, h: 840, y: 800 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-12 painted, Tiruvarur dashed bronze + tiny bell), pulse S -> N
  let ORDER = null;
  const DONE = Array.from({ length: 12 }, (_, i) => i + 1);
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-12 painted, Tiruvarur a dashed bronze outline with a tiny bronze bell waiting), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 12 glow, EVERY DISTRICT, a calm tank-water band along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 860, 480], sunCol: '#F8E2BE', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // calm teal tank-water band rising along the foot, with soft ripple strokes
    const wy = 1470 + (1 - eo(clamp((lt - 0.2) / 0.9))) * 260;
    ctx.fillStyle = WATER; ctx.fillRect(-300, wy, W + 600, H); ctx.fillStyle = STONE_DK; ctx.fillRect(-300, wy - 16, W + 600, 16); ctx.fillStyle = STONE; ctx.fillRect(-300, wy - 30, W + 600, 14);
    ctx.strokeStyle = 'rgba(234,242,228,0.45)'; ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) { const x = ((i * 170 + lt * 22) % 1300) - 110, y = wy + 40 + (i % 3) * 36; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 110, y); ctx.stroke(); }
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: BRONZE };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 420 + (1 - rise) * 60, w: 860, h: 920 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = BURNT_L; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = BURNT_DK; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = BRONZE_L; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = BRONZE_L; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    const s13 = clamp((lt - 0.9) / 0.4);
    if (s13 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s13;
      ctx.strokeStyle = BRONZE_DK; ctx.lineWidth = 6 / v.s; ctx.setLineDash([8 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 20 / v.s; ctx.stroke(TN.d[13].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a tiny bronze bell waits on Tiruvarur, swinging gently
    const [gx, gy] = labelXY(TN, v, 13), ga = clamp((lt - 0.9) / 0.4);
    if (ga > 0) {
      const s = eob(ga);
      ctx.save(); ctx.globalAlpha = 0.25 * s; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(gx, gy + 4, 22 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.fillStyle = TEAK; ctx.fillRect(gx - 34 * s, gy - 92 * s, 68 * s, 9 * s); ctx.restore();
      bell(gx, gy - 84 * s, 0.13 * s, 0.22 * Math.sin(lt * 2.2), -0.1 * Math.sin(lt * 2.2 - 0.6));
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + (1 - eo(clamp((lt - (t.aazhi - a4 - 0.1)) / 0.45))) * -80, 150, TEAL_N, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1385, lt, ev, { size: 52, bg: BURNT_DK, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: TIRUVARUR tank poster + STOP 13 / 38; a soft ripple across the tank water opens onto the map zoom
  const RIP = [540, 1180];
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 980], zoom: 0.03, note: 'TIRUVARUR poster (huge square temple tank with stone steps reflecting a far soft gopuram silhouette, coconut palms, green paddy, saffron-gold sky), STOP 13/38 ticket, TIRUVARUR title; a soft ripple spreads across the tank water and opens onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      tankPoster(pt);
      ctx.save(); ctx.translate(300, 470); P.ticket(0, 0, pt, t.stop - a5 + 0.05, 13); ctx.restore();
      const k = P.pop(pt, t.tiru - a5 - 0.05, 0.35);
      if (k > 0) P.title('TIRUVARUR', 540, 215, 128, G.cream, { sc: k, track: 6, shadow: BURNT_DK });
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 13, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.75)); if (p >= 1) return;
    const R = 40 + p * 2300, edge = (an) => R + Math.sin(an * 9 + z * 8) * 22 * (1 - p * 0.5);
    // the poster survives outside the spreading ripple
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600);
    for (let i = 0; i <= 72; i++) { const an = (i / 72) * TAU, rr = edge(an); const x = RIP[0] + Math.cos(an) * rr, y = RIP[1] + Math.sin(an) * rr * 0.92; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.clip('evenodd');
    poster(zt + z * 0.3);
    ctx.restore();
    // soft ripple rings riding the front
    ctx.save(); ctx.strokeStyle = '#EAF2E4';
    for (let j = 0; j < 3; j++) {
      const rr = Math.max(10, R - j * 70); ctx.globalAlpha = (0.6 - j * 0.17) * (1 - p); ctx.lineWidth = 14 - j * 4;
      ctx.beginPath(); for (let i = 0; i <= 72; i++) { const an = (i / 72) * TAU, r2 = rr + Math.sin(an * 9 + z * 8 + j) * 18; const x = RIP[0] + Math.cos(an) * r2, y = RIP[1] + Math.sin(an) * r2 * 0.92; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.4, 'tock', { gain: 0.7 }); cue(zoomAt, 'bubbles', { gain: 0.45, dur: 0.7 }); cue(t.tiru + 1.0, 'bell', { gain: 0.5 });
}
