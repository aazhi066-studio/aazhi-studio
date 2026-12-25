// v69 look: RISOGRAPH CUTAWAY. Four spot inks on warm paper, halftone dots, fills printed slightly off their navy outline.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
export const I = { paper: '#F3E9D6', navy: '#17204A', blue: '#2C7BD0', deep: '#1B4E9B', red: '#FF4F38', yel: '#FFC233', salt: '#FBD3CB', salt2: '#F3AFA6', soil: '#C98F3C', soil2: '#A86A33', clay: '#7D4A35', green: '#2F7D5B', foam: '#EAF4FF' };
const pats = {};
export function dots(col, r = 3, gap = 14) {
  const k = col + r + '_' + gap;
  if (!pats[k]) { const c = document.createElement('canvas'); c.width = c.height = gap; const x = c.getContext('2d'); x.fillStyle = col; for (const [a, b] of [[gap / 4, gap / 4], [gap * .75, gap * .75]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } pats[k] = ctx.createPattern(c, 'repeat'); }
  return pats[k];
}
export function bg(col = I.paper, tone, r = 3) { ctx.fillStyle = col; ctx.fillRect(-900, -900, W + 1800, H + 1800); if (tone) { ctx.fillStyle = dots(tone, r); ctx.fillRect(-900, -900, W + 1800, H + 1800); } }
// path(fn): fill printed 5 px off, optional halftone, then the navy outline
export function shp(fn, fill, o = {}) {
  const lw = o.lw ?? 6, off = o.off ?? 5;
  if (fill) { ctx.save(); ctx.translate(off, off); ctx.beginPath(); fn(); ctx.fillStyle = fill; ctx.fill(); if (o.tone) { ctx.fillStyle = dots(o.tone, o.r ?? 3); ctx.fill(); } ctx.restore(); }
  if (lw) { ctx.beginPath(); fn(); ctx.strokeStyle = o.ink || I.navy; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export const poly = (p, close = true) => () => { p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
export const box = (x, y, w, h, r = 0) => () => ctx.roundRect(x, y, w, h, r);
export const disc = (x, y, r, ry = r, rot = 0) => () => { ctx.moveTo(x + r * Math.cos(rot), y + r * Math.sin(rot)); ctx.ellipse(x, y, r, ry, rot, 0, TAU); };
export function ln(p, col = I.navy, w = 6) { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(); }
export function at(x, y, rot, s, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); }
export function txt(s, x, y, size, col = I.navy, al = 'center') { ctx.font = `900 ${size}px Inter`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
// label: big overprinted type (red ghost under navy) that stamps in at t0
export function label(s, x, y, size, lt, t0, o = {}) {
  const p = seg(lt, t0, t0 + 0.2); if (p <= 0) return;
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(s).width;
  at(x, y, o.rot || 0, lerp(1.35, 1, eo(p)), () => {
    ctx.globalAlpha = p; ctx.fillStyle = o.bg || I.yel; ctx.fillRect(-w / 2 - 26, -size * 0.66, w + 52, size * 1.32);
    if (o.hot) { txt(s, 5, 9, size, I.red); } txt(s, 0, 4, size, o.col || I.navy); ctx.globalAlpha = 1;
  });
}
export function grain(t) { // print speckle, changes 8x a second
  const f = Math.floor(t * 8); ctx.fillStyle = 'rgba(243,233,214,.55)';
  for (let i = 0; i < 150; i++) ctx.fillRect(rnd(i + f * 200) * W, rnd(i * 3.7 + f * 91) * H, 2 + rnd(i) * 4, 2 + rnd(i + 9) * 4);
}
export function man(x, y, s, o = {}) { // faceless worker, feet at x,y, 100 units tall
  const a = o.run != null ? Math.sin(o.run * 13) : 0.25, f = o.flip ? -1 : 1, c = o.c || I.red;
  at(x, y, 0, s, () => { ctx.scale(f, 1); const lean = o.run != null ? 8 : 0;
    ln([[0, -42], [a * 22, -20], [a * 26 - (a < 0 ? 12 : 0), 0]], I.navy, 11); ln([[0, -42], [-a * 22, -20], [-a * 26 - (a > 0 ? 12 : 0), 0]], I.navy, 11);
    ln([[lean, -72], [lean - a * 20, -56], [lean - a * 6 + 12, -44]], I.navy, 8);
    shp(box(-13 + lean / 2, -80, 27, 42, 8), c, { lw: 4, off: 2 });
    ln([[lean, -72], [lean + (o.up ? 16 : a * 20), o.up ? -94 : -56], [lean + (o.up ? 22 : a * 14 + 12), o.up ? -118 : -46]], I.navy, 8);
    shp(disc(3 + lean, -92, 12), '#8A5A3C', { lw: 4, off: 1 }); shp(() => { ctx.arc(3 + lean, -95, 15, Math.PI, 0); ctx.closePath(); }, I.yel, { lw: 4, off: 1 });
  });
}
export function barge(x, y, s, rot = 0, col = I.red) { at(x, y, rot, s, () => { shp(poly([[-120, -30], [120, -30], [98, 26], [-98, 26]]), col, { tone: I.navy, r: 2 }); shp(box(-92, -62, 80, 32), I.yel, { lw: 5 }); shp(box(4, -62, 80, 32), I.yel, { lw: 5 }); }); }
export function rig(x, y, s, rot = 0, o = {}) { // deck at x,y
  at(x, y, rot, s, () => {
    if (o.legs !== false) for (const q of [-120, -40, 40, 120]) ln([[q, 0], [q, 90]], I.navy, 12);
    shp(poly([[-62, -30], [62, -30], [18, -400], [-18, -400]]), I.red, { lw: 9, off: 7, tone: I.yel, r: 3 });
    for (let i = 0; i < 6; i++) { const a = lerp(62, 18, i / 6), b = lerp(62, 18, (i + 1) / 6), y0 = -30 - i * 61.6, y1 = y0 - 61.6; ln([[-a, y0], [b, y1]], I.navy, 6); ln([[a, y0], [-b, y1]], I.navy, 6); ln([[-b, y1], [b, y1]], I.navy, 6); }
    shp(box(-160, -34, 320, 38, 4), I.yel, { lw: 8 }); shp(box(-150, -92, 78, 58, 4), I.paper, { lw: 7 }); shp(box(-134, -78, 26, 22), I.blue, { lw: 4, off: 2 });
    shp(box(-26, -428, 52, 28, 4), I.navy, { lw: 4 });
  });
}
export function cypress(x, y, s, sway = 0) { at(x, y, sway, s, () => { shp(poly([[-22, 0], [-8, -120], [8, -120], [24, 0]]), I.clay, { lw: 5 }); for (const [a, b, r] of [[0, -240, 62], [-46, -180, 56], [48, -176, 58], [0, -150, 50]]) shp(disc(a, b, r, r * .8), I.green, { lw: 5, tone: I.navy, r: 2 }); }); }

// top view whirlpool. k = spin, R = radius of the spiral, hole = radius of the dark mouth
export function whirl(cx, cy, t, k, hole, o = {}) {
  bg(I.blue, I.deep, 3);
  for (let i = 0; i < 26; i++) { const r = hole + 40 + i * 48; const a0 = -t * k * (3.4 / (1 + i * .16)) + rnd(i * 5.3) * 6.28;
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let q = 0; q <= 16; q++) { const a = a0 + j * 2.1 + q * .085, rr = r - q * 3.2; ctx[q ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .92); }
      ctx.strokeStyle = [I.foam, I.navy, I.foam][(i + j) % 3]; ctx.globalAlpha = .9 * (o.a ?? 1); ctx.lineWidth = 7 + (i % 3) * 5; ctx.lineCap = 'round'; ctx.stroke(); } }
  ctx.globalAlpha = 1;
  if (hole > 2) { shp(disc(cx, cy, hole * 1.18, hole * 1.08), I.deep, { lw: 0, off: 0 }); shp(disc(cx, cy, hole, hole * .92), I.navy, { lw: 10, ink: I.foam, off: 0 }); shp(disc(cx + 8, cy + 14, hole * .6, hole * .5), '#0A0F28', { lw: 0 }); }
}
export function bargeTop(x, y, s, rot, col) { at(x, y, rot, s, () => { shp(box(-95, -36, 190, 72, 8), col, { lw: 7, tone: I.navy, r: 2 }); shp(box(-74, -22, 66, 44), I.yel, { lw: 5 }); shp(box(8, -22, 66, 44), I.yel, { lw: 5 }); }); }

// THE CUTAWAY WORLD. y=0 lake surface, bed at 110, salt from ~760, mine rooms at 1900-2130. st: hole (half width), lv 0..1 lake drained, flood 0..1, tilt, sink, pipe 0..1
export const HX = 540, MY = 1900, MH = 250;
const bed = (x) => 110 - 110 * Math.pow(clamp(Math.abs(x - 540) / 1180), 6) - (Math.abs(x - 540) > 1180 ? 40 : 0);
export function cut(t, st = {}) {
  const L = -1300, R = 2400, hole = st.hole ?? 0, lv = st.lv ?? 0, wy = 110 * lv;
  ctx.fillStyle = I.paper; ctx.fillRect(L, -2400, R - L, 2500); ctx.fillStyle = dots(I.yel, 3.5); ctx.fillRect(L, -2400, R - L, 2500);
  shp(disc(860, -640, 110), I.red, { lw: 0 });
  // earth layers
  const band = (y, col, tone, ph) => { shp(() => { ctx.moveTo(L, 5200); for (let x = L; x <= R; x += 60) ctx.lineTo(x, y === 0 ? bed(x) : y + 26 * Math.sin(x * .004 + ph) + 12 * Math.sin(x * .013 + ph * 2)); ctx.lineTo(R, 5200); ctx.closePath(); }, col, { tone, lw: 7, r: 3 }); };
  band(0, I.soil, I.soil2, 0); band(330, I.soil2, I.clay, 1); band(560, I.clay, I.navy, 2);
  // salt dome
  shp(() => { ctx.moveTo(L, 5200); for (let x = L; x <= R; x += 40) { const q = Math.min(1, Math.abs(x - 600) / 1500); ctx.lineTo(x, 780 + 900 * q * q * q + 10 * Math.sin(x * .02)); } ctx.lineTo(R, 5200); ctx.closePath(); }, I.salt, { tone: I.salt2, lw: 9, r: 3 });
  for (let i = 0; i < 60; i++) { const x = L + rnd(i) * (R - L), y = 1150 + rnd(i + 50) * 2400, r = 14 + rnd(i + 7) * 26; if (y > MY - 60 && y < MY + MH + 60) continue; at(x, y, rnd(i + 3) * 1.5, 1, () => shp(box(-r / 2, -r / 2, r, r), I.paper, { lw: 3, ink: I.salt2, off: 3 })); }
  // stones in the soil
  for (let i = 0; i < 46; i++) { const x = L + rnd(i + 90) * (R - L), y = 200 + rnd(i + 190) * 480; shp(disc(x, y, 9 + rnd(i) * 18, 7 + rnd(i) * 11, rnd(i) * 3), i % 2 ? I.yel : I.soil, { lw: 4, off: 2 }); }
  // mine level: long dark room, salt pillars, lamps
  shp(box(-900, MY, 2700, MH, 10), I.navy, { lw: 9, off: 0 });
  ctx.save(); ctx.beginPath(); ctx.rect(-900, MY, 2700, MH); ctx.clip();
  for (let i = 0; i < 10; i++) { const x = -760 + i * 270; ctx.globalAlpha = .9; ctx.fillStyle = dots(I.yel, 3); ctx.beginPath(); ctx.moveTo(x, MY + 26); ctx.lineTo(x - 120, MY + MH); ctx.lineTo(x + 120, MY + MH); ctx.fill(); ctx.globalAlpha = 1; shp(disc(x, MY + 26, 13), I.yel, { lw: 0 }); }
  if (st.men !== false) for (let i = 0; i < 24; i++) { const x = -720 + i * 98 + 22 * Math.sin(i * 9); man(x, MY + MH - 6 - (i % 3) * 5, 1.15 + .12 * (i % 2), { c: i % 3 ? I.red : I.blue, flip: i % 2, run: st.run ? t + i * .3 : null }); }
  if (st.flood) { const h = MH * st.flood; ctx.fillStyle = I.blue; ctx.beginPath(); ctx.moveTo(-900, MY + MH); for (let x = -900; x <= 1800; x += 30) ctx.lineTo(x, MY + MH - h + 8 * Math.sin(x * .03 + t * 7)); ctx.lineTo(1800, MY + MH); ctx.fill(); }
  ctx.restore();
  for (let i = 0; i < 9; i++) { const x = -640 + i * 270; if (Math.abs(x - HX) < hole + 40) continue; shp(box(x, MY - 4, 62, MH + 8), I.salt, { tone: I.salt2, lw: 7 }); }
  // the hole
  if (hole > 0) {
    const N = 26, y1 = MY + 6, prof = (y) => hole * (.55 + .75 * Math.pow(1 - y / y1, 2)) * (1 + .09 * Math.sin(y * .021) + .05 * Math.sin(y * .057)) ;
    const wall = () => { for (let i = 0; i <= N; i++) { const y = lerp(80, y1, i / N); ctx[i ? 'lineTo' : 'moveTo'](HX - prof(y), y); } for (let i = N; i >= 0; i--) { const y = lerp(80, y1, i / N); ctx.lineTo(HX + prof(y), y); } ctx.closePath(); };
    shp(wall, I.blue, { lw: 9, off: 0, tone: I.deep });
    ctx.save(); ctx.beginPath(); wall(); ctx.clip();
    for (let i = 0; i < 46; i++) { const x = HX + (rnd(i) * 2 - 1) * hole * 1.2, y = ((rnd(i + 5) * 1900 + t * (1500 + rnd(i) * 900)) % 1950); ln([[x, y], [x + 6, y + 70 + rnd(i + 2) * 120]], i % 3 ? I.foam : I.navy, 5 + rnd(i + 8) * 7); }
    ctx.restore();
  }
  // lake water
  shp(() => { const a = -640 + 60 * lv, b = 1720 - 60 * lv; ctx.moveTo(a, wy); for (let x = a; x <= b; x += 24) { const dip = hole > 20 ? 90 * Math.exp(-Math.pow((x - HX) / (hole * 2.2 + 40), 2)) : 0; ctx.lineTo(x, Math.min(bed(x), wy + 5 * Math.sin(x * .03 + t * 4) + dip)); } for (let x = b; x >= a; x -= 40) ctx.lineTo(x, bed(x)); ctx.closePath(); }, I.blue, { tone: I.deep, off: 2, lw: 6 });
  for (const [x, s] of [[-820, 1.3], [-980, 1.6], [-1150, 1.2], [1880, 1.4], [2060, 1.7], [2240, 1.2]]) cypress(x, bed(x) + 6, s, .02 * Math.sin(t + x));
  // drill string + rig
  const pipe = st.pipe ?? 0; if (pipe > 0) { const y = lerp(0, MY, pipe), j = st.jam ? 4 * Math.sin(t * 90) : 0; ln([[HX + j, -60], [HX + j, y]], I.navy, 18); ln([[HX + j - 2, -60], [HX + j - 2, y]], I.yel, 6); shp(poly([[HX - 22 + j, y - 20], [HX + 22 + j, y - 20], [HX + 14 + j, y + 24], [HX + j, y + 34], [HX - 14 + j, y + 24]]), I.red, { lw: 6, off: 2 }); }
  if (st.rig !== false) rig(HX, -56 + (st.sink ?? 0), 1, st.tilt ?? 0);
}
export function view(cx, cy, z, fn) { ctx.save(); ctx.translate(540, 800); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); }
