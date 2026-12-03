// Part B: lines 3-5 (L(3) .. L(6)): the Vaigai sand bed poster (2015, VAIGAI RIVER, KEEZHADI); under the coconut grove the
// soil layers peel back one by one, faceless diggers on a string grid, the top of a brick wall (BURIED TOWN); brick walls rise
// (BRICK HOUSES) + a brick U-drain with water (DRAINS); terracotta ring wells sink into place, black-and-red pots slide onto a
// layer shelf (WELLS); one shard enlarges, abstract scratch strokes draw on (TAMIL-BRAHMI); navy lab poster 2019, a layer
// slides open and the glowing charcoal lump lifts into a vial (CHARCOAL); a ruled blank lab card + '~580 BC?' stamp, the
// timeline marker slides far left. Calm 1.6-3.1 s shots.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

const LOAM = '#3B2A1E', LAT = '#9C4A2F', OCHRE = '#C98A3E', UMBER = '#6B4A2E', SANDL = '#D9C49A';
const STRATA = [LOAM, LAT, OCHRE, UMBER, SANDL];
const SHIRT = '#EFE3C6', HAT = '#6B4426', BRICK = '#B5523A', BRICKDK = '#8A3A27', RING = '#C0673F', RINGDK = '#8E4528';
const TEAL = '#3E8C96', NAVY = '#22355E', NAVY2 = '#1A2949', NAVY3 = '#2B4170', POTRED = '#A6452C', POTBLK = '#1E1A1A';
const HILLB1 = '#8FB0C2', HILLB2 = '#6C90A8';
const WARM = ['#F6E3B4', '#F2D49A', '#EDC383', '#E9B877'];
const LABSKY = [NAVY2, NAVY, NAVY3];

