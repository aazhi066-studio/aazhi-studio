// v44 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #12 Thanjavur, the 1855 lapse. Episode device: THE PALACE KEY
// (a large plain dark-iron ornate key, no letters, no crest) in a heavy plain iron lock on a tall teak-and-brass treasury door.
// HOOK: s1 extreme close on the lock, plum/amber raking light: the key flies in from the camera (moving at frame 0), slams home,
// TURNS hard (red flash + shake at 0.12 s, the iron bolt shoots across), then a red-coat sleeve with a dark glove grabs the bow and
// yanks it out and away; DAUGHTERS?. s2 behind two small girls (jade + lilac skirts) hand in hand in a huge empty palace courtyard
// at dusk, their long shadows stretching forward, a tall red-coat shadow with a plain hat slides over them from the left.
// s3 high wide: the Maratha palace tower + courtyards at plum dusk, paddy, canals, far vimana silhouette; a huge dark cloth-shadow
// slides left -> right across the kingdom turning the gold windows off one by one; KINGDOM, ILLUSTRATION. Mini card over the
// darkened kingdom. Line 1 (calm): cream poster, 38-district map (1-11 painted, Thanjavur dashed outline with a tiny iron key
// waiting), AAZHI 38, pulse S -> N, EVERY DISTRICT, green paddy + coconut palm band along the foot. Line 2: THANJAVUR poster
// (tiered palace tower, vimana silhouette far behind, paddy with canals, palms, amber sky) + STOP 12 / 38; a soft amber light
// sweep top -> bottom onto the map zoom.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const PLUM = '#3B2340', PLUM_DK = '#24142A', PLUM_DKK = '#160C1A', AMBER = '#E3A04A', AMBER_L = '#F4CB82', AMBER_S = '#FFEBC0';
const PCREAM = '#EFE0C2', PCREAM_DK = '#D2BE98', TERRA = '#B85C38', TERRA_DK = '#8A3F24';
const TEAK = '#7A4526', TEAK_DK = '#5A311A', TEAK_LT = '#94592F', BRASS = '#C9A04A', BRASS_L = '#EBCB7A';
const IRON = '#2B2729', IRON_DK = '#151214', IRON_L = '#5C5458';
const REDCOAT = '#A8322D', REDCOAT_DK = '#7C221F', GLOVE = '#2A1E18';
const JADE = '#3E8E7E', LILAC = '#B9A3CF', HAIR = '#1E1416', CRIMSON = '#8E1A2A';
const PADDY = '#5E9A4A', PADDY_DK = '#3F7A3A', PADDY_LT = '#86B85A', CANAL = '#9FC2C8', PALMC = '#1D3F2C';
const DUSK = [PLUM_DK, PLUM, '#5A3350', '#8A4A52', '#C0704E', AMBER];
const WARM = ['#F8E0A2', '#F4CC7E', '#EDB462', AMBER];
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d)));

