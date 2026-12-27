// v72 look: ECHO POSTER. Flat fat shapes; whatever is ringing throws offset colour bands outward (same outline stroked wide to narrow). Calm things have none.
import { ctx, W, H, clamp, lerp, seg, eob, rnd, TAU } from './core/lib.js';
import { LAND } from './land.js';
export const K = '#1B0B3B', V = '#4A1F8C', P = '#FF3F7A', O = '#FF8A2B', Y = '#FFD65A', CR = '#FFF4DC', TL = '#0FB5AE', SE = '#0B6FA8', G = '#7A6A9E';
export function at(x, y, r, s, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); fn(); ctx.restore(); }
export function poly(p) { const q = new Path2D(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); return q; }
/** smooth closed shape through points */
export function blob(p) { const q = new Path2D(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) q.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); q.closePath(); return q; }
export function circ(x, y, r, r2 = r) { const q = new Path2D(); q.ellipse(x, y, Math.max(0, r), Math.max(0, r2), 0, 0, TAU); return q; }
export const box = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; };
export function fill(q, c) { ctx.fillStyle = c; ctx.fill(q); }
export function strk(q, c, w, cap = 'round') { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = cap; ctx.stroke(q); }
/** echo bands round a path. n bands of width w; phase 0..1 pushes them outward so colours travel */
export function echo(q, cols, n, w, phase = 0, core = null) { const f = ((phase % cols.length) + cols.length) % cols.length, b = Math.floor(f), u = f - b;
  for (let i = n; i >= 0; i--) { const r = (i + u) * w; if (r <= 0) continue; strk(q, cols[(((i - b) % cols.length) + cols.length) % cols.length], r * 2); } if (core) fill(q, core); }
export function bg(c) { ctx.fillStyle = c; ctx.fillRect(-400, -400, W + 800, H + 800); }
/** full-screen rings from a point */
export function rings(x, y, cols, w, phase, max = 1900, sq = 1) { const L = cols.length, f = ((phase % L) + L) % L, b = Math.floor(f), u = f - b, n = Math.ceil(max / w); for (let i = n; i >= 0; i--) fill(circ(x, y, (i + u) * w, (i + u) * w * sq), cols[(((i - b) % L) + L) % L]); }
/** a globe: teal sea, cream land blobs turning */
export function globe(x, y, r, rot = 0, o = {}) { const q = circ(x, y, r); if (o.n) echo(q, o.cols, o.n, o.w, o.ph || 0); fill(q, o.sea || TL); ctx.save(); ctx.clip(q);
  const la0 = (o.lat ?? 38) * Math.PI / 180, s0 = Math.sin(la0), c0 = Math.cos(la0), D = Math.PI / 180; ctx.fillStyle = o.land || CR; // orthographic, far side pushed to the rim
  for (const g of LAND) { let vis = 0; const p = g.map(([lo, la]) => { const l = (lo + rot) * D, f = la * D, cf = Math.cos(f), X = cf * Math.sin(l), Yy = c0 * Math.sin(f) - s0 * cf * Math.cos(l), Z = s0 * Math.sin(f) + c0 * cf * Math.cos(l); if (Z > 0) { vis++; return [x + X * r, y - Yy * r]; } const h = Math.hypot(X, Yy) || 1; return [x + X / h * r * 1.02, y - Yy / h * r * 1.02]; }); if (vis) ctx.fill(poly(p)); }
 ctx.globalAlpha = .22; const s = new Path2D(); s.arc(x, y, r * 1.3, 0, TAU); s.arc(x - r * .32, y - r * .22, r * 1.06, 0, TAU, true); fill(s, K); ctx.globalAlpha = 1; ctx.restore(); }
