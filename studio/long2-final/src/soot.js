// SMOKED PAPER kit: everything is a scratch in warm soot. Colour K.<chapter> only for the thing that made the sound.
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
export const K = { soot: '#15100D', deep: '#0B0806', smoke: '#241B16', ash: '#3A2D25', dust: '#6B5849', dim: '#A08C78', bone: '#EFE6D2',
  ember: '#FF6B2C', ice: '#86DBF2', birth: '#F0506A', fjord: '#4FD3A4', pulse: '#FFC663' };
let LAND = null;
export async function loadLand() { LAND = await (await fetch('data/land.json')).json(); }
let now = 0, boil = 0;                                  // set per frame by main.js; the scratch "boils" 6 times a second
export const setNow = (t) => { now = t; boil = Math.floor(t * 6) % 4; };

// ---------- cached textures ----------
let paper = null, over = null;
function makePaper() {
  paper = new OffscreenCanvas(W + 400, H + 400); const c = paper.getContext('2d'), w = W + 400, h = H + 400;
  c.fillStyle = K.soot; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = rnd(i) * w, y = rnd(i + 500) * h, r = 80 + 340 * rnd(i + 900), g = c.createRadialGradient(x, y, 0, x, y, r), l = rnd(i + 77) > .5; g.addColorStop(0, l ? 'rgba(92,68,50,.075)' : 'rgba(0,0,0,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.lineCap = 'round'; for (let i = 0; i < 900; i++) { const y = rnd(i + 3000) * h, x = rnd(i + 4000) * w, l = 60 + 500 * rnd(i + 5000); c.globalAlpha = .02 + .05 * rnd(i + 6000); c.strokeStyle = rnd(i + 7000) > .45 ? '#9A7C62' : '#000'; c.lineWidth = .6 + 2 * rnd(i + 8000); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + 8 * (rnd(i + 9000) - .5), x + l, y + 5 * (rnd(i + 9100) - .5)); c.stroke(); }
  c.fillStyle = '#C9AE90'; for (let i = 0; i < 1500; i++) { c.globalAlpha = .05 + .16 * rnd(i + 200); c.fillRect(rnd(i + 11) * w, rnd(i + 12000) * h, 1 + 1.6 * rnd(i + 13000), 1 + 1.4 * rnd(i + 14000)); }
}
/** soot background; dx, dy slide the paper (parallax) */
export function bg(dx = 0, dy = 0) { if (!paper) makePaper(); ctx.drawImage(paper, -200 + clamp(dx, -190, 190), -200 + clamp(dy, -190, 190)); }
/** vignette + still grain, applied over every frame by main.js */
export function finish() {
  if (!over) {
    over = new OffscreenCanvas(W, H); const c = over.getContext('2d'), g = c.createRadialGradient(960, 500, 520, 960, 540, 1180);
    g.addColorStop(0, 'rgba(5,3,2,0)'); g.addColorStop(1, 'rgba(5,3,2,.68)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#000'; for (let i = 0; i < 5000; i++) { c.globalAlpha = .1 + .2 * rnd(i + 5); c.fillRect(rnd(i + 21) * W, rnd(i + 22000) * H, 1.5, 1.5); }
  }
  ctx.drawImage(over, 0, 0);
}
/** soft light. a 0-1 */
export function glow(x, y, r, c = K.pulse, a = .5) {
  if (a <= 0 || r <= 0) return; const n = parseInt(c.slice(1), 16), s = `${n >> 16},${(n >> 8) & 255},${n & 255}`, g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${s},${a})`); g.addColorStop(.35, `rgba(${s},${a * .42})`); g.addColorStop(1, `rgba(${s},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

// ---------- scratches ----------
const trace = (pts) => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
const cut = (pts, p) => { if (p >= 1) return pts; const n = Math.max(0, p) * (pts.length - 1), k = Math.floor(n), f = n - k, o = pts.slice(0, k + 1); if (f > 0 && pts[k + 1]) o.push([lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]); return o; };
/** scratched polyline. p 0-1 draws it on, w width, j jitter px, a alpha. Returns the pen position. */
export function scr(pts, { c = K.bone, w = 4, a = 1, p = 1, j = 1, dash = null, closed = false } = {}) {
  if (p <= 0 || a <= 0 || pts.length < 2) return pts[0];
  const q = cut(pts, p), s = boil * 37 + pts.length, n = q.map(([x, y], i) => [x + (rnd(i * 3.1 + s) - .5) * 2 * j, y + (rnd(i * 5.7 + s + 9) - .5) * 2 * j]);
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); trace(n); if (closed && p >= 1) ctx.closePath(); ctx.lineWidth = w; ctx.stroke();
  if (w > 2.5) { ctx.globalAlpha *= .4; ctx.lineWidth = w * .3; ctx.translate(w * .85, w * .7); ctx.stroke(); }     // burr thrown up beside the groove
  ctx.restore(); return q[q.length - 1];
}
/** filled shape cut out of the soot. pts polygon; f fill (null = none); h = {g gap, a angle, c, w, al} scratch shading */
export function shape(pts, { f = K.smoke, c = K.bone, w = 4, j = 1, h = null, a = 1, closed = true } = {}) {
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); trace(pts); ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); }
  if (h) { ctx.save(); ctx.clip(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } hatch(x0, y0, x1 - x0, y1 - y0, h); ctx.restore(); }
  ctx.restore(); if (w > 0) scr(pts, { c, w, j, a, closed });
}
/** parallel uneven scratches over a box (clip first for shapes) */
export function hatch(x, y, w, h, { g = 14, a = -.7, c = K.bone, w: lw = 2, al = .35, s = 1 } = {}) {
  const cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2; ctx.save(); ctx.globalAlpha *= al; ctx.translate(cx, cy); ctx.rotate(a); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
  let i = 0; for (let v = -R; v < R; v += g) { i++; const o = (rnd(i + s) - .5) * g * .5; let u = -R + rnd(i + s + 50) * 60; while (u < R) { const l = 60 + 260 * rnd(i * 7 + u + s); ctx.moveTo(u, v + o); ctx.lineTo(Math.min(R, u + l), v + o + (rnd(i + u) - .5) * 3); u += l + 8 + 26 * rnd(i * 3 + u); } }
  ctx.stroke(); ctx.restore();
}
export const arc = (x, y, rx, ry = rx, a0 = 0, a1 = TAU, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
/** points of a function y = f(x) from x0 to x1 */
export const curve = (f, x0 = -40, x1 = W + 40, st = 10) => { const o = []; for (let x = x0; x <= x1; x += st) o.push([x, f(x)]); return o; };
/** a sound ring: broken scratched circle, fades with its own age. ry for perspective on water */
export function ring(x, y, r, { c = K.bone, w = 3, a = 1, ry = r, s = 1 } = {}) {
  if (r <= 1 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); const n = 9; for (let i = 0; i < n; i++) { const b = i * TAU / n + rnd(i + s) * .5, l = TAU / n * (.62 + .34 * rnd(i + s + 20)); ctx.moveTo(x + r * Math.cos(b), y + ry * Math.sin(b)); ctx.ellipse(x, y, r, ry, 0, b, b + l); } ctx.stroke(); ctx.restore();
}
/** repeating rings from a source: every `ev` s a new one, growing at v px/s up to R */
export function rings(x, y, lt, { ev = 1.2, v = 220, R = 900, c = K.bone, w = 3, a = .8, sq = 1 } = {}) { for (let k = Math.max(0, Math.floor((lt - R / v) / ev)); k * ev <= lt; k++) { const r = (lt - k * ev) * v; if (r < R) ring(x, y, r, { c, w, ry: r * sq, a: a * (1 - r / R), s: k }); } }
/** broken wave scratches on water between y0 (horizon) and y1 */
export function sea(y0, t, { y1 = 1100, c = K.bone, a = .5, rows = 16, amp = 1, x0 = -60, x1 = W + 60, seed = 0, f = null } = {}) {
  if (f) { ctx.fillStyle = f; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  ctx.save(); ctx.strokeStyle = c; ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) { const k = (r + .4) / rows, y = y0 + (y1 - y0) * k * k + 3; ctx.globalAlpha = a * (.35 + .65 * k); ctx.lineWidth = 1.2 + 2.6 * k; ctx.beginPath(); const n = Math.round(20 - 11 * k), span = (x1 - x0) / n;
    for (let i = -1; i <= n; i++) { const q = rnd(i * 13 + r * 71 + seed); if (q < .25) continue; const l = span * (.25 + .5 * q), x = x0 + ((i + rnd(i + r * 5)) * span + t * (6 + 26 * k) * (r % 2 ? 1 : -.6)), b = amp * (2 + 9 * k) * Math.sin(t * 1.1 + i * 2 + r), xx = x0 + ((x - x0) % (x1 - x0) + (x1 - x0)) % (x1 - x0); ctx.moveTo(xx, y + b); ctx.quadraticCurveTo(xx + l / 2, y + b - amp * (3 + 10 * k), xx + l, y + b); } ctx.stroke(); }
  ctx.restore();
}
export function stars(t, { n = 150, y1 = 520, a = .8, x0 = 0, x1 = W, seed = 0 } = {}) { ctx.save(); ctx.fillStyle = K.bone; for (let i = 0; i < n; i++) { ctx.globalAlpha = a * (.25 + .5 * rnd(i + seed + 40)) * (.75 + .25 * Math.sin(t * (1 + rnd(i)) + i)); const s = 1 + 2.4 * rnd(i + 80) ** 3; ctx.beginPath(); ctx.arc(x0 + rnd(i + seed) * (x1 - x0), rnd(i + seed + 300) * y1, s, 0, TAU); ctx.fill(); } ctx.restore(); }

// ---------- the needle: the line that runs through the film ----------
/** seismograph trace y0 + f(x) from x0 to the pen at x1, with the steel arm holding it. arm:false hides it */
export function needle(f, x0, x1, { c = K.bone, w = 5, arm = true, a = 1, st = 6, j = .6 } = {}) {
  if (x1 - x0 < st) return [x0, f(x0)]; const p = curve(f, x0, x1, st); p.push([x1, f(x1)]); scr(p, { c, w, a, j });
  const [x, y] = [x1, f(x1)]; if (arm) { shape([[x, y], [x + 210, y - 46], [x + 640, y - 150], [x + 640, y - 118], [x + 214, y - 30]], { f: K.ash, c: K.dim, w: 2.5, j: 0, a }); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, w * 1.3, 0, TAU); ctx.fill(); ctx.restore(); }
  return [x, y];
}
/** ear: a listening post. on 0-1 lights it */
export function ear(x, y, t, { r = 13, on = 1, c = K.bone } = {}) { ctx.save(); ctx.fillStyle = K.deep; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.fill(); ctx.restore(); scr(arc(x, y, r, r, 0, TAU, 20), { c, w: 3.5, a: .35 + .65 * on, j: .5 }); ctx.save(); ctx.globalAlpha *= on; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * .36 * (1 + .15 * Math.sin(t * 5)), 0, TAU); ctx.fill(); ctx.restore(); }