// ---------- local shapes ----------
// the palace key seen almost along its shaft (frontal on the lock): keyhole at (x, y); out = 0 home .. 1 near the camera;
// rot = turn of the bow in the image plane; s = scale.
function key(x, y, s, rot, out = 0, a = 1) {
  const dx = 0.62, dy = 0.42, len = (60 + out * 520) * s, sc = s * (1 + out * 1.3);
  const bx = x + dx * len, by = y + dy * len;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  // shaft (only the visible stub) + collar
  ctx.strokeStyle = IRON_DK; ctx.lineWidth = 34 * sc; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = IRON_L; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.moveTo(x - 8 * sc, y - 10 * sc); ctx.lineTo(bx - 8 * sc, by - 12 * sc); ctx.stroke();
  ctx.translate(bx, by); ctx.rotate(rot); ctx.scale(sc, sc);
  // collar rings
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.ellipse(0, 70, 36, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = IRON_L; ctx.beginPath(); ctx.ellipse(0, 64, 30, 9, 0, 0, TAU); ctx.fill();
  // bow: a quatrefoil of four lobes round a ring, plain (no letters)
  ctx.translate(0, -60);
  const lobes = [[0, -64], [64, 0], [0, 64], [-64, 0]];
  ctx.fillStyle = IRON_DK; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx + 6, ly + 8, 56, 0, TAU); ctx.fill(); }
  ctx.fillStyle = IRON; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx, ly, 56, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill();
  // amber rim light on the upper-left of each lobe
  ctx.strokeStyle = AMBER_L; ctx.lineWidth = 6;
  for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx, ly, 52, Math.PI * 1.05 - rot, Math.PI * 1.55 - rot); ctx.stroke(); }
  // pierced holes (deep shadow)
  ctx.fillStyle = PLUM_DKK; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx * 1.05, ly * 1.05, 22, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.strokeStyle = IRON_L; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.stroke();
  ctx.restore();
}
// red-coat sleeve + dark glove gripping at (hx, hy), arm coming from the lower right
function sleeve(hx, hy, s = 1, ang = -2.5) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang + Math.PI); ctx.scale(s, s);
  ctx.fillStyle = REDCOAT_DK; ctx.beginPath(); ctx.roundRect(40, -95, 900, 190, 60); ctx.fill();
  ctx.fillStyle = REDCOAT; ctx.beginPath(); ctx.roundRect(50, -86, 900, 160, 56); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fillRect(120, -70, 800, 24);
  ctx.fillStyle = REDCOAT_DK; ctx.beginPath(); ctx.roundRect(40, -100, 110, 200, 20); ctx.fill();   // plain turned cuff
  ctx.fillStyle = PCREAM; ctx.fillRect(28, -88, 16, 176);                                        // plain shirt edge
  ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.roundRect(-110, -78, 150, 156, 50); ctx.fill();    // fist
  ctx.beginPath(); ctx.ellipse(-70, -84, 52, 26, -0.3, 0, TAU); ctx.fill();                      // thumb
  ctx.strokeStyle = '#4A362C'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-104, -30 + i * 38); ctx.lineTo(-60, -30 + i * 38); ctx.stroke(); }
  ctx.restore();
}
// small girl seen from behind: long skirt, blouse, dark hair with a braid. y = feet, height ~ 330*s
function girl(x, y, s, col, lt, ph = 0) {
  const sw = Math.sin(lt * 2.4 + ph) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-34 + sw * 0.3, -150); ctx.lineTo(34 + sw * 0.3, -150); ctx.quadraticCurveTo(70, -60, 78 + sw, 0); ctx.lineTo(-78 + sw, 0); ctx.quadraticCurveTo(-70, -60, -34 + sw * 0.3, -150); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10, -140); ctx.lineTo(i * 30 + sw, -2); ctx.lineTo(i * 30 + 8 + sw, -2); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = P.mix(col, '#1C1A22', 0.3); ctx.beginPath(); ctx.roundRect(-32, -232, 64, 90, 18); ctx.fill();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -262, 34, 0, TAU); ctx.fill();
  ctx.strokeStyle = HAIR; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -240); ctx.quadraticCurveTo(4 + sw, -200, 2 + sw, -168); ctx.stroke();
  ctx.fillStyle = '#C8483E'; ctx.beginPath(); ctx.arc(2 + sw, -166, 6, 0, TAU); ctx.fill();
  ctx.restore();
}
// cream/terracotta arch opening (x centre, y base)
function archOpen(x, y, w, h, fill, trim = PCREAM, tw = 8) {
  const r = w / 2;
  ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(x - r - tw, y); ctx.lineTo(x - r - tw, y - h + r); ctx.arc(x, y - h + r, r + tw, Math.PI, 0); ctx.lineTo(x + r + tw, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - h + r); ctx.arc(x, y - h + r, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill();
}
// the Maratha palace tower: tall tiered pale-cream tower with terracotta cornices and arched windows.
// lit(wx, wy) -> 0..1 window glow (world coords). x = centre, y = ground, s = scale (height ~ 760*s)
function tower(x, y, s, lit = () => 0) {
  const tiers = [[300, 150], [272, 100], [244, 96], [216, 92], [188, 88], [160, 84], [132, 80]];
  let yy = y;
  tiers.forEach(([tw, th], i) => {
    const w = tw * s, h = th * s, top = yy - h;
    ctx.fillStyle = i % 2 ? PCREAM : P.mix(PCREAM, PCREAM_DK, 0.35); ctx.fillRect(x - w / 2, top, w, h);
    ctx.fillStyle = 'rgba(120,70,40,0.18)'; ctx.fillRect(x + w * 0.3, top, w * 0.2, h);
    ctx.fillStyle = TERRA; ctx.fillRect(x - w / 2 - 10 * s, top - 6 * s, w + 20 * s, 14 * s);
    ctx.fillStyle = TERRA_DK; ctx.fillRect(x - w / 2 - 10 * s, top + 6 * s, w + 20 * s, 4 * s);
    const n = Math.max(2, Math.floor(tw / 58)), gap = w / n;
    for (let j = 0; j < n; j++) {
      const wx = x - w / 2 + gap * (j + 0.5), ww = Math.min(30, gap * 0.45 / s) * s, wh = h * 0.58;
      const g = clamp(lit(wx, top + h * 0.5));
      archOpen(wx, yy - h * 0.16, ww, wh, P.mix('#3A2026', AMBER_L, g), TERRA, 3 * s);
    }
    yy = top - 8 * s;
  });
  // small top pavilion with a curved roof (plain)
  const pw = 110 * s;
  ctx.fillStyle = PCREAM; ctx.fillRect(x - pw / 2, yy - 70 * s, pw, 70 * s);
  archOpen(x, yy - 6 * s, 34 * s, 52 * s, P.mix('#3A2026', AMBER_L, clamp(lit(x, yy - 30 * s))), TERRA, 3 * s);
  ctx.fillStyle = TERRA; ctx.beginPath(); ctx.moveTo(x - pw / 2 - 16 * s, yy - 70 * s); ctx.quadraticCurveTo(x - pw * 0.4, yy - 150 * s, x, yy - 160 * s); ctx.quadraticCurveTo(x + pw * 0.4, yy - 150 * s, x + pw / 2 + 16 * s, yy - 70 * s); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 3 * s, yy - 186 * s, 6 * s, 30 * s);
}
// long low palace range with an arcade (wings around the courtyards). x0..x1, y = ground, h
function range(x0, x1, y, h, s, lit = () => 0) {
  ctx.fillStyle = PCREAM_DK; ctx.fillRect(x0, y - h, x1 - x0, h);
  ctx.fillStyle = TERRA; ctx.fillRect(x0 - 6, y - h - 8 * s, x1 - x0 + 12, 14 * s);
  const n = Math.max(2, Math.floor((x1 - x0) / (46 * s)));
  for (let j = 0; j < n; j++) { const wx = x0 + (x1 - x0) * (j + 0.5) / n; archOpen(wx, y - 6 * s, 22 * s, h * 0.6, P.mix('#3A2026', AMBER_L, clamp(lit(wx, y - h * 0.5))), PCREAM, 3 * s); }
}
// far Big Temple vimana: soft stepped pyramid silhouette with a round cap (no symbol). x centre, y base, h
function vimana(x, y, h, col) {
  ctx.fillStyle = col; const bw = h * 0.55, N = 12;
  ctx.fillRect(x - bw * 0.62, y - h * 0.18, bw * 1.24, h * 0.18);
  for (let i = 0; i < N; i++) { const k = i / N, w = lerp(bw, bw * 0.22, k), y0 = y - h * 0.18 - k * h * 0.66; ctx.fillRect(x - w / 2, y0 - h * 0.066, w, h * 0.06); ctx.fillRect(x - w * 0.46, y0 - h * 0.07, w * 0.92, h * 0.075); }
  ctx.beginPath(); ctx.arc(x, y - h * 0.9, h * 0.085, Math.PI, 0); ctx.fill(); ctx.fillRect(x - h * 0.06, y - h * 0.9, h * 0.12, h * 0.06);
  ctx.fillRect(x - 2, y - h * 1.02, 4, h * 0.05);
}
// green paddy plain with canals in perspective from y0 down
function paddy(y0, lt, cols = [PADDY_LT, PADDY, PADDY_DK], canal = CANAL) {
  ctx.fillStyle = cols[1]; ctx.fillRect(-300, y0, W + 600, H);
  for (let i = 0; i < 12; i++) {
    const k0 = i / 12, k1 = (i + 1) / 12, ya = y0 + Math.pow(k0, 1.7) * (H - y0 + 200), yb = y0 + Math.pow(k1, 1.7) * (H - y0 + 200);
    for (let j = -3; j < 5; j++) {
      const off = (i % 2) * 0.5, xa = 540 + (j + off - 0.5) * lerp(220, 1100, k0), xb = 540 + (j + off + 0.5) * lerp(220, 1100, k0);
      ctx.fillStyle = cols[(i + j + 9) % 3]; ctx.fillRect(xa, ya, xb - xa - 4, yb - ya - 3);
    }
  }
  // canals: silver lines converging + one cross canal, glinting
  ctx.strokeStyle = canal; ctx.lineCap = 'round';
  for (const [a, b, w] of [[0.18, -260, 10], [0.62, 1350, 14]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(lerp(-200, W + 200, a), y0 + 4); ctx.lineTo(b, H + 100); ctx.stroke(); }
  ctx.lineWidth = 8; const cy = y0 + 120; ctx.beginPath(); ctx.moveTo(-300, cy); ctx.lineTo(W + 300, cy + 16); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = AMBER_S; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 40) * W + Math.sin(lt * 2 + i) * 14, cy + 8 * rnd(i) + 2, 30, 3); ctx.restore();
}