/** fjord looking down its length: two walls, water between. o.gone 0..1 removes the right-hand summit */
export const WL = [[-400, 260], [-60, 330], [90, 250], [210, 470], [250, 700], [330, 900], [390, 1120], [-400, 1120]], WR = [[1480, 260], [1200, 380], [1010, 190], [870, 330], [820, 620], [745, 860], [690, 1120], [1480, 1120]];
export function walls(o = {}) { const wl = poly(WL), wr = poly(WR); if (o.n) { echo(wl, o.cols, o.n, o.w || 34, o.ph || 0); echo(wr, o.cols, o.n, o.w || 34, o.ph || 0); } fill(wl, o.a || V); fill(wr, o.b || '#5C2AA8');
  fill(poly([[-400, 260], [-60, 330], [90, 250], [150, 360], [60, 420], [-20, 520], [-120, 470], [-400, 560]]), CR); if (!o.gone) fill(poly([[1480, 260], [1200, 380], [1010, 190], [870, 330], [850, 450], [960, 420], [1040, 540], [1160, 480], [1480, 600]]), CR);
  if (o.gone) { ctx.globalAlpha = o.gone; fill(blob([[1130, 160], [980, 130], [840, 300], [800, 560], [860, 790], [960, 700], [1080, 520], [1230, 330]]), o.scar || P); ctx.globalAlpha = 1; } }
/** water surface tilted by k (-1..1): one side up, the other down */
export function water(y, k, o = {}) { const a = o.amp || 90, p = [[-400, y + k * a]]; for (let i = 0; i <= 24; i++) { const x = -60 + i * 50; p.push([x, y - k * a * Math.sin((x - 540) / 540 * 1.5) + (o.rip || 0) * Math.sin(i * 1.3 + (o.t || 0) * 5)]); } p.push([1480, y - k * a], [1480, 2400], [-400, 2400]); const q = poly(p);
  if (o.n) { ctx.save(); echo(q, o.cols, o.n, o.w || 26, o.ph || 0); ctx.restore(); } fill(q, o.c || SE); if (o.bands) { ctx.save(); ctx.clip(q); for (let j = 1; j < 9; j++) { ctx.save(); ctx.translate(0, j * 92); fill(q, [TL, SE, '#0A4F86', SE][(j) % 4]); ctx.restore(); } ctx.restore(); } return q; }
export function ship(x, y, s, r = 0) { at(x, y, r, s, () => { fill(poly([[-210, -60], [230, -78], [180, 30], [-170, 30]]), CR); fill(poly([[-196, -18], [205, -26], [180, 30], [-170, 30]]), P); fill(box(-90, -150, 170, 88, 8), CR); fill(box(-40, -220, 90, 74, 8), CR); for (let i = 0; i < 3; i++) fill(circ(-58 + i * 52, -106, 13), K); fill(box(-26, -202, 62, 22, 4), K); fill(box(-3, -282, 14, 66), K); fill(circ(4, -290, 40, 14), O); fill(circ(4, -290, 14), K); fill(box(60, -200, 42, 60, 4), O); }); }
/** big faceless head in profile (facing right) */
export const HEAD = [[-150, 330], [-170, 180], [-230, 60], [-220, -130], [-90, -250], [80, -240], [180, -130], [185, -40], [240, 50], [195, 85], [195, 160], [140, 210], [60, 200], [60, 330]];
export function pulse(t, x0, x1, y, amp, per, c, w, o = {}) { const q = new Path2D(); for (let x = x0; x <= x1; x += 12) { const v = y + amp * Math.sin((x / per - t * (o.sp || .6)) * TAU) * (o.env ? o.env(x) : 1); q[x === x0 ? 'moveTo' : 'lineTo'](x, v); } strk(q, c, w); }
export function label(s, x, y, size, t, t0, o = {}) { const p = seg(t, t0, t0 + .22); if (p <= 0) return; ctx.font = `900 ${size}px Inter`; let w = ctx.measureText(s).width; if (w + size > 820) { size *= 820 / (w + size); ctx.font = `900 ${size}px Inter`; w = ctx.measureText(s).width; } const h = size * 1.5; at(x, y, o.r || 0, lerp(.5, 1, eob(p)), () => { const q = box(-w / 2 - size * .5, -h / 2, w + size, h, h / 2); strk(q, o.e1 || P, 44); strk(q, o.e2 || O, 22); fill(q, o.c || K); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.ink || CR; ctx.fillText(s, 0, size * .04); }); }
