// Part B: lines 3-5 (L(3) .. L(6)).  AAZHI 38 #12 Thanjavur, the 1855 lapse.
// b1 warm amber day: the cream/terracotta Thanjavur palace tower over courtyard arches, a glinting canal in front,
//    coconut palms, the far Big Temple vimana as a soft silhouette; slow pan (1855 big title).
// b2 lamp-lit throne room: the faceless Raja (saffron angarkha, maroon turban, gold sash) seated calmly on a cushioned
//    seat under a scalloped canopy; slow push (SHIVAJI title, LAST MARATHA RAJA tag).
// b3 same room, wider and dimmer: slow cross-dissolve to the EMPTY seat, canopy cloth stirs, one oil lamp gutters but
//    stays lit (DIED small tag); the two small daughters (jade, lilac) walk in from behind to the steps (2 DAUGHTERS).
// b4 low close on the steps: the daughters from behind hand in hand in a soft gold glow; beside them a small empty
//    child's cushion stays dark in shadow (NO SON tag).
// b5 whitewashed Madras-style Company office, green louvred window: a dark-blue-coated faceless official turns a giant
//    blank ledger page; a huge blank cream sheet unrolls down the wall (DOCTRINE OF LAPSE title).
// b6 a plain family-tree diagram drawing itself on cream paper: saffron top dot, two grey daughter dots, the son slot an
//    empty dashed circle that cracks apart (NO HEIR tag).
// b7 office wall: a red-coat sleeve hangs a whole iron ring of palace keys on a plain wooden hook; through the window the
//    palace tower in amber light (TAKEN tag).
// b8 close: the tall teak-and-brass treasury door swings shut, the heavy iron padlock snaps closed (SEIZED tag).
// b9 amber palace arcade: red- and blue-coat clerks carry plain wooden chests and a rolled carpet out in a slow line
//    (PRIVATE PROPERTY tag).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const SAFF = '#D9822B', SAFF_DK = '#B36A20', TURB = '#6E1F2A', TURB_DK = '#521520', SASH = '#D9A94A', SKIN = '#7A5240';
const JADE = '#3E8E7E', LILAC = '#B9A3CF', HAIR = '#2A1C18';
const REDC = '#A8322D', REDC_DK = '#7E2420', BLUEC = '#2C3A55', BLUEC_DK = '#1F2A40', CUFF = '#EFE6D2';
const PCREAM = '#EFE0C2', TERRA = '#B9603A', TERRA_DK = '#8A4228';
const TEAK = '#6B4024', TEAK_DK = '#4E2E19', BRASS = '#C99A3E', BRASS_HI = '#EAC873';
const IRON = '#2B2A2E', IRON_HI = '#5C5A62';
const AMBER = ['#F6DDA0', '#F1C77A', '#EBB062', '#E39D52'];
const ROOM = ['#24151B', '#2F1A20', '#3C2126', '#4A2A29'];

