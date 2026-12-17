// v67 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #35 Kancheepuram: Bodhidharma, legend vs record.
// Episode device: THE SHADOW ON THE CAVE WALL + THE WOVEN THREAD (Kancheepuram silk, gold on crimson).
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the CURRENT transform; they never call grain/border):
//   C                                    colour code (ART.md): rock[2] caveDark mouth dusk[3] mist[2] pine snow dawn[2] sea[2]
//                                        silk{crimson,gold,green,magenta} earth night[2] moon robe[2] skin trav cap student book page
//                                        shadow crimson ink cream  + extras: wood (staff), cloth (grey bundle), silkDk, goldDk
//   monk(x, y, s, lt, o={})              faceless monk (round shaved head, rust wrap robe + darker fold, bare feet, staff, grey bundle).
//                                        y = feet ('sit': y = seat / floor), ~470*s tall standing (~360*s sitting).
//                                        o.pose 'walk' (side view, faces RIGHT, steps in place; o.speed default 1) | 'stand' |
//                                        'sit' (cross-legged; o.back = seen from behind) | 'strike' (kung-fu stance facing RIGHT,
//                                        one palm out; o.p 0..1 arm extension, default 1). o.back, o.flip (face left), o.staff
//                                        (default true for walk/stand), o.bundle (default true), o.a, o.tint [hex,k],
//                                        o.robe [main, fold] (e.g. [C.student, '#6E5636'] for Shaolin students).
//   rockWall(lt, o={})                   full-frame rough cave rock wall of big angular gouache planes; o.light {x,y} warm radial
//                                        wash (default {x:880,y:620}), o.lightCol (default C.mouth), o.dark 0..1, o.pan px.
//                                        Flat, smoother central area ~x 140-940, y 300-1250 is where shadows fall.
//   castShadow(kind, x, y, s, lt, o={})  flat dark silhouette ON the wall (C.shadow, alpha o.a default .55). y = feet, ~600*s tall.
//                                        kind 'monk' (standing with staff; o.pose 'sit' = seated cross-legged, ~460*s tall) |
//                                        'prince' (long hair, thin plain circlet, silk drape) | 'traveller' (long coat, tall cap) |
//                                        'fighter' (kung-fu stance facing RIGHT, o.p 0..1 = palm strike out). o.skew (x shear,
//                                        e.g. .15), o.flip, o.morph {to:kind, p:0..1} cross-fades + squeezes into another kind.
//                                        Returns {palm:[x,y]} for 'fighter' (world coords of the palm, for bursts).
//   mountains(lt, o={})                  full-frame misty Song-mountain background: o.sky 'dawn'|'dusk'|'night'|'snow', stacked
//                                        blue-grey jagged peaks with snow caps, pine clusters on ridges, drifting mist bands,
//                                        o.snow 0..1 falling flakes, o.pan px, o.horizon (default 1180 = top of the nearest ridge),
//                                        o.sun [x,y,r] | null. Returns { horizon }.
//   silkLoom(x, y, w, h, lt, o={})       vertical Kancheepuram silk panel, (x, y) = TOP-LEFT corner. Crimson ground, gold zari border
//                                        stripes, peacock-green edges, fine warp threads. o.weave 0..1 (woven from the bottom up;
//                                        o.image 'prince' (default) | 'none' = faceless prince in gold threads), o.unravel 0..1
//                                        (gold rows pull loose from the bottom and drift away as curls), o.a.
//                                        Returns { fellY } (y of the weaving front, for a shuttle).
//   a1Hook(lt)                           the hook shot (full frame incl. shake). Continuous for lt in [-2, 1.5]. Strike at A1.tS.
//   EXTRAS: A1 {tS}, glow(x,y,r,hex,a), puff(x,y,r,col,a), shadowLayer(alpha, fn(g)), ship(x,y,s,lt) flagless small ship.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  rock: ['#6B5A4E', '#8C7764'], caveDark: '#2A211C', mouth: '#F2C98A',
  dusk: ['#E0794A', '#6B3550', '#D9533A'], mist: ['#7F98A8', '#B9C7CC'], pine: '#2E4A44', snow: '#EEF0EA',
  dawn: ['#F6D9A6', '#EEAE80'], sea: ['#3E7F86', '#5FA3A3'],
  silk: { crimson: '#B3203A', gold: '#D9A63A', green: '#2F6B4F', magenta: '#9C2F6B' },
  earth: '#B5603A', night: ['#141A2C', '#243150'], moon: '#F3EBD0',
  robe: ['#B4532A', '#7E3A20'], skin: '#8A5A3C', trav: '#3B3F7A', cap: '#C9B27A', student: '#9A7A4E',
  book: '#26324E', page: '#EFE6D0', shadow: '#1E1612', crimson: '#C8243A', ink: '#1A1414', cream: '#F4ECD8',
  // extras
  wood: '#6E4A2C', cloth: '#8E8B86', silkDk: '#8E1730', goldDk: '#A87C22',
};
export const A1 = { tS: 0.45 };
const mix = P.mix;

// ---------- local primitives ----------
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
const polyG = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const ellG = (g, x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); g.fill(); };
const strokeG = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const poly = (pts, col) => polyG(ctx, pts, col);
const ell = (x, y, rx, ry, col, rot = 0) => ellG(ctx, x, y, rx, ry, col, rot);
const stroke = (pts, col, w) => strokeG(ctx, pts, col, w);

export function glow(x, y, r, hex, a) {
  if (a <= 0 || r <= 0) return;
  const rgb = hexRgb(hex);
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function puff(x, y, r, col, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  for (let i = 0; i < 5; i++) ell(x + Math.cos(i * 1.7) * r * 0.45, y + Math.sin(i * 2.3) * r * 0.3, r * (0.55 + 0.1 * (i % 3)), r * (0.45 + 0.08 * (i % 2)), col);
  ctx.restore();
}

// offscreen layer so overlapping parts of one silhouette stay ONE flat tone
let OC = null, OG = null;
const PAD = 400;
function layer() {
  if (!OC) {
    OC = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W + PAD * 2, H + PAD * 2) : Object.assign(document.createElement('canvas'), { width: W + PAD * 2, height: H + PAD * 2 });
    OG = OC.getContext('2d');
  }
  OG.setTransform(1, 0, 0, 1, 0, 0); OG.globalAlpha = 1; OG.globalCompositeOperation = 'source-over';
  OG.clearRect(0, 0, OC.width, OC.height); OG.setTransform(1, 0, 0, 1, PAD, PAD);
  return OG;
}
/** draw fn(g) opaquely in frame coords on a private layer, then composite it once with alpha (current transform applies) */
export function shadowLayer(alpha, fn) {
  if (alpha <= 0) return;
  const g = layer(); fn(g);
  ctx.save(); ctx.globalAlpha *= clamp(alpha); ctx.drawImage(OC, -PAD, -PAD); ctx.restore();
}

