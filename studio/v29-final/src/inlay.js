// v29 shared kit: "Rosewood Marquetry & Brass Inlay". READ FULLY before writing shots.
// Every scene is a PALACE MARQUETRY PANEL: dark rosewood with visible grain, shapes made of cut VENEER PIECES (light satinwood, red padauk,
// green-stained, bone-white inlay) that SLIDE IN and SEAT with a click, BRASS STRING-INLAY lines that are hammered in and catch a moving glint,
// lacquer sheen sweeps, and when things go wrong the veneer CRACKS and pieces LIFT and fall away (bare glue-dark wood beneath).
// Devices: veneer slide-in (piece), brass string inlay drawing (brass), glint sweep (sheen), lift-and-fall (lift / crack), panel slide transition
// (panelWipe), brass pins (pins), lacquer flash, sawdust (dust).
// RECURRING MOTIF ("watch the bundle"): a cloth-WRAPPED BUNDLE (bundle) tied with brass cord. Hook: it slams down, the cord snaps.
// It stays closed through the story; at line 8 it falls open and inside is a plain BRICK (bundle {open:1}). End: push in on the bundle.
// Colour code: Queen Meenakshi = BONE white inlay (+ small brass crown); the adopted boy = small bone figure; Bangaru Tirumala = GREEN veneer;
// Chanda Sahib = PADAUK red-orange; his army = padauk; the fort = satinwood; poison / death = black lacquer + crack; oath / bundle = indigo cloth + brass cord.
// No faces (figures are faceless veneer silhouettes), no portraits, no real writing or inscription text (only our short tags; a record or book is
// shown as abstract brass lines), NO religious symbols or scripture shown (the "holy book" is only ever the closed WRAPPED bundle), no temples or
// deities, no gore (a death = figure's veneer cracks, pieces lift and fall; beheading = a crown/turban piece drops off a padauk figure, never a head).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { cached, rgba } from './art.js';

export const PAL = {
  rose: '#3A1A12', roseDk: '#1E0C07', roseLt: '#5A2B1C', grain: '#2A120B',
  satin: '#E2B86A', satinDk: '#B88A42', padauk: '#C8502A', padaukHi: '#E8743E', green: '#5E8A4A', greenHi: '#86B36A',
  bone: '#EFE6D2', boneDk: '#C9BC9E', brass: '#D9A93E', brassHi: '#FFE08A', brassDk: '#8A6420',
  lacquer: '#0B0605', indigo: '#2C3A7A', indigoHi: '#4A5CA8', blood: '#9E1E1A', bloodHi: '#D8382C', brick: '#A4553A', brickDk: '#6E3322',
};
const SANS = 'Inter, Arial, sans-serif';

// ---------- helpers ----------
export const pop = (lt, t0, d = 0.3) => eob(clamp((lt - t0) / d));
export function shk(lt, t0, amp, dur = 0.5) { const k = 1 - seg(lt, t0, t0 + dur); if (lt < t0 || k <= 0) return [0, 0]; const a = amp * k * k; return [Math.sin(lt * 93) * a, Math.cos(lt * 71) * a]; }
/** translate by a shake offset with slight over-scale so panel edges never show */
export function shake(sh) { ctx.translate(540, 900); ctx.scale(1.05, 1.05); ctx.translate(-540 + sh[0], -900 + sh[1]); }
export function glow(x, y, r, col, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
export function part(pts, p) {
  let tot = 0; const Ls = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Ls.push(d); tot += d; }
  let left = tot * clamp(p); const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) { const d = Ls[i - 1]; if (d <= left) { out.push(pts[i]); left -= d; } else { const u = left / d; out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); left = 0; } }
  return out;
}
export const circPts = (x, y, r, n = 48, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * r, y + Math.sin(a0 + i / n * TAU) * r]);
export const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const path = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

