// v50 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #18 Namakkal: Valvil Ori, the archer-chieftain of the Kolli Hills.
// Episode device: THE SINGLE ARROW + THE SEVEN LAMPS.
// a1-bow     0.00           HOOK: extreme close-up of a drawn gold bowstring at night (rising moon behind the bow limb);
//                           the string snaps forward, the arrow leaves as a gold streak to camera-right; burst + flash + shake at 0.05.
// a2-five    Wd(Five,0)     five flat cut-paper animal silhouettes on a moonlit slope (elephant, tiger, deer, boar, iguana,
//                           large to small); the gold streak passes through all five and each lights gold in turn.
// a3-fallen  Wd(killed,0)   the long bow drops onto dark ground, the gold string goes slack and dim, crimson flash;
//                           one feather drifts down (WHO?).
// a4-kolli   Le(0)          drawMini (ep 18) over the dimmed Kolli Hills travel poster (steep blue-green massif, mist, terraced
//                           plateau, waterfall ribbon, hairpin road thread, ochre Namakkal plain); STOP 18 / 38 ticket.
// a5-zoom    Wd(eighteen,1) drawZoom ep 18.
// a6-ori     L(2)           dawn on a misty Kolli ridge: tall faceless Ori silhouette with a long bow on a rock outcrop
//                           (ABOUT 2,000 YEARS AGO -> VALVIL ORI, KOLLI HILLS).
// a7-lamps   Le(2)          dark stone ledge, a blank palm leaf gets abstract ink strokes ('counted'), then SEVEN clay lamps light
//                           one by one (Ori's = the 4th, brighter, tiny bow-shadow behind it) (SEVEN GREAT GIVERS, ORI).
// Exports for worker C:
//   bowScene(lt, o)  the a1 close-up: o.pull 0..1 (string drawn back), o.release = seconds since release (<0 = not released),
//                    o.moonY (moon centre y, default 640), o.streak (1 = draw the gold streak after release, default 1).
//   lampRow(lt, o)   the a7 row of seven lamps on the ledge: o.lit = [7 x 0..1], o.y (ledge top, 1110), o.x0 (110), o.gap (138),
//                    o.s (1), o.bright = [7 x 0..1 extra glow], o.crimson = [7 x 0..1 crimson edge glow], o.bowShadow (1).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const RIDGE1 = '#2E5E4E', RIDGE2 = '#3F7A5E', RIDGE3 = '#6FA27F', MIST = '#CFE0D6', FALLS = '#E8F1F2', FOREST = '#1F3B2F';
const PADDY = '#9BBF6A', ROAD = '#E9DDBF', PLAIN = '#D6B06E';
const ORI = '#16222A', ORI_EDGE = '#4F8A5B', GOLD = '#E8B04A';
const NIGHT = '#18213A', LAMP = '#A0522D', FLAME = '#F5C66B', LEAF = '#D8C08A', CRIM = '#B8323A';
const PAPER = '#2C3A55', PAPER_DK = '#1C2740';
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));