// =====================================================================================================
// THE MONK
// =====================================================================================================
export function monk(x, y, s, lt = 0, o = {}) {
  const pose = o.pose || 'stand', back = !!o.back;
  const tn = o.tint || null, T = (c) => (tn ? mix(c, tn[0], tn[1]) : c);
  const robe = T((o.robe && o.robe[0]) || C.robe[0]), fold = T((o.robe && o.robe[1]) || C.robe[1]);
  const skin = T(C.skin), wood = T(C.wood), cloth = T(C.cloth), clothDk = T('#6E6B66');
  const staff = o.staff ?? (pose === 'walk' || pose === 'stand'), bundle = o.bundle ?? true;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const g = ctx;
  if (pose === 'walk') {
    const ph = lt * 4.4 * (o.speed ?? 1), st = Math.sin(ph), bob = -Math.abs(Math.cos(ph)) * 7;
    ctx.translate(0, bob);
    // back leg + foot
    strokeG(g, [[-6, -80], [-st * 46, -6 - bob]], mix(skin, '#000000', 0.22), 22); ellG(g, -st * 46 + 12, -6 - bob, 22, 8, mix(skin, '#000000', 0.22));
    // bundle on the back
    if (bundle) { ellG(g, -58, -300, 44, 54, cloth, -0.2); polyG(g, [[-40, -350], [-20, -372], [-6, -350]], clothDk); }
    // robe (side profile, leaning forward a touch)
    polyG(g, [[-40, -355], [-8, -372], [34, -360], [52, -300], [58, -160], [64, -70], [-56, -70], [-60, -170], [-52, -300]], robe);
    polyG(g, [[-40, -355], [-8, -372], [10, -366], [58, -150], [64, -70], [40, -70]], fold);
    polyG(g, [[-56, -70], [64, -70], [62, -92], [-58, -92]], fold);
    if (bundle) strokeG(g, [[-30, -356], [34, -250]], clothDk, 9);
    // front leg + foot
    strokeG(g, [[6, -80], [st * 46, -6 - bob]], skin, 22); ellG(g, st * 46 + 12, -6 - bob, 22, 8, skin);
    // neck + head (faceless, plain shaved)
    polyG(g, [[-12, -366], [20, -372], [22, -392], [-10, -392]], skin);
    ellG(g, 8, -424, 40, 45, skin);
    // arm + staff (planted ahead, swings with stride)
    const sx = 96 + st * 26, hx = 78 + st * 16, hy = -232;
    if (staff) strokeG(g, [[sx + 12, -6 - bob], [sx - 10, -520]], wood, 13);
    strokeG(g, [[22, -340], [52, -290], [hx, hy]], skin, 24);
    polyG(g, [[4, -352], [44, -344], [54, -290], [30, -284]], robe);
    if (staff) ellG(g, hx + 4, hy, 15, 18, skin);
  } else if (pose === 'sit') {
    // y = seat; crossed legs + folded robe
    if (bundle && !back) ellG(g, 150, -26, 40, 30, cloth);
    if (back && bundle) ellG(g, 150, -26, 40, 30, cloth);
    polyG(g, [[-158, 0], [-140, -52], [-70, -70], [70, -70], [140, -52], [158, 0]], fold);
    polyG(g, [[-70, -50], [-74, -260], [-48, -300], [48, -300], [74, -260], [70, -50]], robe);
    polyG(g, [[-140, -40], [-60, -76], [60, -76], [140, -40], [150, -8], [-150, -8]], robe);
    if (back) polyG(g, [[-48, -300], [-14, -300], [72, -120], [70, -60], [44, -60]], fold);
    else { polyG(g, [[14, -300], [48, -300], [-40, -110], [-66, -120]], fold); ellG(g, 0, -92, 36, 18, skin); }
    polyG(g, [[-14, -296], [14, -296], [14, -318], [-14, -318]], skin);
    ellG(g, 0, -350, 40, 45, skin);
    if (staff) strokeG(g, [[-180, -6], [-110, -420]], wood, 12);
  } else if (pose === 'strike') {
    const p = clamp(o.p ?? 1), lean = p * 14;
    ctx.translate(lean, 0);
    // legs in a wide stance (front leg bent forward, back leg long)
    strokeG(g, [[-30, -110], [-150, -4]], mix(skin, '#000000', 0.22), 24); ellG(g, -160, -6, 24, 8, mix(skin, '#000000', 0.22));
    strokeG(g, [[30, -110], [96, -64], [112, -4]], skin, 24); ellG(g, 124, -6, 24, 8, skin);
    // robe
    polyG(g, [[-54, -330], [52, -330], [70, -200], [110, -96], [30, -120], [0, -150], [-40, -118], [-120, -96], [-70, -200]], robe);
    polyG(g, [[-54, -330], [-20, -334], [70, -150], [110, -96], [60, -104]], fold);
    // back arm, fist at the hip
    strokeG(g, [[-44, -310], [-88, -240], [-46, -200]], mix(skin, '#000000', 0.22), 22); ellG(g, -40, -200, 17, 15, mix(skin, '#000000', 0.22));
    // head
    polyG(g, [[-12, -326], [16, -326], [16, -348], [-12, -348]], skin);
    ellG(g, 4, -382, 38, 43, skin);
    // front arm: palm pushed out (p)
    const ex = lerp(70, 196, eo(p)), ey = lerp(-250, -292, p);
    strokeG(g, [[40, -312], [lerp(64, 120, p), lerp(-250, -300, p)], [ex, ey]], skin, 22);
    g.fillStyle = skin; g.beginPath(); g.roundRect(ex - 4, ey - 34, 22, 58, 9); g.fill();
    polyG(g, [[20, -332], [56, -326], [64, -296], [36, -290]], robe);
  } else {
    // stand (front, or back if o.back)
    if (bundle && !back) ellG(g, -70, -310, 36, 44, cloth, 0.2);
    strokeG(g, [[-20, -80], [-22, -10]], skin, 22); strokeG(g, [[20, -80], [22, -10]], skin, 22);
    ellG(g, -26, -6, 22, 8, skin); ellG(g, 26, -6, 22, 8, skin);
    polyG(g, [[-66, -352], [-20, -372], [20, -372], [66, -352], [74, -200], [82, -68], [-82, -68], [-74, -200]], robe);
    if (back) {
      polyG(g, [[20, -372], [56, -356], [-80, -110], [-82, -68], [-60, -68]], fold);
      if (bundle) { ellG(g, 0, -282, 54, 64, cloth); polyG(g, [[-20, -340], [0, -364], [20, -340]], clothDk); }
    } else {
      polyG(g, [[-56, -360], [-20, -372], [82, -150], [82, -100]], fold);
      if (bundle) strokeG(g, [[-50, -340], [40, -230]], clothDk, 8);
    }
    polyG(g, [[-82, -68], [82, -68], [80, -92], [-80, -92]], fold);
    polyG(g, [[-14, -366], [14, -366], [14, -392], [-14, -392]], skin);
    ellG(g, 0, -424, 40, 46, skin);
    // arm to the staff
    if (staff) strokeG(g, [[104, -4], [106, -520]], wood, 13);
    strokeG(g, [[58, -340], [80, -280], [98, -232]], back ? fold : skin, 24);
    if (staff) ellG(g, 102, -232, 15, 18, skin);
    if (!staff) strokeG(g, [[-58, -340], [-78, -230]], skin, 22);
  }
  ctx.restore();
}

