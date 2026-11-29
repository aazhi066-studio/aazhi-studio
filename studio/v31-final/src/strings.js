// v31 shared kit: "String Art: Nails & Thread on a Laterite Board". READ THIS HEADER FULLY before writing shots.
// Every scene is STRING ART: a dark, oiled red-laterite wooden board (grain, knots, scratches, old nail holes) with brass NAILS
// hammered in, and coloured THREADS wound nail to nail. Shapes are OUTLINES of taut thread plus STRING-ART FILLS (criss-cross
// chords between perimeter nails). Things "appear" by being WOUND (thread runs nail to nail) and "die" by threads SNAPPING.
// All functions draw with the shared ctx and are pure functions of the times you pass (no Math.random). Only short UPPERCASE text.
// Frame 1080x1920. Keep titles/tags/key art between y 110 and 1450 (captions live at ~1540-1740).
//
// PALETTE  PAL = { board, boardDk, boardLt, grain, nail, nailHi, white, red, redHi, ochre, indigo, indigoHi, grey, jute, juteDk, khaki, paper, ink }
//   Colour code: Kattabomman + his people = WHITE thread | British / Company = INDIGO thread | Pudukottai (Tondaiman) men = OCHRE thread
//   Ettappan / "rival chief" = GREY thread (always with a "?") | blood / danger / hits = RED | the ROPE = JUTE (thick twisted rope)
//   British records = KHAKI paper tags. Red is the accent; use the red flash for hits.
//
// HELPERS
//   pop(lt, t0, d=0.3) 0..1 overshoot ease from lt=t0 | shk(lt, t0, amp, dur=0.5) -> [dx,dy] | shake([dx,dy]) translate (call inside save/restore)
//   flash(a, col=PAL.red) full-frame wash | glow(x,y,r,col,a) | part(pts,p) first fraction of a polyline | circPts(x,y,r,n,a0) | rectPts(x,y,w,h)
//   pluck(lt, t0, amp=14, dur=0.8) -> decaying vibration offset in px (use as the sag/amp of a thread that was just plucked or hit)
//
// BACKGROUND (always first)
//   board(lt, {tone:'red'|'night'|'dark', holes=true, scratches=true}) full-frame wooden board, slow drift + moving warm light.
//     'red' laterite (default) | 'night' cold dark blue-brown | 'dark' near black (for hits / end).
//
// NAILS AND THREADS
//   nail(x, y, s=1, a=1)  one brass nail head with a shadow.   nails(pts, p=1, s=1)  hammer nails in along pts, p 0..1 = how many shown (pop-in).
//   thread(pts, p=1, {col=PAL.white, w=3, closed=false, sag=0, lt=0, vib=0, nails=true, glow=0})  a taut thread wound nail to nail;
//     p 0..1 = how far the winding has got (the running end has a bright tip); vib = vibration amplitude px (use pluck()); nails draws the nails.
//   fill(pts, p=1, {col, w=1.6, step=7, a=0.85, nails=false, density=1})  STRING-ART FILL of a closed polygon: chords from perimeter nail i to
//     nail i+step wound progressively (p), clipped to the polygon. Use for solid-looking silhouettes. Then outline with thread(..., {closed:true}).
//   hatch(A, B, p=1, {col, w=1.6, n=24, a=0.9})  classic string-art curve: nail A[i] -> B[i] for i<n*p (A, B polylines of nails); gives curved envelopes.
//   snap(pts, k, lt, {col, w=3})  a thread that SNAPPED at time 0 (lt = time since snap): two halves whip back and droop from the break near index k.
//   rope(x0, y0, x1, y1, {lt=0, sway=0, w=16, slack=0, p=1, noose=false, nooseR=46})  THE MOTIF: a thick twisted JUTE rope from (x0,y0) to (x1,y1);
//     p 0..1 unrolls it; slack sags it; sway swings the low end; noose:true ends with a loop (drawn empty: NEVER a body or neck in it).
//
// FIGURES (faceless thread silhouettes, feet at (x,y), ~330*s tall)
//   figure(x, y, s, {kind:'chief'|'soldier'|'redcoat'|'pudu'|'rival'|'villager', p=1 wind-in, a=1, dir=1|-1, walk (pass lt), arm 0..1 raise,
//                    spear:false, musket:false, bound:false (hands tied, rope loop at the wrists)})
//     chief = Kattabomman: WHITE, tall turban + long coat, sword at the hip (no face, never a likeness). soldier = white, his men.
//     redcoat = INDIGO British soldier with shako hat (+musket). pudu = OCHRE Pudukottai man with spear. rival = GREY with a "?" above.
//   crowd(x0, x1, y, n, lt, {s=0.5, kind='soldier', p=1, a=1, spear=false, musket=false}) two depth rows between x0..x1, gentle bob.
//
// OBJECTS (thread outlines + fills)
//   fort(x, y, s, {p=1, breach=0 (0..1 wall broken + snapped threads), flag=true, lt}) mud fort: walls, bastions, gate; base centre (x,y).
//   cannon(x, y, s, {p=1, fire=-1 (seconds since firing; muzzle flash + recoil), dir=1, lt}) on wheels.
//   tree(x, y, s, {p=1, lt, leaves=1, branch=true}) TAMARIND tree, broad crown of leaf-thread fills; branch:true = one long low branch to the right,
//     returns {bx, by} = a point on that branch (hang the rope from it).
//   jungle(lt, p=1, {y=1400, n=9}) row of thread palms + bushes across the bottom (Pudukottai jungle).
//   map(lt, p=1, {pins:[[x,y,'LABEL',col]], route:[[x,y]...], rp=0}) the far-south Tamil land outline in thread with nail pins + labels + a route thread.
//   coins(x, y, n, p, lt) a stack of pagoda coins (thread circles) for TRIBUTE / TAXES.
//   table(x, y, s, p=1) a long meeting table (Ramanathapuram meeting).
//   tag(text, x, y, {s=1, col=PAL.paper, ink=PAL.ink, rot=0, p=1 (pop), size=64, hang=true}) paper label NAILED to the board, hung on a thread.
//   title(text, x, y, {size=120, col=PAL.white, p=1, glow=0.3, rot=0}) big thread-white title type (Inter 900) with a stitched underline.
//   stamp(text, x, y, {s=1, rot=-0.12, p=1, col=PAL.red}) a red stamped box (e.g. HANGED, ARGUED, DISPUTED).
//   qmark(x, y, s=1, p=1, col) a big wound-thread "?".
//   cut(lt, d) helper: returns 0..1 "exit wipe" for the last 0.2 s of a shot (optional; use for a thread-sweep transition).
//   sweep(p, col=PAL.red) a diagonal band of fast threads sweeping across the frame (transition), p 0..1.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { rgba, cached } from './art.js';

