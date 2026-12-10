// Part B: lines 5-9 (L(5) .. L(10)).  AAZHI 38 #21 Coimbatore (G. D. Naidu, the 1952 tiny car, the licence that never came).
// b1-reveal  bright 1952 morning, red-brick workshop under blue-green ghats: the big sliding door rolls open and the tiny
//            cream-yellow roadster rolls out of the dark into the sun; a small faceless crowd leans in (1952 / TWO-SEAT CAR).
// b2-price   side view, the car parked on a gold road between dry gold fields; a cream price ticket swings on a string from
//            its headlamp (REPORTS, then RS 2,000? on the ticket). Slow push.
// b3-office  cold grey-green government office: ceiling fan turning, a wall clock with no numerals ticking, a long dark desk
//            with tall stacks of blank files, a small faceless man in white waits alone on a bench (ONE THING).
// b4-stamp   stampScene: the blank form slides onto the desk; on 'licence' the rubber stamp rises off the crimson pad and hovers
//            over the empty dashed box (LICENCE). SILENT BEAT 29.94-30.94: only the hovering stamp trembles, no cues, no tags.
// b5-refused stampScene: the stamp is pulled up out of frame, the dashed box stays EMPTY, the form slides back across the desk
//            toward camera (HIS SON SAID, then REFUSED in crimson on 'refused').
//
// export stampScene(lt, o = {})  full-frame scene (call it as the whole draw of a shot; it ends with vignette + grain + border
//   unless o.frame === false). A dark wooden rubber stamp with a crimson rubber face, held by a grey-green office sleeve, over a
//   cream form (abstract grey lines, ONE empty dashed box) on a dark desk, office wall at the top, crimson ink pad at the right.
//   Options (all optional):
//     o.rise    0..1  stamp path: 0 = resting on the ink pad, 1 = hovering over the empty box            (default 1)
//     o.lift    0..1  stamp + sleeve pulled straight up and out of the top of the frame (refused)        (default 0)
//     o.tremble 0..1  hover tremble amplitude                                                           (default 0.5)
//     o.form    0..1  the form slid in from the bottom (0 = off frame, 1 = in place on the desk)         (default 1)
//     o.slide   0..1  the form slides back across the desk toward camera (bigger, lower)                 (default 0)
//     o.dark    0..1  night: everything dark except a single shaft of light on the empty box             (default 0)
//     o.fan     0..1  strength of the turning ceiling-fan shadow sweeping the desk                       (default 1)
//     o.arm     bool  draw the sleeve/hand holding the stamp                                             (default true)
//     o.stamp   bool  draw the stamp at all                                                              (default true)
//     o.boxCol  hex   colour of the dashed box outline                                                   (default ink grey)
//     o.behind  fn(lt) called after the wall is painted, before the desk (e.g. a tiny covered car far back in the gloom)
//     o.frame   bool  finish with vignette + grain + border                                              (default true)
//   Screen anchors: the empty box centre is at about (540, 1040) when o.slide = 0 (exported as STAMP_BOX).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { drawCar } from './shots_a.js';

