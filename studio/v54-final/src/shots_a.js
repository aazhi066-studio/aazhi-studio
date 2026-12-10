// v54 part A: lines 0-4 (0 .. L(5)). AAZHI 38 #22 The Nilgiris: the Chinese convicts of the Nilgiris (1860s).
// Episode device: THE PADLOCK THAT BLOSSOMS (an iron padlock on a timber barrack door in the mist).
// a1-lock    0.00               close on a timber barrack door in blue night mist: the big iron padlock swings in hard and SLAMS
//                               shut on the hasp; motion ghosts + swing arcs, orange burst, whitewash flakes, shake (already moving).
// a1b-hills  Wd(prisoners,0)-.05 high wide: layered blue Nilgiri ridges in mist bands at cold rose dawn, a long low whitewashed
//                               barrack with dark timber roof small on a slope among shola; fast push.
// a2-faces   Wd(locked,0)-.1    low angle from outside through a barred timber window: three faceless convicts inside, backlit by a
//                               misty back window, mist drifting past the bars (WHY HERE?).
// a3-mini    L(1)-0.5           drawMini (ep 22) over a Nilgiris travel poster (ridges, mist, hairpin road, estate rows) + STOP 22.
// a4-zoom    Wd(Stop,1)+0.3     drawZoom ep 22.
// a5-jail    L(2)               top-down hot-noon Madras jail courtyard crammed with tiny faceless figures, tiled sheds, gate at the
//                               bottom with two khaki guards; slow push down (1860s, FULL).
// a6-ship    L(3)               stormy steel-blue sea, a plain dark sailing ship (no flags) heaving left toward a thin far coast; a
//                               painted route arrow draws from the far SINGAPORE / PENANG labels toward the coast.
// a7-far     L(4)               night deck from behind: one faceless convict at the rail against a moon path, the ship rolls; a tiny
//                               warm glow on the far horizon (FAR FROM HOME).
//
// EXPORTS for workers B and C (pure functions of time; they draw with the shared ctx; they do NOT call grain/border/vignette):
//   lockScene(lt, o = {})  the a1 composition, full frame: misty blue night, close on a double timber barrack door in a whitewashed
//       wall under a timber eave; an iron hasp + big iron padlock (lock centre ~ (600, 1020), ~250 px wide) with rust spots.
//       o.hit  time (in lt) of the SLAM: before it the lock swings in with its shackle open, at o.hit the shackle snaps shut,
//              orange burst + whitewash flakes + frame shake, then a damped swing (omit = no slam, lock hangs still-ish)
//       o.open 0..1 (default 0) shackle open, lock hangs loose and tilted from the staple, the hasp flap drops and the LEFT door
//              leaf swings inward (at 1 the doorway is ~3/4 open onto dark). Animate it yourself (e.g. open: clamp(lt/1.2)).
//       o.dark 0..1 (default 0) extra night darkness over everything | o.warm 0..1 warm golden light instead of cold blue
//       o.rust 0..1 (default 0) years later: faded timber, rust-orange lock + more rust | o.zoom scale about the lock (default 1)
//   drawConvict(x, y, s, lt, o = {})  faceless convict (plain grey-blue cotton jacket + trousers, short dark hair; no features).
//       x, y = feet on the ground. At s = 1 he is ~320 px tall (head top ~ y-318). Faces RIGHT (o.flip = true faces left).
//       o.pose 'stand' | 'walk' | 'dig' (bent, a plain hoe chopping the ground in front) | 'run' | 'sit' (sits on the ground)
//       o.dark 0..1 shade toward night/backlit silhouette | o.sil '#hex' = flat one-colour silhouette | o.back true = seen
//       from behind (whole head is hair) | o.phase number offsets the walk/run/dig cycle (stagger crowds).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const HILL_DK = '#2F4858', HILL_MID = '#4F6D7A', HILL_FAR = '#8FA9B5', MIST = '#E4ECEF', SHOLA = '#2E4A3A', ESTATE = '#5E8C4A';
const DAWN = '#C9D8DF', ROSE = '#E7B9A6', TIMBER = '#4A3A2E', WALL = '#E6E0D2', IRON = '#3B3F45', RUST = '#9A4E2C';
const SEA = '#3D5A73', STORM = '#6B7C8A', CONVICT = '#6E7F8C', KHAKI = '#B59A64', TURBAN = '#7A2430', GOLD = '#F3C66B', TILE = '#A4472F';
const CRIMSON = '#B3202F', NIGHT = '#141C26', ESTATE_DK = '#4A733A';
const mix = P.mix;
const frac = (v) => v - Math.floor(v);
const band = (y0, y1, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); };
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// soft translucent mist band drifting sideways (pure function of lt)
function mist(y, h, lt, sp = 40, a = 0.35, seed = 1, rgb = '228,236,239') {
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(-300, y - h / 2, W + 600, h);
  for (let i = 0; i < 7; i++) {
    const x = frac(rnd(seed * 13 + i) + (lt * sp) / 1800) * 1800 - 360, yy = y + (rnd(seed * 7 + i + 20) - 0.5) * h * 0.45;
    ctx.fillStyle = `rgba(${rgb},${a * 0.32})`; ctx.beginPath(); ctx.ellipse(x, yy, 280 + rnd(i + seed) * 220, h * 0.1, 0, 0, TAU); ctx.fill();
  }
}
// Nilgiri ridge: rounded blue silhouette band from y down
function ridge(y, col, seed, amp = 120, f = 1) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) {
    const v = 0.55 * Math.sin(x * 0.0042 * f + seed) + 0.3 * Math.sin(x * 0.011 * f + seed * 2.7) + 0.15 * Math.sin(x * 0.027 * f + seed * 5.1);
    ctx.lineTo(x, y - amp * (0.5 + 0.5 * v));
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
const ridgeY = (x, y, seed, amp = 120, f = 1) => y - amp * (0.5 + 0.5 * (0.55 * Math.sin(x * 0.0042 * f + seed) + 0.3 * Math.sin(x * 0.011 * f + seed * 2.7) + 0.15 * Math.sin(x * 0.027 * f + seed * 5.1)));
function sholaClump(x, y, s, col = SHOLA) {
  ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + (i - 2) * 26 * s, y - (18 + (i % 2) * 16) * s, (26 + (i % 3) * 6) * s, 0, TAU); ctx.fill(); }
  ctx.fillRect(x - 60 * s, y - 20 * s, 120 * s, 20 * s);
}

