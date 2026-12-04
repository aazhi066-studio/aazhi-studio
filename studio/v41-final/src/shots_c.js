// v40 part C: lines 6-10 (L(6) -> end). Madurai under siege, Yusuf Khan's end, the rope legend.
// empty grain jars tipped in dusty light (NO FOOD) -> dawn courtyard from high, small kneeling green-sash figure, three long
// officer shadows slide in and close in a ring (BETRAYED / AT PRAYER?) -> 15 OCT 1764 over plum dusk walls -> darker walls,
// a lone branch swaying, crows lifting (HANGED, small) -> close-up rope tied to the branch, snaps, two frayed ends swing apart
// (LEGEND / FAILED TWICE?) -> poster map of the south, four cloth bundles travel to TRICHY, THANJAVUR, PALAYAMKOTTAI, TRAVANCORE
// (IN PARTS) -> continuity map 8 / 38 -> small green-sash figure at the walls, HERO? / TRAITOR? cards, arrow to captions ->
// LOOP: crimson-orange banded sky, Madurai's square laterite walls low in frame, the thick hemp rope pulls taut diagonally on
// 'rope' (= frame 0 of shots_a s1).
// Content rules: no noose, no hanging person, no body or body parts (bundles only), no faces, no flags, no symbols, no writing.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity, drawTNMap } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const TUNIC = '#F2EBDD', SASH = '#2F5D3A';
const WALL = '#A9472C', WALL_DK = '#7A3220', ROOF = '#D9A44A', ROOF_DK = '#B9822F';
const ROPE = '#C7A26A', ROPE_DK = '#8C6B3E', ROPE_HI = '#E3C891', ROPE_SH = '#5E4526', STONE = '#CDB58A';
const PLUM = '#3A2240', NAVYD = '#1E2440';
const JAR = '#B5603A', JAR_DK = '#7E3B22', CLOTH = '#E2CFA4';
// the loop look (frame 0 / last frame): crimson-orange bands, low sun, walls low, rope diagonal lower-left -> upper-right
// (copied from shots_a a1-snap at lt = 0: CRIMSKY bands, sun [300,520,120], towers at 1210, walls(1390, 1.15), ground #6B2A1E,
//  rope R1A [-260,1180] -> R1B [1340,260], thickness 116, cam [540,760])
const HOOK_SKY = ['#F2A65A', '#E9783F', '#D44F32', '#B8352C'];
const HOOK_ROPE = [[-260, 1180], [1340, 260]], HOOK_TH = 116;
const DUSK = [PLUM, '#4E2A4A', '#71344A', '#9C4644', '#C7653F'];
const NIGHTDUSK = ['#141A30', NAVYD, '#2C2240', PLUM, '#56304A'];

