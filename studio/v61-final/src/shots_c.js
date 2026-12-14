// v61 part C: lines 7-13 (L(7)=24.208 -> end 45.212). AAZHI 38 #29 Kallakurichi: the poet and the river rock.
// c1-stone   night, torch-lit granite temple wall (plain plinth mouldings, plain gopuram shoulder against the stars): a faceless
//            hand carries a torch along the wall and rows of carved grooves (no letters) catch gold one after another
//            (CHOLA INSCRIPTION / ABOUT 1000 CE)
// c2-gift    golden evening on the riverbank under a plain wooden pandal (cloth canopy, leaf string, marigold strands):
//            Kapilar sets the rose sister's little lamp on a low stone beside Malaiyaman's lamp; two steady flames
//            (MALAIYAMAN / LORD OF THIS LAND)
// c3-fire    night: Kapilar small, from behind, climbs the river rock with his lamp; on 'fire' a cream bloom swallows the
//            silhouette and his lamp flame rises into a tall flame column, sparks spiral to the stars; SILENT BEAT
//            32.85-33.85: flame settles, sparks drift, the fire shivers in the river (THE INSCRIPTION SAYS)
// c4-carved  cream poster with two arched panels: left the carved wall, right the rock at night; a long dotted thread of
//            years runs between them with tick marks (CARVED CENTURIES LATER / LEGEND OR RECORD?)
// c5-name    dawn: the rock today in the shallow Pennai, tiny plain shrine block and one small lamp burning, palmyras,
//            mist, egrets (KAPILAR KUNDRU)
// c6-map     continuity 29 / 38, next stop Villupuram (nocap)
// c7-ask     night river: two tiny lamps on leaf boats float side by side past the dark rock (GRIEF, OR A PROMISE?)
// c8-loop    a1Flame preroll -> ends exactly on frame 0 (rewatch loop)
// Rules: faceless figures, grooves only (no letters), no religious symbols, no body in fire, deterministic (rnd only).
import * as P from './poster.js';
import { C, riverBg, rock, kapilar, lamp, daughters, a1Flame } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- local colours (ART.md colour code) ----------
const SAND = '#E6CFA0', SAND_SH = '#C9AE7C', CH = '#5E9FB3', CH_DEEP = '#3C7489', BANK = '#4F7A4A', BANK_DK = '#2F4A32';
const ROCK = '#A8948C', ROCK_SH = '#76665F', ROCK_HI = '#C9B8AC', TEMPLE = '#B98B5E';
const NIGHT = '#1A1C33', MOON = '#F3EBD0', F1 = '#FFD15C', F2 = '#F59A3A', F3 = '#E0553A';
const DUSK = ['#3B2E4E', '#7A4E6A', '#D8826A', '#F2B27A'], DAY = ['#F6D38E', '#F0B46A', '#E69A5E'];
const DAWN = ['#3B2E4E', '#6A4A6E', '#B9707A', '#E79A7C', '#F2B27A'];
const WALL = '#9E8A78', GROOVE = '#5E4E44', INK = '#1C1A22', CREAM = '#F6ECD2', GOLD = '#E9B23C', CRIMSON = '#B3202F';
const INDIGO = '#3D4F8C', ROSE = '#D86A7A', SAFFRON = '#E89A4E', WOOD = '#7A5032', WOOD_DK = '#54351F', HAND = '#3A2A24';
const mix = P.mix;

// ---------- local helpers ----------
function glow(x, y, r, a, rgb = '255,209,92') {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stars(n, yMax, lt, seed = 3, yMin = 60) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = yMin + rnd(i * 1.7 + seed + 40) * (yMax - yMin), a = 0.3 + 0.35 * Math.sin(lt * 2.4 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
}
// flat wavy band from y down
function band(y, col, lt, amp = 8, f = 0.012, sp = 1.2, ph = 0) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y + Math.sin(x * f + lt * sp + ph) * amp);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
// darken everything except a pool of light at (x, y)
function lightPool(x, y, r, a = 0.6, rgb = '18,12,20') {
  const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}

