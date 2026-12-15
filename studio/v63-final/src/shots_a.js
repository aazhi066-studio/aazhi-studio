// v63 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #31 Tiruvannamalai: the last king of Padavedu (Sambuvarayas, ~1362).
// Episode devices: THE PALM LEAF (the story is being written) + THE CROWN (the green king's plain gold crown).
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                              colour code (ART.md). forest[4] mist hillsBlue[2] stone stoneSh stoneHi day[3] night[2] fire[3]
//                                  smoke leaf leafDk groove room[2] glow moon moonSky king kampana army armyDk eleph caparison
//                                  gangadevi gold  + extras: ink cream crimson steel board (cover-board wood) clay skin
//   crown(x, y, s, lt, o={})       plain gold crown centred at x,y (band centre), ~110*s wide, ~80*s tall; band + 5 rounded
//                                  points, no emblem. o.rot (rad), o.a alpha, o.col (gold), o.tint [hex,k].
//   elephant(x, y, s, lt, o={})    flat gouache war elephant, y = feet line. o.view 'side' (default; faces RIGHT, ~470*s long,
//                                  ~350*s tall at the back, rider head ~ y-520*s) | 'front' (~380*s wide, ~420*s tall, rider
//                                  head ~ y-560*s). o.walk bool (sway + bob + leg cycle from lt), o.phase (cycle offset 0..1),
//                                  o.speed (cycle rate, default 1), o.rider bool (faceless indigo rider), o.kampana bool (rider is
//                                  Kampana: gold-banded turban + plain sword), o.spear bool (rider holds a plain spear),
//                                  o.flip (side view faces LEFT), o.a alpha, o.tint [hex,k] colour wash (e.g. [C.night,.6] or a
//                                  silhouette: [C.armyDk,1]).
//   palmLeaf(x, y, w, h, lt, o={}) one long pale palm leaf centred at x,y (w x h, ends curve up slightly), two string holes at
//                                  x = +-0.28w, o.grooves 0..1 unreadable wavy groove writing drawn left->right row by row
//                                  (o.rows 5-7, default 6; o.seed varies the pattern), o.rot, o.flip 0..1 (turns over like a
//                                  page: scaleY = |cos(pi*flip)| with shading mid-turn), o.a, o.cord bool (a cord through the
//                                  left hole), o.tint [hex,k]. Returns nothing. Leaf-local coords: (0,0) centre, x along it.
//   lamp(x, y, s, lt, o={})        small clay oil lamp, y = base, flame tip ~ y-120*s, flickering; soft warm radial glow
//                                  (o.glow radius multiplier, default 1, 0 = none; o.a alpha).
//   fortHill(lt, o={})             PADAVEDU background (full frame): banded sky o.sky (default C.day) + sun o.sun [x,y,r]|null,
//                                  blue-green Javadhu hill layers, a rocky forest hill centre with rough stone walls + 3 round
//                                  towers wrapping its top, jungle canopy + mist, and layered foreground jungle leaf planes that
//                                  part with o.reveal 0..1 (default 1; 0 = fort hidden). o.night bool (siege night palette +
//                                  stars, fire glow on walls; o.fire 0..1, default 1 at night), o.moon bool (moonlit night, no
//                                  fire: for the ending), o.wallBreak 0..1 (right wall section crumbles, stones drop, rubble),
//                                  o.pan px (parallax: + moves scene right), o.leaves bool (default true: draw the leaf planes).
//                                  Returns geometry in screen px: { towers:[[x,yTop,r]x3], wallTop(x)->y, gate:[x,y],
//                                  breach:[x,y], foot:y } (the breach is between the centre and right towers).
//   a1Crown(lt)                    the hook (full frame incl. shake; caller adds P.grain(); P.border()). Continuous for lt in
//                                  [-2, 1.2]: siege-night forest, the burning fort far behind, dark leaves rushing past the
//                                  camera, the green king's plain gold crown tumbling down (already falling + spinning at 0),
//                                  hits a stone at lt 0.7: orange burst + shake, bounces and rolls.
//   EXTRAS: glow(x,y,r,rgb,a) radial glow | embers(x,y,w,h,lt,n,a) rising sparks | leafCluster(x,y,s,rot,col,lt,seed) one
//           big jungle leaf spray | birds(x,y,lt,n,s,col) small flapping V birds
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  forest: ['#1F3B2C', '#2F5A3C', '#4C7A45', '#7FA05A'], mist: '#CFE0C8', hillsBlue: ['#5E7F86', '#3F5F66'],
  stone: '#9A8F80', stoneSh: '#6E655B', stoneHi: '#C2B6A3',
  day: ['#F6D38E', '#F0B46A', '#E69A5E'], night: ['#141A2E', '#2A2440'], fire: ['#FFD15C', '#F59A3A', '#E0553A'], smoke: '#5A5560',
  leaf: '#E9D49A', leafDk: '#C9AE6A', groove: '#6B4A2E', room: ['#2A1A14', '#4A2C1E'], glow: '#F4B860',
  moon: '#F3EBD0', moonSky: '#16182E',
  king: '#2F6B4F', kampana: '#3B3F8F', army: '#4A4F7A', armyDk: '#2E3152', eleph: '#7D7F8C', caparison: '#3B3F8F',
  gangadevi: '#B5475F', gold: '#E9B23C',
  ink: '#1C1A22', cream: '#F6ECD2', crimson: '#B3202F', steel: '#E6E2D8', board: '#6B4A2E', clay: '#9A5434', skin: '#5E4034',
};
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const tinter = (o = {}) => { const tn = o.tint || null; return (c) => (tn ? mix(c, tn[0], tn[1]) : c); };
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');

