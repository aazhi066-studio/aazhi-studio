// Part B: lines 4-6 + silent beat 1 (L(4)=14.171 .. L(7)=24.208).  AAZHI 38 #29 Kallakurichi (Kapilar and the river rock).
// b1-kings    golden light going grey: three giant faceless king silhouettes (plain gold crowns) rise from the right edge like
//             shadows against a low sun; their long shadow sweeps left across a small green hill that greys out (THREE KINGS).
// b2-sisters  dusk: a long empty road runs to the sun on the horizon between darkening fields and round trees; the two sisters
//             stand small at its start, long shadows toward us, wind bending grass and their two tiny flames (TWO DAUGHTERS).
// b3-promise  golden late light, side view on the Pennai bank: Kapilar walks slowly between the sisters, his cupped hand shielding
//             their lamps; on 'married' a soft marigold ring glows above them (ONE THING, TO SEE THEM MARRIED).
// b4-doors    dusk street: three palace gateways recede in a row (flat staggered flats, no emblems); the three walk toward us past
//             them and each heavy door swings shut in turn on a dark figure; gusts bend the little flames (OLD POEMS SAY,
//             TURNED AWAY). SILENT BEAT 23.21-24.21 inside b4: night falls, the three stand outside the last closed door,
//             no cues/no new tags, only the flames flickering almost out.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, seg, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { C, riverBg, kapilar, lamp, daughters } from './shots_a.js';

// ---------- local colour code (ART.md hexes) ----------
const KING = '#2B2430', GOLD = '#E9B23C', GOLDD = '#B9862A';
const DUSK = ['#3B2E4E', '#7A4E6A', '#D8826A', '#F2B27A'];
const DAY = ['#F6D38E', '#F0B46A', '#E69A5E'];
const NIGHT = ['#1A1C33', '#22254A', '#2E2F55', '#3B2E4E'];
const GREEN = '#4F7A4A', GREEND = '#2F4A32', GREY = '#8C8790', GREYD = '#5F5B66';
const SAND = '#E6CFA0', SANDD = '#C9AE7C', CHAN = '#5E9FB3';
const FIRE = '#FFD15C', FIRE2 = '#F59A3A', MARI = '#F2A12E', MARID = '#D9761E';
const WOOD = '#5A3A28', WOODD = '#3E271B', IRON = '#2A211C', WALL = '#C98F5E', WALLD = '#9E6A44', ROOF = '#8E4A32', ROOFD = '#6A3324';
const MOON = '#F3EBD0';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a, y0 = -300, y1 = H + 300) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); ctx.restore(); }
const mixAll = (cols, to, k) => cols.map((c) => P.mix(c, to, k));
const mixPair = (a, b, k) => a.map((c, i) => P.mix(c, b[i] ?? b[b.length - 1], k));
// a gentle deterministic wind sway (-1..1 scale)
const sway = (lt, k = 0) => Math.sin(lt * 2.3 + k) * 0.5 + Math.sin(lt * 5.1 + k * 2) * 0.25;
// decaying pulse after t0 (0 before, 1 at t0, -> 0 over dur)
const puff = (lt, t0, dur = 0.7) => (lt < t0 ? 0 : Math.exp(-(lt - t0) / (dur * 0.4)) * clamp((lt - t0) / 0.06));

// a round neem-like tree (flat gouache blobs), y = ground
function roundTree(x, y, s, col, colD, lt = 0) {
  const sw = Math.sin(lt * 1.2 + x * 0.01) * 4 * s;
  ctx.fillStyle = colD; ctx.fillRect(x - 9 * s, y - 150 * s, 18 * s, 150 * s);
  oval(x + sw, y - 210 * s, 110 * s, 90 * s, colD);
  oval(x - 50 * s + sw, y - 180 * s, 70 * s, 58 * s, colD);
  oval(x + 55 * s + sw, y - 175 * s, 70 * s, 56 * s, colD);
  oval(x - 10 * s + sw, y - 236 * s, 86 * s, 62 * s, col);
  oval(x - 58 * s + sw, y - 196 * s, 46 * s, 36 * s, col);
}