// ---------- maps ----------
const D = Math.PI / 180;
/** orthographic globe. returns pr(lon, lat) -> [x, y, front?] */
export function globe(cx, cy, r, lon0, lat0, { land = K.ash, seaC = K.deep, c = K.bone, a = 1, h = true, grid = true } = {}) {
  const s0 = Math.sin(lat0 * D), c0 = Math.cos(lat0 * D), pr = (lo, la) => { const l = (lo - lon0) * D, p = la * D, cp = Math.cos(p); return [cx + r * cp * Math.sin(l), cy - r * (c0 * Math.sin(p) - s0 * cp * Math.cos(l)), s0 * Math.sin(p) + c0 * cp * Math.cos(l)]; };
  ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = seaC; ctx.fill(); ctx.save(); ctx.clip();
  if (grid) { ctx.strokeStyle = K.dust; ctx.globalAlpha *= .5; ctx.lineWidth = 1.4; ctx.beginPath(); for (let lo = -180; lo < 180; lo += 30) { let up = 1; for (let la = -80; la <= 80; la += 8) { const p = pr(lo, la); if (p[2] < 0) { up = 1; continue; } up ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); up = 0; } } for (let la = -60; la <= 60; la += 30) { let up = 1; for (let lo = -180; lo <= 180; lo += 8) { const p = pr(lo, la); if (p[2] < 0) { up = 1; continue; } up ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); up = 0; } } ctx.stroke(); ctx.globalAlpha /= .5; }
  ctx.beginPath(); for (const R of LAND.globe) { let vis = 0; const q = []; for (let i = 0; i < R.length; i += 2) { const p = pr(R[i], R[i + 1]); if (p[2] > 0) vis++; else { const dx = p[0] - cx, dy = p[1] - cy, m = r * 1.02 / (Math.hypot(dx, dy) || 1); p[0] = cx + dx * m; p[1] = cy + dy * m; } q.push(p); } if (!vis) continue; trace(q); ctx.closePath(); }
  ctx.fillStyle = land; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r / 190); ctx.stroke(); if (h) { ctx.clip(); hatch(cx - r, cy - r, 2 * r, 2 * r, { g: Math.max(8, r / 42), a: -.6, al: .3, w: 1.8 }); } ctx.restore(); ctx.restore();
  scr(arc(cx, cy, r, r, 0, TAU, 120), { c, w: 5, a, j: .7 }); return pr;
}
/** points of a small circle (a sound front) of angular radius deg round lon, lat on the globe pr; draw it with onGlobe */
export function front(pr, lon, lat, deg, { c = K.bone, w = 3.5, a = 1 } = {}) {
  const la = lat * D, lo = lon * D, d = deg * D; let up = 1; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 120; i++) { const b = i / 120 * TAU, p = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b)), l = lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(p)), q = pr(l / D, p / D); if (q[2] < 0 || i % 12 === 11) { up = 1; continue; } up ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); up = 0; }
  ctx.stroke(); ctx.restore();
}
/** flat map. reg: bengal(82-97E 15-29N) mayotte(40-52E 18-8S) guinea(12W-22E 12S-14N) greenland(85W-5E 54-84N) indian(35-135E 40S-30N) world. ppd = px per degree. returns pr(lon,lat)->[x,y] */
export function map(reg, lon, lat, ppd, { land = K.ash, c = K.bone, cx = 960, cy = 480, w = 3, h = true, a = 1 } = {}) {
  const k = Math.cos(lat * D), pr = (lo, la) => [cx + (lo - lon) * ppd * k, cy - (la - lat) * ppd]; ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  ctx.beginPath(); for (const R of LAND.reg[reg]) { const q = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < R.length; i += 2) { const p = pr(R[i], R[i + 1]); q.push(p); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (x1 < -60 || x0 > W + 60 || y1 < -60 || y0 > H + 60) continue; trace(q); ctx.closePath(); }
  ctx.strokeStyle = K.dust; ctx.lineWidth = 16; ctx.globalAlpha *= .3; ctx.stroke(); ctx.globalAlpha /= .3; ctx.fillStyle = land; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); if (h) { ctx.clip(); hatch(-60, -60, W + 120, H + 120, { g: 15, a: -.6, al: .22 }); } ctx.restore(); return pr;
}