export function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  if (rgb[0] === '#') rgb = hexRgb(rgb);
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function embers(x, y, w, h, lt, n = 24, a = 1) {
  if (a <= 0) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const q = fract(lt * (0.25 + rnd(i * 3.3) * 0.3) + rnd(i * 7.1));
    const ex = x + (rnd(i) - 0.5) * w + Math.sin(lt * 2 + i) * 22 * q, ey = y - q * h;
    ctx.globalAlpha = a * (1 - q) * Math.min(1, q * 8);
    ctx.fillStyle = C.fire[i % 3];
    const r = 3 + rnd(i * 5.5) * 4; ctx.fillRect(ex - r / 2, ey - r / 2, r, r);
  }
  ctx.restore();
}
export function birds(x, y, lt, n = 5, s = 1, col = '#2A2A30') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 5 * s;
  for (let i = 0; i < n; i++) {
    const bx = x + (rnd(i * 2.1) - 0.5) * 260 * s + lt * 40 * s, by = y + (rnd(i * 4.7) - 0.5) * 140 * s + Math.sin(lt * 1.5 + i) * 10 * s;
    const f = Math.sin(lt * 9 + i * 1.7) * 10 * s, ww = (12 + rnd(i) * 6) * s;
    ctx.beginPath(); ctx.moveTo(bx - ww, by - f); ctx.quadraticCurveTo(bx - ww * 0.4, by - 4 * s, bx, by + 3 * s); ctx.quadraticCurveTo(bx + ww * 0.4, by - 4 * s, bx + ww, by - f); ctx.stroke();
  }
  ctx.restore();
}
// one big jungle leaf spray (5-7 long pointed leaves radiating from x,y in direction rot), with pale midribs
export function leafCluster(x, y, s, rot, col, lt = 0, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(lt * 1.1 + seed) * 0.035); ctx.scale(s, s);
  const n = 5 + Math.floor(rnd(seed) * 3), mid = mix(col, '#FFFFFF', 0.12);
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 1.5 + (rnd(seed * 3 + i) - 0.5) * 0.2 + Math.sin(lt * 1.7 + i + seed) * 0.03;
    const len = 300 + rnd(seed * 5 + i) * 180, wd = 70 + rnd(seed * 7 + i) * 40;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = i % 2 ? col : mix(col, '#000000', 0.12);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.3, -wd, len * 0.75, -wd * 0.7, len, 0);
    ctx.bezierCurveTo(len * 0.75, wd * 0.55, len * 0.3, wd * 0.8, 0, 0); ctx.fill();
    ctx.globalAlpha *= 0.35; stroke([[10, 0], [len * 0.5, -wd * 0.08], [len * 0.95, 0]], mid, 5);
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= CROWN
export function crown(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), gold = tn(o.col || C.gold), dk = mix(gold, '#5A3A10', 0.4), hi = mix(gold, '#FFF4C8', 0.45);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // 5 rounded points (outer two lower)
  const pts = [-44, -22, 0, 22, 44], hts = [40, 54, 62, 54, 40];
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(-54, -8);
  for (let i = 0; i < 5; i++) { const px = pts[i], ph = hts[i]; ctx.lineTo(px - 9, -20); ctx.lineTo(px - 4, -ph + 6); ctx.lineTo(px + 4, -ph + 6); ctx.lineTo(px + 9, -20); }
  ctx.lineTo(54, -8); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) circ(pts[i], -hts[i] + 4, 8, gold);
  // shading on the right half of the points
  ctx.save(); ctx.globalAlpha *= 0.35; for (let i = 0; i < 5; i++) poly([[pts[i], -hts[i] + 2], [pts[i] + 9, -20], [pts[i], -20]], dk); ctx.restore();
  // band
  ctx.fillStyle = gold; ctx.beginPath(); ctx.roundRect(-56, -14, 112, 30, 6); ctx.fill();
  ctx.fillStyle = dk; ctx.beginPath(); ctx.roundRect(-56, 6, 112, 10, [0, 0, 6, 6]); ctx.fill();
  ctx.fillStyle = hi; ctx.fillRect(-48, -10, 70, 4);
  ctx.restore();
}