// ---------- episode colour code ----------
const GHAT = '#4F7C7A', GHAT_FAR = '#7FA3A0', BRICK = '#A4472F', COT = '#F4F0E6', GOLD = '#D9B15E';
const LEMON = '#F6E7A8', SKYB = '#9CC7D9';
const WALLW = '#3B2A1E', WOOD = '#7A5233', STEEL = '#9AA5AD', LAMP = '#F3D27A';
const NAIDU = '#EEE8DA', SKIN = '#3A2A22';
const OFFICE = '#5C6B63', DESK = '#3A2E28', PAPER = '#F1E9D6', INK = '#B3202F', TEAL = '#2A9D8F';
const STAMPW = '#4A2E1E', STAMPW2 = '#6B4630', SLEEVE = '#4C5A53', LINEG = '#B9B3A6', SHD = '#141012';
export const STAMP_BOX = [540, 1040];

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function motes(lt, n = 24, seed = 5, a = 0.5, y0 = 200, h = 1200) {
  for (let i = 0; i < n; i++) {
    const x = (rnd(i + seed) * W + lt * (10 + rnd(i * 3) * 18)) % W, y = y0 + rnd(i * 2.2 + seed) * h + Math.sin(lt * 0.9 + i) * 18;
    ctx.fillStyle = `rgba(246,236,210,${a * (0.4 + 0.6 * rnd(i * 5))})`; ctx.fillRect(x, y, 5, 5);
  }
}
function puff(x, y, lt, t0, o = {}) { // soft dust / exhaust puffs drifting from (x, y)
  const dur = o.dur || 1.2, k = (lt - t0) / dur; if (lt < t0 || k >= 1) return;
  ctx.save();
  for (let i = 0; i < (o.n || 6); i++) {
    const a = (o.dir ?? Math.PI) + (rnd(i + t0 * 3) - 0.5) * 1.4, dd = (o.r || 140) * eo(k) * (0.5 + 0.7 * rnd(i * 3 + t0));
    ctx.globalAlpha = (1 - k) * (o.a ?? 0.6);
    disc(x + Math.cos(a) * dd, y + Math.sin(a) * dd * 0.5 - k * 40, (22 + rnd(i * 5) * 26) * (0.6 + k) * (o.s ?? 1), o.col || '#E8D7AE');
  }
  ctx.restore();
}
// faceless person leaning toward lean (radians, + = right) about the feet
function leaner(x, y, s, lean, col, lt, i) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean); P.person(0, 0, s, { col, pose: i % 3 === 1 ? 'point' : 'stand', t: lt + i, flip: lean < 0 }); ctx.restore();
}
// faceless man seated on a bench, seen from the side (y = floor), facing right
function seated(x, y, s, col, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const tap = Math.max(0, Math.sin(lt * 6)) * 6; // a foot that taps, waiting
  ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-10, -150); ctx.lineTo(80, -150); ctx.lineTo(86, -tap); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, -142); ctx.lineTo(70, -140); ctx.lineTo(70, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -150); ctx.lineTo(-30, -276); ctx.quadraticCurveTo(4, -294, 34, -272); ctx.lineTo(34, -150); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(22, -258); ctx.lineTo(50, -190); ctx.lineTo(80, -168); ctx.stroke();
  disc(86, -166, 14, SKIN); // hands resting on the knee
  disc(4, -322 + Math.sin(lt * 1.3) * 2, 36, col); // head (faceless)
  ctx.restore();
}
// the rubber stamp, side silhouette; origin = centre of the rubber face (bottom); s = scale
function stamp(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(-118, -14, 236, 22, 6, INK); rrect(-118, -4, 236, 12, 4, P.mix(INK, '#000', 0.35)); // crimson rubber face
  rrect(-124, -84, 248, 72, 12, STAMPW); rrect(-124, -84, 248, 20, 10, STAMPW2);      // wooden block
  poly([[-34, -84], [-26, -170], [26, -170], [34, -84]], STAMPW);                       // neck
  oval(0, -202, 62, 46, STAMPW); oval(-14, -214, 34, 18, STAMPW2);                      // knob + highlight
  ctx.restore();
}
function inkPad(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(8, 14, 150, 40, 'rgba(0,0,0,0.35)');
  rrect(-140, -40, 280, 70, 14, '#2B2B30'); rrect(-128, -36, 256, 46, 10, INK); rrect(-128, -36, 256, 14, 8, P.mix(INK, '#fff', 0.15));
  ctx.restore();
}
// the blank licence form in desk plane (local coords, centre origin): cream paper, abstract grey lines, ONE empty dashed box
function form(boxCol) {
  oval(16, 22, 330, 440, 'rgba(0,0,0,0)');
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-300 + 18, -420 + 20, 600, 840); ctx.restore();
  ctx.fillStyle = PAPER; ctx.fillRect(-300, -420, 600, 840);
  ctx.fillStyle = P.mix(PAPER, '#C8B994', 0.35); ctx.fillRect(-300, -420, 600, 16);
  // abstract grey 'text' strokes (no letters)
  for (let i = 0; i < 9; i++) {
    const y = -360 + i * 52, w = 380 + rnd(i * 3.1) * 140 - (i === 0 ? 220 : 0);
    rrect(-250, y, i === 0 ? 240 : w, i === 0 ? 22 : 12, 6, i === 0 ? '#8F887B' : LINEG);
  }
  for (let i = 0; i < 3; i++) rrect(-250, 150 + i * 46, 200 + rnd(i * 7) * 80, 12, 6, LINEG);
  // the one empty dashed box (where a stamp would go)
  ctx.save(); ctx.strokeStyle = boxCol; ctx.lineWidth = 7; ctx.setLineDash([22, 14]); ctx.lineDashOffset = 0;
  ctx.strokeRect(20, 110, 230, 230); ctx.setLineDash([]); ctx.restore();
}
// rough wooden desk planks (screen space), with fan-shadow sweep
function desk(y0, lt, fan) {
  ctx.fillStyle = DESK; ctx.fillRect(-300, y0, W + 600, H - y0 + 300);
  for (let i = 0; i < 9; i++) { const y = y0 + 40 + i * i * 22; ctx.fillStyle = P.mix(DESK, '#000', 0.25); ctx.fillRect(-300, y, W + 600, 4 + i); }
  for (let i = 0; i < 14; i++) oval(rnd(i * 4.4) * W, y0 + 60 + rnd(i * 2.7) * (H - y0), 120 + rnd(i) * 160, 8 + rnd(i * 3) * 8, P.mix(DESK, '#6A5444', 0.25));
  if (fan > 0) { // ceiling fan shadow turning slowly across the desk
    ctx.save(); ctx.globalAlpha = 0.16 * fan; ctx.translate(560, 980); ctx.scale(1, 0.5); ctx.rotate(lt * 2.2);
    for (let k = 0; k < 3; k++) { ctx.rotate(TAU / 3); poly([[40, -40], [900, -150], [900, 150], [40, 40]], '#000'); }
    ctx.restore();
  }
}