// ---------- local shapes ----------
// a far plain stepped tapering tower silhouette (no carvings, no symbols)
function tower(x, base, h, w, col) {
  ctx.fillStyle = col; const n = 6, th = h / (n + 0.6);
  for (let i = 0; i < n; i++) {
    const w0 = w * (1 - i * 0.12), w1 = w * (1 - (i + 1) * 0.12) + 6, y0 = base - i * th;
    ctx.beginPath(); ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x - w1 / 2, y0 - th + 4); ctx.lineTo(x + w1 / 2, y0 - th + 4); ctx.lineTo(x + w0 / 2, y0); ctx.closePath(); ctx.fill();
  }
  const wt = w * 0.3, yt = base - n * th;
  ctx.beginPath(); ctx.moveTo(x - wt / 2, yt + 2); ctx.lineTo(x - wt / 2, yt - th * 0.3); ctx.quadraticCurveTo(x, yt - th * 0.9, x + wt / 2, yt - th * 0.3); ctx.lineTo(x + wt / 2, yt + 2); ctx.closePath(); ctx.fill();
}
// Madurai from the front: flat ochre roofs + palms behind a laterite wall with square bastions; y = ground line
function madurai(y, lt, o = {}) {
  const s = o.s ?? 1, dark = o.dark ?? 0, hz = o.haze || '#C77A5A', wh = 230 * s;
  const sh = (c) => P.mix(c, '#140E1C', dark);
  // far towers
  tower(250, y - wh * 0.6, 360 * s, 120 * s, sh(hz)); tower(800, y - wh * 0.6, 300 * s, 100 * s, sh(hz)); tower(560, y - wh * 0.6, 220 * s, 80 * s, sh(P.mix(hz, '#ffffff', 0.12)));
  // roofs behind the wall
  for (let i = 0; i < 9; i++) {
    const rx = -60 + i * 140 + rnd(i + 3) * 40, rw = 110 + rnd(i) * 60, rh = 40 + rnd(i + 7) * 50;
    ctx.fillStyle = sh(i % 2 ? ROOF : ROOF_DK); ctx.fillRect(rx, y - wh - rh, rw, rh + 10);
  }
  [[120, 0.55], [470, 0.48], [930, 0.6]].forEach(([px, ps], i) => P.palm(px, y - wh + 20, ps * s, lt + i, sh('#2B3B26')));
  // wall + crenels
  ctx.fillStyle = sh(WALL); ctx.fillRect(-300, y - wh, W + 600, wh + 4);
  for (let x = -300; x < W + 300; x += 56 * s) ctx.fillRect(x, y - wh - 30 * s, 32 * s, 32 * s);
  // square bastions
  for (const bx of [80, 540, 1000]) {
    const bw = 170 * s, bh = wh + 90 * s; ctx.fillStyle = sh(WALL); ctx.fillRect(bx - bw / 2, y - bh, bw, bh + 4);
    for (let k = 0; k < 4; k++) ctx.fillRect(bx - bw / 2 + k * (bw / 3.4), y - bh - 28 * s, 30 * s, 30 * s);
    ctx.fillStyle = sh(WALL_DK); ctx.fillRect(bx + bw / 2 - 26 * s, y - bh, 26 * s, bh + 4);
  }
  // gate (centre bastion)
  ctx.fillStyle = sh(WALL_DK); ctx.fillRect(540 - 44 * s, y - 120 * s, 88 * s, 124 * s); ctx.beginPath(); ctx.arc(540, y - 120 * s, 44 * s, Math.PI, 0); ctx.fill();
  // ground
  ctx.fillStyle = sh(o.ground || '#C98A4E'); ctx.fillRect(-300, y, W + 600, H + 300 - y);
}
// sample a rope path: straight line p0 -> p1 bent by sag (perpendicular, px)
function ropePts(p0, p1, sag = 0, n = 40, wob = 0, ph = 0) {
  const pts = [], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len, ny = dx / len; if (ny < 0) { nx = -nx; ny = -ny; }   // normal pointing down = gravity sag
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = 4 * u * (1 - u) * sag + Math.sin(u * 9 + ph) * wob * 4 * u * (1 - u);
    pts.push([p0[0] + dx * u + nx * b, p0[1] + dy * u + ny * b]);
  }
  return pts;
}
// thick twisted hemp rope along a polyline (same construction as shots_a so the rope reads identical across the loop):
// shadow strand, body, highlight strand, twist lines; fuzz adds loose fibre hairs
const strokePts = (pts, col, w) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.stroke(); };
const nrm = (pts, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, -dy / l, dx / l]; };
const offs = (pts, d) => pts.map((p, i) => { const [, , nx, ny] = nrm(pts, i); return [p[0] + nx * d, p[1] + ny * d]; });
function rope(pts, th = 70, ph = 0, fuzz = 0) {
  ctx.save();
  strokePts(offs(pts, th * 0.12), ROPE_SH, th * 1.04);
  strokePts(pts, ROPE, th);
  strokePts(offs(pts, -th * 0.24), ROPE_HI, th * 0.16);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[cum.length - 1], sp = th * 0.62; let j = 0;
  ctx.strokeStyle = ROPE_DK; ctx.lineWidth = th * 0.11; ctx.lineCap = 'round';
  for (let s = (((ph * th) % sp) + sp) % sp; s < tot; s += sp) {
    while (j < pts.length - 2 && cum[j + 1] < s) j++;
    if (s < th * 0.2 || s > tot - th * 0.2) continue;
    const u = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), px = lerp(pts[j][0], pts[j + 1][0], u), py = lerp(pts[j][1], pts[j + 1][1], u);
    const [tx, ty, nx, ny] = nrm(pts, j);
    ctx.beginPath(); ctx.moveTo(px - tx * th * 0.26 + nx * th * 0.4, py - ty * th * 0.26 + ny * th * 0.4);
    ctx.quadraticCurveTo(px + nx * th * 0.05, py + ny * th * 0.05, px + tx * th * 0.26 - nx * th * 0.4, py + ty * th * 0.26 - ny * th * 0.4); ctx.stroke();
  }
  if (fuzz > 0) {
    ctx.strokeStyle = 'rgba(232,206,150,0.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const k = Math.floor(rnd(i + 2) * (pts.length - 1)), [x, y] = pts[k], a = rnd(i * 3) * TAU, l = (8 + rnd(i * 5) * 26) * fuzz;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * th * 0.4, y + Math.sin(a) * th * 0.4); ctx.lineTo(x + Math.cos(a) * (th * 0.4 + l), y + Math.sin(a) * (th * 0.4 + l)); ctx.stroke();
    }
  }
  ctx.restore();
}
// frayed end: strands fanning out from point (x, y) along direction a
function fray(x, y, a, w = 70, lt = 0, spread = 1) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const off = (i / 8 - 0.5) * w * 0.8, aa = a + (i / 8 - 0.5) * 0.9 * spread + Math.sin(lt * 5 + i) * 0.08, l = w * (0.5 + rnd(i + 11) * 0.7);
    const sx = x - Math.sin(a) * off, sy = y + Math.cos(a) * off;
    ctx.strokeStyle = i % 3 ? ROPE : ROPE_DK; ctx.lineWidth = 5 + rnd(i) * 7;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + Math.cos(a) * l * 0.6, sy + Math.sin(a) * l * 0.6, sx + Math.cos(aa) * l, sy + Math.sin(aa) * l); ctx.stroke();
  }
  ctx.restore();
}
// clay grain jar (round body, short neck, rim), mouth facing local -y
function jar(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,15,10,0.3)'; ctx.beginPath(); ctx.ellipse(10, 112, 120, 22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = JAR; ctx.beginPath(); ctx.moveTo(-50, -110); ctx.bezierCurveTo(-170, -60, -160, 110, -60, 115); ctx.lineTo(60, 115); ctx.bezierCurveTo(160, 110, 170, -60, 50, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = JAR_DK; ctx.beginPath(); ctx.moveTo(60, -100); ctx.bezierCurveTo(150, -40, 150, 100, 60, 115); ctx.lineTo(40, 115); ctx.bezierCurveTo(110, 80, 110, -40, 40, -100); ctx.fill();
  ctx.fillStyle = 'rgba(246,220,170,0.25)'; ctx.fillRect(-150, -10, 300, 10);
  ctx.fillStyle = JAR; ctx.fillRect(-48, -140, 96, 34); ctx.fillStyle = JAR_DK; ctx.beginPath(); ctx.ellipse(0, -140, 56, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2A140C'; ctx.beginPath(); ctx.ellipse(0, -140, 42, 9, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// plain cloth bundle with a tied top (cargo only)
function bundle(x, y, s = 1, lt = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 7) * 3); ctx.rotate(Math.sin(lt * 5) * 0.08); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,10,10,0.35)'; ctx.beginPath(); ctx.ellipse(6, 30, 34, 10, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = CLOTH; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.quadraticCurveTo(-38, 30, 0, 32); ctx.quadraticCurveTo(38, 30, 30, -6); ctx.quadraticCurveTo(0, -16, -30, -6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -12); ctx.lineTo(-22, -34); ctx.lineTo(-4, -22); ctx.lineTo(4, -22); ctx.lineTo(22, -34); ctx.lineTo(10, -12); ctx.fill();
  ctx.fillStyle = ROPE_DK; ctx.fillRect(-14, -16, 28, 8);
  ctx.strokeStyle = P.mix(CLOTH, '#000000', 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.quadraticCurveTo(0, 12, 20, 0); ctx.stroke();
  ctx.restore();
}
// a crow lifting off (flat V wings flapping)
function crow(x, y, s, lt, i) {
  const f = Math.sin(lt * 14 + i * 1.7);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#121018';
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 9, -0.1, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-26, -20 * f - 6, -48, -34 * f); ctx.quadraticCurveTo(-22, -6 * f, 6, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(24, -20 * f - 6, 44, -30 * f); ctx.quadraticCurveTo(22, -6 * f, -4, 4); ctx.fill();
  ctx.restore();
}
// lone tree branch reaching in from the left edge, gently swaying (pivot off-frame)
function branch(lt, y = 380, s = 1, col = '#1A1420') {
  ctx.save(); ctx.translate(-120, y); ctx.rotate(Math.sin(lt * 1.1) * 0.025); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(320, -90, 640, -20); ctx.lineTo(650, 4); ctx.quadraticCurveTo(320, -30, 0, 60); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(300, -60); ctx.quadraticCurveTo(380, -170, 470, -230); ctx.lineTo(480, -218); ctx.quadraticCurveTo(400, -150, 330, -40); ctx.fill();
  ctx.beginPath(); ctx.moveTo(470, -34); ctx.quadraticCurveTo(560, 40, 600, 120); ctx.lineTo(588, 124); ctx.quadraticCurveTo(540, 50, 450, -20); ctx.fill();
  for (let i = 0; i < 9; i++) { const lx = 150 + i * 60, ly = -60 + Math.sin(i * 2.1) * 40; ctx.beginPath(); ctx.ellipse(lx, ly, 26, 11, 0.6 + Math.sin(lt * 1.6 + i) * 0.1, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// dust motes drifting in a light beam
function dust(lt, n, col = 'rgba(255,230,180,0.55)', seed = 1) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = (rnd(i + seed) * W + lt * (12 + rnd(i * 2) * 14)) % W, y = rnd(i * 3 + seed) * 1400 + Math.sin(lt * 0.8 + i) * 20 - lt * 6; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i * 7) * 4, 0, TAU); ctx.fill(); }
}
// the hook look: crimson-orange banded sky + low Madurai walls (shared by the loop shot)
// (towerSil + walls replicate shots_a's helpers so the last frame matches frame 0)
function towerSil(x, y, s = 1, col = '#8A3A2E') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  let w = 170, yy = -60; ctx.fillRect(-w / 2, -60, w, 60);
  for (let i = 0; i < 7; i++) { w -= 16; ctx.fillRect(-w / 2, yy - 40, w, 41); yy -= 40; }
  ctx.beginPath(); ctx.roundRect(-w / 2 - 6, yy - 34, w + 12, 35, [18, 18, 0, 0]); ctx.fill();
  ctx.restore();
}
function hookWalls(y, s = 1, off = 0) {
  const x0 = -200, x1 = W + 200, wh = 150 * s, bw = 120 * s, bh = 215 * s, gap = 330 * s;
  for (let i = 0; i < 14; i++) { const rx = x0 + i * 110 * s + rnd(i + 51) * 40 + off * 0.5, rh = (30 + rnd(i + 61) * 70) * s; ctx.fillStyle = i % 2 ? '#DDA552' : '#C68A3E'; ctx.fillRect(rx, y - wh - rh, 96 * s, rh + 4); }
  ctx.fillStyle = WALL; ctx.fillRect(x0, y - wh, x1 - x0, wh);
  for (let x = x0; x < x1; x += 46 * s) ctx.fillRect(x, y - wh - 26 * s, 26 * s, 27 * s);
  ctx.fillStyle = '#7C3220'; ctx.fillRect(x0, y - wh * 0.28, x1 - x0, 6 * s);
  for (let bx = x0 + ((off % gap) + gap) % gap; bx < x1; bx += gap) {
    ctx.fillStyle = WALL; ctx.fillRect(bx - bw / 2, y - bh, bw, bh);
    for (let k = 0; k < 3; k++) ctx.fillRect(bx - bw / 2 + k * bw * 0.4, y - bh - 24 * s, bw * 0.22, 25 * s);
    ctx.fillStyle = '#7C3220'; ctx.fillRect(bx - bw / 2, y - bh, bw * 0.22, bh); ctx.fillRect(bx - 9 * s, y - bh * 0.7, 18 * s, 34 * s);
  }
}
// a long flat officer shadow on the floor: feet at (x, y), head pointing along local -y after rotation rot, length Ls
function shadowMan(x, y, rot, Ls, col, hat = 'cap', lt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const sw = Math.sin(lt * 2.4) * 6;
  ctx.lineWidth = 38; ctx.beginPath(); ctx.moveTo(-22 + sw, 0); ctx.lineTo(-14, -Ls * 0.46); ctx.moveTo(22 - sw, 0); ctx.lineTo(14, -Ls * 0.46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -Ls * 0.44); ctx.lineTo(-52, -Ls * 0.8); ctx.quadraticCurveTo(0, -Ls * 0.84, 52, -Ls * 0.8); ctx.lineTo(40, -Ls * 0.44); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-50, -Ls * 0.78); ctx.lineTo(-62, -Ls * 0.5); ctx.moveTo(50, -Ls * 0.78); ctx.lineTo(62, -Ls * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -Ls * 0.9, 34, 46, 0, 0, TAU); ctx.fill();
  if (hat === 'tricorn') { ctx.beginPath(); ctx.moveTo(-70, -Ls * 0.92); ctx.lineTo(0, -Ls * 0.99); ctx.lineTo(70, -Ls * 0.92); ctx.lineTo(0, -Ls * 0.88); ctx.closePath(); ctx.fill(); }
  else { ctx.fillRect(-40, -Ls * 0.96, 80, 26); }
  ctx.restore();
}
// the hook look at frame 0: crimson-orange banded sky + far towers + Madurai walls low in frame. dy/off settle to 0 at the loop point
function hookScene(lt, dy = 0, off = 0) {
  P.bg(lt, { bands: HOOK_SKY, sun: [300, 520, 120], sunCol: '#FFD9A0', horizon: 1300 });
  const far = P.mix('#B8352C', '#5A1E22', 0.45);
  [[180, 0.7], [760, 1.0], [930, 0.6]].forEach(([x, s]) => towerSil(x, 1210 + dy, s, far));
  hookWalls(1390 + dy, 1.15, off);
  ctx.fillStyle = '#6B2A1E'; ctx.fillRect(-300, 1390 + dy, W + 600, 900);
}

