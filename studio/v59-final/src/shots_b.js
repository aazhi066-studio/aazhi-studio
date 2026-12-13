// Part B: lines 4-8 (L(4)=14.016 .. L(9)=32.058).  AAZHI 38 #27 Ariyalur (Gangaikonda Cholapuram).
// b1-build      golden day, side view: the city wall rising course by course (gold flash on each new block), faceless workers
//               push a plain block up an earth ramp on rollers, the temple tower half-built behind in scaffolding poles
//               (NEW CAPITAL, STONE WALLS).
// b2-years      the finished city framed by its own great gateway (we stand outside): through the doorway the road, houses,
//               the brick palace and the temple tower; sun and moon race over in an arc, day/night flicker, palace lamps at
//               night (~250 YEARS, CHOLA CAPITAL).
// b3-fall       violet dusk: wall + gate mid-left, dark palace roofs behind; faceless people with bundles file out of the gate
//               and away along a winding road to the horizon; the last palace lamp goes out (CHOLAS FALL, CITY EMPTIES).
// b4-mound      night under a big moon: the brick palace sinks into the earth and a grassy mound swells over it; temple tower
//               far right (PALACE -> MOUND, MAALIGAIMEDU). SILENT BEAT 26.55-27.55: only grass in the wind + clouds over the moon.
// b5-engineers  sepia-rose 1800s on the wide sandy Kollidam bed: a faceless engineer (white coat, pith helmet) unrolls a BLANK
//               plan on a trestle table; a dashed cream dam line draws itself across the river; empty bullock carts wait
//               (UNDER BRITISH RULE, NEED STONE).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, seg, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { block, cityWall, templeTower, kollidam, plainBg, palmyra, scrub } from './shots_a.js';

