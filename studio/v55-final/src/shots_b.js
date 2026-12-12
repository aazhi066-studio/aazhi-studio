// Part B: lines 4-7 (L(4) .. L(8)).  AAZHI 38 #23 Krishnagiri (the women riders on the Sandhanapalli hero stone).
// b1-arm     dusk field among dark boulder hills: a lone grey sati stone (heroStone 'arm': one carved raised arm with bangles),
//            a small clay lamp at its foot throws a pulsing warm flicker over the carving; first stars (WIDOWS, 'SATI' STONE).
//            Nothing else: no fire on anyone, no figures.
// b2-arrive  hot bright day 2017: red-earth lane climbing between huge pink-grey boulder domes to a small whitewashed slab-roof
//            shrine under a neem tree; three faceless modern history-hunters (one camera, one blank notebook) walk up the
//            lane away from camera, a cream zebu resting in the shade (2017, NEAR DENKANIKOTTAI).
// b3-shrine  inside the dark shrine: heroStone 'women' smeared with turmeric and dusty, framed by a marigold garland, brass oil
//            lamp at its foot; a historian's flashlight (dark sleeve at lower right) slides its beam down to the carved hooves
//            (FEW KNEW).
// b4-reveal  the stone frontal and big: a torch pool sweeps left->right over the three carved riders and the umbrella; on
//            'battle' a saffron star burst behind the stone + tiny flash + shake, the relief warms toward the riders' living
//            colours (THREE WOMEN, TO BATTLE).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { heroStone, drawRider, boulderLand } from './shots_a.js';
void drawRider; void boulderLand; // shared kit (B draws its own surroundings)

