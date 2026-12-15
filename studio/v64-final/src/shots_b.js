// v64 part B: lines 4-6 + silent beat 1 (L(4)=15.286 -> L(7)=26.691). AAZHI 38 #32 Vellore: the last king of Kandy.
// b1-turn   the teak throne hall seen from BEHIND the seated king (small, centre, only his shoulders, head and plain cap-crown
//           above the throne's back); white chiefs line the hall facing him; on 'chiefs' they turn their backs one by one,
//           their long lamp shadows swing across the floor and the lamp flames lean (HIS THRONE, THE CHIEFS TURN).
// b2-lamps  dusk lake below the hill town: small clay oil lamps float on the dark water; a far crimson burst on the shore; the
//           lamps go out one by one, each leaving a ring and a thread of smoke (1814, ACCOUNTS SAY, A MINISTER'S FAMILY
//           KILLED, small ACCOUNTS DIFFER). Respectful: no people, no bodies.
// b3-road   misty dawn in the Kandy hills: a road zig-zags up the slope; two white chiefs swing up a plain wooden boom pole;
//           a single-file column of small red-coats marches up from the bottom, shrinking as it climbs (LET THE BRITISH IN).
//           SILENT BEAT 25.69-26.69: no cues, no new tags; only the column winding up, mist drifting, slow push.
// Rules: faceless people, no flags/banners/emblems/symbols, deterministic (rnd only), no ctx.filter.
import * as P from './poster.js';
import { C, throne, king, chief, redcoat, pearl, velloreFort, memorial, glow, ripples, oilLamp, standLamp, hall } from './shots_a.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

void throne; void pearl; void velloreFort; void memorial; // shared kit imported per brief (not needed in these shots)

const mix = P.mix;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const sstep = (t) => t * t * (3 - 2 * t);
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }

// ======================================================================= b1: throne seen from behind
// the back of the plain throne: lower arched panel so the seated king's head + cap-crown show above it; y = floor line
function throneBack(x, y, s) {
  const t0 = C.teak[0], t1 = mix(C.teak[1], C.teak[0], 0.25), gold = C.gold;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // armrest posts + rails (seen from behind, just poking out at the sides)
  for (const sx of [-1, 1]) {
    rect(sx * 150 - 14, -330, 28, 290, t0); ell(sx * 150, -340, 15, 15, gold);
    rect(sx > 0 ? 100 : -164, -338, 64, 18, t1);
  }
  // plinth
  rect(-180, -46, 360, 46, t0); rect(-180, -46, 360, 7, gold);
  // back panel: straight sides + arch top (top at -420)
  const back = (i) => { ctx.beginPath(); ctx.moveTo(-108 + i, -40); ctx.lineTo(-108 + i, -262); ctx.arc(0, -262, 108 - i, Math.PI, 0); ctx.lineTo(108 - i, -40); ctx.closePath(); };
  back(0); ctx.fillStyle = t1; ctx.fill();
  back(12); ctx.strokeStyle = gold; ctx.lineWidth = 7; ctx.stroke();
  back(26); ctx.fillStyle = t0; ctx.fill();
  ctx.save(); back(26); ctx.clip(); ctx.globalAlpha *= 0.4;
  for (let i = -3; i <= 3; i++) { ctx.strokeStyle = t1; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(i * 24, -40); ctx.lineTo(i * 24, -400); ctx.stroke(); }
  ctx.restore();
  ell(0, -372, 12, 12, gold);
  ctx.restore();
}
// chiefs lining the hall: [x, feetY, scale, side(-1 left, +1 right), turn order]
const CHIEFS = [[396, 1040, 0.33, -1, 4], [684, 1040, 0.33, 1, 5], [300, 1160, 0.43, -1, 2], [780, 1160, 0.43, 1, 3], [182, 1330, 0.56, -1, 0], [898, 1330, 0.56, 1, 1]];
const LIGHT = [540, 820];
function chiefShadow(x, y, s, swing) {
  const a = Math.atan2(y - LIGHT[1], x - LIGHT[0]) + swing, len = 900 * s, w = 46 * s;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2); ctx.scale(1, 1);
  // floor is foreshortened: squash the shadow vertically in screen space via a skew-free taper
  alpha(0.42, () => poly([[-w, 0], [w, 0], [w * 1.9, len], [-w * 1.9, len]], '#120A06'));
  alpha(0.3, () => ell(0, len, w * 1.9, w * 1.1, '#120A06'));
  ctx.restore();
}
function drawB1(lt, d) {
  const tC = Wd('chiefs', 4) - L(4);
  const turnOf = (ord) => sstep(seg(lt, tC + 0.05 + ord * 0.22, tC + 0.45 + ord * 0.22));
  const allTurn = CHIEFS.reduce((a, c) => a + turnOf(c[4]), 0) / CHIEFS.length;
  const lean = -0.9 * allTurn + Math.sin(lt * 2.1) * 0.08;
  hall(lt, { floorY: 980, lamps: false, lean });
  // warm far light at the end of the hall
  glow(LIGHT[0], LIGHT[1], 620, C.glow, 0.35 + 0.05 * Math.sin(lt * 3));
  standLamp(440, 1000, 0.5, lt, { lean });
  standLamp(640, 1000, 0.5, lt + 0.6, { lean });
  // long shadows first (on the floor), then the chiefs back to front
  CHIEFS.forEach(([x, y, s, side, ord]) => chiefShadow(x, y, s, side * 0.45 * turnOf(ord) + Math.sin(lt * 2.4 + x) * 0.015));
  // the throne's own long shadow toward camera
  alpha(0.5, () => poly([[440, 1500], [640, 1500], [760, 1960], [320, 1960]], '#120A06'));
  CHIEFS.forEach(([x, y, s, side, ord]) => {
    const tr = turnOf(ord);
    // a small step back + sway as they turn
    chief(x + side * 14 * tr, y - 4 * tr, s, lt, { turn: tr, flip: side > 0 });
  });
  // the king from behind, small, centre: seated figure, then the throne back over him
  king(540, 1500, 0.6, lt, { pose: 'sit' });
  throneBack(540, 1500, 0.6);
  // tags
  P.tag('HIS THRONE', 540, 1080, lt, Wd('throne', 4) - L(4), { size: 44, bg: C.sash, rot: -0.03 });
  P.tag('THE CHIEFS TURN', 540, 400, lt, Wd('turn', 4) - L(4), { size: 52, bg: C.crimson, rot: -0.04 });
  P.vignette(0.45);
}

