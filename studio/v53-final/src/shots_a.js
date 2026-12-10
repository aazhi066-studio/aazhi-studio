// v53 part A: lines 0-4 (0 .. L(5)). AAZHI 38 #21 Coimbatore: G. D. Naidu, the motor (1937) and the tiny car (1952).
// Episode device: THE WAITING STAMP + THE TINY CAR.
// a1-car     0.00              low front view: the tiny cream-yellow roadster bursts toward camera along a dusty gold road under
//                              blue-green ghats, roadside trees + field rows streaming past, headlamps flare, dust spray; burst/flash/shake.
// a1b-road   Wd(India,0)-.1    high wide: the car small on a long diagonal road through gold + cotton field strips toward far
//                              red-brick mill chimneys with smoke; fast push.
// a2-stamp   Wd(Why,0)-.1      extreme close: a dark wooden rubber stamp hangs trembling over a blank cream form with an empty dashed
//                              box, it never falls; crimson flash (NEVER SOLD?).
// a3-mini    L(1)-0.5          drawMini (ep 21) over the Coimbatore poster (ghats, mill chimneys + smoke, gold fields, cotton) + STOP 21.
// a4-zoom    Wd(Stop,1)+0.3    drawZoom ep 21.
// a5-boy     L(2)              a small faceless boy in white walks AWAY from a whitewashed school (blank dark board) down a dusty lane
//                              toward far mill chimneys, long morning shadow (G. D. NAIDU, LEFT SCHOOL EARLY).
// a6-moto    L(3)              warm amber shed floor from above: an old motorcycle's parts in a neat exploded fan (wheels, frame,
//                              tank, engine, chain, saddle, bolts) slide further apart on 'apart'; a faceless young man kneels with a
//                              spanner (LEARNED BY HAND).
// a7-motor   L(4)              dark workshop bench, a plain round cast-iron motor with copper windings; at 'built' the shaft and
//                              pulley spin, copper glows, sparks fly, the hanging lamp flickers (1937, INDIA'S FIRST?).
//
// EXPORTS for workers B and C (pure functions of time; they draw with the shared ctx and do NOT call grain/border):
//   drawCar(x, y, s, lt, o = {})  the generic 1950s two-seat open roadster (cream-yellow #E9C46A, teal stripe, chrome, no badge/plate).
//       x, y = ground point under the centre of the car (y = where the tyres touch the road). s = scale: at s = 1 the SIDE view is
//       ~540 px long and ~240 px tall (windscreen top ~ y-230); the FRONT view is ~450 px wide and ~330 px tall.
//       o.view   'side' (default, faces RIGHT; pass o.flip = true to face left) | 'front' (facing the camera)
//       o.wheels wheel spin speed, 0 = parked (default), 1 = driving (also adds a small body bounce)
//       o.sheet  0..1 a pale dust sheet dropping over the car (0 = none, 1 = fully draped and settled)
//       o.lamps  0..1 headlamp glow (default 0) | o.driver true = a faceless man in white at the wheel (default false)
//   carScene(lt, o = {})  the a1 composition, already moving at lt = 0 (a1 calls carScene(lt, { hit: 0.05 })): the car racing toward
//       the camera on a gold road under the ghats; it draws its own sky/background.
//       lt may be negative (the car then comes from far down the road and reaches the frame-0 pose at lt = 0).
//       o.hit  time (in lt) of a frame shake + headlamp flare pulse (omit = none)
//       o.zoom scale about the car (default 1) | o.dark 0..1 = dusk/darkness over everything except the headlamps (default 0)
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const GHAT = '#4F7C7A', GHAT_FAR = '#7FA3A0', GHAT_DK = '#3C6461', BRICK = '#A4472F', BRICK_DK = '#7A3322', COTTON = '#F4F0E6';
const FIELD = '#D9B15E', FIELD_DK = '#C49A48', FIELD_LT = '#E4C47A', DUST = '#E6CD95', DUST_DK = '#CDAE72', LEMON = '#F6E7A8', SKYB = '#9CC7D9';
const SKY = [SKYB, '#AFD0D6', '#C8D9C8', '#E2E2B4', LEMON];
const WS_WALL = '#3B2A1E', WS_DK = '#2A1E15', BENCH = '#7A5233', BENCH_DK = '#5A3B24', STEEL = '#9AA5AD', LAMP = '#F3D27A';
const WHITE = '#EEE8DA', WHITE_DK = '#CFC7B4', SKIN = '#3A2A22', HAIR = '#241A14';
const CAR = '#E9C46A', CAR_DK = '#C9A24A', CAR_LT = '#F2D78E', TEAL = '#2A9D8F', CHROME = '#D8DEE2', CHROME_DK = '#9DA7AE', TYRE = '#1C1A22';
const IRON = '#4A5A66', IRON_DK = '#36434C', IRON_LT = '#5E707C', COPPER = '#C8743A', COPPER_HI = '#E8A060';
const PAPER = '#F1E9D6', DESK = '#3A2E28', STROKE = '#BDB5A4', CRIMSON = '#B3202F', WOOD = '#4A2E1C', WOOD_DK = '#2E1C11', WOOD_LT = '#6A4329';
const SHEET = '#E8E2D2', SHEET_DK = '#C9C1AE';
const band = (y0, y1, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); };
const frac = (v) => v - Math.floor(v);
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };

// ======================================================================= THE CAR
function wheelSide(x, y, r, spin) {
  ell(x, y, r, r, TYRE);
  ctx.strokeStyle = '#E4DDCB'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.stroke();
  ell(x, y, r * 0.64, r * 0.64, CHROME_DK);
  ctx.strokeStyle = CHROME; ctx.lineWidth = r * 0.06;
  for (let i = 0; i < 10; i++) { const a = spin + (i / 10) * TAU; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62); ctx.stroke(); }
  ell(x, y, r * 0.2, r * 0.2, CHROME); ell(x, y, r * 0.08, r * 0.08, TYRE);
}
function bodySidePath() {
  ctx.beginPath();
  ctx.moveTo(-250, -64);
  ctx.quadraticCurveTo(-272, -146, -206, -158);      // rounded tail
  ctx.lineTo(-122, -160); ctx.lineTo(-114, -142);    // open cockpit
  ctx.lineTo(8, -142); ctx.lineTo(16, -164);         // cowl
  ctx.quadraticCurveTo(170, -174, 236, -128);        // long rounded bonnet
  ctx.quadraticCurveTo(266, -106, 260, -66);         // nose
  ctx.closePath();
}
function carSide(lt, o) {
  const spin = (o.wheels ?? 0) * lt * 11, bob = (o.wheels ?? 0) * Math.sin(lt * 21) * 3;
  ell(0, -2, 280, 15, 'rgba(25,16,10,0.3)');
  ctx.save(); ctx.translate(0, bob);
  // cockpit: seat backs, steering wheel edge-on, windscreen
  ctx.fillStyle = BENCH_DK; ctx.beginPath(); ctx.roundRect(-104, -196, 46, 60, 16); ctx.fill(); ctx.beginPath(); ctx.roundRect(-54, -192, 40, 56, 14); ctx.fill();
  if (o.driver) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.roundRect(-70, -212, 56, 80, 22); ctx.fill(); ell(-40, -238, 22, 24, SKIN); }
  stroke([[16, -150], [-6, -186]], TYRE, 6); ell(-8, -188, 5, 24, TYRE, 0.5);
  ctx.fillStyle = 'rgba(206,228,232,0.55)'; ctx.beginPath(); ctx.moveTo(14, -160); ctx.lineTo(36, -162); ctx.lineTo(16, -230); ctx.lineTo(-4, -228); ctx.closePath(); ctx.fill();
  stroke([[14, -160], [-4, -228], [16, -230], [36, -162]], CHROME, 6);
  // body + stripe + shading (clipped)
  bodySidePath(); ctx.fillStyle = CAR; ctx.fill();
  ctx.save(); bodySidePath(); ctx.clip();
  ctx.fillStyle = CAR_LT; ctx.fillRect(-300, -180, 600, 22);
  ctx.fillStyle = CAR_DK; ctx.fillRect(-300, -86, 600, 30);
  ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(-300, -116); ctx.lineTo(300, -122); ctx.lineTo(300, -104); ctx.lineTo(-300, -100); ctx.closePath(); ctx.fill();
  ctx.restore();
  // wheel arches (dark), door seam
  ell(-150, -50, 66, 66, '#2A2018'); ell(150, -50, 66, 66, '#2A2018');
  ctx.strokeStyle = CAR_DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -140); ctx.quadraticCurveTo(14, -100, 6, -70); ctx.stroke();
  // headlamp (bullet lamp on the wing), bumpers
  if ((o.lamps ?? 0) > 0) glow(262, -150, 150, '255,236,170', 0.55 * o.lamps);
  ell(226, -150, 24, 19, CHROME); ell(246, -150, 7, 17, (o.lamps ?? 0) > 0 ? '#FFF6D2' : '#F3E6B8');
  ctx.fillStyle = CHROME; ctx.beginPath(); ctx.roundRect(238, -86, 38, 14, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(-276, -86, 40, 14, 7); ctx.fill();
  ctx.fillStyle = '#A4472F'; ctx.fillRect(-262, -128, 10, 16); // small tail lamp
  ctx.restore();
  wheelSide(-150, -50, 50, spin); wheelSide(150, -50, 50, spin);
}
function carFront(lt, o) {
  const wv = o.wheels ?? 0, bob = wv * Math.sin(lt * 21) * 3, lamp = o.lamps ?? 0;
  ell(0, -4, 255, 24, 'rgba(25,16,10,0.32)');
  // tyres (behind the body), tread lines slide when driving
  for (const sx of [-1, 1]) {
    const x = sx * 176; ctx.fillStyle = TYRE; ctx.beginPath(); ctx.roundRect(x - 34, -104, 68, 104, 24); ctx.fill();
    ctx.strokeStyle = '#3A3640'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const yy = -96 + frac(i / 4 + lt * wv * 3) * 92; ctx.beginPath(); ctx.moveTo(x - 26, yy); ctx.lineTo(x + 26, yy); ctx.stroke(); }
  }
  ctx.save(); ctx.translate(0, bob);
  // inside the windscreen: seats, driver, spoked steering wheel (right-hand drive = viewer's left)
  ctx.fillStyle = BENCH_DK; ctx.beginPath(); ctx.roundRect(-128, -300, 110, 110, 30); ctx.fill(); ctx.beginPath(); ctx.roundRect(22, -296, 106, 106, 30); ctx.fill();
  if (o.driver) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.roundRect(-128, -262, 116, 90, 40); ctx.fill(); ell(-70, -292, 30, 33, SKIN); ell(-70, -306, 30, 20, HAIR); }
  const turn = Math.sin(lt * 2.1) * 0.25;
  ctx.strokeStyle = TYRE; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-70, -232, 38, 0, TAU); ctx.stroke();
  ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const a = turn + Math.PI / 2 + (i / 3) * TAU; ctx.beginPath(); ctx.moveTo(-70, -232); ctx.lineTo(-70 + Math.cos(a) * 36, -232 + Math.sin(a) * 36); ctx.stroke(); }
  ctx.fillStyle = 'rgba(206,228,232,0.42)'; ctx.beginPath(); ctx.moveTo(-170, -196); ctx.lineTo(170, -196); ctx.lineTo(150, -318); ctx.lineTo(-150, -318); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(60, -312); ctx.lineTo(100, -312); ctx.lineTo(40, -204); ctx.lineTo(0, -204); ctx.closePath(); ctx.fill();
  stroke([[-170, -196], [-150, -318], [150, -318], [170, -196]], CHROME, 8);
  // body, wings, rounded bonnet
  ctx.fillStyle = CAR; ctx.beginPath(); ctx.roundRect(-206, -192, 412, 132, 44); ctx.fill();
  ell(-166, -176, 66, 50, CAR); ell(166, -176, 66, 50, CAR);
  ell(0, -186, 118, 44, CAR);
  ctx.fillStyle = CAR_LT; ctx.beginPath(); ctx.ellipse(0, -198, 104, 26, 0, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = CAR_DK; ctx.fillRect(-200, -86, 400, 26);
  ctx.fillStyle = TEAL; ctx.fillRect(-206, -124, 412, 16); ctx.fillRect(-15, -228, 30, 90);
  // grille (no badge)
  ctx.fillStyle = '#2A2420'; ctx.beginPath(); ctx.roundRect(-52, -158, 104, 82, 34); ctx.fill();
  ctx.strokeStyle = CHROME; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-52, -158, 104, 82, 34); ctx.stroke();
  ctx.lineWidth = 4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 17, -150); ctx.lineTo(i * 17, -84); ctx.stroke(); }
  // round headlamps on the wings
  for (const sx of [-1, 1]) {
    ell(sx * 162, -206, 38, 38, CHROME); ell(sx * 162, -206, 29, 29, lamp > 0 ? '#FFF7DA' : '#F1E4B4');
    ell(sx * 152, -216, 9, 9, 'rgba(255,255,255,0.8)');
  }
  ctx.fillStyle = CHROME; ctx.beginPath(); ctx.roundRect(-232, -84, 464, 22, 11); ctx.fill();
  ctx.fillStyle = CHROME_DK; ctx.fillRect(-228, -68, 456, 5);
  ctx.restore();
  if (lamp > 0) for (const sx of [-1, 1]) { glow(sx * 162, -206 + bob, 120, '255,240,190', 0.5 * lamp); glow(sx * 162, -206 + bob, 50, '255,255,240', 0.8 * lamp); }
}
function sheetOver(view, k, lt) {
  if (k <= 0) return;
  const e = eo(clamp(k)), dy = -(1 - e) * 260, puff = (1 - e) * 40 + Math.sin(lt * 3) * 3 * (1 - e);
  ctx.save(); ctx.globalAlpha *= clamp(k * 3); ctx.translate(0, dy);
  const pts = view === 'front'
    ? [[-252, -6], [-246, -150], [-214, -226 - puff], [-160, -336 - puff], [0, -348 - puff], [160, -336 - puff], [214, -226 - puff], [246, -150], [252, -6]]
    : [[-286, -8], [-276, -120], [-236, -176 - puff], [-110, -206 - puff], [0, -244 - puff], [120, -200 - puff], [244, -156 - puff], [282, -100], [290, -8]];
  ctx.fillStyle = SHEET; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  // wavy hem
  const x0 = pts[pts.length - 1][0], x1 = pts[0][0];
  for (let i = 1; i <= 12; i++) { const x = lerp(x0, x1, i / 12); ctx.lineTo(x, -6 + Math.sin(i * 1.9 + lt * 2 * (1 - e)) * 8); }
  ctx.closePath(); ctx.fill();
  // shade side + folds
  ctx.save(); ctx.clip();
  ctx.fillStyle = SHEET_DK; ctx.beginPath(); ctx.moveTo(view === 'front' ? 40 : 60, -400); ctx.lineTo(400, -400); ctx.lineTo(400, 20); ctx.lineTo(view === 'front' ? 120 : 160, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,108,88,0.18)'; ctx.fillRect(-400, -60, 800, 70);
  ctx.strokeStyle = 'rgba(150,138,116,0.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const x = -220 + i * 74; ctx.beginPath(); ctx.moveTo(x + 10, -40); ctx.quadraticCurveTo(x - 14, -120, x + 6, -200 - (i % 2) * 40); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
export function drawCar(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (o.view === 'front') carFront(lt, o); else carSide(lt, o);
  sheetOver(o.view === 'front' ? 'front' : 'side', o.sheet ?? 0, lt);
  ctx.restore();
}

// ======================================================================= a1 · THE CAR RACES TOWARD CAMERA
const VP1 = [540, 880];
function tree(x, y, s, col = GHAT_DK) {
  ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 10 * s, y - 120 * s, 20 * s, 120 * s);
  ell(x, y - 170 * s, 90 * s, 70 * s, col); ell(x - 50 * s, y - 130 * s, 60 * s, 46 * s, col); ell(x + 52 * s, y - 136 * s, 62 * s, 48 * s, col);
}
export function carScene(lt, o = {}) {
  const z = o.zoom ?? 1, dark = clamp(o.dark ?? 0), hit = o.hit;
  const [sx, sy] = hit != null ? P.shk(lt, hit, 28, 0.5) : [0, 0];
  const pulse = hit != null && lt >= hit ? Math.max(0, 1 - (lt - hit) / 0.6) : 0;
  // approach: grows toward camera for lt >= 0; for lt < 0 (a loop shot running up to frame 0) it comes from far down the road
  const ap = 1 - Math.exp(-lt * 0.7), far = 1 - Math.exp(lt * 0.5);
  const cs = lt >= 0 ? 1.4 + 0.7 * ap : 1.4 * (1 - far), cx = 540 + Math.sin(lt * 2.3) * 16, cy = lt >= 0 ? 1220 + 170 * ap : 1220 - 340 * far;
  ctx.save(); ctx.translate(cx + sx, 1000 + sy); ctx.scale(z, z); ctx.translate(-cx, -1000);
  P.bg(lt, { bands: SKY, sun: [820, 520, 150], sunCol: '#FBF0C4', horizon: 880 });
  P.hills(720, GHAT_FAR, 2.1, 150); P.hills(850, GHAT, 4.3, 110);
  band(870, H + 300, FIELD);
  // field rows rushing toward camera (perspective)
  for (let i = 0; i < 14; i++) {
    const f = frac(i / 14 + lt * 0.55), y = VP1[1] + 1100 * f * f, th = 4 + 26 * f * f;
    ctx.fillStyle = FIELD_DK; ctx.fillRect(-300, y, W + 600, th);
  }
  // the road
  ctx.fillStyle = DUST; ctx.beginPath(); ctx.moveTo(VP1[0] - 30, VP1[1]); ctx.lineTo(VP1[0] + 30, VP1[1]); ctx.lineTo(1500, 2100); ctx.lineTo(-420, 2100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = DUST_DK; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(VP1[0] + sd * 30, VP1[1]); ctx.lineTo(VP1[0] + sd * 34, VP1[1]); ctx.lineTo(540 + sd * 1060, 2100); ctx.lineTo(540 + sd * 980, 2100); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 8; i++) {
    const f = frac(i / 8 + lt * 0.9), y = VP1[1] + 1200 * f * f, w = 4 + 30 * f * f, h = 8 + 120 * f * f;
    ctx.fillStyle = 'rgba(246,236,210,0.8)'; ctx.fillRect(540 - w / 2, y, w, h);
  }
  // roadside trees whipping past
  for (let i = 0; i < 8; i++) {
    const f = frac(i / 8 + lt * 0.42 + 0.03), sd = i % 2 ? 1 : -1, fy = f * f;
    if (fy > 0.9) continue;
    tree(540 + sd * (120 + 1500 * fy), VP1[1] + 1100 * fy, 0.12 + 2.2 * fy, i % 3 ? GHAT_DK : '#365A50');
  }
  // dust spray behind the wheels
  for (let i = 0; i < 18; i++) {
    const a = frac(rnd(i + 3) + lt * 1.3), sd = i % 2 ? 1 : -1, r = (24 + a * 110) * cs;
    ctx.fillStyle = `rgba(236,218,170,${0.75 * (1 - a)})`;
    ctx.beginPath(); ctx.arc(cx + sd * (170 + a * 330 + rnd(i) * 60) * cs * 0.8, cy - (20 + a * 140 + rnd(i + 9) * 60) * cs * 0.6, r * 0.6, 0, TAU); ctx.fill();
  }
  drawCar(cx, cy, cs, lt, { view: 'front', wheels: 1, lamps: 0.35, driver: true });
  // speed streaks
  ctx.strokeStyle = 'rgba(250,240,214,0.55)'; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const f = frac(rnd(i + 40) + lt * 1.6), sd = i % 2 ? 1 : -1, x = 540 + sd * (260 + f * 700 + rnd(i) * 80), y = 900 + rnd(i + 5) * 700 + f * 160;
    ctx.lineWidth = 4 + f * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sd * (60 + f * 160), y + 30 + f * 60); ctx.stroke();
  }
  if (dark > 0) { ctx.fillStyle = `rgba(12,14,26,${0.85 * dark})`; ctx.fillRect(-300, -300, W + 600, H + 600); }
  // headlamp flares (survive the dark)
  const bob = Math.sin(lt * 21) * 3;
  for (const s2 of [-1, 1]) {
    const lx = cx + s2 * 162 * cs, ly = cy + (-206 + bob) * cs, a = 0.22 + 0.1 * Math.sin(lt * 9 + s2) + 0.5 * pulse + 0.4 * dark;
    glow(lx, ly, 130 * cs, '255,240,190', a);
    ctx.strokeStyle = `rgba(255,248,220,${0.5 * a + 0.2})`; ctx.lineWidth = 5;
    const rl = (70 + 160 * pulse) * cs;
    ctx.beginPath(); ctx.moveTo(lx - rl, ly); ctx.lineTo(lx + rl, ly); ctx.moveTo(lx, ly - rl * 0.5); ctx.lineTo(lx, ly + rl * 0.5); ctx.stroke();
  }
  ctx.restore();
}