// ---------- episode colour code ----------
const EARTH = '#A65A36', EARTHD = '#84452A', LIME = '#E4D6B4', GRASS = '#D2B05A', PALMD = '#3B3A2E', SCRUB = '#5E6B3A', HAZE = '#9FA7B8';
const SAND = '#E3C890', TEAL = '#3E8C8A';
const GRANITE = '#B9A48A', GRANITED = '#7F6E5C', STONE = '#CFC3AA', STONED = '#A79A82', JOINT = '#6B5F4E';
const BRICK = '#B55A3A', BRICKD = '#8A4129', TILE = '#8E3B26', TILED = '#6A2A1A';
const GOLDSKY = ['#F6D58E', '#EDB25C', '#E08A4A'], NIGHTSKY = ['#1C1E33', '#2E2A4A', '#4A3E62'];
const DUSK = ['#3A3358', '#5E4A78', '#9A6A8E', '#C98C8A'];
const SEPIA = ['#E9C9B0', '#E2BBA2', '#D7A98E'];
const INDIGO = '#1C1E33', VIOLET = '#4A3E62', MOON = '#F1E6C8', GOLD = '#E9B23C', MAROON = '#7A1E2A';
const COAT = '#ECE6D6', HELMET = '#E6DCC0', CLOTH = '#D9C8A4', CLOTHD = '#B9A27C', WOOD = '#5A3E2A';
const LAMP = '255,196,110';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a, y0 = -300, y1 = H + 300) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); ctx.restore(); }
function bands(cols, y0, y1, lt = 0) {
  const n = cols.length, hh = (y1 - y0) / n;
  cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, y0 + i * hh + (i ? Math.sin(lt * 0.6 + i) * 4 : 0), W + 600, hh + 10); });
}
// two-line ticket tag in the kit's tag style (for long labels that must fit inside 1000 px)
function tag2(l1, l2, x, y, lt, t0, o = {}) {
  const k = P.pop(lt, t0); if (k <= 0) return;
  const s1 = o.s1 || 40, s2 = o.s2 || 64;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.035); ctx.scale(k, k);
  ctx.letterSpacing = '3px';
  ctx.font = `900 ${s1}px Inter`; const w1 = ctx.measureText(l1).width;
  ctx.font = `900 ${s2}px Inter`; const w2 = ctx.measureText(l2).width;
  const w = Math.max(w1, w2) + 80, h = s1 * 1.25 + s2 * 1.2 + 34;
  ctx.fillStyle = P.G.ink; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = o.bg || P.G.crimson; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill();
  ctx.fillStyle = P.G.cream; ctx.beginPath(); ctx.arc(-w / 2, 0, 12, 0, TAU); ctx.arc(w / 2, 0, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = o.fg || P.G.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${s1}px Inter`; ctx.fillText(l1, 0, -h / 2 + 17 + s1 * 0.62);
  ctx.font = `900 ${s2}px Inter`; ctx.fillText(l2, 0, h / 2 - 15 - s2 * 0.6);
  ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------- local shapes ----------
// running-bond masonry rectangle (plain dressed blocks with dark joints)
function masonry(x0, y0, x1, y1, bw, bh, col, colD, joint = JOINT) {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  let r = 0;
  for (let y = y1; y > y0 - bh; y -= bh, r++) {
    const off = (r % 2) * bw * 0.5;
    for (let x = x0 - off; x < x1; x += bw) {
      const k = rnd(r * 31 + Math.round(x)) ; if (k > 0.72) { ctx.fillStyle = colD; ctx.fillRect(x + 3, y - bh + 3, bw - 6, bh - 6); }
      ctx.fillStyle = joint; ctx.fillRect(x, y - bh, 4, bh);
    }
    ctx.fillStyle = joint; ctx.fillRect(x0, y - 3, x1 - x0, 4);
  }
  ctx.restore();
}
// terracotta brick palace (y = ground, x = centre, ~640*s wide). Window centres from palaceWins().
function palace(x, y, s, o = {}) {
  const dk = o.dark || 0; const c = (a) => P.mix(a, '#231C30', dk);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-340, 0], [340, 0], [320, -40], [-320, -40]], c('#9C4A30'));                 // plinth
  ctx.fillStyle = c(BRICK); ctx.fillRect(-300, -250, 600, 210);                         // main hall
  ctx.fillStyle = c(BRICKD); for (let i = 0; i < 7; i++) ctx.fillRect(-290 + i * 96, -240, 18, 200); // pilasters
  ctx.fillStyle = c(BRICKD); ctx.fillRect(-300, -150, 600, 14);
  poly([[-350, -240], [350, -240], [270, -330], [-270, -330]], c(TILE));                // lower roof
  poly([[-350, -240], [350, -240], [340, -228], [-340, -228]], c(TILED));
  ctx.fillStyle = c(BRICK); ctx.fillRect(-170, -430, 340, 110);                         // upper storey
  poly([[-220, -420], [220, -420], [140, -510], [-140, -510]], c(TILE));               // upper roof
  poly([[-220, -420], [220, -420], [212, -410], [-212, -410]], c(TILED));
  ctx.fillStyle = c(TILED); ctx.fillRect(-150, -516, 300, 10);
  // dark doorway + windows
  ctx.fillStyle = c('#3A1E16'); ctx.beginPath(); ctx.roundRect(-50, -130, 100, 90, [50, 50, 0, 0]); ctx.fill();
  for (const [wx, wy] of palaceWins()) { ctx.fillStyle = c('#3A1E16'); ctx.beginPath(); ctx.roundRect(wx - 16, wy - 26, 32, 52, [16, 16, 0, 0]); ctx.fill(); }
  ctx.restore();
}
function palaceWins() { return [[-200, -200], [-100, -200], [100, -200], [200, -200], [-90, -380], [0, -380], [90, -380]]; }
function palaceLamps(x, y, s, a, only = null, lt = 0) {
  palaceWins().forEach(([wx, wy], i) => {
    if (only != null && i !== only) return;
    const k = Array.isArray(a) ? a[i] : a; if (k <= 0) return;
    const fx = x + wx * s, fy = y + wy * s, fl = 0.85 + 0.15 * Math.sin(lt * 9 + i * 2.3);
    glow(fx, fy, 70 * s, LAMP, 0.55 * k * fl);
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.roundRect(fx - 16 * s, fy - 26 * s, 32 * s, 52 * s, [16 * s, 16 * s, 0, 0]); ctx.fill(); ctx.restore();
  });
}
// faceless Chola-era worker: plain earth cloth + head cloth
function worker(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: o.col || CLOTH, hat: 'turban', hatCol: o.hatCol || LIME, pose: o.pose || 'stand', t: lt, flip: o.flip });
}
// bundle-carrier walking (bundle on the head)
function walker(x, y, s, lt, i, col) {
  P.person(x, y, s, { col, pose: 'march', t: lt * 0.55 + i, flip: false });
  const bc = i % 2 ? '#A8927A' : '#BCA584';
  oval(x + 4 * s, y - 376 * s, 60 * s, 36 * s, bc); disc(x + 40 * s, y - 398 * s, 14 * s, bc);
  stroke([[x - 30 * s, y - 360 * s], [x + 36 * s, y - 392 * s]], 'rgba(40,30,40,0.35)', 5 * s);
}
// plain tiered gate tower superstructure (flat tiers, no sculpture), centred x, base y, base width w
function gateTiers(x, y, w, n, th, col, colD) {
  for (let i = 0; i < n; i++) {
    const ww = w * (1 - i * 0.12), yy = y - i * th;
    ctx.fillStyle = col; ctx.fillRect(x - ww / 2, yy - th, ww, th);
    ctx.fillStyle = colD; ctx.fillRect(x - ww / 2, yy - 12, ww, 12); ctx.fillRect(x + ww / 2 - ww * 0.18, yy - th, ww * 0.18, th);
  }
}
// scaffolding: poles + lashed cross bars (dark timber)
function scaffold(x0, x1, y0, y1, lt) {
  const n = 5;
  for (let i = 0; i <= n; i++) stroke([[lerp(x0, x1, i / n), y1], [lerp(x0, x1, i / n) + (i - n / 2) * 4, y0]], WOOD, 7);
  for (let y = y1 - 90; y > y0; y -= 90) stroke([[x0 - 10, y], [x1 + 10, y + 6]], WOOD, 6);
  stroke([[x0, y1 - 20], [x1, y0 + 40]], 'rgba(90,62,42,0.7)', 4);
}
// bullock (faceless flat silhouette) facing right, y = hoof line
function bullock(x, y, s, col = '#E6DCC6', colD = '#B7A98E') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-90, -60, 60, 90]) stroke([[lx, -100], [lx + (lx > 0 ? 4 : -4), 0]], colD, 20);
  oval(0, -140, 130, 62, col);
  oval(-34, -196, 40, 28, col);                                // hump
  poly([[100, -170], [170, -150], [190, -100], [150, -92], [110, -120]], col); // head (no features)
  stroke([[158, -158], [150, -200], [166, -214]], '#3B3A2E', 7); // horn
  stroke([[-128, -150], [-150, -90]], colD, 8);
  ctx.restore();
}
// empty bullock cart: two-wheeled with a flat bed and a long shaft to the yoke (x = axle)
function cart(x, y, s, lt, col = WOOD) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  bullock(250, 0, 0.85);
  ctx.fillStyle = col; ctx.fillRect(-150, -150, 260, 22);                         // bed
  stroke([[-140, -150], [-150, -200]], col, 8); stroke([[100, -150], [104, -200]], col, 8); stroke([[-150, -196], [104, -196]], col, 6);
  stroke([[80, -140], [330, -170]], col, 10);                                    // shaft
  disc(-20, -78, 80, col); disc(-20, -78, 64, '#C9B08A'); disc(-20, -78, 14, col);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; stroke([[-20, -78], [-20 + Math.cos(a) * 66, -78 + Math.sin(a) * 66]], col, 6); }
  ctx.restore();
}
// trestle table (x centre, y floor), top at y - 170*s
function trestle(x, y, s, col = WOOD) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-150, 150]) { stroke([[lx - 30, 0], [lx + 20, -160]], col, 10); stroke([[lx + 30, 0], [lx - 20, -160]], col, 10); }
  ctx.fillStyle = col; ctx.fillRect(-200, -176, 400, 18);
  ctx.restore();
}
// faceless British engineer: white coat, pale pith helmet; side view (flip = facing left)
function engineer(x, y, s, lt, o = {}) {
  oval(x, y + 4, 90 * s, 14 * s, 'rgba(70,40,30,0.25)');
  // dark trousers under the coat
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = '#4A3B34'; ctx.lineWidth = 32; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -150); ctx.lineTo(-16, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12, -150); ctx.lineTo(16, 0); ctx.stroke(); ctx.restore();
  P.person(x, y, s, { col: COAT, pose: o.pose || 'stand', flip: o.flip, t: lt });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = '#4A3B34'; ctx.lineWidth = 32; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -100); ctx.lineTo(-16, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12, -100); ctx.lineTo(16, 0); ctx.stroke();
  ctx.fillStyle = '#C9BFA8'; ctx.fillRect(-46, -196, 92, 12);       // belt line
  ctx.beginPath(); ctx.ellipse(4, -336, 46, 36, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = HELMET; ctx.fill(); // helmet dome
  oval(6, -336, 68, 10, HELMET); oval(6, -334, 68, 4, '#BFB396');
  ctx.restore();
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6), b4 = L(7), b5 = L(8);
  const BEAT0 = 26.55;

  // ================= b1: building the new capital =================
  const tCap = Wd('capital', 4) - b1, tStone = Wd('stone', 4) - b1;
  cue(b1 + 0.2, 'chisel', { gain: 0.14 });
  cue(b1 + tStone + 0.05, 'tock', { gain: 0.2 });
  cue(b1 + tStone + 0.6, 'tock', { gain: 0.17 });
  add({ id: 'b1-build', at: b1, cam: [540, 1050], zoom: 0.035, note: 'golden day, side view: the city wall rises course by course, each new plain block flashing a gold outline as it is set; faceless workers push a block up an earth ramp on rollers; temple tower half-built behind in scaffolding (NEW CAPITAL, STONE WALLS)', draw: (lt, d) => {
    const HZ = 1080, GY = 1450;
    plainBg(lt, { sky: GOLDSKY, y: HZ, sun: [250, 660, 105] });
    // the half-built temple tower behind, cut at ~55 % and wrapped in scaffolding
    const TX = 790, TS = 0.78, TH = 900 * TS, cut = HZ - TH * 0.55;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, cut, W + 600, H); ctx.clip(); templeTower(TX, HZ, TS, lt, { glow: 0.5 }); ctx.restore();
    scaffold(TX - 160, TX + 160, cut - 120, cut + 160, lt);
    for (let i = 0; i < 3; i++) worker(TX - 100 + i * 100, cut - 4 - (i % 2) * 90, 0.15, lt + i, { col: CLOTHD });
    oval(860, GY + 70, 230, 22, LIME); oval(150, GY + 110, 150, 16, LIME);
    // the wall rising course by course (worker A's cityWall, gold flash on each new block)
    const bk = lerp(0.3, 1, eio(seg(lt, 0.1, d - 0.3)));
    const WX = 560, WS = 1.0, wallTop = GY - 250 * WS * bk;
    cityWall(WX, GY, WS, lt, { build: bk, goldNew: true, gateX: -330 });
    // earth ramp in front of the right half of the wall, rising leftward to the working course
    const rx0 = 1160, rx1 = 560, ry1 = wallTop + 4;
    poly([[rx0 + 140, GY + 8], [rx1, ry1], [rx1 - 40, ry1], [rx1 + 200, GY + 8]], EARTHD);
    poly([[rx0 + 140, GY + 8], [rx1, ry1], [rx1 + 20, ry1 + 14], [rx0 + 150, GY + 24]], '#C27448');
    // block on rollers being pushed up the ramp
    const ang = Math.atan2(ry1 - GY, rx1 - rx0) + Math.PI, u = lerp(0.48, 0.82, eio(clamp(lt / d)));
    const rp = (k) => [lerp(rx0, rx1, k), lerp(GY, ry1, k)];
    const [bx, by] = rp(u);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    for (let i = -1; i <= 1; i++) disc(i * 46 + ((lt * 40) % 46) - 23, -9, 10, WOOD);
    block(0, -18 - 34, 0.78, lt, { seed: 9.1 });
    ctx.restore();
    // two pushers behind it (leaning left into the slope), one puller with a rope near the top
    for (let i = 0; i < 2; i++) {
      const [px, py] = rp(u - 0.12 - i * 0.09);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-0.3); worker(0, 0, 0.42, lt * 1.4 + i, { pose: 'point', flip: true, col: i ? CLOTHD : CLOTH }); ctx.restore();
    }
    {
      const [px, py] = rp(Math.min(u + 0.12, 0.98));
      stroke([[bx - 40, by - 46], [px + 40, py - 150]], '#7A5A3A', 4);
      ctx.save(); ctx.translate(px, py); ctx.rotate(0.12); worker(0, 0, 0.4, lt, { pose: 'point', col: CLOTHD }); ctx.restore();
    }
    // foreground: a mason dressing a plain block, spare blocks waiting
    block(330, GY + 60, 0.9, lt, { seed: 4.4 }); block(110, GY + 70, 0.75, lt, { rot: -0.05, seed: 2.2 });
    worker(230, GY + 112, 0.45, lt, { pose: 'kneel', col: CLOTHD, flip: false });
    const hit = (lt * 2.2) % 1; stroke([[262, GY + 2 - hit * 18], [288, GY + 26]], '#3B3A2E', 6);
    if (hit < 0.14) P.burst(292, GY + 26, lt, lt - hit * 0.5, { col: LIME, r: 34, n: 6 });
    P.tag('NEW CAPITAL', 380, 250, lt, tCap, { bg: MAROON, size: 74 });
    P.tag('STONE WALLS', 640, 420, lt, tStone, { bg: '#5C4B3C', size: 74, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });

  // ================= b2: 250 years, seen through the city gateway =================
  const t250 = Wd('250', 5) - b2, tChola = Wd('Cholas', 5) - b2;
  cue(b2 + t250 - 0.1, 'swell', { gain: 0.12 });
  add({ id: 'b2-years', at: b2, cam: [540, 820], zoom: 0.035, note: 'the finished city framed by its own great gateway (we stand outside): through the doorway the road, houses, brick palace and temple tower; sun and moon race over in an arc, day/night flicker, palace lamps at night (~250 YEARS, CHOLA CAPITAL)', draw: (lt) => {
    const HZ = 1180, OX0 = 190, OX1 = 890, OY = 610;
    const cyc = (lt * 0.667 + 0.717) % 1, sunH = Math.sin(TAU * cyc), nt = clamp(0.5 - sunH * 1.6);
    const sky = GOLDSKY.map((c, i) => P.mix(c, NIGHTSKY[i], nt));
    plainBg(lt, { sky, y: HZ, sun: null, palms: false });
    bands(sky, -300, HZ - 26, lt);
    for (let i = 0; i < 50; i++) { const a = nt * (0.4 + 0.4 * Math.sin(lt * 4 + i)); if (a > 0.02) { ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(OX0 + rnd(i) * (OX1 - OX0), OY + rnd(i + 40) * 480, 4, 4); } }
    // sun (day half) and moon (night half) racing over one arc inside the doorway
    const arc = (p) => { const a = Math.PI * p; return [540 - Math.cos(a) * 330, 1150 - Math.sin(a) * 440]; };
    if (cyc < 0.5) { const [sx, sy] = arc(cyc / 0.5); glow(sx, sy, 190, '251,227,161', 0.55); disc(sx, sy, 62, '#FBE3A1'); }
    else { const [mx, my] = arc((cyc - 0.5) / 0.5); glow(mx, my, 140, '241,230,200', 0.35); disc(mx, my, 44, MOON); disc(mx + 15, my - 8, 38, sky[1]); }
    ctx.fillStyle = P.mix(HAZE, VIOLET, nt); ctx.fillRect(-300, HZ - 26, W + 600, 26);
    // the city inside: temple tower, palace, houses, the road
    templeTower(640, HZ, 0.56, lt, { night: nt > 0.5, glow: 1 - nt });
    palace(330, HZ + 30, 0.44, { dark: nt * 0.5 });
    palmyra(810, HZ + 10, 0.32, lt, P.mix(PALMD, INDIGO, nt));
    for (const [hx, k] of [[250, 0], [420, 1], [700, 0], [840, 1]]) { const col = P.mix(k ? '#C98A5E' : '#B9A48A', INDIGO, nt * 0.5); ctx.fillStyle = col; ctx.fillRect(hx - 48, HZ + 60, 96, 66); poly([[hx - 60, HZ + 62], [hx + 60, HZ + 62], [hx, HZ + 22]], P.mix(TILE, INDIGO, nt * 0.5)); }
    poly([[-300, HZ + 126], [1380, HZ + 126], [1380, 2200], [-300, 2200]], P.mix(EARTH, INDIGO, nt * 0.45));
    poly([[505, HZ + 126], [575, HZ + 126], [790, 1600], [290, 1600]], P.mix('#D8B27C', INDIGO, nt * 0.45));
    // tiny faceless townsfolk on the road (day)
    if (nt < 0.6) for (let i = 0; i < 4; i++) { const u = (lt * 0.08 + i * 0.25) % 1; const y = lerp(HZ + 140, 1440, u); P.person(lerp(540, 540 + (i % 2 ? 110 : -110), u), y, 0.06 + u * 0.16, { col: P.mix(CLOTHD, '#6A5A48', i % 2), pose: 'march', t: lt + i }); }
    wash(INDIGO, nt * 0.35, OY - 100, H + 300);
    palaceLamps(330, HZ + 30, 0.44, nt, null, lt);
    // THE GATEWAY (foreground frame): masonry pylons, deep reveals, a granite lintel, plain stepped tiers above
    const gc = P.mix(STONE, '#4C4766', nt * 0.75), gcD = P.mix(STONED, '#3A3550', nt * 0.75), jn = P.mix(JOINT, '#1C1E33', nt * 0.6);
    const gr = P.mix(GRANITE, '#4C4766', nt * 0.75), grD = P.mix(GRANITED, '#2A2840', nt * 0.75);
    masonry(-300, OY, OX0, 1640, 150, 84, gc, gcD, jn);
    masonry(OX1, OY, 1380, 1640, 150, 84, gc, gcD, jn);
    poly([[OX0, OY], [OX0 + 46, OY + 40], [OX0 + 46, 1580], [OX0, 1640]], grD);                 // left reveal (shade)
    poly([[OX1, OY], [OX1 - 34, OY + 40], [OX1 - 34, 1580], [OX1, 1640]], P.mix('#9A8A72', INDIGO, nt * 0.6)); // right reveal
    ctx.fillStyle = gr; ctx.fillRect(OX0 - 40, OY, 40, 1040); ctx.fillRect(OX1, OY, 40, 1040);  // jamb pilasters
    ctx.fillStyle = grD; ctx.fillRect(OX0 - 12, OY, 12, 1040); ctx.fillRect(OX1 + 28, OY, 12, 1040);
    ctx.fillStyle = gr; ctx.fillRect(-300, OY - 150, W + 600, 150);
    ctx.fillStyle = grD; ctx.fillRect(-300, OY - 30, W + 600, 30); ctx.fillRect(-300, OY - 150, W + 600, 16);
    ctx.fillStyle = P.mix('#E2D8C2', '#5A5478', nt * 0.75); ctx.fillRect(-300, OY - 134, W + 600, 10);
    gateTiers(540, OY - 150, 1400, 4, 110, gr, grD);
    // threshold step + ground outside
    poly([[-300, 1640], [1380, 1640], [1380, 2200], [-300, 2200]], P.mix(EARTHD, INDIGO, nt * 0.5));
    ctx.fillStyle = P.mix(GRANITE, INDIGO, nt * 0.5); ctx.fillRect(OX0 - 40, 1580, OX1 - OX0 + 80, 60);
    P.tag('~250 YEARS', 540, 230, lt, t250, { bg: MAROON, size: 82 });
    P.tag('CHOLA CAPITAL', 560, 420, lt, tChola, { bg: '#8E5A1E', size: 64, rot: 0.03 });
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ================= b3: the Cholas fall, the city empties =================
  const tFall = Wd('fall', 6) - b3, tEmpty = Wd('empties', 6) - b3, tOut = tEmpty + 0.35;
  cue(b3 + tFall - 0.05, 'rumble', { gain: 0.12 });
  add({ id: 'b3-fall', at: b3, cam: [560, 1100], zoom: 0.03, note: 'violet dusk: wall + gate mid-left, dark palace roofs behind; faceless people with bundles file out of the gate and away along a winding road to the horizon; the last palace lamp goes out (CHOLAS FALL, CITY EMPTIES)', draw: (lt) => {
    const HZ = 1000, GY = 1250;
    plainBg(lt, { sky: DUSK, y: HZ, sun: null, palms: false });
    glow(900, HZ - 20, 420, '230,140,120', 0.35);
    ctx.fillStyle = '#6E5A7E'; ctx.fillRect(-300, HZ - 30, W + 600, 30);
    templeTower(600, HZ, 0.6, lt, { night: true });
    palmyra(980, HZ + 6, 0.36, lt, '#2A2438'); palmyra(1040, HZ + 4, 0.28, lt + 1, '#2A2438');
    poly([[-300, HZ], [1380, HZ], [1380, 2200], [-300, 2200]], '#5A3A44');
    palace(260, GY - 150, 0.62, { dark: 0.75 });
    // last lamp: on, flickers, goes out
    const lampA = lt < tOut ? 1 : clamp(1 - (lt - tOut) / 0.3);
    palaceLamps(260, GY - 150, 0.62, lampA * (lt > tOut - 0.3 ? 0.7 + 0.3 * Math.sin(lt * 40) : 1), 5, lt);
    cityWall(380, GY, 0.8, lt, { gateX: 0, tint: ['#3A2E50', 0.5] });
    wash('#2E2448', 0.12, HZ - 700, GY + 20);
    // road: from the gate, curving toward us, then away to the right horizon
    const P0 = [380, GY + 4], P1 = [700, 1330], P2 = [930, HZ + 6];
    const bz = (u) => [lerp(lerp(P0[0], P1[0], u), lerp(P1[0], P2[0], u), u), lerp(lerp(P0[1], P1[1], u), lerp(P1[1], P2[1], u), u)];
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = bz(i / 40); const w = 4 + (y - HZ) * 0.3; i ? ctx.lineTo(x + w, y) : ctx.moveTo(x + w, y); }
    for (let i = 40; i >= 0; i--) { const [x, y] = bz(i / 40); const w = 4 + (y - HZ) * 0.3; ctx.lineTo(x - w, y); }
    ctx.closePath(); ctx.fillStyle = '#9A7488'; ctx.fill();
    // the file of people walking out (pure function of time: each walker at u = start + speed*lt)
    for (let i = 7; i >= 0; i--) {
      const u = 0.04 + i * 0.125 + lt * 0.035; if (u > 0.985) continue;
      const [x, y] = bz(u), s = 0.05 + clamp((y - HZ) / 300) * 0.27;
      ctx.save(); ctx.globalAlpha = clamp((0.985 - u) / 0.1);
      walker(x, y, s, lt, i, i % 3 ? '#2E2438' : '#3A2E48');
      ctx.restore();
    }
    scrub(70, 1500, 1.1, '#2C2A36'); scrub(1000, 1460, 0.9, '#2C2A36');
    palmyra(1010, 1560, 0.75, lt, '#211C2C');
    P.tag('CHOLAS FALL', 470, 250, lt, tFall, { bg: VIOLET, size: 78 });
    P.tag('CITY EMPTIES', 600, 430, lt, tEmpty, { bg: '#2E2448', size: 70, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b4: the palace sinks into a mound (+ SILENT BEAT) =================
  const tMound = Wd('mound', 7) - b4, tName = Math.min(tMound + 0.45, BEAT0 - b4 - 0.45);
  cue(b4 + 0.35, 'rumble', { gain: 0.1 });
  add({ id: 'b4-mound', at: b4, cam: [540, 1150], zoom: 0.03, note: 'night under a big moon: the brick palace sinks into the earth and a grassy mound swells over it; temple tower far right; SILENT BEAT: only grass in the wind and clouds over the moon (PALACE -> MOUND, MAALIGAIMEDU)', draw: (lt) => {
    const HZ = 1060, GY = 1330, PX = 520, PS = 0.95;
    const MX = 270, MY = 650;
    plainBg(lt, { sky: NIGHTSKY, y: HZ, night: true, moon: [MX, MY, 120], palms: false });
    glow(MX, MY, 330, '241,230,200', 0.2);
    // drifting cloud bands across the moon
    for (let i = 0; i < 3; i++) {
      const cx = -400 + ((lt * (34 + i * 10) + i * 520) % 1900), cy = 560 + i * 110;
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = i % 2 ? '#3A3456' : '#4A3E62'; ctx.beginPath();
      for (let k = 0; k < 4; k++) { const ex = cx + k * 90, rr = 46 + 18 * rnd(i * 4 + k); ctx.moveTo(ex + rr * 2, cy); ctx.ellipse(ex, cy - (k % 2) * 16, rr * 2, rr * 0.7, 0, 0, TAU); }
      ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#3A3456'; ctx.fillRect(-300, HZ - 30, W + 600, 30);
    templeTower(870, HZ, 0.42, lt, { night: true });
    palmyra(110, HZ + 6, 0.32, lt, '#16182A');
    poly([[-300, HZ], [1380, HZ], [1380, 2200], [-300, 2200]], '#3E2E38');
    // the palace sinking (clipped at the ground line)
    const sink = eio(seg(lt, 0.35, 2.0));
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, GY - 6 + 300); ctx.clip();
    palace(PX, GY + sink * 560 * PS, PS, { dark: 0.55 });
    ctx.restore();
    // the mound swelling over it
    const mh = lerp(10, 210, eio(seg(lt, 0.6, 2.2))), mw = 470;
    ctx.beginPath(); ctx.moveTo(PX - mw - 120, GY + 30);
    for (let i = 0; i <= 30; i++) { const k = i / 30, x = PX - mw + k * mw * 2; ctx.lineTo(x, GY + 6 - Math.sin(k * Math.PI) ** 0.8 * mh); }
    ctx.lineTo(PX + mw + 120, GY + 30); ctx.closePath(); ctx.fillStyle = '#4C5034'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(PX - mw - 120, GY + 30);
    for (let i = 0; i <= 30; i++) { const k = i / 30, x = PX - mw + k * mw * 2; ctx.lineTo(x, GY + 6 - Math.sin(k * Math.PI) ** 0.8 * mh * 0.55 + 10); }
    ctx.lineTo(PX + mw + 120, GY + 30); ctx.closePath(); ctx.fillStyle = '#5A4A34'; ctx.fill();
    // moonlit rim on the mound
    ctx.beginPath(); for (let i = 0; i <= 30; i++) { const k = i / 30, x = PX - mw + k * mw * 2; const y = GY + 6 - Math.sin(k * Math.PI) ** 0.8 * mh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = 'rgba(241,230,200,0.35)'; ctx.lineWidth = 5; ctx.stroke();
    // grass + scrub growing over the mound, waving in the wind
    const grow = seg(lt, 0.9, 2.4);
    for (let i = 0; i < 46; i++) {
      const k = 0.04 + rnd(i * 3.3) * 0.92, x = PX - mw + k * mw * 2, y = GY + 8 - Math.sin(k * Math.PI) ** 0.8 * mh;
      const h = (26 + rnd(i) * 40) * grow, sw = Math.sin(lt * 2.1 + i * 0.7) * 10 * grow;
      if (h > 1) stroke([[x, y], [x + sw * 0.4, y - h * 0.5], [x + sw, y - h]], i % 3 ? '#8A8A4A' : GRASS, 5);
    }
    if (grow > 0) { scrub(PX - 250, GY - mh * 0.5, 0.45 * grow, '#3E4A2C'); scrub(PX + 230, GY - mh * 0.55, 0.5 * grow, '#3E4A2C'); }
    // foreground grass band waving (the only motion in the silent beat)
    poly([[-300, 1470], [1380, 1450], [1380, 2200], [-300, 2200]], '#3A2C38');
    for (let i = 0; i < 64; i++) {
      const x = -30 + i * 18 + rnd(i) * 10, h = 80 + rnd(i * 7) * 110, sw = Math.sin(lt * 1.6 + i * 0.32) * 26 + Math.sin(lt * 3.1 + i) * 5;
      poly([[x - 7, 1490], [x + 7, 1490], [x + sw * 0.5 + 3, 1490 - h * 0.55], [x + sw, 1490 - h], [x + sw * 0.5 - 4, 1490 - h * 0.5]], i % 4 ? '#55553A' : (i % 3 ? '#7A7044' : '#8E8A5A'));
    }
    wash('#1C1E33', 0.05, -300, H + 300);
    P.tag('PALACE → MOUND', 540, 240, lt, tMound, { bg: BRICKD, size: 76 });
    tag2('MAALIGAIMEDU', '(PALACE MOUND)', 600, 430, lt, tName, { bg: '#4C5034', s1: 50, s2: 36, rot: 0.03 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b5: British engineers need stone =================
  const tBrit = Wd('British', 8) - b5, tNeed = Wd('stone', 8) - b5, tDam = Wd('Kollidam', 8) - b5 - 0.6;
  cue(b5 + tBrit - 0.05, 'slide', { gain: 0.12 });
  cue(b5 + tNeed, 'drum', { gain: 0.14 });
  add({ id: 'b5-engineers', at: b5, cam: [560, 1150], zoom: 0.035, note: 'sepia-rose 1800s on the wide sandy Kollidam bed: a faceless engineer (white coat, pith helmet) unrolls a BLANK plan on a trestle table; a dashed cream dam line draws itself across the river; empty bullock carts wait (UNDER BRITISH RULE, NEED STONE)', draw: (lt, d) => {
    const HZ = 900;
    plainBg(lt, { sky: SEPIA, y: HZ, sun: [820, 640, 80], sunCol: '#F6E2C4' });
    kollidam(lt, { y: HZ + 30, dam: 0 });
    // dashed cream dam line drawing itself across the river
    const dp = eio(seg(lt, tDam, tDam + 1.6));
    if (dp > 0) {
      const g = kollidam.geom({ y: HZ + 30 }), yd = g.Y(0.34), hw = g.half(0.34) * 1.08 + 30, xa = g.vx - hw, xb = g.vx + hw;
      stroke([[xa, yd + 6], [xa, yd - 46]], WOOD, 6); if (dp > 0.98) stroke([[xb, yd + 6], [xb, yd - 46]], WOOD, 6);   // survey pegs
      ctx.save(); ctx.setLineDash([30, 20]); ctx.lineCap = 'round';
      stroke([[xa, yd + 6], [lerp(xa, xb, dp), yd + 6]], 'rgba(60,40,30,0.35)', 12);
      stroke([[xa, yd], [lerp(xa, xb, dp), yd]], '#F6ECD2', 12);
      ctx.restore();
    }
    // near bank (where the engineer stands): pale sand strip
    poly([[-300, 1330], [1380, 1290], [1380, 2200], [-300, 2200]], '#D9B98A');
    poly([[-300, 1330], [1380, 1290], [1380, 1306], [-300, 1346]], '#C49E6E');
    // empty bullock carts waiting on the bank (left) + idle cart-men
    cart(290, 1318, 0.3, lt); cart(150, 1440, 0.5, lt);
    worker(420, 1330, 0.2, lt, { col: CLOTH, flip: true }); worker(70, 1470, 0.34, lt, { col: CLOTHD });
    // trestle table with the blank plan unrolling
    const TX = 650, TY = 1500, ts = 1.0, top = TY - 176 * ts;
    trestle(TX, TY, ts);
    poly([[TX - 200, top], [TX + 200, top], [TX + 180, top - 40], [TX - 220, top - 40]], '#7A5A40');   // table top (seen slightly from above)
    const un = eo(seg(lt, 0.2, 1.6)), pw = lerp(30, 360, un), x1 = TX + 180, x0 = x1 - pw;
    poly([[x0 + 6, top - 4], [x1, top - 4], [x1 - 18, top - 36], [x0 - 12, top - 36]], '#F3E9D2');          // the BLANK plan
    ctx.save(); ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.rect(x0, top - 40, pw, 40); ctx.clip();
    stroke([[x1 - 330, top - 14], [x1 - 40, top - 14]], 'rgba(90,110,130,0.7)', 3); stroke([[x1 - 300, top - 26], [x1 - 70, top - 26]], 'rgba(90,110,130,0.5)', 3);
    ctx.restore();
    oval(x0 - 4, top - 20, 13, 20, '#E6D8B8'); oval(x0 - 4, top - 20, 5, 9, '#C9B896');                    // the roll
    // engineer, side view, facing the table/river (left), one arm out over the plan
    engineer(910, 1560, 0.95, lt, { flip: true, pose: lt > 0.8 ? 'point' : 'stand' });
    palmyra(1010, 1300, 0.5, lt, '#5A4438');
    P.tag('UNDER BRITISH RULE', 540, 240, lt, tBrit, { bg: '#5C3A2E', size: 62 });
    P.tag('NEED STONE', 560, 420, lt, tNeed, { bg: MAROON, size: 78, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
}
