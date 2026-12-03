// v39 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #7 Sivaganga, Keezhadi. Episode device: THE LAYER (a band of earth that slides
// open like a drawer to reveal what is under it).
// HOOK: extreme close soil cross-section; a big trowel strikes at 0.0, the top loam band SPLITS and slides apart (burst, flash,
// shake) onto a red-brick wall corner (OLDER?); the camera plunges down laterite -> ochre -> umber, a black-and-red pot rushes up;
// the pot on the pale sand layer beside a ruler of ages whose marker keeps sinking, '?' slams (ILLUSTRATION).
// Mini series card over dark soil. Line 1 (calm): cream poster, 38-district map (1-6 painted, 7 outline), AAZHI 38, outlines
// pulse south -> north (EVERY DISTRICT). Line 2: Sivaganga poster (dry plain, coconut grove, blue hills, pale Vaigai bed with a
// teal thread) + STOP 7 / 38 ticket; the poster slides apart in layers (drawers) onto the map zoom.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const LOAM = '#3B2A1E', LATERITE = '#9C4A2F', OCHRE = '#C98A3E', UMBER = '#6B4A2E', SAND = '#D9C49A';
const BRICK = '#B5523A', BRICK_DK = '#8A3A28', MORTAR = '#6E2E20', TEAL = '#3E8C96';
const POT_RED = '#A8402A', POT_RED_HI = '#C65A3B', POT_BLACK = '#1D1513';
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const HOT = ['#F7EBCB', '#F3DEAE', '#EECF92'];
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// world strata (y in "depth" px from the top of the loam)
const STRATA = [[LOAM, -2000, 900], [LATERITE, 900, 1700], [OCHRE, 1700, 2500], [UMBER, 2500, 3300], [SAND, 3300, 9000]];
const wav = (x, y, k) => y + Math.sin(x * 0.011 + k * 1.7) * 10 + Math.sin(x * 0.027 + k * 3.1) * 5;