// ---------- words, people, things ----------
/** handwritten-scale serif label. al align, p 0-1 fade + small rise */
export function label(s, x, y, { sz = 42, c = K.bone, al = 'center', p = 1, a = 1, font = 'Caladea', plate = true } = {}) {
  if (p <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha *= a * clamp(p); ctx.font = `${font === 'Inter' ? 900 : 700} ${sz}px ${font}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; y += 14 * (1 - eo(clamp(p)));
  if (plate) { const w = ctx.measureText(s).width, x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; ctx.fillStyle = 'rgba(12,8,6,.62)'; ctx.beginPath(); ctx.roundRect(x0 - sz * .35, y - sz * .68, w + sz * .7, sz * 1.3, 8); ctx.fill(); }
  ctx.fillStyle = c; ctx.fillText(s, x, y); ctx.restore();
}
/** huge scratched word or number (Inter), outline + hatch */
export function big(s, x, y, sz, { c = K.bone, a = 1, p = 1 } = {}) { ctx.save(); ctx.globalAlpha *= a; ctx.font = `900 ${sz}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = K.deep; ctx.strokeStyle = K.deep; ctx.lineWidth = sz * .12; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.globalAlpha *= clamp(p); ctx.fillStyle = c; ctx.fillText(s, x, y); ctx.restore(); }
/** faceless figure standing at foot point x, y, height h. o: back (seen from behind, default), arm 'lantern'|'write'|'point'|'up'|null, dir 1/-1, hat 'cap'|'topi'|'none', c line, lit colour of rim light or null */
export function fig(x, y, h, { arm = null, dir = 1, hat = 'none', c = K.bone, f = K.deep, rim = null, t = now, w = Math.max(2, h / 70), coat = true } = {}) {
  const u = h / 100; ctx.save(); ctx.translate(x, y); ctx.scale(dir * u, u); const S = (p, o = {}) => shape(p, { f, c, w: w / u, j: .5 / u, ...o }), sw = Math.sin(t * 1.3) * .5;
  S([[-9, 0], [-8, -42], [0, -46], [8, -42], [9, 0], [2.5, 0], [1, -34], [-1, -34], [-2.5, 0]]);
  S([[-13 + sw, coat ? -26 : -40], [-13, -70], [-8, -79], [8, -79], [13, -70], [13 + sw, coat ? -26 : -40]], { h: { g: 5, a: 1.3, al: .3, w: 1 } });
  const A = (p) => { scr(p, { c, w: 7 + w / u, j: 0 }); scr(p, { c: f, w: 7 - w / u, j: 0 }); };
  if (arm === 'lantern') { A([[11, -73], [19, -60], [25, -52]]); scr([[25, -52], [25, -45]], { c, w: w / u }); S([[21, -45], [29, -45], [30, -33], [20, -33]], { f: K.pulse }); }
  else if (arm === 'write') { A([[-10, -73], [-15, -58], [4, -54]]); A([[11, -73], [17, -59], [10 + Math.sin(t * 9) * 1.2, -54]]); S([[0, -50], [18, -55], [20, -51], [2, -46]], { f: K.bone }); }
  else if (arm === 'point') A([[11, -73], [24, -74], [37, -77]]);
  else if (arm === 'up') { A([[11, -73], [20, -84], [13, -92]]); A([[-11, -73], [-20, -84], [-13, -92]]); }
  else { A([[12, -73], [15, -56], [13, -42]]); A([[-12, -73], [-15, -56], [-13, -42]]); }
  S(arc(0, -88, 7.6, 8.6, 0, TAU, 18).slice(0, 18)); if (hat === 'cap') S([[-8.4, -91], [-8, -98], [8, -98], [8.4, -91], [11, -89.5], [-8.4, -90]]); if (hat === 'topi') S([[-13, -90], [-8, -93], [-6, -100], [6, -100], [8, -93], [13, -90]]);
  if (rim) { ctx.globalAlpha = .9; scr([[13.5, -68], [13.5, -28]], { c: rim, w: 1.6, j: 0 }); scr(arc(0, -88, 8.4, 9.4, -.9, .9, 8), { c: rim, w: 1.6, j: 0 }); } ctx.restore();
}
/** boat by its keel point, s = length px. kind 'steamer' | 'ship' (modern research ship) | 'boat' */
export function boat(x, y, s, { kind = 'steamer', t = now, dir = 1, c = K.bone } = {}) {
  const u = s / 100; ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2) * u); ctx.rotate(Math.sin(t * .9) * .012); ctx.scale(dir * u, u); const S = (p, o = {}) => shape(p, { f: K.smoke, c, w: Math.max(2, s / 180) / u, j: .3, ...o });
  if (kind === 'boat') S([[-50, -9], [-34, 0], [34, 0], [50, -9], [30, -5], [-30, -5]]);
  if (kind === 'steamer') { S([[-6, -21], [-6, -46], [3, -46], [3, -21]], { f: K.ash }); for (const [a, b, d, e] of [[-40, -21, 32, -14], [-34, -28, 26, -22]]) S([[a, b], [d, b], [d, e], [a, e]]); for (let i = -34; i < 30; i += 8) scr([[i, -21], [i, -14]], { c, w: 1.4 / 1, j: 0 }); S([[-50, -14], [-44, 0], [42, 0], [52, -15]], { h: { g: 4, a: 0, al: .35, w: .8 } }); S(arc(-8, -4, 11, 11, Math.PI, TAU, 14), { f: K.ash }); }
  if (kind === 'ship') { S([[-20, -12], [-20, -32], [6, -32], [12, -24], [14, -12]]); S([[-12, -32], [-12, -39], [0, -39], [4, -32]]); scr([[-6, -39], [-6, -52]], { c, w: 1.4, j: 0 }); scr([[-46, -12], [-46, -34], [-34, -40]], { c, w: 1.8, j: 0 }); S([[-50, -13], [-46, 0], [40, 0], [54, -18], [30, -12]], { h: { g: 4, a: 0, al: .35, w: .8 } }); }
  ctx.restore();
}
/** a sheet of paper, centre x, y; n lines of unreadable scribble, p 0-1 written */
export function sheet(x, y, w, h, { rot = 0, n = 6, p = 1, f = '#D9CBB0', ink = K.smoke, s = 1 } = {}) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], { f, c: K.bone, w: 3 }); for (let i = 0; i < n; i++) { const k = clamp(p * n - i); if (k <= 0) break; const yy = -h / 2 + h * (i + 1) / (n + 1), L = w * (.6 + .2 * rnd(i + s)); scr(curve((u) => yy + Math.sin(u * .5 + i) * h * .012 * (1 + rnd(Math.floor(u / 9) + i)), -w * .4, -w * .4 + L, 4), { c: ink, w: Math.max(1.5, h / 90), p: k, j: .4 }); } ctx.restore(); }
/** steam/smoke column scratched from x, y upward */
export function smoke(x, y, t, { n = 9, s = 30, up = 160, dx = 60, c = K.bone, a = .5, sp = .3 } = {}) { for (let i = 0; i < n; i++) { const k = ((i / n) + t * sp) % 1, r = s * (.35 + 1.3 * k); scr(arc(x + dx * k + Math.sin(i * 5 + t) * s * .3, y - up * k, r, r * .8, i, i + 4.4, 14), { c, w: 3, a: a * Math.sin(Math.PI * Math.min(1, k + .08)), j: 1 }); } }
