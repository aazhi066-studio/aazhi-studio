// v56 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #24 Dharmapuri: Adhiyaman and the gooseberry of long life.
// Episode device: THE GLOWING GOOSEBERRY (the only glowing thing in the film).
// a1-fall      0.00              looking UP a dark rock cleft at a blood-red/night sky slit: the glowing gooseberry tumbles down
//                                toward camera (growing, spinning), leaf bits + grit stream past, crimson burst + shake at 0.05.
// a1b-hand     Wd(give,0)-0.1    extreme close: a faceless teal-sleeved hand with a gold armlet snaps shut round the fruit,
//                                glow leaking between the fingers, light rays.
// a2-turn      Wd(immortality)   the chief from behind on a rock ledge, holding the glowing fruit up against a blood-red banded
//                                sky over dark hills (IMMORTALITY?).
// a3-mini      L(1)-0.5          drawMini ep 24 over a Dharmapuri travel poster + STOP 24 / 38.
// a4-zoom      Wd(Stop,1)+0.3    drawZoom ep 24.
// a5-thagadur  L(2)              dawn wide of the Sangam hill-town Thagadur (ramparts, timber gate, thatched huts, smoke), slow pan
//                                (~2,000 YEARS AGO, THAGADUR).
// a6-warrior   L(3)              low angle: the chief stands on the rampart top at golden hour, spear upright, cloth and his plain
//                                teal banner streaming in the wind (ADHIYAMAN, WARRIOR CHIEF).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they do NOT call grain/border/vignette):
//   gooseberry(x, y, r, lt, o)  the glowing fruit centred at x,y radius r (~40 normal). o.glow 0..1 halo (default 1), o.spin angle.
//   chief(x, y, s, lt, o)  faceless Adhiyaman, y = feet, ~380*s tall (top knot), spear tip reaches y - 545*s.
//       o.pose 'stand' | 'hold' (arm forward, palm up) | 'offer' (arm out to the right) | 'back' (from behind; o.arm 'up' raises
//       the right arm holding the fruit high), o.spear bool, o.flip (mirror: arm goes left), o.wind 0..1 cloth flutter (default 1),
//       o.fruit 0..1 draws the gooseberry in his hand with that glow (0/undefined = no fruit), o.shade 0..1 darken (backlit/night).
//   chiefHand(x, y, s, o) -> [x, y] where the fruit sits for that pose (o.pose, o.arm, o.flip as in chief). Fruit r ~ 24*s.
//   poet(x, y, s, lt, o)  faceless Avvaiyar facing right (o.flip faces left), y = feet, ~330*s tall, slightly bent.
//       o.pose 'walk' | 'stand' | 'receive' (both hands out) | 'hold' (palm-leaf bundle at chest), o.leaves bool (bundle; default
//       true for 'hold', tucked under the back arm for walk/stand), o.staff (default true except 'receive'/'hold'),
//       o.leafGlow 0..1 faint green glow on the bundle, o.fruit 0..1 fruit in her hands ('receive'/'hold'), o.shade 0..1.
//   poetHand(x, y, s, o) -> [x, y] fruit spot for 'receive' (o.flip as in poet).
//   palmLeaf(x, y, len, rot, lt, o)  one pale-gold palm-leaf strip (len px long, ~len*0.13 wide) with abstract wavy strokes
//       (never letters), o.glow 0..1 green glow, o.a alpha.
//   banner(x, y, s, lt, o)  the chief's plain teal banner on a pole (no symbol), y = pole foot, pole ~560*s tall,
//       o.tilt radians about the foot (+ = falls right), o.wind 1 (+1 cloth streams right, -1 left), o.shade 0..1.
//   dharmaLand(lt, o)  full-frame Dharmapuri landscape: banded sky (P.bg), dusty blue far hills, bare grey-brown faceted rock hills,
//       red earth, gold grass, olive tamarind trees. o.sky [bands], o.y horizon (1150), o.sun [x,y,r]|null, o.sunCol,
//       o.pan px parallax, o.town bool (Thagadur on a low hill: ochre rampart, timber gate, thatched huts, smoke threads),
//       o.townX (540), o.townS (1), o.dusk 0..1 (warm dark tint over the land), o.smoke 0..1 (town smoke, default 1).
//   a1Fall(lt)  the a1 hook scene (full frame incl. vignette; add P.grain(); P.border() yourself). Frame 0 = a1Fall(0); it keeps
//       moving for negative lt too (pre-roll), so c6 can run a1Fall(lt - k) to land exactly on frame 0's state.
//   A  colour code object (ART.md hexes).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const A = {
  teal: '#1F5E63', gold: '#E0B24A', saree: '#EDE6D6', saffron: '#E8892B', grey: '#B9B4AC', leaf: '#D9C38A',
  fruit: '#B8E05A', fruitHi: '#E6FF9E', chera: '#3E6B3A',
  rock: '#9A8777', rockDk: '#5E5046', farHill: '#7F8FA6', earth: '#B5532F', grass: '#D9B45A', olive: '#4E5A34', sky: '#F2E3C0',
  rampart: '#B7824A', rampartDk: '#8A5A30', gate: '#6B4A2E', thatch: '#C9A15E',
  blood: '#C8462B', night: '#2A2236', lamp: '#F3C66B', hall: '#2B2422', pillar: '#5A3A28',
  skin: '#6B4A36', hair: '#1E1B1F', wood: '#3A2A1E', blade: '#D9D4C8', ink: '#1C1A22',
};
const mix = P.mix;
const frac = (v) => v - Math.floor(v);
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const curve = (p0, p1, p2, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); ctx.stroke(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const DARK = '#17121A';

// ======================================================================= THE GOOSEBERRY
export function gooseberry(x, y, r, lt, o = {}) {
  const g = clamp(o.glow ?? 1), sp = o.spin ?? 0, pulse = 1 + 0.07 * Math.sin(lt * 4.2);
  if (g > 0) {
    glow(x, y, r * (2.4 + 1.2 * g) * pulse, '190,240,110', 0.42 * g);
    glow(x, y, r * 1.55, '230,255,160', 0.55 * g);
  }
  ctx.save(); ctx.translate(x, y);
  circ(0, 0, r, A.fruit);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ell(r * 0.42, r * 0.5, r * 1.05, r * 0.95, 'rgba(70,115,30,0.30)');
  // faint vertical ribs (meridians) turning with the spin
  for (let i = 0; i < 6; i++) {
    const lon = frac((sp / Math.PI) + i / 6) * Math.PI, rx = Math.abs(Math.cos(lon)) * r;
    ctx.strokeStyle = 'rgba(105,150,40,0.38)'; ctx.lineWidth = Math.max(1, r * 0.045);
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(0.5, rx), r * 0.99, 0, -Math.PI / 2, Math.PI / 2, Math.cos(lon) < 0); ctx.stroke();
  }
  ctx.restore();
  ell(-r * 0.36, -r * 0.42, r * 0.3, r * 0.18, A.fruitHi, -0.6);
  circ(-r * 0.12, -r * 0.6, r * 0.07, '#F6FFD8');
  stroke([[0, -r * 0.92], [r * 0.1, -r * 1.16]], '#6B5A2E', Math.max(1.5, r * 0.08));
  ctx.restore();
}

