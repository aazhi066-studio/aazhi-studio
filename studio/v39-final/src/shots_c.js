// v39 part C: lines 6-10 (L(6) -> end). Keezhadi reimagined at sunset (brick houses + drain, age ruler stretching deeper) ->
// CRITICS beside a trench wall, the pot layer and the charcoal layer slide apart with a '?' in the gap ->
// 2025 over a navy sky, plain cream colonnaded building slides up -> blank report sheets drop onto a stack, REVISE mark slams ->
// '~580 BC' vs 'LATER?' cards tilting over the soil bands (STILL ARGUED) -> continuity map 7 / 38 ->
// the shard big in the centre (OLDER? / OR NOT?, arrow to captions) -> camera sinks through the soil bands and the top loam
// slides shut over the first brick corner on 'layer' (loops to frame 0, where that band splits open).
// Content rules: faceless flat figures only, no flags/emblems, no writing (ruled blank lines; pot marks = abstract strokes).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const LOAM = '#3B2A1E', LAT = '#9C4A2F', OCHRE = '#C98A3E', UMBER = '#6B4A2E', SAND = '#D9C49A';
const BRICK = '#B5523A', BRICK_DK = '#8E3C29', MORTAR = '#D8B48A', RING = '#C0673F';
const TEAL = '#3E8C96', CRITIC = '#5E7F86', NAVY = '#22355E', CAVITY = '#1E1510';
const POT_RED = '#A8432B', POT_BLK = '#1C1714';
const HILL_A = '#7E98B2', HILL_B = '#5F7C99';
const NAVYSKY = ['#141F3A', '#1A2A4C', '#22355E', '#2D4470'];