// =====================================================================================================
// THE CAVE WALL
// =====================================================================================================
const WALL = (() => {
  // jittered grid of points (fixed), central area smoother
  const cols = 7, rows = 11, pts = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const x0 = -260 + (c / cols) * (W + 520), y0 = -260 + (r / rows) * (H + 520);
    const cen = x0 > 140 && x0 < 940 && y0 > 300 && y0 < 1250 ? 0.45 : 1;
    const jx = (c === 0 || c === cols) ? 0 : (rnd(r * 31 + c * 7 + 1) - 0.5) * 150 * cen;
    const jy = (r === 0 || r === rows) ? 0 : (rnd(r * 13 + c * 17 + 5) - 0.5) * 140 * cen;
    pts.push([x0 + jx, y0 + jy]);
  }
  const tris = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * (cols + 1) + c, a = pts[i], b = pts[i + 1], d = pts[i + cols + 1], e = pts[i + cols + 2];
    const flip = rnd(i * 3.3) > 0.5;
    const t1 = flip ? [a, b, e] : [a, b, d], t2 = flip ? [a, e, d] : [b, e, d];
    for (const [k, t] of [[0, t1], [1, t2]]) {
      const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      const cen = cx > 160 && cx < 920 && cy > 320 && cy < 1230;
      tris.push({ t, cx, cy, tone: cen ? 0.35 + rnd(i * 5 + k) * 0.35 : rnd(i * 5 + k), cen });
    }
  }
  return { tris };
})();

export function rockWall(lt = 0, o = {}) {
  const pan = o.pan || 0, dark = clamp(o.dark ?? 0), light = o.light || { x: 880, y: 620 };
  ctx.fillStyle = C.caveDark; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.translate(pan, 0);
  for (const tr of WALL.tris) {
    let col = mix(C.rock[0], C.rock[1], tr.tone);
    // planes facing 'up' catch a bit more light, edges darker
    const edge = clamp((Math.abs(tr.cx - 540) - 420) / 400) + clamp((Math.abs(tr.cy - 800) - 600) / 500);
    col = mix(col, C.caveDark, clamp(edge * 0.6));
    poly(tr.t.map(([x, y]) => [x, y]), col);
  }
  // cracks
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 9; i++) {
    const x0 = -100 + rnd(i * 9.1) * (W + 200), y0 = rnd(i * 4.7) * H, pts = [[x0, y0]];
    for (let k = 1; k < 5; k++) pts.push([pts[k - 1][0] + (rnd(i * 7 + k) - 0.5) * 90, pts[k - 1][1] + 40 + rnd(i + k * 3) * 70]);
    stroke(pts, C.caveDark, 4);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // warm light wash from the mouth
  glow(light.x, light.y, 1100, o.lightCol || C.mouth, 0.42 * (1 - dark * 0.8));
  glow(light.x, light.y, 520, o.lightCol || C.mouth, 0.22 * (1 - dark * 0.8));
  // dim edges + darkness
  const gr = ctx.createRadialGradient(540, 820, 380, 540, 820, 1250); gr.addColorStop(0, 'rgba(42,33,28,0)'); gr.addColorStop(1, `rgba(30,22,18,${0.55 + 0.3 * dark})`);
  ctx.fillStyle = gr; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (dark > 0) { ctx.save(); ctx.globalAlpha = dark * 0.55; ctx.fillStyle = C.caveDark; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
}

// =====================================================================================================
// SHADOW SILHOUETTES (drawn in local units, 600 tall, y = 0 feet, facing right)
// =====================================================================================================
const SH = '#000';
function shMonk(g, lt, o) {
  if (o.pose === 'sit') {
    polyG(g, [[-200, 0], [-180, -66], [-90, -92], [90, -92], [180, -66], [200, 0]], SH);
    polyG(g, [[-92, -70], [-96, -340], [-62, -390], [62, -390], [96, -340], [92, -70]], SH);
    g.fillRect(-18, -420, 36, 40); ellG(g, 0, -455, 52, 58, SH);
    return;
  }
  ellG(g, -84, -470, 30, 34, SH, 0.2);                                  // bundle peeking over the shoulder
  polyG(g, [[-86, -460], [-26, -486], [26, -486], [86, -460], [96, -260], [106, -86], [-106, -86], [-96, -260]], SH);
  strokeG(g, [[-26, -100], [-28, -10]], SH, 28); strokeG(g, [[26, -100], [28, -10]], SH, 28);
  ellG(g, -34, -8, 28, 10, SH); ellG(g, 34, -8, 28, 10, SH);
  g.fillRect(-18, -510, 36, 40); ellG(g, 0, -552, 52, 60, SH);
  strokeG(g, [[136, -6], [138, -680]], SH, 16);                         // staff
  strokeG(g, [[74, -440], [104, -364], [128, -302]], SH, 30); ellG(g, 132, -302, 20, 24, SH);
}
function shPrince(g, lt, o) {
  const wv = Math.sin(lt * 2.2) * 10;
  // silk shoulder cloth hanging from the left shoulder, rippling
  polyG(g, [[-96, -486], [-140, -430], [-162 + wv * 0.4, -330], [-170 + wv, -200], [-146 + wv, -150], [-132 + wv * 0.6, -200], [-126, -320], [-100, -410]], SH);
  polyG(g, [[96, -486], [120, -440], [70, -420]], SH);
  // lower garment (flared silk)
  polyG(g, [[-62, -320], [62, -320], [96, -60], [110, -30], [-110, -30], [-96, -60]], SH);
  strokeG(g, [[-28, -60], [-30, -10]], SH, 26); strokeG(g, [[28, -60], [30, -10]], SH, 26);
  ellG(g, -36, -8, 28, 10, SH); ellG(g, 36, -8, 28, 10, SH);
  // torso, broad shoulders
  polyG(g, [[-112, -478], [-40, -500], [40, -500], [112, -478], [96, -420], [66, -320], [-66, -320], [-96, -420]], SH);
  // arms: right hand on hip (elbow out), left arm down
  strokeG(g, [[100, -470], [150, -380], [70, -330]], SH, 30);
  strokeG(g, [[-100, -470], [-122, -360], [-116, -270]], SH, 28);
  // neck, hair, head, thin plain circlet
  g.fillRect(-20, -530, 40, 40);
  polyG(g, [[-50, -580], [-64, -470], [-30, -462], [-20, -540]], SH);   // long hair to the shoulders (back)
  ellG(g, 0, -560, 50, 58, SH);
  g.beginPath(); g.ellipse(0, -584, 56, 9, 0, 0, TAU); g.fill();       // thin plain circlet (a band just wider than the head)
}
function shTraveller(g, lt, o) {
  const wv = Math.sin(lt * 2) * 6;
  // long coat flaring to the ankles
  polyG(g, [[-92, -468], [-30, -492], [30, -492], [92, -468], [100, -330], [84, -320], [104, -200], [134 + wv, -36], [-128 + wv, -36], [-102, -200], [-84, -320], [-100, -330]], SH);
  strokeG(g, [[-30, -50], [-32, -10]], SH, 26); strokeG(g, [[30, -50], [32, -10]], SH, 26);
  ellG(g, -38, -8, 30, 10, SH); ellG(g, 40, -8, 30, 10, SH);
  // sleeves
  strokeG(g, [[86, -460], [112, -350], [104, -250]], SH, 34);
  strokeG(g, [[-86, -460], [-112, -350], [-104, -250]], SH, 34);
  // collar, head
  polyG(g, [[-46, -500], [46, -500], [30, -470], [-30, -470]], SH);
  g.fillRect(-20, -530, 40, 40); ellG(g, 0, -552, 48, 56, SH);
  // tall plain cap
  polyG(g, [[-52, -578], [52, -578], [42, -716], [26, -730], [-26, -730], [-42, -716]], SH);
}
const fighterPalm = (p) => [lerp(110, 300, eo(p)), lerp(-390, -420, p)];
function shFighter(g, lt, o) {
  const p = clamp(o.p ?? 0), lean = p * 22;
  g.save(); g.translate(lean, 0);
  strokeG(g, [[-40, -150], [-200, -6]], SH, 32); ellG(g, -214, -8, 32, 11, SH);
  strokeG(g, [[40, -150], [130, -88], [150, -6]], SH, 32); ellG(g, 164, -8, 32, 11, SH);
  polyG(g, [[-84, -424], [-50, -458], [46, -458], [82, -424], [94, -270], [150, -130], [40, -162], [0, -200], [-54, -160], [-164, -130], [-94, -270]], SH);
  strokeG(g, [[-60, -420], [-120, -324], [-62, -270]], SH, 30); ellG(g, -54, -270, 24, 22, SH);
  g.fillRect(-18, -474, 36, 40); ellG(g, 6, -516, 50, 58, SH);
  g.restore();
  const [px, py] = fighterPalm(p);
  strokeG(g, [[52 + lean, -420], [lerp(86, 160, p) + lean * 0.5, lerp(-330, -405, p)], [px, py]], SH, 30);
  g.beginPath(); g.roundRect(px - 6, py - 46, 30, 80, 12); g.fill();
  // fingers splayed a touch at the strike
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(px + 8, py - 54 - i * 0 + i * 20, 14 + p * 6, 14, 6); g.fill(); }
}
const SHAPES = { monk: shMonk, prince: shPrince, traveller: shTraveller, fighter: shFighter };