// ---------- local shapes ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// Thanjavur Maratha palace tower: tall tiered pale-cream tower with terracotta bands and arched openings. y = base.
function tower(x, y, s, lit = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tiers = [[150, 150], [134, 130], [118, 120], [102, 110], [86, 100], [70, 90], [54, 80]];
  let yy = 0;
  tiers.forEach(([hw, h], i) => {
    ctx.fillStyle = i % 2 ? '#EADBB8' : PCREAM; ctx.fillRect(-hw, yy - h, hw * 2, h);
    ctx.fillStyle = TERRA; ctx.fillRect(-hw - 10, yy - h - 12, hw * 2 + 20, 14);
    ctx.fillStyle = TERRA_DK; ctx.fillRect(-hw - 10, yy - h + 2, hw * 2 + 20, 4);
    const n = i < 3 ? 3 : 2, gap = (hw * 2) / n;
    for (let k = 0; k < n; k++) {
      const ax = -hw + gap * (k + 0.5), aw = Math.min(30, gap * 0.28), top = yy - h + 34, bot = yy - 14;
      ctx.fillStyle = lit > 0 && (i + k) % 2 === 0 ? P.mix(TERRA_DK, '#FFD27A', lit) : TERRA_DK;
      ctx.fillRect(ax - aw, top, aw * 2, bot - top); ctx.beginPath(); ctx.arc(ax, top, aw, Math.PI, 0); ctx.fill();
    }
    yy -= h + 12;
  });
  // small domed pavilion on top
  ctx.fillStyle = PCREAM; ctx.fillRect(-40, yy - 50, 80, 50);
  ctx.fillStyle = TERRA; ctx.beginPath(); ctx.ellipse(0, yy - 50, 52, 40, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-56, yy - 56, 112, 10);
  ctx.restore();
}
// Big Temple vimana: far soft stepped pyramid silhouette with a round cap, nothing else.
function vimana(x, y, s, col, a = 0.55) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = col;
  for (let i = 0; i < 12; i++) { const w = 200 - i * 14, h = 34; ctx.fillRect(-w, -i * h - h, w * 2, h + 2); }
  ctx.fillRect(-150, -60, 300, 60);
  ctx.beginPath(); ctx.ellipse(0, -12 * 34 - 20, 46, 40, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
}
// row of cream courtyard arches with terracotta frames
function arcade(y, top, x0, n, gap, col = PCREAM, inner = TERRA_DK) {
  ctx.fillStyle = col; ctx.fillRect(-300, top, W + 600, y - top);
  ctx.fillStyle = TERRA; ctx.fillRect(-300, top, W + 600, 18);
  for (let i = 0; i < n; i++) {
    const ax = x0 + i * gap, aw = gap * 0.34, at = top + 110;
    ctx.fillStyle = inner; ctx.fillRect(ax - aw, at, aw * 2, y - at); ctx.beginPath(); ctx.arc(ax, at, aw, Math.PI, 0); ctx.fill();
  }
}
// seated Raja, faceless. origin = seat surface centre. height above seat ~ 300*s.
function rajaSeated(x, y, s, lt, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const br = Math.sin(lt * 1.6) * 2;
  // lap / folded legs under the long coat
  ctx.fillStyle = SAFF; ctx.beginPath(); ctx.ellipse(0, -26, 140, 44, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = SAFF_DK; ctx.beginPath(); ctx.ellipse(0, -14, 120, 22, 0, 0, Math.PI); ctx.fill();
  // torso
  poly([[-64, -40], [-52, -214 + br], [52, -214 + br], [64, -40]], SAFF);
  ctx.fillStyle = SAFF_DK; ctx.fillRect(-4, -210 + br, 8, 170);
  // gold sash
  ctx.strokeStyle = SASH; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-44, -206 + br); ctx.lineTo(52, -60); ctx.stroke();
  // arms resting on knees
  ctx.strokeStyle = SAFF_DK; ctx.lineWidth = 32;
  ctx.beginPath(); ctx.moveTo(-54, -196 + br); ctx.quadraticCurveTo(-96, -120, -102, -40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(54, -196 + br); ctx.quadraticCurveTo(96, -120, 102, -40); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(-104, -34, 17, 0, TAU); ctx.arc(104, -34, 17, 0, TAU); ctx.fill();
  // neck + faceless head
  ctx.fillRect(-14, -236 + br, 28, 28);
  ctx.beginPath(); ctx.arc(0, -258 + br, 38, 0, TAU); ctx.fill();
  // maroon Maratha-style turban: flat wrapped body with a swept side crest
  ctx.fillStyle = TURB; ctx.beginPath(); ctx.ellipse(0, -286 + br, 50, 26, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(18, -304 + br, 40, 20, -0.25, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(46, -296 + br, 18, 14, 0.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = TURB_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, -282 + br); ctx.quadraticCurveTo(0, -306 + br, 50, -294 + br); ctx.stroke();
  ctx.strokeStyle = SASH; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-46, -276 + br); ctx.quadraticCurveTo(0, -290 + br, 48, -280 + br); ctx.stroke();
  ctx.restore();
}
// a small girl seen from behind, long skirt; y = feet; height ~ 230*s. hand: -1 holds left, 1 holds right.
function girl(x, y, s, col, lt, hand, walk = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = walk ? Math.sin(lt * 7 + x) * 6 : Math.sin(lt * 1.4 + x) * 2;
  const dk = P.mix(col, '#1A1A22', 0.25);
  // skirt (to the ground, slight flare + sway)
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-26, -118); ctx.lineTo(26, -118); ctx.lineTo(48 + sw, 0); ctx.lineTo(-48 + sw, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; ctx.fillRect(-46 + sw, -12, 92, 12);
  // blouse
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-24, -118); ctx.lineTo(-22, -170); ctx.quadraticCurveTo(0, -180, 22, -170); ctx.lineTo(24, -118); ctx.closePath(); ctx.fill();
  // arms: outer hangs, inner reaches to the partner's hand
  ctx.strokeStyle = SKIN; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-hand * 22, -164); ctx.lineTo(-hand * 30, -104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hand * 22, -164); ctx.quadraticCurveTo(hand * 40, -120, hand * 62, -108); ctx.stroke();
  // head from behind (hair) + braid
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -196, 26, 0, TAU); ctx.fill();
  ctx.strokeStyle = HAIR; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -180); ctx.quadraticCurveTo(4 + sw * 0.3, -150, 2, -122); ctx.stroke();
  ctx.fillStyle = SASH; ctx.beginPath(); ctx.arc(2, -120, 5, 0, TAU); ctx.fill();
  ctx.restore();
}
function daughters(x, y, s, lt, walk = 0) {
  girl(x - 50 * s, y, s, JADE, lt, 1, walk);
  girl(x + 50 * s, y + 4 * s, s * 0.94, LILAC, lt + 0.3, -1, walk);
}
// small brass oil lamp on a stand; flick 0..1 guttering amount. y = base.
function oilLamp(x, y, s, lt, gut = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(0, 0, 50, 12, 0, 0, TAU); ctx.fill();
  ctx.fillRect(-7, -230, 14, 230);
  ctx.beginPath(); ctx.ellipse(0, -120, 22, 9, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-46, -236); ctx.quadraticCurveTo(0, -206, 46, -236); ctx.closePath(); ctx.fill();
  ctx.fillStyle = BRASS_HI; ctx.fillRect(-40, -240, 80, 6);
  // flame: guttering = shrinks, leans and wobbles, never out
  const fl = 1 - gut * (0.45 + 0.25 * Math.sin(lt * 13)) + 0.06 * Math.sin(lt * 9), lean = gut * Math.sin(lt * 6) * 0.35 + Math.sin(lt * 3) * 0.06;
  ctx.restore();
  const fx = x, fy = y - 244 * s;
  glow(fx, fy - 20 * s, 300 * s * (0.6 + 0.4 * fl), 'rgba(255,190,90,0.55)', 1);
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean); ctx.scale(s, s * fl);
  ctx.fillStyle = '#FFB347'; ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(26, -20, 0, 0); ctx.quadraticCurveTo(-26, -20, 0, -70); ctx.fill();
  ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(12, -12, 0, 0); ctx.quadraticCurveTo(-12, -12, 0, -40); ctx.fill();
  ctx.restore();
}
// lamp-lit throne room. stir 0..1 canopy motion; returns nothing. Seat cushion top at y=1000 around x=540.
function throneRoom(lt, stir = 0.3, gut = 0, dim = 0) {
  P.bg(lt, { bands: ROOM, sun: null, horizon: 1300 });
  // back wall recess arches
  for (let i = 0; i < 4; i++) {
    const ax = 135 + i * 270;
    ctx.fillStyle = '#20121A'; ctx.fillRect(ax - 80, 420, 160, 760); ctx.beginPath(); ctx.arc(ax, 420, 80, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#5A2F2A'; ctx.fillRect(-300, 260, W + 600, 26);
  // pillars
  for (const px of [70, 1010]) { ctx.fillStyle = '#8C5A3C'; ctx.fillRect(px - 44, 280, 88, 980); ctx.fillStyle = '#6E4430'; ctx.fillRect(px - 54, 280, 108, 30); ctx.fillRect(px - 54, 1220, 108, 40); }
  // floor
  ctx.fillStyle = '#3A1F1E'; ctx.fillRect(-300, 1250, W + 600, 800);
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#7A4A30'; ctx.beginPath(); ctx.ellipse(540, 1290, 520, 70, 0, 0, TAU); ctx.fill(); ctx.restore();
  // steps
  [[300, 1060, 480, 60], [250, 1120, 580, 64], [200, 1184, 680, 70]].forEach(([x, y, w, h], i) => {
    ctx.fillStyle = i % 2 ? '#C9AE86' : '#D9C29A'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(40,20,10,0.35)'; ctx.fillRect(x, y + h - 10, w, 10);
  });
  // canopy posts + cloth
  ctx.fillStyle = BRASS; for (const px of [300, 780]) ctx.fillRect(px - 10, 520, 20, 545);
  ctx.fillStyle = TURB; ctx.fillRect(260, 470, 560, 64);
  ctx.beginPath(); ctx.moveTo(260, 534);
  for (let i = 0; i <= 8; i++) { const x0 = 260 + i * 70, wv = Math.sin(lt * (1.5 + stir * 2) + i * 0.9) * (4 + stir * 16); ctx.quadraticCurveTo(x0 - 35, 586 + wv, x0, 534 + wv * 0.3); }
  ctx.lineTo(820, 534); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SASH; ctx.fillRect(260, 462, 560, 12); ctx.fillRect(260, 528, 560, 6);
  // cushioned seat: bolster + seat cushion
  ctx.fillStyle = '#8E3644'; ctx.beginPath(); ctx.roundRect(350, 880, 380, 90, 45); ctx.fill();
  ctx.fillStyle = '#A64656'; ctx.fillRect(380, 896, 320, 10);
  ctx.fillStyle = '#7A2E3A'; ctx.beginPath(); ctx.roundRect(320, 990, 440, 72, 14); ctx.fill();
  ctx.fillStyle = SASH; ctx.fillRect(320, 990, 440, 8); ctx.fillRect(320, 1052, 440, 6);
  // light from the lamp
  oilLamp(880, 1250, 1.0, lt, gut);
  if (dim > 0) { ctx.save(); ctx.globalAlpha = dim; ctx.fillStyle = '#10080C'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
}
// plain iron key (no letters, no crest). origin = bow centre, shaft along +x.
function key(x, y, s, rot = 0, col = IRON) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; ctx.beginPath(); ctx.arc(Math.cos(a) * 34, Math.sin(a) * 34, 11, 0, TAU); ctx.fill(); }
  ctx.fillRect(30, -7, 150, 14);
  ctx.fillRect(56, -12, 10, 24);
  ctx.fillRect(150, 6, 12, 28); ctx.fillRect(168, 6, 12, 40);
  ctx.restore();
}
// faceless standing official/clerk with a plain hat; y = feet; height ~ 340*s. coat colour.
function clerk(x, y, s, coat, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const st = o.walk ? Math.sin(lt * 5 + (o.ph || 0)) : 0;
  ctx.strokeStyle = '#2A2A30'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -150); ctx.lineTo(-14 + st * 26, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -150); ctx.lineTo(14 - st * 26, 0); ctx.stroke();
  poly([[-44, -120], [-38, -268], [38, -268], [50, -110]], coat);
  poly([[38, -150], [56, -96], [30, -96]], P.mix(coat, '#000000', 0.25));
  ctx.fillStyle = CUFF; poly([[-12, -268], [0, -236], [12, -268]], CUFF);
  ctx.fillStyle = '#D4B49A'; ctx.beginPath(); ctx.arc(0, -300, 32, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1F2027'; ctx.beginPath(); ctx.ellipse(0, -322, 48, 10, 0, 0, TAU); ctx.fill(); ctx.fillRect(-28, -362, 56, 42);
  ctx.restore();
}
function chest(x, y, s, col = '#8A5A34') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.fillRect(-80, -60, 160, 60);
  ctx.fillStyle = P.mix(col, '#000000', 0.2); ctx.beginPath(); ctx.roundRect(-84, -92, 168, 36, [20, 20, 0, 0]); ctx.fill();
  ctx.fillStyle = '#3A2A1E'; ctx.fillRect(-60, -92, 10, 92); ctx.fillRect(50, -92, 10, 92);
  ctx.restore();
}

