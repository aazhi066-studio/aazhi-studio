// v41 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #9 Theni, Mullaperiyar dam + Pennycuick. Episode device: THE FLOOD SURGE
// (a muddy teal wall of water bursting over a half-built rubble-stone wall; it only ever hits stone, poles and empty baskets).
// HOOK: s1 rain + low push over a churning river in a green Ghats gorge; a half-built grey rubble wall with scaffold poles;
// the muddy surge rears up behind it and SLAMS over at ~0.2 s (cream spray, flash, shake), poles topple, stones tumble, FLOODS.
// s2 aftermath close-up: brown water pours through the breach, an empty round basket spins away, poles float.
// s3 cool grey-blue English terrace in rain, a small khaki figure; a cream SOLD? board drops and swings; LEGEND, EVERYTHING?,
// ILLUSTRATION. Mini series card over the rainy gorge. Line 1 (calm): cream poster, 38-district map (1-8 painted, Theni an
// outline with a teal droplet waiting), AAZHI 38, outlines pulse south -> north, EVERY DISTRICT. Line 2: THENI poster (dry
// ochre plain, palms, blue-green Ghats wall on the west with mist, white-gold sun) + STOP 9 / 38; a teal water wipe flows
// left -> right onto the map zoom. "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const KHAKI = '#D8C79B', SASH = '#5A4630';
const RUST = '#9C5A3C', OCHRE_W = '#C08A3E';
const JUNGLE = '#24493A', JUNGLE2 = '#2F6250', MIST = '#8FB3A8';
const STONE = '#9B958A', STONE_DK = '#6F6A61', STONE_LT = '#B3AEA3', POLE = '#7A5A3A';
const TEAL = '#2E8C93', DEEP = '#1C6475', FOAM = '#EAF2E4', MUD = '#6E7A5E', MUD_DK = '#55604A';
const PLAIN = '#D9A85B', PLAIN_DK = '#C08E45';
const RAINSKY = ['#7E9488', '#8FA497', '#9FB3A4', '#B2C2B1'];
const ENGSKY = ['#7F8FA0', '#93A2B1', '#A7B4C0', '#BAC4CD'];
const HOTSKY = ['#FBEFC8', '#F8DE96', '#F2C26A', '#EAA552'];
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d)));

// ---------- local shapes ----------
function rain(lt, col = 'rgba(234,242,228,0.45)', n = 90, seed = 0, len = 70, slant = 0.28, speed = 2200) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x0 = rnd(i + seed) * (W + 600) - 300, y = ((rnd(i + seed + 50) * (H + 400) + lt * speed * (0.8 + 0.4 * rnd(i + seed + 9))) % (H + 400)) - 200;
    const x = x0 - y * slant * 0.3, l = len * (0.6 + 0.8 * rnd(i + seed + 3));
    ctx.moveTo(x, y); ctx.lineTo(x - l * slant, y + l);
  }
  ctx.stroke(); ctx.restore();
}
// steep jungle slope silhouette from one side. side -1 = left edge, +1 = right edge. inner = x of the toe at y=yb.
function slope(side, inner, yTop, yb, col, seed = 0) {
  const edge = side < 0 ? -300 : W + 300;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(edge, yTop - 100);
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const u = i / N, y = lerp(yTop, yb, u);
    const x = lerp(side < 0 ? inner - 360 : inner + 360, inner, Math.pow(u, 0.7)) + Math.sin(i * 2.3 + seed) * 22 + (rnd(i + seed) - 0.5) * 30;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(inner + side * -40, yb + 1200); ctx.lineTo(edge, yb + 1200); ctx.closePath(); ctx.fill();
}
function mistBand(y, lt, a = 0.5, h = 70, seed = 0) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = MIST; ctx.beginPath(); ctx.moveTo(-300, y + h);
  for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, y + Math.sin(x * 0.006 + lt * 0.5 + seed) * h * 0.4);
  ctx.lineTo(W + 300, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}