// ======================================================================= Coimbatore set pieces
function chimney(x, yb, h, w, lt, smoke = 1) {
  ctx.fillStyle = BRICK; ctx.beginPath(); ctx.moveTo(x - w * 0.62, yb); ctx.lineTo(x - w / 2, yb - h); ctx.lineTo(x + w / 2, yb - h); ctx.lineTo(x + w * 0.62, yb); ctx.closePath(); ctx.fill();
  ctx.fillStyle = BRICK_DK; ctx.fillRect(x - w * 0.62, yb - h - w * 0.3, w * 1.24, w * 0.3);
  for (let k = 1; k < 4; k++) ctx.fillRect(x - w * 0.56, yb - h * k / 4, w * 1.12, Math.max(2, w * 0.08));
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + w * 0.1, yb - h, w * 0.4, h);
  for (let i = 0; i < 6 * smoke; i++) {
    const a = frac(i / 6 + lt * 0.18 + x * 0.001), r = w * (0.5 + a * 1.6);
    ctx.fillStyle = `rgba(240,236,226,${0.7 * (1 - a)})`; ctx.beginPath(); ctx.arc(x - a * w * 5, yb - h - w * 0.4 - a * w * 4, r, 0, TAU); ctx.fill();
  }
}
function mill(x, yb, w, h, col = BRICK_DK) {
  ctx.fillStyle = col; ctx.fillRect(x, yb - h, w, h);
  const n = Math.max(2, Math.round(w / (h * 0.8)));
  for (let i = 0; i < n; i++) { const x0 = x + (i * w) / n; ctx.beginPath(); ctx.moveTo(x0, yb - h); ctx.lineTo(x0 + w / n, yb - h); ctx.lineTo(x0 + w / n, yb - h - h * 0.45); ctx.closePath(); ctx.fill(); }
}
function cottonPlant(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(lt * 1.4 + x) * 0.03);
  stroke([[0, 0], [0, -150]], '#5E6B3A', 8); stroke([[0, -70], [-50, -120]], '#5E6B3A', 6); stroke([[0, -95], [46, -140]], '#5E6B3A', 6);
  ell(-34, -96, 26, 12, '#6E7C45', -0.5); ell(34, -112, 24, 11, '#6E7C45', 0.5);
  for (const [bx, by] of [[0, -160], [-54, -130], [50, -150]]) { ell(bx, by, 26, 22, COTTON); ell(bx - 10, by - 8, 14, 12, '#FFFFFF'); ell(bx, by + 18, 16, 8, '#7A5A3A'); }
  ctx.restore();
}
function coimbatorePoster(lt) {
  P.bg(lt, { bands: SKY, sun: [780, 560, 150], sunCol: '#FBF0C4', horizon: 990 });
  P.hills(830, GHAT_FAR, 1.7, 170); P.hills(940, GHAT, 3.3, 120);
  band(990, H + 300, FIELD);
  mill(60, 1000, 300, 70); mill(760, 1000, 280, 60);
  chimney(150, 1000, 380, 44, lt); chimney(290, 1000, 290, 36, lt); chimney(900, 1000, 340, 40, lt);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? FIELD_DK : FIELD_LT; ctx.fillRect(-300, 1030 + i * i * 7 + i * 26, W + 600, 6 + i * 2); }
  for (let i = 0; i < 9; i++) cottonPlant(40 + i * 125 + (i % 2) * 30, 1480 + (i % 3) * 60, 0.9 + (i % 2) * 0.2, lt);
  cottonPlant(70, 1860, 2.0, lt); cottonPlant(1010, 1840, 1.8, lt);
}

