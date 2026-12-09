// v51 part C: lines 10-14 (L(10) -> end 48.612). AAZHI 38 #19 Erode: Dheeran Chinnamalai.
// c1-sankagiri dusk violet-ember sky, the huge dark Sankagiri rock with thin fort walls along its ridge and a lower wall ring;
//              three small oil lamps on the lower wall go out one by one (two / hanged / Sankagiri), each leaving a smoke
//              thread; the dusk dims a step each time (1805, SANKAGIRI FORT). NO rope, gallows or bodies.
// c2-date      deep violet night, faint rock below: two blank cream calendar slips spin and flip in side by side
//              (31 JULY? / 2 AUGUST?), on 'disputed' they flip away from each other and a '?' bursts between (DATE DISPUTED)
// c3-office    bright Erode morning: a large plain modern-colonial government building (no sign text, a blank name band),
//              turmeric fields at the edges, palmyras, mauve hills; one silver coin rolls in and stops at its steps on
//              'tax'; on 'name' the blank band glints gold (TODAY, NAMED AFTER HIM)
// c4-map       continuity 19 / 38, next stop Tiruppur (no captions)
// c5-ask       the cook's black pot (potScene) on the left, Chinnamalai's spear planted in the dark on the right with a
//              turmeric sash (TRUST?)
// c6-loop      forestScene again (a1's night lantern search), lanterns swing toward camera, ending on frame 0's state
// Rules: faceless silhouettes, no letters on buildings/papers/coins, no flags, no gore. Deterministic.
import * as P from './poster.js';
import { forestScene } from './shots_a.js';
import { potScene } from './shots_b.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const LATERITE = '#B5542E', TURMERIC = '#E2A72E', PALMYRA = '#2B3326', RIVER = '#3E8C8A', HILL = '#8A6E74';
const HERO = '#1E1A16', SILVER = '#D9D6CC', LAMP = '#F3D27A', INDIGO = '#141C33';
const ROCK = '#4A3C40', DUSK = '#8E5A7A', EMBER = '#C9673E';