// ---------- the panel ----------
function grainImg(tone) {
  return cached('m_panel_' + tone, W, H, 0.5, () => {
    const base = { rose: PAL.rose, dark: PAL.roseDk, blood: '#3E0E0A', satin: '#7A5226' }[tone] || PAL.rose;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, PAL.roseLt); g.addColorStop(0.45, base); g.addColorStop(1, PAL.roseDk);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (tone === 'blood') { ctx.fillStyle = 'rgba(140,20,15,0.35)'; ctx.fillRect(0, 0, W, H); }
    if (tone === 'dark') { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H); }
    // wood grain: long wavy streaks
    for (let i = 0; i < 260; i++) {
      const y0 = rnd(i * 3) * H, a = 0.03 + rnd(i * 5) * 0.09, light = rnd(i * 7) > 0.6;
      ctx.strokeStyle = light ? `rgba(255,190,140,${a * 0.6})` : `rgba(0,0,0,${a * 1.4})`; ctx.lineWidth = 1 + rnd(i * 11) * 3;
      ctx.beginPath(); for (let x = -20; x <= W + 20; x += 30) { const y = y0 + Math.sin(x * 0.004 + i) * 26 + Math.sin(x * 0.017 + i * 2) * 7; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    }
    // knots
    for (let k = 0; k < 4; k++) { const x = rnd(k * 9 + 2) * W, y = rnd(k * 13 + 5) * H;
      for (let r = 6; r < 70; r += 7) { ctx.strokeStyle = `rgba(0,0,0,${0.12 - r / 900})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * 0.7, 0.1, 0, TAU); ctx.stroke(); } }
    // border: a brass string-inlay double frame + bone dots in the corners
    ctx.strokeStyle = 'rgba(217,169,62,0.55)'; ctx.lineWidth = 4; ctx.strokeRect(34, 34, W - 68, H - 68); ctx.lineWidth = 2; ctx.strokeRect(50, 50, W - 100, H - 100);
    for (const [x, y] of [[42, 42], [W - 42, 42], [42, H - 42], [W - 42, H - 42]]) { ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fillStyle = 'rgba(239,230,210,0.7)'; ctx.fill(); }
  });
}
/** background panel: tone 'rose' | 'dark' | 'blood' | 'satin'. Slow lacquer sheen sweep keeps it alive. */
export function panel(lt, o = {}) {
  const dx = Math.sin(lt * 0.5) * 8;
  ctx.save(); ctx.translate(dx - 20, -20); ctx.scale((W + 40) / W, (H + 40) / H); ctx.drawImage(grainImg(o.tone || 'rose'), 0, 0, W, H); ctx.restore();
  sheen(((lt * 0.35) % 1.6) - 0.3, 0.07);
}
/** a diagonal lacquer glint band across the whole frame at position u (0..1 crosses the frame) */
export function sheen(u, a = 0.12) {
  if (a <= 0) return; const x = lerp(-500, W + 500, u);
  const g = ctx.createLinearGradient(x - 220, 0, x + 220, 300); g.addColorStop(0, 'rgba(255,230,190,0)'); g.addColorStop(0.5, `rgba(255,230,190,${a})`); g.addColorStop(1, 'rgba(255,230,190,0)');
  ctx.save(); ctx.fillStyle = g; ctx.translate(0, 0); ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
}
export function flash(a, col = '#FFF1D6') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
export function vignette(a = 0.6) { const g = ctx.createRadialGradient(540, 860, 300, 540, 900, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,3,1,${a})`); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }

// ---------- veneer pieces ----------
/** fill a polygon as a VENEER piece: colour + its own fine grain + bevel edge. o: {a, grainAng, edge} */
export function veneer(pts, col, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  path(pts); ctx.fillStyle = col; ctx.fill(); ctx.save(); path(pts); ctx.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const ga = o.grainAng ?? 0.15, n = Math.ceil((y1 - y0 + (x1 - x0)) / 9);
  ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < n; i++) { const y = y0 - (x1 - x0) * 0.3 + i * 9; ctx.beginPath(); ctx.moveTo(x0 - 10, y); ctx.lineTo(x1 + 10, y + (x1 - x0) * ga + Math.sin(i) * 4); ctx.stroke(); }
  const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
  path(pts); ctx.strokeStyle = o.edge || 'rgba(10,4,2,0.85)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
/** a veneer piece that SLIDES IN from offset (dx,dy) and seats with a slight overshoot. p 0..1 */
export function piece(pts, col, p, dx = 0, dy = -300, o = {}) {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(dx * (1 - k), dy * (1 - k));
  ctx.globalAlpha *= clamp(p * 3); veneer(pts, col, o); ctx.restore();
}
/** a piece that LIFTS off and falls away (rotating), p 0..1; leaves a dark glue shadow where it was */
export function lift(pts, col, p, seed = 1, o = {}) {
  if (!o.noShadow) { path(pts); ctx.fillStyle = 'rgba(12,5,2,0.75)'; ctx.fill(); }
  if (p >= 1) return; const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length, cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
  ctx.save(); ctx.translate(cx + (rnd(seed) - 0.5) * 200 * p, cy - 40 * Math.sin(p * Math.PI) + 900 * p * p); ctx.rotate((rnd(seed + 3) - 0.5) * 2.4 * p); ctx.translate(-cx, -cy);
  ctx.globalAlpha *= 1 - p * 0.6; veneer(pts, col, o); ctx.restore();
}
/** brass STRING INLAY polyline drawn in to fraction p, with a hot glint at its tip. o: {w, col} */
export function brass(pts, p = 1, o = {}) {
  if (p <= 0) return; const q = part(pts, p); if (q.length < 2) return; const w = o.w ?? 6;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); q.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])));
  ctx.strokeStyle = 'rgba(10,4,2,0.8)'; ctx.lineWidth = w + 4; ctx.stroke(); ctx.strokeStyle = o.col || PAL.brass; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,180,0.55)'; ctx.lineWidth = Math.max(1, w * 0.3); ctx.stroke();
  if (p < 1) { const [tx, ty] = q[q.length - 1]; glow(tx, ty, 36, PAL.brassHi, 0.9); }
}
/** a crack across a region: jagged dark lines spreading to fraction p */
export function crack(x, y, w, h, p, seed = 1, col = PAL.lacquer, lw = 4) {
  if (p <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    let px = x + rnd(i * 13 + seed) * w, py = y + rnd(i * 17 + seed) * h * 0.3, a = Math.PI / 2 + (rnd(i * 19 + seed) - 0.5);
    ctx.beginPath(); ctx.moveTo(px, py); const k = Math.ceil(8 * clamp(p * 1.3 - i * 0.06));
    for (let j = 0; j < k; j++) { a += (rnd(i * 31 + j + seed) - 0.5) * 1.3; const L = h / 9; px += Math.cos(a) * L; py += Math.sin(a) * L; ctx.lineTo(px, py); }
    ctx.stroke();
  }
}
/** brass pins hammered along a path (n pins appear progressively with p) */
export function pins(pts, n, p) { for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1); if (u > p) break; const q = part(pts, u), [x, y] = q[q.length - 1];
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fillStyle = PAL.brass; ctx.fill(); ctx.beginPath(); ctx.arc(x - 2, y - 2, 3, 0, TAU); ctx.fillStyle = PAL.brassHi; ctx.fill(); } }
/** sawdust / wood chips burst at (x,y), time since burst lt */
export function chips(x, y, lt, n = 18, seed = 1, col = PAL.satin) {
  if (lt < 0 || lt > 1.2) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * TAU, v = 200 + rnd(i * 3 + seed) * 500;
    const px = x + Math.cos(a) * v * lt, py = y + Math.sin(a) * v * lt + 700 * lt * lt; ctx.save(); ctx.translate(px, py); ctx.rotate(lt * 8 + i);
    ctx.globalAlpha = 1 - lt / 1.2; ctx.fillStyle = col; ctx.fillRect(-7, -3, 14, 6); ctx.restore(); }
}
/** PANEL SLIDE transition: a satinwood/rosewood board slides across (p 0..1 covers, 1..2 uncovers). dir 1 = from right */
export function panelWipe(p, dir = 1, col = PAL.roseDk) {
  if (p <= 0 || p >= 2) return; const x = p <= 1 ? lerp(W * dir, 0, eio(p)) : lerp(0, -W * dir, eio(p - 1));
  ctx.save(); ctx.translate(x, 0); veneer(rectPts(-40, -300, W + 80, H + 600), col, { grainAng: 0.02 });
  ctx.fillStyle = PAL.brass; ctx.fillRect(dir > 0 ? -40 : W + 30, -300, 10, H + 600); ctx.restore();
}