// ======================================================================= a1b · high wide road
function roadWide(lt) {
  P.bg(lt, { bands: SKY, sun: [210, 380, 100], sunCol: '#FBF0C4', horizon: 640 });
  P.hills(520, GHAT_FAR, 1.3, 150); P.hills(610, GHAT, 3.1, 100);
  band(640, H + 300, FIELD);
  // far mill town on the horizon
  mill(640, 660, 300, 34); chimney(700, 660, 150, 18, lt); chimney(790, 660, 190, 22, lt); chimney(900, 660, 130, 16, lt);
  // field strips parallel to the road (gold, darker gold, cotton)
  const ang = -0.24;
  ctx.save(); ctx.beginPath(); ctx.rect(-300, 650, W + 600, H); ctx.clip();
  ctx.translate(540, 1150); ctx.rotate(ang);
  const strips = [FIELD_LT, FIELD_DK, COTTON, FIELD, '#C9A04E', FIELD_LT, COTTON, FIELD_DK, FIELD];
  for (let i = 0; i < strips.length; i++) {
    const y0 = -560 + i * 150; ctx.fillStyle = strips[i]; ctx.fillRect(-1600, y0, 3200, 150);
    if (strips[i] === COTTON) { ctx.fillStyle = '#8E9A5C'; ctx.fillRect(-1600, y0, 3200, 150); for (let r = 0; r < 4; r++) for (let k = 0; k < 64; k++) { ctx.fillStyle = COTTON; ctx.beginPath(); ctx.arc(-1600 + k * 50 + (r % 2) * 25, y0 + 22 + r * 36, 9, 0, TAU); ctx.fill(); } }
    else { ctx.fillStyle = 'rgba(120,80,30,0.14)'; for (let k = 0; k < 5; k++) ctx.fillRect(-1600, y0 + 18 + k * 28, 3200, 5); }
  }
  // the long road
  ctx.fillStyle = DUST; ctx.fillRect(-1600, 80, 3200, 110);
  ctx.fillStyle = DUST_DK; ctx.fillRect(-1600, 80, 3200, 8); ctx.fillRect(-1600, 182, 3200, 8);
  ctx.fillStyle = 'rgba(160,120,70,0.35)'; ctx.fillRect(-1600, 118, 3200, 5); ctx.fillRect(-1600, 150, 3200, 5);
  // roadside palms/trees along the far edge
  for (let i = 0; i < 9; i++) tree(-900 + i * 260, 74, 0.5, GHAT_DK);
  // the car driving right, dust trail behind
  const carX = -420 + lt * 520, carY = 158;
  for (let i = 0; i < 12; i++) {
    const a = frac(rnd(i + 21) + lt * 1.5), r = 18 + a * 60;
    ctx.fillStyle = `rgba(240,224,180,${0.75 * (1 - a)})`; ctx.beginPath(); ctx.arc(carX - 130 - a * 380, carY - 30 - a * 70 + rnd(i) * 30, r, 0, TAU); ctx.fill();
  }
  drawCar(carX, carY, 0.42, lt, { view: 'side', wheels: 1, driver: true, lamps: 0.6 });
  ctx.restore();
}

