// v63 part C: lines 7-12 (L(7)=27.687 -> end 50.092). AAZHI 38 #31 Tiruvannamalai: the last king of Padavedu.
// c1-duel       dark wooden desk, one big palm leaf across the frame; two groove-ink faceless figures duel ON the leaf
//               (indigo-tinted Kampana vs green-tinted king); on 'killed' an orange burst, the green figure fades out and his
//               small gold crown tumbles off the leaf edge onto the desk (THE POEM SAYS / SINGLE COMBAT)
// c2-other      the same leaf flips over: green figure with a rope loop round the wrists (CAPTURED?), flips again: the
//               indigo figure sets the gold crown back on his head (SPARED?) (OTHER ACCOUNTS small)
// c3-who        lamplit room close: tied palm-leaf bundle, iron stylus on top, the oil lamp flickering; silent beat
//               36.75-37.65 = flame only (WHO WROTE IT?)
// c4-gangadevi  the same room wider: Gangadevi (faceless, rose sari, gold border) in profile writing on a leaf by the lamp,
//               tied bundles on a wall shelf; through the window her husband's indigo elephants pass in silhouette
//               (HIS OWN WIFE -> GANGADEVI)
// c5-lost       the bundle alone in an old chest, dust + cobwebs thicken, year counter 1360s -> 1916; the lid opens and
//               lantern light falls on it (LOST FOR CENTURIES / FOUND 1916)
// c6-map        continuity 31 / 38, next stop Vellore (nocap)
// c7-ask        moonlight: the palm leaf on a stone below the ruined forest fort, the plain crown beside it, leaves moving
//               (WOULD YOU TRUST IT?)
// c8-loop       a1Crown preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless, leaves carry only wavy grooves, no flags/symbols/deities, no blood, deterministic (rnd only).
import * as P from './poster.js';
import { C, crown, elephant, palmLeaf, lamp, fortHill, a1Crown } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colours (ART.md colour code; C from shots_a wins where it has the key) ----------
const pick = (k, d) => (C && typeof C[k] === 'string' ? C[k] : d);
const KING = pick('king', '#2F6B4F'), KAMP = pick('kampana', '#3B3F8F'), ARMY_DK = pick('armyDk', '#2E3152');
const GROOVE = pick('groove', '#6B4A2E'), LEAF = pick('leaf', '#E9D49A'), LEAF_DK = pick('leafDk', '#C9AE6A');
const ROSE = pick('gangadevi', '#B5475F'), GOLD = pick('gold', '#E9B23C');
const MOON = pick('moon', '#F3EBD0'), MOON_SKY = pick('moonSky', '#16182E');
const ROOM = ['#2A1A14', '#4A2C1E'], GLOW = pick('glow', '#F4B860');
const BOARD = '#6B4A2E', INK = '#1C1A22', CREAM = '#F6ECD2';
const FOREST = ['#1F3B2C', '#2F5A3C', '#4C7A45', '#7FA05A'];
const mixc = P.mix;
const INK_K = mixc(GROOVE, KAMP, 0.55), INK_G = mixc(GROOVE, KING, 0.6);