// ---------- small shared helpers ----------
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function stars(lt, n = 50, ymax = 800, seed = 0) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i + seed + 77) * ymax, a = 0.3 + 0.35 * Math.sin(lt * 3 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
function moon(x, y, r) {
  glow(x, y, r * 2.4, '237,230,207', 0.22);
  ctx.fillStyle = '#EDE6CF'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(190,180,150,0.35)';
  for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.12], [-0.05, 0.35, 0.1]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
}
// peaky mountain ridge band from baseY down
function ridge(baseY, col, seed, amp, fr = 0.006) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 12) {
    const f = 0.62 * Math.pow(1 - Math.abs(Math.sin(x * fr + seed)), 1.6) + 0.38 * (0.5 + 0.5 * Math.sin(x * fr * 2.7 + seed * 3));
    ctx.lineTo(x, baseY - amp * f);
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
// soft drifting mist band
function mist(y, h, a, lt, sp = 12, col = '207,224,214') {
  const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(-300, y - h / 2, W + 600, h);
  ctx.fillStyle = `rgba(${col},${a * 0.6})`;
  for (let i = 0; i < 6; i++) { const x = ((rnd(i + y) * 1500 + lt * sp * (1 + i * 0.2)) % 1500) - 250; ctx.beginPath(); ctx.ellipse(x, y + (rnd(i + 3) - 0.5) * h * 0.4, 160 + rnd(i) * 120, h * 0.18, 0, 0, TAU); ctx.fill(); }
}

// ---------- the bow close-up (a1, exported for the loop) ----------
const BY = 820, ARL = 880;
function bowLimb(tx) {
  // long stave: quadratic from top tip to bottom tip, belly to the right (toward the target)
  ctx.beginPath(); ctx.moveTo(tx, -320); ctx.quadraticCurveTo(940, BY, tx, H + 280);
}
function arrowShape(tailX, y, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = '#D9C08A'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tailX, y); ctx.lineTo(tailX + ARL, y); ctx.stroke();
  ctx.strokeStyle = 'rgba(30,20,10,0.4)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tailX + 10, y + 4); ctx.lineTo(tailX + ARL - 20, y + 4); ctx.stroke();
  // iron head (leaf-shaped)
  const hx = tailX + ARL; ctx.fillStyle = '#C7CCD0';
  ctx.beginPath(); ctx.moveTo(hx + 90, y); ctx.quadraticCurveTo(hx + 30, y - 34, hx - 10, y - 8); ctx.lineTo(hx - 10, y + 8); ctx.quadraticCurveTo(hx + 30, y + 34, hx + 90, y); ctx.fill();
  ctx.fillStyle = '#8E979E'; ctx.beginPath(); ctx.moveTo(hx + 90, y); ctx.quadraticCurveTo(hx + 30, y + 34, hx - 10, y + 8); ctx.lineTo(hx + 20, y); ctx.fill();
  // fletching: three pale vanes, one crimson-tipped
  for (const [dy, col] of [[-1, ROAD], [1, '#CDBF9C']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(tailX + 18, y); ctx.lineTo(tailX + 40, y + dy * 46); ctx.lineTo(tailX + 150, y + dy * 40); ctx.lineTo(tailX + 170, y); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#9C3A30'; ctx.beginPath(); ctx.moveTo(tailX + 18, y); ctx.lineTo(tailX + 40, y - 46); ctx.lineTo(tailX + 60, y - 45); ctx.lineTo(tailX + 40, y); ctx.fill();
  ctx.fillStyle = '#2A1E14'; ctx.fillRect(tailX - 6, y - 9, 16, 18);
  ctx.restore();
}
export function bowScene(lt, o = {}) {
  const pull = clamp(o.pull ?? 1), rel = o.release ?? -1, moonY = o.moonY ?? 640, streakOn = o.streak ?? 1;
  // night sky + rising moon + far Kolli ridges
  P.bg(lt, { bands: ['#0E1529', '#131B33', NIGHT, '#202A47', '#28324F'], sun: null, horizon: 1300 });
  stars(lt, 55, 1000, 3);
  moon(830, moonY, 150);
  ridge(1330, '#1E2C3A', 1.3, 230, 0.008); mist(1260, 120, 0.12, lt, 18, '170,190,200'); ridge(1440, '#141E28', 4.1, 200, 0.011);
  // pull state: drawn displacement, then snap + damped vibration after release
  const DR = 420 * pull;
  let disp = DR;
  if (rel >= 0) disp = DR * Math.exp(-rel * 6) * Math.cos(rel * 46);
  const pe = rel >= 0 ? Math.abs(disp) / 420 : pull;
  const tx = 470 + 46 * pe, nx = tx - disp;
  // drawing arm + fist (faceless silhouette) holding the nock until release, then following through
  const handX = rel < 0 ? nx - 30 : (tx - DR) - 30 - 160 * eo(clamp(rel / 0.5)), handY = BY + (rel < 0 ? 0 : 60 * eo(clamp(rel / 0.5)));
  if (pull > 0.05) {
    ctx.save(); ctx.globalAlpha *= clamp(pull * 1.5);
    ctx.strokeStyle = ORI; ctx.lineCap = 'round'; ctx.lineWidth = 92;
    ctx.beginPath(); ctx.moveTo(-320, handY + 260); ctx.quadraticCurveTo(handX - 200, handY + 90, handX - 40, handY + 20); ctx.stroke();
    ctx.fillStyle = ORI; ctx.beginPath(); ctx.roundRect(handX - 70, handY - 52, 104, 112, 34); ctx.fill();
    ctx.fillStyle = ORI_EDGE; ctx.fillRect(handX - 150, handY - 10, 26, 96); // leaf-green wrist wrap
    ctx.strokeStyle = 'rgba(160,180,200,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(handX - 60, handY - 50); ctx.quadraticCurveTo(handX - 10, handY - 62, handX + 30, handY - 40); ctx.stroke();
    ctx.restore();
  }
  // the arrow: nocked on the string, or flying away after release
  if (rel < 0) arrowShape(nx, BY);
  else {
    const tailX = (tx - DR) + 7000 * rel;
    if (streakOn && pull > 0.2) {
      const fade = 1 - clamp((rel - 0.25) / 0.6), head = Math.min(tailX + ARL + 90, W + 400);
      if (fade > 0) {
        const g = ctx.createLinearGradient(tx - 200, 0, head, 0);
        g.addColorStop(0, 'rgba(232,176,74,0)'); g.addColorStop(0.7, `rgba(232,176,74,${0.85 * fade})`); g.addColorStop(1, `rgba(255,236,170,${fade})`);
        ctx.save(); ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 30;
        ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 30 * (0.5 + 0.5 * fade); ctx.beginPath(); ctx.moveTo(tx - 200, BY); ctx.lineTo(head, BY); ctx.stroke();
        ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,246,214,${fade})`; ctx.beginPath(); ctx.moveTo(tx, BY); ctx.lineTo(head, BY); ctx.stroke();
        ctx.restore();
        // speed lines
        ctx.strokeStyle = `rgba(232,176,74,${0.5 * fade})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) { const yy = BY + (rnd(i + 4) - 0.5) * 300, x0 = 300 + rnd(i + 9) * 500 + rel * 900; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + 120 + rnd(i) * 160, yy); ctx.stroke(); }
      }
    }
    if (tailX < W + 50) arrowShape(tailX, BY);
  }
  // the bow stave: dark wood silhouette with moonlit edge + leaf-green grip wrap
  bowLimb(tx); ctx.strokeStyle = ORI; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.stroke();
  ctx.save(); ctx.translate(-7, -5); bowLimb(tx); ctx.strokeStyle = 'rgba(170,190,210,0.45)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  const gx = 0.5 * tx + 0.5 * 940; // belly x at BY
  ctx.fillStyle = ORI_EDGE; ctx.beginPath(); ctx.roundRect(gx - 30, BY - 110, 60, 220, 14); ctx.fill();
  ctx.strokeStyle = '#2F5A3A'; ctx.lineWidth = 5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(gx - 30, BY - 100 + i * 25); ctx.lineTo(gx + 30, BY - 88 + i * 25); ctx.stroke(); }
  // the string (gold): V while drawn, vibrating curve after release
  ctx.save(); ctx.shadowColor = 'rgba(255,200,90,0.85)'; ctx.shadowBlur = 18; ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.lineCap = 'round';
  if (rel < 0) { ctx.beginPath(); ctx.moveTo(tx, -320); ctx.lineTo(nx, BY); ctx.lineTo(tx, H + 280); ctx.stroke(); }
  else {
    const cx = tx - 2 * disp;
    ctx.beginPath(); ctx.moveTo(tx, -320); ctx.quadraticCurveTo(cx, BY, tx, H + 280); ctx.stroke();
    if (Math.abs(disp) > 4) { ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(tx, -320); ctx.quadraticCurveTo(tx + 2 * disp, BY, tx, H + 280); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- cut-paper animal silhouettes (local coords facing right, feet at y = 0) ----------
function animalShape(kind, col, det, cream) {
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const E = (x, y, rx, ry, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, TAU); ctx.fill(); };
  const S = (pts, w, c = col) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  if (kind === 'elephant') {
    for (const lx of [-110, -55, 50, 105]) { ctx.beginPath(); ctx.roundRect(lx - 25, -150, 50, 150, 12); ctx.fill(); }
    E(0, -190, 155, 108); E(128, -228, 72, 78);
    S([[-150, -215], [-168, -170], [-172, -120]], 9);
    ctx.lineWidth = 38; ctx.beginPath(); ctx.moveTo(180, -238); ctx.quadraticCurveTo(222, -140, 196, -40); ctx.stroke();
    ctx.fillStyle = det; E(92, -215, 48, 70, -0.1);
    S([[158, -172], [188, -158], [210, -172]], 12, cream);
  } else if (kind === 'tiger') {
    for (const [a, b] of [[[-110, -85], [-128, 0]], [[-70, -85], [-56, 0]], [[70, -85], [58, 0]], [[110, -85], [126, 0]]]) S([a, b], 26);
    E(0, -98, 150, 50); E(92, -104, 62, 56); E(162, -124, 44, 40);
    ctx.beginPath(); ctx.moveTo(140, -150); ctx.lineTo(146, -178); ctx.lineTo(162, -158); ctx.moveTo(170, -158); ctx.lineTo(186, -178); ctx.lineTo(190, -148); ctx.fill();
    E(198, -112, 24, 19);
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-142, -112); ctx.quadraticCurveTo(-220, -170, -244, -118); ctx.stroke();
    for (let i = 0; i < 7; i++) { const x = -110 + i * 34; S([[x, -142], [x + 10, -112], [x - 2, -82]], 10, det); }
    S([[150, -140], [158, -126]], 6, det); S([[172, -140], [168, -126]], 6, det);
  } else if (kind === 'deer') {
    for (const [a, b] of [[[-70, -135], [-78, 0]], [[-44, -135], [-38, 0]], [[48, -135], [42, 0]], [[74, -135], [82, 0]]]) S([a, b], 13);
    E(0, -152, 96, 42);
    ctx.beginPath(); ctx.moveTo(56, -176); ctx.lineTo(96, -262); ctx.lineTo(124, -250); ctx.lineTo(100, -146); ctx.closePath(); ctx.fill();
    E(124, -262, 34, 16, 0.35); E(98, -280, 15, 7, -0.5);
    S([[-92, -168], [-106, -140]], 10);
    S([[108, -282], [100, -330], [92, -372]], 7); S([[101, -322], [128, -344]], 6); S([[95, -352], [72, -368]], 6);
    S([[118, -280], [124, -320], [126, -360]], 6); S([[123, -316], [146, -330]], 5);
    ctx.fillStyle = cream; ctx.globalAlpha *= 0.75;
    for (let i = 0; i < 11; i++) { ctx.beginPath(); ctx.arc(-70 + rnd(i + 2) * 140, -170 + rnd(i + 5) * 34, 6, 0, TAU); ctx.fill(); }
    ctx.globalAlpha /= 0.75;
  } else if (kind === 'boar') {
    for (const [a, b] of [[[-86, -40], [-88, 0]], [[-52, -36], [-46, 0]], [[58, -40], [56, 0]], [[90, -44], [96, 0]]]) S([a, b], 22);
    ctx.beginPath(); ctx.moveTo(-122, -58); ctx.quadraticCurveTo(-112, -142, 0, -138); ctx.quadraticCurveTo(92, -132, 122, -96); ctx.lineTo(168, -72); ctx.lineTo(164, -44);
    ctx.lineTo(112, -34); ctx.quadraticCurveTo(0, -18, -116, -34); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(92, -124); ctx.lineTo(84, -156); ctx.lineTo(112, -130); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-96, -124); for (let i = 0; i <= 10; i++) ctx.lineTo(-96 + i * 16, -136 - (i % 2 ? 18 : 0) - Math.sin(i / 10 * Math.PI) * 8); ctx.lineTo(64, -120); ctx.fill();
    S([[-120, -70], [-136, -84], [-130, -100]], 6);
    S([[150, -56], [162, -76], [154, -90]], 8, cream);
  } else if (kind === 'iguana') {
    ctx.beginPath(); ctx.moveTo(-58, -44); ctx.quadraticCurveTo(-170, -36, -270, -6); ctx.quadraticCurveTo(-170, -24, -58, -18); ctx.closePath(); ctx.fill();
    E(0, -32, 78, 22);
    ctx.beginPath(); ctx.moveTo(56, -46); ctx.lineTo(132, -32); ctx.lineTo(128, -18); ctx.lineTo(58, -16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(84, -16, 14, 0, Math.PI); ctx.fill();
    for (const [a, b, c] of [[[-40, -22], [-60, -2], [-78, 0]], [[-20, -20], [-8, 0], [6, 2]], [[38, -22], [24, 0], [12, 2]], [[54, -22], [72, -2], [88, 0]]]) S([a, b, c], 10);
    ctx.beginPath(); ctx.moveTo(-60, -48); for (let i = 0; i <= 12; i++) ctx.lineTo(-60 + i * 11, -50 - (i % 2 ? 0 : 16)); ctx.lineTo(76, -42); ctx.fill();
    ctx.fillStyle = det; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-140 - i * 26, -26 + i * 4, 8, 5, 0, 0, TAU); ctx.fill(); }
  }
}
// draw one animal: x, y = feet, scale, lit 0..1 (dark paper -> gold)
function animal(kind, x, y, s, lit, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(10, 12); ctx.globalAlpha *= 0.55; animalShape(kind, '#0A0F1C', '#0A0F1C', '#0A0F1C'); ctx.restore();
  if (lit > 0) { ctx.shadowColor = `rgba(255,200,90,${0.9 * lit})`; ctx.shadowBlur = 40 * lit; }
  animalShape(kind, P.mix(PAPER, GOLD, lit), P.mix(PAPER_DK, '#9A6420', lit), P.mix('#55607A', '#FFF2C8', lit));
  ctx.restore();
}