export function buildB(add, cue) {
  // ---- shot starts ----
  const b1 = L(3) - 0.12;
  const b2 = Wd('shivaji', 3);
  const b3 = Wd('died', 3) - 0.05;
  const b4 = Wd('but', 3) - 0.1;
  const b5 = L(4) + 0.15;
  const b6 = Wd('no', 4) - 0.15;
  const b7 = Wd('company', 4) - 0.1;
  const b8 = L(5) - 0.35;
  const b9 = Wd('family', 5) - 0.25;

  // ---- b1: palace courtyard, warm amber day, 1855 ----
  const y1855 = Wd('1855', 3) - b1;
  cue(b1 + y1855, 'swell', { gain: 0.35 });
  add({ id: 'b1-palace-1855', at: b1, cam: [540, 820], zoom: 0.04, note: 'warm amber day: the tall cream/terracotta tiered Thanjavur palace tower over a row of courtyard arches, the far Big Temple vimana soft silhouette, coconut palms, a canal glinting in front; slow lateral pan (1855 big title)', draw: (lt, d) => {
    const pan = lt * 16;
    P.bg(lt, { bands: AMBER, sun: [820, 520, 120], sunCol: '#FCE7B0', horizon: 1000 });
    ctx.save(); ctx.translate(-pan * 0.2, 0); vimana(230, 1010, 0.9, '#C98B55', 0.5); ctx.restore();
    ctx.save(); ctx.translate(-pan * 0.3, 0); P.hills(1030, '#C9A060', 4, 30); ctx.restore();
    ctx.save(); ctx.translate(-pan * 0.5, 0); tower(640, 1060, 0.7); ctx.restore();
    ctx.save(); ctx.translate(-pan * 0.7, 0); arcade(1240, 1030, 0, 9, 160); ctx.restore();
    // paddy strip + canal
    ctx.fillStyle = '#6E9A4A'; ctx.fillRect(-300, 1240, W + 600, 90);
    ctx.fillStyle = '#5A8A3E'; for (let i = 0; i < 30; i++) ctx.fillRect(((i * 60 - pan * 1.1) % 1500) - 200, 1262 + (i % 3) * 18, 30, 6);
    ctx.fillStyle = '#4C8C96'; ctx.fillRect(-300, 1330, W + 600, 140);
    ctx.fillStyle = '#3B7480'; ctx.fillRect(-300, 1430, W + 600, 40);
    for (let i = 0; i < 18; i++) {
      const gx = ((rnd(i) * 1300 - pan * 1.4) % 1300 + 1300) % 1300 - 100, gy = 1350 + rnd(i + 5) * 90, a = 0.5 + 0.5 * Math.sin(lt * 4 + i * 1.7);
      ctx.fillStyle = `rgba(255,240,190,${a})`; ctx.fillRect(gx, gy, 40 + rnd(i + 2) * 40, 5);
    }
    ctx.fillStyle = '#6E9A4A'; ctx.fillRect(-300, 1470, W + 600, 600);
    ctx.save(); ctx.translate(-pan * 1.3, 0); P.palm(-20, 1480, 1.25, lt, '#2F5A36'); P.palm(980, 1480, 1.1, lt + 1, '#2F5A36'); P.palm(1180, 1470, 0.9, lt + 2, '#2F5A36'); ctx.restore();
    const k = P.pop(lt, y1855 - 0.05, 0.5);
    if (k > 0) P.title('1855', 540, 250, 220, G.cream, { sc: k, a: clamp(k * 1.5), shadow: TERRA_DK });
    P.grain(); P.border();
  } });

  // ---- b2: the Raja seated in the lamp-lit throne room ----
  const yLast = Wd('last', 3) - b2;
  cue(b2 + 0.05, 'whoosh', { gain: 0.2 });
  add({ id: 'b2-raja-seated', at: b2, cam: [540, 860], zoom: 0.05, note: 'lamp-lit throne room, dark plum-brown walls and arches, brass-posted canopy with a scalloped maroon cloth; the faceless Raja (saffron long angarkha, maroon Maratha turban, thin gold sash) sits calmly on a cushioned seat, a brass oil lamp beside; slow push in (SHIVAJI title, LAST MARATHA RAJA tag)', draw: (lt, d) => {
    throneRoom(lt, 0.2, 0);
    rajaSeated(540, 1000, 1.0, lt);
    const k = P.pop(lt, 0.1, 0.5);
    if (k > 0) P.title('SHIVAJI', 540, 250, 150, '#F6D9A8', { sc: k, a: clamp(k * 1.5), shadow: '#120A0E' });
    P.tag('LAST MARATHA RAJA', 540, 400, lt, yLast, { bg: TURB, size: 50 });
    P.grain(); P.border();
  } });

  // ---- b3: empty seat, lamp gutters, daughters walk in ----
  const yLeft = Wd('left', 3) - b3, yDau = Wd('daughters', 3) - b3;
  cue(b3 + 0.05, 'swell', { gain: 0.22 });
  add({ id: 'b3-empty-seat', at: b3, cam: [540, 1000], zoom: 0.03, note: 'same throne room, dimmer: slow cross-dissolve, the Raja fades and the cushioned seat is EMPTY, the canopy cloth stirs, the single oil lamp gutters but stays lit (DIED small quiet tag); the two small daughters (jade, lilac long skirts) walk in from behind hand in hand toward the steps (2 DAUGHTERS tag)', draw: (lt, d) => {
    throneRoom(lt + 3, 0.9, 0.8, 0.12);
    rajaSeated(540, 1000, 1.0, lt + 3, 1 - eio(seg(lt, 0.0, 0.9)));
    // daughters walk in from the bottom toward the steps
    const w = eo(seg(lt, yLeft - 0.1, yLeft + 1.0));
    if (lt > yLeft - 0.1) {
      const gy = lerp(1560, 1330, w), gs = lerp(1.25, 0.95, w);
      glow(540, gy - 120, 260, 'rgba(255,205,120,0.35)', w);
      daughters(540, gy, gs, lt, w < 1 ? 1 : 0);
    }
    P.tag('DIED', 540, 250, lt, 0.5, { bg: '#4A3A44', size: 46, rot: 0 });
    P.tag('2 DAUGHTERS', 540, 400, lt, yDau, { bg: JADE, size: 62 });
    P.grain(); P.border();
  } });

  // ---- b4: close on the steps, the dark empty child's cushion ----
  const yNo = Wd('no', 3) - b4;
  cue(b4 + yNo + 0.05, 'tock', { gain: 0.5 });
  add({ id: 'b4-no-son', at: b4, cam: [540, 1050], zoom: 0.04, note: 'low close on the cream steps: the two daughters from behind hand in hand in a soft gold glow; to their right a small empty child\'s cushion on the step stays dark in shadow (NO SON tag)', draw: (lt, d) => {
    P.bg(lt, { bands: ROOM, sun: null, horizon: 1200 });
    const dr = lt * 10;
    ctx.save(); ctx.translate(-dr * 0.3, 0);
    // big steps rising away
    ctx.fillStyle = '#7A2E3A'; ctx.beginPath(); ctx.roundRect(160, 520, 760, 120, 20); ctx.fill();
    ctx.fillStyle = SASH; ctx.fillRect(160, 520, 760, 10);
    [[60, 640, 960, 160], [-40, 800, 1160, 190], [-140, 990, 1360, 230]].forEach(([x, y, w, h], i) => {
      ctx.fillStyle = i % 2 ? '#C9AE86' : '#D9C29A'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(40,20,10,0.35)'; ctx.fillRect(x, y + h - 14, w, 14);
    });
    ctx.restore();
    ctx.fillStyle = '#3A1F1E'; ctx.fillRect(-300, 1220, W + 600, 800);
    // gold glow on the girls
    const gl = 0.75 + 0.1 * Math.sin(lt * 2);
    glow(390, 1060, 380, 'rgba(255,205,120,0.55)', gl);
    // the dark empty child's cushion on the step (right), in shadow
    ctx.save(); ctx.translate(-dr * 0.5, 0);
    glow(790, 970, 200, 'rgba(10,5,8,0.5)', 1);
    ctx.fillStyle = '#3B1D24'; ctx.beginPath(); ctx.roundRect(690, 930, 200, 62, 26); ctx.fill();
    ctx.fillStyle = '#5A3A32'; ctx.fillRect(700, 932, 180, 5);
    // a faint outline pulse at NO SON (nobody arrives)
    if (lt > yNo) { ctx.save(); ctx.globalAlpha = 0.5 * Math.max(0, Math.sin(clamp((lt - yNo) / 0.8) * Math.PI)); ctx.strokeStyle = '#D9C29A'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.roundRect(680, 920, 220, 82, 30); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    daughters(380 - dr * 0.4, 1000, 1.45, lt, 0);
    P.tag('NO SON', 790, 760, lt, yNo, { bg: '#4A3A44', size: 70, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- b5: Company office, giant ledger page, blank sheet unrolls (DOCTRINE OF LAPSE) ----
  const yDoc = Wd('doctrine', 4) - b5;
  cue(b5 + 0.1, 'slide', { gain: 0.35 });
  add({ id: 'b5-office-doctrine', at: b5, cam: [540, 900], zoom: 0.04, note: 'whitewashed Madras-style Company office with a tall green-louvred window: a faceless official in a dark blue frock coat at a teak desk turns a giant blank cream ledger page; a huge blank cream sheet unrolls down the wall from a roller (DOCTRINE OF LAPSE title on it)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#ECE4D2', '#E6DCC6', '#DED2B8'], sun: null, horizon: 1200 });
    ctx.fillStyle = '#CDBF9F'; ctx.fillRect(-300, 1180, W + 600, 30);
    ctx.fillStyle = '#B79E78'; ctx.fillRect(-300, 1210, W + 600, 800);
    // tall louvred window (left)
    ctx.fillStyle = '#9FC8D4'; ctx.fillRect(60, 380, 150, 640);
    ctx.fillStyle = '#3F7058'; for (let y = 390; y < 1010; y += 26) ctx.fillRect(60, y + Math.sin(lt * 0.8) * 2, 150, 12);
    ctx.fillStyle = '#E9E0CC'; ctx.fillRect(130, 380, 10, 640);
    // unrolling blank sheet
    const u = eio(seg(lt, 0.15, yDoc + 0.2)), sb = lerp(170, 1060, u);
    ctx.fillStyle = 'rgba(60,40,20,0.2)'; ctx.fillRect(282, 170, 520, sb - 160);
    ctx.fillStyle = '#F6ECD2'; ctx.fillRect(270, 160, 520, sb - 160);
    ctx.fillStyle = '#E6D7B4'; ctx.beginPath(); ctx.ellipse(530, sb, 270, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = TEAK; ctx.fillRect(240, 140, 580, 34); ctx.beginPath(); ctx.arc(240, 157, 24, 0, TAU); ctx.arc(820, 157, 24, 0, TAU); ctx.fill();
    const kt = P.pop(lt, yDoc, 0.5);
    if (kt > 0) { P.title('DOCTRINE', 530, 470, 120, BLUEC, { sc: kt, a: clamp(kt * 1.5), shadow: '#CDBF9F' }); P.title('OF LAPSE', 530, 620, 120, REDC, { sc: kt, a: clamp(kt * 1.5), shadow: '#CDBF9F' }); }
    // official seated at the right side of the desk, facing left
    const ox = 800, oy = 1330, b = Math.sin(lt * 1.3) * 2;
    ctx.fillStyle = TEAK_DK; ctx.fillRect(ox - 60, oy - 140, 120, 18); ctx.fillRect(ox + 40, oy - 330, 16, 200);
    poly([[ox - 56, oy - 130], [ox - 46, oy - 300 + b], [ox + 46, oy - 300 + b], [ox + 56, oy - 130]], BLUEC);
    ctx.fillStyle = CUFF; poly([[ox - 40, oy - 300 + b], [ox - 20, oy - 270 + b], [ox - 30, oy - 300 + b]], CUFF);
    ctx.fillStyle = '#D4B49A'; ctx.beginPath(); ctx.arc(ox, oy - 336 + b, 36, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3A2A22'; ctx.beginPath(); ctx.arc(ox + 8, oy - 346 + b, 34, Math.PI * 1.1, Math.PI * 2.1); ctx.fill();
    // desk
    ctx.fillStyle = TEAK; ctx.fillRect(140, 1200, 820, 40); ctx.fillStyle = TEAK_DK; ctx.fillRect(170, 1240, 760, 230);
    // giant ledger, page turned by the official's hand
    const lx = 470, ly = 1190;
    ctx.fillStyle = '#5A2A22'; ctx.fillRect(lx - 290, ly - 18, 580, 22);
    ctx.fillStyle = '#F3E8D0'; ctx.fillStyle = '#E6D7B4'; ctx.fillRect(lx - 284, ly - 6, 568, 14); poly([[lx - 280, ly - 40], [lx - 6, ly - 70], [lx - 6, ly - 4], [lx - 280, ly]], '#F3E8D0');
    poly([[lx + 6, ly - 70], [lx + 280, ly - 40], [lx + 280, ly], [lx + 6, ly - 4]], '#EDE0C4');
    const pt = eio(seg(lt, 0.4, 1.5)), ang = pt * Math.PI;
    const px = Math.cos(ang) * 274, py = -Math.sin(ang) * 260;
    poly([[lx, ly - 70], [lx + px, ly - 40 + py], [lx + px, ly + py], [lx, ly - 4]], pt < 0.5 ? '#F8EFDA' : '#E6D7B4');
    // arm reaching to the page edge
    ctx.strokeStyle = BLUEC; ctx.lineWidth = 30; ctx.lineCap = 'round';
    const hx = lerp(lx + px, ox - 60, pt > 0.95 ? eo(seg(lt, 1.5, 2.0)) : 0), hy = lerp(ly - 10 + py, oy - 200, pt > 0.95 ? eo(seg(lt, 1.5, 2.0)) : 0);
    ctx.beginPath(); ctx.moveTo(ox - 40, oy - 270 + b); ctx.quadraticCurveTo(lerp(ox - 40, hx, 0.5), Math.max(oy - 270, hy) + 40, hx + 20, hy); ctx.stroke();
    ctx.fillStyle = '#D4B49A'; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, TAU); ctx.fill();
    P.grain(); P.border();
  } });

  // ---- b6: family tree diagram, son slot cracks (NO HEIR) ----
  const yHeir = Wd('heir', 4) - b6;
  cue(b6 + yHeir, 'thud', { gain: 0.55 });
  add({ id: 'b6-tree-no-heir', at: b6, cam: [540, 860], zoom: 0.04, note: 'a plain family-tree line diagram drawing itself on cream paper (no names): a saffron top dot, lines down to two grey daughter dots and a son slot that is only an empty dashed circle, which cracks and splits apart (NO HEIR tag)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#F1E6CC', '#ECDFC2', '#E6D7B6'], sun: null });
    const dr = Math.sin(lt * 0.7) * 6;
    ctx.save(); ctx.translate(dr, 0);
    const ink = '#3A2E2A', p1 = eio(seg(lt, 0.0, 0.5)), p2 = eio(seg(lt, 0.35, 0.9));
    ctx.strokeStyle = ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
    const top = [540, 560], bar = 820, kids = [[260, 1060], [540, 1060], [820, 1060]];
    ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(top[0], lerp(top[1], bar, p1)); ctx.stroke();
    if (p1 >= 1) { ctx.beginPath(); ctx.moveTo(540 - 280 * p2, bar); ctx.lineTo(540 + 280 * p2, bar); ctx.stroke(); }
    const p3 = eio(seg(lt, 0.8, 1.2));
    if (p3 > 0) for (const [kx, ky] of kids) { ctx.beginPath(); ctx.moveTo(kx, bar); ctx.lineTo(kx, lerp(bar, ky - 70, p3)); ctx.stroke(); }
    // top dot
    const kt = P.pop(lt, 0.05, 0.4); ctx.fillStyle = SAFF; ctx.beginPath(); ctx.arc(top[0], top[1], 70 * kt, 0, TAU); ctx.fill();
    ctx.fillStyle = TURB; ctx.beginPath(); ctx.arc(top[0], top[1], 22 * kt, 0, TAU); ctx.fill();
    // daughters: grey dots with a thin colour ring (they stay grey)
    const kd = P.pop(lt, 1.0, 0.4);
    if (kd > 0) for (const [i, c] of [[0, JADE], [1, LILAC]]) {
      const [kx, ky] = kids[i];
      ctx.fillStyle = '#9A948C'; ctx.beginPath(); ctx.arc(kx, ky, 64 * kd, 0, TAU); ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(kx, ky, 72 * kd, 0, TAU); ctx.stroke();
    }
    // son slot: dashed empty circle, cracks at HEIR
    const [sx, sy] = kids[2], cr = eo(seg(lt, yHeir, yHeir + 0.5));
    const [shx, shy] = P.shk(lt, yHeir, 12, 0.4);
    if (kd > 0) {
      ctx.save(); ctx.translate(shx, shy); ctx.strokeStyle = '#7A1E22'; ctx.lineWidth = 10; ctx.setLineDash([22, 14]);
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(sx + side * cr * 26, sy + cr * 30); ctx.rotate(side * cr * 0.25);
        ctx.beginPath(); ctx.arc(0, 0, 66 * kd, side < 0 ? Math.PI * 0.55 : -Math.PI * 0.45, side < 0 ? Math.PI * 1.45 : Math.PI * 0.45); ctx.stroke();
        ctx.restore();
      }
      ctx.setLineDash([]);
      if (lt > yHeir) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx, sy - 80); ctx.lineTo(sx + 12, sy - 30); ctx.lineTo(sx - 10, sy + 10); ctx.lineTo(sx + 8, sy + 80); ctx.globalAlpha = 1 - cr * 0.6; ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    P.burst(sx, sy, lt, yHeir, { col: '#B3202F', r: 200, n: 10 });
    P.tag('NO HEIR', 540, 1300, lt, yHeir, { bg: G.crimson, size: 84 });
    P.grain(); P.border();
  } });

  // ---- b7: red-coat sleeve hangs the ring of palace keys on a Company hook (TAKEN) ----
  const yTook = Wd('took', 4) - b7, hang = yTook - 0.05;
  cue(b7 + hang, 'slam', { gain: 0.35 });
  add({ id: 'b7-keyring-hook', at: b7, cam: [540, 820], zoom: 0.04, note: 'whitewashed office wall, an arched window showing the palace tower in amber light; a red-coat sleeve (white cuff) brings a big iron ring of plain palace keys down and hangs it on a plain wooden hook board; the ring swings (TAKEN tag)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#E9E0CC', '#E3D8C1', '#DCCFB4'], sun: null, horizon: 1300 });
    // arched window with the palace tower outside
    ctx.save(); ctx.beginPath(); ctx.rect(560, 420, 380, 640); ctx.arc(750, 420, 190, Math.PI, 0); ctx.clip();
    P.bg(lt, { bands: AMBER, sun: [860, 360, 70], sunCol: '#FCE7B0', horizon: 1060 });
    tower(760 - lt * 6, 1060, 0.56, 0);
    ctx.fillStyle = '#6E9A4A'; ctx.fillRect(500, 1000, 500, 80);
    ctx.restore();
    ctx.strokeStyle = '#8A6A44'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(560, 1060); ctx.lineTo(560, 420); ctx.arc(750, 420, 190, Math.PI, 0); ctx.lineTo(940, 1060); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#8A6A44'; ctx.fillRect(540, 1060, 420, 26);
    // hook board
    ctx.fillStyle = TEAK; ctx.fillRect(110, 520, 360, 70); ctx.fillStyle = TEAK_DK; ctx.fillRect(110, 578, 360, 12);
    ctx.fillStyle = TEAK_DK; for (const hx of [180, 400]) { ctx.beginPath(); ctx.arc(hx, 556, 12, 0, TAU); ctx.fill(); }
    // the big hook (wooden peg)
    ctx.fillStyle = '#5A381E'; ctx.beginPath(); ctx.roundRect(276, 560, 28, 90, 12); ctx.fill(); ctx.beginPath(); ctx.arc(290, 650, 20, 0, Math.PI); ctx.fill();
    // ring path: comes down from top right to the hook
    const arr = eio(seg(lt, 0.0, hang));
    const rx = lerp(780, 290, arr), ry = lerp(200, 660, arr);
    const swing = lt > hang ? Math.sin((lt - hang) * 5) * 0.35 * Math.exp(-(lt - hang) * 1.2) : -0.15;
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(swing);
    ctx.strokeStyle = IRON; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0, 70, 66, 70, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 0.2 + (i / 6) * Math.PI * 0.6 + Math.sin(lt * 3 + i) * 0.03 * (lt > hang ? 1 : 0.3);
      key(Math.cos(a) * 66, 70 + Math.sin(a) * 70, 0.7 + (i % 2) * 0.12, a, i % 2 ? IRON : '#3A383E');
    }
    ctx.restore();
    // red-coat sleeve + hand, holds the ring then withdraws up-right
    const back = eo(seg(lt, hang + 0.2, hang + 0.9));
    const hx2 = lerp(rx + 10, 900, back), hy2 = lerp(ry - 30, 60, back);
    ctx.save(); ctx.translate(hx2, hy2); ctx.rotate(-0.75);
    ctx.fillStyle = REDC; ctx.fillRect(0, -50, 900, 100); ctx.fillStyle = REDC_DK; ctx.fillRect(0, 30, 900, 20);
    ctx.fillStyle = CUFF; ctx.fillRect(-10, -56, 40, 112);
    ctx.fillStyle = '#D4B49A'; ctx.beginPath(); ctx.roundRect(-90, -40, 90, 80, 30); ctx.fill();
    ctx.restore();
    P.tag('TAKEN', 540, 1260, lt, yTook, { bg: REDC, size: 96 });
    P.grain(); P.border();
  } });

  // ---- b8: the treasury door swings shut, the lock snaps (SEIZED) ----
  const ySeized = Wd('seized', 5) - b8, click = ySeized + 0.12;
  cue(b8 + click, 'thud', { gain: 0.6 });
  add({ id: 'b8-treasury-door', at: b8, cam: [640, 900], zoom: 0.06, note: 'close in a terracotta palace corridor: the tall teak-and-brass treasury door (brass studs, brass bands) swings shut over a dark room with faint gold glints; the heavy plain iron padlock on its hasp snaps closed with a crimson burst and a shake (SEIZED tag)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, click, 16, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#8A4A30', '#9A5436', '#A85E3C'], sun: null });
    // door frame + dark treasury interior
    ctx.fillStyle = '#5A2E1C'; ctx.fillRect(150, 230, 780, 1260);
    ctx.fillStyle = '#140C0A'; ctx.fillRect(190, 270, 700, 1220);
    for (let i = 0; i < 9; i++) { const a = 0.4 + 0.4 * Math.sin(lt * 3 + i * 2); ctx.fillStyle = `rgba(233,178,60,${a * 0.6})`; ctx.fillRect(300 + rnd(i) * 520, 900 + rnd(i + 4) * 500, 26, 8); }
    // door leaf hinged on the left, swinging shut (open = narrow, foreshortened)
    const cl = eio(seg(lt, 0.0, ySeized + 0.02)), ang = (1 - cl) * 1.25, wd = 700 * Math.cos(ang), lift = Math.sin(ang) * 60;
    const x0 = 190, x1 = 190 + wd;
    poly([[x0, 270], [x1, 270 - lift], [x1, 1490 + lift], [x0, 1490]], P.mix(TEAK_DK, TEAK, cl));
    // brass bands + studs
    for (const by of [380, 820, 1300]) poly([[x0, by], [x1, by - lift * (1 - (by - 270) / 1220 * 2)], [x1, by + 26 - lift * (1 - (by - 270) / 1220 * 2)], [x0, by + 26]], BRASS);
    ctx.fillStyle = BRASS_HI;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const fx = (c + 0.5) / 6, yy = 470 + r * 100 + (r > 3 ? 60 : 0); if (yy > 1440) continue; ctx.beginPath(); ctx.arc(lerp(x0, x1, fx), yy - lift * fx * (1 - (yy - 270) / 610), 8 * (0.5 + 0.5 * cl), 0, TAU); ctx.fill(); }
    // hasp on the frame + padlock: visible once the door is nearly shut
    if (cl > 0.9) {
      const la = clamp((cl - 0.9) * 10), lx = 860, ly = 900;
      ctx.save(); ctx.globalAlpha = la;
      ctx.fillStyle = IRON_HI; ctx.fillRect(lx - 120, ly - 40, 160, 80);
      ctx.fillStyle = IRON; ctx.fillRect(lx - 110, ly - 30, 140, 60);
      // shackle (drops into the body at click)
      const sh = eob(seg(lt, click - 0.1, click + 0.08)) * 46;
      ctx.strokeStyle = IRON_HI; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(lx - 60, ly + 10 - 46 + sh); ctx.lineTo(lx - 60, ly - 70 - 46 + sh); ctx.arc(lx, ly - 70 - 46 + sh, 60, Math.PI, 0); ctx.lineTo(lx + 60, ly + 10 - 46 + sh * 1.0 - (sh < 46 ? 30 : 0)); ctx.stroke();
      ctx.fillStyle = IRON; ctx.beginPath(); ctx.roundRect(lx - 100, ly, 200, 210, 30); ctx.fill();
      ctx.fillStyle = IRON_HI; ctx.fillRect(lx - 86, ly + 14, 172, 10);
      ctx.fillStyle = '#0C0B0E'; ctx.beginPath(); ctx.arc(lx, ly + 100, 18, 0, TAU); ctx.fill(); ctx.fillRect(lx - 7, ly + 100, 14, 50);
      ctx.restore();
      P.burst(lx, ly + 100, lt, click, { col: G.crimson, r: 300, n: 12 });
    }
    ctx.restore();
    P.flash(0.35 * (1 - clamp((lt - click) / 0.25)) * (lt > click ? 1 : 0), '#7A1620');
    P.tag('SEIZED', 450, 250, lt, click, { bg: G.crimson, size: 100 });
    P.grain(); P.border();
  } });

  // ---- b9: clerks carry chests + a rolled carpet out through the arches (PRIVATE PROPERTY) ----
  const yPriv = Wd('private', 5) - b9;
  cue(b9 + 0.1, 'whoosh', { gain: 0.25 });
  add({ id: 'b9-clerks-chests', at: b9, cam: [540, 980], zoom: 0.04, note: 'warm amber palace courtyard: cream arcade with terracotta arches, the tower top behind; a slow line of faceless clerks in red and dark blue coats with plain hats carries plain wooden chests on their shoulders and one long rolled carpet out to the left (PRIVATE PROPERTY tag)', draw: (lt, d) => {
    P.bg(lt, { bands: AMBER, sun: [860, 420, 100], sunCol: '#FCE7B0', horizon: 900 });
    tower(820, 960, 0.6);
    arcade(1260, 860, 60 - lt * 8, 8, 170);
    ctx.fillStyle = '#E2C893'; ctx.fillRect(-300, 1260, W + 600, 800);
    ctx.strokeStyle = 'rgba(140,90,50,0.25)'; ctx.lineWidth = 3; for (const yy of [1300, 1370, 1470]) { ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); }
    const walk = lt * 55;
    const items = [[0, REDC, 'chest'], [1, BLUEC, 'carpetA'], [2, REDC, 'carpetB'], [3, BLUEC, 'chest'], [4, REDC, 'chest']];
    for (const [i, coat, what] of items) {
      const x = 260 + i * 220 - walk, y = 1400, s = 0.95;
      if (what === 'chest') { chest(x, y - 372 * s, 0.85, i % 2 ? '#7A4E2C' : '#8A5A34'); }
      clerk(x, y, s, coat, lt, { walk: 1, ph: i * 1.3, flip: true });
      if (what === 'chest') { ctx.strokeStyle = P.mix(coat, '#000000', 0.15); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 34, y - 250); ctx.lineTo(x - 66, y - 360); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 34, y - 250); ctx.lineTo(x + 66, y - 360); ctx.stroke(); }
    }
    // rolled carpet across clerks 1 and 2 shoulders
    const cx1 = 260 + 220 - walk, cx2 = 260 + 440 - walk;
    ctx.fillStyle = '#9A3A3A'; ctx.beginPath(); ctx.roundRect(cx1 - 80, 1400 - 262, cx2 - cx1 + 160, 46, 23); ctx.fill();
    ctx.fillStyle = SASH; for (let k = 0; k < 6; k++) ctx.fillRect(cx1 - 60 + k * ((cx2 - cx1 + 120) / 5), 1400 - 262, 8, 46);
    ctx.fillStyle = '#C9A06A'; ctx.beginPath(); ctx.ellipse(cx1 - 80, 1400 - 239, 12, 23, 0, 0, TAU); ctx.fill();
    P.tag('PRIVATE PROPERTY', 540, 330, lt, yPriv, { bg: TERRA_DK, size: 62 });
    P.grain(); P.border();
  } });
}
