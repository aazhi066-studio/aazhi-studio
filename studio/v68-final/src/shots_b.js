// v68 part B: lines 4-7 + silent beat 1 (L(4)=12.914 -> L(8)=25.354). AAZHI 38 #36 Chengalpattu: the Seven Pagodas, legend vs record.
// b1-six      moonlit night: the one shore temple lit cold-blue on its rocks at the left, flat dark sea, on the horizon six pale
//             cyan ghost outlines flicker in and out like a mirage; slow push toward the horizon (WHERE ARE THE OTHER SIX?)
// b2-visitor  warm late afternoon beach, 1770s: the faceless English visitor (navy coat, tricorn) sits on a granite boulder with
//             an open notebook (BLANK pages); a faceless local fisherman (bare chest, white veshti) beside a three-log boat points
//             out to sea (AROUND 1772, WILLIAM CHAMBERS, small ENGLISH VISITOR · PUBLISHED 1788)
// b3-legend   the legend as a painted panel: a whole city of plain granite towers on the shore under a golden sky; at 'swallowed'
//             the sea rises like a curtain from the bottom and covers it to the tower tips (THE LOCAL STORY, small LEGEND; SWALLOWED)
// b4-myth     the visitor's notebook held open over the sand (blank cream pages, brown cover): a pale sketched outline of the
//             drowned city on the page fades away while sand grains blow across (MOST SCHOLARS: A MYTH).
//             SILENT BEAT 24.40-25.30: no cues, no new tags: the empty page, calm flat horizon, gentle slow push.
// Rules: faceless figures, no religious symbols, no lettering except UPPERCASE tags; deterministic (rnd only, no Math.random).
import * as P from './poster.js';
import { C, shoreTemple, ghostTower, seaPlane, sunkenCity } from './shots_a.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const mix = P.mix;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const fract = (v) => v - Math.floor(v);
function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); }
function stroke(pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
function glow(x, y, r, hex, a) {
  if (a <= 0) return; const rgb = hexRgb(hex), g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.5, `rgba(${rgb},${clamp(a) * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function sky(bands, horizon, lt) {
  const n = bands.length, top = -200, hh = (horizon - top) / n;
  ctx.fillStyle = bands[n - 1]; ctx.fillRect(-300, -300, W + 600, horizon + 300);
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, top + i * hh + Math.sin(lt * 0.5 + i) * 3, W + 600, hh + 6); });
}
// grain + border at the identity transform, so the camera never moves the poster frame
function fin() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); P.grain(); P.border(); ctx.restore(); }
// tags at the identity transform: their placement (inside the frame, y 110-1450) is exact whatever the camera does
function tag(text, x, y, lt, t0, o) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); P.tag(text, x, y, lt, t0, o); ctx.restore(); }

// ======================================================================= b1: the six on the horizon (night)
const B1H = 1010;   // horizon
function drawB1(lt, d) {
  const tWh = Wd('where', 4) - L(4);
  sky([C.night[0], mix(C.night[0], C.night[1], 0.5), C.night[1], mix(C.night[1], '#2E4268', 0.6)], B1H, lt);
  for (let i = 0; i < 70; i++) {
    const x = 60 + rnd(i * 1.7) * (W - 120), y = 80 + rnd(i * 2.9 + 4) * (B1H - 260), a = 0.3 + 0.3 * Math.sin(lt * 2.2 + i * 1.3);
    ctx.fillStyle = `rgba(243,235,208,${clamp(a)})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
  // the moon high right, soft halo
  glow(840, 560, 260, C.moon, 0.22);
  ell(840, 560, 58, 58, C.moon);
  seaPlane(B1H, lt, { night: true, calm: 0.85, moonX: 840 });
  // six ghosts on the horizon: they fade in and out like a mirage, each on its own slow phase
  const GX = [530, 615, 700, 785, 870, 955];
  GX.forEach((x, i) => {
    const ph = Math.sin(lt * 2.1 + i * 1.7) * 0.5 + 0.5;
    const intro = seg(lt, 0.05 + i * 0.08, 0.55 + i * 0.08);
    const a = intro * (0.28 + 0.62 * ph);
    const s = 0.3 + (i % 2) * 0.05;
    ghostTower(x, B1H + 4, s, lt, { flicker: 0.6 + 0.4 * ph, a });
  });
  // the near shore at left: dark wet rocks + sand, the one solid temple lit cold-blue by the moon
  poly([[-200, 1190], [60, 1150], [300, 1140], [470, 1160], [560, 1210], [520, 1260], [-200, 1300]], '#2A3446');
  poly([[-200, 1250], [200, 1236], [460, 1250], [700, 1300], [1300, 1360], [1300, 2200], [-200, 2200]], '#3A3A44');
  poly([[-200, 1250], [200, 1236], [460, 1250], [700, 1300], [1300, 1360], [1300, 1376], [700, 1318], [460, 1268], [200, 1254], [-200, 1268]], mix('#5FA8A3', '#3A3A44', 0.4));
  shoreTemple(300, 1200, 0.72, lt, { light: 'right', wet: 0.4, tint: ['#5A7AA8', 0.45] });
  glow(330, 980, 340, '#9FC0E8', 0.08);
  tag('WHERE ARE THE OTHER SIX?', 540, 290, lt, tWh, { size: 52, bg: C.crimson, rot: -0.03 });
  P.vignette(0.45);
}

// ======================================================================= b2: the visitor and the fisherman (1770s)
const COAT = C.navy, COATDK = mix(C.navy, '#000000', 0.3), PALE = '#E6C3A0', BREECH = '#2B2626';
function boulder(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(10, 6, 190, 26, 'rgba(60,40,20,0.25)');
  poly([[-180, 0], [-170, -70], [-120, -130], [-30, -158], [70, -150], [150, -104], [186, -40], [180, 0]], C.granite[0]);
  poly([[-30, -158], [70, -150], [150, -104], [186, -40], [180, 0], [60, 0], [40, -80]], C.granite[1]);
  poly([[-170, -70], [-120, -130], [-30, -158], [-50, -128], [-120, -96]], C.granite[2]);
  ctx.restore();
}
// the seated visitor, facing right; (x,y) = the seat (top of the boulder); notebook open on his knee, BLANK pages
function visitor(x, y, s, lt) {
  const br = Math.sin(lt * 1.6) * 2;   // breathing
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // far leg (darker) + near leg: thigh forward, shin down, black shoe
  stroke([[0, -10], [88, -16], [96, 118]], mix(BREECH, '#000000', 0.3), 30);
  stroke([[10, -4], [100, -6], [112, 124]], BREECH, 32);
  stroke([[104, 70], [112, 120]], '#E9E0CC', 24);       // pale stocking
  ell(96, 132, 30, 12, '#141012'); ell(124, 134, 30, 12, '#141012');
  // coat tail hanging over the boulder behind him
  poly([[-48, -30], [-10, -30], [-6, 50], [-58, 44]], COATDK);
  // torso (coat), slight forward lean
  ctx.save(); ctx.translate(0, br * 0.3); ctx.rotate(0.08);
  poly([[-46, 0], [-40, -150], [-8, -168], [30, -160], [44, -120], [40, 0]], COAT);
  poly([[10, -160], [30, -160], [44, -120], [40, 0], [22, 0]], COATDK);
  // cream shirt front + cravat at the neck
  poly([[2, -162], [22, -160], [24, -110], [8, -104]], '#EFE6D0');
  ell(12, -160, 14, 8, '#EFE6D0');
  // far arm (holds the notebook from below) and near arm with a plain pencil
  stroke([[-10, -140], [36, -80], [92, -60]], COATDK, 24);
  // head (faceless) + dark tricorn
  ell(8, -196, 30, 32, PALE);
  poly([[-46, -206], [8, -250], [62, -208], [10, -220]], '#1C1818');
  poly([[-30, -214], [8, -242], [44, -214], [8, -224]], mix('#1C1818', '#FFFFFF', 0.08));
  ctx.restore();
  // the open notebook resting on the knee (BLANK cream pages, brown cover)
  ctx.save(); ctx.translate(108, -38); ctx.rotate(-0.22);
  poly([[-64, 4], [0, 12], [64, 4], [62, -6], [0, 2], [-62, -6]], C.cover);
  poly([[-60, -4], [-2, 2], [-2, -38], [-56, -46]], C.page);
  poly([[2, 2], [60, -4], [56, -46], [2, -38]], mix(C.page, '#C9B98F', 0.25));
  stroke([[0, 2], [0, -38]], mix(C.page, '#7A5A40', 0.4), 2);
  ctx.restore();
  // near arm on top, hand with a short plain pencil over the page
  stroke([[22, -150], [60, -96], [118, -82]], COAT, 26);
  ell(124, -80, 13, 11, PALE);
  stroke([[124, -84], [146, -102]], '#6A4A2A', 5);
  ctx.restore();
}
// faceless fisherman: P.person in dark skin, pointing; white veshti wrapped from waist to shin
function fisherman(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(lt * 1.1) * 0.006);
  P.person(0, 0, s, { col: C.skin, pose: 'point', t: lt });
  ctx.scale(s, s);
  poly([[-54, -168], [54, -168], [50, -40], [8, -34], [-50, -40]], C.veshti);
  poly([[10, -168], [54, -168], [50, -40], [26, -38]], mix(C.veshti, '#B8AC90', 0.35));
  stroke([[-50, -160], [50, -160]], mix(C.veshti, '#8A7A60', 0.5), 6);
  ctx.restore();
}
// plain three-log catamaran-style boat lying on the wet sand, lashed with rope (no sail)
function logBoat(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 26, 260, 18, 'rgba(40,30,20,0.3)');
  const WOOD = ['#5E3E28', '#7A5236', '#8E6442'];
  for (let k = 0; k < 3; k++) {
    const yy = -k * 20;
    poly([[-240, yy], [-230, yy - 22], [180, yy - 22], [240, yy - 44 + k * 4], [250, yy - 30 + k * 4], [196, yy + 2]], WOOD[k]);
    poly([[-240, yy], [196, yy + 2], [196, yy - 6], [-236, yy - 6]], mix(WOOD[k], '#000000', 0.25));
    ell(-238, yy - 11, 6, 11, mix(WOOD[k], '#D8B48A', 0.3));
  }
  // rope lashings
  for (const lx of [-150, 10, 150]) { stroke([[lx, 4], [lx + 6, -66]], '#2E2218', 7); stroke([[lx - 4, -20], [lx + 10, -26]], '#2E2218', 4); }
  ctx.restore();
}
function drawB2(lt, d) {
  const t72 = Wd('1772', 5) - L(5), tWi = Wd('William', 5) - L(5);
  const HZ = 860;
  P.bg(lt, { bands: [C.dawn[0], mix(C.dawn[0], C.dawn[1], 0.5), C.dawn[1], mix(C.dawn[1], C.dawn[2], 0.5)], sun: [840, 700, 105], sunCol: C.sun, horizon: HZ });
  seaPlane(HZ, lt, { calm: 0.6 });
  // sun glitter on the water
  for (let i = 0; i < 10; i++) alpha(0.55 - i * 0.04, () => ell(840 + Math.sin(lt * 1.5 + i * 2.1) * (8 + i * 3), HZ + 14 + i * i * 2.2, 30 + i * 8, 3, C.sun));
  // a small far headland at the right with the one temple (the place)
  poly([[760, 1040], [840, 1004], [1040, 996], [1300, 1010], [1300, 1060], [760, 1060]], mix(C.sandDk, C.dawn[2], 0.25));
  shoreTemple(930, 1006, 0.17, lt, { light: 'left', a: 0.9 });
  // wet sand + foam line, then dry sand
  poly([[-200, 1060], [400, 1046], [1300, 1052], [1300, 2200], [-200, 2200]], C.wet);
  stroke([[-200, 1056], [200, 1048 + Math.sin(lt * 1.4) * 4], [600, 1050], [1000, 1046 + Math.sin(lt * 1.4 + 1) * 4], [1300, 1052]], C.foam, 7);
  for (let i = 0; i < 8; i++) alpha(0.35, () => ell(80 + i * 140 + Math.sin(i * 3) * 40, 1090 + (i % 3) * 18, 60, 3, mix(C.wet, '#FFFFFF', 0.35)));
  poly([[-200, 1150], [200, 1136], [600, 1146], [1000, 1130], [1300, 1140], [1300, 2200], [-200, 2200]], C.sand);
  poly([[-200, 1300], [300, 1290], [700, 1310], [1300, 1296], [1300, 2200], [-200, 2200]], mix(C.sand, C.sandDk, 0.25));
  for (let i = 0; i < 26; i++) ell(60 + rnd(i * 4.1) * 960, 1170 + rnd(i * 2.3) * 300, 10 + rnd(i) * 14, 3, mix(C.sand, C.sandDk, 0.5));
  // the boat behind the fisherman
  logBoat(780, 1262, 0.82);
  // visitor on his boulder at the left, the fisherman centre-right pointing out to sea
  boulder(250, 1420, 1.0);
  visitor(220, 1268, 1.12, lt);
  fisherman(640, 1430, 1.02, lt);
  P.vignette(0.3);
  tag('AROUND 1772', 400, 270, lt, t72, { size: 70, bg: C.crimson, rot: -0.04 });
  tag('WILLIAM CHAMBERS', 560, 430, lt, tWi, { size: 60, bg: C.navy, fg: C.cream, rot: 0.02 });
  tag('ENGLISH VISITOR · PUBLISHED 1788', 560, 540, lt, tWi + 0.3, { size: 32, bg: C.ink, fg: C.cream, rot: -0.02 });
}

