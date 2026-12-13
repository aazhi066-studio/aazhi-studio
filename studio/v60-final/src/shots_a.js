// v60 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #28 Cuddalore: the battle after the peace (Siege of Cuddalore, June 1783).
// Episode device: THE NEWS SHIP (tracker strip at the top: a tiny ship creeping JAN -> JUN toward a red Cuddalore pin),
// torn CALENDAR pages, EMPTY TRICORN HATS on the sand (= the fallen; never bodies).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                            colour code object (ART.md hexes): sand sandDk palm casu sea deep foam lagoon ochre ochreSh port
//                                smoke smokeDk dawn1-3 peace1-3 night moon cal calHead red gold french navy jama hull ink hat cream wood woodDk
//   DAWN, PEACE, NIGHT           sky band arrays (blood-red dawn battle / calm gold-rose peace / indigo night).
//   coastBg(lt, o={})            Cuddalore coast background: P.bg with o.sky bands (default DAWN), o.sun [x,y,r] | null (default
//                                [740, y-190, 150]), o.sunCol, o.y horizon (default 1000), o.shore y of the waterline (default y+240),
//                                sea band (with sun glitter) to the shore, sand foreground with low dunes, coconut palms (o.palms,
//                                default true), o.night bool (stars + moon at o.moon [x,y,r], default [800,330,70]), o.pan px parallax,
//                                o.tint [hex,k] colour wash on land + sea.
//   redoubt(x, y, s, lt, o={})   French-held fort/redoubt, y = ground line, ~920*s wide (glacis), ~300*s tall: ochre low sloped
//                                curtain + two pointed star bastions, dark gun ports, no flag. o.fire 0..1 (muzzle flashes at the
//                                ports, flickering per port), o.smoke 0..1 (smoke cloud over it), o.tint [hex,k].
//   hat(x, y, s, lt, o={})       one empty tricorn lying on sand, ~120*s wide, x,y = centre. o.rot radians, o.col (default '#2A2420'),
//                                o.a alpha, o.wet bool (darker, wet sheen + foam edge).
//   musket(x, y, s, o={})        a dropped musket lying on sand, ~300*s long, x,y = centre. o.rot radians, o.a alpha.
//   tracker(lt, p, o={})         THE NEWS TRACKER strip at the top (y 150-240): teal sea band, cream dotted line, JAN..JUN labels,
//                                tiny ship at progress p 0..1 (0 = JAN at the left end, 1 = at the red Cuddalore pin, right end).
//                                o.a alpha, o.slide 0..1 (drops in from above when < 1), o.arrive 0..1 (pin turns gold + pulses).
//   calendar(x, y, s, lt, m, o={}) cream desk calendar block, ~420*s wide, ~480*s tall, x = centre, y = desk line (bottom).
//                                m float 0..5 = JAN..JUN; the fractional part = the top page (month floor(m)) flipping up over the
//                                binding and flying away; when m decreases the same page flips back down. o.a alpha.
//   smoke(x, y, r, lt, o={})     drifting smoke puff cluster (~2r wide). o.a alpha, o.col, o.drift px/s sideways (default 14),
//                                o.seed number (default from x,y).
//   a1Fire(lt)                   the hook (full frame incl. shake + vignette; caller adds P.grain(); P.border()). Continuous for lt in
//                                [-2, 1.2]: lt < -0.05 = still dawn, the gunner's linstock creeping to the touch hole, wisps of old
//                                smoke; lt = 0 the barrel is already recoiling with the first flash (frame 0 moving); burst + shake ~0.05.
//   EXTRA helpers (optional): frigate(x, y, s, lt, o={}) British/French sailing warship with NO flag, y = waterline, ~520*s long,
//                                ~470*s tall; o.sil hex (flat silhouette colour), o.lantern 0..1 (stern lantern glow), o.rock.
//                             soldier(x, y, s, lt, o={}) faceless P.person with o.side 'brit' (red, white cross-belts) | 'french'
//                                (pale blue-white, navy cuffs/belt) | 'sepoy' (white jama, plain turban); other o = P.person opts.
//                             tent(x, y, s, col) a plain canvas army tent (y = ground).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  sand: '#E8D3A2', sandDk: '#CDB27C', palm: '#2F4A32', casu: '#3E5A3C', sea: '#2F7F95', deep: '#1D4F66', foam: '#EEF3EA', lagoon: '#5FA3A6',
  ochre: '#D8B27A', ochreSh: '#A9824E', port: '#3A2A20', smoke: '#B9AFA2', smokeDk: '#8F877C',
  dawn1: '#E0553A', dawn2: '#F08A4B', dawn3: '#F6C27A', peace1: '#F6D9A8', peace2: '#EDB98A', peace3: '#D99A7A',
  night: '#1C1E33', moon: '#F3EBD0', cal: '#F3EAD3', calHead: '#B23A32',
  red: '#B23A32', gold: '#E9B23C', french: '#DDE3EE', navy: '#2C3E66', jama: '#ECE6D6',
  hull: '#5A3A2A', ink: '#1C1A22', hat: '#2A2420', cream: '#F6ECD2', wood: '#6B4A2E', woodDk: '#4A3020',
};
export const DAWN = [C.dawn1, C.dawn2, C.dawn3];
export const PEACE = [C.peace1, C.peace2, C.peace3];
export const NIGHT = ['#14162A', C.night, '#2A2C48'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const tinter = (o = {}) => { const tn = o.tint || null, nt = !!o.night; return (c) => { let v = c; if (tn) v = mix(v, tn[0], tn[1]); if (nt) v = mix(v, C.night, 0.6); return v; }; };
function star(x, y, r0, r1, n, col, rot = 0) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? r0 : r1; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }

// ======================================================================= SMOKE
export function smoke(x, y, r, lt = 0, o = {}) {
  const a = clamp(o.a ?? 0.85); if (a <= 0 || r <= 0) return;
  const col = o.col || C.smoke, dk = mix(col, C.smokeDk, 0.8), seed = o.seed ?? (x * 0.013 + y * 0.007), dr = o.drift ?? 14;
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const ox = (rnd(seed + i * 1.37) - 0.5) * 1.7 * r + Math.sin(lt * 0.5 + i * 1.9) * r * 0.06 + lt * dr * (0.7 + rnd(seed + i) * 0.6);
    const oy = (rnd(seed + i * 2.71 + 3) - 0.55) * 0.8 * r - lt * 6 * (0.5 + rnd(seed + i * 5));
    const rr = r * (0.45 + rnd(seed + i * 3.3) * 0.4) * (1 + Math.sin(lt * 0.7 + i) * 0.04);
    pts.push([x + ox, y + oy, rr]);
  }
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = dk; ctx.beginPath(); for (const [px, py, rr] of pts) { ctx.moveTo(px + rr, py + rr * 0.22); ctx.arc(px, py + rr * 0.22, rr, 0, TAU); } ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); for (const [px, py, rr] of pts) { ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU); } ctx.fill();
  ctx.globalAlpha *= 0.5; ctx.fillStyle = mix(col, '#FFF6E6', 0.45); ctx.beginPath(); for (const [px, py, rr] of pts) { ctx.moveTo(px - rr * 0.2 + rr * 0.45, py - rr * 0.35); ctx.arc(px - rr * 0.2, py - rr * 0.35, rr * 0.45, 0, TAU); } ctx.fill();
  ctx.restore();
}