export const PAL = {
  board: '#4A1F14', boardDk: '#25100A', boardLt: '#6E3220', grain: '#2E130B', nail: '#C9A55A', nailHi: '#F6E3A8',
  white: '#F2EADB', red: '#D92B2B', redHi: '#FF6A55', ochre: '#E3A63A', indigo: '#4C74C9', indigoHi: '#8FB0F0', grey: '#9A948C',
  jute: '#C9A46A', juteDk: '#7A5A2E', khaki: '#CDBB8E', paper: '#EFE4C8', ink: '#1A0C07',
};
const P = PAL;

// ---------------- helpers ----------------
export const pop = (lt, t0, d = 0.3) => (lt < t0 ? 0 : eob(clamp((lt - t0) / d)));
export function shk(lt, t0, amp, dur = 0.5) {
  if (lt < t0 || lt > t0 + dur) return [0, 0];
  const k = 1 - (lt - t0) / dur, f = (lt - t0) * 60;
  return [Math.sin(f * 1.3) * amp * k, Math.cos(f * 1.7) * amp * k];
}
export function shake([dx, dy]) { ctx.translate(dx, dy); if (dx || dy) { ctx.translate(540, 960); ctx.scale(1.05, 1.05); ctx.translate(-540, -960); } }
export const pluck = (lt, t0, amp = 14, dur = 0.8) => (lt < t0 || lt > t0 + dur ? 0 : amp * (1 - (lt - t0) / dur) * Math.sin((lt - t0) * 70));
export function flash(a, col = P.red) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
export function glow(x, y, r, col, a) {
  if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
export function part(pts, p) {
  if (p >= 1) return pts.slice(); if (p <= 0 || pts.length < 2) return [pts[0]];
  const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let left = tot * p; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (left >= segs[i - 1]) { out.push(pts[i]); left -= segs[i - 1]; continue; }
    const k = left / segs[i - 1]; out.push([lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]); break;
  }
  return out;
}
export const circPts = (x, y, r, n = 36, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * r, y + Math.sin(a0 + i / n * TAU) * r]);
export const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// resample a closed polygon to n evenly spaced nails
function resample(pts, n) {
  const c = [...pts, pts[0]]; let tot = 0; const L = [0];
  for (let i = 1; i < c.length; i++) { tot += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); L.push(tot); }
  const out = []; let j = 1;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * tot; while (j < L.length - 1 && L[j] < d) j++;
    const s = (d - L[j - 1]) / ((L[j] - L[j - 1]) || 1); out.push([lerp(c[j - 1][0], c[j][0], s), lerp(c[j - 1][1], c[j][1], s)]);
  }
  return out;
}
const pathPts = (pts, closed) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (closed) ctx.closePath(); };

