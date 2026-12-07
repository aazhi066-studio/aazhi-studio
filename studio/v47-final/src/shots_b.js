// Part B: lines 4-7 (L(4) .. L(8)), incl. the 1.0 s silent beat after line 7.  AAZHI 38 #15 Mayiladuthurai / Tranquebar.
// b1 saffron dusk: stern view of the tall dark-hulled East Indiaman (no flag) sailing out to the horizon, the ochre-cream fort
//    and a beached kattumaram in the foreground; at 'two' TWO lamp flames light in the stern window (TWO TAMILS).
// b2 lamplit desk: blank cream ledger (soft grey lines only) + quill + a two-wick clay lamp; through an arched doorway behind,
//    two small cream figures from behind look out at the dusk sea; flames brighten at 'Cathi' / 'Mari' (CATHI, MARI).
// b3 cold slate Copenhagen in light snow: red-brick stepped gables, a plain brick tower with a plain pointed spire, the ship
//    small at the quay (COPENHAGEN).
// b4 cold schoolroom: faceless teacher in black + white collar at a plain desk with a blank open book, tall window with snow,
//    the two cream figures from behind in the foreground, a small two-wick lamp on the desk corner (TO CONVERT).
// b5 snowy dusk: a plain brick church-like hall (no cross, no symbol), its double door slowly shuts on the warm light; the two
//    figures from behind; two clay lamps on the snow shrink at 'gave' and go out one after the other in the silence (1628, GAVE UP).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const FORT = '#E2C27A', FORT_DK = '#B8954E', FORT_WIN = '#6E5432';
const HULL = '#4A2F24', HULL_DK = '#33201A', HULL_HI = '#6A4634', SAILC = '#F1E6CC', SAIL_SH = '#D8C8A6';
const CLOTH = '#F3E9D2', CLOTH_SH = '#D6C7A6', HAIR = '#2A1C14', SKIN = '#6B4630';
const FL_GOLD = '#FFD15C', FL_CORE = '#F08A2A';
const BRICK = '#9C3B2C', BRICK_DK = '#6E2A20', BRICK_FAR = '#7E5A5E', SNOW = '#EEF1F4', SNOW_SH = '#C9D2DC';
const SLATE = ['#A4AFBC', '#8796A8', '#6B7C92', '#4C5D73'];
const DUSK = ['#F6D98E', '#F2BA6A', '#EA9A50', '#DC7A3E'];
const DUSK_SEA = ['#4E8784', '#366E70', '#25545A'];
const NIGHTS = ['#2C3650', '#344260', '#3F4E6C', '#4C5D73'];
const TEACH = '#1C1A22', PALE = '#E4CBB0';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
const bandsMix = (a, b, k) => a.map((c, i) => P.mix(c, b[i], k));
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// THE TWO LAMPS: one small oil-lamp flame. y = wick, k = size/brightness (0 = out, 1 = normal, >1 = bright).
function flame(x, y, s, k, lt, seed = 0) {
  if (k <= 0.02) return;
  const fl = 1 + Math.sin(lt * 11 + seed * 3) * 0.06 + Math.sin(lt * 17.3 + seed) * 0.04, sw = Math.sin(lt * 3.1 + seed) * 0.08;
  const h = 64 * s * k * fl, w = 20 * s * Math.min(1.15, 0.45 + k * 0.6);
  glow(x, y - h * 0.4, 110 * s * k, '255,196,92', 0.45 * clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw);
  const tear = (hh, ww, col) => { ctx.beginPath(); ctx.moveTo(0, -hh); ctx.bezierCurveTo(ww * 0.6, -hh * 0.55, ww, -hh * 0.1, 0, 0); ctx.bezierCurveTo(-ww, -hh * 0.1, -ww * 0.6, -hh * 0.55, 0, -hh); ctx.fillStyle = col; ctx.fill(); };
  tear(h, w, FL_GOLD); tear(h * 0.55, w * 0.62, FL_CORE); tear(h * 0.22, w * 0.3, '#FFF3C8');
  ctx.restore();
}
// thin smoke thread rising from a wick for `since` seconds after it went out
function smoke(x, y, s, since, lt) {
  if (since <= 0) return;
  const len = Math.min(since * 150, 260) * s, a = 0.75 * clamp(1 - since / 3);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#C9CDD6'; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const f = i / 24, yy = y - f * len, xx = x + Math.sin(f * 7 + lt * 2.2) * 14 * s * f; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke(); ctx.restore();
}
// small terracotta clay oil lamp (one or two spouts). y = base; returns wick positions.
function clayLamp(x, y, s, two = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-46, -6], [46, -6], [30, 14], [-30, 14]], '#7A4428');
  ctx.beginPath(); ctx.ellipse(0, -10, 50, 16, 0, 0, TAU); ctx.fillStyle = '#A0603A'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -12, 34, 9, 0, 0, TAU); ctx.fillStyle = '#4A2818'; ctx.fill();
  const sp = two ? [-1, 1] : [1];
  for (const d of sp) poly([[d * 30, -18], [d * 70, -26], [d * 70, -14], [d * 34, -2]], '#A0603A');
  ctx.restore();
  return sp.map((d) => [x + d * 66 * s, y - 24 * s]);
}
// CATHI / MARI: small faceless figure in plain cream cloth, seen from behind. y = feet, height ~300*s.
function figure(x, y, s, lt, seed = 0, o = {}) {
  const b = Math.sin(lt * 1.4 + seed) * 2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-54, 0], [54, 0], [44, -170], [40, -240 + b], [-40, -240 + b], [-44, -170]], o.col || CLOTH);
  ctx.save(); ctx.globalAlpha = 0.5; poly([[16, 0], [54, 0], [44, -170], [40, -240 + b], [22, -240 + b]], o.sh || CLOTH_SH); ctx.restore();
  // shoulder cloth drape
  poly([[-42, -238 + b], [42, -238 + b], [48, -200 + b], [-20, -150 + b], [-48, -196 + b]], o.col || CLOTH);
  ctx.strokeStyle = SKIN; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-46, -224 + b); ctx.lineTo(-56, -130 + b); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, -224 + b); ctx.lineTo(56, -130 + b); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.fillRect(-11, -262 + b, 22, 26);
  disc(0, -284 + b, 32, HAIR); // back of the head: hair only, no face
  if (o.knot) disc(0, -312 + b, 15, HAIR);
  ctx.restore();
}
function pair(x, y, s, lt) { figure(x - 44 * s, y, s, lt, 0, { knot: true }); figure(x + 46 * s, y + 4 * s, s * 0.93, lt, 2); }
// snow falling (deterministic)
function snowfall(lt, n = 90, a = 0.85, sz = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = SNOW;
  for (let i = 0; i < n; i++) {
    const sp = 40 + rnd(i + 3) * 60, x = ((rnd(i) * 1400 + Math.sin(lt * 0.8 + i) * 30 + lt * 18) % 1400) - 160, y = ((rnd(i + 50) * 2100 + lt * sp) % 2100) - 120;
    const r = (2.5 + rnd(i + 9) * 4.5) * sz; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// FORT DANSBORG: plain low two-storey ochre-cream sea fort, flat roofline, small square windows, sloping bastion. y = ground.
function dansborg(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-420, 0], [420, 0], [380, -110], [-380, -110]], FORT_DK); // sloping bastion wall
  poly([[-420, 0], [300, 0], [270, -110], [-380, -110]], FORT);
  ctx.fillStyle = FORT; ctx.fillRect(-300, -300, 520, 192); // lower storey
  ctx.fillStyle = FORT_DK; ctx.fillRect(220, -300, 70, 192);
  ctx.fillStyle = FORT; ctx.fillRect(-230, -440, 380, 142); // upper storey, set back
  ctx.fillStyle = FORT_DK; ctx.fillRect(150, -440, 56, 142);
  ctx.fillStyle = '#C9A865'; ctx.fillRect(-310, -306, 600, 12); ctx.fillRect(-240, -450, 450, 12); // flat cornices
  ctx.fillStyle = FORT_WIN;
  for (let i = 0; i < 6; i++) ctx.fillRect(-270 + i * 82, -250, 30, 30);
  for (let i = 0; i < 4; i++) ctx.fillRect(-200 + i * 84, -400, 30, 30);
  ctx.fillRect(-60, -180, 70, 70);
  ctx.restore();
}
// kattumaram: logs lashed together, beached
function kattumaram(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#5A3A26' : '#6E4A30'; ctx.beginPath(); ctx.roundRect(-170 + i * 10, -16 - i * 13, 340 - i * 10, 16, 8); ctx.fill(); }
  ctx.fillStyle = '#3A2618'; for (const lx of [-90, 0, 90]) ctx.fillRect(lx, -48, 8, 48);
  ctx.restore();
}
// THE SHIP seen from astern: tall dark brown stern castle with a gallery of windows, square sails stacked behind. y = waterline.
function sternShip(x, y, s, lt, lamps) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.4) * 5 * s); ctx.rotate(Math.sin(lt * 1.1) * 0.025); ctx.scale(s, s);
  ctx.fillStyle = HULL_DK; ctx.fillRect(-6, -760, 12, 520);
  const sails = [[-640, 210, 110], [-520, 300, 140], [-380, 380, 150]];
  for (const [top, w, h] of sails) {
    const bel = 16 + Math.sin(lt * 1.6 + top) * 4;
    ctx.beginPath(); ctx.moveTo(-w / 2, top); ctx.quadraticCurveTo(0, top + 14, w / 2, top);
    ctx.lineTo(w / 2 + 10, top + h); ctx.quadraticCurveTo(0, top + h + bel, -w / 2 - 10, top + h); ctx.closePath(); ctx.fillStyle = SAILC; ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.6; ctx.fillStyle = SAIL_SH; ctx.fillRect(w * 0.18, top - 10, w, h + 40); ctx.restore();
    ctx.fillStyle = HULL_DK; ctx.fillRect(-w / 2 - 16, top - 8, w + 32, 9);
  }
  // hull: stern counter, wider at the top
  poly([[-120, 6], [120, 6], [175, -130], [160, -300], [-160, -300], [-175, -130]], HULL);
  poly([[40, 6], [120, 6], [175, -130], [160, -300], [70, -300]], HULL_DK);
  ctx.fillStyle = HULL_HI; ctx.fillRect(-172, -140, 344, 12); ctx.fillRect(-164, -306, 328, 14);
  // stern gallery windows
  ctx.fillStyle = '#20140F';
  for (const wx of [-128, -78, 48, 98]) ctx.fillRect(wx, -262, 30, 44);
  const lit = lamps ? clamp(Math.max(lamps[0], lamps[1])) : 0;
  ctx.fillStyle = P.mix('#20140F', '#F2B04A', lit * 0.85); ctx.fillRect(-34, -270, 68, 56);
  ctx.fillStyle = HULL_DK; ctx.fillRect(-2, -270, 4, 56);
  ctx.fillStyle = '#20140F'; for (const wx of [-100, -40, 20, 80]) ctx.fillRect(wx, -100, 22, 22); // gun-port row
  if (lamps) { flame(-16, -220, 0.5, lamps[0], lt, 1); flame(16, -220, 0.5, lamps[1], lt, 2); }
  ctx.restore();
}
// THE SHIP side view, small, sails furled (moored). y = waterline.
function sideShip(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.2) * 3); ctx.scale(s, s);
  poly([[-240, -60], [-260, -150], [-170, -140], [-150, -80], [210, -90], [250, -120], [200, 0], [-190, 0]], HULL);
  ctx.fillStyle = HULL_HI; ctx.fillRect(-200, -70, 400, 8);
  ctx.fillStyle = HULL_DK; for (const [mx, h] of [[-150, 380], [10, 470], [150, 380]]) {
    ctx.fillRect(mx - 5, -80 - h, 10, h);
    for (const f of [0.35, 0.65]) { ctx.fillRect(mx - 70 * (1 - f * 0.3), -80 - h * f, 140 * (1 - f * 0.3), 6); ctx.fillStyle = SNOW_SH; ctx.beginPath(); ctx.roundRect(mx - 60 * (1 - f * 0.3), -80 - h * f + 4, 120 * (1 - f * 0.3), 14, 7); ctx.fill(); ctx.fillStyle = HULL_DK; }
  }
  ctx.restore();
}
// Danish stepped-gable brick house. y = base. Snow on every step.
function gable(x, y, w, h, col, dk, o = {}) {
  const steps = 4, sh = (w * 0.75) / steps, inset = w / (2 * steps + 1);
  ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - h, w, h);
  for (let k = 0; k < steps; k++) {
    const x0 = x - w / 2 + inset * (k + 0.5), x1 = x + w / 2 - inset * (k + 0.5), yy = y - h - (k + 1) * sh;
    ctx.fillStyle = col; ctx.fillRect(x0, yy, x1 - x0, sh + 1);
    ctx.fillStyle = SNOW; ctx.fillRect(x0 - 3, yy - 6, inset * 0.5 + 6, 9); ctx.fillRect(x1 - inset * 0.5 - 3, yy - 6, inset * 0.5 + 6, 9);
    if (k === steps - 1) ctx.fillRect(x0 - 3, yy - 6, x1 - x0 + 6, 9);
  }
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = dk; ctx.fillRect(x + w * 0.22, y - h, w * 0.28, h); ctx.restore();
  // plain rectangular windows (no mullions, no crosses)
  const rows = Math.max(1, Math.floor(h / 110)), cols = Math.max(1, Math.floor(w / 70));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x - w / 2 + (c + 0.5) * (w / cols) - 12, wy = y - h + 30 + r * 110, on = o.lit && rnd(c * 7 + r * 3 + x) > 0.72;
    ctx.fillStyle = on ? '#E9C16A' : dk; ctx.fillRect(wx, wy, 24, 40);
  }
  ctx.fillStyle = SNOW; ctx.fillRect(x - w / 2 - 4, y - 8, w + 8, 10);
}
// faceless schoolteacher in black with a white collar, seated (upper body). (x, y) = waist at desk top.
function teacher(x, y, s, lt, armK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-110, 0], [110, 0], [90, -200], [-90, -200]], TEACH);
  ctx.fillStyle = PALE; ctx.fillRect(-16, -236, 32, 40);
  ctx.beginPath(); ctx.moveTo(-96, -204); ctx.quadraticCurveTo(0, -150, 96, -204); ctx.quadraticCurveTo(0, -248, -96, -204); ctx.fillStyle = '#F4F1EA'; ctx.fill(); // white collar
  ctx.save(); ctx.translate(0, -270 + Math.sin(lt * 0.9) * 2); ctx.rotate(0.12 * armK);
  disc(0, 0, 46, PALE); ctx.beginPath(); ctx.arc(0, -4, 48, Math.PI * 1.02, Math.PI * 1.98); ctx.fillStyle = '#3A2A20'; ctx.fill(); // faceless head + hair
  ctx.restore();
  // arm reaching down toward the book
  ctx.strokeStyle = TEACH; ctx.lineWidth = 34; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-84, -170); ctx.lineTo(lerp(-120, -170, armK), lerp(-40, 30, armK)); ctx.stroke();
  disc(lerp(-120, -170, armK), lerp(-40, 30, armK) + 6, 16, PALE);
  ctx.beginPath(); ctx.moveTo(84, -170); ctx.lineTo(120, -30); ctx.stroke();
  ctx.restore();
}
// plain open book, blank pages. (x, y) = spine bottom.
function openBook(x, y, s, lines = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-230, 12], [230, 12], [214, -92], [-214, -92]], '#5A3A26');
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-110, -20, -220, 0); ctx.lineTo(-200, -96); ctx.quadraticCurveTo(-100, -112, 0, -92); ctx.closePath(); ctx.fillStyle = '#F1E4C4'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(110, -20, 220, 0); ctx.lineTo(200, -96); ctx.quadraticCurveTo(100, -112, 0, -92); ctx.closePath(); ctx.fillStyle = '#E8D9B6'; ctx.fill();
  ctx.fillStyle = 'rgba(90,60,40,0.25)'; ctx.fillRect(-6, -94, 12, 94);
  ctx.restore();
}

