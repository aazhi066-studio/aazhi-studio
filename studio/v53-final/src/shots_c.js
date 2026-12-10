// v53 part C: lines 10-13 (L(10) -> end 47.04). AAZHI 38 #21 Coimbatore: G. D. Naidu, the tiny car that never got its licence.
// c1-sheet    dusk, inside the red-brick workshop looking out through the big door at the ghats + mill chimneys; the car
//             sits in the doorway light under a pale dust sheet that settles; the sliding doors creep shut (PRODUCTION STOPPED)
// c2-wall     golden evening yard: the round motor on a bench (left) and the covered car (right), the open gold road to the
//             ghats behind them; a tall flat grey wall slides down and lands between them and the road on 'wall'
//             (SOURCES SAY / SAME WALL)
// c3-edison   night shed, Naidu (faceless, white) from behind at his workbench, one bulb on a cord swinging softly above him,
//             a cone of warm light, tool silhouettes on the pegboard, motes ("INDIA'S EDISON")
// c4-map      continuity 21 / 38, next stop Nilgiris (no captions)
// c5-ask      stampScene (dark): the empty dashed box in a single shaft of light, the covered car tiny in a dark corner (KEEP BUILDING?)
// c6-loop     carScene again, the car bursts toward camera, ending on frame 0's state -> rewatch loop
// Rules: faceless silhouettes, no letters on objects (only our tags), no badge/plate on the car. Deterministic (rnd only).
import * as P from './poster.js';
import { carScene, drawCar } from './shots_a.js';
import { stampScene } from './shots_b.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const GHAT = '#4F7C7A', GHATFAR = '#7FA3A0', BRICK = '#A4472F', COTTON = '#F4F0E6', GOLD = '#D9B15E', LEMON = '#F6E7A8', SKYB = '#9CC7D9';
const WALLS = '#3B2A1E', WOOD = '#7A5233', STEEL = '#9AA5AD', LAMP = '#F3D27A', WHITE = '#EEE8DA', HAND = '#3A2A22';
const IRON = '#4A5A66', COPPER = '#C8743A', GREYW = '#8C918E';

function glow(x, y, r, a, rgb = '243,210,122') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function shade(a, col = '#0E0A10') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }

