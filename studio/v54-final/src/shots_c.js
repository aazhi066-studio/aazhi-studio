// v54 part C: lines 10-15 (L(10) -> end 50.32). AAZHI 38 #22 The Nilgiris: the Chinese convicts who stayed.
// c1-never     cool dusk grass close-up (saplingScene grow ~0.1): the rusted open padlock, a tiny sprout curls up through the
//              shackle, mist bands drift; NEVER LEFT. SILENT BEAT 32.9-33.9: no cues, no new tags, only mist + the sprout.
// c2-village   golden dusk near Naduvattam, seen side-on: a green slope with a few small whitewashed tiled-roof houses, lamps
//              lit; a faceless man in grey-blue and a faceless woman in a maroon saree walk side by side up the path toward a
//              lit doorway (NADUVATTAM / MARRIED)
// c3-thurston  over-the-shoulder close: dark-coated faceless figure from behind (shoulder + back of head at the left edge),
//              pen moving over a big open BLANK notebook under an oil lamp; abstract grey strokes only; through the window at
//              top right the hill village with its lamps (1909 -> RECORDED / EDGAR THURSTON)
// c4-tree      saplingScene grow -> 1: the sapling races up out of the rusted padlock into a flowering tree, gold light washes
//              in, petals drift, little lamp windows of the village at the edges (FAMILY TREE). Payoff.
// c5-map       continuity 22 / 38, next stop Krishnagiri (nocap)
// c6-ask       saplingScene grow 1, dark: the tree at night, one lamp window glowing (WOULD YOU STAY?)
// c7-loop      lockScene: the padlock slams again and the shot ends on frame 0's state -> rewatch loop
// Rules: faceless silhouettes, no lettering on objects (only our tags), blank notebook, deterministic (rnd only).
import * as P from './poster.js';
import { lockScene, drawConvict } from './shots_a.js';
import { saplingScene } from './shots_b.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const DEEP = '#2F4858', MID = '#4F6D7A', FAR = '#8FA9B5', MIST = '#E4ECEF', SHOLA = '#2E4A3A', ESTATE = '#5E8C4A';
const SKYC = '#C9D8DF', ROSE = '#E7B9A6', TIMBER = '#4A3A2E', WHITEW = '#E6E0D2', IRON = '#3B3F45', RUST = '#9A4E2C';
const CONV = '#6E7F8C', MAROON = '#8C2F39', LAMP = '#F3C66B', ROOF = '#A4472F', COAT = '#23262E', HAIR = '#1E1A18';
const PAGE = '#F1E8D2';

function glow(x, y, r, a, rgb = '243,198,107') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }

// soft translucent mist bands drifting sideways (pure function of lt)
function mist(lt, y0, n = 4, a = 0.28, col = MIST, speed = 18) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * 150 + Math.sin(lt * 0.4 + i) * 10, off = ((lt * speed * (1 + i * 0.3) + rnd(i) * 900) % 900);
    ctx.globalAlpha = a * (0.6 + 0.4 * rnd(i + 5));
    ctx.beginPath(); ctx.moveTo(-300, y + 40);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + Math.sin((x + off) * 0.008 + i * 1.7) * 22 - 18 * Math.cos((x - off) * 0.004 + i));
    for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, y + 70 + Math.sin((x - off) * 0.006 + i) * 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// small whitewashed house with a tiled roof, a lit window and an optional lit doorway (y = ground line)
function house(x, y, s, lamp = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wall = o.wall || WHITEW, roof = o.roof || ROOF;
  ctx.fillStyle = P.mix(wall, '#8A7E6E', o.shade ?? 0.15); ctx.fillRect(-120, -150, 240, 150);
  poly([[-150, -140], [150, -140], [96, -230], [-96, -230]], roof);
  ctx.fillStyle = P.mix(roof, '#3A1A12', 0.35); for (let i = 0; i < 5; i++) ctx.fillRect(-140 + i * 4, -140 - i * 18, 280 - i * 8, 4);
  ctx.fillStyle = P.mix(roof, '#3A1A12', 0.3); ctx.fillRect(-150, -144, 300, 10);
  if (o.door !== false) { ctx.fillStyle = P.mix('#3A2A20', LAMP, lamp * 0.9); ctx.fillRect(o.doorX ?? 30, -110, 56, 110); }
  ctx.fillStyle = P.mix('#3A2A20', LAMP, lamp); ctx.fillRect(-80, -100, 50, 46);
  ctx.fillStyle = P.mix(wall, '#5A4A3A', 0.5); ctx.fillRect(-57, -100, 4, 46);
  ctx.restore();
  if (lamp > 0) { glow(x + (-55) * s, y - 77 * s, 90 * s, 0.35 * lamp); if (o.door !== false) glow(x + ((o.doorX ?? 30) + 28) * s, y - 60 * s, 120 * s, 0.3 * lamp); }
}