// ---------- a3: the fallen bow ----------
function fallenScene(lt) {
  P.bg(lt, { bands: ['#0D1222', '#141A2E', '#1E1F36', '#2E1F30'], sun: null, horizon: 820 });
  stars(lt, 30, 600, 11);
  ridge(840, '#141C28', 2.2, 160, 0.009);
  // dark ground with moonlit stones and grass tufts
  ctx.fillStyle = '#151A20'; ctx.fillRect(-300, 830, W + 600, H);
  ctx.fillStyle = '#1C232B'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(rnd(i + 31) * W, 900 + rnd(i + 41) * 560, 50 + rnd(i) * 60, 14 + rnd(i + 2) * 12, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#26302F'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const x = rnd(i + 51) * W, y = 880 + rnd(i + 61) * 600; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 16 + Math.sin(lt * 2 + i) * 4, y - 30 - rnd(i + k) * 20); ctx.stroke(); } }
  // the bow drops in and settles
  const fall = clamp(lt / 0.22), dy = (1 - eo(fall)) * -420 + (lt > 0.22 ? Math.sin((lt - 0.22) * 30) * 14 * Math.exp(-(lt - 0.22) * 9) : 0);
  ctx.save(); ctx.translate(0, dy);
  const A = [120, 1220], B = [990, 1000], C = [520, 1310];
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(560, 1230, 470, 50, -0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(...A); ctx.quadraticCurveTo(...C, ...B); ctx.strokeStyle = ORI; ctx.lineWidth = 32; ctx.lineCap = 'round'; ctx.stroke();
  ctx.save(); ctx.translate(-4, -6); ctx.beginPath(); ctx.moveTo(...A); ctx.quadraticCurveTo(...C, ...B); ctx.strokeStyle = 'rgba(170,190,210,0.4)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(540, 1205); ctx.rotate(-0.12); ctx.fillStyle = ORI_EDGE; ctx.beginPath(); ctx.roundRect(-90, -24, 180, 48, 10); ctx.fill(); ctx.restore();
  // slack string: loose, sagging, dimming from gold to dull
  const dim = clamp((lt - 0.1) / 0.6), sc = P.mix(GOLD, '#5C5546', dim);
  ctx.save(); if (dim < 1) { ctx.shadowColor = `rgba(255,200,90,${0.8 * (1 - dim)})`; ctx.shadowBlur = 16; }
  ctx.strokeStyle = sc; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...A);
  ctx.bezierCurveTo(330, 1080 + Math.sin(lt * 3) * 6, 600, 1350, 760, 1180); ctx.quadraticCurveTo(880, 1060, B[0], B[1]); ctx.stroke(); ctx.restore();
  ctx.restore();
  // dust puff on landing
  if (lt > 0.18) { const u = clamp((lt - 0.18) / 0.8); ctx.fillStyle = `rgba(120,120,130,${0.3 * (1 - u)})`; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(160 + i * 130, 1200 - i * 26 - u * 70, 30 + u * 60, 0, TAU); ctx.fill(); } }
  // single feather drifting down
  const fy = 260 + lt * 520, fx = 700 + Math.sin(lt * 3.2) * 110;
  ctx.save(); ctx.translate(fx, Math.min(fy, 1120)); ctx.rotate(0.9 + Math.sin(lt * 3.2) * 0.5);
  ctx.fillStyle = ROAD; ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(26, -20, 6, 60); ctx.lineTo(-6, 60); ctx.quadraticCurveTo(-24, -20, 0, -70); ctx.fill();
  ctx.strokeStyle = '#9C8E70'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(0, 80); ctx.stroke();
  ctx.restore();
}