export function castShadow(kind, x, y, s, lt = 0, o = {}) {
  const a = o.a ?? 0.55, skew = o.skew ?? 0, fl = o.flip ? -1 : 1;
  const one = (g, k, sx, sy) => {
    g.save(); g.translate(x, y); g.transform(1, 0, -skew, 1, 0, 0); g.scale(fl * s * sx, s * sy); g.fillStyle = SH; g.strokeStyle = SH;
    (SHAPES[k] || shMonk)(g, lt, o); g.restore();
  };
  const m = o.morph;
  if (m && m.to && m.p > 0) {
    const p = eio(clamp(m.p));
    if (p < 1) shadowLayer(a * (1 - p), (g) => { one(g, kind, 1 - 0.35 * p, 1 + 0.04 * p); tintLayer(g); });
    shadowLayer(a * p, (g) => { one(g, m.to, 0.65 + 0.35 * p, 1.04 - 0.04 * p); tintLayer(g); });
  } else {
    shadowLayer(a, (g) => { one(g, kind, 1, 1); tintLayer(g); });
  }
  if ((m && m.p >= 0.5 ? m.to : kind) === 'fighter') {
    const [px, py] = fighterPalm(clamp(o.p ?? 0));
    const lx = (px + 12 + clamp(o.p ?? 0) * 22) * s * fl, ly = (py - 6) * s;
    return { palm: [x + lx - skew * ly, y + ly] };
  }
  return {};
}
function tintLayer(g) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = C.shadow; g.fillRect(0, 0, OC.width, OC.height); g.restore();
}