// ======================================================================= COAST BACKGROUND
function cocoPalm(x, y, s, lt, col) { P.palm(x, y, s, lt, col); }
function casuarina(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rect(-5, -60, 10, 60, mix(col, '#2A2018', 0.4));
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -380); ctx.quadraticCurveTo(52, -200, 62, -60); ctx.quadraticCurveTo(0, -40, -62, -60); ctx.quadraticCurveTo(-52, -200, 0, -380); ctx.fill();
  ctx.restore();
}
export function coastBg(lt = 0, o = {}) {
  const y = o.y ?? 1000, shore = o.shore ?? y + 240, pan = o.pan ?? 0, nt = !!o.night;
  const nc = tinter(o);
  if (nt) {
    P.bg(lt, { bands: o.sky || NIGHT, sun: null, horizon: y });
    for (let i = 0; i < 70; i++) { const sx = rnd(i * 1.3) * W, sy = 120 + rnd(i * 2.9 + 7) * (y - 220), a = 0.3 + 0.35 * Math.sin(lt * 2.4 + i); ctx.fillStyle = `rgba(243,235,208,${clamp(a)})`; ctx.fillRect(sx, sy, 4, 4); }
    const [mx, my, mr] = o.moon || [800, 330, 70];
    glow(mx, my, mr * 3, '243,235,208', 0.25); circ(mx, my, mr, C.moon);
  } else P.bg(lt, { bands: o.sky || DAWN, sun: o.sun === undefined ? [740, y - 190, 150] : o.sun, sunCol: o.sunCol, horizon: y });
  // sea: lighter horizon band, then flat teal bands deepening toward the shore
  const seaTop = mix(C.sea, (o.sky || DAWN)[2] || C.sea, nt ? 0.1 : 0.35);
  rect(-300, y, W + 600, shore - y + 40, nc(C.sea));
  rect(-300, y, W + 600, 16, nc(seaTop));
  const nb = 4;
  for (let i = 0; i < nb; i++) {
    const yy = y + 24 + (i / nb) * (shore - y - 30), amp = 3 + i * 2;
    ctx.beginPath(); ctx.moveTo(-300, shore + 60);
    for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, yy + Math.sin(x * 0.011 + lt * (0.8 + i * 0.2) + i * 1.7) * amp);
    ctx.lineTo(W + 300, shore + 60); ctx.closePath(); ctx.fillStyle = nc(i % 2 ? C.deep : mix(C.sea, C.deep, 0.4)); ctx.globalAlpha = 0.35 + i * 0.08; ctx.fill(); ctx.globalAlpha = 1;
  }
  // sun / moon glitter path
  const gl = nt ? (o.moon || [800, 330, 70]) : o.sun === undefined ? [740, y - 190, 150] : o.sun;
  if (gl) {
    ctx.save(); ctx.globalAlpha = nt ? 0.5 : 0.7;
    for (let i = 0; i < 16; i++) {
      const k = i / 16, yy = y + 10 + k * (shore - y - 20), w = 30 + k * 160 * (0.6 + rnd(i) * 0.8), xx = gl[0] + Math.sin(lt * 1.5 + i * 2.3) * 14 + (rnd(i * 3) - 0.5) * 40 * k;
      rect(xx - w / 2, yy, w, 4 + k * 4, nt ? C.moon : mix(o.sunCol || '#FBE3A1', '#FFFFFF', 0.2));
    }
    ctx.restore();
  }
  // shore: wet band + foam line
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, shore + Math.sin(x * 0.009 + 1.3) * 10 + Math.sin(lt * 1.1) * 5);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = nc(mix(C.sandDk, C.sea, 0.25)); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, shore + 22 + Math.sin(x * 0.009 + 1.3) * 10 + Math.sin(lt * 1.1 + 0.4) * 9);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = nc(C.sand); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.9;
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const yy = shore + 4 + Math.sin(x * 0.009 + 1.3) * 10 + Math.sin(lt * 1.1) * 5 + Math.sin(x * 0.05 + lt * 2) * 3; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.strokeStyle = nc(C.foam); ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
  // low dunes (far shade band + near light band)
  const dune = (yy, amp, ph, col) => {
    ctx.beginPath(); ctx.moveTo(-300, H + 300);
    for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, yy - amp * (0.5 + 0.5 * Math.sin((x - pan * 0.6) * 0.004 + ph) * Math.cos((x - pan * 0.6) * 0.0017 + ph * 1.7)));
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  dune(shore + 140, 50, 1.2, nc(C.sandDk));
  dune(shore + 210, 40, 3.7, nc(C.sand));
  // ripples on the near sand
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 16; i++) { const rx = ((rnd(i * 2.3) * (W + 300) - pan * 0.9) % (W + 300) + W + 300) % (W + 300) - 150, ry = shore + 240 + rnd(i * 5.1) * 520; stroke([[rx - 50, ry], [rx, ry - 6], [rx + 50, ry]], nc(C.sandDk), 4); }
  ctx.restore();
  if (o.palms ?? true) {
    const pc = nc(C.palm);
    casuarina(-30 - pan * 0.5, shore + 140, 0.7, nc(C.casu)); casuarina(40 - pan * 0.5, shore + 150, 0.55, nc(C.casu));
    cocoPalm(60 - pan * 0.7, shore + 170, 0.75, lt, pc); cocoPalm(-60 - pan * 0.7, shore + 220, 1.0, lt + 1, pc);
    cocoPalm(980 - pan * 0.7, shore + 160, 0.7, lt + 2, pc); casuarina(1050 - pan * 0.5, shore + 150, 0.6, nc(C.casu));
  }
}