// ======================================================================= THE CONVICT
const HAIR = '#1E1B1F', SKIN = '#9C7A62', TROUS = '#5B6A76', SHOE = '#2A2A2E';
export function drawConvict(x, y, s, lt, o = {}) {
  const pose = o.pose || 'stand', dk = clamp(o.dark ?? 0), sil = o.sil;
  const cJ = sil || mix(CONVICT, NIGHT, dk), cJd = sil || mix('#5F7080', NIGHT, dk), cT = sil || mix(TROUS, NIGHT, dk), cH = sil || mix(HAIR, NIGHT, dk * 0.5);
  const cS = sil || mix(SKIN, NIGHT, dk), cF = sil || mix(SHOE, NIGHT, dk * 0.5), cC = sil || mix('#8496A3', NIGHT, dk);
  const ph = o.phase ?? x * 0.013;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let hip = [0, -140], lean = 0, legs, arms, bob = 0, tool = null;
  if (pose === 'walk') {
    const sw = Math.sin(lt * 6 + ph); bob = Math.abs(Math.cos(lt * 6 + ph)) * 5;
    legs = [[[-8, -140], [-6 + sw * 16 + 6, -72], [sw * 34, 0]], [[8, -140], [6 - sw * 16 + 6, -72], [-sw * 34, 0]]];
    arms = [[[-34, -244], [-36 - sw * 14, -196], [-34 - sw * 26, -150]], [[34, -244], [36 + sw * 14, -196], [34 + sw * 26, -150]]];
  } else if (pose === 'run') {
    const sw = Math.sin(lt * 11 + ph); lean = 0.26; bob = Math.abs(Math.cos(lt * 11 + ph)) * 12;
    const f1 = [sw * 62, -Math.max(0, -sw) * 36], f2 = [-sw * 62, -Math.max(0, sw) * 36];
    legs = [[[-8, -140], [sw * 30 + 22, -82], f1], [[8, -140], [-sw * 30 + 22, -82], f2]];
    arms = [[[-30, -244], [-30 - sw * 34, -200], [-4 - sw * 46, -176]], [[30, -244], [30 + sw * 34, -200], [56 + sw * 46, -176]]];
  } else if (pose === 'dig') {
    const c = 0.5 + 0.5 * Math.sin(lt * 3.2 + ph); lean = 0.5;
    legs = [[[-10, -140], [-30, -70], [-48, 0]], [[10, -140], [44, -76], [58, 0]]];
    // both hands on the hoe handle; up = handle raised to shoulder height, down = blade bites the ground in front
    const hx = lerp(150, 92, c), hy = lerp(-120, -250, c);
    arms = [[[-22, -240], [40, -200], [hx - 18, hy + 10]], [[22, -240], [80, -206], [hx + 22, hy - 8]]];
    const ba = lerp(1.15, -0.35, c), bx = hx + Math.cos(ba) * 170, by = hy + Math.sin(ba) * 170;
    tool = { hx, hy, bx, by, ba };
  } else if (pose === 'sit') {
    hip = [0, -62];
    legs = [[[-6, -62], [68, -96], [92, 0]], [[8, -62], [84, -92], [116, 0]]];
    arms = [[[-30, -166], [10, -118], [62, -100]], [[30, -166], [56, -126], [80, -96]]];
  } else {
    const br = Math.sin(lt * 1.6 + ph) * 2;
    legs = [[[-12, -140], [-14, -72], [-17, 0]], [[12, -140], [14, -72], [17, 0]]];
    arms = [[[-40, -244], [-48, -192 + br], [-50, -146 + br]], [[40, -244], [48, -192 + br], [50, -146 + br]]];
  }
  ctx.translate(0, -bob);
  // legs (trousers) + feet
  for (const lg of legs) {
    stroke(lg, cT, 28); ell(lg[2][0] + 10, lg[2][1] - 4, 20, 9, cF);
  }
  // torso frame (lean about the hip)
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean); ctx.translate(-hip[0], -hip[1]);
  const top = hip[1] - 110, hem = hip[1] + 14;
  const ar = (pts) => pts.map(([px, py]) => [px, py + (hip[1] + 140)]);
  // back arm (behind the torso)
  stroke(ar(arms[0]), cJd, 24); ell(ar(arms[0])[2][0], ar(arms[0])[2][1] + 4, 11, 12, cS);
  // jacket
  ctx.fillStyle = cJ; ctx.beginPath(); ctx.moveTo(-40, hem); ctx.lineTo(-44, top + 14); ctx.quadraticCurveTo(-42, top - 4, -20, top - 6); ctx.lineTo(20, top - 6);
  ctx.quadraticCurveTo(42, top - 4, 44, top + 14); ctx.lineTo(40, hem); ctx.closePath(); ctx.fill();
  if (!sil) { ctx.fillStyle = cC; ctx.beginPath(); ctx.moveTo(-14, top - 6); ctx.lineTo(0, top + 18); ctx.lineTo(14, top - 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = cJd; ctx.fillRect(-36, hem - 30, 72, 6); }
  // neck + head (faceless) with short dark hair
  ctx.fillStyle = cS; ctx.fillRect(-10, top - 22, 20, 22);
  const hx0 = pose === 'stand' || pose === 'sit' || o.back ? 0 : 4, hy0 = top - 46;
  ell(hx0, hy0, 30, 32, cS);
  ctx.fillStyle = cH; ctx.beginPath();
  if (o.back) ctx.ellipse(hx0, hy0 - 1, 31, 33, 0, 0, TAU);
  else if (pose === 'stand' || pose === 'sit') { ctx.ellipse(hx0, hy0 - 8, 31, 26, 0, Math.PI, TAU); ctx.lineTo(31, hy0 - 4); ctx.lineTo(-31, hy0 - 4); }
  else { ctx.ellipse(hx0 - 2, hy0 - 4, 31, 30, 0, Math.PI * 0.55, Math.PI * 1.95); }
  ctx.fill();
  // front arm (+ the hoe for 'dig')
  if (tool) {
    ctx.save(); ctx.translate(0, hip[1] + 140);
    stroke([[tool.hx - 40 * Math.cos(tool.ba), tool.hy - 40 * Math.sin(tool.ba)], [tool.bx, tool.by]], sil || mix('#7A5A3C', NIGHT, dk), 9);
    ctx.save(); ctx.translate(tool.bx, tool.by); ctx.rotate(tool.ba + Math.PI / 2); ctx.fillStyle = sil || mix('#4A4E55', NIGHT, dk);
    ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(44, -14); ctx.lineTo(48, 14); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  stroke(ar(arms[1]), cJ, 24); ell(ar(arms[1])[2][0], ar(arms[1])[2][1] + 4, 11, 12, cS);
  ctx.restore();
  ctx.restore();
}

// ======================================================================= THE LOCK SCENE
const PIV = [600, 790];
function lockAng(lt, hit, open) {
  let a = 0.025 * Math.sin(lt * 1.7) + 0.2 * open;
  if (hit != null) {
    if (lt < hit) { const k = clamp((hit - lt) / 0.3); a += -1.15 * Math.pow(k, 0.75); }
    else { const u = lt - hit; a += 0.38 * Math.exp(-2.6 * u) * Math.sin(9 * u); }
  }
  return a;
}
function shackleOpen(lt, hit, open) {
  if (hit != null) { if (lt < hit) return 1; return Math.max(open, 1 - clamp((lt - hit) / 0.06)); }
  return open;
}
function padlock(ang, op, cols, alpha = 1) {
  const lift = 58 * op;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(PIV[0], PIV[1]); ctx.rotate(ang);
  // shackle (thick steel U through the staple)
  ctx.strokeStyle = cols.steel; ctx.lineWidth = 30; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(62, 130 + lift); ctx.lineTo(62, 50); ctx.arc(0, 50, 62, 0, Math.PI, true); ctx.lineTo(-62, op > 0.05 ? 92 : 130); ctx.stroke();
  ctx.strokeStyle = cols.steelHi; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 50, 70, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  // body
  ctx.translate(0, lift);
  ctx.fillStyle = 'rgba(8,10,14,0.45)'; ctx.beginPath(); ctx.roundRect(-118, 128, 250, 236, 34); ctx.fill();
  ctx.fillStyle = cols.iron; ctx.beginPath(); ctx.roundRect(-126, 112, 252, 236, 34); ctx.fill();
  ctx.fillStyle = cols.ironHi; ctx.beginPath(); ctx.roundRect(-126, 112, 252, 34, [34, 34, 6, 6]); ctx.fill();
  ctx.fillStyle = cols.ironDk; ctx.beginPath(); ctx.roundRect(-126, 312, 252, 36, [6, 6, 34, 34]); ctx.fill();
  ctx.fillStyle = cols.rim; ctx.fillRect(-118, 118, 6, 200);
  // rust blooms
  for (let i = 0; i < 6 + Math.round(cols.rustN); i++) {
    const rx = -100 + rnd(i * 3.3 + 1) * 200, ry = 150 + rnd(i * 5.1 + 2) * 180, r = 10 + rnd(i + 9) * 22;
    ell(rx, ry, r, r * 0.7, cols.rust, rnd(i) * 3);
  }
  // rivets + keyhole (no lettering)
  for (const [rx, ry] of [[-96, 140], [96, 140], [-96, 320], [96, 320]]) ell(rx, ry, 9, 9, cols.ironHi);
  ell(0, 222, 22, 22, '#15171B'); ctx.fillStyle = '#15171B'; ctx.beginPath(); ctx.moveTo(-10, 228); ctx.lineTo(10, 228); ctx.lineTo(16, 284); ctx.lineTo(-16, 284); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function plankLeaf(x0, x1, y0, y1, cols, seed) {
  const w = x1 - x0; if (w < 4) return;
  ctx.fillStyle = cols.wood; ctx.fillRect(x0, y0, w, y1 - y0);
  const n = Math.max(1, Math.round(w / 64));
  for (let i = 0; i < n; i++) {
    const px = x0 + (i * w) / n; ctx.fillStyle = i % 2 ? cols.woodLt : cols.wood; ctx.fillRect(px + 3, y0, w / n - 6, y1 - y0);
    ctx.fillStyle = cols.woodDk; ctx.fillRect(px, y0, 5, y1 - y0);
    for (let k = 0; k < 3; k++) { const gy = y0 + 80 + rnd(seed + i * 7 + k) * (y1 - y0 - 160); ctx.fillRect(px + 14 + rnd(i + k) * (w / n - 40), gy, 4, 60 + rnd(k + i) * 90); }
  }
  // ledges + brace
  ctx.fillStyle = cols.woodDk; for (const ly of [y0 + 200, y1 - 380]) { ctx.fillRect(x0, ly, w, 58); ctx.fillStyle = cols.woodLt; ctx.fillRect(x0, ly, w, 8); ctx.fillStyle = cols.woodDk; }
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, y1 - y0); ctx.clip();
  ctx.strokeStyle = cols.woodDk; ctx.lineWidth = 52; ctx.beginPath(); ctx.moveTo(x0, y1 - 380); ctx.lineTo(x1, y0 + 258); ctx.stroke(); ctx.restore();
  // nail heads
  ctx.fillStyle = cols.nail; for (let i = 0; i < n; i++) for (const ly of [y0 + 229, y1 - 351]) { ctx.beginPath(); ctx.arc(x0 + ((i + 0.5) * w) / n, ly, 6, 0, TAU); ctx.fill(); }
}
export function lockScene(lt, o = {}) {
  const hit = o.hit, open = clamp(o.open ?? 0), dark = clamp(o.dark ?? 0), warm = clamp(o.warm ?? 0), rust = clamp(o.rust ?? 0), z = o.zoom ?? 1;
  const [sx, sy] = hit != null ? P.shk(lt, hit, 26, 0.5) : [0, 0];
  const nightK = 0.6 * (1 - warm);
  const tint = (c, k = 1) => mix(mix(c, '#24476A', nightK * k), '#D9A55C', warm * 0.28 * k);
  const cols = {
    wall: tint(mix(WALL, '#D9D2BE', rust)), wallDk: tint(mix(WALL, '#9AA3A6', 0.5)),
    wood: tint(mix(TIMBER, '#7A6A58', rust * 0.6), 0.4), woodLt: tint(mix('#5A4838', '#8A7A66', rust * 0.6), 0.4), woodDk: tint('#2F241C', 0.4), nail: tint('#6A6E74'),
    iron: tint(mix(IRON, '#5A4234', rust * 0.7), 0.5), ironHi: tint(mix('#5A6068', '#7A5A44', rust * 0.7), 0.5), ironDk: tint('#24272C', 0.5),
    steel: tint(mix('#7C858E', '#8A5A3E', rust * 0.6), 0.4), steelHi: tint('#B8C4CC', 0.3), rust: tint(RUST, 0.4), rim: warm > 0.5 ? 'rgba(243,198,107,0.6)' : 'rgba(176,200,214,0.55)',
    rustN: 6 + rust * 14,
  };
  ctx.save(); ctx.translate(sx, sy); ctx.translate(PIV[0], PIV[1] + 230); ctx.scale(z, z); ctx.translate(-PIV[0], -(PIV[1] + 230));
  // wall
  band(-300, H + 300, cols.wall);
  for (let i = 0; i < 12; i++) ell(rnd(i * 4.4) * W, rnd(i * 2.9 + 3) * H, 60 + rnd(i) * 90, 6 + rnd(i + 2) * 8, mix(cols.wall, cols.wallDk, 0.35));
  // eave + rafter ends
  band(-300, 170, tint('#2F241C')); ctx.fillStyle = cols.wood; ctx.fillRect(-300, 150, W + 600, 46);
  for (let x = -20; x < W + 40; x += 110) { ctx.fillStyle = cols.woodDk; ctx.fillRect(x, 196, 50, 40); }
  const eg = ctx.createLinearGradient(0, 236, 0, 420); eg.addColorStop(0, 'rgba(10,14,20,0.55)'); eg.addColorStop(1, 'rgba(10,14,20,0)'); ctx.fillStyle = eg; ctx.fillRect(-300, 236, W + 600, 184);
  // stone step
  band(1790, H + 300, tint('#8A8F94')); ctx.fillStyle = tint('#A9AEB2'); ctx.fillRect(-300, 1790, W + 600, 18);
  // door frame + doorway
  const fy = 330, dy1 = 1790;
  ctx.fillStyle = cols.woodDk; ctx.fillRect(208, fy - 50, 664, dy1 - fy + 50);
  ctx.fillStyle = cols.wood; ctx.fillRect(220, fy - 40, 640, 40); ctx.fillRect(220, fy, 52, dy1 - fy); ctx.fillRect(808, fy, 52, dy1 - fy);
  // dark interior behind the opening leaf
  const lw = 268 * (1 - 0.78 * open), lx1 = 272 + lw;
  if (open > 0) {
    ctx.fillStyle = '#0B0F14'; ctx.fillRect(272, fy, 268, dy1 - fy);
    glow(420, 1100, 360, '140,160,175', 0.18 * open);
  }
  plankLeaf(272, lx1, fy, dy1, cols, 3);
  if (open > 0) { ctx.fillStyle = 'rgba(8,10,14,0.35)'; ctx.fillRect(lx1 - 18, fy, 18, dy1 - fy); }
  plankLeaf(540, 808, fy, dy1, cols, 11);
  ctx.fillStyle = cols.woodDk; ctx.fillRect(536, fy, 8, dy1 - fy);
  // strap hinges on the outer edges
  for (const hy of [fy + 150, dy1 - 260]) {
    ctx.fillStyle = cols.iron; ctx.fillRect(272, hy, Math.min(150, lw), 22); ctx.fillRect(658, hy, 150, 22);
  }
  // staple (on the right leaf) + hasp flap (hinged on the left leaf)
  const hingeX = 272 + (470 - 272) * (1 - 0.78 * open), fa = Math.min(1, open * 2) * 1.45;
  ctx.save(); ctx.translate(hingeX, PIV[1] + 6); ctx.rotate(fa);
  ctx.fillStyle = cols.ironDk; ctx.fillRect(-6, -22, 176, 50); ctx.fillStyle = cols.iron; ctx.fillRect(-10, -26, 176, 46);
  ctx.fillStyle = cols.ironHi; ctx.fillRect(-10, -26, 176, 8); ell(4, -3, 10, 10, cols.ironDk);
  ctx.fillStyle = '#121418'; ctx.beginPath(); ctx.roundRect(112, -16, 34, 26, 8); ctx.fill();
  ctx.restore();
  ctx.fillStyle = cols.ironDk; ctx.fillRect(PIV[0] - 30, PIV[1] - 6, 60, 26);
  // moonlight shaft (cool) or warm light
  ctx.save(); ctx.globalAlpha = 0.06 + 0.08 * warm; ctx.fillStyle = warm > 0.5 ? '#F3C66B' : '#DDE8EE';
  ctx.beginPath(); ctx.moveTo(760, 200); ctx.lineTo(1300, 200); ctx.lineTo(700, 1900); ctx.lineTo(80, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
  // burst behind the lock + swing arcs + motion ghosts
  const ang = lockAng(lt, hit, open), op = shackleOpen(lt, hit, open);
  if (hit != null) {
    const bc = [PIV[0] + Math.sin(-ang) * 230, PIV[1] + Math.cos(ang) * 230];
    P.burst(bc[0], bc[1], lt, hit, { col: P.G.orange, r: 470, n: 16 });
    const arcA = 1 - clamp((lt - hit) / 0.35);
    if (arcA > 0) {
      ctx.save(); ctx.strokeStyle = `rgba(228,236,239,${0.55 * arcA})`; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.lineWidth = 12 - i * 3; ctx.beginPath(); ctx.arc(PIV[0], PIV[1], 330 + i * 42, Math.PI / 2 - ang + 0.08, Math.PI / 2 + 1.0 - i * 0.12); ctx.stroke(); }
      ctx.restore();
      for (let g = 3; g >= 1; g--) padlock(lockAng(lt - g * 0.035, hit, open), shackleOpen(lt - g * 0.035, hit, open), cols, 0.16 * arcA);
    }
  }
  if (hit != null && lt > hit) {
    const u = lt - hit, pa = clamp(1 - u / 0.9);
    if (pa > 0) for (let i = 0; i < 6; i++) ell(PIV[0] + (i - 2.5) * 60 * (1 + u * 2), 1020 + Math.sin(i * 2) * 40, 70 + u * 160, 30 + u * 40, `rgba(214,222,226,${0.18 * pa})`);
  }
  padlock(ang, op, cols);
  // whitewash flakes + dust shaken off on the slam
  if (hit != null && lt > hit) {
    const u = lt - hit;
    for (let i = 0; i < 26; i++) {
      const x0 = 260 + rnd(i * 2.3) * 580, y0 = 330 + rnd(i * 3.7) * 300, vx = (rnd(i + 40) - 0.5) * 160;
      const y = y0 + 90 * u + 520 * u * u, a = clamp(1 - u / 1.6);
      if (a <= 0 || y > 1800) continue;
      ctx.fillStyle = `rgba(236,232,220,${0.85 * a})`; ctx.save(); ctx.translate(x0 + vx * u + Math.sin(u * 6 + i) * 12, y); ctx.rotate(u * 5 + i);
      ctx.fillRect(-7, -4, 10 + rnd(i) * 10, 7); ctx.restore();
    }
  }
  // rolling mist in front
  const mrgb = warm > 0.5 ? '240,220,190' : '228,236,239';
  mist(1560, 360, lt, 90, 0.34 * (1 - warm * 0.5), 2, mrgb); mist(1250, 220, lt, -60, 0.18, 5, mrgb); mist(520, 220, lt, 45, 0.12, 9, mrgb);
  ctx.restore();
  if (dark > 0) { ctx.save(); ctx.globalAlpha = 0.62 * dark; ctx.fillStyle = '#070B11'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); glow(PIV[0], PIV[1] + 230, 420, '150,175,190', 0.12 * dark); }
}

