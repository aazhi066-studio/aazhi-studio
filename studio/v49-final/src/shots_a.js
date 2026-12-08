// v49 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #17 Karur: the lost Chera capital Vanji.
// Episode device: THE RIVER SIEVE + THE BOW COIN.
// a1-pan    0.00          HOOK: extreme top-down close on a round wooden panning dish on a night-indigo river;
//                         teal water + pale-gold sand spiral inside it, a square copper coin edge flashes
//                         out of the sand, spray droplets fly at camera; gold burst + cream flash + shake at 0.05 (no face).
// a2-thread Wd(two,0)     dark night poster map close: two glowing pins (gold Karur on the dry plain, green Kodungallur on the
//                         Kerala coast), a taut gold thread between them plucked and twanging.
// a3-crumble Wd(lost,0)   dashed gold walled-city outline (Vanji) over a night riverbed crumbles dash by dash into falling sand
//                         grains that heap up below (LOST CAPITAL?).
// a4-karur  Le(0)         drawMini card over the dimmed Karur travel poster (wide pale-gold Amaravathi sand bed, braided teal
//                         channels, ochre/rose fields, palmyras, granite hillocks); card leaves, STOP 17 / 38 ticket.
// a5-zoom   Wd(Karur,1)   drawZoom ep 17.
// a6-leaf   L(2)          lamp-lit blank palm-leaf manuscript bundle on dark teak; at Wd(Vanji,2) the dashed gold city outline
//                         rises glowing out of the leaves (VANJI, CHERA CAPITAL).
// a7-pins   L(3)          daylight gouache poster map of the south Indian peninsula (ochre Tamil plain, green Kerala coast,
//                         Ghats ridge, teal Kaveri + Amaravathi): Karur pin lights at Wd(here,3) (KARUR), the Kerala pin at
//                         Wd(Kerala,3) (KERALA), gold thread between them.
// Exports panScene(lt, o) (the a1 pan look) for worker C's loop shot: o.spin (swirl speed), o.coin 0..1 (coin glint),
// o.spray (seconds since a splash, <0 = none), o.rot (whole-frame rotation, rad).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const OCHRE = '#D9B77A', ROSE = '#C98F72', PALMYRA = '#4F5B3A', GRANITE = '#8A7D70';
const SANDBED = '#E6CB8E', TEAL = '#4FA3A5', RIPPLE = '#C9A66B';
const WOOD = '#7A5230', WOOD_L = '#9A6C42', WOOD_DK = '#553820';
const COPPER = '#B8733A', PATINA = '#5F8F7A', GOLD = '#E8B04A';
const NIGHT = '#1B2340', KGREEN = '#3F7D4E', BACKW = '#2F6F8F';
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));

// ---------- shared local shapes ----------
// palmyra palm: straight dark trunk, round fan crown
function palmyra(x, y, s, lt, col = PALMYRA) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-8, -470); ctx.lineTo(8, -470); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -480); ctx.rotate(Math.sin(lt * 1.1 + x) * 0.04);
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * 1.05 + (i / 14) * Math.PI * 1.1 + Math.sin(lt * 1.7 + i) * 0.03, r = 120 + (i % 2) * 22;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(r, -2); ctx.lineTo(r - 10, 9); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
  ctx.restore();
}
// 4-point star glint
function glint(x, y, r, a = 1, col = '#FFF4D0') {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.9); g.addColorStop(0, 'rgba(255,230,160,0.9)'); g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const ang = (i / 8) * TAU, rr = i % 2 ? r * 0.09 : r; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