// ======================================================================= ADHIYAMAN
const CHIEF_HAND = { stand: [70, -200], hold: [122, -276], offer: [172, -292], back: [70, -200], up: [92, -508] };
export function chiefHand(x, y, s, o = {}) {
  const k = o.pose === 'back' && o.arm === 'up' ? 'up' : (o.pose || 'stand'), [hx, hy] = CHIEF_HAND[k] || CHIEF_HAND.stand;
  return [x + (o.flip ? -hx : hx) * s, y + hy * s];
}
function spear(x, top, col) {
  stroke([[x, 18], [x, top + 50]], col.wood, 8);
  poly([[x, top], [x + 13, top + 30], [x + 4, top + 56], [x - 4, top + 56], [x - 13, top + 30]], col.blade);
  stroke([[x - 7, top + 60], [x + 7, top + 60]], col.gold, 7);
}
export function chief(x, y, s, lt, o = {}) {
  const pose = o.pose || 'stand', back = pose === 'back', sh = clamp(o.shade ?? 0), wind = o.wind ?? 1;
  const c = (h) => (sh > 0 ? mix(h, DARK, sh * 0.85) : h);
  const col = { skin: c(A.skin), skinDk: c(mix(A.skin, '#000000', 0.25)), teal: c(A.teal), tealDk: c(mix(A.teal, '#000000', 0.3)), gold: c(A.gold), hair: c(A.hair), wood: c(A.wood), blade: c(A.blade) };
  const fl = Math.sin(lt * 5.2) * wind, fl2 = Math.sin(lt * 7.1 + 1) * wind;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  // spear hand: right arm normally, left arm when the right one is busy
  const busy = pose === 'hold' || pose === 'offer' || (back && o.arm === 'up');
  const spearX = busy ? -70 : 70;
  // fluttering shoulder-cloth tail (behind)
  poly([[-40, -300], [-80 - 30 * wind, -280 + fl * 10], [-130 - 50 * wind, -250 + fl2 * 18], [-96 - 30 * wind, -232 + fl * 12], [-36, -262]], col.tealDk);
  // legs + feet
  stroke([[-15, -150], [-20, -6]], col.skin, 27); stroke([[15, -150], [20, -6]], col.skin, 27);
  ell(-24, -4, 20, 8, col.skin); ell(24, -4, 20, 8, col.skin);
  // veshti (teal waist cloth to the knees) + fluttering front fold
  poly([[-46, -208], [46, -208], [56, -92], [-56, -92]], col.teal);
  poly([[6, -200], [22, -200], [30 + fl * 6, -84], [6 + fl * 8, -78]], col.tealDk);
  stroke([[-46, -204], [46, -204]], col.gold, 8);
  // torso
  poly([[-46, -206], [-56, -296], [-36, -322], [36, -322], [56, -296], [46, -206]], col.skin);
  if (back) poly([[-4, -318], [4, -318], [3, -214], [-3, -214]], col.skinDk);
  // shoulder cloth across the body
  if (back) stroke([[-46, -306], [36, -216]], col.teal, 18);
  else stroke([[-46, -306], [40, -214]], col.teal, 18);
  // necklace (front only)
  if (!back) { ctx.strokeStyle = col.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -330, 30, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); circ(0, -296, 7, col.gold); }
  // arms (upper arm + forearm), gold armlet on each upper arm
  const arm = (pts) => {
    stroke(pts, col.skin, 22);
    const [a, b] = pts, mx = lerp(a[0], b[0], 0.5), my = lerp(a[1], b[1], 0.5), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    stroke([[mx - (dy / l) * 15, my + (dx / l) * 15], [mx + (dy / l) * 15, my - (dx / l) * 15]], col.gold, 10);
    const h = pts[pts.length - 1]; circ(h[0], h[1], 13, col.skin);
  };
  if (o.spear) spear(spearX, -545, col);
  const L1 = busy ? [[-50, -304], [-64, -238], [-70, -196]] : [[-50, -304], [-64, -236], [-60, -180]];
  arm(L1);
  if (pose === 'hold') { arm([[50, -304], [72, -232], [118, -262]]); ell(124, -266, 26, 8, col.skin); }
  else if (pose === 'offer') { arm([[50, -304], [112, -284], [166, -280]]); ell(172, -282, 26, 8, col.skin); }
  else if (back && o.arm === 'up') { arm([[50, -304], [82, -392], [92, -480]]); }
  else arm([[50, -304], [66, -238], [70, -196]]);
  if (o.spear) { const hx = L1[2][0]; if (busy) circ(hx, -196, 13, col.skin); else circ(70, -196, 13, col.skin); }
  // neck, head (faceless), hair top knot
  stroke([[0, -322], [0, -340]], col.skin, 24);
  circ(0, -356, 30, col.skin);
  ctx.fillStyle = col.hair; ctx.beginPath();
  if (back) ctx.arc(0, -356, 31, 0, TAU); else ctx.arc(0, -358, 31.5, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath(); ctx.fill();
  circ(0, -392, 15, col.hair); stroke([[-10, -384], [10, -384]], col.gold, 5);
  // the fruit in his hand
  if (o.fruit) {
    const k = back && o.arm === 'up' ? 'up' : pose, [hx, hy] = CHIEF_HAND[k] || CHIEF_HAND.stand;
    gooseberry(hx, hy, 24, lt, { glow: o.fruit, spin: lt * 0.5 });
    if (k === 'up') { stroke([[84, -486], [70, -500], [72, -514]], col.skin, 9); stroke([[100, -486], [114, -500], [112, -514]], col.skin, 9); }
  }
  ctx.restore();
}