// ======================================================================= A1b · the barrack on the slope
function hillsWide(lt) {
  P.bg(lt, { bands: ['#A9BDC7', DAWN, '#D8C9C3', mix(ROSE, DAWN, 0.25), ROSE], sun: [300, 640, 74], sunCol: '#F7E6DA', horizon: 820 });
  ridge(700, HILL_FAR, 1.3, 190, 0.9);
  mist(700, 180, lt, 30, 0.6, 1);
  ridge(870, mix(HILL_MID, HILL_FAR, 0.35), 3.7, 170);
  mist(880, 160, lt, -25, 0.55, 3);
  ridge(1060, HILL_MID, 5.2, 210, 1.1);
  mist(1060, 150, lt, 35, 0.45, 6);
  // the deep slope with the barrack
  ctx.fillStyle = HILL_DK; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1330);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, 1330 - (x + 300) * 0.16 + Math.sin(x * 0.01) * 18);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) { const x = rnd(i * 5.5) * 1100 - 20, y = 1330 - (x + 300) * 0.16 + 40 + rnd(i * 2.2) * 260; sholaClump(x, y, 0.8 + rnd(i) * 0.7); }
  // long low whitewashed barrack, dark timber roof, small barred windows
  ctx.save(); ctx.translate(640, 1150); ctx.rotate(-0.16); ctx.scale(0.75, 0.75);
  ell(0, 34, 300, 26, 'rgba(20,30,40,0.35)');
  ctx.fillStyle = '#C7CDCF'; ctx.fillRect(-250, -36, 500, 60); ctx.fillStyle = WALL; ctx.fillRect(-250, -36, 500, 48);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#3A3F46'; ctx.fillRect(-222 + i * 52, -22, 20, 20); }
  ctx.fillStyle = TIMBER; ctx.fillRect(-28, -26, 34, 50);
  ctx.fillStyle = '#3A2D24'; ctx.beginPath(); ctx.moveTo(-272, -32); ctx.lineTo(-236, -86); ctx.lineTo(236, -86); ctx.lineTo(272, -32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = TIMBER; ctx.fillRect(-272, -40, 544, 10);
  ctx.restore();
  // a thin smoke curl from the barrack
  for (let i = 0; i < 6; i++) { const u = frac(lt * 0.25 + i / 6); ell(560 + Math.sin(u * 5 + i) * 20 + u * 60, 1100 - u * 260, 16 + u * 40, 10 + u * 20, `rgba(228,236,239,${0.25 * (1 - u)})`); }
  mist(1350, 260, lt, 70, 0.4, 11);
}