// ======================================================================= b2: lamps on the dusk lake
const SKY_B2 = ['#4E3A5C', '#7A4E72', '#A9667F', '#CF8A80', '#EBB089'];
// [x, waterY, scale, out time (s from shot start)]
const LAMPS = [[640, 1010, 0.42, 3.45], [300, 1080, 0.5, 3.78], [850, 1140, 0.58, 4.05], [470, 1200, 0.66, 4.3], [170, 1290, 0.76, 4.55], [760, 1330, 0.82, 4.8], [430, 1420, 0.92, 5.12]];
function house(x, y, s, lt, lit) {
  const wall = mix('#F4F1EA', '#B9708A', 0.25), wallSh = mix(wall, '#4E3A5C', 0.35), roof = mix('#B5563A', '#4E3A5C', 0.35);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rect(-60, -70, 120, 70, wall); rect(20, -70, 40, 70, wallSh);
  poly([[-74, -68], [74, -68], [48, -112], [-48, -112]], roof);
  if (lit) { const f = 0.75 + 0.25 * Math.sin(lt * 4 + x); rect(-36, -48, 16, 20, mix('#F4B860', '#7A4E72', 1 - f)); rect(-6, -48, 16, 20, mix('#F4B860', '#7A4E72', 0.5 * (1 - f))); }
  ctx.restore();
}
function drawB2(lt, d) {
  const T = (w, li = 5) => Wd(w, li) - L(5);
  const horizon = 880;
  P.bg(lt, { bands: SKY_B2, horizon, sun: [760, 820, 58], sunCol: '#F7D9A8' });
  // far blue-green hills hazed into the dusk
  P.hills(700, mix(C.hills[1], '#A9667F', 0.55), 3.1, 90);
  P.hills(790, mix(C.hills[0], '#4E3A5C', 0.35), 6.2, 60);
  // the hill town on the far shore (plain white houses, tiled roofs)
  [[120, 842, 0.42, 1], [205, 828, 0.36, 0], [300, 846, 0.4, 1], [390, 834, 0.32, 1], [470, 852, 0.36, 0], [610, 840, 0.3, 1], [690, 856, 0.38, 1]].forEach(([x, y, s, l]) => house(x, y, s, lt, l));
  rect(-300, 852, W + 600, 30, mix(C.hills[0], '#2A2236', 0.5));
  // the lake
  const g = ctx.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, mix(C.lake, '#A9667F', 0.35)); g.addColorStop(0.35, mix(C.lake, '#14222C', 0.55)); g.addColorStop(1, '#0C161C');
  ctx.fillStyle = g; ctx.fillRect(-300, horizon - 2, W + 600, H - horizon + 300);
  // sun + sky streaks on the water
  alpha(0.35, () => { for (let i = 0; i < 9; i++) { const yy = horizon + 14 + i * 26, w = 200 - i * 18 + Math.sin(lt * 1.3 + i) * 14; rect(760 - w / 2, yy, w, 5, '#F7D9A8'); } });
  alpha(0.12, () => { for (let i = 0; i < 16; i++) { const yy = 940 + i * 52, xx = rnd(i * 3.3) * W; rect(xx - 120 + Math.sin(lt * 0.8 + i) * 20, yy, 240, 3, '#CFE3EA'); } });
  // far crimson burst on the shore (a far, small hit; never a person)
  const tB = T('rebel');
  const bk = clamp(1 - (lt - tB) / 2.8);
  if (lt > tB) {
    glow(905, 858, 220, C.crimson, 0.55 * bk);
    alpha(0.45 * bk, () => { for (let k = 0; k < 6; k++) rect(905 - (30 - k * 4), horizon + 12 + k * 18, (60 - k * 8), 5, C.crimson); });
  }
  P.burst(905, 852, lt, tB, { col: C.crimson, r: 90, n: 12 });
  // the floating lamps
  LAMPS.forEach(([x0, y0, s, tOut], i) => {
    const x = x0 + Math.sin(lt * 0.35 + i * 1.7) * 14 + lt * 4, y = y0 + Math.sin(lt * 1.6 + i) * 4 * s;
    const lit = 1 - sstep(seg(lt, tOut, tOut + 0.28));
    // reflection of the flame on the water
    if (lit > 0) {
      glow(x + 40 * s, y + 40 * s, 160 * s, C.glow, 0.35 * lit);
      alpha(0.55 * lit, () => { for (let k = 0; k < 4; k++) rect(x + 40 * s - (22 - k * 4) * s, y + (16 + k * 16) * s, (44 - k * 8) * s, 5 * s, '#F59A3A'); });
    }
    ripples(x + 20 * s, y, lt, tOut, { n: 3, speed: 120 * s + 40, life: 2.0, flat: 0.24, col: '#CFE3EA', a: 0.7 });
    alpha(0.35, () => ell(x, y + 2 * s, 70 * s, 12 * s, '#081014'));
    oilLamp(x, y, s, lt + i * 0.37, { lit, glow: 1 });
    // a thin thread of smoke after it goes out
    const sm = lt - tOut;
    if (sm > 0.1 && sm < 1.6) alpha((1 - sm / 1.6) * 0.55, () => {
      ctx.strokeStyle = '#C9C2C6'; ctx.lineWidth = 4 * s + 1; ctx.lineCap = 'round'; ctx.beginPath();
      for (let k = 0; k <= 10; k++) { const yy = y - 30 * s - k * sm * 14 * s * 3, xx = x + 40 * s + Math.sin(k * 0.8 + lt * 2) * 8 * s * k * 0.4; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke();
    });
  });
  // dim the whole scene a touch as the lamps go out
  P.flash(0.28 * seg(lt, 3.4, 5.3), '#0A0F16');
  // type
  const k14 = P.pop(lt, T('1814'));
  if (k14 > 0) P.title('1814', 540, 300, 190, '#FBEBC4', { sc: k14, shadow: '#2A1A2A', track: 10 });
  P.tag('ACCOUNTS SAY', 540, 455, lt, T('accounts'), { size: 44, bg: '#3A2A44', rot: -0.03 });
  P.tag("A MINISTER'S FAMILY KILLED", 540, 585, lt, T('family'), { size: 46, bg: C.crimson, rot: 0.02 });
  P.tag('ACCOUNTS DIFFER', 810, 1478, lt, T('say'), { size: 30, bg: '#2A2236', rot: -0.02 });
  P.vignette(0.5);
}