// ======================================================================= AVVAIYAR
export function palmLeaf(x, y, len, rot, lt, o = {}) {
  const w = len * 0.13, a = o.a ?? 1;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  if (o.glow) glow(0, 0, len * 0.75, '200,245,120', 0.45 * o.glow);
  ctx.fillStyle = mix(A.leaf, '#8A6E3A', 0.35); ctx.beginPath(); ctx.roundRect(-len / 2 + 3, -w / 2 + 4, len, w, w / 2); ctx.fill();
  ctx.fillStyle = A.leaf; ctx.beginPath(); ctx.roundRect(-len / 2, -w / 2, len, w, w / 2); ctx.fill();
  // abstract wavy strokes only (never letters)
  ctx.strokeStyle = o.glow ? mix('#7A5A34', '#6E9A2A', o.glow * 0.6) : '#7A5A34'; ctx.lineWidth = Math.max(1, w * 0.09); ctx.lineCap = 'round';
  for (let r = 0; r < 2; r++) {
    const yy = -w * 0.18 + r * w * 0.36; ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const xx = -len * 0.36 + (i / 24) * len * 0.72; const yv = yy + Math.sin(i * 1.7 + r * 2) * w * 0.09; i ? ctx.lineTo(xx, yv) : ctx.moveTo(xx, yv); }
    ctx.stroke();
  }
  circ(-len * 0.42, 0, w * 0.14, '#8A6E3A');
  ctx.restore();
}
function leafBundle(x, y, len, rot, lt, gl = 0) {
  if (gl > 0) glow(x, y, len * 0.9, '190,240,110', 0.5 * gl);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const w = len * 0.13;
  for (let i = 4; i >= 0; i--) { ctx.fillStyle = mix(A.leaf, '#7A6030', 0.12 * i); ctx.beginPath(); ctx.roundRect(-len / 2 + i * 2, -w / 2 + i * 5, len, w, w / 2); ctx.fill(); }
  palmLeaf(0, 0, len, 0, lt, { glow: gl * 0.6 });
  stroke([[-len * 0.25, -w * 0.7], [-len * 0.25, w * 1.3]], A.gate, 4); stroke([[len * 0.25, -w * 0.7], [len * 0.25, w * 1.3]], A.gate, 4);
  ctx.restore();
}
export function poetHand(x, y, s, o = {}) { return [x + (o.flip ? -96 : 96) * s, y - 226 * s]; }
export function poet(x, y, s, lt, o = {}) {
  const pose = o.pose || 'stand', sh = clamp(o.shade ?? 0), walk = pose === 'walk';
  const c = (h) => (sh > 0 ? mix(h, DARK, sh * 0.85) : h);
  const col = { skin: c('#76533F'), saree: c(A.saree), sareeDk: c(mix(A.saree, '#8A7E6A', 0.35)), border: c(A.saffron), hair: c(A.grey), staff: c(A.gate) };
  const ph = lt * 4.2, bob = walk ? -4 * Math.abs(Math.sin(ph)) : 0, sw = walk ? Math.sin(ph) * 8 : Math.sin(lt * 1.3) * 2;
  const staff = o.staff ?? !(pose === 'receive' || pose === 'hold'), leaves = o.leaves ?? pose === 'hold';
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(o.flip ? -s : s, s);
  // feet
  ell(-14 + (walk ? -sw : 0), -3, 15, 6, col.skin); ell(30 + (walk ? sw : 0), -3, 15, 6, col.skin);
  // saree body: A-line, bent forward (faces +x)
  poly([[-30, -246], [20, -262], [40, -196], [44, -120], [56 + sw * 0.6, -8], [-48 + sw * 0.4, -8], [-44, -110], [-40, -190]], col.saree);
  // pleats + back fold shade
  poly([[-40, -190], [-30, -246], [-14, -240], [-26, -150], [-44, -110]], col.sareeDk);
  stroke([[12, -120], [16 + sw * 0.3, -14]], col.sareeDk, 4); stroke([[26, -120], [32 + sw * 0.5, -14]], col.sareeDk, 4);
  // saffron borders: hem + pallu edge over the shoulder
  stroke([[-48 + sw * 0.4, -10], [56 + sw * 0.6, -10]], col.border, 8);
  stroke([[18, -260], [-6, -200], [-40, -150]], col.border, 7);
  // back arm (+ tucked bundle)
  if (leaves && pose !== 'hold') { leafBundle(-34, -172, 100, -0.15, lt, o.leafGlow || 0); }
  if (pose === 'receive') stroke([[6, -238], [40, -196], [82, -200]], col.skin, 13);
  else if (pose !== 'hold') stroke([[-16, -238], [-30, -190], [-22, -150]], col.skin, 13);
  // neck + head (faceless) forward of the shoulders, grey hair with a bun at the back
  stroke([[6, -252], [22, -272]], col.skin, 18);
  circ(30, -284, 26, col.skin);
  ctx.fillStyle = col.hair; ctx.beginPath(); ctx.arc(30, -286, 27.5, Math.PI * 0.85, Math.PI * 1.85); ctx.closePath(); ctx.fill();
  circ(4, -282, 15, col.hair);
  // front arm
  if (pose === 'receive') { stroke([[18, -242], [50, -204], [92, -214]], col.skin, 13); ell(96, -214, 20, 7, col.skin); }
  else if (pose === 'hold') {
    leafBundle(40, -204, 120, -0.22, lt, o.leafGlow || 0);
    stroke([[-12, -238], [8, -188], [52, -196]], col.skin, 13); stroke([[16, -244], [44, -214], [70, -224]], col.skin, 13);
  } else {
    const sa = walk ? Math.sin(ph) * 0.08 : 0;
    const hx = 70 + Math.sin(sa) * 40, hy = -186;
    stroke([[16, -242], [46, -196], [hx - 4, hy]], col.skin, 13);
    if (staff) stroke([[hx + 6 + sa * 260, 8], [hx - sa * 120, -300]], col.staff, 8);
    circ(hx, hy, 9, col.skin);
  }
  if (o.fruit && (pose === 'receive' || pose === 'hold')) gooseberry(pose === 'hold' ? 66 : 96, pose === 'hold' ? -240 : -238, 24, lt, { glow: o.fruit, spin: lt * 0.4 });
  ctx.restore();
}

