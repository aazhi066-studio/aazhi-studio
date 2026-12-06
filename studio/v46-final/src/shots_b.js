// Part B: lines 2-6 (L(2) .. L(7)).  AAZHI 38 #14 Nagapattinam, the Chudamani Vihara and the brick tower.
// b1 saffron-gold sea: a big Srivijayan ship (long upswept teak hull, outrigger, two slanted rectangular ochre woven tanja
//    sails, no emblem) glides in from the left toward the palm-lined port (c. 1006, FROM SUMATRA).
// b2 shore at golden hour: the faceless indigo king (gold sash, plain gold band crown) stands small on the sand, head tilted
//    up at an empty sandy rise; a faint dashed outline of a plain shrine hall draws itself upward on the rise (A SHRINE, swell).
// b3 low wide: a tall crimson-and-gold Chola palace gateway, tiny faceless guard silhouettes on the wall, the indigo king
//    small before the closed doors, waiting; slow tilt up (CHOLA LAND, thud).
// b4 faceless Rajaraja in crimson from behind on a palace terrace, his arm slowly opens toward a wide green paddy village
//    below (tank, huts, palms) (RAJARAJA CHOLA title).
// b5 the village: ox carts of rice sacks roll along a raised bund through the paddies toward the port where the shrine
//    rises in pale brick behind scaffold poles (A WHOLE VILLAGE, soft drum).
// b6 dark warm workshop close: a hammer taps a thick copper plate on an anvil, sparks; then the stacked plates swing on
//    one big plain copper ring and glint; grooves are soft blurred lines (COPPER PLATES, chisel then soft bell).
// b7 time-lapse over the shore: suns arc, skies flicker, palms grow, the shrine outline fades and the BRICK TOWER rises whole
//    on its rise (THE TOWER); a European square-rigger passes far out; slow push while a faint dashed line links the tower
//    back to a ghost shrine outline (MANY LINK IT, swell).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const BRICK = '#A4472E', BRICK_DK = '#7A3322', MORTAR = '#D9B79A';
const INDIGO = '#3B3F8C', INDIGO_DK = '#2A2D66', GOLD = '#D9A94A', SKIN = '#6B3A24';
const RAJA = '#9E2B2B', RAJA_DK = '#6E1C1C';
const SAIL = '#C9A15A', SAIL_DK = '#9E7A3C', TEAK = '#4A2E1C', TEAK_DK = '#2E1C10';
const COPPER = '#C0703A', COPPER_HI = '#E8A066', COPPER_DK = '#8A4A22';
const SAND = '#E6C48E', SAND_DK = '#C9A26A';
const PADDY = '#7FA64A', PADDY_DK = '#5E8738', PADDY_LT = '#A3C063', WATER = '#5E9AA6';
const SAFF = ['#F8DF98', '#F4C96C', '#EFB04E', '#E99A40'];
const SAFF_SEA = ['#3E8C8A', '#2F7472', '#225C5C'];
const NIGHT_B = ['#1A2A3A', '#24364A', '#33465A', '#3F5266'];
const LATE = ['#E9D3A0', '#E6B97A', '#DE9A5E', '#D9733A'];

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
const bandsMix = (a, b, k) => a.map((c, i) => P.mix(c, b[i], k));
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// sandy rise: low flat mound, y = top of the mound
function rise(x, y, w, col = SAND, dk = SAND_DK) {
  ctx.beginPath(); ctx.moveTo(x - w, H + 300); ctx.lineTo(x - w, y + 160);
  ctx.quadraticCurveTo(x - w * 0.55, y + 10, x - w * 0.25, y); ctx.lineTo(x + w * 0.25, y); ctx.quadraticCurveTo(x + w * 0.55, y + 10, x + w, y + 160);
  ctx.lineTo(x + w, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = dk; for (let i = 0; i < 10; i++) ctx.fillRect(x - w * 0.6 + rnd(i + 31) * w * 1.2, y + 50 + rnd(i + 7) * 200, 50, 5);
}

// ---------- local shapes ----------
// THE TOWER: tall tapering square brick tower, three stepped storeys, flat top, dark window slits. y = base, height ~1000*s.
function tower(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = [[150, 0, 380], [124, -380, 330], [98, -710, 290]]; // half width, base y, height
  st.forEach(([hw, by, h], i) => {
    const tw = hw - 16; // taper
    poly([[-hw, by], [hw, by], [tw, by - h], [-tw, by - h]], BRICK);
    // shaded right face
    ctx.save(); ctx.globalAlpha = 0.28; poly([[hw * 0.35, by], [hw, by], [tw, by - h], [tw * 0.35, by - h]], BRICK_DK); ctx.restore();
    // brick courses + mortar
    ctx.save(); ctx.beginPath(); ctx.moveTo(-hw, by); ctx.lineTo(hw, by); ctx.lineTo(tw, by - h); ctx.lineTo(-tw, by - h); ctx.closePath(); ctx.clip();
    for (let yy = by - 14, r = 0; yy > by - h; yy -= 14, r++) {
      ctx.fillStyle = MORTAR; ctx.globalAlpha = 0.45; ctx.fillRect(-hw, yy, hw * 2, 2);
      if (r % 5 === 2) { ctx.globalAlpha = 0.5; ctx.fillStyle = BRICK_DK; ctx.fillRect(-hw, yy - 12, hw * 2, 10); }
      ctx.globalAlpha = 0.3; ctx.fillStyle = MORTAR;
      for (let xx = -hw + (r % 2) * 22; xx < hw; xx += 44) ctx.fillRect(xx, yy - 12, 2, 12);
    }
    ctx.globalAlpha = 1; ctx.restore();
    // ledge
    ctx.fillStyle = BRICK_DK; ctx.fillRect(-tw - 12, by - h - 14, (tw + 12) * 2, 18);
    // window slits
    ctx.fillStyle = '#2A140C';
    const sy = by - h * 0.55; ctx.fillRect(-12, sy - 50, 24, 80);
    if (i < 2) { ctx.fillRect(-hw * 0.6 - 8, sy - 30, 16, 56); ctx.fillRect(hw * 0.6 - 8, sy - 30, 16, 56); }
  });
  // plain flat top course
  ctx.fillStyle = BRICK; ctx.fillRect(-90, -1000 - 24, 180, 24); ctx.fillStyle = BRICK_DK; ctx.fillRect(-90, -1000 - 4, 180, 6);
  ctx.restore();
}
// THE SRIVIJAYAN SHIP: long teak hull with upswept prow and stern, outrigger, two slanted rectangular woven sails. y = waterline.
function sriShip(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.6) * 8); ctx.rotate(Math.sin(lt * 1.2) * 0.02); ctx.scale(s, s);
  // outrigger
  ctx.strokeStyle = TEAK_DK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-160, -50); ctx.lineTo(-200, 20); ctx.moveTo(140, -50); ctx.lineTo(180, 20); ctx.stroke();
  ctx.fillStyle = TEAK_DK; ctx.beginPath(); ctx.roundRect(-260, 14, 520, 18, 9); ctx.fill();
  // hull
  ctx.beginPath(); ctx.moveTo(-360, -150); ctx.quadraticCurveTo(-300, -40, -200, -10); ctx.lineTo(220, -10); ctx.quadraticCurveTo(320, -40, 380, -170);
  ctx.lineTo(340, -160); ctx.quadraticCurveTo(290, -80, 220, -70); ctx.lineTo(-200, -70); ctx.quadraticCurveTo(-290, -80, -320, -140); ctx.closePath();
  ctx.fillStyle = TEAK; ctx.fill();
  ctx.fillStyle = '#6B4428'; ctx.fillRect(-200, -62, 420, 10); ctx.fillStyle = TEAK_DK; ctx.fillRect(-200, -30, 420, 8);
  // two masts + slanted rectangular sails
  for (const [mx, top, w, h, sk] of [[-90, -560, 230, 390, 0.16], [120, -500, 200, 330, 0.16]]) {
    ctx.fillStyle = TEAK_DK; ctx.save(); ctx.translate(mx, -70); ctx.rotate(0.06); ctx.fillRect(-5, top + 70, 10, -top - 60); ctx.restore();
    ctx.save(); ctx.translate(mx, top + h / 2); ctx.rotate(sk + Math.sin(lt * 1.4 + mx) * 0.015);
    const sw = Math.sin(lt * 1.8 + mx) * 6;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.quadraticCurveTo(w / 2 + 14 + sw, 0, w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.quadraticCurveTo(-w / 2 + 10 + sw, 0, -w / 2, -h / 2); ctx.closePath();
    ctx.fillStyle = SAIL; ctx.fill(); ctx.save(); ctx.clip();
    ctx.globalAlpha = 0.35; ctx.strokeStyle = SAIL_DK; ctx.lineWidth = 4;
    for (let k = -w; k < w; k += 22) { ctx.beginPath(); ctx.moveTo(k, -h / 2); ctx.lineTo(k + h * 0.5, h / 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k + h * 0.5, -h / 2); ctx.lineTo(k, h / 2); ctx.stroke(); }
    ctx.globalAlpha = 0.6; ctx.fillStyle = SAIL_DK; for (let q = -h / 2 + 60; q < h / 2; q += 80) ctx.fillRect(-w, q, w * 2, 6);
    ctx.restore();
    ctx.fillStyle = TEAK_DK; ctx.fillRect(-w / 2 - 14, -h / 2 - 8, w + 28, 12); ctx.fillRect(-w / 2 - 14, h / 2 - 4, w + 28, 12);
    ctx.restore();
  }
  ctx.restore();
}
// distant European square-rigger silhouette (no flags). y = waterline.
function squareRigger(x, y, s, lt, col = '#4A4A52') {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.5) * 3); ctx.scale(s, s); ctx.fillStyle = col;
  poly([[-120, -40], [130, -46], [100, 0], [-100, 0]], col);
  for (const mx of [-60, 10, 80]) {
    ctx.fillRect(mx - 3, -230, 6, 190);
    ctx.globalAlpha = 0.85; ctx.fillStyle = '#EDE4D0';
    ctx.fillRect(mx - 34, -210, 68, 44); ctx.fillRect(mx - 30, -160, 60, 40); ctx.fillRect(mx - 24, -114, 48, 34);
    ctx.globalAlpha = 1; ctx.fillStyle = col;
  }
  ctx.restore();
}
// faceless standing royal figure: long flat robe, plain gold band crown. y = feet, height ~360*s.
// o.arm = angle of the right arm from straight down (0) to out (1.4); o.look = head tilt up; o.back = seen from behind.
function royal(x, y, s, o = {}) {
  const col = o.col || INDIGO, dk = o.dk || INDIGO_DK, arm = o.arm ?? 0.15, look = o.look ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  poly([[-58, 0], [58, 0], [44, -230], [-44, -230]], col);
  ctx.save(); ctx.globalAlpha = 0.35; poly([[14, 0], [58, 0], [44, -230], [10, -230]], dk); ctx.restore();
  // shoulders / upper body
  poly([[-46, -228], [46, -228], [52, -290], [-52, -290]], o.back ? col : SKIN);
  if (o.sash) { ctx.strokeStyle = o.sash; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-44, -290); ctx.lineTo(46, -190); ctx.stroke(); }
  ctx.fillStyle = GOLD; ctx.fillRect(-58, -18, 116, 10);
  // left arm hanging
  ctx.strokeStyle = SKIN; ctx.lineCap = 'round'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(-50, -280); ctx.lineTo(-62, -170); ctx.stroke();
  // right arm
  ctx.beginPath(); ctx.moveTo(50, -280); ctx.lineTo(50 + Math.sin(arm) * 120, -280 + Math.cos(arm) * 110); ctx.stroke();
  // head (faceless) + gold band crown
  ctx.save(); ctx.translate(0, -300); ctx.rotate(-look);
  disc(0, -30, 34, SKIN); ctx.fillStyle = '#2A1810'; if (o.back) { ctx.beginPath(); ctx.arc(0, -30, 34, Math.PI * 0.05, Math.PI * 0.95); ctx.fill(); }
  ctx.fillStyle = GOLD; ctx.fillRect(-36, -66, 72, 20);
  ctx.restore();
  ctx.restore();
}
// plain shrine hall outline (no dome, no symbol): platform, pillared hall, two flat roof tiers. y = base. p = draw progress.
function shrinePath(s) {
  const P2 = [];
  P2.push([[-260, 0], [260, 0], [260, -50], [-260, -50], [-260, 0]]);
  P2.push([[-220, -50], [-220, -230], [220, -230], [220, -50]]);
  for (let i = -3; i <= 3; i++) P2.push([[i * 60, -60], [i * 60, -220]]);
  P2.push([[-250, -230], [-180, -310], [180, -310], [250, -230]]);
  P2.push([[-150, -310], [-150, -380], [150, -380], [150, -310]]);
  P2.push([[-170, -380], [-110, -430], [110, -430], [170, -380]]);
  return P2.map((pl) => pl.map(([a, b]) => [a * s, b * s]));
}
function dashedShrine(x, y, s, p, col = '#FFF4D8', a = 1, w = 8) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= clamp(a);
  ctx.beginPath(); ctx.rect(-400 * s, 20, 800 * s, -(470 * s + 20) * clamp(p)); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([w * 2.4, w * 1.6]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pl of shrinePath(s)) { ctx.beginPath(); pl.forEach(([a2, b], i) => (i ? ctx.lineTo(a2, b) : ctx.moveTo(a2, b))); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
}
// solid pale brick shrine hall, built up to p, with scaffold poles
function buildingShrine(x, y, s, p, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, 10, 600, -470 * clamp(p) - 10); ctx.clip();
  const pale = '#D79A72', paleDk = '#B97A55';
  ctx.fillStyle = pale; ctx.fillRect(-260, -50, 520, 50); ctx.fillRect(-220, -230, 440, 180);
  ctx.fillStyle = paleDk; for (let i = -3; i <= 3; i++) ctx.fillRect(i * 60 - 8, -220, 16, 160);
  poly([[-250, -230], [-180, -310], [180, -310], [250, -230]], paleDk); ctx.fillStyle = pale; ctx.fillRect(-150, -380, 300, 70);
  poly([[-170, -380], [-110, -430], [110, -430], [170, -380]], paleDk);
  ctx.restore();
  // scaffold
  ctx.strokeStyle = '#6B4A2C'; ctx.lineWidth = 7;
  const top = -470 * clamp(p) - 40;
  for (const sx of [-280, -120, 120, 280]) { ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, top); ctx.stroke(); }
  for (let yy = -80; yy > top; yy -= 110) { ctx.beginPath(); ctx.moveTo(-290, yy); ctx.lineTo(290, yy); ctx.stroke(); }
  ctx.restore();
}
// crimson-and-gold palace gateway (flat tiered top, no icons). y = ground, height ~1100*s.
function palaceGate(x, y, s, lt, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // side walls
  ctx.fillStyle = RAJA_DK; ctx.fillRect(-1200, -420, 2400, 420);
  ctx.fillStyle = GOLD; ctx.fillRect(-1200, -440, 2400, 22);
  ctx.fillStyle = RAJA; for (let i = -1200; i < 1200; i += 80) if (Math.abs(i + 25) > 380) ctx.fillRect(i, -480, 50, 42);
  // towers either side
  [-1, 1].forEach((sd) => {
    const px = sd * 300; ctx.fillStyle = RAJA; ctx.fillRect(px - 110, -900, 220, 900);
    ctx.fillStyle = GOLD; for (let q = 0; q < 6; q++) ctx.fillRect(px - 118, -140 - q * 140, 236, 14);
    ctx.fillStyle = RAJA_DK; ctx.fillRect(px + sd * 60 - 10, -880, 20, 860);
  });
  // lintel tiers
  ctx.fillStyle = RAJA; ctx.fillRect(-420, -1000, 840, 110); ctx.fillStyle = GOLD; ctx.fillRect(-420, -905, 840, 16); ctx.fillRect(-420, -1010, 840, 14);
  ctx.fillStyle = RAJA_DK; ctx.fillRect(-360, -1080, 720, 70); ctx.fillStyle = GOLD; ctx.fillRect(-360, -1090, 720, 12);
  ctx.fillStyle = RAJA; ctx.fillRect(-260, -1140, 520, 50); ctx.fillStyle = GOLD; ctx.fillRect(-260, -1150, 520, 12);
  // doorway + doors
  ctx.fillStyle = '#2A1410'; ctx.fillRect(-190, -720, 380, 720); ctx.beginPath(); ctx.arc(0, -720, 190, Math.PI, 0); ctx.fill();
  const dw = 190 * (1 - open * 0.35);
  ctx.fillStyle = '#5A2A1A'; ctx.fillRect(-190, -720, dw, 720); ctx.fillRect(190 - dw, -720, dw, 720);
  ctx.fillStyle = GOLD; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { disc(-150 + c * 55, -640 + r * 110, 8, GOLD); disc(150 - c * 55, -640 + r * 110, 8, GOLD); }
  ctx.restore();
}
// tiny faceless guard silhouette (staff held upright)
function guard(x, y, s, lt, col = '#2A1414') {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 2 + x) * 1.5); ctx.scale(s, s); ctx.fillStyle = col;
  poly([[-16, 0], [16, 0], [12, -70], [-12, -70]], col); disc(0, -84, 13, col);
  ctx.fillRect(18, -120, 5, 120);
  ctx.restore();
}
// thatched hut
function hut(x, y, s, col = '#E9D6AE') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.fillRect(-50, -60, 100, 60); ctx.fillStyle = '#4A2E1C'; ctx.fillRect(-12, -40, 24, 40);
  poly([[-70, -56], [0, -120], [70, -56]], '#8A6A3A'); ctx.fillStyle = '#6E522C'; ctx.fillRect(-70, -60, 140, 8);
  ctx.restore();
}
// ox cart with rice sacks + faceless driver; y = ground; moving right
function cart(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const step = Math.sin(lt * 7 + x * 0.01);
  // ox
  ctx.fillStyle = '#E8E0D0'; ctx.beginPath(); ctx.ellipse(150, -70, 62, 32, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(214, -84, 22, 16, 0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A4A3A'; ctx.fillRect(210, -110, 6, 14); ctx.fillRect(222, -108, 6, 14);
  ctx.strokeStyle = '#D3C6AE'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const [lx, ph] of [[110, 0], [130, 1], [175, 1], [195, 0]]) { ctx.beginPath(); ctx.moveTo(lx, -50); ctx.lineTo(lx + (ph ? step : -step) * 10, 0); ctx.stroke(); }
  // pole
  ctx.strokeStyle = TEAK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(30, -60); ctx.lineTo(180, -95); ctx.stroke();
  // bed + sacks
  ctx.fillStyle = TEAK; ctx.fillRect(-90, -78, 130, 18);
  for (const [sx, sy] of [[-70, -100], [-30, -100], [10, -100], [-50, -130], [-10, -130]]) { ctx.fillStyle = '#F1E6C8'; ctx.beginPath(); ctx.ellipse(sx, sy, 24, 18, 0, 0, TAU); ctx.fill(); }
  // driver
  disc(30, -150, 12, SKIN); poly([[18, -80], [42, -80], [38, -138], [22, -138]], '#E6DCC4');
  // wheel
  ctx.save(); ctx.translate(-25, -40); ctx.rotate(lt * 2.4 + x * 0.02);
  ctx.strokeStyle = TEAK_DK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.stroke();
  ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.lineTo(-Math.cos(a) * 40, -Math.sin(a) * 40); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
// one thick copper plate with soft unreadable grooves (never letters); centre (x,y), size w x h
function plate(x, y, w, h, rot = 0, glint = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = COPPER_DK; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 18); ctx.fill();
  ctx.fillStyle = COPPER; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); ctx.fill();
  ctx.fillStyle = COPPER_HI; ctx.fillRect(-w / 2 + 10, -h / 2 + 4, w - 20, 6);
  ctx.save(); ctx.filter = 'blur(3px)'; ctx.globalAlpha = 0.35; ctx.fillStyle = COPPER_DK;
  for (let q = 0; q < 5; q++) { const yy = -h / 2 + h * (0.2 + q * 0.15); ctx.fillRect(-w / 2 + w * 0.2, yy, w * (0.62 - rnd(q + w) * 0.12), 5); }
  ctx.restore();
  // ring hole
  ctx.fillStyle = '#1E120C'; ctx.beginPath(); ctx.arc(-w / 2 + 34, 0, 13, 0, TAU); ctx.fill();
  if (glint > 0) { ctx.save(); ctx.globalAlpha = clamp(glint) * 0.8; ctx.fillStyle = '#FFE6C0'; ctx.beginPath(); ctx.moveTo(-w / 2 + w * 0.3, -h / 2); ctx.lineTo(-w / 2 + w * 0.42, -h / 2); ctx.lineTo(-w / 2 + w * 0.22, h / 2); ctx.lineTo(-w / 2 + w * 0.1, h / 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore();
}

export function buildB(add, cue) {
  // ===== b1: the Srivijayan ship arrives =====
  const b1 = L(2), b2 = Wd('wanted', 2) - 0.2;
  cue(b1 + 0.05, 'whoosh', { gain: 0.35 });
  add({ id: 'b1-srivijaya-ship', at: b1, cam: [540, 950], zoom: 0.035, note: 'saffron-gold sea and banded sky with a big sun: a big Srivijayan ship (long upswept teak hull, outrigger, two slanted rectangular ochre woven tanja sails, no emblem) glides in from the left toward a palm-lined port shore on the right (c. 1006 tag, FROM SUMATRA tag)', draw: (lt, d) => {
    P.bg(lt, { bands: SAFF, sun: [300, 640, 170], sunCol: '#FCEBB4', horizon: 1000 });
    P.hills(960, '#D99A55', 3, 40);
    // port shore right
    ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(700, 1010); ctx.quadraticCurveTo(880, 960, 1400, 950); ctx.lineTo(1400, 1100); ctx.lineTo(700, 1100); ctx.fill();
    for (let i = 0; i < 4; i++) P.palm(790 + i * 95, 1000 - i * 6, 0.42 + rnd(i) * 0.12, lt, '#3E5A3A');
    for (let i = 0; i < 3; i++) hut(830 + i * 110, 1000, 0.45, '#EAD6A8');
    P.sea(1000, lt, { cols: SAFF_SEA, amp: 10, gap: 110 });
    // sun glitter
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#FCEBB4';
    for (let i = 0; i < 14; i++) { const yy = 1030 + i * 30, ww = 120 - i * 5; ctx.fillRect(300 - ww / 2 + Math.sin(lt * 2 + i) * 30, yy, ww, 6); }
    ctx.restore();
    const sx = lerp(-60, 480, eo(clamp(lt / (d + 0.6))));
    sriShip(sx, 1250, 1.15, lt);
    // bow wake
    ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = G.foam; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const ph = (lt * 1.5 + k / 3) % 1; ctx.globalAlpha = 0.7 * (1 - ph); ctx.beginPath(); ctx.moveTo(sx + 420 - ph * 160, 1240 + ph * 20); ctx.lineTo(sx + 300 - ph * 260, 1260 + ph * 30); ctx.stroke(); }
    ctx.restore();
    P.tag('c. 1006', 300, 260, lt, Wd('1006', 2) - b1, { bg: '#B9682E', size: 60 });
    P.tag('FROM SUMATRA', 640, 420, lt, Wd('sumatran', 2) - b1, { bg: INDIGO, size: 52, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ===== b2: the king and the empty rise, shrine outline =====
  const b3 = L(3);
  cue(b2 + 0.1, 'swell', { gain: 0.3 });
  add({ id: 'b2-king-shrine-outline', at: b2, cam: [600, 900], zoom: 0.035, note: 'golden-hour shore: the faceless indigo king (gold sash, plain gold band crown) small on the sand at left, head tilted up at an empty sandy rise on the right; a faint cream dashed outline of a plain shrine hall (platform, pillars, two flat roof tiers, no dome, no symbol) draws itself upward on the rise; the ship moored behind (A SHRINE tag)', draw: (lt, d) => {
    P.bg(lt, { bands: SAFF, sun: [880, 520, 130], sunCol: '#FCEBB4', horizon: 950 });
    P.sea(900, lt, { cols: SAFF_SEA, amp: 8, gap: 70 });
    sriShip(220, 1010, 0.45, lt);
    rise(700, 1050, 520);
    P.palm(1020, 1180, 0.8, lt, '#3E5A3A'); P.palm(80, 1230, 0.7, lt, '#3E5A3A');
    ctx.fillStyle = SAND; ctx.fillRect(-300, 1260, W + 600, 900);
    P.foam(1265, lt);
    ctx.fillStyle = SAND_DK; ctx.fillRect(-300, 1380, W + 600, 900);
    const tS = Wd('shrine', 2) - b2;
    const p = clamp((lt - 0.15) / Math.max(0.6, tS + 0.3));
    glow(700, 900, 380, '255,240,200', 0.35 * p);
    dashedShrine(700, 1050, 1.2, eio(p), '#FFF4D8', 0.6 + 0.3 * Math.sin(lt * 4));
    royal(260, 1440, 0.95, { sash: GOLD, look: 0.18 + 0.05 * eio(clamp(lt / d)), arm: 0.2 + 0.25 * eio(clamp(lt / 1.2)), flip: false });
    P.tag('A SHRINE', 700, 300, lt, Math.max(0.25, tS - 0.05), { bg: '#B9682E', size: 60 });
    P.grain(); P.border();
  } });

  // ===== b3: Chola land, the gateway =====
  const b4 = L(4);
  cue(b3 + 0.05, 'thud', { gain: 0.5 });
  add({ id: 'b3-chola-gate', at: b3, cam: [540, 800], zoom: 0.04, note: 'low wide: a tall crimson-and-gold Chola palace gateway with flat gold-banded tiers, closed doors with gold studs, tiny faceless guard silhouettes on the wall top; the indigo king small before the doors, waiting; slow tilt up (CHOLA LAND tag)', draw: (lt, d) => {
    const ty = 40 * eio(clamp(lt / d));
    P.bg(lt, { bands: ['#F6D88E', '#F0BC66', '#E99E4A', '#E08A3E'], sun: null, horizon: 1300 });
    ctx.save(); ctx.translate(0, ty);
    P.palm(60, 1300, 0.9, lt, '#3E3A2A'); P.palm(980, 1300, 0.85, lt, '#3E3A2A');
    palaceGate(540, 1320, 0.9, lt);
    for (let i = 0; i < 5; i++) { guard(80 + i * 60, 888, 0.9, lt); guard(1000 - i * 60, 888, 0.9, lt); }
    ctx.fillStyle = '#C9945A'; ctx.fillRect(-300, 1320, W + 600, 900);
    ctx.fillStyle = '#B07E48'; for (let i = 0; i < 8; i++) ctx.fillRect(rnd(i + 3) * W, 1360 + rnd(i + 8) * 200, 80, 6);
    // long shadow of the king
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#3A1A10'; ctx.beginPath(); ctx.ellipse(560, 1420, 90, 14, 0, 0, TAU); ctx.fill(); ctx.restore();
    royal(540, 1420, 0.55, { sash: GOLD, look: 0.12, back: true, arm: 0.1 + 0.04 * Math.sin(lt * 2) });
    ctx.restore();
    P.tag('CHOLA LAND', 540, 230, lt, 0.3, { bg: RAJA, size: 64 });
    P.grain(); P.border();
  } });

  // ===== b4: Rajaraja on the terrace =====
  const b5 = Wd('village', 4) - 0.2;
  cue(b4 + 0.1, 'swell', { gain: 0.2 });
  add({ id: 'b4-rajaraja-terrace', at: b4, cam: [540, 1000], zoom: 0.035, note: 'faceless Rajaraja Chola in deep crimson with a gold band crown seen from behind on a palace terrace (crimson balustrade with gold capping), his right arm slowly opens toward a wide green paddy village below (tank, huts, palms, a far sea line) (RAJARAJA CHOLA title)', draw: (lt, d) => {
    P.bg(lt, { bands: SAFF, sun: [820, 420, 120], sunCol: '#FCEBB4', horizon: 700 });
    P.hills(690, '#A9A35A', 2, 30);
    ctx.fillStyle = PADDY; ctx.fillRect(-300, 680, W + 600, 900);
    // paddy plots in perspective
    for (let r = 0; r < 7; r++) {
      const y0 = 690 + r * r * 14 + r * 30, y1 = 690 + (r + 1) * (r + 1) * 14 + (r + 1) * 30;
      for (let c = -6; c < 7; c++) {
        const k = (r + c) % 3; ctx.fillStyle = k === 0 ? PADDY_DK : k === 1 ? PADDY_LT : PADDY;
        const x0a = 540 + c * (60 + r * 30), x0b = 540 + (c + 1) * (60 + r * 30), x1a = 540 + c * (60 + (r + 1) * 30), x1b = 540 + (c + 1) * (60 + (r + 1) * 30);
        poly([[x0a + 4, y0 + 3], [x0b - 4, y0 + 3], [x1b - 4, y1 - 3], [x1a + 4, y1 - 3]], ctx.fillStyle);
      }
    }
    // shimmer on paddies
    ctx.save(); ctx.globalAlpha = 0.15; ctx.fillStyle = '#FFF4C8';
    for (let i = 0; i < 6; i++) ctx.fillRect(((lt * 60 + i * 230) % (W + 400)) - 200, 760 + i * 70, 160, 6);
    ctx.restore();
    // tank + huts + palms
    ctx.fillStyle = WATER; ctx.beginPath(); ctx.ellipse(260, 800, 150, 36, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#CFE6E6'; ctx.fillRect(200 + Math.sin(lt * 2) * 20, 796, 80, 4); ctx.restore();
    for (let i = 0; i < 6; i++) hut(560 + i * 70, 790 + (i % 2) * 14, 0.42);
    for (let i = 0; i < 7; i++) P.palm(120 + i * 140, 800 + (i % 3) * 20, 0.28, lt, '#2E5A3A');
    // terrace
    ctx.fillStyle = RAJA_DK; ctx.fillRect(-300, 1260, W + 600, 900);
    ctx.fillStyle = RAJA; for (let i = -1; i < 13; i++) ctx.fillRect(i * 90, 1150, 40, 110);
    ctx.fillStyle = GOLD; ctx.fillRect(-300, 1130, W + 600, 26); ctx.fillRect(-300, 1256, W + 600, 10);
    ctx.fillStyle = '#B98A52'; ctx.fillRect(-300, 1270, W + 600, 900);
    const arm = 0.15 + 1.05 * eio(clamp((lt - 0.2) / 1.2));
    royal(470, 1460, 1.25, { col: RAJA, dk: RAJA_DK, back: true, arm, look: -0.04 });
    const k = P.pop(lt, 0.25, 0.4);
    if (k > 0) P.title('RAJARAJA CHOLA', 540, 260, 88, G.cream, { sc: k, a: clamp(k * 1.5), shadow: RAJA_DK, track: 3 });
    P.grain(); P.border();
  } });

  // ===== b5: the village feeds the shrine =====
  const b6 = L(5);
  cue(b5 + 0.1, 'drum', { gain: 0.25 });
  add({ id: 'b5-village-carts', at: b5, cam: [540, 950], zoom: 0.035, note: 'wide paddy village in saffron light: ox carts loaded with cream rice sacks roll along a raised bund through the green paddies toward the port, where the shrine hall rises in pale brick behind scaffold poles by the sea; huts, tank, palms (A WHOLE VILLAGE tag)', draw: (lt, d) => {
    P.bg(lt, { bands: SAFF, sun: [200, 420, 110], sunCol: '#FCEBB4', horizon: 760 });
    P.sea(740, lt, { cols: SAFF_SEA, amp: 5, gap: 30 });
    ctx.fillStyle = SAND; ctx.fillRect(-300, 790, W + 600, 60);
    buildingShrine(820, 830, 0.55, 0.62 + 0.1 * eio(clamp(lt / d)), lt);
    P.palm(650, 830, 0.35, lt, '#2E5A3A'); P.palm(980, 830, 0.32, lt, '#2E5A3A');
    ctx.fillStyle = PADDY; ctx.fillRect(-300, 840, W + 600, 900);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? PADDY_DK : PADDY_LT; poly([[-300, 860 + i * 70], [W + 300, 830 + i * 62], [W + 300, 860 + i * 62], [-300, 900 + i * 70]], ctx.fillStyle); }
    ctx.fillStyle = WATER; ctx.beginPath(); ctx.ellipse(220, 950, 170, 40, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) hut(120 + i * 90, 900 + (i % 2) * 10, 0.5);
    // the bund: diagonal raised path from bottom-left to the port
    ctx.fillStyle = '#C9A26A'; poly([[-300, 1420], [-300, 1330], [780, 850], [860, 860]], '#C9A26A');
    ctx.fillStyle = '#A9824E'; poly([[-300, 1440], [-300, 1420], [860, 860], [870, 868]], '#A9824E');
    // carts rolling along the bund, scale with depth
    for (let i = 0; i < 4; i++) {
      const u = clamp(0.08 + i * 0.24 + lt * 0.06);
      const x = lerp(30, 800, u), y = lerp(1300, 858, u), s = lerp(1.0, 0.22, u);
      if (u < 0.98) cart(x, y, s, lt + i);
    }
    // dust behind lead cart
    ctx.save(); ctx.fillStyle = '#E8CFA0';
    for (let i = 0; i < 5; i++) { const ph = (lt * 0.8 + i / 5) % 1; ctx.globalAlpha = 0.4 * (1 - ph); disc(80 - ph * 120, 1270 + Math.sin(i) * 20 - ph * 30, 20 + ph * 30, '#E8CFA0'); }
    ctx.restore();
    for (let i = 0; i < 5; i++) P.palm(-40 + i * 260, 1500, 0.55 + (i % 2) * 0.1, lt, '#24452E');
    P.tag('A WHOLE VILLAGE', 540, 280, lt, Wd('village', 4) - b5, { bg: '#5E8738', size: 58 });
    P.grain(); P.border();
  } });

  // ===== b6: the gift cut into copper plates =====
  const b7 = L(6);
  const tRing = Wd('plates', 5) - b6;
  cue(b6 + 0.05, 'chisel', { gain: 0.4 });
  cue(Wd('plates', 5) + 0.05, 'bell', { gain: 0.2 });
  add({ id: 'b6-copper-plates', at: b6, cam: [540, 820], zoom: 0.04, note: 'dark warm workshop close: a faceless smith arm brings a hammer down three times on a thick copper plate on a dark anvil, orange sparks at each tap; then the stacked thick copper plates swing on one big plain copper ring (plain round knob) and glint; grooves are soft blurred lines, never letters (COPPER PLATES tag)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#2A1A14', '#36221A', '#43291C', '#4E301E'], sun: null, horizon: 1400 });
    glow(540, 800, 620, '233,150,80', 0.35 + 0.05 * Math.sin(lt * 7));
    const sw = clamp((lt - tRing + 0.1) / 0.3); // 0 = anvil, 1 = ring
    if (sw < 1) {
      ctx.save(); ctx.globalAlpha = 1 - sw;
      // anvil
      poly([[300, 1080], [780, 1080], [720, 1140], [360, 1140]], '#26201E'); ctx.fillStyle = '#1A1514'; ctx.fillRect(420, 1140, 240, 260);
      plate(540, 1040, 420, 110, -0.02, 0.4 + 0.3 * Math.sin(lt * 5));
      // hammer: three taps
      const per = Math.max(0.35, tRing / 3), ph = (lt % per) / per, hit = ph < 0.2 ? ph / 0.2 : 1 - (ph - 0.2) / 0.8;
      const ang = -0.9 + 0.9 * eio(clamp(hit));
      ctx.save(); ctx.translate(820, 760); ctx.rotate(-ang * 0.6);
      ctx.strokeStyle = SKIN; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, -80); ctx.lineTo(80, 60); ctx.stroke();
      ctx.save(); ctx.translate(80, 60); ctx.rotate(0.6 + ang * 0.8);
      ctx.fillStyle = TEAK; ctx.fillRect(-10, -10, 22, 200); ctx.fillStyle = '#3A3A40'; ctx.fillRect(-50, 180, 100, 60);
      ctx.restore(); ctx.restore();
      // sparks on each tap
      const nTap = Math.floor(lt / per), tk = lt - nTap * per;
      if (tk < 0.3) for (let i = 0; i < 12; i++) {
        const a = -Math.PI * (0.1 + 0.8 * rnd(i + nTap * 13)), v = 300 + rnd(i + 5) * 400;
        ctx.fillStyle = i % 2 ? '#FFD15C' : '#FF9A3C'; ctx.fillRect(560 + Math.cos(a) * v * tk, 1000 + Math.sin(a) * v * tk + 600 * tk * tk, 10, 10);
      }
      ctx.restore();
    }
    if (sw > 0) {
      ctx.save(); ctx.globalAlpha = sw;
      const swing = Math.sin((lt - tRing) * 3.2) * 0.14 * Math.exp(-Math.max(0, lt - tRing) * 0.6) + 0.02 * Math.sin(lt * 1.3);
      ctx.translate(540, 520); ctx.rotate(swing);
      // ring through the plates' holes
      const rx = -126, ry = 260; // ring centre at (rx, ry-160): its lower rim passes through the plates' holes
      for (let i = 4; i >= 0; i--) plate(70 + i * 6, 330 + i * 22 - 40, 460, 130, 0.02 * i, i === 0 ? 0.5 + 0.5 * Math.sin((lt - tRing) * 4) : 0);
      ctx.strokeStyle = COPPER_DK; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(rx + 6, ry - 160 + 8, 190, 0, TAU); ctx.stroke();
      ctx.strokeStyle = COPPER; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(rx, ry - 160, 190, 0, TAU); ctx.stroke();
      ctx.strokeStyle = COPPER_HI; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rx, ry - 160, 196, -2.6, -1.4); ctx.stroke();
      disc(rx, ry - 370, 44, COPPER); disc(rx - 12, ry - 382, 14, COPPER_HI); // plain round knob
      // glint star
      const g = clamp(Math.sin((lt - tRing) * 3) * 1.2);
      if (g > 0) { ctx.globalAlpha = sw * g; ctx.fillStyle = '#FFF0D0'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 10 : 50; ctx.lineTo(rx + 140 + Math.cos(a) * r, ry - 280 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    P.vignette(0.45);
    P.tag('COPPER PLATES', 540, 240, lt, Wd('copper', 5) - b6, { bg: COPPER_DK, size: 60 });
    P.grain(); P.border();
  } });

  // ===== b7: centuries pass, the brick tower stands =====
  const tB = Wd('brick', 6) - b7, tM = Wd('many', 6) - b7;
  cue(b7 + 0.05, 'whoosh', { gain: 0.3 });
  cue(Wd('many', 6) + 0.05, 'swell', { gain: 0.3 });
  add({ id: 'b7-centuries-tower', at: b7, cam: [600, 900], zoom: 0.03, note: 'time-lapse over the shore: suns arc fast across a flickering sky, palms grow, the old shrine outline fades; the BRICK TOWER (three stepped tapering storeys, flat top, window slits, weathered brick red) rises whole on its sandy rise by the sea (THE TOWER tag); a European square-rigged ship passes far out; slow push on the tower while a faint dashed line links it back to a ghost dashed shrine outline (MANY LINK IT tag)', draw: (lt, d) => {
    const lap = clamp(lt / tB), cyc = lt < tB ? (lt / tB) * 3 : 3 + (lt - tB) * 0.05;
    const fr = cyc % 1, day = Math.sin(Math.PI * fr);
    const bands = lt < tB ? bandsMix(NIGHT_B, SAFF, day) : bandsMix(SAFF, LATE, eio(clamp((lt - tB) / 1.2)));
    const sunX = lt < tB ? lerp(-100, 1180, fr) : 860, sunY = lt < tB ? 900 - day * 620 : 560;
    P.bg(lt, { bands, sun: [sunX, sunY, 110], sunCol: '#FCEBB4', horizon: 960 });
    // push after "many"
    const push = 1 + 0.07 * eio(clamp((lt - tM) / Math.max(0.5, d - tM)));
    ctx.save(); ctx.translate(640, 1000); ctx.scale(push, push); ctx.translate(-640, -1000);
    P.sea(950, lt, { cols: SAFF_SEA.map((c) => P.mix(c, '#14202A', lt < tB ? (1 - day) * 0.5 : 0)), amp: 8, gap: 80 });
    // far square-rigger after the tower stands
    if (lt > tB - 0.2) squareRigger(lerp(-120, 420, clamp((lt - tB + 0.2) / (d - tB + 0.2))), 975, 0.45, lt);
    rise(640, 1160, 560);
    // ghost of the shrine on the rise, fading through the lapse
    dashedShrine(640, 1160, 1.1, 1, '#FFF4D8', 0.6 * (1 - lap));
    // tower rises during the lapse
    const tp = eo(clamp((lt - tB * 0.35) / (tB * 0.65)));
    ctx.save(); ctx.beginPath(); ctx.rect(300, 1170, 700, -1100 * tp - 10); ctx.clip();
    tower(640, 1170, 0.95);
    ctx.restore();
    if (tp > 0.98 && lt < tB + 0.5) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - (lt - tB) / 0.5); ctx.fillStyle = '#FFF0D0'; ctx.fillRect(470, 200, 340, 6); ctx.restore(); }
    // palms grow
    const ps = lerp(0.25, 1, eo(lap));
    P.palm(250, 1300, 0.85 * ps, lt, '#3E5A3A'); P.palm(990, 1290, 0.9 * ps, lt, '#3E5A3A'); P.palm(120, 1340, 0.6 * ps, lt, '#2E4A30');
    ctx.fillStyle = SAND; ctx.fillRect(-300, 1330, W + 600, 900); P.foam(1335, lt);
    ctx.fillStyle = SAND_DK; ctx.fillRect(-300, 1440, W + 600, 900);
    ctx.restore();
    // the link back: ghost shrine outline in the sky + dashed arc from the tower top
    const lk = clamp((lt - tM) / 0.9);
    if (lk > 0) {
      dashedShrine(270, 640, 0.55, 1, '#FFF4D8', 0.75 * lk, 6);
      ctx.save(); ctx.strokeStyle = '#FFF4D8'; ctx.globalAlpha = 0.8; ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -lt * 30; ctx.lineCap = 'round';
      ctx.beginPath(); const n = 40;
      for (let i = 0; i <= n * eio(lk); i++) { const u = i / n, x = lerp(560, 330, u), y = lerp(250, 520, u) - Math.sin(Math.PI * u) * 120; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
    }
    if (lt < tM - 0.05) P.tag('THE TOWER', 800, 330, lt, tB + 0.05, { bg: BRICK, size: 58, rot: 0.03 });
    else P.tag('MANY LINK IT', 540, 1320, lt, tM + 0.05, { bg: BRICK_DK, size: 58 });
    P.grain(); P.border();
  } });
}