// ======================================================================= ELEPHANT
function eleRider(tn, lt, o, x0, y0, sc) {
  const col = tn(o.kampana ? C.kampana : C.army), dk = mix(col, '#0A0A18', 0.35);
  ctx.save(); ctx.translate(x0, y0); ctx.scale(sc, sc);
  // legs astride
  stroke([[-6, 0], [-30, 40], [-26, 80]], dk, 20); stroke([[6, 0], [30, 40], [26, 80]], dk, 20);
  // torso
  poly([[-34, 6], [34, 6], [28, -70], [-28, -70]], col);
  // arms
  stroke([[-28, -60], [-44, -20], [-30, 8]], col, 16);
  if (o.spear) {
    stroke([[28, -60], [46, -30]], col, 16);
    stroke([[50, 40], [50, -210]], tn('#2A2430'), 6); poly([[44, -206], [50, -246], [56, -206]], tn(C.steel));
  } else stroke([[28, -60], [44, -20], [30, 8]], col, 16);
  if (o.kampana) { stroke([[-36, -2], [-70, 46]], tn(C.steel), 7); circ(-34, -4, 6, tn(C.gold)); }
  // faceless head
  circ(0, -96, 25, dk);
  if (o.kampana) {
    ell(0, -114, 31, 18, col); ctx.fillStyle = tn(C.gold); ctx.fillRect(-31, -112, 62, 7);
    ell(0, -128, 16, 10, col);
  } else {
    ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(0, -104, 29, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}
export function elephant(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), body = tn(C.eleph), sh = mix(body, '#20202A', 0.3), far = mix(body, '#20202A', 0.45), hi = mix(body, '#FFFFFF', 0.12);
  const cap = tn(C.caparison), capDk = mix(cap, '#000000', 0.25), gold = tn(C.gold), tusk = tn('#EFE6D2');
  const walk = !!o.walk, ph = (lt * 0.9 * (o.speed ?? 1) + (o.phase ?? 0)) * TAU;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  // ground shadow
  ctx.save(); ctx.globalAlpha *= 0.25; ell(0, 4 * s, (o.view === 'front' ? 210 : 260) * s, 18 * s, '#1A1410'); ctx.restore();
  ctx.scale(o.flip && o.view !== 'front' ? -s : s, s);
  if (o.view === 'front') {
    const sway = walk ? Math.sin(ph) * 0.035 : 0, bob = walk ? Math.abs(Math.sin(ph)) * -8 : 0;
    const lift = (k) => (walk ? Math.max(0, Math.sin(ph + k)) * 26 : 0);
    // back legs (peek out, darker)
    for (const sx of [-1, 1]) { const l = lift(sx > 0 ? 0 : Math.PI); ctx.fillStyle = far; ctx.beginPath(); ctx.roundRect(sx * 118 - 28, -170 - l, 56, 160, 16); ctx.fill(); }
    ctx.save(); ctx.translate(0, bob); ctx.rotate(sway);
    // body
    ell(0, -270, 175, 140, body);
    // caparison drape over the back (plain, gold hem)
    poly([[-178, -300], [-150, -380], [150, -380], [178, -300], [168, -205], [-168, -205]], cap);
    stroke([[-168, -212], [168, -212]], gold, 8);
    // front legs
    for (const sx of [-1, 1]) {
      const l = lift(sx > 0 ? Math.PI : 0);
      ctx.fillStyle = sx < 0 ? body : sh; ctx.beginPath(); ctx.roundRect(sx * 70 - 38, -200, 76, 200 - bob - l * 0.4, 20); ctx.fill();
      ctx.fillStyle = mix(body, '#EFE6D2', 0.35); ctx.beginPath(); ctx.ellipse(sx * 70, -6 - bob - l * 0.4, 36, 8, 0, 0, Math.PI); ctx.fill();
    }
    // ears (flap)
    const flap = 1 + Math.sin(lt * 2.2) * 0.06;
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 95, -300); ctx.scale(flap, 1); ell(sx * 60, 0, 85, 115, sx < 0 ? hi : sh, sx * 0.15); ell(sx * 64, 4, 66, 94, sx < 0 ? body : mix(sh, '#000', 0.05), sx * 0.15); ctx.restore(); }
    // head dome
    ell(0, -305, 96, 104, body); ell(-26, -335, 40, 50, hi);
    // forehead cloth (plain)
    poly([[-54, -390], [54, -390], [46, -300], [0, -280], [-46, -300]], cap); stroke([[-46, -300], [0, -280], [46, -300]], gold, 6);
    // tusks
    ctx.fillStyle = tusk;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 34, -225); ctx.quadraticCurveTo(sx * 70, -160, sx * 52, -120); ctx.quadraticCurveTo(sx * 50, -170, sx * 20, -215); ctx.closePath(); ctx.fill(); }
    // trunk
    const sw = Math.sin(lt * 1.6 + (o.phase ?? 0) * 3) * 20;
    const tr = []; for (let i = 0; i <= 10; i++) { const q = i / 10; tr.push([sw * q * q + Math.sin(q * 3) * 6, -240 + q * 205 - (q > 0.85 ? (q - 0.85) * 120 : 0)]); }
    for (let i = 0; i < 10; i++) stroke([tr[i], tr[i + 1]], body, 54 - i * 3.4);
    for (let i = 2; i < 9; i++) { ctx.save(); ctx.globalAlpha *= 0.3; stroke([[tr[i][0] - 14 + i, tr[i][1]], [tr[i][0] + 14 - i, tr[i][1]]], sh, 3); ctx.restore(); }
    if (o.rider) eleRider(tn, lt, o, 0, -385, 1.05);
    ctx.restore();
  } else {
    const bob = walk ? Math.sin(ph * 2) * 4 : 0;
    const legs = [[-118, 0.5, far], [78, 0, far], [-80, 0, body], [118, 0.5, body]];
    const drawLeg = ([lx, off, col]) => {
      const q = ph + off * TAU, sw = walk ? Math.sin(q) * 22 : 0, l = walk ? Math.max(0, Math.cos(q)) * 24 : 0;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(lx - 30, -170 + bob); ctx.lineTo(lx + 30, -170 + bob); ctx.lineTo(lx + 28 + sw, -l); ctx.lineTo(lx - 30 + sw, -l); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mix(col, '#EFE6D2', 0.3); ctx.fillRect(lx - 30 + sw, -10 - l, 58, 10);
    };
    drawLeg(legs[0]); drawLeg(legs[1]);
    ctx.save(); ctx.translate(0, bob);
    // tail
    stroke([[-185, -270], [-205, -200 + Math.sin(lt * 2) * 6], [-200, -150]], sh, 8);
    // body
    ctx.fillStyle = body; ctx.beginPath();
    ctx.moveTo(-190, -230); ctx.bezierCurveTo(-200, -320, -110, -350, -10, -350); ctx.bezierCurveTo(90, -352, 150, -330, 170, -270);
    ctx.bezierCurveTo(180, -200, 150, -150, 90, -150); ctx.lineTo(-130, -150); ctx.bezierCurveTo(-170, -150, -186, -190, -190, -230); ctx.fill();
    ctx.save(); ctx.clip(); ell(0, -140, 230, 40, sh); ctx.restore();
    // caparison (plain indigo with a gold hem)
    poly([[-130, -335], [90, -340], [104, -200], [-140, -196]], cap);
    stroke([[-140, -204], [104, -208]], gold, 8); poly([[-130, -335], [90, -340], [92, -318], [-132, -314]], capDk);
    ctx.restore();
    drawLeg(legs[2]); drawLeg(legs[3]);
    ctx.save(); ctx.translate(0, bob);
    // head + ear
    const nod = walk ? Math.sin(ph * 2 + 1) * 0.03 : 0;
    ctx.save(); ctx.translate(150, -280); ctx.rotate(nod);
    ell(48, -10, 90, 92, body); ell(30, -48, 40, 30, hi);
    // trunk
    const sw = Math.sin(lt * 1.6 + (o.phase ?? 0) * 3) * 16;
    const tr = []; for (let i = 0; i <= 10; i++) { const q = i / 10; tr.push([110 + q * 30 + sw * q * q, 20 + q * 220 - (q > 0.8 ? (q - 0.8) * 140 : 0)]); }
    for (let i = 0; i < 10; i++) stroke([tr[i], tr[i + 1]], body, 54 - i * 3.6);
    // tusk
    ctx.fillStyle = tusk; ctx.beginPath(); ctx.moveTo(96, 44); ctx.quadraticCurveTo(150, 110, 196, 96); ctx.quadraticCurveTo(150, 90, 112, 34); ctx.closePath(); ctx.fill();
    // ear (over the head-neck joint), plain forehead cloth
    ell(6, 6, 66, 92, sh, 0.1);
    poly([[50, -96], [124, -70], [120, 0], [70, -20]], cap); stroke([[70, -20], [120, 0]], gold, 6);
    ctx.restore();
    if (o.rider) eleRider(tn, lt, o, -10, -348, 1.05);
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= PALM LEAF
export function palmLeaf(x, y, w, h, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o);
  const fl = o.flip || 0, sy = Math.max(0.02, Math.abs(Math.cos(Math.PI * fl))), turning = 1 - sy;
  const leaf = tn(mix(C.leaf, '#8A7040', turning * 0.35)), dk = tn(C.leafDk), grv = tn(C.groove);
  const curve = o.curve ?? h * 0.16, hw = w / 2;
  const yo = (px) => { const u = px / hw; return -curve * u * u + curve * 0.35; };
  const hh = (px, k = 1) => { const u = Math.abs(px / hw); return (h / 2) * k * Math.pow(Math.max(0, 1 - Math.pow(u, 10)), 0.5); };
  const outline = (k) => {
    ctx.beginPath(); const N = 48;
    for (let i = 0; i <= N; i++) { const px = -hw + (w * i) / N; const yy = yo(px) - hh(px, k); i ? ctx.lineTo(px, yy) : ctx.moveTo(px, yy); }
    for (let i = N; i >= 0; i--) { const px = -hw + (w * i) / N; ctx.lineTo(px, yo(px) + hh(px, k)); }
    ctx.closePath();
  };
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(1, sy);
  // drop shadow (flat, offset)
  ctx.save(); ctx.globalAlpha *= 0.28; ctx.translate(10, 14); outline(1); ctx.fillStyle = '#1A0E08'; ctx.fill(); ctx.restore();
  outline(1); ctx.fillStyle = dk; ctx.fill();
  outline(0.84); ctx.fillStyle = leaf; ctx.fill();
  // lengthwise fibres
  ctx.save(); ctx.globalAlpha *= 0.28;
  for (let k = -2; k <= 2; k++) { const pts = []; for (let i = 0; i <= 24; i++) { const px = -hw * 0.94 + (w * 0.94 * i) / 24; pts.push([px, yo(px) + k * h * 0.17 + Math.sin(i * 0.9 + k) * 1.5]); } stroke(pts, dk, 2); }
  ctx.restore();
  // grooves (unreadable wavy writing, never letters)
  const g = clamp(o.grooves ?? 0);
  if (g > 0) {
    const rows = o.rows || 6, seed = o.seed || 1, x0 = -hw * 0.86, x1 = hw * 0.86, holes = [-0.28 * w, 0.28 * w];
    ctx.save(); ctx.strokeStyle = grv; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.5, h * 0.022);
    ctx.globalAlpha *= 0.85;
    const total = g * rows;
    for (let r = 0; r < rows; r++) {
      const pr = clamp(total - r); if (pr <= 0) break;
      const ry = (r / (rows - 1) - 0.5) * h * 0.66, xEnd = lerp(x0, x1, pr), amp = h * 0.035;
      let px = x0 + rnd(seed * 11 + r) * w * 0.02, wi = 0;
      while (px < xEnd) {
        const len = w * (0.035 + rnd(seed * 31 + r * 17 + wi) * 0.07), gap = w * 0.014;
        let ex = Math.min(px + len, xEnd);
        // keep clear of the string holes
        let skip = false; for (const hx of holes) if (px < hx + h * 0.12 && ex > hx - h * 0.12) { if (px < hx - h * 0.12) ex = hx - h * 0.12; else { px = hx + h * 0.12; skip = true; } }
        if (!skip && ex > px + 2) {
          const f = 0.09 + rnd(seed * 7 + wi + r) * 0.05, phs = rnd(seed + wi * 3 + r) * TAU;
          ctx.beginPath();
          for (let q = px; q <= ex; q += 2.5) {
            const yy = yo(q) + ry + Math.sin(q * f * (12 / h) * 8 + phs) * amp * 0.8 + Math.sin(q * f * (12 / h) * 21 + phs) * amp * 0.35;
            q === px ? ctx.moveTo(q, yy) : ctx.lineTo(q, yy);
          }
          ctx.stroke();
        }
        if (!skip) px = ex + gap;
        wi++;
        if (wi > 400) break;
      }
    }
    ctx.restore();
  }
  // two string holes
  for (const hx of [-0.28 * w, 0.28 * w]) { circ(hx, yo(hx), h * 0.07, dk); circ(hx, yo(hx), h * 0.045, tn('#2A1A10')); }
  if (o.cord) { const hx = -0.28 * w; stroke([[hx, yo(hx)], [hx - 20, yo(hx) + h * 0.6 + Math.sin(lt * 1.5) * 6], [hx - 6, yo(hx) + h * 1.2]], tn('#8A3A2A'), Math.max(2, h * 0.03)); }
  // mid-turn shading
  if (turning > 0.05) { ctx.save(); ctx.globalAlpha *= turning * 0.35; outline(1); ctx.fillStyle = '#2A1A10'; ctx.fill(); ctx.restore(); }
  ctx.restore();
}