// ======================================================================= THE REDOUBT (local; not P.fort)
export function redoubt(x, y, s = 1, lt = 0, o = {}) {
  const nc = tinter(o), fire = clamp(o.fire ?? 0), sm = clamp(o.smoke ?? 0);
  const lit = nc(C.ochre), sh = nc(C.ochreSh), dk = nc(C.port), earth = nc(mix(C.sandDk, C.ochreSh, 0.35)), cap = nc(mix(C.ochre, '#FFF0D0', 0.25));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 4, 470, 22, 'rgba(40,20,10,0.22)');
  // glacis: long low sloped earth bank
  poly([[-470, 4], [-380, -62], [380, -62], [470, 4]], earth);
  poly([[150, -62], [380, -62], [470, 4], [190, 4]], nc(mix(C.sandDk, C.ochreSh, 0.6)));
  // curtain wall: sloped (battered) face, parapet with embrasures
  poly([[-300, -60], [-284, -220], [284, -220], [300, -60]], lit);
  poly([[90, -60], [96, -220], [284, -220], [300, -60]], mix(lit, sh, 0.45));
  rect(-292, -236, 584, 18, cap);
  for (let i = -250; i <= 250; i += 100) rect(i - 14, -236, 28, 20, dk);
  rect(-296, -120, 592, 8, sh);
  // the gun ports (in the curtain)
  const ports = [[-190, -160], [-70, -160], [70, -160], [190, -160]];
  // two star bastions: a pointed salient toward the viewer, lit left face + shaded right face
  for (const bx of [-340, 340]) {
    poly([[bx - 150, -50], [bx - 136, -250], [bx, -264], [bx, -30]], lit);
    poly([[bx, -30], [bx, -264], [bx + 136, -250], [bx + 150, -50]], sh);
    poly([[bx - 140, -250], [bx, -266], [bx + 140, -250], [bx, -276]], cap);
    stroke([[bx, -30], [bx, -266]], nc(mix(C.ochreSh, '#2A1A10', 0.3)), 4);
    ports.push([bx - 70, -176], [bx + 70, -176]);
  }
  for (const [px, py] of ports) { ctx.fillStyle = dk; ctx.beginPath(); ctx.roundRect(px - 18, py - 13, 36, 26, 6); ctx.fill(); }
  // fire: flickering muzzle flashes from the ports
  if (fire > 0) ports.forEach(([px, py], i) => {
    const ph = Math.pow(Math.max(0, Math.sin(lt * 6.3 + i * 2.17)), 6) * fire;
    if (ph <= 0.02) return;
    glow(px, py, 120 * ph, '255,200,110', 0.7 * ph);
    star(px, py + 6, 18 * ph, 62 * ph, 7, '#FFD15C', lt * 3 + i);
    star(px, py + 6, 8 * ph, 26 * ph, 6, '#FFF3C4', i);
  });
  if (sm > 0) {
    smoke(-260, -300, 110, lt, { a: 0.85 * sm, seed: 3.1, drift: 10 });
    smoke(60, -330, 140, lt, { a: 0.85 * sm, seed: 7.7, drift: 12 });
    smoke(330, -310, 110, lt, { a: 0.8 * sm, seed: 11.3, drift: 9 });
  }
  ctx.restore();
}

// ======================================================================= EMPTY HAT + DROPPED MUSKET
export function hat(x, y, s = 1, lt = 0, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  let col = o.col || C.hat; if (o.wet) col = mix(col, '#0E1418', 0.4);
  const crown = mix(col, '#7A6A58', 0.32), edge = mix(col, '#9A8A76', 0.45);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= clamp(a);
  ell(6, 16, 66, 22, 'rgba(40,24,10,0.28)');
  // brim: rounded triangle with concave sides (three cocked-up corners)
  const brim = () => { ctx.beginPath(); ctx.moveTo(-64, 20); ctx.quadraticCurveTo(0, 14, 64, 20); ctx.quadraticCurveTo(40, -10, 0, -42); ctx.quadraticCurveTo(-40, -10, -64, 20); ctx.closePath(); };
  brim(); ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  // round crown dome in the middle of the three cocked-up brims
  ell(0, 2, 30, 22, mix(col, '#000', 0.2)); ell(0, -1, 27, 19, crown); ell(-7, -6, 12, 7, mix(crown, '#B0A08A', 0.3));
  if (o.wet) {
    ctx.save(); ctx.globalAlpha *= 0.85; stroke([[-50, 10], [-20, -12]], '#9FC4CC', 4); ctx.restore();
    const w = Math.sin(lt * 1.3) * 6;
    stroke([[-80 + w, 34], [-30 + w, 30], [20 + w, 36], [80 + w, 30]], C.foam, 6);
  }
  ctx.restore();
}
export function musket(x, y, s = 1, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= clamp(a);
  ctx.save(); ctx.globalAlpha *= 0.25; ctx.translate(4, 8); poly([[-150, -12], [-60, -6], [150, -2], [150, 3], [-60, 8], [-150, 16]], '#3A2410'); ctx.restore();
  // stock (butt to the left), barrel to the right, ramrod, two bands
  poly([[-150, -14], [-112, -10], [-40, -6], [20, -5], [20, 5], [-40, 8], [-112, 14], [-150, 18]], C.wood);
  poly([[-150, 6], [-112, 8], [-40, 6], [20, 5], [20, 7], [-112, 14], [-150, 18]], C.woodDk);
  rect(-30, -6, 180, 8, '#2A2622'); rect(-30, -6, 180, 3, '#5A5650');
  stroke([[-10, 7], [140, 4]], '#3A3632', 3);
  rect(30, -8, 6, 14, '#8A8070'); rect(90, -8, 6, 13, '#8A8070');
  ctx.restore();
}