// ---------------- background ----------------
function boardImg(tone) {
  return cached('board_' + tone, 1400, 2300, 1, () => { const g = ctx;
    const base = tone === 'night' ? ['#1B1418', '#2A1C1C', '#120C0E'] : tone === 'dark' ? ['#120806', '#1C0D08', '#090403'] : [P.boardLt, P.board, P.boardDk];
    const lg = g.createLinearGradient(0, 0, 1400, 2300); lg.addColorStop(0, base[0]); lg.addColorStop(0.5, base[1]); lg.addColorStop(1, base[2]);
    g.fillStyle = lg; g.fillRect(0, 0, 1400, 2300);
    // planks
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(i * 240 + 20, 0, 3, 2300); }
    // grain
    g.lineWidth = 1.4;
    for (let i = 0; i < 260; i++) {
      const x = rnd(i * 1.7) * 1400, w = 40 + rnd(i * 2.3) * 160; g.strokeStyle = `rgba(${tone === 'night' ? '10,8,12' : '30,10,4'},${0.15 + rnd(i * 3.1) * 0.3})`;
      g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 2300; y += 40) g.lineTo(x + Math.sin(y * 0.004 + i) * w * 0.15 + Math.sin(y * 0.02 + i * 3) * 4, y); g.stroke();
    }
    // knots
    for (let i = 0; i < 7; i++) {
      const x = rnd(i * 9.1) * 1400, y = rnd(i * 4.7) * 2300;
      for (let r = 4; r < 46; r += 6) { g.strokeStyle = `rgba(20,6,2,${0.5 - r / 100})`; g.beginPath(); g.ellipse(x, y, r * 0.6, r * 1.6, 0, 0, TAU); g.stroke(); }
    }
    // scratches + old nail holes
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(255,220,180,${0.03 + rnd(i * 5.5) * 0.05})`; const x = rnd(i * 6.6) * 1400, y = rnd(i * 7.7) * 2300, a = rnd(i) * TAU, l = 20 + rnd(i * 8.8) * 90;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.arc(rnd(i * 3.9) * 1400, rnd(i * 2.9) * 2300, 2 + rnd(i) * 2, 0, TAU); g.fill(); }
  });
}
export function board(lt, o = {}) {
  const tone = o.tone || 'red', img = boardImg(tone);
  const dx = Math.sin(lt * 0.3) * 30 - 160, dy = Math.cos(lt * 0.25) * 30 - 190;
  ctx.drawImage(img, dx, dy);
  // moving warm lamp light + vignette
  const lx = 540 + Math.sin(lt * 0.7) * 160, ly = 760 + Math.cos(lt * 0.5) * 120;
  glow(lx, ly, 900, tone === 'night' ? '#6A7FB0' : '#FFB070', tone === 'dark' ? 0.06 : 0.16);
  const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = v; ctx.fillRect(-300, -300, W + 600, H + 600);
}

// ---------------- nails & threads ----------------
export function nail(x, y, s = 1, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(x + 3 * s, y + 4 * s, 6 * s, 4 * s, 0, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(x - 2 * s, y - 2 * s, 0, x, y, 6 * s); g.addColorStop(0, P.nailHi); g.addColorStop(1, P.nail);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 5.5 * s, 0, TAU); ctx.fill(); ctx.restore();
}
export function nails(pts, p = 1, s = 1) { const n = pts.length; pts.forEach((q, i) => { const k = clamp(p * n - i); if (k > 0) nail(q[0], q[1], s * eob(k), 1); }); }
export function thread(pts, p = 1, o = {}) {
  if (p <= 0 || !pts || pts.length < 2) return;
  const col = o.col || P.white, w = o.w || 3, closed = !!o.closed;
  let q = closed ? [...pts, pts[0]] : pts; q = part(q, p);
  const vib = o.vib || 0, sag = o.sag || 0, lt = o.lt || 0;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.glow) { ctx.shadowColor = col; ctx.shadowBlur = 18 * o.glow; }
  ctx.beginPath();
  for (let i = 0; i < q.length; i++) {
    if (i === 0) { ctx.moveTo(q[0][0], q[0][1]); continue; }
    const [ax, ay] = q[i - 1], [bx, by] = q[i];
    if (vib || sag) { const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag + vib * Math.sin(lt * 50 + i); ctx.quadraticCurveTo(mx, my, bx, by); } else ctx.lineTo(bx, by);
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = w + 2; ctx.save(); ctx.translate(2, 3); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  ctx.shadowBlur = 0;
  // fibre highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = Math.max(1, w * 0.3); ctx.stroke();
  if (p < 1) { const e = q[q.length - 1]; glow(e[0], e[1], 26, col, 0.9); }
  ctx.restore();
  if (o.nails !== false) nails(closed ? pts : pts, p >= 1 ? 1 : clamp(p * 1.15), 0.8);
}
export function fill(pts, p = 1, o = {}) {
  if (p <= 0) return; const col = o.col || P.white, n = Math.max(24, Math.round(60 * (o.density || 1))), step = o.step || 7;
  const N = resample(pts, n); const m = Math.floor(n * clamp(p));
  ctx.save(); pathPts(pts, true); ctx.clip();
  ctx.strokeStyle = rgba(col, o.a ?? 0.85); ctx.lineWidth = o.w || 1.6; ctx.beginPath();
  for (let i = 0; i < m; i++) for (const k of [step, Math.round(n / 2) - 3, Math.round(n / 3)]) { const a = N[i], b = N[(i + k) % n]; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  ctx.stroke(); ctx.restore();
  if (o.nails) nails(N, p, 0.6);
}
export function hatch(A, B, p = 1, o = {}) {
  const n = o.n || 24, col = o.col || P.white, m = Math.ceil(n * clamp(p));
  const a = resample([...A, ...[...A].reverse()], n * 2).slice(0, n), b = resample([...B, ...[...B].reverse()], n * 2).slice(0, n);
  ctx.save(); ctx.strokeStyle = rgba(col, o.a ?? 0.9); ctx.lineWidth = o.w || 1.6; ctx.beginPath();
  for (let i = 0; i < m; i++) { ctx.moveTo(a[i][0], a[i][1]); ctx.lineTo(b[i][0], b[i][1]); } ctx.stroke(); ctx.restore();
  nails(a, p, 0.6); nails(b, p, 0.6);
}
export function snap(pts, k, lt, o = {}) {
  const col = o.col || P.red, w = o.w || 3, k2 = clamp(k, 1, pts.length - 1);
  const br = pts[k2 - 1], bn = pts[k2], mx = (br[0] + bn[0]) / 2, my = (br[1] + bn[1]) / 2, e = eo(clamp(lt / 0.4)), droop = 120 * eo(clamp(lt / 0.8));
  const left = [...pts.slice(0, k2), [lerp(mx, br[0], e * 0.6), my + droop]], right = [[lerp(mx, bn[0], e * 0.6), my + droop * 0.8], ...pts.slice(k2)];
  thread(left, 1, { col, w, vib: pluck(lt, 0, 10), lt }); thread(right, 1, { col, w, vib: pluck(lt, 0, 10), lt });
  if (lt < 0.25) glow(mx, my, 90, P.redHi, 1 - lt / 0.25);
}
export function rope(x0, y0, x1, y1, o = {}) {
  const lt = o.lt || 0, w = o.w || 16, p = o.p ?? 1, slack = o.slack || 0, sway = o.sway || 0;
  const ex = x1 + Math.sin(lt * 2.2) * sway, ey = y1;
  const pts = []; const n = 40;
  for (let i = 0; i <= n * p; i++) { const t = i / n, x = lerp(x0, ex, t) + Math.sin(t * Math.PI) * sway * 0.2, y = lerp(y0, ey, t) + Math.sin(t * Math.PI) * slack; pts.push([x, y]); }
  if (pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round';
  pathPts(pts, false); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = w + 6; ctx.save(); ctx.translate(4, 6); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = P.juteDk; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = P.jute; ctx.lineWidth = w * 0.7; ctx.stroke();
  // twist marks
  ctx.strokeStyle = P.juteDk; ctx.lineWidth = 2.5;
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], a = Math.atan2(by - ay, bx - ax) + 0.9;
    ctx.beginPath(); ctx.moveTo(bx - Math.cos(a) * w * 0.45, by - Math.sin(a) * w * 0.45); ctx.lineTo(bx + Math.cos(a) * w * 0.45, by + Math.sin(a) * w * 0.45); ctx.stroke(); }
  const end = pts[pts.length - 1];
  if (o.noose && p >= 1) {
    const r = o.nooseR || 46; ctx.strokeStyle = P.juteDk; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(end[0], end[1] + r, r * 0.8, r, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = P.jute; ctx.lineWidth = w * 0.65; ctx.stroke();
    ctx.fillStyle = P.juteDk; ctx.fillRect(end[0] - w * 0.7, end[1] - w * 1.6, w * 1.4, w * 2.4); // knot
  }
  ctx.restore();
  nail(x0, y0, 1.6);
}

// ---------------- figures ----------------
function figPts(kind, s, dir, walk, arm) {
  const sw = walk != null ? Math.sin(walk * 7) * 16 * s : 0, d = dir;
  const H = 330 * s, hw = (kind === 'redcoat' || kind === 'pudu') ? 42 * s : 46 * s;
  const head = kind === 'chief' ? [[-24, -H + 40], [-30, -H - 10], [-10, -H - 38], [16, -H - 40], [32, -H - 12], [26, -H + 40]] : kind === 'redcoat'
    ? [[-20, -H + 40], [-22, -H - 30], [22, -H - 30], [20, -H + 40]] : [[-20, -H + 40], [-24, -H + 6], [0, -H - 14], [24, -H + 6], [20, -H + 40]];
  const hd = head.map(([x, y]) => [x * s * d, y * (kind === 'chief' ? 1 : 1) ]);
  const coat = kind === 'chief' ? 1.25 : 1;
  const body = [[-hw, -H + 60 * s], [-hw * coat - (arm ? 0 : 6 * s), -H * 0.45], [-hw * coat * 1.1, -H * 0.28], [-18 * s + sw, 0], [-4 * s, -H * 0.32], [4 * s, -H * 0.32], [18 * s - sw, 0], [hw * coat * 1.1, -H * 0.28], [hw * coat, -H * 0.45], [hw, -H + 60 * s]];
  return { head: hd.map(([x, y]) => [x, y + (kind === 'chief' ? 0 : 0)]), body: body.map(([x, y]) => [x * d, y]), H, hw };
}
export function figure(x, y, s, o = {}) {
  const kind = o.kind || 'soldier', p = o.p ?? 1, a = o.a ?? 1, dir = o.dir || 1; if (p <= 0 || a <= 0) return;
  const col = { chief: P.white, soldier: P.white, villager: P.white, redcoat: P.indigo, pudu: P.ochre, rival: P.grey }[kind] || P.white;
  const bob = o.walk != null ? Math.abs(Math.sin(o.walk * 7)) * 6 * s : 0;
  const { head, body, H, hw } = figPts(kind, s, dir, o.walk, o.arm);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y - bob);
  const hb = head.map(([px, py]) => [px, py]);
  fill(body, seg(p, 0, 0.8), { col, a: 0.55, step: 9 }); thread(body, seg(p, 0, 0.7), { col, w: 3, closed: true, nails: p < 1 });
  fill(hb, seg(p, 0.3, 1), { col, a: 0.6, step: 5 }); thread(hb, seg(p, 0.3, 0.9), { col, w: 3, closed: true, nails: p < 1 });
  // arm
  const ar = o.arm || 0, sx = hw * 0.9 * dir, sy = -H + 80 * s;
  const ax = sx + Math.cos(lerp(1.35, -1.1, ar)) * 130 * s * dir, ay = sy + Math.sin(lerp(1.35, -1.1, ar)) * 130 * s;
  thread([[sx, sy], [ax, ay]], seg(p, 0.5, 1), { col, w: 5 * Math.max(0.6, s), nails: false });
  if (kind === 'chief' && p > 0.6) { thread([[-hw * 0.8 * dir, -H * 0.42], [-hw * 1.6 * dir, -H * 0.08]], seg(p, 0.6, 1), { col: P.nailHi, w: 4, nails: false }); }
  if ((o.spear || kind === 'pudu') && p > 0.5) thread([[ax, ay - 160 * s], [ax, ay + 120 * s]], seg(p, 0.6, 1), { col: kind === 'pudu' ? P.ochre : col, w: 3, nails: false });
  if ((o.musket || kind === 'redcoat') && p > 0.5) thread([[ax - 10 * s * dir, ay + 40 * s], [ax + 30 * s * dir, ay - 170 * s]], seg(p, 0.6, 1), { col: P.indigoHi, w: 4, nails: false });
  if (o.bound && p > 0.6) { ctx.strokeStyle = P.jute; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.ellipse(0, -H * 0.42, hw * 1.2, 16 * s, 0, 0, TAU); ctx.stroke(); }
  if (kind === 'rival' && p > 0.6) { ctx.restore(); qmark(x, y - H - 90 * s, s * 0.8, seg(p, 0.6, 1), P.grey); return; }
  ctx.restore();
}
export function crowd(x0, x1, y, n, lt, o = {}) {
  const s = o.s || 0.5;
  for (let r = 0; r < 2; r++) for (let i = 0; i < Math.ceil(n / 2); i++) {
    const k = r * 100 + i, x = lerp(x0, x1, (i + (r ? 0.5 : 0)) / Math.max(1, Math.ceil(n / 2) - (r ? 0 : 1) || 1)) + (rnd(k) - 0.5) * 20;
    const ss = s * (r ? 0.8 : 1), yy = y - r * 70 * s + Math.sin(lt * 3 + k) * 3;
    figure(x, yy, ss, { kind: o.kind || 'soldier', p: clamp((o.p ?? 1) * 1.4 - rnd(k) * 0.4), a: (o.a ?? 1) * (r ? 0.7 : 1), spear: o.spear, musket: o.musket, dir: o.dir || 1 });
  }
}

// ---------------- objects ----------------
export function fort(x, y, s, o = {}) {
  const p = o.p ?? 1, br = o.breach || 0, lt = o.lt || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wall = [[-420, 0], [-420, -260], [-360, -260], [-360, -300], [-300, -300], [-300, -230], [-90, -230], [-90, -330], [90, -330], [90, -230], [300, -230], [300, -300], [360, -300], [360, -260], [420, -260], [420, 0]];
  fill(wall, seg(p, 0.1, 1), { col: P.white, a: 0.45, step: 11, density: 1.6 });
  if (br > 0) { // the breach: a gap knocked out of the right wall, its threads snapped
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.moveTo(120, -230); ctx.lineTo(150 + 30 * br, -120 * br - 60); ctx.lineTo(230, -40 * br); ctx.lineTo(260, -230); ctx.closePath(); ctx.fill(); ctx.restore();
    snap([[120, -230], [190, -235], [260, -230]], 1, clamp(br * 2), { col: P.white, w: 3 });
  }
  thread(wall, seg(p, 0, 0.8), { col: P.white, w: 4, closed: false });
  thread([[-50, 0], [-50, -150], [0, -190], [50, -150], [50, 0]], seg(p, 0.4, 1), { col: P.white, w: 4 });
  if (o.flag !== false && p > 0.6) { thread([[0, -330], [0, -470]], seg(p, 0.6, 0.8), { col: P.white, w: 3 }); const f = Math.sin(lt * 5) * 12;
    fill([[0, -470], [110, -450 + f], [100, -410 + f], [0, -420]], seg(p, 0.7, 1), { col: P.red, a: 0.9, step: 3 }); }
  ctx.restore();
}
export function cannon(x, y, s, o = {}) {
  const p = o.p ?? 1, fire = o.fire ?? -1, dir = o.dir || 1, rec = fire >= 0 && fire < 0.5 ? Math.sin((fire / 0.5) * Math.PI) * 30 : 0;
  ctx.save(); ctx.translate(x - rec * dir, y); ctx.scale(s * dir, s);
  const barrel = [[-120, -80], [150, -120], [160, -90], [-110, -40]];
  fill(barrel, seg(p, 0, 0.8), { col: P.indigo, a: 0.8, step: 5 }); thread(barrel, seg(p, 0, 0.7), { col: P.indigoHi, w: 4, closed: true });
  thread(circPts(-40, -20, 60, 18), seg(p, 0.3, 1), { col: P.indigoHi, w: 4, closed: true });
  thread([[-40, -80], [-40, 40]], seg(p, 0.5, 1), { col: P.indigoHi, w: 3 }); thread([[-100, -20], [20, -20]], seg(p, 0.5, 1), { col: P.indigoHi, w: 3 });
  if (fire >= 0 && fire < 0.6) { const k = 1 - fire / 0.6; glow(200, -105, 220 * k + 60, P.redHi, k); glow(200, -105, 90, '#FFF1C8', k);
    ctx.strokeStyle = rgba(P.redHi, k); ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = -0.15 + (rnd(i) - 0.5) * 1.2, l = 80 + 260 * (1 - k) + rnd(i * 3) * 120; ctx.moveTo(190, -105); ctx.lineTo(190 + Math.cos(a) * l, -105 + Math.sin(a) * l); } ctx.stroke(); }
  ctx.restore();
}
export function tree(x, y, s, o = {}) {
  const p = o.p ?? 1, lt = o.lt || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const trunk = [[-40, 0], [-30, -260], [-70, -420], [-20, -430], [10, -330], [40, -440], [80, -430], [36, -250], [44, 0]];
  fill(trunk, seg(p, 0, 0.5), { col: P.jute, a: 0.7, step: 6 }); thread(trunk, seg(p, 0, 0.5), { col: P.jute, w: 4, closed: true });
  let bx = 0, by = 0;
  if (o.branch !== false) { const br = [[30, -330], [200, -360], [380, -350], [420, -340]]; thread(br, seg(p, 0.3, 0.7), { col: P.jute, w: 9 }); bx = x + 330 * s; by = y - 352 * s; }
  const L = o.leaves ?? 1;
  for (let i = 0; i < 7; i++) {
    const cx = -200 + i * 70 + rnd(i) * 40, cy = -520 - Math.sin(i / 6 * Math.PI) * 160 + rnd(i * 2) * 30, r = 120 + rnd(i * 3) * 60;
    const sw = Math.sin(lt * 1.2 + i) * 6, pts = circPts(cx + sw, cy, r, 26).map(([px, py], k) => [px + (rnd(k + i * 9) - 0.5) * 26, py + (rnd(k * 2 + i) - 0.5) * 26]);
    fill(pts, seg(p, 0.35 + i * 0.05, 0.8 + i * 0.03) * L, { col: '#7FA05A', a: 0.55, step: 8 });
    thread(pts, seg(p, 0.35 + i * 0.05, 0.75 + i * 0.03) * L, { col: '#A8C77A', w: 2, closed: true, nails: false });
  }
  ctx.restore();
  return { bx, by };
}
function palmSil(x, y, h, lean, lt, seed) {
  const tx = x + lean * h, ty = y - h;
  thread([[x, y], [x + lean * h * 0.4, y - h * 0.5], [tx, ty]], 1, { col: '#7FA05A', w: 5, nails: false });
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.5 + Math.sin(lt * 1.3 + i + seed) * 0.07, l = h * 0.4;
    const ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.6 + l * 0.3 * Math.abs(Math.cos(a));
    hatch([[tx, ty], [(tx + ex) / 2, (ty + ey) / 2 - l * 0.18]], [[(tx + ex) / 2, (ty + ey) / 2 - l * 0.18], [ex, ey]], 1, { col: '#8DB46A', n: 7, w: 1.4 }); }
}
export function jungle(lt, p = 1, o = {}) {
  const y = o.y || 1400, n = o.n || 9;
  for (let i = 0; i < n; i++) { if (rnd(i * 5) > p * 1.2) continue; palmSil(40 + i * (1000 / (n - 1)) + (rnd(i) - 0.5) * 50, y + rnd(i * 2) * 60, 320 + rnd(i * 3) * 220, (rnd(i * 7) - 0.5) * 0.4, lt, i); }
  const ground = [[-200, y + 40], ...Array.from({ length: 30 }, (_, i) => [-200 + i * 52, y + 20 + Math.sin(i * 1.3) * 16]), [1400, y + 40], [1400, 2200], [-200, 2200]];
  fill(ground, p, { col: '#6E8A4A', a: 0.5, step: 9, density: 1.4 });
}
const LAND = [[300, 180], [420, 230], [520, 330], [600, 470], [700, 560], [760, 700], [800, 860], [780, 1010], [700, 1160], [600, 1290], [520, 1400], [470, 1430], [430, 1360], [380, 1220], [330, 1060], [280, 880], [250, 700], [240, 520], [260, 340]];
export function map(lt, p = 1, o = {}) {
  fill(LAND, seg(p, 0.2, 1), { col: P.white, a: 0.22, step: 9, density: 1.6 }); thread(LAND, seg(p, 0, 0.7), { col: P.white, w: 3, closed: true, nails: true });
  if (o.route) thread(o.route, o.rp || 0, { col: P.red, w: 4, glow: 0.5 });
  (o.pins || []).forEach(([x, y, label, col], i) => { const k = seg(p, 0.5 + i * 0.1, 0.7 + i * 0.1); if (k <= 0) return; nail(x, y, 2.2 * eob(k)); glow(x, y, 50, col || P.red, 0.6 * k);
    if (label) tag(label, x + (x > 560 ? -10 : 10), y - 50, { s: 0.6, p: k, hang: false, size: 54, col: P.paper }); });
}
export function coins(x, y, n, p, lt) {
  for (let i = 0; i < n; i++) { const k = clamp(p * n - i); if (k <= 0) continue; const yy = y - i * 22 - (1 - eo(k)) * 200;
    ctx.save(); ctx.strokeStyle = P.nailHi; ctx.lineWidth = 3; ctx.fillStyle = rgba(P.nail, 0.6); ctx.beginPath(); ctx.ellipse(x + Math.sin(i * 2.1) * 6, yy, 60, 18, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
export function table(x, y, s, p = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  thread([[-400, -120], [400, -120], [460, -60], [-460, -60], [-400, -120]], seg(p, 0, 0.7), { col: P.white, w: 4 });
  fill([[-400, -120], [400, -120], [460, -60], [-460, -60]], seg(p, 0.2, 1), { col: P.white, a: 0.35, step: 7 });
  for (const lx of [-420, -200, 200, 420]) thread([[lx, -60], [lx, 120]], seg(p, 0.5, 1), { col: P.white, w: 4 });
  ctx.restore();
}
export function tag(text, x, y, o = {}) {
  const s = (o.s || 1) * (o.p ?? 1), size = o.size || 64; if (s <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + Math.sin((o.p ?? 1) * 6) * 0.02); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '3px'; const w = ctx.measureText(text).width + 60, h = size * 1.45;
  if (o.hang !== false) { ctx.strokeStyle = P.white; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.3, -h / 2); ctx.lineTo(0, -h / 2 - 50); ctx.lineTo(w * 0.3, -h / 2); ctx.stroke(); nail(0, -h / 2 - 50, 1.4); }
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
  ctx.fillStyle = o.col || P.paper; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = rgba(P.ink, 0.25); ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);
  ctx.fillStyle = o.ink || P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore(); ctx.letterSpacing = '0px';
}
export function title(text, x, y, o = {}) {
  const p = o.p ?? 1, size = o.size || 120; if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const sc = 0.7 + 0.3 * eob(clamp(p * 1.5)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha *= clamp(p * 3);
  ctx.shadowColor = o.col || P.white; ctx.shadowBlur = 30 * (o.glow ?? 0.3);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(text, 5, 8); ctx.fillStyle = o.col || P.white; ctx.fillText(text, 0, 0); ctx.shadowBlur = 0;
  const w = ctx.measureText(text).width; ctx.restore(); ctx.letterSpacing = '0px';
  const u = [[x - w * sc / 2, y + size * 0.62 * sc], [x + w * sc / 2, y + size * 0.62 * sc]];
  thread(u, seg(p, 0.3, 1), { col: o.col || P.white, w: 3 });
}
export function stamp(text, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; const s = (o.s || 1) * (1 + 1.2 * (1 - eo(clamp(p))));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 2);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '6px'; const w = ctx.measureText(text).width + 70;
  ctx.strokeStyle = o.col || P.red; ctx.lineWidth = 10; ctx.strokeRect(-w / 2, -70, w, 140);
  ctx.fillStyle = o.col || P.red; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  ctx.restore(); ctx.letterSpacing = '0px';
}
export function qmark(x, y, s = 1, p = 1, col = P.white) {
  const pts = [[-60, -90], [-40, -140], [10, -160], [60, -130], [70, -80], [40, -40], [0, -10], [0, 50]].map(([a, b]) => [x + a * s, y + b * s]);
  thread(pts, p, { col, w: 6 * s, glow: 0.4 }); if (p > 0.9) { nail(x, y + 100 * s, 2.2 * s); glow(x, y + 100 * s, 30 * s, col, 0.6); }
}
export const cut = (lt, d) => seg(lt, d - 0.2, d);
export function sweep(p, col = P.red) {
  if (p <= 0 || p >= 1) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = col; ctx.lineWidth = 4;
  const c = lerp(-900, W + 900, eio(p)); ctx.beginPath();
  for (let i = 0; i < 40; i++) { const o = (rnd(i) - 0.5) * 700; ctx.moveTo(c + o - 600, -100); ctx.lineTo(c + o + 600, H + 100); } ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c - 350, -100); ctx.lineTo(c + 50, -100); ctx.lineTo(c + 1250, H + 100); ctx.lineTo(c + 850, H + 100); ctx.fill(); ctx.restore();
}
