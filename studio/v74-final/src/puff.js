// v74 look: BLOW-UP. Whatever is FAKE is a glossy, puffy, wobbling vinyl balloon. Whatever is REAL is flat cut paper with hard edges.
import { ctx, W, H, clamp, lerp, eo, eob, rnd, TAU } from './core/lib.js';
export const SK = '#FFD25E', SK2 = '#FFF0BE', TO = '#F2452F', OL = '#7D9A35', OLD = '#3D521A', MI = '#8FD8C4', INK = '#1B1A2E', IN2 = '#34335A', PK = '#FF8FA3', WH = '#FFF9EA', BLU = '#2F6FDE', GR = '#C8D96B';
export function at(x, y, r, s, fn, sy = s) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, sy); fn(); ctx.restore(); }
export function poly(p) { const q = new Path2D(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); return q; }
export function blob(p) { const q = new Path2D(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) q.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); q.closePath(); return q; }
export function circ(x, y, r, r2 = r) { const q = new Path2D(); q.ellipse(x, y, Math.max(.1, r), Math.max(.1, r2), 0, 0, TAU); return q; }
export const box = (x, y, w, h, r = 0) => { const q = new Path2D(); q.roundRect(x, y, w, h, r); return q; };
export function fill(q, c) { ctx.fillStyle = c; ctx.fill(q); }
export function strk(q, c, w, cap = 'round') { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = cap; ctx.stroke(q); }
export function ln(p, c, w, cap = 'round') { const q = new Path2D(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); strk(q, c, w, cap); }
export function bg(a, b = a, y0 = 0, y1 = H) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200); }
/** flat sun rays behind a subject */
export function rays(x, y, c, t, n = 14) { ctx.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * .12, b = a + TAU / n / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 2200, y + Math.sin(a) * 2200); ctx.lineTo(x + Math.cos(b) * 2200, y + Math.sin(b) * 2200); ctx.fill(); } }
/** inflated vinyl: base colour + soft inner shadow lower right + soft light upper left. d = depth in local px */
export function puff(q, c, d = 40, o = {}) {
  const m = ctx.getTransform(), s = Math.hypot(m.a, m.b), D = d * s;
  fill(q, c); ctx.save(); ctx.clip(q);
  const inv = new Path2D(); inv.rect(-9000, -9000, 18000, 18000); inv.addPath(q);
  ctx.fillStyle = '#000'; ctx.shadowColor = o.sh || 'rgba(20,18,46,.62)'; ctx.shadowBlur = D * 1.25; ctx.shadowOffsetX = -D * .4; ctx.shadowOffsetY = -D * .55; ctx.fill(inv, 'evenodd');
  ctx.shadowColor = 'rgba(255,255,240,.6)'; ctx.shadowBlur = D * .7; ctx.shadowOffsetX = D * .22; ctx.shadowOffsetY = D * .32; ctx.fill(inv, 'evenodd');
  ctx.restore(); if (o.line !== 0) strk(q, o.line || INK, o.w || 7);
}
export const gloss = (p, w = 16, a = .85) => { ctx.globalAlpha = a; ln(p, '#FFFFFF', w); ctx.globalAlpha = 1; };
export function star(x, y, r, c = WH, rot = 0) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10 + rot, k = i % 2 ? r * .42 : r; p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } fill(poly(p), c); }
/** the air valve, the tell-tale of everything fake */
export function valve(x, y, s, r = 0, open = 0) { at(x, y, r, s, () => { puff(box(-26, -10, 52, 40, 10), OLD, 12); puff(box(-19, -46, 38, 42, 9), TO, 12); if (!open) puff(box(-27, -72, 54, 32, 12), TO, 12); else fill(circ(0, -46, 15, 6), INK); }); }
/** blow-up tank, side view, about 760 wide, origin on the ground in the middle. air 0..1 */
export function tank(t, o = {}) {
  const air = o.air ?? 1, w = o.w ?? 1, j = (i, a = 5) => a * w * Math.sin(t * 5.3 + i * 1.7), g = o.c || OL, sag = 1 - air, F = (x, y, i = 0) => [x * (1 + .1 * sag) + j(i, 3), y * (1 - .78 * sag) + sag * 26 * Math.sin(x / 60 + i) + j(i + 4, 3)];
  const gun = sag * .3 + (o.gun || 0) + .012 * w * Math.sin(t * 6);
  ctx.save(); const [gx, gy] = F(120, -318); ctx.translate(gx, gy); ctx.rotate(gun); puff(blob([[-30, -34], [150, -32], [320, -26], [345, -34], [372, -30], [376, 26], [345, 32], [320, 24], [150, 28], [-30, 32]]), g, 26); gloss([[40, -13], [250, -12]], 9); ctx.restore();
  puff(blob([F(-190, -245, 1), F(-200, -330, 2), F(-140, -408, 3), F(-10, -424, 4), F(110, -404, 5), F(168, -330, 6), F(160, -245, 7)]), g, 62); const h = F(-35, -412);
  puff(blob([[h[0] - 85, h[1] + 14], [h[0] - 80, h[1] - 38], [h[0], h[1] - 50], [h[0] + 80, h[1] - 38], [h[0] + 85, h[1] + 14]]), g, 24);
  if (air > .5) gloss([F(-140, -345), F(-110, -376), F(-70, -388)], 17);
  puff(blob([F(-385, -120, 1), F(-392, -205, 2), F(-330, -262, 3), F(-60, -266, 4), F(230, -262, 5), F(330, -222, 6), F(396, -150, 7), F(370, -105, 8)]), g, 58);
  if (air > .5) gloss([F(-322, -220), F(-200, -236), F(-120, -238)], 15); const st = F(-60, -190); star(st[0], st[1], 50 * (1 - .4 * sag), WH, sag * .5);
  puff(blob([F(-400, -60, 1), F(-385, -140, 2), F(-290, -156, 3), F(0, -150, 4), F(290, -156, 5), F(392, -140, 6), F(402, -60, 7), F(330, 0, 8), F(0, 0, 9), F(-330, 0, 10)]), OLD, 40);
  for (let i = 0; i < 6; i++) { const p = F(-275 + i * 110, -72, i); puff(circ(p[0], p[1], 50, 50 * (1 - .7 * sag)), g, 26, { w: 6 }); if (air > .6) gloss([[p[0] - 22, p[1] - 18], [p[0] - 10, p[1] - 27]], 9); }
  if (o.valve !== 0) { const v = F(-378, -190); valve(v[0], v[1], .8, -1.2, o.open); }
}
/** blow-up tank from above, about 300 x 460, gun up */
export function tankTop(t, o = {}) { const g = o.c || OL, j = 3 * Math.sin(t * 5 + (o.i || 0)); puff(box(-150, -200, 80, 400, 40), OLD, 26); puff(box(70, -200, 80, 400, 40), OLD, 26); puff(blob([[-104, -205], [0, -232 + j], [104, -205], [112, 0], [104, 205], [0, 222], [-104, 205], [-112, 0]]), g, 40); puff(box(-22, -420, 44, 340, 22), g, 18); puff(circ(0, -10, 96 + j, 104), g, 44); star(0, -4, 48); gloss([[-62, -40], [-44, -70], [-20, -84]], 13); }
/** flat paper soldier facing the viewer / away. arms: 'up' lift, 'down', 'out', 'hold'. origin at the feet, about 420 high */
export function man(o = {}) {
  const c = o.c || INK, c2 = o.c2 || IN2, st = o.step || 0; ln([[-26, -190], [-34 - 16 * st, -8]], c, 46, 'butt'); ln([[26, -190], [34 + 16 * st, -8]], c, 46, 'butt'); fill(poly([[-66 - 16 * st, 0], [-10 - 16 * st, 0], [-12 - 16 * st, -28], [-56 - 16 * st, -28]]), c); fill(poly([[66 + 16 * st, 0], [10 + 16 * st, 0], [12 + 16 * st, -28], [56 + 16 * st, -28]]), c);
  fill(poly([[-62, -345], [62, -345], [54, -175], [-54, -175]]), c2); fill(poly([[0, -345], [62, -345], [54, -175], [0, -175]]), c); fill(poly([[-57, -222], [57, -222], [56, -200], [-56, -200]]), SK2);
  const A = { up: [[-56, -328], [-94, -400], [-84, -505]], down: [[-58, -325], [-88, -245], [-70, -175]], out: [[-58, -325], [-135, -300], [-200, -335]], hold: [[-58, -325], [-92, -248], [-14, -258]] }[o.arms || 'down'], B = { up: A, down: A, out: A, hold: A, point: [[-58, -325], [-104, -400], [-30, -500]], halt: [[-58, -325], [-120, -330], [-126, -430]] }[o.arm2 || o.arms || 'down'];
  ln(A, c2, 34, 'butt'); ln(B.map(([x, y]) => [-x, y]), c, 34, 'butt'); fill(circ(A[2][0], A[2][1], 21), '#E9A77E'); fill(circ(-B[2][0], B[2][1], 21), '#E9A77E');
  fill(box(-17, -372, 34, 36), '#C9835C'); fill(box(-38, -432, 76, 72, 26), '#E9A77E'); if (o.cap) { fill(blob([[-58, -418], [-62, -470], [0, -486], [62, -466], [52, -420], [0, -430]]), o.cap); } else { fill(poly([[-58, -410], [-52, -452], [-28, -478], [28, -478], [52, -452], [58, -410]]), c2); fill(poly([[0, -478], [28, -478], [52, -452], [58, -410], [0, -410]]), c); }
}
/** flat paper cyclist from the side, heading right, wheels on y = 0 */
export function bike(t, o = {}) {
  const c = o.c || BLU, a = t * (o.sp ?? 7), wh = (x) => { strk(circ(x, -82, 78), INK, 13); for (let i = 0; i < 5; i++) ln([[x + 72 * Math.cos(a + i * TAU / 10), -82 + 72 * Math.sin(a + i * TAU / 10)], [x - 72 * Math.cos(a + i * TAU / 10), -82 - 72 * Math.sin(a + i * TAU / 10)]], INK, 3); };
  wh(-135); wh(135); ln([[-135, -82], [-55, -205], [90, -205], [5, -82], [-135, -82]], TO, 13); ln([[-55, -205], [5, -82]], TO, 13); ln([[135, -82], [82, -250], [120, -268]], INK, 12); ln([[-90, -222], [-30, -222]], INK, 20);
  const leg = (k, col) => { const f = [5 + 38 * Math.cos(a * .7 + k), -82 + 38 * Math.sin(a * .7 + k)], kx = (f[0] - 55) / 2 + 62, ky = (f[1] - 235) / 2 - 26; ln([[-55, -240], [kx, ky], f], col, 34); fill(box(f[0] - 16, f[1] - 4, 56, 20, 6), INK); };
  leg(Math.PI, IN2); fill(poly([[-90, -235], [-22, -230], [48, -385], [-10, -425]]), c); leg(0, '#4A4870'); ln([[14, -385], [60, -300], [116, -272]], c, 30); fill(circ(118, -272, 17), '#E9A77E');
  at(34, -455, o.head || 0, 1, () => { fill(box(-34, -40, 72, 80, 28), '#E9A77E'); fill(poly([[36, -6], [54, 8], [36, 16]]), '#E9A77E'); fill(blob([[-50, -24], [-46, -66], [16, -76], [62, -44], [58, -22], [0, -28]]), o.cap || INK); });
}
/** paper tree and hills, flat */
export function poplar(x, y, s, c) { at(x, y, 0, s, () => { fill(box(-9, -60, 18, 70), INK); fill(blob([[0, -470], [52, -300], [58, -120], [0, -36], [-58, -120], [-52, -300]]), c); }); }
export function hill(y, a, c, k = 0) { const p = [[-400, H + 300]]; for (let x = -400; x <= 1500; x += 60) p.push([x, y + a * Math.sin(x / 260 + k)]); p.push([1500, H + 300]); fill(poly(p), c); }
/** label: flat paper strip (real info) */
export function tag(s, y, size, t, t0, o = {}) { if (t < t0) return; const p = eob(clamp((t - t0) / .22)); at(540, y, o.rot ?? -.025, 1, () => { ctx.scale(p, 1); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(s).width + size * .7; fill(box(-w / 2 + 10, -size * .72 + 12, w, size * 1.44), 'rgba(27,26,46,.35)'); fill(box(-w / 2, -size * .72, w, size * 1.44), o.bg || INK); ctx.fillStyle = o.c || WH; ctx.fillText(s, 0, size * .04); }); }