// a giant faceless king: tall robed silhouette with a plain gold crown. x, by = centre / bottom, h = height.
function king(x, by, h, col, rim, lean = 0) {
  const u = h / 100;
  ctx.save(); ctx.translate(x, by); ctx.rotate(lean); ctx.translate(0, -h);
  // robe: shoulders -> wide hem (off-frame at the bottom)
  ctx.beginPath();
  ctx.moveTo(-4 * u, 11 * u);
  ctx.quadraticCurveTo(-12 * u, 12 * u, -14 * u, 18 * u);
  ctx.lineTo(-16 * u, 46 * u); ctx.lineTo(-14 * u, 48 * u); // arm/elbow bulge
  ctx.lineTo(-18 * u, 100 * u); ctx.lineTo(18 * u, 100 * u);
  ctx.lineTo(14 * u, 48 * u); ctx.lineTo(16 * u, 46 * u);
  ctx.lineTo(14 * u, 18 * u);
  ctx.quadraticCurveTo(12 * u, 12 * u, 4 * u, 11 * u);
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  // warm rim on the sun side (right edge)
  if (rim) { ctx.save(); ctx.globalAlpha *= 0.55; stroke([[14 * u, 19 * u], [16 * u, 46 * u], [18 * u, 100 * u]], rim, Math.max(3, 0.9 * u)); ctx.restore(); }
  // neck + faceless head
  ctx.fillStyle = col; ctx.fillRect(-3 * u, 7 * u, 6 * u, 6 * u);
  disc(0, 5 * u, 6.2 * u, col);
  if (rim) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(0, 5 * u, 6.2 * u, -1.2, 0.9); ctx.strokeStyle = rim; ctx.lineWidth = Math.max(3, 0.8 * u); ctx.stroke(); ctx.restore(); }
  // plain gold crown: band + five simple points (no symbols)
  const cy = -0.6 * u;
  ctx.beginPath(); ctx.moveTo(-6.4 * u, cy + 2.2 * u);
  for (let i = 0; i <= 4; i++) { const px = -6.4 * u + i * 3.2 * u; ctx.lineTo(px, i % 2 ? cy - 2.2 * u : cy - 5.4 * u); if (i < 4) ctx.lineTo(px + 1.6 * u, cy - 0.6 * u); }
  ctx.lineTo(6.4 * u, cy + 2.2 * u); ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill();
  ctx.fillStyle = GOLDD; ctx.fillRect(-6.4 * u, cy + 0.9 * u, 12.8 * u, 1.3 * u);
  ctx.restore();
}

// the small hill (Parambu) with round trees on its flanks; k = grey-out 0..1
function smallHill(x, by, w, h, k, lt) {
  const g1 = P.mix(GREEN, GREY, k), g2 = P.mix(GREEND, GREYD, k), g3 = P.mix('#6E9A5C', '#A6A1A8', k);
  ctx.beginPath(); ctx.moveTo(x - w * 0.62, by);
  ctx.bezierCurveTo(x - w * 0.4, by - h * 0.55, x - w * 0.22, by - h * 1.02, x + w * 0.02, by - h);
  ctx.bezierCurveTo(x + w * 0.26, by - h * 0.98, x + w * 0.4, by - h * 0.5, x + w * 0.62, by);
  ctx.closePath(); ctx.fillStyle = g1; ctx.fill();
  // shaded east flank
  ctx.beginPath(); ctx.moveTo(x + w * 0.02, by - h);
  ctx.bezierCurveTo(x + w * 0.26, by - h * 0.98, x + w * 0.4, by - h * 0.5, x + w * 0.62, by);
  ctx.lineTo(x + w * 0.18, by); ctx.bezierCurveTo(x + w * 0.2, by - h * 0.5, x + w * 0.12, by - h * 0.8, x + w * 0.02, by - h); ctx.fillStyle = g2; ctx.fill();
  // sunlit terrace stripes
  for (let i = 0; i < 3; i++) { const yy = by - h * (0.25 + i * 0.22), ww = w * (0.42 - i * 0.1); oval(x - w * 0.08, yy, ww, 9, g3); }
  // round trees scattered on the flanks
  for (let i = 0; i < 9; i++) {
    const tx = x + (rnd(i + 3) - 0.5) * w * 0.9, th = by - (0.12 + rnd(i + 11) * 0.55) * h;
    const lim = h * (1 - Math.abs(tx - x) / (w * 0.62)); if (by - th > lim * 0.92) continue;
    ctx.fillStyle = g2; ctx.fillRect(tx - 3, th - 14, 6, 14); oval(tx, th - 26, 20 + rnd(i) * 8, 16 + rnd(i) * 5, P.mix('#3B6A3E', '#6E6A74', k));
  }
}