// ================= exported: the waiting stamp over the empty box =================
export function stampScene(lt, o = {}) {
  const rise = clamp(o.rise ?? 1), lift = clamp(o.lift ?? 0), trem = o.tremble ?? 0.5, dark = clamp(o.dark ?? 0);
  const formIn = eo(clamp(o.form ?? 1)), slide = eio(clamp(o.slide ?? 0));
  // office wall + far desk edge
  P.bg(lt, { bands: [P.mix(OFFICE, '#000', 0.15), OFFICE, P.mix(OFFICE, '#9DB0A5', 0.25)], sun: null, horizon: 430 });
  ctx.fillStyle = P.mix(OFFICE, '#000', 0.3); ctx.fillRect(-300, 380, W + 600, 30); // skirting
  // a tall window light on the wall
  ctx.save(); ctx.globalAlpha = 0.18 * (1 - dark); poly([[700, 120], [860, 120], [980, 400], [760, 400]], '#DDEBE3'); ctx.restore();
  if (o.behind) o.behind(lt);
  desk(410, lt, (o.fan ?? 1) * (1 - dark));
  ctx.fillStyle = P.mix(DESK, '#8A7360', 0.3); ctx.fillRect(-300, 410, W + 600, 10); // desk far edge highlight
  // a stack of blank files at the far left of the desk
  for (let i = 0; i < 7; i++) rrect(60 + (i % 2) * 8, 380 - i * 26, 220, 30, 4, i % 2 ? '#C9B98F' : '#B7A57A');
  for (let i = 0; i < 7; i++) rrect(150, 386 - i * 26, 10, 18, 2, INK);
  // the form, in the desk plane (foreshortened)
  const [bx, by] = STAMP_BOX;
  const fy = lerp(H + 700, 0, formIn) + slide * 300, fsc = 1 + slide * 0.22;
  ctx.save(); ctx.translate(bx + slide * 30, by + fy); ctx.scale(fsc, fsc * 0.62); ctx.rotate(-0.04 + slide * 0.08); ctx.translate(-135, -225);
  form(o.boxCol || '#6E6A62');
  ctx.restore();
  // ink pad at the right
  inkPad(880, 1320, 0.8);
  // the stamp: from the pad (rise 0) to hovering over the box (rise 1); lift pulls it up and away
  if (o.stamp !== false) {
    const r = eio(rise), arc = Math.sin(rise * Math.PI) * 220;
    const alt = lerp(0, 125, r) + Math.sin(lt * 1.6) * 8 * r;
    let sx = lerp(880, bx, r), sy = lerp(1300, by - alt, r) - arc;
    const jit = trem * r * (1 - lift);
    sx += (Math.sin(lt * 37) * 3 + Math.sin(lt * 23) * 2) * jit; sy += Math.cos(lt * 29) * 2.5 * jit;
    const lifted = eio(lift); sy -= lifted * 1500; sx += lifted * 120;
    const srot = Math.sin(lt * 31) * 0.012 * jit + lifted * 0.18;
    // its shadow on the paper/desk (smaller + softer the higher it is)
    const sh = clamp(1 - (by - sy) / 900);
    if (sh > 0) { ctx.save(); ctx.globalAlpha = 0.45 * sh * (1 - dark * 0.6); oval(lerp(880, bx, r) + 30 * r, lerp(1310, by + 10, r), 120 * (0.6 + 0.4 * sh), 34 * (0.6 + 0.4 * sh), SHD); ctx.restore(); }
    const ssc = 1.05 + r * 0.12;
    if (o.arm !== false) { // grey-green sleeve from the top right, dark hand on the knob
      const hx = sx + 10, hy = sy - 214 * ssc;
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = SLEEVE; ctx.lineWidth = 130;
      ctx.beginPath(); ctx.moveTo(1240, hy - 640); ctx.quadraticCurveTo(hx + 300, hy - 300, hx + 50, hy - 70); ctx.stroke();
      ctx.strokeStyle = P.mix(SLEEVE, '#000', 0.3); ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(hx + 120, hy - 150); ctx.lineTo(hx + 40, hy - 60); ctx.stroke();
      ctx.restore();
    }
    stamp(sx, sy, ssc, srot);
    if (o.arm !== false) { const hx = sx + 10, hy = sy - 214 * ssc; oval(hx + 10, hy - 12, 78, 46, SKIN, -0.3); for (let i = 0; i < 4; i++) oval(hx - 48 + i * 30, hy + 22, 17, 30, SKIN); }
  }
  if (dark > 0) {
    const g = ctx.createRadialGradient(bx, by, 60, bx, by, 620);
    g.addColorStop(0, 'rgba(8,10,14,0)'); g.addColorStop(0.45, `rgba(8,10,14,${0.55 * dark})`); g.addColorStop(1, `rgba(8,10,14,${0.93 * dark})`);
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.globalAlpha = 0.14 * dark; poly([[440, -100], [640, -100], [bx + 190, by + 90], [bx - 190, by + 90]], '#F6ECD2'); ctx.restore();
    motes(lt, 16, 11, 0.35 * dark, 200, 900);
  }
  if (o.frame !== false) { P.vignette(0.35); P.grain(); P.border(); }
}

