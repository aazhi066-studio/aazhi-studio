// Part B: lines 3-5 (L(3) .. L(6)).
// b1 golden-hour drift over layered blue-violet Palani hills (PALANI HILLS); at VIRUPACHI a near boulder ridge slides up carrying the
//    small rough-stone fort (stepped ramparts climbing the slope, arched gate, hearth smoke) and the camera settles on it (VIRUPACHI).
// b2 on the rampart walk: the old faceless Gopala Nayak (white veshti, maroon shawl, staff, white hair knot) walks slowly along the
//    crenellated wall, shawl lifting, hills behind (GOPALA NAYAK).
// b3 night: a thatched hut high on the hill beside the fort, lamp glow in the doorway, the small teal-sari figure seated inside from
//    behind; the old figure stands guard outside with his staff; dim torch lights pass along the road far below and fade (HID, QUEEN,
//    VELU NACHIYAR).
// b4 the same hut view, seasons cross-fade: monsoon rain -> dry gold -> rain (YEARS).
// b5 dawn over the fort, big 1800 title; at OLD the stooped figure slides in big from the side, leaning on his staff (OLD MAN).
// b6 night courtyard from above: one lamp in the centre; five lit chiefs in plain turbans of different colours walk in from the dark
//    from different directions and sit in a ring (SECRET).
// b7 pull up and away: the ring shrinks to a point on a dark hill map; glowing lines run from each chief to small hill forts and join
//    into one web (DINDIGUL LEAGUE).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const VESHTI = '#EDE6D6', SHAWL = '#7A2E2E', STAFF = '#6B4A2E', SKIN = '#5E4234', KNOT = '#F4F0E6';
const TEAL = '#2F7F7A', TGOLD = '#D9A94A';
const TURB = ['#C08A3E', '#55606E', '#9C5A3C', '#6E7A44', '#8A6E9A'];
const HILL_A = '#7C79A8', HILL_B = '#5C5A8C', SCRUB = '#A8876A', SCRUB_DK = '#8E7058', COURSE = '#7D6450';
const GOLDSKY = ['#F7E2B0', '#F2C984', '#E9AC64', '#DE8E55'];
const DAWN = ['#F3DDBE', '#EEBF98', '#DF9B82', '#B57C8C'];
const RAINSKY = ['#9FA9B4', '#8E99A6', '#7E8A99', '#6F7C8D'];
const THATCH = '#9A7444', THATCH_DK = '#6F5230', MUD = '#B48C62', MUD_DK = '#8A6646';
const LAMP = '#FFD27A';