function glow(x, y, r, a, rgb = '243,210,122') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// palmyra palm: straight thin trunk + round fan crown (x,y = foot)
function palmyra(x, y, s, col, lt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-8, -520); ctx.lineTo(8, -520); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -530); ctx.rotate(Math.sin(lt * 1.1 + x * 0.01) * 0.03);
  for (let i = 0; i < 9; i++) { // fan leaves: each a stalk ending in a spiky fan
    const a = -Math.PI * 0.08 - (i / 8) * Math.PI * 0.84 + (i % 2 ? 0 : Math.PI * 0.02), len = 70 + 14 * Math.sin(i * 1.7);
    ctx.save(); ctx.rotate(a); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
    ctx.translate(len, 0); ctx.beginPath(); ctx.moveTo(0, 0);
    for (let j = 0; j <= 8; j++) { const b = -0.75 + (j / 8) * 1.5, r = j % 2 ? 52 : 78; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (const a of [0.9, 2.2]) { ctx.save(); ctx.rotate(a); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(60, 0); ctx.stroke(); ctx.translate(60, 0); ctx.beginPath(); ctx.moveTo(0, 0); for (let j = 0; j <= 6; j++) { const b = -0.6 + (j / 6) * 1.2, r = j % 2 ? 36 : 54; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 4, 18, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- c1: Sankagiri at dusk ----------
const WALL_Y = (x) => 900 + 0.00028 * (x - 540) * (x - 540); // the lower wall's top line (gentle curve)
const LAMPS = [400, 540, 680];
// small clay lamp on the wall; out 0..1 = flame dying, smoke 0..1 after it is out
function wallLamp(x, y, lt, on, smokeT, seed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1.45, 1.45);
  if (on > 0) glow(0, -26, 150, 0.55 * on); if (on > 0) glow(0, -26, 60, 0.6 * on, '255,236,180');
  ctx.fillStyle = '#2A1E1E'; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-20, 8, 0, 8); ctx.quadraticCurveTo(20, 8, 26, -6); ctx.lineTo(34, -12); ctx.quadraticCurveTo(10, -14, -22, -4); ctx.fill();
  if (on > 0) {
    const f = 1 + 0.12 * Math.sin(lt * 13 + seed * 2.1) + 0.06 * Math.sin(lt * 23 + seed), sw = Math.sin(lt * 5 + seed) * 2;
    const h = 34 * on * f, w = 8 * Math.max(0.4, on);
    ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(28 - w, -12); ctx.quadraticCurveTo(28 - w * 1.1, -12 - h * 0.5, 28 + sw, -12 - h);
    ctx.quadraticCurveTo(28 + w * 1.1, -12 - h * 0.5, 28 + w, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.ellipse(28, -12 - h * 0.3, w * 0.4, h * 0.2, 0, 0, TAU); ctx.fill();
  }
  if (smokeT > 0) { // thin smoke thread curling up from the dead wick
    const k0 = clamp(smokeT / 1.2), fade = 1 - clamp((smokeT - 1.4) / 1.2);
    ctx.lineCap = 'round';
    for (let i = 0; i < 24; i++) {
      const a = i / 24, b = (i + 1) / 24; if (a > k0) break;
      const px = (q) => 28 + Math.sin(q * 6 - lt * 2 + seed) * 18 * q + q * 24, py = (q) => -14 - q * 260;
      ctx.strokeStyle = `rgba(217,212,204,${0.55 * fade * (1 - a)})`; ctx.lineWidth = 3 + 7 * a;
      ctx.beginPath(); ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); ctx.stroke();
    }
  }
  ctx.restore();
}
function crenels(pts, col, h = 14, gap = 26) { // merlons along a polyline
  ctx.fillStyle = col;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len / gap);
    for (let j = 0; j < n; j++) { const k = (j + 0.25) / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k); ctx.fillRect(x - 6, y - h, 12, h); }
  }
}
function sankagiri(lt, dim) {
  P.bg(lt, { bands: ['#4E3458', '#6E4568', DUSK, '#AD6060', EMBER].map((c) => P.mix(c, '#1A1428', dim * 0.55)), sun: [905, 1120, 120], sunCol: P.mix('#EE9A5A', '#7A4050', dim * 0.6), horizon: 1300 });
  // far low ridges
  P.hills(1210, P.mix('#7A4E66', '#2A2034', dim * 0.5), 2.4, 70);
  // the huge rock
  const rc = P.mix(ROCK, '#221A22', dim * 0.5);
  ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(-80, 1330);
  ctx.bezierCurveTo(120, 1140, 220, 700, 440, 520); ctx.quadraticCurveTo(560, 450, 680, 515);
  ctx.bezierCurveTo(860, 660, 900, 1100, 1100, 1330); ctx.closePath(); ctx.fill();
  // ember-lit left planes and shadowed right planes (flat gouache facets)
  ctx.fillStyle = P.mix('#6A4E54', rc, 0.3 + dim * 0.5); ctx.beginPath(); ctx.moveTo(120, 1150); ctx.bezierCurveTo(190, 860, 280, 640, 440, 530); ctx.lineTo(470, 600); ctx.bezierCurveTo(340, 720, 250, 900, 210, 1120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix('#3A2E33', '#1A1418', dim * 0.5); ctx.beginPath(); ctx.moveTo(690, 525); ctx.bezierCurveTo(850, 650, 890, 1080, 1100, 1330); ctx.lineTo(900, 1330); ctx.bezierCurveTo(830, 1040, 780, 760, 690, 525); ctx.closePath(); ctx.fill();
  // summit wall following the ridge + a small square keep (no flag)
  const wc = P.mix('#2A2026', '#150F14', dim * 0.5);
  const top = [[300, 690], [380, 590], [470, 525], [560, 505], [650, 520], [740, 585], [830, 690]];
  ctx.strokeStyle = wc; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath(); top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 6) : ctx.moveTo(x, y + 6))); ctx.stroke();
  crenels(top, wc, 12, 22);
  ctx.fillStyle = wc; ctx.fillRect(530, 452, 64, 62); for (let i = 0; i < 4; i++) ctx.fillRect(530 + i * 18, 440, 10, 14);
  // zig-zag wall climbing the slope
  const zig = [[280, 880], [350, 790], [310, 730], [380, 630]];
  ctx.lineWidth = 9; ctx.beginPath(); zig.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); crenels(zig, wc, 10, 22);
  // lower wall ring where the lamps sit: a thick band with crenels and a gate bastion
  ctx.fillStyle = P.mix('#5C4246', '#241A1E', dim * 0.5);
  ctx.beginPath(); ctx.moveTo(210, WALL_Y(210)); for (let x = 210; x <= 870; x += 20) ctx.lineTo(x, WALL_Y(x));
  for (let x = 870; x >= 210; x -= 20) ctx.lineTo(x, WALL_Y(x) + 70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix('#3A2C30', '#180F14', dim * 0.5);
  ctx.beginPath(); ctx.moveTo(210, WALL_Y(210) + 50); for (let x = 210; x <= 870; x += 20) ctx.lineTo(x, WALL_Y(x) + 50); for (let x = 870; x >= 210; x -= 20) ctx.lineTo(x, WALL_Y(x) + 70); ctx.closePath(); ctx.fill();
  const ring = []; for (let x = 210; x <= 870; x += 40) ring.push([x, WALL_Y(x)]);
  crenels(ring, P.mix('#5C4246', '#241A1E', dim * 0.5), 18, 34);
  for (const bx of [240, 840]) { ctx.fillStyle = P.mix('#4E3A3E', '#1E161A', dim * 0.5); ctx.fillRect(bx - 40, WALL_Y(bx) - 46, 80, 120); for (let i = 0; i < 3; i++) ctx.fillRect(bx - 40 + i * 30, WALL_Y(bx) - 64, 20, 20); }
  // plain at the foot
  ctx.fillStyle = P.mix('#3A262A', '#140E12', dim * 0.5); ctx.fillRect(-300, 1300, W + 600, H);
  P.hills(1360, P.mix('#2A1C20', '#0E0A0E', dim * 0.5), 5.2, 40);
  palmyra(70, 1430, 1.15, P.mix(PALMYRA, '#0E0E0E', 0.55 + dim * 0.3), lt);
  palmyra(1000, 1470, 1.35, P.mix(PALMYRA, '#0E0E0E', 0.6 + dim * 0.3), lt + 1);
  palmyra(900, 1400, 0.8, P.mix(PALMYRA, '#0E0E0E', 0.5 + dim * 0.3), lt + 2);
}

