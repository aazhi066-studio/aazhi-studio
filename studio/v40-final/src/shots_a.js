// v40 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #8 Madurai, Muhammad Yusuf Khan. Episode device: THE ROPE (a thick hemp rope
// pulled taut that SNAPS; never a noose, never a person).
// HOOK: extreme close taut hemp rope across a crimson-orange banded sky over Madurai's laterite walls, fibres fraying, it SNAPS
// at 'hanged' (burst, flash, shake, HANGED); the two frayed ends whip apart in slow motion against plum dusk (LEGEND); a second
// rope pulls taut at a new angle under a big sun and SNAPS at 'twice' (TWICE?, ILLUSTRATION). Mini series card over dusk with
// the two broken ends swaying. Line 1 (calm): cream poster, 38-district map (1-7 painted, Madurai a twisted-rope outline),
// AAZHI 38, outlines pulse south -> north (EVERY DISTRICT), a hemp rope along the foot. Line 2: Madurai poster (square walled
// city from a raised angle, far plain tower silhouettes, wide Vaigai sand bed with a teal channel, palms, hot orange sky) +
// STOP 8 / 38 ticket; a thick rope sweeps across the frame and wipes the poster away onto the map zoom.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const ROPE = '#C7A26A', TWIST = '#8C6B3E', ROPE_HI = '#E3C891', ROPE_SH = '#5E4526';
const WALL = '#A9472C', WALL_DK = '#7C3220', WALL_LT = '#C25B3A', ROOF = '#DDA552', ROOF_DK = '#C68A3E';
const TEAL = '#3E8C96', VAIGAI = '#EFE2C0', BANK = '#CDB58A';
const PLUM = '#3A2240', NAVYD = '#1E2340';
const CRIMSKY = ['#F2A65A', '#E9783F', '#D44F32', '#B8352C'];      // crimson-orange banded sky (hook)
const HOTSKY = ['#F7CB72', '#F2A453', '#E77F42', '#D2603A'];       // hot dusty orange (Madurai poster)
const DUSK = [NAVYD, '#2C2140', PLUM, '#5A2C48', '#7E3A48'];       // plum / navy dusk
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// quadratic curve sampled to a polyline
function bez(a, c, b, n = 36) {
  const out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; out.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]); }
  return out;
}
function strokePts(pts, col, w, cap = 'butt') {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke();
}
const nrm = (pts, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, -dy / l, dx / l]; };
const offs = (pts, d) => pts.map((p, i) => { const [, , nx, ny] = nrm(pts, i); return [p[0] + nx * d, p[1] + ny * d]; });
// a frayed rope end at p, pointing along angle ang; amt 0..1 how splayed
function frayEnd(p, ang, th, amt, lt, seed = 0) {
  const n = 15, ca = Math.cos(ang), sa = Math.sin(ang);
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * th * 0.86, len = th * (0.35 + 0.9 * rnd(i + seed)) * (0.4 + 0.9 * amt);
    const spread = (o / th) * 1.5 * amt + Math.sin(lt * 7 + i * 1.7 + seed) * 0.12 * amt;
    const x0 = p[0] - sa * o, y0 = p[1] + ca * o, a2 = ang + spread;
    const cx = x0 + Math.cos(ang + spread * 0.4) * len * 0.5, cy = y0 + Math.sin(ang + spread * 0.4) * len * 0.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x0 + Math.cos(a2) * len, y0 + Math.sin(a2) * len);
    ctx.strokeStyle = i % 3 === 0 ? TWIST : i % 3 === 1 ? ROPE : ROPE_HI; ctx.lineWidth = Math.max(3, th * 0.06); ctx.stroke();
  }
}
// thick twisted hemp rope along a polyline. o.phase scrolls the twist (rope sliding), o.f0 / o.f1 = fray at start / end
function rope(pts, th, o = {}) {
  strokePts(offs(pts, th * 0.12), ROPE_SH, th * 1.04);
  strokePts(pts, ROPE, th);
  strokePts(offs(pts, -th * 0.24), ROPE_HI, th * 0.16);
  // twist lines
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[cum.length - 1], sp = th * 0.62; let j = 0;
  ctx.strokeStyle = TWIST; ctx.lineWidth = th * 0.11; ctx.lineCap = 'round';
  for (let s = (((o.phase || 0) % sp) + sp) % sp; s < tot; s += sp) {
    while (j < pts.length - 2 && cum[j + 1] < s) j++;
    const u = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), px = lerp(pts[j][0], pts[j + 1][0], u), py = lerp(pts[j][1], pts[j + 1][1], u);
    const [tx, ty, nx, ny] = nrm(pts, j);
    if (s < th * 0.2 || s > tot - th * 0.2) continue;
    ctx.beginPath(); ctx.moveTo(px - tx * th * 0.26 + nx * th * 0.4, py - ty * th * 0.26 + ny * th * 0.4);
    ctx.quadraticCurveTo(px + nx * th * 0.05, py + ny * th * 0.05, px + tx * th * 0.26 - nx * th * 0.4, py + ty * th * 0.26 - ny * th * 0.4); ctx.stroke();
  }
  const lt = o.lt || 0;
  if (o.f0) { const [tx, ty] = nrm(pts, 0); frayEnd(pts[0], Math.atan2(-ty, -tx), th, o.f0, lt, 3); }
  if (o.f1) { const [tx, ty] = nrm(pts, pts.length - 1); frayEnd(pts[pts.length - 1], Math.atan2(ty, tx), th, o.f1, lt, 9); }
}
// fibres popping out sideways at the breaking point while the rope strains (k 0..1)
function strain(p, ang, th, k, lt) {
  if (k <= 0) return;
  const ca = Math.cos(ang), sa = Math.sin(ang); ctx.lineCap = 'round';
  // the neck darkens
  ctx.save(); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = ROPE_SH; ctx.beginPath(); ctx.ellipse(p[0], p[1], th * 0.32, th * 0.56, ang, 0, TAU); ctx.fill(); ctx.restore();
  const n = Math.round(4 + 18 * k);
  for (let i = 0; i < n; i++) {
    const along = (rnd(i + 40) - 0.5) * th * 0.9, side = i % 2 ? 1 : -1, len = th * (0.2 + 0.6 * rnd(i + 7)) * k;
    const x0 = p[0] + ca * along - sa * side * th * 0.45, y0 = p[1] + sa * along + ca * side * th * 0.45;
    const a = ang + side * (Math.PI / 2) + (rnd(i + 3) - 0.5) * 1.2 + Math.sin(lt * 30 + i) * 0.08;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.cos(a - 0.4) * len * 0.6, y0 + Math.sin(a - 0.4) * len * 0.6, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
    ctx.strokeStyle = i % 3 ? ROPE_HI : TWIST; ctx.lineWidth = Math.max(3, th * 0.05); ctx.stroke();
  }
}
// one recoiling half of a snapped rope: anchor A (off screen), break point B, u = time since the snap
function snapHalf(A, B, u, th, lt, o = {}) {
  const dx = A[0] - B[0], dy = A[1] - B[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const rec = (o.recoil ?? 420) * eo(clamp(u / 0.55)), whip = Math.sin(u * 15 + (o.ph || 0)) * 90 * Math.exp(-u * 3.2) * (o.whip ?? 1);
  const E = [B[0] + ux * rec - uy * whip, B[1] + uy * rec + ux * whip + (o.grav ?? 500) * u * u];
  const sag = (o.sag ?? 160) * eo(clamp(u / 0.7));
  const C = [(A[0] + E[0]) / 2 - uy * whip * 0.6, (A[1] + E[1]) / 2 + sag];
  rope(bez(A, C, E), th, { phase: o.phase || 0, f1: clamp(0.6 + u * 2), lt });
}
// flying fibre bits after a snap
function fibres(x, y, u, n = 26, seed = 0, spread = 900) {
  if (u < 0) return; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = rnd(i + seed) * TAU, sp = spread * (0.3 + rnd(i + seed + 5)), k = 1 - clamp(u / 1.4);
    if (k <= 0) return;
    const px = x + Math.cos(a) * sp * eo(clamp(u / 0.9)), py = y + Math.sin(a) * sp * eo(clamp(u / 0.9)) + 260 * u * u;
    const r = u * 6 + i, len = 14 + rnd(i + seed + 9) * 26;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = i % 2 ? ROPE_HI : ROPE; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(r) * len, py + Math.sin(r) * len); ctx.stroke(); ctx.restore();
  }
}
// drifting dust motes in light
function dust(lt, col = 'rgba(255,226,180,0.55)', n = 28, seed = 0) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const u = (lt * (0.08 + rnd(i + seed) * 0.08) + rnd(i + seed + 3)) % 1;
    const x = ((rnd(i + seed + 7) * (W + 200) + lt * 40 + Math.sin(lt + i) * 20) % (W + 200)) - 100, y = 1500 - u * 1500, s = 3 + rnd(i + seed) * 6;
    ctx.fillRect(x, y, s, s);
  }
}
// plain stepped tapering tower silhouette (no carvings, no symbols). (x, y) = base centre
function towerSil(x, y, s = 1, col = '#8A3A2E') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  const tiers = 7; let w = 170, yy = 0;
  ctx.fillRect(-w / 2, -60, w, 60); yy = -60;
  for (let i = 0; i < tiers; i++) { w -= 16; ctx.fillRect(-w / 2, yy - 40, w, 41); yy -= 40; }
  ctx.beginPath(); ctx.roundRect(-w / 2 - 22, yy - 26, w + 44, 27, [12, 12, 0, 0]); ctx.fill();
  ctx.restore();
}
// Madurai's walls seen from the front: laterite curtain wall with square bastions, flat ochre roofs peeking over. y = ground
function walls(y, s = 1, lt = 0, o = {}) {
  const col = o.col || WALL, dk = o.dk || WALL_DK, roofs = o.roofs ?? true, x0 = o.x0 ?? -200, x1 = o.x1 ?? W + 200;
  const wh = 150 * s, bw = 120 * s, bh = 215 * s, gap = 330 * s, off = o.off || 0;
  if (roofs) for (let i = 0; i < 14; i++) {
    const rx = x0 + i * 110 * s + rnd(i + 51) * 40 + off * 0.5, rh = (30 + rnd(i + 61) * 70) * s;
    ctx.fillStyle = i % 2 ? (o.roof || ROOF) : (o.roofDk || ROOF_DK); ctx.fillRect(rx, y - wh - rh, 96 * s, rh + 4);
  }
  ctx.fillStyle = col; ctx.fillRect(x0, y - wh, x1 - x0, wh);
  for (let x = x0; x < x1; x += 46 * s) ctx.fillRect(x, y - wh - 26 * s, 26 * s, 27 * s);
  ctx.fillStyle = dk; ctx.fillRect(x0, y - wh * 0.28, x1 - x0, 6 * s);
  for (let bx = x0 + ((off % gap) + gap) % gap; bx < x1; bx += gap) {
    ctx.fillStyle = col; ctx.fillRect(bx - bw / 2, y - bh, bw, bh);
    for (let k = 0; k < 3; k++) ctx.fillRect(bx - bw / 2 + k * bw * 0.4, y - bh - 24 * s, bw * 0.22, 25 * s);
    ctx.fillStyle = dk; ctx.fillRect(bx - bw / 2, y - bh, bw * 0.22, bh); ctx.fillRect(bx - 9 * s, y - bh * 0.7, 18 * s, 34 * s);
  }
}

