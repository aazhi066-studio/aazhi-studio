// v71 look: SHATTERED ICE. Everything is built from flat triangular shards that catch light; one hot signal colour.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
export const N = '#0E1838', D = '#1B3566', B = '#2F7FA3', M = '#8FD6DC', I = '#E6F7F6', PCH = '#FFB88C', R = '#FF5530', GO = '#FFC94A', BN = '#F6ECDC', BN2 = '#A9969C', ROCK = '#33415F';
const hx = (c) => c.length === 4 ? hx('#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]) : [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const cache = {}; const h3 = (c) => cache[c] || (cache[c] = hx(c));
export function mix(a, b, t, k = 0) { const p = h3(a), q = h3(b); const f = (i) => clamp(Math.round(lerp(p[i], q[i], clamp(t)) * (1 + k)), 0, 255); return `rgb(${f(0)},${f(1)},${f(2)})`; }
export function at(x, y, r, s, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); fn(); ctx.restore(); }
export function path(p) { ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); }
export function flat(p, c, st, lw = 4) { path(p); if (c) { ctx.fillStyle = c; ctx.fill(); } if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } }
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const oval = (x, y, a, b = a, n = 18, rough = 0, sd = 0) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, k = 1 + rough * (rnd(i * 3.7 + sd) - .5); return [x + Math.cos(q) * a * k, y + Math.sin(q) * b * k]; });
let T0 = 0; export const setT = (t) => { T0 = t; };
/** fill polygon p with shards. col(u,v,rand) or [top,bottom] colours; g = shard size, j = light jitter */
export function ice(p, col, g = 90, j = .2, sd = 1, sh = .05) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const nx = Math.max(1, Math.ceil((x1 - x0) / g)), ny = Math.max(1, Math.ceil((y1 - y0) / g)), gx = (x1 - x0) / nx, gy = (y1 - y0) / ny;
  const V = (i, k) => [x0 + i * gx + (i > 0 && i < nx ? (rnd(i * 7.1 + k * 13.3 + sd) - .5) * gx * .8 : 0), y0 + k * gy + (k > 0 && k < ny ? (rnd(i * 5.3 + k * 9.7 + sd + 50) - .5) * gy * .8 : 0)];
  ctx.save(); path(p); ctx.clip(); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, g * .015);
  for (let k = 0; k < ny; k++) for (let i = 0; i < nx; i++) { const a = V(i, k), b = V(i + 1, k), c = V(i + 1, k + 1), d = V(i, k + 1), q = rnd(i + k * 31 + sd) > .5;
    for (const [m, tr] of (q ? [[0, [a, b, c]], [1, [a, c, d]]] : [[0, [a, b, d]], [1, [b, c, d]]])) { const r = rnd(i * 17.3 + k * 41.9 + m * 5.7 + sd), u = (tr[0][0] + tr[1][0] + tr[2][0]) / 3, v = (tr[0][1] + tr[1][1] + tr[2][1]) / 3, lg = (m ? -.5 : .5) * j + (r - .5) * j + sh * Math.sin(T0 * 2.4 + r * 40);
      const c0 = typeof col === 'function' ? col(u, v, r, lg) : mix(col[0], col[1], (v - y0) / (y1 - y0), lg); path(tr); ctx.fillStyle = c0; ctx.fill(); ctx.strokeStyle = c0; ctx.stroke(); } }
  ctx.restore();
}
export function sky(a, b, g = 230, sd = 3) { ice(rect(-300, -300, W + 600, H + 600), [a, b], g, .12, sd, .03); }
/** mountain: lit left faces, shaded right faces, snow above */
export function peak(x, y, w, h, o = {}) { const sd = o.sd || 1, base = y, a = o.lit || I, b = o.sh || D, n = 5, L = [], Rr = [];
  for (let i = 1; i < n; i++) { const u = i / n; L.push([x - w / 2 * u + (rnd(i + sd) - .5) * w * .1, base - h * (1 - u)]); Rr.unshift([x + w / 2 * u + (rnd(i + sd + 9) - .5) * w * .1, base - h * (1 - u)]); }
  const top = [x, base - h], ridge = [top]; for (let i = 1; i <= n; i++) ridge.push([x + (rnd(i * 2 + sd) - .5) * w * .14, base - h * (1 - i / n)]);
  const cl = (c) => (u, v, r, lg) => mix(c, o.foot || ROCK, clamp((v - base + h * .55) / (h * .7)) * (.55 + .5 * r), lg);
  ice([top, ...L, [x - w / 2, base], ridge[n]].slice(0, n + 1).concat([ridge[n]], ridge.slice(1, n).reverse()), cl(a), o.g || w * .12, .16, sd);
  ice([top, ...ridge.slice(1), [x + w / 2, base], ...Rr], cl(b), o.g || w * .12, .2, sd + 4); }