// ======================================================================= A2 · through the barred window
function barredWindow(lt, tagT) {
  band(-300, H + 300, mix(WALL, HILL_FAR, 0.45));
  // eave above (low angle)
  ctx.fillStyle = '#2A2119'; ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, 240); ctx.lineTo(-300, 300); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 11; i++) { ctx.fillStyle = TIMBER; ctx.fillRect(-20 + i * 112, 250 - i * 5, 54, 44); }
  // the opening (keystoned for the low angle)
  const top = 420, bot = 1250, tl = 240, tr = 840, bl = 170, br = 910;
  const opening = () => { ctx.beginPath(); ctx.moveTo(tl, top); ctx.lineTo(tr, top); ctx.lineTo(br, bot); ctx.lineTo(bl, bot); ctx.closePath(); };
  ctx.save(); opening(); ctx.clip();
  band(top - 10, bot + 10, '#1A232B');
  // the back window: misty blue dawn light with far ridges
  const bx0 = 300, bx1 = 780, by0 = 470, by1 = 1060;
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, by0, bx1 - bx0, by1 - by0); ctx.clip();
  band(by0, by1, '#D7E2E6'); ctx.fillStyle = '#C3D3DA'; ctx.fillRect(bx0, by0, bx1 - bx0, 160);
  ridge(900, HILL_FAR, 2.2, 120, 1.6); mist(900, 140, lt, 40, 0.7, 4); ridge(1010, mix(HILL_MID, HILL_FAR, 0.4), 4.4, 90, 1.8);
  mist(1000, 160, lt, -30, 0.6, 7);
  ctx.restore();
  ctx.fillStyle = '#2A221C'; ctx.fillRect(bx0 + 232, by0, 16, by1 - by0); ctx.fillRect(bx0, by0 + 250, bx1 - bx0, 14);
  // light pouring in toward camera
  ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = '#E4ECEF';
  ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx1, by0); ctx.lineTo(1100, 1400); ctx.lineTo(-20, 1400); ctx.closePath(); ctx.fill(); ctx.restore();
  // three faceless convicts, backlit
  drawConvict(560, 1590, 2.3, lt, { dark: 0.55, phase: 1 });
  drawConvict(350, 1640, 2.05, lt + 0.3, { dark: 0.62, phase: 2.4, flip: true });
  drawConvict(770, 1630, 2.1, lt + 0.6, { dark: 0.62, phase: 4.1 });
  ctx.restore();
  // bars (timber), crossbar, frame
  const xAt = (u, y) => lerp(lerp(tl, bl, (y - top) / (bot - top)), lerp(tr, br, (y - top) / (bot - top)), u);
  for (let i = 1; i <= 5; i++) {
    const u = i / 6; ctx.fillStyle = TIMBER; ctx.beginPath(); ctx.moveTo(xAt(u, top) - 20, top); ctx.lineTo(xAt(u, top) + 20, top); ctx.lineTo(xAt(u, bot) + 26, bot); ctx.lineTo(xAt(u, bot) - 26, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6A5644'; ctx.beginPath(); ctx.moveTo(xAt(u, top) - 20, top); ctx.lineTo(xAt(u, top) - 12, top); ctx.lineTo(xAt(u, bot) - 16, bot); ctx.lineTo(xAt(u, bot) - 26, bot); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#3A2D24'; ctx.beginPath(); ctx.moveTo(xAt(0, 800), 790); ctx.lineTo(xAt(1, 800), 790); ctx.lineTo(xAt(1, 840), 840); ctx.lineTo(xAt(0, 840), 840); ctx.closePath(); ctx.fill();
  ctx.lineJoin = 'miter'; ctx.strokeStyle = TIMBER; ctx.lineWidth = 56; opening(); ctx.stroke();
  ctx.strokeStyle = '#2A2119'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bl - 40, bot + 34); ctx.lineTo(br + 40, bot + 34); ctx.stroke();
  // sill
  ctx.fillStyle = '#5A4838'; ctx.fillRect(bl - 70, bot + 28, br - bl + 140, 40); ctx.fillStyle = '#2A2119'; ctx.fillRect(bl - 70, bot + 68, br - bl + 140, 14);
  // mist drifting past outside
  mist(1330, 300, lt, 80, 0.5, 3); mist(640, 220, lt, -55, 0.22, 8);
}