// ---------- b1: the workshop facade ----------
function workshop(lt, door) {
  // building body
  ctx.fillStyle = BRICK; ctx.fillRect(110, 560, 860, 640);
  for (let r = 0; r < 20; r++) { // brick courses
    const y = 580 + r * 31; ctx.fillStyle = P.mix(BRICK, '#5E2414', 0.25); ctx.fillRect(110, y, 860, 4);
    for (let c = 0; c < 15; c++) ctx.fillRect(110 + c * 62 + (r % 2) * 31, y, 4, 31);
  }
  poly([[80, 570], [540, 400], [1000, 570]], P.mix(BRICK, '#3B1A10', 0.45)); // gable roof (dark tiles)
  poly([[150, 560], [540, 430], [930, 560]], P.mix(BRICK, '#3B1A10', 0.25));
  disc(540, 500, 34, LEMON); disc(540, 500, 22, P.mix(BRICK, '#3B1A10', 0.5)); // round vent
  // chimney + soft smoke
  ctx.fillStyle = P.mix(BRICK, '#5E2414', 0.1); ctx.fillRect(820, 300, 70, 220); ctx.fillStyle = P.mix(BRICK, '#3B1A10', 0.4); ctx.fillRect(810, 290, 90, 24);
  for (let i = 0; i < 5; i++) { const k = ((lt * 0.25 + i / 5) % 1); ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); disc(855 + k * 160 + Math.sin(i) * 20, 270 - k * 220, 30 + k * 60, COT); ctx.restore(); }
  // door opening: dark warm interior with a lamp
  ctx.fillStyle = '#1F1510'; ctx.fillRect(290, 760, 500, 440);
  glow(540, 820, 260, '243,210,122', 0.35 * door); disc(540, 790, 12, LAMP);
  ctx.fillStyle = P.mix(WALLW, '#000', 0.2); ctx.fillRect(290, 1130, 500, 70);
  // the sliding door panel (plank wood on a steel rail), slides right
  ctx.fillStyle = STEEL; ctx.fillRect(270, 740, 900, 14);
  const dx = 290 + door * 520;
  ctx.save(); ctx.beginPath(); ctx.rect(110, 700, 2000, 600); ctx.clip();
  rrect(dx, 754, 500, 446, 4, WOOD);
  for (let i = 1; i < 6; i++) { ctx.fillStyle = P.mix(WOOD, '#000', 0.25); ctx.fillRect(dx + i * 83, 754, 5, 446); }
  ctx.strokeStyle = P.mix(WOOD, '#000', 0.35); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(dx + 20, 780); ctx.lineTo(dx + 480, 1180); ctx.moveTo(dx + 480, 780); ctx.lineTo(dx + 20, 1180); ctx.stroke();
  disc(dx + 40, 760, 14, '#2E2E33'); disc(dx + 460, 760, 14, '#2E2E33');
  ctx.restore();
  // side windows
  for (const x of [170, 850]) { rrect(x, 800, 70, 120, 6, '#2A201A'); ctx.fillStyle = BRICK; ctx.fillRect(x + 32, 800, 6, 120); }
}

