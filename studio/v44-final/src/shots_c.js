// v44 part C: lines 6-10 (L(6) -> end). Thanjavur 1855: Kamakshi Bai's case, Madras win, Privy Council reversal, the grudging
// hand-back, continuity 12 / 38, the rampart question and the LOOP back to A s1's palace-key lock close-up
// (the loop's door / bolt / light / key drawing is a local copy of worker A's s1 code, so the two frames match).
// Content rules: no faces (all figures from behind / far / hands only), no flags, crests, seals or emblems, no deity or temple
// icon (the Big Temple vimana only as a far soft silhouette), papers and scrolls blank cream, no weapons, no body.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const SARI = '#2E3A7A', SARI_DK = '#222B5E', GOLD = '#D9A94A', JADE = '#3E8E7E', LILAC = '#B9A3CF', HAIR = '#2A1E1A';
const RED = '#A8322D', BLUE = '#2C3A55', SKIN = '#8A5A3C';
const PLUM = '#3B2340', AMBER = '#E3A04A';
const DUSK = [PLUM, '#5A2E4A', '#8A4650', '#C2744A', AMBER];
const AMBERDAY = ['#F2CF86', '#EDB86A', '#E3A04A'];
const LONDON = ['#9AA2AA', '#AAB1B7', '#BAC0C4'];
const CREAM_P = '#EADBBE', TERRA = '#B5603C', TERRA_DK = '#8A4428';
const IRON2 = '#3E3C44';
const PAPER = '#F4EAD2', MARBLE = '#EEE8DA', MARBLE_DK = '#D8D0BE';
const PADDY = '#5E9A3E', PADDY2 = '#4E8A34', PADDY_GOLD = '#C9B04A';

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,206,120') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.35, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// KAMAKSHI BAI from behind: indigo nine-yard sari, gold border, the end (pallu) drawn over her head and down her back.
// y = feet, height ~ 340*s. turn 0..1 = body pivots slightly to her right (toward a doorway). hands: 'out' = forearms forward
function queen(x, y, s, lt, o = {}) {
  const turn = o.turn || 0;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.scale(s * (1 - 0.14 * turn), s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sw = Math.sin(lt * 1.2 + x * 0.01) * 4;
  // skirt with pleats + gold hem
  ctx.fillStyle = SARI; ctx.beginPath(); ctx.moveTo(-42, -170); ctx.quadraticCurveTo(-62, -80, -74 + sw * 0.4, 0); ctx.lineTo(74 + sw, 0); ctx.quadraticCurveTo(62, -80, 42, -170); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = SARI_DK; ctx.lineWidth = 5;
  for (const px of [-22, 0, 22]) { ctx.beginPath(); ctx.moveTo(px * 0.6, -150); ctx.quadraticCurveTo(px * 1.1, -70, px * 1.6 + sw * 0.5, -6); ctx.stroke(); }
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-74 + sw * 0.4, 0); ctx.lineTo(74 + sw, 0); ctx.lineTo(72 + sw, -16); ctx.lineTo(-72 + sw * 0.4, -16); ctx.closePath(); ctx.fill();
  // torso
  ctx.fillStyle = SARI; ctx.beginPath(); ctx.moveTo(-40, -168); ctx.lineTo(-44, -272); ctx.quadraticCurveTo(0, -292, 44, -272); ctx.lineTo(40, -168); ctx.closePath(); ctx.fill();
  // arms
  ctx.strokeStyle = SARI; ctx.lineWidth = 22;
  const hr = o.hands === 'out' ? [70, -200] : [54, -172], hl = o.hands === 'out' ? [-70, -200] : [-54, -172];
  ctx.beginPath(); ctx.moveTo(40, -262); ctx.lineTo(hr[0], hr[1]); ctx.moveTo(-40, -262); ctx.lineTo(hl[0], hl[1]); ctx.stroke();
  // head (hair bun under the drape)
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -316, 33, 0, TAU); ctx.fill();
  // pallu: hood over the head falling down the back to the hip, gold border along its edge
  const tail = 12 * turn;
  ctx.fillStyle = P.mix(SARI, '#4A58A8', 0.18);
  ctx.beginPath(); ctx.moveTo(-40, -300); ctx.quadraticCurveTo(-44, -362, 0, -360); ctx.quadraticCurveTo(44, -362, 40, -300);
  ctx.quadraticCurveTo(54, -240, 50 + tail, -120 + sw); ctx.lineTo(-30 + tail, -110 + sw); ctx.quadraticCurveTo(-52, -220, -40, -300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-30 + tail, -112 + sw); ctx.quadraticCurveTo(-52, -220, -40, -300); ctx.quadraticCurveTo(-44, -362, 0, -360); ctx.quadraticCurveTo(44, -362, 40, -300); ctx.quadraticCurveTo(54, -240, 50 + tail, -122 + sw); ctx.stroke();
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30 + tail, -112 + sw); ctx.lineTo(50 + tail, -122 + sw); ctx.stroke();
  ctx.restore();
}
// small girl from behind: long skirt in col, dark plait. hand: 'l'|'r'|'both' reaches sideways (holding hands)
function girl(x, y, s, lt, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const sw = Math.sin(lt * 1.6 + x * 0.02) * 3;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-26, -110); ctx.quadraticCurveTo(-40, -50, -48 + sw * 0.4, 0); ctx.lineTo(48 + sw, 0); ctx.quadraticCurveTo(40, -50, 26, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(col, '#000', 0.22); ctx.fillRect(-46 + sw * 0.4, -10, 94, 10);
  ctx.fillStyle = P.mix(col, '#fff', 0.25); ctx.beginPath(); ctx.moveTo(-26, -108); ctx.lineTo(-28, -172); ctx.quadraticCurveTo(0, -182, 28, -172); ctx.lineTo(26, -108); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.mix(col, '#fff', 0.25); ctx.lineWidth = 14;
  const hl = o.hand === 'l' || o.hand === 'both' ? [-62, -126] : [-36, -110], hr = o.hand === 'r' || o.hand === 'both' ? [62, -126] : [36, -110];
  ctx.beginPath(); ctx.moveTo(-24, -166); ctx.lineTo(hl[0], hl[1]); ctx.moveTo(24, -166); ctx.lineTo(hr[0], hr[1]); ctx.stroke();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -204, 26, 0, TAU); ctx.fill();
  ctx.strokeStyle = HAIR; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -186); ctx.quadraticCurveTo(4 + sw, -150, 0, -122); ctx.stroke();
  ctx.restore();
}
// Thanjavur Maratha palace tower (simplified arsenal / bell tower): tiered cream + terracotta storeys with arched windows
function tower(x, y, s, o = {}) {
  const n = 8, lit = o.lit ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  let w = 240, yy = 0;
  for (let i = 0; i < n; i++) {
    const h = 86 - i * 3;
    ctx.fillStyle = o.col || CREAM_P; ctx.fillRect(-w / 2, yy - h, w, h);
    ctx.fillStyle = o.band || TERRA; ctx.fillRect(-w / 2 - 8, yy - h - 10, w + 16, 14);
    const nw = Math.max(2, Math.round(w / 70));
    for (let k = 0; k < nw; k++) {
      const wx = -w / 2 + (k + 0.5) * (w / nw), ww = Math.min(26, w / nw * 0.4);
      ctx.fillStyle = lit > 0 ? P.mix(TERRA_DK, '#FFD27A', lit) : (o.win || TERRA_DK);
      ctx.beginPath(); ctx.moveTo(wx - ww / 2, yy - 12); ctx.lineTo(wx - ww / 2, yy - h + 34); ctx.arc(wx, yy - h + 34, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, yy - 12); ctx.closePath(); ctx.fill();
    }
    yy -= h + 10; w *= 0.88;
  }
  ctx.fillStyle = o.band || TERRA; ctx.beginPath(); ctx.moveTo(-w / 2 - 6, yy); ctx.lineTo(0, yy - 90); ctx.lineTo(w / 2 + 6, yy); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// low palace wing with arches beside the tower
function wing(x, y, w, h, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = o.col || CREAM_P; ctx.fillRect(0, -h, w, h);
  ctx.fillStyle = o.band || TERRA; ctx.fillRect(-6, -h - 14, w + 12, 18);
  for (let ax = 30; ax < w - 30; ax += 70) { ctx.fillStyle = o.win || TERRA_DK; ctx.beginPath(); ctx.moveTo(ax, 0); ctx.lineTo(ax, -h + 50); ctx.arc(ax + 22, -h + 50, 22, Math.PI, 0); ctx.lineTo(ax + 44, 0); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// far Big Temple vimana: soft stepped pyramid silhouette, no ornament
function vimana(x, y, s, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-150, -90, 300, 90);
  let w = 260, yy = -90;
  for (let i = 0; i < 12; i++) { const h = 30; ctx.fillRect(-w / 2, yy - h, w, h + 1); yy -= h; w *= 0.87; }
  ctx.beginPath(); ctx.ellipse(0, yy - 26, w * 0.9, 34, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, yy - 56); ctx.lineTo(0, yy - 96); ctx.lineTo(6, yy - 56); ctx.fill();
  ctx.restore();
}
// paddy fields from y down with canal strips glinting
function paddy(y, lt, o = {}) {
  const c1 = o.c1 || PADDY, c2 = o.c2 || PADDY2;
  ctx.fillStyle = c1; ctx.fillRect(-300, y, W + 600, H - y + 300);
  for (let i = 0; i < 7; i++) { const yy = y + 30 + i * i * 14; ctx.fillStyle = i % 2 ? c2 : c1; ctx.fillRect(-300, yy, W + 600, 10 + i * 6); }
  if (o.canal !== false) {
    ctx.fillStyle = o.water || 'rgba(170,210,220,0.75)';
    ctx.beginPath(); ctx.moveTo(-300, y + 120); ctx.quadraticCurveTo(540, y + 60, W + 300, y + 150); ctx.lineTo(W + 300, y + 168); ctx.quadraticCurveTo(540, y + 82, -300, y + 136); ctx.fill();
    for (let i = 0; i < 6; i++) { const gx = ((rnd(i) * 1200 + lt * 40) % 1300) - 100; ctx.fillStyle = 'rgba(255,240,200,0.7)'; ctx.fillRect(gx, y + 108 + rnd(i + 3) * 30, 34, 4); }
  }
}
// blank cream scroll: open 0..1 (unrolled length), cx at the left roll
function scroll(x, y, len, open, o = {}) {
  const w = len * open;
  ctx.save(); ctx.translate(x, y);
  if (o.glow) glow(w / 2, 0, 180 + w * 0.4, o.glow);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(4, 26, w, 10);
  ctx.fillStyle = PAPER; ctx.fillRect(0, -30, w, 60);
  ctx.fillStyle = '#E0D2B2'; ctx.fillRect(0, 18, w, 12);
  ctx.fillStyle = '#D9C8A2'; ctx.beginPath(); ctx.ellipse(w, 0, 16, 36, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#C2AE84'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 36, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// punkah: cloth fan hanging from a ceiling rod, swinging
function punkah(x, y, w, lt, ph) {
  const a = Math.sin(lt * 2.1 + ph) * 0.22;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#7A5A3A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w / 2 + 20, -80); ctx.lineTo(-w / 2 + 20, 0); ctx.moveTo(w / 2 - 20, -80); ctx.lineTo(w / 2 - 20, 0); ctx.stroke();
  ctx.transform(1, 0, Math.sin(a) * 0.8, Math.cos(a) * 0.8 + 0.2, 0, 0);
  ctx.fillStyle = '#7A5A3A'; ctx.fillRect(-w / 2, -6, w, 12);
  ctx.fillStyle = '#F2E6CC'; ctx.fillRect(-w / 2 + 6, 6, w - 12, 70);
  ctx.fillStyle = '#C9B48C'; ctx.fillRect(-w / 2 + 6, 70, w - 12, 8);
  ctx.restore();
}
// side view of the plain iron palace key lying flat (bow left, bit right). L ~ 300*s
function keySide(x, y, s, rot = 0, tint = 0) {
  const c = P.mix(IRON2, '#7C8CA0', tint), hi = P.mix('#C9A070', '#A8B4C4', tint);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = c; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(-110, 0, 48, 0, TAU); ctx.stroke();
  ctx.lineWidth = 12; for (const a of [Math.PI, Math.PI * 0.62, Math.PI * 1.38]) { ctx.beginPath(); ctx.arc(-110 + Math.cos(a) * 62, Math.sin(a) * 62, 18, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = c; ctx.fillRect(-64, -12, 230, 24); ctx.fillRect(-70, -20, 20, 40); ctx.fillRect(-40, -17, 14, 34);
  ctx.fillRect(126, 10, 40, 46); ctx.fillStyle = P.mix(c, '#000', 0.4); ctx.fillRect(140, 30, 10, 26);
  ctx.strokeStyle = hi; ctx.globalAlpha *= 0.55; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-110, 0, 52, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -10); ctx.lineTo(160, -10); ctx.stroke();
  ctx.restore();
}
// ---------- LOOP lock close-up: a local copy of worker A's s1 door / bolt / light / key (kept identical so the loop matches) ----------
const A_PLUM_DKK = '#160C1A', A_AMBER_L = '#F4CB82', A_CRIMSON = '#8E1A2A';
const A_TEAK = '#7A4526', A_TEAK_DK = '#5A311A', A_TEAK_LT = '#94592F', A_BRASS = '#C9A04A', A_BRASS_L = '#EBCB7A';
const A_IRON = '#2B2729', A_IRON_DK = '#151214', A_IRON_L = '#5C5458';
const HOLE = [470, 900], HIT = 0.12;
function aKey(x, y, s, rot, out = 0, a = 1) {
  const dx = 0.62, dy = 0.42, len = (60 + out * 520) * s, sc = s * (1 + out * 1.3);
  const bx = x + dx * len, by = y + dy * len;
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  // shaft (only the visible stub) + collar
  ctx.strokeStyle = A_IRON_DK; ctx.lineWidth = 34 * sc; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = A_IRON_L; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.moveTo(x - 8 * sc, y - 10 * sc); ctx.lineTo(bx - 8 * sc, by - 12 * sc); ctx.stroke();
  ctx.translate(bx, by); ctx.rotate(rot); ctx.scale(sc, sc);
  // collar rings
  ctx.fillStyle = A_IRON; ctx.beginPath(); ctx.ellipse(0, 70, 36, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = A_IRON_L; ctx.beginPath(); ctx.ellipse(0, 64, 30, 9, 0, 0, TAU); ctx.fill();
  // bow: a quatrefoil of four lobes round a ring, plain (no letters)
  ctx.translate(0, -60);
  const lobes = [[0, -64], [64, 0], [0, 64], [-64, 0]];
  ctx.fillStyle = A_IRON_DK; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx + 6, ly + 8, 56, 0, TAU); ctx.fill(); }
  ctx.fillStyle = A_IRON; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx, ly, 56, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill();
  // amber rim light on the upper-left of each lobe
  ctx.strokeStyle = A_AMBER_L; ctx.lineWidth = 6;
  for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx, ly, 52, Math.PI * 1.05 - rot, Math.PI * 1.55 - rot); ctx.stroke(); }
  // pierced holes (deep shadow)
  ctx.fillStyle = A_PLUM_DKK; for (const [lx, ly] of lobes) { ctx.beginPath(); ctx.arc(lx * 1.05, ly * 1.05, 22, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.strokeStyle = A_IRON_L; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.stroke();
  ctx.restore();
}
function aDoor(lt) {
  ctx.fillStyle = A_TEAK; ctx.fillRect(-300, -300, W + 600, H + 600);
  // vertical teak planks with grain
  for (let i = -3; i < 12; i++) {
    const x = i * 150; ctx.fillStyle = i % 2 ? A_TEAK : A_TEAK_LT; ctx.fillRect(x, -300, 146, H + 600);
    ctx.fillStyle = A_TEAK_DK; ctx.fillRect(x + 146, -300, 6, H + 600);
    ctx.strokeStyle = 'rgba(40,20,10,0.25)'; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + 30 + k * 40, -300); ctx.bezierCurveTo(x + 50 + k * 40, 500, x + 10 + k * 40, 1200, x + 40 + k * 40, H + 300); ctx.stroke(); }
  }
  // brass bands + studs
  for (const by of [300, 1500]) {
    ctx.fillStyle = A_BRASS; ctx.fillRect(-300, by - 40, W + 600, 80); ctx.fillStyle = A_BRASS_L; ctx.fillRect(-300, by - 40, W + 600, 10);
    for (let i = 0; i < 12; i++) { ctx.fillStyle = '#8A6A2A'; ctx.beginPath(); ctx.arc(i * 110 + 20 + 4, by + 4, 22, 0, TAU); ctx.fill(); ctx.fillStyle = A_BRASS_L; ctx.beginPath(); ctx.arc(i * 110 + 20, by, 20, 0, TAU); ctx.fill(); }
  }
  // iron lock plate: scalloped tall plate with rivets + keyhole
  const [hx, hy] = HOLE, pw = 300, ph = 460;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(hx - pw / 2 + 18, hy - ph / 2 + 22, pw, ph, 60); ctx.fill();
  ctx.fillStyle = A_IRON; ctx.beginPath(); ctx.roundRect(hx - pw / 2, hy - ph / 2, pw, ph, 60); ctx.fill();
  for (const [sx, sy] of [[0, -ph / 2], [0, ph / 2], [-pw / 2, 0], [pw / 2, 0]]) { ctx.beginPath(); ctx.arc(hx + sx, hy + sy, 56, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = A_IRON_L; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(hx - pw / 2 + 22, hy - ph / 2 + 22, pw - 44, ph - 44, 44); ctx.stroke();
  for (const [rx, ry] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillStyle = A_IRON_DK; ctx.beginPath(); ctx.arc(hx + rx * 100, hy + ry * 180, 16, 0, TAU); ctx.fill(); ctx.fillStyle = A_IRON_L; ctx.beginPath(); ctx.arc(hx + rx * 100 - 4, hy + ry * 180 - 4, 7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#060406'; ctx.beginPath(); ctx.arc(hx, hy - 20, 34, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 18, hy); ctx.lineTo(hx + 18, hy); ctx.lineTo(hx + 28, hy + 90); ctx.lineTo(hx - 28, hy + 90); ctx.closePath(); ctx.fill();
}
function aBolt(p) {
  // heavy iron bolt sliding from the plate's right side into a keeper on the door frame
  const x0 = HOLE[0] + 170, y = HOLE[1] + 160, len = 160 + 230 * p;
  ctx.fillStyle = A_IRON_DK; ctx.fillRect(x0, y - 40, len + 8, 90);
  ctx.fillStyle = A_IRON; ctx.fillRect(x0, y - 44, len, 80); ctx.fillStyle = A_IRON_L; ctx.fillRect(x0, y - 44, len, 12);
  // keeper
  ctx.fillStyle = A_IRON; ctx.fillRect(x0 + 330, y - 80, 60, 160); ctx.fillRect(x0 + 300, y - 80, 120, 30); ctx.fillRect(x0 + 300, y + 50, 120, 30);
  ctx.fillStyle = A_IRON_L; ctx.fillRect(x0 + 300, y - 80, 120, 8);
}
function aLight(lt) {
  // plum dusk shade + a raking amber shaft across the door
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(36,20,42,0.15)'); g.addColorStop(1, 'rgba(22,12,26,0.75)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 + 0.03 * Math.sin(lt * 3);
  const sx = 120 + lt * 40;
  ctx.fillStyle = '#E3A04A'; ctx.beginPath(); ctx.moveTo(sx - 300, -300); ctx.lineTo(sx + 260, -300); ctx.lineTo(sx + 900, H + 300); ctx.lineTo(sx + 200, H + 300); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Madras court hall: white colonnade, blue sea between the columns, high empty bench. warm 0..1 floods light from the sea side
function madrasHall(lt, warm = 0, dim = 0) {
  P.bg(lt, { bands: ['#BFE3EE', '#A9D8E6', '#EAF2E8'], sun: [180, 520, 70], sunCol: '#FFF4D2', horizon: 760 });
  P.sea(700, lt, { cols: ['#3E8FB0', '#2E78A0', '#22628C'], amp: 6, gap: 40 });
  // floor + back wall plinth
  ctx.fillStyle = MARBLE; ctx.fillRect(-300, 860, W + 600, H);
  for (let r = 0; r < 9; r++) for (let c = -2; c < 12; c++) if ((r + c) % 2) { const y0 = 860 + r * r * 9 + r * 40; ctx.fillStyle = MARBLE_DK; ctx.fillRect(c * 110 - r * 8, y0, 110, 40 + r * 6); }
  // ceiling + entablature
  ctx.fillStyle = '#F5F1E6'; ctx.fillRect(-300, -300, W + 600, 440); ctx.fillStyle = '#E2DCCB'; ctx.fillRect(-300, 120, W + 600, 30);
  // columns
  for (let i = 0; i < 6; i++) { const cx = 20 + i * 208; ctx.fillStyle = '#F7F3EA'; ctx.fillRect(cx - 34, 150, 68, 720); ctx.fillStyle = '#DCD5C3'; ctx.fillRect(cx + 14, 150, 20, 720); ctx.fillStyle = '#EDE7D8'; ctx.fillRect(cx - 46, 150, 92, 24); ctx.fillRect(cx - 46, 850, 92, 24); }
  // the high empty bench (dark wood) on a dais
  ctx.fillStyle = '#E6DFCE'; ctx.fillRect(220, 840, 640, 60); ctx.fillRect(260, 790, 560, 60);
  ctx.fillStyle = '#5A3A24'; ctx.fillRect(300, 620, 480, 180); ctx.fillStyle = '#6E4A2E'; ctx.fillRect(290, 600, 500, 30);
  ctx.fillStyle = '#4A2E1C'; ctx.fillRect(470, 470, 140, 150); ctx.beginPath(); ctx.arc(540, 470, 70, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 6; i++) punkah(140 + i * 160, 220, 130, lt, i * 0.7);
  if (warm > 0) {
    const g = ctx.createLinearGradient(0, 0, W, H * 0.6); g.addColorStop(0, `rgba(255,214,130,${0.55 * warm})`); g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.globalAlpha = 0.28 * warm; ctx.fillStyle = '#FFE2A0';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-100 + i * 210, 160); ctx.lineTo(10 + i * 210, 160); ctx.lineTo(380 + i * 260, 1500); ctx.lineTo(200 + i * 260, 1500); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  if (dim > 0) { ctx.fillStyle = `rgba(40,50,70,${0.35 * dim})`; ctx.fillRect(-300, -300, W + 600, H + 600); }
}
// London chamber: tall wood panels, high grey window, long table, robed + wigged figures far behind it
function chamber(lt) {
  P.bg(lt, { bands: LONDON, sun: null, horizon: 900 });
  ctx.fillStyle = '#4A3222'; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = -1; i < 8; i++) { const px = i * 160; ctx.fillStyle = '#563A28'; ctx.fillRect(px + 14, 140, 132, 340); ctx.fillRect(px + 14, 520, 132, 300); ctx.fillStyle = '#3C281A'; ctx.fillRect(px, 100, 12, 900); }
  // high window of grey light
  ctx.fillStyle = '#C8CED2'; ctx.beginPath(); ctx.moveTo(400, 640); ctx.lineTo(400, 380); ctx.arc(540, 380, 140, Math.PI, 0); ctx.lineTo(680, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3C281A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 240); ctx.lineTo(540, 640); ctx.moveTo(400, 440); ctx.lineTo(680, 440); ctx.moveTo(400, 540); ctx.lineTo(680, 540); ctx.stroke();
  // light shaft
  ctx.save(); ctx.globalAlpha = 0.16 + 0.03 * Math.sin(lt * 1.5); ctx.fillStyle = '#E4E8EA';
  ctx.beginPath(); ctx.moveTo(400, 640); ctx.lineTo(680, 640); ctx.lineTo(980, 1400); ctx.lineTo(260, 1400); ctx.closePath(); ctx.fill(); ctx.restore();
  // dais floor
  ctx.fillStyle = '#3A2618'; ctx.fillRect(-300, 820, W + 600, H);
}
function judges(lt, y, s) {
  for (let i = 0; i < 5; i++) {
    const x = 160 + i * 190, b = Math.sin(lt * 0.8 + i * 1.3) * 3;
    ctx.save(); ctx.translate(x, y + b); ctx.scale(s, s);
    ctx.fillStyle = '#16151A'; ctx.beginPath(); ctx.moveTo(-70, 60); ctx.lineTo(-56, -60); ctx.quadraticCurveTo(0, -84, 56, -60); ctx.lineTo(70, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B88A6A'; ctx.beginPath(); ctx.arc(0, -104, 30, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ECE8E0'; ctx.beginPath(); ctx.ellipse(0, -120, 38, 24, 0, Math.PI, 0); ctx.fill();
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 34, -96, 14, 34, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
function longTable(y, h, col = '#2E1E14') {
  ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, h);
  ctx.fillStyle = P.mix(col, '#fff', 0.12); ctx.fillRect(-300, y, W + 600, 12);
  ctx.fillStyle = '#1E140C'; ctx.fillRect(-300, y + h, W + 600, 30);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 6a ── line 6: Kamakshi Bai from behind alone in the empty throne room, turning toward a bright doorway ─────────────
  const t6 = L(6), tCourt = Wd('court', 6), tWon = Wd('won', 6);
  S('c_queen', t6, { cam: [600, 1000], zoom: 0.04, note: 'empty lamp-lit throne room: empty cushioned seat under a canopy at left, a bright amber doorway at right; Kamakshi Bai (indigo sari, gold border, end over her head) from behind, upright, turns and steps toward the doorway (KAMAKSHI BAI title)' }, (lt) => {
    P.bg(lt, { bands: ['#3A2228', '#4A2A2C', '#5A3430'], sun: null, horizon: 1100 });
    // back wall arches
    for (let i = 0; i < 3; i++) { const ax = 60 + i * 230; ctx.fillStyle = '#2E1A1E'; ctx.beginPath(); ctx.moveTo(ax, 1080); ctx.lineTo(ax, 560); ctx.arc(ax + 80, 560, 80, Math.PI, 0); ctx.lineTo(ax + 160, 1080); ctx.closePath(); ctx.fill(); }
    // bright doorway at right, light growing
    const dl = 0.7 + 0.3 * eio(clamp(lt / 2));
    ctx.fillStyle = P.mix('#C98A4A', '#FFE6AE', dl); ctx.beginPath(); ctx.moveTo(760, 1100); ctx.lineTo(760, 520); ctx.arc(870, 520, 110, Math.PI, 0); ctx.lineTo(980, 1100); ctx.closePath(); ctx.fill();
    glow(870, 800, 520, 0.6 * dl);
    ctx.fillStyle = '#6A4434'; ctx.fillRect(-300, 1100, W + 600, H);
    ctx.save(); ctx.globalAlpha = 0.35 * dl; ctx.fillStyle = '#FFDDA0'; ctx.beginPath(); ctx.moveTo(760, 1100); ctx.lineTo(980, 1100); ctx.lineTo(820, 1900); ctx.lineTo(160, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
    // empty seat + canopy at left, small lamp
    ctx.fillStyle = '#8A2E2E'; ctx.fillRect(110, 980, 260, 70); ctx.fillStyle = '#A8423A'; ctx.beginPath(); ctx.ellipse(240, 980, 130, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5A3420'; ctx.fillRect(110, 1050, 20, 60); ctx.fillRect(350, 1050, 20, 60); ctx.fillRect(110, 820, 260, 24);
    ctx.fillStyle = GOLD; ctx.fillRect(100, 600, 12, 500); ctx.fillRect(368, 600, 12, 500);
    const cs = Math.sin(lt * 1.4) * 8;
    ctx.fillStyle = '#7A2A30'; ctx.beginPath(); ctx.moveTo(80, 580); ctx.lineTo(400, 580); ctx.lineTo(400 + cs, 660); ctx.quadraticCurveTo(240, 700 + cs, 80 + cs, 660); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9A7A44'; ctx.fillRect(420, 1060, 16, 50); glow(428, 1046, 90, 0.7 + 0.1 * Math.sin(lt * 7)); ctx.fillStyle = '#FFD27A'; ctx.beginPath(); ctx.ellipse(428, 1046, 7, 14, 0, 0, TAU); ctx.fill();
    // the queen
    const k = eio(clamp((lt - 0.6) / 1.6));
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(lerp(520, 600, k), 1452, 110, 18, 0, 0, TAU); ctx.fill();
    queen(lerp(520, 600, k), 1450, 2.3 - 0.15 * k, lt, { turn: k });
    const tk = Wd('kamakshi', 6) - t6;
    const ks = P.pop(lt, tk);
    if (ks > 0) { P.title('KAMAKSHI BAI', 540, 290, 104, G.cream, { sc: ks, shadow: G.ink }); P.title('SENIOR QUEEN', 540, 390, 46, GOLD, { a: P.inn(lt, tk + 0.3) }); }
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(Wd('kamakshi', 6), 'swell', { gain: 0.3 });

  // 6b ── the Madras court hall by the sea: she stands small before the high empty bench (COURT, MADRAS); she WON ───────
  S('c_court', tCourt, { cam: [540, 900], zoom: 0.04, note: 'white colonnaded Madras court hall, blue sea between the columns, punkahs swinging; Kamakshi Bai small from behind in the middle of the floor facing a high empty bench (COURT, MADRAS); on won warm light floods in from the sea side and a blank cream scroll unrolls on the bench and glows (SHE WON)' }, (lt) => {
    const ow = tWon - tCourt, w = eo(clamp((lt - ow) / 0.6));
    madrasHall(lt, w);
    scroll(380, 640, 320, eo(clamp((lt - ow) / 0.5)), { glow: w * (0.7 + 0.1 * Math.sin(lt * 4)) });
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(540, 1392, 90, 14, 0, 0, TAU); ctx.fill();
    queen(540, 1390, 1.35, lt);
    const fa = 1 - clamp((lt - ow) / 0.2);
    if (fa > 0) { ctx.save(); ctx.globalAlpha = fa; P.tag('COURT', 250, 960, lt, 0.1, { size: 70, bg: BLUE }); P.tag('MADRAS', 830, 1060, lt, Wd('madras', 6) - tCourt, { size: 70, bg: '#2E78A0', rot: 0.04 }); ctx.restore(); }
    P.tag('SHE WON', 540, 380, lt, ow + 0.05, { size: 110, bg: '#C27A2A' });
    P.grain(); P.border();
  });
  cue(tWon + 0.02, 'bell', { gain: 0.6 });

  // 7a ── a ship sails west across a grey sea in fast time-lapse, the scroll's glow a tiny light on deck (1859) ──────────
  const t7 = L(7), tPriv = Wd('privy', 7), tRev = Wd('reversed', 7), tTake = Wd('taking', 7), tAct = Wd('act', 7), tNo = Wd('no', 7);
  S('c_ship', t7, { cam: [540, 950], zoom: 0.04, note: 'fast time-lapse: a plain sailing ship (no flag) crosses a grey sea westward, clouds racing, a tiny warm light on its deck (the decree carried to London) (1859 big title)' }, (lt) => {
    P.bg(lt, { bands: ['#7E8A94', '#98A2AA', '#B4BAC0', '#CBCDCC'], sun: [lerp(900, 160, lt / 2), 520 - Math.sin(lt * 1.5) * 120, 50], sunCol: '#E6E2D6', horizon: 980 });
    // racing clouds
    for (let i = 0; i < 6; i++) { const cx = ((rnd(i) * 1400 - lt * 420 * (0.7 + rnd(i + 2))) % 1500 + 1500) % 1500 - 200, cy = 220 + rnd(i + 5) * 500; ctx.fillStyle = 'rgba(230,232,232,0.55)'; ctx.beginPath(); ctx.ellipse(cx, cy, 160 + rnd(i) * 80, 26, 0, 0, TAU); ctx.fill(); }
    P.sea(1000, lt * 4, { cols: ['#6E8088', '#57686F', '#41525A'], amp: 10, gap: 120 });
    // the ship (local, no flag), moving right -> left
    const sx = lerp(820, 300, eio(clamp(lt / 1.9))), sy = 1040 + Math.sin(lt * 5) * 8, r = Math.sin(lt * 4) * 0.04;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(r);
    ctx.fillStyle = '#3A2E2A'; ctx.beginPath(); ctx.moveTo(-200, -60); ctx.lineTo(200, -50); ctx.lineTo(150, 20); ctx.lineTo(-160, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1E1A18'; ctx.fillRect(-4, -420, 8, 370); ctx.fillRect(-104, -330, 6, 280);
    ctx.fillStyle = '#E8E2D2';
    for (const [mx, top, w, h] of [[0, -400, 150, 140], [0, -250, 180, 150], [-101, -320, 110, 120]]) { ctx.beginPath(); ctx.moveTo(mx - w / 2, top); ctx.quadraticCurveTo(mx - 20, top + 20, mx + w / 2, top); ctx.lineTo(mx + w / 2 - 8, top + h); ctx.quadraticCurveTo(mx - 30, top + h + 26, mx - w / 2 + 6, top + h); ctx.closePath(); ctx.fill(); }
    glow(60, -78, 70, 0.9); ctx.fillStyle = '#FFE09A'; ctx.beginPath(); ctx.arc(60, -78, 9, 0, TAU); ctx.fill();
    ctx.restore();
    // wake
    ctx.strokeStyle = 'rgba(230,236,236,0.5)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx + 160 + i * 70, 1056 + i * 10); ctx.lineTo(sx + 260 + i * 90, 1060 + i * 14); ctx.stroke(); }
    const ks = P.pop(lt, Wd('1859', 7) - t7);
    if (ks > 0) P.title('1859', 540, 420, 230, G.cream, { sc: ks, shadow: G.ink });
    P.grain(); P.border();
  });
  cue(Wd('1859', 7), 'drum', { gain: 0.45 });

  // 7b ── London: tall wood-panelled chamber, judges far behind a long table; the Madras scroll rolls up backward ───────
  S('c_privy', tPriv, { cam: [540, 950], zoom: 0.04, note: 'tall wood-panelled London chamber, high window of grey light, 5 faceless black-robed white-wigged figures far behind a long table; the glowing Madras scroll lies open in front (PRIVY COUNCIL, LONDON); on reversed it rolls up backward by itself and its glow dies (REVERSED)' }, (lt) => {
    chamber(lt);
    judges(lt, 900, 0.9);
    longTable(940, 140);
    const orv = tRev - tPriv, rk = eio(clamp((lt - orv) / 0.55));
    scroll(lerp(300, 300 + 440 * 0.94, rk), 1010, 440, 1 - rk * 0.94, { glow: (1 - rk) * (0.6 + 0.08 * Math.sin(lt * 4)) });
    // foreground: near edge of the table (we sit at the far end of the hall)
    ctx.fillStyle = '#24170E'; ctx.fillRect(-300, 1200, W + 600, H);
    const pa = 1 - clamp((lt - orv) / 0.25);
    const ks = P.pop(lt, 0.1);
    if (ks > 0) P.title('PRIVY COUNCIL', 540, 190, 100, G.cream, { sc: ks, shadow: G.ink, a: lerp(0.35, 1, pa) });
    if (pa > 0) { ctx.save(); ctx.globalAlpha = pa; P.tag('LONDON', 540, 1340, lt, Wd('london', 7) - tPriv, { size: 70, bg: '#55606E' }); ctx.restore(); }
    P.tag('REVERSED', 540, 1340, lt, orv + 0.1, { size: 104, bg: G.crimsonDk });
    P.grain(); P.border();
  });
  cue(tRev + 0.02, 'zip', { gain: 0.55 });

  // 7c ── ACT OF STATE drops as heavy stone blocks onto the table, dust puffs ───────────────────────────────────────────
  S('c_act', tTake, { cam: [540, 1000], zoom: 0.04, note: 'closer on the long dark table in grey window light, the rolled-up scroll lying small; three heavy grey stone blocks carved ACT / OF / STATE drop one after another onto the table, dust puffs, shake' }, (lt) => {
    const words = [['ACT', 250, Wd('act', 7) - tTake, 330], ['OF', 540, Wd('of', 7) - tTake, 210], ['STATE', 820, Wd('state', 7) - tTake, 330]];
    let sx = 0, sy = 0; for (const w of words) { const [a, b] = P.shk(lt, w[2] + 0.16, 16, 0.35); sx += a; sy += b; }
    ctx.save(); ctx.translate(sx, sy);
    chamber(lt);
    ctx.save(); ctx.globalAlpha = 0.5; judges(lt, 760, 0.75); ctx.restore();
    longTable(880, 560);
    scroll(420, 1000, 440, 0.06, {});
    const TY = 1180;
    for (const [txt, x, t0, bw] of words) {
      const k = clamp((lt - t0) / 0.16), y = lerp(-300, TY, k * k);
      if (lt < t0) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x + 10, TY + 30, bw / 2 * (0.5 + 0.5 * k), 18, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#B8B4AA'; ctx.fillRect(x - bw / 2, y - 230, bw, 260);
      ctx.fillStyle = '#D2CEC4'; ctx.fillRect(x - bw / 2, y - 230, bw, 24);
      ctx.fillStyle = '#8A867E'; ctx.fillRect(x + bw / 2 - 18, y - 230, 18, 260);
      ctx.save(); ctx.font = `700 ${txt.length > 3 ? 104 : 150}px Caladea, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#EDEAE2'; ctx.fillText(txt, x - 6, y - 96); ctx.fillStyle = '#3A3834'; ctx.fillText(txt, x - 9, y - 100); ctx.restore();
      // dust puff on landing
      const u = lt - t0 - 0.16;
      if (u > 0 && u < 0.9) { const e = eo(clamp(u / 0.8)); for (let i = 0; i < 10; i++) { const dir = i % 2 ? 1 : -1; ctx.fillStyle = `rgba(214,206,190,${0.55 * (1 - e)})`; ctx.beginPath(); ctx.arc(x + dir * (bw / 2 + 120 * e * (0.5 + rnd(i))), TY + 20 - 70 * e * rnd(i + 3), 18 + 40 * e, 0, TAU); ctx.fill(); } }
    }
    ctx.restore();
    P.grain(); P.border();
  });
  cue(tAct + 0.16, 'slam', { gain: 0.8 });

  // 7d ── back in the Madras hall: a plain wooden barrier gate lowers in front of the empty bench (NO COURT) ────────────
  const t8 = L(8), tYears = t8 - 0.25, tHand = Wd('handed', 8);
  S('c_nocourt', tNo, { cam: [540, 900], zoom: 0.04, note: 'the Madras court hall again, cooler and dimmer, the bench empty; a plain wooden boom barrier swings down in front of the bench and settles with a bounce (NO COURT)' }, (lt) => {
    madrasHall(lt, 0, 0.7 + 0.3 * clamp(lt / 1.5));
    const k = eob(clamp((lt - 0.2) / 0.55)), a = lerp(-1.25, 0, k);
    // post
    ctx.fillStyle = '#6A4A2E'; ctx.fillRect(130, 760, 60, 360); ctx.fillStyle = '#4E3420'; ctx.fillRect(116, 1100, 88, 30);
    ctx.save(); ctx.translate(160, 800); ctx.rotate(a);
    ctx.fillStyle = '#1E140C'; ctx.fillRect(4, 8, 820, 46);
    ctx.fillStyle = '#8A6038'; ctx.fillRect(0, 0, 820, 46); ctx.fillStyle = '#A27448'; ctx.fillRect(0, 0, 820, 10);
    ctx.fillStyle = '#6A4A2E'; ctx.beginPath(); ctx.arc(0, 23, 34, 0, TAU); ctx.fill();
    ctx.restore();
    P.tag('NO COURT', 540, 1200, lt, 0.5, { size: 104, bg: '#3C3A44' });
    P.grain(); P.border();
  });
  cue(tNo + 0.62, 'thud', { gain: 0.55 });

  // 8a ── slow years: the palace tower through seasons (monsoon rain, then sun) ─────────────────────────────────────────
  S('c_years', tYears, { cam: [540, 900], zoom: 0.03, note: 'time-lapse of years: the Thanjavur palace tower over paddy fields, a monsoon rain shower sweeps through then sun, fields green -> gold -> green, the sun arcs fast' }, (lt, d) => {
    const p = lt / d, rain = clamp(1 - Math.abs(p - 0.35) / 0.25);
    const sky = rain > 0 ? ['#7E8890', '#8E989E', '#A0A6A8'].map((c, i) => P.mix(AMBERDAY[i], c, rain)) : AMBERDAY;
    P.bg(lt, { bands: sky, sun: [lerp(150, 930, p), 520 - Math.sin(p * Math.PI) * 220, 80], sunCol: P.mix('#FFF0C2', '#C8CCCC', rain), horizon: 1000 });
    vimana(860, 1000, 0.75, P.mix('#C9A27A', '#9AA0A0', rain), 0.45);
    const fieldK = (Math.sin(p * TAU * 1.5) + 1) / 2;
    paddy(1020, lt * 3, { c1: P.mix(PADDY, PADDY_GOLD, fieldK), c2: P.mix(PADDY2, '#B49A3A', fieldK) });
    tower(420, 1040, 1.0, { lit: 0 });
    wing(530, 1040, 340, 160, 1);
    P.palm(110, 1100, 0.7, lt * 2); P.palm(980, 1120, 0.6, lt * 2 + 1);
    if (rain > 0) { ctx.save(); ctx.globalAlpha = 0.6 * rain; ctx.strokeStyle = '#E4EAEC'; ctx.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = (rnd(i) * 1300 + lt * 200) % 1300 - 100, y = (rnd(i + 7) * 1900 + lt * 2600) % 1900; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 60); ctx.stroke(); } ctx.restore(); }
    P.title('YEARS LATER', 540, 330, 80, G.cream, { a: P.inn(lt, 0.1), shadow: G.ink });
    P.grain(); P.border();
  });
  cue(tYears + 0.1, 'swell', { gain: 0.25 });

  // 8b ── the key on a small cushion slid slowly across a long table to the queen's waiting hands ───────────────────────
  S('c_key', tHand - 0.05, { cam: [540, 1000], zoom: 0.05, note: "close on a long teak table: the plain iron palace key on a small faded cushion is slid slowly from a dark-blue Company sleeve's fingertips across to Kamakshi Bai's waiting hands (indigo sleeves, gold border) (HANDED BACK, A FAVOUR, NOT A RIGHT); the light on the key cools" }, (lt) => {
    const o = (w) => Wd(w, 8) - tHand + 0.05, cool = clamp((lt - o('not')) / 0.6);
    P.bg(lt, { bands: ['#4A3024', '#5A3A2A', '#6A4430'], sun: null, horizon: 900 });
    glow(540, 700, 700, 0.35 * (1 - cool), '233,178,90');
    // table top (perspective trapezoid)
    ctx.fillStyle = '#5A341C'; ctx.beginPath(); ctx.moveTo(-300, 760); ctx.lineTo(W + 300, 760); ctx.lineTo(W + 300, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,6,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-300, 800 + i * i * 9 + i * 40); ctx.lineTo(W + 300, 800 + i * i * 9 + i * 40 + Math.sin(i) * 10); ctx.stroke(); }
    ctx.save(); ctx.translate(540, 1060); ctx.scale(1.45, 1.45); ctx.translate(-540, -1120);
    // slide: from right to left
    const sk = eio(clamp((lt - 0.2) / 1.5)), cx = lerp(800, 400, sk), cy = 1120;
    // Company sleeve from the right (pushing, then withdrawing)
    const sl = lerp(cx + 150, 1250, eio(clamp((lt - 1.8) / 0.8)));
    ctx.fillStyle = BLUE; ctx.beginPath(); ctx.moveTo(sl + 40, cy - 60); ctx.lineTo(W + 300, cy - 110); ctx.lineTo(W + 300, cy + 40); ctx.lineTo(sl + 40, cy + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E8E2D2'; ctx.fillRect(sl + 26, cy - 58, 22, 86);
    ctx.fillStyle = '#C9946C'; ctx.beginPath(); ctx.ellipse(sl, cy - 14, 34, 26, 0, 0, TAU); ctx.fill();
    // queen's hands from the left, palms up, waiting
    for (const [hy, dx] of [[cy - 70, 0], [cy + 60, -10]]) {
      ctx.fillStyle = SARI; ctx.beginPath(); ctx.moveTo(-300, hy - 50); ctx.lineTo(150 + dx, hy - 34); ctx.lineTo(150 + dx, hy + 34); ctx.lineTo(-300, hy + 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = GOLD; ctx.fillRect(132 + dx, hy - 36, 16, 72);
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(196 + dx, hy, 52, 32, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = P.mix(SKIN, '#fff', 0.15); ctx.beginPath(); ctx.ellipse(200 + dx, hy - 6, 34, 16, 0, 0, TAU); ctx.fill();
    }
    // cushion + key
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx + 8, cy + 46, 180, 30, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.mix('#8A3A3A', '#5A5A66', cool * 0.6); ctx.beginPath(); ctx.roundRect(cx - 170, cy - 40, 340, 90, 30); ctx.fill();
    ctx.fillStyle = P.mix('#A24A44', '#6A6A76', cool * 0.6); ctx.beginPath(); ctx.roundRect(cx - 160, cy - 46, 320, 60, 26); ctx.fill();
    ctx.fillStyle = GOLD; for (const tx of [-170, 170]) { ctx.beginPath(); ctx.arc(cx + tx, cy, 10, 0, TAU); ctx.fill(); }
    glow(cx, cy - 30, 200, (0.5 + 0.1 * Math.sin(lt * 3)) * (1 - cool * 0.85), '255,206,120');
    keySide(cx - 10, cy - 34, 0.85, -0.04, cool);
    ctx.restore();
    if (cool > 0) { ctx.fillStyle = `rgba(90,110,140,${0.28 * cool})`; ctx.fillRect(-300, -300, W + 600, H + 600); }
    const hb = 1 - 0.55 * clamp((lt - o('favour')) / 0.3);
    ctx.save(); ctx.globalAlpha = hb; P.tag('HANDED BACK', 540, 300, lt, 0.15, { size: 84, bg: '#3E6A5A' }); ctx.restore();
    P.tag('A FAVOUR', 380, 520, lt, o('favour'), { size: 80, bg: '#C27A2A', rot: -0.06 });
    P.tag('NOT A RIGHT', 680, 680, lt, o('not'), { size: 84, bg: G.crimsonDk, rot: 0.04 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(Wd('not', 8), 'tock', { gain: 0.45 });

  // 9 ── continuity map 12 / 38, next stop Tiruvarur (no captions) ─────────────────────────────────────────────────────
  S('c_map', L(9) - 0.05, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Thanjavur paints in, 12 / 38, next stop Tiruvarur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 12, lt, d });
  });
  cue(L(9) + 0.4, 'sparkle', { gain: 0.45 });

  // 10 ── plum dusk on the palace rampart: the queen + the two daughters from behind over the paddy (JUSTICE? PAPERWORK?) ─
  const t10 = L(10), tAnd = Wd('and', 10), tKey = Wd('key', 10);
  S('c_rampart', t10, { cam: [540, 1000], zoom: 0.04, note: 'plum-to-amber dusk, palace rampart: Kamakshi Bai and the two small daughters (jade, lilac) from behind, hand in hand, looking over paddy fields and canals to the far soft Big Temple vimana silhouette; two blank cream papers flutter past (JUSTICE? / PAPERWORK?), arrow down to the captions on below' }, (lt) => {
    const o = (w) => Wd(w, 10) - t10;
    P.bg(lt, { bands: DUSK, sun: [330, 980, 90], sunCol: '#F6C27A', horizon: 1010 });
    vimana(720, 1010, 0.9, '#6A3E52', 0.75);
    P.hills(1010, '#5A3A4A', 3.1, 24);
    paddy(1010, lt, { c1: '#4E6A3A', c2: '#435E32', water: 'rgba(233,170,100,0.75)' });
    for (let i = 0; i < 5; i++) P.palm(60 + i * 250 + rnd(i) * 60, 1060 + rnd(i + 3) * 30, 0.45 + rnd(i + 1) * 0.15, lt, '#2E2436');
    // rampart parapet
    ctx.fillStyle = '#7A4A3E'; ctx.fillRect(-300, 1270, W + 600, H);
    for (let x = -40; x < W + 60; x += 120) { ctx.fillStyle = '#8A5446'; ctx.fillRect(x, 1230, 80, 60); }
    ctx.fillStyle = '#5E362C'; ctx.fillRect(-300, 1290, W + 600, 14);
    const sw = Math.sin(lt * 0.8) * 3;
    queen(400 + sw, 1460, 1.25, lt, { hands: 'out' });
    girl(560 + sw, 1462, 1.15, lt, JADE, { hand: 'both' });
    girl(700 + sw, 1464, 1.05, lt, LILAC, { hand: 'l' });
    // two blank papers fluttering past (left -> right)
    for (let i = 0; i < 2; i++) {
      const u = lt - o('paperwork') + 0.6 + i * 0.25; if (u < 0) continue;
      const x = -120 + u * 520, y = 760 + i * 180 + Math.sin(u * 4 + i) * 50, r = Math.sin(u * 5 + i) * 0.8;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(1, 0.6 + 0.4 * Math.cos(u * 6 + i)); ctx.fillStyle = PAPER; ctx.fillRect(-60, -80, 120, 160); ctx.fillStyle = '#E0D2B2'; ctx.fillRect(-60, 66, 120, 14); ctx.restore();
    }
    const fade = 1 - clamp((lt - o('below') + 0.2) / 0.3) * 0.5;
    ctx.save(); ctx.globalAlpha = fade;
    P.tag('JUSTICE?', 330, 360, lt, o('justice'), { size: 96, bg: '#3E6A5A' });
    P.tag('PAPERWORK?', 660, 560, lt, o('paperwork'), { size: 88, bg: G.crimsonDk, rot: 0.04 });
    ctx.restore();
    const ap = eo(clamp((lt - o('below')) / 0.4));
    if (ap > 0) P.arrow(900, 1020, 900, 1420, ap, G.cream, 20);
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'swell', { gain: 0.3 });

  // 11 ── LOOP: A s1's lock close-up: the key slams in and turns on 'key', red flash + shake -> back to frame 0 ─────────
  S('c_loop', tAnd, { cam: [HOLE[0], HOLE[1]], zoom: 0.1, note: "LOOP (same door / lock / key / light code as A s1): extreme close on the heavy plain dark-iron lock on the tall teak-and-brass treasury door in plum -> amber raking light; the large plain iron key flies in from the camera, slams home on 'key', TURNS hard, the bolt shoots across, deep red flash + shake" }, (lt) => {
    const la = lt - (tKey - tAnd) + 0.08;            // A s1's clock: key seated at 0.08, turn + flash at HIT
    const [sx, sy] = P.shk(la, HIT, 34, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    aDoor(lt);
    const out = la < 0.08 ? lerp(2.2, 0, eio(clamp((la + 0.22) / 0.3))) : 0, ka = clamp((la + 0.22) / 0.06);
    const rot = la < HIT ? 0 : eob(clamp((la - HIT) / 0.14)) * Math.PI / 2;
    aBolt(la < HIT ? 0 : eo(clamp((la - HIT) / 0.1)));
    aLight(lt);
    if (la > -0.22 && la < 0.1) {
      ctx.save(); ctx.globalAlpha = 0.6 * clamp((0.1 - la) / 0.1) * ka; ctx.strokeStyle = A_AMBER_L; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) { const ox = HOLE[0] + 0.62 * 400 + i * 60, oy = HOLE[1] + 0.42 * 400 - i * 40; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + 260, oy + 180); ctx.stroke(); }
      ctx.restore();
    }
    P.burst(HOLE[0], HOLE[1], la, HIT, { col: A_CRIMSON, r: 600, n: 16 });
    P.burst(HOLE[0], HOLE[1], la, HIT + 0.03, { col: A_AMBER_L, r: 240, n: 10 });
    if (ka > 0) aKey(HOLE[0], HOLE[1], 1, rot, out, ka);
    ctx.restore();
    P.flash(0.6 * (la < HIT ? 0 : 1 - clamp((la - HIT) / 0.3)), A_CRIMSON);
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(tAnd + 0.05, 'whoosh', { gain: 0.25 });
  cue(tKey, 'thud', { gain: 0.85 });
  cue(tKey + 0.01, 'chisel', { gain: 0.6 });
}