// faceless woman in a plain saree, side-on, walking (y = feet, height ~300*s, matching poster person). Dark hair knot.
function woman(x, y, s, lt, col = MAROON, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const step = Math.sin(lt * 5.2 + (o.ph || 0)), bob = Math.abs(step) * 4;
  ctx.translate(0, -bob);
  const dk = P.mix(col, '#1C1A22', 0.3);
  // feet peeking under the hem
  ctx.fillStyle = '#3A2A22'; ctx.beginPath(); ctx.ellipse(16 + step * 14, 2, 18, 7, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-8 - step * 14, 2, 18, 7, 0, 0, TAU); ctx.fill();
  // skirt (flares, swings a little with the step), pleat folds in front
  poly([[-30, -170], [34, -170], [52 + step * 6, -4], [-50 + step * 4, -4]], col);
  poly([[18, -150], [34, -170], [52 + step * 6, -4], [30 + step * 6, -4]], dk);
  // bodice + torso
  poly([[-34, -176], [-30, -270], [0, -286], [30, -270], [36, -176]], col);
  // arm (swinging) in front of the body
  ctx.strokeStyle = '#3A2A22'; ctx.lineCap = 'round'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(6, -256); ctx.lineTo(10 + step * 16, -176); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(4, -264); ctx.lineTo(7 + step * 6, -228); ctx.stroke();
  // pallu: draped over the shoulder and falling down the back, lifting a little in the breeze
  const fl = Math.sin(lt * 2.1 + (o.ph || 0)) * 6;
  poly([[-30, -276], [22, -282], [-12, -200], [-48 - fl, -120], [-62 - fl, -140]], dk);
  // neck + head (faceless) + hair knot at the back
  ctx.fillStyle = '#3A2A22'; ctx.fillRect(-9, -304, 18, 22);
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -318, 30, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-30, -312, 14, 0, TAU); ctx.fill();
  ctx.restore();
}

// little lamp-lit house windows on the far slope (behind the sapling scene's near hills). on = village lamps, one = a single lamp.
function villageLamps(lt, on, one) {
  for (let i = 0; i < 7; i++) {
    const x = [90, 160, 250, 700, 790, 880, 980][i], y = 1060 + [6, -10, 4, -6, 8, -12, 2][i];
    const a = (i === 5 ? Math.max(on, one) : on) * (0.85 + 0.15 * Math.sin(lt * 3 + i * 2));
    if (a <= 0) continue;
    ctx.fillStyle = 'rgba(30,34,44,.85)'; ctx.fillRect(x - 16, y - 14, 32, 20); poly([[x - 20, y - 12], [x + 20, y - 12], [x, y - 28]], 'rgba(60,40,36,.85)');
    ctx.fillStyle = P.mix('#2A2A30', LAMP, a); ctx.fillRect(x - 5, y - 8, 9, 8); glow(x, y - 4, 46, 0.55 * a);
  }
}