// ---------- small local shapes ----------
function glow(x, y, r, a, rgb = '244,184,96') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function pl(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
function dot(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
// wavy groove line (unreadable writing / ground line), local coords
function wavy(x0, x1, y, amp = 5, f = 0.09, ph = 0) {
  ctx.beginPath(); for (let x = x0; x <= x1; x += 6) { const yy = y + Math.sin(x * f + ph) * amp * (0.6 + 0.4 * Math.sin(x * 0.023 + ph * 2)); x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke();
}

// dark wooden desk seen from above (planks parallel to the leaf)
function desk(lt) {
  ctx.fillStyle = '#2A1B12'; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 9; i++) {
    const y = -120 + i * 250; ctx.fillStyle = i % 2 ? '#352216' : '#3D2819'; ctx.fillRect(-300, y, W + 600, 244);
    ctx.fillStyle = '#1A110B'; ctx.fillRect(-300, y + 244, W + 600, 6);
    ctx.strokeStyle = 'rgba(20,12,8,0.35)'; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) wavy(-300, W + 300, y + 40 + k * 55, 7 + k * 2, 0.006 + k * 0.002, i * 3 + k);
  }
}

// one faceless groove-ink figure drawn on a leaf (local coords, feet at y=0, ~200 tall at s=1)
// o: col, face (1 = facing right), pose 'fight'|'bound'|'stand'|'offer', sa (sword angle), lunge 0..1, lean, a
function inkMan(x, y, s, o) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s); ctx.globalAlpha *= o.a ?? 1;
  ctx.strokeStyle = o.col; ctx.fillStyle = o.col; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const lg = o.lunge || 0, ln = o.lean || 0, pose = o.pose || 'stand';
  const hip = [ln * 18 + lg * 14, -94], neck = [ln * 40 + lg * 30 + 4, -166], head = [ln * 47 + lg * 36 + 6, -194];
  // legs
  if (pose === 'kneel') { pl([[-40, 0], [hip[0] - 10, -40], hip]); pl([hip, [hip[0] + 40, -50], [hip[0] + 44, 0]]); }
  else { pl([[-30 - lg * 34, 0], [hip[0] - 10 - lg * 10, -48], hip]); pl([hip, [hip[0] + 20 + lg * 26, -50], [34 + lg * 46, 0]]); }
  pl([hip, neck]);
  dot(head[0], head[1], 19);
  const sh = [neck[0], neck[1] + 10];
  if (pose === 'fight') {
    const sa = o.sa ?? -0.6, hand = [sh[0] + Math.cos(sa) * 64, sh[1] + Math.sin(sa) * 64];
    pl([sh, [sh[0] + Math.cos(sa + 0.7) * 34, sh[1] + Math.sin(sa + 0.7) * 34], hand]);
    ctx.lineWidth = 6; pl([hand, [hand[0] + Math.cos(sa) * 112, hand[1] + Math.sin(sa) * 112]]);
    ctx.lineWidth = 7; pl([[hand[0] - Math.sin(sa) * 14, hand[1] + Math.cos(sa) * 14], [hand[0] + Math.sin(sa) * 14, hand[1] - Math.cos(sa) * 14]]);
    ctx.lineWidth = 9; pl([sh, [sh[0] - 30, sh[1] + 30], [sh[0] - 54, sh[1] + 12]]);
  } else if (pose === 'bound') {
    const hd = [sh[0] + 40, sh[1] + 62];
    pl([sh, [sh[0] + 14, sh[1] + 40], hd]); pl([sh, [sh[0] + 4, sh[1] + 46], [hd[0] - 4, hd[1] + 4]]);
  } else if (pose === 'offer') {
    const hd = [sh[0] + 62, sh[1] - 52 * (o.raise ?? 1)];
    pl([sh, [sh[0] + 38, sh[1] - 4], hd]); pl([sh, [sh[0] + 30, sh[1] + 8], [hd[0] - 6, hd[1] + 10]]);
  } else {
    pl([sh, [sh[0] + 14, sh[1] + 40], [sh[0] + 18, sh[1] + 76]]); pl([sh, [sh[0] - 12, sh[1] + 40], [sh[0] - 16, sh[1] + 76]]);
    if (o.sword) { ctx.lineWidth = 6; pl([[sh[0] + 18, sh[1] + 76], [sh[0] + 30, sh[1] + 76 + 96]]); }
  }
  ctx.restore();
  return { head: [x + head[0] * s * (o.face || 1), y + head[1] * s], hands: [x + (o.face || 1) * (pose === 'bound' ? 44 + ln * 40 : 66) * s, y + (pose === 'bound' ? -90 : -208) * s] };
}

// the big leaf of c1/c2: draws the leaf (with flip squash) and runs fn(sideScale) in leaf-local coords for the drawing on it
const LX = 540, LY = 900, LW = 1040, LH = 300, LR = -0.025, FY = 110; // FY = the figures' ground line (leaf-local)
function bigLeaf(lt, flip, fn) {
  palmLeaf(LX, LY, LW, LH, lt, { grooves: 0, rot: LR, flip });
  const sy = Math.abs(Math.cos(Math.PI * clamp(flip)));
  ctx.save(); ctx.translate(LX, LY); ctx.rotate(LR); ctx.scale(1, Math.max(0.001, sy));
  ctx.beginPath(); ctx.ellipse(0, 0, LW * 0.47, LH * 0.47, 0, 0, TAU); ctx.clip();
  // margin grooves at both ends (unreadable, wavy) + the ground line the figures stand on
  ctx.strokeStyle = GROOVE; ctx.lineWidth = 3.2; ctx.globalAlpha = 0.75;
  for (let r = 0; r < 5; r++) { const yy = -96 + r * 46; wavy(-430, -300, yy, 4, 0.16, r * 1.7); wavy(300, 430, yy, 4, 0.16, r * 2.3 + 1); }
  ctx.globalAlpha = 0.9; ctx.lineWidth = 4; wavy(-280, 280, FY + 2, 3, 0.05, 0.4);
  ctx.globalAlpha = 1;
  fn(sy);
  ctx.restore();
}
const CROWN_REST = [330, 300, 5.5]; // where the fallen crown rests on the desk (leaf-local)
// c1/c2 desk: planks, two cover boards, the lamp, the stylus
function deskProps(lt) {
  desk(lt);
  glow(860, 560, 700, 0.28);
  for (const [x, y, r] of [[190, 560, -0.07], [230, 520, -0.03]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-300, -36, 600, 92, 14); ctx.fill();
    ctx.fillStyle = BOARD; ctx.beginPath(); ctx.roundRect(-310, -46, 600, 88, 14); ctx.fill();
    ctx.fillStyle = mixc(BOARD, '#ffffff', 0.12); ctx.fillRect(-296, -40, 572, 6);
    ctx.fillStyle = '#2A1A10'; for (const hx of [-140, 130]) { ctx.beginPath(); ctx.arc(hx, 0, 9, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  lamp(850, 660, 0.95, lt);
  stylus(130, 1270, 320, -0.1, 1);
}
function stylus(x, y, len, rot, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#3B3A40'; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(len * 0.86, -5); ctx.lineTo(len, 0); ctx.lineTo(len * 0.86, 5); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6E6C74'; ctx.fillRect(4, -3, len * 0.8, 2.5);
  ctx.fillStyle = '#2A292E'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill();
  ctx.restore();
}

// tied palm-leaf bundle (side/front view on a surface), x,y = bottom centre, ~460 wide at s=1
function bundle(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 460;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 4, w * 0.55, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = BOARD; ctx.beginPath(); ctx.roundRect(-w / 2, -26, w, 26, 8); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const yy = -26 - (i + 1) * 11, dx = Math.sin(i * 2.3) * 7;
    ctx.fillStyle = i % 2 ? LEAF : mixc(LEAF, LEAF_DK, 0.35); ctx.beginPath(); ctx.roundRect(-w / 2 + 10 + dx, yy, w - 20, 11, 5); ctx.fill();
    ctx.fillStyle = LEAF_DK; ctx.fillRect(-w / 2 + 14 + dx, yy + 9, w - 28, 2);
  }
  ctx.fillStyle = mixc(BOARD, '#000000', 0.12); ctx.beginPath(); ctx.roundRect(-w / 2 + 2, -26 - 77 - 24, w - 4, 24, 8); ctx.fill();
  ctx.fillStyle = mixc(BOARD, '#ffffff', 0.12); ctx.fillRect(-w / 2 + 12, -26 - 77 - 22, w - 24, 4);
  // cord through the two holes, wrapped round
  ctx.strokeStyle = '#B88A4A'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const cx of [-w * 0.27, w * 0.27]) { ctx.beginPath(); ctx.moveTo(cx - 6, -130); ctx.lineTo(cx - 6, 0); ctx.moveTo(cx + 6, -130); ctx.lineTo(cx + 6, 0); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-w * 0.27, -128); ctx.quadraticCurveTo(-w * 0.1, -150, w * 0.03, -132); ctx.quadraticCurveTo(w * 0.12, -150, w * 0.27, -128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.03, -132); ctx.quadraticCurveTo(w * 0.07, -100, w * 0.12, -92); ctx.stroke();
  // dust
  if (o.dust > 0) {
    ctx.fillStyle = `rgba(150,140,125,${(0.55 * o.dust).toFixed(3)})`; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -26 - 77 - 28, w - 8, 10, 5); ctx.fill();
    for (let i = 0; i < 60 * o.dust; i++) { ctx.fillRect(-w / 2 + rnd(i * 1.7) * w, -26 - 77 - 30 + rnd(i * 3.1) * 8, 4, 3); }
  }
  ctx.restore();
}