// ======================================================================= LAMP
export function lamp(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const fl = 1 + Math.sin(lt * 13.1) * 0.07 + Math.sin(lt * 23.7 + 1) * 0.05 + Math.sin(lt * 5.3) * 0.04;
  const sway = Math.sin(lt * 3.7) * 0.08 + Math.sin(lt * 9.1) * 0.03;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  const gr = (o.glow ?? 1) * 340 * s * (0.97 + 0.03 * fl);
  if (gr > 0) { glow(0, -100 * s, gr, '244,184,96', 0.42); glow(0, -100 * s, gr * 0.4, '255,209,92', 0.35); }
  ctx.scale(s, s);
  // clay dish with a pinched spout to the right
  ell(0, 4, 78, 10, 'rgba(10,5,3,0.35)');
  ctx.fillStyle = C.clay; ctx.beginPath(); ctx.moveTo(-70, -38); ctx.quadraticCurveTo(-64, 2, 0, 2); ctx.quadraticCurveTo(52, 2, 70, -30); ctx.lineTo(104, -46); ctx.lineTo(62, -44); ctx.closePath(); ctx.fill();
  ell(-2, -40, 70, 14, mix(C.clay, '#000', 0.35)); ell(-2, -42, 60, 9, '#3A2010');
  ctx.fillStyle = mix(C.clay, '#F4B860', 0.3); ctx.fillRect(-56, -30, 34, 6);
  // wick + flame
  stroke([[86, -44], [92, -54]], '#2A1A10', 6);
  ctx.save(); ctx.translate(92, -54); ctx.rotate(sway); ctx.scale(1, fl);
  const fh = 66;
  ctx.fillStyle = C.fire[2]; ctx.beginPath(); ctx.moveTo(0, -fh); ctx.bezierCurveTo(14, -fh * 0.5, 18, -6, 0, 4); ctx.bezierCurveTo(-18, -6, -14, -fh * 0.5, 0, -fh); ctx.fill();
  ctx.fillStyle = C.fire[1]; ctx.beginPath(); ctx.moveTo(0, -fh * 0.82); ctx.bezierCurveTo(11, -fh * 0.42, 13, -4, 0, 2); ctx.bezierCurveTo(-13, -4, -11, -fh * 0.42, 0, -fh * 0.82); ctx.fill();
  ctx.fillStyle = C.fire[0]; ctx.beginPath(); ctx.moveTo(0, -fh * 0.55); ctx.bezierCurveTo(7, -fh * 0.3, 8, -3, 0, 0); ctx.bezierCurveTo(-8, -3, -7, -fh * 0.3, 0, -fh * 0.55); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ======================================================================= PADAVEDU FORT HILL
const HX = 545, HCY = 760, HRX = 270, HRY = 70, WALLH = 92; // wall ellipse (screen px, before pan)
function wallTopAt(x, wb, k) {
  // front arc of the wall ellipse
  const u = clamp((x - HX) / HRX, -1, 1), y = HCY + HRY * Math.sqrt(1 - u * u) - WALLH;
  // the breach notch between the centre and right towers
  const bx = HX + 150, bd = Math.max(0, 1 - Math.abs(x - bx) / 70) * wb * 78;
  return y + bd + (rnd(Math.floor(x / 26) + k) - 0.5) * 6;
}
export function fortHill(lt = 0, o = {}) {
  const night = !!o.night, moon = !!o.moon, dark = night || moon, fire = night ? (o.fire ?? 1) : 0;
  const reveal = clamp(o.reveal ?? 1), wb = clamp(o.wallBreak ?? 0), pan = o.pan || 0;
  const nt = (c, k = 0.58) => (dark ? mix(c, moon ? C.moonSky : C.night[0], k) : c);
  // ---- sky
  if (night) P.bg(lt, { bands: o.sky || [C.night[0], '#1E1F36', C.night[1], '#3A2A44'], sun: o.sun === undefined ? null : o.sun, sunCol: C.moon });
  else if (moon) P.bg(lt, { bands: o.sky || [C.moonSky, '#1D2140', '#262A4C'], sun: o.sun === undefined ? [780, 380, 92] : o.sun, sunCol: C.moon });
  else P.bg(lt, { bands: o.sky || C.day, sun: o.sun === undefined ? [790, 430, 120] : o.sun, sunCol: '#FBE3A1' });
  if (dark) for (let i = 0; i < 70; i++) { const sx = rnd(i * 1.3) * W, sy = rnd(i + 77) * 820, sa = 0.3 + 0.3 * Math.sin(lt * 2.5 + i); ctx.fillStyle = `rgba(243,235,208,${sa})`; ctx.fillRect(sx, sy, 4, 4); }
  if (night && fire > 0) { ctx.save(); ctx.globalAlpha = 0.35 * fire; ctx.fillStyle = '#5A2A30'; ctx.fillRect(-300, 700, W + 600, 500); ctx.restore(); }
  // ---- far Javadhu hills
  ctx.save(); ctx.translate(pan * 0.25, 0);
  const ridge = (y0, amp, seed, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed)) - amp * 0.35 * Math.sin(x * 0.017 + seed * 2)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill(); };
  ridge(860, 150, 1.3, nt(mix(C.hillsBlue[0], C.mist, 0.35)));
  ridge(960, 120, 4.1, nt(C.hillsBlue[0]));
  if (!dark) { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = C.mist; ctx.fillRect(-300, 930 + Math.sin(lt * 0.5) * 6, W + 600, 70); ctx.restore(); }
  ridge(1060, 90, 2.7, nt(C.hillsBlue[1]));
  ctx.restore();
  // ---- the rocky forest hill + walls (mid layer)
  ctx.save(); ctx.translate(pan * 0.55, 0);
  const rockC = nt(C.stoneSh, 0.62), rockHi = nt(mix(C.stone, C.forest[2], 0.25), 0.62);
  poly([[60, 1400], [150, 1120], [250, 950], [310, 800], [400, 700], [520, 660], [650, 670], [760, 720], [840, 820], [930, 980], [1020, 1180], [1080, 1400]], rockC);
  poly([[250, 950], [310, 800], [400, 700], [470, 690], [420, 820], [360, 960], [300, 1100]], rockHi);
  poly([[650, 670], [760, 720], [800, 790], [720, 760], [640, 700]], rockHi);
  // boulder facets
  for (const [bx, by, r] of [[230, 1040, 70], [860, 930, 60], [960, 1120, 80], [330, 900, 46]]) { ell(bx, by, r * 1.3, r, nt(C.stone, 0.6)); ell(bx - r * 0.3, by - r * 0.35, r * 0.6, r * 0.4, nt(C.stoneHi, 0.6)); }
  // back wall (behind the hilltop)
  const backY = (x) => { const u = clamp((x - HX) / HRX, -1, 1); return HCY - HRY * Math.sqrt(1 - u * u) - WALLH * 0.8; };
  ctx.fillStyle = nt(C.stoneSh, 0.6); ctx.beginPath(); ctx.moveTo(HX - HRX, HCY);
  for (let x = HX - HRX; x <= HX + HRX; x += 10) ctx.lineTo(x, backY(x) + (rnd(Math.floor(x / 22)) - 0.5) * 6);
  ctx.lineTo(HX + HRX, HCY); ctx.closePath(); ctx.fill();
  // hilltop inside the walls (trees)
  for (let i = 0; i < 9; i++) { const tx = HX - 220 + i * 55, ty = HCY - 40 + Math.sin(i * 2.1) * 12; ell(tx, ty, 48, 34, nt(C.forest[i % 2 ? 1 : 2])); }
  // fire glow behind walls
  if (fire > 0) {
    for (let i = 0; i < 5; i++) { const fx = HX - 200 + i * 100, fy = HCY - 60, fk = 0.5 + 0.25 * Math.sin(lt * 7 + i * 2) + 0.15 * Math.sin(lt * 13 + i); glow(fx, fy, 220 * (0.9 + 0.1 * fk), '245,154,58', 0.55 * fire * fk); }
    // flame tongues behind the wall
    for (let i = 0; i < 8; i++) {
      const fx = HX - 230 + i * 62 + rnd(i) * 20, fy = wallTopAt(fx, 0, 3) + 10, fh = (60 + rnd(i * 3) * 70) * (0.8 + 0.2 * Math.sin(lt * 9 + i * 1.7)) * fire;
      ctx.fillStyle = C.fire[2]; ctx.beginPath(); ctx.moveTo(fx - 26, fy); ctx.quadraticCurveTo(fx - 10, fy - fh * 0.6, fx + Math.sin(lt * 6 + i) * 10, fy - fh); ctx.quadraticCurveTo(fx + 12, fy - fh * 0.5, fx + 26, fy); ctx.fill();
      ctx.fillStyle = C.fire[0]; ctx.beginPath(); ctx.moveTo(fx - 12, fy); ctx.quadraticCurveTo(fx - 4, fy - fh * 0.35, fx + Math.sin(lt * 6 + i) * 6, fy - fh * 0.6); ctx.quadraticCurveTo(fx + 6, fy - fh * 0.3, fx + 12, fy); ctx.fill();
    }
  }
  // front wall band
  const wallC = nt(C.stone, 0.55), wallSh = nt(C.stoneSh, 0.55), wallHi = nt(C.stoneHi, 0.55);
  const fy = (x) => { const u = clamp((x - HX) / HRX, -1, 1); return HCY + HRY * Math.sqrt(1 - u * u); };
  ctx.fillStyle = wallC; ctx.beginPath(); ctx.moveTo(HX - HRX, fy(HX - HRX) + 30);
  for (let x = HX - HRX; x <= HX + HRX; x += 6) ctx.lineTo(x, wallTopAt(x, wb, 0));
  for (let x = HX + HRX; x >= HX - HRX; x -= 12) ctx.lineTo(x, fy(x) + 30);
  ctx.closePath(); ctx.fill();
  // crenellations (rough)
  for (let x = HX - HRX + 14; x < HX + HRX - 10; x += 34) { const ty = wallTopAt(x, wb, 0); if (Math.abs(x - (HX + 150)) < 75 * wb + 5 && wb > 0.05) continue; ctx.fillStyle = wallC; ctx.fillRect(x - 10, ty - 18, 20, 20); }
  // stone courses (rough blocks) + shading at the base
  ctx.save(); ctx.globalAlpha = 0.45;
  for (let r = 0; r < 4; r++) for (let x = HX - HRX + (r % 2) * 20; x < HX + HRX; x += 40 + rnd(r * 9 + x) * 14) { const y0 = wallTopAt(x, 0, 0) + 22 + r * 24; if (y0 > fy(x) + 24) continue; if (wb > 0.05 && Math.abs(x - (HX + 150)) < 70) continue; ctx.fillStyle = r % 2 ? wallSh : wallHi; ctx.fillRect(x, y0, 30 + rnd(x + r) * 10, 6); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = wallSh; ctx.beginPath(); for (let x = HX - HRX; x <= HX + HRX; x += 12) ctx.lineTo(x, fy(x) - 4); for (let x = HX + HRX; x >= HX - HRX; x -= 12) ctx.lineTo(x, fy(x) + 30); ctx.fill(); ctx.restore();
  // fire rim light on the wall
  if (fire > 0) { ctx.save(); ctx.globalAlpha = 0.5 * fire * (0.8 + 0.2 * Math.sin(lt * 8)); for (let x = HX - HRX; x <= HX + HRX; x += 6) { const ty = wallTopAt(x, wb, 0); ctx.fillStyle = C.fire[1]; ctx.fillRect(x, ty, 7, 7); } ctx.restore(); }
  // gate (dark arch under the centre tower, right of it)
  const gx = HX - 70, gy = fy(gx) + 30;
  ctx.fillStyle = nt('#2A2420', 0.4); ctx.beginPath(); ctx.moveTo(gx - 34, gy); ctx.lineTo(gx - 34, gy - 60); ctx.arc(gx, gy - 60, 34, Math.PI, 0); ctx.lineTo(gx + 34, gy); ctx.fill();
  // three round towers
  const towers = [[HX - HRX + 10, 1.0], [HX + 40, 1.15], [HX + HRX - 10, 1.0]].map(([tx, k]) => {
    const r = 46 * k, base = fy(tx) + 34, top = wallTopAt(tx, 0, 0) - 60 * k;
    ctx.fillStyle = wallC; ctx.fillRect(tx - r, top, r * 2, base - top);
    ctx.fillStyle = wallSh; ctx.fillRect(tx + r * 0.3, top, r * 0.7, base - top);
    ctx.fillStyle = wallHi; ctx.fillRect(tx - r * 0.75, top + 10, r * 0.25, base - top - 10);
    ell(tx, base, r, r * 0.3, wallSh);
    // rounded merlons
    for (let i = -2; i <= 2; i++) { const mx = tx + i * r * 0.42; ctx.fillStyle = i > 0 ? wallSh : wallC; ctx.beginPath(); ctx.arc(mx, top, r * 0.19, Math.PI, 0); ctx.fillRect(mx - r * 0.19, top, r * 0.38, 2); ctx.fill(); }
    ell(tx, top, r, r * 0.22, nt(C.stoneHi, 0.6));
    ctx.fillStyle = nt('#2A2420', 0.4); ctx.fillRect(tx - 6, top + 40 * k, 12, 22 * k);
    if (fire > 0) glow(tx, top + 30, 70, '255,209,92', 0.25 * fire * (0.8 + 0.2 * Math.sin(lt * 9 + tx)));
    return [tx + pan * 0.55, top, r];
  });
  // falling stones + rubble at the breach
  const bx = HX + 150, by = wallTopAt(bx, 0, 0);
  if (wb > 0) {
    for (let i = 0; i < 12; i++) {
      const st = rnd(i * 4.1) * 0.35, k = clamp((wb - st) / (1 - st)); if (k <= 0) continue;
      const sx = bx + (rnd(i * 2.3) - 0.5) * 120 + k * (rnd(i * 5.1) - 0.5) * 140, sy = by + 20 + rnd(i) * 40 + k * k * (260 + rnd(i * 9) * 140);
      if (k >= 1) continue;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(k * (3 + rnd(i) * 5)); const r = 12 + rnd(i * 3.7) * 16;
      poly([[-r, -r * 0.7], [r * 0.8, -r], [r, r * 0.6], [-r * 0.6, r]], i % 3 ? wallC : wallSh); ctx.restore();
    }
    // rubble cone grows at the wall foot
    const rh = eo(wb) * 70; const rb = fy(bx) + 34;
    poly([[bx - 120, rb + 10], [bx - 40, rb - rh], [bx + 30, rb - rh * 0.9], [bx + 120, rb + 10]], wallSh);
    for (let i = 0; i < 7; i++) ell(bx - 80 + i * 26, rb - rh * 0.4 * Math.sin((i / 6) * Math.PI) + 4, 16, 11, i % 2 ? wallC : wallHi);
  }
  ctx.restore();
  // ---- jungle canopy at the hill foot + mist
  ctx.save(); ctx.translate(pan * 0.75, 0);
  for (let i = 0; i < 18; i++) { const tx = -60 + i * 70, ty = 1180 + Math.sin(i * 1.9) * 40; ell(tx, ty, 90, 70, nt(C.forest[i % 3 === 0 ? 2 : 1])); ell(tx - 20, ty - 26, 46, 30, nt(C.forest[3], 0.65)); }
  ctx.fillStyle = nt(C.forest[1]); ctx.fillRect(-300, 1220, W + 600, H);
  for (let i = 0; i < 14; i++) { const tx = -40 + i * 86, ty = 1290 + Math.sin(i * 2.7) * 30; ell(tx, ty, 110, 80, nt(C.forest[i % 2 ? 0 : 1])); }
  ctx.fillStyle = nt(C.forest[0]); ctx.fillRect(-300, 1340, W + 600, H);
  if (!dark) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = C.mist; ctx.fillRect(-300, 1150 + Math.sin(lt * 0.7) * 8, W + 600, 50); ctx.globalAlpha = 0.25; ctx.fillRect(-300, 1260 + Math.sin(lt * 0.6 + 1) * 8, W + 600, 40); ctx.restore(); }
  if (fire > 0) embers(HX + pan * 0.55, HCY - 30, 600, 600, lt, 30, fire);
  ctx.restore();
  // ---- foreground jungle leaf planes (part with reveal)
  if (o.leaves !== false) {
    const out = eio(reveal), lc = (i) => nt(C.forest[i], 0.66);
    ctx.save(); ctx.translate(pan * 1.3, 0);
    // bottom framing leaves always present
    leafCluster(-40, 1560, 1.5, -0.55, lc(0), lt, 3); leafCluster(1120, 1580, 1.5, Math.PI + 0.55, lc(0), lt, 4);
    // the curtain: left + right sprays that swing out, a top spray that lifts
    const L1 = 640 * out, sc = 1 + out * 0.35;
    leafCluster(-120 - L1, 700, 2.2 * sc, 0.15, lc(1), lt, 7); leafCluster(-160 - L1 * 1.2, 1150, 2.4 * sc, -0.1, lc(0), lt, 8);
    leafCluster(1200 + L1, 760, 2.2 * sc, Math.PI - 0.15, lc(1), lt, 9); leafCluster(1240 + L1 * 1.2, 1200, 2.4 * sc, Math.PI + 0.1, lc(0), lt, 10);
    leafCluster(540, -260 - L1 * 0.9, 2.0 * sc, Math.PI / 2, lc(2), lt, 11);
    if (out < 0.98) { leafCluster(300 - L1 * 1.4, 1000, 1.8 * sc, -0.3, lc(2), lt, 12); leafCluster(780 + L1 * 1.4, 980, 1.8 * sc, Math.PI + 0.3, lc(1), lt, 13); leafCluster(540, 1450 + L1 * 1.2, 1.9 * sc, -Math.PI / 2, lc(0), lt, 14); }
    ctx.restore();
  }
  return { towers, wallTop: (x) => wallTopAt(x - pan * 0.55, wb, 0), gate: [gx + pan * 0.55, gy], breach: [bx + pan * 0.55, by], foot: fy(HX) + 34 };
}