// ---------- a4: Kolli Hills travel poster ----------
const MASSIF = [[-300, 1262], [-60, 1040], [120, 860], [250, 720], [300, 668], [420, 650], [540, 662], [660, 648], [740, 690], [860, 860], [1000, 1040], [1380, 1262]];
function massifPath() { const p = new Path2D(); p.moveTo(-300, H + 300); for (const [x, y] of MASSIF) p.lineTo(x, y); p.lineTo(1380, H + 300); p.closePath(); return p; }
function kolliPoster(lt) {
  P.bg(lt, { bands: ['#DCE8E0', MIST, '#E4E2CC', '#F0DDB4'], sun: [820, 430, 110], sunCol: '#FBEFD0', horizon: 1000 });
  ridge(720, RIDGE3, 0.7, 330, 0.007); mist(640, 160, 0.55, lt, 10);
  ridge(860, RIDGE2, 2.9, 300, 0.0085); mist(820, 140, 0.45, lt, 14);
  // the main massif with a flat terraced plateau
  const m = massifPath();
  ctx.fillStyle = RIDGE1; ctx.fill(m);
  ctx.save(); ctx.clip(m);
  ctx.fillStyle = '#285447'; ctx.beginPath(); ctx.moveTo(600, 660); ctx.lineTo(740, 690); ctx.lineTo(1100, 1100); ctx.lineTo(700, 1300); ctx.closePath(); ctx.fill();
  // terraced paddies on the plateau
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? PADDY : '#86AD5A'; ctx.beginPath(); ctx.moveTo(220, 690 + i * 15); ctx.quadraticCurveTo(480, 676 + i * 15, 780, 696 + i * 15); ctx.lineTo(780, 712 + i * 15); ctx.quadraticCurveTo(480, 692 + i * 15, 220, 706 + i * 15); ctx.closePath(); ctx.fill(); }
  // jackfruit / pepper forest blobs on the lower slopes
  ctx.fillStyle = FOREST;
  for (let i = 0; i < 46; i++) { const x = rnd(i + 7) * 1180 - 50, yy = 980 + rnd(i + 17) * 280; const rr = 26 + rnd(i + 27) * 30; ctx.beginPath(); ctx.arc(x, yy, rr, 0, TAU); ctx.fill(); }
  ctx.restore();
  // waterfall ribbon off the plateau edge
  const wf = [[742, 696], [760, 760], [752, 830], [776, 900], [770, 980]];
  ctx.strokeStyle = FALLS; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); wf.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 6; ctx.setLineDash([18, 26]); ctx.lineDashOffset = -lt * 120;
  ctx.beginPath(); wf.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
  glow(770, 990, 90, '232,241,242', 0.6);
  // the hairpin road: pale zig-zag thread climbing the front face
  const road = [[180, 1262], [560, 1215], [250, 1150], [540, 1095], [300, 1040], [520, 990], [330, 940], [500, 890], [360, 840], [480, 790], [400, 740], [440, 700]];
  ctx.strokeStyle = ROAD; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let i = 0; i < road.length - 1; i++) { ctx.lineWidth = 9 - i * 0.55; ctx.beginPath(); ctx.moveTo(...road[i]); ctx.lineTo(...road[i + 1]); ctx.stroke(); }
  // ochre Namakkal plain at the foot of the hills
  ctx.fillStyle = PLAIN; ctx.fillRect(-300, 1255, W + 600, H);
  ctx.fillStyle = '#C79F5C'; for (let i = 0; i < 4; i++) ctx.fillRect(-300, 1290 + i * 44 + i * i * 6, W + 600, 10 + i * 3);
  ctx.fillStyle = '#B8914F'; ctx.fillRect(-300, 1470, W + 600, H);
  ctx.fillStyle = '#5E5A3A';
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120 + rnd(i) * 40, y = 1262 + rnd(i + 4) * 30; ctx.fillRect(x - 2, y - 46, 5, 46); ctx.beginPath(); ctx.arc(x, y - 48, 13, 0, TAU); ctx.fill(); }
}