// rows of carved grooves (short strokes, tiny arcs and dots of random length: unreadable, no letters).
// lit(r) 0..1 = gold catch-light on row r. Region x0..x1, rows from y0 with gap.
function grooveRows(x0, x1, y0, rows, gap, lit, o = {}) {
  const s = o.s || 1, wall = o.wall || WALL;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * gap, k = clamp(lit(r));
    let x = x0 + rnd(r * 3.3 + 1) * 20 * s, i = 0;
    const hiCol = mix(mix(wall, CREAM, 0.35), F1, k * 0.8), dk = mix(GROOVE, '#7A3A10', k * 0.5);
    ctx.lineCap = 'round';
    while (x < x1 - 20 * s) {
      const seed = r * 97 + i * 13.7, kind = rnd(seed), w = (8 + rnd(seed + 1) * 30) * s;
      if (x + w > x1) break;
      const yj = (rnd(seed + 2) - 0.5) * 5 * s;
      // light lip under the cut, then the dark cut itself
      const tilt = (rnd(seed + 3) - 0.5) * 6 * s, aw = (16 + rnd(seed + 4) * 16) * s;
      const cut = (oy) => {
        ctx.beginPath();
        if (kind < 0.6) { ctx.moveTo(x, y + yj + oy); ctx.lineTo(x + w, y + yj + oy + tilt); }
        else if (kind < 0.85) { ctx.moveTo(x, y + yj + oy + 4 * s); ctx.quadraticCurveTo(x + aw / 2, y + yj + oy - 7 * s, x + aw, y + yj + oy + 3 * s); }
        else { ctx.moveTo(x, y + yj + oy + 7 * s); ctx.lineTo(x + 9 * s, y + yj + oy - 6 * s); }
        ctx.stroke();
      };
      ctx.lineWidth = 6 * s; ctx.strokeStyle = hiCol; cut(4 * s);   // light lip under the cut
      ctx.lineWidth = 5 * s; ctx.strokeStyle = dk; cut(0);          // the dark cut
      x += (kind < 0.6 ? w : kind < 0.85 ? aw : 9 * s) + (5 + rnd(seed + 5) * 9) * s + (rnd(seed + 6) < 0.1 ? 24 * s : 0);
      i++;
    }
  }
}
// granite wall of big dressed blocks (courses offset)
function blockWall(x0, y0, x1, y1, ch, seed = 1, col = WALL) {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  let r = 0;
  for (let y = y0; y < y1; y += ch, r++) {
    // slight tone variation per block
    let x = x0 - rnd(r + seed) * 260;
    while (x < x1) {
      const bw = 200 + rnd(r * 7 + x * 0.01 + seed) * 200;
      ctx.fillStyle = mix(col, rnd(r * 3 + x * 0.02 + seed) > 0.5 ? '#B09C88' : '#8C7868', 0.35);
      ctx.fillRect(Math.max(x0, x + 4), y + 4, Math.min(bw - 8, x1 - x - 4), ch - 8);
      ctx.fillStyle = mix(col, GROOVE, 0.55); ctx.fillRect(x, y, 4, ch);
      x += bw;
    }
    ctx.fillStyle = mix(col, GROOVE, 0.55); ctx.fillRect(x0, y, x1 - x0, 4);
    ctx.fillStyle = mix(col, CREAM, 0.18); ctx.fillRect(x0, y + 4, x1 - x0, 3);
  }
}
// plain horizontal moulding bands (no carvings)
function mouldings(y, dir, col = WALL) {
  const bands = [[0, 46, 0.0], [46, 22, 0.25], [68, 60, 0.08], [128, 18, 0.35], [146, 34, 0.12]];
  for (const [o, h, dk] of bands) {
    const yy = dir > 0 ? y + o : y - o - h;
    ctx.fillStyle = mix(col, GROOVE, dk); ctx.fillRect(-300, yy, W + 600, h);
    ctx.fillStyle = mix(col, CREAM, 0.2); ctx.fillRect(-300, yy, W + 600, 3);
  }
}
// handheld torch: wooden stick, cloth-wrapped head, flame (x, y = flame base), angle a
function torch(x, y, s, lt, a = -0.25) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-9, 10, 18, 260);
  ctx.fillStyle = '#6B4A30'; ctx.beginPath(); ctx.roundRect(-20, -6, 40, 44, 8); ctx.fill();
  ctx.fillStyle = '#4A3222'; for (let i = 0; i < 3; i++) ctx.fillRect(-20, 2 + i * 12, 40, 4);
  ctx.rotate(-a * 0.8);
  flameShape(0, 0, 70 + 10 * Math.sin(lt * 13), 34, lt, 1, 3.3);
  ctx.restore();
}
// flat layered gouache flame: base (x, y), height h, half-width w
function flameShape(x, y, h, w, lt, a = 1, seed = 0, cols = [F3, F2, F1, '#FFF4D0']) {
  if (h <= 1 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  cols.forEach((c, j) => {
    const k = 1 - j * 0.22, hh = h * (1 - j * 0.16), ww = w * k;
    ctx.beginPath(); ctx.moveTo(x - ww, y);
    const n = 10;
    for (let i = 1; i <= n; i++) {
      const u = i / n, yy = y - hh * u, wob = Math.sin(lt * 9 + u * 6 + seed + j) * ww * 0.18 * u;
      ctx.lineTo(x - ww * Math.pow(1 - u, 0.7) * (1 + 0.15 * Math.sin(u * 9 + lt * 7 + seed)) + wob, yy);
    }
    const tip = Math.sin(lt * 6 + seed + j) * ww * 0.35;
    ctx.lineTo(x + tip, y - hh * 1.04);
    for (let i = n; i >= 1; i--) {
      const u = i / n, yy = y - hh * u, wob = Math.sin(lt * 9 + u * 6 + seed + j) * ww * 0.18 * u;
      ctx.lineTo(x + ww * Math.pow(1 - u, 0.7) * (1 + 0.15 * Math.sin(u * 8 + lt * 8 + seed + 2)) + wob, yy);
    }
    ctx.quadraticCurveTo(x, y + ww * 0.12, x - ww, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  ctx.restore();
}
// rising sparks spiralling up from (x, y)
function sparks(x, y, lt, n, k, o = {}) {
  if (k <= 0) return;
  const rise = o.rise || 900, spin = o.spin ?? 1, life = o.life || 2.2;
  for (let i = 0; i < n; i++) {
    const age = ((lt + rnd(i + 7) * life) % life) / life;
    const r = (20 + rnd(i) * 120) * (0.3 + age), ang = rnd(i + 3) * TAU + age * 5 * spin + (o.drift || 0) * lt;
    const sx = x + Math.cos(ang) * r + (o.wind || 0) * age * 160, sy = y - age * rise * (0.6 + rnd(i + 11) * 0.6);
    const a = k * (1 - age) * (0.6 + 0.4 * Math.sin(lt * 17 + i));
    ctx.fillStyle = i % 3 ? `rgba(255,209,92,${a})` : `rgba(255,244,208,${a})`;
    const sz = (o.size || 7) * (1 - age * 0.6);
    ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
  }
}
// palmyra-like tree: straight dark trunk, round fan crown (y = ground)
function palmyra(x, y, s, lt, col = BANK_DK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  const lean = Math.sin(x) * 14;
  poly([[-12, 0], [lean - 8, -520], [lean + 8, -520], [12, 0]], col);
  ctx.translate(lean, -530); ctx.rotate(Math.sin(lt * 1.1 + x) * 0.03);
  // drooping dry fronds below, then fan leaves (each a split fan of thin blades) all round the top
  for (let i = 0; i < 5; i++) { const a = Math.PI * (0.3 + i * 0.1); ctx.save(); ctx.rotate(a); poly([[0, -5], [120, -10], [150, 4], [0, 5]], col); ctx.restore(); }
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * 1.05 + (i / 11) * Math.PI * 1.1 + Math.sin(lt * 1.3 + i) * 0.03, len = 120 + (i % 3) * 22;
    ctx.save(); ctx.rotate(a); poly([[0, -4], [len * 0.55, -6], [len * 0.55, 6], [0, 4]], col);
    ctx.translate(len * 0.5, 0);
    for (let b = -3; b <= 3; b++) { ctx.save(); ctx.rotate(b * 0.16); poly([[0, -4], [len * 0.55, -7], [len * 0.62, 0], [len * 0.55, 7], [0, 4]], col); ctx.restore(); }
    ctx.restore();
  }
  ell(0, 0, 30, 26, col);
  ctx.restore();
}
// ONE sister on her own, drawn in the same figure kit as A's daughters() (skirt with gold border, davani, jasmine, faceless).
// which 'rose' | 'saffron'; x = her centre, y = feet, ~230*s tall; o.noLamp: hands folded (her lamp has been given).
function oneSister(which, x, y, s, lt, o = {}) {
  const col = which === 'rose' ? ROSE : SAFFRON, side = o.flip ? -1 : 1;
  const c = col, cD = mix(col, '#3A1A20', 0.3), cL = mix(col, '#FFF0E0', 0.4), sk = C.skin, hair = '#2A2024';
  const strk = (pts, cc, w) => { ctx.strokeStyle = cc; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(s * side, s);
  const sw = Math.sin(lt * 1.2 + x) * 1.5;
  ell(0, 2, 50, 8, 'rgba(20,10,10,0.22)');
  ell(-9, -3, 9, 5, C.skinSh); ell(9, -3, 9, 5, C.skinSh);
  poly([[-20, -120], [20, -120], [34, -6], [-34, -6]], c);
  poly([[-32, -22], [32, -22], [34, -6], [-34, -6]], mix(col, GOLD, 0.45));
  strk([[0, -118], [0, -24]], cD, 3);
  poly([[-12, -176], [-2, -174], [-14 + sw, -136], [-28 + sw, -130]], cL);       // davani tail
  poly([[-18, -120], [-17, -168], [-10, -178], [10, -178], [17, -168], [18, -120]], cD);
  poly([[-16, -176], [-4, -178], [20, -128], [19, -114], [6, -116], [-18, -152]], cL);
  ctx.fillStyle = sk; ctx.fillRect(-5, -188, 10, 12);
  ell(0, -198, 18, 18, sk); ell(0, -205, 19, 13, hair); ell(-15, -198, 7, 12, hair);
  ell(-13, -210, 4, 4, C.jasmine); ell(-17, -204, 3.5, 3.5, C.jasmine);
  if (o.noLamp) { strk([[-15, -170], [-20, -142], [0, -132]], sk, 8); strk([[15, -170], [20, -142], [2, -134]], sk, 8); }
  else {
    strk([[-15, -170], [-22, -140], [-6, -126]], sk, 8); strk([[15, -170], [22, -142], [4, -132]], sk, 8);
    lamp(-11, -124, 0.42, lt, { flame: 1, wind: 0, seed: 9.1 });
  }
  ctx.restore();
}
// faceless chief Malaiyaman (A's figure kit look: skin tone, indigo dhoti + upper cloth, plain gold bands), y = feet
function chief(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const b = Math.sin(lt * 1.3) * 2, sk = C.skin, skS = C.skinSh, ind = INDIGO, indD = mix(INDIGO, '#101020', 0.35), indL = mix(INDIGO, '#E8E4F4', 0.25);
  ell(0, 2, 70, 9, 'rgba(20,10,10,0.25)');
  ell(-16, -4, 14, 6, skS); ell(16, -4, 14, 6, skS);
  poly([[-50, -176], [50, -176], [58, -8], [-58, -8]], ind);                 // indigo dhoti
  poly([[-58, -30], [58, -30], [58, -8], [-58, -8]], mix(ind, GOLD, 0.45));   // plain border
  ctx.strokeStyle = indD; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -172); ctx.lineTo(10, -34); ctx.stroke();
  poly([[-46, -176], [-44, -280 + b], [-30, -300 + b], [30, -300 + b], [44, -280 + b], [46, -176]], sk); // torso
  poly([[-34, -300 + b], [-10, -300 + b], [46, -200], [46, -176], [26, -176], [-44, -270 + b]], indL); // upper cloth
  ctx.fillStyle = GOLD; ctx.fillRect(-50, -190, 100, 14);                       // plain gold waist band
  ctx.fillStyle = sk; ctx.fillRect(-10, -318 + b, 20, 20);
  ell(0, -340 + b, 30, 32, sk);                                                 // faceless head
  ell(0, -356 + b, 31, 18, '#2A2024'); ell(-22, -340 + b, 10, 16, '#2A2024');  // hair
  ctx.fillStyle = GOLD; ctx.fillRect(-32, -364 + b, 64, 11);                    // plain gold head band
  ctx.strokeStyle = sk; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -284 + b); ctx.lineTo(-50, -220); ctx.lineTo(-46, -170); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -284 + b);
  if (o.reach) { ctx.lineTo(70, -230); ctx.lineTo(104, -206); } else { ctx.lineTo(50, -220); ctx.lineTo(48, -170); }
  ctx.stroke();
  ctx.restore();
}
// small leaf-cup boat (y = waterline)
function leafBoat(x, y, s, col = '#5E7A3A') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, -12); ctx.quadraticCurveTo(0, 30, 60, -12); ctx.quadraticCurveTo(0, 8, -60, -12); ctx.fill();
  poly([[-62, -14], [-40, 10], [40, 10], [62, -14], [0, -4]], col);
  ctx.fillStyle = mix(col, '#000000', 0.3); ctx.fillRect(-40, 4, 80, 6);
  ctx.restore();
}