// ======================================================================= b3: the mountain road
const ROAD = [[660, 2000], [250, 1470], [800, 1190], [360, 975], [700, 830], [470, 735], [590, 680]];
const depthS = (y) => lerp(0.05, 0.42, clamp((y - 660) / (1960 - 660)) ** 1.3); // soldier scale by screen y
// dense samples of the road with a "world" distance (screen length / perspective scale)
const RS = (() => {
  const out = []; let w = 0;
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [x0, y0] = ROAD[i], [x1, y1] = ROAD[i + 1];
    for (let k = 0; k < 40; k++) {
      const t = k / 40, x = lerp(x0, x1, t), y = lerp(y0, y1, t);
      if (out.length) { const p = out[out.length - 1]; w += Math.hypot(x - p.x, y - p.y) / depthS(y); }
      out.push({ x, y, w, dx: x1 - x0 });
    }
  }
  out.push({ x: ROAD[ROAD.length - 1][0], y: ROAD[ROAD.length - 1][1], w: w + 1, dx: 0 });
  return out;
})();
function roadAt(w) {
  if (w <= 0) { const p = RS[0], q = RS[1], k = w / (q.w - p.w); return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, dx: p.dx }; }
  for (let i = 1; i < RS.length; i++) if (RS[i].w >= w) { const p = RS[i - 1], q = RS[i], k = (w - p.w) / ((q.w - p.w) || 1); return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), dx: p.dx }; }
  const e = RS[RS.length - 1]; return { x: e.x, y: e.y, dx: 0 };
}
const BAR_W = (() => { // world distance of the barrier: on the second leg, just above the first hairpin
  let best = 0, bd = 1e9; RS.forEach((p) => { const dd = Math.hypot(p.x - 470, p.y - 1360); if (dd < bd) { bd = dd; best = p.w; } }); return best;
})();
function mistBand(y, lt, sp, a, h = 70, seed = 0) {
  alpha(a, () => {
    ctx.fillStyle = C.mist;
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i + seed) * 1600 + lt * sp) % 1600) - 260;
      ctx.beginPath(); ctx.ellipse(x, y + Math.sin(i * 2 + seed) * 16, 260 + rnd(i * 5 + seed) * 120, h, 0, 0, TAU); ctx.fill();
    }
  });
}
function drawB3(lt, d) {
  P.bg(lt, { bands: [...C.dawn].reverse().concat(['#F7E6C4']), horizon: 760, sun: [300, 560, 120], sunCol: '#FBEBC4' });
  // far ranges
  P.hills(470, mix(C.hills[2], C.dawn[1], 0.4), 1.7, 120);
  mistBand(560, lt, 30, 0.5, 60, 1);
  P.hills(560, mix(C.hills[1], C.dawn[2], 0.3), 4.4, 110);
  mistBand(660, lt, -24, 0.55, 60, 7);
  // the big slope the road climbs
  ctx.fillStyle = C.hills[1]; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 900);
  ctx.quadraticCurveTo(200, 700, 560, 650); ctx.quadraticCurveTo(900, 690, W + 300, 860); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  // tea-like terraces / scrub bands on the slope (flat stripes, darker toward camera)
  for (let i = 0; i < 9; i++) {
    const y = 760 + i * i * 15 + i * 30;
    alpha(0.5, () => { ctx.fillStyle = i % 2 ? C.hills[0] : mix(C.hills[0], C.hills[1], 0.5); ctx.beginPath(); ctx.ellipse(i % 2 ? 200 : 880, y, 380 + i * 30, 18 + i * 5, i % 2 ? 0.08 : -0.08, 0, TAU); ctx.fill(); });
  }
  // the road: pale earth, widening toward camera
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = ROAD.length - 2; i >= 0; i--) {
    const [x0, y0] = ROAD[i], [x1, y1] = ROAD[i + 1];
    ctx.strokeStyle = mix('#D9C49A', C.mist, clamp((1200 - y1) / 600) * 0.5);
    ctx.lineWidth = 260 * depthS((y0 + y1) / 2) + 6;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  // road edge darker lip on the downhill side (simple)
  alpha(0.25, () => { for (let i = 0; i < ROAD.length - 1; i++) { const [x0, y0] = ROAD[i], [x1, y1] = ROAD[i + 1]; ctx.strokeStyle = C.hills[0]; ctx.lineWidth = 8 * depthS(y0) + 2; ctx.beginPath(); ctx.moveTo(x0, y0 + 120 * depthS(y0)); ctx.lineTo(x1, y1 + 120 * depthS(y1)); ctx.stroke(); } });
  // the column (single file): all soldiers below the barrier until it is up
  const tLift0 = 0.12, tLift1 = 0.75, lift = sstep(seg(lt, tLift0, tLift1));
  const v = 1850, lead0 = BAR_W - 0.62 * v; // lead reaches the barrier at lt ~0.62
  const N = 22, gap = 330;
  const men = [];
  for (let i = 0; i < N; i++) {
    let w = lead0 + v * lt - i * gap;
    if (lift < 0.85) w = Math.min(w, BAR_W - 120 - i * gap); // wait below the pole
    if (w < -900) continue;
    const p = roadAt(w); men.push([p, i, w]);
  }
  // pole + chiefs live at the barrier; draw back-to-front by y
  const items = men.map(([p, i]) => ({ y: p.y, f: () => redcoat(p.x, p.y, depthS(p.y), lt, { walk: true, phase: i * 0.23, flip: p.dx < 0, tint: [C.mist, clamp((1000 - p.y) / 500) * 0.55] }) }));
  const bp = roadAt(BAR_W), bs = depthS(bp.y), bq = roadAt(BAR_W + 40);
  const ul = Math.hypot(bq.x - bp.x, bq.y - bp.y) || 1, ux = (bq.x - bp.x) / ul, uy = (bq.y - bp.y) / ul;
  const nx = -uy, ny = ux, hw = (260 * bs + 6) / 2 + 60 * bs; // n points down-right (across the road)
  const A = [bp.x + nx * hw, bp.y + ny * hw], B = [bp.x - nx * hw, bp.y - ny * hw], postH = 190 * bs;
  const post = (q) => { rect(q[0] - 18 * bs, q[1] - postH, 36 * bs, postH, '#5C3A26'); rect(q[0] - 18 * bs, q[1] - postH, 36 * bs, 10 * bs, '#3A2418'); };
  items.push({ y: B[1], f: () => post(B) });
  items.push({ y: A[1], f: () => post(A) });
  // the pole pivots on the far post B: at rest it lies across the road onto post A, then swings up to vertical
  items.push({ y: Math.max(A[1], B[1]) + 1, f: () => {
    const a0 = Math.atan2(A[1] - B[1], A[0] - B[0]), ang = lerp(a0, -Math.PI / 2 - 0.12, lift), len = Math.hypot(A[0] - B[0], A[1] - B[1]) + 50 * bs;
    ctx.save(); ctx.translate(B[0], B[1] - postH + 6 * bs); ctx.rotate(ang);
    rect(-110 * bs, -15 * bs, len + 110 * bs, 30 * bs, '#8A5A34'); rect(-110 * bs, -15 * bs, len + 110 * bs, 8 * bs, '#B07A4A');
    for (let k = 1; k < 6; k++) rect(k * len / 6, -15 * bs, 34 * bs, 30 * bs, '#F4F1EA');
    rect(-140 * bs, -17 * bs, 44 * bs, 34 * bs, '#5C3A26');
    ctx.restore();
  } });
  // two white chiefs: one at the pivot pushing the short end, one at the far post stepping back
  const cB = [B[0] - nx * 70 * bs - ux * 60 * bs, B[1] - ny * 70 * bs - uy * 60 * bs], cA = [A[0] + nx * 120 * bs + 40 * bs, A[1] + ny * 120 * bs];
  items.push({ y: cB[1], f: () => chief(cB[0], cB[1], bs * 0.95, lt, { turn: 0.15 + 0.25 * lift }) });
  items.push({ y: cA[1], f: () => chief(cA[0] + 30 * bs * lift, cA[1] + 10 * bs * lift, bs * 0.95, lt, { turn: 0.1, flip: true }) });
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  // drifting mist over the slope
  mistBand(900, lt, 40, 0.35, 50, 3);
  mistBand(1120, lt, -30, 0.25, 60, 11);
  mistBand(1500, lt, 22, 0.16, 80, 17);
  P.tag('LET THE BRITISH IN', 540, 330, lt, Wd('British', 6) - L(6), { size: 54, bg: C.redcoat, rot: -0.04 });
  P.vignette(0.3);
}