// ---------- c2: calendar slip (blank) ----------
function slip(x, y, rot, flip, lt, t0, label, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1);
  const w = 300, h = 380, back = flip < 0;
  ctx.fillStyle = 'rgba(10,6,18,0.45)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  ctx.fillStyle = back ? '#D8CBAE' : '#F1E6CC'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = back ? '#7E2A2E' : col; ctx.fillRect(-w / 2, -h / 2, w, 78);
  ctx.fillStyle = '#1C1A22'; for (const hx of [-80, 80]) { ctx.beginPath(); ctx.arc(hx, -h / 2 + 22, 11, 0, TAU); ctx.fill(); }
  // torn bottom edge
  ctx.fillStyle = '#2A2040'; ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); for (let i = 0; i <= 10; i++) ctx.lineTo(-w / 2 + i * w / 10, h / 2 - (i % 2 ? 10 : 0)); ctx.lineTo(w / 2, h / 2 + 4); ctx.lineTo(-w / 2, h / 2 + 4); ctx.closePath(); ctx.fill();
  if (!back) { P.tag(label, 0, 40, lt, t0, { bg: G.ink, size: 44, rot: 0 }); }
  ctx.restore();
}

// ---------- c3: Erode morning + government building ----------
function office(lt, gl) {
  P.bg(lt, { bands: ['#A9D6E0', '#BFE0DF', '#DCEBD8', '#F4DDA6'], sun: [870, 330, 105], sunCol: '#FBE7AE', horizon: 1000 });
  // the two rounded mauve hills, far
  ctx.fillStyle = P.mix(HILL, '#BFE0DF', 0.25);
  ctx.beginPath(); ctx.moveTo(-200, 1010); ctx.quadraticCurveTo(140, 700, 420, 1010); ctx.fill();
  ctx.beginPath(); ctx.moveTo(620, 1010); ctx.quadraticCurveTo(900, 740, 1280, 1010); ctx.fill();
  ctx.fillStyle = '#C9B98C'; ctx.fillRect(-300, 990, W + 600, 40);
  // the building: two wings + projecting centre block (plain, no sign text)
  const B = '#EBDFC4', SH = '#CDBE9C', WIN = '#6E5A48', TR = '#D6C6A2';
  ctx.fillStyle = B; ctx.fillRect(110, 720, 860, 460);
  ctx.fillStyle = TR; ctx.fillRect(96, 700, 888, 28); ctx.fillRect(110, 940, 860, 16); // parapet + floor band
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { // window rows (ground floor arched)
    const x = 140 + i * 70; if (x > 360 && x < 700) continue;
    ctx.fillStyle = WIN; const y = r ? 990 : 770;
    if (r) { ctx.fillRect(x, y + 20, 36, 110); ctx.beginPath(); ctx.arc(x + 18, y + 20, 18, Math.PI, 0); ctx.fill(); }
    else { ctx.fillRect(x, y, 36, 120); }
    ctx.fillStyle = SH; ctx.fillRect(x - 4, (r ? y + 130 : y + 120), 44, 8);
  }
  // centre block
  ctx.fillStyle = SH; ctx.fillRect(400, 560, 300, 620);
  ctx.fillStyle = B; ctx.fillRect(380, 580, 300, 600);
  ctx.fillStyle = TR; ctx.fillRect(366, 560, 328, 32);
  // blank name band (no letters): a raised plaque strip that glints on 'name'
  ctx.fillStyle = P.mix('#D9C9A3', '#F0C55A', gl); ctx.fillRect(420, 612, 220, 46);
  if (gl > 0) { // abstract gold strokes + sweeping glint
    ctx.fillStyle = `rgba(160,110,30,${0.6 * gl})`; for (let i = 0; i < 6; i++) ctx.fillRect(440 + i * 34, 630, 22, 8);
    const gx = lerp(400, 680, clamp(gl * 1.3)); glow(gx, 634, 90, 0.7 * gl, '255,240,190');
  }
  for (let i = 0; i < 3; i++) { ctx.fillStyle = WIN; ctx.fillRect(430 + i * 76, 690, 46, 100); ctx.fillRect(430 + i * 76, 820, 46, 100); }
  // portico: columns + dark doorway
  ctx.fillStyle = '#4E3E32'; ctx.fillRect(430, 990, 200, 190);
  ctx.fillStyle = '#F6ECD2'; for (let i = 0; i < 5; i++) ctx.fillRect(398 + i * 64, 960, 26, 220);
  ctx.fillStyle = TR; ctx.fillRect(380, 944, 300, 26);
  // shadow side of the centre block
  ctx.fillStyle = 'rgba(120,96,70,0.18)'; ctx.fillRect(680, 580, 20, 600);
  // steps
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#D2C3A0' : '#E2D5B6'; ctx.fillRect(360 - i * 26, 1180 + i * 30, 340 + i * 52, 30); }
  // forecourt road (laterite) + turmeric fields at the edges
  ctx.fillStyle = LATERITE; ctx.fillRect(-300, 1300, W + 600, H);
  ctx.fillStyle = '#C9683F'; ctx.beginPath(); ctx.moveTo(300, 1300); ctx.lineTo(780, 1300); ctx.lineTo(1100, 1500); ctx.lineTo(-20, 1500); ctx.closePath(); ctx.fill();
  for (const side of [-1, 1]) {
    for (const [r, y] of [[0, 1180], [1, 1235], [3, 1390], [4, 1445]]) {
      const x0 = side < 0 ? -300 : 860 - r * 40, x1 = side < 0 ? 200 + r * 40 : W + 300;
      ctx.fillStyle = r % 2 ? TURMERIC : '#C98F20'; ctx.fillRect(x0, y, x1 - x0, 55);
      ctx.fillStyle = '#5E7F3A'; for (let x = x0 + 14; x < x1; x += 46) { ctx.beginPath(); ctx.ellipse(x + Math.sin(lt * 2 + x + r) * 2, y + 10, 10, 22, 0.2, 0, TAU); ctx.fill(); }
    }
  }
  palmyra(40, 1220, 1.0, PALMYRA, lt); palmyra(1040, 1240, 1.1, PALMYRA, lt + 1.5);
}
// silver coin seen face-on (blank face), rolling: rot = angle; glint 0..1
function coin(x, y, r, rot, gl) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(60,30,20,0.35)'; ctx.beginPath(); ctx.ellipse(6, r + 2, r * 0.9, 7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#9C998F'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.fillStyle = SILVER; ctx.beginPath(); ctx.arc(0, 0, r - 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#B4B1A6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r - 13, 0, TAU); ctx.stroke();
  ctx.rotate(rot); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r - 20, -0.9, -0.2); ctx.stroke();
  ctx.restore();
  if (gl > 0) { // four-point glint
    ctx.save(); ctx.translate(x + r * 0.4, y - r * 0.4); ctx.globalAlpha = gl; ctx.fillStyle = '#FFFFFF';
    const s = 38 * gl; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(5, -5); ctx.lineTo(s, 0); ctx.lineTo(5, 5); ctx.lineTo(0, s); ctx.lineTo(-5, 5); ctx.lineTo(-s, 0); ctx.lineTo(-5, -5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ---------- c5: planted spear with turmeric sash ----------
function spear(x, y, lt, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.05);
  ctx.strokeStyle = HERO; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -780); ctx.stroke();
  ctx.strokeStyle = 'rgba(226,167,46,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -20); ctx.lineTo(-6, -770); ctx.stroke();
  ctx.fillStyle = HERO; ctx.beginPath(); ctx.moveTo(-20, -770); ctx.quadraticCurveTo(-18, -840, 0, -900); ctx.quadraticCurveTo(18, -840, 20, -770); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(243,210,122,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -775); ctx.quadraticCurveTo(-12, -835, 0, -890); ctx.stroke();
  // turmeric sash tied below the blade, fluttering
  ctx.fillStyle = TURMERIC; ctx.beginPath(); ctx.ellipse(0, -740, 20, 12, 0, 0, TAU); ctx.fill();
  for (let k = 0; k < 2; k++) {
    ctx.beginPath(); ctx.moveTo(-6, -748 + k * 10);
    for (let i = 1; i <= 10; i++) { const q = i / 10; ctx.lineTo(-10 - q * 150, -748 + k * 10 + q * (60 + k * 30) + Math.sin(lt * 4 - q * 5 + k) * 14 * q); }
    for (let i = 10; i >= 0; i--) { const q = i / 10; ctx.lineTo(-10 - q * 150, -748 + k * 10 + 18 + q * (60 + k * 30) + Math.sin(lt * 4 - q * 5 + k) * 14 * q); }
    ctx.closePath(); ctx.fillStyle = k ? '#B8821E' : TURMERIC; ctx.fill();
  }
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 10 ── c1: Sankagiri at dusk, three lamps go out
  const t10 = L(10), t11 = L(11) - 0.1;
  const outs = [Wd('two', 10), Wd('hanged', 10), Wd('Sankagiri', 10)].map((t) => t + 0.05);
  S('c1-sankagiri', t10, { cam: [540, 880], zoom: 0.045, note: 'dusk violet-rose to ember sky, the huge dark Sankagiri rock with thin crenellated walls on its ridge and a lower wall ring; three small oil lamps on the lower wall go out one by one on "two", "hanged", "Sankagiri", each leaving a smoke thread, the dusk dimming a step each time (1805, SANKAGIRI FORT). No rope, gallows or bodies.' }, (lt) => {
    const ko = outs.map((t) => t - t10);
    const dim = ko.reduce((a, k) => a + eio(clamp((lt - k) / 0.7)) / 3, 0);
    sankagiri(lt, dim);
    LAMPS.forEach((x, i) => {
      const on = 1 - eio(clamp((lt - ko[i]) / 0.28));
      wallLamp(x, WALL_Y(x) - 2, lt, on, lt - ko[i] - 0.15, i * 1.9);
    });
    P.vignette(0.45 + 0.25 * dim);
    P.tag('1805', 540, 250, lt, 0.25, { bg: '#6E3A52', size: 56 });
    P.tag('SANKAGIRI FORT', 540, 1420, lt, ko[2] + 0.15, { bg: '#A0452E', size: 48, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + 0.03, 'whoosh', { gain: 0.12 });
  outs.forEach((t, i) => cue(t, 'thud', { gain: 0.22 + i * 0.04 }));
  cue(outs[2] + 0.1, 'rumble', { gain: 0.14, dur: 1.4 });

  // 11 ── c2: two calendar slips disagree
  const tDisp = Wd('disputed', 11), t12 = L(12);
  S('c2-date', t11, { cam: [540, 820], zoom: 0.035, note: 'deep violet night, faint Sankagiri rock below; two blank cream calendar slips (crimson header, ring holes, no writing) spin and flip in side by side (31 JULY? / 2 AUGUST?); on "disputed" they flip away from each other and a "?" bursts between them (DATE DISPUTED)' }, (lt) => {
    const dk = tDisp - t11;
    P.bg(lt, { bands: ['#1E1730', '#2A2040', '#3A2A50', '#4E3458'], sun: null, horizon: 1300 });
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.25 + 0.25 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 11) * W, rnd(i + 61) * 600 + 120, 4, 4); }
    ctx.fillStyle = '#241A26'; ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.bezierCurveTo(100, 1330, 300, 1150, 540, 1120); ctx.bezierCurveTo(780, 1150, 980, 1330, 1380, 1500); ctx.lineTo(1380, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#120E16'; ctx.fillRect(-300, 1470, W + 600, H);
    [[0, 315, '#B0302A', '31 JULY?'], [1, 765, '#7E5A2E', '2 AUGUST?']].forEach(([i, x, col, lab]) => {
      const t0 = i * 0.18, k = eo(clamp((lt - t0) / 0.7));
      const y = lerp(-300, 800, k) + Math.sin(lt * 1.6 + i * 2) * 8;
      const spin = (1 - k) * (i ? -2.4 : 2.4) + (i ? 0.07 : -0.07);
      const away = eio(clamp((lt - dk) / 0.35)) * (i ? 0.16 : -0.16);
      let flip = Math.cos((1 - k) * Math.PI * 3);
      const f2 = clamp((lt - dk - 0.05 * i) / 0.4); if (f2 > 0 && f2 < 1) flip = Math.cos(f2 * TAU);
      slip(x + (i ? 1 : -1) * 30 * eio(clamp((lt - dk) / 0.35)), y, spin + away, flip, lt, t0 + 0.6, lab, col);
    });
    const q = P.pop(lt, dk + 0.05, 0.4);
    P.burst(540, 540, lt, dk + 0.05, { col: EMBER, r: 230, n: 12 });
    if (q > 0) P.title('?', 540, 545, 200 * q, '#F6ECD2', { rot: Math.sin(lt * 3) * 0.08 });
    P.tag('DATE DISPUTED', 540, 1300, lt, dk + 0.2, { bg: '#B0302A', size: 54, rot: -0.03 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(t11 + 0.03, 'whoosh', { gain: 0.16 });
  cue(t11 + 0.7, 'tock', { gain: 0.16 });
  cue(tDisp + 0.05, 'pop', { gain: 0.3 });

  // 12 ── c3: today's Collector's office, a coin rolls to its steps
  const tToday = Wd('Today', 12), tTax = Wd('tax', 12), tName = Wd('name', 12), tMap = L(13) - 0.6;
  S('c3-office', t12, { cam: [540, 1180], zoom: 0.04, note: 'bright Erode morning: large plain modern-colonial government building (two wings, columned centre block, a blank name band, no text, no flag), turmeric fields at the edges, palmyras, two mauve hills behind; one silver coin rolls in from the left and stops at the foot of its steps on "tax"; on "name" the blank band glints gold (TODAY, NAMED AFTER HIM)' }, (lt) => {
    const tk = tTax - t12, nk = tName - t12, r0 = tk - 1.7;
    office(lt, clamp((lt - nk) / 0.6));
    const k = eo(clamp((lt - r0) / 1.7)), x = lerp(-80, 540, k);
    const wob = lt > tk ? Math.sin((lt - tk) * 14) * 6 * Math.exp(-(lt - tk) * 3) : 0;
    if (lt > r0) coin(x + wob, 1326, 44, (x + 80) / 44, clamp(1 - Math.abs(lt - tk - 0.25) / 0.35));
    P.tag('TODAY', 300, 240, lt, tToday - t12 + 0.1, { bg: RIVER, size: 54 });
    P.tag('NAMED AFTER HIM', 600, 360, lt, nk + 0.1, { bg: '#B0302A', size: 50, rot: 0.03 });
    P.vignette(0.2); P.grain(); P.border();
  });
  cue(t12 + 0.03, 'slide', { gain: 0.16 });
  cue(tTax - 1.6, 'slide', { gain: 0.12, dur: 1.5 });
  cue(tTax + 0.02, 'tock', { gain: 0.28 });
  cue(tTax + 0.2, 'sparkle', { gain: 0.28 });
  cue(tName + 0.1, 'sparkle', { gain: 0.22 });

  // 13 ── c4: continuity 19 / 38, next stop Tiruppur (no captions)
  const tAsk = L(14) - 0.2;
  S('c4-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Erode paints in, 19 / 38, next stop Tiruppur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 19, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 14 ── c5: the pot and the spear
  const tLoop = Wd('Tell', 14) - 0.3;
  S('c5-ask', tAsk, { cam: [540, 900], zoom: 0.03, note: "the cook's black clay pot on its hearth (potScene) on the left, Chinnamalai's spear planted in dark red earth on the right with a turmeric sash fluttering, night between them (TRUST?)" }, (lt) => {
    P.bg(lt, { bands: ['#0C1226', '#101830', INDIGO, '#18213C'], sun: null, horizon: 1300 });
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.2 + 0.2 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 31) * W, rnd(i + 7) * 640 + 140, 4, 4); }
    // far palmyra line, then dark red earth
    for (let i = 0; i < 9; i++) palmyra(-20 + i * 140 + rnd(i + 2) * 50, 1250, 0.42 + rnd(i + 5) * 0.15, '#0E1424', lt + i);
    ctx.fillStyle = '#1E1418'; ctx.fillRect(-300, 1240, W + 600, H);
    ctx.fillStyle = '#2A1A16'; ctx.beginPath(); ctx.moveTo(-300, 1380); ctx.quadraticCurveTo(540, 1290, 1380, 1380); ctx.lineTo(1380, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    potScene(lt, { x: 300, y: 1350, s: 0.85, fire: 0.8, steam: 0.9 });
    glow(800, 1300, 260, 0.18, '201,103,62');
    ctx.fillStyle = P.mix(LATERITE, '#140E0E', 0.55); ctx.beginPath(); ctx.ellipse(800, 1350, 90, 18, 0, 0, TAU); ctx.fill();
    spear(800, 1350, lt, 1);
    P.tag('TRUST?', 540, 260, lt, 0.1, { bg: '#B0302A', size: 62 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(tAsk + 0.03, 'whoosh', { gain: 0.14 });

  // 14b ── c6 LOOP: a1's night lantern search again, lanterns swing toward the camera, ending on frame 0's state
  S('c6-loop', tLoop, { cam: [540, 1200], zoom: 0.05, note: "LOOP: forestScene again (a1's night indigo palmyra forest, red-coat lantern search); the lanterns swing toward the camera, timed so the last frame matches frame 0" }, (lt, d) => {
    // a1 draws forestScene(lt + 0.6): count down so the last frame lands on a1's first state; beams swing toward us
    ctx.fillStyle = INDIGO; ctx.fillRect(-300, -300, W + 600, H + 600);
    forestScene(0.6 - (d - lt), { toCam: 0.7 * eio(clamp((lt - 0.2) / (d - 0.3))) });
    P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'slide', { gain: 0.16, dur: 1.4 });
  cue(T.dur - 1.0, 'swell', { gain: 0.18, dur: 0.95 });
}