// =====================================================================================================
// SONG MOUNTAINS
// =====================================================================================================
const SKIES = {
  dawn: { bands: ['#EFC6A0', C.dawn[1], C.dawn[0], '#F8E6C2'], sun: [760, 760, 120], sunCol: '#FBE7BC', mist: C.mist },
  dusk: { bands: [C.dusk[1], '#9A4A52', C.dusk[2], C.dusk[0]], sun: [300, 820, 150], sunCol: '#F2A05A', mist: [mix(C.mist[0], C.dusk[1], 0.35), mix(C.mist[1], C.dusk[0], 0.35)] },
  night: { bands: [C.night[0], '#1B2440', C.night[1], '#34406A'], sun: [790, 380, 70], sunCol: C.moon, mist: [mix(C.mist[0], C.night[1], 0.6), mix(C.mist[1], C.night[1], 0.55)] },
  snow: { bands: ['#9FB0BC', '#B9C7CC', '#D3DCDC', '#E6EAE4'], sun: [300, 520, 90], sunCol: '#F4F2E8', mist: C.mist },
};
function ridge(seed, y, amp, col, pan, jag = 1) {
  ctx.beginPath(); ctx.moveTo(-320, H + 320);
  const pts = [];
  for (let x = -320; x <= W + 320; x += 40) {
    const k = (x - pan * 1) * 0.0045 + seed;
    const pk = Math.pow(Math.abs(Math.sin(k)), 2.4) * amp + Math.sin(k * 3.1 + seed) * amp * 0.12 * jag + (rnd(Math.floor((x - pan) / 40) + seed * 100) - 0.5) * 26 * jag;
    pts.push([x, y - pk]); ctx.lineTo(x, y - pk);
  }
  ctx.lineTo(W + 320, H + 320); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  return pts;
}
function pineCluster(x, y, s, col) {
  for (let i = 0; i < 4; i++) {
    const px = x + (i - 1.5) * 26 * s, ph = (70 + rnd(x + i) * 50) * s, py = y + (i % 2) * 6 * s;
    ctx.fillStyle = col; ctx.fillRect(px - 2.5 * s, py - 12 * s, 5 * s, 14 * s);
    for (let k = 0; k < 3; k++) { const w = (22 - k * 5) * s, yy = py - 10 * s - k * ph * 0.28; poly([[px - w, yy], [px, yy - ph * 0.5], [px + w, yy]], col); }
  }
}
export function mountains(lt = 0, o = {}) {
  const sk = SKIES[o.sky || 'dawn'] || SKIES.dawn, pan = o.pan || 0, hz = o.horizon ?? 1180;
  P.bg(lt, { bands: sk.bands, sun: o.sun === null ? null : (o.sun || sk.sun), sunCol: sk.sunCol, horizon: hz - 250 });
  if (o.sky === 'night') for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(243,235,208,${0.3 + 0.3 * Math.sin(lt * 2 + i)})`; ctx.fillRect(rnd(i) * W, rnd(i + 50) * 700, 4, 4); }
  const [m0, m1] = sk.mist, layers = [
    { y: hz - 360, amp: 520, col: mix(m1, '#FFFFFF', 0.15), seed: 1.3, par: 0.15 },
    { y: hz - 220, amp: 420, col: m1, seed: 4.1, par: 0.3 },
    { y: hz - 90, amp: 330, col: mix(m0, m1, 0.45), seed: 2.2, par: 0.5 },
    { y: hz + 40, amp: 230, col: m0, seed: 7.7, par: 0.75 },
  ];
  layers.forEach((Lr, i) => {
    const pts = ridge(Lr.seed, Lr.y, Lr.amp, Lr.col, pan * Lr.par, 1);
    // snow caps on the high peaks
    if (i < 2) {
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = mix(C.snow, Lr.col, 0.15);
      for (let j = 1; j < pts.length - 1; j++) {
        const [x, y] = pts[j]; if (y < Lr.y - Lr.amp * 0.72 && pts[j - 1][1] > y && pts[j + 1][1] >= y) poly([[x - 46, y + 54], [x, y], [x + 46, y + 56], [x + 18, y + 40], [x - 10, y + 58]], ctx.fillStyle);
      }
      ctx.restore();
    }
    if (i >= 2) {
      const pc = mix(C.pine, Lr.col, i === 2 ? 0.45 : 0.15);
      for (let j = 2; j < pts.length - 2; j += 3) {
        const [x, y] = pts[j]; if (rnd(j * 7 + i) > 0.55) pineCluster(x, y + 6, i === 2 ? 0.55 : 0.8, pc);
      }
    }
    // mist band drifting in front of the layer
    const my = Lr.y + 30, mx = fract(lt * 0.012 * (i + 1) + i * 0.3) * 600;
    const gr = ctx.createLinearGradient(0, my - 90, 0, my + 110);
    gr.addColorStop(0, 'rgba(236,240,236,0)'); gr.addColorStop(0.5, `rgba(236,240,236,${0.45 - i * 0.06})`); gr.addColorStop(1, 'rgba(236,240,236,0)');
    ctx.fillStyle = gr;
    for (let k = -1; k < 3; k++) { ctx.beginPath(); ctx.ellipse(-200 + k * 600 + mx, my, 420, 70 + i * 8, 0, 0, TAU); ctx.fill(); }
  });
  // nearest ridge (dark pine ridge)
  const nearCol = o.sky === 'snow' ? '#DCE3E2' : mix(C.pine, m0, 0.25);
  const np = ridge(9.3, hz + 150, 120, nearCol, pan, 0.6);
  if (o.sky !== 'snow') for (let j = 1; j < np.length - 1; j += 2) if (rnd(j * 3.7) > 0.5) pineCluster(np[j][0], np[j][1] + 8, 1.05, C.pine);
  if (o.snow > 0) snowfall(lt, o.snow);
  return { horizon: hz };
}
function snowfall(lt, k) {
  ctx.save(); ctx.fillStyle = C.snow;
  const n = Math.round(140 * k);
  for (let i = 0; i < n; i++) {
    const z = 0.4 + rnd(i * 2.7) * 1.2, sp = 70 + z * 110;
    const y = fract(rnd(i) + lt * sp / 2100) * 2100 - 120, x = fract(rnd(i + 31) + Math.sin(lt * 0.8 + i) * 0.01 + lt * 0.01 * z) * (W + 200) - 100;
    ctx.globalAlpha = 0.55 + 0.35 * (z / 1.6); ctx.beginPath(); ctx.arc(x, y, 3 + z * 4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// =====================================================================================================
// KANCHEEPURAM SILK LOOM PANEL
// =====================================================================================================
export function silkLoom(x, y, w, h, lt = 0, o = {}) {
  const weave = clamp(o.weave ?? 1), unr = clamp(o.unravel ?? 0), img = o.image || 'prince';
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  // ground
  ctx.fillStyle = C.silk.crimson; ctx.fillRect(x, y, w, h);
  const eg = w * 0.06, zb = w * 0.075;
  // peacock-green edges + gold zari borders with a small triangle border
  ctx.fillStyle = C.silk.green; ctx.fillRect(x, y, eg, h); ctx.fillRect(x + w - eg, y, eg, h);
  ctx.fillStyle = C.silk.gold; ctx.fillRect(x + eg, y, zb, h); ctx.fillRect(x + w - eg - zb, y, zb, h);
  ctx.fillStyle = C.silk.magenta; ctx.fillRect(x + eg + zb, y, 8, h); ctx.fillRect(x + w - eg - zb - 8, y, 8, h);
  ctx.fillStyle = C.silkDk;
  for (let yy = y; yy < y + h; yy += 36) {
    poly([[x + eg + zb, yy], [x + eg + zb + 22, yy + 18], [x + eg + zb, yy + 36]], C.silk.magenta);
    poly([[x + w - eg - zb, yy], [x + w - eg - zb - 22, yy + 18], [x + w - eg - zb, yy + 36]], C.silk.magenta);
    ctx.fillStyle = C.goldDk; ctx.fillRect(x + eg + zb * 0.3, yy + 14, zb * 0.4, 8); ctx.fillRect(x + w - eg - zb * 0.7, yy + 14, zb * 0.4, 8);
  }
  // body region
  const bx0 = x + eg + zb + 8, bx1 = x + w - eg - zb - 8, fellY = y + h * (1 - weave);
  // unwoven part (above the fell): warp threads only, darker
  ctx.fillStyle = mix(C.silk.crimson, C.ink, 0.45); ctx.fillRect(bx0, y, bx1 - bx0, fellY - y);
  // warp threads everywhere
  ctx.globalAlpha *= 1;
  for (let xx = bx0 + 3; xx < bx1; xx += 7) { ctx.fillStyle = xx % 14 < 7 ? 'rgba(240,120,120,0.22)' : 'rgba(80,0,10,0.25)'; ctx.fillRect(xx, y, 2, h); }
  // woven crimson weft below the fell (faint horizontal sheen)
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, fellY, bx1 - bx0, y + h - fellY); ctx.clip();
  for (let yy = fellY; yy < y + h; yy += 5) { ctx.fillStyle = 'rgba(255,190,170,0.07)'; ctx.fillRect(bx0, yy, bx1 - bx0, 2); }
  ctx.restore();
  // the woven image (gold weft rows inside the prince silhouette)
  const fh = h * 0.72, fs = fh / 740, fx = x + w / 2, fy = y + h * 0.9, top = fy - fh, cut = fy - unr * (fh + 40);
  if (img === 'prince' && weave > 0) {
    shadowLayer(1, (g) => {
      g.save(); g.translate(fx, fy); g.scale(fs, fs); g.fillStyle = SH; g.strokeStyle = SH; shPrince(g, 0, {}); g.restore();
      // gold weft rows (one path, one source-in fill: source-in is unbounded, so a single fill per colour pass)
      g.save(); g.setTransform(1, 0, 0, 1, PAD, PAD); g.globalCompositeOperation = 'source-in';
      const gr = g.createLinearGradient(0, top, 0, fy); gr.addColorStop(0, '#E8BC52'); gr.addColorStop(1, C.silk.gold);
      g.fillStyle = gr; g.beginPath();
      for (let yy = top - 20; yy < fy + 10; yy += 6) if (yy >= fellY && yy <= cut) g.rect(x - 10, yy, w + 20, 4.2);
      g.fill(); g.restore();
    });
  }
  // loose gold curls drifting away (unravel)
  if (unr > 0 && img === 'prince') {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const ry = fy - (i / n) * fh, rel = clamp((ry - cut) / 160); if (rel <= 0) continue;
      const side = rnd(i * 3.1) > 0.5 ? 1 : -1, x0 = fx + (rnd(i * 5.3) - 0.5) * w * 0.3;
      const len = 120 + rel * (260 + rnd(i) * 200), dx = side * rel * (120 + rnd(i * 7) * 220), dy = rel * (80 + rnd(i * 2) * 260);
      ctx.save(); ctx.globalAlpha *= clamp(1.4 - rel * 0.9);
      ctx.strokeStyle = i % 3 ? C.silk.gold : C.goldDk; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
      for (let k = 0; k <= 24; k++) {
        const u = k / 24, cx = x0 + dx * u + Math.sin(u * 9 + lt * 2 + i) * 30 * rel * u, cy = ry + dy * u + Math.cos(u * 9 + lt * 2 + i) * 22 * rel * u + u * len * 0.3;
        k ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy);
      }
      ctx.stroke(); ctx.restore();
    }
  }
  // fell line (weaving front)
  if (weave > 0 && weave < 1) { ctx.fillStyle = C.silk.gold; ctx.fillRect(bx0, fellY - 3, bx1 - bx0, 6); ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.fillRect(bx0, fellY - 1, bx1 - bx0, 2); }
  // soft fold shading
  const gr = ctx.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0.18)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.08)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
  ctx.restore();
  return { fellY };
}

// =====================================================================================================
// small flagless ship (hull dark brown, cream sails)
// =====================================================================================================
export function ship(x, y, s = 1, lt = 0) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.8) * 6 * s); ctx.rotate(Math.sin(lt * 1.3) * 0.025); ctx.scale(s, s);
  stroke([[0, -40], [0, -430]], C.ink, 9);
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.moveTo(-130, -400); ctx.quadraticCurveTo(-10, -380, 130, -400); ctx.lineTo(150, -120); ctx.quadraticCurveTo(10, -80, -150, -120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E2D4B4'; ctx.beginPath(); ctx.moveTo(-130, -400); ctx.quadraticCurveTo(-60, -260, -150, -120); ctx.quadraticCurveTo(-90, -260, -130, -400); ctx.fill();
  stroke([[-140, -402], [140, -402]], C.ink, 7);
  poly([[-250, -70], [260, -90], [200, 14], [-190, 14]], '#4A3428');
  poly([[-250, -70], [260, -90], [256, -76], [-246, -56]], '#6A4C38');
  ctx.restore();
}

// =====================================================================================================
// THE HOOK
// =====================================================================================================
const MOUTH = [[1400, 160], [960, 210], [880, 360], [846, 620], [868, 900], [930, 1100], [1010, 1210], [1400, 1260]];
function caveMouth(lt) {
  ctx.save(); ctx.beginPath(); MOUTH.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  const bands = [C.dusk[1], '#9A4A52', C.dusk[2], C.dusk[0], '#F2A05A'];
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(800, 150 + i * 200, 700, 210); });
  ell(1010, 860, 120, 120, '#F7C27A'); glow(1010, 860, 320, '#FFD08A', 0.6);
  poly([[800, 1000], [880, 900], [960, 940], [1040, 860], [1120, 920], [1300, 880], [1300, 1300], [800, 1300]], C.dusk[1]);
  ctx.restore();
  // rim of the mouth (thick dark rock lip)
  ctx.save(); ctx.strokeStyle = C.caveDark; ctx.lineWidth = 36; ctx.lineJoin = 'round'; ctx.beginPath(); MOUTH.slice(1, -1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
}
function lightRays(lt, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const y0 = 400 + i * 150, sp = 0.05 + 0.03 * Math.sin(lt * 0.9 + i * 1.7);
    ctx.globalAlpha = a * (0.06 + 0.03 * Math.sin(lt * 1.3 + i));
    ctx.fillStyle = C.dusk[2];
    ctx.beginPath(); ctx.moveTo(900, y0); ctx.lineTo(-300, y0 - 500 + i * 220); ctx.lineTo(-300, y0 - 500 + i * 220 + 900 * sp * 4); ctx.lineTo(900, y0 + 70); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function caveFloor(lt) {
  poly([[-300, 1460], [200, 1420], [620, 1440], [1380, 1400], [1380, 2300], [-300, 2300]], C.caveDark);
  poly([[300, 1432], [620, 1442], [1000, 1418], [960, 1450], [560, 1466]], mix(C.caveDark, C.dusk[2], 0.35));
}
function grit(lt, k = 1, t0 = 0) {
  // small stones and grit falling past the lens (continuous in lt)
  for (let i = 0; i < 34; i++) {
    const z = rnd(i * 1.9), sp = 500 + z * 1300, sz = 3 + z * z * 22;
    const y = fract(rnd(i * 4.3) + (lt + 3) * sp / 2400) * 2400 - 240, x = rnd(i * 7.1) * (W + 100) - 50 + Math.sin(lt + i) * 10;
    ctx.save(); ctx.globalAlpha = (0.55 + 0.4 * z) * k; ctx.fillStyle = z > 0.75 ? '#120D0A' : mix(C.rock[0], C.caveDark, 0.4);
    ctx.translate(x, y); ctx.rotate(i + lt * 3);
    poly([[-sz, -sz * 0.6], [sz * 0.7, -sz], [sz, sz * 0.5], [-sz * 0.4, sz]], ctx.fillStyle);
    if (z < 0.6) { ctx.globalAlpha *= 0.35; ctx.fillRect(-1, -sz * 5, 2.5, sz * 5); }
    ctx.restore();
  }
}
function dustBurst(x, y, lt, t0, r = 340) {
  const k = clamp((lt - t0) / 1.1); if (lt < t0 || k >= 1) return;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + rnd(i) * 0.4, d = eo(k) * r * (0.6 + rnd(i * 3) * 0.7);
    puff(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 40 + eo(k) * 70 * (0.5 + rnd(i * 5)), i % 2 ? '#C79A72' : '#E0B488', (1 - k) * 0.75);
  }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + rnd(i * 9), d = eo(k) * r * 1.4 * (0.5 + rnd(i * 2.2));
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = C.caveDark; ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 200, 9, 9); ctx.restore();
  }
}
export function a1Hook(lt) {
  const tS = A1.tS;
  const [sx, sy] = P.shk(lt, tS - 0.07, 30, 0.6);
  ctx.save(); ctx.translate(sx, sy);
  // slow continuous camera push
  const kz = 1 + 0.035 * (lt + 2);
  ctx.translate(540, 900); ctx.scale(kz, kz); ctx.translate(-540, -900);
  rockWall(lt, { light: { x: 860, y: 760 }, lightCol: '#F4A868' });
  glow(820, 780, 900, C.dusk[2], 0.3);
  caveMouth(lt);
  lightRays(lt);
  // the huge kung-fu shadow sweeping across the wall (growing as it comes toward camera)
  const tH = tS - 0.07; // palm lands just before the cue so the burst is big AT 0.45
  const p = lt < 0.2 ? 0.05 * Math.sin(lt * 3) + 0.05 : lt < tH ? eio(seg(lt, 0.2, tH)) : 1 - 0.12 * Math.sin(seg(lt, tH, tH + 0.4) * Math.PI);
  const shx = 300 + 40 * lt, shs = 1.32 + 0.1 * lt, shy = 1430 + Math.sin(lt * 5) * 6;
  const r = castShadow('fighter', shx, shy, shs, lt, { p, skew: 0.12, a: 0.7 });
  caveFloor(lt);
  // strike: flash + crimson/orange burst + dust explosion
  const [px, py] = r.palm || [800, 800];
  if (lt >= tH) {
    const f = clamp(1 - (lt - tH) / 0.3); glow(px, py, 700, '#FFB060', 0.8 * f);
    P.burst(px, py, lt, tH, { col: C.dusk[2], r: 460, n: 16 });
    P.burst(px, py, lt, tH + 0.03, { col: C.crimson, r: 290, n: 12 });
    P.burst(px, py, lt, tH + 0.06, { col: '#FFD08A', r: 130, n: 10 });
    dustBurst(px, py, lt, tH);
  }
  grit(lt, 1 + (lt > tS ? 0.6 * clamp(1 - (lt - tS)) : 0));
  ctx.restore();
  P.vignette(0.45);
  // crimson edge flash at the strike
  const ef = clamp(1 - Math.abs(lt - tS) / 0.25);
  if (ef > 0) { ctx.save(); ctx.globalAlpha = 0.18 * ef; ctx.fillStyle = C.crimson; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
}

// =====================================================================================================
// SHOTS (lines 0-3)
// =====================================================================================================
function terrace(lt) {
  // stone terrace (perspective planes) on a misty mountain at dusk
  poly([[-300, 1200], [W + 300, 1180], [W + 300, 2300], [-300, 2300]], '#7C6A5C');
  poly([[-300, 1200], [W + 300, 1180], [W + 300, 1205], [-300, 1225]], '#9A8574');
  ctx.save(); ctx.strokeStyle = 'rgba(42,33,28,0.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const yy = 1240 + i * i * 22; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy - 18); ctx.stroke(); }
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 70, 1195); ctx.lineTo(540 + i * 260, 2000); ctx.stroke(); }
  ctx.restore();
}

export function buildA(add, cue) {
  const t = {
    teach: Wd('teach', 0), monks: Wd('monks', 0), stop: Wd('Stop', 1), y1500: Wd('1500', 2), china: Wd('China', 2),
    bodhi: Wd('Bodhidharma', 3),
  };
  const a1b = t.teach - 0.05, a1c = t.monks - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-hook', at: 0, cam: [540, 900], zoom: 0, note: 'dusk light pours from a cave mouth (right) across a rough rock wall; the monk\'s huge kung-fu SHADOW is already sweeping across the wall toward camera at frame 0 (push in, grit + small stones falling past the lens); at 0.45 the shadow palm strikes: crimson/orange burst + dust explosion + shake', draw: (lt) => {
    a1Hook(lt); fin();
  } });
  cue(0, 'whoosh', { gain: 0.8 }); cue(A1.tS, 'thud', { gain: 0.9 }); cue(A1.tS, 'slam', { gain: 0.35 });

  add({ id: 'a1b-shaolin', at: a1b, cam: [540, 1150], zoom: 0.02, note: 'hard cut: misty mountain terrace at dusk, a row of 7 small faceless Shaolin students (grey-ochre robes, shaved heads) snap into the same palm-out stance together, fast push, dust kicks', draw: (lt, d) => {
    const kz = 1 + 0.14 * eo(clamp(lt / d)), tSnap = 0.12;
    ctx.save(); ctx.translate(540, 1250); ctx.scale(kz, kz); ctx.translate(-540, -1250);
    mountains(lt + 4, { sky: 'dusk', horizon: 1000, pan: -lt * 40 });
    terrace(lt);
    const snap = lt >= tSnap, bump = snap ? 1 + 0.08 * Math.sin(clamp((lt - tSnap) / 0.18) * Math.PI) : 1;
    for (let i = 0; i < 7; i++) {
      const x = 150 + i * 132, y = 1290 + (i % 2) * 34, s = 0.36 * (i % 2 ? 1.05 : 1);
      if (snap) dustPuffs(x, y, lt, tSnap, i);
      ctx.save(); ctx.translate(x, y); ctx.scale(bump, bump); ctx.translate(-x, -y);
      monk(x, y, s, lt + i * 0.07, { pose: snap ? 'strike' : 'stand', p: snap ? eo(clamp((lt - tSnap) / 0.1)) : 0, staff: false, bundle: false, robe: [C.student, '#6E5636'] });
      ctx.restore();
    }
    ctx.restore();
    const [sx, sy] = P.shk(lt, tSnap, 16, 0.35); ctx.translate(sx, sy);
    P.vignette(0.4); fin();
  } });
  cue(a1b + 0.02, 'whoosh', { gain: 0.6 }); cue(a1b + 0.12, 'thud', { gain: 0.7 });

  add({ id: 'a1c-q', at: a1c, cam: [540, 900], zoom: 0.03, note: 'hard cut: back on the rock wall: one monk shadow splits into TWO: a prince with a thin circlet (left) and the monk (right), a gold thread draws between them; A KANCHEEPURAM PRINCE?', draw: (lt, d) => {
    rockWall(lt + 3, { light: { x: 540, y: 700 }, lightCol: '#F4B070' });
    const k = eio(clamp((lt - 0.02) / 0.3));
    const xl = lerp(520, 320, k), xr = lerp(520, 740, k);
    castShadow('monk', xl, 1380, 1.25, lt, { a: 0.6 * k, morph: { to: 'prince', p: k } });
    castShadow('monk', xr, 1380, 1.25, lt, { a: 0.6 });
    // gold thread between the two (draws out from the middle)
    const tp = clamp((lt - 0.2) / 0.35);
    if (tp > 0) {
      ctx.save(); ctx.strokeStyle = C.silk.gold; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,90,0.8)'; ctx.shadowBlur = 16;
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) { const u = lerp(0.5 - tp / 2, 0.5 + tp / 2, i / 30), xx = lerp(xl + 110, xr - 60, u), yy = 1010 + Math.sin(u * TAU * 2 + lt * 4) * 14 + Math.sin(u * Math.PI) * 40; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke(); ctx.restore();
    }
    P.tag('A KANCHEEPURAM PRINCE?', 540, 300, lt, t.monks - a1c, { size: 48, bg: C.crimson, rot: -0.04 });
    P.vignette(0.35); fin();
  } });
  cue(a1c + 0.04, 'whoosh', { gain: 0.55 }); cue(t.monks + 0.1, 'heartbeat', { gain: 0.35 });

  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Kancheepuram 35 / 38) over a small golden poster of crimson-and-gold silk stripes + red earth; STOP 35 / 38 ticket', draw: (lt, d) => {
    silkPoster(lt);
    P.flash(0.22, '#1A1414');
    drawMini(ctx, TNS.TN, { ep: 35, lt, d: d + 0.3, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 35);
    fin();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.5 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Kancheepuram (ep 35)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 35, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.45 });

  add({ id: 'a5-sea', at: a5, cam: [600, 1000], zoom: 0.035, note: 'dawn: a small faceless monk on the deck of a small flagless sailing ship crossing a wide teal sea left to right toward far misty blue mountains; thin dotted route line behind; ABOUT 1,500 YEARS AGO (5TH-6TH CENTURY CE), INDIA -> CHINA', draw: (lt, d) => {
    P.bg(lt, { bands: ['#EFC6A0', C.dawn[1], C.dawn[0], '#F8E6C2'], sun: [300, 860, 130], sunCol: '#FBE7BC', horizon: 1000 });
    // far misty mountains (China) on the right
    ctx.save(); ctx.globalAlpha = 0.9;
    poly([[560, 1000], [660, 900], [720, 930], [800, 820], [860, 870], [930, 790], [1010, 880], [1100, 850], [1400, 1000]], C.mist[1]);
    poly([[640, 1000], [740, 940], [820, 960], [900, 900], [980, 950], [1060, 920], [1400, 1000]], mix(C.mist[0], C.mist[1], 0.4));
    ctx.restore();
    glow(300, 860, 500, '#FBE7BC', 0.35);
    const hz = 1000;
    ctx.fillStyle = C.sea[1]; ctx.fillRect(-300, hz, W + 600, 1300);
    P.sea(hz + 60, lt, { cols: [mix(C.sea[1], C.sea[0], 0.4), C.sea[0], mix(C.sea[0], '#1E4A50', 0.5)], amp: 10, gap: 150 });
    // sun glitter
    ctx.save(); ctx.fillStyle = '#FBE7BC';
    for (let i = 0; i < 18; i++) { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(lt * 3 + i); ctx.fillRect(300 + (rnd(i) - 0.5) * 260, hz + 20 + i * 14, 40 + rnd(i * 3) * 60, 4); }
    ctx.restore();
    // ship moving left to right
    const shx = 300 + lt * 55, shy = 1290;
    // dotted route behind
    ctx.save(); ctx.fillStyle = C.cream; ctx.globalAlpha = 0.85;
    for (let i = 0; i < 40; i++) { const xx = -60 + i * 26; if (xx > shx - 230) break; const yy = shy + 34 + Math.sin(xx * 0.01) * 10; ctx.beginPath(); ctx.arc(xx, yy, 5, 0, TAU); ctx.fill(); }
    ctx.restore();
    ship(shx, shy, 0.85, lt);
    monk(shx + 175, shy - 82 + Math.sin(lt * 1.8) * 5, 0.24, lt, { pose: 'stand', staff: true });
    // wake foam
    ctx.save(); ctx.strokeStyle = C.cream; ctx.lineWidth = 5; ctx.globalAlpha = 0.7;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(shx - 170 - i * 50, shy + 16 + i * 8); ctx.lineTo(shx - 260 - i * 60, shy + 24 + i * 12); ctx.stroke(); }
    ctx.restore();
    P.tag('ABOUT 1,500 YEARS AGO', 540, 300, lt, t.y1500 - a5, { size: 62, bg: C.crimson, rot: -0.03 });
    P.tag('5TH-6TH CENTURY CE', 540, 410, lt, t.y1500 - a5 + 0.3, { size: 36, bg: C.ink, rot: 0.02 });
    P.tag('INDIA → CHINA', 540, 560, lt, t.china - a5, { size: 70, bg: C.silk.gold, fg: C.ink, rot: 0.03 });
    fin();
  } });
  cue(t.y1500, 'swell', { gain: 0.3 }); cue(t.china, 'slide', { gain: 0.45 });

  add({ id: 'a6-name', at: a6, cam: [560, 1000], zoom: 0.035, note: 'snowy mountain pass: the monk walks left to right with staff and bundle, close side view, falling snow, pines; BODHIDHARMA (NAME FROM CHINESE RECORDS)', draw: (lt, d) => {
    mountains(lt + 8, { sky: 'snow', horizon: 1100, pan: -lt * 60, snow: 0.6 });
    // snowy path slope
    poly([[-300, 1400], [300, 1380], [800, 1360], [1380, 1340], [1380, 2300], [-300, 2300]], C.snow);
    poly([[-300, 1440], [1380, 1400], [1380, 1420], [-300, 1462]], '#D3DCDC');
    // foreground pines passing (parallax)
    for (let i = 0; i < 4; i++) { const px = fract(0.15 + i * 0.29 - lt * 0.06) * 1700 - 300; pineCluster(px, 1420, 2.1, C.pine); }
    monk(470, 1390, 1.45, lt, { pose: 'walk' });
    snowfall(lt + 3, 0.5);
    P.tag('BODHIDHARMA', 540, 280, lt, t.bodhi - a6, { size: 96, bg: C.robe[0], rot: -0.03 });
    P.tag('NAME FROM CHINESE RECORDS', 540, 410, lt, t.bodhi - a6 + 0.3, { size: 36, bg: C.ink, rot: 0.02 });
    fin();
  } });
  cue(t.bodhi, 'pop', { gain: 0.6 });
}

function fin() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); P.grain(); P.border(); ctx.restore(); }
function dustPuffs(x, y, lt, t0, i) {
  const k = clamp((lt - t0) / 0.6); if (k >= 1) return;
  puff(x - 40 - eo(k) * 60, y - 10, 20 + eo(k) * 30, '#C9AE8E', (1 - k) * 0.8);
  puff(x + 40 + eo(k) * 60, y - 10, 20 + eo(k) * 30, '#C9AE8E', (1 - k) * 0.8);
}
function silkPoster(lt) {
  // vertical crimson/gold silk stripes over a band of red earth, gentle drift
  const cols = [C.silk.crimson, C.silk.gold, C.silk.crimson, C.silk.green, C.silk.crimson, C.silk.magenta, C.silk.crimson, C.silk.gold];
  const sw = 150, off = fract(lt * 0.03) * sw * cols.length;
  for (let i = -2; i < 12; i++) { ctx.fillStyle = cols[((i % cols.length) + cols.length) % cols.length]; ctx.fillRect(-300 + i * sw + off - sw * cols.length * 0 , -300, sw + 1, 1700); }
  ctx.fillStyle = C.earth; ctx.fillRect(-300, 1380, W + 600, 900);
  ctx.fillStyle = mix(C.earth, '#000000', 0.2); ctx.fillRect(-300, 1380, W + 600, 20);
}
