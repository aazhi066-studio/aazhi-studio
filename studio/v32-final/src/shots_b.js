// Part B: lines 4-6 (L(4) .. L(7)): the mango falls, floats downstream, the girl eats it; the order; the refused offer.
import * as R from './riso.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { rgba } from './art.js';
import { L, Wd } from './core/timing.js';
const { INK } = R;

// where a figure's raised hand ends up (mirrors riso.figure's arm math, ignoring walk bob)
function handPos(x, y, s, arm, dir = 1, girl = false) {
  const k = s * (girl ? 0.74 : 1), aa = lerp(0.25, -2.3, arm);
  return [x + dir * k * (30 - Math.sin(aa) * 130), y + k * (-300 + Math.cos(aa) * 130)];
}
// expanding ripple rings on water
function ripples(x, y, lt, t0, n = 3, col = 'rgba(255,250,235,0.85)') {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = col; ctx.lineWidth = 6;
  for (let i = 0; i < n; i++) {
    const k = (lt - t0 - i * 0.22); if (k < 0 || k > 1.4) continue; const r = 40 + k * 260;
    ctx.globalAlpha = clamp(1 - k / 1.4); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.28, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
// splash droplets thrown up from (x,y)
function splash(x, y, lt, t0, s = 1) {
  const k = lt - t0; if (k < 0 || k > 0.9) return;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.blue;
  for (let i = 0; i < 14; i++) {
    const vx = (rnd(i + 3) - 0.5) * 700 * s, vy = -(380 + rnd(i + 7) * 520) * s, px = x + vx * k, py = y + vy * k + 1400 * k * k * s;
    if (py > y + 20) continue; if (Math.abs(px - x) < 70 && py > y - 110) continue; ctx.beginPath(); ctx.arc(px, py, (8 + rnd(i) * 12) * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// bubbles rising
function bubbles(x, y, lt, n = 6, s = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,250,235,0.8)'; ctx.lineWidth = 4;
  for (let i = 0; i < n; i++) { const k = (lt * 0.9 + rnd(i)) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x + (rnd(i + 2) - 0.5) * 120 * s + Math.sin(lt * 4 + i) * 8, y - k * 120 * s, (6 + rnd(i + 5) * 10) * s, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
// reeds on a bank
function reeds(x0, x1, y, lt, col = INK.black, h = 120, n = 14, scroll = 0) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 7;
  const span = x1 - x0;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((((i / n) * span + rnd(i) * 40 - scroll) % span) + span) % span, hh = h * (0.6 + rnd(i + 4) * 0.6), sw = Math.sin(lt * 2 + i) * 12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.3, y - hh * 0.6, x + sw, y - hh); ctx.stroke();
  }
  ctx.restore();
}
// a hanging pan for the scale: strings + dish at (x,y) = beam end
function pan(x, y, s = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = INK.black; ctx.fillStyle = INK.black; ctx.lineWidth = 5 * s;
  const dy = 170 * s, w = 130 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - w, y + dy); ctx.moveTo(x, y); ctx.lineTo(x + w, y + dy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w - 10 * s, y + dy); ctx.lineTo(x + w + 10 * s, y + dy); ctx.quadraticCurveTo(x, y + dy + 70 * s, x - w - 10 * s, y + dy); ctx.fill();
  ctx.restore(); return y + dy;
}
function sparkle(x, y, r, lt, t0) {
  const k = lt - t0; if (k < 0 || k > 0.8) return; const a = Math.sin(clamp(k / 0.8) * Math.PI), rr = r * (0.5 + a * 0.7);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(k * 2);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU, q = i % 2 ? rr * 0.22 : rr; i ? ctx.lineTo(Math.cos(ang) * q, Math.sin(ang) * q) : ctx.moveTo(q, 0); } ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK.orange; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
}
const flipMango = (x, y, s, o) => { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); R.mango(0, 0, s, o); ctx.restore(); };

