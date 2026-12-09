// v52 part A: lines 0-4 (0 .. L(5)). AAZHI 38 #20 Tiruppur: Tiruppur Kumaran ('Kodi Kaatha Kumaran').
// Episode device: THE CLOSED FIST + THE LATHI SHADOWS. Before line 8 the cloth is only 'a cloth' (bunched cream-grey, colours hidden).
// a1-fist    0.00              low angle close-up: dark fist gripping a bunched cream-grey cloth on a short stick against a pale
//                              winter sky; long lathi SHADOWS already sweeping across; dust specks; orange burst + flash + shake.
// a1b-police Wd(police,0)-.05  low angle, backlit row of khaki police with dark red turbans raising long lathis against the sun.
// a2-cloth   Wd(holding,0)-.1  extreme close on the cloth folds in the fist, wind tugs, warm flash (WHY?).
// a3-mini    L(1)-0.5          drawMini (ep 20) over the Tiruppur poster (cotton bolls, teal Noyyal, low hills, dawn) + STOP 20 ticket.
// a4-zoom    Wd(Stop,1)+0.3    drawZoom ep 20.
// a5-1932    L(2)              dawn, narrow town street of low tiled houses, morning light slanting across; a lone faceless young man
//                              in white khadi walks toward camera, bunched pale cloth on a short stick under his arm (JANUARY 1932, KUMARAN, 27).
// a6-ban     L(3)              wide Noyyal riverbank, small line of white marchers; foreground post with a blank notice, a red X
//                              slams onto it (NOYYAL RIVER, BRITISH BAN).
// a7-front   L(4)              side mid shot tracking Kumaran at the head of the line, fist raised gripping the bunched cloth,
//                              wind tugs it; very slow push; a long shadow edges in at the end (IN FRONT).
// Export for worker C:
//   fistScene(lt, o)  the a1 composition (moving at lt=0). Options: o.hit = time of a shake (omit = none), o.shadows 0..1 lathi
//                     shadow strength (default 1), o.dark 0..1 = near darkness with a single shaft of light on the fist,
//                     o.zoom (default 1) + o.focus [x,y] (default [560,1020] = fist centre; the cloth sits at ~[560,730]),
//                     o.wind (default 1). Draws its own sky; does NOT call grain/border.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const BOLL = '#F4F0E6', STEM = '#5E6B3A', RIVER = '#3E8C8A', RIVER_DK = '#2F7372', EARTH = '#9A5A3C', EARTH_DK = '#7C4630';
const HILL = '#6E7C8C', HILL_LT = '#8C99A6', PEACH = '#F2C9A0', DUSK_BLUE = '#9FB4C7';
const KHADI = '#EDE6D6', KHADI_DK = '#CFC6B2', SKIN = '#3A2A22', SKIN_DK = '#22180F', SKIN_HI = '#5A4434';
const KHAKI = '#A88F5C', TURBAN = '#7A2A26', LATHI = '#C9A66B';
const CLOTH = '#CFC8BA', CLOTH_DK = '#A39B8C', CLOTH_FOLD = '#857D70', STICK = '#6B4E33';
const WALL = '#E8E0CF', WALL_SH = '#C9BFA9', TILE = '#A2492E', TILE_DK = '#7E3622', NOTICE = '#EFE7D4';
const SKY = [DUSK_BLUE, '#B4BDC3', '#CFC3B2', '#E6C6A6', PEACH];
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));
const band = (y0, y1, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); };