export function range(y, o = {}) { const k = o.n || 5; for (let i = 0; i < k; i++) { const q = rnd(i * 3.3 + (o.sd || 0)); peak((i + .5) * (W + 500) / k - 250 + (o.dx || 0), y, (o.w || 620) * (.8 + .4 * q), (o.h || 520) * (.65 + .5 * q), { ...o, sd: i * 5 + (o.sd || 0) }); } }
export const SK = [[-88, -40], [-70, -104], [-24, -136], [34, -134], [76, -100], [90, -40], [78, 14], [56, 34], [52, 92], [24, 108], [-24, 108], [-52, 92], [-56, 34], [-78, 14]];
export function skull(x, y, s, o = {}) { at(x, y, o.r || 0, s, () => { const a = o.a || BN, b = o.b || BN2;
  ice(SK, (u, v, r, lg) => mix(a, b, clamp(.15 + (u + 60) / 210 + (v > 30 ? .15 : 0)), lg), o.g || 46, .13, o.sd || 1, .02); const e = o.eye || N;
  flat([[-60, -22], [-40, -44], [-14, -30], [-12, 0], [-32, 14], [-58, 4]], e); flat([[60, -22], [40, -44], [14, -30], [12, 0], [32, 14], [58, 4]], e); flat([[0, 12], [14, 44], [0, 38], [-14, 44]], e);
  ctx.strokeStyle = e; ctx.lineWidth = 5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 17, 66); ctx.lineTo(i * 17, 96); ctx.stroke(); }
  if (o.crack) crack([[8, -140], [-6, -112], [16, -92], [-2, -70], [20, -50]], o.crack, 9); }); }