// ======================================================================= SHIPS, SOLDIERS, TENTS (extra helpers)
export function frigate(x, y, s = 1, lt = 0, o = {}) {
  const sil = o.sil || null, f = (c) => (sil ? sil : c);
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.6 + x * 0.01) * 6 * s); ctx.rotate(Math.sin(lt * 1.2 + x * 0.02) * 0.02 * (o.rock ?? 1)); ctx.scale(s, s);
  // hull
  poly([[-260, -86], [-200, -70], [210, -70], [262, -110], [230, 0], [-210, 0], [-250, -40]], f(C.hull));
  if (!sil) { rect(-200, -60, 410, 16, C.cream); for (let i = -180; i < 200; i += 44) rect(i, -58, 18, 12, C.port); }
  poly([[-262, -130], [-200, -130], [-196, -76], [-256, -84]], f(C.hull));
  // masts + bowsprit (rigging lines)
  ctx.fillStyle = f(C.ink); ctx.fillRect(-4, -470, 8, 400); ctx.fillRect(-124, -400, 7, 330); ctx.fillRect(114, -390, 7, 320);
  stroke([[240, -100], [350, -170]], f(C.ink), 6);
  ctx.save(); ctx.globalAlpha *= 0.6; stroke([[350, -170], [0, -470], [-120, -400], [-250, -130]], f(C.ink), 2); ctx.restore();
  // square sails (cream), three per main mast, jib
  const sail = f(o.sail || C.cream), sailSh = f(mix(o.sail || C.cream, C.ochreSh, 0.3));
  for (const [mx, top, w, n] of [[0, -450, 180, 3], [-120, -380, 140, 3], [117, -372, 130, 3]]) {
    for (let k = 0; k < n; k++) {
      const ww = w * (0.72 + k * 0.14), h = 88 + k * 6, t0 = top + k * 104;
      ctx.fillStyle = sail; ctx.beginPath(); ctx.moveTo(mx - ww / 2, t0); ctx.lineTo(mx + ww / 2, t0); ctx.quadraticCurveTo(mx + ww / 2 + 14, t0 + h / 2, mx + ww / 2, t0 + h); ctx.quadraticCurveTo(mx, t0 + h + 14, mx - ww / 2, t0 + h); ctx.quadraticCurveTo(mx - ww / 2 + 10, t0 + h / 2, mx - ww / 2, t0); ctx.fill();
      if (!sil) rect(mx + ww * 0.18, t0 + 4, ww * 0.3, h - 6, sailSh);
    }
  }
  poly([[10, -440], [330, -172], [190, -150]], sail);
  if (o.lantern) { glow(-250, -140, 90, '255,210,120', 0.7 * o.lantern); circ(-250, -140, 9, '#FFE3A0'); }
  ctx.restore();
}
export function soldier(x, y, s = 1, lt = 0, o = {}) {
  const side = o.side || 'brit';
  const col = side === 'french' ? C.french : side === 'sepoy' ? C.jama : C.red;
  const hatK = side === 'sepoy' ? 'turban' : 'tricorn';
  P.person(x, y, s, { hat: hatK, hatCol: mix(C.jama, '#FFFFFF', 0.3), gun: true, pose: 'march', t: lt, ...o, col: o.col || col });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (side === 'brit') { stroke([[-32, -262], [40, -158]], '#F4F0E6', 10); stroke([[32, -262], [-40, -158]], '#F4F0E6', 10); }
  if (side === 'french') { rect(-44, -170, 88, 12, C.navy); stroke([[-48, -176], [-52, -164]], C.navy, 16); }
  if (side === 'sepoy') rect(-44, -166, 88, 10, mix(C.jama, C.ochreSh, 0.35));
  ctx.restore();
}
export function tent(x, y, s = 1, col = '#E9DFC6') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(10, 4, 150, 14, 'rgba(40,20,10,0.22)');
  poly([[-130, 0], [0, -170], [130, 0]], col); poly([[0, -170], [130, 0], [40, 0]], mix(col, C.ochreSh, 0.35));
  poly([[-20, 0], [0, -120], [24, 0]], mix(col, C.port, 0.7));
  stroke([[0, -170], [0, -196]], C.wood, 6);
  ctx.restore();
}

// ======================================================================= NEWS TRACKER (top strip)
function miniShip(x, y, lt, col = C.hull) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 3) * 1.5); ctx.rotate(Math.sin(lt * 2.2) * 0.04);
  poly([[-24, -6], [24, -8], [18, 4], [-18, 4]], col);
  rect(-1.5, -38, 3, 32, C.ink);
  poly([[-14, -34], [14, -34], [16, -10], [-16, -10]], C.cream); poly([[3, -34], [14, -34], [16, -10], [4, -10]], mix(C.cream, C.ochreSh, 0.3));
  poly([[2, -36], [26, -10], [4, -10]], C.cream);
  ctx.restore();
}
export function tracker(lt, p = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const sl = clamp(o.slide ?? 1), arr = clamp(o.arrive ?? 0);
  const dy = -(1 - eo(sl)) * 160, x0 = 74, x1 = 1006, y0 = 150 + dy, y1 = 240 + dy, ly = 190 + dy;
  const lx0 = 150, lx1 = 830, px = 956, sx = lerp(lx0, 930, clamp(p));
  ctx.save(); ctx.globalAlpha *= a * clamp(sl * 1.5);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(x0 + 6, y0 + 8, x1 - x0, y1 - y0, 14); ctx.fill();
  ctx.fillStyle = C.sea; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 14); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 14); ctx.clip();
  rect(x0, y0 + 64, x1 - x0, 30, C.deep);
  ctx.globalAlpha *= 0.35; for (let i = 0; i < 16; i++) { const wx = x0 + ((rnd(i * 1.9) * 940 + lt * 20) % 940), wy = y0 + 14 + rnd(i * 4.1) * 44; stroke([[wx, wy], [wx + 20, wy - 3], [wx + 40, wy]], C.foam, 3); }
  ctx.restore();
  ctx.strokeStyle = C.cream; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12, 10); ctx.stroke();
  // dotted route + solid wake behind the ship
  ctx.fillStyle = C.cream; for (let x = lx0; x <= px - 20; x += 16) if (x > sx) ctx.fillRect(x - 3, ly - 3, 6, 6);
  stroke([[lx0, ly], [Math.max(lx0, sx - 20), ly]], C.cream, 5);
  // month dots + labels
  ctx.font = '900 20px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  MONTHS.forEach((m, i) => {
    const mx = lerp(lx0, lx1, i / 5), past = sx >= mx - 4;
    circ(mx, ly, 8, past ? C.gold : C.cream); circ(mx, ly, 3.5, C.deep);
    ctx.fillStyle = past ? C.gold : C.cream; ctx.fillText(m, mx, ly + 31);
  });
  ctx.letterSpacing = '0px';
  // the red Cuddalore pin (turns gold + pulses on arrival)
  if (arr > 0) { for (let k = 0; k < 2; k++) { const q = ((lt * 1.2 + k * 0.5) % 1); ctx.save(); ctx.globalAlpha *= arr * (1 - q); ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, ly - 8, 16 + q * 34, 0, TAU); ctx.stroke(); ctx.restore(); } glow(px, ly - 8, 60, '233,178,60', 0.6 * arr); }
  const pc = mix(C.red, C.gold, arr);
  ctx.fillStyle = pc; ctx.beginPath(); ctx.moveTo(px, ly + 18); ctx.lineTo(px - 14, ly - 6); ctx.arc(px, ly - 10, 16, Math.PI * 0.85, Math.PI * 0.15); ctx.closePath(); ctx.fill();
  circ(px, ly - 10, 6, C.cream);
  // the ship
  miniShip(sx, ly + 4, lt);
  ctx.restore();
}