// ===================================================================================================================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t6 = L(6), tFood = Wd('food', 6), tCourt = Math.max(Wd('then', 6), t6 + 1.6), tOff = Wd('officers', 6), tSeize = Wd('seized', 6), tPray = Wd('prayer', 6);
  const t7 = L(7), tHang = Wd('hanged', 7) - 0.1;
  const t8 = L(8), tFail = Wd('failed', 8), tBody = Wd('body', 8) - 0.1, tParts = Wd('parts', 8);
  const tMap = L(9) - 0.05;
  const t10 = L(10), tHero = Wd('hero', 10), tTrait = Wd('traitor', 10), tBelow = Wd('below', 10), tWatch = Wd('watch', 10), tRope = Wd('rope', 10);

  // 1 ── inside the walls: empty grain jars tipped over, the last grains of rice falling, dusty light (NO FOOD) ─────────
  S('c_nofood', t6, { cam: [540, 980], zoom: 0.04, note: 'inside the laterite walls, dusty slanting light: empty clay grain jars tipped over on the ochre floor, one tips slowly and the last few rice grains trickle out; dust drifts; NO FOOD tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#8E4A30', '#A9572F', '#B9673A'], sun: null, horizon: 900 });
    ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, 1200);
    ctx.fillStyle = WALL_DK; for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) ctx.fillRect(-60 + c * 170 + (r % 2) * 85, 120 + r * 92, 160, 4);
    ctx.fillStyle = '#C98A4E'; ctx.fillRect(-300, 900, W + 600, H);
    ctx.fillStyle = '#B57A42'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 2) * W, 960 + rnd(i + 5) * 480, 90, 6);
    // light beams
    ctx.save(); ctx.globalAlpha = 0.16 + 0.04 * Math.sin(lt * 1.3); ctx.fillStyle = '#FFE2A8';
    for (const bx of [620, 860]) { ctx.beginPath(); ctx.moveTo(bx, -100); ctx.lineTo(bx + 120, -100); ctx.lineTo(bx - 300, 1500); ctx.lineTo(bx - 560, 1500); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const slide = (1 - P.inn(lt, 0, 0.8)) * 80;
    jar(200, 1180 + slide, 0.95, -1.45); jar(860, 1210 + slide, 0.85, 1.5); jar(330, 960 + slide * 0.5, 0.6, 0.06);
    // the centre jar tips slowly, grains trickle from its mouth
    const tip = lerp(0.9, 1.35, eio(clamp(lt / (d * 0.8))));
    jar(560, 1250, 1.1, -tip);
    const mx = 560 - Math.sin(tip) * 154 * 1.1, my = 1250 - Math.cos(tip) * 154 * 1.1;
    for (let i = 0; i < 12; i++) {
      const k = ((lt * 1.2 + i / 12) % 1), stop = lt > d * 0.7 && k < 0.15; if (stop) continue;
      ctx.fillStyle = '#F6ECD2'; ctx.beginPath(); ctx.ellipse(mx - 10 + Math.sin(i * 3) * 8, my + 20 + k * k * 210, 5, 8, 0.4, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#EFE3C6'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(mx - 30 + i * 9, my + 236 + Math.sin(i) * 4, 5, 3, 0, 0, TAU); ctx.fill(); }
    dust(lt, 40);
    P.tag('NO FOOD', 540, 360, lt, tFood - t6 + 0.1, { size: 74 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(tFood, 'tock', { gain: 0.5 });

  // 2 ── dawn courtyard from high: the kneeling green-sash figure; three long officer shadows close around him in a ring ──
  S('c_seized', tCourt, { cam: [540, 860], zoom: 0.05, note: 'dawn courtyard seen from high: pale stone paving, the small faceless green-sash figure kneeling far away from behind on a plain mat; three long officer shadows slide across the floor and close around him like a ring (the rope device); BETRAYED on seized, AT PRAYER? on prayer' }, (lt, d) => {
    P.bg(lt, { bands: ['#E9C99A'], sun: null });
    // paving (slow drift = camera creep)
    const dy = -lt * 10;
    ctx.fillStyle = '#E3CFA6'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = STONE;
    for (let r = -2; r < 18; r++) for (let c = -2; c < 9; c++) { const x = c * 150 + (r % 2) * 75, y = r * 120 + dy; ctx.fillRect(x + 4, y + 4, 142, 112); }
    // dawn light wash from the right
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#FFE6B0'; ctx.beginPath(); ctx.moveTo(W + 300, -300); ctx.lineTo(W + 300, H + 300); ctx.lineTo(200, H + 300); ctx.lineTo(700, -300); ctx.closePath(); ctx.fill(); ctx.restore();
    // colonnade shadow edges framing the courtyard
    ctx.fillStyle = 'rgba(58,34,64,0.55)'; ctx.fillRect(-300, -300, 300 + 120, H + 600);
    for (let i = 0; i < 8; i++) ctx.fillRect(120, 80 + i * 200 + dy, 60, 70);
    // mat + kneeling figure (from behind, small)
    const cx = 560, cy = 900;
    ctx.save(); ctx.translate(cx, cy + 10); ctx.transform(1, 0, -0.25, 0.55, 0, 0); ctx.fillStyle = '#9C7A4A'; ctx.fillRect(-120, -110, 240, 200); ctx.fillStyle = '#B8935A'; ctx.fillRect(-100, -90, 200, 160); ctx.restore();
    // three long officer shadows (one flat opaque colour, own silhouette so hats stay shadow-coloured), sliding in to a ring
    const shCol = P.mix(STONE, '#1C1A22', 0.62), angs = [-0.5, 1.75, 3.6], rc = [cx, cy - 60];
    const k = eio(clamp((lt - (tOff - tCourt) + 0.3) / Math.max(0.6, tSeize - tOff + 0.5)));
    angs.forEach((a, i) => {
      const Ls = 640, R = lerp(Ls + 1000, Ls + 200, k) + Math.sin(lt * 1.2 + i) * 6;
      shadowMan(rc[0] + Math.cos(a) * R, rc[1] + Math.sin(a) * R, a - Math.PI / 2, Ls, shCol, i === 0 ? 'tricorn' : 'cap', lt + i);
    });
    P.person(cx, cy + 40, 0.42, { col: TUNIC, hat: 'turban', sash: SASH, pose: 'kneel', hatCol: '#FFFFFF' });
    P.tag('BETRAYED', 540, 300, lt, tSeize - tCourt, { size: 74 });
    P.tag('AT PRAYER?', 600, 1340, lt, tPray - tCourt, { size: 56, bg: PLUM, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tOff - 0.1, 'whoosh', { gain: 0.45 });

  // 3 ── 15 OCT 1764 over a plum dusk sky above Madurai's walls ─────────────────────────────────────────────────────────
  S('c_date', t7, { cam: [540, 800], zoom: 0.04, note: 'plum dusk banded sky, low dim sun, Madurai front: laterite wall with square bastions, flat ochre roofs, palms, far plain stepped towers; big 15 OCT 1764 title slides down' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, horizon: 1200, sun: [760, 1000, 150], sunCol: '#E8875A' });
    ctx.save(); ctx.translate(-lt * 8, (1 - P.inn(lt, 0, 0.9)) * 60); madurai(1330, lt, { haze: '#6E3A52', ground: '#7A4632' }); ctx.restore();
    const k = P.pop(lt, 0.15, 0.5);
    P.title('15 OCT', 540, 360 - (1 - k) * 120, 150, G.cream, { a: clamp(k * 1.5) });
    P.title('1764', 540, 540 - (1 - k) * 120, 210, '#E9B23C', { a: clamp(k * 1.5) });
    P.grain(); P.border();
  });
  cue(t7 + 0.1, 'drum', { gain: 0.45 });

  // 4 ── the scene darkens: a lone branch sways, crows lift off the walls (HANGED, small) ─────────────────────────────────
  S('c_hanged', tHang, { cam: [540, 900], zoom: 0.03, note: 'same walls, darker navy-plum dusk; a lone bare tree branch on the left sways slowly (nothing hangs from it); crows lift off the wall top into the sky; small HANGED tag' }, (lt, d) => {
    const dk = clamp(lt / 0.8);
    P.bg(lt, { bands: DUSK.map((c, i) => P.mix(c, NIGHTDUSK[i], dk)), horizon: 1200, sun: [760, 1060 + lt * 20, 150], sunCol: P.mix('#E8875A', '#7A3A4A', dk) });
    madurai(1330, lt, { haze: '#5A3048', ground: '#5A3428', dark: 0.35 * dk });
    branch(lt, 420, 1.15);
    for (let i = 0; i < 9; i++) {
      const t0 = i * 0.12, k = clamp((lt - t0) / 1.6);
      if (lt < t0) { crow(220 + i * 80, 1080 + (i % 2) * 6, 0.9, 0, i); continue; }
      crow(220 + i * 80 + k * (180 + rnd(i) * 200), 1080 - eo(k) * (500 + rnd(i + 3) * 300), 0.9 - k * 0.3, lt, i);
    }
    P.tag('HANGED', 760, 330, lt, 0.15, { size: 46, bg: PLUM });
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(tHang, 'heartbeat', { gain: 0.55 });

  // 5 ── close-up: a rope tied round the branch, taut; it snaps and two frayed ends swing apart (LEGEND / FAILED TWICE?) ──
  S('c_ropefail', t8, { cam: [540, 760], zoom: 0.05, note: 'close-up at dusk: thick hemp rope knotted taut between two branches (no loop, nothing on it), fibres fraying at the middle; on "failed" it snaps (burst + flash + shake) and the two short frayed ends swing down and apart, each from its own branch; LEGEND tag, FAILED TWICE? title' }, (lt, d) => {
    const tS = tFail - t8, [sx, sy] = P.shk(lt, tS, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: NIGHTDUSK.slice(1).concat(['#7A3A4A']), horizon: 1300, sun: null });
    madurai(1500, lt, { s: 0.7, haze: '#4A2A44', ground: '#3E2630', dark: 0.4 });
    // two branches, big: one from the left edge, one from the right; the rope is tied between them (never a loop)
    ctx.save(); ctx.fillStyle = '#1A1420';
    ctx.beginPath(); ctx.moveTo(-300, 330); ctx.quadraticCurveTo(200, 300 + Math.sin(lt) * 6, 480, 380); ctx.lineTo(470, 440); ctx.quadraticCurveTo(200, 400, -300, 470); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W + 300, 560); ctx.quadraticCurveTo(900, 560 + Math.sin(lt * 0.9 + 1) * 6, 680, 620); ctx.lineTo(690, 676); ctx.quadraticCurveTo(900, 640, W + 300, 690); ctx.closePath(); ctx.fill();
    ctx.restore();
    const A = [330, 400], B = [850, 640], Lr = Math.hypot(B[0] - A[0], B[1] - A[1]), a0 = Math.atan2(B[1] - A[1], B[0] - A[0]);
    const cut = 0.5, TH = 60;
    if (lt < tS) {
      const tense = 0.5 + 0.5 * clamp(lt / tS);
      rope(ropePts(A, B, 0, 30, Math.sin(lt * 40) * 3 * tense), TH, lt * 0.15, 1 + tense);
      const mx = lerp(A[0], B[0], cut), my = lerp(A[1], B[1], cut);
      ctx.save(); ctx.globalAlpha = 0.6 * tense; fray(mx, my, a0 + Math.PI / 2, 40, lt, 0.6); fray(mx, my, a0 - Math.PI / 2, 40, lt, 0.6); ctx.restore();
    } else {
      const u = lt - tS, damp = Math.exp(-u * 1.4), sw = Math.cos(u * 4.6) * damp;
      // each half pivots at its own branch: they drop from pointing at each other and swing down and apart
      const k = sw * 0.75 + 0.25 * damp;
      const aL = lerp(Math.PI / 2 - 0.12, a0, k), aR = lerp(Math.PI / 2 + 0.12, a0 + Math.PI, k);
      const len = Lr * cut - 16;
      const eL = [A[0] + Math.cos(aL) * len, A[1] + Math.sin(aL) * len], eR = [B[0] + Math.cos(aR) * len, B[1] + Math.sin(aR) * len];
      rope(ropePts(A, eL, 10 * sw, 24), TH, 0.2, 1.4); fray(eL[0], eL[1], aL, TH, lt, 1.2);
      rope(ropePts(B, eR, -10 * sw, 24), TH, 0.5, 1.4); fray(eR[0], eR[1], aR, TH, lt, 1.2);
    }
    // the knots wrap round each branch
    for (const [kx, ky] of [A, B]) {
      ctx.fillStyle = ROPE; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(kx - 28 + i * 26, ky, 16, 46, 0.15, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = ROPE_DK; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(kx - 28 + i * 26, ky, 16, 46, 0.15, -1.2, 1.2); ctx.stroke(); }
    }
    P.burst(lerp(A[0], B[0], cut), lerp(A[1], B[1], cut), lt, tS, { col: G.orange, r: 300 });
    ctx.restore();
    P.flash(lt >= tS ? 0.55 * (1 - clamp((lt - tS) / 0.2)) : 0, G.cream);
    P.tag('LEGEND', 760, 220, lt, 0.12, { size: 52, bg: G.ink, fg: G.gold });
    const k = P.pop(lt, tS + 0.12, 0.45);
    if (k > 0) P.title('FAILED TWICE?', 540, 1300, 104, G.cream, { sc: k, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tFail, 'slam', { gain: 0.75 });

  // 6 ── poster map of the south: Madurai lit, four cloth bundles travel out along dashed routes (IN PARTS) ──────────────
  // custom view: lon 76.6..79.6, lat 8.0..11.2 fills the frame (series map projection: x = (lon - 78.4) * cos(10.8deg), y = -(lat - 10.8))
  const KX = Math.cos((10.8 * Math.PI) / 180), VIEW = { s: 320, ox: 634, oy: 436 };
  const scr = (lon, lat) => [(lon - 78.4) * KX * VIEW.s + VIEW.ox, -(lat - 10.8) * VIEW.s + VIEW.oy];
  const MDU = scr(78.12, 9.93);
  const DEST = [
    { name: 'TRICHY', p: scr(78.69, 10.80), lx: 0, ly: -70 },
    { name: 'THANJAVUR', p: scr(79.14, 10.79), lx: -10, ly: 70 },
    { name: 'PALAYAMKOTTAI', p: scr(77.74, 8.72), lx: 60, ly: 70 },
    { name: 'TRAVANCORE', p: [150, 980], lx: 40, ly: 70 },
  ];
  S('c_parts', tBody, { cam: [540, 760], zoom: 0.04, note: 'cream-orange poster map of the south (series district map, finished districts painted, Madurai glowing); four plain cloth bundles travel from Madurai along dashed routes to TRICHY, THANJAVUR, PALAYAMKOTTAI and off the west edge to TRAVANCORE; IN PARTS tag (bundles only, nothing bodily)' }, (lt, d) => {
    P.bg(lt, { bands: ['#F2D29A', '#EEBE7E', '#E9A866'], sun: [880, 1240, 150], sunCol: '#F8DDA0' });
    if (TNS.TN) drawTNMap(ctx, TNS.TN, { view: VIEW, done: [1, 2, 3, 4, 5, 6, 7, 8], current: 8, paint: 1, t: lt, lw: 2.6,
      theme: { empty: 'rgba(246,236,210,0.7)', outline: 'rgba(28,26,34,0.85)', outlineDim: 'rgba(28,26,34,0.3)', accent: '#FFD15C' } });
    // Madurai dot
    const pk = 0.5 + 0.5 * Math.sin(lt * 5);
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.arc(MDU[0], MDU[1], 16 + pk * 4, 0, TAU); ctx.fill();
    P.title('MADURAI', MDU[0] + 10, MDU[1] - 52, 40, G.cream, { track: 2 });
    DEST.forEach((D, i) => {
      const t0 = 0.2 + i * 0.25, k = eio(clamp((lt - t0) / 1.1));
      P.arrow(MDU[0], MDU[1], D.p[0], D.p[1], k, '#7A1620', 10);
      P.tag(D.name, clamp(D.p[0] + D.lx, 220, 860), D.p[1] + D.ly, lt, t0 + 0.9, { size: 30, bg: G.cream, fg: G.ink, rot: 0 });
      if (lt > t0) bundle(lerp(MDU[0], D.p[0], k), lerp(MDU[1], D.p[1], k) - 34, 0.95, lt + i);
    });
    P.tag('IN PARTS', 540, 1360, lt, tParts - tBody, { size: 70 });
    P.grain(); P.border();
  });
  cue(tBody + 0.2, 'whoosh', { gain: 0.45 });

  // 7 ── continuity map 8 / 38, next stop Theni ─────────────────────────────────────────────────────────────────────────
  S('c_map38', tMap, { nocap: true, zoom: 0.02, note: 'continuity map, Madurai paints after the first seven, 8 / 38, next stop Theni' }, (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 8, lt, d }));
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 2.0, 'bell', { gain: 0.55 });

  // 8 ── the green-sash figure small before Madurai's walls at dusk: HERO? left, TRAITOR? right, arrow to captions ───────
  S('c_ask', t10, { cam: [540, 900], zoom: 0.04, note: 'plum dusk, Madurai walls; the small faceless white-tunic green-sash figure stands in the centre on top of the gate bastion against the low sun; HERO? card slides in from the left, TRAITOR? from the right; cream arrow points down to the captions on "below"' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, horizon: 1200, sun: [540, 980, 170], sunCol: '#E8875A' });
    madurai(1330, lt, { haze: '#6E3A52', ground: '#7A4632' });
    P.person(540, 1012, 0.5, { col: TUNIC, hat: 'turban', sash: SASH, hatCol: '#FFFFFF', t: lt });   // on the gate bastion, against the sun
    const kH = P.inn(lt, tHero - t10 + 0.1, 0.5), kT = P.inn(lt, tTrait - t10, 0.5);
    ctx.save(); ctx.translate(-(1 - kH) * 700, 0); P.tag('HERO?', 270, 520, lt, tHero - t10 + 0.1, { size: 88, bg: SASH }); ctx.restore();
    ctx.save(); ctx.translate((1 - kT) * 700, 0); P.tag('TRAITOR?', 790, 720, lt, tTrait - t10, { size: 80, bg: G.crimson, rot: 0.04 }); ctx.restore();
    P.arrow(540, 1110, 540, 1440, clamp((lt - (tBelow - t10)) / 0.35), G.cream, 22);
    P.grain(); P.border();
  });
  cue(t10 + 0.1, 'pop', { gain: 0.35 }); cue(tBelow - 0.05, 'zip', { gain: 0.45 });

  // 9 ── LOOP: the hook's crimson-orange sky over Madurai's low walls; the rope swings in slack and pulls taut on 'rope' ──
  S('c_rope_end', tWatch, { cam: [540, 760], zoom: 0.06, note: 'same look as frame 0 (shots_a a1-snap): crimson-orange banded sky, Madurai square laterite walls + far plain towers low in frame; a thick hemp rope swings in slack from below and pulls taut diagonally on "rope" (thud, quiver, dust) and holds = frame-0 framing (cam + scale match a1 at lt 0); loops' }, (lt, d) => {
    const tR = tRope - tWatch, kT = eob(clamp((lt - tR + 0.15) / 0.35));
    const [sx, sy] = P.shk(lt, tR + 0.1, 12, 0.35);
    const settle = 1 - eio(clamp(lt / Math.max(0.8, d - 0.2)));       // background drifts up and settles exactly on frame 0
    ctx.save(); ctx.translate(sx, sy);
    hookScene(lt, settle * 120, settle * 90);
    dust(lt, 26, 'rgba(255,220,170,0.6)', 7);
    const sag = kT <= 0 ? 300 + Math.sin(lt * 1.5) * 24 : lerp(300, 0, kT);
    const inK = P.inn(lt, 0, 0.8);
    const p0 = [HOOK_ROPE[0][0], HOOK_ROPE[0][1] + (1 - inK) * 420], p1 = [HOOK_ROPE[1][0], HOOK_ROPE[1][1] + (1 - inK) * 420];
    const vib = lt > tR ? Math.sin(lt * 70) * 8 * Math.exp(-(lt - tR) * 3) : 0;
    rope(ropePts(p0, p1, sag, 40, vib), HOOK_TH, lt * 0.3, lt > tR ? 1 : 0.4);
    ctx.restore();
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(tWatch, 'slide', { gain: 0.3 }); cue(tRope, 'thud', { gain: 0.7 });
}