// ---------- local shapes ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// Gopala Nayak: faceless, slightly stooped, white veshti, maroon shawl over one shoulder, white hair knot, wooden staff.
// y = feet; faces +x unless flip. walk 0..1 = stepping amount; lt drives wind.
function gopala(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const wind = Math.sin(lt * 2.3) * 0.5 + 0.5, walk = o.walk || 0, bob = walk ? Math.abs(Math.sin(lt * 3.2)) * 6 : 0;
  // staff (ground in front)
  ctx.strokeStyle = STAFF; ctx.lineWidth = 12; ctx.lineCap = 'round';
  const sx = 112 + (walk ? Math.sin(lt * 3.2) * 14 : 0);
  ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx - 18, -330 - bob); ctx.stroke();
  ctx.rotate(0.1); ctx.translate(0, -bob);
  // shawl tail blowing back
  poly([[-30, -272], [-58, -250], [-96 - wind * 40, -214 + wind * 10], [-110 - wind * 50, -170], [-62, -160], [-46, -190]], SHAWL);
  P.person(0, 0, 1, { col: VESHTI, sash: SHAWL, pose: walk ? 'march' : 'stand', t: lt * 0.4, hat: 'none' });
  // shawl over the near shoulder
  poly([[-44, -276], [10, -286], [40, -268], [-10, -250], [-46, -200]], SHAWL);
  // arm to the staff
  ctx.strokeStyle = VESHTI; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(36, -258); ctx.lineTo(sx - 22, -236); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(sx - 20, -238, 14, 0, TAU); ctx.fill();
  // head (faceless) + white hair + knot at the back
  ctx.fillStyle = KNOT; ctx.beginPath(); ctx.arc(4, -320, 37, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(-32, -332, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(11, -314, 33, 0, TAU); ctx.fill();
  ctx.restore();
}
// Velu Nachiyar: small, seated, seen from behind: deep teal sari with a thin gold edge
function velu(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-58, 0); ctx.quadraticCurveTo(-50, -70, -22, -96); ctx.lineTo(22, -96); ctx.quadraticCurveTo(50, -70, 58, 0); ctx.closePath();
  ctx.fillStyle = TEAL; ctx.fill();
  ctx.strokeStyle = TGOLD; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, -100); ctx.quadraticCurveTo(10, -50, 50, -6); ctx.stroke();
  ctx.fillStyle = '#2A1E1A'; ctx.beginPath(); ctx.arc(0, -120, 24, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -104, 13, 0, TAU); ctx.fill();
  ctx.restore();
}
// a chief seen from a high angle: plain turban (no emblem), lit cloth; sit 0 = standing/walking, 1 = seated cross-legged
function chief(x, y, s, col, sit, lt, i) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const legs = lerp(110, 0, sit), step = sit < 1 ? Math.sin(lt * 7 + i) * (1 - sit) : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 6, 70, 22, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#D9CCB0'; ctx.lineCap = 'round'; ctx.lineWidth = 26;
  if (legs > 4) { ctx.beginPath(); ctx.moveTo(-12, -legs); ctx.lineTo(-14 + step * 22, 0); ctx.moveTo(12, -legs); ctx.lineTo(14 - step * 22, 0); ctx.stroke(); }
  if (sit > 0.5) { ctx.globalAlpha *= (sit - 0.5) * 2; ctx.fillStyle = '#CDBF9F'; ctx.beginPath(); ctx.ellipse(0, -8, 64, 22, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  const by = -legs - 6;
  ctx.fillStyle = '#E2D6BC'; ctx.beginPath(); ctx.moveTo(-44, by); ctx.lineTo(-36, by - 110); ctx.quadraticCurveTo(0, by - 126, 36, by - 110); ctx.lineTo(44, by); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(-44, by - 30, 88, 14);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, by - 146, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, by - 162, 38, 24, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// boulder-slope ridge band from y down
function slope(y, col, seed, amp = 50) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y - amp * rnd(seed + Math.floor(x / 40)) * 0.6 - amp * 0.4 * Math.sin(x * 0.004 + seed));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function boulders(x0, y0, w, h, n, seed, col = SCRUB_DK, s = 1) {
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd(seed + i) * w, y = y0 + rnd(seed + i * 3.3) * h, r = (16 + rnd(seed + i * 7) * 26) * s;
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.18)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.6, r * 0.35, 0, 0, TAU); ctx.fill();
  }
}
function scrub(x0, y0, w, h, n, seed, col = '#6E6A3E') {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = x0 + rnd(seed + i * 1.7) * w, y = y0 + rnd(seed + i * 2.9) * h, r = 8 + rnd(seed + i) * 12; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r, y + 3, r * 0.7, 0, TAU); ctx.fill(); }
}
// rough stone block with darker courses
function stones(x, y, w, h, seed, base = SCRUB, dk = COURSE) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = dk;
  for (let r = 0, yy = y + 22; yy < y + h; r++, yy += 24) {
    ctx.fillRect(x, yy, w, 4);
    for (let xx = x + (r % 2) * 22 + rnd(seed + r) * 20; xx < x + w; xx += 38 + rnd(seed + r * 5 + xx) * 26) ctx.fillRect(xx, yy - 20, 4, 20);
  }
}
function crenel(x, y, w, col, cw = 22, gap = 16) { ctx.fillStyle = col; for (let xx = x; xx < x + w - 4; xx += cw + gap) ctx.fillRect(xx, y - 22, Math.min(cw, x + w - xx), 24); }
function smoke(x, y, lt, a = 0.5, col = '#E9DFCC') {
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const k = (((lt * 0.35 + i / 7) % 1) + 1) % 1, r = 14 + k * 46;
    ctx.globalAlpha = a * (1 - k); ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(x + Math.sin(k * 4 + i) * 16 + k * 70, y - k * 300, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// Virupachi: small rough-stone fort climbing a boulder slope; stepped low ramparts, arched gate, small keep at the top
function viru(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const base = o.base || SCRUB, dk = o.dk || COURSE, slopeCol = o.slope || '#B99877';
  poly([[-620, 260], [-520, 120], [-300, 40], [-60, -90], [140, -230], [300, -300], [420, -250], [560, -60], [700, 260]], slopeCol);
  boulders(-560, 60, 1180, 190, 22, 7, o.bould || SCRUB_DK);
  if (o.smoke !== false) smoke(120, -300, lt, 0.55);
  // stepped rampart climbing left->right
  for (let i = 0; i < 6; i++) {
    const bx = -440 + i * 96, top = 30 - i * 52;
    stones(bx, top, 100, 120, i * 11, base, dk); crenel(bx, top, 100, base);
  }
  // keep
  stones(150, -330, 170, 190, 77, base, dk); crenel(150, -330, 170, base, 26, 18);
  stones(290, -250, 120, 120, 55, base, dk); crenel(290, -250, 120, base);
  // arched gate in the lower wall
  ctx.fillStyle = '#3B2D24'; ctx.fillRect(-318, 40, 56, 70); ctx.beginPath(); ctx.arc(-290, 40, 28, Math.PI, 0); ctx.fill();
  if (o.lit) { glow(-290, 70, 70, 'rgba(255,200,110,0.6)'); }
  ctx.restore();
}
// thatched hut (door faces viewer); night = darker walls + lamp glow from the door
function hut(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wall = o.wall || MUD, wallDk = o.wallDk || MUD_DK, th = o.thatch || THATCH, thDk = o.thatchDk || THATCH_DK;
  ctx.fillStyle = wall; ctx.fillRect(-150, -170, 300, 170);
  ctx.fillStyle = wallDk; ctx.fillRect(-150, -18, 300, 18);
  poly([[-200, -150], [0, -320], [200, -150], [170, -130], [-170, -130]], th);
  ctx.strokeStyle = thDk; ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) { const k = i / 8; ctx.beginPath(); ctx.moveTo(lerp(-180, 180, k), -138); ctx.lineTo(lerp(-40, 40, k), -290); ctx.stroke(); }
  // doorway
  const fl = 0.85 + 0.15 * Math.sin(lt * 9) * Math.sin(lt * 5.3);
  ctx.fillStyle = o.lamp ? '#E8A04A' : '#3A2A20'; ctx.fillRect(-55, -140, 110, 140);
  if (o.lamp) {
    ctx.fillStyle = '#F6C46C'; ctx.globalAlpha = fl; ctx.fillRect(-55, -140, 110, 140); ctx.globalAlpha = 1;
    ctx.fillStyle = LAMP; ctx.beginPath(); ctx.ellipse(28, -28, 5, 12 * fl, 0, 0, TAU); ctx.fill();
    if (o.velu) velu(-6, -4, 0.62);
  }
  ctx.restore();
  if (o.lamp) glow(x, y - 60 * s, 260 * s * fl, 'rgba(255,196,100,0.55)', o.glowA ?? 1);
}
function rain(lt, a = 0.4, n = 120) {
  if (a <= 0.01) return;
  ctx.save(); ctx.strokeStyle = `rgba(230,236,240,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i) * (W + 300) - lt * 200 + 4000) % (W + 300)) - 100, y = ((rnd(i + 31) * (H + 200) + lt * 1500 * (0.8 + rnd(i + 7) * 0.4)) % (H + 200)) - 100;
    ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 56);
  }
  ctx.stroke(); ctx.restore();
}
// small hill-fort icon for the league map
function miniFort(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-60, 20], [-20, -30], [30, -40], [70, 20]], '#3E3C66');
  ctx.fillStyle = col; ctx.fillRect(-30, -62, 60, 34); for (let i = -30; i < 30; i += 18) ctx.fillRect(i, -74, 11, 14);
  ctx.restore();
}
function nightSky(lt) {
  P.bg(lt, { bands: ['#0E1628', '#18233D', '#24304D'], sun: null });
  for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = rnd(i + 99) * 900, a = 0.35 + 0.35 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4); }
}
function partial(pts, p) {
  const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let rem = tot * clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const k = Math.min(1, rem / segs[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); rem -= segs[i - 1]; }
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('gopala', 3) - 0.1, b4 = Wd('there', 4) - 0.15, b6 = Wd('yet', 5) - 0.1, b7 = Wd('dindigul', 5) - 0.15;

  // ---- b1: Palani hills drift -> settle on Virupachi ----
  const yPal = Wd('palani', 3) - t3, yVir = Wd('virupachi', 3) - t3;
  cue(t3 + 0.05, 'swell', { gain: 0.5, dur: 1.8 });
  cue(t3 + yVir - 0.05, 'thud', { gain: 0.35 });
  add({ id: 'b1-palani-virupachi', at: t3, cam: [540, 980], zoom: 0.04, note: 'golden-hour banded sky, big low sun; layered blue-violet Palani hill silhouettes drift sideways at different speeds (PALANI HILLS tag); at VIRUPACHI a near boulder-and-scrub ridge slides up carrying the small rough-stone fort, stepped ramparts climbing the slope, arched gate, keep, hearth smoke; camera settles on it (VIRUPACHI title)', draw: (lt, d) => {
    const dr = lt * 22, up = eio(seg(lt, yVir - 0.35, yVir + 0.9));
    P.bg(lt, { bands: GOLDSKY, sun: [700, 640, 150], horizon: 1150 });
    ctx.save(); ctx.translate(-dr * 0.3, -up * 60); P.hills(820, P.mix(HILL_A, GOLDSKY[3], 0.45), 2, 110); ctx.restore();
    ctx.save(); ctx.translate(-dr * 0.6, -up * 110); P.hills(940, HILL_A, 5, 140); ctx.restore();
    ctx.save(); ctx.translate(-dr, -up * 180); P.hills(1080, HILL_B, 9, 150); ctx.restore();
    // near ridge with fort slides up
    const ry = lerp(900, 0, up);
    ctx.save(); ctx.translate(-dr * 1.2 + 40, ry);
    viru(560, 1130, 0.95, lt);
    slope(1300, SCRUB, 3, 50); boulders(-100, 1300, 1300, 160, 14, 41); scrub(-100, 1280, 1300, 180, 24, 9);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - up * 0.6;
    P.tag('PALANI HILLS', 540, 300 - up * 80, lt, yPal, { bg: HILL_B, size: 60 });
    ctx.restore();
    const kv = P.pop(lt, yVir + 0.15, 0.45);
    if (kv > 0) P.title('VIRUPACHI', 540, 1400, 128, G.cream, { sc: kv, a: clamp(kv) });
    P.grain(); P.border();
  } });

  // ---- b2: Gopala Nayak walks the rampart ----
  cue(b2 + 0.05, 'whoosh', { gain: 0.35 });
  add({ id: 'b2-rampart-walk', at: b2, cam: [540, 980], zoom: 0.04, note: 'on the rampart walk at golden hour: a crenellated rough-stone wall across the frame, boulder slope falling away, blue-violet hills behind; the old faceless Gopala Nayak (white veshti, maroon shawl over one shoulder, staff, white hair knot, slightly stooped) walks slowly left to right, shawl lifting in the wind (GOPALA NAYAK title)', draw: (lt, d) => {
    const dr = lt * 18;
    P.bg(lt, { bands: GOLDSKY, sun: [820, 520, 120], horizon: 1100 });
    ctx.save(); ctx.translate(-dr * 0.3, 0); P.hills(860, P.mix(HILL_A, GOLDSKY[3], 0.45), 4, 120); ctx.restore();
    ctx.save(); ctx.translate(-dr * 0.6, 0); P.hills(1000, HILL_A, 8, 150); ctx.restore();
    ctx.save(); ctx.translate(-dr, 0); slope(1130, '#B99877', 6, 60); boulders(-200, 1120, 1500, 60, 10, 13); ctx.restore();
    // rampart: walkway top at 1180, wall face below
    ctx.save(); ctx.translate(-dr * 1.6, 0);
    stones(-300, 1180, 1700, 420, 3); ctx.fillStyle = COURSE; ctx.fillRect(-300, 1180, 1700, 10);
    crenel(-300, 1150, 1700, SCRUB, 40, 46);
    ctx.restore();
    // the figure walks along the walk (slower than the wall slides, so he advances)
    const fx = lerp(330, 520, lt / Math.max(d, 1)) ;
    gopala(fx, 1165, 1.05, lt, { walk: 1 });
    const kt = P.pop(lt, 0.15, 0.45);
    if (kt > 0) P.title('GOPALA NAYAK', 540, 330, 112, G.cream, { sc: kt, a: clamp(kt) });
    P.grain(); P.border();
  } });

  // ---- b3: night shelter: lamp-lit hut, guard outside, torches pass below ----
  const yHid = Wd('hid', 4) - t4, yQ = Wd('queen', 4) - t4, yVe = Wd('velu', 4) - t4;
  cue(t4 + 0.1, 'heartbeat', { gain: 0.5 });
  add({ id: 'b3-night-hut', at: t4, cam: [600, 900], zoom: 0.04, note: 'night, deep navy sky with stars, dark violet hills; a small thatched hut high on the slope beside the dark fort; warm lamp glow through the doorway, the small teal-sari figure sits inside seen from behind; the old figure stands guard outside with his staff; far below on the road three dim torch lights pass and fade away (HID tag, QUEEN tag, VELU NACHIYAR title)', draw: (lt, d) => {
    const dr = lt * 10;
    P.night(lt);
    ctx.save(); ctx.translate(-dr * 0.4, 0); P.hills(980, '#2C2B4E', 3, 130); ctx.restore();
    ctx.save(); ctx.translate(-dr * 0.7, 0); P.hills(1120, '#232241', 7, 120); ctx.restore();
    // road far below with torches
    ctx.strokeStyle = '#3A3550'; ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-100, 1400); ctx.quadraticCurveTo(400, 1330, 700, 1370); ctx.quadraticCurveTo(950, 1400, 1200, 1340); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const k = clamp((lt - 0.2 - i * 0.35) / (d * 0.9)), fade = clamp(1.4 - k * 1.6);
      if (k <= 0 || fade <= 0) continue;
      const tx = lerp(-60, 1150, k), ty = 1385 - Math.sin(k * Math.PI) * 30 + Math.sin(lt * 7 + i) * 2;
      glow(tx, ty - 26, 60, 'rgba(255,150,70,0.55)', fade);
      ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = '#FFB060'; ctx.beginPath(); ctx.arc(tx, ty - 26, 8, 0, TAU); ctx.fill(); ctx.restore();
    }
    // the hill slope the hut stands on
    ctx.save(); ctx.translate(-dr, 0);
    viru(250, 940, 0.6, lt, { base: '#4A4258', dk: '#352F44', slope: '#2E2A44', bould: '#3A3550', smoke: false });
    poly([[-300, 1050], [200, 1010], [520, 980], [900, 1000], [1400, 1060], [1400, 1250], [-300, 1300]], '#3A3550');
    boulders(0, 1060, 1100, 140, 12, 21, '#2E2A44');
    hut(760, 1010, 0.95, lt, { lamp: 1, velu: 1, wall: '#5E4B48', wallDk: '#46383A', thatch: '#4F4038', thatchDk: '#362C27' });
    // guard
    gopala(530, 1010, 0.62, lt, { flip: false });
    glow(560, 900, 120, 'rgba(255,190,110,0.25)');
    ctx.restore();
    P.tag('HID', 300, 250, lt, yHid, { bg: SHAWL, size: 70 });
    P.tag('QUEEN', 760, 250, lt, yQ, { bg: TEAL, size: 70, rot: 0.04 });
    const kv = P.pop(lt, yVe, 0.45);
    if (kv > 0) P.title('VELU NACHIYAR', 540, 580, 96, G.cream, { sc: kv, a: clamp(kv) });
    P.grain(); P.border();
  } });

  // ---- b4: seasons pass over the same hut ----
  cue(b4 + 0.05, 'whoosh', { gain: 0.35, dur: 1.2 });
  add({ id: 'b4-seasons', at: b4, cam: [600, 900], zoom: 0.03, note: 'the same hut view by day, cross-fading monsoon rain (grey sky, rain streaks, green scrub) -> dry gold (warm sky, ochre slope) -> rain again; lamp still burning in the doorway (YEARS tag)', draw: (lt, d) => {
    const k = lt / d, dry = clamp(1 - Math.abs(k * 2.4 - 1.2) * 1.4);
    const scene = (sky, hl, near, slopeC, wet) => {
      P.bg(lt, { bands: sky, sun: wet ? null : [820, 520, 120], horizon: 1100 });
      P.hills(980, hl, 3, 130); P.hills(1120, P.mix(hl, '#222', 0.25), 7, 120);
      viru(250, 940, 0.6, lt, { slope: P.mix(slopeC, '#000', 0.1), smoke: !wet });
      poly([[-300, 1050], [200, 1010], [520, 980], [900, 1000], [1400, 1060], [1400, 1950], [-300, 1950]], near);
      boulders(0, 1060, 1100, 140, 12, 21, P.mix(near, '#000', 0.2));
      scrub(0, 1040, 1100, 200, 26, 5, wet ? '#4F6A3E' : '#8C7A44');
      hut(760, 1010, 0.95, lt, { lamp: 1, velu: 0, glowA: 0.5 });
    };
    scene(RAINSKY, '#6A6A90', '#7C7A64', '#8E8A76', true);
    if (dry > 0) { ctx.save(); ctx.globalAlpha = dry; scene(GOLDSKY, HILL_A, '#C29C6E', '#C9A57A', false); ctx.restore(); }
    rain(lt, 0.45 * (1 - dry));
    P.tag('YEARS', 540, 330, lt, 0.2, { bg: SHAWL, size: 80 });
    P.grain(); P.border();
  } });

  // ---- b5: 1800, dawn over the fort; the old man slides in ----
  const y18 = Wd('1800', 5) - t5, yOld = Wd('old', 5) - t5;
  cue(t5 + y18 - 0.05, 'swell', { gain: 0.45, dur: 1.2 });
  cue(t5 + yOld - 0.1, 'slide', { gain: 0.4 });
  add({ id: 'b5-1800-old-man', at: t5, cam: [540, 900], zoom: 0.04, note: 'dawn rose/peach sky, low sun; Virupachi fort on its boulder hill, blue-violet hills; big 1800 title; at OLD a big foreground plane slides in from the right: the stooped old figure in profile leaning on his staff, white hair knot, maroon shawl lifting (OLD MAN tag)', draw: (lt, d) => {
    const dr = lt * 14, sl = eio(seg(lt, yOld - 0.3, yOld + 0.6));
    P.bg(lt, { bands: DAWN, sun: [300, 700, 130], sunCol: '#FBE6C4' });
    ctx.save(); ctx.translate(-dr * 0.3, 0); P.hills(900, P.mix(HILL_A, DAWN[3], 0.4), 4, 120); ctx.restore();
    ctx.save(); ctx.translate(-dr * 0.6, 0); P.hills(1060, HILL_A, 1, 130); ctx.restore();
    ctx.save(); ctx.translate(-dr - sl * 160, 0); viru(560, 1180, 0.85, lt); slope(1360, SCRUB, 11, 40); ctx.restore();
    const k18 = P.pop(lt, y18, 0.5);
    if (k18 > 0) P.title('1800', 540 - sl * 240, 380 - sl * 60, 260 - sl * 90, G.cream, { sc: k18, a: clamp(k18) });
    if (sl > 0) {
      const gx = lerp(1300, 760, sl);
      poly([[gx - 380, 1500], [gx - 250, 1430], [gx + 300, 1420], [gx + 520, 1500], [gx + 520, 1950], [gx - 380, 1950]], SCRUB_DK);
      gopala(gx, 1450, 2.0, lt, { flip: true });
    }
    P.tag('OLD MAN', 300, 700, lt, yOld + 0.3, { bg: SHAWL, size: 66 });
    P.grain(); P.border();
  } });

  // ---- b6: secret meeting in the courtyard ----
  const ySec = Wd('secret', 5) - b6;
  cue(b6 + 0.1, 'heartbeat', { gain: 0.55 });
  add({ id: 'b6-courtyard-ring', at: b6, cam: [540, 980], zoom: 0.05, note: 'night inside the fort courtyard seen from a high angle: dark stone floor, rampart walls at the top edge; one lamp on the ground in the centre with a warm pool of light; five lit faceless chiefs in plain turbans (ochre, slate, rust, olive, mauve) step in from the dark one by one from different directions and sit in a ring around the lamp (SECRET tag)', draw: (lt, d) => {
    nightSky(lt);
    // courtyard floor + walls
    ctx.fillStyle = '#2A2638'; ctx.fillRect(-300, 560, W + 600, H);
    ctx.save(); ctx.translate(0, -lt * 6);
    stones(-300, 420, W + 600, 160, 9, '#4A4258', '#352F44'); crenel(-300, 420, W + 600, '#4A4258', 30, 30);
    ctx.fillStyle = '#332E44'; for (let r = 0; r < 9; r++) { const yy = 640 + r * 100; ctx.fillRect(-300, yy, W + 600, 4); for (let x = (r % 2) * 70; x < W; x += 140) ctx.fillRect(x, yy, 4, 100); }
    ctx.restore();
    const cx = 540, cy = 1040, fl = 0.9 + 0.1 * Math.sin(lt * 8) * Math.sin(lt * 3.7);
    glow(cx, cy, 560 * fl, 'rgba(255,190,100,0.42)');
    // chiefs: arrive one by one, sit in a ring
    const ring = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * TAU + 0.3, t0 = 0.15 + i * 0.42, k = eio(seg(lt, t0, t0 + 0.9)), sit = seg(lt, t0 + 0.8, t0 + 1.2);
      const ex = cx + Math.cos(a) * 340, ey = cy + Math.sin(a) * 230 + 60, ox = cx + Math.cos(a) * 900, oy = cy + Math.sin(a) * 650 + 40;
      ring.push({ x: lerp(ox, ex, k), y: lerp(oy, ey, k), i, sit, vis: lt > t0 });
    }
    ring.filter((c) => c.y < cy).forEach((c) => c.vis && chief(c.x, c.y, 1.05, TURB[c.i], c.sit, lt, c.i));
    // lamp
    ctx.fillStyle = '#8A5A34'; ctx.beginPath(); ctx.ellipse(cx, cy + 10, 34, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = LAMP; ctx.beginPath(); ctx.ellipse(cx + 8, cy - 14, 9, 22 * fl, 0, 0, TAU); ctx.fill();
    glow(cx, cy - 10, 90, 'rgba(255,220,140,0.8)');
    ring.filter((c) => c.y >= cy).forEach((c) => c.vis && chief(c.x, c.y, 1.05, TURB[c.i], c.sit, lt, c.i));
    P.vignette(0.55);
    P.tag('SECRET', 540, 300, lt, ySec, { bg: SHAWL, size: 84 });
    P.grain(); P.border();
  } });

  // ---- b7: pull up and away: the league web ----
  cue(b7 + 0.1, 'swell', { gain: 0.55, dur: 1.6 });
  add({ id: 'b7-league-web', at: b7, cam: [540, 900], zoom: 0.03, note: 'pull up and away: the lamp-lit ring shrinks to a glowing point on a dark blue-violet hill map; from each chief a thin glowing gold line runs out to a small hill fort, then lines link fort to fort into one web (DINDIGUL LEAGUE title)', draw: (lt, d) => {
    const pull = eo(seg(lt, 0, 0.7)), cx = 540, cy = 960;
    nightSky(lt);
    ctx.fillStyle = '#1D2140'; ctx.fillRect(-300, 560, W + 600, H);
    for (let i = 0; i < 9; i++) {
      const hx = rnd(i + 3) * W, hy = 640 + rnd(i + 8) * 760, r = 90 + rnd(i) * 80;
      poly([[hx - r * 1.4, hy + 30], [hx - r * 0.4, hy - r * 0.6], [hx + r * 0.3, hy - r * 0.75], [hx + r * 1.4, hy + 30]], i % 2 ? '#2F2D55' : '#3A3866');
    }
    const forts = [[200, 700], [860, 720], [940, 1150], [600, 1360], [160, 1230]];
    // ring shrinking
    const rs = lerp(1, 0.18, pull);
    glow(cx, cy, 300 * rs + 40, 'rgba(255,190,100,0.5)');
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * TAU + 0.3, x = cx + Math.cos(a) * 300 * rs, y = cy + Math.sin(a) * 190 * rs;
      pts.push([x, y]);
      ctx.fillStyle = TURB[i]; ctx.beginPath(); ctx.arc(x, y, lerp(34, 12, pull), 0, TAU); ctx.fill();
    }
    forts.forEach(([x, y], i) => miniFort(x, y, 0.9 * P.pop(lt, 0.5 + i * 0.12, 0.35), SCRUB));
    ctx.save(); ctx.strokeStyle = TGOLD; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = '#FFC870'; ctx.shadowBlur = 18;
    for (let i = 0; i < 5; i++) { partial([pts[i], [forts[i][0], forts[i][1] - 40]], seg(lt, 0.6 + i * 0.08, 1.1 + i * 0.08)); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const a = forts[i], b = forts[(i + 1) % 5]; partial([[a[0], a[1] - 40], [b[0], b[1] - 40]], seg(lt, 1.1 + i * 0.06, 1.55 + i * 0.06)); ctx.stroke(); }
    ctx.restore();
    const kt = P.pop(lt, 0.3, 0.45);
    if (kt > 0) { P.title('DINDIGUL', 540, 290, 120, G.cream, { sc: kt, a: clamp(kt) }); P.title('LEAGUE', 540, 420, 120, TGOLD, { sc: kt, a: clamp(kt) }); }
    P.grain(); P.border();
  } });
}