export function buildB(add, cue) {
  // ---------------- b1-turn
  const b1 = L(4);
  add({ id: 'b1-turn', at: b1, cam: [540, 1150], zoom: 0.035, note: 'teak throne hall from behind the small seated king (head + plain cap-crown above the throne back); white chiefs line the hall; on chiefs they turn their backs one by one, long shadows swing, flames lean (HIS THRONE, THE CHIEFS TURN)', draw: (lt, d) => {
    drawB1(lt, d); P.grain(); P.border();
  } });
  cue(b1 + 0.08, 'heartbeat', { gain: 0.45 });
  const tC = Wd('chiefs', 4);
  [0, 2, 4].forEach((ord) => cue(tC + 0.12 + ord * 0.22, 'tock', { gain: 0.25 }));

  // ---------------- b2-lamps
  const b2 = L(5);
  add({ id: 'b2-lamps', at: b2, cam: [540, 1050], zoom: 0.035, note: 'dusk lake below the hill town: small clay oil lamps float on dark water; a far crimson burst on the shore; the lamps go out one by one leaving rings and smoke threads (1814, ACCOUNTS SAY, A MINISTER\'S FAMILY KILLED, small ACCOUNTS DIFFER)', draw: (lt, d) => {
    drawB2(lt, d); P.grain(); P.border();
  } });
  cue(b2 + 0.1, 'heartbeat', { gain: 0.3 });
  LAMPS.forEach(([, , , tOut]) => cue(b2 + tOut + 0.05, 'plop', { gain: 0.22 }));

  // ---------------- b3-road (incl. silent beat 25.69-26.69)
  const b3 = L(6);
  add({ id: 'b3-road', at: b3, cam: [540, 1050], zoom: 0.035, note: 'misty dawn hills: a road zig-zags up the slope; two white chiefs swing up a plain wooden boom pole; a single-file column of small red-coats marches up from the bottom, shrinking as it climbs (LET THE BRITISH IN); silent beat 25.69-26.69: only the column, mist, slow push', draw: (lt, d) => {
    drawB3(lt, d); P.grain(); P.border();
  } });
  const silent = 25.69;
  cue(b3 + 0.12, 'slide', { gain: 0.25 });
  for (let t = b3 + 0.3; t < silent - 0.25; t += 0.45) cue(t, 'drum', { gain: 0.16 });
}