// ---------- local shapes ----------
// wavy dark line between two soil bands
function seam(y, ph = 0, col = 'rgba(20,12,8,0.55)', w = 5) {
  ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 24) { const yy = y + Math.sin(x * 0.011 + ph) * 7 + Math.sin(x * 0.031 + ph * 2) * 3; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
// one flat soil band from y0 to y1 with a few pebbles (seeded)
function band(y0, y1, col, seed, x0 = -300, x1 = W + 300) {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = P.mix(col, '#000000', 0.22);
  const n = Math.max(3, Math.floor((y1 - y0) / 40));
  for (let i = 0; i < n; i++) {
    const x = x0 + 300 + rnd(seed * 13 + i) * (Math.min(x1, W) - Math.max(x0, 0) - 40), y = y0 + 16 + rnd(seed * 7 + i * 3) * Math.max(8, y1 - y0 - 32);
    ctx.beginPath(); ctx.ellipse(x, y, 7 + rnd(i + seed) * 12, 4 + rnd(i * 2 + seed) * 6, 0, 0, TAU); ctx.fill();
  }
}
// brick fill: rect with courses and staggered joints
function bricks(x, y, w, h, col = BRICK, ch = 24, bw = 58) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P.mix(col, MORTAR, 0.55);
  for (let r = 0; r * ch < h; r++) {
    const yy = y + h - (r + 1) * ch; ctx.fillRect(x, yy, w, 3);
    for (let xx = x + ((r % 2) * bw) / 2; xx < x + w; xx += bw) ctx.fillRect(xx, yy, 3, ch);
  }
  ctx.restore();
}
// red-brick wall corner (ruined stepped top), corner edge at (cx, by) bottom; front face to the left, side face receding right
function brickCorner(cx, by, s = 1) {
  ctx.save(); ctx.translate(cx, by); ctx.scale(s, s);
  const h = 600, wl = 380, wr = 330;
  const steps = [0, 0, 24, 24, 48, 24, 72, 48];
  // front face (left), stepped top
  ctx.save(); ctx.beginPath(); ctx.moveTo(-wl, 0);
  for (let i = 0; i < 8; i++) { const x0 = -wl + (i * wl) / 8, x1 = -wl + ((i + 1) * wl) / 8, top = -h + 120 - steps[7 - i] * 1.5 + (i > 5 ? -80 : 0); ctx.lineTo(x0, top); ctx.lineTo(x1, top); }
  ctx.lineTo(0, -h); ctx.lineTo(0, 0); ctx.closePath(); ctx.clip();
  bricks(-wl, -h - 10, wl, h + 10, BRICK, 28, 64); ctx.restore();
  // side face (right), skewed back
  ctx.save(); ctx.transform(1, -0.3, 0, 1, 0, 0);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -h);
  for (let i = 0; i < 6; i++) { const x0 = (i * wr) / 6, x1 = ((i + 1) * wr) / 6; ctx.lineTo(x0, -h + i * 30); ctx.lineTo(x1, -h + i * 30); }
  ctx.lineTo(wr, 0); ctx.closePath(); ctx.clip();
  bricks(0, -h - 10, wr, h + 10, BRICK_DK, 28, 64); ctx.restore();
  // corner edge highlight
  ctx.fillStyle = 'rgba(246,236,210,0.25)'; ctx.fillRect(-4, -h, 6, h);
  ctx.restore();
}
// black-and-red ware shard, abstract scratch strokes (never letters). centred at (x, y), ~440 px wide at s = 1
function shard(x, y, s = 1, rot = 0, draw = 1, seed = 3) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const outline = [[-220, -120], [-120, -150], [-10, -158], [110, -148], [205, -118], [190, -40], [214, 30], [160, 110], [70, 128], [20, 96], [-60, 140], [-150, 112], [-206, 40], [-190, -30]];
  const path = () => { ctx.beginPath(); outline.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); };
  ctx.save(); ctx.translate(14, 18); path(); ctx.fillStyle = 'rgba(8,5,3,0.5)'; ctx.fill(); ctx.restore();
  path(); ctx.fillStyle = POT_RED; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = POT_BLK; ctx.beginPath(); ctx.moveTo(-260, -200); ctx.lineTo(260, -200); ctx.lineTo(260, -96); ctx.quadraticCurveTo(0, -70, -260, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,180,0.12)'; ctx.beginPath(); ctx.ellipse(-60, 10, 150, 50, -0.1, 0, TAU); ctx.fill();
  ctx.restore();
  // abstract scratch strokes: a few short random lines, drawn on progressively
  ctx.strokeStyle = '#EBD6B4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const n = 7;
  for (let i = 0; i < n; i++) {
    const k = clamp(draw * n - i); if (k <= 0) break;
    const sx = -150 + rnd(seed + i * 5) * 290, sy = -40 + rnd(seed + i * 9 + 1) * 120, a = -1.2 + rnd(seed + i * 3 + 2) * 2.4, l = 30 + rnd(seed + i * 7) * 40;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * l * k, sy + Math.sin(a) * l * k); ctx.stroke();
  }
  ctx.restore();
}
// charcoal lump with a faint orange glow
function charcoal(x, y, s = 1, lt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = 0.35 + 0.15 * Math.sin(lt * 3);
  const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 90); rg.addColorStop(0, `rgba(255,140,50,${g})`); rg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 90, 0, TAU); ctx.fill();
  ctx.fillStyle = '#141110'; ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(-18, -28); ctx.lineTo(14, -30); ctx.lineTo(36, -10); ctx.lineTo(30, 20); ctx.lineTo(-4, 28); ctx.lineTo(-30, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,150,60,${g + 0.2})`; ctx.fillRect(-10, -4, 16, 3); ctx.fillRect(6, 8, 12, 3);
  ctx.restore();
}
// low brick house: brick body, darker flat roof slab, dark doorway + small window
function house(x, by, w, h) {
  bricks(x, by - h, w, h, BRICK, 20, 46);
  ctx.fillStyle = BRICK_DK; ctx.fillRect(x - 14, by - h - 22, w + 28, 26);
  ctx.fillStyle = '#3A1D14'; ctx.fillRect(x + w * 0.38, by - h * 0.55, w * 0.22, h * 0.55);
  ctx.fillRect(x + w * 0.72, by - h * 0.72, w * 0.14, h * 0.16);
}
// plain cream colonnaded building (no emblem, no lettering), bottom centre (cx, by)
function colonnade(cx, by, s = 1) {
  ctx.save(); ctx.translate(cx, by); ctx.scale(s, s);
  const cr = '#EDE2C6', sh = '#C9BC9C', dk = '#A39678';
  ctx.fillStyle = dk; ctx.fillRect(-440, -30, 880, 30); ctx.fillStyle = sh; ctx.fillRect(-420, -60, 840, 30); ctx.fillStyle = cr; ctx.fillRect(-400, -86, 800, 26);
  ctx.fillStyle = '#5E6E86'; ctx.fillRect(-370, -386, 740, 300);
  for (let i = 0; i < 7; i++) {
    const x = -360 + i * 120; ctx.fillStyle = cr; ctx.fillRect(x - 26, -386, 52, 300); ctx.fillStyle = sh; ctx.fillRect(x + 12, -386, 14, 300);
    ctx.fillStyle = cr; ctx.fillRect(x - 36, -404, 72, 20); ctx.fillRect(x - 34, -100, 68, 16);
  }
  ctx.fillStyle = cr; ctx.fillRect(-410, -470, 820, 70); ctx.fillStyle = sh; ctx.fillRect(-410, -414, 820, 12);
  ctx.fillStyle = cr; ctx.fillRect(-300, -520, 600, 52); ctx.fillStyle = sh; ctx.fillRect(-300, -478, 600, 10);
  ctx.restore();
}
// blank report sheet (ruled lines only)
function sheet(x, y, rot, w = 560, h = 720) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(5,8,16,0.45)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 16, w, h);
  ctx.fillStyle = '#F4EAD0'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(34,53,94,0.28)'; for (let yy = -h / 2 + 110; yy < h / 2 - 40; yy += 40) ctx.fillRect(-w / 2 + 50, yy, w - 100, 3);
  ctx.fillStyle = 'rgba(34,53,94,0.45)'; ctx.fillRect(-w / 2 + 50, -h / 2 + 50, w * 0.4, 8);
  ctx.restore();
}
// cream card with a short word (tag-like), tilting
function card(text, x, y, rot, col, w = 400, h = 260, size = 78) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = G.ink; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);
  ctx.fillStyle = G.cream; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.strokeRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36); ctx.setLineDash([]);
  P.title(text, 0, 4, size, col, { shadow: null, track: 2 });
  ctx.restore();
}
// coconut grove strip standing on ground line y
function grove(y, lt, s = 0.55, col = '#22402C') {
  const xs = [40, 170, 300, 470, 610, 760, 900, 1030];
  xs.forEach((x, i) => P.palm(x - 40, y + 4, s * (0.8 + rnd(i + 2) * 0.4), lt + i, col));
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t6 = L(6), tOld6 = Wd('older', 6);
  const t7 = L(7), tLet = Wd('letters', 7), tSame = Wd('same', 7);
  const t8 = L(8), tArch = Wd('archaeological', 8), tAsk = Wd('asked', 8) - 0.1, tRev = Wd('revised', 8), tDate = Wd('date', 8) - 0.1;
  const tMap = L(9) - 0.05;
  const t10 = L(10), tNot = Wd('not', 10), tBelow = Wd('below', 10), tWatch = Wd('watch', 10), tLayer = Wd('layer', 10);

  // 1 ── the buried town reimagined at sunset, age ruler stretching deeper (FAR OLDER?) ─────────────────────────────
  S('c_town', t6, { cam: [540, 900], zoom: 0.04, note: 'sunset poster: Keezhadi reimagined, low brick houses with courses, a brick drain with teal water in front, coconut palms, blue hills; an age ruler at the right stretches deeper, marker sliding down; FAR OLDER? tag' }, (lt, d) => {
    P.bg(lt, { horizon: 1100, sun: [330, 560, 170] });
    P.hills(1010, HILL_A, 2, 70); P.hills(1060, HILL_B, 5, 50);
    P.palm(60, 1110, 0.95, lt, '#2A3A2A'); P.palm(560, 1100, 0.85, lt + 1, '#2A3A2A'); P.palm(700, 1115, 0.7, lt + 2, '#2A3A2A');
    ctx.fillStyle = SAND; ctx.fillRect(-300, 1100, W + 600, H);
    const up = (1 - P.inn(lt, 0, 0.9)) * 140;
    ctx.save(); ctx.translate(0, up);
    house(110, 1190, 250, 250); house(400, 1190, 300, 330); house(740, 1190, 150, 210);
    ctx.restore();
    ctx.fillStyle = '#C8B07E'; ctx.fillRect(-300, 1190, W + 600, H);
    // brick U-channel drain running across
    bricks(-300, 1240, W + 600, 26, BRICK_DK, 13, 40);
    ctx.fillStyle = TEAL; ctx.fillRect(-300, 1266, W + 600, 30);
    ctx.fillStyle = 'rgba(234,242,228,0.8)';
    for (let i = 0; i < 6; i++) { const gx = ((i * 190 + lt * 70) % (W + 200)) - 100; ctx.fillRect(gx, 1276, 50, 5); }
    bricks(-300, 1296, W + 600, 30, BRICK, 15, 40);
    ctx.fillStyle = '#B79D6C'; ctx.fillRect(-300, 1326, W + 600, H);
    // age ruler (no numbers), stretching deeper
    const yEnd = lerp(760, 1430, eio(clamp(lt / (d * 0.85))));
    ctx.fillStyle = G.ink; ctx.fillRect(966, 238, 36, yEnd - 230);
    ctx.fillStyle = G.cream; ctx.fillRect(960, 230, 36, yEnd - 230);
    ctx.fillStyle = G.ink; for (let y = 260; y < yEnd - 10; y += 34) ctx.fillRect(960, y, (Math.round((y - 260) / 34) % 3 === 0) ? 26 : 14, 4);
    const my = lerp(380, yEnd - 50, eio(clamp((lt - 0.3) / (d * 0.8))));
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.moveTo(950, my); ctx.lineTo(904, my - 28); ctx.lineTo(904, my + 28); ctx.closePath(); ctx.fill();
    P.tag('FAR OLDER?', 470, 330, lt, tOld6 - t6, { size: 66 });
    P.grain(); P.border();
  });
  cue(t6, 'swell', { gain: 0.35 });

  // 2 ── CRITICS beside the trench wall; the pot layer and the charcoal layer slide apart, '?' in the gap ──────────────
  S('c_critics', t7, { cam: [560, 960], zoom: 0.04, note: 'trench-wall cross-section under a coconut grove; two faceless grey-teal critics stand on the trench floor pointing at it; on "letters" the pot-sherd (ochre) layer slides up and the charcoal (umber) layer slides down, dashed cream arrows + big ? in the gap; CRITICS, SAME LAYER?' }, (lt, d) => {
    P.bg(lt, { bands: P.DAY, sun: [820, 220, 80], horizon: 380 });
    P.hills(330, HILL_A, 3, 50);
    const k = eio(clamp((lt - (tLet - t7)) / 0.7)), off = 110 * k;
    // lower stack (charcoal layer + sand), moves down
    ctx.save(); ctx.translate(0, off);
    band(940, 1140, UMBER, 4); band(1140, 2300, SAND, 5); seam(1140, 1.3);
    charcoal(790, 1040, 1.1, lt);
    ctx.restore();
    // gap
    if (off > 0) { ctx.fillStyle = CAVITY; ctx.fillRect(-300, 940 - off, W + 600, off * 2); }
    // upper stack (grove, loam, laterite, pot layer), moves up
    ctx.save(); ctx.translate(0, -off);
    grove(400, lt, 0.5);
    band(400, 580, LOAM, 1); band(580, 760, LAT, 2); band(760, 940, OCHRE, 3);
    seam(400, 0.2, 'rgba(20,12,8,0.6)', 6); seam(580, 0.7); seam(760, 2.1);
    shard(450, 850, 0.32, -0.15, 1, 11);
    ctx.restore();
    // dashed cream arrows between pot and charcoal + '?'
    const a = clamp((lt - (tLet - t7) - 0.5) / 0.4);
    P.arrow(450, 900 - off, 450, 990 + off, a, G.cream, 12);
    P.arrow(790, 990 + off, 790, 900 - off, a, G.cream, 12);
    const q = P.pop(lt, tLet - t7 + 0.55);
    if (q > 0) P.title('?', 620, 945 + Math.sin(lt * 2) * 6, 210 * q, G.cream, { shadow: G.ink });
    // critics on the trench floor, pointing at the wall
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(230, 1436, 220, 18, 0, 0, TAU); ctx.fill();
    P.person(140, 1430, 0.9, { col: CRITIC, pose: 'point', t: lt });
    P.person(330, 1440, 0.78, { col: P.mix(CRITIC, '#000000', 0.15), pose: Math.sin(lt * 1.5) > -0.2 ? 'point' : 'stand', t: lt });
    P.tag('CRITICS', 300, 210, lt, 0.25, { bg: CRITIC, size: 54 });
    P.tag('SAME LAYER?', 760, 1330, lt, tSame - t7, { size: 58 });
    P.grain(); P.border();
  });
  cue(tLet, 'tock', { gain: 0.5 });

  // 3 ── 2025 over a navy sky; a plain cream colonnaded building slides up (ARCHAEOLOGICAL SURVEY) ──────────────────────
  S('c_2025', t8, { cam: [540, 820], zoom: 0.04, note: 'big 2025 title over navy banded sky with faint stars; on "Archaeological" a plain cream colonnaded building (no emblem) slides up from below; ARCHAEOLOGICAL SURVEY tag' }, (lt, d) => {
    P.bg(lt, { bands: NAVYSKY, sun: [850, 300, 60], sunCol: '#E9E1C8', horizon: 1300 });
    for (let i = 0; i < 40; i++) { const x = rnd(i + 40) * W, y = 120 + rnd(i + 140) * 800; ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 2 + i)})`; ctx.fillRect(x, y, 4, 4); }
    const ty = lerp(470, 420, eo(clamp(lt / d)));
    P.title('2025', 540, ty, 250, G.cream, { sc: P.pop(lt, 0.05, 0.4), track: 8 });
    const b = P.inn(lt, tArch - t8, 0.8);
    if (b > 0) colonnade(540, lerp(1900, 1300, b), 0.95);
    ctx.fillStyle = '#18213A'; ctx.fillRect(-300, 1300, W + 600, H);
    ctx.fillStyle = '#212C48'; ctx.fillRect(-300, 1300, W + 600, 14);
    P.tag('ARCHAEOLOGICAL SURVEY', 540, 1400, lt, tArch - t8 + 0.35, { size: 44, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tArch, 'slide', { gain: 0.4 });

  // 4 ── blank report sheets drop onto a stack; the top one gets the red REVISE mark ─────────────────────────────────
  S('c_revise', tAsk, { cam: [540, 800], zoom: 0.04, note: 'navy desk, top-down: blank ruled report sheets drop one by one onto a stack; on "revised" a red REVISE mark slams onto the top sheet (burst + shake); no stamp tool shown' }, (lt, d) => {
    const tS = tRev - tAsk + 0.08, [sx, sy] = P.shk(lt, tS, 16, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#1A2645', '#1F2D50', NAVY], sun: null, horizon: 1600 });
    ctx.fillStyle = 'rgba(246,236,210,0.06)'; for (let y = 160; y < 1500; y += 90) ctx.fillRect(-300, y, W + 600, 30);
    P.burst(540, 760, lt, tS, { col: G.orange, r: 480, n: 16 });
    for (let i = 0; i < 5; i++) {
      const t0 = i * 0.18, k = P.inn(lt, t0, 0.35);
      if (lt < t0) break;
      const rot = (rnd(i + 21) - 0.5) * 0.14, dx = (rnd(i + 31) - 0.5) * 40;
      sheet(540 + dx, lerp(-500, 780 - i * 4, k), rot * (1 + (1 - k) * 2));
    }
    // REVISE mark (our only word on the sheets)
    if (lt >= tS) {
      const k = clamp((lt - tS) / 0.14), sc = lerp(1.8, 1, eo(k));
      ctx.save(); ctx.translate(540, 700); ctx.rotate(-0.14); ctx.scale(sc, sc); ctx.globalAlpha = 0.25 + 0.65 * k;
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-250, -80, 500, 160, 16); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-232, -62, 464, 124, 10); ctx.stroke();
      P.title('REVISE', 0, 4, 104, G.crimson, { shadow: null, track: 8 });
      ctx.restore();
    }
    ctx.restore();
    P.grain(); P.border();
  });
  cue(tRev + 0.08, 'slam', { gain: 0.6 });

  // 5 ── '~580 BC' vs 'LATER?' cards tilting back and forth over the soil bands (STILL ARGUED) ──────────────────────
  S('c_argued', tDate, { cam: [540, 820], zoom: 0.03, note: 'soil-band backdrop drifting; ~580 BC card slides in from the left, LATER? card from the right, both tilting back and forth out of phase (no scale); STILL ARGUED tag' }, (lt, d) => {
    P.bg(lt, { bands: [LOAM], sun: null });
    const dy = -lt * 30;
    band(-200 + dy, 420 + dy, LOAM, 1); band(420 + dy, 700 + dy, LAT, 2); band(700 + dy, 980 + dy, OCHRE, 3); band(980 + dy, 1260 + dy, UMBER, 4); band(1260 + dy, 2200, SAND, 5);
    [420, 700, 980, 1260].forEach((y, i) => seam(y + dy, i * 0.9));
    ctx.fillStyle = 'rgba(14,10,8,0.35)'; ctx.fillRect(-300, -300, W + 600, H + 600);
    const inL = P.inn(lt, 0, 0.5), inR = P.inn(lt, 0.15, 0.5);
    card('~580 BC', lerp(-300, 290, inL), 700 + Math.sin(lt * 2.4) * 18, Math.sin(lt * 2.4) * 0.14, G.ink, 420, 250, 76);
    card('LATER?', lerp(1380, 790, inR), 700 - Math.sin(lt * 2.4) * 18, -Math.sin(lt * 2.4 + 0.6) * 0.14, G.crimson, 400, 250, 80);
    P.tag('STILL ARGUED', 540, 1120, lt, 0.4, { size: 62, bg: G.ink });
    P.grain(); P.border();
  });
  cue(tDate, 'whoosh', { gain: 0.3 });

  // 6 ── continuity map, 7 / 38, next stop Madurai ───────────────────────────────────────────────────────────────
  S('c_map38', tMap, { nocap: true, zoom: 0.02, note: 'continuity map, Sivaganga paints after the first six, 7 / 38, next stop Madurai' }, (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 7, lt, d }));
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 2.0, 'bell', { gain: 0.55 });

  // 7 ── the shard big in the centre: OLDER? / OR NOT?, arrow down to the captions ─────────────────────────────────
  S('c_ornot', t10, { cam: [540, 820], zoom: 0.04, note: 'dark soil bands drifting; the black-and-red shard (abstract scratches) big in the centre, slowly turning; OLDER? tag left, OR NOT? right; cream arrow points down to the captions on "below"' }, (lt, d) => {
    P.bg(lt, { bands: [LOAM], sun: null });
    const dy = lt * 20;
    band(-300 + dy, 500 + dy, LOAM, 6); band(500 + dy, 1150 + dy, UMBER, 7); band(1150 + dy, 2200, LOAM, 8);
    seam(500 + dy, 0.4); seam(1150 + dy, 1.8);
    shard(540, 800, 1.35 * (0.94 + 0.06 * eo(clamp(lt / d))), Math.sin(lt * 0.9) * 0.07, 1, 11);
    P.tag('OLDER?', 280, 330, lt, 0.12, { size: 66 });
    P.tag('OR NOT?', 790, 1120, lt, tNot - t10, { size: 66, bg: CRITIC, rot: 0.04 });
    P.arrow(540, 1200, 540, 1440, clamp((lt - (tBelow - t10)) / 0.35), G.cream, 22);
    P.grain(); P.border();
  });
  cue(t10, 'pop', { gain: 0.35 }); cue(tBelow - 0.05, 'zip', { gain: 0.45 });

  // 8 ── camera sinks from the grove down into the soil; the top loam slides shut over the first brick corner (loop) ─────
  // final framing = frame 0 (shots_a a1 before the strike): grass strip y < 130, loam to 1020 (drawer 330..1020), laterite to 1820, ochre.
  const D0 = 330, D1 = 1020, TRAVEL = 1500;
  S('c_layer_end', tWatch, { cam: [540, 700], zoom: 0.04, note: 'starts on a sunset coconut grove above the ground; camera sinks down into the soil (grass, loam, laterite, ochre) onto an open loam drawer holding a red-brick wall corner; on "layer" the loam slab slides shut over it (thud, dust, shake) = frame 0 framing; loops to frame 0' }, (lt, d) => {
    const tL = tLayer - tWatch, stop = Math.max(0.6, tL - 0.45);
    const sc = TRAVEL * (1 - eio(clamp(lt / stop)));
    const kC = clamp((lt - (tL - 0.42)) / 0.42), slide = lerp(-1250, 0, kC * kC);
    const [sx, sy] = P.shk(lt, tL, 22, 0.45);
    ctx.save(); ctx.translate(sx, sy + sc);
    // sky + sun + hills + coconut grove above the ground
    ctx.fillStyle = P.SUNSET[0]; ctx.fillRect(-300, -2400, W + 600, 2600);
    P.SUNSET.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, -1500 + i * 460 + Math.sin(lt * 0.6 + i) * 4, W + 600, 470); });
    ctx.fillStyle = G.sun; ctx.beginPath(); ctx.arc(330, -760, 160, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(0, 0); P.hills(-40, HILL_A, 2, 80); ctx.restore();
    ctx.fillStyle = HILL_B; ctx.fillRect(-300, -60, W + 600, 200);
    [[60, 1.05], [300, 0.85], [700, 1.0], [930, 0.8]].forEach(([x, s], i) => P.palm(x, 110, s, lt + i, '#22402C'));
    // grass strip (surface)
    ctx.fillStyle = '#3F5A2E'; ctx.fillRect(-300, 40, W + 600, 92);
    for (let i = 0; i < 40; i++) { const gx = i * 30 - 20; ctx.fillStyle = i % 2 ? '#4E6E36' : '#35502A'; ctx.beginPath(); ctx.moveTo(gx, 132); ctx.lineTo(gx + 10 + Math.sin(lt * 4 + i) * 6, 70 + rnd(i) * 30); ctx.lineTo(gx + 22, 132); ctx.fill(); }
    // strata
    band(130, D0, LOAM, 19); band(D1, 1820, LAT, 21); band(1820, 2700, OCHRE, 22);
    seam(1820, 1.4);
    // open drawer: cavity + brick corner standing on the laterite
    ctx.fillStyle = CAVITY; ctx.fillRect(-300, D0, W + 600, D1 - D0);
    ctx.fillStyle = 'rgba(255,170,90,0.10)'; ctx.beginPath(); ctx.ellipse(560, D1 - 220, 480, 220, 0, 0, TAU); ctx.fill();
    brickCorner(590, D1 - 4, 0.9);
    // the loam slab slides in from the left and shuts the drawer
    ctx.save(); ctx.translate(slide, 0);
    band(D0, D1, LOAM, 23, -300, W + 300);
    ctx.strokeStyle = 'rgba(120,90,60,0.5)'; ctx.lineWidth = 4;
    for (let r = 0; r < 6; r++) { const rx = 80 + r * 170; ctx.beginPath(); ctx.moveTo(rx, D0 + 10); ctx.quadraticCurveTo(rx + 40, D0 + 150, rx + 10, D0 + 240 + rnd(r + 4) * 120); ctx.stroke(); }
    ctx.fillStyle = '#5A4130'; ctx.fillRect(W + 300 - 22, D0, 22, D1 - D0);
    ctx.restore();
    // drawer rails
    ctx.fillStyle = 'rgba(20,12,8,0.8)'; ctx.fillRect(-300, D0 - 5, W + 600, 10); ctx.fillRect(-300, D1 - 4, W + 600, 8);
    // dust puffs along the rails when the slab lands
    const dk = clamp((lt - tL) / 0.9);
    if (lt >= tL && dk < 1) {
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - dk); ctx.fillStyle = '#C9A982';
      for (let i = 0; i < 24; i++) { const x = 30 + (i % 12) * 92 + Math.sin(i * 7) * 20, y0 = i < 12 ? D0 : D1, y = y0 + (rnd(i + 3) - 0.5) * 20 - eo(dk) * 50 * rnd(i + 8); ctx.beginPath(); ctx.arc(x, y, (16 + rnd(i) * 20) * (0.5 + eo(dk)), 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
    P.flash(lt >= tL ? 0.45 * (1 - clamp((lt - tL) / 0.2)) : 0, G.cream);
    P.grain(); P.border();
  });
  cue(tWatch, 'slide', { gain: 0.3 }); cue(tLayer, 'thud', { gain: 0.7 });
}