// rubble-stone wall face: x0..x1, base yb, top given by topF(x). courses of irregular blocks.
function rubbleWall(x0, x1, yb, topF, o = {}) {
  const col = o.col || STONE, dk = o.dk || STONE_DK, step = 16;
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0, yb);
  for (let x = x0; x <= x1; x += step) ctx.lineTo(x, topF(x));
  ctx.lineTo(x1, topF(x1)); ctx.lineTo(x1, yb); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.clip();
  const ch = o.course || 44, top = Math.min(...[x0, (x0 + x1) / 2, x1].map(topF)) - 200;
  for (let y = yb, r = 0; y > top; y -= ch, r++) {
    ctx.fillStyle = dk; ctx.fillRect(x0, y - 4, x1 - x0, 5);
    let x = x0 - rnd(r * 7.1) * 60;
    for (let k = 0; x < x1; k++) {
      const bw = (o.block || 70) * (0.7 + 0.7 * rnd(r * 13 + k));
      ctx.fillStyle = dk; ctx.fillRect(x, y - ch, 4, ch);
      if (rnd(r * 5 + k * 3) > 0.7) { ctx.fillStyle = STONE_LT; ctx.fillRect(x + 6, y - ch + 6, bw - 14, 6); }
      x += bw;
    }
  }
  ctx.restore();
}
function poleLine(x, y, len, ang, w = 16, col = POLE) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; ctx.fillRect(-w / 2, -len, w, len);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(w * 0.1, -len, w * 0.4, len); ctx.restore();
}
// empty round woven basket (top-ish view ellipse)
function basket(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#8A6A3A'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 46, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5E4626'; ctx.beginPath(); ctx.ellipse(0, -4, 52, 30, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#B08A4E'; ctx.lineWidth = 5;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 70 - k * 9, 46 - k * 6, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.restore();
}
function stoneBits(x, y, u, n, seed, spread = 600, grow = 1.5) {
  if (u < 0) return;
  for (let i = 0; i < n; i++) {
    const vx = (rnd(i + seed) - 0.5) * spread * 2, vy = -300 - rnd(i + seed + 4) * 700;
    const px = x + vx * u, py = y + vy * u + 1500 * u * u, s = (18 + rnd(i + seed + 8) * 26) * (1 + u * grow);
    if (py > H + 200) continue;
    ctx.save(); ctx.translate(px, py); ctx.rotate(u * (3 + i) + i);
    ctx.fillStyle = i % 3 ? STONE : STONE_DK; ctx.beginPath(); ctx.roundRect(-s, -s * 0.7, s * 2, s * 1.4, s * 0.4); ctx.fill(); ctx.restore();
  }
}
function sprayDots(x, y, u, n, seed, spread = 700) {
  if (u < 0 || u > 1.2) return;
  ctx.save(); ctx.fillStyle = FOAM; ctx.globalAlpha = 1 - clamp(u / 1.2);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.05 + 0.9 * rnd(i + seed)), sp = spread * (0.3 + rnd(i + seed + 2));
    const px = x + Math.cos(a) * sp * eo(clamp(u / 0.8)), py = y + Math.sin(a) * sp * eo(clamp(u / 0.8)) + 600 * u * u, r = 8 + rnd(i + seed + 6) * 22;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// river surface in perspective: toe width at yh, widening to the bottom; foam dashes stream toward the camera