// ---------- s1: the treasury door lock, extreme close ----------
const HOLE = [470, 900], HIT = 0.12;
function door(lt) {
  ctx.fillStyle = TEAK; ctx.fillRect(-300, -300, W + 600, H + 600);
  // vertical teak planks with grain
  for (let i = -3; i < 12; i++) {
    const x = i * 150; ctx.fillStyle = i % 2 ? TEAK : TEAK_LT; ctx.fillRect(x, -300, 146, H + 600);
    ctx.fillStyle = TEAK_DK; ctx.fillRect(x + 146, -300, 6, H + 600);
    ctx.strokeStyle = 'rgba(40,20,10,0.25)'; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + 30 + k * 40, -300); ctx.bezierCurveTo(x + 50 + k * 40, 500, x + 10 + k * 40, 1200, x + 40 + k * 40, H + 300); ctx.stroke(); }
  }
  // brass bands + studs
  for (const by of [300, 1500]) {
    ctx.fillStyle = BRASS; ctx.fillRect(-300, by - 40, W + 600, 80); ctx.fillStyle = BRASS_L; ctx.fillRect(-300, by - 40, W + 600, 10);
    for (let i = 0; i < 12; i++) { ctx.fillStyle = '#8A6A2A'; ctx.beginPath(); ctx.arc(i * 110 + 20 + 4, by + 4, 22, 0, TAU); ctx.fill(); ctx.fillStyle = BRASS_L; ctx.beginPath(); ctx.arc(i * 110 + 20, by, 20, 0, TAU); ctx.fill(); }
  }
  // iron lock plate: scalloped tall plate with rivets + keyhole
  const [hx, hy] = HOLE, pw = 300, ph = 460;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(hx - pw / 2 + 18, hy - ph / 2 + 22, pw, ph, 60); ctx.fill();
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.roundRect(hx - pw / 2, hy - ph / 2, pw, ph, 60); ctx.fill();
  for (const [sx, sy] of [[0, -ph / 2], [0, ph / 2], [-pw / 2, 0], [pw / 2, 0]]) { ctx.beginPath(); ctx.arc(hx + sx, hy + sy, 56, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = IRON_L; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(hx - pw / 2 + 22, hy - ph / 2 + 22, pw - 44, ph - 44, 44); ctx.stroke();
  for (const [rx, ry] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillStyle = IRON_DK; ctx.beginPath(); ctx.arc(hx + rx * 100, hy + ry * 180, 16, 0, TAU); ctx.fill(); ctx.fillStyle = IRON_L; ctx.beginPath(); ctx.arc(hx + rx * 100 - 4, hy + ry * 180 - 4, 7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#060406'; ctx.beginPath(); ctx.arc(hx, hy - 20, 34, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 18, hy); ctx.lineTo(hx + 18, hy); ctx.lineTo(hx + 28, hy + 90); ctx.lineTo(hx - 28, hy + 90); ctx.closePath(); ctx.fill();
}
function bolt(p) {
  // heavy iron bolt sliding from the plate's right side into a keeper on the door frame
  const x0 = HOLE[0] + 170, y = HOLE[1] + 160, len = 160 + 230 * p;
  ctx.fillStyle = IRON_DK; ctx.fillRect(x0, y - 40, len + 8, 90);
  ctx.fillStyle = IRON; ctx.fillRect(x0, y - 44, len, 80); ctx.fillStyle = IRON_L; ctx.fillRect(x0, y - 44, len, 12);
  // keeper
  ctx.fillStyle = IRON; ctx.fillRect(x0 + 330, y - 80, 60, 160); ctx.fillRect(x0 + 300, y - 80, 120, 30); ctx.fillRect(x0 + 300, y + 50, 120, 30);
  ctx.fillStyle = IRON_L; ctx.fillRect(x0 + 300, y - 80, 120, 8);
}
function plumLight(lt) {
  // plum dusk shade + a raking amber shaft across the door
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(36,20,42,0.15)'); g.addColorStop(1, 'rgba(22,12,26,0.75)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 + 0.03 * Math.sin(lt * 3);
  const sx = 120 + lt * 40;
  ctx.fillStyle = AMBER; ctx.beginPath(); ctx.moveTo(sx - 300, -300); ctx.lineTo(sx + 260, -300); ctx.lineTo(sx + 900, H + 300); ctx.lineTo(sx + 200, H + 300); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------- s3: the palace and the kingdom at plum dusk, high wide ----------
const KHZ = 760;
function kingdom(lt, edgeX) {
  // windows go dark as the cloth edge passes
  const lit = (wx) => (wx > edgeX + 40 ? 0.9 + 0.1 * Math.sin(lt * 6 + wx) : 0);
  P.bg(lt, { bands: DUSK, sun: [860, 700, 90], sunCol: '#F6C27A', horizon: KHZ });
  vimana(840, KHZ + 10, 420, P.mix(PLUM, '#8A4A52', 0.45));
  P.hills(KHZ + 30, P.mix(PADDY_DK, PLUM, 0.55), 3, 26);
  paddy(KHZ + 40, lt, [P.mix(PADDY_LT, PLUM, 0.35), P.mix(PADDY, PLUM, 0.38), P.mix(PADDY_DK, PLUM, 0.42)], P.mix(CANAL, AMBER, 0.4));
  // coconut palms along the canals
  [[80, 960, 0.55], [190, 930, 0.42], [960, 980, 0.6], [1040, 1010, 0.5], [700, 900, 0.32]].forEach(([x, y, s], i) => P.palm(x, y, s, lt + i, P.mix(PALMC, PLUM, 0.3)));
  // the palace: courtyard walls + ranges + the tall tower
  ctx.fillStyle = P.mix(TERRA, PLUM, 0.25); ctx.fillRect(150, 1200, 800, 40);
  range(150, 420, 1210, 150, 1, lit); range(650, 950, 1210, 170, 1, lit);
  ctx.fillStyle = P.mix(PCREAM_DK, PLUM, 0.3); ctx.fillRect(250, 1230, 600, 90);
  for (let i = 0; i < 9; i++) archOpen(290 + i * 65, 1312, 30, 66, P.mix('#3A2026', AMBER_L, lit(290 + i * 65)), PCREAM, 3);
  tower(540, 1220, 0.9, lit);
  ctx.fillStyle = P.mix(PADDY_DK, PLUM, 0.5); ctx.fillRect(-300, 1320, W + 600, H);
  [[60, 1460, 0.9], [1030, 1440, 0.85]].forEach(([x, y, s], i) => P.palm(x, y, s, lt + i * 2, PALMC));
}
function cloth(lt, edgeX) {
  // huge plain dark cloth sliding in from the left: wavy leading edge, soft folds
  if (edgeX < -300) return;
  const fx = (y) => edgeX + Math.sin(y * 0.005 + lt * 2.2) * 50 + Math.sin(y * 0.013 - lt * 3) * 18;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-400, -300); for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(fx(y), y); ctx.lineTo(-400, H + 300); ctx.closePath();
  ctx.fillStyle = 'rgba(20,10,22,0.82)'; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(80,44,72,0.35)'; ctx.lineWidth = 26;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); for (let y = -300; y <= H + 300; y += 60) { const x = fx(y) - i * 170 + Math.sin(y * 0.004 + i) * 30; y === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.restore();
  // soft shadow just ahead of the edge
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = PLUM_DKK; ctx.lineWidth = 60; ctx.beginPath(); for (let y = -300; y <= H + 300; y += 40) { const x = fx(y) + 20; y === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
}

// ---------- Thanjavur poster (line 2) ----------
function thanjPoster(lt) {
  P.bg(lt, { bands: WARM, sun: [250, 600, 120], sunCol: '#FFF4D2', horizon: 980 });
  const fy = sl(lt, 0, 0.6, 90);
  ctx.save(); ctx.translate(lt * 6, fy); vimana(830, 1000, 520, P.mix('#E3A04A', '#B8774A', 0.55)); ctx.restore();
  ctx.save(); ctx.translate(0, fy * 0.6); paddy(990, lt); ctx.restore();
  ctx.save(); ctx.translate(-lt * 9, fy); [[80, 1030, 0.5], [170, 1010, 0.38], [980, 1040, 0.55], [700, 1000, 0.3]].forEach(([x, y, s], i) => P.palm(x, y, s, lt + i, PALMC)); ctx.restore();
  // palace rises behind the paddy
  const py = sl(lt, 0.08, 0.6, 220);
  ctx.save(); ctx.translate(0, py);
  range(120, 400, 1170, 140, 1, () => 0.25); range(680, 960, 1170, 150, 1, () => 0.25);
  tower(540, 1180, 1.02, () => 0.15);
  ctx.fillStyle = TERRA; ctx.fillRect(100, 1170, 880, 26);
  ctx.restore();
  // near paddy band + canal, near palms framing
  ctx.fillStyle = PADDY_DK; ctx.fillRect(-300, 1190, W + 600, H);
  ctx.fillStyle = PADDY; for (let i = 0; i < 14; i++) ctx.fillRect(-60 + i * 90 + Math.sin(lt * 2 + i) * 3, 1215 + (i % 2) * 18, 70, 120);
  ctx.strokeStyle = CANAL; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-300, 1380); ctx.quadraticCurveTo(540, 1350, W + 300, 1400); ctx.stroke();
  ctx.save(); ctx.translate(lt * 14, 0); P.palm(-60, 1560, 1.2, lt, PALMC); P.palm(1060, 1580, 1.1, lt + 2, PALMC); ctx.restore();
  const k = P.pop(lt, 0.15, 0.45);
  if (k > 0) P.title('THANJAVUR', 540, 235, 128, G.cream, { sc: k, track: 4, shadow: TERRA_DK });
}

export function buildA(add, cue) {
  const t = {
    daughters: Wd('daughters', 0), cost: Wd('cost', 0), kingdom: Wd('kingdom', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), thanj: Wd('thanjavur', 2),
  };
  const a2 = t.cost - 0.1, a3 = t.kingdom - 0.1;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.thanj + 0.2;
  const clothX = (tt) => lerp(-340, W + 260, eio(clamp((tt - a3 + 0.05) / ((L(1) - a3) * 0.95))));

  // A1 · 0.0 HOOK: the key slams into the treasury lock, TURNS (red flash + shake 0.12 s), a red-coat sleeve yanks it out
  add({ id: 'a1-key-lock', at: 0, cam: [HOLE[0], HOLE[1]], zoom: 0.1, note: 'extreme close on the plain iron lock of a teak-and-brass treasury door, plum/amber raking light: the dark-iron palace key flies in from the camera (moving at frame 0), slams home and TURNS hard (deep red flash + shake 0.12 s, the bolt shoots across), then a red-coat sleeve with a dark glove grabs the bow and yanks the key out and away; DAUGHTERS?', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 34, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    door(lt);
    // key state: in (0..0.08), turn (0.12..0.26), hold, grabbed 0.58, yanked 0.64..0.95
    const GRAB = 0.58, YANK = 0.64;
    let out, rot, kx = HOLE[0], ky = HOLE[1], ka = 1;
    if (lt < 0.08) out = 1 - eio(lt / 0.08) * 1;
    else out = 0;
    const turn = lt < HIT ? 0 : eob(clamp((lt - HIT) / 0.14));
    rot = turn * Math.PI / 2;
    if (lt > YANK) {
      const u = clamp((lt - YANK) / 0.3), e = u * u;
      rot = Math.PI / 2 * (1 - eo(clamp(u * 3)));
      out = e * 1.4; kx += e * 700; ky -= e * 260;
    }
    bolt(lt < HIT ? 0 : eo(clamp((lt - HIT) / 0.1)));
    plumLight(lt);
    // in-flight motion lines at the start
    if (lt < 0.1) {
      ctx.save(); ctx.globalAlpha = 0.6 * (1 - lt / 0.1); ctx.strokeStyle = AMBER_L; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) { const ox = kx + 0.62 * 400 + i * 60, oy = ky + 0.42 * 400 - i * 40; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 260, oy + 180); ctx.stroke(); }
      ctx.restore();
    }
    // the hit: deep red star burst behind the key + amber sparks, the key stays readable on top as it turns
    P.burst(HOLE[0], HOLE[1], lt, HIT, { col: CRIMSON, r: 600, n: 16 });
    P.burst(HOLE[0], HOLE[1], lt, HIT + 0.03, { col: AMBER_L, r: 240, n: 10 });
    key(kx, ky, 1, rot, out, ka);
    // the sleeve: reaches in from lower right, grips the bow, pulls away with the key
    if (lt > 0.4) {
      const reach = eo(clamp((lt - 0.4) / (GRAB - 0.4)));
      const len = (60 + out * 520), sc = 1 + out * 1.3, bx = kx + 0.62 * len + Math.sin(rot) * 60 * sc, by = ky + 0.42 * len - Math.cos(rot) * 60 * sc;
      const hx = lerp(W + 500, bx + 20, reach), hy = lerp(H + 300, by + 30, reach);
      sleeve(hx, hy, 0.9 * sc, -2.45);
    }
    P.tag('DAUGHTERS?', 540, 330, lt, t.daughters, { size: 116, bg: CRIMSON, fg: G.cream, rot: -0.05 });
    ctx.restore();
    P.flash(0.6 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.3)), CRIMSON);
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0.01, 'chisel', { gain: 0.9 });

  // A2 · two small daughters from behind in a huge empty courtyard at dusk; a tall red-coat shadow slides over them
  add({ id: 'a2-courtyard-shadow', at: a2, cam: [540, 1100], zoom: 0.06, note: 'two small faceless girls (jade + lilac skirts) from behind, hand in hand, in a huge empty palace courtyard at plum/amber dusk; their long shadows stretch forward up the flagstones; a tall shadow of a red-coat figure with a plain hat slides over them from the left', draw: (lt, d) => {
    const VX = 540, VY = 760;
    P.bg(lt, { bands: DUSK, sun: null, horizon: 520 });
    // back arcade (two storeys) + side walls in perspective
    ctx.fillStyle = PCREAM_DK; ctx.fillRect(150, 300, 780, VY - 300);
    ctx.fillStyle = TERRA; ctx.fillRect(140, 290, 800, 20); ctx.fillRect(140, 520, 800, 14);
    for (let i = 0; i < 9; i++) { archOpen(200 + i * 85, 510, 46, 150, '#3A2026', PCREAM, 5); archOpen(200 + i * 85, VY, 52, 200, '#2A1820', PCREAM, 5); }
    for (const side of [-1, 1]) {
      const xo = side < 0 ? 150 : 930, xe = side < 0 ? -300 : W + 300;
      ctx.fillStyle = side < 0 ? P.mix(PCREAM_DK, PLUM, 0.35) : P.mix(PCREAM, AMBER, 0.15);
      ctx.beginPath(); ctx.moveTo(xo, 290); ctx.lineTo(xe, -400); ctx.lineTo(xe, 1500); ctx.lineTo(xo, VY); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 4; k++) {
        const u0 = Math.pow(k / 4, 1.6) * 0.95 + 0.05, u1 = u0 + 0.12 * (1 + k * 0.6);
        const x0 = lerp(xo, xe, u0), x1 = lerp(xo, xe, Math.min(1, u1)), yb0 = lerp(VY, 1500, u0), yb1 = lerp(VY, 1500, Math.min(1, u1));
        const yt0 = lerp(VY - 160, 400, u0), yt1 = lerp(VY - 160, 400, Math.min(1, u1));
        ctx.fillStyle = '#2A1820'; ctx.beginPath(); ctx.moveTo(x0, yb0); ctx.lineTo(x0, yt0 + (yb0 - yt0) * 0.2); ctx.quadraticCurveTo((x0 + x1) / 2, yt0 - (yt1 - yt0) * 0.2 - 40, x1, yt1 + (yb1 - yt1) * 0.2); ctx.lineTo(x1, yb1); ctx.closePath(); ctx.fill();
      }
    }
    // flagstone floor lit warm from behind the camera
    ctx.fillStyle = P.mix(PCREAM_DK, AMBER, 0.3); ctx.beginPath(); ctx.moveTo(150, VY); ctx.lineTo(930, VY); ctx.lineTo(W + 300, 1500); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,40,0.25)'; ctx.lineWidth = 3;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(VX + i * 39, VY); ctx.lineTo(VX + i * 260, H + 300); ctx.stroke(); }
    for (let k = 1; k < 10; k++) { const y = VY + Math.pow(k / 9, 2) * (H - VY + 300); ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
    // the girls' long shadows stretching forward (towards the far arcade), slowly lengthening
    const GX = 540, GY = 1330, grow = 1 + 0.12 * eio(clamp(lt / d));
    ctx.save(); ctx.fillStyle = 'rgba(40,20,40,0.45)';
    for (const [ox] of [[-62], [62]]) {
      const fx = GX + ox, tipY = GY - 520 * grow, tipX = lerp(fx, VX, 0.55);
      ctx.beginPath(); ctx.moveTo(fx - 34, GY); ctx.lineTo(tipX - 16, tipY + 40); ctx.arc(tipX, tipY + 30, 16, Math.PI, 0); ctx.lineTo(fx + 34, GY); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // the tall red-coat shadow with a plain hat sliding in from the left over them
    const sx = lerp(-760, GX + 10, eio(clamp(lt / (d * 0.85))));
    ctx.save(); ctx.globalAlpha = 0.62; ctx.fillStyle = '#1E0E18';
    const baseY = H + 200, headY = 640, hx = lerp(sx, VX, 0.35);
    ctx.beginPath(); ctx.moveTo(sx - 220, baseY); ctx.quadraticCurveTo(sx - 140, 1100, hx - 70, headY + 160);
    ctx.lineTo(hx - 54, headY + 70); ctx.lineTo(hx - 110, headY + 60); ctx.lineTo(hx - 108, headY + 36); ctx.lineTo(hx - 50, headY + 36); ctx.lineTo(hx - 46, headY - 30);
    ctx.lineTo(hx + 46, headY - 30); ctx.lineTo(hx + 50, headY + 36); ctx.lineTo(hx + 108, headY + 36); ctx.lineTo(hx + 110, headY + 60); ctx.lineTo(hx + 54, headY + 70);
    ctx.lineTo(hx + 70, headY + 160); ctx.quadraticCurveTo(sx + 160, 1100, sx + 240, baseY); ctx.closePath(); ctx.fill();
    ctx.restore();
    // the girls, hand in hand
    girl(GX - 62, GY, 1.0, JADE, lt, 0); girl(GX + 62, GY, 0.94, LILAC, lt, 1.3);
    ctx.strokeStyle = P.mix(JADE, '#1C1A22', 0.3); ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(GX - 36, GY - 222); ctx.quadraticCurveTo(GX - 14, GY - 170, GX, GY - 162); ctx.stroke();
    ctx.strokeStyle = P.mix(LILAC, '#1C1A22', 0.3); ctx.beginPath(); ctx.moveTo(GX + 36, GY - 210); ctx.quadraticCurveTo(GX + 14, GY - 168, GX, GY - 162); ctx.stroke();
    // a red coat hem passing the near left corner
    const cx = lerp(-420, 200, eio(clamp(lt / d)));
    ctx.fillStyle = REDCOAT_DK; ctx.beginPath(); ctx.moveTo(cx - 300, H + 100); ctx.lineTo(cx - 240, 1440); ctx.quadraticCurveTo(cx - 100, 1400, cx + 20, 1470); ctx.lineTo(cx + 60, H + 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = REDCOAT; ctx.beginPath(); ctx.moveTo(cx - 280, H + 100); ctx.lineTo(cx - 226, 1460); ctx.quadraticCurveTo(cx - 110, 1426, cx - 10, 1490); ctx.lineTo(cx + 20, H + 100); ctx.closePath(); ctx.fill();
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.8 });

  // A3 · high wide: the palace + kingdom at plum dusk; a huge dark cloth slides across, windows go dark one by one
  add({ id: 'a3-kingdom-cloth', at: a3, cam: [540, 950], zoom: 0.06, note: 'high wide: the Thanjavur Maratha palace tower and courtyards at plum dusk, green paddy with canals, coconut palms, the far Big Temple vimana silhouette; a huge plain dark cloth slides across the kingdom left to right, its gold lit windows going dark one by one; KINGDOM title, ILLUSTRATION', draw: (lt, d, tt) => {
    const ex = clothX(tt);
    kingdom(lt, ex); cloth(lt, ex);
    const k = P.pop(lt, t.kingdom - a3, 0.4);
    if (k > 0) P.title('KINGDOM', 540, 300, 170, AMBER_L, { sc: k, track: 8, shadow: PLUM_DKK });
    P.tag('ILLUSTRATION', 820, 1400, lt, 0.1, { size: 30, bg: PLUM, rot: 0 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3, 'swell', { gain: 0.75, dur: 1.2 });

  // A3b · mini series card over the darkening kingdom
  add({ id: 'a3b-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'drawMini series card (Thanjavur 12 / 38) over the kingdom as the dark cloth finishes covering it', draw: (lt, d, tt) => {
    const ex = clothX(tt);
    kingdom(lt + (aMini - a3), ex); cloth(lt + (aMini - a3), ex);
    P.flash(0.3, PLUM_DKK);
    drawMini(ctx, TNS.TN, { ep: 12, lt: lt + 0.25, d: d + 0.35, w: 660, h: 840, y: 820 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-11 painted, Thanjavur outline + tiny iron key), pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-11 painted, Thanjavur a dashed terracotta outline with a tiny iron key waiting), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 11 glow, EVERY DISTRICT, green paddy + coconut palm band along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 880, 470], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // green paddy band with small coconut palms sliding up along the foot
    const hy = sl(lt, 0.2, 1.0, 260);
    ctx.save(); ctx.translate(0, hy);
    ctx.fillStyle = PADDY; ctx.fillRect(-300, 1470, W + 600, H); ctx.fillStyle = PADDY_DK; ctx.fillRect(-300, 1470, W + 600, 10);
    ctx.fillStyle = PADDY_LT; for (let i = 0; i < 12; i++) ctx.fillRect(-40 + i * 100 + Math.sin(lt * 1.5 + i) * 3, 1500, 76, 40);
    ctx.strokeStyle = CANAL; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-300, 1556); ctx.lineTo(W + 300, 1566); ctx.stroke();
    ctx.save(); ctx.translate(-lt * 10, 0); [[80, 0.32], [170, 0.24], [930, 0.3], [1020, 0.36], [860, 0.22]].forEach(([x, s], i) => P.palm(x, 1478, s, lt + i, PALMC)); ctx.restore();
    ctx.restore();
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: TERRA };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 410 + (1 - rise) * 60, w: 860, h: 920 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = AMBER_L; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = TERRA_DK; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = AMBER; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = AMBER; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Thanjavur (12): still an outline, a terracotta dashed edge flowing (next stop)
    const s12 = clamp((lt - 0.9) / 0.4);
    if (s12 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s12;
      ctx.strokeStyle = TERRA; ctx.lineWidth = 6 / v.s; ctx.setLineDash([8 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 20 / v.s; ctx.stroke(TN.d[12].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a tiny iron key waits on Thanjavur, rocking gently
    const [gx, gy] = labelXY(TN, v, 12), ga = clamp((lt - 0.9) / 0.4);
    if (ga > 0) {
      const s = eob(ga), by = gy - 40 - Math.abs(Math.sin(lt * 2.2)) * 8;
      ctx.save(); ctx.globalAlpha = 0.25 * s; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(gx, gy, 20 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(gx, by); ctx.rotate(0.6 + 0.15 * Math.sin(lt * 1.8)); ctx.scale(s * 0.22, s * 0.22);
      ctx.fillStyle = IRON; ctx.fillRect(-14, 0, 28, 190); ctx.fillRect(14, 130, 46, 22); ctx.fillRect(14, 166, 34, 22);
      for (const [lx, ly] of [[0, -64], [64, 0], [-64, 0]]) { ctx.beginPath(); ctx.arc(lx, ly - 40, 50, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#F3E7C9'; ctx.beginPath(); ctx.arc(0, -40, 30, 0, TAU); ctx.fill();
      ctx.restore();
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, PLUM, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1390, lt, ev, { size: 52, bg: TERRA, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: THANJAVUR poster + STOP 12 / 38; a soft amber light sweep top -> bottom onto the map zoom
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'THANJAVUR poster (tall tiered cream/terracotta Maratha palace tower with arcaded ranges, far Big Temple vimana silhouette, green paddy with canals, coconut palms, warm amber sky), STOP 12/38 ticket; a soft amber light sweep top->bottom onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      thanjPoster(pt);
      ctx.save(); ctx.translate(540, 470); ctx.scale(1.15, 1.15); P.ticket(0, 0, pt, t.stop - a5 + 0.1, 12); ctx.restore();
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 12, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.6)); if (p >= 1) return;
    const Y = lerp(-300, H + 400, p), fy = (x) => Y + Math.sin(x * 0.005 + z * 3) * 30;
    // poster survives below the light front
    ctx.save(); ctx.beginPath(); ctx.moveTo(-300, fy(-300));
    for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, fy(x));
    ctx.lineTo(W + 300, H + 400); ctx.lineTo(-300, H + 400); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    // the soft amber light band riding the front
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) {
      const hgt = 300 - j * 80, g = ctx.createLinearGradient(0, Y - hgt, 0, Y + hgt * 0.35);
      g.addColorStop(0, 'rgba(227,160,74,0)'); g.addColorStop(0.75, `rgba(244,203,130,${0.3 + j * 0.14})`); g.addColorStop(1, 'rgba(255,235,192,0)');
      ctx.fillStyle = g; ctx.fillRect(-300, Y - hgt, W + 600, hgt * 1.35);
    }
    ctx.restore();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.4, 'tock', { gain: 0.7 }); cue(zoomAt, 'swell', { gain: 0.5, dur: 0.8 }); cue(t.thanj + 1.0, 'bell', { gain: 0.5 });
}