// ---------- figures & props ----------
/** faceless VENEER FIGURE, feet at (x,y), height ~ 300*s. o: {col, p (slide-in), crown (brass small crown), turban, sword, arm 0..1 raise,
 *  sit, small (child), crack 0..1, fall 0..1 (pieces lift away), a, dropHat 0..1 (crown/turban piece falls)} */
export function figure(x, y, s = 1, o = {}) {
  const col = o.col || PAL.bone, p = o.p ?? 1, a = o.a ?? 1; if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  const hy = o.sit ? -200 : -270, ar = o.arm ?? 0, fall = o.fall || 0;
  const body = o.sit ? [[-42, hy + 38], [42, hy + 38], [58, -90], [95, -80], [95, 0], [-58, 0], [-58, hy + 40]]
    : [[-36, hy + 40], [36, hy + 40], [64, -6], [-64, -6]];
  const head = circPts(0, hy, 36, 24);
  const armR = [[26, hy + 50], [40, hy + 56], [44 + 70 * (1 - ar), hy + 150 - 210 * ar], [30 + 70 * (1 - ar), hy + 156 - 210 * ar]];
  const parts = [[body, col, 0, 400], [head, col, 0, -400], [armR, col, 300, 0]];
  parts.forEach(([pts, c, dx, dy], i) => { if (fall > 0) lift(pts, c, clamp(fall * 1.4 - i * 0.2), i + 3, { noShadow: true }); else piece(pts, c, clamp(p * 1.5 - i * 0.25), dx, dy); });
  if (fall <= 0 && p >= 0.6) {
    if (o.crack) { ctx.save(); path(body); ctx.clip(); crack(-64, hy, 128, -hy, o.crack, 7, PAL.lacquer, 5); ctx.restore(); }
    brass([[-30, hy + 90], [30, hy + 90]], clamp(p * 2 - 0.6), { w: 4 });
    const hat = (pts, c) => { const d = o.dropHat || 0; ctx.save(); ctx.translate(90 * d, 420 * d * d); ctx.rotate(d * 1.8); veneer(pts, c); ctx.restore(); };
    if (o.crown) hat([[-28, hy - 28], [-30, hy - 66], [-14, hy - 46], [0, hy - 74], [14, hy - 46], [30, hy - 66], [28, hy - 28]], PAL.brass);
    if (o.turban) hat([[-40, hy - 18], [-36, hy - 54], [0, hy - 70], [36, hy - 54], [40, hy - 18]], o.turbanCol || PAL.satin);
    if (o.sword) { ctx.save(); ctx.translate(44 + 70 * (1 - ar), hy + 150 - 210 * ar); ctx.rotate(-0.4 - ar * 2.2); veneer([[-6, 0], [6, 0], [4, -170], [0, -190], [-4, -170]], PAL.bone); ctx.restore(); }
  }
  ctx.restore();
}
/** the MOTIF: cloth-wrapped BUNDLE tied with brass cord, centred at (x,y), size s (~ 260 px wide at s=1).
 *  o: {p slide-in, cord 0..1 (1 = tied, snap 0..1 = cord snapped ends fly), open 0..1 (cloth falls open revealing a BRICK), glow} */