// ---------- shared helpers ----------
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// long lathi shadows swung from out of frame; one fill = union (no double darkening)
const SH = [[-260, -340, 0.95, 0.42, 1.9, 0.3, 46], [1340, -260, 2.2, 0.38, 2.3, 2.1, 52], [-320, 1050, -0.32, 0.3, 1.6, 4.0, 40], [1380, 1250, 3.5, 0.34, 2.0, 5.2, 44]];
function lathiShadows(lt, a = 1, n = 4) {
  if (a <= 0) return;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [px, py, base, amp, sp, ph, w] = SH[i], ang = base + amp * Math.sin(lt * sp + ph), dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, Ln = 3400;
    ctx.moveTo(px + nx * w * 0.5, py + ny * w * 0.5); ctx.lineTo(px + dx * Ln + nx * w * 2.4, py + dy * Ln + ny * w * 2.4);
    ctx.lineTo(px + dx * Ln - nx * w * 2.4, py + dy * Ln - ny * w * 2.4); ctx.lineTo(px - nx * w * 0.5, py - ny * w * 0.5); ctx.closePath();
  }
  ctx.fillStyle = `rgba(26,21,18,${0.6 * a})`; ctx.fill();
}
function dust(lt, n, seed, col = '232,220,200', a = 0.7, ymin = 0, ymax = H) {
  for (let i = 0; i < n; i++) {
    const sp = 0.4 + rnd(i + seed + 1), x = ((rnd(i + seed) * (W + 200) + lt * 34 * sp) % (W + 200)) - 100;
    const y = ymin + ((rnd(i + seed + 2) * (ymax - ymin) - lt * 22 * sp) % (ymax - ymin) + (ymax - ymin)) % (ymax - ymin), s = 3 + rnd(i + seed + 3) * 6;
    ctx.fillStyle = `rgba(${col},${a * (0.4 + 0.6 * Math.abs(Math.sin(lt * 1.7 + i)))})`; ctx.fillRect(x, y, s, s);
  }
}
// lumpy bunched cloth wad (cream-grey, dark folds), centred at x,y
function clothBunch(x, y, rx, ry, lt, wind = 1, seed = 0) {
  const pts = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU, k = 1 + 0.12 * Math.sin(3 * a + seed) + 0.07 * Math.sin(5 * a + seed * 2 + lt * 2.2 * wind) + 0.04 * Math.sin(9 * a + lt * 3.1 * wind);
    pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
  }
  ctx.save(); ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
  ctx.fillStyle = CLOTH; ctx.fill(); ctx.clip();
  ctx.fillStyle = CLOTH_DK; ctx.beginPath(); ctx.ellipse(x - rx * 0.55, y + ry * 0.2, rx * 0.7, ry * 1.1, 0.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = CLOTH_FOLD; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = rnd(i + seed) * TAU, r0 = 0.15 + rnd(i + seed + 5) * 0.3, sw = Math.sin(lt * 2.4 * wind + i) * 0.12;
    ctx.lineWidth = Math.max(3, rx * (0.03 + rnd(i + 9) * 0.03));
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx * r0, y + Math.sin(a) * ry * r0);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.6 + sw) * rx * 0.7, y + Math.sin(a + 0.6 + sw) * ry * 0.7, x + Math.cos(a + 1.1) * rx * 1.05, y + Math.sin(a + 1.1) * ry * 1.05); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,250,238,0.35)'; ctx.beginPath(); ctx.ellipse(x + rx * 0.35, y - ry * 0.45, rx * 0.4, ry * 0.22, -0.4, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
  ctx.strokeStyle = '#5E574C'; ctx.lineWidth = Math.max(2, rx * 0.03); ctx.lineJoin = 'round'; ctx.stroke();
}
// loose cloth end tugged by the wind (a tapering ribbon)
function clothTail(x, y, len, w, dir, lt, wind = 1) {
  const top = [], bot = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14, wv = Math.sin(lt * 6 * wind - k * 5) * 38 * k * wind, xx = x + dir * len * k, yy = y + wv - k * 30, ww = w * (1 - k * 0.6);
    top.push([xx, yy - ww / 2]); bot.push([xx, yy + ww / 2]);
  }
  ctx.beginPath(); top.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); bot.reverse().forEach(([a, b]) => ctx.lineTo(a, b)); ctx.closePath();
  ctx.fillStyle = CLOTH_DK; ctx.fill();
  ctx.strokeStyle = CLOTH_FOLD; ctx.lineWidth = Math.max(2, w * 0.06); ctx.beginPath(); top.forEach(([a, b], i) => { const yy = b + w * 0.35; i ? ctx.lineTo(a, yy) : ctx.moveTo(a, yy); }); ctx.stroke();
}
// the fist around a vertical stick, curled fingers toward the viewer, thumb over the top (origin = fist centre)
function fist(x, y, s, lt, o = {}) {
  const tr = Math.sin(lt * 31) * 1.4;
  ctx.save(); ctx.translate(x + tr, y); ctx.scale(s, s); ctx.lineCap = 'round';
  // forearm + khadi sleeve down to the bottom-left
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(60, 90); ctx.lineTo(-120, 760); ctx.lineTo(-390, 700); ctx.closePath(); ctx.fill();
  ctx.fillStyle = KHADI; ctx.beginPath(); ctx.moveTo(-150, 330); ctx.quadraticCurveTo(-40, 300, 40, 380); ctx.lineTo(-60, 1100); ctx.lineTo(-560, 1100); ctx.lineTo(-380, 380); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 10; for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(-330 + k * 90, 420 + k * 10); ctx.quadraticCurveTo(-300 + k * 90, 600, -360 + k * 80, 900); ctx.stroke(); }
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-370, 380); ctx.quadraticCurveTo(-170, 330, 40, 390); ctx.stroke();
  // the stick (short), above and below the fist
  ctx.fillStyle = STICK; ctx.fillRect(-17, -470, 34, 760); ctx.fillStyle = '#86664A'; ctx.fillRect(-17, -470, 9, 760);
  // cloth pinched in the fist, bunched above it
  if (!o.noCloth) {
    clothTail(120, -300, 470, 120, 1, lt, o.wind ?? 1);
    ctx.fillStyle = CLOTH_DK; ctx.beginPath(); ctx.moveTo(-120, -190); ctx.quadraticCurveTo(-40, -90, -100, -40); ctx.lineTo(110, -40); ctx.quadraticCurveTo(70, -110, 140, -200); ctx.closePath(); ctx.fill();
    clothBunch(0, -290, 210, 175, lt, o.wind ?? 1, 2);
    ctx.fillStyle = STICK; ctx.fillRect(-17, -500, 34, 60); // stick tip peeking out
  }
  // heel of the palm (left) + four curled fingers stacked + thumb over the top
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(-175, -110, 120, 250, 50); ctx.fill();
  const F = [[-150, -82, 300, 66], [-155, -14, 310, 66], [-150, 54, 290, 62], [-140, 118, 250, 54]];
  F.forEach(([fx, fy, fw, fh], i) => {
    ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.roundRect(fx, fy + 6, fw, fh, fh / 2); ctx.fill();
    ctx.fillStyle = i % 2 ? SKIN : '#40302A'; ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh - 6, (fh - 6) / 2); ctx.fill();
    ctx.strokeStyle = SKIN_HI; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx + 40, fy + 8); ctx.lineTo(fx + fw - 30, fy + 8); ctx.stroke();
    ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx + fw * 0.62, fy + 8); ctx.lineTo(fx + fw * 0.6, fy + fh - 10); ctx.stroke(); // knuckle crease
  });
  ctx.save(); ctx.translate(-160, -110); ctx.rotate(-0.08);
  ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.roundRect(0, 8, 250, 62, 31); ctx.fill();
  ctx.fillStyle = '#4A372C'; ctx.beginPath(); ctx.roundRect(0, 0, 250, 60, 30); ctx.fill();
  ctx.fillStyle = SKIN_HI; ctx.beginPath(); ctx.ellipse(205, 22, 26, 14, 0, 0, TAU); ctx.fill(); // thumbnail, flat
  ctx.restore();
  // rim light from the sky on the top edges
  ctx.strokeStyle = 'rgba(242,201,160,0.55)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-170, -100); ctx.quadraticCurveTo(-60, -135, 80, -130); ctx.stroke();
  ctx.restore();
}