// ---------- Madurai poster (line 2) ----------
function maduraiPoster(lt) {
  P.bg(lt, { bands: HOTSKY, sun: [790, 470, 150], sunCol: '#FFE6AE', horizon: 820 });
  P.hills(820 + sl(lt, 0, 0.6, 60), '#D27A4A', 3, 80);
  // far plain tower silhouettes (muted, dusty)
  const far = P.mix('#D2603A', '#6E2A24', 0.42);
  [[370, 0.55], [520, 0.82], [660, 0.62], [790, 0.45]].forEach(([x, s], i) => towerSil(x - lt * 6, 870 + sl(lt, 0.05 + i * 0.04, 0.6, 260), s, far));
  // dry plain
  ctx.fillStyle = '#D9A866'; ctx.fillRect(-300, 850, W + 600, 1200);
  ctx.fillStyle = '#C99456'; for (let i = 0; i < 9; i++) ctx.fillRect(rnd(i + 11) * W - lt * 12, 870 + rnd(i + 17) * 60, 90, 6);
  // the square walled city from a raised angle (trapezoid: back wall narrow, front wall wide)
  const cy = sl(lt, 0.1, 0.7, 220);
  const BL = [250, 880 + cy], BR = [830, 880 + cy], FL = [150, 1030 + cy], FR = [930, 1030 + cy];
  const at = (u, v) => [lerp(lerp(BL[0], BR[0], u), lerp(FL[0], FR[0], u), v), lerp(BL[1], FL[1], v)];
  ctx.fillStyle = '#B9803F'; ctx.beginPath(); ctx.moveTo(...BL); ctx.lineTo(...BR); ctx.lineTo(...FR); ctx.lineTo(...FL); ctx.closePath(); ctx.fill();
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
    const u0 = 0.05 + i * 0.134, v0 = 0.08 + j * 0.23, a = at(u0, v0), b = at(u0 + 0.11, v0), c = at(u0 + 0.11, v0 + 0.18), d = at(u0, v0 + 0.18);
    ctx.fillStyle = (i + j) % 3 === 0 ? ROOF_DK : (i * 3 + j) % 4 === 0 ? '#E8BC6A' : ROOF;
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d); ctx.closePath(); ctx.fill();
  }
  // side + back walls (thin), front wall face, square bastions
  ctx.strokeStyle = WALL; ctx.lineWidth = 12; ctx.lineJoin = 'miter';
  ctx.beginPath(); ctx.moveTo(...FL); ctx.lineTo(...BL); ctx.lineTo(...BR); ctx.lineTo(...FR); ctx.stroke();
  ctx.fillStyle = WALL; ctx.fillRect(FL[0], FL[1] - 6, FR[0] - FL[0], 50);
  ctx.fillStyle = WALL_DK; ctx.fillRect(FL[0], FL[1] + 36, FR[0] - FL[0], 8);
  for (let x = FL[0]; x < FR[0]; x += 34) { ctx.fillStyle = WALL; ctx.fillRect(x, FL[1] - 18, 18, 13); }
  const bast = (p, w, h) => { ctx.fillStyle = WALL; ctx.fillRect(p[0] - w / 2, p[1] - h, w, h + w * 0.25); ctx.fillStyle = WALL_LT; ctx.fillRect(p[0] - w / 2, p[1] - h - w * 0.35, w, w * 0.35); ctx.fillStyle = WALL_DK; ctx.fillRect(p[0] - w / 2, p[1] - h, w * 0.2, h + w * 0.25); };
  bast(BL, 34, 26); bast(BR, 34, 26); bast(at(0.5, 0), 30, 22);
  bast(at(0, 0.5), 42, 34); bast(at(1, 0.5), 42, 34);
  bast([FL[0], FL[1] + 40], 64, 76); bast([FR[0], FR[1] + 40], 64, 76); bast([540, FL[1] + 40], 58, 70);
  // palms around the city
  for (let i = 0; i < 6; i++) P.palm(60 + i * 190 + (i % 2) * 30 - lt * 10, 1080 + cy * 0.6 + (i % 2) * 10, 0.28 + (i % 3) * 0.04, lt, '#3E5A3A');
  // the wide pale Vaigai sand bed (north of the city, in the foreground here) with a teal channel
  const by = 1110 + sl(lt, 0.15, 0.7, 260);
  ctx.fillStyle = VAIGAI; ctx.beginPath(); ctx.moveTo(-300, by);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, by + Math.sin(x * 0.006) * 18);
  for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, by + 300 + Math.sin(x * 0.005 + 1) * 24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = BANK; for (let i = 0; i < 8; i++) ctx.fillRect(rnd(i + 71) * W - lt * 20, by + 40 + rnd(i + 81) * 220, 70, 6);
  const ch = (x, o = 0) => by + 140 + Math.sin(x * 0.008 + 0.4) * 46 + o;
  ctx.strokeStyle = TEAL; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 20) x === -300 ? ctx.moveTo(x, ch(x)) : ctx.lineTo(x, ch(x)); ctx.stroke();
  ctx.strokeStyle = 'rgba(234,242,228,0.65)'; ctx.lineWidth = 4; ctx.setLineDash([40, 50]); ctx.lineDashOffset = -lt * 40; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 20) x === -300 ? ctx.moveTo(x, ch(x, -4)) : ctx.lineTo(x, ch(x, -4)); ctx.stroke(); ctx.setLineDash([]);
  // near palms framing the poster
  P.palm(30 - lt * 26, 1640, 1.3, lt, '#2C3B26');
  ctx.save(); ctx.translate(1050 - lt * 34, 1600); ctx.scale(-1, 1); P.palm(0, 0, 1.05, lt, '#34472D'); ctx.restore();
  P.title('MADURAI', 540, 280 + sl(lt, 0.2, 0.5, -70), 140, G.cream, { a: clamp((lt - 0.2) / 0.2), track: 8 });
}