export function bundle(x, y, s = 1, o = {}) {
  const p = o.p ?? 1, open = o.open || 0; if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(0, 0, 260, PAL.brassHi, 0.25 * (o.glow ?? 1));
  // the brick (inside), visible as the cloth opens
  if (open > 0) {
    const bw = 210, bh = 96; veneer(rectPts(-bw / 2, -bh / 2, bw, bh), PAL.brick, { grainAng: 0 });
    ctx.fillStyle = 'rgba(40,15,8,0.35)'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(-bw / 2 + 10 + rnd(i * 3) * (bw - 20), -bh / 2 + 8 + rnd(i * 5) * (bh - 16), 3 + rnd(i) * 4, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = PAL.brickDk; ctx.lineWidth = 3; ctx.strokeRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16);
  }
  // four cloth flaps that fold outwards when opening
  const flaps = [[[-150, -80], [150, -80], [0, 0]], [[150, -80], [150, 80], [0, 0]], [[150, 80], [-150, 80], [0, 0]], [[-150, 80], [-150, -80], [0, 0]]];
  const outv = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  flaps.forEach((f, i) => { const k = eo(clamp(open * 1.3 - i * 0.08)); const [vx, vy] = outv[i];
    const pts = f.map(([fx, fy], j) => j === 2 ? [fx + vx * 175 * k, fy + vy * 120 * k] : [fx + vx * 40 * k, fy + vy * 40 * k]);
    piece(pts, i % 2 ? PAL.indigo : PAL.indigoHi, p, 0, -500, { grainAng: 0.4 * (i - 1.5) }); });
  // folds pattern dots
  if (open < 0.3 && p >= 1) for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(-120 + rnd(i * 3) * 240, -60 + rnd(i * 7) * 120, 4, 0, TAU); ctx.fillStyle = 'rgba(239,230,210,0.35)'; ctx.fill(); }
  // brass cord
  const cord = o.cord ?? 1, snap = o.snap || 0;
  if (open < 0.2 && cord > 0) {
    if (snap <= 0) { brass([[-150, 0], [150, 0]], cord, { w: 7 }); brass([[0, -80], [0, 80]], cord, { w: 7 }); ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fillStyle = PAL.brass; ctx.fill(); }
    else { const k = eo(snap); brass([[-150, 0], [-40 - 30 * k, -60 * k]], 1, { w: 7 }); brass([[150, 0], [40 + 30 * k, 70 * k]], 1, { w: 7 });
      brass([[0, -80], [-50 * k, -30 - 20 * k]], 1, { w: 7 }); brass([[0, 80], [60 * k, 30 + 10 * k]], 1, { w: 7 }); glow(0, 0, 120 * k + 20, PAL.brassHi, 1 - k); }
  }
  ctx.restore();
}
/** FORT (satinwood walls + brass gate), base centre (x,y), width ~ 760*s. o: {p, gate 0..1 opens, flag col (who holds it), crack} */
export function fort(x, y, s = 1, o = {}) {
  const p = o.p ?? 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wall = [[-380, 0], [-380, -300], [380, -300], [380, 0]];
  piece(wall, PAL.satin, p, 0, 300);
  for (let i = 0; i < 9; i++) piece(rectPts(-380 + i * 90, -350, 60, 50), PAL.satinDk, clamp(p * 1.6 - 0.4 - i * 0.04), 0, -200);
  for (const tx of [-380, 380]) piece([[tx - 70, 0], [tx - 70, -440], [tx - 40, -480], [tx + 40, -480], [tx + 70, -440], [tx + 70, 0]], PAL.satinDk, clamp(p * 1.4 - 0.2), 0, 400);
  // gate
  const g = o.gate || 0; ctx.fillStyle = PAL.lacquer; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-90, -170); ctx.arc(0, -170, 90, Math.PI, 0); ctx.lineTo(90, 0); ctx.fill();
  piece([[-90, 0], [-90, -170], [0 - 90 * g * 0.9, -250], [0 - 90 * g * 0.9, 0]], PAL.padauk, p, -200, 0);
  piece([[90, 0], [90, -170], [0 + 90 * g * 0.9, -250], [0 + 90 * g * 0.9, 0]], PAL.padauk, p, 200, 0);
  if (p >= 1) brass([[-380, -150], [380, -150]], 1, { w: 4 });
  if (o.flag) { brass([[0, -480], [0, -640]], 1, { w: 6 }); veneer([[0, -640], [120 + Math.sin(Date.now ? 0 : 0) * 0, -605], [0, -570]], o.flag); }
  if (o.crack) crack(-380, -300, 760, 300, o.crack, 4);
  ctx.restore();
}
/** PALACE window / door frame that locks: a bone figure inside a padauk-lattice arch; o: {bars 0..1 slide shut, lock 0..1} */
export function cell(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  veneer([[-200, 0], [-200, -380], [0, -480], [200, -380], [200, 0]], PAL.satinDk); veneer([[-160, -10], [-160, -360], [0, -440], [160, -360], [160, -10]], PAL.lacquer);
  ctx.restore();
}
export function bars(x, y, s, p) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 6; i++) piece(rectPts(-150 + i * 56, -420, 22, 410), PAL.brass, clamp(p * 1.8 - i * 0.12), 0, -500); ctx.restore(); }
/** an ARMY of small padauk figures between x0..x1 at baseline y; march moves them, lt animates bobbing */
export function army(x0, x1, y, n, lt, o = {}) {
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, bob = Math.abs(Math.sin(lt * 7 + i)) * 8;
    figure(lerp(x0, x1, u) + (o.march || 0) * lt * 60, y + (i % 2) * 24 - bob, o.s || 0.34, { col: o.col || PAL.padauk, turban: true, turbanCol: o.hat || PAL.padaukHi, sword: i % 3 === 0, arm: 0.7, p: o.p ?? 1 }); }
}
/** COIN pile / coins flying (the payment): n brass discs from (x0,y0) to (x1,y1), p 0..1 */
export function coins(x0, y0, x1, y1, n, p) {
  for (let i = 0; i < n; i++) { const k = clamp(p * 1.5 - i / n * 0.5); if (k <= 0) continue; const e = eio(k);
    const x = lerp(x0, x1, e) + (rnd(i) - 0.5) * 60, y = lerp(y0, y1, e) - Math.sin(e * Math.PI) * (160 + rnd(i * 3) * 120);
    ctx.beginPath(); ctx.ellipse(x, y, 22, 22 * Math.abs(Math.cos(k * 9 + i)), 0, 0, TAU); ctx.fillStyle = PAL.brass; ctx.fill(); ctx.strokeStyle = PAL.brassDk; ctx.lineWidth = 3; ctx.stroke(); }
}
/** a POISON cup (bone cup with black lacquer liquid), base (x,y); o: {tip 0..1 tilts, drip} */
export function cup(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-(o.tip || 0) * 1.2);
  veneer([[-60, -150], [60, -150], [36, -40], [10, -30], [10, -8], [40, 0], [-40, 0], [-10, -8], [-10, -30], [-36, -40]], PAL.bone);
  ctx.beginPath(); ctx.ellipse(0, -150, 60, 14, 0, 0, TAU); ctx.fillStyle = PAL.lacquer; ctx.fill(); glow(0, -150, 70, '#5A8A4A', 0.3);
  brass([[-52, -120], [52, -120]], 1, { w: 4 }); ctx.restore();
}
/** RECORD tablet: an abstract document as a satinwood slab with ABSTRACT brass lines (never readable), p draws lines */
export function record(x, y, w, h, p = 1, o = {}) {
  veneer(rectPts(x - w / 2, y - h / 2, w, h), o.col || PAL.satin);
  for (let i = 0; i < 7; i++) { const yy = y - h / 2 + 40 + i * (h - 80) / 6; const pts = []; for (let k = 0; k <= 12; k++) pts.push([x - w / 2 + 30 + k * (w - 60) / 12, yy + Math.sin(k * 1.7 + i) * 5]);
    brass(pts, clamp(p * 1.6 - i * 0.1), { w: 3, col: PAL.brassDk }); }
}
/** small tag on a lacquer plate with brass frame */
export function tag(text, x, y, size = 46, o = {}) {
  const s = o.s ?? 1; if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.font = `900 ${size}px ${SANS}`; ctx.letterSpacing = `${size * 0.08}px`; const tw = ctx.measureText(text).width, pw = tw + size * 1.2, ph = size * 1.6;
  ctx.fillStyle = o.bg || 'rgba(11,6,5,0.9)'; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 6); ctx.fill();
  ctx.strokeStyle = o.col || PAL.brass; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-pw / 2 + 7, -ph / 2 + 7, pw - 14, ph - 14, 4); ctx.stroke();
  for (const [cx, cy] of [[-pw / 2 + 7, -ph / 2 + 7], [pw / 2 - 7, -ph / 2 + 7], [-pw / 2 + 7, ph / 2 - 7], [pw / 2 - 7, ph / 2 - 7]]) { ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fillStyle = PAL.brassHi; ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.col || PAL.bone; ctx.fillText(text, 0, size * 0.04);
  ctx.restore(); ctx.letterSpacing = '0px';
}
/** big BRASS-INLAY TITLE letters; p reveals left to right with a glint */
export function title(text, x, y, size, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.s ?? 1);
  ctx.font = `900 ${size}px ${SANS}`; ctx.letterSpacing = `${size * 0.04}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width; ctx.beginPath(); ctx.rect(-tw / 2 - 20, -size, (tw + 40) * clamp(p), size * 2); ctx.clip();
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = 'rgba(11,6,5,0.95)'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = o.col || PAL.brass; ctx.fillText(text, 0, 0);
  ctx.globalCompositeOperation = 'source-atop'; const gx = lerp(-tw / 2 - 100, tw / 2 + 100, clamp(p)); const g = ctx.createLinearGradient(gx - 60, 0, gx + 60, 0);
  g.addColorStop(0, 'rgba(255,248,210,0)'); g.addColorStop(0.5, 'rgba(255,248,210,0.8)'); g.addColorStop(1, 'rgba(255,248,210,0)'); ctx.fillStyle = g; ctx.fillRect(-tw / 2 - 40, -size, tw + 80, size * 2);
  ctx.restore(); ctx.letterSpacing = '0px';
}
