// v59 part C: lines 9-14 (L(9)=32.058 -> end 49.176). AAZHI 38 #27 Ariyalur: the capital that became a dam.
// c1-here     REVEAL, sepia-rose 1800s light: the old city wall + a gateway tower beside the great temple tower; faceless
//             workers prise blocks off with crowbars (one block tips off the top and thuds down), a bullock cart being
//             loaded, a white-coat engineer; a dashed cream arrow runs from the wall toward the far right (the river)
//             (ACCOUNTS SAY / FROM HERE)
// c2-carried  THE TRAVELLING STONES: the wall stretch and its gateway tower come apart, gold-outlined blocks lift one by one
//             and fly in a high arc out of frame right (WALLS, GATEWAYS / CARRIED AWAY)
// c3-stands   warm evening: the temple tower alone on the bare plain, long shadow, only wall stubs and scattered blocks
//             at its foot, birds crossing (ONLY THE TEMPLE STANDS)
// c4-river    PAYOFF: wide over the Kollidam at golden evening, the low stone dam holding the river back, the blocks' gold
//             outlines glow once on 'holds'; the small temple tower far on the horizon (WON THE GANGES / NOW HOLDS BACK A RIVER)
// c5-map      continuity 27 / 38, next stop Cuddalore (nocap)
// c6-ask      moonlight: one dam block close-up with teal water swirling round it, faint gold outline, the dam line
//             receding, the temple tower tiny on the horizon (SHOULD THEY COME BACK?)
// c7-loop     a1Fall preroll -> ends exactly on frame 0 (rewatch loop)
// Rules: faceless figures, no flags/emblems/text on stones, no deity images, deterministic (rnd only).
import * as P from './poster.js';
import { block, cityWall, templeTower, kollidam, plainBg, a1Fall, palmyra, scrub } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const SEPIA = ['#F0D9C2', '#E9C9B0', '#DDB49A', '#D7A98E'];
const EVE = ['#F6D58E', '#EDB25C', '#E08A4A'];
const GOLDEVE = ['#F8DE9C', '#F6D58E', '#EDB25C', '#E08A4A'];
const EARTH = '#A65A36', LIME = '#E4D6B4', GRASS = '#D2B05A', PALMYRA = '#3B3A2E', SCRUB = '#5E6B3A', HAZE = '#9FA7B8';
const TEAL = '#3E8C8A', DEEP = '#24605F', FOAM = '#EAF2E4', SANDBED = '#E3C890';
const STONE = '#CFC3AA', STONE_DK = '#9C907A', GOLD = '#E9B23C', INK = '#1C1A22', CREAM = '#F6ECD2';
const INDIGO = '#1C1E33', VIOLET = '#4A3E62', MOON = '#F1E8CC', COAT = '#ECE6D6', HELMET = '#E4DABF';
const WOOD = '#6A4530', WOOD_DK = '#4A2F20', BULL = '#D9CFBE', BULL_DK = '#B5A994';
const CLOTH = ['#7A5A44', '#8B6A4E', '#6B4E3C', '#94735A'];

const sepiaEarth = P.mix(EARTH, '#D7A98E', 0.35);

