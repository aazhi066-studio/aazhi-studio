// v37 part A: lines 0-2 (0 .. L(3)). HOOK: extreme close-up, one red-headed match scrapes a dark strip and FLARES at camera (0.0);
// a long row of small faceless children seen from behind at a low bench under a white sun, small hands flying over blank
// matchboxes (CHILDREN?); thousands of tiny match flames light up across a dusk India-shaped glow field, spreading out from the
// far south (ILLUSTRATION). Line 1 (series concept, calm): the 38-district Tamil Nadu map on a cream poster, AAZHI 38 +
// THE TAMIL NADU JOURNEY, every outline pulses south -> north, the 4 painted districts glow. Line 2: hot white-sun Virudhunagar
// plain (black soil, palmyras) with the STOP 5 / 38 ticket, then an iris into the map zoom on Virudhunagar.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

const OCHRE = '#C98A3A', TEALG = '#2F7D6B';
const STRIKE = ['#1A0F12', '#2C1418', '#46201C', '#6A2E1E'];           // dark warm close-up
const HOT = ['#FBF6E6', '#F6EBCB', '#F0DCA6', '#E8C98A'];              // bleached white-hot sky
const DUSK = ['#141A33', '#22234A', '#3A2A55', '#5E3654', '#8A4A4E'];  // dusk over India
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];                        // poster paper
const SOIL = '#2B2321', SOIL_LT = '#41352E', MATCH_RED = '#C42A22', STICK = '#E9D3A2', HAND = '#B9825A';
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// one flame (teardrop layers), base at (x,y), size s, flicker phase ph
function flame(x, y, s, lt, ph = 0) {
  const f = 1 + 0.08 * Math.sin(lt * 23 + ph) + 0.05 * Math.sin(lt * 37 + ph * 2), lean = Math.sin(lt * 7 + ph) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s * f);
  for (const [c, k] of [[G.orange, 1], [G.sunHot, 0.68], [G.cream, 0.38]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -150 * k);
    ctx.bezierCurveTo(46 * k, -70 * k, 52 * k, 10 * k, 0, 30 * k); ctx.bezierCurveTo(-52 * k, 10 * k, -46 * k, -70 * k, 0, -150 * k); ctx.fill();
  }
  ctx.restore();
}
// one match: stick from (x0,y0) to the head at (x1,y1); w = stick width
function match(x0, y0, x1, y1, w, burnt = 0) {
  const a = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  ctx.fillStyle = '#C9AE7C'; ctx.fillRect(0, w * 0.12, len, w * 0.88 / 2);
  ctx.fillStyle = STICK; ctx.fillRect(0, -w / 2, len, w * 0.9);
  ctx.fillStyle = P.mix(MATCH_RED, '#2A1612', burnt); ctx.beginPath(); ctx.ellipse(len, 0, w * 1.25, w * 0.95, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix('#E2584A', '#4A2A22', burnt); ctx.beginPath(); ctx.ellipse(len - w * 0.2, -w * 0.3, w * 0.55, w * 0.32, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// small faceless child seen from BEHIND, sitting at a low bench. (x,y) = seat point, s scale. Hands move fast at bench top.
function childBack(x, y, s, lt, i, shirt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(lt * 14 + i * 1.7) * 3;
  // forearms + small hands working on the bench top (y ~ -150), moving fast side to side
  for (const side of [-1, 1]) {
    const hx = side * (82 + 16 * Math.sin(lt * 15 + i * 2.1 + side)), hy = -104 + 6 * Math.sin(lt * 19 + i + side * 1.3);
    ctx.strokeStyle = HAND; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(side * 44, -84); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = HAND; ctx.beginPath(); ctx.ellipse(hx, hy, 17, 11, side * 0.25, 0, TAU); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(hx - 11 + k * 7.5, hy - 10, 3.6, 6, 0, 0, TAU); ctx.fill(); }
  }
  // back (shirt), shoulders, faceless head of hair (seen from behind)
  ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(-54, 20); ctx.lineTo(-50, -96 + bob); ctx.quadraticCurveTo(0, -120 + bob, 50, -96 + bob); ctx.lineTo(54, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(shirt, G.ink, 0.25); ctx.fillRect(-4, -104 + bob, 8, 120);
  ctx.fillStyle = '#5A3A28'; ctx.fillRect(-13, -132 + bob, 26, 24);
  ctx.fillStyle = '#2A1E1A'; ctx.beginPath(); ctx.arc(0, -162 + bob, 33, 0, TAU); ctx.fill();
  ctx.restore();
}
// blank matchbox (no label, no writing), open tray shows a few red heads
function matchbox(x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(28,26,34,0.3)'; ctx.fillRect(-26, -8, 60, 26);
  ctx.fillStyle = '#E7D7B0'; ctx.fillRect(-30, -14, 60, 26);
  ctx.fillStyle = '#C8A877'; ctx.fillRect(-30, 8, 60, 4);
  if (open > 0) { ctx.fillStyle = '#D9C49A'; ctx.fillRect(-30 + open * 30, -24, 50, 12); ctx.fillStyle = MATCH_RED; for (let k = 0; k < 5; k++) ctx.fillRect(-24 + open * 30 + k * 9, -26, 6, 6); }
  ctx.restore();
}
// palmyra palm: straight tapered trunk + spiky fan crown. y = ground
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-9, -480); ctx.lineTo(9, -480); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -485); ctx.rotate(Math.sin(lt * 1.1 + x * 0.013) * 0.05);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 1.08 + (i / 10) * Math.PI * 1.16 + Math.sin(lt * 1.5 + i) * 0.04;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -8);
    for (let k = 0; k <= 5; k++) { const b = -0.36 + k * 0.144; ctx.lineTo(Math.cos(b) * (k % 2 ? 100 : 135), Math.sin(b) * (k % 2 ? 100 : 135)); }
    ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill(); ctx.restore();
}
// black-soil plain with perspective furrows from y down; dx scrolls
function blackSoil(y, lt, dx = 0) {
  ctx.fillStyle = SOIL; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.strokeStyle = SOIL_LT; ctx.lineWidth = 6;
  for (let i = -18; i <= 18; i++) { const x0 = 540 + i * 26 + dx * 0.2, x1 = 540 + i * 160 + dx; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, H + 200); ctx.stroke(); }
}

