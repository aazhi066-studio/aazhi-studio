// v56 part C: lines 9-13 (L(9)=27.082 -> end 42.868). AAZHI 38 #24 Dharmapuri: Adhiyaman and the gooseberry of long life.
// c1-fell   crimson dusk over the Thagadur rampart: smoke columns, far green Chera bow-banners + spear tips on the ridge; on the
//           near rampart the chief's teal banner pole and spear tilt and fall in slow motion; crimson burst + shake on 'fell'
//           (no body, no soldiers) (LATER / FELL IN BATTLE)
// c2-sang   Avvaiyar alone on a bare rock hilltop at dusk, wind streaks, the palm-leaf bundle at her chest glowing faintly
//           green (SHE LIVED ON / HER LAMENT (PURANANURU 235))
// c3-years  payoff: the bundle opens, palm leaves (abstract wavy strokes only) fan out and drift up through a sky shifting
//           from dusk to dawn, each with a little green glow; a faint teal ghost of the chief stands among them
//           (HE GAVE AWAY LONG LIFE / 2,000 YEARS)
// c4-map    continuity 24 / 38, next stop Salem (nocap)
// c5-ask    the fruit alone on a leaf plate glowing in the dark lamp-lit hall (WOULD YOU?)
// c6-loop   a1Fall again -> frame 0 (rewatch loop)
// Rules: faceless figures, no text on leaves, no bodies/blood, deterministic (rnd only), key art y 110-1450.
import * as P from './poster.js';
import { gooseberry, chief, poet, dharmaLand, a1Fall } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, setCtx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const ROCK = '#9A8777', ROCK_DK = '#5E5046', FARHILL = '#7F8FA6', EARTH = '#B5532F', GRASS = '#D9B45A', OLIVE = '#4E5A34';
const RAMPART = '#B7824A', RAMPART_TOP = '#8A5A30', TEAL = '#1F5E63', GOLD = '#E0B24A', CHERA = '#3E6B3A';
const LEAF = '#D9C38A', LEAF_DK = '#B39A5E', STROKE = '#7A5A34', BLOOD = '#C8462B', NIGHTSKY = '#2A2236';
const LAMP = '#F3C66B', HALL = '#2B2422', PILLAR = '#5A3A28', FRUIT = '#B8E05A', SAFFRON = '#E8892B';

function glow(x, y, r, a, rgb = '243,198,107') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
// a flat silhouette band whose top edge follows f(x), filled down to the bottom
function band(f, col) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, f(x));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