// ======================================================================= DESK CALENDAR
function calPage(m, w, h, back = false) {
  // page drawn with its top edge at y=0, centred on x
  if (back) { rect(-w / 2, 0, w, h, mix(C.cal, C.ochreSh, 0.35)); rect(-w / 2, 0, w, 12, mix(C.cal, C.ochreSh, 0.5)); return; }
  rect(-w / 2, 0, w, h, C.cal);
  rect(-w / 2, 0, w, 96, C.calHead); rect(-w / 2, 90, w, 6, mix(C.calHead, '#000', 0.25));
  ctx.font = '900 70px Inter'; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = C.cream; ctx.fillText(MONTHS[clamp(Math.round(m), 0, 5)], 4, 52); ctx.letterSpacing = '0px';
  const gc = mix(C.cal, C.sandDk, 0.45), cols = 6, rows = 5, gx = -w / 2 + 26, gy = 124, cw = (w - 52) / cols, ch = (h - 150) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { ctx.fillStyle = gc; ctx.beginPath(); ctx.roundRect(gx + c * cw + 5, gy + r * ch + 5, cw - 10, ch - 10, 4); ctx.fill(); }
}
export function calendar(x, y, s = 1, lt = 0, m = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  m = clamp(m, 0, 5); const i = Math.min(5, Math.floor(m + 1e-6)), f = i >= 5 ? 0 : m - i;
  const w = 380, h = 400, top = -470;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ell(20, 4, 250, 22, 'rgba(30,15,5,0.3)');
  // wooden easel block behind + page stack thickness
  poly([[-210, 0], [-190, top - 26], [190, top - 26], [210, 0]], C.woodDk);
  poly([[-200, 0], [-182, top - 16], [182, top - 16], [200, 0]], C.wood);
  for (let k = 0; k < 5; k++) rect(-w / 2 + 4, top + h + k * 7, w - 8, 5, k % 2 ? mix(C.cal, C.sandDk, 0.5) : C.cal);
  rect(-w / 2 - 14, -24, w + 28, 24, C.woodDk);
  // the page under (next month) while the top one lifts
  ctx.save(); ctx.translate(0, top);
  calPage(f > 0 ? i + 1 : i, w, h);
  if (f > 0) {
    // top page flips up over the binding: scaleY cos(f pi); past half-way its back shows above, then it flies off and fades
    const k = Math.cos(f * Math.PI), fly = clamp((f - 0.55) / 0.45);
    ctx.save(); ctx.globalAlpha *= 1 - fly * fly;
    ctx.translate(fly * 60, -fly * 90); ctx.rotate(fly * 0.35);
    if (k > 0) { ctx.scale(1, Math.max(0.02, k)); calPage(i, w, h); ctx.fillStyle = `rgba(60,30,10,${0.25 * (1 - k)})`; ctx.fillRect(-w / 2, 0, w, h); }
    else { ctx.scale(1, Math.min(-0.02, k)); calPage(i, w, h, true); }
    ctx.restore();
  }
  ctx.restore();
  // binding rings
  for (const bx of [-110, 0, 110]) { rect(bx - 10, top - 30, 20, 36, C.ink); rect(bx - 6, top - 26, 6, 26, '#6A6058'); }
  ctx.restore();
}

// ======================================================================= A1 · THE HOOK (cannon fires toward camera-left at blood-red dawn)
const A1SKY = ['#9E2E26', C.dawn1, C.dawn2, C.dawn3];
const a1Recoil = (lt) => (lt < -0.05 ? 0 : lt < 0.07 ? eo((lt + 0.05) / 0.12) : Math.max(0, 1 - eio(clamp((lt - 0.07) / 0.9))));
export function a1Fire(lt) {
  const [dx, dy] = P.shk(lt, 0.05, 30, 0.6);
  const HZ = 1120;
  ctx.save(); ctx.translate(dx, dy);
  P.bg(lt, { bands: A1SKY, sun: [640, HZ - 150, 210], sunCol: '#FBC98A', horizon: HZ });
  // far dune line with the redoubt silhouette and a line of tiny red-coats
  const far = mix(C.ochreSh, '#6A2A22', 0.45);
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, HZ - 20 - 26 * Math.sin(x * 0.006 + 1.1)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = far; ctx.fill();
  redoubt(930, HZ - 8, 0.32, lt, { tint: ['#5A2420', 0.7], fire: lt < -0.05 ? 0.3 : 0.8, smoke: 0.0 });
  smoke(900, HZ - 170, 60, lt, { a: 0.55, col: mix(C.smoke, C.dawn1, 0.35), seed: 2.2, drift: 8 });
  smoke(1010, HZ - 200, 50, lt, { a: 0.45, col: mix(C.smoke, C.dawn1, 0.35), seed: 5.5, drift: 8 });
  for (let i = 0; i < 11; i++) P.person(120 + i * 34, HZ - 36 - 8 * Math.sin(i * 0.5), 0.15, { col: '#5A1A18', hat: 'tricorn', pose: 'march', t: lt + i * 0.13, gun: true });
  // foreground dune (warm dawn-lit sand), rising toward camera
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, 1260 + 40 * Math.sin(x * 0.004 + 0.4) - x * 0.06); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = mix(C.sandDk, C.dawn1, 0.3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, 1380 + 30 * Math.sin(x * 0.006 + 2.2)); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = mix(C.sand, C.dawn2, 0.25); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 12; i++) { const rx = rnd(i * 3.3) * W, ry = 1430 + rnd(i * 1.9) * 400; stroke([[rx - 60, ry], [rx, ry - 8], [rx + 60, ry]], mix(C.sandDk, C.dawn1, 0.3), 5); } ctx.restore();
  // the cannon (black, on its wheel) pointing up-left toward camera-left; recoils right when it fires
  const rc = a1Recoil(lt), fire = lt < -0.05 ? 0 : clamp((lt + 0.06) / 0.95);
  const cx = 640 + rc * 70, cy = 1300;
  ell(cx + 40, cy + 150, 300, 30, 'rgba(50,15,10,0.35)');
  ctx.save(); ctx.translate(cx, cy); ctx.scale(-1, 1); P.cannon(0, 0, 2.7, -0.16 - rc * 0.05, fire); ctx.restore();
  // trail (carriage) to the right
  poly([[cx + 20, cy + 40], [cx + 300, cy + 150], [cx + 290, cy + 172], [cx, cy + 90]], '#2A1A14');
  // the gunner (red coat, faceless) with the linstock: creeps to the touch hole, then steps back after the shot
  const back = lt < -0.05 ? 0 : eo(clamp((lt + 0.05) / 0.4)), reach = lt < -0.05 ? eo(clamp((lt + 2) / 1.9)) : 1;
  const gx = 930 + back * 40, gy = 1430;
  soldier(gx, gy, 1.05, lt, { side: 'brit', pose: 'point', flip: true, gun: false, col: mix(C.red, '#3A0E0C', 0.35) });
  const hx = gx - 150 * 1.05, hy = gy - 270 * 1.05, tx = cx + 108 + (1 - reach) * 50 + back * 30, ty = cy - 70 - (1 - reach) * 40 - back * 60;
  stroke([[hx, hy], [tx, ty]], '#2A1A14', 9);
  if (lt < 0.1) { glow(tx, ty, 26, '255,190,90', 0.9); circ(tx, ty, 6, '#FFD15C'); }
  // muzzle: big crimson + orange bursts, cream flash wash
  const mx = cx - 520, my = cy - 150 - rc * 10;
  if (lt >= -0.05 && lt < 0.35) glow(mx, my, 300, '255,220,150', 0.7 * (1 - clamp((lt + 0.05) / 0.4)));
  // smoke rolls out of the muzzle toward camera-left
  if (lt > -0.05) {
    const k = lt + 0.05;
    for (let j = 0; j < 4; j++) smoke(mx - k * (160 + j * 70) + j * 40, my - k * (30 + j * 30) + j * 30, (90 + j * 20) * (0.5 + k * 1.1), lt, { a: 0.9 * clamp(1.4 - k * 0.6), col: mix(C.smoke, C.dawn2, 0.25), seed: 20 + j * 3, drift: 0 });
  } else smoke(mx + 80, my - 80, 70, lt, { a: 0.4, col: mix(C.smoke, C.dawn2, 0.3), seed: 33, drift: 10 });
  P.burst(mx, my, lt, -0.04, { col: '#B3202F', r: 520, n: 14 });
  P.burst(mx, my, lt, 0.0, { col: '#F6A04A', r: 300, n: 12 });
  ctx.restore();
  P.flash(lt >= -0.05 ? 0.12 * (1 - clamp((lt + 0.05) / 0.2)) : 0, '#FFE9C4');
  P.vignette(0.5);
}