// Gangadevi: slim faceless woman seated in profile facing right, rose sari with gold border, writing with a stylus.
// x,y = seat on the floor; returns the stylus tip
function gangadevi(x, y, s, lt, o = {}) {
  const wr = Math.sin(lt * 9) * 4 + Math.sin(lt * 3.3) * 3, sil = o.sil;
  const SK = sil || '#4A2A30', SARI = sil || ROSE, SD = sil || mixc(ROSE, '#000000', 0.25), GB = sil || GOLD;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // folded legs + skirt (sari mound)
  ctx.fillStyle = SD; ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-120, -70, -50, -92); ctx.lineTo(70, -84); ctx.quadraticCurveTo(150, -76, 150, -30); ctx.quadraticCurveTo(150, 0, 120, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SARI; ctx.beginPath(); ctx.moveTo(-104, 0); ctx.quadraticCurveTo(-110, -64, -44, -84); ctx.lineTo(64, -76); ctx.quadraticCurveTo(138, -68, 138, -26); ctx.quadraticCurveTo(136, 0, 110, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GB; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-100, -6); ctx.lineTo(112, -6); ctx.stroke();
  // torso (slim, leaning forward a little)
  ctx.fillStyle = SARI; ctx.beginPath(); ctx.moveTo(-58, -80); ctx.quadraticCurveTo(-66, -170, -34, -238); ctx.quadraticCurveTo(-6, -258, 18, -238); ctx.quadraticCurveTo(30, -170, 30, -82); ctx.closePath(); ctx.fill();
  // pallu over the shoulder, falling down the back, gold edge
  ctx.fillStyle = SD; ctx.beginPath(); ctx.moveTo(-30, -244); ctx.quadraticCurveTo(8, -250, 14, -226); ctx.lineTo(-58, -90); ctx.quadraticCurveTo(-84, -150, -30, -244); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = GB; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(14, -226); ctx.lineTo(-58, -90); ctx.stroke();
  // neck + head (faceless) + bun
  ctx.fillStyle = SK; ctx.fillRect(-8, -268, 18, 30);
  ctx.beginPath(); ctx.ellipse(6, -294, 28, 33, 0.15, 0, TAU); ctx.fill();
  ctx.fillStyle = sil || '#2A171B'; ctx.beginPath(); ctx.arc(-22, -284, 18, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-2, -312, 26, 18, 0.2, Math.PI, TAU); ctx.fill();
  // far arm holding the leaf edge, near arm with the stylus
  ctx.strokeStyle = SK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 16;
  pl([[10, -226], [58, -164], [136, -142]]);
  const hand = [118 + wr, -160 + Math.abs(wr) * 0.6];
  ctx.lineWidth = 17; pl([[0, -220], [40, -150], hand]);
  ctx.fillStyle = SARI; ctx.beginPath(); ctx.ellipse(6, -214, 22, 30, -0.4, 0, TAU); ctx.fill(); // sleeve
  ctx.restore();
  const tip = [x + (hand[0] + 34) * s, y + (hand[1] + 26) * s];
  if (!sil) { ctx.save(); ctx.strokeStyle = '#3B3A40'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + (hand[0] - 10) * s, y + (hand[1] - 26) * s); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.restore(); }
  return tip;
}