// one palm-leaf manuscript leaf: pale gold strip, string hole, abstract wavy strokes (NEVER letters)
function palmLeaf(x, y, len, w, rot, seed, glowA = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (glowA > 0) glow(0, 0, len * 0.75, 0.32 * glowA, '184,224,90');
  ctx.fillStyle = 'rgba(28,26,34,.35)'; ctx.beginPath(); ctx.roundRect(-len / 2 + 5, -w / 2 + 6, len, w, w / 2); ctx.fill();
  ctx.fillStyle = LEAF; ctx.beginPath(); ctx.roundRect(-len / 2, -w / 2, len, w, w / 2); ctx.fill();
  ctx.fillStyle = LEAF_DK; ctx.fillRect(-len / 2 + w * 0.4, w / 2 - 5, len - w * 0.8, 4);
  ctx.strokeStyle = STROKE; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  const rows = w > 30 ? 3 : 2;
  for (let r = 0; r < rows; r++) {
    const yy = -w / 2 + (w * (r + 1)) / (rows + 1), x0 = -len / 2 + w * 0.7, x1 = len / 2 - w * 0.6 - rnd(seed + r) * len * 0.2;
    ctx.beginPath();
    for (let xx = x0; xx <= x1; xx += 4) { const v = Math.sin(xx * 0.18 + seed * 3 + r) * 2.2; xx === x0 ? ctx.moveTo(xx, yy + v) : ctx.lineTo(xx, yy + v); }
    ctx.stroke();
  }
  ctx.fillStyle = HALL; ctx.beginPath(); ctx.arc(-len / 2 + w * 0.42, 0, w * 0.12, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- c1 pieces ----------
// a far Chera banner: green cloth on a pole with a plain cream bow shape (no text)
function cheraBanner(x, y, s, lt, i) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#2A2028'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -150); ctx.stroke();
  const wv = Math.sin(lt * 4 + i) * 6;
  ctx.fillStyle = CHERA; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(80, -146 + wv); ctx.lineTo(78, -92 + wv); ctx.lineTo(0, -96); ctx.closePath(); ctx.fill();
  // a plain bow lying flat: recurved limb arching up + taut string (no letters)
  const by0 = -112 + wv * 0.5;
  ctx.strokeStyle = '#E9DFC4'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(10, by0 - 4); ctx.quadraticCurveTo(14, by0 + 2, 18, by0); ctx.quadraticCurveTo(40, by0 - 26, 62, by0); ctx.quadraticCurveTo(66, by0 + 2, 70, by0 - 4); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(18, by0); ctx.lineTo(62, by0); ctx.stroke();
  ctx.restore();
}
function smokeColumn(x, y, lt, s, seed) {
  for (let k = 0; k < 16; k++) {
    const p = (lt * 0.22 + k / 16 + rnd(seed) * 0.1) % 1;
    const px = x + Math.sin(p * 4 + seed) * 30 * s + p * 120 * s, py = y - p * 620 * s, r = (26 + p * 80) * s;
    ctx.save(); ctx.globalAlpha = 0.3 * (1 - p) * clamp(p * 6);
    ctx.fillStyle = P.mix('#2A1E26', '#5A3A40', p); ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.restore();
  }
}
// near earthen rampart: rounded top course, darker cap, a few timber posts
function nearRampart(y) {
  band((x) => y + Math.sin(x * 0.02) * 4, P.mix(RAMPART, '#7A2A2A', 0.25));
  ctx.fillStyle = RAMPART_TOP; ctx.fillRect(-300, y - 8, W + 600, 34);
  // walkway edge then the near parapet with rounded earthen merlons
  ctx.fillStyle = P.mix(RAMPART, '#5A2A24', 0.3); ctx.fillRect(-300, y + 150, W + 600, H);
  for (let i = -1; i < 10; i++) { const mx = i * 124 + 20; ctx.fillStyle = P.mix(RAMPART, '#5A2A24', 0.3); ctx.beginPath(); ctx.roundRect(mx, y + 95, 84, 80, [26, 26, 0, 0]); ctx.fill(); ctx.fillStyle = RAMPART_TOP; ctx.fillRect(mx, y + 95, 84, 10); }
  for (let i = 0; i < 9; i++) { ctx.fillStyle = P.mix(RAMPART, '#5A3A20', 0.35); ctx.fillRect(40 + i * 130, y + 70 + (i % 2) * 40, 70, 10); }
  ctx.fillStyle = 'rgba(42,34,54,.35)'; ctx.fillRect(-300, y + 26, W + 600, 30);
}

// ---------- c3 ghost ----------
// the chief drawn off-screen, flattened to one teal tone, then laid in faintly (no overlapping limb alphas)
let GHOST = null;
function ghostChief(x, y, s, lt, a) {
  const main = ctx;
  if (!GHOST) { GHOST = document.createElement('canvas'); GHOST.width = W; GHOST.height = H; }
  const g = GHOST.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  setCtx(g);
  try { chief(x, y, s, lt, { pose: 'stand', spear: true }); } finally { setCtx(main); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2F8A8F'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  glow(x, y - 330 * s, 360 * s, 0.22 * a / 0.3, '47,138,143');
  main.save(); main.globalAlpha *= a * 1.4; main.drawImage(GHOST, 0, 0); main.restore();
}

// ---------- c3 sky ----------
const RIDGE_Y = 1040;
const DUSK = ['#2A2236', '#4E2C46', '#9A3E3E', '#D9653F', '#EE9A55'];
const DAWN = ['#9FB3C8', '#C9D2D2', '#F2E3C0', '#F6D39A', '#F3B070'];

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 9 ── c1: the banner falls over Thagadur
  const t9 = L(9), tFell = Wd('fell', 9), t10 = L(10);
  S('c1-fell', t9, { cam: [540, 1000], zoom: 0.035, note: "crimson dusk over Thagadur's earthen rampart: smoke columns, far green Chera bow-banners + spear tips on the ridge; on the near rampart the chief's teal banner pole and spear tilt and fall in slow motion, crimson burst + shake on 'fell' (no body) (LATER / FELL IN BATTLE)" }, (lt, d) => {
    const fT = tFell - t9, [sx, sy] = P.shk(lt, fT, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    dharmaLand(lt, { sky: [NIGHTSKY, '#5E2438', '#9E3530', BLOOD, '#E0703A'], y: 1080, town: true, townX: 380, sun: [250, 820, 110], sunCol: '#F3A060', dusk: 0.35 });
    wash(0.14, '#7A1E2A');
    // far ridge (right): the Chera banners and spear tips
    for (let i = 0; i < 4; i++) cheraBanner(700 + i * 95, RIDGE_Y + (i % 2) * 8, 0.6, lt, i);
    for (let i = 0; i < 16; i++) { const x = 670 + i * 24, y = RIDGE_Y + 4 + (i % 2) * 6; poly([[x - 4, y], [x, y - 26 - (i % 3) * 5], [x + 4, y]], '#2A2028'); }
    // smoke over the town
    smokeColumn(300, 1120, lt, 1, 1); smokeColumn(470, 1130, lt + 1.3, 0.8, 2); smokeColumn(170, 1140, lt + 2.1, 0.7, 3);
    // near rampart
    nearRampart(1280);
    // the chief's banner pole + spear: tilt, then fall in slow motion (pivot at the base)
    const k = eio(clamp((lt - (fT - 0.45)) / 1.7)), ang = -1.42 * k;
    const bx = 690, by = 1290;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    ctx.strokeStyle = '#3A2618'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -560); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -566, 14, 0, TAU); ctx.fill();
    const wv = Math.sin(lt * 3.4) * 16 * (1 - k * 0.6), droop = k * 70;
    ctx.fillStyle = TEAL;
    ctx.beginPath(); ctx.moveTo(0, -548);
    ctx.bezierCurveTo(90, -560 + wv, 170, -530 - wv + droop * 0.5, 250, -540 + wv + droop);
    ctx.lineTo(250, -400 + wv + droop); ctx.bezierCurveTo(170, -392 - wv + droop * 0.5, 90, -410 + wv, 0, -400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = GOLD; ctx.fillRect(0, -548, 14, 148);
    ctx.restore();
    // his spear (upright, leaning on the pole) falls a beat later, the other way
    const k2 = eio(clamp((lt - (fT - 0.25)) / 1.5)), a2 = 0.08 + 1.2 * k2;
    ctx.save(); ctx.translate(bx + 70, by); ctx.rotate(a2);
    ctx.strokeStyle = '#4A3020'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -430); ctx.stroke();
    poly([[-11, -428], [0, -490], [11, -428]], '#CFC7B4'); ctx.fillStyle = GOLD; ctx.fillRect(-7, -430, 14, 10);
    ctx.restore();
    // crimson burst at the base on 'fell'
    P.burst(bx, by - 120, lt, fT, { col: BLOOD, r: 330, n: 16 });
    P.burst(bx, by - 120, lt, fT + 0.06, { col: SAFFRON, r: 180, n: 12 });
    ctx.restore();
    P.vignette(0.45);
    P.tag('LATER', 540, 220, lt, 0.15, { bg: NIGHTSKY, size: 52 });
    P.tag('FELL IN BATTLE', 540, 350, lt, fT + 0.08, { bg: BLOOD, size: 64, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t9 + 0.03, 'rumble', { gain: 0.22, dur: 1.4 });
  cue(tFell, 'drum', { gain: 0.3 });

  // 10 ── c2: Avvaiyar alone on the hilltop at dusk
  const tSang = Wd('sang', 10), t11 = L(11);
  S('c2-sang', t10, { cam: [540, 1000], zoom: 0.035, note: 'Avvaiyar (hold) alone on a bare rock hilltop at dusk, wind streaks and grass, the palm-leaf bundle at her chest glowing faintly green (SHE LIVED ON / HER LAMENT (PURANANURU 235))' }, (lt, d) => {
    dharmaLand(lt, { sky: ['#3A2C48', '#6A3A52', '#B5583F', '#E58A4E', '#F2B66E'], y: 1120 });
    wash(0.12, '#3A2236');
    // her hilltop: a bare rock dome rising into the frame
    band((x) => 1310 + Math.pow((x - 560) / 520, 2) * 160 + Math.sin(x * 0.03) * 5, ROCK);
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 1300, W + 600, H); ctx.clip();
    band((x) => 1340 + Math.pow((x - 700) / 360, 2) * 120, ROCK_DK); ctx.restore();
    ctx.fillStyle = P.mix(ROCK, '#F2E3C0', 0.35); ctx.beginPath(); ctx.ellipse(420, 1322, 150, 9, -0.05, 0, TAU); ctx.fill();
    // dry grass tufts on the rock bending in the wind
    for (let i = 0; i < 14; i++) {
      const gx = 120 + i * 64 + rnd(i) * 20, gy = 1310 + Math.pow((gx - 560) / 520, 2) * 160 + 6, h = 30 + rnd(i + 4) * 30, sw = 14 + Math.sin(lt * 3 + i) * 10;
      if (Math.abs(gx - 560) < 90) continue;
      poly([[gx - 5, gy], [gx + sw, gy - h], [gx + 5, gy]], i % 2 ? GRASS : P.mix(GRASS, '#8A6A2A', 0.4));
    }
    // the poet, bundle at her chest, a faint green glow breathing from it
    const breathe = 0.75 + 0.25 * Math.sin(lt * 2.2);
    poet(540, 1318, 1.6, lt, { pose: 'hold', leaves: true, leafGlow: 0.55 * breathe * clamp(lt / 0.6) });
    // wind streaks
    ctx.save(); ctx.strokeStyle = 'rgba(246,236,210,.4)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const x = ((lt * 460 + rnd(i) * 1500) % 1600) - 260, y = 470 + rnd(i + 3) * 760; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 70, y - 12, x + 160, y + 4); ctx.stroke(); }
    ctx.restore();
    P.vignette(0.35);
    P.tag('SHE LIVED ON', 540, 220, lt, 0.2, { bg: SAFFRON, size: 54 });
    P.tag('HER LAMENT (PURANANURU 235)', 540, 345, lt, tSang - t10, { bg: NIGHTSKY, size: 40, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + 0.03, 'whoosh', { gain: 0.08 });
  cue(tSang + 0.02, 'bell', { gain: 0.16 });

  // 11 ── c3: the songs fan out across two thousand years
  const tSongs = Wd('songs', 11), tTwo = Wd('two', 11), tMap = L(12) - 0.6;
  S('c3-years', t11, { cam: [540, 860], zoom: 0.035, note: 'payoff: the palm-leaf bundle opens, leaves (abstract wavy strokes) fan out and drift up through a sky shifting dusk -> dawn (centuries), each with a little green glow; a faint teal ghost of the chief stands among them (HE GAVE AWAY LONG LIFE / 2,000 YEARS)' }, (lt, d) => {
    const k = eio(clamp((lt - 0.4) / (d - 0.6)));
    const bands = DUSK.map((c, i) => P.mix(c, DAWN[i], k));
    P.bg(lt, { bands, sun: [540, lerp(1460, 1120, k), 150], sunCol: P.mix('#E8703A', '#FBE3A1', k), horizon: 1260 });
    // stars fading as the centuries turn to dawn
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.6 * (1 - k) * (0.6 + 0.4 * Math.sin(lt * 3 + i))})`; ctx.fillRect(80 + rnd(i) * 920, 130 + rnd(i + 50) * 600, 4, 4); }
    band((x) => 1170 + Math.sin(x * 0.006 + 1) * 40 + Math.sin(x * 0.019) * 14, P.mix('#3E3448', FARHILL, k));
    band((x) => 1260 + Math.sin(x * 0.009 + 3) * 30, P.mix('#2E2632', ROCK_DK, k));
    band((x) => 1350 + Math.sin(x * 0.012) * 12, P.mix('#3A2A24', EARTH, k * 0.8));
    // faint teal ghost of the chief among the leaves
    const ga = 0.3 * clamp((lt - 0.8) / 1.2);
    if (ga > 0) ghostChief(540, 1340, 1.75, lt, ga);
    // the opened bundle at the bottom
    const open = eo(clamp((lt - 0.1) / 0.6));
    for (let j = 0; j < 5; j++) palmLeaf(540, 1400 - j * 9, 300, 46, (j - 2) * 0.09 * open, 40 + j, 0.4);
    ctx.strokeStyle = '#6B4A2E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(420, 1380 - 30 * (1 - open)); ctx.quadraticCurveTo(460, 1440, 500, 1404); ctx.stroke();
    // leaves fan out and drift up across the years
    const n = 16;
    for (let i = 0; i < n; i++) {
      const ts = 0.25 + i * 0.16, p = eo(clamp((lt - ts) / 1.5)); if (lt < ts) continue;
      const side = i % 2 ? 1 : -1, tx = clamp(540 + side * (90 + rnd(i * 3.3) * 330), 240, 840), ty = 1140 - (i / n) * 640 - rnd(i + 5) * 80;
      const drift = Math.max(0, lt - ts - 1.2) * 22;
      const x = lerp(540, tx, p) + Math.sin(lt * 1.3 + i) * 12, y = lerp(1380, ty, p) - drift;
      const rot = lerp(0, (rnd(i + 9) - 0.5) * 1.1, p) + Math.sin(lt * 1.6 + i * 0.7) * 0.08;
      const sc = 0.75 + rnd(i + 17) * 0.35;
      palmLeaf(x, y, 250 * sc, 42 * sc, rot, i * 7 + 1, 0.55 + 0.45 * Math.sin(lt * 2 + i));
    }
    P.tag('HE GAVE AWAY LONG LIFE', 540, 215, lt, 0.15, { bg: TEAL, size: 46 });
    P.tag('2,000 YEARS', 540, 345, lt, tTwo - t11, { bg: GOLD, fg: '#2A2236', size: 76, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tSongs, 'swell', { gain: 0.22, dur: 2.2 });
  cue(tTwo + 0.02, 'sparkle', { gain: 0.2 });

  // 12 ── c4: continuity map (captions off)
  const tAsk = L(13) - 0.3;
  S('c4-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Dharmapuri paints in, 24 / 38, next stop Salem (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 24, lt: lt * 1.4, d: d * 1.4 });   // sped up so 24 / 38 + NEXT STOP: SALEM land well inside the shot
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.35 });

  // 13 ── c5: the fruit alone in the dark hall
  const tLoop = Wd('eaten', 13) + 0.25;
  S('c5-ask', tAsk, { cam: [540, 1000], zoom: 0.035, note: 'the gooseberry alone on a green leaf plate on a low table, glowing in the dark lamp-lit timber hall (WOULD YOU?)' }, (lt) => {
    ctx.fillStyle = HALL; ctx.fillRect(-300, -300, W + 600, H + 600);
    const fl = 0.9 + 0.06 * Math.sin(lt * 9) + 0.04 * Math.sin(lt * 23);
    glow(540, 900, 760, 0.28 * fl);
    // timber pillars
    for (const [x, w] of [[90, 110], [890, 110]]) { ctx.fillStyle = PILLAR; ctx.fillRect(x, -300, w, H + 600); ctx.fillStyle = P.mix(PILLAR, LAMP, 0.18); ctx.fillRect(x + (x < 540 ? w - 18 : 0), -300, 18, H + 600); ctx.fillStyle = P.mix(PILLAR, '#1A1210', 0.5); ctx.fillRect(x - 14, 330, w + 28, 40); }
    ctx.fillStyle = P.mix(PILLAR, '#1A1210', 0.4); ctx.fillRect(-300, 250, W + 600, 70);
    // floor + low table
    ctx.fillStyle = '#211A18'; ctx.fillRect(-300, 1230, W + 600, H);
    ctx.fillStyle = '#4A3022'; ctx.fillRect(300, 1100, 480, 34); ctx.fillStyle = '#3A251A'; ctx.fillRect(330, 1134, 30, 110); ctx.fillRect(720, 1134, 30, 110);
    // green leaf plate
    ctx.fillStyle = '#3F6B34'; ctx.beginPath(); ctx.ellipse(540, 1096, 190, 34, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5C8A44'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(370, 1096); ctx.lineTo(710, 1096); ctx.stroke();
    // a small oil lamp at the table's end
    ctx.fillStyle = '#7E4A2A'; ctx.beginPath(); ctx.ellipse(745, 1096, 30, 10, 0, 0, Math.PI); ctx.fill();
    glow(745, 1070, 120, 0.5 * fl);
    ctx.fillStyle = '#F7A23A'; ctx.beginPath(); ctx.ellipse(745, 1078 - 4 * fl, 8, 18 * fl, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFE7A0'; ctx.beginPath(); ctx.ellipse(745, 1082, 4, 8, 0, 0, TAU); ctx.fill();
    gooseberry(540, 1030, 62, lt, { glow: 0.85 + 0.15 * Math.sin(lt * 3), spin: 0.2 });
    P.vignette(0.55);
    P.tag('WOULD YOU?', 540, 300, lt, 0.12, { bg: TEAL, size: 84 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.05, 'sparkle', { gain: 0.14 });

  // 13b ── c6 LOOP: the a1 fall again, so the end cuts straight back into frame 0
  S('c6-loop', tLoop, { cam: [540, 860], zoom: 0.05, note: "LOOP: a1Fall again (frame 0's composition): the gooseberry tumbling down the dark rock cleft toward camera -> rewatch loop" }, (lt, d) => {
    // eased clock that lands exactly on a1's time 0 at the cut back to frame 0 (a1Fall is defined from lt = -0.5)
    const r = d - lt, A = 0.5;
    a1Fall(-A * (1 - Math.exp(-r / A))); P.grain(); P.border();
  });
  cue(tLoop, 'thud', { gain: 0.18 });
  cue(tLoop + 0.1, 'whoosh', { gain: 0.12 });
}