// ---------- local shapes ----------
const wav = (x, seed, amp = 9) => Math.sin(x * 0.011 + seed * 1.7) * amp + Math.sin(x * 0.029 + seed * 3.1) * amp * 0.45;
// one flat stratum band between two wavy edges, with a thin dark line on its top edge
function band(y0, y1, col, seed, x0 = -300, x1 = W + 300) {
  ctx.beginPath(); ctx.moveTo(x0, y0 + wav(x0, seed));
  for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, y0 + wav(x, seed));
  for (let x = x1; x >= x0; x -= 20) ctx.lineTo(x, y1 + wav(x, seed + 1));
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); for (let x = x0; x <= x1; x += 20) { const y = y0 + wav(x, seed); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = 'rgba(28,20,14,0.55)'; ctx.lineWidth = 4; ctx.stroke();
}
// small pebbles / flecks inside a band region
function flecks(y0, y1, seed, col = 'rgba(28,20,14,0.22)', n = 18) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = rnd(seed * 31 + i) * W, y = y0 + 16 + rnd(seed * 17 + i + 3) * (y1 - y0 - 32); ctx.beginPath(); ctx.ellipse(x, y, 6 + rnd(i + seed) * 9, 4 + rnd(i * 2 + seed) * 4, rnd(i) * 3, 0, TAU); ctx.fill(); }
}
// faceless digger: cream shirt, wide brown hat, trowel
function digger(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: SHIRT, pose: o.pose || 'kneel', t: lt, flip: o.flip });
  const by = (o.pose || 'kneel') === 'kneel' ? 80 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.ellipse(0, -340 + by, 80, 16, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -356 + by, 40, 24, 0, Math.PI, 0); ctx.fill();
  // trowel in the forward hand, scraping gently
  const sc = Math.sin(lt * 3.2 + x) * 10;
  ctx.save(); ctx.translate(52, -160 + by + sc); ctx.rotate(0.9);
  ctx.fillStyle = HAT; ctx.fillRect(-6, -30, 12, 34);
  ctx.fillStyle = '#B9B4A8'; ctx.beginPath(); ctx.moveTo(-18, 4); ctx.lineTo(18, 4); ctx.lineTo(0, 52); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
}
function peg(x, y, s = 1) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - 5 * s, y - 46 * s, 10 * s, 52 * s); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 1 * s, y - 46 * s, 4 * s, 52 * s); }
// brick wall with visible courses (local rect x,y,w,h)
function bricks(x, y, w, h, seed = 0, col = BRICK) {
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const ch = 30, bw = 76; ctx.fillStyle = 'rgba(70,30,20,0.55)';
  for (let r = 0; y + r * ch < y + h; r++) {
    const yy = y + h - (r + 1) * ch; ctx.fillRect(x, yy, w, 4);
    for (let bx = x - ((r % 2) * bw) / 2; bx < x + w; bx += bw) ctx.fillRect(bx, yy, 4, ch);
    // slight tone variation per brick
    for (let bx = x - ((r % 2) * bw) / 2, i = 0; bx < x + w; bx += bw, i++) if (rnd(seed + r * 13 + i) > 0.7) { ctx.fillStyle = 'rgba(255,220,190,0.12)'; ctx.fillRect(bx + 4, yy + 4, bw - 4, ch - 4); ctx.fillStyle = 'rgba(70,30,20,0.55)'; }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(40,18,10,0.28)'; ctx.fillRect(x + w - 14, y, 14, h);
}
// terracotta ring well segment (cylinder ring), centre x, top y, width w, ring height rh
function ring(x, y, w, rh, top = false) {
  const ry = w * 0.16;
  ctx.fillStyle = RING; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y + rh); ctx.ellipse(x, y + rh, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(80,30,15,0.25)'; ctx.fillRect(x + w * 0.28, y, w * 0.22, rh);
  ctx.strokeStyle = RINGDK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y + rh, w / 2, ry, 0, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + rh * 0.5, w / 2, ry, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  if (top) { ctx.fillStyle = '#D68558'; ctx.beginPath(); ctx.ellipse(x, y, w / 2, ry, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#2A1A12'; ctx.beginPath(); ctx.ellipse(x, y, w / 2 - 16, ry - 8, 0, 0, TAU); ctx.fill(); }
}
// black-and-red ware pot: red body, black rim + neck; scratch strokes (abstract) optional
function pot(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  ctx.fillStyle = POTRED; ctx.beginPath(); ctx.moveTo(-50, -150); ctx.bezierCurveTo(-140, -120, -130, -10, -40, 0); ctx.lineTo(40, 0); ctx.bezierCurveTo(130, -10, 140, -120, 50, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = POTBLK; ctx.beginPath(); ctx.moveTo(-50, -150); ctx.bezierCurveTo(-90, -136, -104, -112, -110, -96); ctx.lineTo(110, -96); ctx.bezierCurveTo(104, -112, 90, -136, 50, -150); ctx.closePath(); ctx.fill();
  ctx.fillRect(-56, -176, 112, 28); ctx.beginPath(); ctx.ellipse(0, -176, 62, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,200,0.16)'; ctx.beginPath(); ctx.ellipse(-60, -70, 16, 46, 0.2, 0, TAU); ctx.fill();
  if (o.marks) { ctx.strokeStyle = 'rgba(240,225,200,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const sx = -40 + i * 26, sy = -80 + rnd(o.marks + i) * 10; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (rnd(o.marks + i + 5) - 0.5) * 16, sy + 22); ctx.stroke(); } }
  ctx.restore();
}
function motes(lt, y0, y1, col = 'rgba(246,236,210,0.5)', n = 22, seed = 0) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = (rnd(i + seed) * W + lt * (10 + rnd(i + 7) * 18)) % W, y = y0 + ((rnd(i + seed + 40) * (y1 - y0) - lt * (8 + rnd(i) * 10)) % (y1 - y0) + (y1 - y0)) % (y1 - y0); ctx.fillRect(x, y, 4, 4); }
}
function glass(x, y, w, h, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(200,230,240,0.18)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, [8, 8, w / 2, w / 2]); ctx.fill();
  ctx.strokeStyle = 'rgba(230,245,250,0.85)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x - w / 2 + 14, y - h / 2 + 30, 8, h - 80);
  ctx.fillStyle = '#C9B48A'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 6, y - h / 2 - 34, w + 12, 40, 6); ctx.fill();
  ctx.restore();
}
function lump(x, y, s, lt, glow) {
  if (glow > 0) { const g = ctx.createRadialGradient(x, y, 4, x, y, 120 * s); g.addColorStop(0, `rgba(255,150,50,${0.7 * glow})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 120 * s, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#141112'; ctx.beginPath();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 34 + rnd(i + 3) * 14; ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
  if (glow > 0) { ctx.strokeStyle = `rgba(255,140,40,${0.5 * glow + 0.25 * glow * Math.sin(lt * 5)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(4, 6); ctx.lineTo(22, -4); ctx.stroke(); }
  ctx.restore();
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('river', 3) - 0.02, b3 = Le(3) + 0.05, b4 = Wd('wells', 4) - 0.12, b5 = Wd('tamil', 4) - 0.2, b6 = t5, b7 = Wd('580', 5) - 0.15;

  // ---- s1: the Vaigai poster: wide pale sand bed with a thin teal channel, blue hills, coconut grove; 2015 ----
  const y15 = Wd('2015', 3) - t3, yKz = Wd('keezhadi', 3) - t3, yVg = Wd('vaigai', 3) - t3;
  cue(t3 + 0.05, 'slide', { gain: 0.4 });
  add({ id: 'b1-vaigai', at: t3, cam: [540, 950], zoom: 0.04, note: 'warm banded sky, pale sun, distant blue hills; the wide pale Vaigai sand bed narrows to the horizon with a thin winding teal channel; coconut groves on both banks; slow drift; big 2015 title, KEEZHADI + VAIGAI RIVER tags', draw: (lt, d) => {
    const px = -lt * 7;
    P.bg(lt, { bands: WARM, sun: [300, 520, 120], sunCol: '#FFF3D0', horizon: 860 });
    ctx.save(); ctx.translate(px * 0.3, 0); P.hills(820, HILLB1, 3, 90); P.hills(870, HILLB2, 6, 60); ctx.restore();
    ctx.fillStyle = '#7E8C4A'; ctx.fillRect(-300, 860, W + 600, H);
    // sand bed (trapezoid widening toward camera)
    ctx.save(); ctx.translate(px * 0.6, 0);
    ctx.fillStyle = '#E9D8AE'; ctx.beginPath(); ctx.moveTo(380, 862); ctx.lineTo(700, 862); ctx.lineTo(1240, 1900); ctx.lineTo(-160, 1900); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#D9C49A'; for (let i = 0; i < 12; i++) { const yy = 900 + i * 80, w = 40 + i * 18; ctx.fillRect(540 - 120 - i * 40 + rnd(i) * 200, yy, w, 6); }
    // teal channel winding
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const k = i / 40, y = lerp(862, 1900, k), x = 560 + Math.sin(k * 5.2 + 0.6) * lerp(30, 260, k) + Math.sin(lt * 0.4) * 6 * k; const hw = lerp(6, 46, k); i ? ctx.lineTo(x - hw, y) : ctx.moveTo(x - hw, y); }
    for (let i = 40; i >= 0; i--) { const k = i / 40, y = lerp(862, 1900, k), x = 560 + Math.sin(k * 5.2 + 0.6) * lerp(30, 260, k) + Math.sin(lt * 0.4) * 6 * k; const hw = lerp(6, 46, k); ctx.lineTo(x + hw, y); }
    ctx.closePath(); ctx.fillStyle = TEAL; ctx.fill();
    // glints sliding along the channel
    ctx.fillStyle = 'rgba(234,242,228,0.8)';
    for (let j = 0; j < 6; j++) { const k = ((j / 6 + lt * 0.05) % 1), y = lerp(862, 1900, k), x = 560 + Math.sin(k * 5.2 + 0.6) * lerp(30, 260, k); ctx.fillRect(x - lerp(4, 20, k), y, lerp(8, 40, k), lerp(2, 6, k)); }
    ctx.restore();
    // coconut groves on the banks (parallax)
    ctx.save(); ctx.translate(px * 1.2, 0);
    for (let i = 0; i < 4; i++) P.palm(-40 + i * 70, 900 + i * 6, 0.45 + i * 0.05, lt, G.palm);
    for (let i = 0; i < 4; i++) P.palm(820 + i * 70, 905 + i * 5, 0.45 + i * 0.04, lt, G.palm);
    P.palm(-40, 1500, 1.15, lt, G.palmDk); P.palm(70, 1580, 0.95, lt, G.palmDk);
    ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); P.palm(-20, 1520, 1.1, lt, G.palmDk); ctx.restore();
    ctx.restore();
    const k = P.pop(lt, y15, 0.5);
    if (k > 0) P.title('2015', 540, 330, 230 * k, G.cream, { shadow: G.lateriteDk, track: 12, a: P.inn(lt, y15, 0.2) });
    P.tag('KEEZHADI', 540, 560, lt, yKz, { bg: G.lateriteDk, size: 66 });
    P.tag('VAIGAI RIVER', 560, 1330, lt, yVg, { bg: TEAL, size: 56, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- s2: THE LAYER: under the coconut grove the soil bands peel back one by one; diggers + string grid; brick top ----
  const yDg = Wd('diggers', 3) - b2, yBur = Wd('buried', 3) - b2;
  cue(b2 + yBur, 'swell', { gain: 0.6, dur: 1.4 });
  add({ id: 'b2-layers', at: b2, cam: [540, 1000], zoom: 0.04, note: 'cross-section: coconut grove on the ground line, soil strata (loam, laterite, ochre, umber, sand) below; inside the trench window the bands slide away sideways one by one like drawers, revealing the darker cut face with a string grid; faceless cream-shirt diggers with wide hats and trowels kneel at the edge by white pegs; the top of a red-brick wall rises in the sand layer; BURIED TOWN', draw: (lt, d) => {
    P.bg(lt, { bands: WARM, sun: [820, 300, 90], sunCol: '#FFF3D0', horizon: 640 });
    P.hills(600, HILLB1, 2, 50);
    const gy = 640, ys = [gy, 800, 960, 1110, 1270, 1950], tx0 = 220, tx1 = 860;
    for (let i = 0; i < 5; i++) { band(ys[i], ys[i + 1] + 30, STRATA[i], i + 1); flecks(ys[i], ys[i + 1], i + 2); }
    // trench window: cut face behind, bands slide out like drawers
    ctx.save(); ctx.beginPath(); ctx.rect(tx0, gy - 20, tx1 - tx0, 1400); ctx.clip();
    for (let i = 0; i < 5; i++) band(ys[i], ys[i + 1] + 30, P.mix(STRATA[i], '#120C08', 0.42), i + 1);
    // string grid on the cut face
    const gk = inn2(lt, yDg - 0.1, 0.6);
    ctx.save(); ctx.globalAlpha = 0.75 * gk; ctx.strokeStyle = SHIRT; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
    for (let x = tx0 + 80; x < tx1; x += 120) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, lerp(gy, 1480, gk)); ctx.stroke(); }
    for (let y = gy + 110; y < 1480; y += 130) { ctx.beginPath(); ctx.moveTo(tx0, y); ctx.lineTo(lerp(tx0, tx1, gk), y); ctx.stroke(); }
    ctx.setLineDash([]); ctx.restore();
    // the brick wall top rising in the sand layer
    const wk = eob(clamp((lt - (yBur - 0.1)) / 0.6));
    if (wk > 0) { ctx.save(); ctx.beginPath(); ctx.rect(tx0, 0, tx1 - tx0, 1480); ctx.clip(); bricks(360, lerp(1500, 1300, wk), 380, 240, 4); ctx.restore(); }
    for (let i = 0; i < 4; i++) {
      const t0 = 0.05 + i * 0.28, k = eio(clamp((lt - t0) / 0.55)), dir = i % 2 ? 1 : -1;
      if (k >= 1) continue;
      ctx.save(); ctx.translate(dir * k * (tx1 - tx0 + 40), 0); band(ys[i], ys[i + 1] + 30, STRATA[i], i + 1); flecks(ys[i], ys[i + 1], i + 2);
      // drawer lip
      ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.fillRect(dir < 0 ? tx1 - 12 : tx0, ys[i] - 10, 12, ys[i + 1] - ys[i] + 20);
      ctx.restore();
    }
    ctx.restore();
    // trench edge lines
    ctx.fillStyle = 'rgba(20,12,8,0.5)'; ctx.fillRect(tx0 - 6, gy - 4, 8, 1300); ctx.fillRect(tx1 - 2, gy - 4, 8, 1300);
    // coconut grove above, swaying slowly
    P.palm(60, gy + 4, 0.9, lt, G.palmDk); P.palm(150, gy + 4, 0.7, lt, G.palm);
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); P.palm(60, gy + 4, 0.95, lt, G.palmDk); P.palm(170, gy + 4, 0.68, lt, G.palm); ctx.restore();
    // pegs + string across the trench mouth
    for (const x of [tx0 - 30, 540, tx1 + 30]) peg(x, gy + 2, 1);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0 - 30, gy - 40); ctx.lineTo(tx1 + 30, gy - 40); ctx.stroke();
    // diggers slide in at "diggers"
    const dk = eo(clamp((lt - (yDg - 0.25)) / 0.6));
    if (dk > 0) {
      ctx.save(); ctx.globalAlpha = dk;
      digger(lerp(-80, 150, dk), gy + 2, 0.42, lt);
      digger(lerp(1160, 930, dk), gy + 2, 0.42, lt + 0.7, { flip: true });
      digger(lerp(1160, 640, dk), gy + 2, 0.36, lt + 0.3, { pose: 'stand', flip: true });
      ctx.restore();
    }
    P.tag('BURIED TOWN', 540, 230, lt, yBur, { bg: BRICK, size: 68 });
    P.grain(); P.border();
  } });

  // ---- s3: inside the trench brick walls rise with visible courses; a brick U-drain with glinting water runs across ----
  const yBr = Wd('brick', 4) - b3, yDr = Wd('drains', 4) - b3;
  cue(b3 + yBr, 'thud', { gain: 0.55 });
  add({ id: 'b3-bricks', at: b3, cam: [540, 1050], zoom: 0.04, note: 'deep in the trench: umber cut face with a sliver of loam/laterite bands at the top; red-brick walls with visible courses rise from the trench floor (house corners at different heights); on "drains" a brick U-channel drain slides across the foreground, teal water glinting along it; BRICK HOUSES, DRAINS', draw: (lt, d) => {
    P.bg(lt, { bands: WARM, sun: null, horizon: 300 });
    const ys = [160, 300, 440, 1500];
    band(ys[0], ys[1] + 30, LOAM, 1); band(ys[1], ys[2] + 30, LAT, 2); band(ys[2], ys[3], P.mix(UMBER, '#120C08', 0.25), 4); flecks(ys[2], 1300, 7, 'rgba(0,0,0,0.18)', 26);
    ctx.fillStyle = '#4A3322'; ctx.fillRect(-300, 1250, W + 600, 700);
    // walls rising, clipped at the trench floor
    const fy = 1250;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, fy + 300); ctx.clip();
    const walls = [[90, 360, 520, 0.0], [430, 300, 640, 0.15], [700, 300, 440, 0.3]];
    walls.forEach(([x, w, h, del], i) => { const k = eob(clamp((lt - yBr + 0.25 - del) / 0.7)); if (k > 0) bricks(x - lt * 4, fy - h * k, w, h, i * 7); });
    ctx.restore();
    // the drain: brick U-channel across the foreground with water
    const dk = eo(clamp((lt - yDr + 0.2) / 0.6)), dx = lerp(-1200, 0, dk);
    if (dk > 0) {
      ctx.save(); ctx.translate(dx, 0);
      const y0 = 1300; ctx.fillStyle = '#4A3322'; ctx.fillRect(-300, y0 - 10, W + 600, 200);
      bricks(-300, y0, W + 600, 34, 21, BRICKDK);
      ctx.fillStyle = TEAL; ctx.fillRect(-300, y0 + 34, W + 600, 46);
      ctx.fillStyle = 'rgba(234,242,228,0.85)';
      for (let i = 0; i < 9; i++) { const x = ((i * 160 + lt * 120) % 1500) - 200; ctx.fillRect(x, y0 + 46 + (i % 3) * 10, 70, 5); }
      bricks(-300, y0 + 80, W + 600, 60, 33, BRICK);
      ctx.restore();
    }
    motes(lt, 500, 1200, 'rgba(246,236,210,0.35)', 18, 3);
    P.tag('BRICK HOUSES', 540, 250, lt, yBr, { bg: BRICK, size: 62 });
    P.tag('DRAINS', 760, 1430 - 10, lt, yDr, { bg: TEAL, size: 52, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- s4: terracotta ring wells sink into place; black-and-red pots slide onto a layer shelf ----
  const yWl = 0.12, yPt = Wd('pots', 4) - b4;
  cue(b4 + yWl, 'tock', { gain: 0.6 });
  add({ id: 'b4-wells', at: b4, cam: [540, 950], zoom: 0.04, note: 'cross-section of ochre/umber/sand strata; on the left a stack of terracotta ring wells sinks down ring by ring into the ground; on "pots" a sand-layer shelf on the right slides out like a drawer carrying three black-and-red pots; WELLS', draw: (lt, d) => {
    P.bg(lt, { bands: WARM, sun: null, horizon: 300 });
    const ys = [210, 420, 760, 1120, 1950];
    band(ys[0], ys[1] + 30, LAT, 2); band(ys[1], ys[2] + 30, OCHRE, 3); band(ys[2], ys[3] + 30, UMBER, 4); band(ys[3], ys[4] + 80, SANDL, 5);
    flecks(ys[1], ys[2], 3); flecks(ys[2], ys[3], 4); flecks(ys[3], ys[4], 5, 'rgba(60,40,20,0.15)');
    // ring well: rings drop one by one and stack downward (bottom first)
    const N = 7, rh = 120, wx = 310, base = 1380;
    for (let i = 0; i < N; i++) {
      const t0 = i * 0.12, k = eob(clamp((lt - t0) / 0.45));
      if (k <= 0) continue;
      const yT = base - (i + 1) * (rh - 8) - (1 - k) * 700 + Math.sin(lt * 0.8) * 2;
      ring(wx, yT, 280, rh, i === N - 1);
    }
    // the shelf drawer with pots
    const sk = eob(clamp((lt - yPt + 0.15) / 0.6)), sx = lerp(W + 100, 500, sk);
    if (sk > 0) {
      ctx.fillStyle = 'rgba(20,12,8,0.35)'; ctx.fillRect(sx - 10, 1010, 600, 170);
      band(1030, 1180, P.mix(SANDL, '#FFFFFF', 0.08), 9, sx, sx + 700);
      ctx.fillStyle = 'rgba(60,40,20,0.4)'; ctx.fillRect(sx, 1170, 700, 10);
      pot(sx + 110, 1034, 0.62, { marks: 3, rot: Math.sin(lt * 1.1) * 0.02 });
      pot(sx + 270, 1034, 0.78, { marks: 9, rot: Math.sin(lt * 1.1 + 1) * 0.02 });
      pot(sx + 430, 1034, 0.58, { rot: Math.sin(lt * 1.1 + 2) * 0.02 });
    }
    motes(lt, 300, 1400, 'rgba(246,236,210,0.3)', 14, 9);
    P.tag('WELLS', 540, 200, lt, yWl, { bg: RING, size: 70 });
    P.grain(); P.border();
  } });

  // ---- s5: one black-and-red shard enlarges, abstract scratch strokes draw on ----
  const yTm = Wd('tamil', 4) - b5;
  cue(b5 + 0.05, 'chisel', { gain: 0.5 });
  add({ id: 'b5-shard', at: b5, cam: [540, 850], zoom: 0.05, note: 'dark umber poster with sand and ochre bands below; a single black-and-red pot shard (black rim band, red body) slowly enlarges and turns in the centre while a few short abstract scratch strokes draw on (never real letters); dust motes; TAMIL-BRAHMI', draw: (lt, d) => {
    P.bg(lt, { bands: ['#4A3322', '#55392A', '#5E412C'], sun: null, horizon: 1200 });
    band(1180, 1330, OCHRE, 3); band(1320, 1600, SANDL, 5);
    // soft halo
    const g = ctx.createRadialGradient(540, 820, 40, 540, 820, 520); g.addColorStop(0, 'rgba(240,200,140,0.35)'); g.addColorStop(1, 'rgba(240,200,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 200, W, 1300);
    const k = eo(clamp(lt / 0.9)), s = lerp(0.45, 1.0, k) + lt * 0.02;
    ctx.save(); ctx.translate(540, lerp(1150, 840, k)); ctx.rotate(-0.12 + lt * 0.03); ctx.scale(s, s);
    const shape = [[-300, -200], [-120, -240], [80, -225], [290, -190], [320, -40], [250, 120], [60, 210], [-90, 170], [-250, 210], [-330, 40]];
    const path = () => { ctx.beginPath(); shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
    ctx.fillStyle = G.ink; ctx.save(); ctx.translate(14, 18); path(); ctx.fill(); ctx.restore();
    path(); ctx.fillStyle = POTRED; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.fillStyle = POTBLK; ctx.fillRect(-400, -300, 800, 170);
    ctx.fillStyle = 'rgba(255,230,200,0.12)'; ctx.fillRect(-400, -60, 800, 18);
    ctx.restore();
    ctx.strokeStyle = '#7A2F1E'; ctx.lineWidth = 6; path(); ctx.stroke();
    // abstract scratch strokes (short random lines, not letters)
    const n = 9; ctx.strokeStyle = '#F2E2C4'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const p = clamp((lt - 0.4 - i * 0.12) / 0.18); if (p <= 0) continue;
      const x0 = -200 + i * 48 + (rnd(i + 50) - 0.5) * 20, y0 = -20 + (rnd(i + 60) - 0.5) * 70, len = 40 + rnd(i + 70) * 45, a = 1.1 + (rnd(i + 80) - 0.5) * 1.2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * len * p, y0 + Math.sin(a) * len * p); ctx.stroke();
    }
    ctx.restore();
    motes(lt, 300, 1300, 'rgba(246,236,210,0.4)', 20, 15);
    P.tag('TAMIL-BRAHMI', 540, 300, lt, yTm, { bg: G.ink, fg: G.cream, size: 66 });
    P.grain(); P.border();
  } });

  // ---- s6: navy lab poster 2019; one soil layer slides open, the charcoal lump glows and lifts into a glass vial ----
  const y19 = Wd('2019', 5) - b6, yCh = Wd('charcoal', 5) - b6;
  cue(b6 + yCh, 'bubbles', { gain: 0.55, dur: 1.4 });
  add({ id: 'b6-charcoal', at: b6, cam: [540, 900], zoom: 0.04, note: 'navy banded lab poster; a floating slab of soil strata; on "charcoal" the umber layer slides open like a drawer and a small black lump with a faint orange glow sits inside, then lifts up into a tall glass vial; big 2019 title; CHARCOAL', draw: (lt, d) => {
    P.bg(lt, { bands: LABSKY, sun: null, horizon: 1500 });
    // faint lab grid
    ctx.strokeStyle = 'rgba(246,236,210,0.06)'; ctx.lineWidth = 2; for (let x = 60; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 40; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const fy = Math.sin(lt * 0.9) * 6, x0 = 170, x1 = 910, ys = [1000, 1080, 1160, 1250, 1340].map((y) => y + fy);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0 + 16, ys[0] + 20, x1 - x0, ys[4] - ys[0]);
    const cols = [LOAM, LAT, OCHRE, UMBER];
    const ok = eio(clamp((lt - yCh + 0.25) / 0.5));
    for (let i = 0; i < 4; i++) {
      if (i === 3) {
        // the drawer: cavity behind + sliding band
        ctx.fillStyle = '#1A120C'; ctx.fillRect(x0, ys[3], x1 - x0, ys[4] - ys[3]);
        const lift = eio(clamp((lt - yCh - 0.45) / 0.9)), glow = clamp((lt - yCh + 0.05) / 0.4);
        const lx = lerp(540, 540, lift), ly = lerp((ys[3] + ys[4]) / 2, 735 + fy * 0.5, lift);
        if (ok > 0) lump(lx, ly, 0.9, lt, glow);
        ctx.save(); ctx.beginPath(); ctx.rect(x0 - 400, ys[3], x1 - x0 + 800, ys[4] - ys[3]); ctx.clip();
        ctx.translate(ok * 330, 0); ctx.fillStyle = UMBER; ctx.fillRect(x0, ys[3], x1 - x0, ys[4] - ys[3]); flecks(ys[3], ys[4], 12, 'rgba(0,0,0,0.25)', 8);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, ys[3], 10, ys[4] - ys[3]);
        ctx.restore();
        // vial descends to meet the lump
        const va = clamp((lt - yCh - 0.2) / 0.4);
        if (va > 0) glass(540, lerp(560, 720, eo(va)) + fy * 0.5, 130, 260, va);
      } else { ctx.fillStyle = cols[i]; ctx.fillRect(x0, ys[i], x1 - x0, ys[i + 1] - ys[i]); }
      ctx.fillStyle = 'rgba(20,12,8,0.5)'; ctx.fillRect(x0, ys[i], x1 - x0, 4);
    }
    const k = P.pop(lt, y19, 0.5);
    if (k > 0) P.title('2019', 540, 330, 230 * k, G.cream, { shadow: '#0E1628', track: 12, a: P.inn(lt, y19, 0.2) });
    P.tag('CHARCOAL', 540, 1440 - 20, lt, yCh + 0.3, { bg: G.orange, fg: G.ink, size: 60 });
    P.grain(); P.border();
  } });

  // ---- s7: a ruled blank lab card + '~580 BC?' stamp; a timeline marker slides far left ----
  const y58 = Math.max(Wd('580', 5) - b7 + 0.05, 0.3);
  cue(b7 + y58, 'tock', { gain: 0.7 });
  add({ id: 'b7-580', at: b7, cam: [540, 900], zoom: 0.04, note: 'navy lab poster; a cream lab card with only ruled blank lines and the small glowing vial clipped to its corner slides up; big ~580 BC? stamps onto it; below, a timeline bar with ticks: the marker slides far to the left (older), leaving a dashed trail', draw: (lt, d) => {
    P.bg(lt, { bands: LABSKY, sun: null, horizon: 1500 });
    const ck = eob(clamp(lt / 0.5)), cy = lerp(1100, 720, ck) + Math.sin(lt * 0.9) * 5;
    ctx.save(); ctx.translate(540, cy); ctx.rotate(-0.03 + lt * 0.006);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-330 + 14, -300 + 18, 660, 600);
    ctx.fillStyle = G.cream; ctx.fillRect(-330, -300, 660, 600);
    ctx.fillStyle = NAVY; ctx.fillRect(-330, -300, 660, 30);
    ctx.strokeStyle = 'rgba(34,53,94,0.35)'; ctx.lineWidth = 3; for (let y = -220; y < 290; y += 56) { ctx.beginPath(); ctx.moveTo(-290, y); ctx.lineTo(290, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(179,32,47,0.35)'; ctx.beginPath(); ctx.moveTo(-230, -270); ctx.lineTo(-230, 300); ctx.stroke();
    // small vial clipped to corner
    glass(250, -250, 70, 150, 1); lump(250, -220, 0.38, lt, 0.8);
    ctx.restore();
    // stamp
    const sk = clamp((lt - y58) / 0.22);
    if (lt > y58) {
      const sc = lerp(1.8, 1, eo(sk));
      ctx.save(); ctx.translate(540, cy + 40); ctx.rotate(-0.08); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sk * 1.5);
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 12; ctx.strokeRect(-305, -95, 610, 190);
      ctx.restore();
      P.title('~580 BC?', 540, cy + 40, 104, G.crimson, { shadow: null, track: 4, rot: -0.08, sc, a: clamp(sk * 1.5) });
      P.burst(540, cy + 40, lt, y58, { col: G.orange, r: 380, n: 12 });
    }
    // timeline bar
    const ty = 1300; ctx.fillStyle = G.cream; ctx.fillRect(110, ty - 5, 860, 10);
    for (let i = 0; i <= 10; i++) ctx.fillRect(110 + i * 86 - 3, ty - (i % 5 ? 16 : 30), 6, i % 5 ? 32 : 60);
    const mk = eio(clamp((lt - y58 - 0.25) / 1.1)), mx = lerp(880, 170, mk);
    if (mk > 0) { ctx.save(); ctx.strokeStyle = G.orange; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(880, ty - 60); ctx.lineTo(mx, ty - 60); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(mx, ty - 18); ctx.lineTo(mx - 30, ty - 76); ctx.lineTo(mx + 30, ty - 76); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(mx, ty - 28); ctx.lineTo(mx - 14, ty - 60); ctx.lineTo(mx + 14, ty - 60); ctx.closePath(); ctx.fill();
    P.grain(); P.border();
  } });
}
function inn2(lt, t0, d) { return eo(clamp((lt - t0) / d)); }