export function buildB(add, cue) {
  const b1 = L(5), b2 = L(6) - 0.1, b3 = L(7) - 0.15, b4 = L(8) - 0.15, b5 = 30.9; // b5 cut sits at the end of the SILENT BEAT

  // ================= b1: the door slides open, the tiny car rolls out =================
  const tY = Wd('1952', 5) - b1, tR = Wd('rolled', 5) - b1, tT = Wd('tiny', 5) - b1;
  cue(b1 + 0.15, 'slide', { gain: 0.22, dur: 0.9 });
  cue(b1 + tR - 0.1, 'rumble', { gain: 0.28, dur: 1.4 });
  cue(b1 + tR + 0.5, 'swell', { gain: 0.32, dur: 1.2 });
  cue(b1 + tT + 0.02, 'pop', { gain: 0.18 });
  add({ id: 'b1-reveal', at: b1, cam: [540, 1150], zoom: 0.035, note: 'bright 1952 morning, lemon-to-blue sky over blue-green ghats; red-brick workshop with a big plank sliding door: the door rolls open and the tiny cream-yellow roadster (teal stripe) rolls out of the dark lamp-lit interior into the sun toward camera; small faceless crowd at both sides leans in (1952 / TWO-SEAT CAR)', draw: (lt, d) => {
    P.bg(lt, { bands: [SKYB, P.mix(SKYB, LEMON, 0.35), P.mix(SKYB, LEMON, 0.7), LEMON], sun: [230, 330, 96], sunCol: '#FFF4C8', horizon: 760 });
    P.hills(640, GHAT_FAR, 2.3, 80); P.hills(720, GHAT, 4.1, 60);
    ctx.fillStyle = GOLD; ctx.fillRect(-300, 1150, W + 600, H);
    workshop(lt, eio(clamp((lt - 0.15) / 1.2)));
    // yard: packed earth apron in front of the door
    poly([[290, 1200], [790, 1200], [1100, 1700], [-20, 1700]], P.mix(GOLD, '#A88450', 0.35));
    // the car rolls out of the dark, toward camera
    const k = eio(clamp((lt - (tR - 0.15)) / 1.6)), cs = lerp(0.5, 1.0, k), cy = lerp(1185, 1420, k);
    const bob = k > 0 && k < 1 ? Math.sin(lt * 22) * 3 : Math.sin(lt * 9) * 1.2;
    if (k < 0.25) { ctx.save(); ctx.beginPath(); ctx.rect(290, 700, 500, 500 + k * 2000); ctx.clip(); }
    drawCar(540, cy + bob, cs, lt, { view: 'front', wheels: k > 0 && k < 1 ? 1 : 0, driver: true });
    if (k < 0.25) ctx.restore();
    // sun catching the bonnet as it clears the door
    glow(540, cy - 200 * cs, 260 * cs, '255,244,200', 0.25 * clamp((k - 0.4) * 3) * (0.7 + 0.3 * Math.sin(lt * 3)));
    puff(400, cy - 10, lt, tR + 0.3, { r: 170, n: 7, dir: Math.PI, a: 0.5 }); puff(680, cy - 10, lt, tR + 0.35, { r: 170, n: 7, dir: 0, a: 0.5 });
    // the faceless crowd leans in once the car is out
    const lean = 0.16 * eio(clamp((lt - tR - 0.6) / 0.8)) * (1 + 0.15 * Math.sin(lt * 2));
    const CR = [[100, 1500, 1.0, NAIDU], [230, 1430, 0.82, '#D9B15E'], [330, 1370, 0.68, COT], [980, 1500, 1.0, '#C8743A'], [860, 1430, 0.82, COT], [760, 1370, 0.68, '#7FA3A0']];
    CR.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, s, c], i) => leaner(x, y, s, (x < 540 ? 1 : -1) * lean * (0.7 + 0.3 * s), c, lt, i));
    motes(lt, 18, 3, 0.4, 900, 500);
    P.tag('1952', 540, 220, lt, tY, { bg: TEAL, size: 72 });
    P.tag('TWO-SEAT CAR', 540, 340, lt, tT, { bg: BRICK, size: 54, rot: 0.03 });
    P.vignette(0.25); P.grain(); P.border();
  } });

  // ================= b2: parked side view, price ticket swinging from the headlamp =================
  const tTwo = Wd('two', 6) - b2;
  cue(b2 + 0.05, 'whoosh', { gain: 0.12 });
  cue(b2 + tTwo, 'pop', { gain: 0.22 }); cue(b2 + tTwo + 0.4, 'sparkle', { gain: 0.14 });
  add({ id: 'b2-price', at: b2, cam: [470, 1050], zoom: 0.04, note: 'side view: the car parked on a gold road between dry gold fields, blue-green ghats and a far red-brick mill chimney behind; a cream price ticket on a string swings from its headlamp (REPORTS, then RS 2,000? on the ticket); slow push', draw: (lt, d) => {
    P.bg(lt, { bands: [SKYB, P.mix(SKYB, LEMON, 0.5), LEMON], sun: [840, 420, 120], sunCol: '#FFF4C8', horizon: 860 });
    P.hills(760, GHAT_FAR, 7.3, 90); P.hills(830, GHAT, 5.2, 50);
    ctx.fillStyle = BRICK; ctx.fillRect(180, 720, 34, 140); ctx.fillRect(250, 760, 26, 100); // far mill chimneys
    for (let i = 0; i < 4; i++) { const k = (lt * 0.2 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.45 * (1 - k); disc(197 + k * 120, 700 - k * 150, 18 + k * 40, COT); ctx.restore(); }
    ctx.fillStyle = GOLD; ctx.fillRect(-300, 860, W + 600, H);
    for (let i = 0; i < 40; i++) { const x = rnd(i * 1.3) * W, y = 880 + rnd(i * 2.1) * 260; ctx.fillStyle = P.mix(GOLD, '#8A6A2E', 0.3); ctx.fillRect(x, y, 4, 18 + rnd(i) * 14); } // stubble
    ctx.fillStyle = P.mix(GOLD, '#B08A50', 0.45); ctx.fillRect(-300, 1180, W + 600, 300); // the road
    ctx.fillStyle = P.mix(GOLD, '#F4E3B0', 0.4); for (let i = 0; i < 8; i++) ctx.fillRect(-80 + i * 170, 1320, 90, 8);
    ctx.fillStyle = P.mix(GOLD, '#8A6A2E', 0.2); ctx.fillRect(-300, 1480, W + 600, 600);
    const CX = 470, CY = 1350, CS = 1.15;
    drawCar(CX, CY, CS, lt, { view: 'side', wheels: 0 });
    // the price ticket hanging on a string from the front headlamp (front = right)
    const [hx, hy] = HEADLAMP(CX, CY, CS);
    const sw = Math.sin(lt * 2.6) * 0.22 * Math.exp(-lt * 0.25) + Math.sin(lt * 1.1) * 0.05 + 0.08;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-sw);
    ctx.strokeStyle = '#5A4A3A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 150); ctx.stroke();
    // cream ticket blank first, the price written on it on 'two'
    const k = clamp((lt - tTwo) / 0.01);
    rrect(-120 + 8, 150 + 10, 240, 120, 12, 'rgba(0,0,0,0.3)'); rrect(-120, 150, 240, 120, 12, PAPER); disc(0, 172, 10, '#5A4A3A');
    if (k > 0) P.tag('RS 2,000?', 0, 222, lt, tTwo, { bg: INK, size: 50, rot: 0.0 });
    ctx.restore();
    P.tag('REPORTS', 300, 300, lt, 0.3, { bg: TEAL, size: 60 });
    P.vignette(0.25); P.grain(); P.border();
  } });

  // ================= b3: the office, he waits =================
  const tO = Wd('one', 7) - b3;
  cue(b3 + 0.05, 'slide', { gain: 0.12 });
  for (let i = 0; i < 4; i++) cue(b3 + 0.4 + i * 0.6, 'tock', { gain: 0.12 });
  cue(b3 + tO, 'bell', { gain: 0.16 });
  add({ id: 'b3-office', at: b3, cam: [540, 1000], zoom: 0.03, note: 'cold grey-green government office: a ceiling fan turning, a numeral-less wall clock ticking, a long dark desk with tall stacks of blank files and an empty chair; a small faceless man in white waits alone on a wooden bench in front of it (ONE THING)', draw: (lt, d) => {
    P.bg(lt, { bands: [P.mix(OFFICE, '#000', 0.2), OFFICE, P.mix(OFFICE, '#9DB0A5', 0.2)], sun: null, horizon: 1150 });
    // tall window light shaft
    ctx.save(); ctx.globalAlpha = 0.2; poly([[120, 260], [300, 260], [700, 1450], [380, 1450]], '#DDEBE3'); ctx.restore();
    rrect(120, 260, 180, 330, 6, P.mix(OFFICE, '#DDEBE3', 0.45)); ctx.fillStyle = OFFICE; ctx.fillRect(205, 260, 10, 330); ctx.fillRect(120, 420, 180, 10);
    // the floor
    ctx.fillStyle = P.mix(OFFICE, '#2A2E2B', 0.55); ctx.fillRect(-300, 1150, W + 600, H);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = P.mix(OFFICE, '#000', 0.45); ctx.fillRect(-300, 1180 + i * i * 14, W + 600, 3); }
    // wall clock, no numerals, ticking second hand
    const cx = 560, cy = 470; disc(cx, cy, 86, '#2E2A26'); disc(cx, cy, 72, PAPER);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = '#6E6A62'; ctx.fillRect(cx + Math.cos(a) * 58 - 3, cy + Math.sin(a) * 58 - 3, 6, 6); }
    const tick = Math.floor((lt + b3) / 0.6);
    ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round';
    ctx.strokeStyle = SHD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-1.2) * 40, Math.sin(-1.2) * 40); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(0.6) * 56, Math.sin(0.6) * 56); ctx.stroke();
    const sa = tick * TAU / 60 - Math.PI / 2; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sa) * 62, Math.sin(sa) * 62); ctx.stroke();
    ctx.restore(); disc(cx, cy, 6, SHD);
    // ceiling fan (side-ish view, blades turning)
    ctx.fillStyle = '#2E2A26'; ctx.fillRect(536, 110, 8, 110); oval(540, 225, 40, 18, '#2E2A26');
    for (let i = 0; i < 3; i++) { const a = lt * 7 + i * TAU / 3, c = Math.cos(a); oval(540 + c * 170, 228 + Math.sin(a) * 10, Math.abs(c) * 160 + 14, 10, P.mix('#2E2A26', OFFICE, 0.2)); }
    // long dark desk with tall stacks of blank files, an empty chair behind
    rrect(640, 700, 140, 200, 10, P.mix(DESK, OFFICE, 0.3)); // chair back
    ctx.fillStyle = DESK; ctx.fillRect(330, 860, 760, 60); ctx.fillRect(360, 920, 700, 240);
    ctx.fillStyle = P.mix(DESK, '#000', 0.3); ctx.fillRect(360, 920, 700, 20);
    for (let s = 0; s < 3; s++) {
      const bx = 400 + s * 230, n = 9 + s * 3;
      for (let i = 0; i < n; i++) {
        const sway = Math.sin(lt * 1.2 + s) * i * 0.25;
        rrect(bx + (rnd(i + s * 9) - 0.5) * 14 + sway, 860 - (i + 1) * 30, 170, 30, 3, i % 2 ? '#C9B98F' : '#B7A57A');
        rrect(bx + 80 + sway, 864 - (i + 1) * 30, 10, 20, 2, i % 3 ? '#8F887B' : INK);
      }
    }
    // the bench + the waiting man in white
    ctx.fillStyle = WOOD; ctx.fillRect(110, 1330, 380, 26); ctx.fillRect(130, 1356, 18, 110); ctx.fillRect(450, 1356, 18, 110);
    ctx.fillStyle = P.mix(WOOD, '#000', 0.3); ctx.fillRect(110, 1250, 18, 106); ctx.fillRect(110, 1240, 380, 16);
    oval(300, 1470, 220, 24, 'rgba(0,0,0,0.25)');
    seated(250, 1470, 0.88, NAIDU, lt);
    motes(lt, 22, 7, 0.4, 300, 1100);
    P.tag('ONE THING', 720, 1330, lt, tO, { bg: INK, size: 64, rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  } });

  // ================= b4: the form, the stamp rises and waits (SILENT BEAT) =================
  const tG = Wd('government', 8) - b4, tLic = Wd('licence', 8) - b4;
  cue(b4 + 0.05, 'slide', { gain: 0.18, dur: 0.6 });
  cue(b4 + tG, 'thud', { gain: 0.18 });
  cue(b4 + tLic, 'whoosh', { gain: 0.14 });
  // NOTHING between 29.94 and 30.94 (silent beat)
  add({ id: 'b4-stamp', at: b4, cam: STAMP_BOX, zoom: 0.04, note: 'stampScene: the blank cream form (grey strokes, ONE empty dashed box) slides onto the dark office desk; on licence the dark wooden rubber stamp rises off the crimson ink pad and hovers over the empty box (LICENCE); SILENT BEAT 29.94-30.94: the stamp only trembles, no cues, no new tags', draw: (lt, d) => {
    stampScene(lt, { form: clamp(lt / 0.55), rise: clamp((lt - tLic + 0.1) / 0.8), tremble: 0.4 + 0.6 * clamp((lt + b4 - 29.94) / 0.4) });
    P.tag('LICENCE', 540, 250, lt, tLic, { bg: '#22355E', size: 76 });
  } });

  // ================= b5: refused, the stamp is pulled away, the box stays empty =================
  const tRef = Wd('refused', 9) - b5;
  cue(b5 + 0.08, 'whoosh', { gain: 0.16 });
  cue(b5 + 0.75, 'slide', { gain: 0.2, dur: 0.8 });
  cue(b5 + tRef, 'thud', { gain: 0.4 });
  add({ id: 'b5-refused', at: b5, cam: [540, 1100], zoom: 0.035, note: 'stampScene: the stamp and sleeve are pulled up out of frame, the dashed box stays EMPTY, the blank form slides back across the desk toward camera (HIS SON SAID, REFUSED in crimson on refused)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tRef, 10, 0.35);
    ctx.save(); ctx.translate(sx, sy);
    stampScene(lt, { lift: clamp((lt - 0.05) / 0.7), slide: clamp((lt - 0.75) / 1.1), tremble: 0.6, frame: false,
      boxCol: P.mix('#6E6A62', INK, clamp((lt - tRef) / 0.3)) });
    ctx.restore();
    P.tag('HIS SON SAID', 540, 250, lt, 0.2, { bg: '#22355E', size: 56 });
    P.tag('REFUSED', 540, 390, lt, tRef, { bg: INK, size: 92, rot: -0.06 });
    P.vignette(0.35); P.grain(); P.border();
  } });
}

// where the side-view headlamp sits for drawCar(x, y, s, lt, {view:'side'}) (front = right)
function HEADLAMP(x, y, s) { return [x + 236 * s, y - 150 * s]; }
