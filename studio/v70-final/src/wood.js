// v70 look: 1890s PARIS WOODCUT. Two inks (black on cream), heavy black masses, tapered gouge marks that boil at 5 fps, and ONE gold rectangle = the missing painting.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
export const K = '#15110E', P = '#F0E6CF', G = '#EBA91F', G2 = '#FFD467';
let B = 0; export const boil = (t) => { B = ((Math.floor(t * 5) % 3) + 3) % 3; };
export const R0 = [350, 445, 380, 550]; // the painting's home on screen: every match cut returns here
const jit = (x, y, k) => (rnd(Math.round(x) * .37 + Math.round(y) * 1.13 + k * 17 + B * 5.1) - .5);
export function at(x, y, r, s, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); fn(); ctx.restore(); }
export function rough(pts, fill, amp = 5, close = true, stroke, lw) { // knife-cut polygon
  ctx.beginPath(); const n = pts.length;
  for (let i = 0; i < (close ? n : n - 1); i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], d = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.min(40, Math.round(d / 34)));
    for (let j = 0; j < m; j++) { const u = j / m, x = lerp(ax, bx, u), y = lerp(ay, by, u); ctx[i + j ? 'lineTo' : 'moveTo'](x + jit(x, y, 1) * amp, y + jit(x, y, 2) * amp); } }
  if (close) ctx.closePath(); else ctx.lineTo(...pts[n - 1]);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 6; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); }
}
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const oval = (x, y, a, b = a, n = 26, r = 0) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, c = Math.cos(q) * a, s = Math.sin(q) * b; return [x + c * Math.cos(r) - s * Math.sin(r), y + c * Math.sin(r) + s * Math.cos(r)]; });
export function gouge(x, y, len, a, w, col = P) { // tapered V-tool cut
  const c = Math.cos(a), s = Math.sin(a), k = w / 2 * (1 + jit(x, y, 3) * .5), ex = x + c * len, ey = y + s * len, mx = x + c * len * .42, my = y + s * len * .42;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx - s * k * 2, my + c * k * 2, ex, ey); ctx.quadraticCurveTo(mx + s * k * 2, my - c * k * 2, x, y); ctx.fillStyle = col; ctx.fill();
}
export function cuts(x, y, w, h, a, gap, len, th, col = P, dens = 1, sd = 0) { // field of cuts
  for (let j = 0, r = 0; j < h; j += gap, r++) for (let i = -(r % 2) * len * .6; i < w; i += len * 1.25) { const q = rnd(r * 7.7 + i * .31 + sd); if (q > dens) continue; gouge(x + i + q * 20, y + j + jit(i, j, 4) * 5, len * (.6 + .5 * q), a + jit(i, j, 5) * .08, th * (.6 + .6 * q), col); }
}
export function bg(c) { ctx.fillStyle = c; ctx.fillRect(-900, -900, W + 1800, H + 1800); }
export function clip(pts, fn) { ctx.save(); ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.clip(); fn(); ctx.restore(); }
export function gold(x, y, w, h, t = 0, o = {}) { // HER: never drawn, only this light
  rough(rect(x, y, w, h), G, 7); clip(rect(x + 6, y + 6, w - 12, h - 12), () => { const g = h / 17; for (let i = 0; i < 18; i++) gouge(x + w * (.06 + .5 * rnd(i + 3)) + 10 * Math.sin(t * 2 + i), y + 10 + i * g, w * (.25 + .4 * rnd(i)), .04 * Math.sin(i), Math.max(2, h / 70), G2); });
  if (o.frame) { const f = o.frame; rough([[x - f, y - f], [x + w + f, y - f], [x + w + f, y + h + f], [x - f, y + h + f]], null, 6, true, o.fc || K, f * .9); rough(rect(x - f * 1.5, y - f * 1.5, w + f * 3, h + f * 3), null, 5, true, o.fe || P, 5); }
}
export function rays(cx, cy, r0, r1, n, t, col = P, w = 13, sp = .03) { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * sp, q = rnd(i * 3.1), x = Math.cos(a), y = Math.sin(a), k = r0 * (1 + .12 * q) + 14 * Math.sin(t * 3 + i * 2); gouge(cx + x * k, cy + y * k * 1.18, (r1 - r0) * (.45 + .55 * q), Math.atan2(y * 1.18, x), w * (.6 + .8 * q), col); } }
export const HATS = {
  bowler: [[-58, 0], [-44, -8], [-40, -44], [-22, -64], [22, -64], [40, -44], [44, -8], [58, 0], [40, 10], [-40, 10]],
  top: [[-60, 0], [-42, -8], [-46, -112], [46, -112], [42, -8], [60, 0], [40, 10], [-40, 10]],
  boater: [[-66, 0], [-42, -6], [-42, -44], [42, -44], [42, -6], [66, 0], [44, 10], [-44, 10]],
  lady: [[-100, 4], [-60, -26], [-46, -62], [10, -78], [52, -56], [64, -26], [104, 0], [50, 18], [-50, 18]],
  cap: [[-48, 4], [-46, -26], [-10, -44], [34, -36], [46, -8], [78, 4], [40, 12]],
  kepi: [[-42, 4], [-38, -52], [36, -56], [42, -6], [72, 6], [40, 12]],
  beret: [[-46, 4], [-66, -22], [-30, -50], [30, -48], [52, -14], [44, 8]] };
