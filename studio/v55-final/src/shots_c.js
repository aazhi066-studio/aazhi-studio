// v55 part C: lines 8-14 (L(8)=27.277 -> end 47.441). AAZHI 38 #23 Krishnagiri: the women riders on the Sandhanapalli hero stone.
// c1-umbrella  extreme close on the carved round umbrella over the middle relief rider, warm raking light, slow tilt down to her
//              carved (faceless) head and shoulders (UMBRELLA = ROYAL SIGN?)
// c2-ruler     living gouache at dawn: the middle rider (indigo + gold, saffron parasol) stands on a granite boulder ridge, the two
//              others just behind and below, wind in the gold grass (ITS FINDERS THINK / A RULER?). SILENT BEAT 31.65-32.55:
//              no cues, no new tags, only wind + the parasol fringe trembling.
// c3-blank     back on the stone: camera slides along the blank weathered top border band, a raking light finds nothing carved
//              (NO INSCRIPTION / NO NAMES)
// c4-years     the stone alone in gold grass, time-lapse: sun and moon wheel over it, sky cycles day/night, grass rises and falls,
//              lichen spreads (13TH-14TH CENTURY? / ~700 YEARS)
// c5-leaving   dusk wide: a row of other grey hero stones behind (carved women standing beside, waiting); our stone in front:
//              the three riders peel off in colour (stone -> life) and gallop out right over the boulder hills, stone left 'empty'
//              (WAITING / LEAVING)
// c6-map       continuity 23 / 38, next stop Dharmapuri (nocap)
// c7-ask       the empty stone at dusk with one oil lamp, three tiny riders far on the ridge against the afterglow (WHO WAS SHE?)
// c8-loop      a1Rush again, arriving at frame 0's state -> rewatch loop
// Rules: faceless figures, small weapons up only, no text on stones, deterministic (rnd only), key art y 110-1450.
import * as P from './poster.js';
import { heroStone, drawRider, boulderLand, a1Rush } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const BOULDER = '#B8A49A', BOULDER_DK = '#6E5D57', FARHILL = '#8D7E93', EARTH = '#B5532F', GRASS = '#D9B45A', OLIVE = '#4E5A34';
const SKYPALE = '#F2E3C0', DUSK = '#EE9A55', INDIGO = '#2E3A6E', GOLDB = '#E0B24A', SAFFRON = '#E8892B', MAROON = '#8C2F39';
const LEAF = '#4C7A3D', STONE = '#8E8A84', STONE_HI = '#B9B4AC', STONE_DK = '#55524E', LICHEN = '#9AA36A', LAMP = '#F3C66B';
const SHRINE = '#2B2422';

function glow(x, y, r, a, rgb = '243,198,107') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }

// a rounded granite boulder pile (flat gouache: body, shadow side, top-left highlight)
function boulder(x, y, rx, ry, col = BOULDER, dk = BOULDER_DK, seed = 1) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI, 0); ctx.lineTo(x + rx, y + 4); ctx.lineTo(x - rx, y + 4); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.clip();
  ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(x + rx * 0.55, y + ry * 0.1, rx * 0.75, ry * 1.05, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(col, '#FFF4E0', 0.3); ctx.beginPath(); ctx.ellipse(x - rx * 0.35, y - ry * 0.78, rx * 0.35, ry * 0.12, -0.25, 0, TAU); ctx.fill();
  // crack line
  ctx.strokeStyle = P.mix(dk, '#000', 0.2); ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(x - rx * (0.1 + rnd(seed) * 0.3), y - ry * 0.9); ctx.quadraticCurveTo(x, y - ry * 0.4, x - rx * 0.05 + rnd(seed + 1) * 20, y); ctx.stroke();
  ctx.restore();
}