// ---------- c2: golden dusk village near Naduvattam ----------
function village(lt, walkK) {
  P.bg(lt, { bands: ['#C9D8DF', '#E7C7B0', '#E7B9A6', '#F0C98A'], sun: [790, 640, 110], sunCol: '#F7DFA0', horizon: 900 });
  P.hills(720, FAR, 1.3, 120); P.hills(800, P.mix(MID, ROSE, 0.15), 3.7, 90);
  mist(lt, 760, 2, 0.35);
  P.hills(900, P.mix(DEEP, '#5E5A48', 0.2), 5.2, 70);
  // the green slope rising to the right (houses sit on it)
  const slope = (x) => 1260 - (x - 0) * 0.28;
  ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, slope(-300));
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, slope(x) + Math.sin(x * 0.01) * 10);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = '#4C7A3D'; ctx.fill();
  // shola tree clumps on the ridge (rounded dark crowns)
  for (let i = 0; i < 6; i++) {
    const tx = 40 + i * 70 + rnd(i) * 30, ty = 960 - i * 14;
    ctx.fillStyle = SHOLA; ctx.beginPath(); ctx.arc(tx, ty, 40 + rnd(i + 2) * 22, 0, TAU); ctx.fill();
  }
  // houses up the slope, lamps on
  house(860, slope(860) + 8, 0.95, 1, { doorX: -20 });
  house(640, slope(640) + 10, 0.7, 0.85, { door: false });
  house(460, slope(460) - 110, 0.5, 0.7, { door: false });
  // a path of packed earth up the slope to the right-hand doorway
  ctx.fillStyle = '#B98A5A';
  ctx.beginPath(); ctx.moveTo(-300, 1420); ctx.quadraticCurveTo(400, 1330, 830, slope(830) + 10); ctx.lineTo(880, slope(880) + 12); ctx.quadraticCurveTo(420, 1420, -300, 1500); ctx.closePath(); ctx.fill();
  // grass foreground tufts
  ctx.fillStyle = '#3D6B32';
  for (let i = 0; i < 26; i++) { const gx = rnd(i + 30) * W, gy = 1480 + rnd(i + 40) * 300, sw = Math.sin(lt * 1.5 + i) * 4; poly([[gx - 14, gy], [gx + sw, gy - 50 - rnd(i) * 30], [gx + 14, gy]], '#3D6B32'); }
  // the couple, side by side (side-on: woman nearer the camera, man a little behind), walking up the path
  const px = lerp(260, 470, walkK), py = (t) => 1405 - (t - 260) * 0.16;
  drawConvict(px + 62, py(px + 62) - 6, 0.84, lt, { pose: 'walk' });
  woman(px - 10, py(px - 10) + 4, 0.86, lt, MAROON, { ph: 1.2 });
  // warm rim of the low sun on everything
  wash(0.08, '#F3C66B');
}