// the lamplit room (c3 close, c4 wide). Layout in "wide" coordinates.
// layout (wide coords): window upper-left, low writing table centre-right with the lamp + the tied bundle on it,
// Gangadevi seated on the floor at the left facing the table. c3 crops in on the lamp + bundle.
const LAMP = [680, 1150], TBL = 1150;
function room(lt, o = {}) {
  ctx.fillStyle = ROOM[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = '#24160F'; ctx.fillRect(-300, 1060, W + 600, 100);
  // warm lamp light on the wall (the window glass stays cold)
  const fl = 1 + 0.05 * Math.sin(lt * 13) + 0.04 * Math.sin(lt * 7.3 + 1);
  glow(LAMP[0], LAMP[1] - 100, 820 * fl, 0.3, '244,184,96');
  // wall shelf with more tied bundles
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(626, 612, 380, 18);
  ctx.fillStyle = '#4A2E1C'; ctx.fillRect(620, 596, 380, 20); ctx.fillRect(650, 616, 16, 40); ctx.fillRect(954, 616, 16, 40);
  bundle(720, 596, 0.34, {}); bundle(900, 596, 0.34, {}); bundle(812, 552, 0.32, {});
  // window with the night outside
  const wx = 130, wy = 360, ww = 340, wh = 430;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ['#16182E', '#1D1E38', '#2A2440'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(wx, wy + i * wh / 3, ww, wh / 3 + 2); });
  glow(wx + 250, wy + 90, 120, 0.25, '243,235,208'); ctx.fillStyle = MOON; dot(wx + 250, wy + 90, 30);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(243,235,208,0.55)'; ctx.fillRect(wx + rnd(i + 3) * ww, wy + 20 + rnd(i + 11) * 200, 3, 3); }
  ctx.fillStyle = '#26304A'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = wx; x <= wx + ww; x += 15) ctx.lineTo(x, wy + 300 - 40 * Math.sin(x * 0.012 + 1) - 20 * Math.sin(x * 0.031)); ctx.lineTo(wx + ww, wy + wh); ctx.fill();
  if (o.elephants) {
    for (let i = 0; i < 3; i++) {
      const ex = wx - 200 + ((lt * 95 + i * 250) % (ww + 420));
      elephant(ex, wy + wh - 16, 0.4, lt, { view: 'side', walk: true, phase: i * 0.37, rider: i !== 1, spear: i !== 1, tint: [ARMY_DK, 1] });
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#4A2C1E'; ctx.lineWidth = 26; ctx.strokeRect(wx - 13, wy - 13, ww + 26, wh + 26);
  ctx.fillStyle = '#5A3824'; ctx.fillRect(wx - 40, wy + wh + 10, ww + 80, 22);
  // floor
  ctx.fillStyle = ROOM[1]; ctx.fillRect(-300, 1160, W + 600, H);
  ctx.strokeStyle = 'rgba(25,14,9,0.6)'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-300, 1200 + i * i * 22); ctx.lineTo(W + 300, 1200 + i * i * 22); ctx.stroke(); }
  glow(LAMP[0], LAMP[1] + 60, 520 * fl, 0.18, '244,184,96');
  // low writing table
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(700, 1338, 300, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4A2E1C'; ctx.fillRect(452, TBL + 20, 22, 168); ctx.fillRect(944, TBL + 20, 22, 168);
  ctx.fillStyle = BOARD; ctx.beginPath(); ctx.roundRect(420, TBL, 580, 28, 6); ctx.fill();
  ctx.fillStyle = mixc(BOARD, '#ffffff', 0.15); ctx.fillRect(426, TBL + 2, 568, 5);
  ctx.fillStyle = '#3E2716'; ctx.fillRect(430, TBL + 28, 560, 16);
  // the bundle (stylus on top unless she holds it) + the lamp
  bundle(885, TBL, 0.5, {});
  if (!o.lady) stylus(822, TBL - 68, 180, -0.04, 1);
  if (o.lady) {
    palmLeaf(560, TBL - 8, 260, 40, lt, { grooves: clamp(0.4 + lt * 0.12), rot: -0.02 });
    gangadevi(300, 1330, 1.45, lt);
  }
  lamp(LAMP[0], LAMP[1], 0.85, lt);
}