// ---------- c1: the carved wall (also reused small in c4) ----------
function wallScene(lt, o = {}) {
  const tx = o.torchX ?? 700, ty = o.torchY ?? 820;
  // night sky strip + plain gopuram shoulder (no sculpture)
  P.bg(lt, { bands: ['#14162B', '#1A1C33', '#262848'], sun: null, horizon: 330 });
  stars(26, 300, lt, 21, 80);
  poly([[560, 360], [600, 40], [940, 40], [990, 360]], mix(TEMPLE, NIGHT, 0.5));
  for (let i = 0; i < 4; i++) { ctx.fillStyle = mix(TEMPLE, NIGHT, 0.68); ctx.fillRect(590 + i * 10, 300 - i * 70, 400 - i * 20, 12); }
  // cornice + wall + plinth
  mouldings(470, -1);
  blockWall(-300, 470, W + 300, 1420, 158, 3);
  mouldings(1420, 1);
  ctx.fillStyle = mix(WALL, NIGHT, 0.55); ctx.fillRect(-300, 1600, W + 600, 600);
  // plain pilaster at the left
  ctx.fillStyle = mix(WALL, CREAM, 0.12); ctx.fillRect(40, 330, 120, 1290);
  ctx.fillStyle = mix(WALL, GROOVE, 0.4); ctx.fillRect(152, 330, 10, 1290);
  // the inscription: rows across the wall
  grooveRows(200, 1010, 560, 13, 64, o.lit || (() => 0));
  // torchlight: warm wash + darkness elsewhere
  glow(tx, ty, 640, 0.42, '255,170,90');
  lightPool(tx, ty, 900, 0.72);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 7 ── c1: the Chola inscription
  const t7 = L(7), t8 = L(8), tChola = Wd('Chola', 7) - t7, tInsc = Wd('inscription', 7) - t7;
  S('c1-stone', t7, { cam: [600, 900], zoom: 0.035, note: 'night, torch-lit granite temple wall with plain mouldings and a plain gopuram shoulder against the stars: a faceless hand carries a torch along the wall, rows of carved grooves (unreadable, no letters) catch gold one after another (CHOLA INSCRIPTION / ABOUT 1000 CE)' }, (lt, d) => {
    const u = eio(clamp(lt / d));
    const tx = lerp(860, 560, u), ty = lerp(640, 1080, u) + Math.sin(lt * 2.2) * 8;
    const lit = (r) => clamp((lt - 0.15 - r * 0.16) / 0.3) * (0.55 + 0.45 * clamp(1 - Math.abs(560 + r * 64 - ty) / 520));
    wallScene(lt, { torchX: tx, torchY: ty, lit });
    // hand + torch from the right edge
    ctx.strokeStyle = HAND; ctx.lineCap = 'round'; ctx.lineWidth = 64;
    ctx.beginPath(); ctx.moveTo(W + 200, ty + 380); ctx.quadraticCurveTo(tx + 260, ty + 300, tx + 70, ty + 210); ctx.stroke();
    ell(tx + 56, ty + 200, 40, 32, HAND, -0.6);
    torch(tx, ty, 1.1, lt, -0.3);
    glow(tx - 20, ty - 40, 180, 0.5, '255,220,140');
    P.tag('CHOLA INSCRIPTION', 540, 230, lt, tChola, { bg: GOLD, fg: INK, size: 56 });
    P.tag('ABOUT 1000 CE', 700, 360, lt, tInsc, { bg: CREAM, fg: INK, size: 36, rot: 0.03 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(t7 + 0.12, 'chisel', { gain: 0.4 });
  cue(t7 + tChola, 'swell', { gain: 0.3 });

  // 8 ── c2: the gift under the pandal
  const t9 = L(9), tMal = Wd('Malaiyaman', 8) - t8, tLand = Wd('land', 8) - t8;
  S('c2-gift', t8, { cam: [560, 1050], zoom: 0.035, note: "golden evening on the Pennai bank under a plain wooden pandal (cloth canopy, leaf string, marigold strands): Kapilar sets the rose sister's small lamp on a low stone beside Malaiyaman's lamp (indigo faceless chief, plain gold band); the two flames burn steady side by side (MALAIYAMAN / LORD OF THIS LAND)" }, (lt, d) => {
    riverBg(lt, { sky: DAY, sun: [250, 760, 150], y: 880, temple: true, pan: -lt * 6 });
    // near bank: green ground under the pandal
    band(1250, BANK, 0, 10, 0.006, 0, 1);
    band(1300, mix(BANK, SAND, 0.45), 0, 6, 0.01, 0, 2);
    ctx.fillStyle = '#C9A76E'; poly([[90, 1330], [990, 1330], [1060, 1520], [20, 1520]], '#C9A76E'); // woven mat
    ctx.fillStyle = '#B08E58'; for (let i = 0; i < 8; i++) ctx.fillRect(40 + i * 4, 1350 + i * 22, 1000 - i * 8, 5);
    // pandal posts + canopy
    for (const px of [120, 960]) { ctx.fillStyle = WOOD_DK; ctx.fillRect(px - 14, 560, 28, 800); }
    for (const px of [300, 780]) { ctx.fillStyle = mix(WOOD_DK, DAY[2], 0.3); ctx.fillRect(px - 9, 600, 18, 640); }
    poly([[60, 560], [1020, 560], [980, 470], [100, 470]], '#F1E6CC');
    poly([[60, 560], [1020, 560], [1020, 584], [60, 584]], '#D9C9A6');
    // scalloped cloth edge
    ctx.fillStyle = '#F1E6CC'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(100 + i * 80, 584, 40, 0, Math.PI); ctx.fill(); }
    // leaf string + marigold strands
    for (let i = 0; i < 24; i++) { const x = 90 + i * 39; poly([[x, 628], [x + 14, 664 + (i % 2) * 8], [x + 28, 628]], i % 2 ? '#3E7A3A' : '#5C9A48'); }
    for (const sx of [150, 300, 780, 930]) for (let j = 0; j < 9; j++) { const sw = Math.sin(lt * 1.4 + sx) * j * 0.6; ell(sx + sw, 680 + j * 24, 11, 11, j % 2 ? '#F0A02E' : '#E7842A'); }
    // the low stone between them, Malaiyaman's lamp already on it
    const stX = 600, stY = 1300;
    poly([[stX - 110, stY], [stX - 96, stY - 70], [stX + 96, stY - 70], [stX + 110, stY]], ROCK);
    ctx.fillStyle = ROCK_HI; ctx.fillRect(stX - 96, stY - 74, 192, 8);
    // Kapilar sets the rose sister's lamp down (lamp travels from his hands to the stone)
    const gp = eio(clamp((lt - 0.25) / (tMal - 0.35)));
    const lx = lerp(430, stX - 46, gp), ly = lerp(1110, stY - 76, gp) - Math.sin(gp * Math.PI) * 30;
    // warm halo once both flames sit together
    const both = clamp((lt - tMal + 0.1) / 0.6);
    glow(stX, stY - 110, 420, 0.25 + 0.25 * both, '255,200,110');
    // people
    oneSister('saffron', 170, 1350, 1.25, lt);                          // the saffron sister keeps her own lamp
    kapilar(330, 1340, 1.0, lt, { pose: 'give', lamp: false });
    chief(800, 1345, 1.05, lt, { flip: true, reach: lt > tMal });
    oneSister('rose', 945, 1345, 1.25, lt, { noLamp: true, flip: true });
    lamp(stX + 46, stY - 76, 1.0, lt, { flame: 1, wind: 0 });
    lamp(lx, ly, 1.0, lt, { flame: 1, wind: 0 });
    glow(stX, stY - 110, 160, 0.35 * both, '255,240,190');
    // gold petals settle once given
    if (both > 0) for (let i = 0; i < 14; i++) { const age = ((lt - tMal) * 0.35 + rnd(i)) % 1; ell(200 + rnd(i + 4) * 700, 600 + age * 700, 8, 5, `rgba(240,160,46,${0.8 * both * (1 - age)})`, age * 6 + i); }
    P.tag('MALAIYAMAN', 540, 250, lt, tMal, { bg: INDIGO, fg: CREAM, size: 60 });
    P.tag('LORD OF THIS LAND', 540, 380, lt, tLand, { bg: GOLD, fg: INK, size: 46, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  });
  cue(t8 + tMal, 'bell', { gain: 0.4 });

  // 9 ── c3: the climb and the flame (+ SILENT BEAT 32.85-33.85)
  const t10 = L(10), tClimb = Wd('climbed', 9) - t9, tFire = Wd('fire', 9) - t9;
  const RX = 540, RB = 1330, RS = 1.25, RTOP = RB - 360 * RS; // rock base / scale / top
  S('c3-fire', t9, { cam: [540, 860], zoom: 0.035, note: 'night: Kapilar small, seen from behind, climbs the river rock with his lamp; on fire a cream bloom swallows the silhouette (no body burning) and his lamp flame rises into a tall gold-orange flame column, sparks spiral up to the stars; SILENT BEAT 32.85-33.85: no cues/tags, the flame settles, sparks drift, fire shivers on the river (THE INSCRIPTION SAYS)' }, (lt, d) => {
    const fk = clamp((lt - tFire) / 0.6), fe = eo(fk);                    // flame growth
    const calm = clamp((lt - tFire - 0.8) / 1.2);                         // settles during the silent beat
    const colH = fe * lerp(560, 480, calm), colW = fe * lerp(110, 92, calm);
    const [dx, dy] = P.shk(lt, tFire + 0.05, 12, 0.5);
    ctx.save(); ctx.translate(dx, dy);
    riverBg(lt, { night: true, moon: [860, 300, 54], y: 820, temple: true });
    // the whole night warms with the flame
    glow(RX, RTOP - 200, 900, 0.35 * fe, '245,154,58');
    // fire reflection shivering in the river below the rock
    if (fe > 0) for (let i = 0; i < 16; i++) {
      const y = RB + 30 + i * 18 + i * i * 0.9, w = (40 + i * 10) * fe, x = RX + Math.sin(lt * 2.2 + i * 1.4) * (6 + i * 2.5);
      ctx.save(); ctx.globalAlpha = (0.55 - i * 0.03) * fe; ell(x, y, w, 4 + i * 0.25, i % 3 ? F2 : F1); ctx.restore();
    }
    rock(RX, RB, RS, lt, { glow: 0.15 + 0.85 * fe, night: true });
    // Kapilar's climb (small, from behind) along the left shoulder to the top
    const cu = eio(clamp((lt - 0.05) / (tFire - 0.35)));
    const ex = lerp(-0.8, -0.04, cu), kx = RX + ex * 310 * RS, ky = RB - 360 * RS * Math.sqrt(Math.max(0, 1 - ex * ex)) + 8;
    const merge = clamp((lt - tFire + 0.05) / 0.45);
    const pose = cu < 0.97 ? 'climb' : 'stand';
    if (merge < 1) kapilar(kx, ky, 0.34, lt, { pose, back: true, lamp: true, a: 1 - merge });
    // his small lamp glow before the flare
    glow(kx + 10, ky - 70, 90 * (1 - fe) + 40, 0.5 * (1 - fe), '255,209,92');
    // the flame column rises from where his lamp was
    const fx = RX - 0.04 * 310 * RS, fy = RTOP + 18;
    glow(fx, fy - colH * 0.45, 260 + colH * 0.5, 0.55 * fe, '255,190,90');
    flameShape(fx, fy, colH, colW, lt, fe, 1.7);
    flameShape(fx - colW * 0.7, fy, colH * 0.45, colW * 0.4, lt * 1.2, fe * 0.9, 4.2);
    flameShape(fx + colW * 0.8, fy, colH * 0.38, colW * 0.36, lt * 1.1, fe * 0.9, 7.9);
    // cream bloom: the figure merges into the light
    const bloom = clamp(merge * 2) * (1 - clamp((lt - tFire - 0.5) / 0.7));
    glow(kx, ky - 60, 230, 0.95 * bloom, '255,244,208');
    P.burst(fx, fy - 120, lt, tFire + 0.05, { col: '#FFE7A8', r: 240, n: 10 });
    sparks(fx, fy - colH * 0.3, lt, 70, fe, { rise: 820, life: 2.6, size: 11, wind: 0.25 * calm, drift: 0.2 });
    ctx.restore();
    P.tag('THE INSCRIPTION SAYS', 540, 230, lt, tClimb, { bg: CREAM, fg: INK, size: 50 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(t9 + tFire, 'swell', { gain: 0.6 });
  cue(t9 + tFire + 0.05, 'sizzle', { gain: 0.45 });
  // SILENT BEAT 32.85-33.85: no cues

  // 10 ── c4: carved centuries later
  const t11 = L(11), tCarved = Wd('carved', 10) - t10, tAfter = Wd('after', 10) - t10;
  S('c4-carved', t10, { cam: [540, 820], zoom: 0.03, note: 'cream poster, two arched panels: left the torch-lit carved wall (grooves), right the river rock at night with an ember on top; a long dotted crimson thread of years with tick marks runs from the rock to the wall (CARVED CENTURIES LATER / LEGEND OR RECORD?)' }, (lt, d) => {
    ctx.fillStyle = P.G.paper; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = mix(P.G.paper, SAND_SH, 0.4); ctx.fillRect(-300, 1120, W + 600, 900);
    const panel = (x, w, y0, y1, fn) => {
      ctx.save(); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0 + w / 2); ctx.arc(x + w / 2, y0 + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y1); ctx.closePath();
      ctx.fillStyle = INK; ctx.save(); ctx.translate(10, 12); ctx.fill(); ctx.restore();
      ctx.clip(); fn(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y0 + w / 2); ctx.arc(x + w / 2, y0 + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y1); ctx.closePath();
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
    };
    const sIn = P.pop(lt, 0.05, 0.5), sIn2 = P.pop(lt, 0.25, 0.5);
    // left: the carved wall
    ctx.save(); ctx.translate(0, (1 - sIn) * 60); ctx.globalAlpha = clamp(sIn * 1.5);
    panel(80, 440, 340, 1080, () => {
      ctx.save(); ctx.translate(80, 300); ctx.scale(0.5, 0.5); ctx.translate(-120, 0);
      wallScene(lt, { torchX: 620, torchY: 900, lit: (r) => 0.6 + 0.4 * Math.sin(lt * 2 - r * 0.5) });
      ctx.restore();
    });
    ctx.restore();
    // right: the rock at night
    ctx.save(); ctx.translate(0, (1 - sIn2) * 60); ctx.globalAlpha = clamp(sIn2 * 1.5);
    panel(560, 440, 340, 1080, () => {
      ctx.save(); ctx.translate(560, 320); ctx.scale(0.42, 0.42); ctx.translate(-20, 0);
      riverBg(lt, { night: true, moon: [820, 300, 60], y: 800, temple: false });
      rock(540, 1500, 1.25, lt, { glow: 0.35 });
      glow(530, 1500 - 450, 200, 0.6, '255,190,90');
      flameShape(530, 1500 - 440, 60, 22, lt, 1, 2.2);
      ctx.restore();
    });
    ctx.restore();
    // the thread of years: from the rock (right) dipping down and across to the wall (left)
    const tp = eio(clamp((lt - 0.4) / 2.0));
    const path = (u) => { const x = lerp(780, 300, u), y = 1110 + Math.sin(u * Math.PI) * 190 + Math.sin(u * TAU * 2) * 18; return [x, y]; };
    const N = 48;
    for (let i = 0; i <= N; i++) {
      const u = i / N; if (u > tp) break;
      const [x, y] = path(u);
      ell(x, y, 6, 6, CRIMSON);
      if (i % 6 === 0) { // tick marks: a small bar for each passing span of years
        const k = P.pop(lt, 0.4 + u * 2.0, 0.3), [x2, y2] = path(Math.min(1, u + 0.01)), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.fillStyle = INK; ctx.fillRect(-26, -4, 52, 8); ctx.restore();
      }
    }
    // end pins: small flame at the rock end, gold dot at the wall end when the thread arrives
    ell(780, 1110, 16, 16, INK); flameShape(780, 1102, 36, 12, lt, 1, 5.5);
    const arr = P.pop(lt, 2.4, 0.35); if (arr > 0) { ell(300, 1110, 22 * arr, 22 * arr, INK); ell(300, 1110, 14 * arr, 14 * arr, GOLD); }
    const [bx, by] = path(tp); if (tp > 0 && tp < 1) { glow(bx, by, 60, 0.7, '233,178,60'); ell(bx, by, 12, 12, GOLD); }
    P.tag('CARVED CENTURIES LATER', 540, 200, lt, tCarved, { bg: CRIMSON, fg: CREAM, size: 48 });
    P.tag('LEGEND OR RECORD?', 540, 1405, lt, tAfter, { bg: GOLD, fg: INK, size: 46, rot: 0.03 });
    P.grain(); P.border();
  });
  for (let i = 0; i < 3; i++) cue(t10 + 0.45 + i * 0.8, 'tock', { gain: 0.35 });

  // 11 ── c5: Kapilar Kundru at dawn
  const t12 = L(12), tMap = t12 - 0.6, tName = Wd('name', 11) - t11;
  S('c5-name', t11, { cam: [600, 1000], zoom: 0.035, note: 'dawn: the rock today in the shallow Pennai, a tiny plain shrine block on top and one small lamp burning; palmyras on the near bank, mist bands, two egrets (KAPILAR KUNDRU)' }, (lt, d) => {
    riverBg(lt, { sky: DAWN, sun: [330, 860, 110], y: 880, temple: true, templeX: 860, templeS: 0.8, pan: lt * 5 });
    // mist bands drifting over the river
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#F6D9C8'; ctx.fillRect(-300 + ((lt * 20 * (i + 1)) % 200), 930 + i * 70, W + 600, 26); ctx.restore(); }
    // sun path in the water
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.globalAlpha = 0.45 - i * 0.04; ell(330 + Math.sin(lt * 1.6 + i) * 8, 960 + i * 26, 60 - i * 4, 4, '#FBE3A1'); ctx.restore(); }
    rock(640, 1330, 1.1, lt, { shrine: true, glow: 0.1 });
    // one small lamp on the rock top, beside the shrine block
    const ltop = 1330 - 360 * 1.1;
    lamp(560, ltop + 12, 0.8, lt, { flame: 0.9, wind: Math.sin(lt * 1.2) * 0.2 });
    glow(560, ltop - 10, 80, 0.45, '255,209,92');
    // two egrets gliding across
    for (let i = 0; i < 2; i++) {
      const x = lerp(-80, 700, clamp(lt / 3.2)) + i * 90, y = 640 - i * 40 + Math.sin(lt * 2 + i) * 6, f = Math.sin(lt * 6 + i * 1.5);
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#F7F2E6';
      ell(0, 0, 26, 9, '#F7F2E6'); poly([[-6, -2], [-24, -26 - f * 18], [6, -4]], '#F7F2E6'); poly([[2, -2], [24, -30 - f * 18], [16, -2]], '#EDE6D6');
      ctx.strokeStyle = '#F7F2E6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(22, -2); ctx.quadraticCurveTo(34, -10, 42, -6); ctx.stroke();
      ctx.restore();
    }
    // near bank foreground: dark grass bank + palmyras framing the left
    ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1360); ctx.quadraticCurveTo(200, 1380, 360, 1560); ctx.quadraticCurveTo(520, 1760, W + 300, 1700); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = BANK_DK; ctx.fill();
    palmyra(80, 1420, 1.25, lt, mix(BANK_DK, '#1a1424', 0.4));
    palmyra(210, 1460, 0.95, lt + 1, mix(BANK_DK, '#1a1424', 0.25));
    for (let i = 0; i < 18; i++) { const gx = 300 + i * 46, gy = 1600 + Math.sin(i) * 30 + i * 4; poly([[gx, gy], [gx + 10 + Math.sin(lt + i) * 4, gy - 60], [gx + 18, gy]], BANK); }
    P.tag('KAPILAR KUNDRU', 600, 300, lt, tName, { bg: GOLD, fg: INK, size: 60 });
    P.vignette(0.3); P.grain(); P.border();
  });
  cue(t11 + tName, 'swell', { gain: 0.35 });

  // 12 ── c6: continuity map
  const t13 = L(13), tAsk = t13 - 0.3;
  S('c6-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Kallakurichi paints in, 29 / 38, next stop Villupuram (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 29, lt: lt * 1.35, d: d * 1.35 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // 13 ── c7: two tiny lamps float past the rock
  const tLoop = Wd('kept', 13) + 0.45;
  S('c7-ask', tAsk, { cam: [540, 1150], zoom: 0.04, note: 'night river: two tiny lamps on leaf boats float side by side on the dark water past the dark rock, moon path, stars (GRIEF, OR A PROMISE?)' }, (lt, d) => {
    P.bg(lt, { bands: ['#121427', '#1A1C33', '#23264A', '#2D2F55'], sun: [330, 560, 60], sunCol: MOON, horizon: 900 });
    stars(60, 820, lt, 13);
    glow(330, 560, 260, 0.2, '243,235,208');
    // far bank + temple silhouette
    band(900, '#141628', lt * 0, 0);
    for (let i = 0; i < 6; i++) { const w = 120 - i * 14; ctx.fillStyle = '#16182C'; ctx.fillRect(655 - w / 2, 905 - (i + 1) * 30, w, 32); } // plain stepped gopuram silhouette
    band(930, mix(CH_DEEP, NIGHT, 0.65), lt, 3, 0.01, 0.5);
    rock(840, 1130, 0.75, lt, { glow: 0, pool: false, night: true });
    { const g = ctx.createLinearGradient(0, 780, 0, 900); g.addColorStop(0, 'rgba(26,28,51,0)'); g.addColorStop(1, 'rgba(26,28,51,0.55)');
      ctx.fillStyle = g; ctx.fillRect(-300, 780, W + 600, 120); ctx.fillStyle = 'rgba(26,28,51,0.55)'; ctx.fillRect(-300, 900, W + 600, 300); } // keep the rock dark
    // moon path
    for (let i = 0; i < 12; i++) { const y = 960 + i * 22 + i * i * 1.5, x = 330 + Math.sin(lt * 1.5 + i * 1.3) * (6 + i * 2); ctx.save(); ctx.globalAlpha = 0.45 - i * 0.03; ell(x, y, 16 + i * 6, 3, MOON); ctx.restore(); }
    band(1180, mix(CH_DEEP, NIGHT, 0.5), lt, 5, 0.012, 0.8, 1);
    // the two lamps drift side by side
    const u = clamp(lt / d), bx = lerp(250, 560, u);
    for (let j = 0; j < 2; j++) {
      const x = bx + j * 170, y = 1290 + j * 14 + Math.sin(lt * 1.8 + j * 1.7) * 6;
      for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = 0.5 - i * 0.05; ell(x + Math.sin(lt * 2 + i + j) * 5, y + 26 + i * 16, 22 - i * 1.5, 3, i % 2 ? F2 : F1); ctx.restore(); }
      glow(x, y - 40, 170, 0.4, '255,200,110');
      leafBoat(x, y, 1.1);
      lamp(x, y - 14, 1.0, lt + j, { flame: 1, wind: Math.sin(lt * 0.9 + j) * 0.15 });
    }
    P.vignette(0.5);
    P.tag('GRIEF, OR A PROMISE?', 540, 320, lt, 0.15, { bg: GOLD, fg: INK, size: 56 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.15, 'pop', { gain: 0.25 });

  // 14 ── c8: loop back into the hook (ends exactly on a1Flame(0) = frame 0; cam/zoom mirror a1's punch-in)
  S('c8-loop', tLoop, { cam: [540, 980], zoom: 0.06, note: "LOOP: a1Flame preroll (lt from -d to 0), ends on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Flame(lt - d); P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'whoosh', { gain: 0.14 });
}