// ======================================================================= A1b · high angle: empty hats + muskets on the sand
function a1bHats(lt) {
  rect(-300, -300, W + 600, H + 600, mix(C.sand, C.dawn2, 0.18));
  ctx.save(); ctx.globalAlpha = 0.55;
  for (let i = 0; i < 22; i++) { const y = -100 + i * 100 + Math.sin(i) * 20; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 30) { const yy = y + Math.sin(x * 0.01 + i * 0.7) * 18; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.strokeStyle = mix(C.sandDk, C.dawn1, 0.2); ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();
  // boot prints leading off
  for (let i = 0; i < 8; i++) ell(860 + i * 26 + (i % 2) * 30, 1460 - i * 120, 14, 24, mix(C.sandDk, '#7A5030', 0.25), 0.2);
  musket(420, 760, 1.6, { rot: 0.5 }); musket(700, 1140, 1.5, { rot: -0.35 }); musket(300, 1260, 1.4, { rot: 2.7 });
  for (const [hx, hy, hs, hr] of [[560, 600, 1.7, -0.3], [300, 940, 1.5, 0.6], [780, 880, 1.6, 2.4], [520, 1300, 1.8, -2.1], [860, 1340, 1.3, 0.9]]) hat(hx, hy, hs, lt, { rot: hr });
  // smoke drifting across + its shadow
  const sx = -300 + lt * 700;
  for (let j = 0; j < 3; j++) {
    ctx.save(); ctx.globalAlpha = 0.18; smoke(sx + j * 360 + 80, 820 + j * 220 + 120, 150, lt, { col: '#3A2A20', seed: 40 + j, drift: 0, a: 1 }); ctx.restore();
    smoke(sx + j * 360, 820 + j * 220, 150, lt, { a: 0.6, col: mix(C.smoke, C.dawn3, 0.2), seed: 40 + j, drift: 0 });
  }
  P.vignette(0.45);
}

// ======================================================================= A5 · Cuddalore 1783, golden wide
function townRoofs(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 12; i++) {
    const hx = -340 + i * 62 + rnd(i) * 20, hh = 60 + rnd(i * 2.3) * 60, hw = 56 + rnd(i * 3.1) * 20;
    rect(hx, -hh - 120, hw, hh, i % 3 ? '#E7CFA2' : '#D9B988'); rect(hx + hw * 0.6, -hh - 120, hw * 0.4, hh, '#C29C6A');
    poly([[hx - 6, -hh - 120], [hx + hw / 2, -hh - 160], [hx + hw + 6, -hh - 120]], i % 2 ? '#B0583A' : '#9A4A30');
  }
  ctx.restore();
}
function fishBoat(x, y, s, col = '#3A2A20') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-90, -10], [90, -14], [70, 8], [-74, 8]], col);
  stroke([[-10, -10], [0, -110]], col, 5);
  poly([[2, -108], [60, -24], [-4, -26]], '#E8DCC0');
  ctx.restore();
}
function a5Coast(lt, d) {
  const HZ = 740, SH = 960, pan = lt * 14;
  coastBg(lt, { y: HZ, shore: SH, sky: ['#F8DFA4', '#F4C87A', '#EDAA62'], sun: [300, HZ - 170, 120], sunCol: '#FFF0C0', pan, palms: false });
  // river-mouth lagoon cutting in from the sea at the left
  ctx.fillStyle = C.lagoon; ctx.beginPath(); ctx.moveTo(-300, SH + 10); ctx.lineTo(260, SH + 10);
  ctx.bezierCurveTo(300, SH + 120, 120, SH + 200, 190, SH + 330); ctx.bezierCurveTo(240, SH + 420, 120, SH + 520, -300, SH + 560); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 6; i++) stroke([[-40 + i * 30, SH + 100 + i * 70], [60 + i * 30, SH + 96 + i * 70]], '#BFE0DC', 4); ctx.restore();
  // fort + town walls by the sea (town roofs behind the walls)
  ctx.save(); ctx.translate(-pan * 0.3, 0);
  townRoofs(660, 1250, 0.9, lt);
  redoubt(660, 1250, 0.68, lt);
  ctx.restore();
  // fishing boats pulled up on the beach + tiny figures
  for (const [bx, by, bs] of [[420, SH + 70, 0.55], [520, SH + 60, 0.45], [900, SH + 66, 0.5], [990, SH + 80, 0.4]]) fishBoat(bx - pan * 0.5, by, bs);
  for (let i = 0; i < 5; i++) P.person(330 + i * 110 + Math.sin(lt * 0.6 + i) * 10 - pan * 0.5, 1330 + (i % 2) * 34, 0.2, { col: i % 2 ? C.jama : '#3A2A20', hat: 'turban', hatCol: C.cream, pose: 'march', t: lt });
  // foreground palms framing
  cocoPalm(-80 - pan, 1520, 1.25, lt, C.palm); cocoPalm(950 - pan, 1500, 1.1, lt + 1.5, C.palm);
  casuarina(1060 - pan, 1520, 1.0, C.casu);
}