// ---------- a6: Ori on a misty ridge at dawn ----------
function oriFigure(x, y, s, lt) {
  // tall faceless silhouette, facing left, long bow held upright in the forward hand (string drawn behind the body)
  { const hx = x - 54 * s, hy = y - 162 * s, half = 270 * s, tip = hx + 60 * s;
    ctx.strokeStyle = 'rgba(232,176,74,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tip, hy - half); ctx.lineTo(tip, hy + half); ctx.stroke(); }
  P.person(x, y, s, { col: ORI, pose: 'stand', flip: true, sash: ORI_EDGE, t: lt });
  const hx = x - 54 * s, hy = y - 162 * s, half = 270 * s, tip = hx + 60 * s;
  ctx.save();
  ctx.strokeStyle = ORI; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tip, hy - half); ctx.quadraticCurveTo(2 * hx - tip - 10 * s, hy, tip, hy + half); ctx.stroke();
  ctx.fillStyle = ORI_EDGE; ctx.beginPath(); ctx.roundRect(hx - 14 * s, hy - 26 * s, 20 * s, 52 * s, 4 * s); ctx.fill();
  ctx.fillStyle = ORI; ctx.beginPath(); ctx.arc(hx, hy, 15 * s, 0, TAU); ctx.fill();
  ctx.restore();
}
function oriScene(lt) {
  P.bg(lt, { bands: ['#E6DCCF', '#EED7B9', '#F3CC98', '#F1BE86'], sun: [300, 860, 130], sunCol: '#FCEBC4', horizon: 1000 });
  // soft sun rays
  ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFF4D8';
  for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.45 + Math.sin(lt * 0.4) * 0.03; ctx.beginPath(); ctx.moveTo(300, 860); ctx.lineTo(300 + Math.cos(a) * 1400, 860 + Math.sin(a) * 1400); ctx.lineTo(300 + Math.cos(a + 0.12) * 1400, 860 + Math.sin(a + 0.12) * 1400); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ridge(960, '#9DBFA6', 1.1, 260, 0.007); mist(930, 150, 0.6, lt, 9);
  ridge(1050, RIDGE3, 3.3, 260, 0.009); mist(1030, 140, 0.55, lt, 13);
  ridge(1150, RIDGE2, 5.2, 220, 0.011); mist(1140, 120, 0.5, lt, 17);
  // birds
  ctx.strokeStyle = 'rgba(40,50,50,0.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const bx = 120 + i * 70 + lt * 30 + rnd(i) * 40, by = 520 + rnd(i + 3) * 120, f = Math.sin(lt * 7 + i) * 8; ctx.beginPath(); ctx.moveTo(bx - 16, by - f); ctx.quadraticCurveTo(bx - 6, by - 6, bx, by); ctx.quadraticCurveTo(bx + 6, by - 6, bx + 16, by - f); ctx.stroke(); }
  // foreground ridge + rock outcrop where Ori stands
  ctx.fillStyle = RIDGE1; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1330); ctx.quadraticCurveTo(300, 1300, 560, 1270); ctx.lineTo(640, 1240); ctx.lineTo(880, 1236); ctx.lineTo(1000, 1200); ctx.lineTo(1380, 1180); ctx.lineTo(1380, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#254D40'; ctx.beginPath(); ctx.moveTo(640, 1240); ctx.lineTo(880, 1236); ctx.lineTo(1000, 1200); ctx.lineTo(1100, 1500); ctx.lineTo(700, 1500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FOREST; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-40 + i * 60 + rnd(i) * 30, 1320 + rnd(i + 3) * 30 - i * 4, 30 + rnd(i + 5) * 22, 0, TAU); ctx.fill(); }
  oriFigure(770, 1238, 1.5, lt);
  mist(1290, 110, 0.35, lt, 20);
}