// ======================================================================= HOOK: THE FALLING CROWN
const crownY = (lt) => 640 + 700 * lt + 100 * lt * lt;
export function a1Crown(lt) {
  const IMP = 0.7, STONE = 1222;
  const [sx, sy] = P.shk(lt, IMP, 26, 0.5);
  ctx.save(); ctx.translate(sx, sy);
  // far: the burning fort, darkened, slightly scaled up
  ctx.save(); ctx.translate(540, 900); ctx.scale(1.08, 1.08); ctx.translate(-540, -980);
  fortHill(lt, { night: true, reveal: 1, leaves: false, fire: 1 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = C.night[0]; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  embers(540, 1300, 1000, 1100, lt + 2, 36, 0.9);
  // the stone the crown hits (lit from behind by fire)
  poly([[180, H + 50], [230, 1300], [360, 1232], [560, 1214], [760, 1230], [900, 1300], [960, H + 50]], '#3A3540');
  poly([[360, 1232], [560, 1214], [760, 1230], [740, 1244], [560, 1230], [380, 1246]], mix(C.stoneHi, C.fire[1], 0.4));
  ctx.save(); ctx.globalAlpha = 0.5; poly([[230, 1300], [360, 1232], [420, 1290], [300, 1420]], '#4A4450'); ctx.restore();
  // crown path: continuous fall (monotonic for lt in [-2, 0.7]) then bounce + roll
  let cx, cy, rot;
  if (lt < IMP) { cx = 520 + 40 * Math.sin(lt * 1.3); cy = crownY(lt); rot = lt * 6.5; }
  else {
    const k = lt - IMP, b = k < 0.36 ? Math.sin((k / 0.36) * Math.PI) * 110 : 0;
    cx = 520 + 40 * Math.sin(IMP * 1.3) + k * 170; cy = crownY(IMP) - b - (k >= 0.36 ? 0 : 0); rot = IMP * 6.5 + k * 3.5;
    const rest = STONE - 44; cy = Math.min(cy, rest); if (k >= 0.36) cy = rest + Math.sin(k * 10) * 2;
    rot = lerp(IMP * 6.5, Math.round((IMP * 6.5) / TAU) * TAU + 0.25, eo(clamp(k / 0.5)));
  }
  // motion trail (flat streaks, no blur)
  if (lt < IMP) { ctx.save(); for (let i = 1; i <= 4; i++) { ctx.globalAlpha = 0.12 * (5 - i) / 4; crown(cx - 40 * Math.sin((lt - i * 0.04) * 1.3) + 40 * Math.sin(lt * 1.3), crownY(lt - i * 0.035), 2.1, lt, { rot: rot - i * 0.2, col: '#F59A3A' }); } ctx.restore(); }
  glow(cx, cy, 260, '255,209,92', 0.25);
  crown(cx, cy, 2.1, lt, { rot });
  P.burst(cx, STONE - 20, lt, IMP, { col: C.fire[1], r: 360, n: 16 });
  P.burst(cx, STONE - 20, lt, IMP + 0.03, { col: C.fire[0], r: 200, n: 12 });
  // dark leaves rushing past the camera (foreground)
  for (let i = 0; i < 8; i++) {
    const sp = 1100 + rnd(i * 3) * 700, side = i % 2 ? 1 : -1;
    const ly = ((rnd(i * 7.7) * 2800 - lt * sp) % 2800 + 2800) % 2800 - 500;
    const lx = side < 0 ? -230 + rnd(i) * 90 : 1310 - rnd(i) * 90;
    leafCluster(lx, ly, 0.95 + rnd(i * 2) * 0.45, side < 0 ? -0.25 + rnd(i) * 0.3 : Math.PI + 0.25 - rnd(i) * 0.3, i % 3 ? '#0C1812' : '#132A1E', lt, i + 20);
  }
  P.vignette(0.55);
  ctx.restore();
}

// ======================================================================= A6 helpers
function terraceScene(lt) {
  // late afternoon over the forest, fort terrace with a parapet, the green king at the parapet seen from behind
  P.bg(lt, { bands: ['#F3C27E', '#EFA868', '#E08A5A', '#D9774E'], sun: [300, 760, 110], sunCol: '#FBE3A1', horizon: 1000 });
  const ridge = (y0, amp, seed, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.005 + seed)) - amp * 0.3 * Math.sin(x * 0.015 + seed)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill(); };
  ridge(830, 110, 0.6, mix(C.hillsBlue[0], '#E8B48A', 0.35));
  ridge(900, 90, 2.2, C.hillsBlue[0]);
  ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = C.mist; ctx.fillRect(-300, 890 + Math.sin(lt * 0.5) * 5, W + 600, 50); ctx.restore();
  ridge(970, 70, 4.0, C.hillsBlue[1]);
  for (let i = 0; i < 18; i++) { const tx = -60 + i * 70, ty = 1000 + Math.sin(i * 2.3) * 22; ell(tx, ty, 70, 46, C.forest[i % 3 === 0 ? 2 : 1]); ell(tx - 18, ty - 18, 34, 20, C.forest[3]); }
  ctx.fillStyle = C.forest[1]; ctx.fillRect(-300, 1020, W + 600, 300);
  birds(700, 820, lt, 4, 0.9, '#5A3A3A');
  // terrace floor + parapet
  ctx.fillStyle = C.stoneSh; ctx.fillRect(-300, 1160, W + 600, H);
  ctx.fillStyle = C.stone; ctx.fillRect(-300, 1100, W + 600, 70);
  for (let x = -40; x < W + 40; x += 92) { ctx.fillStyle = C.stone; ctx.fillRect(x, 1060, 56, 44); ctx.fillStyle = C.stoneSh; ctx.fillRect(x + 40, 1060, 16, 44); }
  ctx.fillStyle = C.stoneHi; ctx.fillRect(-300, 1100, W + 600, 8);
  ctx.save(); ctx.globalAlpha = 0.4; for (let r = 0; r < 2; r++) for (let x = -20 + r * 30; x < W; x += 70) { ctx.fillStyle = C.stoneSh; ctx.fillRect(x, 1124 + r * 22, 44, 5); } ctx.restore();
  // attendants (faceless, behind the king, muted)
  P.person(200, 1500, 1.05, { col: '#5A4A3E', pose: 'stand' });
  P.person(880, 1510, 1.0, { col: '#4A5A4A', pose: 'stand' });
  // plain cream parasol held by the left attendant
  stroke([[240, 1240], [262, 900]], '#3A2A20', 8);
  ctx.fillStyle = '#EFE1BE'; ctx.beginPath(); ctx.moveTo(110, 940); ctx.quadraticCurveTo(262, 820, 414, 940); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#D8C49A'; ctx.fillRect(110, 936, 304, 10);
  // the king: from behind at the parapet, long shadow
  ctx.save(); ctx.globalAlpha = 0.25; ell(640, 1290, 150, 20, '#1A1410'); ctx.restore();
  const kx = 560, ky = 1290, ks = 1.25;
  P.person(kx, ky, ks, { col: C.king, pose: 'stand' });
  // shoulder cloth moving in the wind (plain)
  const wv = Math.sin(lt * 2.2) * 10;
  stroke([[kx - 36 * ks, ky - 268 * ks], [kx + 10 * ks, ky - 240 * ks], [kx + 50 * ks + wv, ky - 150 * ks], [kx + 70 * ks + wv * 1.4, ky - 120 * ks]], mix(C.king, '#000', 0.25), 16 * ks);
  crown(kx, ky - 360 * ks, 0.62 * ks, lt, {});
}