export function crack(p, k, w = 8, c = R) { const n = (p.length - 1) * clamp(k); ctx.beginPath(); ctx.moveTo(...p[0]); for (let i = 1; i <= Math.ceil(n); i++) { const u = clamp(n - i + 1), a = p[i - 1], b = p[i]; ctx.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); } ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.lineCap = 'round'; if (n > 0) ctx.stroke(); }
export function bone(x, y, s, r, o = {}) { at(x, y, r, s, () => ice([[-90, -12], [-104, -30], [-128, -24], [-126, -2], [-138, 14], [-116, 32], [-94, 16], [90, 12], [104, 30], [128, 24], [126, 2], [138, -14], [116, -32], [94, -14]], [o.a || BN, o.b || BN2], 44, .14, o.sd || 2, .02)); }
export function hail(x, y, s, r, sd = 1) { at(x, y, r, s, () => { ice(oval(0, 0, 60, 60, 9, .28, sd), (u, v, q, lg) => mix('#FFFFFF', B, clamp(.35 + (u + v) / 150), lg), 38, .2, sd); }); }
/** person: feet at 0,0, about 420 tall, built of shards. o.back = pack; o.stick, o.par (parasol), o.hat */
export function man(x, y, s, o = {}) { at(x, y, o.r || 0, s, () => { ctx.scale(o.flip ? -1 : 1, 1); const c = o.c || R, c2 = o.c2 || '#8E2438', leg = o.leg || N, w = o.walk != null ? Math.sin(o.walk * 6) * 38 : 16;
  const sk = o.skin || '#B97B5C'; for (const q of [-w, w]) ice([[-20, -180], [24, -180], [q + 20, -10], [q + 44, 0], [q - 16, 0], [q - 12, -30]], [leg, o.leg2 || D], 60, .16, 3 + q * 0);
  if (o.pack) ice([[-96, -350], [-36, -360], [-30, -190], [-90, -180]], ['#6A7F9C', '#2B3B5E'], 50, .2, 8);
  ice(o.robe ? [[-48, -340], [46, -340], [92, -60], [-92, -60]] : [[-54, -342], [50, -342], [62, -160], [-62, -160]], [c, c2], 54, .2, o.sd || 5);
  const A = o.arm || [70, -230]; ice([[26, -330], [54, -322], [A[0] + 12, A[1] + 6], [A[0] - 14, A[1] + 14]], [c, c2], 44, .2, 9); flat(oval(A[0], A[1] + 10, 15, 15, 7), sk);
  if (o.stick) { ctx.strokeStyle = '#6B4630'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(A[0] + 4, A[1] - 90); ctx.lineTo(A[0] + 34, 0); ctx.stroke(); }
  ice([[-34, -400], [-14, -430], [22, -430], [38, -398], [30, -356], [6, -342], [-24, -352]], [sk, mix(sk, N, .35).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, a, b, d) => '#' + [a, b, d].map((z) => (+z).toString(16).padStart(2, '0')).join(''))], 40, .1, 6, 0);
  if (o.hat === 'range') ice([[-74, -404], [-38, -418], [-28, -462], [30, -462], [40, -418], [76, -404], [40, -396], [-40, -396]], ['#7A8B62', '#3E4C3E'], 40, .15, 3); else ice([[-40, -392], [-34, -436], [0, -456], [34, -436], [42, -392], [14, -412], [-16, -412]], [o.cap || GO, o.cap2 || '#B8702C'], 36, .2, 4);
  if (o.par) { ctx.strokeStyle = '#6B4630'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(A[0], A[1] + 10); ctx.lineTo(A[0] + 6, -590); ctx.stroke(); at(A[0] + 6, -590, o.parR || 0, 1, () => ice([[-150, 10], [-96, -62], [0, -96], [96, -62], [150, 10], [100, -6], [50, 12], [0, -6], [-50, 12], [-100, -6]], [GO, '#D9682F'], 60, .22, 7)); } }); }
export function lake(x, y, a, b, o = {}) { const p = oval(x, y, a, b, 22, .1, o.sd || 5); flat(oval(x, y, a * 1.1, b * 1.12, 22, .1, o.sd || 5), o.shore || I); ice(p, (u, v, r, lg) => { const d = Math.hypot((u - x) / a, (v - y) / b); return mix(o.deep || '#0C2A55', o.edge || '#3FA9BE', clamp(d * d * 1.05), lg); }, o.g || a * .24, .16, o.sd || 5, .09); return p; }
export function snow(t, n = 60, v = 260, dx = -90, c = '#FFFFFF', s = 7) { for (let i = 0; i < n; i++) { const k = .5 + rnd(i * 2.1), y = (rnd(i) * 2100 + t * v * k) % 2100 - 90, x = ((rnd(i + 70) * 1300 + t * dx * k) % 1300 + 1300) % 1300 - 110; flat([[x, y - s * k], [x + s * k, y], [x, y + s * k], [x - s * k, y]], c); } }
export function label(s, x, y, size, t, t0, o = {}) { const p = seg(t, t0, t0 + .2); if (p <= 0) return; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width / 2 + size * .42, h = size * .72; at(x, y, o.r || 0, lerp(.6, 1, eob(p)), () => {
  const c = o.hot ? R : o.lite ? I : N, q = h * .42; ice([[-w - q, -h * .2], [-w + q, -h], [w + q * .4, -h * .92], [w + q, h * .3], [w - q, h], [-w - q * .4, h * .9]], [c, c], size * 1.6, o.lite ? .05 : .22, s.length, .02); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.lite ? N : '#fff'; ctx.fillText(s, 0, size * .05); }); }