// ---------- the panning dish (a1, exported for the loop) ----------
const PX = 540, PY = 860, PR = 470;
function sqCoin(x, y, s, rot) { // plain square copper coin, no letters
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(20,30,40,0.35)'; ctx.fillRect(-s / 2 + 6, -s / 2 + 8, s, s);
  ctx.fillStyle = PATINA; ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.12); ctx.fill();
  ctx.fillStyle = COPPER; ctx.beginPath(); ctx.roundRect(-s / 2 + s * 0.08, -s / 2 + s * 0.08, s * 0.84, s * 0.84, s * 0.1); ctx.fill();
  ctx.fillStyle = '#D8935A'; ctx.beginPath(); ctx.moveTo(-s * 0.42, -s * 0.42); ctx.lineTo(s * 0.42, -s * 0.42); ctx.lineTo(s * 0.3, -s * 0.3); ctx.lineTo(-s * 0.3, -s * 0.3); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function panScene(lt, o = {}) {
  const spin = o.spin ?? 1, coin = o.coin ?? 0, spray = o.spray ?? -1, rot = o.rot ?? 0;
  // river at night seen from above: indigo water, teal ripples, gold star glints
  ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.translate(PX, PY); ctx.rotate(rot);
  for (let i = 0; i < 7; i++) { // wave rings spreading out from the dish
    const u = ((lt * 0.55 + i / 7) % 1), r = PR * (1.02 + u * 1.5);
    ctx.strokeStyle = `rgba(79,163,165,${0.35 * (1 - u)})`; ctx.lineWidth = 10 * (1 - u) + 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,150,200,0.22)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const a = rnd(i + 3) * TAU, r = PR * 1.15 + rnd(i + 9) * 900, da = 0.06 + rnd(i) * 0.08, s = a + lt * 0.25 * (i % 2 ? 1 : -1); ctx.beginPath(); ctx.arc(0, 0, r, s, s + da); ctx.stroke(); }
  for (let i = 0; i < 26; i++) { const a = rnd(i + 41) * TAU, r = PR * 1.12 + rnd(i + 51) * 800; glint(Math.cos(a) * r, Math.sin(a) * r, 16 + rnd(i) * 18, 0.35 + 0.65 * Math.max(0, Math.sin(lt * 5 + i * 1.7))); }
  ctx.restore();

  ctx.save(); ctx.translate(PX, PY); ctx.rotate(rot);
  const wob = Math.sin(lt * 6.5) * 0.035 * spin;
  ctx.scale(1 + wob, 1 - wob);
  // dish: shadow, rim, inner bowl
  ctx.fillStyle = 'rgba(5,8,20,0.5)'; ctx.beginPath(); ctx.arc(18, 26, PR + 10, 0, TAU); ctx.fill();
  ctx.fillStyle = WOOD; ctx.beginPath(); ctx.arc(0, 0, PR, 0, TAU); ctx.fill();
  ctx.strokeStyle = WOOD_L; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, PR - 8, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  ctx.strokeStyle = WOOD_DK; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0, 0, PR * (0.88 + i * 0.02), i, i + 2.2); ctx.stroke(); }
  const IR = PR * 0.86;
  const wg = ctx.createRadialGradient(-60, -80, 30, 0, 0, IR); wg.addColorStop(0, '#6FC0BE'); wg.addColorStop(0.6, TEAL); wg.addColorStop(1, '#2C6F76');
  ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, IR, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, IR, 0, TAU); ctx.clip();
  // sand spiral bands (inner turns faster)
  const ang = (r, j) => j * TAU / 3 + 2.3 * Math.log(r / IR + 0.05) - lt * spin * (2.2 + 3.2 * (1 - r / IR));
  for (let j = 0; j < 3; j++) {
    ctx.strokeStyle = 'rgba(230,203,142,0.55)'; ctx.lineCap = 'round';
    for (let k = 0; k < 24; k++) {
      const r0 = IR * (0.1 + k * 0.037), r1 = r0 + IR * 0.04, a0 = ang(r0, j), a1 = ang(r1, j);
      ctx.lineWidth = 80 - k * 2.6; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); ctx.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1); ctx.stroke();
    }
  }
  // the coin half out of the sand, near the centre
  const ca = -0.7 - lt * spin * 0.6, cr = IR * 0.22, cx = Math.cos(ca) * cr, cy = Math.sin(ca) * cr;
  // grains streaming along the spiral (tangential streaks)
  for (let i = 0; i < 520; i++) {
    const j = i % 3, r = IR * (0.06 + 0.92 * Math.sqrt(rnd(i + 0.5))), a = ang(r, j) + (rnd(i + 7) - 0.5) * 0.9;
    const x = Math.cos(a) * r, y = Math.sin(a) * r, len = 6 + spin * (14 - 10 * r / IR);
    ctx.fillStyle = i % 4 ? SANDBED : (i % 8 ? RIPPLE : '#F6E6B8');
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillRect(-len, -2.5, len * 2, 5); ctx.restore();
  }
  // sand drifting over the coin's lower half (only its edge shows)
  sqCoin(cx, cy, 150, ca * 0.8);
  ctx.fillStyle = 'rgba(230,203,142,0.9)'; ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca * 0.8); ctx.beginPath(); ctx.ellipse(30, 70, 120, 34, 0, 0, TAU); ctx.fill(); ctx.restore();
  // central heap + water specular streaks
  ctx.fillStyle = SANDBED; ctx.beginPath(); ctx.arc(0, 0, IR * 0.1, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(240,252,248,0.5)'; ctx.lineWidth = 7;
  for (let i = 0; i < 5; i++) { const s = -lt * spin * 2.6 + i * 1.3, r = IR * (0.45 + i * 0.1); ctx.beginPath(); ctx.arc(0, 0, r, s, s + 0.5); ctx.stroke(); }
  ctx.restore();
  // inner rim shadow
  ctx.strokeStyle = 'rgba(40,24,12,0.55)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, IR, 0, TAU); ctx.stroke();
  // coin flash
  if (coin > 0) glint(cx - 62, cy - 62, 190 * coin, 1);
  ctx.restore();
  // spray droplets flying at the camera
  if (spray >= 0 && spray < 0.9) {
    const u = eo(clamp(spray / 0.9));
    ctx.save();
    for (let i = 0; i < 46; i++) {
      const a = rnd(i + 70) * TAU, sp = 300 + rnd(i + 80) * 900, x = PX + Math.cos(a) * sp * u, y = PY + Math.sin(a) * sp * u - 120 * u, r = (5 + rnd(i + 90) * 10) * (1 + u * 4.5);
      ctx.globalAlpha = 0.9 * (1 - u * u); ctx.fillStyle = i % 3 ? '#BFE6E2' : '#F4EBC8';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.25, a, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.4, r * 0.28, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}

// ---------- the dashed Vanji outline ----------
// polylines in local units, base at y = 0, width +-460
function vanjiPolys() {
  const towers = [{ x: -400, w: 80, h: 250 }, { x: -205, w: 70, h: 215 }, { x: 0, w: 150, h: 330 }, { x: 205, w: 70, h: 215 }, { x: 400, w: 80, h: 250 }];
  const wallH = 150, top = [[-460, 0], [-460, -wallH]];
  let x = -460;
  for (const tw of towers) {
    const l = tw.x - tw.w / 2, r = tw.x + tw.w / 2;
    for (let m = x + 12; m + 24 < l; m += 44) top.push([m, -wallH], [m, -wallH - 24], [m + 22, -wallH - 24], [m + 22, -wallH]);
    top.push([l, -wallH], [l, -tw.h], [l - 8, -tw.h], [tw.x, -tw.h - tw.w * 0.45], [r + 8, -tw.h], [r, -tw.h], [r, -wallH]);
    x = r;
  }
  for (let m = x + 12; m + 24 < 460; m += 44) top.push([m, -wallH], [m, -wallH - 24], [m + 22, -wallH - 24], [m + 22, -wallH]);
  top.push([460, -wallH], [460, 0]);
  const gate = [[-46, 0], [-46, -120]]; for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; gate.push([Math.cos(a) * 46, -120 + Math.sin(a) * 46]); } gate.push([46, 0]);
  const win = []; for (const tx of [-400, 400]) win.push([[tx - 14, -170], [tx - 14, -200], [tx + 14, -200], [tx + 14, -170], [tx - 14, -170]]);
  return [top, gate, [[-480, 0], [480, 0]], ...win];
}
// dash segments (in drawing order) for the outline
const DASHES = (() => {
  const out = [], dash = 26, gap = 15;
  for (const pl of vanjiPolys()) {
    let carry = 0, on = true;
    for (let i = 0; i < pl.length - 1; i++) {
      const [ax, ay] = pl[i], [bx, by] = pl[i + 1], len = Math.hypot(bx - ax, by - ay);
      let s = 0;
      while (s < len) {
        const need = (on ? dash : gap) - carry, e = Math.min(len, s + need);
        if (on && e > s) out.push([ax + (bx - ax) * s / len, ay + (by - ay) * s / len, ax + (bx - ax) * e / len, ay + (by - ay) * e / len]);
        if (e - s >= need - 1e-6) { on = !on; carry = 0; } else carry += e - s;
        s = Math.max(e, s + 1e-6);
      }
    }
  }
  return out;
})();
// draw the outline: (x, y) base centre, scale s, reveal 0..1 (bottom-up), glow, crumble = seconds since crumbling began (<0 none)
function vanji(x, y, s, o = {}) {
  const reveal = o.reveal ?? 1, crumble = o.crumble ?? -1, a = o.a ?? 1, lt = o.lt ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.lineCap = 'round'; ctx.lineWidth = o.lw ?? 11;
  ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 22;
  const yCut = -480 * reveal;
  DASHES.forEach(([x0, y0, x1, y1], i) => {
    const my = (y0 + y1) / 2, mx = (x0 + x1) / 2;
    if (my < yCut) return;
    const flick = 0.75 + 0.25 * Math.sin(lt * 7 + i * 1.3);
    const dl = crumble < 0 ? -1 : crumble - (0.04 + ((my + 480) / 480) * 0.06 + rnd(i + 5) * 0.32 + (mx + 480) / 960 * 0.12);
    if (dl < 0) {
      ctx.strokeStyle = GOLD; ctx.globalAlpha = a * flick; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    } else { // breaks into falling grains
      ctx.shadowBlur = 0;
      for (let k = 0; k < 3; k++) {
        const vx = (rnd(i * 3 + k) - 0.5) * 120, t = dl, gx = lerp(x0, x1, (k + 0.5) / 3) + vx * t, gy = lerp(y0, y1, (k + 0.5) / 3) + 0.5 * 2600 * t * t;
        if (gy > 30) continue;
        ctx.globalAlpha = a; ctx.fillStyle = P.mix(GOLD, SANDBED, clamp(t * 3));
        const r = 7 - k; ctx.fillRect(gx - r, gy - r, r * 2, r * 2 + Math.min(18, t * 40));
      }
      ctx.shadowBlur = 22;
    }
  });
  ctx.restore();
}

// ---------- south Indian peninsula poster map (lon/lat polygons, rough) ----------
const LAND = [[73.6, 16], [74.6, 13.4], [74.75, 13.0], [74.95, 12.5], [75.2, 12.1], [75.5, 11.7], [75.75, 11.3], [75.9, 10.9], [76.05, 10.55], [76.2, 10.2], [76.25, 9.9], [76.3, 9.5],
  [76.45, 9.1], [76.6, 8.85], [76.9, 8.5], [77.2, 8.3], [77.55, 8.08], [77.8, 8.25], [78.1, 8.6], [78.15, 8.85], [78.35, 9.1], [78.9, 9.25], [79.3, 9.3], [79.0, 9.45], [78.95, 9.75], [79.15, 10.05],
  [79.35, 10.3], [79.85, 10.3], [79.85, 10.75], [79.8, 11.3], [79.75, 11.7], [79.85, 12.1], [80.1, 12.6], [80.25, 13.1], [80.3, 13.6], [80.1, 14.5], [80.2, 16]];
const BORDER = [[76.2, 11.75], [76.45, 11.5], [76.7, 11.2], [76.75, 10.8], [76.85, 10.6], [77.2, 10.4], [77.25, 10.0], [77.15, 9.6], [77.2, 9.2], [77.25, 8.8], [77.2, 8.45], [77.2, 8.3]];
const KERALA = [[75.0, 12.75], [74.95, 12.5], [75.2, 12.1], [75.5, 11.7], [75.75, 11.3], [75.9, 10.9], [76.05, 10.55], [76.2, 10.2], [76.25, 9.9], [76.3, 9.5], [76.45, 9.1], [76.6, 8.85], [76.9, 8.5],
  ...BORDER.slice().reverse(), [75.8, 12.2], [75.4, 12.6]];
const TNPOLY = [...BORDER, [77.55, 8.08], [77.8, 8.25], [78.1, 8.6], [78.15, 8.85], [78.35, 9.1], [78.9, 9.25], [79.3, 9.3], [79.0, 9.45], [78.95, 9.75], [79.15, 10.05], [79.35, 10.3], [79.85, 10.3],
  [79.85, 10.75], [79.8, 11.3], [79.75, 11.7], [79.85, 12.1], [80.1, 12.6], [80.25, 13.1], [80.3, 13.5], [79.6, 13.25], [79.0, 13.0], [78.5, 12.75], [77.8, 12.8], [77.5, 12.25], [76.8, 11.9]];
const KAVERI = [[76.4, 12.45], [77.0, 12.3], [77.55, 12.05], [77.75, 11.8], [77.72, 11.4], [77.85, 11.15], [78.1, 11.02], [78.45, 10.88], [78.75, 10.86], [79.1, 10.95], [79.45, 11.02], [79.85, 11.12]];
const AMARA = [[77.25, 10.3], [77.45, 10.5], [77.6, 10.62], [77.82, 10.8], [78.0, 10.92], [78.12, 11.0]];
const KARUR = [78.08, 10.96], KODUN = [76.22, 10.22];
function mproj(v) { return ([lon, lat]) => [v.cx + (lon - v.lon0) * v.k, v.cy - (lat - v.lat0) * v.k]; }
function poly(pts, pr) { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = pr(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); }
// pal: { sea, land, kerala, tn, river, ghats, wave }
function peninsula(v, pal, lt, o = {}) {
  const pr = mproj(v);
  ctx.fillStyle = pal.sea; ctx.fillRect(-300, -300, W + 600, H + 600);
  // sea wave dashes
  ctx.strokeStyle = pal.wave; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = ((rnd(i) * 1500 + lt * 14) % 1500) - 200, y = rnd(i + 30) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 10, x + 36, y); ctx.quadraticCurveTo(x + 54, y + 10, x + 72, y); ctx.stroke(); }
  // coast offset shadow then land
  ctx.save(); ctx.translate(10, 14); poly(LAND, pr); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill(); ctx.restore();
  poly(LAND, pr); ctx.closePath(); ctx.fillStyle = pal.land; ctx.fill();
  poly(KERALA, pr); ctx.closePath(); ctx.fillStyle = pal.kerala; ctx.fill();
  poly(TNPOLY, pr); ctx.closePath(); ctx.fillStyle = pal.tn; ctx.fill();
  if (o.fields) { // dusty rose field patches on the Tamil plain
    ctx.save(); poly(TNPOLY, pr); ctx.closePath(); ctx.clip(); ctx.fillStyle = ROSE;
    for (let i = 0; i < 16; i++) { const [x, y] = pr([77.6 + rnd(i + 3) * 2.4, 8.6 + rnd(i + 13) * 4]); ctx.beginPath(); ctx.ellipse(x, y, 40 + rnd(i) * 50, 20 + rnd(i + 1) * 22, -0.3, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // Ghats ridge along the border
  ctx.strokeStyle = pal.ghats; ctx.lineWidth = v.k * 0.12; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; poly(BORDER, pr); ctx.stroke();
  if (o.ridges) { ctx.fillStyle = pal.ghats; for (let i = 1; i < BORDER.length - 1; i++) { const [x, y] = pr(BORDER[i]); ctx.beginPath(); ctx.moveTo(x - 26, y + 14); ctx.lineTo(x - 2, y - 30); ctx.lineTo(x + 26, y + 14); ctx.closePath(); ctx.fill(); } }
  // rivers
  ctx.strokeStyle = pal.river; ctx.lineWidth = Math.max(5, v.k * 0.035);
  poly(KAVERI, pr); ctx.stroke(); ctx.lineWidth = Math.max(4, v.k * 0.026); poly(AMARA, pr); ctx.stroke();
  // Kerala backwaters
  if (o.backwaters) { ctx.strokeStyle = BACKW; ctx.lineWidth = 9; for (const [a, b] of [[[76.3, 10.05], [76.35, 9.55]], [[76.45, 9.4], [76.55, 9.0]], [[76.12, 10.5], [76.2, 10.3]]]) { const [x0, y0] = pr(a), [x1, y1] = pr(b); ctx.beginPath(); ctx.moveTo(x0 + 18, y0); ctx.lineTo(x1 + 18, y1); ctx.stroke(); } }
}
function pin(x, y, col, k, glow, lt) {
  if (k <= 0) return;
  const g = clamp(glow);
  if (g > 0) {
    const r = 120 + 26 * Math.sin(lt * 5);
    const gr = ctx.createRadialGradient(x, y - 70, 6, x, y - 70, r * 1.4); gr.addColorStop(0, `rgba(255,220,130,${0.75 * g})`); gr.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y - 70, r * 1.4, 0, TAU); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(10, 4, 26, 9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2A2420'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -70); ctx.stroke();
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(5, -84, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -90, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,240,0.6)'; ctx.beginPath(); ctx.arc(-11, -101, 10, 0, TAU); ctx.fill();
  ctx.restore();
}
// gold thread between two pin heads, plucked at tp (seconds in lt)
function thread(a, b, lt, tp, amp = 46, p = 1) {
  if (p <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const dt = lt - tp, A = dt < 0 ? 0 : amp * Math.exp(-dt * 4) * Math.sin(dt * 48);
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 16;
  ctx.beginPath();
  for (let i = 0; i <= 40 * p; i++) { const u = i / 40, w = A * Math.sin(Math.PI * u); const x = a[0] + dx * u + nx * w, y = a[1] + dy * u + ny * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  if (A !== 0) { ctx.globalAlpha = 0.3; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, w = -A * 0.7 * Math.sin(Math.PI * u); const x = a[0] + dx * u + nx * w, y = a[1] + dy * u + ny * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
}

// ---------- a3: night riverbed + crumbling city ----------
function crumbleScene(lt, cr) {
  P.bg(lt, { bands: ['#0E1428', '#141B33', NIGHT, '#262B4A'], sun: null, horizon: 1200 });
  for (let i = 0; i < 46; i++) glint(rnd(i + 5) * W, 120 + rnd(i + 15) * 900, 8 + rnd(i) * 10, 0.3 + 0.5 * Math.max(0, Math.sin(lt * 4 + i)));
  // dark sand bed with faint teal channels
  ctx.fillStyle = '#3A3444'; ctx.fillRect(-300, 1200, W + 600, H);
  ctx.strokeStyle = 'rgba(79,163,165,0.45)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (const [x0, x1] of [[200, -100], [620, 900], [480, 300]]) { ctx.beginPath(); ctx.moveTo(x0, 1210); ctx.quadraticCurveTo((x0 + x1) / 2 + 120, 1380, x1, 1700); ctx.stroke(); }
  // growing sand heap under the city
  const hp = clamp(cr / 0.9), hh = 30 + 150 * eo(hp);
  ctx.fillStyle = SANDBED; ctx.beginPath(); ctx.moveTo(40, 1215); ctx.quadraticCurveTo(540, 1215 - hh * 2, 1040, 1215); ctx.closePath(); ctx.fill();
  ctx.fillStyle = RIPPLE; ctx.beginPath(); ctx.moveTo(300, 1215); ctx.quadraticCurveTo(640, 1215 - hh * 1.3, 1040, 1215); ctx.closePath(); ctx.fill();
  vanji(540, 1180, 1.05, { crumble: cr, lt });
  // dust puff drifting up off the heap
  ctx.fillStyle = 'rgba(230,203,142,0.25)';
  for (let i = 0; i < 9; i++) { const u = clamp((cr - 0.2 - i * 0.05) / 0.8); if (u <= 0) continue; ctx.beginPath(); ctx.arc(160 + i * 95, 1200 - u * 140, 30 + u * 70, 0, TAU); ctx.fill(); }
}

// ---------- a4: Karur riverbed travel poster ----------
const HZK = 900;
function karurPoster(lt) {
  P.bg(lt, { bands: ['#F7E2B6', '#F4CE9A', '#EDB487', '#E59F7A'], sun: [300, 560, 130], sunCol: '#FCEBC4', horizon: HZK });
  // low granite hillocks
  ctx.fillStyle = GRANITE;
  for (const [x, w, h] of [[120, 200, 70], [330, 140, 46], [760, 240, 92], [980, 160, 58]]) { ctx.beginPath(); ctx.ellipse(x, HZK + 4, w, h, 0, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = '#9C8E80'; ctx.beginPath(); ctx.ellipse(720, HZK + 4, 120, 70, 0, Math.PI, Math.PI * 1.5); ctx.fill();
  // fields band (ochre + dusty rose) left and right of the riverbed
  const bands = [OCHRE, ROSE, '#D2A86C', ROSE, OCHRE];
  let y = HZK; for (let i = 0; i < bands.length; i++) { const h = 16 + i * 10; ctx.fillStyle = bands[i]; ctx.fillRect(-300, y, W + 600, h + 2); y += h; }
  ctx.fillStyle = '#C49A62'; ctx.fillRect(-300, y, W + 600, H);
  // the very wide sand bed widening toward the viewer
  const bed = new Path2D(); bed.moveTo(400, HZK + 8); bed.lineTo(700, HZK + 8); bed.bezierCurveTo(900, 1100, 1250, 1300, 1400, 1700); bed.lineTo(1400, H + 300); bed.lineTo(-320, H + 300); bed.lineTo(-320, 1600); bed.bezierCurveTo(-150, 1250, 260, 1080, 400, HZK + 8); bed.closePath();
  ctx.fillStyle = SANDBED; ctx.fill(bed);
  ctx.save(); ctx.clip(bed);
  // ripples in perspective rows
  ctx.strokeStyle = RIPPLE; ctx.lineCap = 'round';
  for (let r = 0; r < 18; r++) { const yy = HZK + 20 + Math.pow(r / 18, 1.8) * 900, w = 20 + (yy - HZK) * 0.12; ctx.lineWidth = 2 + (yy - HZK) * 0.006; for (let i = 0; i < 7; i++) { const x = rnd(r * 7 + i) * 1100; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + w / 2, yy - w * 0.12, x + w, yy); ctx.stroke(); } }
  // braided teal channels
  const ch = [[[540, HZK + 10], [470, 1050], [700, 1200], [560, 1950]], [[560, HZK + 10], [700, 1020], [860, 1300], [1150, 1700]], [[520, HZK + 10], [380, 1080], [120, 1250], [-60, 1650]], [[600, 1050], [450, 1300], [300, 1500], [380, 1950]]];
  ch.forEach((c, i) => {
    ctx.strokeStyle = TEAL; ctx.lineWidth = 10 + i * 3;
    for (let s = 0; s < 24; s++) { // widen with depth
      const u0 = s / 24, u1 = (s + 1) / 24, B = (u) => { const v = 1 - u; return [v * v * v * c[0][0] + 3 * v * v * u * c[1][0] + 3 * v * u * u * c[2][0] + u * u * u * c[3][0], v * v * v * c[0][1] + 3 * v * v * u * c[1][1] + 3 * v * u * u * c[2][1] + u * u * u * c[3][1]]; };
      const [x0, y0] = B(u0), [x1, y1] = B(u1); ctx.lineWidth = 4 + (y0 - HZK) * 0.07;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (s % 3 === 1) { ctx.save(); ctx.strokeStyle = 'rgba(250,240,220,0.6)'; ctx.lineWidth = 2 + (y0 - HZK) * 0.01; const k = (Math.sin(lt * 3 + s + i) + 1) / 2; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, k * 0.5), lerp(y0, y1, k * 0.5)); ctx.lineTo(lerp(x0, x1, k * 0.5 + 0.4), lerp(y0, y1, k * 0.5 + 0.4)); ctx.stroke(); ctx.restore(); }
    }
  });
  ctx.restore();
  // palmyras on both banks
  for (const [x, yy, s] of [[90, 1010, 0.42], [190, 990, 0.32], [880, 1000, 0.38], [990, 1030, 0.5], [40, 1250, 0.85], [1060, 1340, 1.0]]) palmyra(x, yy, s, lt, PALMYRA);
  for (let i = 0; i < 6; i++) palmyra(140 + i * 160 + rnd(i) * 60, HZK + 6, 0.1 + rnd(i + 3) * 0.06, lt + i, '#6A6A48');
}

// ---------- a6: palm-leaf manuscript ----------
function leafScene(lt, rise, tVan) {
  P.bg(lt, { bands: ['#151B33', NIGHT, '#2E2440', '#47293C', '#6A3438'], sun: null, horizon: 1180 });
  // lamp glow
  const lx = 920, ly = 1150;
  const gg = ctx.createRadialGradient(lx, ly - 60, 20, lx, ly - 60, 900); gg.addColorStop(0, 'rgba(255,190,100,0.45)'); gg.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = gg; ctx.fillRect(-300, -300, W + 600, H + 600);
  // dark teak table
  ctx.fillStyle = '#3A2418'; ctx.fillRect(-300, 1180, W + 600, H); ctx.fillStyle = '#4A2E1E'; ctx.fillRect(-300, 1180, W + 600, 14);
  ctx.strokeStyle = 'rgba(20,10,6,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-300, 1230 + i * 40); ctx.quadraticCurveTo(540, 1220 + i * 44, W + 300, 1240 + i * 40); ctx.stroke(); }
  // wooden cover board + palm-leaf strips (blank), cord through two holes
  ctx.save(); ctx.translate(500, 1290); ctx.rotate(-0.04);
  ctx.fillStyle = '#5A341E'; ctx.beginPath(); ctx.roundRect(-470, 40, 940, 70, 18); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const yy = 30 - i * 26, sh = Math.sin(lt * 0.9 + i) * 2, fan = (i - 2) * 0.012;
    ctx.save(); ctx.translate(0, yy); ctx.rotate(fan);
    ctx.fillStyle = 'rgba(30,15,8,0.35)'; ctx.beginPath(); ctx.roundRect(-452, 6 + sh, 904, 76, 38); ctx.fill();
    ctx.fillStyle = i % 2 ? '#D9C08A' : '#E2CC98'; ctx.beginPath(); ctx.roundRect(-460, sh, 904, 74, 37); ctx.fill();
    ctx.strokeStyle = '#A8884F'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(168,136,79,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-420, 20 + sh); ctx.lineTo(400, 20 + sh); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#3A2418'; for (const hx of [-260, 250]) { ctx.beginPath(); ctx.arc(hx, -60, 9, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#8A4A26'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-260, -60); ctx.bezierCurveTo(-300, 40, -480, 90, -560, 160); ctx.stroke();
  ctx.restore();
  // small clay lamp
  ctx.fillStyle = '#8A4A2A'; ctx.beginPath(); ctx.ellipse(lx, ly + 10, 60, 22, 0, 0, Math.PI); ctx.lineTo(lx - 60, ly + 10); ctx.fill();
  ctx.fillStyle = '#6A3820'; ctx.beginPath(); ctx.ellipse(lx, ly + 10, 60, 12, 0, 0, TAU); ctx.fill();
  const fl = Math.sin(lt * 9) * 4;
  ctx.fillStyle = '#FFD15C'; ctx.beginPath(); ctx.moveTo(lx + 40, ly + 4); ctx.quadraticCurveTo(lx + 56 + fl, ly - 30, lx + 44 + fl, ly - 66); ctx.quadraticCurveTo(lx + 30, ly - 30, lx + 40, ly + 4); ctx.fill();
  ctx.fillStyle = '#FFF2C0'; ctx.beginPath(); ctx.ellipse(lx + 44, ly - 14, 7, 16, 0, 0, TAU); ctx.fill();
  // the city rises out of the leaves
  if (rise > 0) {
    const base = lerp(1200, 1040, eo(rise));
    const lg = ctx.createLinearGradient(0, base, 0, base - 600); lg.addColorStop(0, `rgba(232,176,74,${0.35 * rise})`); lg.addColorStop(1, 'rgba(232,176,74,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(60, base + 40); ctx.lineTo(1020, base + 40); ctx.lineTo(1080, base - 600); ctx.lineTo(0, base - 600); ctx.closePath(); ctx.fill();
    vanji(520, base, 0.95, { reveal: clamp(rise * 1.3), lt, a: clamp(rise * 3) });
    ctx.save();
    for (let i = 0; i < 30; i++) { const u = ((lt * 0.35 + rnd(i)) % 1); ctx.globalAlpha = rise * (1 - u) * 0.9; ctx.fillStyle = GOLD; const s = 3 + rnd(i + 4) * 5; ctx.fillRect(80 + rnd(i + 9) * 900 + Math.sin(lt * 2 + i) * 20, base - u * 640, s, s); }
    ctx.restore();
  }
}

const HIT = 0.05;
export function buildA(add, cue) {
  const t = {
    two: Wd('two', 0), lost: Wd('lost', 0), cap: Wd('capital', 0), stop: Wd('stop', 1), kar1: Wd('karur', 1),
    vanji: Wd('vanji', 2), chera: Wd('chera', 2), here: Wd('here', 3), kar3: Wd('karur', 3), oth: Wd('others', 3), ker: Wd('kerala', 3),
  };
  const a2 = t.two - 0.04, a3 = t.lost - 0.12, a4 = Le(0) + 0.02, a5 = t.kar1 - 0.2, a6 = L(2) - 0.05, a7 = L(3) - 0.1;

  // A1 · 0.0 HOOK: top-down pan swirl, coin flash, spray at camera
  add({ id: 'a1-pan', at: 0, cam: [540, 860], zoom: 0.08, note: 'extreme top-down close on a round wooden panning dish floating on a night-indigo river: teal water + pale-gold sand spiral, a square copper coin edge flashes, spray droplets fly at camera; gold burst + cream flash + shake at 0.05; no face', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 36, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    panScene(lt + 0.6, { spin: 2.2, coin: 0.7 + 0.5 * Math.max(0, 1 - Math.abs(lt - HIT - 0.08) / 0.25), spray: lt + 0.18, rot: -0.35 + lt * 0.5 });
    P.burst(PX, PY - 40, lt, HIT, { col: GOLD, r: 660, n: 16 });
    ctx.restore();
    P.flash(0.6 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), '#FFF0C8');
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.8, dur: 1.5 }); cue(0.08, 'whoosh', { gain: 0.6 }); cue(0.12, 'sparkle', { gain: 0.4 });

  // A2 · two glowing pins on a dark poster map, taut gold thread twangs
  const V2 = { cx: 540, cy: 840, lon0: 77.15, lat0: 10.6, k: 420 };
  add({ id: 'a2-thread', at: a2, cam: [540, 820], zoom: 0.06, note: 'dark night poster map close: a gold pin on the dry Tamil plain (Karur) and a green pin on the Kerala coast, a taut gold thread between them plucked and twanging', draw: (lt) => {
    peninsula(V2, { sea: '#121A30', land: '#2B2F48', kerala: '#21402F', tn: '#3E3548', river: '#2E6A70', ghats: '#1A2236', wave: 'rgba(120,150,200,0.18)' }, lt, { ridges: true });
    const pr = mproj(V2), k = pr(KARUR), e = pr(KODUN);
    const pk = P.pop(lt, 0.02, 0.3), pe = P.pop(lt, 0.12, 0.3);
    thread([e[0], e[1] - 90], [k[0], k[1] - 90], lt, 0.32, 60, inn(lt, 0.12, 0.2));
    pin(e[0], e[1], KGREEN, pe, 0.8, lt); pin(k[0], k[1], GOLD, pk, 0.9, lt);
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(a2 + 0.02, 'pop', { gain: 0.6 }); cue(a2 + 0.12, 'pop', { gain: 0.5 }); cue(a2 + 0.32, 'zip', { gain: 0.5 });

  // A3 · the dashed gold city crumbles into sand
  add({ id: 'a3-crumble', at: a3, cam: [540, 1000], zoom: 0.05, note: 'night riverbed: the dashed glowing gold walled-city outline (low towers, arched gate) crumbles dash by dash into falling sand grains that heap up below; LOST CAPITAL?', draw: (lt) => {
    crumbleScene(lt, lt - 0.12);
    P.tag('LOST CAPITAL?', 540, 330, lt, Math.max(0.05, t.cap - a3), { size: 84, bg: '#5A1E2B', rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3 + 0.12, 'rumble', { gain: 0.45, dur: 1.0 }); cue(a3 + 0.2, 'slide', { gain: 0.4 }); cue(t.cap, 'thud', { gain: 0.55 });

  // A4 · drawMini over the dimmed Karur riverbed poster, then STOP 17 / 38
  const miniD = t.stop - 0.05 - a4;
  add({ id: 'a4-karur', at: a4, cam: [540, 1000], zoom: 0.04, note: 'drawMini (Karur 17 / 38) over the dimmed travel poster, card leaves: very wide pale-gold Amaravathi sand bed with braided teal channels, ochre and dusty-rose fields, palmyras, granite hillocks, morning sun; STOP 17 / 38 ticket', draw: (lt) => {
    karurPoster(lt);
    P.flash(0.55 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 17, lt, d: miniD, w: 640, h: 800, y: 800 });
    P.ticket(780, 1330, lt, t.stop - a4 - 0.1, 17);
    P.grain(); P.border();
  } });
  cue(a4 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.25, 'tock', { gain: 0.7 });

  // A5 · map zoom to district 17
  add({ id: 'a5-zoom', at: a5, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Karur (ep 17)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 17, lt, d });
  } });
  cue(a5, 'whoosh', { gain: 0.5 });

  // A6 · blank palm leaves, the dashed Vanji outline rises out of them
  add({ id: 'a6-leaf', at: a6, cam: [520, 1050], zoom: 0.035, note: 'night, small clay lamp: a bundle of blank palm-leaf strips on dark teak; at "Vanji" the dashed glowing gold walled-city outline rises out of the leaves with gold motes; VANJI, CHERA CAPITAL', draw: (lt) => {
    const tv = t.vanji - a6 - 0.1;
    leafScene(lt, clamp((lt - tv) / 0.9), tv);
    P.tag('VANJI', 540, 250, lt, t.vanji - a6 + 0.1, { size: 120, bg: '#5A1E2B', rot: -0.04 });
    P.tag('CHERA CAPITAL', 540, 430, lt, t.chera - a6, { size: 56, bg: '#7A5230', rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.4 }); cue(t.vanji - 0.1, 'swell', { gain: 0.5, dur: 2.0 }); cue(t.vanji + 0.1, 'thud', { gain: 0.45 }); cue(t.chera, 'pop', { gain: 0.5 });

  // A7 · daylight poster map: Karur lights, then the Kerala pin
  const V7 = { cx: 560, cy: 760, lon0: 77.5, lat0: 10.6, k: 190 };
  add({ id: 'a7-pins', at: a7, cam: [520, 760], zoom: 0.04, note: 'daylight gouache poster map of the south Indian peninsula: ochre Tamil plain with rose fields, green Kerala coast with backwaters, Ghats ridge, teal Kaveri + Amaravathi; Karur pin lights gold at "here" (KARUR), Kerala pin at "Kerala" (KERALA), gold thread between', draw: (lt) => {
    peninsula(V7, { sea: '#2E8C93', land: '#CDB48A', kerala: KGREEN, tn: OCHRE, river: TEAL, ghats: '#4E6A4A', wave: 'rgba(234,242,228,0.45)' }, lt, { fields: true, ridges: true, backwaters: true });
    const pr = mproj(V7), k = pr(KARUR), e = pr(KODUN);
    for (const [lo, la, s] of [[78.6, 9.6, 0.12], [78.9, 11.6, 0.1], [78.2, 12.2, 0.1], [79.3, 10.6, 0.11]]) { const [x, y] = pr([lo, la]); palmyra(x, y, s, lt, PALMYRA); }
    for (const [lo, la] of [[76.5, 9.3], [75.85, 11.2], [76.75, 8.7]]) { const [x, y] = pr([lo, la]); P.palm(x, y, 0.13, lt, G.palmDk); }
    const lh = t.here - a7, le = t.ker - a7;
    const pk = P.pop(lt, lh - 0.05, 0.35), pe = P.pop(lt, le - 0.05, 0.35);
    thread([k[0], k[1] - 90], [e[0], e[1] - 90], lt, le + 0.1, 30, inn(lt, le, 0.3));
    P.burst(k[0], k[1] - 90, lt, lh, { col: GOLD, r: 220, n: 12 });
    P.burst(e[0], e[1] - 90, lt, le, { col: '#8FD08F', r: 200, n: 12 });
    pin(k[0], k[1], GOLD, pk, inn(lt, lh, 0.3), lt);
    pin(e[0], e[1], KGREEN, pe, inn(lt, le, 0.3), lt);
    P.tag('KARUR', k[0] - 20, k[1] - 220, lt, t.kar3 - a7, { size: 62, bg: '#A4553A', rot: -0.04 });
    P.tag('KERALA', e[0] + 120, e[1] + 260, lt, le + 0.05, { size: 62, bg: KGREEN, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a7, 'slide', { gain: 0.4 }); cue(t.here, 'thud', { gain: 0.5 }); cue(t.here + 0.05, 'sparkle', { gain: 0.4 }); cue(t.kar3, 'pop', { gain: 0.5 });
  cue(t.ker, 'thud', { gain: 0.5 }); cue(t.ker + 0.1, 'zip', { gain: 0.4 });
}