// ---------- a1 THE FIST (exported for the end question + loop) ----------
export function fistScene(lt, o = {}) {
  const [sx, sy] = o.hit != null ? P.shk(lt, o.hit, 30, 0.5) : [0, 0], z = o.zoom ?? 1, wind = o.wind ?? 1, dark = clamp(o.dark ?? 0);
  ctx.save(); ctx.translate(sx, sy);
  P.bg(lt, { bands: SKY, sun: [300, 520, 120], sunCol: '#FBEBD0', horizon: 1500 });
  // low hills + rooftops far below (low angle)
  P.hills(1500, HILL_LT, 2.2, 40); P.hills(1560, HILL, 4.1, 30);
  band(1600, H + 300, EARTH_DK);
  // drifting thin cloud streaks
  ctx.fillStyle = 'rgba(246,236,210,0.55)';
  for (let i = 0; i < 4; i++) { const x = ((rnd(i + 30) * 1400 + lt * 18) % 1500) - 250, y = 240 + i * 190; ctx.beginPath(); ctx.roundRect(x, y, 260 + rnd(i) * 200, 20, 10); ctx.fill(); }
  const [fx, fy] = o.focus || [560, 1020];
  ctx.save(); ctx.translate(560, 1020); ctx.scale(z, z); ctx.translate(-fx, -fy);
  fist(560, 1020, 1, lt, { wind });
  ctx.restore();
  lathiShadows(lt, o.shadows ?? 1);
  dust(lt, 46, 3, '238,226,206', 0.75 * (1 - dark));
  if (dark > 0) {
    // near darkness: everything black except one slanting shaft onto the fist
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600);
    ctx.moveTo(180, -300); ctx.lineTo(520, -300); ctx.lineTo(900, 1500); ctx.lineTo(300, 1500); ctx.closePath();
    ctx.fillStyle = `rgba(10,9,14,${0.93 * dark})`; ctx.fill('evenodd');
    ctx.globalAlpha = 0.5 * dark; ctx.beginPath(); ctx.moveTo(180, -300); ctx.lineTo(520, -300); ctx.lineTo(900, 1500); ctx.lineTo(300, 1500); ctx.closePath();
    const g = ctx.createLinearGradient(0, -300, 0, 1500); g.addColorStop(0, 'rgba(10,9,14,0)'); g.addColorStop(1, 'rgba(10,9,14,0.9)'); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
    dust(lt, 30, 61, '243,226,190', 0.8 * dark, 0, 1500);
  }
  ctx.restore();
  P.vignette(0.45 + 0.3 * dark);
}