// ======================================================================= A3 · Nilgiris travel poster
function nilgiriPoster(lt) {
  P.bg(lt, { bands: ['#B7C9D2', DAWN, '#DCCAC4', ROSE], sun: [800, 520, 120], sunCol: '#F8E7DC', horizon: 780 });
  ridge(660, HILL_FAR, 0.7, 230, 0.8); mist(660, 160, lt, 25, 0.6, 2);
  ridge(860, HILL_MID, 2.9, 200); mist(860, 140, lt, -20, 0.5, 5);
  // estate slope with contour tea/estate rows
  ctx.save(); ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, ridgeY(x, 1130, 4.1, 220, 0.8)); ctx.lineTo(W + 300, H + 300); ctx.closePath();
  ctx.fillStyle = ESTATE; ctx.fill(); ctx.clip();
  for (let r = 0; r < 22; r++) { ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) { const y = ridgeY(x, 1130, 4.1, 220, 0.8) + 26 + r * 34 + Math.sin(x * 0.004 + r) * 8; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = ESTATE_DK; ctx.lineWidth = 12; ctx.stroke(); }
  // toy hill road: hairpins up the slope
  const rd = [[880, 1900], [300, 1640], [820, 1460], [360, 1320], [760, 1200], [520, 1080]];
  stroke(rd, '#3B4B3A', 30); stroke(rd, '#F1E6CF', 18);
  // a tiny bus-free toy cart crawling up the road
  const u = frac(lt * 0.08), seg = Math.min(4, Math.floor(u * 5)), k = u * 5 - seg, cx = lerp(rd[seg][0], rd[seg + 1][0], k), cy = lerp(rd[seg][1], rd[seg + 1][1], k);
  ctx.fillStyle = TILE; ctx.fillRect(cx - 16, cy - 22, 32, 18);
  ctx.restore();
  // shola foreground ridge left
  ctx.fillStyle = HILL_DK; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1250); ctx.quadraticCurveTo(80, 1180, 260, 1500); ctx.lineTo(420, H + 300); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) sholaClump(-20 + i * 60, 1280 + i * 60, 0.9, SHOLA);
  mist(1240, 220, lt, 45, 0.35, 9);
}