// ======================================================================= BANNER
export function banner(x, y, s, lt, o = {}) {
  const sh = clamp(o.shade ?? 0), c = (h) => (sh > 0 ? mix(h, DARK, sh * 0.85) : h), dir = o.wind ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0); ctx.scale(s, s);
  stroke([[0, 0], [0, -560]], c(A.wood), 12);
  circ(0, -566, 12, c(A.gold));
  const top = -548, h = 150, len = 260, n = 14, pts = [], pb = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, wv = Math.sin(lt * 6 - u * 5) * 16 * u, xx = dir * u * len;
    pts.push([xx, top + wv + u * 18]); pb.push([xx, top + h + wv - u * 22]);
  }
  poly([...pts, ...pb.reverse()], c(A.teal));
  stroke([[0, top], [0, top + h]], c(A.gold), 8);
  ctx.restore();
}

// ======================================================================= LANDSCAPE
function ridgePts(base, seed, amp, pan, step, sharp = 1) {
  const pts = [], i0 = Math.floor((pan - 400) / step), i1 = Math.ceil((pan + W + 400) / step);
  for (let i = i0; i <= i1; i++) {
    const wx = i * step, h = amp * (0.45 + 0.35 * Math.sin(wx * 0.0042 + seed) + 0.2 * Math.sin(wx * 0.011 + seed * 2.3)) + amp * 0.45 * sharp * (rnd(i * 7.3 + seed * 13) - 0.5);
    pts.push([wx - pan, base - Math.max(8, h)]);
  }
  return pts;
}
function ridge(base, col, seed, amp, pan, step = 90) {
  const pts = ridgePts(base, seed, amp, pan, step, 0.6);
  poly([[pts[0][0], H + 300], ...pts, [pts[pts.length - 1][0], H + 300]], col);
}
function rockHills(base, seed, amp, pan, lit, dark, step = 110) {
  const pts = ridgePts(base, seed, amp, pan, step, 1.2);
  poly([[pts[0][0], H + 300], ...pts, [pts[pts.length - 1][0], H + 300]], lit);
  // shadow facets on the right-facing slopes (light from the left) + a few rock seams
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    if (by > ay) poly([[ax, ay], [bx, by], [bx - step * 0.15, base + 20], [ax + step * 0.25, base + 20]], dark);
    if (rnd(i * 3.7 + seed) > 0.55) stroke([[ax + step * 0.1, ay + 30], [ax + step * 0.35, ay + 30 + (base - ay) * 0.4]], mix(lit, dark, 0.5), 5);
  }
}
function tamarind(x, y, s, lt, col = A.olive) {
  const sw = Math.sin(lt * 1.1 + x * 0.01) * 4;
  stroke([[x, y], [x - 6 * s, y - 70 * s], [x + 4 * s, y - 120 * s]], A.gate, 16 * s);
  stroke([[x - 4 * s, y - 80 * s], [x - 40 * s, y - 120 * s]], A.gate, 9 * s);
  const blobs = [[0, -170, 80], [-70, -140, 60], [68, -140, 62], [-30, -210, 58], [40, -205, 56], [-100, -110, 40], [100, -110, 42]];
  blobs.forEach(([bx, by, r]) => circ(x + bx * s + sw, y + by * s, r * s, col));
  blobs.slice(0, 3).forEach(([bx, by, r]) => circ(x + bx * s + sw - 14 * s, y + by * s - 14 * s, r * 0.55 * s, mix(col, '#9AA36A', 0.25)));
}
function hut(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-46, 0], [-46, -50], [46, -50], [46, 0]], '#A9764A');
  poly([[-12, 0], [-12, -34], [12, -34], [12, 0]], '#4A3020');
  poly([[-64, -40], [0, -112], [64, -40]], A.thatch);
  poly([[0, -112], [64, -40], [20, -40]], mix(A.thatch, '#6B4A2E', 0.3));
  stroke([[-58, -44], [58, -44]], mix(A.thatch, '#6B4A2E', 0.4), 5);
  ctx.restore();
}
function town(cx, base, s, lt, smoke = 1) {
  ctx.save(); ctx.translate(cx, base); ctx.scale(s, s);
  // low hill
  poly([[-560, 60], [-420, -40], [-250, -120], [-60, -150], [160, -140], [330, -100], [470, -30], [600, 60]], mix(A.rock, A.earth, 0.35));
  poly([[160, -140], [330, -100], [470, -30], [600, 60], [200, 60]], mix(A.rockDk, A.earth, 0.3));
  // smoke threads
  for (let k = 0; k < 4; k++) {
    const sx = -230 + k * 150, sy = -250 - (k % 2) * 20;
    ctx.globalAlpha = 0.35 * smoke; ctx.strokeStyle = '#EDE3D0'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const yy = sy - i * 22, xx = sx + Math.sin(i * 0.5 - lt * 1.6 + k) * (6 + i * 1.6) + i * 4; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  // huts behind the wall
  [[-300, -205, 0.9], [-170, -225, 1.05], [-40, -240, 1.0], [110, -228, 1.1], [240, -205, 0.9], [-230, -190, 0.8], [180, -192, 0.85], [30, -200, 0.8]].forEach(([hx, hy, hs]) => hut(hx, hy, hs, lt));
  // earthen rampart with a darker top, rammed-earth courses
  const wl = -380, wr = 380, wt = -200, wb = -100;
  poly([[wl, wb], [wl + 10, wt], [wr - 10, wt], [wr, wb]], A.rampart);
  poly([[wl + 10, wt], [wr - 10, wt], [wr - 12, wt + 16], [wl + 12, wt + 16]], A.rampartDk);
  for (let r = 1; r < 4; r++) stroke([[wl + 6, wt + 16 + r * 21], [wr - 6, wt + 16 + r * 21]], mix(A.rampart, A.rampartDk, 0.45), 3);
  // corner towers
  [[wl, 1], [wr, -1]].forEach(([tx]) => { poly([[tx - 40, wb + 4], [tx - 34, wt - 40], [tx + 34, wt - 40], [tx + 40, wb + 4]], A.rampart); poly([[tx - 34, wt - 40], [tx + 34, wt - 40], [tx + 33, wt - 24], [tx - 33, wt - 24]], A.rampartDk); });
  // timber gate
  poly([[-58, wb + 2], [-58, wt - 40], [58, wt - 40], [58, wb + 2]], A.rampart);
  poly([[-40, wb + 2], [-40, wt - 6], [40, wt - 6], [40, wb + 2]], A.gate);
  stroke([[0, wb + 2], [0, wt - 6]], mix(A.gate, '#000000', 0.35), 4);
  stroke([[-66, wt - 44], [66, wt - 44]], A.gate, 14);
  stroke([[-48, wb + 2], [-48, wt - 40]], A.gate, 12); stroke([[48, wb + 2], [48, wt - 40]], A.gate, 12);
  [[-30, -150], [30, -150], [-30, -125], [30, -125]].forEach(([bx, by]) => circ(bx, by, 4, A.gold));
  // path down from the gate
  poly([[-40, wb + 2], [40, wb + 2], [130, 60], [-90, 60]], mix(A.earth, A.sky, 0.25));
  ctx.restore();
}
export function dharmaLand(lt, o = {}) {
  const hy = o.y ?? 1150, pan = o.pan ?? 0;
  P.bg(lt, { bands: o.sky || [A.sky, '#F3D9AA', '#EFC48E', '#E9AC78'], horizon: hy, sun: o.sun === undefined ? [770, hy - 380, 130] : o.sun, sunCol: o.sunCol || '#FBEAB8' });
  ridge(hy - 70, A.farHill, 3, 150, pan * 0.15, 120);
  ridge(hy - 20, mix(A.farHill, A.rock, 0.4), 7, 120, pan * 0.3, 100);
  rockHills(hy + 20, 11, 230, pan * 0.5, mix(A.rock, A.farHill, 0.2), mix(A.rockDk, A.farHill, 0.2), 120);
  if (o.town) town((o.townX ?? 540) - pan * 0.55, hy + 60, o.townS ?? 1, lt, o.smoke ?? 1);
  // red earth plain
  ctx.fillStyle = A.earth; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, hy + 60 + 10 * Math.sin((x + pan * 0.7) * 0.01));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  stroke([[-300, hy + 64], [W + 300, hy + 64]], mix(A.earth, '#000000', 0.15), 4);
  // near rock outcrops + tamarind trees
  const pn = pan * 0.75;
  [[80, hy + 120, 0.9], [1010, hy + 110, 0.8]].forEach(([tx, ty, ts]) => {
    const xx = tx - pn; poly([[xx - 150 * ts, ty], [xx - 110 * ts, ty - 90 * ts], [xx - 10 * ts, ty - 130 * ts], [xx + 110 * ts, ty - 80 * ts], [xx + 150 * ts, ty]], A.rock);
    poly([[xx - 10 * ts, ty - 130 * ts], [xx + 110 * ts, ty - 80 * ts], [xx + 150 * ts, ty], [xx + 20 * ts, ty]], A.rockDk);
  });
  [[-20, hy + 210, 1.15], [230, hy + 150, 0.7], [860, hy + 170, 0.85], [1120, hy + 240, 1.2], [600, hy + 130, 0.5]].forEach(([tx, ty, ts]) => tamarind(tx - pn, ty, ts, lt));
  // gold grass foreground
  ctx.fillStyle = A.grass; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, hy + 260 + 22 * Math.sin((x + pan) * 0.008) + 8 * Math.sin(x * 0.05));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 46; i++) {
    const gx = frac(i * 0.0217 + rnd(i) * 0.3 - pan / 2400) * (W + 200) - 100, gy = hy + 300 + rnd(i * 3.3) * 420, s2 = Math.sin(lt * 2 + i) * 6;
    stroke([[gx, gy], [gx - 10 + s2, gy - 46]], i % 2 ? '#B88E35' : '#C99F45', 6); stroke([[gx + 8, gy], [gx + 16 + s2, gy - 38]], '#C99F45', 5);
  }
  if (o.dusk) { ctx.save(); ctx.globalAlpha = clamp(o.dusk) * 0.55; ctx.fillStyle = '#4A1E26'; ctx.fillRect(-300, hy - 400, W + 600, H); ctx.restore(); }
}