// ---------- a1b police row (backlit) ----------
function policeman(x, y, s, lt, ph) {
  const col = P.mix(KHAKI, '#1A1512', 0.5);
  P.person(x, y, s, { col, pose: 'raise', t: lt });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = P.mix(TURBAN, '#1A1512', 0.25); ctx.beginPath(); ctx.roundRect(-42, -398, 84, 62, 18); ctx.fill(); // tall wrapped turban
  ctx.beginPath(); ctx.ellipse(0, -340, 44, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(KHAKI, '#1A1512', 0.62); ctx.fillRect(-46, -168, 92, 18); // belt
  // the lathi from the raised hand, rising and swaying
  const a = -1.15 + 0.5 * eo(clamp((lt - ph) / 0.35)) + Math.sin(lt * 4 + ph * 3) * 0.08;
  ctx.translate(70, -380); ctx.rotate(a);
  ctx.strokeStyle = P.mix(LATHI, '#1A1512', 0.35); ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(300, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(251,235,208,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -5); ctx.lineTo(290, -5); ctx.stroke();
  ctx.restore();
}
function policeScene(lt) {
  P.bg(lt, { bands: ['#B6C4CE', '#D3CDBE', '#ECD2B2', PEACH], sun: [540, 880, 230], sunCol: '#FDF1DA', horizon: 1500 });
  glow(540, 880, 760, '253,241,218', 0.55);
  P.hills(1450, P.mix(HILL, PEACH, 0.35), 3.3, 50);
  band(1560, H + 300, P.mix(EARTH, '#1A1512', 0.3));
  // long shadows of the row stretching to camera
  ctx.fillStyle = 'rgba(26,21,18,0.5)';
  for (const x of [130, 330, 540, 760, 960]) { ctx.beginPath(); ctx.moveTo(x - 40, 1640); ctx.lineTo(x + 40, 1640); ctx.lineTo(x + (x - 540) * 1.4 + 140, 2300); ctx.lineTo(x + (x - 540) * 1.4 - 140, 2300); ctx.closePath(); ctx.fill(); }
  const R = [[140, 1640, 1.55, 0.05], [960, 1650, 1.6, 0.12], [340, 1610, 1.75, 0.0], [760, 1620, 1.8, 0.08], [545, 1600, 1.95, 0.02]];
  R.forEach(([x, y, s, ph]) => policeman(x, y, s, lt, ph));
  lathiShadows(lt + 0.6, 0.5, 2);
  dust(lt, 40, 17, '253,241,218', 0.6, 900, 1800);
}

// ---------- a3 Tiruppur travel poster ----------
function cotton(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(lt * 1.3 + x) * 0.03);
  ctx.strokeStyle = STEM; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -120, 4, -230); ctx.stroke();
  for (const [bx, by] of [[-60, -170], [52, -140], [-34, -90], [6, -240], [64, -215]]) {
    ctx.beginPath(); ctx.moveTo(0, by + 30); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = STEM; ctx.beginPath(); ctx.ellipse(bx, by + 14, 22, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = BOLL; for (const [dx, dy] of [[-12, -4], [12, -4], [0, -16], [0, 4]]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, 17, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
function tiruppurPoster(lt) {
  P.bg(lt, { bands: SKY, sun: [760, 600, 150], sunCol: '#FBE3C0', horizon: 1000 });
  P.hills(900, HILL_LT, 1.4, 90); P.hills(970, HILL, 2.6, 70);
  band(990, H + 300, EARTH);
  ctx.fillStyle = RIVER; ctx.beginPath(); ctx.moveTo(-300, 1060); ctx.quadraticCurveTo(300, 1000, 620, 1090); ctx.quadraticCurveTo(900, 1170, W + 300, 1120);
  ctx.lineTo(W + 300, 1220); ctx.quadraticCurveTo(880, 1280, 600, 1190); ctx.quadraticCurveTo(300, 1110, -300, 1160); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(234,242,228,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(140 + lt * 10, 1090); ctx.quadraticCurveTo(420, 1080, 620, 1130); ctx.stroke();
  for (let i = 0; i < 8; i++) { ctx.fillStyle = EARTH_DK; ctx.fillRect(-300, 1260 + i * i * 9 + i * 30, W + 600, 6); }
  for (let i = 0; i < 9; i++) cotton(40 + i * 125 + (i % 2) * 30, 1430 + (i % 3) * 60, 0.9 + (i % 2) * 0.2, lt);
  cotton(70, 1860, 2.0, lt); cotton(1000, 1840, 1.8, lt);
}

// ---------- a5 the town street at dawn ----------
const VP = [540, 960];
function house(side, z0, z1, h, col) {
  // a block on one side of the street between depths z0..z1 (1 = near, 0 = vanishing point)
  const X = (z, k) => VP[0] + side * (120 + k * 900) * z, Y = (z, v) => VP[1] + v * z;
  const xa = X(z0, 1), xb = X(z1, 1), ga = Y(z0, 560), gb = Y(z1, 560), ta = Y(z0, 560 - h), tb = Y(z1, 560 - h);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(xa, ga); ctx.lineTo(xb, gb); ctx.lineTo(xb, tb); ctx.lineTo(xa, ta); ctx.closePath(); ctx.fill();
  // red-tile roof overhang
  const ra = Y(z0, 560 - h - 150), rb = Y(z1, 560 - h - 150), oa = X(z0, 1.12), ob = X(z1, 1.12);
  ctx.fillStyle = TILE; ctx.beginPath(); ctx.moveTo(oa, ta + 20 * z0); ctx.lineTo(ob, tb + 20 * z1); ctx.lineTo(xb, rb); ctx.lineTo(xa, ra); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = TILE_DK; ctx.lineWidth = Math.max(1.5, 6 * z0);
  for (let k = 1; k < 4; k++) { const f = k / 4; ctx.beginPath(); ctx.moveTo(lerp(oa, xa, f), lerp(ta + 20 * z0, ra, f)); ctx.lineTo(lerp(ob, xb, f), lerp(tb + 20 * z1, rb, f)); ctx.stroke(); }
  // a blank dark doorway
  const zm = lerp(z0, z1, 0.45), zn = lerp(z0, z1, 0.65);
  ctx.fillStyle = '#4A3226'; ctx.beginPath(); ctx.moveTo(X(zm, 1), Y(zm, 560)); ctx.lineTo(X(zn, 1), Y(zn, 560)); ctx.lineTo(X(zn, 1), Y(zn, 560 - h * 0.7)); ctx.lineTo(X(zm, 1), Y(zm, 560 - h * 0.7)); ctx.closePath(); ctx.fill();
}
function walkerFront(x, y, s, t, o = {}) {
  const step = Math.sin(t * 6.2), bob = Math.abs(Math.cos(t * 6.2)) * 6;
  ctx.save(); ctx.translate(x, y - bob * s); ctx.scale(s, s); ctx.lineCap = 'round';
  // feet peeking below the dhoti
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(-26, -8 + Math.max(0, step) * -10, 20, 10, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(26, -8 + Math.max(0, -step) * -10, 20, 10, 0, 0, TAU); ctx.fill();
  // dhoti (white, ankle length) with a swinging pleat
  ctx.fillStyle = KHADI; ctx.beginPath(); ctx.moveTo(-50, -190); ctx.lineTo(50, -190); ctx.lineTo(62 + step * 8, -14); ctx.lineTo(-62 + step * 8, -14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(4, -180); ctx.lineTo(8 + step * 14, -18); ctx.stroke();
  // shirt (khadi) + arms
  ctx.fillStyle = KHADI; ctx.beginPath(); ctx.moveTo(-58, -186); ctx.lineTo(-62, -300); ctx.quadraticCurveTo(0, -322, 62, -300); ctx.lineTo(58, -186); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = KHADI; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(56, -292); ctx.lineTo(74, -200 - step * 6); ctx.stroke(); // free arm swings
  ctx.beginPath(); ctx.moveTo(-56, -292); ctx.lineTo(-74, -226); ctx.lineTo(-30, -214); ctx.stroke(); // arm clamping the stick
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(76, -192 - step * 6, 14, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-26, -214, 15, 0, TAU); ctx.fill();
  // stick with the bunched cloth, tucked under the left arm
  ctx.strokeStyle = STICK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-30, -160); ctx.lineTo(-104, -330); ctx.stroke();
  clothBunch(-104, -338, 34, 26, t, 0.5, 5);
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-58, -188); ctx.lineTo(58, -188); ctx.stroke();
  // faceless head
  ctx.fillStyle = SKIN; ctx.fillRect(-12, -334, 24, 20); ctx.beginPath(); ctx.arc(0, -362, 36, 0, TAU); ctx.fill();
  ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(0, -370, 37, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); // hair cap
  ctx.restore();
}
function streetScene(lt, d) {
  P.bg(lt, { bands: SKY, sun: [210, 560, 100], sunCol: '#FBEBD0', horizon: 1000 });
  P.hills(940, HILL_LT, 3, 40);
  band(960, H + 300, EARTH);
  // street floor: lighter centre strip
  ctx.fillStyle = '#B06C4A'; ctx.beginPath(); ctx.moveTo(VP[0] - 20, VP[1]); ctx.lineTo(VP[0] + 20, VP[1]); ctx.lineTo(VP[0] + 520, H + 200); ctx.lineTo(VP[0] - 520, H + 200); ctx.closePath(); ctx.fill();
  // houses from far to near, both sides; right side sunlit, left side in shade
  const Z = [0.08, 0.14, 0.22, 0.33, 0.48, 0.7, 1.05];
  for (let i = 0; i < Z.length - 1; i++) {
    const hl = 300 + (i % 3) * 50, hr = 280 + ((i + 1) % 3) * 60;
    house(-1, Z[i + 1], Z[i], hl, P.mix(WALL_SH, '#8C7E6A', 0.25 + 0.1 * (i % 2)));
    house(1, Z[i + 1], Z[i], hr, i % 2 ? WALL : '#E6D3B8');
  }
  // morning shafts falling across the street from the gaps (slanting light)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(242,201,160,0.13)';
  for (const [y0, w] of [[1120, 70], [1280, 110], [1520, 170]]) { ctx.beginPath(); ctx.moveTo(-300, y0); ctx.lineTo(W + 300, y0 + 260); ctx.lineTo(W + 300, y0 + 260 + w); ctx.lineTo(-300, y0 + w); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // the lone walker, toward camera (slow)
  const k = eio(clamp(lt / d)), y = lerp(1230, 1420, k), s = lerp(0.85, 1.25, k);
  ctx.fillStyle = 'rgba(26,21,18,0.35)'; ctx.beginPath(); ctx.ellipse(540 + 70 * s, y + 6, 90 * s, 16 * s, 0.1, 0, TAU); ctx.fill();
  walkerFront(540, y, s, lt);
  dust(lt, 30, 41, '246,226,196', 0.45, 800, 1500);
  P.vignette(0.35);
}

// ---------- a6 the Noyyal riverbank + banned notice ----------
function marcher(x, y, s, t, lead) {
  P.person(x, y, s, { col: KHADI, pose: 'march', t });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -318, 36, 0, TAU); ctx.fill(); // dark head (faceless)
  if (lead) { ctx.strokeStyle = STICK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(60, -250); ctx.lineTo(70, -470); ctx.stroke(); clothBunch(72, -480, 44, 34, t, 0.6, 7); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(62, -262, 18, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function riverScene(lt, tX) {
  P.bg(lt, { bands: SKY, sun: [250, 600, 120], sunCol: '#FBE3C0', horizon: 860 });
  P.hills(800, HILL_LT, 0.7, 80); P.hills(860, HILL, 5.2, 50);
  band(860, 960, STEM); // far bank scrub
  for (let i = 0; i < 12; i++) { ctx.fillStyle = P.mix(STEM, '#2E3A22', 0.4); ctx.beginPath(); ctx.ellipse(rnd(i + 70) * W, 880 + rnd(i + 71) * 40, 50 + rnd(i) * 40, 30, 0, 0, TAU); ctx.fill(); }
  band(950, 1130, RIVER);
  ctx.strokeStyle = 'rgba(234,242,228,0.5)'; ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) { const x = ((rnd(i + 90) * 1300 + lt * 40) % 1400) - 200, y = 985 + (i % 4) * 36; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y); ctx.stroke(); }
  band(1120, 1150, RIVER_DK);
  band(1150, H + 300, EARTH);
  ctx.fillStyle = EARTH_DK; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 3) * W, 1300 + rnd(i + 4) * 400, 70, 7);
  // the small line of marchers along the near bank, walking right
  const x0 = -120 + lt * 46;
  for (let i = 0; i < 9; i++) { const x = x0 + 470 - i * 76; if (x > -80 && x < W + 80) marcher(x, 1270, 0.42, lt + i * 0.13, i === 0); }
  // foreground: post with a blank notice (abstract strokes), a red X slams on
  ctx.fillStyle = '#5A4030'; ctx.fillRect(820, 820, 34, 1200);
  ctx.save(); ctx.translate(838, 900); ctx.rotate(0.04);
  ctx.fillStyle = 'rgba(26,21,18,0.4)'; ctx.fillRect(-170, -190, 360, 420);
  ctx.fillStyle = NOTICE; ctx.fillRect(-180, -210, 360, 420);
  ctx.fillStyle = '#9A9284'; ctx.fillRect(-130, -170, 260, 22);
  for (let i = 0; i < 9; i++) ctx.fillRect(-140, -110 + i * 34, 200 + rnd(i + 20) * 80, 10);
  ctx.fillStyle = '#5A4030'; ctx.beginPath(); ctx.arc(0, -190, 10, 0, TAU); ctx.fill();
  const k = P.pop(lt, tX, 0.3);
  if (k > 0) {
    ctx.save(); ctx.scale(lerp(1.6, 1, clamp(k)), lerp(1.6, 1, clamp(k))); ctx.globalAlpha = clamp(k * 2); ctx.strokeStyle = '#B3202F'; ctx.lineCap = 'round';
    ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-140, -160); ctx.lineTo(140, 170); ctx.moveTo(140, -160); ctx.lineTo(-140, 170); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  P.vignette(0.3);
}

// ---------- a7 side mid shot: Kumaran in front ----------
function kumaranSide(x, y, s, lt) {
  const st = Math.sin(lt * 4.4), bob = Math.abs(Math.cos(lt * 4.4)) * 10;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // back arm (swinging)
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 64; ctx.beginPath(); ctx.moveTo(-20, -820); ctx.lineTo(-60 - st * 50, -600); ctx.stroke();
  ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(-66 - st * 56, -560, 34, 0, TAU); ctx.fill();
  // dhoti: two legs under the cloth, front edge swings with the stride
  ctx.fillStyle = KHADI_DK; ctx.beginPath(); ctx.moveTo(-90, -520); ctx.lineTo(70, -520); ctx.lineTo(20 - st * 90, -20); ctx.lineTo(-150 - st * 60, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = KHADI; ctx.beginPath(); ctx.moveTo(-100, -520); ctx.lineTo(90, -520); ctx.lineTo(160 + st * 90, -20); ctx.lineTo(-30 + st * 60, -20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = KHADI_DK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -510); ctx.lineTo(60 + st * 70, -40); ctx.stroke();
  // torso (khadi shirt), slight forward lean
  ctx.fillStyle = KHADI; ctx.beginPath(); ctx.moveTo(-110, -500); ctx.lineTo(-100, -840); ctx.quadraticCurveTo(10, -890, 110, -830); ctx.lineTo(120, -500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = KHADI_DK; ctx.beginPath(); ctx.moveTo(-110, -500); ctx.lineTo(-100, -840); ctx.lineTo(-60, -850); ctx.lineTo(-70, -500); ctx.closePath(); ctx.fill();
  // head (faceless, dark), neck
  ctx.fillStyle = SKIN; ctx.fillRect(-10, -920, 60, 70);
  ctx.beginPath(); ctx.ellipse(30, -970, 64, 74, 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.ellipse(14, -992, 66, 58, 0.1, Math.PI * 0.85, Math.PI * 1.9); ctx.fill();
  // front arm raised forward, fist gripping the stick with the bunched cloth
  ctx.strokeStyle = KHADI; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(60, -820); ctx.lineTo(190, -720); ctx.stroke();
  ctx.strokeStyle = SKIN; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(190, -720); ctx.lineTo(300, -850); ctx.stroke();
  ctx.strokeStyle = STICK; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(312, -760); ctx.lineTo(312, -1180); ctx.stroke();
  clothTail(330, -1120, 260, 74, -1, lt * 1.2, 1.1);
  clothBunch(316, -1140, 96, 80, lt * 1.2, 1.1, 9);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.roundRect(270, -905, 84, 104, 30); ctx.fill();
  ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(320, -880 + i * 26); ctx.lineTo(352, -880 + i * 26); ctx.stroke(); }
  ctx.restore();
}
function frontScene(lt, d) {
  P.bg(lt, { bands: SKY, sun: [820, 520, 130], sunCol: '#FBEBD0', horizon: 1050 });
  // parallax: the camera tracks him, the world slides left
  ctx.save(); ctx.translate(-lt * 14, 0); P.hills(980, HILL_LT, 1.9, 80); ctx.restore();
  ctx.save(); ctx.translate(-lt * 30, 0); P.hills(1040, HILL, 3.7, 50); band(1040, 1140, RIVER);
  ctx.strokeStyle = 'rgba(234,242,228,0.5)'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = rnd(i + 50) * 1500 - 100, yy = 1066 + (i % 3) * 26; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 110, yy); ctx.stroke(); }
  ctx.restore();
  band(1140, H + 300, EARTH);
  ctx.fillStyle = EARTH_DK; for (let i = 0; i < 16; i++) { const x = ((rnd(i + 8) * 1400 - lt * 120) % 1400 + 1400) % 1400 - 160; ctx.fillRect(x, 1180 + rnd(i + 9) * 600, 90, 8); }
  // the line behind him, smaller and hazier
  for (let i = 0; i < 6; i++) { const s = 1.25 - i * 0.14, x = 360 - i * 120; marcher(x, 1310 + s * 40, s, lt + 0.4 + i * 0.13, false); }
  ctx.fillStyle = 'rgba(242,201,160,0.25)'; ctx.fillRect(-300, 700, W + 600, 900);
  kumaranSide(470, 2080, 1.28, lt);
  // the first long shadow edges in from the right at the end (toward line 5)
  const sk = eio(clamp((lt - (d - 0.9)) / 0.9));
  if (sk > 0) { ctx.fillStyle = `rgba(26,21,18,${0.6 * sk})`; ctx.beginPath(); ctx.moveTo(W + 300, 1200); ctx.lineTo(lerp(W + 300, 560, sk), 1500); ctx.lineTo(lerp(W + 300, 460, sk), 1620); ctx.lineTo(W + 300, 1420); ctx.closePath(); ctx.fill(); }
  dust(lt, 26, 77, '246,226,196', 0.4, 900, 1700);
  P.vignette(0.35);
}

// ---------- build ----------
export function buildA(add, cue) {
  const t = {
    police: Wd('police', 0), beat: Wd('beat', 0), holding: Wd('holding', 0), cloth: Wd('cloth', 0),
    stop: Wd('stop', 1), jan: Wd('january', 2), kum: Wd('kumaran', 2), noyyal: Wd('noyyal', 3), defy: Wd('defying', 3), ban: Wd('ban', 3),
    front: Wd('front', 4), grip: Wd('gripping', 4),
  };
  const HIT = 0.05;
  const a1b = t.police - 0.05, a2 = t.holding - 0.1, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3), a7 = L(4);

  // A1 · 0.0 HOOK: the fist and the sweeping lathi shadows
  add({ id: 'a1-fist', at: 0, cam: [560, 1000], zoom: 0.06, note: 'low angle close-up: dark faceless fist gripping a bunched cream-grey cloth on a short stick against a pale winter dawn sky, white khadi sleeve; long near-black lathi shadows already sweeping across; dust specks; orange burst + cream flash + shake at 0.05', draw: (lt) => {
    fistScene(lt + 0.4, { hit: HIT + 0.4 });
    P.burst(830, 420, lt, HIT, { col: P.G.orange, r: 360, n: 16 });
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), '#FFF0C8');
    P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.9 }); cue(HIT, 'rumble', { gain: 0.6, dur: 1.2 });

  // A1b · the police row raises lathis (backlit)
  add({ id: 'a1b-police', at: a1b, cam: [540, 1100], zoom: 0.1, note: 'low angle, backlit against a big pale sun: a row of five khaki police silhouettes with dark red turbans raise long bamboo lathis; long shadows stretch to camera; fast push', draw: (lt) => {
    policeScene(lt);
    const tb = t.beat - a1b; P.flash(lt < tb ? 0 : 0.3 * (1 - clamp((lt - tb) / 0.2)), '#FDF1DA');
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a1b, 'whoosh', { gain: 0.6 }); cue(t.beat, 'thud', { gain: 0.9 }); cue(t.beat + 0.02, 'slam', { gain: 0.45 });

  // A2 · extreme close on the cloth folds in the fist (WHY?)
  add({ id: 'a2-cloth', at: a2, cam: [560, 780], zoom: 0.05, note: 'extreme close: cloth folds bunched in the dark fist, wind tugs the loose end, lathi shadows slide over; warm (not crimson) flash on the cut; WHY? tag', draw: (lt) => {
    fistScene(lt + 1.7, { zoom: 1.9, focus: [580, 800], wind: 1.6, shadows: 0.8 });
    P.flash(0.45 * (1 - clamp(lt / 0.3)), '#F3D27A');
    P.tag('WHY?', 540, 300, lt, 0.2, { size: 120, bg: '#7A2A26', rot: -0.05 });
    P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 }); cue(a2 + 0.2, 'pop', { gain: 0.5 }); cue(t.cloth, 'thud', { gain: 0.4 });

  // A3 · mini map over the Tiruppur poster + STOP 20 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Tiruppur 20 / 38) over the dimmed Tiruppur travel poster: dawn peach to dusty blue sky, blue-grey low hills, teal Noyyal ribbon, red-brown earth, cotton plants with white bolls; STOP 20 / 38 ticket', draw: (lt) => {
    tiruppurPoster(lt);
    P.flash(0.55 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 20, lt, d: miniD, w: 620, h: 780, y: 780 });
    P.ticket(780, 1300, lt, t.stop - a3 - 0.1, 20);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(a3 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Tiruppur (ep 20)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 20, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · January 1932: the lone walker in the dawn street
  add({ id: 'a5-1932', at: a5, cam: [540, 1150], zoom: 0.035, note: 'dawn, narrow Tiruppur street of low whitewashed houses with red-tile roofs and blank dark doorways, slanting morning light; a lone faceless young man in white khadi shirt + dhoti walks slowly toward camera, a bunched pale cloth on a short stick tucked under his arm (JANUARY 1932, KUMARAN, 27)', draw: (lt, d) => {
    streetScene(lt, d);
    P.tag('JANUARY 1932', 540, 250, lt, t.jan - a5 + 0.15, { size: 66, bg: TILE_DK });
    P.tag('KUMARAN, 27', 540, 400, lt, t.kum - a5, { size: 58, bg: '#3A2A22', rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.35 }); cue(t.jan + 0.15, 'pop', { gain: 0.5 }); cue(t.kum, 'pop', { gain: 0.5 });

  // A6 · the march along the Noyyal + the banned notice
  add({ id: 'a6-ban', at: a6, cam: [600, 1050], zoom: 0.035, note: 'wide: small line of white-clad faceless marchers walks right along the teal Noyyal riverbank (leader holds the bunched pale cloth on a stick), blue-grey hills; foreground post with a blank notice (grey strokes, no letters) and a big red X slams onto it (NOYYAL RIVER, BRITISH BAN)', draw: (lt) => {
    riverScene(lt, t.defy - a6);
    P.tag('NOYYAL RIVER', 400, 250, lt, t.noyyal - a6, { size: 58, bg: RIVER_DK });
    P.tag('BRITISH BAN', 640, 400, lt, t.ban - a6 - 0.2, { size: 62, bg: '#7A1620', rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.3 }); cue(t.noyyal, 'pop', { gain: 0.45 }); cue(t.defy, 'slam', { gain: 0.7 }); cue(t.ban - 0.2, 'pop', { gain: 0.5 });

  // A7 · Kumaran in front, gripping the cloth
  add({ id: 'a7-front', at: a7, cam: [580, 950], zoom: 0.03, note: 'side mid shot tracking: faceless Kumaran in white khadi at the head of the line walks right, raised dark fist gripping the bunched cream-grey cloth on a short stick, wind tugs the loose end; marchers behind smaller; riverbank slides past; a long lathi-like shadow edges in at the end (IN FRONT)', draw: (lt, d) => {
    frontScene(lt, d);
    P.tag('IN FRONT', 540, 260, lt, t.front - a7, { size: 64, bg: '#3A2A22' });
    P.grain(); P.border();
  } });
  cue(a7, 'whoosh', { gain: 0.35 }); cue(t.front, 'pop', { gain: 0.5 }); cue(t.grip, 'drum', { gain: 0.4 }); cue(L(5) - 0.7, 'rumble', { gain: 0.35, dur: 0.8 });
}
