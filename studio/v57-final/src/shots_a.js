// v57 part A: lines 0-4 (0 .. L(5)). AAZHI 38 #25 Salem: C. Vijayaraghavachariar, the lawyer who sued the government (1882-84).
// Episode device: THE EMPTY COUNCIL CHAIR (tall teak chair, cane seat + back, small BLANK brass plate on the crest rail).
// a1-throw     0.00              stormy night: a tall lit arched doorway of a colonial hall; the teak chair is flung out of it
//                                straight toward camera, tumbling and growing, blank papers fluttering, rain; cold lightning
//                                flash + crimson burst + shake at 0.05 (already moving at frame 0).
// a1b-papers   Wd(sue,0)-0.1     extreme close top-down: a bundle of blank cream papers tied with red tape slaps onto dark teak,
//                                dust puff, top-sheet corners lift.
// a2-empire    Wd(British,0)-.05 low angle: the small lawyer seen from behind at the foot of a huge columned courthouse facade,
//                                storm sky, lightning, warm lit door between the columns (AND WIN?).
// a3-mini      L(1)-0.5          drawMini ep 25 over a Salem travel poster (violet Shevaroy plateau) + STOP 25 / 38.
// a4-zoom      Wd(Stop,1)+0.3    drawZoom ep 25.
// a5-salem     L(2)              morning wide of Salem 1882: red tiles, whitewash, dusty road, council hall, white bullock cart
//                                creaking along the road, slow pan (SALEM, 1882).
// a6-council   L(3)              council hall interior: arched windows + green shutters, swinging punkah, long teak table with
//                                three seated khaki members; the lawyer walks in carrying papers to the one empty chair at the end,
//                                which a light shaft picks out (A YOUNG LAWYER, TOWN COUNCIL).
// a7-name      L(4)              golden hour: the lawyer standing on the hall steps beside a cream column, papers under his arm,
//                                the town and Shevaroy hills below (VIJAYARAGHAVACHARIAR).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   chair(x, y, s, lt, o)    THE COUNCIL CHAIR. y = floor under the legs, ~300*s tall, ~190*s wide. o.rot radians (about its centre),
//       o.squash 0..1 vertical squash (tumble), o.glow 0..1 warm gold halo (1920), o.shade 0..1 darken (dim/night), o.light 0..1
//       warm highlight (in a light shaft), o.a alpha, o.shadow (floor shadow, default true when not rotated). Always empty.
//   lawyer(x, y, s, lt, o)   faceless Vijayaraghavachariar, y = feet, ~420*s tall incl. turban. Black closed-collar coat, white dhoti,
//       white turban with thin gold edge. o.pose 'stand' | 'walk' | 'papers' (bundle at chest) | 'back' (from behind) | 'speak' (right
//       arm raised, open palm), o.flip (mirror; walk faces +x unflipped), o.papers bool (default: under the arm for stand/walk),
//       o.shade 0..1, o.old 0..1 (1920: slight stoop, grey turban edge), o.phase walk-cycle offset.
//   official(x, y, s, lt, o) faceless colonial official, y = feet (or floor under the seat when seated), ~400*s tall.
//       o.kind 'khaki' (sun helmet) | 'scarlet' (magistrate) | 'judge' (black robe, white wig + bands), o.pose 'stand' | 'point'
//       (right arm out, mirrored by flip) | 'seated' (front view, sit him on a chair drawn at the same x, y), o.flip, o.shade 0..1.
//   salemTown(lt, o)         full-frame Salem 1882: P.bg banded sky, haze ridge, violet Shevaroy plateau, green-brown near hills,
//       red-tile + whitewashed houses along a dusty ochre road, neem trees. o.sky [bands], o.y horizon (1150), o.sun [x,y,r]|null,
//       o.sunCol, o.pan px parallax, o.smoke 0..1 (smoke columns + orange glow behind roofs), o.hall bool (colonial arched council
//       hall in the middle distance), o.dusk 0..1 (dark warm tint on land), o.road bool (default true).
//   a1Throw(lt)              the a1 hook scene, full frame incl. vignette (add P.grain(); P.border() yourself). Continuous for
//       lt in [-1.4, 0.8]: run a1Throw(lt - k) to land exactly on frame 0 (lt = 0); the flash/burst only fire at lt 0.05.
//   bundle(x, y, s, lt, o)   top view of the paper bundle (~300x210*s, blank sheets, red tape cross + bow). o.rot, o.lift 0..1.
//   archPath(x, top, w, h)   arched opening path (apex at top). shaft(x0a,x0b,y0,x1a,x1b,y1,a) warm light shaft (screen).
//   A                        colour code object (ART.md hexes).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const A = {
  coat: '#22252B', coatHi: '#3A3F4A', turban: '#F1ECE0', turbanDk: '#D8D1C1', gold: '#D9A441', tape: '#B23A2E', tapeDk: '#8A2A21',
  paper: '#F4ECD6', paperDk: '#D8CCAE', dhoti: '#EEE8D8', dhotiDk: '#D2C9B4', skin: '#6E4A33', skinDk: '#56392A', sandal: '#4A3020',
  khaki: '#C8B48A', khakiDk: '#A8956C', helmet: '#F1EDE2', helmetDk: '#D6D0C0', scarlet: '#A7322B', scarletDk: '#7E2420',
  robe: '#1E1D24', robeHi: '#34333D', wig: '#ECE8DE', wigDk: '#CFC9BC', pale: '#DDB898', hair: '#5A4636', trouser: '#3B3A42', white: '#ECE6D6',
  boot: '#211E22',
  shev: '#6F6F9A', shevDk: '#5C5C85', haze: '#A9A6C4', nearHill: '#6E7A4A', nearHillDk: '#5B6640', tile: '#B4543A', tileDk: '#8E3D29',
  wash: '#EFE6D2', washSh: '#D3C7AC', road: '#C89A5A', roadLt: '#D6AE70', ground: '#A99460', groundDk: '#8F7C4E', neem: '#3F5E3A',
  neemDk: '#2E4630', sky: '#F2E2BE', door: '#5A3A2A',
  storm: '#2B2F45', bolt: '#EEF3FF', burst: '#C8462B',
  wall: '#E9DFC8', wallSh: '#CFC3A6', teak: '#6B4428', teakDk: '#4A2E1A', teakHi: '#8C5E3A', shutter: '#4F7A5E', shutterDk: '#3A5C46',
  punkah: '#D8CBA8', punkahDk: '#BBAE8A', cane: '#D8B878', caneDk: '#B08F55', brass: '#D9A441', brassDk: '#A87A2A',
  night: '#1F2233', saffron: '#F0C98A', lamp: '#F3C66B', bull: '#E8E0CF', bullDk: '#C9BFA9',
};
const mix = P.mix;
const DARK = '#15131C';
const sm = (t) => t * t * (3 - 2 * t);
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function archPath(x, top, w, h) {
  const r = w / 2; ctx.beginPath(); ctx.moveTo(x - r, top + h); ctx.lineTo(x - r, top + r); ctx.arc(x, top + r, r, Math.PI, 0); ctx.lineTo(x + r, top + h); ctx.closePath();
}
export function shaft(x0a, x0b, y0, x1a, x1b, y1, a = 0.4, rgb = '255,236,190') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},${clamp(a) * 0.25})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0a, y0); ctx.lineTo(x0b, y0); ctx.lineTo(x1b, y1); ctx.lineTo(x1a, y1); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function motes(x0, y0, x1, y1, lt, n, a, seed = 1) {
  for (let i = 0; i < n; i++) {
    const u = rnd(i * 3.1 + seed), v = (rnd(i * 7.3 + seed) + lt * (0.03 + 0.03 * rnd(i + seed))) % 1;
    const x = lerp(x0, x1, u) + Math.sin(lt * 0.8 + i) * 10, y = lerp(y0, y1, v);
    ctx.fillStyle = `rgba(255,244,214,${a * (0.4 + 0.6 * rnd(i * 1.7 + seed)) * Math.sin(v * Math.PI)})`; ctx.fillRect(x, y, 4, 4);
  }
}
function rain(lt, n = 150, a = 0.32) {
  ctx.save(); ctx.strokeStyle = `rgba(205,214,240,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const sp = 2400 + rnd(i * 5.1) * 900, x = ((rnd(i) * 1500 - lt * 260) % 1500 + 1500) % 1500 - 210, y = ((rnd(i + 7.7) * 2300 + lt * sp) % 2300 + 2300) % 2300 - 190;
    const l = 50 + rnd(i * 2.3) * 50; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.16, y + l);
  }
  ctx.stroke(); ctx.restore();
}

// ======================================================================= THE COUNCIL CHAIR
function caneLattice(x0, y0, x1, y1, col, step = 13) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
  const span = (x1 - x0) + (y1 - y0);
  for (let k = -span; k < span; k += step) { ctx.moveTo(x0 + k, y0); ctx.lineTo(x0 + k + (y1 - y0), y1); ctx.moveTo(x1 - k, y0); ctx.lineTo(x1 - k - (y1 - y0), y1); }
  ctx.stroke(); ctx.restore();
}
export function chair(x, y, s, lt, o = {}) {
  const sh = clamp(o.shade ?? 0), gl = clamp(o.glow ?? 0), li = clamp(o.light ?? 0);
  const c = (h) => { let v = h; if (li > 0) v = mix(v, '#FFE7B0', li * 0.28); if (sh > 0) v = mix(v, DARK, sh * 0.8); return v; };
  const teak = c(A.teak), dk = c(A.teakDk), hi = c(A.teakHi), cane = c(A.cane), caneDk = c(A.caneDk), brass = c(A.brass), brassDk = c(A.brassDk);
  if (gl > 0) {
    glow(x, y - 160 * s, 380 * s * (1 + 0.04 * Math.sin(lt * 3)), '255,196,100', 0.55 * gl);
    glow(x, y - 170 * s, 190 * s, '255,232,170', 0.55 * gl);
  }
  const rot = o.rot || 0;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  if (!rot && o.shadow !== false) ell(x, y + 2 * s, 118 * s, 15 * s, 'rgba(20,12,8,0.30)');
  ctx.translate(x, y - 150 * s); ctx.rotate(rot); ctx.scale(s, s * (o.squash ?? 1)); ctx.translate(0, 150);
  // back legs (behind the seat, visible between the front legs)
  rect(-62, -110, 12, 96, dk); rect(50, -110, 12, 96, dk);
  rect(-62, -44, 124, 9, dk);
  // back posts
  for (const sx of [-1, 1]) { poly([[sx * 54, -110], [sx * 68, -110], [sx * 67, -292], [sx * 55, -292]], teak); rect(sx > 0 ? 55 : -67, -290, 4, 178, hi); circ(sx * 61, -300, 10, teak); circ(sx * 61 - 3, -303, 4, hi); }
  // cane back panel + frame rails
  rect(-54, -262, 108, 104, cane); caneLattice(-54, -262, 54, -158, caneDk);
  rect(-56, -160, 112, 11, teak); rect(-56, -266, 112, 7, teak);
  // crest rail with the BLANK brass plate
  ctx.fillStyle = teak; ctx.beginPath(); ctx.moveTo(-70, -262); ctx.lineTo(-70, -280); ctx.quadraticCurveTo(0, -320, 70, -280); ctx.lineTo(70, -262); ctx.quadraticCurveTo(0, -290, -70, -262); ctx.closePath(); ctx.fill();
  stroke([[-64, -281], [-30, -294], [0, -298]], hi, 3);
  rect(-21, -296, 42, 13, brassDk); rect(-19, -295, 38, 10, brass); rect(-17, -294, 12, 3, c('#F2D58A'));
  // arm rests + supports
  for (const sx of [-1, 1]) {
    poly([[sx * 64, -222], [sx * 100, -206], [sx * 100, -195], [sx * 64, -208]], teak);
    rect(sx > 0 ? 88 : -96, -198, 8, 76, dk);
    circ(sx * 99, -201, 7, hi);
  }
  // seat: cane top in slight perspective + front rail
  ctx.fillStyle = cane; ctx.beginPath(); ctx.moveTo(-68, -150); ctx.lineTo(68, -150); ctx.lineTo(86, -124); ctx.lineTo(-86, -124); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.moveTo(-68, -150); ctx.lineTo(68, -150); ctx.lineTo(86, -124); ctx.lineTo(-86, -124); ctx.closePath(); ctx.clip(); caneLattice(-90, -152, 90, -122, caneDk, 11); ctx.restore();
  rect(-88, -124, 176, 18, teak); rect(-88, -124, 176, 4, hi);
  // front legs (turned)
  for (const sx of [-1, 1]) {
    const lx = sx * 78;
    poly([[lx - 8, -106], [lx + 8, -106], [lx + 6, 0], [lx - 6, 0]], teak);
    ell(lx, -74, 11, 9, teak); ell(lx, -24, 9, 6, teak);
    rect(lx - 6, -104, 3, 100, hi);
  }
  ctx.restore();
}

// ======================================================================= THE PAPER BUNDLE (blank sheets, red tape)
export function bundle(x, y, s, lt, o = {}) {
  const lift = clamp(o.lift ?? 0), n = o.n ?? 6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ell(10, 18, 170, 122, 'rgba(10,6,4,0.35)');
  for (let i = n - 1; i >= 0; i--) {
    ctx.save(); ctx.translate(i * 2.5, i * 4); ctx.rotate((rnd(i * 3.3) - 0.5) * 0.05);
    rect(-150, -105, 300, 210, i % 2 ? A.paperDk : '#EADFC4');
    ctx.restore();
  }
  rect(-150, -105, 300, 210, A.paper);
  // faint paper tooth (no writing)
  ctx.fillStyle = 'rgba(160,140,100,0.08)'; for (let i = 0; i < 30; i++) ctx.fillRect(-140 + rnd(i * 1.9) * 280, -95 + rnd(i * 4.7) * 190, 3, 3);
  // lifting corners of the top sheets
  if (lift > 0) {
    for (const [cx, cy, sx, sy, ph] of [[150, -105, -1, 1, 0], [-150, 105, 1, -1, 1.3], [150, 105, -1, -1, 2.1]]) {
      const k = lift * (0.6 + 0.4 * Math.sin(lt * 9 + ph)), d = 46 * k;
      poly([[cx, cy], [cx + sx * d * 1.3, cy], [cx, cy + sy * d]], 'rgba(30,18,10,0.25)');
      poly([[cx + sx * d * 1.3, cy], [cx, cy + sy * d], [cx + sx * d * 0.2 + sx * 8 * k, cy + sy * d * 0.15 - sy * 18 * k]], '#FBF5E6');
    }
  }
  // red tape cross + bow
  rect(-150, -9, 300, 18, A.tape); rect(-9, -105, 18, 210, A.tape);
  rect(-150, 5, 300, 4, A.tapeDk); rect(5, -105, 4, 210, A.tapeDk);
  ell(-22, -10, 26, 13, A.tape, -0.5); ell(22, -10, 26, 13, A.tape, 0.5);
  ell(-22, -10, 12, 5, A.tapeDk, -0.5); ell(22, -10, 12, 5, A.tapeDk, 0.5);
  poly([[-6, 0], [6, 0], [-14, 48], [-26, 44]], A.tape); poly([[-2, 0], [8, 0], [30, 44], [18, 50]], A.tape);
  circ(0, 0, 11, A.tapeDk);
  ctx.restore();
}
// small side-view bundle used in hands (w x h px in the figure's local space)
function handBundle(x, y, w, h, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rect(-w / 2 + 2, -h / 2 + 3, w, h, A.paperDk); rect(-w / 2, -h / 2, w, h, A.paper);
  ctx.fillStyle = 'rgba(160,140,100,0.45)'; for (let i = 1; i < 4; i++) ctx.fillRect(-w / 2 + 3, -h / 2 + (h * i) / 4, w - 6, 1.5);
  rect(-3, -h / 2, 6, h, A.tape); rect(-w / 2, -2.5, w, 5, A.tape);
  ctx.restore();
}

// ======================================================================= THE LAWYER
export function lawyer(x, y, s, lt, o = {}) {
  const pose = o.pose || 'stand', back = pose === 'back', walk = pose === 'walk', sh = clamp(o.shade ?? 0), old = clamp(o.old ?? 0);
  const c = (h) => (sh > 0 ? mix(h, DARK, sh * 0.85) : h);
  const col = { coat: c(A.coat), coatHi: c(A.coatHi), dhoti: c(A.dhoti), dhotiDk: c(A.dhotiDk), skin: c(A.skin), skinDk: c(A.skinDk), sandal: c(A.sandal),
    turban: c(A.turban), turbanDk: c(A.turbanDk), gold: c(old > 0.5 ? '#B9B3A6' : A.gold) };
  const papers = o.papers ?? (pose === 'stand' || walk);
  const ph = lt * 6.2 + (o.phase || 0), st = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 6 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ell(0, 2, 70, 10, 'rgba(20,12,8,0.22)');
  ctx.translate(0, bob);
  // feet + ankles
  const f1 = -16 + st * 30, f2 = 16 - st * 30;
  for (const fx of [f1, f2]) { stroke([[fx * 0.8, -30], [fx, -8]], col.skin, 15); ell(fx + (back ? 0 : 6), -4, 19, 7, col.sandal); }
  // dhoti (ankle length), front pleat
  if (walk) {
    poly([[-44, -170], [44, -170], [Math.max(f1, f2) + 26, -24], [Math.min(f1, f2) - 26, -24]], col.dhoti);
    poly([[4, -170], [16, -170], [12 + st * 14, -26], [0 + st * 10, -26]], col.dhotiDk);
  } else {
    ctx.fillStyle = col.dhoti; ctx.beginPath(); ctx.moveTo(-44, -170); ctx.lineTo(44, -170); ctx.lineTo(52, -26); ctx.quadraticCurveTo(0, -14, -52, -26); ctx.closePath(); ctx.fill();
    if (!back) { poly([[2, -170], [16, -170], [26, -20], [8, -18]], col.dhotiDk); stroke([[-40, -120], [-6, -70]], col.dhotiDk, 3); stroke([[30, -160], [40, -40]], col.dhotiDk, 3); }
    else { stroke([[0, -160], [-2, -26]], col.dhotiDk, 4); stroke([[-30, -150], [-36, -40]], col.dhotiDk, 3); }
  }
  // stoop for the old man
  ctx.translate(0, -150); ctx.rotate(old * 0.08); ctx.translate(0, 150);
  // coat (knee length, closed)
  poly([[-36, -338], [36, -338], [55, -320], [50, -236], [57, -140], [-57, -140], [-50, -236], [-55, -320]], col.coat);
  if (!back) {
    stroke([[2, -336], [2, -142]], col.coatHi, 3);
    for (let i = 0; i < 5; i++) circ(9, -322 + i * 26, 3.4, col.coatHi);
    stroke([[-52, -150], [52, -150]], col.coatHi, 2);
  } else stroke([[0, -334], [0, -150]], col.coatHi, 3);
  // closed collar
  rect(-17, -352, 34, 16, col.coat); rect(-17, -340, 34, 3, col.coatHi);
  // arms (sleeve stroke + hand)
  const arm = (pts, hand = true) => { stroke(pts, col.coat, 25); stroke(pts.slice(0, 2), col.coatHi, 3); if (hand) { const h = pts[pts.length - 1]; circ(h[0], h[1], 11, col.skin); } };
  if (pose === 'papers') {
    arm([[-46, -320], [-58, -262], [-30, -248]], false); arm([[46, -320], [58, -262], [30, -248]], false);
    handBundle(0, -256, 104, 34, -0.04);
    circ(-40, -252, 11, col.skin); circ(40, -258, 11, col.skin);
  } else if (pose === 'speak') {
    arm([[-46, -320], [-56, -240], [-54, -182]]);
    if (papers) handBundle(-46, -190, 30, 74, 0.1);
    arm([[46, -320], [94, -352], [118, -414]], false);
    ctx.save(); ctx.translate(122, -426); ctx.rotate(0.35); ell(0, 0, 13, 20, col.skin); stroke([[-12, 6], [-20, -6]], col.skin, 7); ctx.restore();
  } else if (walk) {
    arm([[-46, -320], [-52 - st * 22, -250], [-50 - st * 34, -186]]);
    if (papers) { handBundle(48, -236, 88, 28, -0.22); arm([[46, -320], [62, -262], [38, -230]]); }
    else arm([[46, -320], [52 + st * 22, -250], [50 + st * 34, -186]]);
  } else {
    arm([[-46, -320], [-56, -244], [-54, -184]]);
    if (papers && !back) { handBundle(50, -238, 92, 30, -0.2); arm([[46, -320], [64, -264], [36, -232]]); }
    else arm([[46, -320], [56, -244], [54, -184]]);
  }
  // head (faceless) + turban
  ell(0, -372, 25, 29, col.skin);
  if (!back) ell(-9, -366, 9, 18, col.skinDk);
  else ell(0, -370, 25.5, 30, c('#1E1B1F'));
  ctx.fillStyle = col.turban; ctx.beginPath(); ctx.moveTo(-30, -370); ctx.quadraticCurveTo(-36, -402, -16, -416); ctx.quadraticCurveTo(4, -428, 24, -414); ctx.quadraticCurveTo(38, -400, 30, -370); ctx.quadraticCurveTo(0, -382, -30, -370); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = col.turbanDk; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-31, -384); ctx.quadraticCurveTo(-6, -414, 26, -408); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-24, -404); ctx.quadraticCurveTo(8, -392, 31, -378); ctx.stroke();
  ctx.strokeStyle = col.gold; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-30, -371); ctx.quadraticCurveTo(0, -383, 30, -371); ctx.stroke();
  if (back) { ell(2, -392, 10, 13, col.turbanDk); }
  ctx.restore();
}

// ======================================================================= COLONIAL OFFICIALS / JUDGES
export function official(x, y, s, lt, o = {}) {
  const kind = o.kind || 'khaki', pose = o.pose || 'stand', seated = pose === 'seated', sh = clamp(o.shade ?? 0);
  const c = (h) => (sh > 0 ? mix(h, DARK, sh * 0.85) : h);
  const coat = c(kind === 'scarlet' ? A.scarlet : kind === 'judge' ? A.robe : A.khaki), coatDk = c(kind === 'scarlet' ? A.scarletDk : kind === 'judge' ? A.robeHi : A.khakiDk);
  const legs = c(kind === 'khaki' ? A.white : A.trouser), skin = c(A.pale), boot = c(A.boot);
  const by = seated ? 86 : 0, sway = Math.sin(lt * 1.3 + x * 0.01) * 1.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (!seated) ell(0, 2, 70, 10, 'rgba(20,12,8,0.22)');
  // lower body
  if (kind === 'judge') {
    if (seated) { poly([[-56, -150], [56, -150], [62, -12], [-62, -12]], coat); ell(-22, -6, 18, 7, boot); ell(22, -6, 18, 7, boot); }
    else { poly([[-50, -200], [50, -200], [64, -10], [-64, -10]], coat); ell(-20, -4, 18, 7, boot); ell(20, -4, 18, 7, boot); }
  } else if (seated) {
    rect(-50, -150, 100, 32, legs); stroke([[-24, -124], [-26, -10]], legs, 28); stroke([[24, -124], [26, -10]], legs, 28);
    ell(-28, -6, 20, 8, boot); ell(28, -6, 20, 8, boot);
  } else {
    stroke([[-16, -180], [-18, -12]], legs, 30); stroke([[16, -180], [18, -12]], legs, 30);
    ell(-20, -5, 21, 8, boot); ell(20, -5, 21, 8, boot);
  }
  ctx.translate(0, by + sway * 0.3);
  // coat / robe torso
  if (kind === 'judge') {
    poly([[-38, -340], [38, -340], [62, -314], [56, -200], [-56, -200], [-62, -314]], coat);
    stroke([[-30, -330], [-26, -206]], coatDk, 4); stroke([[30, -330], [26, -206]], coatDk, 4);
  } else {
    const hem = seated ? -150 : -168;
    poly([[-38, -340], [38, -340], [56, -320], [52, -250], [58, hem], [-58, hem], [-52, -250], [-56, -320]], coat);
    stroke([[0, -338], [0, hem + 4]], coatDk, 3);
    for (let i = 0; i < 4; i++) circ(0, -320 + i * 34, 3.6, kind === 'scarlet' ? c(A.gold) : coatDk);
    rect(-54, -246, 108, 9, coatDk);
    if (kind === 'scarlet') { rect(-44, -346, 22, 10, c(A.gold)); rect(22, -346, 22, 10, c(A.gold)); }
  }
  rect(-16, -354, 32, 16, kind === 'judge' ? c(A.white) : coat);
  if (kind === 'judge') { poly([[-9, -340], [-1, -340], [-3, -306], [-11, -306]], c(A.white)); poly([[1, -340], [9, -340], [11, -306], [3, -306]], c(A.white)); }
  // arms
  const arm = (pts) => { stroke(pts, coat, kind === 'judge' ? 30 : 24); const h = pts[pts.length - 1]; circ(h[0], h[1], 10.5, skin); };
  if (seated) { arm([[-48, -322], [-58, -256], [-30, -226]]); arm([[48, -322], [58, -256], [30, -226]]); }
  else {
    arm([[-48, -322], [-58, -246], [-56, -186]]);
    if (pose === 'point') { arm([[48, -322], [120, -330], [172, -334]]); stroke([[178, -334], [198, -336]], skin, 7); }
    else arm([[48, -322], [58, -246], [56, -186]]);
  }
  // head (faceless) + headgear
  ell(0, -382, 25, 29, skin);
  if (kind === 'khaki') {
    ell(0, -398, 46, 10, c(A.helmetDk));
    ctx.fillStyle = c(A.helmet); ctx.beginPath(); ctx.moveTo(-34, -398); ctx.quadraticCurveTo(-34, -444, 0, -446); ctx.quadraticCurveTo(34, -444, 34, -398); ctx.closePath(); ctx.fill();
    rect(-33, -406, 66, 7, c(A.khakiDk)); circ(0, -447, 4, c(A.helmetDk));
  } else if (kind === 'judge') {
    ctx.fillStyle = c(A.wig); ctx.beginPath(); ctx.moveTo(-30, -372); ctx.quadraticCurveTo(-34, -416, 0, -418); ctx.quadraticCurveTo(34, -416, 30, -372); ctx.quadraticCurveTo(0, -396, -30, -372); ctx.fill();
    for (const sx of [-1, 1]) { ell(sx * 32, -372, 11, 16, c(A.wig)); ell(sx * 34, -348, 10, 13, c(A.wig)); stroke([[sx * 26, -366], [sx * 38, -366]], c(A.wigDk), 2); stroke([[sx * 28, -344], [sx * 40, -344]], c(A.wigDk), 2); }
    stroke([[-22, -404], [22, -404]], c(A.wigDk), 2.5);
  } else {
    ctx.fillStyle = c(A.hair); ctx.beginPath(); ctx.arc(0, -384, 26.5, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// ======================================================================= SALEM 1882
function ridge(base, col, seed, amp, pan = 0) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 24) { const xx = x + pan; ctx.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(xx * 0.005 + seed) * Math.cos(xx * 0.0021 + seed * 2)) - 10 * Math.sin(xx * 0.03 + seed)); }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function plateau(base, pan, h = 300) {
  const top = (xx) => base - h * sm(clamp((xx + 240) / 430)) * sm(clamp((1320 - xx) / 400)) - 12 * Math.sin(xx * 0.021) - 7 * Math.sin(xx * 0.057 + 1);
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 16) ctx.lineTo(x, top(x + pan)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = A.shev; ctx.fill();
  // darker valley facets on the face (gouache planes)
  for (let i = 0; i < 7; i++) {
    const xx = 40 + i * 150 + rnd(i * 4.1) * 60, x = xx - pan, ty = top(xx) + 30 + rnd(i) * 40;
    const fh = lerp(ty, base, 0.45);
    ctx.fillStyle = mix(A.shev, A.shevDk, 0.6); ctx.beginPath(); ctx.moveTo(x - 110 - rnd(i * 2) * 40, base + 20); ctx.quadraticCurveTo(x - 30, fh + 30, x, fh); ctx.quadraticCurveTo(x + 40, fh + 40, x + 120, base + 20); ctx.closePath(); ctx.fill();
  }
  // sunlit rim of the plateau top
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const y = top(x + pan); x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = 'rgba(200,190,225,0.55)'; ctx.lineWidth = 5; ctx.stroke();
}
function neem(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-9, 0], [9, 0], [6, -80], [-6, -80]], '#4A3426'); stroke([[0, -60], [-26, -96]], '#4A3426', 7); stroke([[0, -66], [24, -100]], '#4A3426', 7);
  for (const [cx, cy, r] of [[-46, -110, 44], [40, -112, 46], [0, -146, 54], [-30, -160, 40], [34, -164, 38], [0, -100, 40]]) circ(cx, cy, r, A.neemDk);
  for (const [cx, cy, r] of [[-38, -122, 34], [36, -126, 34], [-4, -160, 42], [-26, -172, 26], [28, -176, 26]]) circ(cx, cy, r, A.neem);
  ctx.restore();
}
function house(x, base, w, h, seed, side = 1) {
  const roofH = h * 0.62, ov = w * 0.08, sw = w * 0.2 * side;
  poly([[x + side * w / 2, base], [x + side * w / 2 + sw, base - Math.abs(sw) * 0.3], [x + side * w / 2 + sw, base - h - Math.abs(sw) * 0.3], [x + side * w / 2, base - h]], A.washSh);
  rect(x - w / 2, base - h, w, h, A.wash);
  rect(x - w / 2, base - 8, w, 8, A.washSh);
  // hipped red-tile roof with tile courses
  const ry = base - h + 3, rt = ry - roofH;
  const pts = [[x - w / 2 - ov, ry], [x + w / 2 + ov, ry], [x + w * 0.32 + sw * 0.6, rt], [x - w * 0.32 + sw * 0.6, rt]];
  poly(pts, A.tile);
  ctx.save(); ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.clip();
  for (let k = 1; k < 4; k++) rect(x - w, ry - (roofH * k) / 4, w * 2, Math.max(2, h * 0.04), A.tileDk);
  ctx.restore();
  rect(x - w / 2 - ov, ry - 3, w + 2 * ov, Math.max(3, h * 0.06), A.tileDk);
  // door + window (dark, plain)
  const dw = w * 0.2, dx = x + (rnd(seed) - 0.5) * w * 0.4;
  rect(dx - dw / 2, base - h * 0.62, dw, h * 0.62 - 6, A.door);
  if (w > 70) { rect(dx + (dx < x ? 1 : -1) * w * 0.3 - w * 0.07, base - h * 0.62, w * 0.14, h * 0.24, '#6A5040'); }
}
function hall(x, base, s) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  // main block + projecting porch
  rect(-210, -170, 420, 170, A.wall); rect(-210, -14, 420, 14, A.wallSh);
  for (let i = 0; i < 6; i++) { const ax = -175 + i * 70; if (Math.abs(ax) < 60) continue; ctx.fillStyle = '#7A6550'; archPath(ax, -138, 38, 110); ctx.fill(); rect(ax - 19, -80, 9, 52, A.shutter); rect(ax + 10, -80, 9, 52, A.shutter); }
  // hipped tile roof
  const rp = [[-232, -166], [232, -166], [180, -236], [-180, -236]];
  poly(rp, A.tile); ctx.save(); ctx.beginPath(); rp.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.clip();
  for (let k = 1; k < 4; k++) rect(-232, -166 - k * 17, 464, 4, A.tileDk);
  ctx.restore();
  rect(-232, -170, 464, 8, A.tileDk);
  // porch: three tall arches, parapet
  rect(-80, -214, 160, 214, A.wall); rect(-88, -232, 176, 22, A.wallSh); rect(-80, -244, 160, 14, A.wall);
  for (const ax of [-46, 0, 46]) { ctx.fillStyle = '#5E4A3A'; archPath(ax, -186, 34, 170); ctx.fill(); }
  rect(-96, -10, 192, 10, A.wallSh);
  ctx.restore();
}
function road(hy, pan) {
  const vx = 540 - pan * 0.4;
  poly([[vx - 14, hy + 30], [vx + 14, hy + 30], [1000, H + 40], [80, H + 40]], A.road);
  ctx.save(); ctx.globalAlpha = 0.55;
  stroke([[vx - 4, hy + 40], [420, H]], A.roadLt, 10); stroke([[vx + 4, hy + 40], [660, H]], A.roadLt, 10);
  ctx.restore();
}
export function salemTown(lt, o = {}) {
  const hy = o.y ?? 1150, pan = o.pan ?? 0, smk = clamp(o.smoke ?? 0), dusk = clamp(o.dusk ?? 0);
  P.bg(lt, { bands: o.sky || ['#E9D9BC', A.sky, '#F4DAA8', '#F0C98E'], horizon: hy - 120, sun: o.sun === undefined ? [790, hy - 560, 120] : o.sun, sunCol: o.sunCol || '#FBEBC4' });
  ridge(hy - 330, A.haze, 2.2, 110, pan * 0.12);
  plateau(hy - 150, pan * 0.22, 330);
  // kanjamalai-like low hill on the right
  ridge(hy - 90, mix(A.shev, A.nearHill, 0.62), 5.1, 120, pan * 0.32);
  if (smk > 0) {
    const fl = 0.75 + 0.25 * Math.sin(lt * 11) * Math.sin(lt * 7.3 + 1);
    glow(300 - pan * 0.5, hy + 20, 520, '235,120,50', 0.55 * smk * fl); glow(800 - pan * 0.5, hy + 30, 440, '220,90,40', 0.5 * smk * (1.6 - fl));
    for (let cI = 0; cI < 4; cI++) {
      const bx = [220, 470, 700, 900][cI] - pan * 0.5, by = hy + 40;
      for (let k = 0; k < 11; k++) {
        const u = ((k + lt * (0.5 + cI * 0.07) + rnd(cI) * 3) % 11) / 11, yy = by - u * 820, xx = bx + Math.sin(u * 4 + cI + lt * 0.4) * 50 + u * 140;
        ctx.fillStyle = `rgba(${u < 0.15 ? '120,80,70' : '78,72,92'},${0.62 * smk * (1 - u) * clamp(u * 8)})`;
        ctx.beginPath(); ctx.arc(xx, yy, 40 + u * 150, 0, TAU); ctx.fill();
      }
    }
  }
  ridge(hy - 30, A.nearHill, 7.3, 50, pan * 0.4);
  rect(-300, hy, W + 600, H + 300 - hy, A.ground);
  for (let i = 0; i < 18; i++) rect(rnd(i * 2.7) * W - 40, hy + 40 + rnd(i * 5.3) * (H - hy), 90 + rnd(i) * 80, 6, A.groundDk);
  if (o.road !== false) road(hy, pan);
  // back row of houses
  const p1 = pan * 0.55;
  for (let i = 0; i < 14; i++) {
    const x = -80 + i * 92 - (p1 % 92) + (rnd(i * 1.3) - 0.5) * 30, w = 64 + rnd(i * 2.1) * 40;
    if (o.hall && Math.abs(x - (540 - pan * 0.55)) < 250) continue;
    house(x, hy + 30 + rnd(i * 3.7) * 10, w, 38 + rnd(i * 6.1) * 18, i, x < 540 ? 1 : -1);
  }
  if (o.hall) hall(540 - pan * 0.55, hy + 40, o.hallS ?? 1);
  for (const [tx, ts] of [[110, 0.55], [330, 0.5], [760, 0.6], [990, 0.5]]) neem(tx - pan * 0.65, hy + 70, ts);
  // middle + front rows along the road
  const p2 = pan * 0.75;
  for (const [hx, w, h, sd] of [[-20, 150, 82, 1], [150, 140, 76, 1], [300, 110, 64, 1], [790, 120, 66, -1], [930, 150, 80, -1], [1090, 150, 84, -1]]) house(hx - p2, hy + 140 + (sd > 0 ? (300 - hx) * -0.1 : (hx - 790) * 0.1), w, h, hx, sd);
  neem(40 - pan * 0.9, hy + 330, 1.1); neem(1050 - pan * 0.9, hy + 300, 1.0);
  const p3 = pan * 1.0;
  for (const [hx, w, h, sd] of [[60, 240, 130, 1], [1020, 250, 136, -1]]) house(hx - p3, hy + 380, w, h, hx + 1, sd);
  if (dusk > 0) {
    const g = ctx.createLinearGradient(0, hy - 450, 0, hy + 200); g.addColorStop(0, `rgba(40,22,48,0)`); g.addColorStop(1, `rgba(40,22,48,${0.45 * dusk})`);
    ctx.fillStyle = g; ctx.fillRect(-300, hy - 450, W + 600, H + 600);
  }
}

// bullock cart: white humped bull pulling a hooded cart, walking right (y = ground, ~520*s long)
function cart(x, y, s, lt) {
  const ph = lt * 4.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(-20, 4, 270, 16, 'rgba(40,24,10,0.25)');
  // pole to the yoke
  stroke([[-10, -98], [196, -128]], '#5A3E28', 8);
  // cart bed + hood
  rect(-262, -112, 256, 20, '#6B4A2E'); rect(-262, -112, 256, 5, '#8C6440');
  ctx.fillStyle = '#7A5A32'; ctx.beginPath(); ctx.moveTo(-250, -110); ctx.bezierCurveTo(-250, -250, -40, -250, -40, -110); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.moveTo(-250, -110); ctx.bezierCurveTo(-250, -250, -40, -250, -40, -110); ctx.closePath(); ctx.clip();
  for (let k = 0; k < 7; k++) rect(-250 + k * 32, -260, 7, 160, '#94713F');
  ctx.restore();
  ell(-44, -150, 13, 40, '#3A2A1A');
  // wheel
  const wr = lt * 1.6;
  ctx.save(); ctx.translate(-150, -62); circ(0, 0, 62, '#4A3020'); circ(0, 0, 50, '#B98C52');
  for (let k = 0; k < 8; k++) { const a = wr + (k / 8) * TAU; stroke([[0, 0], [Math.cos(a) * 50, Math.sin(a) * 50]], '#4A3020', 6); }
  circ(0, 0, 12, '#4A3020'); ctx.restore();
  // bull
  const leg = (lx, p, col) => { const sw = Math.sin(ph + p) * 12; stroke([[lx, -92], [lx + sw * 0.5, -46], [lx + sw, -6]], col, 14); rect(lx + sw - 7, -8, 14, 8, '#3A2E26'); };
  leg(46, Math.PI, A.bullDk); leg(168, 0, A.bullDk);
  stroke([[22, -122], [12, -72]], A.bullDk, 5); ell(11, -66, 6, 10, '#3A2E26');
  ell(112, -104, 94, 38, A.bullDk); ell(110, -112, 92, 36, A.bull);
  ell(162, -146, 26, 20, A.bull);
  poly([[176, -138], [214, -134], [254, -98], [250, -80], [228, -78], [196, -104], [178, -102]], A.bull);
  poly([[182, -100], [212, -98], [204, -66], [190, -74]], A.bullDk);
  ell(212, -126, 10, 6, A.bullDk, -0.4);
  ctx.strokeStyle = '#5A4632'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(218, -130); ctx.quadraticCurveTo(212, -152, 224, -166); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(230, -128); ctx.quadraticCurveTo(236, -150, 250, -158); ctx.stroke();
  stroke([[188, -140], [196, -100]], '#8C6440', 7);
  leg(66, 0, A.bull); leg(188, Math.PI, A.bull);
  ctx.restore();
}

// ======================================================================= A1 HOOK: the chair is thrown into the storm
export function a1Throw(lt) {
  const fk = lt >= 0.05 ? clamp((lt - 0.05) / 0.32) : 1, fl = lt >= 0.05 ? Math.max(1 - fk, 0) * (0.75 + 0.25 * Math.sin(lt * 60)) : 0;
  const fl2 = lt >= 0.5 && lt < 0.62 ? 0.35 * (1 - (lt - 0.5) / 0.12) : 0, lit = Math.max(fl, fl2);
  const [sx, sy] = P.shk(lt, 0.05, 26, 0.5);
  ctx.save(); ctx.translate(sx, sy);
  P.bg(lt, { bands: ['#1A1C2C', '#232638', A.storm, '#353A55'], horizon: 700, sun: null });
  for (let i = 0; i < 6; i++) ell((rnd(i) * 1400 - 160 + lt * 40 * (1 + rnd(i + 3))) % 1400 - 100, 120 + rnd(i + 9) * 380, 260 + rnd(i * 2) * 160, 70 + rnd(i * 5) * 40, i % 2 ? '#1F2234' : '#30344C');
  // lightning bolt
  if (lit > 0.05) {
    const pts = [[860, -20], [800, 140], [850, 170], [760, 330], [810, 350], [720, 520]];
    ctx.save(); ctx.globalAlpha = clamp(lit * 1.4); stroke(pts, 'rgba(200,215,255,0.5)', 22); stroke(pts, A.bolt, 8); ctx.restore();
  }
  // facade (cream wall in the night, lit by the flash)
  const wallC = mix('#3A3C55', A.wall, lit * 0.75), wallD = mix('#2C2E44', A.wallSh, lit * 0.6);
  rect(-300, 520, W + 600, 1000, wallC);
  rect(-300, 500, W + 600, 34, wallD); rect(-300, 560, W + 600, 14, wallD);
  // side arched windows, green shutters, dim warm glass
  for (const wx of [130, 950]) {
    ctx.fillStyle = mix('#5A4A3A', '#C9A266', 0.35 + lit * 0.3); archPath(wx, 680, 150, 420); ctx.fill();
    rect(wx - 75 - 46, 790, 44, 310, mix(A.shutterDk, A.shutter, lit)); rect(wx + 77, 790, 44, 310, mix(A.shutterDk, A.shutter, lit));
    for (let k = 0; k < 10; k++) { rect(wx - 117, 800 + k * 30, 38, 4, 'rgba(0,0,0,0.25)'); rect(wx + 81, 800 + k * 30, 38, 4, 'rgba(0,0,0,0.25)'); }
    rect(wx - 85, 1100, 170, 16, wallD);
  }
  // the lit doorway
  glow(540, 1000, 620, '243,190,100', 0.35);
  ctx.fillStyle = wallD; archPath(540, 640, 420, 720); ctx.fill();
  const g = ctx.createLinearGradient(0, 660, 0, 1350); g.addColorStop(0, '#F7D58A'); g.addColorStop(1, '#E39A4A');
  ctx.fillStyle = g; archPath(540, 664, 370, 690); ctx.fill();
  ctx.save(); archPath(540, 664, 370, 690); ctx.clip();
  // inside: punkah fringe, far arched window, table + chair-back silhouettes
  rect(380, 760, 320, 40, '#C9A876'); for (let k = 0; k < 16; k++) rect(384 + k * 20, 800, 8, 22 + Math.sin(lt * 3 + k) * 3, '#B8945F');
  ctx.fillStyle = '#F9E6B8'; archPath(540, 860, 110, 240); ctx.fill();
  for (const cx of [430, 500, 580, 650]) { rect(cx - 16, 1080, 32, 120, '#8A5A30'); rect(cx - 20, 1074, 40, 10, '#8A5A30'); }
  rect(360, 1190, 360, 40, '#7A4A26'); rect(380, 1230, 14, 120, '#7A4A26'); rect(686, 1230, 14, 120, '#7A4A26');
  ctx.restore();
  // steps + wet light spill
  for (let k = 0; k < 4; k++) rect(-300, 1354 + k * 46, W + 600, 46, k % 2 ? mix('#2A2C40', '#8E8AA0', lit * 0.5) : mix('#34364E', '#A6A2B6', lit * 0.5));
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const sg = ctx.createLinearGradient(0, 1354, 0, 1920); sg.addColorStop(0, 'rgba(243,190,100,0.55)'); sg.addColorStop(1, 'rgba(243,190,100,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(355, 1354); ctx.lineTo(725, 1354); ctx.lineTo(960, 1920); ctx.lineTo(120, 1920); ctx.closePath(); ctx.fill(); ctx.restore();
  // blank papers flying out with the chair
  for (let i = 0; i < 5; i++) {
    const u = lt + 1.4 - i * 0.12, k = Math.max(0, u);
    const px = 540 + (i - 2) * 70 * k + Math.sin(u * 3 + i) * 40, py = 1220 - 260 * Math.sin(clamp(k / 2) * 2.4) + i * 20, ps = 0.25 + 0.4 * k;
    ctx.save(); ctx.translate(px, py); ctx.rotate(u * (2 + i * 0.6) + i); ctx.scale(ps, ps * (0.3 + 0.7 * Math.abs(Math.cos(u * 4 + i))));
    rect(-60, -80, 120, 160, mix('#BDB39C', A.paper, 0.5 + lit * 0.5)); ctx.restore();
  }
  // the chair: out of the doorway, straight at the camera, tumbling
  const u = lt + 1.4, cs = Math.min(4, 0.26 * Math.exp(1.2 * u));
  const cx = 540 + 36 * Math.sin(u * 1.4) - 20, cy = 1290 - 330 * Math.sin(clamp(u / 2.0) * Math.PI * 0.5) + 150 * cs - 150 * 0.26 + 120 * Math.max(0, lt) * Math.max(0, lt);
  const rot = 1.5 * lt - 0.25, sq = 0.45 + 0.55 * Math.abs(Math.cos(2.2 * lt + 0.35));
  P.burst(cx, cy - 150 * cs, lt, 0.05, { col: A.burst, r: 560, n: 16 });
  chair(cx, cy, cs, lt, { rot, squash: sq, shade: 0.35 - lit * 0.35, light: lit * 0.6 });
  rain(lt, 160, 0.3 + lit * 0.2);
  ctx.restore();
  P.flash(fl * 0.7, '#E6EEFF');
  P.vignette(0.5);
}

// ======================================================================= scene pieces
function papersSlap(lt) {
  const k = clamp(lt / 0.08), land = lt >= 0.08;
  const [sx, sy] = P.shk(lt, 0.08, 14, 0.3);
  ctx.save(); ctx.translate(sx, sy);
  // dark teak table top (grain)
  rect(-300, -300, W + 600, H + 600, A.teakDk);
  for (let i = 0; i < 28; i++) {
    const y0 = -40 + i * 75 + rnd(i) * 30;
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 40) { const y = y0 + Math.sin(x * 0.004 + i) * 22 + Math.sin(x * 0.013 + i * 2) * 6; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = i % 3 ? 'rgba(107,68,40,0.75)' : 'rgba(140,94,58,0.55)'; ctx.lineWidth = 10 + rnd(i * 3) * 16; ctx.stroke();
  }
  glow(540, 820, 700, '255,214,150', 0.28);
  const s = lerp(1.95, 2.8, 1 - eo(k)) * (land ? 1 + 0.03 * Math.exp(-(lt - 0.08) * 20) * Math.sin((lt - 0.08) * 60) : 1);
  if (!land) ell(560, 900 + 40, 360 * (1 - k * 0.3), 250 * (1 - k * 0.3), `rgba(0,0,0,${0.25 * k})`);
  bundle(540, 880, s, lt, { rot: -0.07, lift: land ? clamp((lt - 0.08) / 0.1) : 0, n: 7 });
  // dust puff around the base
  if (land) {
    const d = clamp((lt - 0.08) / 0.4);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU + rnd(i) * 0.4, r = lerp(300, 470, eo(d)) * (0.85 + 0.25 * rnd(i * 3)), rx = Math.cos(a) * r * 1.2, ry = Math.sin(a) * r * 0.95;
      glow(540 + rx, 880 + ry, 60 + d * 90 * (0.5 + rnd(i * 2.2)), '236,222,190', 0.5 * (1 - d));
    }
    for (let i = 0; i < 40; i++) { const a = rnd(i * 9.1) * TAU, r = lerp(330, 640, eo(d)) * (0.7 + 0.5 * rnd(i * 4.4)); ctx.fillStyle = `rgba(246,236,210,${0.7 * (1 - d)})`; ctx.fillRect(540 + Math.cos(a) * r * 1.2, 880 + Math.sin(a) * r, 5, 5); }
  }
  ctx.restore();
}

function courthouse(lt) {
  const f1 = lt < 0.25 ? 0.5 * (1 - lt / 0.25) : 0, f2 = lt > 1.05 && lt < 1.3 ? (1 - (lt - 1.05) / 0.25) * (0.7 + 0.3 * Math.sin(lt * 70)) : 0, lit = Math.max(f1, f2);
  P.bg(lt, { bands: ['#17192A', '#1F2236', A.storm, '#3A3F5C'], horizon: 1000, sun: null });
  for (let i = 0; i < 5; i++) ell((rnd(i + 20) * 1300 - 100 + lt * 30) % 1300 - 100, 120 + rnd(i + 4) * 160, 300, 70, '#2E3248');
  if (f2 > 0) { const pts = [[160, 40], [120, 150], [170, 170], [80, 330]]; ctx.save(); ctx.globalAlpha = clamp(f2 * 1.5); stroke(pts, 'rgba(200,215,255,0.5)', 20); stroke(pts, A.bolt, 7); ctx.restore(); }
  const stone = mix('#5A5872', A.wall, 0.25 + lit * 0.5), stoneDk = mix('#3B3A52', A.wallSh, 0.15 + lit * 0.4), stoneLt = mix('#7A7894', '#FFF6E2', 0.2 + lit * 0.5);
  // pediment + entablature (low angle: converging upward)
  poly([[110, 470], [970, 470], [540, 230]], stone); poly([[170, 456], [910, 456], [540, 268]], stoneDk);
  rect(60, 470, 960, 50, stone); rect(60, 520, 960, 22, stoneDk); rect(40, 542, 1000, 46, stoneLt);
  // back wall between columns with a warm lit door at the centre
  rect(60, 588, 960, 700, mix('#2A2A3E', '#7A7488', lit * 0.5));
  glow(540, 1100, 360, '243,190,100', 0.45);
  ctx.fillStyle = '#E8B868'; archPath(540, 880, 170, 410); ctx.fill();
  ctx.fillStyle = '#F6D892'; archPath(540, 920, 110, 370); ctx.fill();
  // columns (fluted, tapering upward)
  for (let i = 0; i < 6; i++) {
    const bx = 120 + i * 168, tx = lerp(540, bx, 0.86), wB = 84, wT = 64;
    if (i === 2 || i === 3) { /* keep the door visible */ }
    poly([[tx - wT / 2, 588], [tx + wT / 2, 588], [bx + wB / 2, 1290], [bx - wB / 2, 1290]], stoneLt);
    poly([[tx + wT / 2 - 18, 588], [tx + wT / 2, 588], [bx + wB / 2, 1290], [bx + wB / 2 - 24, 1290]], stoneDk);
    stroke([[tx - 6, 600], [bx - 10, 1280]], mix(stoneDk, stoneLt, 0.5), 3);
    rect(tx - wT / 2 - 10, 588, wT + 20, 22, stone); rect(bx - wB / 2 - 12, 1268, wB + 24, 26, stone);
  }
  // steps widening toward camera
  for (let k = 0; k < 5; k++) { const y0 = 1290 + k * 34; rect(-300, y0, W + 600, 34, k % 2 ? stoneDk : stone); rect(-300, y0, W + 600, 5, stoneLt); }
  rect(-300, 1460, W + 600, 500, mix('#262638', '#5E5A70', lit * 0.4));
  // warm spill down the steps
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const sg = ctx.createLinearGradient(0, 1290, 0, 1700); sg.addColorStop(0, 'rgba(243,190,100,0.4)'); sg.addColorStop(1, 'rgba(243,190,100,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(455, 1290); ctx.lineTo(625, 1290); ctx.lineTo(760, 1700); ctx.lineTo(320, 1700); ctx.closePath(); ctx.fill(); ctx.restore();
  return lit;
}

function councilRoom(lt, d, t6) {
  // back wall, cornice, dado
  rect(-300, -300, W + 600, 1500, A.wall);
  rect(-300, 90, W + 600, 40, A.wallSh); rect(-300, 130, W + 600, 10, A.teak);
  rect(-300, 1050, W + 600, 140, A.teak); rect(-300, 1050, W + 600, 8, A.teakHi);
  // tall arched windows with open green louvre shutters
  for (const wx of [170, 540, 910]) {
    ctx.fillStyle = A.wallSh; archPath(wx, 360, 230, 640); ctx.fill();
    const g = ctx.createLinearGradient(0, 380, 0, 990); g.addColorStop(0, '#FBF0D2'); g.addColorStop(1, '#F1D9A4');
    ctx.fillStyle = g; archPath(wx, 380, 190, 610); ctx.fill();
    ctx.save(); archPath(wx, 380, 190, 610); ctx.clip();
    ridge(900, '#B9B6CE', 1.2 + wx, 60, 0); ridge(960, '#A8B08A', 3.3 + wx, 40, 0);
    rect(wx - 3, 380, 6, 610, A.wallSh); rect(wx - 95, 640, 190, 6, A.wallSh);
    ctx.restore();
    for (const sd of [-1, 1]) {
      const x0 = wx + sd * 95, x1 = wx + sd * 150;
      poly([[x0, 560], [x1, 540], [x1, 1010], [x0, 990]], A.shutter);
      for (let k = 0; k < 15; k++) stroke([[x0, 580 + k * 28], [x1, 562 + k * 29]], A.shutterDk, 4);
    }
    rect(wx - 112, 990, 224, 18, A.wallSh);
  }
  // punkah (cloth fan) swinging from the ceiling
  const sw = Math.sin(lt * 1.7) * 0.05;
  stroke([[260, -20], [270, 170]], '#6B5A44', 4); stroke([[820, -20], [810, 170]], '#6B5A44', 4);
  ctx.save(); ctx.translate(540, 170); ctx.transform(1, 0, sw, 1, 0, 0);
  rect(-330, 0, 660, 16, A.teak); rect(-320, 16, 640, 86, A.punkah); rect(-320, 90, 640, 12, A.punkahDk);
  for (let k = 0; k < 40; k++) rect(-318 + k * 16, 102, 6, 22 + Math.sin(lt * 2 + k * 0.6) * 4, A.punkahDk);
  ctx.restore();
  // floor
  rect(-300, 1190, W + 600, H, '#8A5E3C');
  for (let k = 0; k < 9; k++) { const y = 1190 + Math.pow(k / 9, 1.6) * 760; rect(-300, y, W + 600, 4, '#74492C'); }
  // light shaft from the right window onto the empty chair
  const sa = 0.2 + 0.4 * sm(clamp((lt - 0.6) / 1.8));
  shaft(820, 1000, 420, 730, 1030, 1330, sa);
  // chairs behind the table with three seated members, the empty one at the end
  for (const [cx, k] of [[150, 'khaki'], [340, 'khaki'], [530, 'khaki']]) { chair(cx, 1215, 0.82, lt, { shadow: false }); official(cx, 1215, 0.72, lt, { kind: k, pose: 'seated' }); }
  // long teak table
  rect(30, 1105, 700, 22, A.teakHi); rect(30, 1125, 700, 50, A.teak); rect(30, 1170, 700, 8, A.teakDk);
  for (const lx of [50, 700]) rect(lx, 1176, 22, 80, A.teakDk);
  for (const [px, pw] of [[110, 70], [300, 64], [470, 80]]) { rect(px, 1096, pw, 10, A.paper); rect(px + 4, 1092, pw - 8, 5, A.paperDk); }
  const li = sm(clamp((lt - 0.6) / 1.8));
  chair(880, 1290, 0.98, lt, { light: li });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ell(880, 1295, 150, 24, `rgba(255,230,170,${0.35 * li})`); ctx.restore();
  motes(740, 620, 1030, 1300, lt, 40, 0.5 + 0.5 * li, 3);
}

function nameSteps(lt, d) {
  const pan = -30 + 40 * eio(clamp(lt / d));
  salemTown(lt, { y: 1060, pan, sky: ['#E9C890', '#F0C98A', '#EFAE6A', '#E99558'], sun: [780, 470, 110], sunCol: '#FCE0A0', road: false });
  // hall steps (foreground), each band filled down to the next
  const ys = [1250, 1306, 1372, 1452, 1548, 1660, 1990];
  for (let k = 0; k < ys.length - 1; k++) { rect(-300, ys[k], W + 600, ys[k + 1] - ys[k], k % 2 ? A.wallSh : A.wall); rect(-300, ys[k], W + 600, 6, '#F8F1DF'); rect(-300, ys[k + 1] - 8, W + 600, 8, 'rgba(120,90,60,0.18)'); }
  // portico: beam across the top + a column on each side (frames the view)
  const col = (cx, w) => {
    rect(cx - w / 2, 120, w, 1140, A.wall); rect(cx + w / 2 - w * 0.28, 120, w * 0.28, 1140, A.wallSh);
    for (let k = 1; k < 4; k++) rect(cx - w / 2 + (k * w) / 4 - 2, 190, 4, 1010, 'rgba(150,130,100,0.35)');
    rect(cx - w / 2 - 22, 112, w + 44, 46, A.wall); rect(cx - w / 2 - 22, 150, w + 44, 12, A.wallSh);
    rect(cx - w / 2 - 26, 1200, w + 52, 56, A.wall); rect(cx - w / 2 - 26, 1240, w + 52, 16, A.wallSh);
  };
  col(90, 150); col(1030, 150);
  rect(-300, -300, W + 600, 410, A.wall); rect(-300, 86, W + 600, 26, A.wallSh); rect(-300, 40, W + 600, 8, A.wallSh);
  // long golden-hour shadow of the lawyer across the steps
  ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#5A3A2A'; ctx.beginPath(); ctx.moveTo(560, 1442); ctx.lineTo(640, 1442); ctx.lineTo(330, 1530); ctx.lineTo(250, 1520); ctx.closePath(); ctx.fill(); ctx.restore();
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { sue: Wd('sue', 0), brit: Wd('British', 0), and: Wd('and', 0), stop: Wd('Stop', 1), y1882: Wd('1882', 2), young: Wd('young', 3), council: Wd('council', 3), vij: Wd('Vijay', 4) };
  const a1b = t.sue - 0.1, a2 = t.brit - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3), a7 = L(4);

  // A1 · HOOK: the chair is flung out of the hall into the storm
  add({ id: 'a1-throw', at: 0, cam: [540, 900], zoom: 0.05, note: 'stormy night: the tall lit arched doorway of a colonial hall (green shutters, wet steps, rain); the teak council chair is flung out of it straight toward camera, tumbling and growing, blank papers fluttering; cold lightning bolt + white flash + crimson burst + shake at 0.05', draw: (lt) => {
    a1Throw(lt); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0.1, 'whoosh', { gain: 0.8 });

  // A1b · the bundle slaps down on the teak table
  add({ id: 'a1b-papers', at: a1b, cam: [540, 880], zoom: 0.06, note: 'extreme close, top-down: a bundle of blank cream papers tied with red tape slaps onto a dark teak table, dust puff ring, top-sheet corners lift', draw: (lt) => {
    papersSlap(lt); P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a1b + 0.07, 'tock', { gain: 0.85 });

  // A2 · the lawyer from behind at the foot of the huge courthouse
  add({ id: 'a2-empire', at: a2, cam: [540, 1000], zoom: 0.05, note: 'low angle: the small lawyer (black coat, white turban) seen from behind at the foot of a huge columned colonial courthouse facade with a plain pediment, storm sky, lightning, a warm lit door between the columns (AND WIN?)', draw: (lt) => {
    const lit = courthouse(lt);
    lawyer(540, 1440, 0.62, lt, { pose: 'back', shade: 0.15 - lit * 0.15 });
    rain(lt, 90, 0.22);
    P.tag('AND WIN?', 540, 300, lt, t.and - a2 - 0.05, { size: 84, bg: A.burst, rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2 + 0.05, 'swell', { gain: 0.4 });

  // A3 · mini map over the Salem poster + STOP 25 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Salem 25 / 38) over a Salem travel poster: cream banded sky, big pale sun, violet Shevaroy plateau with haze ridge, red-tile + whitewashed town on a dusty road, neem trees; STOP 25 / 38 ticket', draw: (lt) => {
    salemTown(lt, { pan: lt * 18, y: 1180 });
    P.flash(0.5 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#2B2F45');
    drawMini(ctx, TNS.TN, { ep: 25, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 25);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Salem (ep 25)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 25, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · morning wide of Salem 1882
  add({ id: 'a5-salem', at: a5, cam: [540, 1000], zoom: 0.035, note: 'morning wide of Salem 1882: pale cream sky, violet Shevaroy plateau, red-tile roofs and whitewashed houses along a dusty ochre road leading to the arched colonial council hall, neem trees, a white bullock cart with a hooded cart creaking along the road, slow pan (SALEM, 1882)', draw: (lt, d) => {
    const pan = 60 * eio(clamp(lt / d)) - 30;
    salemTown(lt, { pan, y: 1000, hall: true, hallS: 1.25, sky: ['#DCD9CC', '#EDE2C6', A.sky, '#F4D9A6'], sun: [230, 520, 110], sunCol: '#FCEFCB' });
    cart(380 + lt * 40 - pan, 1430, 1.15, lt);
    P.tag('SALEM', 540, 290, lt, 0.12, { size: 96, bg: A.tile, rot: -0.04 });
    P.tag('1882', 540, 470, lt, t.y1882 - a5, { size: 80, bg: A.coat, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.y1882, 'pop', { gain: 0.45 });

  // A6 · the council hall: he walks to the empty chair at the end
  add({ id: 'a6-council', at: a6, cam: [700, 1050], zoom: 0.035, note: 'council hall interior: cream walls, three tall arched windows with open green louvre shutters, a swinging cloth punkah, a long teak table with three seated faceless khaki members; the lawyer in black coat and white turban walks in carrying his red-taped papers to the one empty tall chair at the end, picked out by a warm light shaft with dust (A YOUNG LAWYER, TOWN COUNCIL)', draw: (lt, d) => {
    councilRoom(lt, d);
    const wk = clamp(lt / 2.5), x = lerp(-60, 690, eio(wk) * 0.4 + wk * 0.6);
    lawyer(x, 1430, 1.0, lt, { pose: lt < 2.5 ? 'walk' : 'papers', papers: true });
    P.tag('A YOUNG LAWYER', 540, 300, lt, t.young - a6, { size: 64, bg: A.coat, rot: -0.03 });
    P.tag('TOWN COUNCIL', 540, 460, lt, t.council - a6, { size: 72, bg: A.shutter, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(t.council, 'pop', { gain: 0.4 });

  // A7 · his name, on the hall steps at golden hour
  add({ id: 'a7-name', at: a7, cam: [580, 1000], zoom: 0.035, note: 'golden hour: the lawyer (black closed-collar coat, white dhoti, white turban with a thin gold edge, red-taped papers under his arm) stands on the cream hall steps beside a column, the red-tile town and violet Shevaroy hills glowing below a low sun (VIJAYARAGHAVACHARIAR)', draw: (lt, d) => {
    nameSteps(lt, d);
    lawyer(600, 1440, 1.55, lt, { pose: 'stand' });
    P.tag('VIJAYARAGHAVACHARIAR', 540, 300, lt, t.vij - a7, { size: 50, bg: A.tile, rot: -0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(t.vij, 'bell', { gain: 0.4 });
}