function river(yh, xl, xr, lt, o = {}) {
  const c0 = o.c0 || DEEP, c1 = o.c1 || TEAL, speed = o.speed ?? 1;
  ctx.fillStyle = c0; ctx.beginPath(); ctx.moveTo(xl, yh); ctx.lineTo(xr, yh); ctx.lineTo(W + 500, H + 100); ctx.lineTo(-500, H + 100); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  for (let b = 0; b < 7; b++) {
    const u = ((b / 7 + lt * 0.35 * speed) % 1), y = lerp(yh, H + 100, u * u);
    ctx.fillStyle = b % 2 ? c1 : P.mix(c0, c1, 0.5); ctx.fillRect(-500, y, W + 1000, 20 + 120 * u * u);
  }
  ctx.fillStyle = o.foam || FOAM;
  for (let i = 0; i < 46; i++) {
    const u = ((rnd(i + 3) + lt * (0.45 + 0.3 * rnd(i)) * speed) % 1), uu = u * u, y = lerp(yh, H + 100, uu);
    const cx = 540 + (rnd(i + 21) - 0.5) * lerp(xr - xl, W + 1000, uu) * 0.9, w = 20 + 160 * uu, hh = 4 + 14 * uu;
    ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(cx, y, w, hh, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------- the gorge + wall (shared by s1, the mini card) ----------
const WB = 1110, WX0 = 170, WX1 = 910;                                   // wall base y, wall extent
const jag = (x) => Math.sin(x * 0.031) * 26 + Math.sin(x * 0.083 + 1) * 18 + (rnd(Math.floor(x / 48)) - 0.5) * 40;
function gorgeBack(lt, drift = 0) {
  P.hills(560 + drift * 0.3, P.mix(MIST, JUNGLE2, 0.35), 4, 120);
  mistBand(600 + drift * 0.3, lt, 0.55, 90, 1);
  P.hills(700 + drift * 0.5, JUNGLE2, 7, 90);
  mistBand(760 + drift * 0.5, lt, 0.4, 70, 3);
}
function gorgeSides(lt, drift = 0) {
  slope(-1, 250, 120 + drift, WB + 40 + drift, JUNGLE, 2);
  slope(1, 830, 160 + drift, WB + 40 + drift, JUNGLE, 5);
  mistBand(980 + drift, lt, 0.28, 60, 6);
}

export function buildA(add, cue) {
  const t = {
    floods: Wd('floods', 0), dam: Wd('dam', 0), legend: Wd('legend', 0), every0: Wd('everything', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), theni: Wd('theni', 2),
  };
  const a2 = t.dam - 0.15, a3 = t.legend - 0.1;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.theni + 0.2;

  // A1 · 0.0 HOOK: the surge rears up behind the half-built wall and SLAMS over it at ~0.2 s
  const HIT = 0.2;
  const POLES = [[300, -0.05, 1], [450, 0.04, -1], [640, -0.03, 1], [800, 0.06, -1]];
  add({ id: 'a1-surge', at: 0, cam: [540, 980], zoom: 0.12, note: 'low push over a churning teal river in a rainy green Ghats gorge; half-built grey rubble dam wall (jagged top, scaffold poles); a muddy teal surge rears behind it and SLAMS over at 0.2 s (cream spray, flash, shake), poles topple, stones tumble, FLOODS', draw: (lt) => {
    const u = lt - HIT;
    P.bg(lt, { bands: RAINSKY, sun: null, horizon: 1000 });
    const [sx, sy] = P.shk(lt, HIT, 40, 0.65);
    ctx.save(); ctx.translate(sx, sy);
    const drift = -lt * 30;                                                // camera rising slightly as it pushes
    gorgeBack(lt, drift);
    // the surge crest behind the wall
    const rise = lt < HIT ? lerp(0.45, 1, eo(lt / HIT)) : 1 - 0.6 * eo(clamp(u / 0.5));
    const crestH = 540 * rise, top = WB - 260 - crestH;
    ctx.fillStyle = MUD_DK; ctx.beginPath(); ctx.moveTo(WX0 - 80, WB);
    for (let x = WX0 - 80; x <= WX1 + 80; x += 30) ctx.lineTo(x, top + Math.sin(x * 0.012 + lt * 9) * 34 + Math.abs(x - 540) * 0.18);
    ctx.lineTo(WX1 + 80, WB); ctx.closePath(); ctx.fill();
    ctx.fillStyle = MUD; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(WX0 - 80, WB);
    for (let x = WX0 - 80; x <= WX1 + 80; x += 30) ctx.lineTo(x, top + 70 + Math.sin(x * 0.015 - lt * 7) * 26 + Math.abs(x - 540) * 0.18);
    ctx.lineTo(WX1 + 80, WB); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = FOAM; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = WX0 - 80; x <= WX1 + 80; x += 30) { const y = top + Math.sin(x * 0.012 + lt * 9) * 34 + Math.abs(x - 540) * 0.18; x === WX0 - 80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = FOAM;
    for (let i = 0; i < 18; i++) { const x = WX0 - 60 + i * 46, y = top + Math.sin(x * 0.012 + lt * 9) * 34 + Math.abs(x - 540) * 0.18; ctx.beginPath(); ctx.arc(x, y - 10 - Math.abs(Math.sin(lt * 11 + i)) * 26, 10 + rnd(i + 5) * 14, 0, TAU); ctx.fill(); }
    // the wall: jagged top, a breach opens in the middle after the hit
    const br = eo(clamp(u / 0.35));
    const topF = (x) => WB - 260 + jag(x) + br * Math.max(0, 1 - Math.abs(x - 540) / 210) * 170;
    rubbleWall(WX0, WX1, WB + 4, topF);
    // muddy water pouring over the wall towards camera
    if (u > 0) {
      const k = eo(clamp(u / 0.3));
      ctx.save(); ctx.globalAlpha = 0.92; ctx.fillStyle = MUD; ctx.beginPath(); ctx.moveTo(WX0, topF(WX0));
      for (let x = WX0; x <= WX1; x += 20) ctx.lineTo(x, topF(x) - 12);
      ctx.lineTo(WX1, lerp(topF(WX1), WB + 60, k));
      for (let x = WX1; x >= WX0; x -= 20) ctx.lineTo(x, lerp(topF(x), WB + 60 + Math.sin(x * 0.05) * 20, k));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = FOAM; ctx.lineWidth = 6; ctx.globalAlpha = 0.6;
      for (let i = 0; i < 16; i++) { const x = WX0 + 30 + i * 46, y0 = topF(x), y1 = lerp(y0, WB + 40, k); const o = (lt * 900 + i * 37) % 60; ctx.beginPath(); ctx.moveTo(x, y0 + o); ctx.lineTo(x + 4, Math.min(y1, y0 + o + 50)); ctx.stroke(); }
      ctx.restore();
    }
    gorgeSides(lt, drift * 0.2);
    // scaffold poles in front of the wall, lashed with crossbars; they topple after the hit
    POLES.forEach(([x, a0, dir], i) => {
      const fall = u > 0 ? eo(clamp((u - i * 0.03) / 0.55)) : 0;
      const ang = a0 + Math.sin(lt * 14 + i) * 0.015 + dir * 1.25 * fall, px = x + dir * 140 * fall, py = WB + 30 + 120 * fall * fall;
      poleLine(px, py, 470, ang, 18);
    });
    if (u < 0.12) { ctx.fillStyle = POLE; ctx.globalAlpha = 1 - clamp(u / 0.12); [[300, 800, WB - 200], [450, 640, WB - 330], [640, 800, WB - 150]].forEach(([xa, xb, y]) => ctx.fillRect(xa - 10, y, xb - xa + 20, 12)); ctx.globalAlpha = 1; }
    // the river in front, churning toward the camera; turns muddy after the hit
    const mk = clamp(u / 0.4);
    river(WB + 40, WX0 - 40, WX1 + 40, lt, { c0: P.mix(DEEP, MUD_DK, mk), c1: P.mix(TEAL, MUD, mk), speed: 1.6 + mk });
    stoneBits(540, WB - 200, u, 14, 3, 700, 1.8);
    sprayDots(540, WB - 260, u, 34, 11, 820);
    P.burst(540, WB - 250, lt, HIT, { col: FOAM, r: 620, n: 18 });
    P.burst(540, WB - 250, lt, HIT + 0.05, { col: '#CFE0D6', r: 360, n: 12 });
    rain(lt, 'rgba(234,242,228,0.5)', 110, 0, 90, 0.3, 2600);
    P.tag('FLOODS', 540, 330, lt, HIT + 0.1, { size: 130, bg: MUD_DK, fg: FOAM, rot: -0.05 });
    ctx.restore();
    P.flash(0.75 * (u < 0 ? 0 : 1 - clamp(u / 0.25)), FOAM);
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 });

  // A2 · aftermath close-up: brown water pours through the breach; an empty basket spins away, poles float
  add({ id: 'a2-breach', at: a2, cam: [540, 900], zoom: 0.08, note: 'aftermath close-up: brown water pours through a V breach in the rubble wall toward camera, an empty round basket spins away downstream, scaffold poles float', draw: (lt, d) => {
    P.bg(lt, { bands: RAINSKY, sun: null, horizon: 700 });
    const [sx, sy] = P.shk(lt, 0, 10, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.hills(520, JUNGLE2, 9, 80); mistBand(560, lt, 0.5, 70, 2);
    // big wall close-up with a V breach
    const vTop = 330, vBot = 900;
    const topF = (x) => 360 + jag(x * 1.3) * 1.4 + Math.max(0, 1 - Math.abs(x - 540) / 300) * (vBot - 360);
    // muddy flood still high behind the wall, showing through the V
    ctx.fillStyle = MUD_DK; ctx.beginPath(); ctx.moveTo(-300, 1080);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, vTop + 40 + Math.sin(x * 0.03 + lt * 10) * 14);
    ctx.lineTo(W + 300, 1080); ctx.closePath(); ctx.fill();
    rubbleWall(-300, W + 300, 1080, topF, { course: 70, block: 120 });
    // pouring tongue through the V and spreading downstream
    ctx.fillStyle = MUD; ctx.beginPath(); ctx.moveTo(380, topF(380)); ctx.quadraticCurveTo(540, vBot - 40, 700, topF(700));
    ctx.lineTo(1300, 2000); ctx.lineTo(-220, 2000); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3E524C'; ctx.fillRect(-300, 1080, W + 600, 1000);
    ctx.save(); ctx.beginPath(); ctx.moveTo(380, topF(380)); ctx.quadraticCurveTo(540, vBot - 40, 700, topF(700)); ctx.lineTo(1300, 2000); ctx.lineTo(-220, 2000); ctx.closePath(); ctx.fillStyle = MUD; ctx.fill(); ctx.clip();
    ctx.strokeStyle = FOAM; ctx.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const u = (rnd(i + 2) + lt * 1.4) % 1, x = lerp(540 + (rnd(i + 5) - 0.5) * 260, 540 + (rnd(i + 5) - 0.5) * 1500, u), y = lerp(vBot - 60, 2000, u);
      ctx.globalAlpha = 0.7; ctx.lineWidth = 4 + 10 * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (x - 540) * 0.06, y + 30 + 80 * u); ctx.stroke();
    }
    ctx.restore();
    // floating scaffold poles drifting toward camera
    poleLine(lerp(120, -40, lt / d), lerp(1280, 1420, lt / d), 520, 1.25 + lt * 0.3, 26);
    poleLine(lerp(760, 900, lt / d), lerp(1180, 1360, lt / d), 440, -1.1 - lt * 0.25, 24);
    // the empty basket spins away downstream
    const bk = lt / d;
    basket(lerp(520, 820, bk), lerp(1050, 1360, eio(bk)) + Math.sin(lt * 9) * 10, lerp(1.0, 1.9, bk), lt * 7);
    sprayDots(540, vBot - 80, lt % 0.5, 18, 41, 360);
    rain(lt, 'rgba(234,242,228,0.45)', 90, 7, 90, 0.3, 2400);
    ctx.restore();
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2, 'rumble', { gain: 0.8 });

  // A3 · "Legend says he sold everything": cool grey-blue English terrace in rain, SOLD? board drops + swings
  const DROP = 0.3;
  add({ id: 'a3-sold', at: a3, cam: [540, 900], zoom: 0.05, note: 'cool grey-blue misty poster of plain English terraced roofs in rain, small faceless khaki figure (cap, brown sash) in the street; a plain cream SOLD? board drops onto a house front and swings; LEGEND gold-on-ink, EVERYTHING?, ILLUSTRATION', draw: (lt) => {
    P.bg(lt, { bands: ENGSKY, sun: [300, 520, 110], sunCol: '#D6DCE0', horizon: 900 });
    const px = -lt * 14;
    // far terrace rows (paler), then the near terrace
    const terrace = (y, hw, hh, col, roofCol, n, x0, chim, win) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * hw;
        ctx.fillStyle = roofCol; ctx.beginPath(); ctx.moveTo(x - 2, y - hh); ctx.lineTo(x + hw / 2, y - hh - hw * 0.42); ctx.lineTo(x + hw + 2, y - hh); ctx.closePath(); ctx.fill();
        if (chim) { ctx.fillRect(x + hw * 0.7, y - hh - hw * 0.42, hw * 0.12, hw * 0.3); }
        ctx.fillStyle = col; ctx.fillRect(x, y - hh, hw + 1, hh);
        if (win) { ctx.fillStyle = win; ctx.fillRect(x + hw * 0.18, y - hh * 0.8, hw * 0.22, hh * 0.24); ctx.fillRect(x + hw * 0.6, y - hh * 0.8, hw * 0.22, hh * 0.24); ctx.fillRect(x + hw * 0.18, y - hh * 0.4, hw * 0.22, hh * 0.24); ctx.fillRect(x + hw * 0.6, y - hh * 0.42, hw * 0.2, hh * 0.42); }
      }
    };
    terrace(820, 150, 160, '#8796A4', '#77869A', 10, -200 + px * 0.4, true, null);
    mistBand(760, lt, 0.4, 80, 4);
    terrace(980, 210, 230, '#71818F', '#5E6E7E', 8, -260 + px * 0.7, true, '#5C6B79');
    mistBand(930, lt, 0.35, 70, 5);
    terrace(1260, 300, 380, '#5B6A79', '#45525F', 6, -330 + px, true, '#3E4A56');
    // wet street with reflections
    ctx.fillStyle = '#4A5763'; ctx.fillRect(-300, 1260, W + 600, 800);
    ctx.fillStyle = 'rgba(200,210,218,0.25)'; for (let i = 0; i < 8; i++) ctx.fillRect(rnd(i + 70) * W + px, 1290 + i * 22, 120 + rnd(i) * 100, 5);
    // the small khaki figure in the street, standing still, rain falling
    P.person(300 + lt * 10, 1330, 0.5, { col: KHAKI, hat: 'cap', sash: SASH, t: lt });
    // the SOLD? board drops onto the front of a house and swings on two short chains
    const hx = 760 + px, hy = 960;
    ctx.fillStyle = '#3A4550'; ctx.fillRect(hx - 160, hy - 20, 320, 14);
    const dk = clamp((lt - DROP) / 0.18), fallY = lt < DROP ? -900 : lerp(-900, 0, dk * dk);
    const sw = lt < DROP + 0.18 ? 0 : Math.sin((lt - DROP - 0.18) * 7) * 0.22 * Math.exp(-(lt - DROP - 0.18) * 1.2);
    ctx.save(); ctx.translate(hx, hy - 6 + fallY); ctx.rotate(sw);
    ctx.strokeStyle = '#2A323A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110, 60); ctx.moveTo(110, 0); ctx.lineTo(110, 60); ctx.stroke();
    ctx.fillStyle = G.ink; ctx.fillRect(-160 + 10, 60 + 12, 320, 150);
    ctx.fillStyle = G.cream; ctx.fillRect(-160, 60, 320, 150);
    P.title('SOLD?', 0, 137, 92, G.ink, { shadow: null, track: 4 });
    ctx.restore();
    if (lt > DROP + 0.18) P.burst(hx, hy + 140, lt, DROP + 0.18, { col: '#D6DCE0', r: 220, n: 10 });
    rain(lt, 'rgba(225,232,238,0.5)', 120, 13, 80, 0.18, 2300);
    P.tag('LEGEND', 540, 220, lt, 0.08, { size: 100, bg: G.ink, fg: G.gold, rot: 0.03 });
    const ev = t.every0 - a3, qk = P.pop(lt, ev, 0.32);
    if (qk > 0) P.title('EVERYTHING?', 540, 420, 112, G.cream, { sc: lerp(1.5, 1, clamp((lt - ev) / 0.2)) * qk, rot: -0.04, track: 3 });
    P.tag('ILLUSTRATION', 820, 1410, lt, 0.15, { size: 34, bg: '#3E4A56', rot: 0.02 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a3 + DROP + 0.18, 'thud', { gain: 0.9 });

  // A3b · mini series card over the rainy gorge (the broken wall, calm brown water)
  add({ id: 'a3b-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'drawMini series card (Theni 9 / 38) over the rainy Ghats gorge and the broken wall', draw: (lt, d) => {
    P.bg(lt, { bands: RAINSKY, sun: null, horizon: 1000 });
    gorgeBack(lt);
    rubbleWall(WX0, WX1, WB + 4, (x) => WB - 260 + jag(x) + Math.max(0, 1 - Math.abs(x - 540) / 210) * 170);
    gorgeSides(lt);
    river(WB + 40, WX0 - 40, WX1 + 40, lt, { c0: MUD_DK, c1: MUD, speed: 1 });
    rain(lt, 'rgba(234,242,228,0.4)', 80, 21, 80, 0.3, 2200);
    P.flash(0.3, '#10201A');
    drawMini(ctx, TNS.TN, { ep: 9, lt, d: d + 0.1, w: 660, h: 840, y: 820 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-8 painted, Theni outline + teal droplet), pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6, 7, 8];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-8 painted, Theni outline with a tiny teal droplet waiting), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 8 glow, EVERY DISTRICT, a calm teal river ribbon along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 900, 480], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // calm teal river ribbon sliding in along the foot
    const rx = sl(lt, 0.2, 1.0, -W - 300);
    ctx.save(); ctx.translate(rx, 0); ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(-300, 1500);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, 1468 + Math.sin(x * 0.01 + lt * 1.2) * 10);
    for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, 1500 + Math.sin(x * 0.01 + lt * 1.2 + 1) * 8);
    ctx.closePath(); ctx.fill(); ctx.restore();
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: TEAL };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 400 + (1 - rise) * 60, w: 860, h: 930 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = DEEP; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Theni (9): still an outline, a teal dashed edge flowing (next stop)
    const s9 = clamp((lt - ev - 1.4) / 0.4);
    if (s9 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s9;
      ctx.strokeStyle = TEAL; ctx.lineWidth = 6 / v.s; ctx.setLineDash([8 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 20 / v.s; ctx.stroke(TN.d[9].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a tiny teal water droplet waits (bobbing) on Theni
    const [gx, gy] = labelXY(TN, v, 9), ga = clamp((lt - 0.9) / 0.4);
    if (ga > 0) {
      const s = eob(ga) * (1 + 0.06 * Math.sin(lt * 3)), by = gy - 26 - Math.abs(Math.sin(lt * 2.2)) * 8;
      ctx.save(); ctx.translate(gx, by); ctx.scale(s, s); ctx.fillStyle = TEAL;
      ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(10, -22, 22, -8, 22, 6); ctx.arc(0, 6, 22, 0, Math.PI); ctx.bezierCurveTo(-22, -8, -10, -22, 0, -40); ctx.fill();
      ctx.fillStyle = FOAM; ctx.beginPath(); ctx.ellipse(-8, 4, 5, 9, -0.4, 0, TAU); ctx.fill(); ctx.restore();
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, DEEP, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1390, lt, ev, { size: 52, bg: JUNGLE, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: THENI poster + STOP 9 / 38; a teal water wipe flows left -> right onto the map zoom
  const theniPoster = (lt) => {
    P.bg(lt, { bands: HOTSKY, sun: [760, 470, 160], sunCol: '#FFFBEA', horizon: 880 });
    // the wall of blue-green Western Ghats rising on the west (left) horizon, mist
    const gy = sl(lt, 0, 0.7, 120);
    ctx.fillStyle = '#7FA6A0'; ctx.beginPath(); ctx.moveTo(-300, 900 + gy);
    for (let x = -300; x <= W + 300; x += 40) { const u = clamp((x + 100) / 1100); ctx.lineTo(x, lerp(430, 860, Math.pow(u, 0.8)) + Math.sin(x * 0.02) * 30 + (rnd(Math.floor(x / 40) + 3) - 0.5) * 24 + gy); }
    ctx.lineTo(W + 300, 900 + gy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5E8C86'; ctx.beginPath(); ctx.moveTo(-300, 900 + gy);
    for (let x = -300; x <= W + 300; x += 40) { const u = clamp((x + 60) / 900); ctx.lineTo(x, lerp(600, 880, Math.pow(u, 0.7)) + Math.sin(x * 0.03 + 2) * 22 + gy); }
    ctx.lineTo(W + 300, 900 + gy); ctx.closePath(); ctx.fill();
    mistBand(720 + gy, lt, 0.45, 60, 8); mistBand(830 + gy, lt, 0.35, 50, 9);
    // dry ochre plain with cracks
    ctx.fillStyle = PLAIN; ctx.fillRect(-300, 880, W + 600, 1200);
    ctx.strokeStyle = PLAIN_DK; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = rnd(i + 31) * W - lt * 10, y = 920 + rnd(i + 37) * 560, l = 30 + rnd(i + 41) * 70 * (y / 1000);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + l * 0.15); ctx.lineTo(x + l * 1.3, y - l * 0.2); ctx.stroke();
    }
    // heat shimmer streaks
    ctx.fillStyle = 'rgba(255,248,220,0.35)'; for (let i = 0; i < 6; i++) ctx.fillRect(-100 + ((rnd(i + 3) * W + lt * 50) % (W + 200)), 900 + i * 14, 160, 3);
    // palms in the foreground
    P.palm(110 + sl(lt, 0.1, 0.6, -300), 1480, 1.25, lt, '#3C5A34');
    P.palm(960 + sl(lt, 0.15, 0.6, 300), 1500, 1.05, lt + 1, '#3C5A34');
    const k = P.pop(lt, 0.15, 0.45);
    if (k > 0) P.title('THENI', 540, 300, 190, G.cream, { sc: k, track: 10, shadow: '#7A4E22' });
  };
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'THENI poster (dry ochre cracked plain, palms in front, blue-green Western Ghats wall on the west with mist, hot white-gold sun), THENI title, STOP 9/38 ticket; a teal water wipe flows left->right onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      theniPoster(pt);
      ctx.save(); ctx.translate(540, 1230); ctx.scale(1.4, 1.4); P.ticket(0, 0, pt, t.stop - a5 + 0.1, 9); ctx.restore();
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 9, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.5)); if (p >= 1) return;
    // the poster survives to the right of a wavy water front; teal water + foam lip ride the edge
    const X = lerp(-300, W + 400, p), fx = (y) => X + Math.sin(y * 0.008 + z * 10) * 60;
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx(-200), -200);
    for (let y = -200; y <= H + 200; y += 40) ctx.lineTo(fx(y), y);
    ctx.lineTo(W + 600, H + 200); ctx.lineTo(W + 600, -200); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    const band = (off, w, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx(-200) - off - w, -200); for (let y = -200; y <= H + 200; y += 40) ctx.lineTo(fx(y) - off, y); for (let y = H + 200; y >= -200; y -= 40) ctx.lineTo(fx(y) - off - w - Math.sin(y * 0.02 + z * 6) * 20, y); ctx.closePath(); ctx.fill(); };
    band(40, 220, DEEP); band(0, 110, TEAL);
    ctx.strokeStyle = FOAM; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath();
    for (let y = -200; y <= H + 200; y += 40) (y === -200 ? ctx.moveTo : ctx.lineTo).call(ctx, fx(y), y);
    ctx.stroke();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.4, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.6 }); cue(t.theni + 1.0, 'sparkle', { gain: 0.6 });
}