// gold dry grass blades along a band (wind sway), h = blade height multiplier
function grassBand(lt, y0, y1, n, seed, o = {}) {
  const wind = o.wind ?? 1, hk = o.h ?? 1;
  for (let i = 0; i < n; i++) {
    const gx = -40 + rnd(i * 1.7 + seed) * (W + 80), gy = lerp(y0, y1, rnd(i * 2.3 + seed + 4)), s = 0.6 + (gy - y0) / Math.max(1, y1 - y0) * 0.8;
    const h = (40 + rnd(i + seed * 3) * 50) * s * hk, sw = Math.sin(lt * 2.4 * wind + i * 0.7 + gx * 0.01) * 14 * s * wind + 8 * wind * s;
    const col = i % 3 === 0 ? P.mix(GRASS, '#8A6A2A', 0.35) : i % 3 === 1 ? GRASS : P.mix(GRASS, '#F6E2A0', 0.3);
    poly([[gx - 7 * s, gy], [gx + sw, gy - h], [gx + 7 * s, gy]], o.col || col);
  }
}

// small neem / tamarind silhouette
function tree(x, y, s, col = OLIVE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = P.mix(col, '#2A2418', 0.4); ctx.fillRect(-10, -120, 20, 120);
  ctx.fillStyle = col;
  for (const [dx, dy, r] of [[-60, -150, 70], [40, -170, 80], [-10, -220, 80], [70, -120, 55], [-90, -110, 45]]) { ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// oil lamp: little clay saucer + flame (flicker)
function oilLamp(x, y, s, lt, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(0, -40, 220, 0.45 * a * (0.9 + 0.1 * Math.sin(lt * 9)));
  ctx.fillStyle = '#7E4A2A'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 14, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#9A5C34'; ctx.beginPath(); ctx.ellipse(0, -2, 46, 10, 0, 0, TAU); ctx.fill();
  const f = 1 + 0.12 * Math.sin(lt * 13) + 0.06 * Math.sin(lt * 31);
  ctx.fillStyle = '#F7A23A'; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(-12, -30 * f, 2 + Math.sin(lt * 7) * 3, -54 * f); ctx.quadraticCurveTo(12, -28 * f, 10, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFE7A0'; ctx.beginPath(); ctx.ellipse(1, -18, 5, 12 * f, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// dust puffs kicked up behind riders
function dust(x, y, k, s = 1, col = '#D8B48A') {
  for (let i = 0; i < 6; i++) {
    const kk = clamp(k - i * 0.06); if (kk <= 0) continue;
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - kk);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - i * 40 * s - kk * 60 * s, y - kk * 50 * s - rnd(i) * 20 * s, (20 + kk * 50) * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// ---------- c2: the ruler on the dawn ridge ----------
function ridgeScene(lt) {
  boulderLand(lt, { sky: ['#F6D9A6', '#F4C48A', SKYPALE, '#F2E3C0'], y: 1180 });
  // the near boulder ridge the riders stand on (rises from left to right)
  const ry = (x) => 1290 - x * 0.12;
  boulder(-60, 1300, 300, 210, P.mix(BOULDER, '#E8B08A', 0.15), BOULDER_DK, 3);
  boulder(1040, 1180, 280, 260, P.mix(BOULDER, '#E8B08A', 0.15), BOULDER_DK, 7);
  ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, ry(-300));
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, ry(x) + Math.sin(x * 0.013) * 16);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = P.mix(BOULDER, '#E0A27A', 0.12); ctx.fill();
  // flat rock face shading + highlight
  for (let i = 0; i < 5; i++) { ctx.fillStyle = P.mix(BOULDER_DK, BOULDER, 0.45); ctx.beginPath(); ctx.ellipse(80 + i * 230 + rnd(i) * 60, 1420 + rnd(i + 2) * 120, 70 + rnd(i + 4) * 50, 16, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = P.mix(BOULDER, '#FFF4E0', 0.4); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-300, ry(-300) + 4);
  for (let x = -300; x <= 560; x += 30) ctx.lineTo(x, ry(x) + Math.sin(x * 0.013) * 16 + 4); ctx.stroke();
  return ry;
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 8 ── c1: the carved umbrella, tilt down to the carved ruler
  const t8 = L(8), t9 = L(9), tUmb = Wd('umbrella', 8), tMid = Wd('middle', 8);
  S('c1-umbrella', t8, { cam: [540, 760], zoom: 0.035, note: 'extreme close on the carved round umbrella over the middle relief rider, warm raking light sliding across, slow tilt down to her carved faceless head and shoulders (UMBRELLA = ROYAL SIGN?)' }, (lt, d) => {
    ctx.fillStyle = SHRINE; ctx.fillRect(-300, -300, W + 600, H + 600);
    const k = eio(clamp(lt / d));
    ctx.save();
    // stone scaled up 2.6x; the tilt moves the view from the umbrella down to the rider's head and shoulders
    // focus (stone-local) slides from the carved canopy (-33,-141) down to the ruler's head and shoulders (-20,-30)
    const fx = lerp(-33, -18, k), fy = lerp(-150, -30, k);
    ctx.translate(560, 840); ctx.scale(2.6, 2.6); ctx.translate(-(540 + fx), -(820 + fy));
    heroStone(lt, { panel: 'women', dust: 0.12, smear: 0.15, colour: 0.08, light: { x: 540 + lerp(-150, 60, k), y: 820 + fy - 40, r: 300, a: 0.6 } });
    ctx.restore();
    P.vignette(0.55);
    P.tag('UMBRELLA = ROYAL SIGN?', 540, 200, lt, Math.max(0.2, tMid - t8 - 0.4), { bg: SAFFRON, size: 50 });
    P.grain(); P.border();
  });
  cue(t8 + 0.04, 'chisel', { gain: 0.08, dur: 0.5 });

  // 9 ── c2: the living ruler on the dawn ridge. SILENT BEAT 31.65-32.55 inside this shot: no cues, no new tags.
  const t10 = L(10), tFind = Wd('finders', 9), tRuler = Wd('ruler', 9);
  S('c2-ruler', t9, { cam: [540, 1000], zoom: 0.035, note: 'living gouache at dawn: the middle rider (indigo + gold border, saffron fringed parasol on a saddle pole) stands on a granite boulder ridge, the maroon and green riders just behind/below, gold grass blowing (ITS FINDERS THINK / A RULER?); silent beat 31.65-32.55: only wind + parasol fringe trembling' }, (lt, d) => {
    const ry = ridgeScene(lt);
    // the two companions a little behind and lower, then the ruler on the crest
    drawRider(250, ry(250) + 34, 0.82, lt, { col: MAROON, gallop: 0.15 });
    drawRider(860, ry(860) + 40, 0.8, lt + 0.4, { col: LEAF, gallop: 0.15 });
    drawRider(560, ry(560) + 6, 1.18, lt + 0.2, { col: INDIGO, umbrella: true, gallop: 0.1 });
    grassBand(lt, 1330, 1560, 70, 11, { wind: 1.3 });
    // a few wind streaks
    ctx.save(); ctx.strokeStyle = 'rgba(255,244,224,.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const x = ((lt * 520 + rnd(i) * 1400) % 1500) - 200, y = 300 + rnd(i + 3) * 700; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 10, x + 140, y + 4); ctx.stroke(); }
    ctx.restore();
    wash(0.06, '#F7C98A');
    P.tag('ITS FINDERS THINK', 540, 190, lt, tFind - t9, { bg: OLIVE, size: 48 });
    P.tag('A RULER?', 540, 330, lt, tRuler - t9, { bg: INDIGO, size: 66, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t9 + 0.04, 'whoosh', { gain: 0.08 });
  cue(tRuler + 0.02, 'drum', { gain: 0.14 });   // 31.06: before the silent beat (31.65-32.55)

  // 10 ── c3: the blank border band, no inscription
  const t11 = L(11), tInsc = Wd('inscription', 10), tNames = Wd('names', 10);
  S('c3-blank', t10, { cam: [540, 760], zoom: 0.03, note: 'back on the stone, close: the camera slides along the blank weathered top border band where an inscription would be, a raking light sweeps it and finds nothing carved (NO INSCRIPTION / NO NAMES)' }, (lt, d) => {
    ctx.fillStyle = SHRINE; ctx.fillRect(-300, -300, W + 600, H + 600);
    const k = eio(clamp(lt / d));
    ctx.save();
    // stone at 2.2x, framed on its top band; the camera slides right to left along it
    // focus slides along the blank top band (stone-local y -345), right to left
    const fx = lerp(170, -170, k);
    ctx.translate(540, 820); ctx.scale(2.3, 2.3); ctx.translate(-(540 + fx), -(820 - 300));
    heroStone(lt, { panel: 'women', dust: 0.2, colour: 0, light: { x: 540 + fx + lerp(-120, 120, k), y: 820 - 345, r: 260, a: 0.6 } });
    ctx.restore();
    P.vignette(0.5);
    P.tag('NO INSCRIPTION', 540, 200, lt, tInsc - t10 - 0.1, { bg: STONE_DK, size: 56 });
    P.tag('NO NAMES', 540, 340, lt, tNames - t10, { bg: MAROON, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'whoosh', { gain: 0.07 });
  cue(tInsc, 'tock', { gain: 0.1 });
  cue(tNames + 0.02, 'tock', { gain: 0.12 });

  // 11 ── c4: time-lapse over the stone alone in the grass
  const t12 = L(12), tSeven = Wd('seven', 11);
  S('c4-years', t11, { cam: [540, 1000], zoom: 0.03, note: 'time-lapse: the hero stone alone in gold grass between boulder hills; sun and moon wheel in arcs over it, the sky cycles day/dusk/night, grass rises and falls, lichen spreads (13TH-14TH CENTURY? / ~700 YEARS)' }, (lt, d) => {
    const cyc = lt * 0.75 + 0.1, ph = (cyc % 1), ang = Math.PI + ph * TAU;   // sun angle (from left horizon over the top)
    const day = clamp(0.5 - 0.9 * Math.sin(ph * TAU + Math.PI)) ;            // 1 = noon-ish, 0 = midnight
    const dayK = clamp(Math.sin(ph * TAU) * 1.4 + 0.2);
    const sky = [P.mix('#141E33', '#BFD4D6', dayK), P.mix('#1E2A44', SKYPALE, dayK), P.mix('#2C3550', '#F4C48A', dayK), P.mix('#3A3A50', DUSK, dayK)];
    P.bg(lt, { bands: sky, sun: null, horizon: 1200 });
    // stars at night
    for (let i = 0; i < 40; i++) { const a = (1 - dayK) * (0.4 + 0.3 * Math.sin(lt * 5 + i)); if (a > 0.05) { ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(rnd(i + 3) * W, 140 + rnd(i + 50) * 700, 4, 4); } }
    // sun + moon on opposite sides of a big arc centred behind the stone
    const cx = 540, cy = 1150, R = 640;
    const sx = cx + Math.cos(ang) * R, sy = cy + Math.sin(ang) * R * 0.95;
    const mx = cx + Math.cos(ang + Math.PI) * R, my = cy + Math.sin(ang + Math.PI) * R * 0.95;
    ctx.save(); ctx.strokeStyle = 'rgba(246,236,210,.25)'; ctx.lineWidth = 3; ctx.setLineDash([10, 16]); ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.95, 0, Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    if (sy < 1200) { glow(sx, sy, 220, 0.4, '251,227,161'); ctx.fillStyle = '#FBE3A1'; ctx.beginPath(); ctx.arc(sx, sy, 80, 0, TAU); ctx.fill(); }
    if (my < 1200) { glow(mx, my, 160, 0.25, '233,225,200'); ctx.fillStyle = '#E9E1C8'; ctx.beginPath(); ctx.arc(mx, my, 54, 0, TAU); ctx.fill(); ctx.fillStyle = P.mix(sky[1], '#1E2A44', 0.2); ctx.beginPath(); ctx.arc(mx + 22, my - 10, 46, 0, TAU); ctx.fill(); }
    // boulder hills (darkening with the sky)
    const nk = 1 - dayK * 0.85;
    P.hills(1060, P.mix(FARHILL, '#2A2A40', nk * 0.7), 2.1, 140);
    boulder(140, 1150, 230, 230, P.mix(BOULDER, '#2A2A40', nk * 0.7), P.mix(BOULDER_DK, '#1A1A28', nk * 0.6), 4);
    boulder(930, 1160, 260, 300, P.mix(BOULDER, '#2A2A40', nk * 0.7), P.mix(BOULDER_DK, '#1A1A28', nk * 0.6), 9);
    ctx.fillStyle = P.mix(GRASS, '#2A2A30', nk * 0.65); ctx.fillRect(-300, 1180, W + 600, H + 300 - 1180);
    // the stone
    heroStone(lt, { x: 540, y: 1030, s: 0.62, panel: 'women', dust: 0.25, colour: 0 });
    // lichen spreading over the years (specks inside the stone face)
    const lich = clamp(lt / d);
    for (let i = 0; i < 46; i++) {
      if (rnd(i + 70) > lich) continue;
      const x = 540 + (rnd(i + 11) - 0.5) * 300, y = 1030 + (rnd(i + 23) - 0.15) * 300;
      ctx.fillStyle = P.mix(LICHEN, '#22261A', nk * 0.5); ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i) * 7, 0, TAU); ctx.fill();
    }
    wash(nk * 0.35, '#141E33');
    // grass rising and falling with the seasons
    const gh = 0.45 + 0.75 * (0.5 + 0.5 * Math.sin(lt * 3.4));
    grassBand(lt, 1270, 1600, 80, 23, { h: gh, col: P.mix(GRASS, '#2A2A30', nk * 0.6), wind: 0.8 });
    P.tag('13TH-14TH CENTURY?', 540, 190, lt, 0.25, { bg: STONE_DK, size: 52 });
    P.tag('~700 YEARS', 540, 330, lt, tSeven - t11, { bg: SAFFRON, size: 64, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t11 + 0.05, 'swell', { gain: 0.12, dur: 1.6 });

  // 12 ── c5: the payoff, the other stones' women wait, ours leave
  const tMap = L(13) - 0.6, tWait = Wd('waiting', 12), tLeave = Wd('leaving', 12), tPeel = tLeave - 0.4;
  S('c5-leaving', t12, { cam: [540, 1000], zoom: 0.035, note: 'dusk wide: a row of grey hero stones in the grass behind (carved women standing beside, waiting), our stone in front; on LEAVING the three riders peel off it in colour (stone -> life) and gallop out right over the boulder hills, the stone left empty-carved (WAITING / LEAVING)' }, (lt, d) => {
    boulderLand(lt, { sky: ['#F4C48A', DUSK, '#D9774A', '#C9653F'], y: 1120 });
    // the row of other hero stones (women standing, waiting)
    const wk = clamp((lt - (tWait - t12)) / 0.5);
    for (let i = 0; i < 4; i++) {
      const x = [130, 330, 750, 950][i], y = 1010 + [10, -6, -4, 8][i];
      heroStone(lt, { x, y, s: 0.3, panel: 'man', dust: 0.3, light: wk > 0 ? { x, y: y + 40, r: 120, a: 0.4 * wk } : undefined });
    }
    ctx.fillStyle = P.mix(GRASS, EARTH, 0.25); ctx.fillRect(-300, 1150, W + 600, 60);
    grassBand(lt, 1140, 1220, 40, 31, { wind: 0.7, h: 0.6 });
    // our stone in front: the riders still carved until they peel, then the panel is empty
    const peel = clamp((lt - (tPeel - t12)) / 0.5);
    heroStone(lt, { x: 540, y: 1080, s: 0.72, panel: peel > 0 ? 'empty' : 'women', dust: 0.15, colour: lerp(0.15, 0.4, clamp((lt - (tWait - t12)) / 1.5)) });
    if (peel > 0) {
      // three riders lift off the panel and gallop out right over the hills
      const run = clamp((lt - (tPeel - t12) - 0.35) / 1.4), er = run * run;
      // start exactly on the carved positions (stone-local hooves * 0.72 + (540,1080)), then lift forward and gallop right
      const riders = [[-195, 140, 0.44, MAROON, false, 0.12], [-10, 150, 0.52, INDIGO, true, 0], [135, 140, 0.44, LEAF, false, 0.22]];
      riders.forEach(([lx, ly, ls, col, umb, lag], i) => {
        const x0 = 540 + lx * 0.72, y0 = 1080 + ly * 0.72, r = clamp(er - lag * er), sc = lerp(ls * 0.72, ls * 1.05, eo(peel));
        const x = lerp(x0 + 30 * eo(peel), 1450 + i * 60, r), y = lerp(y0, 1300 - i * 30, eo(peel)) - Math.sin(r * Math.PI) * 140;
        dust(x - 60 * sc, y, clamp(r * 3), sc * 1.4);
        drawRider(x, y, sc, lt * 1.6 + i * 0.3, { col, umbrella: umb, gallop: lerp(0.2, 1.4, peel), stone: 1 - eo(peel) });
      });
      if (peel < 1) glow(540, 1000, 300, 0.4 * (1 - peel), '238,154,85');
    }
    grassBand(lt, 1250, 1560, 80, 41, { wind: 1 });
    P.tag('WAITING', 540, 190, lt, tWait - t12, { bg: STONE_DK, size: 60 });
    P.tag('LEAVING', 540, 330, lt, tLeave - t12, { bg: SAFFRON, size: 70, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t12 + 0.05, 'whoosh', { gain: 0.07 });
  cue(tWait, 'tock', { gain: 0.08 });
  cue(tPeel, 'whoosh', { gain: 0.14 });
  cue(tLeave + 0.05, 'drum', { gain: 0.16 });

  // 13 ── c6: continuity 23 / 38, next stop Dharmapuri (no captions)
  const tAsk = L(14) - 0.3;
  S('c6-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Krishnagiri paints in, 23 / 38, next stop Dharmapuri (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 23, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 14 ── c7: the empty stone at dusk, one lamp
  const tLoop = Wd('Tell', 14) - 0.3;
  S('c7-ask', tAsk, { cam: [540, 1000], zoom: 0.03, note: 'the empty-carved stone at late dusk with one oil lamp at its foot, three tiny riders far on the boulder ridge against the afterglow (WHO WAS SHE?)' }, (lt) => {
    boulderLand(lt, { sky: ['#2A2C4A', '#4A3E5C', '#8E5A5A', '#D9774A'], y: 1120 });
    // three tiny riders on the far ridge
    for (let i = 0; i < 3; i++) drawRider(820 + i * 70 + lt * 30, 1060 - i * 6, 0.13, lt * 1.5 + i * 0.3, { col: [MAROON, INDIGO, LEAF][i], umbrella: i === 1, gallop: 1 });
    wash(0.25, '#1E1A2A');
    ctx.fillStyle = '#3A3028'; ctx.fillRect(-300, 1260, W + 600, H);
    heroStone(lt, { x: 540, y: 960, s: 0.78, panel: 'empty', dust: 0.15, light: { x: 470, y: 1250, r: 420, a: 0.55 } });
    oilLamp(470, 1360, 1.1, lt, eo(clamp(lt / 0.3)));
    grassBand(lt, 1330, 1580, 60, 51, { col: '#5A4A34', wind: 0.6 });
    P.vignette(0.5);
    P.tag('WHO WAS SHE?', 540, 200, lt, 0.1, { bg: INDIGO, size: 64 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.03, 'whoosh', { gain: 0.08 });

  // 14b ── c8 LOOP: the a1 rush again, arriving exactly at frame 0's state (u -> 0 at the end of the film)
  S('c8-loop', tLoop, { cam: [600, 800], zoom: 0.06, note: "LOOP: a1Rush (frame 0's composition): the dark shrine, the camera rushes toward the dusty carved stone, reaching frame 0's state at the end so the cut continues the rush" }, (lt, d) => {
    const r = d - lt, A = 0.6, u = -A * (1 - Math.exp(-r / A));
    a1Rush(u); P.grain(); P.border();
  });
  cue(tLoop + 0.03, 'whoosh', { gain: 0.1 });
  cue(T.dur - 0.3, 'whoosh', { gain: 0.14 });
}