// ======================================================================= SHOTS
export function buildA(add, cue) {
  const t = { king0: Wd('king', 0), pad0: Wd('Padavedu', 0), stop: Wd('Stop', 1), pad2: Wd('Padavedu', 2), forest: Wd('forest', 2),
    y1362: Wd('1362', 2), samb: Wd('Sambuvaraya', 3), end: Wd('end', 3), poem: Wd('poem', 3) };
  const a1b = t.king0 - 0.05, a1c = t.pad0 - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-crown', at: 0, cam: [540, 1100], zoom: 0.04, note: 'siege night: the burning hill fort far behind, dark leaves rushing past the camera, the green king\'s plain gold crown already tumbling + spinning mid-air at frame 0, hits a stone at 0.7: orange burst + shake, bounces and rolls', draw: (lt) => {
    a1Crown(lt); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 0.4 }); cue(0.7, 'thud', { gain: 0.8 }); cue(0.75, 'heartbeat', { gain: 0.3 });

  add({ id: 'a1b-fort', at: a1b, cam: [545, 760], zoom: 0.12, note: 'hard cut: night silhouette of the forest hill fort, fire glow on its walls, fast push, red flash', draw: (lt, d) => {
    const k = 1 + 0.12 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(545, 760); ctx.scale(k, k); ctx.translate(-545, -760);
    fortHill(lt + 1, { night: true, reveal: 0.85, fire: 1 });
    ctx.restore();
    P.flash(0.55 * (1 - eo(clamp(lt / 0.25))), C.crimson);
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a1b, 'rumble', { gain: 0.7 });

  add({ id: 'a1c-q', at: a1c, cam: [540, 820], zoom: 0.04, note: 'dark: a palm leaf slams in across the frame, unreadable wavy grooves scratch across it fast; tag WHO KILLED HIM? (crimson)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, 0.12, 14, 0.3);
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = C.room[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
    glow(540, 800, 900, '74,44,30', 0.9);
    lamp(930, 1180, 0.9, lt + 2, {});
    const k = P.pop(lt, 0, 0.22);
    palmLeaf(lerp(1500, 540, k), 780, 980, 220, lt, { rot: lerp(0.25, -0.05, k), grooves: eo(seg(lt, 0.18, 0.75)), seed: 3 });
    // stylus tip scratching along
    const g = seg(lt, 0.18, 0.75);
    if (g > 0 && g < 1) { const rows = 6, rr = Math.min(rows - 1, Math.floor(g * rows)), px = lerp(-420, 420, fract(g * rows)), py = 780 + (rr / 5 - 0.5) * 145; stroke([[540 + px, py - 2], [540 + px + 80, py - 150]], '#3A3A40', 8); }
    P.tag('WHO KILLED HIM?', 540, 1120, lt, 0.3, { size: 84, bg: C.crimson, rot: -0.03 });
    ctx.restore();
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a1c + 0.1, 'slam', { gain: 0.35 }); cue(a1c + 0.2, 'chisel', { gain: 0.5 });

  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Tiruvannamalai 31 / 38) over a small golden Padavedu travel poster (forest hill fort revealed); STOP 31 / 38 ticket', draw: (lt, d) => {
    fortHill(lt, { reveal: 1, pan: -lt * 12 });
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), C.night[0]);
    drawMini(ctx, TNS.TN, { ep: 31, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 31);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Tiruvannamalai (ep 31)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 31, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  add({ id: 'a5-forest', at: a5, cam: [545, 820], zoom: 0.035, note: 'golden misty day: the camera pushes through layered jungle leaf planes that part to reveal the stone-walled fort with 3 round towers on its rocky forest hill; birds (PADAVEDU -> HIDDEN IN THE FOREST, ~1362)', draw: (lt, d) => {
    const rv = eio(seg(lt, 0.15, 2.6));
    fortHill(lt, { reveal: rv, pan: -lt * 8 });
    birds(330 + lt * 30, 560, lt, 5, 1.1, '#4A3A3A');
    if (lt < t.forest - a5) P.tag('PADAVEDU', 540, 250, lt, 0.1, { size: 104, bg: C.king, rot: -0.03 });
    else P.tag('HIDDEN IN THE FOREST', 540, 250, lt, t.forest - a5, { size: 66, bg: C.king, rot: -0.03 });
    P.tag('~1362', 830, 1380, lt, t.y1362 - a5, { size: 60, bg: C.groove, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a5, 'whoosh', { gain: 0.45 }); cue(t.forest, 'slide', { gain: 0.4 }); cue(t.y1362, 'swell', { gain: 0.3 });

  const sh0 = t.end - a6, shD = 1.1;
  add({ id: 'a6-court', at: a6, cam: [540, 900], zoom: 0.03, note: 'late afternoon fort terrace: the faceless green king with a plain gold crown at the parapet seen from behind over the forest, two faceless attendants, plain parasol (SAMBUVARAYA KINGS); at "end" the scene shrinks into a painted miniature on a palm leaf held up in a lamplit room, grooves scratch around it (ONE POEM)', draw: (lt, d) => {
    const p = eio(seg(lt, sh0, sh0 + shD));
    if (p <= 0) { terraceScene(lt); }
    else {
      // lamplit room behind the held leaf
      ctx.fillStyle = C.room[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
      glow(540, 760, 1000, '74,44,30', 0.95);
      lamp(860, 1340, 1.0, lt, {});
      const LX = 540, LY = 760, LW = 960, LH = 236;
      ctx.save(); ctx.globalAlpha = p;
      palmLeaf(LX, LY, LW, LH, lt, { grooves: 0.0, seed: 5 });
      // hands holding the leaf ends (faceless, plain sleeves)
      for (const sx of [-1, 1]) { const hx = LX + sx * (LW / 2 - 40), hy = LY + 70; stroke([[hx + sx * 230, hy + 420], [hx + sx * 30, hy + 50]], '#4A2622', 50); ell(hx, hy, 40, 30, C.skin, sx * 0.4); ell(hx - sx * 12, hy - 34, 16, 26, C.skin, sx * 0.3); }
      ctx.restore();
      // grooves on the side panels of the leaf (scratching in), clipped outside the window
      const win = [LX - LW * 0.22, LY - LH * 0.36 + 10, LW * 0.44, LH * 0.72];
      if (p > 0.6) {
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600); ctx.rect(win[0] - 8, win[1] - 8, win[2] + 16, win[3] + 16); ctx.clip('evenodd');
        palmLeaf(LX, LY, LW, LH, lt, { grooves: eo(seg(lt, sh0 + shD * 0.6, t.poem - a6 + 0.6)), seed: 5, a: 1 });
        ctx.restore();
      }
      // the scene, shrinking into the window
      const r = [lerp(-20, win[0], p), lerp(-20, win[1], p), lerp(W + 40, win[2], p), lerp(H + 40, win[3], p)];
      const k = lerp(1, 0.3, p), fx = lerp(560, LX, p), fyy = lerp(1000, LY, p);
      ctx.save(); ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], lerp(0, 14, p)); ctx.clip();
      ctx.translate(fx, fyy); ctx.scale(k, k); ctx.translate(-560, -1000);
      terraceScene(lt);
      ctx.restore();
      // painted-on-leaf wash + frame
      ctx.save(); ctx.globalAlpha = 0.28 * p; ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], 14); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = p; ctx.strokeStyle = C.groove; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], 14); ctx.stroke(); ctx.restore();
    }
    if (lt < sh0 + 0.2) P.tag('SAMBUVARAYA KINGS', 540, 260, lt, t.samb - a6, { size: 70, bg: C.king, rot: -0.03 });
    P.tag('ONE POEM', 540, 1120, lt, t.poem - a6, { size: 92, bg: C.groove, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(t.samb, 'bell', { gain: 0.3 }); cue(t.end + 0.1, 'whoosh', { gain: 0.3 }); cue(t.end + 0.8, 'chisel', { gain: 0.3 }); cue(t.poem, 'chisel', { gain: 0.35 });
}