// ======================================================================= a2 · the stamp that never falls
function stamp(x, y, s, lt) {
  // x,y = centre of the rubber face (bottom)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.roundRect(-150, -30, 300, 30, 6); ctx.fill();
  ctx.fillStyle = '#7A1620'; ctx.fillRect(-150, -30, 300, 8);
  ctx.fillStyle = WOOD; ctx.beginPath(); ctx.roundRect(-168, -120, 336, 92, 10); ctx.fill();
  ctx.fillStyle = WOOD_LT; ctx.fillRect(-168, -120, 336, 18);
  ctx.fillStyle = WOOD_DK; ctx.fillRect(60, -102, 108, 74);
  ctx.fillStyle = WOOD_DK; ctx.beginPath(); ctx.moveTo(-38, -120); ctx.lineTo(-30, -250); ctx.lineTo(30, -250); ctx.lineTo(38, -120); ctx.closePath(); ctx.fill();
  ell(0, -320, 96, 82, WOOD_DK); ell(-26, -344, 40, 26, WOOD_LT, -0.3);
  // a drop of ink gathering at the edge
  const dk = frac(lt * 0.45);
  ell(-120, 4 + dk * 10, 9 * dk + 2, 12 * dk + 2, CRIMSON);
  ctx.restore();
}
function formSheet(lt) {
  ctx.fillStyle = DESK; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 12; i++) ctx.fillRect(-300, 140 + i * 160, W + 600, 4);
  ctx.save(); ctx.translate(540, 1060); ctx.rotate(-0.05);
  ctx.fillStyle = 'rgba(10,6,4,0.45)'; ctx.fillRect(-430 + 22, -620 + 26, 860, 1240);
  ctx.fillStyle = PAPER; ctx.fillRect(-430, -620, 860, 1240);
  ctx.fillStyle = 'rgba(160,140,100,0.12)'; ctx.fillRect(-430, -620, 860, 60);
  // abstract grey lines (no letters)
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = -520 + i * 62, w = 640 - rnd(i + 3) * 260; ctx.strokeStyle = STROKE; ctx.lineWidth = i === 0 ? 22 : 12; ctx.beginPath(); ctx.moveTo(-360, y); ctx.lineTo(-360 + w, y); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const y = 400 + i * 62; ctx.beginPath(); ctx.moveTo(-360, y); ctx.lineTo(-360 + 520 - i * 120, y); ctx.stroke(); }
  // the empty dashed box
  ctx.strokeStyle = '#8C857A'; ctx.lineWidth = 7; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -lt * 8; ctx.strokeRect(-170, 60, 340, 240); ctx.setLineDash([]);
  ctx.restore();
}
function stampClose(lt) {
  formSheet(lt);
  const drop = eo(clamp(lt / 0.5)), tr = Math.sin(lt * 37) * 3 + Math.sin(lt * 23) * 2;
  const x = 548 + tr, y = lerp(560, 880, drop) + Math.sin(lt * 29) * 4 + Math.sin(lt * 2.2) * 10;
  // the box sits at ~ (540, 1240); shadow grows as the stamp nears
  const near = clamp((y - 560) / 400);
  ell(560, 1250, 170 + 40 * (1 - near), 60, `rgba(10,6,4,${0.12 + 0.25 * near})`, -0.05);
  stamp(x, y, 1.05, lt);
}

// ======================================================================= a5 · the boy walks away from school
const VP5 = [640, 900];
function boyBack(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = Math.sin(t * 7), lf = Math.max(0, st) * 16, rf = Math.max(0, -st) * 16;
  stroke([[-14, -108], [-16, -lf]], SKIN, 22); stroke([[14, -108], [16, -rf]], SKIN, 22);
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.roundRect(-42, -152, 84, 56, 12); ctx.fill();
  stroke([[-46, -236], [-56 + st * 8, -150]], SKIN, 17); stroke([[46, -236], [56 - st * 8, -150]], SKIN, 17);
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.moveTo(-46, -146); ctx.lineTo(-48, -240); ctx.quadraticCurveTo(0, -262, 48, -240); ctx.lineTo(46, -146); ctx.closePath(); ctx.fill();
  ctx.fillStyle = WHITE_DK; ctx.fillRect(14, -244, 32, 98);
  ctx.fillStyle = SKIN; ctx.fillRect(-10, -266, 20, 22); ell(0, -290, 32, 34, HAIR);
  ctx.restore();
}
function schoolLane(lt, d) {
  P.bg(lt, { bands: SKY, sun: [700, 600, 110], sunCol: '#FBF0C4', horizon: 900 });
  P.hills(800, GHAT_FAR, 0.9, 140); P.hills(880, GHAT, 2.4, 80);
  band(895, H + 300, FIELD);
  for (let i = 0; i < 8; i++) { ctx.fillStyle = FIELD_DK; ctx.fillRect(-300, 930 + i * i * 12 + i * 20, W + 600, 5 + i * 2); }
  // far town: mill chimneys at the end of the lane
  mill(560, 902, 180, 22); chimney(620, 902, 96, 12, lt); chimney(700, 902, 70, 10, lt);
  // the lane
  ctx.fillStyle = DUST; ctx.beginPath(); ctx.moveTo(VP5[0] - 14, VP5[1]); ctx.lineTo(VP5[0] + 14, VP5[1]); ctx.lineTo(1250, 2000); ctx.lineTo(-150, 2000); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = DUST_DK; ctx.lineWidth = 6;
  for (const k of [-0.45, 0.45]) { ctx.beginPath(); ctx.moveTo(VP5[0] + k * 10, VP5[1]); ctx.lineTo(550 + k * 700, 2000); ctx.stroke(); }
  // neem tree on the right
  ctx.fillStyle = '#4A3424'; ctx.fillRect(930, 860, 34, 460);
  for (const [tx, ty, r] of [[946, 780, 170], [840, 860, 110], [1050, 860, 120], [960, 640, 120]]) ell(tx, ty, r, r * 0.72, GHAT_DK);
  // school building, left foreground: whitewashed wall, red-tile roof, blank dark board, doorway, barred windows
  const wy = 1260;
  ctx.fillStyle = '#E8DFC8'; ctx.fillRect(-60, 930, 470, wy - 930);
  ctx.fillStyle = '#CFC4AA'; ctx.fillRect(360, 930, 50, wy - 930);
  ctx.fillStyle = BRICK; ctx.beginPath(); ctx.moveTo(-90, 940); ctx.lineTo(440, 940); ctx.lineTo(380, 820); ctx.lineTo(-90, 820); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = BRICK_DK; ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { const y = 820 + k * 30; ctx.beginPath(); ctx.moveTo(-90, y); ctx.lineTo(380 + k * 15, y); ctx.stroke(); }
  ctx.fillStyle = '#2E3A34'; ctx.fillRect(40, 965, 260, 70); ctx.strokeStyle = '#7A5233'; ctx.lineWidth = 8; ctx.strokeRect(40, 965, 260, 70);
  ctx.fillStyle = '#4A3424'; ctx.fillRect(140, 1080, 90, 180); ctx.fillStyle = '#2A1E15'; ctx.fillRect(150, 1090, 70, 170);
  for (const wx of [0, 290]) { ctx.fillStyle = '#3A2E28'; ctx.fillRect(wx, 1090, 70, 90); ctx.strokeStyle = '#8C7A5A'; ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx + k * 17.5, 1090); ctx.lineTo(wx + k * 17.5, 1180); ctx.stroke(); } }
  ctx.fillStyle = '#B8AC90'; ctx.fillRect(-60, wy - 16, 470, 16);
  // the boy walking away toward the far town
  const u = lerp(0.12, 0.42, eio(clamp(lt / d))) , by = lerp(1440, VP5[1], u), bx = lerp(560, VP5[0], u), bs = lerp(1.0, 0.0, u) * 1.05;
  ctx.fillStyle = 'rgba(90,60,30,0.28)'; ctx.beginPath(); ctx.ellipse(bx - 6, by + 60 * bs, 26 * bs, 90 * bs, 0.08, 0, TAU); ctx.fill();
  boyBack(bx, by, bs, lt);
  // drifting dust in the light
  for (let i = 0; i < 20; i++) { const x = (rnd(i + 70) * W + lt * 18) % W, y = 700 + rnd(i + 71) * 700 - lt * 10; ctx.fillStyle = `rgba(250,238,200,${0.3 + 0.3 * Math.sin(lt * 2 + i)})`; ctx.fillRect(x, y, 5, 5); }
}