export function head(x, y, s, hat, o = {}) { // seen from behind or as a silhouette; o.face = cream blank oval
  at(x, y, o.r || 0, s, () => { const fl = o.flip ? -1 : 1; ctx.scale(fl, 1); const c = o.c || K, e = o.e || P;
    if (o.body !== false) rough([[-44, 74], [-120, 108], [-150, 200], [-160, 900], [160, 900], [150, 200], [120, 108], [44, 74]], c, 5, true, e, 5);
    rough(oval(0, 40, 40, 50), o.face ? P : c, 3, true, e, 5); rough(HATS[hat], c, 4, true, e, 5);
    if (hat === 'lady') { rough([[40, -50], [96, -120], [130, -110], [120, -70], [62, -34]], c, 5, true, e, 4); gouge(58, -52, 66, -.75, 8, e); }
    else if (hat !== 'beret' && hat !== 'cap') gouge(-38, -14, 76, 0, 7, e);
    if (o.body !== false) for (let i = 0; i < 6; i++) gouge(-128 + i * 14, 130 + i * 5, 120 + 40 * rnd(i), 1.62, 7, e); });
}
export function fig(x, y, s, o = {}) { // standing silhouette, feet at y, about 420 tall
  at(x, y, o.r || 0, s, () => { ctx.scale(o.flip ? -1 : 1, 1); const c = o.c || K, e = o.e || P, w = o.walk != null ? Math.sin(o.walk * 6) * 34 : 14;
    const L = (a) => rough([[-22, -170], [22, -170], [a + 16, -6], [a + 44, 0], [a - 14, 0], [a - 16, -20]], c, 3, true, e, 4); L(-w); L(w);
    rough(o.smock ? [[-50, -330], [50, -330], [78, -110], [-78, -110]] : [[-52, -330], [52, -330], [60, -140], [-60, -140]], o.smock ? P : c, 4, true, o.smock ? K : e, 5);
    if (o.smock) for (let i = 0; i < 5; i++) gouge(-50 + i * 24, -300, 170, 1.5 + i * .03, 6, K); else for (let i = 0; i < 4; i++) gouge(-42 + i * 9, -312 + i * 8, 130, 1.55, 6, e);
    if (o.arm) rough([[34, -322], [o.arm[0], o.arm[1] - 12], [o.arm[0] + 6, o.arm[1] + 14], [30, -280]], o.smock ? P : c, 3, true, o.smock ? K : e, 4); else rough([[36, -326], [58, -318], [66 + w * .3, -190], [44 + w * .3, -186]], o.smock ? P : c, 3, true, o.smock ? K : e, 4);
    head(0, -404, .82, o.hat || 'bowler', { body: false, c, e }); });
}
export function label(s, x, y, size, t, t0, o = {}) { // cut block that stamps in
  const p = seg(t, t0, t0 + .18); if (p <= 0) return; ctx.font = `700 ${size}px Caladea`; ctx.letterSpacing = '2px'; const w = ctx.measureText(s).width;
  at(x, y, o.r || 0, lerp(1.3, 1, eo(p)), () => { rough(rect(-w / 2 - 34, -size * .68, w + 68, size * 1.32), o.hot ? G : o.inv ? P : K, 7, true, o.hot || o.inv ? K : P, 7);
    ctx.font = `700 ${size}px Caladea`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.hot || o.inv ? K : P; ctx.fillText(s, 0, size * .05); }); ctx.letterSpacing = '0px';
}
export function thumb(x, y, s, mir, col, t, o = {}) { // ridge loops leaning left (mir 1) or right (mir -1)
  at(x, y, 0, s, () => { ctx.scale(mir, 1); const pts = oval(0, 0, 150, 205, 40); clip(pts, () => {
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    for (let i = 0; i < 17; i++) { const r = 10 + i * 19; ctx.lineWidth = 9.5; ctx.beginPath(); for (let q = 0; q <= 40; q++) { const u = q / 40, a = Math.PI * (1.12 - 1.3 * u); let px = -34 + Math.cos(a) * r * .78, py = -46 - Math.sin(a) * r * .95; const w = 3 * Math.sin(q * .9 + i * 1.7); ctx[q ? 'lineTo' : 'moveTo'](px + w * .5, py + w); }
      ctx.quadraticCurveTo(30 + r * .5, 60 + r * .3, 130 - r * .1, 215 + i * 3); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-160, -20 + i * 21); ctx.quadraticCurveTo(-60 - i * 3, 10 + i * 22, 90 - i * 14, 225 + i * 3); ctx.lineWidth = 8; ctx.stroke(); } });
    if (o.ring) rough(pts, null, 5, true, o.ring, 7); });
}
export function hooks(x, y, w, h) { for (const [a, b] of [[x + 50, y + 50], [x + w - 50, y + 50], [x + 50, y + h - 50], [x + w - 50, y + h - 50]]) { rough(oval(a, b, 13), K, 3); rough([[a - 5, b], [a - 5, b + 34], [a + 18, b + 34], [a + 18, b + 16]], null, 2, false, K, 9); } }