export function buildB(add, cue) {
  // ===== b1: the ship sails away from the fort; two flames in the stern window =====
  const b1 = L(4), b2 = L(5) - 0.15, tTwo = Wd('two', 4);
  cue(b1 + 0.05, 'slide', { gain: 0.3 });
  cue(tTwo + 0.02, 'sparkle', { gain: 0.25 });
  add({ id: 'b1-ship-stern-lamps', at: b1, cam: [600, 950], zoom: 0.035, note: 'saffron dusk sea, low sun on the horizon: stern view of the tall dark brown East Indiaman (cream square sails, no flag, no emblem) sailing out toward the horizon, shrinking; the plain ochre-cream two-storey Fort Dansborg on the sandy beach and a beached kattumaram in the left foreground; at "two" two small warm lamp flames light in the stern window (TWO TAMILS tag)', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [330, 840, 130], sunCol: '#FCE6A8', horizon: 900 });
    P.sea(880, lt * 0.6, { cols: DUSK_SEA, amp: 8, gap: 150 });
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#FCE6A8';
    for (let i = 0; i < 12; i++) { const ww = 140 - i * 9; ctx.fillRect(330 - ww / 2 + Math.sin(lt * 1.5 + i) * 24, 905 + i * 26, ww, 6); }
    ctx.restore();
    const k = eio(clamp(lt / (d + 0.5)));
    const lampK = (t0) => (lt < t0 ? 0 : P.pop(lt, t0, 0.5));
    const t2 = tTwo - b1;
    sternShip(lerp(640, 690, k), lerp(1190, 1060, k), lerp(1.0, 0.7, k), lt, [lampK(t2), lampK(t2 + 0.18)]);
    // wake
    ctx.save(); ctx.strokeStyle = G.foam; ctx.lineCap = 'round'; ctx.lineWidth = 7;
    for (let j = 0; j < 4; j++) { const ph = (lt * 0.5 + j / 4) % 1; ctx.globalAlpha = 0.55 * (1 - ph); const sy = lerp(1190, 1060, k) + 20 + ph * 220, sx = lerp(640, 690, k); ctx.beginPath(); ctx.moveTo(sx - 60 - ph * 160, sy); ctx.lineTo(sx + 60 + ph * 160, sy); ctx.stroke(); }
    ctx.restore();
    // beach + fort foreground
    ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, 1290); ctx.quadraticCurveTo(300, 1250, 700, 1330); ctx.quadraticCurveTo(900, 1370, 1400, 1380); ctx.lineTo(1400, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    ctx.strokeStyle = G.foam; ctx.lineWidth = 9; ctx.beginPath(); for (let x = -300; x <= 1400; x += 20) { const yy = (x < 700 ? lerp(1290, 1330, (x + 300) / 1000) : lerp(1330, 1380, (x - 700) / 700)) - 6 + Math.sin(x * 0.02 + lt * 2) * 5; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
    dansborg(150, 1330, 0.62);
    kattumaram(790, 1420, 0.7, -0.03);
    ctx.fillStyle = G.sandDk; for (let i = 0; i < 8; i++) ctx.fillRect(420 + rnd(i + 3) * 600, 1440 + rnd(i + 8) * 180, 50, 6);
    P.tag('TWO TAMILS', 620, 300, lt, t2 + 0.1, { bg: '#8C4A22', size: 64 });
    P.vignette(0.25); P.grain(); P.border();
  } });

  // ===== b2: the blank ledger, two figures in the doorway, flames brighten at the names =====
  const b3 = L(6) - 0.3, tC = Wd('Cathi', 5), tM = Wd('Mari', 5);
  cue(tC + 0.03, 'bell', { gain: 0.16 });
  cue(tM + 0.03, 'bell', { gain: 0.13 });
  add({ id: 'b2-ledger-two-flames', at: b2, cam: [540, 900], zoom: 0.035, note: 'dim lamplit room: a dark desk with a big blank open cream ledger (soft unreadable grey lines only), a quill in an inkpot and a two-wick clay lamp; through an arched doorway behind, two small faceless figures in cream cloth from behind look out at the dusk sea; the left flame brightens at "Cathi", the right at "Mari" (CATHI, MARI tags)', draw: (lt, d) => {
    ctx.fillStyle = '#2B1E18'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#35261E'; for (let i = 0; i < 9; i++) ctx.fillRect(-300 + i * 190, -300, 8, 1200);
    // arched doorway onto the dusk shore
    const dx = 540, dt = 250, db = 800, dw = 300;
    ctx.save(); ctx.beginPath(); ctx.moveTo(dx - dw / 2, db); ctx.lineTo(dx - dw / 2, dt + dw / 2); ctx.arc(dx, dt + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw / 2, db); ctx.closePath(); ctx.clip();
    const sk = ['#F2D59A', '#EAB97A', '#D99A66'];
    sk.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(dx - 200, dt + i * 110, 400, 112); });
    disc(dx + 60, 560, 46, '#FCE6A8');
    ctx.fillStyle = '#3F7C7C'; ctx.fillRect(dx - 200, 590, 400, 80); ctx.fillStyle = '#2E6466'; ctx.fillRect(dx - 200, 640, 400, 40);
    ctx.fillStyle = '#D9B67E'; ctx.fillRect(dx - 200, 670, 400, 140);
    pair(dx, 770, 0.5, lt);
    ctx.restore();
    ctx.strokeStyle = '#1C130F'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(dx - dw / 2, db); ctx.lineTo(dx - dw / 2, dt + dw / 2); ctx.arc(dx, dt + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw / 2, db); ctx.stroke();
    // desk
    poly([[-300, 860], [1380, 860], [1380, 2300], [-300, 2300]], '#4A3022');
    ctx.fillStyle = '#5A3A28'; ctx.fillRect(-300, 860, 1680, 14);
    // lamp light pool
    const kC = lt < tC - b2 ? 0.75 : 0.75 + 0.5 * Math.exp(-(lt - (tC - b2)) * 2.2) * P.pop(lt, tC - b2, 0.3) + 0.25 * P.inn(lt, tC - b2, 0.6);
    const kM = lt < tM - b2 ? 0.75 : 0.75 + 0.5 * Math.exp(-(lt - (tM - b2)) * 2.2) * P.pop(lt, tM - b2, 0.3) + 0.25 * P.inn(lt, tM - b2, 0.6);
    glow(540, 980, 620, '240,170,80', 0.22 + 0.08 * (kC + kM - 1.5));
    // ledger: blank page with soft unreadable grey lines (never letters)
    ctx.save(); ctx.translate(540, 1330);
    poly([[-420, 20], [420, 20], [392, -330], [-392, -330]], '#6A4430');
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(side * 200, -24, side * 400, 4); ctx.lineTo(side * 376, -322); ctx.quadraticCurveTo(side * 190, -346, 0, -318); ctx.closePath();
      ctx.fillStyle = side < 0 ? '#F3E7C8' : '#EBDDB9'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(110,100,92,0.28)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let r = 0; r < 9; r++) { const yy = -286 + r * 32, len = 0.45 + rnd(r * 5 + side + 2) * 0.45; ctx.beginPath(); ctx.moveTo(side * 40, yy); ctx.lineTo(side * (40 + 300 * len), yy + 2); ctx.stroke(); }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(80,50,30,0.22)'; ctx.fillRect(-8, -318, 16, 318);
    ctx.restore();
    // inkpot + quill
    ctx.fillStyle = '#1E1A1E'; ctx.beginPath(); ctx.roundRect(880, 940, 90, 70, 14); ctx.fill(); ctx.fillStyle = '#3A3440'; ctx.fillRect(895, 928, 60, 14);
    ctx.save(); ctx.translate(920, 940); ctx.rotate(0.5 + Math.sin(lt * 0.7) * 0.02);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -150, 20, -300); ctx.quadraticCurveTo(-30, -150, 0, 0); ctx.fillStyle = '#EDE6D6'; ctx.fill();
    ctx.strokeStyle = '#B8AE9C'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -150, 20, -300); ctx.stroke();
    ctx.restore();
    // two-wick clay lamp, flames = Cathi (left), Mari (right)
    const [w1, w2] = clayLamp(540, 925, 1.25, true);
    flame(w1[0], w1[1], 0.95, kC, lt, 1); flame(w2[0], w2[1], 0.95, kM, lt, 2);
    P.tag('CATHI', 235, 560, lt, tC - b2 + 0.05, { bg: '#8C4A22', size: 60, rot: -0.05 });
    P.tag('MARI', 850, 560, lt, tM - b2 + 0.05, { bg: '#8C4A22', size: 60, rot: 0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ===== b3: cold snowy Copenhagen =====
  const b4 = Wd('was', 6) + 0.05;
  cue(b3 + 0.05, 'whoosh', { gain: 0.3 });
  add({ id: 'b3-copenhagen-snow', at: b3, cam: [540, 820], zoom: 0.035, note: 'cold slate-grey sky with light snow: rows of steep red-brick stepped-gable houses with snow on every step, a plain tall brick tower with a plain pointed spire (no cross), the dark East Indiaman small at a snowy quay, sails furled; slow sideways drift (COPENHAGEN tag)', draw: (lt, d) => {
    P.bg(lt, { bands: SLATE, sun: [250, 420, 70], sunCol: '#D9DEE4', horizon: 1100 });
    const pan = -lt * 10;
    ctx.save(); ctx.translate(pan, 0);
    // far row, hazy
    for (let i = 0; i < 9; i++) gable(-60 + i * 150, 1000, 120, 200 + rnd(i + 4) * 80, BRICK_FAR, '#5E4448');
    // the plain spire: brick tower + plain pointed spire, no cross
    ctx.fillStyle = BRICK_DK; ctx.fillRect(700, 520, 120, 500); ctx.fillStyle = BRICK; ctx.fillRect(700, 520, 80, 500);
    ctx.fillStyle = '#20140F'; ctx.fillRect(738, 600, 22, 60); ctx.fillRect(738, 720, 22, 60);
    poly([[690, 524], [830, 524], [760, 180]], '#4E6A66'); poly([[760, 524], [830, 524], [760, 180]], '#3C5452');
    ctx.fillStyle = SNOW; ctx.fillRect(694, 512, 132, 12);
    // near row
    const near = [[40, 150, 300], [210, 170, 340], [390, 150, 280], [560, 180, 320], [900, 160, 300], [1070, 170, 340]];
    near.forEach(([x, w, h], i) => gable(x, 1160, w, h, i % 2 ? BRICK : '#A8472F', BRICK_DK, { lit: true }));
    ctx.restore();
    // quay + harbour water
    ctx.fillStyle = SNOW; ctx.fillRect(-300, 1150, W + 600, 50);
    ctx.fillStyle = '#5B6B80'; ctx.fillRect(-300, 1196, W + 600, 300);
    ctx.fillStyle = '#4A5A70'; for (let i = 0; i < 8; i++) ctx.fillRect(((i * 170 + lt * 14) % 1400) - 160, 1240 + (i % 3) * 60, 110, 6);
    sideShip(300 + lt * 6, 1300, 0.42, lt);
    ctx.fillStyle = '#3E4D60'; ctx.fillRect(-300, 1420, W + 600, 300);
    snowfall(lt, 110, 0.85);
    P.tag('COPENHAGEN', 400, 290, lt, Wd('Copenhagen', 6) - b3, { bg: '#2E3B4E', size: 66 });
    P.grain(); P.border();
  } });

  // ===== b4: the schoolroom =====
  const b5 = L(7) - 0.05, tMake = Wd('make', 6);
  cue(tMake + 0.02, 'tock', { gain: 0.35 });
  add({ id: 'b4-schoolroom', at: b4, cam: [540, 950], zoom: 0.035, note: 'cold slate-blue schoolroom: a tall window with plain vertical bars and snow outside; a faceless teacher in black with a wide white collar at a plain wooden desk, his hand lowering to a blank open book; a small two-wick clay lamp at the desk corner; the two small cream-cloth figures from behind in the foreground (TO CONVERT tag)', draw: (lt, d) => {
    ctx.fillStyle = '#5E6E82'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#56657A'; ctx.fillRect(-300, 200, W + 600, 30);
    // tall window, vertical bars only
    ctx.fillStyle = '#C8D2DE'; ctx.fillRect(110, 300, 260, 520);
    ctx.save(); ctx.beginPath(); ctx.rect(110, 300, 260, 520); ctx.clip(); snowfall(lt, 60, 0.9, 0.8); ctx.fillStyle = '#A9B6C6'; ctx.fillRect(110, 700, 260, 120); ctx.restore();
    ctx.fillStyle = '#3E4A5C'; ctx.fillRect(100, 290, 280, 14); ctx.fillRect(100, 816, 280, 18); ctx.fillRect(100, 290, 14, 540); ctx.fillRect(366, 290, 14, 540);
    for (const bx of [194, 280]) ctx.fillRect(bx, 300, 8, 520);
    // cold light shaft
    ctx.save(); ctx.globalAlpha = 0.12; poly([[110, 300], [370, 300], [760, 1200], [380, 1200]], '#E6EEF6'); ctx.restore();
    // floor
    ctx.fillStyle = '#3A3430'; ctx.fillRect(-300, 1130, W + 600, 900);
    ctx.fillStyle = '#332D2A'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1170 + i * 60, W + 600, 5);
    // teacher behind the desk
    const armK = eio(clamp((lt - 0.3) / 1.6));
    teacher(700, 900, 1.0, lt, armK);
    // desk
    ctx.fillStyle = '#5A3A26'; ctx.fillRect(400, 890, 600, 24); ctx.fillStyle = '#4A2E1E'; ctx.fillRect(420, 914, 560, 230);
    ctx.fillStyle = '#3E2618'; ctx.fillRect(440, 934, 520, 8);
    openBook(640, 900, 0.85);
    const [w1, w2] = clayLamp(910, 884, 0.6, true);
    flame(w1[0], w1[1], 0.5, 0.7, lt, 1); flame(w2[0], w2[1], 0.5, 0.7, lt, 2);
    // the two figures from behind, foreground
    pair(320, 1460, 1.0, lt);
    P.tag('TO CONVERT', 690, 330, lt, tMake - b4, { bg: TEACH, size: 64, rot: 0.03 });
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ===== b5: 1628, the door closes, the two lamps go out (through the silent beat) =====
  const tGave = Wd('gave', 7), tChurch = Wd('church', 7), tClose = Wd('them', 7) + 0.25;
  const out1 = Le(7) + 0.2, out2 = Le(7) + 0.62;
  cue(Wd('1628', 7) + 0.02, 'thud', { gain: 0.3 });
  cue(tClose, 'thud', { gain: 0.45 });
  cue(out2 + 0.02, 'whoosh', { gain: 0.1, dur: 0.3 });
  add({ id: 'b5-door-lamps-out', at: b5, cam: [540, 1180], zoom: 0.05, note: 'snowy dusk turning to night: a plain brick church-like hall (plain gable, round blind niche, no cross, no symbol), its double door slowly swings shut on the warm light; the two small cream figures from behind on the snow; two clay lamps on the snow in front shrink at "gave" and go out one after the other in the silence, thin smoke rising (1628, GAVE UP tags)', draw: (lt, d) => {
    const at = (t) => t - b5;
    const nk = clamp(lt / d);
    P.bg(lt, { bands: bandsMix(SLATE, NIGHTS, 0.3 + 0.6 * nk), sun: null, horizon: 1150 });
    // far roofs
    for (let i = 0; i < 9; i++) gable(-40 + i * 150, 1150, 120, 160 + rnd(i + 21) * 90, '#5E4E5A', '#463A46');
    // the plain hall
    const hx = 540, hb = 1160;
    ctx.fillStyle = BRICK; ctx.fillRect(hx - 290, 640, 580, hb - 640);
    poly([[hx - 310, 650], [hx + 310, 650], [hx, 330]], BRICK);
    ctx.fillStyle = SNOW; poly([[hx - 318, 652], [hx - 290, 652], [hx, 352], [hx, 330]], SNOW); poly([[hx + 318, 652], [hx + 290, 652], [hx, 352], [hx, 330]], SNOW);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = BRICK_DK; ctx.fillRect(hx + 120, 650, 170, hb - 650); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#E0A08A'; for (let yy = 670; yy < hb; yy += 22) ctx.fillRect(hx - 290, yy, 580, 2); ctx.restore();
    disc(hx, 520, 52, BRICK_DK); // plain round blind niche
    ctx.fillStyle = '#3A1E18'; for (const wx of [hx - 220, hx + 170]) { ctx.beginPath(); ctx.roundRect(wx, 720, 50, 140, [25, 25, 0, 0]); ctx.fill(); }
    // doorway with warm light and closing double door
    const dw = 200, dh = 300, dtop = hb - dh;
    const closeK = eio(seg(lt, at(tChurch), at(tClose)));
    const lightA = 1 - closeK;
    ctx.save(); ctx.beginPath(); ctx.moveTo(hx - dw / 2, hb); ctx.lineTo(hx - dw / 2, dtop + dw / 2); ctx.arc(hx, dtop + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(hx + dw / 2, hb); ctx.closePath();
    ctx.fillStyle = P.mix('#2A1A14', '#F2C66E', lightA); ctx.fill(); ctx.clip();
    const lw = (dw / 2) * closeK; ctx.fillStyle = '#4A2E1E'; ctx.fillRect(hx - dw / 2, dtop - 10, lw, dh + 20); ctx.fillRect(hx + dw / 2 - lw, dtop - 10, lw, dh + 20);
    ctx.fillStyle = '#33201A'; ctx.fillRect(hx - dw / 2 + lw - 6, dtop - 10, 6, dh + 20); ctx.fillRect(hx + dw / 2 - lw, dtop - 10, 6, dh + 20);
    ctx.restore();
    ctx.strokeStyle = BRICK_DK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(hx - dw / 2 - 7, hb); ctx.lineTo(hx - dw / 2 - 7, dtop + dw / 2); ctx.arc(hx, dtop + dw / 2, dw / 2 + 7, Math.PI, 0); ctx.lineTo(hx + dw / 2 + 7, hb); ctx.stroke();
    // snow ground + the warm wedge of door light on it
    ctx.fillStyle = SNOW_SH; ctx.fillRect(-300, hb, W + 600, 900); ctx.fillStyle = SNOW; ctx.fillRect(-300, hb + 30, W + 600, 900);
    if (lightA > 0.01) { ctx.save(); ctx.globalAlpha = 0.55 * lightA; poly([[hx - (dw / 2) * lightA, hb], [hx + (dw / 2) * lightA, hb], [hx + 260 * lightA, 1480], [hx - 260 * lightA, 1480]], '#F2C66E'); ctx.restore(); }
    // night falls a little more after the door shuts
    ctx.save(); ctx.globalAlpha = 0.22 * closeK + 0.12 * seg(lt, at(out1), d); ctx.fillStyle = '#141E33'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
    snowfall(lt, 70, 0.7, 0.9);
    // the two figures from behind, facing the shut door
    pair(hx, 1290, 0.5, lt);
    // the two lamps on the snow
    const shrink = (t0) => 1 - 0.5 * eo(seg(lt, at(tGave), at(tGave) + 0.8));
    const k1 = lt < at(out1) ? shrink() : shrink() * (1 - eo(seg(lt, at(out1), at(out1) + 0.22)));
    const k2 = lt < at(out2) ? shrink() : shrink() * (1 - eo(seg(lt, at(out2), at(out2) + 0.22)));
    const [a1] = clayLamp(380, 1410, 1.4), [a2] = clayLamp(640, 1420, 1.4);
    flame(a1[0], a1[1], 1.35, k1, lt, 1); flame(a2[0], a2[1], 1.35, k2, lt, 2);
    smoke(a1[0], a1[1] - 4, 1.4, lt - at(out1) - 0.12, lt); smoke(a2[0], a2[1] - 4, 1.4, lt - at(out2) - 0.12, lt);
    P.tag('1628', 250, 230, lt, at(Wd('1628', 7)), { bg: BRICK_DK, size: 72 });
    P.tag('GAVE UP', 790, 250, lt, at(tGave) + 0.05, { bg: '#2E3442', size: 62, rot: 0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
}