// ======================================================================= a6 · the motorcycle laid out in parts
function spokedWheel(r, rot) {
  ctx.strokeStyle = TYRE; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, TAU); ctx.stroke();
  ctx.strokeStyle = CHROME_DK; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.stroke();
  ctx.strokeStyle = CHROME; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) { const a = rot + (i / 16) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a + 0.2) * r * 0.12, Math.sin(a + 0.2) * r * 0.12); ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); ctx.stroke(); }
  ell(0, 0, r * 0.14, r * 0.14, STEEL);
}
const PARTS = [
  // [dirx, diry, radius, rot0, kind]
  [-1, 0.6, 290, 0.0, 'wheel'], [1, 0.62, 290, 0.0, 'wheel'], [0, -0.1, 30, -0.05, 'frame'], [0, 1, 230, 0.06, 'engine'],
  [0.05, -1, 250, -0.08, 'tank'], [-0.85, -0.8, 330, 0.25, 'bars'], [0.85, -0.75, 330, -0.2, 'chain'], [0.1, -1, 470, 0.05, 'saddle'],
  [-1, -0.1, 400, 0.3, 'pipe'], [1, 0.0, 410, -0.4, 'lamp'],
];
function part(kind, lt) {
  if (kind === 'wheel') spokedWheel(118, 0.2);
  else if (kind === 'frame') { stroke([[-150, 50], [-60, -70], [110, -70], [40, 60], [-150, 50]], '#2B2420', 18); stroke([[-60, -70], [40, 60]], '#2B2420', 14); stroke([[110, -70], [150, 60]], '#2B2420', 14); }
  else if (kind === 'engine') {
    ctx.fillStyle = '#5D6870'; ctx.beginPath(); ctx.roundRect(-90, -50, 180, 110, 22); ctx.fill();
    ctx.fillStyle = '#6E7A83'; ctx.fillRect(-40, -120, 80, 80); ctx.fillStyle = '#4A545B'; for (let k = 0; k < 5; k++) ctx.fillRect(-56, -116 + k * 16, 112, 7);
    ell(-48, 10, 24, 24, '#4A545B'); ell(48, 10, 18, 18, STEEL);
  } else if (kind === 'tank') { ctx.fillStyle = '#3E5B4A'; ctx.beginPath(); ctx.moveTo(-120, 10); ctx.quadraticCurveTo(-110, -60, 20, -56); ctx.quadraticCurveTo(130, -50, 120, 6); ctx.quadraticCurveTo(0, 46, -120, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-70, -40, 120, 12); ell(80, -44, 12, 7, STEEL); }
  else if (kind === 'bars') { stroke([[-110, -30], [-50, 10], [50, 10], [110, -30]], STEEL, 12); stroke([[-120, -36], [-96, -22]], TYRE, 22); stroke([[96, -22], [120, -36]], TYRE, 22); stroke([[0, 10], [0, 60]], STEEL, 12); }
  else if (kind === 'chain') { ctx.strokeStyle = '#6B6E70'; ctx.lineWidth = 12; ctx.setLineDash([12, 6]); ctx.lineDashOffset = -lt * 10; ctx.beginPath(); ctx.ellipse(0, 0, 110, 40, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  else if (kind === 'saddle') { ctx.fillStyle = '#6A4329'; ctx.beginPath(); ctx.moveTo(-90, -10); ctx.quadraticCurveTo(-60, -50, 30, -40); ctx.quadraticCurveTo(100, -30, 90, 0); ctx.quadraticCurveTo(0, 20, -90, -10); ctx.fill(); ctx.strokeStyle = STEEL; ctx.lineWidth = 5; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let j = 0; j < 6; j++) ctx.lineTo(-40 + k * 70 + (j % 2) * 10, 10 + j * 8); ctx.stroke(); } }
  else if (kind === 'pipe') { stroke([[-120, 20], [60, 20], [110, -10]], STEEL, 22); stroke([[-120, 20], [60, 20]], CHROME_DK, 6); }
  else if (kind === 'lamp') { ell(0, 0, 44, 44, STEEL); ell(6, 0, 32, 32, '#F1E4B4'); }
}
function hexBolt(x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = STEEL; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r); ctx.closePath(); ctx.fill(); ell(0, 0, r * 0.4, r * 0.4, '#3B2A1E'); ctx.restore(); }
function kneeler(x, y, s, lt, ph) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[20, -120], [60, -16], [150, -14]], WHITE_DK, 40);
  stroke([[20, -120], [-60, -110], [-74, -4]], WHITE, 42);
  ell(-86, -4, 26, 10, SKIN); ell(166, -10, 22, 10, SKIN);
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.moveTo(-10, -100); ctx.lineTo(56, -130); ctx.lineTo(10, -270); ctx.quadraticCurveTo(-40, -290, -70, -240); ctx.closePath(); ctx.fill();
  ctx.fillStyle = WHITE_DK; ctx.beginPath(); ctx.moveTo(40, -130); ctx.lineTo(56, -130); ctx.lineTo(10, -270); ctx.lineTo(-4, -268); ctx.closePath(); ctx.fill();
  ell(-62, -302, 36, 38, SKIN); ell(-54, -318, 36, 26, HAIR, 0.3);
  // arm reaching forward with a spanner, working
  const sw = Math.sin(ph) * 0.35, hx = -180 + Math.sin(ph) * 10, hy = -150;
  stroke([[-40, -240], [-110, -190]], WHITE, 30); stroke([[-110, -190], [hx, hy]], SKIN, 24);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.4 + sw);
  stroke([[0, 0], [-110, 0]], STEEL, 14); ctx.fillStyle = STEEL; ctx.beginPath(); ctx.arc(-122, 0, 22, 0.6, TAU - 0.6); ctx.lineTo(-122, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  ell(hx + 4, hy, 18, 16, SKIN);
  stroke([[-20, -230], [-60, -140]], SKIN, 22);
  ctx.restore();
}
function motoFloor(lt, tApart) {
  ctx.fillStyle = '#4A3424'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = WS_WALL; for (let i = 0; i < 16; i++) ctx.fillRect(-300, 80 + i * 118, W + 600, 6);
  for (let i = 0; i < 30; i++) ctx.fillRect(-300 + ((i * 337) % 1700), 80 + (i % 16) * 118, 6, 118);
  glow(520, 800, 760, '243,210,122', 0.42);
  // canvas cloth under the parts
  ctx.save(); ctx.translate(520, 800); ctx.rotate(-0.06); ctx.fillStyle = '#6A5240'; ctx.fillRect(-470, -540, 940, 1040);
  ctx.fillStyle = 'rgba(30,20,12,0.25)'; ell(120, 220, 90, 40, 'rgba(30,20,12,0.25)'); ell(-200, -300, 60, 26, 'rgba(30,20,12,0.2)'); ctx.restore();
  const ex = lerp(0.82, 1.18, eio(clamp((lt - tApart) / 0.9))) + Math.sin(lt * 1.2) * 0.01;
  for (const [dx, dy, r, r0, kind] of PARTS) {
    const n = Math.hypot(dx, dy) || 1, px = 520 + (dx / n) * r * ex, py = 790 + (dy / n) * r * ex * 0.92;
    ctx.save(); ctx.translate(px, py); ctx.rotate(r0 * ex); part(kind, lt); ctx.restore();
  }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.2, rr = (520 + rnd(i) * 40) * ex; const bx = 520 + Math.cos(a) * rr * 0.86, by = 790 + Math.sin(a) * rr * 0.82; if (by > 1300 && bx > 560) continue; hexBolt(bx, by, 12 + rnd(i + 2) * 6, a + ex); }
  kneeler(860, 1440, 1.15, lt, lt * 5.5);
  P.vignette(0.55);
}

