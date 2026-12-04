// v42 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #10 Dindigul, Gopala Nayak of Virupachi. Episode device: THE LATE RIDER
// (a Company messenger on a brown horse with a blank cream folded letter that never arrives in time).
// HOOK: s1 low camera on a dusty hill road at dusk, rose/plum sky, blue-violet Palani hills: the rider gallops TOWARD camera,
// dust burst fills the lower frame at 0.15 s + blood-red flash + shake, HANG?. s2 the old faceless Gopala Nayak (white veshti,
// maroon shawl, staff, white hair knot) from behind on a boulder ridge over the hills, shawl + dust blowing, a giant 73 slides
// up behind him, REBEL. s3 high wide: a long empty winding road over dry plains to a tiny hill fort; the rider a speck far off,
// letter glinting, dusk sun sinking fast; BEFORE THE ORDER?, ILLUSTRATION. Mini card over the dusk road. Line 1 (calm): cream
// poster, 38-district map (1-9 painted, Dindigul an outline with a tiny cream folded letter waiting), AAZHI 38, pulse S -> N,
// EVERY DISTRICT. Line 2: DINDIGUL poster (bare whale-backed rock with a fort wall on its crest above flat town roofs, dry gold
// sky, blue-violet Palani hills) + STOP 10 / 38; a sweep of road dust blows left -> right onto the map zoom.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const VESHTI = '#EDE6D6', VESHTI_DK = '#CFC6B2', SHAWL = '#7A2E2E', SHAWL_DK = '#5E2222', STAFF = '#6B4A2E';
const SKIN = '#6E4C38', HAIR = '#D8D2C6', KNOT = '#F3EFE6';
const HORSE = '#6A4430', HORSE_DK = '#4A2E20', LETTER = '#F1E6CC', COAT = '#3D3448', HAT = '#221C26';
const HILL1 = '#5C5A8C', HILL2 = '#7C79A8', SCRUB = '#A8876A', SCRUB_DK = '#7D6450', STONE = '#A8876A', STONE_DK = '#7D6450';
const DUST = '#D8B88E', DUST_LT = '#EAD3AE', BLOOD = '#8E1E22', PLUM = '#5A3550', ROSE = '#E08A5A';
const ROAD = '#B98F68', ROAD_LT = '#CDA67E';
const DUSK = [PLUM, '#7A3F5C', '#A65467', '#CC6E5E', ROSE, '#EFA868'];
const GOLD = ['#F8E6B0', '#F4D488', '#EDC06A', '#E4AA55'];
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const ROCK = '#8C7C6E', ROCK_LT = '#A69483', ROCK_DK = '#6C5F54';
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d)));