// ======================================================================= b3: the legend, the city swallowed
function drawB3(lt, d) {
  const tSw = Wd('swallowed', 6) - L(6);
  const water = seg(lt, tSw, tSw + 1.3);   // sunkenCity eases it itself
  const GR = 1250;
  P.bg(lt, { bands: [C.dawn[0], mix(C.dawn[0], C.dawn[1], 0.5), C.dawn[1], mix(C.dawn[1], C.dawn[2], 0.4), C.dawn[2]], sun: [540, 560, 150], sunCol: C.sun, horizon: GR });
  // far hills behind the city
  P.hills(1080, mix(C.dawn[2], C.granite[1], 0.45), 7, 40);
  poly([[-200, GR - 30], [1300, GR - 40], [1300, 2200], [-200, 2200]], C.sand);
  // foreground sea in front of the city (the shore); the rising curtain (sunkenCity water) covers it from below
  seaPlane(GR + 70, lt, { calm: 0.5 });
  sunkenCity(540, GR, 0.86, lt, { water, below: 900 });
  // once under, the drowned city lingers as faint ghost outlines below the surface
  const gk = seg(lt, tSw + 1.0, tSw + 1.6);
  if (gk > 0) sunkenCity(540, GR, 0.86, lt, { ghost: true, a: 0.3 * gk, flicker: 0.2 });
  // a few bubbles rise as the city goes under
  const bk = seg(lt, tSw + 0.3, tSw + 1.6);
  if (bk > 0) for (let i = 0; i < 18; i++) {
    const u = fract(rnd(i * 3.3) + lt * (0.4 + rnd(i) * 0.3));
    alpha((1 - u) * Math.sin(bk * Math.PI) * 0.8, () => { ctx.strokeStyle = C.foam; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(160 + rnd(i * 7.1) * 760, 1500 - u * 500, 5 + rnd(i * 2) * 8, 0, TAU); ctx.stroke(); });
  }
  P.vignette(0.35);
  tag('THE LOCAL STORY', 470, 250, lt, 0.08, { size: 58, bg: C.ink, fg: C.sun, rot: -0.04 });
  tag('LEGEND', 700, 360, lt, 0.38, { size: 36, bg: C.dawn[2], fg: C.cream, rot: 0.03 });
  tag('SWALLOWED', 540, 520, lt, tSw, { size: 88, bg: C.crimson, rot: -0.03 });
}