// ======================================================================= A6 · split coast: British camp left, French on the walls right
function a6Camps(lt, d) {
  const HZ = 820, SH = 1020;
  coastBg(lt, { y: HZ, shore: SH, sky: ['#F6D9A8', '#F2B878', '#E88A56'], sun: [540, HZ - 110, 110], sunCol: '#FFE2A8', palms: false });
  for (const [fx, fs, ph] of [[220, 0.22, 0], [470, 0.17, 1], [840, 0.2, 2]]) frigate(fx + Math.sin(lt * 0.3 + ph) * 6, HZ + 36 + fs * 60, fs, lt + ph);
  // French side (right): the fort, pale blue-white sentries on the walls
  redoubt(800, 1250, 0.72, lt);
  for (let i = 0; i < 6; i++) soldier(620 + i * 64 + (i > 2 ? 60 : 0), 1250 - 0.72 * 236, 0.2, lt, { side: i === 4 ? 'sepoy' : 'french', pose: 'stand' });
  // British side (left): tents + cannons + red-coats on the dunes
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= 560; x += 20) ctx.lineTo(x, 1180 - 60 * Math.sin((x + 200) * 0.004)); ctx.lineTo(560, H + 300); ctx.closePath(); ctx.fillStyle = mix(C.sandDk, C.sand, 0.4); ctx.fill();
  tent(90, 1160, 0.62); tent(250, 1150, 0.55); tent(380, 1170, 0.5);
  for (const [cx, cy] of [[160, 1290], [380, 1300]]) P.cannon(cx, cy, 0.6, -0.08, 0);
  for (let i = 0; i < 5; i++) soldier(70 + i * 90, 1390, 0.34, lt, { side: i === 2 ? 'sepoy' : 'brit', pose: 'stand' });
  // a soft gouache split: warm wash left, cool wash right
  ctx.save(); ctx.globalAlpha = 0.1; rect(-300, -300, 840, H + 600, C.red); rect(540, -300, 840, H + 600, C.navy); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.5; ctx.setLineDash([22, 18]); stroke([[540, 420], [540, 1440]], C.cream, 5); ctx.setLineDash([]); ctx.restore();
}