// ======================================================================= a7 · the motor spins
function motorBody(cx, cy, lt, spin, heat) {
  const L0 = cx - 210, R0 = cx + 190;
  // feet
  ctx.fillStyle = IRON_DK; ctx.beginPath(); ctx.moveTo(L0 + 30, cy + 150); ctx.lineTo(L0 + 80, cy + 100); ctx.lineTo(R0 - 60, cy + 100); ctx.lineTo(R0 - 10, cy + 150); ctx.closePath(); ctx.fill();
  ctx.fillRect(L0, cy + 140, R0 - L0 + 20, 26);
  // drum
  ctx.fillStyle = IRON; ctx.fillRect(L0, cy - 140, R0 - L0, 280);
  ctx.fillStyle = IRON_LT; ctx.fillRect(L0, cy - 110, R0 - L0, 34);
  ctx.fillStyle = IRON_DK; ctx.fillRect(L0, cy + 70, R0 - L0, 70);
  for (let x = L0 + 40; x < R0 - 10; x += 34) { ctx.fillStyle = 'rgba(20,28,34,0.45)'; ctx.fillRect(x, cy - 136, 8, 272); }
  // terminal box
  ctx.fillStyle = IRON_DK; ctx.beginPath(); ctx.roundRect(cx - 60, cy - 196, 110, 64, 8); ctx.fill(); ctx.fillStyle = COPPER; ctx.fillRect(cx - 40, cy - 214, 12, 20); ctx.fillRect(cx + 20, cy - 214, 12, 20);
  // left end: open cap with copper windings showing
  ell(L0, cy, 78, 140, IRON_DK);
  ctx.strokeStyle = heat > 0 ? P.mix(COPPER, COPPER_HI, heat) : COPPER; ctx.lineWidth = 30; ctx.beginPath(); ctx.ellipse(L0, cy, 48, 98, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#8E4E24'; ctx.lineWidth = 4; for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; ctx.beginPath(); ctx.moveTo(L0 + Math.cos(a) * 34, cy + Math.sin(a) * 82); ctx.lineTo(L0 + Math.cos(a) * 62, cy + Math.sin(a) * 114); ctx.stroke(); }
  ell(L0, cy, 26, 56, '#1E262C');
  // right end + shaft + pulley
  ell(R0, cy, 74, 140, IRON_LT); ell(R0, cy, 56, 110, IRON);
  ctx.strokeStyle = heat > 0 ? P.mix(COPPER, COPPER_HI, heat) : COPPER; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(R0, cy, 40, 82, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = STEEL; ctx.fillRect(R0, cy - 16, 130, 32); ctx.fillStyle = '#C4CDD2'; ctx.fillRect(R0, cy - 14, 130, 8);
  const px = R0 + 140;
  ell(px, cy, 30, 86, IRON_DK); ell(px + 8, cy, 26, 78, IRON_LT);
  for (let k = 0; k < 4; k++) { const a = spin + (k / 4) * TAU; ctx.fillStyle = k ? '#2A343A' : CHROME; ctx.beginPath(); ctx.ellipse(px + 8 + Math.cos(a) * 4, cy + Math.sin(a) * 60, 10, 12, 0, 0, TAU); ctx.fill(); }
  if (heat > 0.05) { ctx.strokeStyle = `rgba(230,236,240,${0.35 * heat})`; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(px + 8, cy, 46 + k * 14, 104 + k * 16, 0, -0.9 + spin % 1, 0.4 + spin % 1); ctx.stroke(); } }
}
function workshopMotor(lt, tb) {
  const on = clamp((lt - tb) / 0.6), spin = lt < tb ? 0 : (lt - tb) * (lt - tb) * 8 + (lt - tb) * 6;
  const flick = lt < tb ? 1 : 1 - 0.35 * Math.max(0, Math.sin(lt * 31) * Math.sin(lt * 17 + 1)) * clamp(1.4 - (lt - tb) * 0.4);
  ctx.fillStyle = WS_WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = WS_DK; for (let x = -40; x < W + 80; x += 120) ctx.fillRect(x, 0, 8, 1200);
  // tool board: hanging spanners + a hammer (silhouettes)
  ctx.fillStyle = '#4A3628'; ctx.fillRect(110, 420, 300, 330);
  for (let k = 0; k < 5; k++) { const x = 150 + k * 52, len = 140 + k * 26; stroke([[x, 450], [x, 450 + len]], STEEL, 12); ctx.fillStyle = STEEL; ctx.beginPath(); ctx.arc(x, 450 + len + 10, 16, -0.9 + Math.PI / 2 + 1.5, Math.PI / 2 + 0.9 + 4.2); ctx.fill(); ell(x, 446, 6, 6, '#2A1E15'); }
  ctx.fillStyle = '#4A3628'; ctx.fillRect(700, 470, 240, 240); stroke([[740, 520], [900, 680]], BENCH, 16); ctx.fillStyle = STEEL; ctx.save(); ctx.translate(745, 525); ctx.rotate(Math.PI / 4); ctx.fillRect(-50, -20, 100, 40); ctx.restore();
  // hanging lamp + light cone
  stroke([[540, -100], [540, 270]], '#1A120C', 5);
  const la = 0.55 * flick;
  ctx.fillStyle = `rgba(243,210,122,${0.16 * flick})`; ctx.beginPath(); ctx.moveTo(470, 320); ctx.lineTo(610, 320); ctx.lineTo(1000, 1200); ctx.lineTo(80, 1200); ctx.closePath(); ctx.fill();
  glow(540, 330, 420, '243,210,122', la);
  ctx.fillStyle = '#5E6A70'; ctx.beginPath(); ctx.moveTo(470, 330); ctx.lineTo(500, 270); ctx.lineTo(580, 270); ctx.lineTo(610, 330); ctx.closePath(); ctx.fill();
  ell(540, 336, 30, 18, flick > 0.8 ? '#FFF2C4' : LAMP);
  // bench
  ctx.fillStyle = BENCH; ctx.fillRect(-300, 1160, W + 600, 52); ctx.fillStyle = BENCH_DK; ctx.fillRect(-300, 1212, W + 600, 500);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1260 + i * 50, W + 600, 4);
  ctx.fillStyle = 'rgba(243,210,122,0.25)'; ell(500, 1180, 420, 30, `rgba(243,210,122,${0.25 * flick})`);
  // small tools on the bench
  stroke([[860, 1150], [990, 1120]], STEEL, 12); ctx.fillStyle = '#C8743A'; ctx.beginPath(); ctx.ellipse(120, 1140, 50, 22, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8E4E24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(120, 1140, 30, 12, 0, 0, TAU); ctx.stroke();
  // the motor (slight hum shake when on)
  const hum = on * Math.sin(lt * 80) * 1.5;
  const heat = on * (0.6 + 0.4 * Math.sin(lt * 7));
  glow(300, 1000, 260, '255,150,70', 0.45 * heat); glow(670, 1000, 200, '255,150,70', 0.3 * heat);
  motorBody(500 + hum, 1000, lt, spin, heat);
  // sparks from the windings
  if (lt > tb) for (let i = 0; i < 22; i++) {
    const a = frac(rnd(i + 11) + (lt - tb) * (1.4 + rnd(i) * 0.8)), ang = -Math.PI / 2 - 1.2 + rnd(i + 5) * 2.4;
    const v = 260 + rnd(i + 7) * 260, x = 290 + Math.cos(ang) * v * a, y = 960 + Math.sin(ang) * v * a + 300 * a * a;
    ctx.strokeStyle = `rgba(255,${200 + Math.round(rnd(i) * 50)},120,${(1 - a) * on})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(ang) * 22, y - Math.sin(ang) * 22 - 10 * a); ctx.stroke();
  }
  ctx.fillStyle = `rgba(20,12,8,${0.25 * (1 - flick)})`; ctx.fillRect(-300, -300, W + 600, H + 600);
  P.vignette(0.5);
}

// ======================================================================= build
export function buildA(add, cue) {
  const t = {
    india: Wd('India', 0), why: Wd('Why', 0), never: Wd('never', 0), sold: Wd('sold', 0), stop: Wd('Stop', 1),
    g: Wd('G', 2), naidu: Wd('Naidu', 2), left: Wd('left', 2), learned: Wd('learned', 3), taking: Wd('taking', 3), apart: Wd('apart', 3),
    y1937: Wd('1937', 4), built: Wd('built', 4), called: Wd('called', 4), first: Wd('first', 4),
  };
  const HIT = 0.05;
  const a1b = t.india - 0.1, a2 = t.why - 0.1, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3), a7 = L(4);

  // A1 · 0.0 HOOK: the tiny car bursts toward camera
  add({ id: 'a1-car', at: 0, cam: [540, 1100], zoom: 0.08, note: 'low front view: the tiny cream-yellow two-seat roadster (teal stripe, round headlamps, faceless driver in white) races toward camera on a dusty gold road under blue-green ghats; trees, field rows and road dashes stream past; dust spray, headlamp flare; orange burst + flash + shake at 0.05', draw: (lt) => {
    carScene(lt, { hit: HIT });
    P.burst(540, 980, lt, HIT, { col: P.G.orange, r: 420, n: 16 });
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), '#FFF4D0');
    P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.9 }); cue(HIT, 'rumble', { gain: 0.6, dur: 1.2 });

  // A1b · high wide: the car on the long road toward the mill chimneys
  add({ id: 'a1b-road', at: a1b, cam: [420, 1150], zoom: 0.14, note: 'high wide: the tiny car (side view) speeds right along a long diagonal dusty road between strips of gold and cotton fields, dust trail; far red-brick mill chimneys with smoke under the ghats; fast push', draw: (lt) => {
    roadWide(lt + 0.3);
    P.vignette(0.25); P.grain(); P.border();
  } });
  cue(a1b, 'whoosh', { gain: 0.6 });

  // A2 · the stamp that hangs and never falls (NEVER SOLD?)
  add({ id: 'a2-stamp', at: a2, cam: [540, 1000], zoom: 0.05, note: 'extreme close top-down: a dark wooden rubber stamp with crimson-inked rubber hangs trembling above a blank cream form (abstract grey lines, one empty dashed box); it never comes down; crimson flash on the cut (NEVER SOLD?)', draw: (lt) => {
    stampClose(lt);
    P.flash(0.5 * (1 - clamp(lt / 0.3)), CRIMSON);
    P.tag('NEVER SOLD?', 540, 300, lt, t.never - a2, { size: 92, bg: CRIMSON, rot: -0.05 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.6 }); cue(a2 + 0.05, 'thud', { gain: 0.5 }); cue(t.never, 'pop', { gain: 0.55 }); cue(t.sold, 'heartbeat', { gain: 0.4 });

  // A3 · mini map over the Coimbatore poster + STOP 21 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Coimbatore 21 / 38) over the Coimbatore travel poster: lemon-to-blue sky, blue-green ghats, red-brick mill chimneys with soft smoke and sawtooth sheds, gold field rows, cotton plants with white bolls; STOP 21 / 38 ticket', draw: (lt) => {
    coimbatorePoster(lt);
    P.flash(0.5 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 21, lt, d: miniD, w: 620, h: 780, y: 780 });
    P.ticket(780, 1300, lt, t.stop - a3 - 0.1, 21);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(a3 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Coimbatore (ep 21)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 21, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · the boy walks away from school
  add({ id: 'a5-boy', at: a5, cam: [560, 1050], zoom: 0.035, note: 'morning: a small faceless boy in white shirt + shorts walks AWAY down a dusty lane from a whitewashed red-tile school (blank dark board, barred windows) toward far mill chimneys under the ghats; neem tree; long shadow (G. D. NAIDU, LEFT SCHOOL EARLY)', draw: (lt, d) => {
    schoolLane(lt, d);
    P.tag('G. D. NAIDU', 560, 250, lt, t.g - a5 + 0.1, { size: 70, bg: GHAT_DK });
    P.tag('LEFT SCHOOL EARLY', 560, 400, lt, t.left - a5, { size: 54, bg: BRICK_DK, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.35 }); cue(t.g + 0.1, 'pop', { gain: 0.5 }); cue(t.left, 'pop', { gain: 0.5 });

  // A6 · the motorcycle taken apart
  add({ id: 'a6-moto', at: a6, cam: [540, 860], zoom: 0.035, note: 'warm amber shed floor from above under a lamp pool: an old motorcycle in parts laid in a neat exploded fan on a canvas cloth (two spoked wheels, frame, tank, engine, handlebar, chain, saddle, exhaust, lamp, bolts) that slide further apart on "apart"; a faceless young man in white kneels lower right working a spanner (LEARNED BY HAND)', draw: (lt) => {
    motoFloor(lt, t.apart - a6 - 0.1);
    P.tag('LEARNED BY HAND', 540, 230, lt, t.learned - a6, { size: 60, bg: BENCH_DK });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.3 }); cue(t.learned, 'pop', { gain: 0.5 }); cue(t.taking, 'chisel', { gain: 0.45 }); cue(t.taking + 0.45, 'tock', { gain: 0.5 });
  cue(t.apart - 0.1, 'slide', { gain: 0.6 }); cue(t.apart + 0.15, 'tock', { gain: 0.6 });

  // A7 · 1937: the motor spins
  add({ id: 'a7-motor', at: a7, cam: [520, 950], zoom: 0.04, note: 'dark amber workshop: a plain round cast-iron electric motor with copper windings at the ends sits on a wooden bench under a hanging lamp, tool board behind; at "built" the shaft + pulley spin up, copper glows, sparks fly, the lamp flickers (1937, INDIA\'S FIRST?)', draw: (lt) => {
    workshopMotor(lt, t.built - a7);
    P.tag('1937', 300, 250, lt, t.y1937 - a7, { size: 96, bg: BRICK_DK, rot: -0.05 });
    P.tag("INDIA'S FIRST?", 640, 430, lt, t.called - a7, { size: 64, bg: COPPER, fg: '#1C1A22', rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a7, 'whoosh', { gain: 0.3 }); cue(t.y1937, 'pop', { gain: 0.55 }); cue(t.built, 'rumble', { gain: 0.6, dur: 1.6 }); cue(t.built + 0.15, 'sparkle', { gain: 0.55 });
  cue(t.called, 'pop', { gain: 0.55 }); cue(t.first, 'drum', { gain: 0.4 });
}