// ======================================================================= A5 · the crowded Madras jail (top-down)
function tinyFig(x, y, s, cloth, head = HAIR, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(90,60,25,0.22)'; ctx.beginPath(); ctx.roundRect(-15, -4, 38, 18, 9); ctx.fill();
  ctx.fillStyle = cloth; ctx.beginPath(); ctx.roundRect(-19, -8, 38, 17, 8.5); ctx.fill();
  ctx.fillStyle = mix(cloth, '#000000', 0.12); ctx.fillRect(-19, 3, 38, 3);
  ell(0, -1, 8, 8.5, head);
  ctx.restore();
}
function jailYard(lt, d, tFull) {
  const sand = '#E8CE9C', wallTop = '#F3EEE2', wallSide = '#CFC6B2';
  band(-300, H + 300, '#D9B98A');
  for (let i = 0; i < 30; i++) ell(rnd(i * 1.7) * W, rnd(i * 4.3) * 2000, 30 + rnd(i) * 40, 6, '#C9A672');
  // yard
  const X0 = 110, X1 = 970, Y0 = 230, Y1 = 1560;
  ctx.fillStyle = sand; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // tiled cell sheds left + right + top (top-down roofs) with barred doors facing the yard
  const shed = (x, y, w, h, vert) => {
    ctx.fillStyle = '#7A3322'; ctx.fillRect(x + 8, y + 10, w, h);
    ctx.fillStyle = TILE; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#8E3B27';
    if (vert) for (let yy = y + 14; yy < y + h; yy += 26) ctx.fillRect(x, yy, w, 6); else for (let xx = x + 14; xx < x + w; xx += 26) ctx.fillRect(xx, y, 6, h);
    ctx.fillStyle = '#C25A3A'; vert ? ctx.fillRect(x + w / 2 - 4, y, 8, h) : ctx.fillRect(x, y + h / 2 - 4, w, 8);
  };
  shed(X0, Y0, 150, Y1 - Y0 - 60, true); shed(X1 - 150, Y0, 150, Y1 - Y0 - 60, true); shed(X0 + 150, Y0, X1 - X0 - 300, 130, false);
  ctx.fillStyle = 'rgba(60,40,20,0.22)'; ctx.fillRect(X0 + 150, Y0 + 130, X1 - X0 - 300, 26); ctx.fillRect(X0 + 150, Y0 + 130, 22, Y1 - Y0 - 190);
  // outer wall
  ctx.fillStyle = wallSide; ctx.fillRect(X0 - 50, Y0 - 50, X1 - X0 + 100, 50); ctx.fillRect(X0 - 50, Y0, 50, Y1 - Y0 + 50); ctx.fillRect(X1, Y0, 50, Y1 - Y0 + 50);
  ctx.fillRect(X0 - 50, Y1, 400, 50); ctx.fillRect(X1 - 350, Y1, 400, 50);
  ctx.fillStyle = wallTop; ctx.fillRect(X0 - 44, Y0 - 44, X1 - X0 + 88, 36); ctx.fillRect(X0 - 44, Y0 - 44, 36, Y1 - Y0 + 88); ctx.fillRect(X1 + 8, Y0 - 44, 36, Y1 - Y0 + 88);
  ctx.fillRect(X0 - 44, Y1 + 8, 394, 36); ctx.fillRect(X1 - 350, Y1 + 8, 394, 36);
  // gate (timber leaves with iron bands) + path out
  ctx.fillStyle = '#CDB083'; ctx.fillRect(460, Y1 + 50, 160, 600);
  ctx.fillStyle = TIMBER; ctx.fillRect(460, Y1 + 4, 78, 40); ctx.fillRect(542, Y1 + 4, 78, 40); ctx.fillStyle = IRON; for (const gx of [478, 518, 560, 600]) ctx.fillRect(gx, Y1 + 4, 8, 40);
  // two khaki guards outside the gate (arms down, no weapons)
  tinyFig(420, Y1 + 90, 1.25, KHAKI, TURBAN); tinyFig(660, Y1 + 90, 1.25, KHAKI, TURBAN);
  // the crowd: figures keep filling the yard until 'full'
  const cx0 = X0 + 180, cx1 = X1 - 180, cy0 = Y0 + 170, cy1 = Y1 - 30, gap = 34;
  let n = 0;
  for (let yy = cy0; yy < cy1; yy += gap) for (let xx = cx0 + ((yy / gap) % 2) * gap * 0.5; xx < cx1; xx += gap) {
    n++;
    const r = rnd(n * 1.37), appear = r * (tFull - 0.2) - 0.6, k = P.pop(lt, appear, 0.3);
    if (k <= 0) continue;
    const jx = (rnd(n * 2.1) - 0.5) * 14 + Math.sin(lt * 2 + n) * 2.5, jy = (rnd(n * 3.9) - 0.5) * 12 + Math.cos(lt * 1.7 + n * 0.7) * 2.5;
    const cloth = r < 0.55 ? '#EEE8DA' : r < 0.8 ? '#D8D2C2' : CONVICT;
    tinyFig(xx + jx, yy + jy, (0.88 + rnd(n * 5.3) * 0.2) * k, cloth, HAIR, (rnd(n * 7.7) - 0.5) * 0.9 + Math.sin(lt * 1.3 + n) * 0.06);
  }
  // a file of figures still shuffling in through the gate
  for (let i = 0; i < 5; i++) { const u = frac(lt * 0.22 + i / 5); tinyFig(540 + Math.sin(i * 3) * 10, Y1 + 260 - u * 260, 0.95, '#EEE8DA', HAIR, Math.sin(lt * 6 + i) * 0.15); }
  // hot noon glare
  const gl = ctx.createRadialGradient(260, 200, 50, 260, 200, 1300); gl.addColorStop(0, 'rgba(255,244,200,0.35)'); gl.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
}