// ======================================================================= A7 · the captain's desk: calendar pages tear JAN -> JUN
const A7T = [0.55, 1.05, 1.55, 2.05, 2.55];
const a7M = (lt) => A7T.reduce((m, t0) => m + eio(clamp((lt - t0) / 0.34)), 0);
function a7Desk(lt, d) {
  // cabin wall: dark warm planks
  rect(-300, -300, W + 600, H + 600, '#4A3020');
  for (let i = 0; i < 14; i++) rect(-300, 260 + i * 70, W + 600, 4, '#3A2418');
  // stern window on the sea
  const wx0 = 130, wx1 = 950, wy0 = 300, wy1 = 900;
  ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.clip();
  P.bg(lt, { bands: ['#F6E2B4', C.peace1, C.peace2], sun: [760, 560, 80], sunCol: '#FFF0C8', horizon: 700 });
  rect(wx0, 700, wx1 - wx0, 220, C.sea); rect(wx0, 700, wx1 - wx0, 8, mix(C.sea, C.peace1, 0.5));
  for (let i = 0; i < 5; i++) { const yy = 730 + i * 34; ctx.save(); ctx.globalAlpha = 0.5; stroke([[wx0 + ((i * 170 + lt * 40) % 700), yy], [wx0 + ((i * 170 + lt * 40) % 700) + 90, yy]], C.foam, 4); ctx.restore(); }
  const shx = lerp(80, 1000, clamp(lt / d));
  frigate(shx, 716, 0.22, lt);
  ctx.restore();
  // window frame + muntins
  ctx.strokeStyle = '#2E1C12'; ctx.lineWidth = 26; ctx.strokeRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  ctx.lineWidth = 12; for (const fx of [335, 540, 745]) stroke([[fx, wy0], [fx, wy1]], '#2E1C12', 12); stroke([[wx0, 600], [wx1, 600]], '#2E1C12', 12);
  rect(wx0 - 40, wy1 + 10, wx1 - wx0 + 80, 26, '#2E1C12');
  // window light on the wall
  ctx.save(); ctx.globalAlpha = 0.12; poly([[wx0, wy1], [wx1, wy1], [wx1 + 120, 1180], [wx0 - 60, 1180]], '#FFE8B0'); ctx.restore();
  // desk
  rect(-300, 1180, W + 600, 400, '#6B4A2E'); rect(-300, 1180, W + 600, 18, '#8A6440'); rect(-300, 1450, W + 600, 300, '#4A3020');
  // spyglass + inkwell + quill on the desk (plain, no papers with text)
  ctx.save(); ctx.translate(800, 1300); ctx.rotate(-0.12);
  rect(-150, -18, 150, 36, '#C9A04A'); rect(0, -14, 110, 28, '#A8823A'); rect(-160, -20, 14, 40, '#7A5A28'); rect(-4, -20, 10, 40, '#7A5A28'); ctx.restore();
  ell(930, 1240, 44, 14, '#1E1A1A'); rect(896, 1200, 68, 40, '#2A2424'); ell(930, 1200, 34, 10, '#3A3434');
  stroke([[934, 1196], [972, 1110]], '#D8CBB0', 4); ell(990, 1070, 13, 52, '#E8DCC4', 0.42); stroke([[972, 1110], [1008, 1028]], '#BFAE8E', 2);
  // the calendar
  calendar(380, 1330, 0.95, lt, a7M(lt));
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { after: Wd('after', 0), war: Wd('war', 0), ended: Wd('ended', 0), stop: Wd('Stop', 1), y1783: Wd('1783', 2), brit: Wd('Britain', 2),
    news: Wd('news', 3), months: Wd('months', 3) };
  const a1b = t.after - 0.05, a2 = t.war - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = t.brit, a7 = L(3);

  // A1 · HOOK: a black cannon fires toward camera-left at blood-red dawn
  add({ id: 'a1-fire', at: 0, cam: [540, 1000], zoom: 0.05, note: 'low angle across the dawn-lit sand under blood-red bands and a huge low sun: a black cannon on its wheel in the foreground, barrel already recoiling at frame 0, fires toward camera-left; a faceless red-coat gunner with a linstock steps back; crimson + orange star bursts, cream flash, shake; smoke rolls toward camera; tiny red-coat line and the ochre redoubt silhouette with port flashes on the far dunes', draw: (lt) => {
    a1Fire(lt); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0.1, 'rumble', { gain: 0.8 });

  // A1b · high angle: empty hats + dropped muskets, smoke drifting across
  add({ id: 'a1b-hats', at: a1b, cam: [540, 960], zoom: 0.04, note: 'straight top-down on rippled dawn-pink sand: five empty dark tricorn hats and three dropped muskets lie scattered, boot prints lead away, grey smoke puffs and their shadows drift across left to right', draw: (lt) => {
    a1bHats(lt); P.grain(); P.border();
  } });
  cue(a1b + 0.05, 'thud', { gain: 0.45 });

  // A2 · wide: the calm sea at sunrise, a tiny ship far out, smoke over the fort on the shore
  add({ id: 'a2-sea', at: a2, cam: [540, 1000], zoom: 0.035, note: 'wide calm sunrise over the Bay of Bengal (orange-gold bands, sun on the horizon, glitter path): a tiny sailing ship far out on the horizon at left, on the shore right the small ochre redoubt with grey smoke columns rising, palms + casuarinas on the dunes (WAR ENDED?)', draw: (lt) => {
    const HZ = 900;
    coastBg(lt, { y: HZ, shore: 1140, sky: ['#E8704A', C.dawn2, C.dawn3, '#F8DDA6'], sun: [420, HZ - 40, 130], sunCol: '#FFE2A0' });
    frigate(250 + lt * 8, HZ + 6, 0.09, lt, { sil: '#4A2A30' });
    redoubt(760, 1250, 0.42, lt, { smoke: 0 });
    for (let j = 0; j < 4; j++) smoke(700 + j * 40 + j * j * 10, 1100 - j * 110 - lt * 20, 60 + j * 22, lt, { a: 0.8 - j * 0.12, seed: 50 + j, drift: 16 });
    P.tag('WAR ENDED?', 540, 420, lt, t.ended - a2, { size: 76, bg: C.red, rot: -0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(t.ended, 'swell', { gain: 0.4 });

  // A3 · mini map over a calm-gold Cuddalore travel poster + STOP 28 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Cuddalore 28 / 38) over a calm gold-rose Cuddalore travel poster: banded sky, teal sea with glitter, sand dunes, palms + casuarinas, the small ochre redoubt on the shore; STOP 28 / 38 ticket', draw: (lt) => {
    coastBg(lt, { y: 1080, shore: 1240, sky: PEACE, sun: [800, 330, 140], sunCol: '#FFF0C8', pan: lt * 18 });
    redoubt(300 - lt * 6, 1330, 0.34, lt);
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), C.night);
    drawMini(ctx, TNS.TN, { ep: 28, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 28);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Cuddalore (ep 28)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 28, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · golden wide of Cuddalore 1783
  add({ id: 'a5-coast', at: a5, cam: [540, 1050], zoom: 0.035, note: 'golden wide of Cuddalore 1783: pale gold sky, teal sea, the ochre fort walls with star bastions and terracotta town roofs behind on the sand, a pale-teal river-mouth lagoon cutting in at left, fishing boats with small sails pulled up on the beach, tiny faceless people, big coconut palms + a casuarina framing the foreground, slow parallax pan (CUDDALORE, 1783)', draw: (lt, d) => {
    a5Coast(lt, d);
    P.tag('CUDDALORE', 540, 300, lt, 0.15, { size: 84, bg: C.deep, rot: -0.03 });
    P.tag('1783', 760, 450, lt, t.y1783 - a5, { size: 76, bg: C.red, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a5 + 0.15, 'slide', { gain: 0.45 }); cue(t.y1783, 'pop', { gain: 0.45 });

  // A6 · the coast split: British camp left, French fort right
  add({ id: 'a6-camps', at: a6, cam: [540, 1050], zoom: 0.035, note: 'late-gold wide of the same coast split down the middle by a faint cream dashed line (warm wash left, cool wash right): left dunes with plain canvas tents, two black cannons and a row of red-coats with white cross-belts (one white-jama sepoy); right the ochre redoubt with pale blue-white sentries (and a sepoy) on the walls; three flagless warships offshore (BRITAIN VS FRANCE)', draw: (lt, d) => {
    a6Camps(lt, d);
    P.tag('BRITAIN VS FRANCE', 540, 330, lt, 0.12, { size: 64, bg: C.ink, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a6 + 0.1, 'drum', { gain: 0.45 });

  // A7 · the device: a calendar on a captain's desk, pages tear JAN -> JUN; the news tracker slides in at the top
  add({ id: 'a7-months', at: a7, cam: [540, 1000], zoom: 0.03, note: 'inside a ship captain\'s dark-plank cabin: a big stern window on a calm gold sea where a small flagless frigate sails across left to right; on the desk a brass spyglass, an inkwell with a quill and a cream desk calendar whose red-header pages flip up and fly away JAN -> FEB -> ... -> JUN; the NEWS TRACKER strip drops in at the top and its tiny ship starts creeping from JAN (MONTHS)', draw: (lt, d) => {
    a7Desk(lt, d);
    const ts = t.news - a7;
    tracker(lt, 0.35 * eio(clamp((lt - ts - 0.3) / (d - ts - 0.3))), { slide: clamp((lt - ts) / 0.45) });
    P.tag('MONTHS', 790, 1040, lt, t.months - a7, { size: 74, bg: C.red, rot: 0.05 });
    P.grain(); P.border();
  } });
  cue(t.news, 'slide', { gain: 0.35 });
  for (const k of [0, 2, 4]) cue(a7 + A7T[k] + 0.1, 'tock', { gain: 0.6 });
  cue(t.months, 'pop', { gain: 0.4 });
}