// ---------- episode colour code ----------
const BOUL = '#B8A49A', BOULD = '#6E5D57', VIO = '#8D7E93', EARTH = '#B5532F', EARTHD = '#8E3F24', GRASS = '#D9B45A', GRASSD = '#B8923F';
const OLIVE = '#4E5A34', OLIVE2 = '#66733F', SKYP = '#F2E3C0', SAFF = '#EE9A55', LAMP = '#F3C66B', SHR = '#2B2422';
const WHITE = '#EFE8D8', WHITED = '#CFC5B0', SLAB = '#8E8A84', SLABD = '#55524E', CREAM = '#E9DFC8', MARI = '#E8892B', MARI2 = '#F2B233';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
const flick = (lt, s = 0) => 0.62 + 0.22 * Math.sin(lt * 13.1 + s) + 0.16 * Math.sin(lt * 29.3 + 1.7 + s);
// rounded granite boulder with a flat shadow crescent bottom-right and a pale top-left lit edge
function boulder(x, y, rx, ry, col = BOUL, sh = BOULD, hi = null) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.clip();
  oval(x + rx * 0.32, y + ry * 0.38, rx * 0.95, ry * 0.85, sh);
  oval(x - rx * 0.05, y - ry * 0.12, rx * 0.88, ry * 0.8, col);
  if (hi) oval(x - rx * 0.35, y - ry * 0.55, rx * 0.35, ry * 0.18, hi, -0.35);
  ctx.restore();
}
// a heap of rounded boulders (Krishnagiri hill), base line y
function boulderHill(cx, y, w, h, seed, col = BOUL, sh = BOULD, hi = null) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u = rnd(i * 3.3 + seed), v = rnd(i * 5.1 + seed);
    const rx = w * (0.16 + 0.14 * v), ry = rx * (0.7 + 0.25 * u);
    const x = cx + (u - 0.5) * w * 0.8, yy = y - ry * 0.6 - (1 - Math.abs(u - 0.5) * 2) * h * 0.55 * (i / n + 0.4);
    boulder(x, yy, rx, ry, col, sh, hi);
  }
  boulder(cx, y - h * 0.25, w * 0.45, h * 0.5, col, sh, hi);
}
function grassTufts(y0, y1, n, lt, col, seed = 1, hgt = 60, sway = 1) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 1.7 + seed) * (W + 100) - 50, y = lerp(y0, y1, rnd(i * 2.9 + seed)), h = hgt * (0.6 + rnd(i * 4.1 + seed) * 0.8) * (0.5 + 0.5 * (y - y0) / Math.max(1, y1 - y0));
    const sw = Math.sin(lt * 1.6 + i) * 8 * sway;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 10 - 6, y); ctx.quadraticCurveTo(x + k * 14, y - h * 0.6, x + k * 18 + sw, y - h * (k ? 0.8 : 1)); ctx.lineTo(x + k * 10 + 6, y); ctx.closePath(); ctx.fill(); }
  }
}
function stars(lt, n, a, ymax = 700) {
  for (let i = 0; i < n; i++) { const x = rnd(i * 2.3) * W, y = 80 + rnd(i * 4.7 + 9) * ymax; ctx.fillStyle = `rgba(246,236,210,${a * (0.4 + 0.4 * Math.sin(lt * 3 + i))})`; ctx.fillRect(x, y, 4, 4); }
}
function motes(lt, n, seed, a, x0, x1, y0, y1, rgb = '246,236,210') {
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i + seed) * (x1 - x0) + lt * (8 + rnd(i * 3) * 14)) % (x1 - x0)), y = y0 + rnd(i * 2.2 + seed) * (y1 - y0) + Math.sin(lt * 0.9 + i) * 14;
    ctx.fillStyle = `rgba(${rgb},${a * (0.4 + 0.6 * rnd(i * 5))})`; ctx.fillRect(x, y, 5, 5);
  }
}
// small clay oil lamp (agal vilakku) with a flickering flame; y = base
function clayLamp(x, y, s, lt, col = '#8A4A2C') {
  const f = flick(lt, x);
  glow(x, y - 40 * s, 260 * s * (0.85 + 0.25 * f), '243,198,107', 0.55);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-46, -22); ctx.quadraticCurveTo(0, 18, 46, -22); ctx.lineTo(56, -30); ctx.lineTo(-46, -30); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  oval(0, -28, 50, 9, '#5E301C');
  const fh = 34 + 10 * f, sw = Math.sin(lt * 7.3) * 4;
  ctx.beginPath(); ctx.moveTo(44, -32); ctx.quadraticCurveTo(58 + sw, -32 - fh * 0.5, 50 + sw * 1.6, -32 - fh); ctx.quadraticCurveTo(36 + sw, -32 - fh * 0.5, 44, -32); ctx.fillStyle = '#F7A23B'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(46, -34); ctx.quadraticCurveTo(54 + sw, -34 - fh * 0.35, 49 + sw, -34 - fh * 0.7); ctx.quadraticCurveTo(41 + sw, -34 - fh * 0.35, 46, -34); ctx.fillStyle = '#FFE9A8'; ctx.fill();
  ctx.restore();
}
// brass standing lamp; y = base
function brassLamp(x, y, s, lt) {
  const f = flick(lt, 2.1);
  glow(x, y - 170 * s, 340 * s * (0.85 + 0.2 * f), '243,198,107', 0.6);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(0, -6, 62, 14, '#8A6420'); poly([[-26, -10], [26, -10], [10, -40], [-10, -40]], '#B98A2E');
  rrect(-8, -150, 16, 112, 6, '#C99A3A'); oval(0, -96, 18, 8, '#B98A2E');
  ctx.beginPath(); ctx.moveTo(-58, -158); ctx.quadraticCurveTo(0, -118, 58, -158); ctx.closePath(); ctx.fillStyle = '#C99A3A'; ctx.fill();
  oval(0, -158, 58, 10, '#8A6420');
  const fh = 40 + 12 * f, sw = Math.sin(lt * 6.1) * 4;
  ctx.beginPath(); ctx.moveTo(-6, -162); ctx.quadraticCurveTo(10 + sw, -162 - fh * 0.5, sw * 1.5, -162 - fh); ctx.quadraticCurveTo(-14 + sw, -162 - fh * 0.5, -6, -162); ctx.fillStyle = '#F7A23B'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, -164); ctx.quadraticCurveTo(6 + sw, -164 - fh * 0.35, sw, -164 - fh * 0.68); ctx.quadraticCurveTo(-9 + sw, -164 - fh * 0.35, -3, -164); ctx.fillStyle = '#FFE9A8'; ctx.fill();
  ctx.restore();
}
// faceless modern figure seen from behind, walking (y = feet, height ~300*s)
function walker(x, y, s, lt, o = {}) {
  const st = Math.sin(lt * 6.2 + (o.ph || 0)), skin = '#6B4A36';
  ctx.save(); ctx.translate(x, y + Math.abs(st) * -4 * s); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = o.trousers || '#3A3F4E'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-12, -140); ctx.lineTo(-14 + st * 22, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -140); ctx.lineTo(14 - st * 22, -6); ctx.stroke();
  oval(-14 + st * 22, -2, 18, 8, '#2A2220'); oval(14 - st * 22, -2, 18, 8, '#2A2220');
  ctx.beginPath(); ctx.moveTo(-44, -140); ctx.lineTo(-40, -262); ctx.quadraticCurveTo(0, -282, 40, -262); ctx.lineTo(44, -140); ctx.closePath(); ctx.fillStyle = o.shirt || '#E9E2D0'; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(4, -262, 40, 122);
  // arms
  ctx.strokeStyle = o.shirt || '#E9E2D0'; ctx.lineWidth = 22;
  if (o.prop === 'notebook') { // left arm bent holding a blank notebook out to the side
    ctx.beginPath(); ctx.moveTo(-40, -250); ctx.lineTo(-66, -196); ctx.lineTo(-44, -170); ctx.stroke();
    ctx.save(); ctx.translate(-58, -176); ctx.rotate(-0.25); rrect(-26, -34, 52, 66, 4, '#F6ECD2'); rrect(-26, -34, 6, 66, 2, '#8C2F39'); ctx.restore();
  } else { ctx.beginPath(); ctx.moveTo(-40, -250); ctx.lineTo(-50 + st * 16, -160); ctx.stroke(); }
  ctx.strokeStyle = o.shirt || '#E9E2D0';
  if (o.prop === 'camera') { // right arm down, camera on its strap across the back + in hand
    ctx.beginPath(); ctx.moveTo(40, -250); ctx.lineTo(54, -172); ctx.stroke();
    ctx.strokeStyle = '#1C1A22'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -262); ctx.lineTo(56, -168); ctx.stroke();
    rrect(38, -176, 50, 34, 5, '#1C1A22'); disc(63, -159, 10, '#4A4E5A');
  } else { ctx.beginPath(); ctx.moveTo(40, -250); ctx.lineTo(50 - st * 16, -160); ctx.stroke(); }
  if (o.bag) { rrect(-36, -250, 72, 70, 12, o.bag); }
  // head from behind (hair, faceless)
  disc(0, -296, 30, skin); disc(0, -304, 31, '#1E1A1C'); ctx.fillStyle = skin; ctx.fillRect(-12, -280, 24, 16);
  if (o.cap) { oval(0, -322, 32, 14, o.cap); }
  ctx.restore();
}
// humped zebu lying down, flat (y = ground)
function zebuRest(x, y, s, lt, col = CREAM) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  oval(0, -48, 120, 48, col); oval(-70, -88, 30, 26, col); // hump
  const nod = Math.sin(lt * 1.3) * 3;
  ctx.save(); ctx.translate(-118, -70 + nod); ctx.rotate(0.3); oval(-22, 0, 40, 24, col); poly([[-14, -18], [-8, -46], [0, -18]], '#7E766A'); poly([[-34, -16], [-44, -40], [-24, -18]], '#7E766A'); ctx.restore();
  oval(0, -6, 110, 12, 'rgba(80,40,20,0.25)');
  ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(118, -50); ctx.quadraticCurveTo(140, -20 + Math.sin(lt * 2.2) * 8, 128, -4); ctx.stroke();
  ctx.restore();
}
// neem tree: trunk + clustered fine-leaf canopy
function neem(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#4A3A2E'; ctx.lineCap = 'round';
  ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -160, 10, -300); ctx.stroke();
  ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(4, -230); ctx.quadraticCurveTo(-90, -300, -170, -340); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -260); ctx.quadraticCurveTo(110, -320, 170, -360); ctx.stroke();
  for (let i = 0; i < 26; i++) {
    const a = rnd(i * 1.9) * Math.PI, r = 60 + rnd(i * 3.7) * 170, cx = Math.cos(a) * r * 1.25, cy = -330 - Math.sin(a) * r * 0.75;
    const sw = Math.sin(lt * 1.2 + i) * 4;
    oval(cx + sw, cy, 70 + rnd(i * 5) * 40, 46 + rnd(i * 7) * 24, i % 3 ? OLIVE : OLIVE2);
  }
  ctx.restore();
}
// marigold garland along a list of points (bead chain)
function garland(pts, lt, r = 15) {
  const seg = [];
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * 1.5)); for (let k = 0; k < n; k++) seg.push([lerp(x0, x1, k / n), lerp(y0, y1, k / n)]); }
  seg.push(pts[pts.length - 1]);
  seg.forEach(([x, y], i) => { const sw = Math.sin(lt * 1.5 + i * 0.3) * 1.5; disc(x + sw + 3, y + 4, r, 'rgba(40,20,10,0.35)'); disc(x + sw, y, r, i % 3 === 2 ? MARI2 : MARI); disc(x + sw - r * 0.3, y - r * 0.3, r * 0.35, '#F7C46A'); });
}