// ---------- local shapes ----------
// strata cross-section, scrolled so world y `off` sits at screen y 0. dark = 0..1 darkening (for backgrounds)
function strata(off, lt, o = {}) {
  STRATA.forEach(([col, y0, y1], k) => {
    const a = y0 - off, b = y1 - off; if (b < -300 || a > H + 300) return;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, Math.max(-300, b + 20));
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, k === 0 ? -300 : wav(x, a, k));
    ctx.lineTo(W + 300, Math.max(-300, b + 20)); ctx.closePath(); ctx.fill();
    // pebbles / grains inside the band (world-fixed, so they scroll with it)
    const n = Math.round((y1 - Math.max(y0, -400)) / 40);
    for (let i = 0; i < n; i++) {
      const wy = Math.max(y0, -400) + rnd(i * 3.3 + k * 17) * (y1 - Math.max(y0, -400)), sy = wy - off;
      if (sy < -40 || sy > H + 40) continue;
      const sx = rnd(i * 5.1 + k * 9) * (W + 200) - 100, r = 4 + rnd(i + k * 31) * 12;
      ctx.fillStyle = P.mix(col, i % 3 ? '#000000' : '#FFF4DC', 0.22); ctx.beginPath(); ctx.ellipse(sx, sy, r * 1.5, r, rnd(i) * 3, 0, TAU); ctx.fill();
    }
    if (k === 0) { // roots in the loam
      ctx.strokeStyle = 'rgba(20,12,8,0.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const x0 = rnd(i + 70) * W, y0r = -300 + rnd(i + 80) * 900 - off; if (y0r > H || y0r < -900) continue;
        ctx.beginPath(); ctx.moveTo(x0, y0r); for (let j = 1; j <= 6; j++) ctx.lineTo(x0 + Math.sin(j * 1.3 + i) * 30, y0r + j * 60); ctx.stroke();
      }
    }
    // thin wavy dark line on the top edge of the band
    if (k > 0 && a > -40 && a < H + 40) {
      ctx.strokeStyle = 'rgba(28,20,14,0.75)'; ctx.lineWidth = 6; ctx.beginPath();
      for (let x = -300; x <= W + 300; x += 30) x === -300 ? ctx.moveTo(x, wav(x, a, k)) : ctx.lineTo(x, wav(x, a, k));
      ctx.stroke();
    }
  });
  if (o.dark) P.flash(o.dark, '#0B0806');
}
// black-and-red ware pot (red body, black shoulder/rim/inside) with ABSTRACT scratch strokes only. (x, y) = body centre
function pot(x, y, s = 1, rot = 0, scratch = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.beginPath(); ctx.ellipse(10, 135, 130, 22, 0, 0, TAU); ctx.fill();
  // body
  ctx.beginPath(); ctx.ellipse(0, 0, 150, 132, 0, 0, TAU); ctx.fillStyle = POT_RED; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = POT_RED_HI; ctx.beginPath(); ctx.ellipse(-60, 10, 50, 95, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = POT_BLACK; ctx.beginPath(); ctx.moveTo(-200, -200);
  for (let xx = -200; xx <= 200; xx += 20) ctx.lineTo(xx, -48 + Math.sin(xx * 0.05) * 7);
  ctx.lineTo(200, -200); ctx.closePath(); ctx.fill();
  ctx.restore();
  // neck + flared rim
  ctx.fillStyle = POT_BLACK; ctx.beginPath(); ctx.moveTo(-72, -118); ctx.lineTo(-62, -150); ctx.lineTo(62, -150); ctx.lineTo(72, -118); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -152, 98, 24, 0, 0, TAU); ctx.fillStyle = '#2C221E'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -152, 76, 15, 0, 0, TAU); ctx.fillStyle = '#0A0706'; ctx.fill();
  // abstract scratch strokes on the black shoulder (short random lines, never letters)
  ctx.strokeStyle = '#E2D2AE'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const p = clamp(scratch * 6 - k); if (p <= 0) continue;
    const sx = -95 + k * 37 + (rnd(k + 11) - 0.5) * 14, sy = -92 + rnd(k + 23) * 26, len = 16 + rnd(k + 5) * 16, a = (rnd(k + 41) - 0.5) * 1.4 + Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * len * p, sy + Math.sin(a) * len * p); ctx.stroke();
  }
  ctx.restore();
}
// red-brick wall corner (front face + receding side face), ground at y, front face spans x-w .. x
function brickCorner(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 300, hgt = 430, sw = 170, rise = 70, bh = 34, bl = 92;
  const tops = [0, 0, 1, 1, 2, 3, 3, 4]; // broken top steps (in courses), per column from the corner outward
  // side face (receding to the right)
  ctx.fillStyle = BRICK_DK; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hgt); ctx.lineTo(sw, -hgt + rise - bh); ctx.lineTo(sw, -rise * 0.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = MORTAR; ctx.lineWidth = 3;
  for (let r = 1; r * bh < hgt; r++) { ctx.beginPath(); ctx.moveTo(0, -r * bh); ctx.lineTo(sw, -r * bh * (1 - rise * 0.55 / hgt) - rise * 0.4); ctx.stroke(); }
  // front face, column by column with a broken stepped top
  for (let c = 0; c * 46 < w; c++) {
    const cx = -(c + 1) * 46, top = hgt - tops[Math.min(tops.length - 1, Math.floor(c / 1))] * bh * (c > 2 ? 1 : 0);
    ctx.fillStyle = BRICK; ctx.fillRect(cx, -top, 47, top);
  }
  for (let r = 0; r * bh < hgt; r++) {
    for (let c = -1; c * bl < w + bl; c++) {
      const bx = -c * bl - (r % 2) * (bl / 2), by = -(r + 1) * bh;
      const col = Math.floor(-bx / 46), top = hgt - tops[Math.min(tops.length - 1, Math.max(0, col))] * bh * (col > 2 ? 1 : 0);
      if (-by > top + 1 || bx > 0 || bx < -w - bl) continue;
      ctx.strokeStyle = MORTAR; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Math.max(-w, bx - bl), by); ctx.lineTo(Math.min(0, bx), by); ctx.stroke();
      if (bx <= 0 && bx > -w) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.stroke(); }
      if ((r * 7 + c * 3) % 5 === 0) { ctx.fillStyle = 'rgba(255,220,180,0.13)'; ctx.fillRect(Math.max(-w, bx - bl) + 4, by + 4, bl - 8, bh - 8); }
    }
  }
  ctx.fillStyle = 'rgba(255,230,190,0.25)'; ctx.fillRect(-6, -hgt, 6, hgt); // corner edge light
  ctx.restore();
}
// big pointing trowel, tip at (x, y), pointing down (rot rotates about the tip)
function trowel(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(18, 12); ctx.lineTo(-80, -250); ctx.lineTo(120, -250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#B9BFC0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-100, -262); ctx.lineTo(100, -262); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E6EAE8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-100, -262); ctx.lineTo(-10, -262); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7F8688'; ctx.fillRect(-100, -270, 200, 12);
  ctx.strokeStyle = '#5D6466'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -262); ctx.quadraticCurveTo(0, -320, 0, -340); ctx.stroke();
  ctx.fillStyle = '#5A3A22'; ctx.beginPath(); ctx.roundRect(-26, -580, 52, 250, 24); ctx.fill();
  ctx.fillStyle = '#7A5232'; ctx.beginPath(); ctx.roundRect(-18, -570, 14, 230, 8); ctx.fill();
  ctx.fillStyle = '#C9CED0'; ctx.fillRect(-28, -350, 56, 18);
  ctx.restore();
}
// coconut palm (tall, curved trunk with rings and coconuts)
function coconut(x, y, s = 1, lt = 0, col = G.palmDk, lean = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(lean * s, s); P.palm(0, 0, 1, lt, col);
  ctx.fillStyle = P.mix(col, '#000000', 0.25); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(70 + i * 12 - 6, -412 + (i % 2) * 10, 11, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function buildA(add, cue) {
  const t = {
    tamil: Wd('tamil', 0), older: Wd('older', 0), than: Wd('than', 0), told: Wd('told', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), siv: Wd('sivaganga', 2),
  };
  const a2 = t.tamil - 0.1, a3 = t.older - 0.05;
  const aMini = Math.max(t.told + 0.1, Math.min(Le(0) + 0.05, L(1) - 1.05));
  const a4 = L(1), a5 = L(2), zoomAt = t.siv + 0.3;

  // A1 · 0.0 HOOK: soil cross-section, trowel strikes, top loam band splits and slides apart onto a red-brick corner
  const HIT = 0.07;
  add({ id: 'a1-strike', at: 0, cam: [540, 700], zoom: 0.08, note: 'extreme close soil strata; big trowel strikes at 0.0, the loam band splits and slides apart (burst, flash, shake) revealing a red-brick wall corner, OLDER?', draw: (lt) => {
    P.bg(lt, { bands: [LOAM, LOAM], sun: null });
    const [sx, sy] = P.shk(lt, HIT, 30, 0.55);
    ctx.save(); ctx.translate(sx, sy);
    strata(-120 + lt * 30, lt);
    // the recess behind the drawer: dark cavity with the brick corner standing on laterite
    const off = -120 + lt * 30, D0 = 330, D1 = 900 - off - 30; // drawer top/bottom on screen (bottom tracks the loam/laterite line)
    const open = eo(clamp((lt - HIT - 0.04) / 0.5));
    if (open > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(-300, D0, W + 600, D1 - D0 + 30); ctx.clip();
      ctx.fillStyle = '#24170F'; ctx.fillRect(-300, D0, W + 600, D1 - D0 + 30);
      ctx.fillStyle = '#2E1E14'; for (let i = 0; i < 8; i++) ctx.fillRect(rnd(i + 3) * W, D0 + 30 + rnd(i + 7) * 500, 120, 8);
      const lift = sl(lt, HIT + 0.1, 0.6, 60);
      brickCorner(590, D1 + 6 + lift, 1.25);
      // dust hanging in the light
      for (let i = 0; i < 18; i++) { const u = (lt * 0.25 + rnd(i)) % 1; ctx.fillStyle = 'rgba(240,220,180,0.4)'; ctx.fillRect(160 + rnd(i + 9) * 760, D1 - u * 600, 5, 5); }
      ctx.restore();
    }
    // the two halves of the loam drawer (split along a jagged crack at x ~ 540) slide apart sideways
    const crack = (yy) => 540 + Math.sin(yy * 0.045) * 16 + Math.sin(yy * 0.13) * 8;
    for (const side of [-1, 1]) {
      const dx = side * 700 * open;
      ctx.save(); ctx.translate(dx, 0); ctx.beginPath();
      if (side < 0) { ctx.moveTo(-300, D0); for (let yy = D0; yy <= D1 + 30; yy += 20) ctx.lineTo(crack(yy), yy); ctx.lineTo(-300, D1 + 30); }
      else { ctx.moveTo(W + 300, D0); for (let yy = D0; yy <= D1 + 30; yy += 20) ctx.lineTo(crack(yy), yy); ctx.lineTo(W + 300, D1 + 30); }
      ctx.closePath(); ctx.save(); ctx.clip(); strata(off, lt); ctx.restore();
      // drawer edge: lit lip along the crack once it opens
      if (open > 0) { ctx.strokeStyle = '#5A4130'; ctx.lineWidth = 14; ctx.beginPath(); for (let yy = D0; yy <= D1 + 30; yy += 20) yy === D0 ? ctx.moveTo(crack(yy), yy) : ctx.lineTo(crack(yy), yy); ctx.stroke(); }
      ctx.restore();
    }
    // drawer seams (top and bottom rails of the band)
    ctx.fillStyle = 'rgba(20,12,8,0.8)'; ctx.fillRect(-300, D0 - 5, W + 600, 10); ctx.fillRect(-300, D1 + 26, W + 600, 8);
    // grass + coconut-root strip above (top soil surface)
    ctx.fillStyle = '#3F5A2E'; ctx.fillRect(-300, -300, W + 600, 430);
    for (let i = 0; i < 40; i++) { const gx = i * 30 - 20; ctx.fillStyle = i % 2 ? '#4E6E36' : '#35502A'; ctx.beginPath(); ctx.moveTo(gx, 132); ctx.lineTo(gx + 10 + Math.sin(lt * 4 + i) * 6, 70 + rnd(i) * 30); ctx.lineTo(gx + 22, 132); ctx.fill(); }
    // clods thrown from the strike
    for (let i = 0; i < 22; i++) {
      const u = lt - HIT; if (u < 0) break;
      const ang = -Math.PI / 2 + (rnd(i + 5) - 0.5) * 2.6, sp = 500 + 900 * rnd(i + 2);
      const x = 540 + Math.cos(ang) * sp * u, y = 440 + Math.sin(ang) * sp * u + 1600 * u * u, r = 8 + rnd(i) * 16;
      ctx.fillStyle = i % 3 ? LOAM : '#5A4130'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    P.burst(540, 430, lt, HIT, { col: G.orange, r: 420, n: 16 });
    P.burst(540, 430, lt, HIT + 0.05, { col: G.crimson, r: 250, n: 12 });
    // the trowel: already plunging at frame 0, strikes at HIT, then lifts away
    let ty, rot = 0;
    if (lt < HIT) { const k = lt / HIT; ty = lerp(280, 440, k); }
    else if (lt < HIT + 0.16) ty = 440 + Math.sin((lt - HIT) * 40) * 6;
    else { const k = eio(clamp((lt - HIT - 0.16) / 0.45)); ty = lerp(440, -500, k); rot = 0.6 * k; }
    trowel(540 + rot * 200, ty, 1.15, rot);
    P.tag('OLDER?', 540, 1300, lt, 0.32, { size: 110, bg: G.crimson, rot: -0.05 });
    ctx.restore();
    P.flash(0.6 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), G.cream);
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 });

  // A2 · "Tamil town": camera plunges down through laterite -> ochre -> umber; a black-and-red pot rushes into view
  add({ id: 'a2-plunge', at: a2, cam: [540, 900], zoom: 0.05, note: 'camera plunges down through laterite, ochre, umber bands (bands scroll up fast, speed streaks), a black-and-red pot with abstract scratches rushes up into view', draw: (lt, d) => {
    P.bg(lt, { bands: [LATERITE, LATERITE], sun: null });
    const k = eio(clamp(lt / (d * 0.92))), off = lerp(500, 3020, k), vel = Math.sin(Math.PI * clamp(lt / (d * 0.92)));
    const [sx] = P.shk(lt, 0, 10 * vel + 4, 10);
    ctx.save(); ctx.translate(sx, 0);
    strata(off, lt);
    // brick fragments + sherds embedded in the bands (world-fixed)
    for (let i = 0; i < 14; i++) {
      const wy = 1000 + rnd(i + 200) * 2300, y = wy - off; if (y < -60 || y > H + 60) continue;
      ctx.save(); ctx.translate(rnd(i + 210) * W, y); ctx.rotate(rnd(i + 220) * 3);
      ctx.fillStyle = i % 3 ? BRICK : POT_BLACK; ctx.fillRect(-34, -14, 68, 28); ctx.restore();
    }
    // speed streaks
    ctx.strokeStyle = `rgba(246,236,210,${0.35 * vel})`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const x = rnd(i + 300) * W, y = ((rnd(i + 310) * H - off * 0.6) % H + H) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 260 * vel); ctx.stroke(); }
    // the pot rushes up (world-fixed in the sand, grows as the camera nears it)
    const py = 3980 - off, ps = lerp(0.75, 1.25, k);
    pot(540, py, ps, Math.sin(lt * 3) * 0.05, 1);
    ctx.restore();
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.8 });

  // A3 · "older than we were told": pot centred on the pale sand layer, a ruler of ages beside it, its marker sinks, '?' slams
  const qT = t.than + 0.05 - a3;
  add({ id: 'a3-ruler', at: a3, cam: [540, 820], zoom: 0.05, note: 'the pot on the pale sand layer, a thin vertical ruler of ages beside it, its crimson marker sliding further down; a big ? slams; ILLUSTRATION', draw: (lt, d) => {
    P.bg(lt, { bands: [SAND, SAND], sun: null });
    strata(3020 + lt * 40, lt);
    const [sx, sy] = P.shk(lt, qT, 22, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    // sand shelf the pot sits on
    ctx.fillStyle = P.mix(SAND, '#000000', 0.12); ctx.beginPath(); ctx.ellipse(420, 1145, 270, 40, 0, 0, TAU); ctx.fill();
    pot(420, 1000 + Math.sin(lt * 2) * 4, 1.25, Math.sin(lt * 1.6) * 0.03, 1);
    // ruler of ages (no numbers): cream bar with ticks, a crimson marker sliding down
    const rx = 860, r0 = 250, r1 = 1360;
    ctx.fillStyle = G.ink; ctx.fillRect(rx - 22 + 8, r0 + 10, 44, r1 - r0);
    ctx.fillStyle = G.cream; ctx.fillRect(rx - 22, r0, 44, r1 - r0);
    ctx.fillStyle = G.ink; for (let i = 0; i <= 22; i++) { const y = r0 + 20 + i * ((r1 - r0 - 40) / 22); ctx.fillRect(rx - 22, y - 2, i % 5 ? 20 : 36, 4); }
    const my = lerp(520, 1180, eio(clamp(lt / d)));
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.moveTo(rx - 30, my); ctx.lineTo(rx - 90, my - 34); ctx.lineTo(rx - 90, my + 34); ctx.closePath(); ctx.fill();
    ctx.fillRect(rx - 26, my - 5, 52, 10);
    // faint trail where the marker was
    ctx.fillStyle = 'rgba(179,32,47,0.25)'; ctx.fillRect(rx - 8, 520, 16, Math.max(0, my - 520));
    P.burst(560, 560, lt, qT, { col: G.orange, r: 300, n: 14 });
    const qk = P.pop(lt, qT, 0.3);
    if (qk > 0) P.title('?', 560, 560, 380, G.crimson, { sc: lerp(1.8, 1, clamp((lt - qT) / 0.18)) * qk, rot: 0.08 });
    P.tag('ILLUSTRATION', 330, 1400, lt, 0.1, { size: 38, bg: G.navy, rot: 0.02 });
    ctx.restore();
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a3 + qT, 'slam', { gain: 0.9 });

  // A3b · mini series card over the dark soil
  add({ id: 'a3b-mini', at: aMini, cam: [540, 860], zoom: 0.03, note: 'drawMini series card (Sivaganga 7 / 38) over dark soil layers still sinking', draw: (lt, d) => {
    P.bg(lt, { bands: [UMBER, UMBER], sun: null });
    strata(3000 + lt * 120, lt, { dark: 0.55 });
    pot(420, 1000 - lt * 120, 1.25, 0, 1);
    P.flash(0.35, '#0B0806');
    drawMini(ctx, TNS.TN, { ep: 7, lt, d, w: 680, h: 860, y: 800 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.2, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-6 painted, 7 outline), AAZHI 38, pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-6 painted, Sivaganga outline), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, EVERY DISTRICT, soil-strata strip at the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 900, 480], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // thin soil strata strip along the poster foot (episode motif), sliding in like a drawer
    const sx = sl(lt, 0.2, 0.8, -W);
    [[LOAM, 1455], [LATERITE, 1490], [OCHRE, 1520], [UMBER, 1548], [SAND, 1572]].forEach(([c, y], k) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-300 + sx * (1 + k * 0.1), 1900);
      for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x + sx * (1 + k * 0.1), wav(x, y, k));
      ctx.lineTo(W + 300 + sx, 1900); ctx.closePath(); ctx.fill();
    });
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: G.orange };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 400 + (1 - rise) * 60, w: 860, h: 930 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.5; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = LATERITE; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Sivaganga (7): still an outline, a dashed laterite edge that marches (next to be dug)
    const s7 = clamp((lt - ev - 1.4) / 0.4);
    if (s7 > 0) { ctx.shadowBlur = 0; ctx.globalAlpha = rise * s7; ctx.strokeStyle = LATERITE; ctx.lineWidth = 5 / v.s; ctx.setLineDash([10 / v.s, 7 / v.s]); ctx.lineDashOffset = -lt * 30 / v.s; ctx.stroke(TN.d[7].path); ctx.setLineDash([]); }
    ctx.restore();
    ctx.restore();
    // a tiny trowel waits on Sivaganga
    const [gx, gy] = labelXY(TN, v, 7), ga = clamp((lt - ev - 1.6) / 0.4);
    if (ga > 0) { ctx.save(); ctx.globalAlpha = clamp(ga * 2); trowel(gx + 4, gy + Math.sin(lt * 5) * 4, 0.16 * eob(ga), 0.5); ctx.restore(); }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, LATERITE, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1400, lt, ev, { size: 52, bg: G.navy, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: Sivaganga poster + STOP 7 / 38; the poster slides apart in horizontal layers (drawers) onto the map zoom
  const poster = (lt) => {
    P.bg(lt, { bands: HOT, sun: [760, 520, 170], sunCol: '#FFF8E4', horizon: 860 });
    // distant blue hills
    P.hills(770 + sl(lt, 0, 0.6, 80), '#8EA2C2', 2, 190);
    P.hills(860 + sl(lt, 0.05, 0.6, 100), '#6F87AE', 5, 110);
    // dry plain
    ctx.fillStyle = '#D9B67A'; ctx.fillRect(-300, 880, W + 600, 1100);
    ctx.fillStyle = '#C9A266'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 21) * W - lt * 18, 900 + rnd(i + 31) * 80, 80, 6);
    // far coconut grove line
    for (let i = 0; i < 7; i++) coconut(40 + i * 170 + (i % 2) * 40 - lt * 14, 905 + sl(lt, 0.03 * i, 0.5, 140), 0.3 + (i % 3) * 0.04, lt, '#4D6A48', i % 2 ? -1 : 1);
    // the pale Vaigai sand bed with a thin teal thread
    const by = 1010 + sl(lt, 0.1, 0.6, 240);
    ctx.fillStyle = '#EDE0BE'; ctx.beginPath(); ctx.moveTo(-300, by);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, by + Math.sin(x * 0.006) * 20);
    for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, by + 230 + Math.sin(x * 0.005 + 1) * 26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 20) { const y = by + 115 + Math.sin(x * 0.009 + 0.6) * 38 + Math.sin(x * 0.03 + lt * 2) * 3; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(234,242,228,0.6)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 20) { const y = by + 110 + Math.sin(x * 0.009 + 0.6) * 38; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    // near coconut palms framing the poster
    coconut(70 - lt * 30, 1560, 1.35, lt, '#2C3B26', 1);
    coconut(1010 - lt * 40, 1500, 1.05, lt, '#34472D', -1);
    P.title('SIVAGANGA', 540, 300 + sl(lt, 0.25, 0.5, -60), 120, LATERITE, { a: clamp((lt - 0.25) / 0.2), track: 6 });
    ctx.save(); ctx.translate(540, 1330); ctx.scale(1.5, 1.5); P.ticket(0, 0, lt, t.stop - a5 + 0.12, 7); ctx.restore();
  };
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'Sivaganga poster (dry plain, coconut grove, blue hills, pale Vaigai sand bed + teal thread), SIVAGANGA title, STOP 7/38 ticket; the poster slides apart in layers onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    if (lt <= zt) { poster(lt); P.grain(); P.border(); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 7, lt: z, d: Math.max(0.9, d - zt) });
    // the poster slides away as 6 horizontal layers, alternating left / right (THE LAYER device)
    const N = 6, bh = (H + 600) / N;
    for (let i = 0; i < N; i++) {
      const p = eio(clamp((z - i * 0.035) / 0.4)); if (p >= 1) continue;
      ctx.save(); ctx.translate((i % 2 ? 1 : -1) * (W + 200) * p, 0);
      ctx.beginPath(); ctx.rect(-300, -300 + i * bh, W + 600, bh + 1); ctx.clip();
      poster(zt); P.grain(); P.border();
      ctx.fillStyle = 'rgba(28,20,14,0.85)'; ctx.fillRect(-300, -300 + (i + 1) * bh - 8, W + 600, 8);
      ctx.restore();
    }
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.45, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.6 }); cue(t.siv + 1.0, 'sparkle', { gain: 0.6 });
}