// ======================================================================= b4: the notebook, the myth fades
const NB = { cx: 540, cy: 1080 };
// page quads (slight perspective: the book is tilted away from us)
const PG_L = [[150, 860], [528, 880], [528, 1330], [120, 1300]];
const PG_R = [[552, 880], [930, 860], [960, 1300], [552, 1330]];
function pageMap(q, u, v) {   // bilinear point on a page quad: u across, v down
  const top = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], bot = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)];
  return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)];
}
// the pale sketch of the drowned city (stepped towers + wave lines) drawn in page coordinates; a = fade
function sketch(q, lt, a, seed) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#8C7B66'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const towers = seed ? [[0.22, 0.42, 0.16], [0.5, 0.3, 0.2], [0.78, 0.46, 0.14]] : [[0.25, 0.36, 0.18], [0.55, 0.48, 0.13], [0.8, 0.4, 0.15]];
  for (const [u0, top, w] of towers) {
    const base = 0.72, tiers = 4, th = (base - top) / tiers;
    ctx.beginPath();
    let pts = [];
    for (let k = 0; k < tiers; k++) {
      const hw = w * (1 - k * 0.2) / 2, y0 = base - k * th, y1 = y0 - th;
      pts.push([u0 - hw, y0], [u0 - hw, y1]);
    }
    pts.push([u0, top - 0.04]);
    for (let k = tiers - 1; k >= 0; k--) {
      const hw = w * (1 - k * 0.2) / 2, y0 = base - k * th, y1 = y0 - th;
      pts.push([u0 + hw, y1], [u0 + hw, y0]);
    }
    pts.forEach(([u, v], i) => { const [x, y] = pageMap(q, u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  }
  // wave lines over the bottom of the towers
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const u = 0.06 + i / 24 * 0.88, v = 0.66 + r * 0.07 + Math.sin(i * 1.3 + r) * 0.012; const [x, y] = pageMap(q, u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
function drawB4(lt, d) {
  const tMy = Wd('myth', 7) - L(7), tSil = Le(7) - L(7);
  const HZ = 560;
  // silent beat: an extra slow push on the empty page
  const push = 1 + 0.025 * eio(seg(lt, tSil, d));
  ctx.save(); ctx.translate(540, 1080); ctx.scale(push, push); ctx.translate(-540, -1080);
  P.bg(lt, { bands: [C.dawn[0], mix(C.dawn[0], C.dawn[1], 0.55), C.dawn[1]], sun: [780, 470, 70], sunCol: C.sun, horizon: HZ });
  seaPlane(HZ, lt, { calm: 1 });
  poly([[-200, 700], [300, 690], [800, 700], [1300, 688], [1300, 2200], [-200, 2200]], C.wet);
  poly([[-200, 740], [400, 726], [900, 740], [1300, 730], [1300, 2200], [-200, 2200]], C.sand);
  poly([[-200, 900], [500, 880], [1300, 900], [1300, 2200], [-200, 2200]], mix(C.sand, C.sandDk, 0.3));
  for (let i = 0; i < 18; i++) stroke([[60 + rnd(i * 1.9) * 900, 780 + rnd(i * 3.1) * 680], [150 + rnd(i * 1.9) * 900, 778 + rnd(i * 3.1) * 680]], mix(C.sand, C.sandDk, 0.55), 3);
  // the notebook, held open (cover behind the pages, a soft shadow on the sand); scaled so it sits well inside the frame
  ell(560, 1400, 390, 34, 'rgba(60,40,20,0.25)');
  ctx.save(); ctx.translate(540, 1090); ctx.scale(0.8, 0.8); ctx.translate(-540, -1090);
  poly([[128, 846], [540, 868], [952, 846], [986, 1318], [540, 1352], [94, 1318]], C.cover);
  poly([[128, 846], [540, 868], [540, 878], [128, 856]], mix(C.cover, '#FFFFFF', 0.12));
  poly(PG_L, C.page); poly(PG_R, mix(C.page, '#D9CBA8', 0.25));
  // page edges (stacked leaves) + spine shadow
  stroke([[124, 1306], [528, 1338]], mix(C.page, '#8A7A60', 0.4), 3);
  stroke([[552, 1338], [958, 1306]], mix(C.page, '#8A7A60', 0.4), 3);
  ctx.save(); const sg = ctx.createLinearGradient(500, 0, 600, 0); sg.addColorStop(0, 'rgba(90,58,40,0)'); sg.addColorStop(0.5, 'rgba(90,58,40,0.28)'); sg.addColorStop(1, 'rgba(90,58,40,0)');
  ctx.fillStyle = sg; ctx.fillRect(500, 870, 100, 470); ctx.restore();
  // the sketch of the drowned city fades away (pages end blank)
  const sk = 1 - eio(seg(lt, 0.35, tMy + 0.4));
  sketch(PG_L, lt, 0.85 * sk, 0); sketch(PG_R, lt, 0.85 * sk, 1);
  // the hands holding the lower corners: navy cuffs, plain pale hands
  for (const sx of [-1, 1]) {
    const hx = 540 + sx * 430, hy = 1270;
    poly([[hx + sx * 40, hy - 40], [hx + sx * 150, hy + 1000], [hx - sx * 120, hy + 1000], [hx - sx * 30, hy + 60]], C.navy);
    poly([[hx + sx * 34, hy - 30], [hx + sx * 64, hy - 4], [hx + sx * 16, hy + 54], [hx - sx * 6, hy + 26]], '#EFE6D0');
    ell(hx - sx * 6, hy + 8, 34, 40, PALE, sx * 0.5);
    ell(hx - sx * 34, hy - 18, 26, 11, PALE, -sx * 0.4);
  }
  ctx.restore();
  // sand grains blowing across (die down before the silent beat)
  const wind = 1 - seg(lt, tSil - 0.6, tSil);
  for (let i = 0; i < 90; i++) {
    const sp = 0.35 + rnd(i * 2.3) * 0.5, u = fract(rnd(i * 5.1) + lt * sp);
    const x = -60 + u * (W + 120), y = 760 + rnd(i * 3.7) * 760 + Math.sin(lt * 3 + i) * 10 - u * 40;
    alpha(wind * 0.7 * Math.sin(u * Math.PI), () => ell(x, y, 4 + (i % 3) * 2, 2, i % 3 ? '#C9A878' : '#B08E62', 0.1));
  }
  ctx.restore();
  P.vignette(0.32);
  tag('MOST SCHOLARS: A MYTH', 540, 290, lt, tMy, { size: 52, bg: C.crimson, rot: -0.03 });
}

export function buildB(add, cue) {
  // ---------------- b1-six
  add({ id: 'b1-six', at: L(4), cam: [700, 1010], zoom: 0.04, note: 'moonlit night: the one shore temple lit cold-blue on dark rocks at left, flat dark sea with a moon path, six pale cyan ghost tower outlines flicker in and out on the horizon like a mirage; slow push toward the horizon (WHERE ARE THE OTHER SIX?)', draw: (lt, d) => {
    drawB1(lt, d); fin();
  } });
  cue(Wd('where', 4), 'heartbeat', { gain: 0.35 });

  // ---------------- b2-visitor
  add({ id: 'b2-visitor', at: L(5), cam: [460, 1150], zoom: 0.03, note: 'warm late-afternoon beach, 1770s: faceless English visitor (navy coat, cream shirt, dark tricorn) sits on a granite boulder with an open notebook (blank pages, plain pencil); faceless fisherman (dark skin, white veshti) in front of a three-log lashed boat points out to sea; small far temple on a headland (AROUND 1772, WILLIAM CHAMBERS, small ENGLISH VISITOR · PUBLISHED 1788)', draw: (lt, d) => {
    drawB2(lt, d); fin();
  } });
  cue(Wd('1772', 5), 'pop', { gain: 0.45 });
  cue(Wd('William', 5), 'slide', { gain: 0.3 });

  // ---------------- b3-legend
  add({ id: 'b3-legend', at: L(6), cam: [540, 1000], zoom: 0.03, note: 'the legend as a painted panel: a whole city of plain granite stepped towers on the shore under a golden sky + sun disc; at swallowed the teal sea rises like a curtain from the bottom over the whole city to the tower tips, foam line rising, bubbles (THE LOCAL STORY, small LEGEND, SWALLOWED)', draw: (lt, d) => {
    drawB3(lt, d); fin();
  } });
  cue(Wd('swallowed', 6), 'rumble', { gain: 0.3 });
  cue(Wd('swallowed', 6) + 0.6, 'bubbles', { gain: 0.25 });

  // ---------------- b4-myth (+ SILENT BEAT 1 at 24.40-25.30: no cues, no new tags)
  add({ id: 'b4-myth', at: L(7), cam: [540, 1080], zoom: 0.03, note: 'close: the visitor\'s notebook held open over the sand (brown cover, blank cream pages, navy cuffs), a pale pencil outline of the drowned city fades off the pages while sand grains blow across; calm flat horizon beyond (MOST SCHOLARS: A MYTH); silent beat: the empty page, wind dies, slow push', draw: (lt, d) => {
    drawB4(lt, d); fin();
  } });
  cue(Wd('myth', 7), 'thud', { gain: 0.3 });
}