export function buildA(add, cue) {
  const t = {
    hanged: Wd('hanged', 0), legend: Wd('legend', 0), rope: Wd('rope', 0), twice: Wd('twice', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), mad: Wd('madurai', 2),
  };
  const a2 = t.legend - 0.1, a3 = t.rope - 0.1;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.mad + 0.2;

  // A1 · 0.0 HOOK: extreme close taut rope across a crimson-orange sky over Madurai's walls; it SNAPS at 'hanged'
  const HIT = t.hanged;
  const R1A = [-260, 1180], R1B = [1340, 260], R1K = 0.5;                     // rope ends (off frame) + break fraction
  const R1P = [lerp(R1A[0], R1B[0], R1K), lerp(R1A[1], R1B[1], R1K)], R1ang = Math.atan2(R1B[1] - R1A[1], R1B[0] - R1A[0]);
  add({ id: 'a1-snap', at: 0, cam: [540, 760], zoom: 0.1, note: 'extreme close-up: thick taut hemp rope diagonal across crimson-orange banded sky, Madurai laterite walls + far plain towers low; fibres fray, it SNAPS at hanged (burst, cream flash, shake), HANGED', draw: (lt) => {
    P.bg(lt, { bands: CRIMSKY, sun: [300, 520, 120], sunCol: '#FFD9A0', horizon: 1300 });
    const [sx, sy] = P.shk(lt, HIT, 34, 0.6);
    ctx.save(); ctx.translate(sx, sy);
    // background drifts down slowly (camera tilting up along the rope)
    const dy = lt * 40;
    const far = P.mix('#B8352C', '#5A1E22', 0.45);
    [[180, 0.7], [760, 1.0], [930, 0.6]].forEach(([x, s]) => towerSil(x, 1210 + dy, s, far));
    walls(1390 + dy, 1.15, lt, { off: -lt * 30 });
    ctx.fillStyle = '#6B2A1E'; ctx.fillRect(-300, 1390 + dy, W + 600, 900);
    dust(lt, 'rgba(255,220,170,0.6)', 30, 1);
    // the rope: vibrating while taut, then two recoiling halves
    const TH = 116;
    if (lt < HIT) {
      const k = lt / HIT, vib = Math.sin(lt * 70) * (4 + 10 * k);
      const C = [R1P[0] + Math.sin(R1ang) * vib, R1P[1] - Math.cos(R1ang) * vib];
      rope([...bez(R1A, [lerp(R1A[0], C[0], 0.5), lerp(R1A[1], C[1], 0.5)], C, 18), ...bez(C, [lerp(C[0], R1B[0], 0.5), lerp(C[1], R1B[1], 0.5)], R1B, 18).slice(1)], TH, { phase: lt * 30, lt });
      strain(C, R1ang, TH, 0.35 + 0.65 * k, lt);
    } else {
      const u = lt - HIT;
      snapHalf(R1A, R1P, u, TH, lt, { recoil: 480, grav: 700, ph: 0 });
      snapHalf(R1B, R1P, u, TH, lt, { recoil: 520, grav: 300, ph: 2, sag: 220 });
      fibres(R1P[0], R1P[1], u, 30, 5, 950);
    }
    P.burst(R1P[0], R1P[1], lt, HIT, { col: G.orange, r: 520, n: 16 });
    P.burst(R1P[0], R1P[1], lt, HIT + 0.04, { col: G.sunHot, r: 300, n: 12 });
    P.tag('HANGED', 540, 330, lt, HIT + 0.12, { size: 120, bg: G.crimson, rot: -0.05 });
    ctx.restore();
    P.flash(0.8 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.25)), G.cream);
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 });

  // A2 · "Legend says": the two frayed ends whip apart in slow motion against plum dusk
  add({ id: 'a2-ends', at: a2, cam: [540, 860], zoom: 0.07, note: 'slow motion: the two frayed rope ends whip apart against a plum dusk sky over dark wall silhouettes, fibres floating, LEGEND gold-on-ink', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 1080, 230], sunCol: '#E8875A', horizon: 1330 });
    towerSil(300, 1270, 0.8, '#2A1830'); towerSil(820, 1270, 0.55, '#2A1830');
    walls(1400, 1.0, lt, { col: '#24142A', dk: '#1A0E20', roof: '#2E1A34', roofDk: '#24142A', off: lt * 20 });
    ctx.fillStyle = '#1A0E20'; ctx.fillRect(-300, 1400, W + 600, 900);
    dust(lt, 'rgba(232,170,140,0.45)', 24, 9);
    const k = eio(clamp(lt / (d * 1.1))), TH = 190;
    // left end: anchor off left, tip drifts left + down and curls; right end: anchor off right, tip drifts up-right
    const lt1 = [lerp(470, 120, k), lerp(900, 1060, k) + Math.sin(lt * 5) * 30], rt1 = [lerp(610, 960, k), lerp(820, 600, k) - Math.sin(lt * 5 + 1) * 30];
    rope(bez([-500, 1300], [lerp(0, -120, k), lerp(820, 1000, k)], lt1), TH, { phase: -lt * 40, f1: 0.8 + 0.2 * Math.sin(lt * 3), lt });
    rope(bez([1580, 440], [lerp(1100, 1250, k), lerp(980, 760, k)], rt1), TH, { phase: lt * 40, f1: 0.8 + 0.2 * Math.sin(lt * 3 + 1), lt });
    fibres(540, 860, lt + 0.25, 22, 31, 520);
    P.tag('LEGEND', 540, 330, lt, 0.08, { size: 110, bg: G.ink, fg: G.gold, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.8 });

  // A3 · "the rope broke twice": a second rope pulls taut at a new angle under a big sun and SNAPS at 'twice'
  const SN = t.twice - a3;
  const R2A = [-200, 260], R2B = [1300, 1240], R2K = 0.52;
  const R2P = [lerp(R2A[0], R2B[0], R2K), lerp(R2A[1], R2B[1], R2K)], R2ang = Math.atan2(R2B[1] - R2A[1], R2B[0] - R2A[0]);
  add({ id: 'a3-twice', at: a3, cam: [540, 860], zoom: 0.08, note: 'new angle: a second rope pulls taut (slack to tight) across a big sun over a near corner bastion, strains and SNAPS at twice (burst, shake), TWICE? title, ILLUSTRATION', draw: (lt) => {
    P.bg(lt, { bands: ['#F4B866', '#EE8F48', '#E06A3A', '#C9472F'], sun: [640, 720, 300], sunCol: '#FFE2A2', horizon: 1300 });
    const [sx, sy] = P.shk(lt, SN, 30, 0.55);
    ctx.save(); ctx.translate(sx, sy);
    const far = P.mix('#C9472F', '#5A1E22', 0.4);
    towerSil(820, 1250, 0.9, far); towerSil(980, 1250, 0.55, far);
    // a near corner bastion of the walls, low left (closer than A1)
    walls(1420, 1.6, lt, { x0: -300, x1: 560, off: -lt * 20 - 80 });
    ctx.fillStyle = WALL_LT; ctx.fillRect(560 - 30, 1420 - 360, 220, 360); ctx.fillStyle = WALL; ctx.fillRect(560 - 30, 1420 - 360, 60, 360);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = WALL_LT; ctx.fillRect(530 + k * 56, 1420 - 400, 34, 41); }
    ctx.fillStyle = '#5E2419'; ctx.fillRect(-300, 1420, W + 600, 900);
    dust(lt, 'rgba(255,230,180,0.55)', 26, 17);
    const TH = 124;
    if (lt < SN) {
      const pull = eob(clamp(lt / 0.38)), sag = lerp(330, 0, pull), vib = Math.sin(lt * 60) * (2 + 10 * clamp((lt - 0.38) / (SN - 0.38)));
      const C = [R2P[0] + Math.sin(R2ang) * (-sag + vib) * 0.4, R2P[1] + sag - Math.cos(R2ang) * vib];
      rope([...bez(R2A, [lerp(R2A[0], C[0], 0.5), lerp(R2A[1], C[1], 0.5) + sag * 0.3], C, 18), ...bez(C, [lerp(C[0], R2B[0], 0.5), lerp(C[1], R2B[1], 0.5) + sag * 0.3], R2B, 18).slice(1)], TH, { phase: -lt * 260 * (1 - pull) - lt * 20, lt });
      strain(C, R2ang, TH, clamp((lt - 0.3) / (SN - 0.3)), lt);
    } else {
      const u = lt - SN;
      snapHalf(R2A, R2P, u, TH, lt, { recoil: 460, grav: 300, ph: 1, sag: 200 });
      snapHalf(R2B, R2P, u, TH, lt, { recoil: 500, grav: 650, ph: 3 });
      fibres(R2P[0], R2P[1], u, 30, 61, 950);
    }
    P.burst(R2P[0], R2P[1], lt, SN, { col: G.crimson, r: 520, n: 16 });
    P.burst(R2P[0], R2P[1], lt, SN + 0.04, { col: G.orange, r: 320, n: 12 });
    const qk = P.pop(lt, SN + 0.06, 0.32);
    if (qk > 0) P.title('TWICE?', 540, 340, 190, G.cream, { sc: lerp(1.6, 1, clamp((lt - SN - 0.06) / 0.18)) * qk, rot: -0.05, track: 6 });
    P.tag('ILLUSTRATION', 820, 1380, lt, 0.1, { size: 36, bg: G.navy, rot: 0.02 });
    ctx.restore();
    P.flash(0.55 * (lt < SN ? 0 : 1 - clamp((lt - SN) / 0.22)), G.cream);
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(t.twice, 'slam', { gain: 0.95 });

  // A3b · mini series card over the dusk sky; the two broken ends hang and sway
  add({ id: 'a3b-mini', at: aMini, cam: [540, 860], zoom: 0.03, note: 'drawMini series card (Madurai 8 / 38) over plum dusk sky and wall silhouettes, two broken rope ends hanging and swaying', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 1120, 200], sunCol: '#D9784E', horizon: 1330 });
    walls(1400, 1.0, lt, { col: '#24142A', dk: '#1A0E20', roof: '#2E1A34', roofDk: '#24142A' });
    ctx.fillStyle = '#1A0E20'; ctx.fillRect(-300, 1400, W + 600, 900);
    const sw = Math.sin(lt * 2.4) * 40;
    rope(bez([200, -300], [200 + sw * 0.4, 200], [200 + sw, 560]), 90, { f1: 0.9, lt });
    rope(bez([880, -300], [880 - sw * 0.4, 260], [880 - sw, 700]), 90, { f1: 0.9, lt });
    P.flash(0.25, '#0E0812');
    drawMini(ctx, TNS.TN, { ep: 8, lt, d: d + 0.1, w: 660, h: 840, y: 820 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-7 painted, Madurai rope outline), AAZHI 38, pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6, 7];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-7 painted, Madurai a twisted-rope outline), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 7 glow, EVERY DISTRICT, hemp rope along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 900, 480], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // a hemp rope stretched along the poster foot, sliding in and gently swaying
    const rx = sl(lt, 0.2, 0.9, -W - 200), rs = Math.sin(lt * 1.3) * 6;
    rope(bez([-300 + rx, 1478], [540 + rx, 1490 + rs], [W + 300 + rx, 1470]), 40, { phase: lt * 12, lt });
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: G.orange };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 400 + (1 - rise) * 60, w: 860, h: 930 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = WALL; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    // the seven painted districts glow
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Madurai (8): still an outline, drawn as a twisted hemp rope edge (next stop)
    const s8 = clamp((lt - ev - 1.4) / 0.4);
    if (s8 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s8;
      ctx.strokeStyle = ROPE; ctx.lineWidth = 7 / v.s; ctx.stroke(TN.d[8].path);
      ctx.strokeStyle = TWIST; ctx.lineWidth = 7 / v.s; ctx.setLineDash([3 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 12 / v.s; ctx.stroke(TN.d[8].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a small pin bobs on Madurai
    const [gx, gy] = labelXY(TN, v, 8), ga = clamp((lt - ev - 1.6) / 0.4);
    if (ga > 0) {
      const s = eob(ga), by = gy - 30 - Math.abs(Math.sin(lt * 4)) * 10;
      ctx.save(); ctx.translate(gx, by); ctx.scale(s, s); ctx.fillStyle = WALL; ctx.beginPath(); ctx.arc(0, -18, 18, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(0, 22); ctx.lineTo(14, -8); ctx.fill(); ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(0, -18, 7, 0, TAU); ctx.fill(); ctx.restore();
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, WALL, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1395, lt, ev, { size: 52, bg: G.navy, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: Madurai poster + STOP 8 / 38; a thick rope sweeps across and wipes the poster away onto the map zoom
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'Madurai poster (square walled city from a raised angle, far plain towers, wide Vaigai sand bed + teal channel, palms, hot orange sky), MADURAI title, STOP 8/38 ticket; a thick rope sweeps across wiping onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      maduraiPoster(pt);
      ctx.save(); ctx.translate(540, 1330); ctx.scale(1.45, 1.45); P.ticket(0, 0, pt, t.stop - a5 + 0.12, 8); ctx.restore();
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 8, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.45)); if (p >= 1) return;
    // wipe line slants; the poster survives to the right of it, a rope rides along the edge
    const X = lerp(-650, W + 650, p), lx = (y) => X + (y - 960) * 0.36;
    ctx.save(); ctx.beginPath(); ctx.moveTo(lx(-400), -400); ctx.lineTo(W + 1200, -400); ctx.lineTo(W + 1200, H + 400); ctx.lineTo(lx(H + 400), H + 400); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    rope(bez([lx(-400), -400], [lx(960) - 40 * Math.sin(p * Math.PI), 960], [lx(H + 400), H + 400]), 110, { phase: z * 900, lt });
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.45, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.6 }); cue(t.mad + 1.0, 'sparkle', { gain: 0.6 });
}