// one palace gateway flat (frontal), x = centre, by = ground, s = scale. close = door 0 (open) .. 1 (shut), fig = chief alpha
function gateway(x, by, s, lt, close, fig, nightK) {
  const w = 360 * s, h = 640 * s, ow = 0.46 * w, oh = 0.58 * h;
  const wall = P.mix(WALL, '#4A3A4E', nightK * 0.75), walld = P.mix(WALLD, '#352A3C', nightK * 0.75);
  const roof = P.mix(ROOF, '#2C2233', nightK * 0.7), roofd = P.mix(ROOFD, '#1E1828', nightK * 0.7);
  // long wall running off to the right
  poly([[x, by - 0.5 * h], [W + 300, by - 0.5 * h - 10 * s], [W + 300, by], [x, by]], walld);
  ctx.fillStyle = roofd; ctx.fillRect(x, by - 0.5 * h - 22 * s, W + 300 - x, 22 * s);
  // gate block
  ctx.fillStyle = wall; ctx.fillRect(x - w / 2, by - 0.78 * h, w, 0.78 * h);
  ctx.fillStyle = walld; ctx.fillRect(x + w * 0.32, by - 0.78 * h, w * 0.18, 0.78 * h);
  // plinth
  ctx.fillStyle = walld; ctx.fillRect(x - w / 2 - 10 * s, by - 26 * s, w + 20 * s, 26 * s);
  // sloping tiled roof with ridge (plain)
  poly([[x - w * 0.66, by - 0.76 * h], [x + w * 0.66, by - 0.76 * h], [x + w * 0.36, by - h], [x - w * 0.36, by - h]], roof);
  poly([[x + w * 0.1, by - 0.76 * h], [x + w * 0.66, by - 0.76 * h], [x + w * 0.36, by - h], [x + w * 0.1, by - h]], roofd);
  for (let i = 1; i < 6; i++) { const yy = by - 0.76 * h - i * 0.04 * h; ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = roofd; ctx.fillRect(x - w * (0.66 - i * 0.05), yy, w * (1.32 - i * 0.1), 3 * s); ctx.restore(); }
  ctx.fillStyle = roofd; ctx.fillRect(x - w * 0.38, by - h - 12 * s, w * 0.76, 14 * s);
  // opening with warm interior light
  const ox = x - ow / 2, oy = by - 26 * s - oh;
  const lit = P.mix('#F2B27A', '#E0904E', nightK);
  ctx.save(); ctx.beginPath(); ctx.rect(ox, oy + ow * 0.5, ow, oh - ow * 0.5); ctx.arc(x, oy + ow * 0.5, ow / 2, Math.PI, 0); ctx.clip();
  ctx.fillStyle = lit; ctx.fillRect(ox, oy, ow, oh);
  ctx.fillStyle = P.mix(lit, '#B8603A', 0.35); ctx.fillRect(ox, oy + oh * 0.82, ow, oh * 0.18);
  // the refusing chief: a dark faceless figure standing in the doorway
  if (fig > 0) { ctx.save(); ctx.globalAlpha *= fig; P.person(x + ow * 0.08, oy + oh * 0.97, 0.62 * s * (oh / (0.58 * 640 * s)) * 0.88, { col: KING, hat: 'none', pose: 'stand' }); ctx.restore(); }
  // the two heavy leaves swing in from the sides (flat: width grows)
  const c = clamp(close);
  if (c > 0) {
    for (const side of [-1, 1]) {
      const lw = (ow / 2) * c, lx = side < 0 ? ox : ox + ow - lw;
      ctx.fillStyle = P.mix(WOOD, '#2A1E22', nightK * 0.6); ctx.fillRect(lx, oy - 4, lw, oh + 4);
      ctx.fillStyle = P.mix(WOODD, '#1A1418', nightK * 0.6);
      for (let p = 1; p < 4; p++) ctx.fillRect(lx + (lw * p) / 4 - 2 * s, oy, 4 * s, oh);
      ctx.fillRect(lx, oy + oh * 0.3, lw, 10 * s); ctx.fillRect(lx, oy + oh * 0.68, lw, 10 * s);
      // iron studs (plain rows)
      ctx.fillStyle = IRON;
      for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) disc(lx + lw * (q + 0.5) / 3, oy + oh * (0.3 + r * 0.38) + 5 * s, 4.5 * s * c, IRON);
    }
    if (c >= 1) { ctx.fillStyle = IRON; ctx.fillRect(x - 3 * s, oy, 6 * s, oh); }
  }
  ctx.restore();
  // pillars + lintel framing the opening
  ctx.fillStyle = walld; ctx.fillRect(ox - 18 * s, oy - 10 * s, 18 * s, oh + 10 * s); ctx.fillRect(ox + ow, oy - 10 * s, 18 * s, oh + 10 * s);
  ctx.fillStyle = roofd; ctx.fillRect(ox - 28 * s, oy - 24 * s, ow + 56 * s, 16 * s);
  // spill of light on the ground before the gate while it is open
  if (c < 1) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - c); poly([[ox + ow * c * 0.5, by], [ox + ow - ow * c * 0.5, by], [x + ow * 1.1 * (1 - c), by + 90 * s], [x - ow * 1.3 * (1 - c), by + 90 * s]], '#F2B27A'); ctx.restore(); }
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = Wd('His', 4) - 0.1, b3 = L(5), b4 = L(6), END = L(7);

  // ================= b1: the three kings rise, their shadow takes the hill =================
  const tKings = Wd('Three', 4) - b1;
  cue(b1 + 0.02, 'drum', { gain: 0.2 });
  cue(b1 + 0.25, 'rumble', { gain: 0.12 });
  add({ id: 'b1-kings', at: b1, cam: [420, 1000], zoom: 0.035, note: 'golden light going grey: three giant faceless king silhouettes with plain gold crowns rise from the right edge against a low sun; their long shadow sweeps left across a small green hill (Parambu) which greys out (THREE KINGS)', draw: (lt, d) => {
    const rise = (i) => eo(clamp((lt - 0.0 - i * 0.12) / 0.85));
    const k = eio(clamp((lt - 0.25) / 1.15)); // shadow progress + grey-out
    const sky = mixPair(DAY, ['#B9A7A0', '#A88E8A', '#9A7C78'], k * 0.75);
    P.bg(lt, { bands: [P.mix('#F8E2AE', '#C9B6B0', k * 0.7), ...sky], horizon: 1150, sun: [905, 980, 150], sunCol: P.mix('#FBE3A1', '#E8B890', k * 0.6) });
    // far blue-violet hills + river-plain band
    P.hills(1120, P.mix('#9AA3B0', '#8A8494', k), 4.2, 70);
    P.hills(1180, P.mix('#7E9A78', '#7A7680', k), 1.3, 50);
    // fields
    ctx.fillStyle = P.mix('#8DAE62', '#8F8C88', k); ctx.fillRect(-300, 1240, W + 600, H);
    ctx.fillStyle = P.mix('#6E9450', '#77737A', k); for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1270 + i * 46 + i * i * 6, W + 600, 10 + i * 3);
    // the small hill
    smallHill(270, 1262, 600, 320, k, lt);
    // foreground grass bank
    poly([[-300, 1410], [300, 1395], [700, 1415], [W + 300, 1400], [W + 300, H + 300], [-300, H + 300]], P.mix(GREEND, '#4A4650', k));
    for (let i = 0; i < 14; i++) { const gx = -20 + i * 82 + rnd(i) * 30, gy = 1404 + rnd(i + 3) * 18; stroke([[gx, gy], [gx - 8 + Math.sin(lt * 1.6 + i) * 4, gy - 30]], P.mix('#5E8A4E', '#5A5660', k), 5); }
    // THE SHADOW: a long dark wedge cast leftward from the kings across the land and the hill
    const sx = lerp(W + 200, -350, k);
    ctx.save(); ctx.globalAlpha = 0.42 * clamp(k * 3);
    poly([[W + 300, 1150], [sx + 260, 1120], [sx, 1250], [sx - 80, 1500], [W + 300, 1500]], KING);
    ctx.restore();
    // the three kings rise from the right edge (back to front)
    const KS = [
      { x: 1040, by: 1900, h: 1250, col: P.mix(KING, '#7A5E70', 0.32), lean: -0.04, i: 2 },
      { x: 780, by: 1880, h: 1150, col: P.mix(KING, '#6A5262', 0.2), lean: -0.06, i: 1 },
      { x: 910, by: 1860, h: 1380, col: KING, lean: -0.035, i: 0 },
    ];
    for (const K of KS) king(K.x, K.by + (1 - rise(K.i)) * 1150, K.h, K.col, '#F2B27A', K.lean);
    P.tag('THREE KINGS', 400, 300, lt, tKings, { bg: KING, fg: GOLD, size: 74, rot: -0.04 });
    P.vignette(0.3 + 0.1 * k); P.grain(); P.border();
  } });

  // ================= b2: two daughters at the start of a long empty road =================
  const tDau = Wd('daughters', 4) - b2;
  cue(b2 + tDau - 0.05, 'heartbeat', { gain: 0.12 });
  add({ id: 'b2-sisters', at: b2, cam: [560, 1250], zoom: 0.035, note: 'dusk: a long empty road runs to a low sun on the horizon between darkening fields and round trees; the two faceless sisters stand small at its start with their tiny lamps, long shadows toward us, wind bends grass and flames (TWO DAUGHTERS)', draw: (lt, d) => {
    const HZ = 900, VX = 600;
    P.bg(lt, { bands: DUSK, horizon: HZ, sun: [VX, HZ - 30, 105], sunCol: '#F7C58A' });
    // far hill silhouettes (violet layers)
    P.hills(HZ - 20, '#6A4A66', 2.6, 60);
    P.hills(HZ + 10, '#553E5C', 5.1, 40);
    // fields
    ctx.fillStyle = '#4E5A48'; ctx.fillRect(-300, HZ + 20, W + 600, H);
    for (let i = 0; i < 9; i++) { const y = HZ + 30 + i * i * 9 + i * 14; ctx.fillStyle = i % 2 ? '#56634C' : '#44503F'; ctx.fillRect(-300, y, W + 600, 8 + i * 4); }
    // the road: a sandy band converging to the sun
    const RL = (y) => lerp(VX - 8, -260, (y - HZ - 20) / (H - HZ)), RR = (y) => lerp(VX + 8, 1340, (y - HZ - 20) / (H - HZ));
    poly([[VX - 8, HZ + 20], [VX + 8, HZ + 20], [RR(H + 200), H + 200], [RL(H + 200), H + 200]], '#C29A7C');
    poly([[VX - 3, HZ + 20], [VX + 3, HZ + 20], [lerp(VX, 900, 1.1), H + 200], [lerp(VX, 300, 1.1), H + 200]], '#D7AE88');
    // wheel ruts
    for (const f of [-0.42, 0.42]) stroke([[VX + f * 4, HZ + 24], [VX + f * 900, H + 200]], '#A9806A', 5);
    // sun glare down the road
    ctx.save(); ctx.globalAlpha = 0.35; poly([[VX - 4, HZ + 20], [VX + 4, HZ + 20], [VX + 120, H], [VX - 120, H]], '#F2B27A'); ctx.restore();
    // round trees along both sides, shrinking to the horizon
    for (let i = 7; i >= 0; i--) {
      const z = Math.pow(0.62, i), y = HZ + 20 + (H - HZ) * z * 0.55;
      for (const side of [-1, 1]) {
        const x = (side < 0 ? RL(y) : RR(y)) + side * (90 * z + 30) + (rnd(i * 3 + side) - 0.5) * 30 * z;
        roundTree(x, y, z * 1.9, P.mix('#3E5440', '#3B2E4E', 0.35 + 0.3 * (1 - z)), P.mix('#2A3A2E', '#3B2E4E', 0.3 + 0.4 * (1 - z)), lt);
      }
    }
    // wind: grass streaks + dust wisps along the road
    for (let i = 0; i < 18; i++) {
      const gx = (rnd(i + 40) * (W + 200) - 100), gy = 1300 + rnd(i + 70) * 260;
      if (gx > RL(gy) - 20 && gx < RR(gy) + 20) continue;
      const b = sway(lt, i) * 10 - 14;
      stroke([[gx, gy], [gx + b, gy - 36]], '#617050', 5); stroke([[gx + 10, gy], [gx + 10 + b * 1.2, gy - 26]], '#6E7C58', 4);
    }
    ctx.save(); ctx.globalAlpha = 0.28;
    for (let i = 0; i < 5; i++) { const ph = (lt * 0.35 + rnd(i + 9)) % 1, y = 1180 + i * 60, x = lerp(1000, 80, ph); oval(x, y, 120 + i * 20, 7, '#F2D2B0'); }
    ctx.restore();
    // the sisters: small at the road's start, long shadows toward the camera
    const sx = 560, sy = 1385, ss = 0.82;
    ctx.save(); ctx.globalAlpha = 0.28; for (const o of [-40, 40]) poly([[sx + o - 22, sy], [sx + o + 22, sy], [sx + o * 2.6 + 30, sy + 150], [sx + o * 2.6 - 30, sy + 150]], '#2E2A3E'); ctx.restore();
    glow(sx, sy - 120, 150, '255,209,92', 0.18 + 0.05 * Math.sin(lt * 6));
    daughters(sx, sy, ss, lt, { wind: -0.45 + sway(lt) * 0.35, flame: 0.85 + 0.1 * Math.sin(lt * 9), tint: ['#3B2E4E', 0.18] });
    P.tag('TWO DAUGHTERS', 560, 360, lt, tDau, { bg: '#7A4E6A', size: 70, rot: 0.03 });
    P.vignette(0.36); P.grain(); P.border();
  } });

  // ================= b3: the promise: Kapilar walks between the sisters, shielding their flames =================
  const tOne = Wd('one', 5) - b3, tMar = Wd('married', 5) - b3;
  cue(b3 + tMar - 0.02, 'sparkle', { gain: 0.14 });
  add({ id: 'b3-promise', at: b3, cam: [560, 1150], zoom: 0.035, note: 'golden late light, side view on the Pennai bank: Kapilar walks slowly between the sisters toward the right, one hand cupped around their lamps; on "married" a soft marigold ring glows above them (ONE THING, TO SEE THEM MARRIED)', draw: (lt, d) => {
    riverBg(lt, { sky: DAY, sun: [820, 640, 130], y: 980, temple: true, templeX: 300, near: false, pan: lt * 18 });
    // near bank + the path (side view)
    const GY = 1400, pan = lt * 70;
    poly([[-300, 1250], [W + 300, 1236], [W + 300, H + 300], [-300, H + 300]], '#6E8F52');
    for (let i = 0; i < 12; i++) { const x = ((i * 140 - pan * 0.8) % 1680 + 1680) % 1680 - 300; oval(x, 1262 + (i % 3) * 8, 60, 12, '#5C7E46'); }
    ctx.fillStyle = '#D9B98A'; ctx.fillRect(-300, GY - 40, W + 600, 70);
    ctx.fillStyle = '#C49E70'; ctx.fillRect(-300, GY + 22, W + 600, 10);
    for (let i = 0; i < 16; i++) { const x = ((i * 110 - pan) % 1760 + 1760) % 1760 - 340; ctx.fillStyle = '#C8A677'; ctx.fillRect(x, GY - 20 + (i % 2) * 22, 50, 5); }
    ctx.fillStyle = '#4F7A4A'; ctx.fillRect(-300, GY + 32, W + 600, H);
    // the group: sisters a step behind, Kapilar in front between them
    const gx = lerp(470, 590, eio(clamp(lt / d))), bob = Math.abs(Math.sin(lt * 4.2)) * 3;
    ctx.save(); ctx.globalAlpha = 0.25; oval(gx, GY + 4, 210, 14, '#3A3020'); ctx.restore();
    glow(gx + 20, GY - 190, 200, '255,209,92', 0.22 + 0.04 * Math.sin(lt * 7));
    const ds = 1.05, ks = 1.1, dx = gx + 10, dy = GY - 6;
    daughters(dx, dy, ds, lt, { walk: true, wind: 0.12 * sway(lt, 1) });
    kapilar(dx - 4, GY + 2, ks, lt, { pose: 'walk', lamp: true, lampWind: 0.1 * sway(lt, 2), shadow: false });
    // his other hand reaches down and cups around the saffron sister's flame (shielding it)
    const fx = dx + 49 * ds, fy = dy - 150 * ds - Math.abs(Math.sin(lt * 5 + 1.4)) * 4;
    stroke([[dx + 14 * ks, GY - 205 * ks], [fx - 30, fy - 30], [fx - 22, fy - 12]], C.skinSh || '#5C3C2E', 10);
    ctx.save(); ctx.translate(fx - 8, fy - 14); ctx.rotate(0.35 + Math.sin(lt * 1.5) * 0.04);
    ctx.beginPath(); ctx.arc(0, 0, 22, Math.PI * 0.55, Math.PI * 1.6); ctx.arc(4, 0, 13, Math.PI * 1.6, Math.PI * 0.55, true); ctx.closePath(); ctx.fillStyle = C.skin || '#7A5240'; ctx.fill();
    ctx.restore();
    // foreground reeds drifting past (parallax)
    for (let i = 0; i < 6; i++) {
      const x = ((i * 260 - lt * 140) % 1560 + 1560) % 1560 - 240, y = 1500;
      for (let j = 0; j < 4; j++) stroke([[x + j * 14, y + 40], [x + j * 14 - 18 + Math.sin(lt * 2 + i + j) * 6, y - 70 - j * 12]], '#2F4A32', 8);
    }
    // the marigold ring on 'married'
    const m = P.pop(lt, tMar, 0.5);
    if (m > 0) {
      const rx = gx + 10, ry = GY - 560, R = 70 * m;
      glow(rx, ry, 200 * m, '246,200,110', 0.55);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU + lt * 0.25;
        disc(rx + Math.cos(a) * R, ry + Math.sin(a) * R * 0.92, 14 * m, i % 2 ? MARI : MARID);
        disc(rx + Math.cos(a) * R, ry + Math.sin(a) * R * 0.92, 6 * m, '#FFD15C');
      }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + lt, rr = R + 40 + 20 * Math.sin(lt * 4 + i); ctx.save(); ctx.globalAlpha = 0.6 * clamp(1.6 - (lt - tMar)); disc(rx + Math.cos(a) * rr, ry + Math.sin(a) * rr, 5, '#FFF1C4'); ctx.restore(); }
    }
    P.tag('ONE THING', 380, 320, lt, tOne, { bg: '#C7792E', size: 70, rot: -0.04 });
    P.tag('TO SEE THEM MARRIED', 560, 470, lt, tMar, { bg: '#D86A7A', size: 52, rot: 0.03 });
    P.vignette(0.26); P.grain(); P.border();
  } });

  // ================= b4: three gateways, three doors shut (then the silent beat, night) =================
  const tPoems = Wd('poems', 6) - b4, tDown = Wd('down', 6) - b4;
  const tCh = Wd('chiefs', 6);
  const SLAM = [tCh + 0.03, lerp(tCh, 23.0, 0.5) + 0.03, 22.97].map((t) => t - b4);
  SLAM.forEach((s, i) => cue(b4 + s, 'slam', { gain: 0.5 }));
  const SILENT = 23.21 - b4;
  add({ id: 'b4-doors', at: b4, cam: [520, 1060], zoom: 0.035, note: 'dusk street: three palace gateways recede in a row (flat gouache flats, plain roofs, no emblems); the three walk toward us past them and each heavy door swings shut in turn on a dark faceless figure, gusts bend the sisters\' flames (OLD POEMS SAY, TURNED AWAY). Silent beat 23.21-24.21: night falls, they stand outside the last closed door, flames flicker almost out', draw: (lt, d) => {
    const nk = eio(clamp((lt - (SILENT - 0.35)) / 0.8)); // night amount
    let sx = 0, sy = 0; SLAM.forEach((s, i) => { const [a, b] = P.shk(lt, s, 6 + i * 3, 0.35); sx += a; sy += b; });
    ctx.save(); ctx.translate(sx, sy);
    const HZ = 720, gy = (s) => HZ + 540 * s, gxp = (s) => 330 + 530 * s;
    P.bg(lt, { bands: mixPair(DUSK, NIGHT, nk), horizon: HZ, sun: nk < 0.5 ? [190, HZ - 40, 80] : [900, 220, 46], sunCol: P.mix('#F7C58A', MOON, clamp(nk * 2 - 0.6)) });
    // stars come out
    if (nk > 0) for (let i = 0; i < 40; i++) { const x = rnd(i + 3) * W, y = 120 + rnd(i + 51) * 520, a = nk * (0.45 + 0.35 * Math.sin(lt * 3 + i)); ctx.fillStyle = `rgba(243,235,208,${a})`; ctx.fillRect(x, y, 4, 4); }
    // far town roofs (low silhouettes) at the vanishing end
    P.hills(HZ + 6, P.mix('#6A4A66', '#262844', nk), 3.3, 30);
    // street ground
    ctx.fillStyle = P.mix('#B48A70', '#3A3550', nk * 0.85); ctx.fillRect(-300, HZ, W + 600, H);
    for (let i = 0; i < 8; i++) { const y = HZ + 12 + i * i * 11 + i * 10; ctx.fillStyle = P.mix('#A27A62', '#332E48', nk * 0.85); ctx.fillRect(-300, y, W + 600, 4 + i * 2); }
    // left side: a low compound wall + a round tree, beyond it the dusk
    poly([[-300, HZ - 70], [380, HZ - 6], [380, HZ + 6], [-300, HZ + 140]], P.mix('#8E5E4A', '#2C2840', nk));
    roundTree(120, HZ + 120, 1.3, P.mix('#3E5440', '#1E2436', nk), P.mix('#2A3A2E', '#171B2A', nk), lt);
    // the three gateways, far to near
    const GS = [0.3, 0.55, 1.0];
    GS.forEach((s, i) => {
      const sl = SLAM[i], close = lt < sl - 0.32 ? 0 : lt < sl ? Math.pow((lt - sl + 0.32) / 0.32, 2) : 1 - 0.06 * Math.sin((lt - sl) * 30) * Math.exp(-(lt - sl) * 9);
      const fig = clamp((lt - (sl - 0.85)) / 0.3);
      gateway(gxp(s), gy(s), s, lt, close, fig, nk);
      // dust puff at the threshold on the slam
      const pk = clamp((lt - sl) / 0.6); if (lt >= sl && pk < 1) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - pk); for (let j = 0; j < 4; j++) disc(gxp(s) + (j - 1.5) * 50 * s * (1 + pk), gy(s) - 10 * s - pk * 30 * s, (24 + pk * 40) * s, '#E8D3B8'); ctx.restore(); }
    });
    // the walkers: Kapilar + the sisters come toward us, then stop at the last door
    const KT = [0, 0.8, 1.35, 1.9, 2.25], KS = [0.22, 0.3, 0.55, 0.88, 0.95];
    let ws = KS[KS.length - 1];
    for (let j = 0; j < KT.length - 1; j++) if (lt < KT[j + 1]) { ws = lerp(KS[j], KS[j + 1], eio(clamp((lt - KT[j]) / (KT[j + 1] - KT[j])))); break; }
    const walking = lt < KT[KT.length - 1];
    const wx = 470 - 180 * ws, wy = gy(ws) + 150 * ws;
    const gust = SLAM.reduce((a, s) => a + puff(lt, s, 0.8), 0);
    const flick = 0.5 + 0.5 * Math.sin(lt * 17) * Math.sin(lt * 7.3);
    const fl = lerp(1, 0.32 + 0.18 * flick, nk);
    ctx.save(); ctx.globalAlpha = 0.25; oval(wx + 20 * ws, wy + 4, 190 * ws, 14 * ws, '#2A2030'); ctx.restore();
    wash('#1A1C33', nk * 0.22);
    glow(wx + 40 * ws, wy - 160 * ws, 220 * ws, '255,209,92', (0.2 + 0.1 * flick) * lerp(1, 0.7, nk));
    const wind = clamp(-0.25 - gust * 0.9 + sway(lt) * 0.2 - nk * 0.25, -1, 1), dfl = clamp(fl * (1 - 0.45 * clamp(gust)), 0.15, 1);
    const tint = ['#1A1C33', nk * 0.4];
    kapilar(wx - 50 * ws, wy, ws * 1.0, lt, { pose: walking ? 'walk' : 'stand', lamp: true, flip: walking, lampWind: wind * 0.6, lampFlame: clamp(fl + 0.1), tint });
    daughters(wx + 90 * ws, wy + 4, ws * 1.0, lt, { walk: walking, wind, flame: dfl, tint });
    glow(wx + 90 * ws, wy - 140 * ws, 140 * ws, '255,190,90', nk * (0.2 + 0.2 * flick));
    ctx.restore();
    P.tag('OLD POEMS SAY', 430, 300, lt, tPoems, { bg: '#7A4E6A', size: 64, rot: -0.04 });
    P.tag('TURNED AWAY', 540, 440, lt, tDown, { bg: KING, fg: '#F2B27A', size: 70, rot: 0.03 });
    P.vignette(0.3 + 0.15 * nk); P.grain(); P.border();
  } });
}
