// NIGHT OBSERVATORY: engraved cream and amber line work on ink blue, like a sky atlas.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
export const P = { ink: '#0B1737', deep: '#050B1E', mid: '#1A2C5C', hi: '#2C447F', line: '#EFE2C0', dim: '#8E9AC0', amber: '#F0A93B', blue: '#4B93FF', ember: '#FF6A3C', silver: '#CBD8EC', sea: '#3FD0A8', violet: '#A594D8', red: '#E2533F' };
let LAND = null;
export async function loadLand() { LAND = await (await fetch('data/land.json')).json(); }

// ---------- finish: vignette + fine paper grain (cached) ----------
let fin = null;
export function finish(t) {
  if (!fin) {
    fin = new OffscreenCanvas(W + 64, H + 64); const c = fin.getContext('2d'), im = c.createImageData(W + 64, H + 64);
    let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s & 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v > 127 ? 255 : 0; im.data[i + 3] = 4 + (v & 7); } c.putImageData(im, 0, 0);
  }
  ctx.globalAlpha = .5; ctx.drawImage(fin, 0, 0); ctx.globalAlpha = 1;   // still and faint: moving grain cannot be compressed
  const g = ctx.createRadialGradient(960, 500, 560, 960, 540, 1180); g.addColorStop(0, 'rgba(3,7,20,0)'); g.addColorStop(1, 'rgba(3,7,20,.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// ---------- line work ----------
export const poly = (pts) => () => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); };
export const rect = (x, y, w, h, r = 0) => () => ctx.roundRect(x, y, w, h, r);
export const disc = (x, y, r, ry = r, rot = 0) => () => ctx.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, TAU);
/** filled shape + engraver's hatching + outline. h = { b:[x,y,w,h], g gap, a angle, c colour, w width, al alpha } */
export function sh(path, fill, { st = P.line, lw = 3, h = null } = {}) {
  ctx.beginPath(); path(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (h) (Array.isArray(h) ? h : [h]).forEach((q) => hatch(path, q));
  if (st && lw) { ctx.beginPath(); path(); ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
export function hatch(path, { b, g = 10, a = -.8, c = P.line, w = 1.6, al = .5 }) {
  ctx.save(); ctx.beginPath(); path(); ctx.clip(); const cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2, R = Math.hypot(b[2], b[3]) / 2 + 4;
  ctx.translate(cx, cy); ctx.rotate(a); ctx.beginPath(); for (let y = -R; y < R; y += g) { ctx.moveTo(-R, y); ctx.lineTo(R, y); }
  ctx.globalAlpha *= al; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
}
export function ln(pts, c = P.line, w = 3, dash = null) {
  ctx.save(); if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
/** a line that draws itself, k 0..1 */
export function grow(pts, k, c, w, dash) { if (k <= 0) return; const n = pts.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; const q = pts.slice(0, i + 1); q.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); ln(q, c, w, dash); }
export function at(x, y, rot, sc, f) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sc !== 1) ctx.scale(sc, sc); f(); ctx.restore(); }
export function alpha(a, f) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); }
export function glow(x, y, r, c, a = .6) { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
export function mix(a, b, k) { const p = (s, i) => parseInt(s.slice(i, i + 2), 16); return '#' + [1, 3, 5].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(k))).toString(16).padStart(2, '0')).join(''); }
// ---------- type ----------
export function txt(s, x, y, size, c = P.line, { al = 'center', font = 'Caladea', w = 700, sp = 0, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `${w} ${size}px ${font}`; ctx.letterSpacing = sp + 'px'; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = c; ctx.fillText(s, 0, 0); ctx.restore();
}
/** engraved cartouche label; comes in at time `a` of the shot */
export function label(s, x, y, size, lt, a = 0, { c = P.line, acc = P.amber, al = 'center' } = {}) {
  const k = eo(seg(lt, a, a + .45)); if (k <= 0) return; const sp = size * .06;
  ctx.save(); ctx.font = `700 ${size}px Caladea`; ctx.letterSpacing = sp + 'px'; const w = ctx.measureText(s).width + size * .9, h = size * 1.45, x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
  ctx.globalAlpha *= k; ctx.beginPath(); ctx.rect(x0 - 8, y - h, w * k + 16, h * 2); ctx.clip();
  ctx.fillStyle = 'rgba(5,11,30,.84)'; ctx.fillRect(x0, y - h / 2, w, h); ln([[x0, y - h / 2], [x0 + w, y - h / 2]], acc, 3); ln([[x0, y + h / 2], [x0 + w, y + h / 2]], acc, 3);
  txt(s, x0 + w / 2 + sp / 2, y + size * .04, size, c, { sp }); ctx.restore();
}
/** chapter heading, top left */
export function chapter(n, s, lt, acc = P.amber) {
  const k = eo(seg(lt, .25, .9)), o = 1 - seg(lt, 4.6, 5.2); if (k <= 0 || o <= 0) return;
  ctx.font = '700 74px Caladea'; const w = ctx.measureText(s).width + 90; alpha(k * o, () => { ctx.fillStyle = 'rgba(5,11,30,.8)'; ctx.fillRect(90, 74, w, 172); ln([[90, 74], [90, 74 + 172 * k]], acc, 8); txt(n, 130, 118, 36, acc, { al: 'left', sp: 6 }); txt(s, 128, 188, 74, P.line, { al: 'left' }); });
}
// ---------- sky, sun, sea, stars ----------
export function sky(top = P.deep, bot = P.ink, { c = P.dim, al = .16, y1 = H, t = 0 } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.save(); ctx.globalAlpha *= al; ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.beginPath();
  for (let y = -40; y < y1; y += 13) { ctx.moveTo(-100, y); for (let x = -100; x <= W + 100; x += 170) ctx.lineTo(x, y + 3 * Math.sin(x * .004 + y * .05 + t * .25)); } ctx.stroke(); ctx.restore();
}
export function stars(t, n = 120, y1 = 700, sx = 0) { for (let i = 0; i < n; i++) { const x = ((rnd(i) * (W + 80) + sx) % (W + 80) + W + 80) % (W + 80) - 40, y = rnd(i + 500) * y1, r = 1 + 2.4 * rnd(i + 900) ** 3; ctx.globalAlpha = (.35 + .6 * rnd(i + 33)) * (.75 + .25 * Math.sin(t * 2 + i)); ctx.fillStyle = P.line; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
export function sun(x, y, r, c, t, { rays = 1, veil = 0, face = null } = {}) {
  glow(x, y, r * 3.2, c, .42 * (1 - .6 * veil));
  if (rays > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .05); ctx.strokeStyle = c; ctx.globalAlpha *= .8 * rays * (1 - .85 * veil); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = r * (i % 2 ? .24 : .5) * (1 + .12 * Math.sin(t * 1.6 + i * 2.1)); ctx.lineWidth = i % 2 ? 2 : 3.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.14, Math.sin(a) * r * 1.14); ctx.lineTo(Math.cos(a) * (r * 1.14 + l), Math.sin(a) * (r * 1.14 + l)); ctx.stroke(); } ctx.restore(); }
  const f = face || mix(c, '#FFFFFF', .35), g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, mix(f, '#FFFFFF', .5)); g.addColorStop(1, c); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.strokeStyle = mix(c, '#000000', .45); ctx.globalAlpha *= .35; ctx.lineWidth = 2; for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .15 * i, 0, TAU); ctx.stroke(); } ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = P.line; ctx.lineWidth = 3; ctx.stroke();
}
export function sea(y, t, { c = P.dim, fill = P.ink, refl = null, rx = 960, h = H, amp = 1 } = {}) {
  const g = ctx.createLinearGradient(0, y, 0, h); g.addColorStop(0, mix(fill, '#6C86C8', .22)); g.addColorStop(1, fill); ctx.fillStyle = g; ctx.fillRect(-100, y, W + 200, h - y + 100);
  for (let i = 0, yy = y; yy < h + 40; i++) { ctx.beginPath(); for (let x = -80; x <= W + 80; x += 44) { const v = yy + amp * (2 + i * .9) * Math.sin(x * (.02 - i * .0006) + t * (1 + .1 * i) * (i % 2 ? 1 : -1) + i * 1.7); x < -79 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.strokeStyle = c; ctx.globalAlpha = .55; ctx.lineWidth = 1.5 + i * .12; ctx.stroke();
    if (refl) { ctx.globalAlpha = .85; ctx.strokeStyle = refl; ctx.lineWidth = 3 + i * .25; ctx.beginPath(); for (let k = 0; k < 4; k++) { const w = (26 + 60 * rnd(i * 7 + k)) * (1 + i * .05), x = rx + (rnd(i * 3 + k) - .5) * (150 + i * 14) + 14 * Math.sin(t * 2 + i + k); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy + 1); } ctx.stroke(); }
    ctx.globalAlpha = 1; yy += 11 + i * 1.5; }
}
// ---------- mountains and eruptions ----------
export function mountain(x, y, w, h, seed = 1, { crater = .1, fill = P.ink, st = P.line, side = 1, lit = P.mid, al = .6 } = {}) {
  const n = 12, Lf = [], Rt = []; for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(u, 1.55), j = i && i < n ? (rnd(seed * 31 + i) - .5) * h * .05 : 0; Lf.push([x - w / 2 * (1 - e) - w * crater / 2 * e + j, y - h * u]); Rt.push([x + w / 2 * (1 - e) + w * crater / 2 * e + j, y - h * u - (i === n ? h * .02 : 0)]); }
  const out = [...Lf, [x, y - h * .955], ...Rt.slice().reverse()], ridge = Lf.map((p, i) => [lerp(p[0], Rt[i][0], .5 + (rnd(seed + i * 5) - .5) * .16), p[1]]), dark = side > 0 ? [...ridge, ...Rt.slice().reverse()] : [...Lf, ...ridge.slice().reverse()];
  sh(poly(out), lit, { st: null }); sh(poly(dark), fill, { st: null, h: { b: [x - w / 2, y - h, w, h], g: 9, a: side > 0 ? .85 : -.85, c: st, w: 1.5, al: al * .8 } });
  for (let k = 0; k < 9; k++) { const u = .12 + k * .09, i = Math.floor(u * n), a = side > 0 ? Lf[i] : Rt[i], b = ridge[i]; if (!b) continue; const l = .25 + .5 * rnd(seed + k * 9); alpha(al, () => ln([[lerp(a[0], b[0], .15), a[1]], [lerp(a[0], b[0], .15 + l * .5), a[1] + h * .05], [lerp(a[0], b[0], .15 + l), a[1] + h * .035]], st, 1.8)); }
  sh(poly(out), null, { st, lw: 3.5 });
}
/** eruption column: billowing engraved puffs, u = strength 0..1 */
export function plume(x, y, h, t, u = 1, { c = P.mid, st = P.line, hot = P.ember, w = 1, lean = 0 } = {}) {
  if (u <= 0) return; glow(x, y, h * .55 * u + 20, hot, .75); const N = 46, q = [];
  for (let i = 0; i < N; i++) { const p = (t * .085 + i / N) % 1; q.push([p, i]); } q.sort((a, b) => b[0] - a[0]);
  for (const [p, i] of q) { if (p > u * 1.05) continue; const top = p > .62 ? (p - .62) / .38 : 0, px = x + ((rnd(i) - .5) * h * (.09 + .3 * p + 1.15 * top * top) + lean * p * p * h) * w, py = y - h * (1 - Math.pow(1 - p, 1.8)) - top * h * .03 + (rnd(i + 70) - .5) * h * .08 * p, r = h * (.034 + .11 * p) * (.75 + .5 * rnd(i + 40));
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fillStyle = mix(mix(hot, c, clamp(p * 4)), '#0B1737', p * .2); ctx.fill();
    ctx.strokeStyle = st; ctx.globalAlpha = .75; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(px, py, r, 2.4, 5.4); ctx.stroke(); ctx.lineWidth = 1.3; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.arc(px, py, r * (1 - k * .2), -.5 + k * .1, 1.5 - k * .1); ctx.stroke(); } ctx.globalAlpha = 1; }
  for (let i = 0; i < 26; i++) { const p = (t * .7 + rnd(i)) % 1, a = -1.57 + (rnd(i + 5) - .5) * 1.5, v = h * .45 * u; ctx.fillStyle = mix(hot, '#FFE2A0', rnd(i)); ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.arc(x + Math.cos(a) * v * p, y + Math.sin(a) * v * p * 1.2 + v * p * p * .8, 3 + 3 * rnd(i + 2), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
}
export function fall(t, n, { c = P.line, v = 60, r = 3, dx = -14, y0 = -20, y1 = H, x0 = -20, x1 = W + 20, al = .85, streak = 0 } = {}) { ctx.fillStyle = ctx.strokeStyle = c; for (let i = 0; i < n; i++) { const s = .5 + rnd(i + 11), hh = y1 - y0, y = y0 + (rnd(i) * hh + t * v * s) % hh, ww = x1 - x0, x = x0 + (((rnd(i + 77) * ww + t * dx * s + 16 * Math.sin(t * .8 + i)) % ww) + ww) % ww; ctx.globalAlpha = al * (.4 + .6 * rnd(i + 3)); ctx.beginPath(); if (streak) { ctx.lineWidth = r * .7; ctx.moveTo(x, y); ctx.lineTo(x - dx * streak / 60, y - streak); ctx.stroke(); } else { ctx.arc(x, y, r * s, 0, TAU); ctx.fill(); } } ctx.globalAlpha = 1; }
export function cloud(x, y, s, c = P.mid, st = P.line, al = 1) { alpha(al, () => at(x, y, 0, s, () => { const p = () => { ctx.moveTo(-150, 30); ctx.bezierCurveTo(-200, 20, -180, -45, -120, -35); ctx.bezierCurveTo(-105, -95, -20, -105, 5, -55); ctx.bezierCurveTo(50, -95, 125, -65, 115, -20); ctx.bezierCurveTo(175, -20, 180, 30, 140, 30); ctx.closePath(); }; sh(p, c, { st, lw: 3, h: { b: [-200, -10, 400, 45], g: 8, a: 0, c: st, al: .45 } }); })); }
// ---------- people (always faceless figures) ----------
export function man(x, y, h, { coat = P.hi, st = P.line, aL = .5, aR = -.5, hat = 0, face = 1, step = 0, skirt = 0, head = '#D9C9A6', tilt = 0 } = {}) {
  at(x, y, 0, h / 200, () => { ctx.scale(face, 1);
    ln([[-10, -72], [-12 - step * 20, -2]], P.deep, 17); ln([[10, -72], [12 + step * 20, -2]], P.deep, 17); ln([[-14 - step * 20, -2], [2 - step * 20, -2]], st, 6); ln([[10 + step * 20, -2], [28 + step * 20, -2]], st, 6);
    const arm = (a, s) => { const ex = s * 26 + Math.sin(a) * 34, ey = -134 + Math.cos(a) * 34, hx = ex + Math.sin(a * 1.35) * 32, hy = ey + Math.cos(a * 1.35) * 32; ln([[s * 20, -142], [ex, ey], [hx, hy]], st, 19); ln([[s * 20, -142], [ex, ey], [hx, hy]], coat, 14); ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fillStyle = head; ctx.fill(); };
    arm(aL, -1); const b = poly([[-20, -152], [20, -152], [30 + skirt * 8, -56 + skirt * 30], [-30 - skirt * 8, -56 + skirt * 30]]); sh(b, coat, { st, lw: 3.4, h: { b: [0, -152, 34, 130], g: 7, a: 1.2, c: st, al: .45 } }); arm(aR, 1);
    ctx.save(); ctx.translate(0, -154); ctx.rotate(tilt); ln([[0, 0], [0, -8]], head, 12); sh(disc(0, -24, 17, 20), head, { st: P.deep, lw: 2, h: { b: [4, -44, 14, 40], g: 5, a: 1.3, c: P.deep, al: .5 } }); if (hat) { sh(rect(-17, -66, 34, 30, 3), P.deep, { st, lw: 3 }); ln([[-28, -36], [28, -36]], st, 7); } else sh(() => { ctx.arc(0, -28, 19, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); }, P.deep, { st: null }); ctx.restore(); });
}
// ---------- the CORE: the film's timeline ----------
export const SPK = [[536, .95, P.violet], [540, 1, P.violet], [1257.6, 1.7, P.ember], [1458, 1.1, P.sea], [1809, .85, P.silver], [1815, 1, P.amber], [1831.7, .62, P.blue]];
/** yr = year at x=960; ppy = pixels per year; only years where spk(y) passes light up */
export function core(t, yr, { y = 560, h = 190, ppy = 24, trace = 1, only = null, ticks = 10, lit = 1, labels = 1, spikes = SPK, top = 1 } = {}) {
  const X = (v) => 960 + (v - yr) * ppy, a = Math.floor(yr - 1000 / ppy), b = Math.ceil(yr + 1000 / ppy), g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, '#3E5C98'); g.addColorStop(.25, '#A9C3EA'); g.addColorStop(.6, '#5F80BE'); g.addColorStop(1, '#1D3066'); ctx.fillStyle = g; ctx.fillRect(-60, y - h / 2, W + 120, h);
  for (let v = a; v <= b; v++) { const x = X(v) + (rnd(v) - .5) * ppy * .4, k = rnd(v * 3); ctx.globalAlpha = .15 + .4 * k; ctx.strokeStyle = k > .5 ? '#F6FAFF' : '#14244F'; ctx.lineWidth = Math.max(1, ppy * (.06 + .16 * k)); ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.quadraticCurveTo(x + 9, y, x, y + h / 2); ctx.stroke(); } ctx.globalAlpha = 1;
  const S = spikes.filter((s) => !only || only.includes(s[0]));
  for (const [v, m, c] of S) { const x = X(v); if (x < -200 || x > W + 200) continue; const w = clamp(ppy * .8, 8, 30); glow(x, y, 190, c, .7 * lit); ctx.fillStyle = c; ctx.globalAlpha = lit; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1; }
  ln([[-60, y - h / 2], [W + 60, y - h / 2]], P.line, 4); ln([[-60, y + h / 2], [W + 60, y + h / 2]], P.line, 4); alpha(.55, () => ln([[-60, y - h * .3], [W + 60, y - h * .3]], '#FFFFFF', 5));
  if (labels) for (let v = Math.ceil(a / ticks) * ticks; v <= b; v += ticks) { ln([[X(v), y + h / 2 + 8], [X(v), y + h / 2 + 30]], P.dim, 3); txt(String(v), X(v), y + h / 2 + 58, 38, P.dim); }
  if (trace) { const base = y - h / 2 - 46; ctx.beginPath(); for (let x = -60; x <= W + 60; x += 6) { const v = yr + (x - 960) / ppy; let q = 8 * Math.abs(Math.sin(v * 1.7) * Math.sin(v * .61 + 2)); for (const [sv, m] of S) { const dd = (v - sv) * Math.min(ppy, 26) / 26; q += 190 * m * lit * Math.exp(-dd * dd * 1.6); } ctx.lineTo(x, base - q * trace); } ctx.strokeStyle = P.amber; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke(); }
  return X;
}
// ---------- maps from real outlines (Natural Earth) ----------
export function globe(cx, cy, r, lon0, lat0, { land = P.hi, seaC = P.ink, st = P.line } = {}) {
  const d = Math.PI / 180, s0 = Math.sin(lat0 * d), c0 = Math.cos(lat0 * d);
  const pr = (lo, la) => { const a = (lo - lon0) * d, sl = Math.sin(la * d), cl = Math.cos(la * d); return [cx + r * cl * Math.sin(a), cy - r * (c0 * sl - s0 * cl * Math.cos(a)), s0 * sl + c0 * cl * Math.cos(a)]; };
  glow(cx, cy, r * 1.35, '#4B72C8', .4); const g = ctx.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, mix(seaC, '#5F80C8', .4)); g.addColorStop(1, P.deep); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  const lines = (f, n, m) => { ctx.beginPath(); for (let i = 0; i < n; i++) { let on = false; for (let j = 0; j <= m; j++) { const q = f(i, j); if (q[2] > 0) { on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; } } ctx.stroke(); };
  const path = () => { for (const R of LAND.globe) { let vis = 0; const q = []; for (let i = 0; i < R.length; i += 2) { const p = pr(R[i], R[i + 1]); if (p[2] > 0) vis++; else { const dx = p[0] - cx, dy = p[1] - cy, m = r * 1.02 / (Math.hypot(dx, dy) || 1); p[0] = cx + dx * m; p[1] = cy + dy * m; } q.push(p); } if (!vis) continue; ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); } };
  sh(path, land, { st, lw: 2.4, h: { b: [cx - r, cy - r, 2 * r, 2 * r], g: 9, a: -.6, c: st, w: 1.3, al: .4 } });
  ctx.strokeStyle = P.dim; ctx.lineWidth = 1.3; ctx.globalAlpha = .4; lines((i, j) => pr(i * 20, -90 + j * 5), 18, 36); lines((i, j) => pr(-180 + j * 6, -80 + i * 20), 9, 60); ctx.globalAlpha = 1;
  const sg = ctx.createRadialGradient(cx - r * .3, cy - r * .35, r * .5, cx, cy, r); sg.addColorStop(0, 'rgba(4,8,24,0)'); sg.addColorStop(1, 'rgba(4,8,24,.72)'); ctx.fillStyle = sg; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.strokeStyle = st; ctx.lineWidth = 4; ctx.stroke(); return pr;
}
export function map(reg, lon, lat, ppd, { land = P.hi, seaC = P.ink, st = P.line, cx = 960, cy = 480, grid = 5, t = 0, hot = null, hotC = P.ember } = {}) {
  const k = Math.cos(lat * Math.PI / 180), pr = (lo, la) => [cx + (lo - lon) * ppd * k, cy - (la - lat) * ppd]; ctx.fillStyle = seaC; ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.save(); ctx.globalAlpha *= .18; ctx.strokeStyle = P.dim; ctx.lineWidth = 1.4; ctx.beginPath(); for (let y = -60; y < H + 60; y += 15) { ctx.moveTo(-100, y); for (let x = -100; x <= W + 100; x += 60) ctx.lineTo(x, y + 4 * Math.sin(x * .02 + y * .3 + t)); } ctx.stroke(); ctx.restore();
  alpha(.35, () => { for (let g = Math.floor((lon - 1100 / ppd / k) / grid) * grid; pr(g, 0)[0] < W + 100; g += grid) ln([[pr(g, 0)[0], -80], [pr(g, 0)[0], H + 80]], P.dim, 1.5); for (let g = Math.floor((lat - 700 / ppd) / grid) * grid; pr(0, g)[1] > -100; g += grid) ln([[-80, pr(0, g)[1]], [W + 80, pr(0, g)[1]]], P.dim, 1.5); });
  let hr = null; ctx.beginPath(); for (const R of LAND.reg[reg]) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const q = []; for (let i = 0; i < R.length; i += 2) { const p = pr(R[i], R[i + 1]); q.push(p); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } if (x1 < -60 || x0 > W + 60 || y1 < -60 || y0 > H + 60) continue; if (hot) { const h = pr(...hot); if (h[0] > x0 && h[0] < x1 && h[1] > y0 && h[1] < y1 && (!hr || x1 - x0 < hr.w)) hr = { q, w: x1 - x0, b: [x0, y0, x1 - x0, y1 - y0] }; } ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); }
  ctx.fillStyle = land; ctx.fill(); ctx.strokeStyle = P.deep; ctx.lineWidth = 9; ctx.globalAlpha *= .5; ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = st; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
  if (hr) sh(poly(hr.q), mix(land, hotC, .55), { st: hotC, lw: 4, h: { b: hr.b, g: 9, a: -.7, c: P.line, al: .5 } });
  return pr;
}
export function pin(x, y, lt, a, c = P.ember, s = 1) { const k = eob(seg(lt, a, a + .4)); if (k <= 0) return; const u = (lt * .7) % 1; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x, y, (14 + 60 * u) * s, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; sh(disc(x, y, 14 * k * s), c, { lw: 4 }); }
// ---------- evidence ----------
export const CASES = [['1831', P.blue, 'ZAVARITSKII'], ['1257', P.ember, 'SAMALAS'], ['1808', P.silver, ''], ['1458', P.sea, ''], ['536', P.violet, '']];
export function card(x, y, s, i, t, { open = 0, rot = 0, q = 1 } = {}) {
  const [yr, c, nm] = CASES[i]; at(x, y, rot, s, () => { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-140, -200, 300, 424); sh(rect(-150, -212, 300, 424, 8), '#13224C', { lw: 4, h: { b: [-150, -212, 300, 424], g: 12, a: -.8, c: P.dim, al: .13 } }); sh(rect(-134, -196, 268, 392, 4), null, { st: c, lw: 2 });
    sun(0, -66, 54, c, t); txt(yr, 0, 66, 78, P.line); ln([[-108, 156], [108, 156]], P.dim, 3); if (nm && open > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-130, 108, 260 * open, 60); ctx.clip(); txt(nm, 0, 134, nm.length > 9 ? 33 : 40, c, { sp: 1 }); ctx.restore(); } else if (q) txt('?', 0, 130, 46, mix(c, P.line, .5 + .5 * Math.sin(t * 3 + i))); });
}
export function volcanoAt(s, x, y, c, t) { at(x, y, 0, s, () => { sh(poly([[-46, 22], [-12, -26], [12, -26], [46, 22]]), c, { lw: 4 }); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; ctx.globalAlpha = 1 - u; sh(disc(8 * Math.sin(i * 2 + u * 4), -36 - 50 * u, 8 + 13 * u), P.mid, { lw: 2.5 }); } ctx.globalAlpha = 1; }); }
/** chemical fingerprint: an illustrative curve, not measured data */
export function prof(seed, u) { let v = .06; for (let i = 0; i < 7; i++) { const c = .07 + i * .143 + (rnd(seed * 13 + i) - .5) * .08, w = .013 + .014 * rnd(seed * 7 + i), d = (u - c) / w; v += (.25 + .75 * rnd(seed * 3 + i)) * Math.exp(-d * d); } return v; }
export function print(x, y, w, h, seed, c, k = 1, fill = 1) { const q = []; for (let i = 0; i <= 160 * clamp(k); i++) { const u = i / 160; q.push([x + u * w, y - h * Math.min(1.02, prof(seed, u))]); } if (q.length < 2) return; if (fill) alpha(.22, () => sh(poly([...q, [q[q.length - 1][0], y], [x, y]]), c, { st: null })); ln(q, c, 6); }
export function panel(x, y, w, h, acc = P.line, a = .9) { alpha(a, () => sh(rect(x, y, w, h, 6), '#0A1536', { st: null })); sh(rect(x, y, w, h, 6), null, { st: acc, lw: 3 }); }
export function shard(x, y, s, seed, c, rot = 0) { at(x, y, rot, s, () => { const n = 7, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, r = 60 * (.5 + .7 * rnd(seed * 9 + i)); p.push([Math.cos(a) * r, Math.sin(a) * r * .8]); } sh(poly(p), mix(c, P.ink, .35), { lw: 3 / Math.max(.4, s) + 1 }); for (let i = 0; i < n; i += 2) alpha(.7, () => ln([[p[i][0], p[i][1]], [6 * rnd(i + seed), -6]], P.line, 2)); alpha(.5, () => sh(poly([p[0], p[1], [6, -6]]), '#FFFFFF', { st: null })); }); }
export function book(x, y, s, t, { k = 1, c = P.amber, rot = 0, lines = 9, sunC = null } = {}) { at(x, y, rot, s, () => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-300, -180, 620, 400); for (const d of [-1, 1]) { sh(() => { ctx.moveTo(0, -190); ctx.quadraticCurveTo(d * 150, -225, d * 300, -190); ctx.lineTo(d * 300, 190); ctx.quadraticCurveTo(d * 150, 155, 0, 190); ctx.closePath(); }, '#EADDBB', { st: P.deep, lw: 4, h: { b: d < 0 ? [-60, -200, 60, 400] : [0, -200, 60, 400], g: 6, a: 1.57, c: '#8A7750', al: .35 } }); } for (let i = 0; i < lines * 2; i++) { const d = i < lines ? -1 : 1, u = clamp(k * lines * 2 - i), y0 = -140 + (i % lines) * 34, x0 = d < 0 ? -270 : 34; if (sunC && d > 0 && i % lines < 5) continue; if (u > 0) { const w = (190 + 45 * rnd(i + 4)) * u, q = []; for (let v = 0; v <= w; v += 9) q.push([x0 + v, y0 - 8 * (v / 236) * d + 5 * Math.sin(v * .5 + i) * rnd(Math.floor(v / 26) + i * 7)]); if (q.length > 1) ln(q, '#3A3350', 3); } } if (sunC) { ctx.strokeStyle = '#3A3350'; ctx.lineWidth = 3; sh(disc(150, -70, 48), sunC, { st: '#3A3350', lw: 4 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ln([[150 + Math.cos(a) * 60, -70 + Math.sin(a) * 60], [150 + Math.cos(a) * 78, -70 + Math.sin(a) * 78]], '#3A3350', 3); } } }); }
export { clamp, lerp, seg, eo, eio, eob, rnd, TAU, ctx, W, H };