// ---------- local shapes ----------
function dustPuff(x, y, r, col = DUST, a = 0.85) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.arc(x - r * 0.7, y + r * 0.25, r * 0.7, 0, TAU); ctx.arc(x + r * 0.75, y + r * 0.2, r * 0.65, 0, TAU); ctx.fill(); ctx.restore();
}
// boulder-and-scrub band (rounded boulders + dry scrub dots) from y down
function boulders(y, col, dk, seed, n = 9, size = 120, x0 = -200, x1 = W + 200) {
  ctx.fillStyle = col; ctx.fillRect(-300, y + size * 0.4, W + 600, H);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + rnd(i + seed) * 0.6) / n), r = size * (0.6 + 0.7 * rnd(i + seed + 4)), yy = y + rnd(i + seed + 9) * size * 0.3;
    ctx.fillStyle = i % 3 ? col : P.mix(col, dk, 0.4); ctx.beginPath(); ctx.ellipse(x, yy, r * 1.25, r * 0.85, 0, Math.PI, TAU); ctx.lineTo(x + r * 1.25, yy + r); ctx.lineTo(x - r * 1.25, yy + r); ctx.fill();
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(x + r * 0.35, yy + r * 0.1, r * 0.7, r * 0.45, 0, Math.PI * 1.1, TAU); ctx.lineTo(x + r * 1.05, yy + r); ctx.lineTo(x + r * 0.2, yy + r); ctx.fill();
  }
}
// a faceless messenger galloping TOWARD camera on a brown horse, letter at the belt. y = hooves.
function riderFront(x, y, s, lt) {
  const g = lt * 13, bob = -Math.abs(Math.sin(g)) * 18;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // legs (4, alternating)
  ctx.lineCap = 'round';
  [[-58, 0], [58, Math.PI], [-30, Math.PI * 0.5], [30, Math.PI * 1.5]].forEach(([lx, ph], i) => {
    const lift = Math.max(0, Math.sin(g + ph)) * 70, back = i > 1;
    ctx.strokeStyle = back ? HORSE_DK : HORSE; ctx.lineWidth = back ? 26 : 32;
    ctx.beginPath(); ctx.moveTo(lx * 0.8, -230 + bob); ctx.lineTo(lx * 1.1, -110 - lift * 0.6 + bob * 0.5); ctx.lineTo(lx, -lift - (back ? 30 : 0)); ctx.stroke();
    ctx.fillStyle = '#2A1C14'; ctx.beginPath(); ctx.ellipse(lx, -lift - (back ? 30 : 0), 20, 11, 0, 0, TAU); ctx.fill();
  });
  ctx.translate(0, bob);
  // chest / body
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -300, 100, 115, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = HORSE_DK; ctx.beginPath(); ctx.ellipse(-46, -290, 40, 90, 0.1, 0, TAU); ctx.fill();
  // rider body behind the head, leaning forward
  ctx.fillStyle = COAT; ctx.beginPath(); ctx.moveTo(-70, -380); ctx.quadraticCurveTo(-74, -500, -40, -545); ctx.lineTo(40, -545); ctx.quadraticCurveTo(74, -500, 70, -380); ctx.closePath(); ctx.fill();
  // arms to the reins
  ctx.strokeStyle = COAT; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-50, -520); ctx.lineTo(-62, -440); ctx.lineTo(-26, -420); ctx.moveTo(50, -520); ctx.lineTo(62, -440); ctx.lineTo(26, -420); ctx.stroke();
  // the cream folded letter tucked at his belt (blank), corner flapping
  const fl = Math.sin(lt * 22) * 0.35;
  ctx.save(); ctx.translate(78, -400); ctx.rotate(0.25 + fl * 0.3);
  ctx.fillStyle = LETTER; ctx.fillRect(-18, -30, 40, 52); ctx.strokeStyle = '#B9A884'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, -30); ctx.lineTo(2, -6); ctx.lineTo(22, -30); ctx.stroke();
  ctx.restore();
  // faceless head + low hat
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.arc(0, -585, 38, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -610, 66, 16, 0, 0, TAU); ctx.fill(); ctx.fillRect(-36, -650, 72, 40);
  // horse neck + long head coming at camera (no eyes, flat)
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -420, 52, 70, 0, 0, TAU); ctx.fill();
  const hb = Math.sin(g) * 10;
  ctx.fillStyle = P.mix(HORSE, '#8A5C40', 0.5); ctx.beginPath(); ctx.ellipse(0, -360 + hb, 42, 92, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3A2418'; ctx.beginPath(); ctx.ellipse(0, -292 + hb, 34, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = HORSE_DK; ctx.beginPath(); ctx.moveTo(-36, -440 + hb); ctx.lineTo(-30, -486 + hb); ctx.lineTo(-14, -446 + hb); ctx.fill();
  ctx.beginPath(); ctx.moveTo(36, -440 + hb); ctx.lineTo(30, -486 + hb); ctx.lineTo(14, -446 + hb); ctx.fill();
  ctx.fillStyle = '#2A1C14'; ctx.beginPath(); ctx.ellipse(0, -452 + hb, 18, 26, 0, 0, TAU); ctx.fill();   // forelock
  ctx.restore();
}
// tiny side-view rider speck for wide shots (moving right->left = dir -1)
function riderSpeck(x, y, s, lt, dir = 1) {
  const g = lt * 13;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.strokeStyle = HORSE_DK; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const lx = -26 + i * 17, sw = Math.sin(g + i * 1.6) * 12; ctx.beginPath(); ctx.moveTo(lx, -28); ctx.lineTo(lx + sw, 0); ctx.stroke(); }
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -36, 36, 15, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -44); ctx.lineTo(50, -66); ctx.lineTo(58, -58); ctx.lineTo(36, -32); ctx.fill();
  ctx.fillStyle = COAT; ctx.beginPath(); ctx.ellipse(4, -64, 11, 18, 0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.arc(9, -86, 9, 0, TAU); ctx.fill();
  ctx.restore();
}
// the old faceless figure (Gopala Nayak) seen from behind, slightly stooped, turned a little to the right. y = feet, h ~ 330*s
function oldMan(x, y, s, lt, wind = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // staff on the right
  ctx.strokeStyle = STAFF; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(92, -262); ctx.lineTo(104, 0); ctx.stroke();
  // feet + veshti to the ankles
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(-22, -6, 18, 8, 0, 0, TAU); ctx.ellipse(24, -6, 18, 8, 0, 0, TAU); ctx.fill();
  const flap = Math.sin(lt * 5) * 6 * wind;
  ctx.fillStyle = VESHTI; ctx.beginPath(); ctx.moveTo(-42, -168); ctx.lineTo(44, -168); ctx.lineTo(54 - flap, -14); ctx.lineTo(-56 - flap * 1.5, -14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = VESHTI_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(6, -160); ctx.lineTo(2 - flap, -18); ctx.moveTo(-20, -150); ctx.lineTo(-30 - flap, -30); ctx.stroke();
  // stooped torso: lean right, rounded back
  ctx.save(); ctx.translate(0, -165); ctx.rotate(0.16);
  ctx.fillStyle = VESHTI; ctx.beginPath(); ctx.moveTo(-42, 0); ctx.quadraticCurveTo(-52, -70, -38, -110); ctx.quadraticCurveTo(0, -132, 40, -108); ctx.quadraticCurveTo(50, -60, 44, 0); ctx.closePath(); ctx.fill();
  // right arm down to the staff
  ctx.strokeStyle = SKIN; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(40, -100); ctx.lineTo(70, -40); ctx.lineTo(86, -70); ctx.stroke();
  // maroon shawl across the back from the left shoulder, its loose end blowing left in the wind
  ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-44, -112); ctx.lineTo(-10, -124); ctx.lineTo(44, -10); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SHAWL_DK; ctx.beginPath(); ctx.moveTo(-40, -110); ctx.lineTo(-20, -116); ctx.lineTo(-30, -20); ctx.lineTo(-46, -30); ctx.closePath(); ctx.fill();
  const w1 = Math.sin(lt * 6.5) * 18 * wind, w2 = Math.sin(lt * 8 + 1) * 24 * wind;
  ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-40, -112); ctx.quadraticCurveTo(-90, -130 + w1, -125 * wind - 10, -96 + w2);
  ctx.lineTo(-112 * wind - 14, -84 + w2 * 0.8); ctx.quadraticCurveTo(-80, -92 + w1 * 0.5, -44, -78); ctx.closePath(); ctx.fill();
  // head from behind, forward and low: skin, white hair, knot at the back
  ctx.fillStyle = SKIN; ctx.fillRect(2, -126, 24, 16); ctx.beginPath(); ctx.arc(14, -146, 33, 0, TAU); ctx.fill();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(14, -148, 32, Math.PI * 0.85, Math.PI * 2.15); ctx.quadraticCurveTo(30, -122, 14, -122); ctx.quadraticCurveTo(-2, -122, -15, -136); ctx.fill();
  ctx.fillStyle = KNOT; ctx.strokeStyle = VESHTI_DK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(12, -126, 12, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// rough-stone hill fort, tiny (x centre, y ground)
function hillFort(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = HILL1; ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(-60, -110, 0, -120); ctx.quadraticCurveTo(70, -110, 170, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = STONE; ctx.fillRect(-60, -170, 120, 56);
  for (let i = 0; i < 6; i++) ctx.fillRect(-60 + i * 22, -184, 12, 16);
  ctx.fillRect(-90, -140, 34, 30); ctx.fillRect(56, -146, 34, 36);
  ctx.fillStyle = STONE_DK; ctx.fillRect(-60, -146, 120, 5); ctx.fillRect(-60, -128, 120, 5);
  ctx.beginPath(); ctx.arc(0, -126, 14, Math.PI, TAU); ctx.lineTo(14, -114); ctx.lineTo(-14, -114); ctx.fill();
  ctx.restore();
}

// ---------- s1 scene: the low dusty hill road at dusk (also used under the mini card) ----------
const HZ = 1010, VX = 540;
function duskRoad(lt, speed = 1) {
  P.bg(lt, { bands: DUSK, sun: [300, 860, 150], sunCol: '#F8C58A', horizon: HZ });
  P.hills(820, HILL2, 3, 90); P.hills(900, HILL1, 6, 70);
  ctx.fillStyle = SCRUB; ctx.fillRect(-300, HZ, W + 600, H);
  // ground bands streaming toward the camera (low camera, dolly)
  for (let b = 0; b < 8; b++) {
    const u = (b / 8 + lt * 0.5 * speed) % 1, yy = lerp(HZ, H + 100, u * u);
    ctx.fillStyle = SCRUB_DK; ctx.globalAlpha = 0.35; ctx.fillRect(-300, yy, W + 600, 6 + 40 * u * u); ctx.globalAlpha = 1;
  }
  // the road
  ctx.fillStyle = ROAD; ctx.beginPath(); ctx.moveTo(VX - 30, HZ); ctx.lineTo(VX + 30, HZ); ctx.lineTo(W + 360, H + 100); ctx.lineTo(-360, H + 100); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = ROAD_LT;
  for (let i = 0; i < 26; i++) { const u = (rnd(i + 2) + lt * 0.6 * speed) % 1, uu = u * u, yy = lerp(HZ, H + 100, uu), xx = VX + (rnd(i + 7) - 0.5) * lerp(60, 1600, uu); ctx.beginPath(); ctx.ellipse(xx, yy, 8 + 90 * uu, 2 + 12 * uu, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  // roadside boulders + scrub sliding outward past the camera
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, u = (rnd(i + 30) + lt * 0.45 * speed) % 1, uu = u * u, yy = lerp(HZ + 10, H + 300, uu);
    const xx = VX + side * lerp(90, 1300, uu) * (0.9 + 0.3 * rnd(i)), r = lerp(8, 220, uu);
    ctx.fillStyle = i % 3 ? STONE_DK : '#6E5846'; ctx.beginPath(); ctx.ellipse(xx, yy, r * 1.2, r * 0.8, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#6F6A3E'; ctx.beginPath(); ctx.arc(xx - side * r * 1.4, yy - r * 0.1, r * 0.45, Math.PI, TAU); ctx.fill();
  }
}

export function buildA(add, cue) {
  const t = {
    hang: Wd('hang', 0), y73: Wd('73', 0), rebel: Wd('rebel', 0), before: Wd('before', 0), order: Wd('order', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), dind: Wd('dindigul', 2),
  };
  const a2 = t.y73 - 0.1, a3 = t.before - 0.1;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.dind + 0.2;

  // A1 · 0.0 HOOK: the rider gallops toward a low camera on the dusk road; dust burst + blood-red flash at 0.15 s
  const HIT = 0.15;
  add({ id: 'a1-rider', at: 0, cam: [540, 1100], zoom: 0.1, note: 'low camera on a dusty hill road at dusk (rose/plum sky, blue-violet Palani hills): the Company rider gallops toward camera, dust burst fills the lower frame at 0.15 s + blood-red flash + shake, HANG?', draw: (lt) => {
    const u = lt - HIT;
    const [sx, sy] = P.shk(lt, HIT, 34, 0.55);
    ctx.save(); ctx.translate(sx, sy);
    duskRoad(lt, 1.4);
    // dust trail behind him (already rolling at frame 0)
    const k = eio(clamp(lt / 0.62)), rs = lerp(0.95, 1.6, k), ry = lerp(1200, 1640, k);
    for (let i = 0; i < 12; i++) { const ph = (rnd(i + 3) + lt * 1.2) % 1; dustPuff(VX + (rnd(i + 8) - 0.5) * 300 * rs, ry - 120 * rs - ph * 260 * rs, (30 + 60 * ph) * rs, i % 2 ? DUST : DUST_LT, 0.75 * (1 - ph)); }
    riderFront(VX + Math.sin(lt * 3) * 14, ry, rs, lt);
    // the dust burst at the hit: big puffs rolling across the lower frame
    if (u > 0) {
      for (let i = 0; i < 22; i++) {
        const a = Math.PI * (1.05 + 0.9 * rnd(i + 40)), sp = 300 + 700 * rnd(i + 44), e = eo(clamp(u / 0.5));
        const px = VX + Math.cos(a) * sp * e * 1.3, py = 1500 + Math.sin(a) * sp * e * 0.35 + 120 * rnd(i + 2), r = (70 + 110 * rnd(i + 48)) * (0.4 + e);
        dustPuff(px, py, r, i % 3 ? DUST : DUST_LT, 0.9 * (1 - clamp((u - 0.25) / 0.6)));
      }
    }
    P.burst(VX, 1420, lt, HIT, { col: BLOOD, r: 640, n: 16 });
    P.burst(VX, 1420, lt, HIT + 0.04, { col: DUST_LT, r: 360, n: 12 });
    P.tag('HANG?', 540, 255, lt, t.hang, { size: 130, bg: BLOOD, fg: G.cream, rot: -0.05 });
    ctx.restore();
    P.flash(0.6 * (u < 0 ? 0 : 1 - clamp(u / 0.28)), BLOOD);
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0.02, 'drum', { gain: 0.8 });

  // A2 · the old figure from behind on a boulder ridge over the hills; a giant 73 slides up behind him; REBEL
  add({ id: 'a2-old-73', at: a2, cam: [480, 1000], zoom: 0.07, note: 'old faceless Gopala Nayak from behind (white veshti, maroon shawl blowing, staff, white hair knot) on a boulder ridge over layered blue-violet hills at dusk, dust blowing; giant 73 slides up behind him, REBEL', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [820, 900, 130], sunCol: '#F8C58A', horizon: 1000 });
    const px = -lt * 18;
    ctx.save(); ctx.translate(px * 0.3, 0); P.hills(760, HILL2, 11, 90); ctx.restore();
    // giant 73 rising behind him (between the far and near hills)
    const k = P.pop(lt, 0.05, 0.5), ry = lerp(1500, 830, eob(clamp((lt - 0.05) / 0.5)));
    if (k > 0) P.title('73', 600, ry, 760, '#F3C27A', { shadow: SHAWL, track: -10 });
    ctx.save(); ctx.translate(px * 0.6, 0); P.hills(960, HILL1, 14, 80); ctx.restore();
    ctx.save(); ctx.translate(px, 0); boulders(1240, SCRUB, SCRUB_DK, 21, 7, 150); ctx.restore();
    oldMan(420 + px * 0.9, 1250, 1.55, lt, 1);
    // dust grains blowing right -> left
    for (let i = 0; i < 26; i++) { const ph = (rnd(i + 60) + lt * (0.6 + 0.5 * rnd(i))) % 1; dustPuff(lerp(W + 100, -100, ph), 700 + rnd(i + 61) * 700 + Math.sin(ph * 6 + i) * 30, 6 + rnd(i + 62) * 14, DUST_LT, 0.6); }
    P.tag('REBEL', 790, 1360, lt, t.rebel - a2, { size: 96, bg: SHAWL, rot: 0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.8 });

  // A3 · high wide: a long empty winding road to a tiny hill fort; the rider a speck far off; dusk sun sinking fast
  const ROADPTS = (u) => [lerp(540, 690, u) + Math.sin(u * 7.5 + 0.4) * 240 * (1 - u) ** 1.2, lerp(1950, 790, Math.pow(u, 0.7))];
  const wideRoad = (lt, d, drift = 1) => {
    const sunY = lerp(560, 760, eio(clamp(lt / Math.max(1, d)))) ;
    P.bg(lt, { bands: DUSK, sun: [330, sunY, 120], sunCol: '#FAD08C', horizon: 820 });
    const px = -lt * 14 * drift;
    ctx.save(); ctx.translate(px * 0.3, 0); P.hills(700, HILL2, 31, 70); ctx.restore();
    // sun hides behind the near hill band
    ctx.save(); ctx.translate(px * 0.5, 0); P.hills(760, HILL1, 33, 50); ctx.restore();
    // dry plain bands
    const PLAIN = ['#B88E66', '#C29870', '#C9A077', '#B98F68'];
    PLAIN.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, 800 + i * 70 * (1 + i * 0.6), W + 600, H); });
    ctx.save(); ctx.translate(px, 0);
    // scattered boulders + scrub in perspective
    for (let i = 0; i < 40; i++) { const u = rnd(i + 70), y = lerp(830, 1700, u * u), r = lerp(4, 46, u * u); const x = rnd(i + 71) * (W + 300) - 150; ctx.fillStyle = i % 3 ? SCRUB_DK : '#6F6A3E'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.7, 0, Math.PI, TAU); ctx.fill(); }
    // the winding road, wide near the camera, a thread by the fort
    ctx.fillStyle = ROAD_LT; ctx.beginPath();
    const N = 60;
    for (let i = 0; i <= N; i++) { const u = i / N, [x, y] = ROADPTS(u), w = lerp(150, 4, Math.pow(u, 0.5)); i ? ctx.lineTo(x - w, y) : ctx.moveTo(x - w, y); }
    for (let i = N; i >= 0; i--) { const u = i / N, [x, y] = ROADPTS(u), w = lerp(150, 4, Math.pow(u, 0.5)); ctx.lineTo(x + w, y); }
    ctx.closePath(); ctx.fill();
    hillFort(705, 800, 0.55);
    ctx.restore();
    return px;
  };
  add({ id: 'a3-long-road', at: a3, cam: [600, 820], zoom: 0.05, note: 'high wide dusk view: a long empty winding road across dry boulder plains to a tiny rough-stone hill fort far away; the rider a tiny speck far off with a glinting cream letter, sun sinking fast; BEFORE THE ORDER?, ILLUSTRATION', draw: (lt, d) => {
    const px = wideRoad(lt, d);
    // the rider: a speck far out on the road, dust thread behind
    const ru = lerp(0.6, 0.64, lt / d), [rx, ry] = ROADPTS(ru);
    ctx.save(); ctx.translate(px, 0);
    for (let i = 0; i < 8; i++) { const [dx, dy] = ROADPTS(ru - 0.012 * (i + 1)); dustPuff(dx + Math.sin(lt * 4 + i) * 3, dy - 8 - i * 1.5, 6 + i * 2.2, DUST_LT, 0.55 * (1 - i / 9)); }
    riderSpeck(rx, ry, 0.38, lt, 1);
    const gl = 0.5 + 0.5 * Math.sin(lt * 9);
    ctx.fillStyle = LETTER; ctx.fillRect(rx + 1, ry - 26, 7, 6);
    ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * gl; ctx.translate(rx + 4, ry - 24); ctx.rotate(lt * 2); ctx.fillStyle = '#FFF4D6';
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = i % 2 ? 3 : 14 + 6 * gl; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
    const ok = P.pop(lt, t.order - a3 - 0.05, 0.4);
    P.title('BEFORE THE', 540, 270, 104, G.cream, { a: clamp(lt / 0.2), shadow: PLUM, track: 6 });
    if (ok > 0) P.title('ORDER?', 540, 420, 190, '#F6D27C', { sc: ok, shadow: BLOOD, rot: -0.03, track: 6 });
    P.tag('ILLUSTRATION', 820, 1420, lt, 0.12, { size: 34, bg: PLUM, rot: 0.02 });
    P.vignette(0.35); P.grain(); P.border();
  } });
  cue(a3, 'swell', { gain: 0.6, dur: 1.4 });

  // A3b · mini series card over the dusk road (the road keeps rolling under it)
  add({ id: 'a3b-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'drawMini series card (Dindigul 10 / 38) over the long dusk road', draw: (lt, d) => {
    wideRoad(lt + (aMini - a3), (aMini - a3) + d, 1);
    P.flash(0.35, '#1A1020');
    // card starts 0.25 s into its own clock so the paint completes (10 / 38) inside this short slot
    drawMini(ctx, TNS.TN, { ep: 10, lt: lt + 0.25, d: d + 0.35, w: 660, h: 840, y: 820 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-9 painted, Dindigul outline + cream letter), pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-9 painted, Dindigul outline with a tiny cream folded letter waiting), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 9 glow, EVERY DISTRICT, blue-violet hill band along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 900, 480], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // low blue-violet hill band sliding up along the foot
    const hy = sl(lt, 0.2, 1.0, 260);
    ctx.save(); ctx.translate(-lt * 10, hy); P.hills(1440, HILL2, 41, 40); P.hills(1490, HILL1, 43, 30); ctx.restore();
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: SHAWL };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 400 + (1 - rise) * 60, w: 860, h: 930 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = HILL1; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Dindigul (10): still an outline, a maroon dashed edge flowing (next stop)
    const s10 = clamp((lt - ev - 1.4) / 0.4);
    if (s10 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s10;
      ctx.strokeStyle = SHAWL; ctx.lineWidth = 6 / v.s; ctx.setLineDash([8 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 20 / v.s; ctx.stroke(TN.d[10].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a tiny cream folded letter waits (bobbing, corner lifting) on Dindigul
    const [gx, gy] = labelXY(TN, v, 10), ga = clamp((lt - 0.9) / 0.4);
    if (ga > 0) {
      const s = eob(ga), by = gy - 30 - Math.abs(Math.sin(lt * 2.2)) * 8;
      ctx.save(); ctx.translate(gx, by); ctx.scale(s, s); ctx.rotate(-0.08 + Math.sin(lt * 1.7) * 0.05);
      ctx.fillStyle = 'rgba(28,26,34,0.35)'; ctx.fillRect(-26, -16, 56, 38);
      ctx.fillStyle = LETTER; ctx.fillRect(-30, -20, 56, 38); ctx.strokeStyle = '#8A7A5A'; ctx.lineWidth = 2.5; ctx.strokeRect(-30, -20, 56, 38);
      ctx.beginPath(); ctx.moveTo(-30, -20); ctx.lineTo(-2, 4); ctx.lineTo(26, -20); ctx.stroke();
      ctx.restore();
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, PLUM, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1390, lt, ev, { size: 52, bg: SHAWL, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: DINDIGUL poster (bare whale-backed rock + crest fort wall over flat roofs) + STOP 10 / 38; road dust sweeps onto the zoom
  const dindigulPoster = (lt) => {
    P.bg(lt, { bands: GOLD, sun: [850, 470, 120], sunCol: '#FFF6DA', horizon: 960 });
    // Palani hills on the horizon (left), low blue-violet
    const gy = sl(lt, 0, 0.7, 100);
    ctx.save(); ctx.translate(-lt * 8, gy); P.hills(880, HILL2, 51, 60); P.hills(930, HILL1, 53, 40); ctx.restore();
    // the huge bare whale-backed rock rising from the right-centre
    const ry = sl(lt, 0.05, 0.6, 160), rx = lt * 6;
    const rockTop = (x) => 1010 - 470 * Math.pow(Math.max(0, Math.sin(clamp((x - 90) / 900) * Math.PI)), 0.55) - 60 * clamp((x - 300) / 500) * clamp((900 - x) / 300);
    ctx.save(); ctx.translate(rx, ry);
    ctx.fillStyle = ROCK; ctx.beginPath(); ctx.moveTo(60, 1060);
    for (let x = 60; x <= 1020; x += 15) ctx.lineTo(x, rockTop(x));
    ctx.lineTo(1020, 1060); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = ROCK_LT; ctx.beginPath(); ctx.ellipse(420, 720, 300, 150, -0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = ROCK_DK; for (let i = 0; i < 7; i++) { const x = 560 + i * 60; ctx.beginPath(); ctx.moveTo(x, rockTop(x) + 30); ctx.quadraticCurveTo(x + 30, 860, x + 10, 1060); ctx.lineTo(x - 8, 1060); ctx.quadraticCurveTo(x + 8, 860, x - 10, rockTop(x) + 40); ctx.fill(); }
    ctx.restore();
    // fort wall following the crest, crenellated, with a small bastion
    const wx0 = 330, wx1 = 860;
    ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(wx0, rockTop(wx0) + 6);
    for (let x = wx0; x <= wx1; x += 10) ctx.lineTo(x, rockTop(x) - 46);
    for (let x = wx1; x >= wx0; x -= 10) ctx.lineTo(x, rockTop(x) + 8);
    ctx.closePath(); ctx.fill();
    for (let x = wx0; x <= wx1; x += 26) ctx.fillRect(x, rockTop(x) - 62, 13, 18);
    ctx.fillStyle = STONE_DK; for (let x = wx0; x <= wx1; x += 10) ctx.fillRect(x, rockTop(x) - 24, 10, 4);
    const bx = 600, by = rockTop(bx); ctx.fillStyle = STONE; ctx.fillRect(bx - 40, by - 100, 80, 104);
    for (let i = 0; i < 4; i++) ctx.fillRect(bx - 40 + i * 22, by - 116, 13, 18);
    ctx.fillStyle = STONE_DK; ctx.fillRect(bx - 40, by - 70, 80, 5); ctx.fillRect(bx - 40, by - 44, 80, 5);
    ctx.restore();
    // flat town roofs in front
    const ty = sl(lt, 0.12, 0.6, 220), tx = -lt * 16;
    const ROOFS = ['#E6CDA2', '#D9AE78', '#C98F5E', '#EBD9B6', '#D4A06C'];
    const rowR = (y, h, wmin, seed, x0) => {
      for (let x = x0, i = 0; x < W + 300; i++) {
        const w = wmin * (0.8 + 0.8 * rnd(i + seed)), hh = h * (0.7 + 0.6 * rnd(i + seed + 3));
        ctx.fillStyle = ROOFS[(i + seed) % ROOFS.length]; ctx.fillRect(x, y - hh, w + 1, hh + 300);
        ctx.fillStyle = 'rgba(80,50,30,0.35)'; ctx.fillRect(x, y - hh, w + 1, 8);
        ctx.fillStyle = '#6E4A34'; if (w > 80) { ctx.fillRect(x + w * 0.25, y - hh * 0.6, 18, 26); ctx.fillRect(x + w * 0.62, y - hh * 0.6, 18, 26); }
        x += w;
      }
    };
    ctx.save(); ctx.translate(tx, ty);
    rowR(1110, 120, 110, 3, -260); rowR(1250, 150, 150, 7, -300); rowR(1420, 190, 200, 11, -340);
    ctx.restore();
    const k = P.pop(lt, 0.15, 0.45);
    if (k > 0) P.title('DINDIGUL', 540, 290, 170, G.cream, { sc: k, track: 8, shadow: '#7A4E22' });
  };
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'DINDIGUL poster (huge bare whale-backed rock with a crenellated fort wall on its crest above flat town roofs, dry gold sky, blue-violet Palani hills on the horizon), DINDIGUL title, STOP 10/38 ticket; a sweep of road dust blows left->right onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      dindigulPoster(pt);
      ctx.save(); ctx.translate(540, 1260); ctx.scale(1.4, 1.4); P.ticket(0, 0, pt, t.stop - a5 + 0.1, 10); ctx.restore();
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 10, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.55)); if (p >= 1) return;
    // the poster survives right of a ragged dust front blowing left -> right
    const X = lerp(-350, W + 450, p), fx = (y) => X + Math.sin(y * 0.006 + z * 8) * 70 + Math.sin(y * 0.021) * 30;
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx(-200), -200);
    for (let y = -200; y <= H + 200; y += 40) ctx.lineTo(fx(y), y);
    ctx.lineTo(W + 600, H + 200); ctx.lineTo(W + 600, -200); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    // billowing dust puffs riding the front, trailing thin streaks behind it
    for (let i = 0; i < 26; i++) {
      const y = -100 + i * 80 + rnd(i + 90) * 40, x = fx(y) - rnd(i + 91) * 160, r = 70 + 90 * rnd(i + 92);
      dustPuff(x, y, r, i % 3 ? DUST : DUST_LT, 0.92);
    }
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - p); ctx.fillStyle = DUST_LT;
    for (let i = 0; i < 18; i++) { const y = rnd(i + 95) * H, l = 200 + 300 * rnd(i + 96); ctx.fillRect(fx(y) - 120 - l, y, l, 6 + 6 * rnd(i)); }
    ctx.restore();
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.4, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.7 }); cue(t.dind + 1.0, 'sparkle', { gain: 0.6 });
}