// ================= scenes =================
function duskField(lt, pulse) {
  P.bg(lt, { bands: ['#1E1A30', '#2E2440', '#4A3050', '#7A3E48', '#B4583A'], sun: null, horizon: 1180 });
  stars(lt, 40, 0.55, 520);
  glow(560, 1150, 520, '238,154,85', 0.35);
  P.hills(1080, '#4F4458', 4, 70); // far dusty violet hills, darkened
  boulderHill(150, 1170, 520, 300, 2, '#3E3438', '#2A2226');
  boulderHill(960, 1170, 560, 360, 7, '#3E3438', '#2A2226');
  poly([[-300, 1160], [W + 300, 1160], [W + 300, H + 300], [-300, H + 300]], '#5C4A30');
  grassTufts(1160, 1280, 60, lt, '#6E5A34', 3, 50);
  glow(540, 1370, 520 * (0.9 + 0.15 * pulse), '243,198,107', 0.28 + 0.12 * pulse);
}
function villageDay(lt, d) {
  P.bg(lt, { bands: ['#F6EBCF', SKYP, '#F0D9A8'], sun: [840, 300, 100], sunCol: '#FFF4D6', horizon: 980 });
  // far violet hills + huge pink-grey boulder domes
  P.hills(880, VIO, 11, 50);
  boulderHill(120, 1000, 620, 520, 3, BOUL, '#97847B', '#CDBBB0');
  boulderHill(1010, 1000, 520, 420, 9, BOUL, '#97847B', '#CDBBB0');
  boulder(330, 960, 120, 70, '#A8948A', BOULD);
  // dry grass field
  poly([[-300, 960], [W + 300, 960], [W + 300, H + 300], [-300, H + 300]], GRASS);
  poly([[-300, 1150], [W + 300, 1120], [W + 300, H + 300], [-300, H + 300]], GRASSD);
  // red-earth lane up to the shrine
  ctx.beginPath(); ctx.moveTo(150, H + 40); ctx.bezierCurveTo(360, 1400, 560, 1160, 650, 1010); ctx.lineTo(760, 1010); ctx.bezierCurveTo(720, 1180, 820, 1450, 980, H + 40); ctx.closePath(); ctx.fillStyle = EARTH; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 30; i++) { const v = rnd(i * 2.1), y = 1050 + v * v * 800, x = lerp(700, 560, v) + (rnd(i * 3.3) - 0.5) * lerp(80, 500, v); oval(x, y, 18 + v * 30, 5 + v * 7, EARTHD); } ctx.restore();
  // neem + shrine
  neem(560, 1010, 1.05, lt);
  oval(700, 1018, 230, 22, 'rgba(60,40,30,0.35)');
  zebuRest(470, 1040, 0.5, lt);
  shrineHut(700, 1010, 1, lt);
  boulder(900, 1040, 90, 52, '#A8948A', BOULD);
  grassTufts(1000, 1450, 46, lt, '#C79F48', 5, 46);
  // heat shimmer motes
  motes(lt, 20, 4, 0.35, 0, W, 300, 1000, '255,246,220');
}
// whitewashed stone shelter with a flat slab roof; x centre, y = ground
function shrineHut(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(-150, -26, 300, 30, 4, '#A39A8C'); // plinth
  poly([[-120, -26], [120, -26], [116, -210], [-116, -210]], WHITE);
  poly([[60, -26], [120, -26], [116, -210], [60, -210]], WHITED);
  // dark opening with a glimpse of grey stone + lamp dot
  rrect(-62, -176, 96, 150, 6, SHR);
  rrect(-42, -150, 56, 118, 20, '#5E5A55');
  glow(-46, -40, 40, '243,198,107', 0.8 + 0.2 * Math.sin(lt * 11)); disc(-46, -44, 4, LAMP);
  // turmeric + kumkum-free plain smears on the jamb (turmeric only)
  ctx.fillStyle = '#E3B52B'; ctx.fillRect(-74, -120, 8, 26); ctx.fillRect(38, -120, 8, 26);
  // slab roof
  poly([[-160, -210], [160, -210], [168, -236], [-152, -236]], SLAB); ctx.fillStyle = SLABD; ctx.fillRect(-160, -214, 320, 6);
  ctx.restore();
}
function shrineInside(lt) {
  ctx.fillStyle = SHR; ctx.fillRect(-300, -300, W + 600, H + 600);
  // rough stone-block back wall
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { const off = r % 2 ? 90 : 0, x = -60 + c * 200 + off + (rnd(r * 7 + c) - 0.5) * 20, y = 80 + r * 100; rrect(x, y, 186, 90, 10, rnd(r * 3.1 + c * 1.3) > 0.5 ? '#352C29' : '#302825'); }
  ctx.restore();
  // floor slab
  poly([[-300, 1290], [W + 300, 1290], [W + 300, H + 300], [-300, H + 300]], '#3A302C');
  ctx.fillStyle = '#4A3E38'; ctx.fillRect(-300, 1290, W + 600, 10);
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6), b4 = L(7);

  // ================= b1: the sati stone at dusk =================
  const tWid = Wd('widows', 4) - b1, tFire = Wd('fire', 4) - b1;
  cue(b1 + 0.05, 'tock', { gain: 0.14 });
  cue(b1 + tWid, 'pop', { gain: 0.12 });
  cue(b1 + tFire, 'sizzle', { gain: 0.1, dur: 0.8 });
  add({ id: 'b1-arm', at: b1, cam: [540, 860], zoom: 0.035, note: 'dusk field among dark boulder hills, first stars: a lone grey sati stone (carved raised arm with bangles) with a small clay lamp at its foot throwing a pulsing warm flicker over the carving; no figures, no fire on anyone (WIDOWS, SATI STONE)', draw: (lt, d) => {
    const f = flick(lt), warm = clamp((lt - tFire) / 0.5);
    const pulse = f * (0.75 + 0.35 * warm);
    duskField(lt, pulse);
    heroStone(lt, { x: 540, y: 860, s: 0.92, panel: 'arm', dust: 0.1, light: { x: 600, y: 900 - 40 * warm, r: 360 + 90 * pulse, a: 0.35 + 0.35 * pulse } });
    glow(560, 820, 300, '243,198,107', 0.1 * pulse + 0.1 * warm);
    grassTufts(1260, 1420, 26, lt, '#7A6436', 8, 70);
    clayLamp(470, 1330, 1.1, lt);
    P.tag('WIDOWS', 540, 230, lt, tWid, { bg: '#5A3A4E', size: 64 });
    P.tag("'SATI' STONE", 540, 1385, lt, tFire, { bg: '#8C2F39', size: 60, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b2: 2017, the history-hunters walk up =================
  const t17 = Wd('2017', 5) - b2, tDen = Wd('Denkanikottai', 5) - b2;
  cue(b2 + 0.05, 'slide', { gain: 0.16 });
  cue(b2 + t17, 'pop', { gain: 0.16 });
  cue(b2 + tDen, 'pop', { gain: 0.14 });
  add({ id: 'b2-arrive', at: b2, cam: [620, 1040], zoom: 0.035, note: 'hot bright day 2017: red-earth lane climbing between huge pink-grey boulder domes to a small whitewashed slab-roof shrine under a neem tree, a cream zebu resting in its shade; three faceless modern history-hunters (one camera, one blank notebook) walk up the lane away from camera (2017, NEAR DENKANIKOTTAI)', draw: (lt, d) => {
    const slide = 1 - eo(clamp(lt / 0.6));
    ctx.save(); ctx.translate(slide * -60, 0);
    villageDay(lt, d);
    const k = eio(clamp(lt / d));
    const team = [
      { x0: 390, y0: 1450, x1: 540, y1: 1290, s0: 0.95, s1: 0.72, o: { shirt: '#E9E2D0', trousers: '#3A3F4E', prop: 'camera', ph: 0 } },
      { x0: 545, y0: 1500, x1: 640, y1: 1330, s0: 1.0, s1: 0.76, o: { shirt: '#7E9BB0', trousers: '#4A4238', prop: 'notebook', ph: 1.9 } },
      { x0: 700, y0: 1440, x1: 735, y1: 1280, s0: 0.92, s1: 0.7, o: { shirt: '#C9B48A', trousers: '#2F3444', bag: '#5E4A3A', ph: 3.3 } },
    ];
    team.sort((a, b) => a.y0 - b.y0).forEach((m) => { const y = lerp(m.y0, m.y1, k), s = lerp(m.s0, m.s1, k); oval(lerp(m.x0, m.x1, k) + 20 * s, y, 60 * s, 12 * s, 'rgba(90,40,20,0.3)'); walker(lerp(m.x0, m.x1, k), y, s, lt, m.o); });
    ctx.restore();
    P.tag('2017', 540, 250, lt, t17, { bg: '#2E3A6E', size: 84 });
    P.tag('NEAR DENKANIKOTTAI', 540, 410, lt, tDen, { bg: EARTH, size: 54, rot: 0.03 });
    P.vignette(0.2); P.grain(); P.border();
  } });

  // ================= b3: inside the shrine, a flashlight finds hooves =================
  const tFew = Wd('Few', 6) - b3;
  cue(b3 + 0.05, 'tock', { gain: 0.2 });
  cue(b3 + 0.4, 'whoosh', { gain: 0.08 });
  add({ id: 'b3-shrine', at: b3, cam: [540, 980], zoom: 0.035, note: 'inside the dark shrine: the hero stone smeared with turmeric and dusty, framed by a marigold garland, a brass oil lamp at its foot; a historian\'s flashlight (dark sleeve lower right) slides its beam down onto the carved hooves (FEW KNEW)', draw: (lt, d) => {
    shrineInside(lt);
    const k = eio(clamp((lt - 0.3) / Math.max(0.5, d - 0.9)));
    const bx = lerp(760, 470, k), by = lerp(560, 1020, k);
    heroStone(lt, { x: 540, y: 820, s: 1, panel: 'women', dust: 0.5, smear: 0.8, light: { x: bx, y: by, r: 210, a: 0.85 } });
    garland([[318, 1220], [322, 900], [338, 620], [400, 470], [540, 420], [680, 470], [742, 620], [758, 900], [762, 1220]], lt, 15);
    brassLamp(250, 1330, 1.05, lt);
    // flashlight beam + hand
    const hx = 1010, hy = 1560;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createLinearGradient(hx, hy, bx, by); g.addColorStop(0, 'rgba(255,244,210,0.45)'); g.addColorStop(1, 'rgba(255,244,210,0.08)');
    const ang = Math.atan2(by - hy, bx - hx), nx = -Math.sin(ang), ny = Math.cos(ang);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx + nx * 14, hy + ny * 14); ctx.lineTo(bx + nx * 170, by + ny * 170); ctx.lineTo(bx - nx * 170, by - ny * 170); ctx.lineTo(hx - nx * 14, hy - ny * 14); ctx.closePath(); ctx.fill();
    ctx.restore();
    glow(bx, by, 220, '255,244,210', 0.3);
    motes(lt, 26, 7, 0.4, 600, 1000, 700, 1500, '255,244,220');
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    rrect(-260, -40, 240, 80, 30, '#2B3550'); // sleeve
    oval(-6, 0, 46, 38, '#5A3E2E'); // hand (flat, no detail)
    rrect(0, -16, 70, 32, 6, '#1C1A22'); rrect(62, -22, 18, 44, 4, '#3A3A44'); disc(82, 0, 14, '#FFF4D2');
    ctx.restore();
    P.tag('FEW KNEW', 540, 230, lt, tFew, { bg: '#5A3A28', size: 70 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b4: the reveal, three women ride out =================
  const tThree = Wd('three', 7) - b4, tBat = Wd('battle', 7) - b4;
  cue(b4 + tThree - 0.6, 'swell', { gain: 0.2, dur: 1.2 });
  cue(b4 + tThree, 'pop', { gain: 0.14 });
  cue(b4 + tBat, 'drum', { gain: 0.32 });
  add({ id: 'b4-reveal', at: b4, cam: [540, 820], zoom: 0.03, note: 'the hero stone frontal and big in the dark shrine: a warm torch pool sweeps left to right over the three carved women riders and the umbrella; on battle a saffron star burst behind the stone + tiny flash + shake, the relief warms toward the riders\' living colours (THREE WOMEN, TO BATTLE)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tBat, 12, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    shrineInside(lt);
    glow(540, 800, 760, '238,154,85', 0.18 + 0.3 * clamp((lt - tBat) / 0.4));
    P.burst(540, 760, lt, tBat, { col: SAFF, r: 820, n: 16 });
    const sw = eio(clamp((lt - 0.1) / Math.max(0.6, tBat - 0.2)));
    const after = clamp((lt - tBat) / 0.5);
    const lx = lerp(250, 830, sw), ly = 820 + Math.sin(sw * Math.PI) * -60;
    heroStone(lt, { x: 540, y: 820, s: 1.1, panel: 'women', dust: 0.05, smear: 0.2, colour: 0.35 * eo(after), light: { x: lerp(lx, 540, after), y: lerp(ly, 800, after), r: lerp(260, 560, after), a: 0.85 } });
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    glow(lerp(lx, 540, after), lerp(ly, 800, after), lerp(240, 520, after), '255,230,180', 0.22);
    ctx.restore();
    motes(lt, 22, 3, 0.35, 120, 960, 300, 1300, '255,236,200');
    ctx.restore();
    P.flash(0.35 * (1 - clamp((lt - tBat) / 0.25)) * (lt >= tBat ? 1 : 0), '#FFE2B0');
    P.tag('THREE WOMEN', 540, 190, lt, tThree, { bg: '#2E3A6E', size: 64 });
    P.tag('TO BATTLE', 540, 1390, lt, tBat, { bg: '#C8462B', size: 72, rot: 0.04 });
    P.vignette(0.5); P.grain(); P.border();
  } });
}