// ---------- a7: the seven lamps ----------
function lamp(x, y, s, lt, lit, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = o.bright || 0, cr = o.crimson || 0;
  if (lit > 0) glow(60, -40, 220 * (0.6 + 0.4 * lit) * (1 + br * 0.3), '245,198,107', (0.32 + 0.2 * br) * lit);
  if (cr > 0) glow(0, -10, 150, '184,50,58', 0.45 * cr);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(6, 8, 66, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(-58, -14); ctx.quadraticCurveTo(-50, 12, 0, 12); ctx.quadraticCurveTo(46, 12, 62, -6); ctx.lineTo(88, -18); ctx.lineTo(62, -24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7E3E20'; ctx.beginPath(); ctx.moveTo(-58, -14); ctx.quadraticCurveTo(-50, 12, 0, 12); ctx.quadraticCurveTo(-34, 4, -44, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C0703F'; ctx.beginPath(); ctx.ellipse(2, -18, 60, 13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3A2010'; ctx.beginPath(); ctx.ellipse(2, -18, 48, 8, 0, 0, TAU); ctx.fill();
  if (cr > 0) { ctx.strokeStyle = `rgba(184,50,58,${cr})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(2, -18, 61, 14, 0, 0, TAU); ctx.stroke(); }
  if (lit > 0) {
    const f = Math.sin(lt * 11 + x) * 4 + Math.sin(lt * 17 + x * 2) * 2, h = (46 + br * 14) * eo(clamp(lit));
    ctx.fillStyle = FLAME; ctx.beginPath(); ctx.moveTo(70, -22); ctx.quadraticCurveTo(92 + f, -22 - h * 0.45, 76 + f, -22 - h); ctx.quadraticCurveTo(58, -22 - h * 0.4, 70, -22); ctx.fill();
    ctx.fillStyle = '#FFF4CF'; ctx.beginPath(); ctx.ellipse(74 + f * 0.3, -22 - h * 0.28, 5, h * 0.18, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
export function lampRow(lt, o = {}) {
  const y = o.y ?? 1110, x0 = o.x0 ?? 110, gap = o.gap ?? 138, s = o.s ?? 1, lit = o.lit || [1, 1, 1, 1, 1, 1, 1];
  const bright = o.bright || [0, 0, 0, 1, 0, 0, 0], crim = o.crimson || [0, 0, 0, 0, 0, 0, 0], bs = o.bowShadow ?? 1;
  // Ori's tiny bow-shaped shadow on the wall behind the 4th lamp
  if (bs > 0 && lit[3] > 0) {
    const bx = x0 + 3 * gap * s + 10 * s, by = y - 150 * s;
    ctx.save(); ctx.globalAlpha *= 0.55 * clamp(lit[3]) * bs; ctx.strokeStyle = '#0A080C'; ctx.lineCap = 'round';
    ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(bx, by - 80 * s); ctx.quadraticCurveTo(bx - 50 * s, by, bx, by + 80 * s); ctx.stroke();
    ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(bx, by - 80 * s); ctx.lineTo(bx, by + 80 * s); ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 7; i++) lamp(x0 + i * gap * s, y, s, lt, lit[i] ?? 0, { bright: bright[i], crimson: crim[i] });
}
function ledge(lt, warm) {
  P.bg(lt, { bands: ['#0E0D14', '#13121B', '#191722', '#1E1B26'], sun: null, horizon: 1100 });
  // stone wall blocks, barely visible until the lamps warm it
  ctx.strokeStyle = `rgba(90,70,60,${0.25 + 0.35 * warm})`; ctx.lineWidth = 3;
  for (let r = 0; r < 9; r++) { const yy = 420 + r * 76; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); for (let c = 0; c < 6; c++) { const xx = ((c * 230 + (r % 2) * 115) % 1380) - 150; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 76); ctx.stroke(); } }
  glow(540, 1000, 900, '245,170,90', 0.22 * warm);
  // ledge: top surface + front face
  ctx.fillStyle = '#3A3540'; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.lineTo(W + 300, 1100); ctx.lineTo(W + 300, 1210); ctx.lineTo(-300, 1210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix('#3A3540', '#6A5040', warm * 0.6); ctx.fillRect(-300, 1100, W + 600, 10);
  ctx.fillStyle = '#25212B'; ctx.fillRect(-300, 1210, W + 600, H);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < 7; i++) ctx.fillRect(rnd(i + 3) * W, 1230 + rnd(i + 9) * 200, 80 + rnd(i) * 120, 6);
}
function palmLeaf(x, y, lt, strokes) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.roundRect(-400, -18, 812, 60, 30); ctx.fill();
  ctx.fillStyle = LEAF; ctx.beginPath(); ctx.roundRect(-410, -28, 820, 58, 29); ctx.fill();
  ctx.strokeStyle = '#B09460'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5A3E22'; for (const hx of [-230, 230]) { ctx.beginPath(); ctx.arc(hx, 0, 7, 0, TAU); ctx.fill(); }
  // abstract ink strokes (no letters): wavy rows drawn progressively
  ctx.strokeStyle = '#3A2A1A'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let r = 0; r < 2; r++) {
    const len = clamp(strokes * 1.15 - r * 0.15) * 700;
    ctx.beginPath();
    for (let k = 0; k <= len; k += 8) { const xx = -360 + k; if (Math.abs(xx + 230) < 18 || Math.abs(xx - 230) < 18) { ctx.moveTo(xx + 8, -10 + r * 18); continue; } ctx.lineTo(xx, -10 + r * 18 + Math.sin(k * 0.21 + r * 2) * 4 + Math.sin(k * 0.05) * 2); }
    ctx.stroke();
  }
  ctx.restore();
}

const HIT = 0.05;
export function buildA(add, cue) {
  const t = {
    five: Wd('five', 0), killed: Wd('killed', 0), stop: Wd('stop', 1), e18: Wd('eighteen', 1),
    two: Wd('two', 2), valvil: Wd('valvil', 2), kolli: Wd('kolli', 2),
    counted: Wd('counted', 3), seven: Wd('seven', 3), great: Wd('great', 3),
  };
  const a2 = t.five - 0.04, a3 = t.killed - 0.1, a4 = Le(0) + 0.02, a5 = t.e18 + 0.05, a6 = L(2) - 0.05, a7 = Le(2) + 0.1;

  // A1 · 0.0 HOOK: drawn bowstring snaps, the arrow leaves as a gold streak
  add({ id: 'a1-bow', at: 0, cam: [620, 820], zoom: 0.06, note: 'extreme close-up at night: a long dark bow limb crossing a rising moon, gold bowstring drawn back by a faceless dark fist; the string snaps forward and vibrates, the arrow leaves as a gold streak to camera-right; gold burst + cream flash + shake at 0.05', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 38, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    bowScene(lt, { pull: 1, release: lt + 0.025, moonY: 660 - lt * 30 });
    P.burst(560, BY, lt, HIT, { col: GOLD, r: 420, n: 16 });
    ctx.restore();
    P.flash(0.6 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), '#FFF0C8');
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.9 }); cue(0.05, 'rumble', { gain: 0.6, dur: 1.2 }); cue(0.1, 'sparkle', { gain: 0.35 });

  // A2 · five cut-paper animals, the gold streak passes through all five
  const AN = [['elephant', 220, 0.8, -190], ['tiger', 430, 0.66, -98], ['deer', 615, 0.62, -152], ['boar', 785, 0.56, -86], ['iguana', 925, 0.56, -32]];
  const lineY = (x) => 1170 - (x - 220) * 1.0, SX0 = 0, SX1 = 1120, ST0 = 0.05, STD = 0.85;
  const hitT = AN.map(([, x]) => ST0 + STD * (x - SX0) / (SX1 - SX0));
  add({ id: 'a2-five', at: a2, cam: [560, 960], zoom: 0.05, note: 'moonlit night slope: five flat cut-paper animal silhouettes in a rising row, large to small (elephant, tiger, spotted deer, boar, iguana); a gold streak flies through all five and each lights gold in turn with a small gold burst', draw: (lt) => {
    P.bg(lt, { bands: ['#0E1529', '#131B33', NIGHT, '#222C4A'], sun: null, horizon: 1000 });
    stars(lt, 45, 700, 21); moon(240, 470, 90);
    ridge(1180, '#1A2638', 0.4, 220, 0.008);
    // stepped hill under the row (feet sit on it)
    const feet = AN.map(([, x, s, hy]) => [x, lineY(x) - hy * s]);
    ctx.fillStyle = '#16202C'; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, feet[0][1] + 60);
    for (const [x, y] of feet) { ctx.lineTo(x - 105, y + 4); ctx.lineTo(x + 105, y); ctx.lineTo(x + 112, y + 40); }
    ctx.lineTo(1380, feet[4][1] - 40); ctx.lineTo(1380, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1F2B36'; ctx.fillRect(-300, 1420, W + 600, H);
    AN.forEach(([k, x, s], i) => { const [, fy] = feet[i]; animal(k, x, fy, s, inn(lt, hitT[i], 0.12), lt); });
    // the streak
    const p = clamp((lt - ST0) / STD), hx = lerp(SX0, SX1, p);
    if (lt > ST0) {
      const fade = 1 - clamp((lt - ST0 - STD) / 0.4);
      const g = ctx.createLinearGradient(SX0, 0, hx, 0); g.addColorStop(0, 'rgba(232,176,74,0)'); g.addColorStop(0.75, `rgba(232,176,74,${0.8 * fade})`); g.addColorStop(1, `rgba(255,240,190,${fade})`);
      ctx.save(); ctx.shadowColor = 'rgba(255,200,90,0.9)'; ctx.shadowBlur = 26; ctx.strokeStyle = g; ctx.lineWidth = 18; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(SX0, lineY(SX0)); ctx.lineTo(hx, lineY(hx)); ctx.stroke(); ctx.restore();
      if (p < 1) glow(hx, lineY(hx), 70, '255,230,160', 0.9);
    }
    AN.forEach(([, x], i) => P.burst(x, lineY(x), lt, hitT[i], { col: GOLD, r: 120 - i * 12, n: 10 }));
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 }); hitT.forEach((h, i) => cue(a2 + h, i === 0 ? 'thud' : 'tock', { gain: 0.55 - i * 0.04 })); cue(a2 + hitT[4] + 0.05, 'sparkle', { gain: 0.4 });

  // A3 · the bow falls, string slack and dim, crimson flash, one feather
  add({ id: 'a3-fallen', at: a3, cam: [560, 1100], zoom: 0.05, note: 'night: the long dark bow drops onto dark ground, the gold string goes slack and dims; crimson flash + shake; a single pale feather drifts down; WHO?', draw: (lt) => {
    const [sx, sy] = P.shk(lt, 0.2, 24, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    fallenScene(lt);
    ctx.restore();
    P.flash(0.55 * (1 - clamp(lt / 0.35)), CRIM);
    P.tag('WHO?', 540, 360, lt, 0.35, { size: 120, bg: '#7A1620', rot: -0.05 });
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(a3, 'slam', { gain: 0.8 }); cue(a3 + 0.2, 'thud', { gain: 0.7 }); cue(a3 + 0.25, 'rumble', { gain: 0.4, dur: 1.0 }); cue(a3 + 0.35, 'pop', { gain: 0.45 });

  // A4 · drawMini over the dimmed Kolli Hills poster, then STOP 18 / 38
  const miniD = t.stop - 0.05 - a4;
  add({ id: 'a4-kolli', at: a4, cam: [540, 960], zoom: 0.04, note: 'drawMini (Namakkal 18 / 38) over the dimmed Kolli Hills travel poster, card leaves: steep blue-green massif with misty ridges, terraced plateau, waterfall ribbon, pale hairpin road thread, ochre Namakkal plain; STOP 18 / 38 ticket', draw: (lt) => {
    kolliPoster(lt);
    P.flash(0.55 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 18, lt, d: miniD, w: 620, h: 780, y: 780 });
    P.ticket(780, 1320, lt, t.stop - a4 - 0.1, 18);
    P.grain(); P.border();
  } });
  cue(a4, 'slide', { gain: 0.4 }); cue(a4 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A5 · map zoom to district 18
  add({ id: 'a5-zoom', at: a5, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Namakkal (ep 18)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 18, lt, d });
  } });
  cue(a5, 'whoosh', { gain: 0.5 });

  // A6 · Ori with his long bow on a misty Kolli ridge at dawn
  add({ id: 'a6-ori', at: a6, cam: [700, 980], zoom: 0.035, note: 'misty dawn over layered blue-green Kolli ridges, low pale sun, rays, birds; a tall faceless dark silhouette (Ori) with a long bow and leaf-green wrap stands on a rock outcrop looking over the valley; ABOUT 2,000 YEARS AGO then VALVIL ORI + KOLLI HILLS', draw: (lt) => {
    oriScene(lt);
    const tv = t.valvil - a6;
    ctx.save(); ctx.globalAlpha = 1 - clamp((lt - tv + 0.4) / 0.3);
    P.tag('ABOUT 2,000 YEARS AGO', 540, 300, lt, t.two - a6, { size: 52, bg: '#7A5230', rot: -0.03 });
    ctx.restore();
    P.tag('VALVIL ORI', 540, 290, lt, tv + 0.05, { size: 104, bg: ORI, rot: -0.04 });
    P.tag('KOLLI HILLS', 540, 470, lt, t.kolli - a6, { size: 58, bg: RIDGE1, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.35 }); cue(t.two, 'pop', { gain: 0.45 }); cue(t.valvil - 0.1, 'swell', { gain: 0.45, dur: 2.5 }); cue(t.valvil + 0.05, 'thud', { gain: 0.5 }); cue(t.kolli, 'pop', { gain: 0.5 });

  // A7 · palm leaf strokes, then seven clay lamps light one by one
  const tl = (i) => t.seven - a7 + 0.05 + i * 0.17;
  add({ id: 'a7-lamps', at: a7, cam: [540, 1060], zoom: 0.04, note: 'dark stone ledge: a blank palm leaf gets abstract ink strokes, then SEVEN small clay oil lamps light one by one in a row; the 4th (Ori) brighter with a tiny bow-shaped shadow on the wall; SEVEN GREAT GIVERS, ORI', draw: (lt) => {
    const lit = Array.from({ length: 7 }, (_, i) => inn(lt, tl(i), 0.25));
    const warm = lit.reduce((a, b) => a + b, 0) / 7;
    ledge(lt, warm);
    lampRow(lt, { lit });
    palmLeaf(540, 1170, lt, clamp((lt - (t.counted - a7) + 0.1) / 1.3));
    for (let i = 0; i < 7; i++) P.burst(110 + i * 138 + 70, 1088, lt, tl(i), { col: FLAME, r: i === 3 ? 160 : 100, n: 10 });
    P.tag('SEVEN GREAT GIVERS', 540, 330, lt, t.great - a7, { size: 70, bg: '#7E3E20', rot: -0.03 });
    P.tag('ORI', 110 + 3 * 138, 820, lt, tl(3) + 0.2, { size: 50, bg: ORI, rot: 0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a7, 'slide', { gain: 0.3 });
  for (let i = 0; i < 7; i++) cue(a7 + tl(i), 'pop', { gain: i === 3 ? 0.6 : 0.38 });
  cue(a7 + tl(3) + 0.05, 'sparkle', { gain: 0.45 }); cue(t.great, 'thud', { gain: 0.45 });
}