// ======================================================================= HOOK: THE FALL
function cleftWalls(lt, dark = 0) {
  // looking UP out of a rock crevice: a jagged lens of sky between two near walls that close in toward the camera (bottom)
  const edge = (side) => {
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const y = -300 + i * 100, u = clamp((y + 300) / 2000);
      const half = 30 + 360 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.3);
      const j = (rnd(i * 5.1 + side * 9) - 0.5) * (30 + 90 * Math.sin(Math.PI * u));
      pts.push([540 + side * Math.max(0, half + j) + Math.sin(i * 1.3 + side) * 14 * u, y]);
    }
    return pts;
  };
  [-1, 1].forEach((side) => {
    const e = edge(side), far = side * 2000 + 540;
    poly([[far, -300], ...e, [far, H + 300]], mix('#2B2028', DARK, dark));
    // facets, then the red rim light on the lip
    for (let i = 1; i < e.length - 1; i += 2) poly([e[i], [e[i][0] + side * 180, e[i][1] + 60], [e[i + 1][0] + side * 70, e[i + 1][1]]], mix('#3A2A30', DARK, dark));
    for (let i = 2; i < e.length - 1; i += 3) poly([[e[i][0] + side * 220, e[i][1] - 30], [e[i][0] + side * 420, e[i][1] + 80], [e[i][0] + side * 260, e[i][1] + 140]], mix('#231A22', DARK, dark));
    stroke(e.map(([x, y]) => [x + side * 7, y]), mix('#8E3A30', DARK, dark), 14);
  });
}
function cleftSky(lt) {
  P.bg(lt, { bands: [A.night, '#3A2438', '#6E2C36', '#9A3530', A.blood, '#DC6A3A'], horizon: 1500, sun: null });
  for (let i = 0; i < 26; i++) { const x = 400 + rnd(i) * 280, y = rnd(i + 40) * 700; ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(x, y, 4, 4); }
}
export function a1Fall(lt) {
  const HIT = 0.05, [sx, sy] = P.shk(lt, HIT, 24, 0.5);
  const p = clamp((lt + 0.5) / 1.45, 0, 1.2), q = Math.pow(p, 2.1);
  const fx = 540 + 30 * Math.sin(p * 3), fy = lerp(240, 860, Math.pow(p, 1.4)), fr = lerp(14, 300, q);
  ctx.save(); ctx.translate(sx, sy);
  cleftSky(lt);
  glow(fx, fy, 500 + fr * 1.5, '190,240,110', 0.18);
  cleftWalls(lt);
  // crimson-orange burst behind the fruit
  P.burst(fx, fy, lt, HIT, { col: '#D8402E', r: 640, n: 16 });
  P.burst(fx, fy, lt, HIT + 0.06, { col: '#F08A3A', r: 380, n: 12 });
  // leaf bits + grit streaming past toward the camera
  const vx = 540, vy = 330;
  for (let i = 0; i < 60; i++) {
    const u = frac(rnd(i * 2.3) + (lt + 0.5) * (0.7 + rnd(i * 4.1) * 0.6)), ang = rnd(i * 1.9) * TAU, d = 40 + u * u * 1300;
    const px = vx + Math.cos(ang) * d * 0.8, py = vy + Math.sin(ang) * d + u * 300, sz = 3 + u * 26;
    ctx.globalAlpha = clamp(u * 3) * 0.9;
    if (i % 3 === 0) ell(px, py, sz * 1.6, sz * 0.6, i % 2 ? A.olive : A.grass, ang + lt * 6 + i);
    else { stroke([[px, py], [px - Math.cos(ang) * sz * 2, py - Math.sin(ang) * sz * 2 - 10]], i % 2 ? '#1A1416' : '#C86A3A', Math.max(2, sz * 0.35)); }
  }
  ctx.globalAlpha = 1;
  gooseberry(fx, fy, fr, lt, { glow: 1, spin: lt * 7 + 0.6 });
  P.flash(0.28 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.22)), '#F4B07A');
  P.vignette(0.6);
  ctx.restore();
}