// mill chimney (red brick, tapering) with a soft drifting smoke plume
function chimney(x, y, h, s, lt, col = BRICK) {
  poly([[x - 16 * s, y], [x - 10 * s, y - h], [x + 10 * s, y - h], [x + 16 * s, y]], col);
  ctx.fillStyle = P.mix(col, '#2A1A14', 0.35); ctx.fillRect(x - 13 * s, y - h, 26 * s, 8 * s);
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = COTTON;
  for (let i = 0; i < 5; i++) { const k = ((lt * 0.25 + i / 5) % 1); ctx.globalAlpha = 0.4 * (1 - k); ctx.beginPath(); ctx.arc(x + k * 90 * s, y - h - 14 * s - k * 70 * s, (10 + k * 26) * s, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// a distant Coimbatore view: ghats, chimneys, gold fields, road (inside the given clip region the caller sets)
function vista(lt, top, bot, sky, roadX = 540) {
  const hh = bot - top;
  P.bg(lt, { bands: sky, sun: [roadX + 150, top + hh * 0.52, 70], sunCol: '#FBE3A1', horizon: bot });
  P.hills(top + hh * 0.62, GHATFAR, 2.2, 90); P.hills(top + hh * 0.72, GHAT, 4.1, 70);
  for (const [cx, ch] of [[roadX - 260, 110], [roadX - 190, 150], [roadX + 300, 130]]) chimney(cx, top + hh * 0.8, ch, 1, lt + cx * 0.01);
  ctx.fillStyle = GOLD; ctx.fillRect(-300, top + hh * 0.78, W + 600, H);
  ctx.fillStyle = P.mix(GOLD, '#A9823C', 0.5);
  for (let i = 0; i < 7; i++) ctx.fillRect(-300, top + hh * 0.8 + i * i * 9 + i * 6, W + 600, 4 + i);
  poly([[roadX - 10, top + hh * 0.78], [roadX + 10, top + hh * 0.78], [roadX + 420, bot + 400], [roadX - 420, bot + 400]], '#C9A56A');
}
// plain round cast-iron electric motor on feet, copper windings at both ends, shaft to the right
function motor(x, y, s, lt, spin = 0, glowA = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = P.mix(IRON, '#1C1A22', 0.3); ctx.fillRect(-90, 52, 180, 22); ctx.fillRect(-70, 30, 24, 30); ctx.fillRect(46, 30, 24, 30);
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.roundRect(-110, -70, 220, 120, 40); ctx.fill();
  ctx.fillStyle = P.mix(IRON, '#AFC0C8', 0.25); for (let i = -80; i <= 80; i += 26) ctx.fillRect(i - 4, -66, 8, 112);
  for (const ex of [-120, 120]) {
    ctx.fillStyle = COPPER; ctx.beginPath(); ctx.ellipse(ex, -10, 22, 52, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = P.mix(COPPER, '#6A3218', 0.5); ctx.lineWidth = 3;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(ex, -10 + k * 12, 18, 5, 0, 0, TAU); ctx.stroke(); }
  }
  ctx.fillStyle = STEEL; ctx.fillRect(138, -18, 60, 16);
  ctx.save(); ctx.translate(200, -10); ctx.rotate(spin); ctx.fillStyle = P.mix(STEEL, '#5E6870', 0.4); ctx.fillRect(-6, -30, 12, 60); ctx.restore();
  if (glowA > 0) glow(0, -10, 200, glowA, '200,116,58');
  ctx.restore();
}
// a plain wooden workbench (top at y), legs down
function bench(x0, x1, y, col = WOOD) {
  ctx.fillStyle = P.mix(col, '#1C1A22', 0.45); ctx.fillRect(x0 + 20, y + 24, 24, 240); ctx.fillRect(x1 - 44, y + 24, 24, 240); ctx.fillRect(x0 + 20, y + 170, x1 - x0 - 40, 16);
  ctx.fillStyle = col; ctx.fillRect(x0, y, x1 - x0, 30);
  ctx.fillStyle = P.mix(col, '#F3D27A', 0.18); ctx.fillRect(x0, y, x1 - x0, 6);
}
function spanner(x, y, s, rot, col = STEEL) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-60, -7, 120, 14); ctx.beginPath(); ctx.arc(-66, 0, 18, 0.6, TAU - 0.6); ctx.lineTo(-66, 0); ctx.fill(); ctx.beginPath(); ctx.arc(66, 0, 15, 0, TAU); ctx.fill();
  ctx.restore();
}
function gear(x, y, r, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, rr = i % 2 ? r : r * 0.82; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(14,10,16,.55)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fill(); ctx.restore();
}

// ---------- c1: the workshop at dusk ----------
function workshopDusk(lt, dk, doorK, sheet) {
  // view through the big door
  const dx0 = 150, dx1 = 930, dy0 = 360, dy1 = 1180;
  ctx.save(); ctx.beginPath(); ctx.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.clip();
  vista(lt, dy0, dy1, [P.mix(SKYB, '#5E6E8C', dk), P.mix(LEMON, '#C98A6A', 0.5 + dk * 0.4), P.mix('#F2C9A0', '#B5654A', dk), '#E9A878']);
  ctx.restore();
  // walls (warm dim amber) around the door, brick courses
  ctx.fillStyle = WALLS;
  ctx.fillRect(-300, -300, W + 600, dy0 + 300); ctx.fillRect(-300, dy0, dx0 + 300, dy1 - dy0); ctx.fillRect(dx1, dy0, W + 300 - dx1, dy1 - dy0);
  ctx.fillStyle = P.mix(WALLS, BRICK, 0.25);
  for (let r = 0; r < 26; r++) for (let c = 0; c < 12; c++) {
    const bx = c * 100 + (r % 2) * 50 - 50, by = 100 + r * 44;
    if (bx + 90 > dx0 && bx < dx1 && by + 36 > dy0 && by < dy1) continue;
    if (rnd(r * 13 + c) > 0.55) ctx.fillRect(bx, by, 90, 34);
  }
  // door beam + sliding rail
  ctx.fillStyle = '#2A1D14'; ctx.fillRect(dx0 - 40, dy0 - 40, dx1 - dx0 + 80, 40);
  ctx.fillStyle = STEEL; ctx.fillRect(-300, dy0 - 64, W + 600, 10);
  // two sliding plank doors creeping shut from both sides
  const open = (dx1 - dx0) / 2, gap = lerp(open, open * 0.62, doorK);
  for (const sd of [-1, 1]) {
    const inner = 540 + sd * gap, outer = sd < 0 ? inner - 420 : inner + 420;
    const xa = Math.min(inner, outer), xb = Math.max(inner, outer);
    ctx.fillStyle = WOOD; ctx.fillRect(xa, dy0 - 50, xb - xa, dy1 - dy0 + 50);
    ctx.fillStyle = P.mix(WOOD, '#1C1A22', 0.35); for (let x = xa + 20; x < xb; x += 70) ctx.fillRect(x, dy0 - 50, 6, dy1 - dy0 + 50);
    ctx.fillStyle = P.mix(WOOD, '#1C1A22', 0.5);
    ctx.beginPath(); ctx.moveTo(xa, dy0 + 40); ctx.lineTo(xb, dy1 - 60); ctx.lineTo(xb, dy1 - 30); ctx.lineTo(xa, dy0 + 70); ctx.fill();
  }
  // floor + the door's light spilling in
  ctx.fillStyle = '#2B1E15'; ctx.fillRect(-300, dy1, W + 600, H);
  ctx.save(); ctx.globalAlpha = 0.32 * (1 - dk * 0.6); poly([[540 - gap, dy1], [540 + gap, dy1], [540 + gap * 1.5, 1560], [540 - gap * 1.5, 1560]], LAMP); ctx.restore();
  // tool racks on the side walls (silhouettes)
  ctx.fillStyle = '#24180F';
  ctx.fillRect(60, 520, 60, 6); ctx.fillRect(960, 560, 60, 6);
  for (let i = 0; i < 3; i++) { spanner(78 + i * 16, 590 + i * 22, 0.45, Math.PI / 2, '#1E140D'); spanner(978 + i * 16, 630 + i * 20, 0.45, Math.PI / 2, '#1E140D'); }
  // the car under its dust sheet in the doorway light
  drawCar(540, 1330, 1.0, lt, { view: 'side', sheet, wheels: 0 });
}

// ---------- c2: the yard, motor + covered car, the wall comes down ----------
function yardWall(lt, wallY, landK) {
  vista(lt, 120, 1080, [SKYB, '#BFD5D2', LEMON, '#F2D49A'], 560);
  // the falling wall: flat grey slab with faint joints (no text), between the objects and the road
  if (wallY > 0) {
    const top = wallY - 930;
    ctx.fillStyle = 'rgba(28,26,34,.25)'; ctx.fillRect(-300, top + 30, W + 600, wallY - top);
    ctx.fillStyle = GREYW; ctx.fillRect(-300, top, W + 600, wallY - top);
    ctx.fillStyle = P.mix(GREYW, '#5E6462', 0.35);
    for (let r = 0; r < 7; r++) { const y = wallY - 40 - r * 120; ctx.fillRect(-300, y, W + 600, 5); for (let c = 0; c < 6; c++) ctx.fillRect(c * 220 + (r % 2) * 110 - 40, y - 115, 5, 115); }
    ctx.fillStyle = P.mix(GREYW, '#C9CCC6', 0.35); ctx.fillRect(-300, top, W + 600, 10);
    ctx.fillStyle = P.mix(GREYW, '#3E4240', 0.4); ctx.fillRect(-300, wallY - 26, W + 600, 26);
  }
  // concrete apron of the yard
  ctx.fillStyle = '#B49A72'; ctx.fillRect(-300, 1080, W + 600, H);
  ctx.fillStyle = '#A2885F'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1120 + i * i * 14, W + 600, 4);
  // the road runs on through the yard (and, once it lands, straight into the wall)
  poly([[560 - 150, 1080], [560 + 150, 1080], [560 + 520, 1600], [560 - 520, 1600]], '#C9A56A');
  ctx.fillStyle = '#B8935A'; for (let i = 0; i < 5; i++) { const y = 1110 + i * 70; ctx.fillRect(552, y, 16, 34); }
  if (wallY > 900) { ctx.save(); ctx.globalAlpha = 0.28 * clamp((wallY - 900) / 190); ctx.fillStyle = '#2A2630'; ctx.fillRect(-300, 1080, W + 600, 60); ctx.restore(); }
  // dust kicked up where the wall landed
  if (landK > 0 && landK < 1) {
    ctx.save(); ctx.globalAlpha = 0.75 * (1 - landK); ctx.fillStyle = '#E4D6BC';
    for (let i = 0; i < 16; i++) { const x = rnd(i + 4) * W, r = 30 + rnd(i + 8) * 50 + landK * 70; ctx.beginPath(); ctx.arc(x + (x - 540) * landK * 0.3, 1075 - landK * 60 * rnd(i + 2), r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // left: bench with the motor; right: the covered car
  bench(70, 470, 1140);
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#2A1D14'; ctx.beginPath(); ctx.ellipse(300, 1440, 260, 30, 0, 0, TAU); ctx.fill(); ctx.restore();
  motor(270, 1062, 0.95, lt, lt * 0.6);
  spanner(410, 1132, 0.5, 0.2);
  drawCar(770, 1380, 0.8, lt, { view: 'side', sheet: 1, wheels: 0 });
}

// ---------- c3: night, the man at the bench under one bulb ----------
// faceless man seen from behind, standing at a bench (feet at y), white shirt + trousers, head bent to the work,
// elbows out, dark hands busy at the right (on the motor). No features at all.
function backFigure(x, y, s, lt, on) {
  const wh = P.mix('#5E5A52', WHITE, on), wsh = P.mix('#3E3A34', '#C9C2B2', on), hd = P.mix('#1C1410', HAND, on);
  const work = Math.sin(lt * 5.2) * 6, lean = Math.sin(lt * 1.1) * 0.012;
  // long soft shadow on the floor
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#0A0705'; ctx.beginPath(); ctx.ellipse(x, y + 4, 170, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
  // trousers (two legs, slight gap) + cuffs
  poly([[-78, -330], [78, -330], [70, 0], [10, 0], [0, -200], [-10, 0], [-70, 0]], wh);
  poly([[0, -210], [10, 0], [-10, 0]], wsh); poly([[30, -330], [78, -330], [70, 0], [44, 0]], wsh);
  ctx.fillStyle = '#17110C'; ctx.fillRect(-76, -8, 62, 10); ctx.fillRect(12, -8, 62, 10);
  // the arms: elbows out, forearms going forward onto the bench (hands peeking out at the bench edge)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = wh; ctx.lineWidth = 46;
  ctx.beginPath(); ctx.moveTo(-96, -560); ctx.lineTo(-150, -420); ctx.lineTo(-108, -330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(96, -560); ctx.lineTo(160, -430 + work * 0.4); ctx.lineTo(150 + work, -318); ctx.stroke();
  ctx.strokeStyle = hd; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-108, -332); ctx.lineTo(-92, -300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150 + work, -320); ctx.lineTo(176 + work, -300); ctx.stroke();
  // shirt: broad back, untucked hem, a centre pleat + collar band
  ctx.fillStyle = wh; ctx.beginPath(); ctx.moveTo(-90, -300); ctx.lineTo(-112, -560); ctx.quadraticCurveTo(0, -610, 112, -560); ctx.lineTo(90, -300); ctx.quadraticCurveTo(0, -290, -90, -300); ctx.fill();
  poly([[40, -590], [112, -560], [90, -300], [50, -296]], wsh);
  ctx.fillStyle = wsh; ctx.fillRect(-3, -560, 6, 250);
  ctx.fillStyle = P.mix(wsh, wh, 0.4); ctx.beginPath(); ctx.ellipse(0, -594, 52, 16, 0, 0, TAU); ctx.fill();
  // neck + back of the head, bent forward to the work (dark hair, no face)
  ctx.fillStyle = hd; ctx.fillRect(-22, -630, 44, 40);
  ctx.fillStyle = P.mix('#0E0A08', '#241A14', on); ctx.beginPath(); ctx.ellipse(0, -664, 58, 54, 0, 0, TAU); ctx.fill();
  // warm rim light from the bulb on the head + shoulders
  ctx.save(); ctx.globalAlpha = 0.55 * on; ctx.fillStyle = '#FFE7B0';
  ctx.beginPath(); ctx.ellipse(0, -700, 40, 14, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-50, -582, 60, 10, -0.2, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(50, -582, 60, 10, 0.2, Math.PI, 0); ctx.fill();
  ctx.restore();
  ctx.restore();
}
function nightShed(lt, on) {
  ctx.fillStyle = '#1E1610'; ctx.fillRect(-300, -300, W + 600, H + 600);
  // back wall lit around the bulb
  ctx.fillStyle = P.mix('#1E1610', WALLS, on); ctx.fillRect(-300, 160, W + 600, 1010);
  // window at top-left with night sky + a star or two
  ctx.fillStyle = '#141E33'; ctx.fillRect(110, 300, 200, 240);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(246,236,210,${0.4 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(120 + rnd(i + 3) * 180, 310 + rnd(i + 7) * 220, 4, 4); }
  ctx.fillStyle = '#2A1D14'; ctx.fillRect(204, 300, 10, 240); ctx.fillRect(110, 414, 200, 10); ctx.strokeStyle = '#2A1D14'; ctx.lineWidth = 12; ctx.strokeRect(110, 300, 200, 240);
  // pegboard with tool silhouettes
  ctx.fillStyle = P.mix('#2A1D14', '#5A3F28', on * 0.6); ctx.fillRect(620, 320, 360, 300);
  ctx.fillStyle = P.mix('#1A120C', '#2A1D14', 0.3);
  for (let i = 0; i < 4; i++) spanner(660 + i * 50, 470, 0.6, Math.PI / 2, '#1A120C');
  gear(900, 400, 48, lt * 0.1, '#1A120C'); gear(880, 540, 34, -lt * 0.1, '#1A120C');
  ctx.fillRect(850, 450, 110, 14);
  // the bulb on its cord (swinging softly) + its cone of light
  const sw = Math.sin(lt * 1.6) * 0.05, bx = 540 + Math.sin(sw) * 380, by = 130 + Math.cos(sw) * 380;
  ctx.strokeStyle = '#120C08'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(540, -100); ctx.lineTo(bx, by - 30); ctx.stroke();
  ctx.fillStyle = '#2A2630'; ctx.fillRect(bx - 16, by - 40, 32, 26);
  ctx.save(); ctx.globalAlpha = 0.2 * on; poly([[bx - 20, by + 10], [bx + 20, by + 10], [bx + 470, 1500], [bx - 470, 1500]], LAMP); ctx.restore();
  glow(bx, by, 520, 0.4 * on); glow(bx, by, 120, 0.85 * on, '255,240,200');
  ctx.fillStyle = P.mix('#5A4A30', '#FFF6D8', on); ctx.beginPath(); ctx.arc(bx, by, 26, 0, TAU); ctx.fill();
  // motes in the beam
  for (let i = 0; i < 22; i++) { const k = (lt * 0.06 + rnd(i)) % 1, x = bx - 300 + rnd(i + 11) * 600 + Math.sin(lt + i) * 20, y = by + 140 + k * 900; if (Math.abs(x - bx) > (y - by) * 0.45) continue; ctx.fillStyle = `rgba(255,236,180,${0.5 * on * Math.sin(k * Math.PI)})`; ctx.fillRect(x, y, 4, 4); }
  // workbench across the frame, stuff on it
  bench(60, 1020, 1160, P.mix('#3A2718', WOOD, on));
  motor(700, 1092, 0.5, lt, Math.sin(lt * 2) * 0.6, 0.16 * on);
  gear(170, 1130, 34, lt * 0.4, P.mix('#3A3A3A', STEEL, on)); gear(228, 1144, 22, -lt * 0.62, P.mix('#3A3A3A', COPPER, on));
  spanner(880, 1152, 0.55, -0.1, P.mix('#3A3A3A', STEEL, on));
  // little dust-sheet hump of the car model in the far corner? no: a coil of copper wire
  ctx.strokeStyle = P.mix('#4A2A18', COPPER, on); ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(330, 1146 - k * 6, 42, 14, 0, 0, TAU); ctx.stroke(); }
  // floor
  ctx.fillStyle = '#17110C'; ctx.fillRect(-300, 1420, W + 600, H);
  // Naidu from behind: faceless, white shirt + trousers, elbows out, dark hands working on the motor on the bench
  backFigure(470, 1440, 1.0, lt, on);
  // soft vignette shadow of the room
  P.vignette(0.55);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 10 ── c1: the car under the dust sheet at dusk, doors creeping shut
  const t10 = L(10), tSrc = Wd('Sources', 10) - 0.1;
  S('c1-sheet', t10, { cam: [540, 1100], zoom: 0.035, note: 'dusk, inside the dim amber red-brick workshop looking out through the big door at blue-green ghats, mill chimneys and gold fields; the tiny car sits in the doorway light under a pale dust sheet that settles; the plank doors creep shut and the light fades (PRODUCTION STOPPED)' }, (lt, d) => {
    const k = clamp(lt / d), sheet = 0.55 + 0.45 * eo(clamp(lt / 0.7));
    workshopDusk(lt, 0.3 + 0.5 * k, eio(k), sheet);
    shade(0.1 + 0.3 * k);
    P.tag('PRODUCTION STOPPED', 540, 250, lt, 0.15, { bg: P.G.crimson, size: 52 });
    P.grain(); P.border();
  });
  cue(t10 + 0.03, 'whoosh', { gain: 0.1 });
  cue(t10 + 0.3, 'slide', { gain: 0.14 });

  // 10b ── c2: the wall comes down between the motor, the car and the road
  const t11 = L(11), tWall = Wd('wall', 10);
  S('c2-wall', tSrc, { cam: [540, 1000], zoom: 0.035, note: 'golden evening yard: the round iron motor (copper ends) on a wooden bench left and the covered car right on a concrete apron, the open gold road to the blue-green ghats and mill chimneys behind; a tall flat grey wall slides down and slams down between them and the road on "wall", dust puffs, shake (SOURCES SAY / SAME WALL)' }, (lt) => {
    const wk = tWall - tSrc, fall = clamp((lt - (wk - 1.1)) / 1.1);
    const wallY = fall <= 0 ? 0 : lerp(-40, 1090, fall * fall);
    const [sx, sy] = P.shk(lt, wk, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    yardWall(lt, wallY, clamp((lt - wk) / 1.2));
    ctx.restore();
    P.tag('SOURCES SAY', 540, 250, lt, 0.15, { bg: '#5C6B63', size: 48 });
    P.tag('SAME WALL', 540, 400, lt, wk + 0.05, { bg: P.G.crimson, size: 66, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tSrc + 0.03, 'whoosh', { gain: 0.1 });
  cue(tWall - 1.0, 'rumble', { gain: 0.12, dur: 1.0 });
  cue(tWall + 0.01, 'thud', { gain: 0.34 });

  // 11 ── c3: India's Edison: night, the man at his bench under one bulb
  const tEd = Wd("India's", 11), tMap = L(12) - 0.6;
  S('c3-edison', t11, { cam: [540, 900], zoom: 0.04, note: "night shed: faceless Naidu in white seen from behind at a long workbench (small motor, gears, copper coil, spanner), one bulb on a cord swinging softly above, warm cone of light with motes, pegboard tool silhouettes, a starry window (SOME CALL HIM / INDIA'S EDISON)" }, (lt) => {
    const on = clamp(eo(clamp((lt - 0.1) / 0.35)) * (lt < 0.5 ? 0.7 + 0.3 * Math.sin(lt * 60) : 1));
    nightShed(lt, on);
    P.tag('SOME CALL HIM', 540, 250, lt, 0.2, { bg: '#5C6B63', size: 42 });
    P.tag("INDIA'S EDISON", 540, 380, lt, tEd - t11, { bg: '#C8743A', size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t11 + 0.1, 'tock', { gain: 0.16 });
  cue(t11 + 0.15, 'sparkle', { gain: 0.14 });
  cue(tEd + 0.05, 'bell', { gain: 0.2 });

  // 12 ── c4: continuity 21 / 38, next stop Nilgiris (no captions)
  const tAsk = L(13) - 0.2;
  S('c4-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Coimbatore paints in, 21 / 38, next stop Nilgiris (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 21, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 13 ── c5: the empty box in one shaft of light, the covered car tiny in the dark
  const tLoop = Wd('Tell', 13) - 0.3;
  S('c5-ask', tAsk, { cam: [540, 900], zoom: 0.03, note: 'stampScene dark: the blank form with its empty dashed box caught in a single diagonal shaft of light, the stamp hanging still above, everything else near-dark; the covered car tiny in a dark corner (KEEP BUILDING?)' }, (lt) => {
    // the hovering stamp over the empty box, all dark but one shaft of light on the box (B's dark mode)
    stampScene(lt + 2, { dark: 0.85 + 0.15 * eo(clamp(lt / 0.5)), tremble: 0.35, fan: 0, frame: false });
    // the covered car, tiny, far back in the gloom at the right, a faint cold rim of light on its sheet
    // (seen through a dim open doorway in the office wall, cold moonlight on its floor)
    ctx.fillStyle = '#1E2A36'; ctx.fillRect(770, 150, 220, 262);
    ctx.fillStyle = '#2C3E4E'; ctx.fillRect(770, 370, 220, 42);
    ctx.strokeStyle = '#0E0C10'; ctx.lineWidth = 12; ctx.strokeRect(770, 150, 220, 262);
    glow(880, 340, 150, 0.14, '156,199,217');
    ctx.save(); ctx.globalAlpha = 0.8; drawCar(880, 402, 0.26, lt, { view: 'side', sheet: 1, wheels: 0 }); ctx.restore();
    P.vignette(0.35);
    P.tag('KEEP BUILDING?', 540, 250, lt, 0.12, { bg: P.G.crimson, size: 62 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.03, 'whoosh', { gain: 0.1 });
  cue(tAsk + 0.15, 'heartbeat', { gain: 0.14, dur: 0.9 });

  // 13b ── c6 LOOP: carScene again, ending exactly on frame 0's state
  S('c6-loop', tLoop, { cam: [540, 1100], zoom: 0.06, note: "LOOP: carScene again (a1's frame-0 composition), the tiny car races in toward camera along the gold road; the last frame matches frame 0" }, (lt, d) => {
    // a1 opens on carScene(0) with cam [540,1100] and a 1.06 punch: land exactly there (drift 1 + 0.06 at lt = d).
    // u counts up to 0 at real speed near the end, but eases in from further back (carScene needs u > -1: car far down the road)
    const sLeft = d - lt, u = -0.95 * (1 - Math.exp(-sLeft / 0.95));
    carScene(u, { dark: 0.55 * (1 - eo(clamp(lt / 0.7))) });
    P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'rumble', { gain: 0.14, dur: 1.6 });
  cue(T.dur - 1.0, 'swell', { gain: 0.18, dur: 0.95 });
}