// ---------- c3: Thurston's notebook, over the shoulder ----------
function study(lt, writeK, penOn) {
  // warm dark room
  ctx.fillStyle = '#2B211B'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = '#35291F'; ctx.fillRect(-300, 160, W + 600, 900);
  // window, top right: the hill village at dusk with its lamps
  const wx = 560, wy = 230, ww = 400, wh = 470;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.fillStyle = '#6F7E9A'; ctx.fillRect(wx, wy, ww, wh);
  ctx.fillStyle = '#B49AA4'; ctx.fillRect(wx, wy + 200, ww, 140);
  ctx.fillStyle = '#E0B49A'; ctx.fillRect(wx, wy + 300, ww, 80);
  P.hills(wy + 360, FAR, 2.4, 60); P.hills(wy + 400, MID, 4.2, 50); P.hills(wy + 440, DEEP, 6.1, 40);
  mist(lt, wy + 330, 1, 0.3, MIST, 10);
  for (let i = 0; i < 7; i++) {
    const hx = wx + 40 + i * 54 + rnd(i) * 20, hy = wy + 420 + rnd(i + 3) * 30;
    ctx.fillStyle = '#20303A'; ctx.fillRect(hx - 14, hy - 16, 28, 16); poly([[hx - 18, hy - 14], [hx + 18, hy - 14], [hx, hy - 28]], '#3B2A24');
    const fl = 0.7 + 0.3 * Math.sin(lt * 3 + i * 2); ctx.fillStyle = LAMP; ctx.fillRect(hx - 5, hy - 11, 7, 7); glow(hx, hy - 8, 24, 0.5 * fl);
  }
  ctx.restore();
  ctx.fillStyle = '#1C1612'; ctx.fillRect(wx + ww / 2 - 7, wy, 14, wh); ctx.fillRect(wx, wy + wh / 2 - 7, ww, 14);
  ctx.strokeStyle = '#1C1612'; ctx.lineWidth = 22; ctx.strokeRect(wx, wy, ww, wh);
  ctx.fillStyle = '#4A3A2E'; ctx.fillRect(wx - 30, wy + wh + 10, ww + 60, 22);
  // the desk, receding
  poly([[-300, 1000], [W + 300, 940], [W + 300, H + 300], [-300, H + 300]], '#5A3F2C');
  ctx.fillStyle = '#4A3424'; for (let i = 0; i < 5; i++) poly([[-300, 1060 + i * 110], [W + 300, 1000 + i * 120], [W + 300, 1006 + i * 120], [-300, 1066 + i * 120]], '#4A3424');
  // oil lamp on the desk (left), glass chimney, flame flicker
  const fl = 1 + Math.sin(lt * 11) * 0.04 + Math.sin(lt * 7.3) * 0.03;
  glow(250, 830, 620 * fl, 0.32);
  ctx.fillStyle = '#7A5A2E'; ctx.beginPath(); ctx.ellipse(250, 1040, 70, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(236, 960, 28, 80);
  ctx.fillStyle = '#9A7A3E'; ctx.beginPath(); ctx.ellipse(250, 950, 62, 40, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#F6ECD2'; ctx.beginPath(); ctx.ellipse(250, 850, 38, 80, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#FFE7A8'; ctx.beginPath(); ctx.ellipse(250, 860, 10 * fl, 26 * fl, Math.sin(lt * 5) * 0.08, 0, TAU); ctx.fill();
  glow(250, 860, 90, 0.7, '255,231,168');
  // the open notebook: two blank cream pages, slight perspective, gutter shadow
  ctx.save(); ctx.translate(600, 1240); ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(14,10,8,.35)'; ctx.beginPath(); ctx.ellipse(10, 170, 430, 40, 0, 0, TAU); ctx.fill();
  poly([[-410, -150], [0, -170], [0, 170], [-420, 160]], P.mix(PAGE, '#C8B48E', 0.25));
  poly([[0, -170], [410, -150], [420, 160], [0, 170]], PAGE);
  ctx.fillStyle = 'rgba(80,60,40,.25)'; ctx.fillRect(-14, -170, 28, 340);
  // faint ruled lines
  ctx.fillStyle = 'rgba(120,110,95,.18)';
  for (let r = 0; r < 9; r++) { ctx.fillRect(-390, -120 + r * 32, 370, 2); ctx.fillRect(24, -126 + r * 32, 372, 2); }
  // abstract grey strokes (never letters): already-written rows on the left page, rows growing on the right page
  ctx.strokeStyle = 'rgba(70,66,62,.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const squiggle = (x0, y, len, seed) => {
    ctx.beginPath(); ctx.moveTo(x0, y);
    for (let x = 0; x <= len; x += 8) ctx.lineTo(x0 + x, y - 4 + Math.sin(x * 0.25 + seed) * 3 + (rnd(seed + x) - 0.5) * 3);
    ctx.stroke();
  };
  for (let r = 0; r < 7; r++) squiggle(-380, -128 + r * 32, 300 + rnd(r) * 50, r * 3);
  const rows = 7, done = writeK * rows; let pen = [40, -134];
  for (let r = 0; r < rows; r++) {
    const k = clamp(done - r); if (k <= 0) break;
    const len = (280 + rnd(r + 20) * 70) * k; squiggle(40, -134 + r * 32, len, r * 5 + 1);
    pen = [40 + len, -134 + r * 32];
  }
  ctx.restore();
  // the pen + writing hand (rotate into page space)
  const ca = Math.cos(-0.06), sa = Math.sin(-0.06);
  const hx = 600 + pen[0] * ca - pen[1] * sa, hy = 1240 + pen[0] * sa + pen[1] * ca;
  const jig = penOn ? Math.sin(lt * 26) * 3 : 0;
  // the figure from behind, over the shoulder: dark coat shoulder mass at the left edge, back of the head, arm to the pen
  ctx.save();
  ctx.strokeStyle = COAT; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 92;
  ctx.beginPath(); ctx.moveTo(200, 1420); ctx.quadraticCurveTo(hx - 200, hy + 210, hx + 10, hy + 70 + jig); ctx.stroke();
  ctx.fillStyle = '#D8D2C2'; ctx.beginPath(); ctx.ellipse(hx + 26, hy + 56 + jig, 26, 20, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A4030'; ctx.beginPath(); ctx.ellipse(hx + 8, hy + 34 + jig, 30, 22, -0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#1A1A1E'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(hx + 2 + jig, hy + 2); ctx.lineTo(hx + 50, hy - 70 + jig); ctx.stroke();
  // shoulders + back (large, cropped by the frame)
  ctx.save(); ctx.translate(120, 30);
  ctx.fillStyle = COAT; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1180); ctx.quadraticCurveTo(-60, 1060, 160, 1140); ctx.quadraticCurveTo(330, 1230, 380, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(COAT, '#F3C66B', 0.12); ctx.beginPath(); ctx.moveTo(-200, 1140); ctx.quadraticCurveTo(-40, 1070, 150, 1140); ctx.lineTo(140, 1160); ctx.quadraticCurveTo(-40, 1096, -200, 1170); ctx.fill();
  // collar + neck + back of the head (short dark hair, no face)
  ctx.fillStyle = '#E6E0D2'; ctx.beginPath(); ctx.ellipse(-10, 1090, 80, 22, -0.15, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A4030'; ctx.fillRect(-38, 1010, 66, 80);
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(-6, 950, 96, 108, -0.12, 0, TAU); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#F3C66B'; ctx.beginPath(); ctx.ellipse(40, 880, 46, 22, 0.6, Math.PI, 0); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.restore();
  P.vignette(0.5);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 10 ── c1: the sprout in the padlock, then the silent beat (no cues 32.9-33.9)
  const t10 = L(10), tNever = Wd('never', 10), t11 = L(11);
  S('c1-never', t10, { cam: [540, 1150], zoom: 0.035, note: 'saplingScene grow ~0.1: cool dusk, the rusted open padlock in wet grass, a tiny sprout curling up through the shackle, mist bands drifting across (NEVER LEFT); silent beat 32.9-33.9: mist + trembling sprout only' }, (lt, d) => {
    // the sprout curls up to 0.1, then only trembles through the silent beat
    saplingScene(lt, { grow: lerp(0.06, 0.1, eio(clamp(lt / 1.0))), dark: 0.12, tremble: 0.4 + 0.5 * clamp((lt - 1.0) / 0.5), frame: false });
    mist(lt, 1180, 2, 0.16, MIST, 14);
    P.vignette(0.35);
    P.tag('NEVER LEFT', 540, 250, lt, tNever - t10, { bg: DEEP, size: 58 });
    P.grain(); P.border();
  });
  cue(t10 + 0.02, 'swell', { gain: 0.12, dur: 0.85 });

  // 11 ── c2: the village near Naduvattam, a man and a woman walk side by side to a lit doorway
  const t12 = L(12), tNad = Wd('Naduvattam', 11), tMar = Wd('married', 11);
  S('c2-village', t11, { cam: [540, 1150], zoom: 0.035, note: 'golden dusk near Naduvattam side-on: green slope with three small whitewashed tiled-roof houses, lamps lit, blue ridges + mist behind; a faceless grey-blue man and a faceless woman in a maroon saree walk side by side up the earth path toward a lit doorway (NADUVATTAM / MARRIED)' }, (lt, d) => {
    village(lt, eio(clamp(lt / d)));
    P.tag('NADUVATTAM', 540, 250, lt, tNad - t11, { bg: DEEP, size: 54 });
    P.tag('MARRIED', 540, 390, lt, tMar - t11, { bg: MAROON, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t11 + 0.06, 'whoosh', { gain: 0.08 });
  cue(tMar + 0.02, 'bell', { gain: 0.14 });

  // 12 ── c3: 1909, Thurston writes in the blank notebook
  const t13 = L(13), t1909 = Wd('1909', 12), tEd = Wd('Edgar', 12), tRec = Wd('recorded', 12);
  S('c3-thurston', t12, { cam: [600, 1150], zoom: 0.035, note: 'over-the-shoulder close: faceless figure from behind in a dark coat (shoulder + back of head at left), pen moving across a big open BLANK notebook, abstract grey strokes only, oil lamp glow; window top right with the dusk hill village and its lamps (1909 -> RECORDED / EDGAR THURSTON)' }, (lt, d) => {
    const wk = clamp((lt - 0.3) / (d - 0.6)), on = lt > 0.3 && lt < d - 0.3;
    study(lt, eio(wk) * 0.6 + wk * 0.4, on);
    // 1909 shrinks away as RECORDED takes its place (max 2 tags on screen)
    const out = clamp((lt - (tRec - t12) + 0.15) / 0.15);
    if (out < 1) { ctx.save(); ctx.translate(540, 250); ctx.scale(1 - out, 1 - out); ctx.translate(-540, -250); P.tag('1909', 540, 250, lt, t1909 - t12, { bg: RUST, size: 62 }); ctx.restore(); }
    P.tag('RECORDED', 540, 250, lt, tRec - t12, { bg: RUST, size: 62 });
    P.tag('EDGAR THURSTON', 540, 390, lt, tEd - t12, { bg: DEEP, size: 50, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t12 + 0.05, 'whoosh', { gain: 0.08 });
  cue(tEd, 'tock', { gain: 0.1 });
  cue(tRec + 0.02, 'chisel', { gain: 0.08, dur: 0.6 });

  // 13 ── c4: the payoff, the sapling becomes a flowering family tree out of the padlock
  const tMap = L(14) - 0.6, tFam = Wd('family', 13);
  S('c4-tree', t13, { cam: [540, 1000], zoom: 0.04, note: 'saplingScene grow -> 1: the sapling races up out of the rusted padlock into a full flowering cinchona tree, gold light washes in, petals drift, tiny lamp-lit village windows at the edges (FAMILY TREE)' }, (lt, d) => {
    const g = lerp(0.12, 1, eio(clamp((lt - 0.1) / Math.max(0.5, tFam - t13 + 0.2))));
    // tiny lamp-lit village windows on the far slope behind (drawn inside the scene, before the near slope)
    const behind = (t) => villageLamps(t, clamp((lt - 0.5) / 1.2), 0);
    saplingScene(lt + 3, { grow: g, dark: 0, gold: clamp((lt - 0.3) / 1.4), tremble: 0.3, behind, frame: false });
    P.vignette(0.3);
    // drifting pink-white petals
    for (let i = 0; i < 18; i++) {
      const k = (lt * 0.18 + rnd(i)) % 1, x = rnd(i + 7) * W + Math.sin(lt * 1.3 + i) * 30, y = 300 + k * 1100;
      ctx.fillStyle = `rgba(246,214,222,${0.85 * g * Math.sin(k * Math.PI)})`; ctx.beginPath(); ctx.ellipse(x, y, 9, 5, lt + i, 0, TAU); ctx.fill();
    }
    P.tag('FAMILY TREE', 540, 180, lt, tFam - t13, { bg: '#4C7A3D', size: 66 });
    P.grain(); P.border();
  });
  cue(t13 + 0.05, 'swell', { gain: 0.16, dur: 1.4 });
  cue(tFam + 0.02, 'sparkle', { gain: 0.16 });

  // 14 ── c5: continuity 22 / 38, next stop Krishnagiri (no captions)
  const tAsk = L(15) - 0.3;
  S('c5-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, the Nilgiris paints in, 22 / 38, next stop Krishnagiri (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 22, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 15 ── c6: the tree at night, one lamp
  const tLoop = Wd('Tell', 15) - 0.3;
  S('c6-ask', tAsk, { cam: [540, 1000], zoom: 0.03, note: 'saplingScene grow 1, dark: the flowering tree out of the padlock at night, one lamp-lit window glowing warm at the right (WOULD YOU STAY?)' }, (lt) => {
    const a = eo(clamp((lt - 0.1) / 0.35)) * (0.9 + 0.1 * Math.sin(lt * 4));
    saplingScene(lt + 6, { grow: 1, dark: 0.8, tremble: 0.3, behind: (t) => villageLamps(t, 0, a), frame: false });
    P.vignette(0.45);
    P.tag('WOULD YOU STAY?', 540, 180, lt, 0.1, { bg: MAROON, size: 60 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.03, 'whoosh', { gain: 0.08 });

  // 15b ── c7 LOOP: lockScene again, ending exactly on frame 0's state
  // a1 = lockScene(lt, { hit: 0.05 }) with cam [600, 1020], punch 1.06 at frame 0. Here the lock hangs raised, shackle open, and
  // is released like a pendulum: u runs up to 0 and reaches real speed exactly at the end (du/dlt -> 1), and the end scale is
  // 1 + zoom = 1.06, so the cut to frame 0 continues the same swing into the slam at 0.05.
  S('c7-loop', tLoop, { cam: [600, 1020], zoom: 0.06, note: "LOOP: lockScene (a1's frame-0 composition): the door shut in the blue night mist, the padlock hangs raised with its shackle open, then swings down toward the hasp as the film ends; the cut to frame 0 continues the same swing into the slam" }, (lt, d) => {
    const r = d - lt, A = 0.26, u = -A * (1 - Math.exp(-r / A));
    lockScene(u, { hit: 0.05, dark: 0.45 * (1 - eo(clamp(lt / 0.6))) });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(tLoop + 0.03, 'whoosh', { gain: 0.1 });
  cue(T.dur - 0.3, 'whoosh', { gain: 0.14 });
}