// ======================================================================= A1b: THE HAND
function handShot(lt) {
  cleftSky(lt); cleftWalls(lt, 0.5);
  const F = [540, 800], R = 165;
  const fy = lerp(560, F[1], eo(clamp(lt / 0.14))), cl = eo(clamp((lt - 0.1) / 0.16));
  // light rays
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + lt * 0.4, w = 0.06 + 0.03 * rnd(i), len = 1100;
    ctx.fillStyle = `rgba(200,255,140,${0.10 + 0.08 * cl})`; ctx.beginPath(); ctx.moveTo(F[0], fy);
    ctx.lineTo(F[0] + Math.cos(a - w) * len, fy + Math.sin(a - w) * len); ctx.lineTo(F[0] + Math.cos(a + w) * len, fy + Math.sin(a + w) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const skin = A.skin, skinHi = mix(A.skin, '#C9A070', 0.2);
  // sleeve, wrist, gold armlet
  stroke([[1300, 1760], [860, 1210]], A.teal, 270);
  stroke([[1300, 1760], [900, 1260]], mix(A.teal, '#000000', 0.25), 90);
  stroke([[880, 1190], [720, 1020]], skin, 200);
  { const px = 860, py = 1168, dx = 0.773, dy = -0.634; stroke([[px - dx * 112, py - dy * 112], [px + dx * 112, py + dy * 112]], A.gold, 46); stroke([[px - dx * 112 + 14, py - dy * 112 + 16], [px + dx * 112 + 14, py + dy * 112 + 16]], mix(A.gold, '#6B4A2E', 0.4), 8); }
  // palm (cupped under the fruit)
  ell(600, 960, 210, 120, skin, 0.35);
  ell(610, 945, 150, 70, skinHi, 0.35);
  gooseberry(F[0], fy, R, lt, { glow: 1, spin: lt * 3 + 1.2 });
  // four fingers: open (flat, pointing left) -> curled up over the fruit
  const fing = [[120, 110], [132, 122], [124, 112], [100, 92]];
  for (let i = 0; i < 4; i++) {
    const kx = 425 + i * 18, ky = 905 + i * 52;
    const a1 = lerp(Math.PI + 0.05 + i * 0.1, -Math.PI / 2 - 0.42 + i * 0.12, cl), a2 = a1 + lerp(0.1, 1.2, cl);
    const [l1, l2] = fing[i], mx = kx + Math.cos(a1) * l1, my = ky + Math.sin(a1) * l1, tx = mx + Math.cos(a2) * l2, ty = my + Math.sin(a2) * l2;
    curve([kx, ky], [mx, my], [tx, ty], mix(skin, '#000000', 0.3), 62);
    curve([kx, ky], [mx, my], [tx, ty], skin, 54);
    circ(tx, ty, 25, skin);
  }
  // thumb from the right side of the palm
  { const kx = 720, ky = 930, a1 = lerp(-0.9, -1.95, cl), a2 = a1 + lerp(-0.2, -0.6, cl);
    const mx = kx + Math.cos(a1) * 120, my = ky + Math.sin(a1) * 120, tx = mx + Math.cos(a2) * 90, ty = my + Math.sin(a2) * 90;
    curve([kx, ky], [mx, my], [tx, ty], mix(skin, '#000000', 0.3), 70); curve([kx, ky], [mx, my], [tx, ty], skin, 62); }
  // glow leaking between the fingers
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  glow(F[0], fy, R * 1.9, '170,230,90', 0.35 * cl + 0.1);
  for (let i = 0; i < 3; i++) { const kx = 425 + i * 18 + 9, ky = 931 + i * 52; const a = -Math.PI / 2 - 0.36 + i * 0.12; stroke([[kx + Math.cos(a) * 60, ky + Math.sin(a) * 60], [kx + Math.cos(a) * 150, ky + Math.sin(a) * 150]], `rgba(220,255,150,${0.5 * cl})`, 7); }
  ctx.restore();
  P.flash(0.5 * (1 - clamp(lt / 0.12)), '#E6FF9E');
  P.vignette(0.55);
}

// ======================================================================= A2: THE TURN
function bloodRidge(lt) {
  P.bg(lt, { bands: [A.night, '#4B2638', '#7A2E36', A.blood, '#DA6A3C', '#E98F4E'], horizon: 1260, sun: [540, 1170, 230], sunCol: '#F2A35A' });
  ridge(1170, '#5A2A34', 5, 120, lt * 6, 110);
  rockHills(1260, 17, 170, lt * 10, '#3C2530', '#2C1C26', 120);
  // foreground rock ledge (dark), lit rim
  const pts = [[-300, 1420], [60, 1405], [240, 1388], [420, 1394], [620, 1384], [820, 1400], [1000, 1420], [1400, 1440]];
  poly([[-300, H + 300], ...pts, [1400, H + 300]], '#1E161C');
  stroke(pts, '#7A3830', 8);
  poly([[240, 1388], [420, 1394], [380, 1520], [200, 1500]], '#2A1E24');
}

// ======================================================================= A6: ON THE RAMPART
function rampartScene(lt, d) {
  P.bg(lt, { bands: ['#F6DA96', '#F3C278', '#EEA562', '#E68A50'], horizon: 1200, sun: [860, 980, 170], sunCol: '#FBE3A1' });
  ridge(1130, mix(A.farHill, '#E9AC78', 0.3), 4, 110, lt * 5, 110);
  ridge(1170, mix(A.rock, '#C8865A', 0.35), 9, 80, lt * 9, 90);
  // the rampart wall face (low angle, we look up at it)
  const top = 1180;
  poly([[-300, top + 12], [W + 300, top - 8], [W + 300, H + 300], [-300, H + 300]], A.rampart);
  poly([[-300, top + 12], [W + 300, top - 8], [W + 300, top + 30], [-300, top + 50]], A.rampartDk);
  for (let r = 1; r < 9; r++) stroke([[-300, top + 50 + r * 64], [W + 300, top + 30 + r * 64]], mix(A.rampart, A.rampartDk, 0.4), 4);
  for (let i = 0; i < 30; i++) { const x = rnd(i * 2.1) * W, y = top + 70 + rnd(i * 5.3) * 560; ell(x, y, 10 + rnd(i) * 16, 5 + rnd(i + 1) * 5, mix(A.rampart, '#E0B080', 0.35)); }
}

// ======================================================================= SHOTS
export function buildA(add, cue) {
  const t = { give: Wd('give', 0), imm: Wd('immortality', 0), stop: Wd('Stop', 1), two: Wd('two', 2), thag: Wd('Thagadur', 2), adhi: Wd('Adhiyaman', 3), war: Wd('warrior', 3) };
  const a1b = t.give - 0.1, a2 = t.imm - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  // A1 · HOOK: the gooseberry tumbles down the rock cleft toward camera
  add({ id: 'a1-fall', at: 0, cam: [540, 860], zoom: 0.05, note: 'looking UP a dark rock cleft at a narrow blood-red-to-night sky slit: the glowing pale-green gooseberry tumbles down toward camera, growing and spinning, leaf bits and grit stream past, crimson-orange star burst + shake at 0.05', draw: (lt) => {
    a1Fall(lt); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0.1, 'whoosh', { gain: 0.8 });

  // A1b · the hand snaps shut round the fruit
  add({ id: 'a1b-hand', at: a1b, cam: [560, 860], zoom: 0.06, note: 'extreme close: a faceless teal-sleeved hand with a gold armlet catches the falling fruit and its fingers snap shut around it, green glow leaking between the fingers, light rays fanning out over the dark cleft', draw: (lt) => {
    handShot(lt); P.grain(); P.border();
  } });
  cue(a1b + 0.12, 'pop', { gain: 0.75 });

  // A2 · the chief from behind holds it up against a blood-red sky
  add({ id: 'a2-turn', at: a2, cam: [540, 900], zoom: 0.05, note: 'the chief seen from behind (teal cloth, gold armlets, top knot, spear upright in the other hand) on a dark rock ledge, holding the glowing gooseberry up high against a blood-red banded sky with a low sun over dark hills (IMMORTALITY?)', draw: (lt) => {
    bloodRidge(lt);
    const s = 1.85, cx = 520, fy = 1400;
    const [hx, hy] = chiefHand(cx, fy, s, { pose: 'back', arm: 'up' });
    glow(hx, hy, 420, '190,240,110', 0.22);
    chief(cx, fy, s, lt, { pose: 'back', arm: 'up', spear: true, fruit: 1, shade: 0.35, wind: 1 });
    P.flash(0.6 * (1 - clamp(lt / 0.2)), '#F4B07A');
    P.tag('IMMORTALITY?', 540, 230, lt, 0.12, { size: 80, bg: A.blood, rot: -0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a2 + 0.05, 'swell', { gain: 0.45 });

  // A3 · mini map over the Dharmapuri poster + STOP 24 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Dharmapuri 24 / 38) over a Dharmapuri travel poster: pale sky, dusty blue far hills, bare grey-brown faceted rock hills, red earth, gold grass, olive tamarind trees; STOP 24 / 38 ticket', draw: (lt) => {
    dharmaLand(lt, { pan: lt * 20 });
    P.flash(0.5 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#2B2422');
    drawMini(ctx, TNS.TN, { ep: 24, lt, d: miniD, w: 620, h: 780, y: 740 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 24);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Dharmapuri (ep 24)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 24, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · dawn wide of Thagadur
  add({ id: 'a5-thagadur', at: a5, cam: [540, 980], zoom: 0.035, note: 'dawn wide: the Sangam hill-town Thagadur on a low hill (ochre earthen rampart with a darker top, corner towers, timber gate, thatched huts peeking over, smoke threads) between bare rock hills, red earth, tamarind trees, gold grass, slow pan (~2,000 YEARS AGO, THAGADUR)', draw: (lt, d) => {
    const pan = 70 * eio(clamp(lt / d)) - 35;
    dharmaLand(lt, { pan, town: true, townS: 1.15, y: 1120, sky: ['#C9D0D2', '#F2E3C0', '#F4CF98', '#EEAA76'], sun: [250, 840, 120], sunCol: '#FCE6B0' });
    P.tag('~2,000 YEARS AGO', 540, 300, lt, t.two - a5, { size: 66, bg: A.rampartDk, rot: -0.04 });
    P.tag('THAGADUR', 540, 470, lt, t.thag - a5, { size: 84, bg: A.teal, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.35 }); cue(t.two, 'pop', { gain: 0.4 }); cue(t.thag, 'pop', { gain: 0.55 });

  // A6 · the warrior on the rampart
  add({ id: 'a6-warrior', at: a6, cam: [540, 820], zoom: 0.035, note: 'low angle at golden hour: Adhiyaman (teal cloth, gold armlets and necklace, top knot) stands on the ochre rampart top, spear upright, his cloth and his plain teal banner on a tall pole streaming in the wind (ADHIYAMAN, WARRIOR CHIEF)', draw: (lt, d) => {
    rampartScene(lt, d);
    banner(860, 1176, 1.4, lt, { wind: -1 });
    chief(340, 1188, 1.8, lt, { pose: 'stand', spear: true, wind: 0.9 });
    P.tag('ADHIYAMAN', 540, 1300, lt, t.adhi - a6, { size: 70, bg: A.teal, rot: -0.03 });
    P.tag('WARRIOR CHIEF', 540, 1410, lt, t.war - a6, { size: 56, bg: A.blood, rot: 0.03 });
    P.vignette(0.25); P.grain(); P.border();
  } });
  cue(t.adhi, 'pop', { gain: 0.45 }); cue(t.war, 'drum', { gain: 0.5 });
}