// ---------- India glow field (rough mainland outline, lon/lat; never drawn, only used to place the flames) ----------
const INDIA = [[74.5, 37], [77.8, 35.5], [79.5, 32.5], [81, 30.2], [84, 28.6], [88, 27.9], [88.2, 26.6], [89.8, 26.7], [92, 27.8], [95.5, 29.2],
  [97.3, 28.1], [95.2, 26.5], [94.2, 23.8], [93.2, 22.2], [92.4, 23.7], [92, 24.9], [90, 25.3], [88.7, 24.3], [89, 22], [87, 21.5], [85.5, 20],
  [84, 18.4], [82.3, 16.6], [80.3, 15.5], [80.2, 13.3], [79.8, 11.5], [79.8, 10.3], [78.2, 8.9], [77.5, 8.1], [76.5, 9.4], [75.8, 11.5],
  [74.8, 13], [74, 15], [73.3, 17], [72.8, 19.5], [72.7, 21], [72.5, 22.2], [70.5, 20.8], [68.8, 22.4], [70, 23.4], [68.6, 24.2],
  [70.6, 25.6], [70, 27.6], [72, 29.2], [74, 30.6], [74.6, 32.5], [73.8, 34.6]];
const IK = 34, IX = (lon) => 540 + (lon - 82.6) * IK * 0.93, IY = (lat) => 820 - (lat - 22.4) * IK;
const SIVAKASI = [IX(77.8), IY(9.45)];
let FIELD = null;
function field() {
  if (FIELD) return FIELD;
  const poly = INDIA.map(([a, b]) => [IX(a), IY(b)]), inside = (x, y) => {
    let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    } return c;
  };
  const pts = []; let n = 0; const step = 19;
  for (let y = 140; y < 1460; y += step) for (let x = 40; x < 1040; x += step) {
    n++; const jx = x + (rnd(n * 1.3) - 0.5) * 12, jy = y + (rnd(n * 2.7 + 5) - 0.5) * 12;
    if (!inside(jx, jy)) continue;
    const dist = Math.hypot(jx - SIVAKASI[0], jy - SIVAKASI[1]);
    pts.push({ x: jx, y: jy, d: dist, r: rnd(n * 4.1 + 2), ph: rnd(n * 5.3) * TAU });
  }
  const md = Math.max(...pts.map((p) => p.d)); pts.forEach((p) => (p.k = p.d / md));
  return (FIELD = pts);
}