function glow(x, y, r, a, rgb = '246,213,142') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stars(n, yMax, lt, seed = 3) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i * 1.7 + seed + 40) * yMax, a = 0.3 + 0.35 * Math.sin(lt * 2.4 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
}
// flat ground band from y down (gently uneven top edge)
function ground(y, col, seed = 1, amp = 10) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y - amp * Math.sin(x * 0.011 + seed) * Math.cos(x * 0.004 + seed * 3));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
// dry grass tufts along a line (swaying)
function tufts(y0, y1, n, lt, col, seed = 1, h = 40) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * (W + 200) - 100, y = lerp(y0, y1, rnd(i * 2.3 + seed)), s = 0.6 + rnd(i + seed * 5) * 0.8;
    const sw = Math.sin(lt * 1.8 + i) * 8 * s;
    for (let k = -2; k <= 2; k++) poly([[x + k * 7 * s - 4, y], [x + k * 16 * s + sw, y - h * s * (1 - Math.abs(k) * 0.18)], [x + k * 7 * s + 4, y]], col);
  }
}
// pith helmet on a P.person head (x, y = feet)
function pith(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -336, 48, 44, 0, Math.PI, 0); ctx.fillStyle = HELMET; ctx.fill();
  ell(0, -334, 66, 11, HELMET); ell(0, -382, 8, 5, HELMET);
  ctx.restore();
}
function engineer(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: COAT, pose: o.pose || 'point', t: lt, flip: o.flip });
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#6E5A4A'; ctx.fillRect(x - 46 * s, y - 150 * s, 92 * s, 10 * s); ctx.restore();
  pith(x, y, s);
}
// faceless worker levering with a crowbar (bar from the hands up to (bx, by) in world coords)
function crowbarMan(x, y, s, lt, bx, by, col, ph = 0, flip = false) {
  const lev = Math.sin(lt * 3.2 + ph) * 0.5 + 0.5;
  P.person(x, y + lev * 6 * s, s, { col, pose: 'point', t: lt, flip, hat: 'turban', hatCol: '#E6DCC4' });
  const hx = x + (flip ? -150 : 150) * s, hy = y - 270 * s + lev * 6 * s;
  ctx.strokeStyle = INK; ctx.lineWidth = 18 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - (bx - hx) * 0.35, hy - (by - hy) * 0.35 + lev * 20 * s); ctx.lineTo(bx, by); ctx.stroke();
}
// two-wheeled bullock cart, side view facing left (x = wheel centre bottom, y = ground)
function bullockCart(x, y, s, lt, load = 3, walk = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(-60, 4, 330, 18, 'rgba(60,30,15,.22)');
  // bullock pair (one behind the other, offset)
  const bull = (bx, col, ph) => {
    const st = Math.sin(walk + ph) * 14, nod = Math.sin(lt * 1.6 + ph) * 4;
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 16;
    for (const [lx, d] of [[-70, 1], [-40, -1], [60, -1], [86, 1]]) { ctx.beginPath(); ctx.moveTo(bx + lx, -110); ctx.lineTo(bx + lx + st * d, 0); ctx.stroke(); }
    ell(bx, -150, 120, 56, col);
    poly([[bx - 50, -196], [bx - 20, -228], [bx + 10, -196]], col); // hump
    poly([[bx - 110, -170], [bx - 170, -150 + nod], [bx - 182, -112 + nod], [bx - 150, -104 + nod], [bx - 100, -120]], col); // neck + head
    ctx.strokeStyle = '#3A3028'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(bx - 156, -150 + nod); ctx.quadraticCurveTo(bx - 140, -196 + nod, bx - 120, -200 + nod); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + 118, -160); ctx.quadraticCurveTo(bx + 140, -110, bx + 128, -70); ctx.stroke();
  };
  bull(-300, BULL_DK, 1.3); bull(-250, BULL, 0);
  // yoke pole
  ctx.strokeStyle = WOOD_DK; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-390, -186); ctx.lineTo(-40, -120); ctx.stroke();
  // bed + load
  ctx.fillStyle = WOOD; ctx.fillRect(-70, -150, 300, 26);
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-70, -124, 300, 8);
  for (let i = 0; i < 4; i++) ctx.fillRect(-64 + i * 92, -210, 9, 64);
  for (let i = 0; i < load; i++) {
    const r = Math.floor(i / 3), c = i % 3;
    block(-16 + c * 92 + r * 40, -186 - r * 50, 0.5, lt, {});
  }
  // wheel
  const wr = 92; ctx.lineWidth = 16; ctx.strokeStyle = WOOD_DK; ctx.beginPath(); ctx.arc(80, -wr, wr, 0, TAU); ctx.stroke();
  ctx.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI + walk * 0.3; ctx.beginPath(); ctx.moveTo(80 + Math.cos(a) * wr, -wr + Math.sin(a) * wr); ctx.lineTo(80 - Math.cos(a) * wr, -wr - Math.sin(a) * wr); ctx.stroke(); }
  ell(80, -wr, 18, 18, WOOD_DK);
  ctx.restore();
}
// flat birds (V shapes) crossing
function birds(lt, x0, y0, n, col, sp = 60, seed = 2) {
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + lt * sp + (rnd(i + seed) - 0.5) * 240, y = y0 + (rnd(i * 3 + seed) - 0.5) * 120 + Math.sin(lt * 2 + i) * 6, f = Math.sin(lt * 9 + i * 2) * 10, s = 14 + rnd(i + 9) * 8;
    ctx.beginPath(); ctx.moveTo(x - s, y - 4 - f); ctx.quadraticCurveTo(x - s * 0.4, y - 8, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - 8, x + s, y - 4 - f); ctx.stroke();
  }
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 9 ── c1: the reveal, 1800s, "from here"
  const t9 = L(9), t10 = L(10), tAcc = Wd('Accounts', 9), tTook = Wd('took', 9), tHere = Wd('here', 9);
  const fallHit = tTook - t9 + 0.12;
  S('c1-here', t9, { cam: [540, 1080], zoom: 0.035, note: 'REVEAL, sepia-rose 1800s light: the old city wall + gateway tower beside the great temple tower; faceless workers prise blocks off with crowbars, one block tips off the top and thuds down, a bullock cart being loaded, white-coat engineer; dashed cream arrow from the wall toward the far right (the river) (ACCOUNTS SAY / FROM HERE)' }, (lt) => {
    const [sx, sy] = P.shk(lt, fallHit, 7, 0.3);
    ctx.save(); ctx.translate(sx, sy);
    plainBg(lt, { sky: SEPIA, y: 1060 });
    // far haze line and a palmyra pair on the right horizon
    palmyra(1010, 1070, 0.42, lt); palmyra(950, 1074, 0.34, lt + 1);
    templeTower(300, 1090, 0.8, lt, { glow: 0.35 });
    // the wall with its gate tower, a few blocks already gone
    cityWall(600, 1300, 0.95, lt, { gateX: 260, missing: 0.14, gate: 1 });
    // foreground earth
    ground(1296, sepiaEarth, 2, 6);
    ctx.fillStyle = P.mix(sepiaEarth, LIME, 0.35); for (let i = 0; i < 8; i++) ell(rnd(i + 21) * W, 1360 + rnd(i + 31) * 500, 60 + rnd(i) * 70, 12 + rnd(i + 1) * 8, ctx.fillStyle);
    // falling block from the top of the wall
    {
      const u = clamp((lt - 0.15) / (fallHit - 0.15)), e = u * u;
      const bx = lerp(470, 430, e), by = lerp(1058, 1330, e), rot = lerp(0.05, 0.7, e) + (u >= 1 ? 0 : 0);
      if (u < 1) block(bx, by, 0.5, lt, { rot });
      else { block(430, 1338, 0.5, lt, { rot: 0.18 }); }
      P.burst(430, 1330, lt, fallHit, { col: '#E9D2B8', r: 150, n: 10 });
    }
    // two workers at the foot with crowbars; one up on the wall top
    crowbarMan(330, 1310, 0.42, lt, 420, 1150, CLOTH[0], 0);
    crowbarMan(640, 1312, 0.42, lt, 560, 1170, CLOTH[1], 1.7, true);
    P.person(530, 1058, 0.3, { col: CLOTH[2], pose: 'raise', t: lt, hat: 'turban', hatCol: '#E6DCC4' });
    // cart being loaded (right foreground), a worker carrying a block to it
    bullockCart(840, 1500, 0.72, lt, 4, 0);
    {
      const k = clamp(lt / 2.0), x = lerp(560, 690, k);
      P.person(x, 1520, 0.5, { col: CLOTH[3], pose: 'raise', t: lt * 0.8, hat: 'turban', hatCol: '#E6DCC4' });
      block(x + 12, 1322, 0.42, lt, { rot: -0.05 });
    }
    // engineer (left foreground), pointing right
    engineer(140, 1500, 0.6, lt, { pose: 'point' });
    tufts(1580, 1900, 26, lt, P.mix(GRASS, '#C98F6A', 0.3), 4, 44);
    // dashed arrow wall -> far right (toward the river)
    const ap = eio(clamp((lt - (tHere - t9 - 0.3)) / 0.7));
    P.arrow(720, 960, 1000, 720, ap, CREAM, 14);
    ctx.restore();
    P.vignette(0.3);
    P.tag('ACCOUNTS SAY', 360, 200, lt, Math.max(0.05, tAcc - t9), { bg: '#5B4636', size: 54 });
    P.tag('FROM HERE', 760, 590, lt, tHere - t9, { bg: P.G.crimson, size: 60, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t9 + fallHit, 'slam', { gain: 0.3 });
  cue(tHere, 'swell', { gain: 0.35 });

  // 10 ── c2: the travelling stones lift and fly
  const tWalls = Wd('Walls', 10), tCarr = Wd('carried', 10), t11 = L(11), d2 = t11 - t10;
  // flight list: start time, origin, flight duration (top rows first, then the gateway)
  const FL = [];
  for (let i = 0; i < 28; i++) {
    const gateB = i >= 18, t0 = gateB ? 0.95 + (i - 18) * 0.14 : 0.1 + i * 0.09 + rnd(i + 4) * 0.05;
    const ox = gateB ? 790 + (rnd(i + 2) - 0.5) * 140 : 100 + rnd(i * 2.7 + 1) * 600, oy = gateB ? 860 + (i - 18) * 40 : 1110 + rnd(i + 8) * 140;
    FL.push({ t0, ox, oy, dur: 1.25 + rnd(i + 12) * 0.35, tx: 1300 + rnd(i) * 160, ty: 120 + rnd(i + 6) * 260, sp: (rnd(i + 3) - 0.5) * 5 });
  }
  S('c2-carried', t10, { cam: [600, 1000], zoom: 0.03, note: 'THE TRAVELLING STONES: the wall stretch and its gateway tower come apart, gold-outlined blocks lift one by one and fly in a high arc out of frame right (WALLS, GATEWAYS / CARRIED AWAY)' }, (lt, d) => {
    plainBg(lt, { sky: SEPIA, y: 1040 });
    palmyra(90, 1050, 0.5, lt); palmyra(1000, 1046, 0.38, lt + 2);
    templeTower(150, 1060, 0.55, lt, { glow: 0.25 });
    const miss = eio(clamp((lt - 0.1) / (d - 0.5)));
    const gate = 1 - eio(clamp((lt - 0.95) / 1.4));
    cityWall(540, 1390, 1.12, lt, { gateX: 230, missing: miss, gate });
    ground(1386, sepiaEarth, 5, 6);
    // dust puffs where blocks leave
    FL.forEach((f) => {
      const k = (lt - f.t0) / 0.6; if (k < 0 || k > 1) return;
      ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ell(f.ox, f.oy + 20, 60 + 80 * k, 26 + 20 * k, '#EAD6BE'); ctx.restore();
    });
    // the flying blocks: arc up and away to the right, shrinking with distance
    FL.forEach((f, i) => {
      const u = (lt - f.t0) / f.dur; if (u < 0 || u > 1) return;
      const e = eio(u) * 0.6 + u * 0.4, cx = lerp(f.ox, f.tx, 0.45), cy = Math.min(f.oy, f.ty) - 380;
      const x = (1 - e) * (1 - e) * f.ox + 2 * (1 - e) * e * cx + e * e * f.tx, y = (1 - e) * (1 - e) * f.oy + 2 * (1 - e) * e * cy + e * e * f.ty;
      // faint dashed trail
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = CREAM; ctx.lineWidth = 5; ctx.setLineDash([16, 14]); ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const ee = Math.max(0, e - 0.25) + (j / 12) * Math.min(0.25, e); const xx = (1 - ee) * (1 - ee) * f.ox + 2 * (1 - ee) * ee * cx + ee * ee * f.tx, yy = (1 - ee) * (1 - ee) * f.oy + 2 * (1 - ee) * ee * cy + ee * ee * f.ty; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke(); ctx.restore();
      block(x, y, lerp(0.55, 0.32, e), lt, { rot: e * f.sp, gold: 1 });
    });
    // foreground: scrub, grass in the wind, a cart already leaving right
    bullockCart(880 + clamp(lt / d) * 160, 1600, 0.66, lt, 6, lt * 5);
    scrub(110, 1620, 1.1, P.mix(SCRUB, '#D7A98E', 0.2));
    tufts(1560, 1900, 30, lt, P.mix(GRASS, '#C98F6A', 0.3), 9, 48);
    P.vignette(0.3);
    P.tag('WALLS, GATEWAYS', 520, 200, lt, Math.max(0.05, tWalls - t10), { bg: '#5B4636', size: 56 });
    P.tag('CARRIED AWAY', 560, 330, lt, tCarr - t10, { bg: GOLD, fg: INK, size: 60, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + 0.2, 'whoosh', { gain: 0.3 });
  cue(t10 + 1.05, 'whoosh', { gain: 0.35 });
  cue(t10 + 1.9, 'whoosh', { gain: 0.3 });

  // 11 ── c3: only the temple stands
  const tTemple = Wd('temple', 11), t12 = L(12);
  S('c3-stands', t11, { cam: [540, 820], zoom: 0.035, note: 'warm evening: the temple tower alone on the bare plain, long shadow, only wall stubs and scattered blocks at its foot, birds crossing (ONLY THE TEMPLE STANDS)' }, (lt) => {
    plainBg(lt, { sky: EVE, y: 1180 });
    palmyra(70, 1190, 0.45, lt); palmyra(1010, 1186, 0.5, lt + 1); palmyra(960, 1190, 0.36, lt + 2);
    // long evening shadow of the tower across the plain (toward lower right)
    ctx.save(); ctx.globalAlpha = 0.28; poly([[640, 1270], [420, 1270], [-320, 1560], [-200, 1660]], '#5A2E1E'); ctx.restore();
    templeTower(540, 1270, 1.0, lt, { glow: 0.8 });
    cityWall(540, 1330, 1.05, lt, { gateX: -300, missing: 1, gate: 0 });
    ground(1326, P.mix(EARTH, '#E08A4A', 0.15), 7, 5);
    // scattered loose blocks in the foreground
    block(200, 1470, 0.62, lt, { rot: 0.32 });
    block(300, 1510, 0.5, lt, { rot: -0.12 });
    block(880, 1440, 0.55, lt, { rot: -0.25 });
    block(760, 1600, 0.75, lt, { rot: 0.08 });
    tufts(1400, 1900, 28, lt, GRASS, 12, 46);
    birds(lt, 120, 560, 5, '#5A2E1E', 70, 3);
    P.vignette(0.32);
    P.tag('ONLY THE TEMPLE STANDS', 540, 200, lt, tTemple - t11, { bg: '#7F3A22', size: 52 });
    P.grain(); P.border();
  });
  cue(tTemple, 'bell', { gain: 0.3 });

  // 12 ── c4: payoff over the Kollidam
  const tGanges = Wd('Ganges', 12), tHolds = Wd('holds', 12), tMap = L(13) - 0.6;
  S('c4-river', t12, { cam: [540, 1000], zoom: 0.035, note: 'PAYOFF: wide over the Kollidam at golden evening: the low stone dam holds the river back, water spills over, the blocks\' gold outlines glow once on "holds"; the small temple tower far on the horizon (WON THE GANGES / NOW HOLDS BACK A RIVER)' }, (lt) => {
    plainBg(lt, { sky: GOLDEVE, y: 740, sun: [800, 500, 96] });
    templeTower(800, 752, 0.2, lt, { glow: 0.6 });
    const h = tHolds - t12, g = lt < h ? 0 : Math.exp(-(lt - h) * 1.4) * clamp((lt - h) / 0.15);
    kollidam(lt, { y: 770, dam: 1, goldDam: g, damV: 0.58 });
    // the gold outlines glow once: a warm band of light along the dam line
    if (g > 0.01) {
      const yd = kollidam.damY({ y: 770, damV: 0.58 });
      ctx.save(); ctx.globalAlpha = 0.55 * g; const gr = ctx.createLinearGradient(0, yd - 70, 0, yd + 70);
      gr.addColorStop(0, 'rgba(233,178,60,0)'); gr.addColorStop(0.5, 'rgba(255,214,120,1)'); gr.addColorStop(1, 'rgba(233,178,60,0)');
      ctx.fillStyle = gr; ctx.fillRect(-300, yd - 70, W + 600, 140); ctx.restore();
      ctx.save(); ctx.globalAlpha = g; ctx.strokeStyle = GOLD; ctx.lineWidth = 5; for (const dy of [-20, 20]) { ctx.beginPath(); ctx.moveTo(-100, yd + dy); ctx.lineTo(W + 100, yd + dy); ctx.stroke(); } ctx.restore();
    }
    birds(lt, 260, 560, 4, '#6A3A22', 50, 8);
    P.vignette(0.28);
    P.tag('WON THE GANGES', 540, 200, lt, tGanges - t12, { bg: P.G.crimson, size: 56 });
    P.tag('NOW HOLDS BACK A RIVER', 540, 330, lt, h, { bg: DEEP, size: 54, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tHolds, 'swell', { gain: 0.5 });

  // 13 ── c5: continuity map
  S('c5-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Ariyalur paints in, 27 / 38, next stop Cuddalore (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 27, lt: lt * 1.2, d: d * 1.2 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // 14 ── c6: moonlit block, the question
  const tAsk = L(14) - 0.3, tLoop = Wd('back', 14) + 0.25;
  S('c6-ask', tAsk, { cam: [540, 1150], zoom: 0.04, note: 'moonlight: one dam block close-up with teal water swirling round it, faint gold outline, the dam line receding across the river, the temple tower tiny on the horizon (SHOULD THEY COME BACK?)' }, (lt) => {
    P.bg(lt, { bands: [INDIGO, '#262742', '#332F52', VIOLET], sun: [780, 400, 66], sunCol: MOON, horizon: 860 });
    stars(50, 700, lt, 11);
    // low far plain + tiny tower silhouette
    ground(862, '#2A2740', 3, 4);
    templeTower(300, 872, 0.13, lt, { night: true, glow: 0.3 });
    palmyra(820, 870, 0.16, lt, '#1A1A2A'); palmyra(860, 872, 0.13, lt + 1, '#1A1A2A');
    // river: dark teal bands + moon path
    P.sea(890, lt * 0.6, { cols: ['#2C5A62', '#21474F', '#173640'], amp: 6, gap: 220 });
    for (let i = 0; i < 16; i++) { const y = 900 + i * 22 + i * i * 1.2, w = 24 + i * 10, x = 780 + Math.sin(lt * 1.5 + i * 1.3) * (8 + i * 2) + (rnd(i) - 0.5) * 30; ctx.save(); ctx.globalAlpha = 0.5 - i * 0.022; ell(x, y, w / 2, 3 + i * 0.25, MOON); ctx.restore(); }
    // dam line receding to the left (small blocks), water spilling as thin foam
    for (let i = 0; i < 14; i++) {
      const k = i / 13, x = lerp(-40, 760, k), y = lerp(1110, 960, k), s = lerp(0.42, 0.12, k);
      block(x, y, s, lt, { wet: true, gold: 0.25 });
    }
    ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = FOAM; ctx.lineWidth = 6; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -lt * 40;
    ctx.beginPath(); ctx.moveTo(-40, 1150); ctx.lineTo(780, 985); ctx.stroke(); ctx.restore();
    // hero block, close, water swirling round it
    const bx = 600, by = 1290, gg = 0.45 + 0.25 * Math.sin(lt * 2.2);
    for (let r = 0; r < 4; r++) { const k = ((lt * 0.5 + r / 4) % 1); ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = FOAM; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(bx, by + 80, 260 + k * 220, 50 + k * 40, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    ell(bx, by + 84, 250, 46, '#173640');
    block(bx, by, 2.2, lt, { wet: true, gold: gg, rot: -0.04 });
    // water lapping over its foot (full-width near band)
    P.sea(by + 66, lt, { cols: ['#24505A', '#1B414A'], amp: 9, gap: 160 });
    for (let i = 0; i < 9; i++) { const x = bx - 200 + i * 50, y = by + 68 + Math.sin(lt * 3 + x * 0.03) * 8; ell(x, y, 22, 6, FOAM); }
    for (let i = 0; i < 6; i++) { const x = (rnd(i + 40) * W + lt * 30) % W, y = 1460 + rnd(i + 50) * 360; ctx.save(); ctx.globalAlpha = 0.35; ell(x, y, 60 + rnd(i) * 50, 5, MOON); ctx.restore(); }
    glow(780, 400, 300, 0.25, '241,232,204');
    P.vignette(0.45);
    P.tag('SHOULD THEY COME BACK?', 540, 220, lt, 0.15, { bg: GOLD, fg: INK, size: 54 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.15, 'pop', { gain: 0.25 });

  // 15 ── c7: loop back into the hook (ends exactly on a1Fall(0))
  S('c7-loop', tLoop, { cam: [540, 900], zoom: 0.06, note: "LOOP: a1Fall preroll; the wall-top block just tipping (frame 0's composition) -> rewatch loop" }, (lt, d) => {
    const r = d - lt, A = 0.5;
    a1Fall(-A * (1 - Math.exp(-r / A))); P.grain(); P.border();
  });
  cue(tLoop, 'whoosh', { gain: 0.14 });
}