// old wooden chest (cutaway front so we see the bundle inside); open 0..1
function chest(lt, open, dust) {
  const x0 = 200, x1 = 880, top = 940, bot = 1260;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(540, bot + 6, 400, 26, 0, 0, TAU); ctx.fill();
  // lid (hinged at the back): grows up as it opens, showing its underside
  const hL = 44 + 380 * eo(open);
  ctx.fillStyle = mixc('#4A2C1E', '#6B4A2E', open); ctx.fillRect(x0 - 10, top - hL, x1 - x0 + 20, hL);
  ctx.fillStyle = '#2E2C30'; for (const bx of [x0 + 80, x1 - 100]) ctx.fillRect(bx, top - hL, 20, hL);
  // back wall + inner floor
  ctx.fillStyle = '#24160F'; ctx.fillRect(x0, top, x1 - x0, bot - top);
  ctx.fillStyle = '#1A100B'; ctx.fillRect(x0 + 30, top + 6, x1 - x0 - 60, 30);
  // cobwebs in the two inner corners
  if (dust > 0) {
    ctx.save(); ctx.strokeStyle = `rgba(210,205,195,${(0.55 * dust).toFixed(3)})`; ctx.lineWidth = 2;
    for (const [cx, sx] of [[x0 + 30, 1], [x1 - 30, -1]]) {
      const R = 150 * dust;
      for (let k = 0; k < 5; k++) { const a = (k / 4) * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx, top + 2); ctx.lineTo(cx + sx * Math.cos(a) * R, top + 2 + Math.sin(a) * R); ctx.stroke(); }
      for (let r = 1; r <= 4; r++) { ctx.beginPath(); for (let k = 0; k <= 4; k++) { const a = (k / 4) * Math.PI / 2, rr = R * r / 4.4 * (k % 2 ? 0.9 : 1); const px = cx + sx * Math.cos(a) * rr, py = top + 2 + Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    }
    ctx.restore();
  }
  bundle(540, bot - 52, 1.05, { dust });
  // sides + front lip
  ctx.fillStyle = '#5A3C24'; ctx.fillRect(x0 - 20, top, 30, bot - top); ctx.fillRect(x1 - 10, top, 30, bot - top);
  ctx.fillStyle = BOARD; ctx.fillRect(x0 - 20, bot - 52, x1 - x0 + 40, 52);
  ctx.fillStyle = '#2E2C30'; for (const bx of [x0 + 80, x1 - 100]) ctx.fillRect(bx, bot - 52, 20, 52);
  ctx.fillStyle = '#8A7A5A'; ctx.fillRect(530, bot - 44, 20, 26);
}
function lantern(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(lt * 2.4) * 0.06); ctx.scale(s, s);
  ctx.strokeStyle = '#2E2C30'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(0, -70); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -64, 16, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3B3A40'; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(0, -62); ctx.lineTo(40, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FBE3A1'; ctx.fillRect(-30, -30, 60, 70);
  ctx.fillStyle = '#FFD15C'; ctx.beginPath(); ctx.ellipse(0, 10 + Math.sin(lt * 11) * 2, 10, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3B3A40'; ctx.fillRect(-34, -32, 6, 74); ctx.fillRect(28, -32, 6, 74); ctx.fillRect(-40, 40, 80, 12);
  ctx.restore();
}

// big foreground jungle leaves (moving), from a corner
function jungle(lt, side, y, s, c) {
  ctx.save(); ctx.translate(side < 0 ? -40 : W + 40, y); ctx.scale(side * -s, s);
  for (let i = 0; i < 5; i++) {
    ctx.save(); ctx.rotate(-0.9 + i * 0.32 + Math.sin(lt * 1.3 + i * 1.7) * 0.05);
    ctx.fillStyle = c[i % c.length]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(150, -70, 360 - i * 20, 0); ctx.quadraticCurveTo(150, 60, 0, 0); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── line 7: c1 the duel inside the leaf
  const t7 = L(7), t8 = L(8);
  const tPoem = Wd('poem', 7) - t7, tKill = Wd('killed', 7) - t7, tSingle = Wd('single', 7) - t7;
  S('c1-duel', t7, { cam: [540, 880], zoom: 0.035, note: 'dark wooden desk, one big palm leaf across the frame; groove-ink faceless figures duel on it (indigo-tinted Kampana vs green-tinted king); on killed an orange burst, the green figure fades and his small gold crown tumbles off the leaf onto the desk (THE POEM SAYS / SINGLE COMBAT)' }, (lt, d) => {
    const [sx, sy] = P.shk(lt, tKill, 14, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    deskProps(lt);
    let crownLocal = null;
    bigLeaf(lt, 0, () => {
      // the drawing is scratched in left -> right
      const rev = eio(clamp((lt - 0.02) / 0.5));
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -200, 600 * rev, 400); ctx.clip();
      const ph = lt * 6.2, pre = clamp((lt - (tKill - 0.3)) / 0.3);
      const ix = -150 + 30 * Math.sin(ph * 0.5) + 70 * eo(pre), gx = 150 - 24 * Math.sin(ph * 0.5 + 1);
      const gone = clamp((lt - tKill) / 0.35);
      inkMan(ix, FY, 1, { col: INK_K, face: 1, pose: 'fight', sa: lerp(-0.95 + 0.7 * (0.5 + 0.5 * Math.sin(ph)), -0.05, pre), lunge: Math.max(pre, 0.25 + 0.2 * Math.sin(ph)) });
      const g = inkMan(gx + 30 * gone, FY, 1, { col: INK_G, face: -1, pose: 'fight', sa: -0.95 + 0.7 * (0.5 + 0.5 * Math.sin(ph + Math.PI)), lunge: 0.2 + 0.2 * Math.sin(ph + 2), lean: -0.6 * gone, a: 1 - gone });
      // clash marks
      if (lt < tKill) { const k = Math.pow(Math.max(0, Math.cos(ph)), 6) * rev; ctx.strokeStyle = GROOVE; ctx.lineWidth = 4; ctx.globalAlpha = k; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; pl([[Math.cos(a) * 12, -168 + Math.sin(a) * 12], [Math.cos(a) * 30, -168 + Math.sin(a) * 30]]); } ctx.globalAlpha = 1; }
      ctx.restore();
      P.burst(gx, -70, lt, tKill, { col: '#F59A3A', r: 200, n: 12 });
      P.burst(gx, -70, lt, tKill + 0.06, { col: '#FFD15C', r: 110, n: 10 });
      // crown: on his head, then tumbles off the bottom edge onto the desk
      const tt = Math.max(0, lt - tKill);
      if (rev > 0.85) {
        let cx = g.head[0] + 4, cy = g.head[1] - 30, rot = -0.1;
        if (tt > 0) {
          const fall = 0.62, x0 = cx;
          if (tt < fall) { const k = tt / fall; cx = lerp(x0, CROWN_REST[0] - 50, k); cy = lerp(cy, CROWN_REST[1], k * k); rot = -0.1 + 4.2 * k; }
          else { const k = tt - fall; cx = CROWN_REST[0] - 50 + 50 * eo(clamp(k / 0.7)); cy = CROWN_REST[1] - 46 * Math.abs(Math.sin(clamp(k / 0.5) * Math.PI)) * (1 - clamp(k / 0.5)); rot = 4.1 + (CROWN_REST[2] - 4.1) * eo(clamp(k / 0.7)); }
        }
        crownLocal = [cx, cy, rot];
      }
    });
    if (crownLocal) {
      const [cx, cy, rot] = crownLocal, ca = Math.cos(LR), sa = Math.sin(LR);
      crown(LX + cx * ca - cy * sa, LY + cx * sa + cy * ca, 0.5, lt, { rot });
    }
    ctx.restore();
    P.vignette(0.45);
    P.tag('THE POEM SAYS', 470, 330, lt, tPoem, { bg: CREAM, fg: INK, size: 50 });
    P.tag('SINGLE COMBAT', 560, 1340, lt, tSingle, { bg: '#E0553A', fg: CREAM, size: 58, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t7 + 0.08, 'chisel', { gain: 0.22 });
  cue(t7 + tKill, 'slam', { gain: 0.4 });
  cue(t7 + tKill + 0.62, 'tock', { gain: 0.3 });

  // ── line 8: c2 the leaf flips: captured? spared?
  const tCap = Wd('captured', 8) - t8, tSpare = Wd('spared', 8) - t8, t9 = L(9);
  const f1a = tCap - 0.55, f2a = tSpare - 0.45, FD = 0.5;
  S('c2-other', t8, { cam: [540, 880], zoom: 0.03, note: 'the same leaf flips over: green figure with a rope loop round the wrists (CAPTURED?), flips again: the indigo figure sets the gold crown back on his head (SPARED?); small OTHER ACCOUNTS' }, (lt, d) => {
    deskProps(lt + 3.74);
    const p1 = clamp((lt - f1a) / FD), p2 = clamp((lt - f2a) / FD);
    const flip = p2 > 0 ? eio(p2) : eio(p1), side = p2 >= 0.5 ? 2 : p1 >= 0.5 ? 1 : 0;
    let crownLocal = null;
    bigLeaf(lt, flip, () => {
      if (side === 0) {
        inkMan(-80, FY, 1, { col: INK_K, face: 1, pose: 'fight', sa: -1.1, lunge: 0.2 });
        ctx.strokeStyle = INK_G; ctx.globalAlpha = 0.35; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; pl([[180 + Math.cos(a) * 20, -40 + Math.sin(a) * 20], [180 + Math.cos(a) * 46, -40 + Math.sin(a) * 46]]); } ctx.globalAlpha = 1;
        crownLocal = CROWN_REST;
      } else if (side === 1) {
        const k = lt - f1a - FD * 0.5;
        inkMan(90, FY, 1, { col: INK_G, face: -1, pose: 'bound', lean: 0.25 });
        inkMan(-200, FY, 1, { col: INK_K, face: 1, pose: 'stand', sword: true });
        // rope loop round the wrists + the rope to the indigo figure's hand
        const hx = 90 - 54, hy = FY - 94, pr = eo(clamp(k / 0.5));
        ctx.strokeStyle = '#8A5A2A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.ellipse(hx, hy, 20, 14, 0.3, 0, TAU * pr); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(hx + 6, hy + 4, 18, 12, 0.3, 0, TAU * pr); ctx.stroke();
        if (pr > 0.6) { ctx.beginPath(); ctx.moveTo(hx - 18, hy + 8); ctx.quadraticCurveTo(-70, hy + 80, -178, FY - 80); ctx.stroke(); }
        crownLocal = [210, FY - 14, 1.5];
      } else {
        const k = lt - f2a - FD * 0.5;
        const raise = eo(clamp(k / 0.5));
        inkMan(110, FY, 1, { col: INK_G, face: -1, pose: 'stand' });
        inkMan(-120, FY, 1, { col: INK_K, face: 1, pose: 'offer', raise: 0.4 + 0.6 * raise });
        // crown travels from the indigo hands onto the green head
        const m = eio(clamp((k - 0.15) / 0.55));
        crownLocal = [lerp(-50, 104, m), FY - 228 - Math.sin(m * Math.PI) * 18 + (1 - raise) * 40 * (1 - m), 0];
      }
    });
    if (crownLocal) {
      const [cx, cy0, rot] = crownLocal, sq = side === 0 ? 1 : Math.abs(Math.cos(Math.PI * flip)), cy = cy0 * sq, ca = Math.cos(LR), sa = Math.sin(LR);
      ctx.save(); ctx.globalAlpha = clamp(sq * 1.6); crown(LX + cx * ca - cy * sa, LY + cx * sa + cy * ca, 0.5, lt, { rot }); ctx.restore();
    }
    P.vignette(0.45);
    P.tag('OTHER ACCOUNTS', 540, 320, lt, 0.12, { bg: CREAM, fg: INK, size: 42 });
    if (lt < tSpare) P.tag('CAPTURED?', 540, 1330, lt, tCap, { bg: '#8A5A2A', fg: CREAM, size: 66, rot: 0.03 });
    else P.tag('SPARED?', 540, 1330, lt, tSpare, { bg: KING, fg: CREAM, size: 66, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(t8 + f1a + FD * 0.5, 'tock', { gain: 0.35 });
  cue(t8 + f2a + FD * 0.5, 'tock', { gain: 0.35 });
  cue(t8 + f2a + FD * 0.5 + 0.7, 'sparkle', { gain: 0.22 });

  // ── line 9 + SILENT BEAT 2 (36.75-37.65): c3 the room close, flame only
  const t10 = L(10), tWrote = Wd('wrote', 9) - t9;
  S('c3-who', t9, { cam: [540, 960], zoom: 0.035, note: 'lamplit room close: tied palm-leaf bundle with the iron stylus on top, the oil lamp flickering; through the silent beat 36.75-37.65 only the flame moves (WHO WROTE IT?)' }, (lt, d) => {
    ctx.save(); ctx.translate(540, 1000); ctx.scale(2.1, 2.1); ctx.translate(-795, -1095);
    room(lt, {});
    ctx.restore();
    P.vignette(0.6);
    P.tag('WHO WROTE IT?', 540, 330, lt, tWrote, { bg: CREAM, fg: INK, size: 70 });
    P.grain(); P.border();
  });

  // ── line 10a: c4 Gangadevi
  const t4 = t10 + 0.05, tLost = Wd('Lost', 10) - 0.05, tWife = Wd('wife', 10) - t4, tGanga = Wd('Gangadevi', 10) - t4;
  S('c4-gangadevi', t4, { cam: [540, 1100], zoom: 0.035, note: "the same room wider: Gangadevi (faceless, rose sari with gold border) in profile writing on a palm leaf by the lamp, more tied bundles on a wall shelf; through the window her husband's indigo elephants pass in silhouette (HIS OWN WIFE -> GANGADEVI)" }, (lt, d) => {
    const z = 1.3 - 0.18 * eo(clamp(lt / 0.9));
    ctx.save(); ctx.translate(540, 980); ctx.scale(z, z); ctx.translate(-560, -900);
    room(lt + 2, { lady: true, elephants: true });
    ctx.restore();
    P.vignette(0.5);
    if (lt < tGanga) P.tag('HIS OWN WIFE', 540, 250, lt, tWife, { bg: ROSE, fg: CREAM, size: 64 });
    else P.tag('GANGADEVI', 540, 250, lt, tGanga, { bg: ROSE, fg: CREAM, size: 84 });
    P.grain(); P.border();
  });
  cue(t4 + tWife, 'swell', { gain: 0.4 });
  cue(t4 + 0.15, 'chisel', { gain: 0.18 });
  cue(t4 + tGanga + 0.1, 'chisel', { gain: 0.15 });

  // ── line 10b: c5 lost for centuries, found 1916
  const t11 = L(11), tMap = t11 - 0.6, t1916 = Wd('1916', 10) - tLost;
  const YEARS = ['1360s', '1400s', '1500s', '1600s', '1700s', '1800s', '1900s'];
  S('c5-lost', tLost, { cam: [540, 1080], zoom: 0.035, note: 'the tied bundle alone in an old wooden chest in the dark; dust + cobwebs thicken and it dims while a year counter ticks 1360s -> 1900s; at 1916 the lid opens and a lantern light falls on it (LOST FOR CENTURIES / FOUND 1916)' }, (lt, d) => {
    ctx.fillStyle = '#120C09'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#1C130D'; ctx.fillRect(-300, 1260, W + 600, H);
    const dust = clamp(lt / (t1916 - 0.1)), open = clamp((lt - t1916 + 0.05) / 0.5);
    const lightK = eo(clamp((lt - t1916) / 0.4));
    ctx.save(); ctx.translate(540, 1100); ctx.scale(1.15, 1.15); ctx.translate(-540, -1100);
    chest(lt, open, dust * (1 - lightK * 0.3));
    ctx.restore();
    // centuries: everything dims
    ctx.fillStyle = `rgba(6,4,3,${(0.55 * dust * (1 - lightK)).toFixed(3)})`; ctx.fillRect(-300, -300, W + 600, H + 600);
    // falling dust motes
    for (let i = 0; i < 40; i++) {
      const ph = (lt * (0.08 + rnd(i) * 0.06) + rnd(i + 30)) % 1, x = 220 + rnd(i + 7) * 640 + Math.sin(lt + i) * 10, y = 700 + ph * 560;
      ctx.fillStyle = lightK > 0 ? `rgba(255,220,150,${(0.7 * lightK).toFixed(3)})` : `rgba(160,150,135,${(0.4 * dust).toFixed(3)})`; ctx.fillRect(x, y, 4, 4);
    }
    // lantern light pours in
    if (lightK > 0) {
      const lx = 450, ly = lerp(380, 600, eo(clamp((lt - t1916 + 0.1) / 0.5)));
      ctx.save(); ctx.globalAlpha = 0.32 * lightK;
      const g = ctx.createLinearGradient(0, ly, 0, 1240); g.addColorStop(0, 'rgba(255,209,92,0.9)'); g.addColorStop(1, 'rgba(244,184,96,0.2)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(lx - 30, ly + 40); ctx.lineTo(lx + 30, ly + 40); ctx.lineTo(820, 1230); ctx.lineTo(260, 1230); ctx.closePath(); ctx.fill();
      ctx.restore();
      glow(540, 1150, 420, 0.45 * lightK);
      glow(lx, ly + 10, 200, 0.6 * lightK, '255,209,92');
      lantern(lx, ly, 1, lt);
    }
    // year counter
    const yi = Math.min(YEARS.length - 1, Math.floor(clamp((lt - 0.25) / (t1916 - 0.45)) * YEARS.length));
    const found = lt >= t1916;
    if (lt > 0.2) {
      const bump = found ? P.pop(lt, t1916, 0.35) : 1 + 0.08 * Math.max(0, 1 - ((lt - 0.25) * YEARS.length / (t1916 - 0.45) % 1) * 4);
      ctx.save(); ctx.translate(540, 500); ctx.scale(bump, bump);
      ctx.fillStyle = found ? GOLD : 'rgba(246,236,210,0.12)'; ctx.beginPath(); ctx.roundRect(-190, -66, 380, 132, 14); ctx.fill();
      P.title(found ? '1916' : YEARS[yi], 0, 4, 92, found ? INK : CREAM, { shadow: null, track: 4 });
      ctx.restore();
    }
    P.vignette(0.55);
    P.tag('LOST FOR CENTURIES', 540, 290, lt, 0.05, { bg: '#5A5560', fg: CREAM, size: 52 });
    P.tag('FOUND 1916', 540, 1400, lt, t1916 + 0.05, { bg: GOLD, fg: INK, size: 64, rot: 0.03 });
    P.grain(); P.border();
  });
  for (let i = 1; i < YEARS.length; i++) cue(tLost + 0.25 + (i * (t1916 - 0.45)) / YEARS.length, 'tock', { gain: 0.12 });
  cue(tLost + t1916, 'sparkle', { gain: 0.35 });
  cue(tLost + t1916 + 0.05, 'swell', { gain: 0.25 });

  // ── line 11: c6 continuity map
  const t12 = L(12), tAsk = t12 - 0.3;
  S('c6-map', tMap, { nocap: true, zoom: 0.0, note: 'continuity: TN district map, Tiruvannamalai paints in, 31 / 38, next stop Vellore (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 31, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // ── line 12: c7 the leaf and the crown under the moon
  const tLoop = Wd('trust', 12) + 0.5, tWould = Wd('Would', 12) - tAsk;
  S('c7-ask', tAsk, { cam: [540, 1100], zoom: 0.035, note: 'moonlight: the palm leaf lies on a stone at the foot of the ruined forest fort, the plain gold crown beside it, jungle leaves moving (WOULD YOU TRUST IT?)' }, (lt, d) => {
    fortHill(lt, { moon: true, reveal: 1, wallBreak: 1 });
    // the stone
    ctx.fillStyle = '#4A4A58'; ctx.beginPath(); ctx.moveTo(110, 1420); ctx.lineTo(160, 1250); ctx.lineTo(360, 1185); ctx.lineTo(760, 1190); ctx.lineTo(950, 1260); ctx.lineTo(990, 1420); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6E6C7A'; ctx.beginPath(); ctx.moveTo(160, 1250); ctx.lineTo(360, 1185); ctx.lineTo(760, 1190); ctx.lineTo(950, 1260); ctx.lineTo(560, 1290); ctx.closePath(); ctx.fill();
    glow(540, 1230, 420, 0.18, '243,235,208');
    palmLeaf(430, 1236, 560, 82, lt, { grooves: 1, rot: 0.05 });
    crown(785, 1246, 0.95, lt, { rot: 0.3 });
    jungle(lt, -1, 1500, 1.25, [FOREST[0], FOREST[1]]);
    jungle(lt + 1, 1, 1600, 0.95, [FOREST[0], FOREST[1]]);
    P.vignette(0.5);
    P.tag('WOULD YOU TRUST IT?', 540, 300, lt, tWould, { bg: CREAM, fg: INK, size: 62 });
    P.grain(); P.border();
  });
  cue(tAsk + tWould, 'pop', { gain: 0.3 });

  // ── c8: loop back into the hook (lt - d runs from about -1.2 to 0 = frame 0's state)
  S('c8-loop', tLoop, { cam: [540, 1100], zoom: 0.06, note: "LOOP: a1Crown preroll (lt from -d to 0), ends on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Crown(lt - d); P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'whoosh', { gain: 0.18 });
}