export function buildB(add, cue) {
  const t4 = L(4), tStream = Wd('stream', 4), tGirl = Wd('girl', 4) - 0.18, tPick = Wd('picked', 4) - 0.2, tAte = Wd('ate', 4) - 0.25;
  const t5 = L(5), tDeath = Wd('death', 5) - 0.08, tBank = tDeath + 0.6, t6 = L(6);
  const tOffer = Wd('says', 6) + 0.1, tEle = Wd('eighty', 6) - 0.05, tDoll = Wd('and', 6), tRef = Wd('refused', 6) - 0.22, t7 = L(7);

  // ── B1 the fall: big tree crown top-left, one mango drops into the stream (camera tilts down with it)
  const fallAt = Wd('fell', 4) - t4 - 0.05, hitAt = fallAt + 0.5;
  add({ id: 'b1-fall', at: t4, cam: [600, 1100], zoom: 0.08, note: 'one mango drops from the sacred tree into the stream', draw: (lt, d) => {
    R.paper(lt);
    const tilt = -eio(seg(lt, 0, d)) * 170; ctx.save(); ctx.translate(0, tilt);
    R.htRect(0, 120, W, 900, INK.yellow, 0.35 * R.bloom(lt, 0, 0.4), { cell: 22 });
    R.sun(860, 330, 120, INK.yellow);
    R.plate(INK.teal, R.reg(lt, 0, 0.6), () => R.tree(330, 1150, 1.25, { lt, fruit: 4 }));
    R.stream(lt, { y: 1260, h: 900, flow: 1.2 });
    reeds(-20, 1100, 1270, lt, INK.black, 110, 18);
    const k = clamp((lt - fallAt) / 0.5), mx = lerp(640, 690, k), sway = lt < fallAt ? Math.sin(lt * 18) * 0.25 : 0;
    const my = lt < fallAt ? 560 : lt < hitAt ? lerp(560, 1300, k * k) : 1300 + Math.sin((lt - hitAt) * 6) * 8;
    if (lt < hitAt + 0.05) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = INK.black; ctx.lineWidth = 5; if (lt < fallAt) { ctx.beginPath(); ctx.moveTo(640, 470); ctx.lineTo(mx, my - 90); ctx.stroke(); } ctx.restore(); }
    R.mango(mx, my, 0.95, { rot: sway + (lt > fallAt ? (lt - fallAt) * 3 : 0) });
    if (lt > fallAt && lt < hitAt) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = INK.pink; ctx.lineWidth = 8; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx - 50 + i * 50, my - 130); ctx.lineTo(mx - 50 + i * 50, my - 260); ctx.stroke(); } ctx.restore(); }
    ripples(mx, 1320, lt, hitAt, 3); splash(mx, 1300, lt, hitAt, 0.7); if (lt > hitAt) bubbles(mx, 1380, lt, 5);
    ctx.restore();
    R.tag('ONE MANGO', 300, 260, { p: R.pop(lt, 0.15), col: INK.black, rot: -0.04 });
  } });
  cue(t4, 'whoosh', { gain: 0.6 }); cue(t4 + hitAt, 'plop', { gain: 1 }); cue(t4 + hitAt + 0.15, 'bubbles', { gain: 0.6 });

  // ── B2 floated away: low water-level close-up, mango big centre, banks scroll past (camera follows it)
  add({ id: 'b2-float', at: tStream, cam: [540, 1000], zoom: 0.1, note: 'mango floating on the stream, camera follows', draw: (lt, d) => {
    R.paper(lt, { tone: 'cream' });
    const sc = lt * 260;
    R.htRect(0, 110, W, 560, INK.yellow, 0.4, { cell: 20 });
    // far bank: scrolling halftone hills + palms (parallax)
    ctx.save(); ctx.translate(-((sc * 0.35) % 600), 0);
    for (let i = 0; i < 4; i++) { const x = i * 600; R.blob([[x - 80, 700], [x + 150, 470], [x + 300, 520], [x + 520, 700]], rgba(INK.teal, 0.75)); R.htPath(() => ctx.ellipse(x + 200, 600, 180, 90, 0, 0, TAU), INK.black, 0.3, { cell: 14 }); }
    ctx.restore();
    R.blob([[-60, 700], [W + 60, 700], [W + 60, 760], [-60, 760]], INK.black);
    reeds(-40, 1120, 720, lt, INK.black, 150, 22, sc * 0.9);
    R.stream(lt, { y: 740, h: 900, flow: 2.2 });
    // wake lines behind the mango
    const mx = 470 + eio(seg(lt, 0, d)) * 170, my = 1060 + Math.sin(lt * 3) * 16;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,250,235,0.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const o = ((lt * 300 + i * 90) % 360); ctx.globalAlpha = 1 - o / 360; ctx.beginPath(); ctx.moveTo(mx - 120 - o, my + 60 + i * 14 - 28); ctx.lineTo(mx - 200 - o, my + 60 + i * 14 - 28); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(INK.blue, 0.5); ctx.beginPath(); ctx.ellipse(mx, my + 95, 150, 26, 0, 0, TAU); ctx.fill(); ctx.restore();
    R.mango(mx, my, 1.55, { rot: Math.sin(lt * 2.2) * 0.18 + 0.3 });
    R.wave(my + 70, 10, lt * 2, { col: rgba(INK.teal, 0.55), k: 0.02, h: 900 });
    R.arrowCurve([[mx + 160, 1300], [mx + 330, 1250], [mx + 480, 1300]], seg(lt, 0.3, 1.2), INK.pink, 14);
    R.tag('STREAM', 540, 300, { p: R.pop(lt, 0.05), col: INK.teal });
    R.roller(R.cutOut(lt, d), INK.teal);
  } });
  cue(tStream, 'slide', { gain: 0.6 }); cue(tStream + 0.4, 'bubbles', { gain: 0.5, pan: 0.3 });

  // ── B3 downstream: high aerial map of the winding river; tiny mango drifts down to the pink girl in the water
  const riverX = (y) => 540 + Math.sin(y * 0.0042 + 0.6) * 260;
  add({ id: 'b3-downstream', at: Wd('girl', 4) - 0.18, cam: [620, 1200], zoom: 0.14, note: 'aerial river: mango drifts downstream to the girl', draw: (lt, d) => {
    R.paper(lt);
    R.htRect(0, 0, W, H, INK.yellow, 0.3, { cell: 18 });
    const cy = -eio(seg(lt, 0, d)) * 120; ctx.save(); ctx.translate(0, cy);
    // banks: halftone teal fields with little tree dots
    for (let i = 0; i < 16; i++) { const x = rnd(i) * W, y = 120 + rnd(i + 30) * 1400; if (Math.abs(x - riverX(y)) < 260) continue; R.htPath(() => ctx.arc(x, y, 40 + rnd(i + 2) * 30, 0, TAU), INK.teal, 0.7, { cell: 12 }); }
    // river band
    const band = (w, col, off = 0) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.beginPath();
      for (let y = -100; y <= 1800; y += 40) ctx.lineTo(riverX(y) - w + off + Math.sin(y * 0.03 + lt * 2) * 6, y);
      for (let y = 1800; y >= -100; y -= 40) ctx.lineTo(riverX(y) + w + off + Math.sin(y * 0.03 - lt * 2) * 6, y);
      ctx.closePath(); ctx.fill(); ctx.restore(); };
    band(150, INK.teal); band(80, rgba(INK.blue, 0.55), 10);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,250,235,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) { const y = ((rnd(i) * 1900 + lt * 220) % 1900) - 100, x = riverX(y) + (rnd(i + 4) - 0.5) * 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10, y + 50); ctx.stroke(); }
    ctx.restore();
    // girl standing in the water near the bottom
    const gy = 1420, gx = riverX(gy) + 30;
    R.figure(gx, gy, 1.15, { kind: 'girl', arm: 0.15 + Math.sin(lt * 3) * 0.05, dir: -1 });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(INK.teal, 0.85); ctx.beginPath(); ctx.ellipse(gx, gy - 40, 150, 90, 0, 0, TAU); ctx.fill(); ctx.restore();
    ripples(gx, gy - 70, (lt % 1.2), 0, 2);
    // mango drifting down the river
    const my = lerp(260, 1250, eio(seg(lt, 0, d * 1.05))), mx = riverX(my);
    R.arrowCurve(Array.from({ length: 12 }, (_, i) => { const y = lerp(220, my - 60, i / 11); return [riverX(y) - 40, y]; }), 1, INK.pink, 12);
    R.mango(mx, my, 0.6, { rot: lt * 1.5 });
    ctx.restore();
    R.tag('DOWNSTREAM', 540, 230, { p: R.pop(lt, Wd('downstream', 4) - (Wd('girl', 4) - 0.18)), col: INK.pink });
    R.tag('A GIRL', gx - 40, 1000 + cy, { p: R.pop(lt, 0.15), col: INK.black, s: 0.8 });
  } });
  cue(Wd('girl', 4) - 0.18, 'whoosh', { gain: 0.5 }); cue(Wd('downstream', 4), 'pop', { gain: 0.7 });

  // ── B4 picked it up: extreme close-up, pink hands lift the mango out of the water, drips
  add({ id: 'b4-pick', at: tPick, cam: [540, 950], zoom: 0.12, note: 'pink hands lift the mango from the water', draw: (lt, d) => {
    R.paper(lt, { tone: 'pink', grain: 1 });
    R.htRect(0, 110, W, 900, INK.yellow, 0.5 * R.bloom(lt, 0, 0.5), { cell: 26 });
    R.stream(lt, { y: 1100, h: 700, flow: 0.8 });
    const up = eo(seg(lt, 0.05, 0.55)), my = lerp(1200, 820, up) + Math.sin(lt * 4) * 6;
    // arms (solid pink) rising from below
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = INK.pink; ctx.fillStyle = INK.pink; ctx.lineCap = 'round'; ctx.lineWidth = 80;
    ctx.beginPath(); ctx.moveTo(150, 1700); ctx.lineTo(400, my + 70); ctx.moveTo(930, 1700); ctx.lineTo(680, my + 70); ctx.stroke(); ctx.restore();
    R.mango(540, my, 1.7, { rot: 0.15 });
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.pink;
    ctx.beginPath(); ctx.ellipse(410, my + 60, 70, 56, -0.6, 0, TAU); ctx.ellipse(670, my + 60, 70, 56, 0.6, 0, TAU); ctx.fill(); ctx.restore();
    R.wave(1180, 12, lt, { col: rgba(INK.teal, 0.6), k: 0.014, h: 700 });
    // drips
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.blue;
    for (let i = 0; i < 8; i++) { const k = (lt * 1.6 + rnd(i)) % 1, x = 420 + rnd(i + 1) * 240; ctx.beginPath(); ctx.ellipse(x, my + 120 + k * 260, 9, 15, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    ripples(540, 1190, lt, 0.1, 3);
    R.tag('PICKED UP', 540, 330, { p: R.pop(lt, 0.15), col: INK.teal, rot: 0.04 });
  } });
  cue(tPick, 'slide', { gain: 0.5 }); cue(tPick + 0.15, 'bubbles', { gain: 0.6 });

  // ── B5 ate it: girl figure large on the bank, mango raised, bite appears; ominous heartbeat creeps in
  const biteAt = Wd('ate', 4) - tAte;
  add({ id: 'b5-ate', at: tAte, cam: [720, 760], zoom: 0.16, note: 'the girl bites the mango', draw: (lt, d) => {
    R.paper(lt);
    R.sun(560, 640, 330, INK.yellow);
    R.htPath(() => ctx.arc(560, 640, 330, 0, TAU), INK.orange, 0.3, { cell: 16 });
    R.stream(lt, { y: 1260, h: 400, flow: 0.7 });
    R.blob([[-60, 1460], [-60, 1280], [300, 1250], [760, 1300], [1140, 1270], [1140, 1460]], rgba(INK.black, 0.85));
    const arm = lerp(0.35, 0.82, eo(seg(lt, 0, 0.3))), gx = 430, gy = 1300, s = 2.0;
    R.plate(INK.pink, R.reg(lt, 0, 0.5), () => R.figure(gx, gy, s, { kind: 'girl', arm, dir: 1 }));
    const [hx, hy] = handPos(gx, gy, s, arm, 1, true);
    const bite = eo(seg(lt, biteAt, biteAt + 0.18));
    flipMango(hx + 30, hy - 40, 0.95, { rot: -0.3, bite });
    if (lt > biteAt) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.yellow; for (let i = 0; i < 7; i++) { const k = lt - biteAt, a = -2.2 + rnd(i) * 1.4; ctx.beginPath(); ctx.arc(hx - 40 + Math.cos(a) * k * 400, hy - 60 + Math.sin(a) * k * 300 + k * k * 600, 10, 0, TAU); ctx.fill(); } ctx.restore(); }
    R.tag('ATE IT', 760, 1120, { p: R.pop(lt, biteAt), col: INK.pink, rot: -0.06, s: 1.1 });
    R.flash(seg(lt, d - 0.35, d) * 0.5, INK.teal);
  } });
  cue(tAte + biteAt, 'tock', { gain: 0.9 }); cue(tAte + biteAt + 0.3, 'heartbeat', { gain: 0.7 });

  // ── B6 ORDERED: low angle, huge teal chief left, arm snaps up pointing; guards flip to face the order; stamp
  add({ id: 'b6-ordered', at: t5, cam: [380, 700], zoom: 0.1, note: 'chief points, guards turn, ORDERED stamp', draw: (lt, d) => {
    R.paper(lt, { tone: 'teal' });
    R.htRect(0, 110, W, 1400, INK.black, 0.35 * R.bloom(lt, 0, 0.3), { cell: 20, ang: 0.8 });
    R.shake(R.shk(lt, 0.12, 14, 0.35));
    const arm = eob(seg(lt, 0, 0.18));
    R.plate(INK.black, R.reg(lt, 0, 0.8), () => R.figure(250, 1450, 2.0, { kind: 'chief', arm, dir: 1, solid: true, col: INK.teal }));
    for (let i = 0; i < 3; i++) { const turn = lerp(-1, 1, eio(seg(lt, 0.1 + i * 0.06, 0.32 + i * 0.06))); R.figure(640 + i * 150, 1440 - i * 30, 1.05 - i * 0.12, { kind: 'guard', dir: Math.abs(turn) < 0.08 ? 0.08 : turn, spear: true, col: INK.black }); }
    R.stamp('ORDERED', 660, 420, { p: seg(lt, Wd('ordered', 5) - t5, Wd('ordered', 5) - t5 + 0.15), s: 1.5, rot: -0.1 });
  } });
  cue(t5, 'slam', { gain: 0.9 }); cue(Wd('ordered', 5), 'tock', { gain: 1 });

  // ── B7 death: abstract only. Pink splat bursts, the paper tears open, heartbeat slam
  add({ id: 'b7-death', at: tDeath, cam: [540, 900], zoom: 0.05, note: 'pink ink splat + paper tear (abstract death)', draw: (lt, d) => {
    R.paper(lt);
    R.stream(lt, { y: 1180, h: 400, flow: 0.4 });
    R.shake(R.shk(lt, 0, 26, 0.5));
    R.splat(540, 820, 330, lt, { seed: 3 });
    R.splat(760, 1080, 140, lt - 0.12, { seed: 8 });
    R.splat(300, 560, 90, lt - 0.18, { seed: 5 });
    R.htPath(() => ctx.arc(540, 820, 420 * R.bloom(lt, 0.1, 0.4), 0, TAU), INK.pink, 0.5, { cell: 18 });
    R.tear(seg(lt, 0.22, 0.55), { y: 900 });
    R.flash((1 - seg(lt, 0, 0.25)) * 0.6, INK.pink);
  } });
  cue(tDeath, 'slam', { gain: 1 }); cue(tDeath + 0.25, 'heartbeat', { gain: 0.9 });

  // ── B8 empty bank: slow push on the bitten mango lying on the bank, stream runs on; POEM SAYS tag arrives
  add({ id: 'b8-bank', at: tBank, cam: [560, 1130], zoom: 0.22, note: 'empty stream bank, bitten mango on the ground; POEM SAYS', draw: (lt, d) => {
    R.paper(lt, { tone: 'dark' });
    R.htRect(0, 110, W, 900, INK.pink, 0.25, { cell: 22 });
    R.stream(lt, { y: 1180, h: 500, flow: 0.5 });
    R.blob([[-60, 1240], [-60, 1050], [380, 1000], [800, 1060], [1140, 1030], [1140, 1240]], INK.paperDk);
    R.htRect(-60, 1000, 1200, 240, INK.black, 0.3, { cell: 14 });
    reeds(-40, 1120, 1060, lt, INK.black, 150, 16);
    R.mango(560, 1080, 0.85, { rot: 1.45, bite: 1 });
    const tp = Wd('poem', 6) - tBank;
    const sh = eo(seg(lt, tp - 0.15, tp + 0.2)), shy = lerp(-700, 0, sh);
    if (sh > 0) { ctx.save(); ctx.translate(0, shy); ctx.rotate(-0.03); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.paper; ctx.fillRect(150, 250, 780, 520);
      R.htRect(150, 250, 780, 520, INK.violet, 0.15, { cell: 16 });
      R.verse(230, 470, 620, 4, seg(lt, tp, tp + 0.6), { lt, col: INK.violet });
      R.tag('POEM SAYS', 540, 340, { p: R.pop(lt, tp), col: INK.violet }); ctx.restore(); }
    R.roller(R.cutOut(lt, d, 0.2), INK.violet);
  } });
  cue(tBank, 'heartbeat', { gain: 0.6 }); cue(Wd('poem', 6), 'pop', { gain: 0.8 }); cue(tOffer - 0.2, 'zip', { gain: 0.5 });

  // ── B9 offered: violet elders (left) hold out an offering to the teal chief (right); camera pans across
  add({ id: 'b9-offer', at: tOffer, cam: [540, 1000], zoom: 0.08, note: 'violet elders offer, teal chief stands', draw: (lt, d) => {
    R.paper(lt);
    R.htRect(0, 110, W, 1340, INK.violet, 0.22, { cell: 20 });
    const px = lerp(60, -60, eio(seg(lt, 0, d))); ctx.save(); ctx.translate(px, 0);
    R.blob([[-200, 1450], [-200, 1300], [1300, 1300], [1300, 1450]], rgba(INK.black, 0.8));
    for (let i = 0; i < 3; i++) R.plate(INK.violet, R.reg(lt, i * 0.08, 0.7), () => R.figure(140 + i * 150, 1310 - i * 10, 1.05 - i * 0.1, { kind: 'elder', arm: 0.45 + Math.sin(lt * 3 + i) * 0.05, dir: 1, solid: true }));
    R.figure(900, 1310, 1.3, { kind: 'chief', arm: 0.1, dir: -1, col: INK.teal, solid: true });
    // the offer: a small gold doll + elephant token held out between them
    const [hx, hy] = handPos(140, 1310, 1.05, 0.45, 1);
    R.doll(hx + 220, hy + 200, 0.55, { lt, a: R.pop(lt, 0.2) });
    ctx.restore();
    R.plate(INK.violet, R.reg(lt, 0, 0.4), () => R.verse(170, 260, 740, 3, seg(lt, 0, 0.5), { lt }));
    R.tag('OFFERED', 540, 560, { p: R.pop(lt, Wd('offered', 6) - tOffer), col: INK.violet, rot: -0.04 });
  } });
  cue(Wd('offered', 6), 'swell', { gain: 0.5 });

  // ── B10 81 elephants: rows of black elephants marching in perspective across the frame, big 81
  add({ id: 'b10-elephants', at: tEle, cam: [540, 950], zoom: 0.1, note: '81 elephants marching in rows', draw: (lt, d) => {
    R.paper(lt);
    R.htRect(0, 110, W, 480, INK.yellow, 0.55, { cell: 20 });
    R.title('81', 540, 380, { size: 380, col: INK.teal, p: R.pop(lt, 0, 0.35), off: R.reg(lt, 0, 1.2) });
    R.shake(R.shk(lt % 0.38, 0, 5, 0.2));
    const rows = [[640, 0.32, 0.8], [800, 0.45, 0.85], [1000, 0.62, 0.9], [1270, 0.85, 1]];
    rows.forEach(([y, s, a], r) => {
      R.htRect(-60, y - 10, 1200, 60, INK.black, 0.18, { cell: 12 });
      const sp = 340 * s, off = (lt * 180 * s + r * 77) % sp;
      ctx.save(); ctx.globalAlpha = a;
      for (let x = -sp + off; x < W + sp; x += sp) R.elephant(x, y, s, { lt: lt + r, walk: 1 });
      ctx.restore();
    });
    R.tag('81 ELEPHANTS', 540, 1380, { p: R.pop(lt, Wd('elephants', 6) - tEle), col: INK.pink, s: 1.05 });
  } });
  for (let k = 0; k < 4; k++) cue(tEle + k * 0.38, 'drum', { gain: 0.8 - k * 0.1 });
  cue(tEle, 'rumble', { gain: 0.7, dur: 1.4 }); cue(Wd('elephants', 6), 'pop', { gain: 0.6 });

  // ── B11 the balance: gold doll vs her weight (bitten mango on the empty pan); camera slides from doll to the pan
  add({ id: 'b11-scale', at: tDoll, cam: [540, 1000], zoom: 0.05, note: 'gold doll on a balance vs her weight', draw: (lt, d) => {
    R.paper(lt);
    R.htRect(0, 110, W, 1340, INK.yellow, 0.3, { cell: 22, ang: 0.6 });
    const px = lerp(60, -20, eio(seg(lt, 0.3, d))); ctx.save(); ctx.translate(px, 0);
    const th = Wd('heavy', 6) - tDoll, tilt = lerp(-0.2, 0, eio(seg(lt, th, th + 0.5))) + Math.sin(lt * 5) * 0.01 * (1 - seg(lt, th, th + 0.5));
    R.glow(240, 720, 360, INK.yellow, 0.7 * R.bloom(lt, Wd('gold', 6) - tDoll, 0.4));
    const sp = R.scale(540, 1430, 1.0, { tilt, lt });
    const ly = pan(sp.lx, sp.ly, 1.1), ry = pan(sp.rx, sp.ry, 1.1);
    R.doll(sp.lx, ly - 6, 1.1, { lt, a: R.pop(lt, 0.05) });
    R.mango(sp.rx, ry - 80, 0.9, { rot: 1.3, bite: 1 });
    const tg = Wd('gold', 6) - tDoll;
    sparkle(sp.lx + 60, ly - 280, 50, lt, tg); sparkle(sp.lx - 70, ly - 160, 36, lt, tg + 0.2); sparkle(sp.lx + 40, ly - 80, 30, lt, tg + 0.45);
    R.tag('GOLD DOLL', Math.max(sp.lx + 70, 250 - px), ly - 420, { p: R.pop(lt, Wd('doll', 6) - tDoll), col: INK.orange, s: 0.9 });
    R.tag('HER WEIGHT', Math.min(sp.rx - 30, 820 - px), ry - 230, { p: R.pop(lt, Wd('girl', 6) - tDoll - 0.2), col: INK.pink, s: 0.9 });
    ctx.restore();
    R.title('=', 540 + px, 480, { size: 240, p: R.pop(lt, th + 0.1) });
  } });
  cue(tDoll, 'slide', { gain: 0.5 }); cue(Wd('gold', 6), 'sparkle', { gain: 0.9 }); cue(Wd('gold', 6) + 0.25, 'bell', { gain: 0.5 }); cue(Wd('girl', 6) - 0.2, 'pop', { gain: 0.6 });

  // ── B12 REFUSED: chief turns his back on the scale, the beam tips and the doll falls; big pink stamp; roller wipe
  add({ id: 'b12-refused', at: tRef, cam: [600, 900], zoom: 0.08, note: 'chief turns away, REFUSED stamp, scale tips', draw: (lt, d) => {
    R.paper(lt, { tone: 'cream' });
    R.htRect(0, 110, W, 1340, INK.teal, 0.28, { cell: 18 });
    const ts = Wd('refused', 6) - tRef;
    R.shake(R.shk(lt, ts + 0.1, 16, 0.4));
    // scale in the background left, tipping hard
    const tilt = lerp(0, 0.38, eob(seg(lt, ts, ts + 0.4)));
    const sp = R.scale(300, 1400, 0.6, { tilt, lt }); const ly = pan(sp.lx, sp.ly, 0.6), ry = pan(sp.rx, sp.ry, 0.6);
    const fall = seg(lt, ts + 0.1, ts + 0.6); R.doll(sp.lx - fall * 120, ly - 4 - fall * 80 + fall * fall * 500, 0.55, { lt, a: 1 - seg(lt, ts + 0.5, ts + 0.8) });
    R.mango(sp.rx, ry - 42, 0.45, { rot: 1.3, bite: 1 });
    // chief large, turns from facing the scale (left) to facing away (right) and walks
    const turn = lerp(-1, 1, eio(seg(lt, ts - 0.05, ts + 0.22))), cx = 800 + seg(lt, ts + 0.2, d) * 120;
    R.plate(INK.teal, R.reg(lt, 0, 0.5), () => R.figure(cx, 1440, 1.9, { kind: 'chief', dir: Math.abs(turn) < 0.06 ? 0.06 : turn, solid: true, walk: lt > ts + 0.2 ? lt : null }));
    R.stamp('REFUSED', 470, 360, { p: seg(lt, ts + 0.05, ts + 0.22), s: 1.7, rot: -0.14 });
    R.roller(R.cutOut(lt, d, 0.28), INK.pink);
  } });
  cue(tRef, 'whoosh', { gain: 0.5 }); cue(Wd('refused', 6) + 0.05, 'slam', { gain: 1 }); cue(Wd('refused', 6) + 0.1, 'tock', { gain: 0.8 });
  cue(t7 - 0.28, 'zip', { gain: 0.6 });
}