// ======================================================================= A6 · the convict ship in the storm
const SHIP_HULL = '#24292F', SHIP_HULL2 = '#3A4148', SAIL = '#CDC6B4', SAIL_DK = '#A6A291';
function swell(x, lt) { return Math.sin(x * 0.006 + lt * 1.5) * 34 + Math.sin(x * 0.017 - lt * 2.1) * 12; }
function convictShip(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // masts + rigging (bow to the LEFT)
  ctx.strokeStyle = '#1A1D22'; ctx.lineWidth = 3;
  for (const [ax, ay, bx, by] of [[-200, -20, -60, -500], [-60, -500, 90, -470], [90, -470, 230, -40], [-330, -60, -60, -500], [-60, -500, 0, -30], [90, -470, 150, -30]]) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
  ctx.fillStyle = '#1A1D22'; ctx.fillRect(-66, -510, 11, 480); ctx.fillRect(85, -480, 10, 450); ctx.fillRect(196, -330, 8, 300);
  // square sails, some reefed for the storm
  const sail = (mx, top, w, h, bow) => {
    ctx.fillStyle = SAIL; ctx.beginPath(); ctx.moveTo(mx - w / 2, top); ctx.lineTo(mx + w / 2, top); ctx.quadraticCurveTo(mx + w / 2 - bow, top + h / 2, mx + w / 2 + 6, top + h); ctx.lineTo(mx - w / 2 - 6, top + h); ctx.quadraticCurveTo(mx - w / 2 - bow, top + h / 2, mx - w / 2, top); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SAIL_DK; ctx.fillRect(mx - w / 2, top + h - 14, w + 4, 14);
    ctx.fillStyle = '#1A1D22'; ctx.fillRect(mx - w / 2 - 14, top - 6, w + 28, 7);
  };
  sail(-60, -470, 170, 120, 24); sail(-60, -330, 210, 150, 30); sail(90, -430, 150, 110, 22); sail(90, -300, 190, 140, 28); sail(200, -280, 110, 120, 18);
  // jib
  ctx.fillStyle = SAIL; ctx.beginPath(); ctx.moveTo(-70, -470); ctx.lineTo(-330, -70); ctx.lineTo(-90, -110); ctx.closePath(); ctx.fill();
  // hull: plain dark, a lighter wale, small square ports (no lettering, no flags)
  ctx.fillStyle = SHIP_HULL; ctx.beginPath(); ctx.moveTo(-340, -70); ctx.quadraticCurveTo(-300, -20, -250, 40); ctx.lineTo(240, 40); ctx.quadraticCurveTo(290, -10, 300, -100); ctx.lineTo(240, -96); ctx.lineTo(-260, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SHIP_HULL2; ctx.beginPath(); ctx.moveTo(-300, -44); ctx.lineTo(280, -70); ctx.lineTo(282, -56); ctx.lineTo(-292, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#141619'; for (let i = 0; i < 7; i++) ctx.fillRect(-210 + i * 64, -22 - i * 2, 22, 18);
  ctx.strokeStyle = '#1A1D22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-330, -66); ctx.lineTo(-450, -110); ctx.stroke();
  ctx.restore();
}
function stormSea(lt, tShip, tArrow) {
  P.bg(lt, { bands: ['#4A5865', '#56646F', STORM, '#7D8D98'], sun: null, horizon: 740 });
  // flat storm clouds
  for (let i = 0; i < 9; i++) {
    const x = frac(rnd(i * 2.7) + lt * 0.012 * (1 + rnd(i))) * 1700 - 300, y = 140 + rnd(i * 5.3) * 420;
    ctx.fillStyle = i % 2 ? '#56636F' : '#4D5A66'; ctx.beginPath(); ctx.ellipse(x, y, 260 + rnd(i) * 160, 46 + rnd(i + 3) * 26, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 80, y - 30, 140, 46, 0, 0, TAU); ctx.fill();
  }
  // thin far coast (left)
  ctx.fillStyle = '#495A66'; ctx.beginPath(); ctx.moveTo(-300, 760); ctx.lineTo(-300, 712); ctx.quadraticCurveTo(60, 660, 170, 700); ctx.quadraticCurveTo(300, 690, 430, 742); ctx.lineTo(460, 760); ctx.closePath(); ctx.fill();
  // route arrow from the far labels to the coast
  ctx.fillStyle = '#F6ECD2'; ctx.beginPath(); ctx.arc(860, 560, 14, 0, TAU); ctx.fill();
  P.arrow(860, 560, 250, 700, eio(clamp((lt - tArrow) / 1.5)), CRIMSON, 14);
  // sea behind the ship
  const waves = (y0, col, ph, amp) => {
    ctx.beginPath(); ctx.moveTo(-300, H + 300);
    for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y0 + swell(x + ph, lt) * amp);
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  waves(745, '#5A7891', 0, 0.25); waves(820, '#4C6A84', 300, 0.5); waves(930, SEA, 700, 0.8);
  // the ship heaves left toward the coast
  const sx = lerp(720, 430, eio(clamp(lt / tShip))), wl = 1040 + swell(sx, lt) * 0.8, rot = Math.atan2(swell(sx + 120, lt) - swell(sx - 120, lt), 240) * 0.8 + 0.04 * Math.sin(lt * 1.3);
  convictShip(sx, wl, 0.72, rot);
  // bow spray when she pitches into a swell
  const sp = clamp(-Math.sin(lt * 1.5 + sx * 0.006) * 1.4);
  for (let i = 0; i < 9; i++) { const u = frac(lt * 1.2 + i / 9); ell(sx - 250 + Math.sin(i * 2.3) * 30 - u * 70, wl - 30 - u * 130 * sp, 18 + u * 26, 12 + u * 16, `rgba(234,242,228,${0.7 * sp * (1 - u)})`); }
  waves(1080, '#2E4A60', 1100, 1); waves(1250, '#26405A', 1500, 1.2); waves(1460, '#1E3449', 1900, 1.3);
  // whitecaps
  for (let i = 0; i < 26; i++) {
    const x = frac(rnd(i * 3.1) - lt * 0.03) * 1500 - 200, row = i % 4, yb = [960, 1110, 1280, 1490][row];
    const y = yb + swell(x + [700, 1100, 1500, 1900][row], lt) * [0.8, 1, 1.2, 1.3][row] + 6;
    ell(x, y, 40 + row * 18, 6 + row * 2, 'rgba(234,242,228,0.55)');
  }
  // rain
  ctx.save(); ctx.strokeStyle = 'rgba(220,230,236,0.22)'; ctx.lineWidth = 3;
  for (let i = 0; i < 70; i++) { const x = rnd(i * 1.9) * 1400 - 160, y = frac(rnd(i * 4.4) + lt * 1.6) * 2100 - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 40, y + 110); ctx.stroke(); }
  ctx.restore();
}

// ======================================================================= A7 · on deck at night, looking back
function deckNight(lt, tTag) {
  const roll = 0.03 * Math.sin(lt * 1.1);
  ctx.save(); ctx.translate(540, 1000); ctx.rotate(-roll); ctx.translate(-540, -1000);
  P.bg(lt, { bands: ['#0D1526', '#132038', '#1A2A45', '#223552'], sun: null, horizon: 900 });
  for (let i = 0; i < 70; i++) { const a = 0.3 + 0.35 * Math.sin(lt * 2.5 + i * 1.7); ctx.fillStyle = `rgba(228,236,239,${a})`; ctx.fillRect(rnd(i * 2.2) * W, rnd(i * 5.9 + 1) * 820, 3 + (i % 3), 3 + (i % 3)); }
  glow(700, 380, 200, '220,230,236', 0.25); ell(700, 380, 46, 46, '#E9EEF0');
  ell(600, 420, 200, 26, '#15213A'); ell(820, 350, 150, 20, '#15213A');
  // sea + moon path
  band(900, H + 300, '#14233A');
  for (let r = 0; r < 8; r++) band(940 + r * 70, 960 + r * 70, r % 2 ? '#182A44' : '#112036');
  const mp = ctx.createLinearGradient(0, 900, 0, 1500); mp.addColorStop(0, 'rgba(201,216,223,0.55)'); mp.addColorStop(1, 'rgba(201,216,223,0.1)');
  ctx.fillStyle = mp; ctx.beginPath(); ctx.moveTo(670, 900); ctx.lineTo(730, 900); ctx.lineTo(980, 1500); ctx.lineTo(420, 1500); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 40; i++) { const u = rnd(i * 3.3), y = 905 + u * u * 560, w = 10 + u * 60, x = 700 + (rnd(i * 7.1) - 0.5) * (60 + u * 520) + Math.sin(lt * 2 + i) * 8; ctx.fillStyle = `rgba(233,238,240,${0.5 + 0.4 * Math.sin(lt * 4 + i)})`; ctx.fillRect(x - w / 2, y, w, 3 + u * 4); }
  // far tiny warm glow on the horizon = home
  const gk = 0.75 + 0.25 * Math.sin(lt * 2.2) + 0.3 * P.inn(lt, tTag, 0.8);
  glow(200, 900, 150 * gk, '243,198,107', 0.7); glow(200, 900, 40 * gk, '255,225,150', 0.8); ell(200, 899, 12, 5, '#FFE7A8');
  ctx.restore();
  // deck (fixed to the camera): rail, posts, planks, mast + shrouds
  ctx.fillStyle = '#231C17'; ctx.fillRect(-300, 1470, W + 600, 800);
  ctx.strokeStyle = '#17120E'; ctx.lineWidth = 5; for (let i = -8; i < 18; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 30, 1470); ctx.lineTo(540 + i * 170, 2000); ctx.stroke(); }
  ctx.fillStyle = '#2E241D'; for (let x = -40; x < W + 60; x += 88) ctx.fillRect(x, 1270, 20, 210);
  ctx.fillStyle = '#3A2E25'; ctx.fillRect(-300, 1236, W + 600, 40); ctx.fillStyle = '#5A6B7E'; ctx.fillRect(-300, 1236, W + 600, 6);
  ctx.fillStyle = '#2E241D'; ctx.fillRect(-300, 1440, W + 600, 34);
  ctx.fillStyle = '#18130F'; ctx.fillRect(960, -300, 46, 1800); ctx.fillStyle = '#2E3A4A'; ctx.fillRect(960, -300, 6, 1800);
  ctx.strokeStyle = '#18130F'; ctx.lineWidth = 4; for (const [a, b, c, e] of [[980, 120, 760, 1236], [980, 60, 860, 1236], [980, 0, 1100, 1236]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, e); ctx.stroke(); }
  // the convict at the rail, from behind, against the moon path
  drawConvict(690, 1500, 1.72, lt, { back: true, dark: 0.62 });
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = {
    prisoners: Wd('prisoners', 0), locked: Wd('locked', 0), nilgiri: Wd('Nilgiri', 0), stop: Wd('Stop', 1),
    eighteen: Wd('eighteen', 2), full: Wd('full', 2), jails: Wd('jails', 2),
    shipped: Wd('shipped', 3), singapore: Wd('Singapore', 3), penang: Wd('Penang', 3),
    far: Wd('far', 4), home: Wd('home', 4),
  };
  const HIT = 0.05;
  const a1b = t.prisoners - 0.05, a2 = t.locked - 0.1, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3), a7 = L(4);

  // A1 · 0.0 HOOK: the padlock swings in and slams shut
  add({ id: 'a1-lock', at: 0, cam: [600, 1020], zoom: 0.08, note: 'close on a dark timber double barrack door in a whitewashed wall at misty blue night: the big iron padlock (rust spots, open shackle) swings in hard and SLAMS shut on the hasp at 0.05; motion ghosts + swing arcs, orange burst, whitewash flakes fall, shake; mist rolls past', draw: (lt) => {
    lockScene(lt, { hit: HIT });
    P.flash(0.2 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.2)), '#F4E9D8');
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.8 }); cue(HIT + 0.02, 'tock', { gain: 0.6 });

  // A1b · high wide: the barrack on the misty Nilgiri slope
  add({ id: 'a1b-hills', at: a1b, cam: [640, 1150], zoom: 0.13, note: 'high wide at cold rose dawn: layered blue Nilgiri ridges with soft mist bands, a long low whitewashed barrack with a dark timber roof small on a dark slope among shola clumps, thin smoke curl; fast push', draw: (lt) => {
    hillsWide(lt + 0.4);
    P.vignette(0.25); P.grain(); P.border();
  } });
  cue(a1b, 'whoosh', { gain: 0.6 });

  // A2 · through the barred window (WHY HERE?)
  add({ id: 'a2-faces', at: a2, cam: [540, 900], zoom: 0.05, note: 'low angle from outside through a barred timber window in a cold whitewashed wall: three faceless convicts in grey-blue inside, backlit by a misty back window with blue ridges; mist drifts past the bars (WHY HERE?)', draw: (lt) => {
    barredWindow(lt, t.nilgiri - a2);
    P.flash(0.35 * (1 - clamp(lt / 0.25)), '#0B1218');
    P.tag('WHY HERE?', 540, 420, lt, t.nilgiri - a2, { size: 92, bg: CRIMSON, rot: -0.05 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.45 }); cue(t.locked + 0.05, 'tock', { gain: 0.6 }); cue(t.nilgiri, 'pop', { gain: 0.55 });

  // A3 · mini map over the Nilgiris poster + STOP 22 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Nilgiris 22 / 38) over the Nilgiris travel poster: pale rose dawn sky, layered blue ridges with mist bands, green estate slope with contour rows and a cream hairpin road, dark shola ridge; STOP 22 / 38 ticket', draw: (lt) => {
    nilgiriPoster(lt);
    P.flash(0.5 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 22, lt, d: miniD, w: 620, h: 780, y: 760 });
    P.ticket(790, 1280, lt, t.stop - a3 - 0.1, 22);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(a3 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to the Nilgiris (ep 22)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 22, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · the full Madras jail (1860s, FULL)
  const fullT = t.full - a5;
  add({ id: 'a5-jail', at: a5, cam: [540, 1250], zoom: 0.04, note: 'top-down hot noon: a whitewashed Madras jail yard with red-tiled cell sheds on three sides fills up with hundreds of tiny faceless figures (white/grey cloth, dark hair) until it is crammed; a file still shuffles in through the timber gate at the bottom past two khaki + dark-red-turban guards (arms down); slow push down (1860s, FULL crimson + shake)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, fullT, 14, 0.4);
    ctx.save(); ctx.translate(sx, sy - 70 * eio(clamp(lt / d)));
    jailYard(lt, d, fullT);
    ctx.restore();
    P.tag('1860s', 540, 190, lt, t.eighteen - a5, { size: 84, bg: '#2F4858' });
    P.burst(540, 820, lt, fullT, { col: CRIMSON, r: 330, n: 14 });
    P.tag('FULL', 540, 820, lt, fullT, { size: 130, bg: CRIMSON, rot: -0.06 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.35 }); cue(t.eighteen, 'pop', { gain: 0.55 }); cue(t.full, 'drum', { gain: 0.6 }); cue(t.full + 0.03, 'pop', { gain: 0.5 });

  // A6 · shipped in from Singapore and Penang
  const tShip = a7 - a6, tArrow = t.shipped - a6;
  add({ id: 'a6-ship', at: a6, cam: [560, 900], zoom: 0.035, note: 'stormy steel-blue sea under flat grey clouds and rain: a plain dark three-masted sailing ship (grey sails, no flags, no lettering) heaves and pitches left toward a thin far coast, bow spray, whitecaps; a crimson painted route arrow draws from a dot under the far labels toward the coast (SINGAPORE, PENANG)', draw: (lt) => {
    stormSea(lt, tShip, tArrow);
    P.flash(0.28 * (1 - clamp(Math.abs(lt - tArrow) / 0.12)), '#E4ECEF');
    P.tag('SINGAPORE', 790, 360, lt, t.singapore - a6, { size: 50, bg: HILL_DK, rot: 0.03 });
    P.tag('PENANG', 840, 480, lt, t.penang - a6, { size: 50, bg: HILL_DK, rot: -0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a6, 'rumble', { gain: 0.6, dur: 2.6 }); cue(t.shipped, 'whoosh', { gain: 0.55 }); cue(t.singapore, 'pop', { gain: 0.5 }); cue(t.penang, 'pop', { gain: 0.5 });

  // A7 · far from home
  add({ id: 'a7-far', at: a7, cam: [600, 1000], zoom: 0.035, note: 'night deck from behind: one faceless convict in grey-blue at the timber rail, silhouetted against the moon path on the dark sea; the ship rolls slowly, a mast + shrouds at right; a tiny warm glow on the far left horizon (FAR FROM HOME)', draw: (lt) => {
    deckNight(lt, t.far - a7);
    P.flash(0.3 * (1 - clamp(lt / 0.3)), '#0B1218');
    P.tag('FAR FROM HOME', 470, 250, lt, t.far - a7, { size: 64, bg: GOLD, fg: '#1C1A22', rot: -0.04 });
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(a7, 'swell', { gain: 0.35, dur: 2.2 }); cue(t.far, 'pop', { gain: 0.5 });
}