export function buildA(add, cue) {
  const t = {
    children: Wd('children', 0), matches: Wd('matches', 0), india: Wd('india', 0),
    aazhi: Wd('aazhi', 1), one: Wd('one', 1), every: Wd('every', 1), tamil: Wd('tamil', 1),
    stop: Wd('stop', 2), viru: Wd('virudhunagar', 2),
  };
  const a2 = t.children, a3 = t.matches, a4 = L(1), a5 = Le(1) + 0.04, zoomAt = t.viru - 0.1;

  // A1 · 0.0 HOOK: extreme close-up, the red match head scrapes the dark strip and FLARES toward camera
  add({ id: 'a1-strike', at: 0, cam: [470, 820], zoom: 0.1, note: 'ECU: red match head scrapes dark strip, flares at camera (burst + flash + shake)', draw: (lt) => {
    P.bg(lt, { bands: STRIKE, sun: [470, 760, 260 + 160 * eo(clamp(lt / 0.5))], sunCol: '#7A3420', horizon: 1500 });
    const [sx, sy] = P.shk(lt, 0, 36, 0.55);
    ctx.save(); ctx.translate(sx, sy);
    // striker strip (diagonal, gritty)
    ctx.save(); ctx.translate(540, 1120); ctx.rotate(-0.16);
    ctx.fillStyle = '#3A2418'; ctx.fillRect(-900, -120, 1800, 240);
    ctx.fillStyle = '#5A3524'; ctx.fillRect(-900, -120, 1800, 18);
    for (let i = 0; i < 160; i++) { ctx.fillStyle = i % 3 ? '#24150F' : '#6B4330'; ctx.fillRect(-880 + rnd(i) * 1760, -100 + rnd(i + 40) * 200, 6 + rnd(i + 7) * 8, 6); }
    // scrape mark glowing where the head passed
    const sc = clamp(lt / 0.16); ctx.fillStyle = P.mix(G.orange, '#3A2418', clamp((lt - 0.2) / 0.8)); ctx.fillRect(lerp(260, -120, sc), -40, 380 * sc, 26);
    ctx.restore();
    // the match: head slides left across the strip, then lifts toward camera as it flares
    const hx = lerp(640, 300, eo(clamp(lt / 0.16))) + 60 * eio(clamp((lt - 0.2) / 0.6)), hy = lerp(1060, 1010, clamp(lt / 0.16)) - 260 * eio(clamp((lt - 0.15) / 0.7));
    const lift = 1 + 0.7 * eio(clamp((lt - 0.15) / 0.7));
    ctx.save(); ctx.translate(hx, hy); ctx.scale(lift, lift); ctx.translate(-hx, -hy);
    match(hx + 900, hy + 620, hx, hy, 44, clamp((lt - 0.3) / 0.6) * 0.6);
    ctx.restore();
    // sparks flying out of the strike
    for (let i = 0; i < 26; i++) {
      const u = lt - rnd(i) * 0.12; if (u < 0 || u > 0.7) continue;
      const a = -Math.PI * (0.15 + 0.85 * rnd(i + 11)), sp = 900 + 900 * rnd(i + 23), x = 360 + Math.cos(a) * sp * u, y = 1030 + Math.sin(a) * sp * u + 900 * u * u;
      ctx.fillStyle = i % 3 ? G.sunHot : G.cream; ctx.globalAlpha = 1 - u / 0.7; ctx.beginPath(); ctx.arc(x, y, 10 * (1 - u), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    // the flame: grows and pushes toward camera
    const fs = lerp(1.7, 3.4, eo(clamp(lt / 0.55))) * lift;
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(hx, hy - 90 * fs * 0.6, 160 * fs * 0.7, 0, TAU); ctx.fill(); ctx.restore();
    flame(hx, hy - 10, fs, lt, 0);
    P.burst(hx, hy - 120, lt, -0.12, { col: G.orange, r: 760, n: 16 });
    P.burst(hx, hy - 120, lt, -0.05, { col: G.cream, r: 440, n: 12 });
    ctx.restore();
    P.flash(0.45 * (1 - clamp(lt / 0.2)), G.cream);
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(0, 'sizzle', { gain: 0.9 }); cue(0, 'slam', { gain: 0.8 }); cue(0.05, 'pop', { gain: 0.6 });

  // A2 · "children": a long row of small faceless children from behind at a low bench under a white sun, hands flying
  add({ id: 'a2-bench', at: a2, cam: [540, 980], zoom: 0.08, note: 'row of small faceless children from behind at a low bench, white sun, hands fast over blank matchboxes, CHILDREN?', draw: (lt) => {
    P.bg(lt, { bands: HOT, sun: [760, 360, 230], sunCol: '#FFFDF4', horizon: 860 });
    // far flat-roof town wall + sand yard
    ctx.fillStyle = '#E2C894'; ctx.fillRect(-300, 760, W + 600, 120);
    ctx.fillStyle = '#D4B47C'; for (let i = 0; i < 9; i++) ctx.fillRect(-200 + i * 170 + ((lt * 30) % 170), 700 + (i % 3) * 18, 130, 180);
    ctx.fillStyle = '#D9B77D'; ctx.fillRect(-300, 870, W + 600, H);
    const pan = -lt * 70;
    // bench (long, in perspective, receding to the right)
    const bx0 = -260 + pan, by0 = 1180, bx1 = 1300 + pan * 0.5, by1 = 900;
    ctx.fillStyle = '#8A5A34'; ctx.beginPath(); ctx.moveTo(bx0, by0 - 30); ctx.lineTo(bx1, by1 - 10); ctx.lineTo(bx1, by1 + 30); ctx.lineTo(bx0, by0 + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#A8723F'; ctx.beginPath(); ctx.moveTo(bx0, by0 - 300); ctx.lineTo(bx1, by1 - 100); ctx.lineTo(bx1, by1 - 10); ctx.lineTo(bx0, by0 - 30); ctx.closePath(); ctx.fill();
    // matchboxes on the bench surface
    for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(bx0, bx1, u) + 20, y = lerp(by0 - 175, by1 - 60, u), s = lerp(2.0, 0.7, u); matchbox(x, y, s, i % 3 === 0 ? 0.5 + 0.5 * Math.sin(lt * 12 + i) : 0); }
    // the row of children (near-left big -> far-right small)
    const shirts = ['#6E8A7A', '#B0724A', '#7D5A6E', '#C9A25A', '#5F7392', '#9A5A44', '#6E8A7A', '#B0724A', '#7D5A6E'];
    for (let i = 8; i >= 0; i--) {
      const u = i / 8, s = lerp(2.2, 0.7, Math.pow(u, 0.7)), x = lerp(bx0 + 420, bx1 - 140, Math.pow(u, 0.75)), bt = lerp(by0 - 70, by1 - 26, (x - bx0) / (bx1 - bx0)), y = bt + 100 * s;
      childBack(x, y, s, lt, i, shirts[i]);
    }
    P.tag('CHILDREN?', 540, 300, lt, 0.05, { size: 72, bg: G.crimson });
    P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.5 }); cue(a2 + 0.12, 'tock', { gain: 0.45 });

  // A3 · "the matches that lit India": tiny match flames light up across a dusk India-shaped glow field, out from the far south
  add({ id: 'a3-glow', at: a3, cam: [540, 820], zoom: 0.05, note: 'dusk: thousands of tiny match flames light up in the shape of India (no borders), spreading from the far south, ILLUSTRATION', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: null, horizon: 1700 });
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.25 + 0.2 * Math.sin(lt * 3 + i)})`; ctx.fillRect(60 + rnd(i + 3) * 960, 70 + rnd(i + 77) * 260, 3, 3); }
    const rise = 50 * (1 - eo(clamp(lt / 1.2))), pts = field(), span = Math.max(0.8, Math.min(1.1, d - 0.7));
    ctx.save(); ctx.translate(0, rise);
    // soft warm glow under lit areas
    ctx.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      const on = clamp((lt - p.k * span - p.r * 0.15) / 0.18); if (on <= 0 || (p.r > 0.35)) continue;
      ctx.fillStyle = `rgba(235,122,43,${0.16 * on})`; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of pts) {
      const on = clamp((lt - p.k * span - p.r * 0.15) / 0.18), fl = 0.8 + 0.2 * Math.sin(lt * 18 + p.ph);
      if (on <= 0) { ctx.fillStyle = 'rgba(246,236,210,0.10)'; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); continue; }
      const r = (4.4 + 2.4 * p.r) * eob(on) * fl;
      ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 2.4); ctx.quadraticCurveTo(p.x + r, p.y, p.x, p.y + r * 0.8); ctx.quadraticCurveTo(p.x - r, p.y, p.x, p.y - r * 2.4); ctx.fill();
      ctx.fillStyle = G.sun; ctx.beginPath(); ctx.arc(p.x, p.y - r * 0.2, r * 0.5, 0, TAU); ctx.fill();
    }
    // the first flame in the far south (the single match)
    flame(SIVAKASI[0], SIVAKASI[1] + 8, 0.22 * eob(clamp(lt / 0.3)), lt, 1);
    const ring = clamp(lt / 0.8); ctx.strokeStyle = `rgba(255,209,92,${0.7 * (1 - ring)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(SIVAKASI[0], SIVAKASI[1] - 10, 30 + ring * 160, 0, TAU); ctx.stroke();
    ctx.restore();
    P.tag('ILLUSTRATION', 540, 1400, lt, 0.2, { size: 50, bg: G.navy, rot: 0.02 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3, 'sparkle', { gain: 0.7 }); cue(a3 + 0.4, 'swell', { gain: 0.5, dur: 1.4 });

  // A4 · line 1, series concept (calm, ~4.4 s): the 38-district map on a cream poster, AAZHI 38, every outline pulses S -> N
  let ORDER = null;
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-4 painted), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, EVERY DISTRICT', draw: (lt, d) => {
    P.bg(lt, { bands: CREAM, sun: [540, 900, 520], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    const rise = eo(clamp(lt / 0.7)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: G.orange };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 90, y: 380 + (1 - rise) * 60, w: 900, h: 1060 }, done: [1, 2, 3, 4], current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    // every district pulses one by one, south -> north
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.034) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.55; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = G.crimson; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    // the 4 painted districts glow (gentle pulse; stronger once the sweep has passed)
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of [1, 2, 3, 4]) ctx.stroke(TN.d[ep].path);
    ctx.restore();
    ctx.restore();
    // a small flame waits on the next district (Virudhunagar)
    const [fx, fy] = labelXY(TN, v, 5), fa = clamp((lt - ev - 1.6) / 0.4);
    if (fa > 0) { ctx.save(); ctx.globalAlpha = fa; flame(fx, fy + 10, 0.32 * eob(fa), lt, 2); ctx.restore(); }
    // title
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 200 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, G.crimson, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 318, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1420, lt, ev, { size: 52, bg: G.navy, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: hot white-sun Virudhunagar plain (black soil, palmyras) + STOP 5 / 38 ticket; iris into the map zoom
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 900], zoom: 0.02, note: 'white-sun black-soil plain with palmyras + STOP 5/38 ticket, iris into drawZoom on Virudhunagar at the name', draw: (lt, d) => {
    const zt = zoomAt - a5;
    P.bg(lt, { bands: HOT, sun: [540, 560, 300], sunCol: '#FFFDF2', horizon: 1000 });
    // heat shimmer lines
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = 900 + k * 18 + Math.sin(x * 0.03 + lt * 6 + k) * 4; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#D8BE8A'; ctx.fillRect(-300, 960, W + 600, 60);
    for (let i = 0; i < 6; i++) palmyra(70 + i * 190 + (i % 2) * 40 - lt * 25, 1000 + sl(lt, 0.03 * i, 0.5, 200), 0.45 + (i % 3) * 0.07, lt, '#4B3A2E');
    blackSoil(1010, lt, -lt * 50);
    palmyra(990 - lt * 40, 1520, 1.15, lt, G.ink);
    ctx.save(); ctx.translate(540, 1250); ctx.scale(1.7, 1.7); P.ticket(0, 0, lt, t.stop - a5, 5); ctx.restore();
    // iris reveal into the map zoom
    if (lt > zt) {
      const z = lt - zt, r = 40 + 1400 * eio(clamp(z / 0.35));
      ctx.save(); ctx.beginPath(); ctx.arc(540, 1250, r, 0, TAU); ctx.clip();
      drawZoom(ctx, TNS.TN, { ep: 5, lt: z, d: Math.min(d, L(3) - a5) - zt });
      ctx.restore();
      if (z < 0.35) { ctx.save(); ctx.strokeStyle = G.cream; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(540, 1250, r, 0, TAU); ctx.stroke(); ctx.restore(); }
    } else { P.grain(); P.border(); }
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.3, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.6 }); cue(t.viru + 0.7, 'sparkle', { gain: 0.6 });
}
