// v47 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #15 Mayiladuthurai: Tranquebar 1620, Ove Gjedde, Cathi and Mari.
// Episode device: THE TWO LAMPS (two small oil-lamp flames side by side, gold '#FFD15C' with an orange core).
// HOOK (line 0, fast cuts): a1 extreme close in a dark ship's hold, a low lantern swinging hard as the hull lurches, its TWO
// flames bending sideways, a cold slate wave crashes on the porthole, crimson-orange burst + flash + shake at 0.05.
// a2 the tall brown East Indiaman lurching on a black sea, pulling away from a dark palm beach. a3 a blank cream ledger in
// lantern light, its pages flipping in the wind, quill; DENMARK?. Line 1: a4 drawMini card over the dimmed night sea,
// a5 drawZoom to district 15 + STOP 15 / 38 ticket. Line 2: a6 saffron 1620 poster, the young faceless admiral from behind
// on the deck looking at a faded green Ceylon (1620, CEYLON). Line 3: a7 Ceylon cracks (FAILED), saffron brush wipe to the
// Tranquebar beach, the Nayak king far under a maroon canopy gestures, the ochre-cream fort slides up in flat planes
// (TRANQUEBAR, A FORT). C's loop shot can copy holdScene(lt) locally (same extreme close, same lantern + wave).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const INDIGO = '#1E2440', SLATE = '#4C5D73', SLATE_L = '#7C8DA3', SLATE_DK = '#2C3748';
const LAMP = '#FFD15C', LAMP_CORE = '#EB7A2B', HOT = '#D9502F';
const HULL = '#4A2F24', HULL_DK = '#2E1C15', SAIL = '#EFE2C2';
const ADM = '#22263A', ADM_L = '#343A55', LACE = '#F4EFE2', HAT = '#15151C';
const KING_GOLD = '#D9A94A', MAROON = '#8C2F39', MAROON_DK = '#5E1C24';
const FORT = '#E2C27A', FORT_DK = '#B8954E', FORT_WIN = '#6E5230';
const CEY = '#6E9A6A', CEY_DK = '#4E7650';
const WOOD = '#2B1C15', WOOD_M = '#3A271D', WOOD_L = '#4C3426', WOOD_DK = '#1A110C';
const SAFF = ['#F8DE9A', '#F4C76F', '#EFA955', '#E68F45'];
const NIGHT = ['#0B0E1A', '#131A2E', INDIGO, '#262D4C'];
const TEAL_C = '#2E8C93', TEAL_D = '#1C6475';

// ---------- local shapes ----------
// one small oil-lamp flame (teardrop), bending sideways by `bend` (radians-ish), flickering with t
function flame(x, y, s, bend, t, a = 1) {
  const fl = 1 + 0.08 * Math.sin(t * 23 + x) + 0.05 * Math.sin(t * 37 + y);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s * fl);
  const g = ctx.createRadialGradient(0, -30, 4, 0, -30, 110); g.addColorStop(0, 'rgba(255,209,92,0.55)'); g.addColorStop(1, 'rgba(255,209,92,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -30, 110, 0, TAU); ctx.fill();
  const tip = [bend * 70, -92];
  ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.bezierCurveTo(-26, -34, tip[0] * 0.5 - 8, -60, tip[0], tip[1]); ctx.bezierCurveTo(tip[0] * 0.5 + 10, -58, 26, -34, 22, 0); ctx.arc(0, 0, 22, 0, Math.PI); ctx.fill();
  ctx.fillStyle = LAMP_CORE; ctx.beginPath(); ctx.moveTo(-10, 2); ctx.bezierCurveTo(-12, -18, tip[0] * 0.3 - 4, -34, tip[0] * 0.45, -50); ctx.bezierCurveTo(tip[0] * 0.3 + 6, -32, 12, -18, 10, 2); ctx.arc(0, 2, 10, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.ellipse(0, -4, 5, 9, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// iron ship's lantern with two flames. Drawn around (0,0) = its hanging ring, body below. ang = swing angle, angV = angular velocity.
function lantern(px, py, len, ang, angV, t, s = 1) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
  ctx.strokeStyle = '#120C09'; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
  for (let i = 0; i < len; i += 34 * s) { ctx.fillStyle = '#1E1510'; ctx.beginPath(); ctx.ellipse(0, i, 9 * s, 15 * s, 0, 0, TAU); ctx.fill(); }
  ctx.translate(0, len); ctx.scale(s, s);
  // warm glow
  const g = ctx.createRadialGradient(0, 230, 20, 0, 230, 620); g.addColorStop(0, 'rgba(255,190,90,0.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 230, 620, 0, TAU); ctx.fill();
  // ring + cap
  ctx.strokeStyle = '#2A1E16'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 18, 26, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#231913'; ctx.beginPath(); ctx.moveTo(-40, 50); ctx.lineTo(40, 50); ctx.lineTo(130, 120); ctx.lineTo(-130, 120); ctx.closePath(); ctx.fill();
  ctx.fillRect(-150, 116, 300, 26);
  // glass body
  const gg = ctx.createLinearGradient(0, 140, 0, 400); gg.addColorStop(0, '#F7C86A'); gg.addColorStop(1, '#E99A45');
  ctx.fillStyle = gg; ctx.fillRect(-128, 142, 256, 250);
  // two flames, bending against the swing
  const bend = clamp(-angV * 0.9, -1.3, 1.3);
  flame(-48, 330, 0.95, bend, t); flame(48, 330, 0.95, bend * 1.1, t + 0.4);
  ctx.fillStyle = '#5A3A20'; ctx.fillRect(-90, 330, 180, 22);
  // cage bars + base
  ctx.fillStyle = '#1E1510';
  for (const bx of [-128, -66, -4, 58, 120]) ctx.fillRect(bx, 142, 8, 250);
  ctx.fillRect(-128, 254, 256, 8);
  ctx.fillStyle = '#231913'; ctx.fillRect(-150, 390, 300, 30); ctx.beginPath(); ctx.moveTo(-120, 420); ctx.lineTo(120, 420); ctx.lineTo(80, 452); ctx.lineTo(-80, 452); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(-116, 150, 14, 230);
  ctx.restore();
}
// cold slate sea seen through a porthole; `hit` 0..1 = wave crash progress (water covers the glass then drains)
function porthole(cx, cy, r, lt, hit, roll) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.fillStyle = SLATE_DK; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#3A4A60'; ctx.fillRect(cx - r, cy - r, r * 2, r * 0.6);
  // the sea surface tilts against the roll
  const lvl = cy + r * 0.15 + Math.sin(lt * 2.6) * 30;
  ctx.save(); ctx.translate(cx, lvl); ctx.rotate(-roll * 2.2);
  ctx.fillStyle = SLATE; ctx.fillRect(-r * 2, 0, r * 4, r * 3);
  ctx.fillStyle = SLATE_L; ctx.fillRect(-r * 2, -6, r * 4, 12);
  ctx.restore();
  // the wave: a big slate crest sweeping up over the glass
  const cover = hit < 0.35 ? eo(hit / 0.35) : 1 - eio(clamp((hit - 0.35) / 0.65));
  const wy = lerp(cy + r * 1.3, cy - r * 1.2, cover);
  ctx.fillStyle = SLATE; ctx.beginPath(); ctx.moveTo(cx - r * 1.2, cy + r * 1.4);
  for (let x = -r * 1.2; x <= r * 1.2; x += 14) ctx.lineTo(cx + x, wy + Math.sin(x * 0.03 + lt * 9) * 18);
  ctx.lineTo(cx + r * 1.2, cy + r * 1.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.foam; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = -r * 1.2; x <= r * 1.2; x += 14) { const y = wy + Math.sin(x * 0.03 + lt * 9) * 18; x === -r * 1.2 ? ctx.moveTo(cx + x, y) : ctx.lineTo(cx + x, y); } ctx.stroke();
  // foam streaks running down the glass
  ctx.fillStyle = 'rgba(234,242,228,0.7)';
  for (let i = 0; i < 9; i++) { const x = cx + (rnd(i + 3) - 0.5) * r * 1.6, y = wy + 30 + ((lt * 300 * (0.5 + rnd(i))) % (r * 1.6)); ctx.beginPath(); ctx.ellipse(x, y, 7, 26, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.25, r * 0.12, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
  // brass ring + rivets
  ctx.strokeStyle = '#7E5F33'; ctx.lineWidth = 44; ctx.beginPath(); ctx.arc(cx, cy, r + 20, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#B48C4E'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, r + 32, -2.6, -1.2); ctx.stroke();
  ctx.fillStyle = '#4E3A1E'; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 20), cy + Math.sin(a) * (r + 20), 7, 0, TAU); ctx.fill(); }
}
// spray drops flying off the porthole toward camera
function spray(cx, cy, lt, t0) {
  const u = lt - t0; if (u < 0 || u > 0.9) return;
  ctx.save(); ctx.fillStyle = G.foam;
  for (let i = 0; i < 22; i++) {
    const a = rnd(i + 1) * TAU, sp = 500 + rnd(i + 7) * 900, x = cx + Math.cos(a) * sp * u, y = cy + Math.sin(a) * sp * u + 600 * u * u, r = (6 + rnd(i) * 14) * (1 + u * 2);
    ctx.globalAlpha = 0.85 * (1 - u / 0.9); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// the hold: curved planks, ribs, a beam, porthole, swinging lantern. Exported look for the loop shot.
const HIT = 0.05;
export function holdScene(lt) {
  const roll = 0.07 * Math.sin(lt * 2.4 + 0.5) + 0.04 * Math.exp(-lt * 2) * Math.sin(lt * 14);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(roll); ctx.translate(-540, -900);
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-400, -400, W + 800, H + 800);
  // curved hull planks
  for (let i = -2; i < 18; i++) {
    const y = i * 130; ctx.fillStyle = i % 2 ? WOOD : WOOD_M;
    ctx.beginPath(); ctx.moveTo(-400, y); ctx.quadraticCurveTo(540, y - 70, W + 400, y); ctx.lineTo(W + 400, y + 126); ctx.quadraticCurveTo(540, y + 56, -400, y + 126); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 3; k++) { const x = rnd(i * 5 + k) * W; ctx.fillRect(x, y + 20 + k * 30 - 30, 6, 90); }
  }
  // ribs (curved vertical beams)
  for (const [x, w] of [[90, 90], [1010, 110]]) {
    ctx.fillStyle = WOOD_L; ctx.beginPath(); ctx.moveTo(x - w / 2, -400); ctx.quadraticCurveTo(x - w / 2 + (x < 540 ? 70 : -70), 900, x - w / 2, H + 400); ctx.lineTo(x + w / 2, H + 400); ctx.quadraticCurveTo(x + w / 2 + (x < 540 ? 70 : -70), 900, x + w / 2, -400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x + w / 2 - 18, -400, 18, H + 800);
  }
  // deck beam overhead
  ctx.fillStyle = WOOD_L; ctx.fillRect(-400, 60, W + 800, 110); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-400, 150, W + 800, 20);
  // porthole
  porthole(760, 560, 170, lt, clamp((lt + 0.12) / 1.1), roll);
  // a coil of rope + a barrel in the lower dark
  ctx.fillStyle = '#20150F'; ctx.beginPath(); ctx.ellipse(220, 1480, 220, 60, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3A2A1C'; ctx.beginPath(); ctx.roundRect(780, 1150, 260, 340, 40); ctx.fill(); ctx.fillStyle = '#1A120C'; ctx.fillRect(780, 1210, 260, 16); ctx.fillRect(780, 1410, 260, 16);
  ctx.restore();
  // lantern swinging hard (pendulum from above the frame), lit planks around it
  const w0 = 3.3, A = 0.26, ang = A * Math.sin(lt * w0 + 1.3), angV = A * w0 * Math.cos(lt * w0 + 1.3);
  lantern(500, -120, 560, ang + roll, angV, lt, 1.25);
  return { roll };
}

// tall 17th-century East Indiaman, deep brown hull, cream sails, no flag. (x, y) = waterline centre. faces right (o.flip to face left)
function indiaman(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s);
  // hull with a high stern castle at the left
  ctx.fillStyle = HULL; ctx.beginPath();
  ctx.moveTo(-300, -210); ctx.lineTo(-210, -210); ctx.lineTo(-200, -120); ctx.lineTo(220, -100); ctx.quadraticCurveTo(300, -110, 340, -150);
  ctx.lineTo(300, -40); ctx.quadraticCurveTo(220, 30, 80, 34); ctx.lineTo(-180, 34); ctx.quadraticCurveTo(-280, 20, -300, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = HULL_DK; ctx.fillRect(-290, -70, 580, 14); ctx.fillRect(-300, -214, 100, 12);
  ctx.fillStyle = '#6A4632'; ctx.fillRect(-200, -114, 410, 8);
  // gun-port squares
  ctx.fillStyle = HULL_DK; for (let i = 0; i < 6; i++) ctx.fillRect(-150 + i * 62, -52, 22, 20);
  // stern window (dark unless o.lit)
  ctx.fillStyle = o.lit ? '#F7C86A' : HULL_DK; ctx.fillRect(-286, -180, 60, 40);
  // bowsprit
  ctx.strokeStyle = HULL_DK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(300, -130); ctx.lineTo(440, -220); ctx.stroke();
  // three masts with stacked cream sails
  const bil = Math.sin(lt * 1.6) * 8;
  for (const [mx, mh, sw] of [[-140, 470, 150], [40, 600, 210], [200, 480, 160]]) {
    ctx.fillStyle = HULL_DK; ctx.fillRect(mx - 5, -110 - mh, 10, mh);
    for (let k = 0; k < 3; k++) {
      const top = -110 - mh + 30 + k * mh * 0.3, w = sw * (1 - k * -0.08) * (k === 0 ? 0.75 : 1), h = mh * 0.25;
      ctx.fillStyle = SAIL; ctx.beginPath(); ctx.moveTo(mx - w / 2, top); ctx.lineTo(mx + w / 2, top);
      ctx.quadraticCurveTo(mx + w / 2 + 16 + bil, top + h / 2, mx + w / 2, top + h); ctx.lineTo(mx - w / 2, top + h); ctx.quadraticCurveTo(mx - w / 2 + 14 + bil, top + h / 2, mx - w / 2, top); ctx.fill();
      ctx.fillStyle = 'rgba(60,40,20,0.18)'; ctx.fillRect(mx - w / 2, top + h - 10, w, 10);
      ctx.fillStyle = HULL_DK; ctx.fillRect(mx - w / 2 - 10, top - 5, w + 20, 6);
    }
  }
  // rigging lines
  ctx.strokeStyle = 'rgba(30,20,14,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(-140, -580); ctx.lineTo(-300, -210); ctx.moveTo(40, -710); ctx.lineTo(440, -220); ctx.moveTo(40, -710); ctx.lineTo(-140, -580); ctx.moveTo(200, -590); ctx.lineTo(300, -130); ctx.stroke();
  ctx.restore();
}

// night: ship lurching on a black sea, pulling away from a dark palm beach
const HZN = 1020;
function nightSea(lt) {
  P.bg(lt, { bands: NIGHT, sun: [250, 430, 70], sunCol: '#C9CBD6', horizon: HZN });
  ctx.fillStyle = 'rgba(200,205,220,0.5)'; for (let i = 0; i < 40; i++) ctx.fillRect(rnd(i) * W, rnd(i + 50) * 760 + 120, 3, 3);
  // dark beach far left with palms
  ctx.fillStyle = '#121626'; ctx.beginPath(); ctx.moveTo(-300, HZN + 30); ctx.quadraticCurveTo(160, HZN - 30, 420, HZN + 10); ctx.lineTo(420, HZN + 40); ctx.lineTo(-300, HZN + 60); ctx.closePath(); ctx.fill();
  for (const [x, s] of [[40, 0.42], [140, 0.34], [260, 0.3]]) P.palm(x, HZN + 10, s, lt, '#0E1220');
  P.sea(HZN, lt * 1.4, { cols: ['#1B2236', '#141A2A', '#0C101C'], amp: 18, gap: 170 });
  ctx.fillStyle = 'rgba(160,175,200,0.35)';
  for (let i = 0; i < 14; i++) { const x = ((rnd(i) * 1300 - lt * 200) % 1400 + 1400) % 1400 - 160, y = HZN + 50 + rnd(i + 3) * 520; ctx.fillRect(x, y, 60 + rnd(i + 5) * 80, 5); }
  // the ship lurching, sliding right/away
  const rot = 0.09 * Math.sin(lt * 2.2) + 0.03;
  indiaman(560 + lt * 50, 1230 + Math.sin(lt * 2.2 + 1) * 16, 1.05, lt, { rot });
  // foreground wave crest
  ctx.fillStyle = '#0A0D17'; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, 1380 + Math.sin(x * 0.006 + lt * 2.4) * 60);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(180,195,215,0.55)'; ctx.lineWidth = 8; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 20) { const y = 1380 + Math.sin(x * 0.006 + lt * 2.4) * 60; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
}

// blank ledger flipping in the wind, lantern-lit, on dark wood. Only soft grey lines, never letters.
function ledgerScene(lt) {
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? WOOD : WOOD_M; ctx.fillRect(-300, -100 + i * 230, W + 600, 222); }
  const gl = ctx.createRadialGradient(560, 820, 60, 560, 820, 900); gl.addColorStop(0, 'rgba(255,200,110,0.4)'); gl.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.translate(540, 860); ctx.rotate(-0.08);
  const pw = 380, ph = 560;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-pw - 10, -ph / 2 + 24, pw * 2 + 30, ph + 10);
  ctx.fillStyle = '#5A3A26'; ctx.fillRect(-pw - 18, -ph / 2 - 14, pw * 2 + 36, ph + 28);
  const page = (side, k, shade) => {
    // k = 1 flat on its side, 0 standing up at the spine, -1 flat on the other side
    const w = pw * k;
    ctx.fillStyle = P.mix('#F3E7CA', '#C9B48C', shade); ctx.beginPath();
    ctx.moveTo(0, -ph / 2); ctx.lineTo(w, -ph / 2 - 30 * (1 - Math.abs(k))); ctx.lineTo(w, ph / 2 - 30 * (1 - Math.abs(k))); ctx.lineTo(0, ph / 2); ctx.closePath(); ctx.fill();
    if (Math.abs(k) > 0.25) {
      ctx.fillStyle = 'rgba(110,100,90,0.28)';
      for (let r = 0; r < 12; r++) { const y = -ph / 2 + 70 + r * 38; const x0 = Math.min(0, w) + Math.abs(w) * 0.1, ww = Math.abs(w) * (0.55 + rnd(r + side * 9) * 0.25); ctx.fillRect(x0, y, ww, 5); }
    }
  };
  page(0, -1, 0.05); page(1, 1, 0);
  // pages flipping right -> left in the wind
  for (let i = 0; i < 5; i++) {
    const u = clamp((lt - 0.05 - i * 0.24) / 0.42); if (u <= 0 || u >= 1) continue;
    const k = Math.cos(eio(u) * Math.PI); page(2 + i, k, 0.1 + 0.25 * (1 - Math.abs(k)));
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-4, -ph / 2, 8, ph);
  ctx.restore();
  // quill lying across the corner
  ctx.save(); ctx.translate(880, 1240); ctx.rotate(-0.9 + Math.sin(lt * 5) * 0.02);
  ctx.fillStyle = '#EDE4CF'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -200, 10, -360); ctx.quadraticCurveTo(-40, -200, 0, 0); ctx.fill();
  ctx.strokeStyle = '#8A7C64'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(8, -340); ctx.stroke();
  ctx.restore();
  // wind streaks
  ctx.strokeStyle = 'rgba(240,230,210,0.25)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const x = ((rnd(i + 20) * 1400 + lt * 1100) % 1600) - 300, y = 300 + rnd(i + 30) * 1100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 140, y - 10); ctx.stroke(); }
}

// the young admiral from behind: dark doublet, wide white lace collar, broad black hat. feet at (x, y). height ~ 760*s
function admiral(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const sway = Math.sin(lt * 1.1) * 4;
  // boots + legs
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.roundRect(-70, -230, 56, 230, 14); ctx.roundRect(14, -230, 56, 230, 14); ctx.fill();
  ctx.fillStyle = '#3B2C22'; ctx.fillRect(-78, -240, 72, 40); ctx.fillRect(6, -240, 72, 40);
  ctx.fillStyle = ADM; ctx.beginPath(); ctx.moveTo(-84, -420); ctx.lineTo(84, -420); ctx.lineTo(76, -236); ctx.lineTo(-76, -236); ctx.closePath(); ctx.fill();
  // doublet (slim, tapered) with a skirted hem
  ctx.save(); ctx.translate(sway, 0);
  ctx.fillStyle = ADM; ctx.beginPath(); ctx.moveTo(-112, -660); ctx.quadraticCurveTo(-120, -520, -94, -420); ctx.lineTo(-100, -380); ctx.lineTo(100, -380); ctx.lineTo(94, -420); ctx.quadraticCurveTo(120, -520, 112, -660); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ADM_L; ctx.fillRect(-4, -650, 8, 260);
  ctx.fillStyle = HAT; ctx.fillRect(-100, -432, 200, 18);
  // arms: one hand on the rail ahead, one at the side
  ctx.fillStyle = ADM; ctx.beginPath(); ctx.moveTo(-112, -650); ctx.quadraticCurveTo(-170, -560, -150, -440); ctx.lineTo(-112, -440); ctx.quadraticCurveTo(-120, -540, -84, -620); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(112, -650); ctx.quadraticCurveTo(170, -580, 190, -490); ctx.lineTo(154, -478); ctx.quadraticCurveTo(130, -560, 84, -620); ctx.closePath(); ctx.fill();
  ctx.fillStyle = LACE; ctx.fillRect(-156, -448, 46, 16); ctx.fillRect(152, -496, 40, 16);
  // wide white lace collar over the shoulders (scalloped edge)
  ctx.fillStyle = LACE; ctx.beginPath(); ctx.moveTo(-60, -700); ctx.quadraticCurveTo(-140, -690, -150, -640);
  for (let i = 0; i <= 10; i++) { const xx = lerp(-150, 150, i / 10), yy = -596 + Math.sin((i / 10) * Math.PI) * 26; ctx.quadraticCurveTo(xx - 15, yy + 18, xx, yy); }
  ctx.quadraticCurveTo(140, -690, 60, -700); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(160,150,130,0.35)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(lerp(-120, 120, i / 8), -620 + Math.sin((i / 8) * Math.PI) * 22, 6, 0, TAU); ctx.fill(); }
  // head (back of the head: dark hair to the collar), no face
  ctx.fillStyle = '#2B2018'; ctx.beginPath(); ctx.ellipse(0, -748, 54, 66, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-56, -760); ctx.quadraticCurveTo(-70, -700, -50 + Math.sin(lt * 2) * 6, -682); ctx.lineTo(50 + Math.sin(lt * 2 + 1) * 6, -682); ctx.quadraticCurveTo(70, -700, 56, -760); ctx.closePath(); ctx.fill();
  // broad black hat
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.ellipse(0, -790, 150, 30, -0.06, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-62, -800); ctx.quadraticCurveTo(-66, -880, 0, -884); ctx.quadraticCurveTo(66, -880, 62, -800); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2E2E3A'; ctx.fillRect(-62, -818, 124, 14);
  ctx.restore();
  ctx.restore();
}

// faded green Ceylon island shape (a teardrop with soft hills), anchored on its south tip (x, y bottom)
function ceylonPath(x, y, s) {
  const p = new Path2D();
  p.moveTo(x, y - 0 * s);
  p.bezierCurveTo(x - 120 * s, y - 10 * s, x - 170 * s, y - 120 * s, x - 150 * s, y - 230 * s);
  p.bezierCurveTo(x - 130 * s, y - 330 * s, x - 70 * s, y - 400 * s, x - 30 * s, y - 440 * s);
  p.bezierCurveTo(x + 10 * s, y - 420 * s, x + 50 * s, y - 360 * s, x + 90 * s, y - 300 * s);
  p.bezierCurveTo(x + 150 * s, y - 210 * s, x + 150 * s, y - 80 * s, x + 90 * s, y - 30 * s);
  p.bezierCurveTo(x + 60 * s, y - 5 * s, x + 30 * s, y, x, y);
  return p;
}
function ceylon(x, y, s, a = 1, o = {}) {
  ctx.save(); ctx.globalAlpha *= a;
  const p = ceylonPath(x, y, s);
  ctx.fillStyle = o.col || CEY; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = o.dk || CEY_DK;
  ctx.beginPath(); ctx.moveTo(x - 200 * s, y - 120 * s); ctx.quadraticCurveTo(x - 20 * s, y - 320 * s, x + 200 * s, y - 120 * s); ctx.lineTo(x + 200 * s, y + 50); ctx.lineTo(x - 200 * s, y + 50); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// line 2 poster: saffron sea, the admiral from behind on the deck, faded green Ceylon on the horizon
const HZS = 960;
function deckPoster(lt) {
  P.bg(lt, { bands: SAFF, sun: [560, 560, 140], sunCol: '#FBE7B0', horizon: HZS });
  P.sea(HZS, lt, { cols: ['#3E9A98', TEAL_C, TEAL_D], amp: 8, gap: 120 });
  ctx.fillStyle = 'rgba(246,236,210,0.5)'; for (let i = 0; i < 10; i++) ctx.fillRect(((rnd(i) * 1200 + lt * 20) % 1300) - 100, HZS + 30 + rnd(i + 4) * 300, 70, 5);
  // faded Ceylon on the horizon, a soft haze band in front of it
  ceylon(360, HZS + 14, 0.7, 0.55 + 0.05 * Math.sin(lt));
  ctx.fillStyle = 'rgba(248,222,154,0.28)'; ctx.fillRect(-300, HZS - 40, W + 600, 50);
  // foreground: mast + rigging at left, a corner of cream sail at top right
  ctx.fillStyle = HULL_DK; ctx.fillRect(40, -300, 56, H + 600);
  ctx.strokeStyle = 'rgba(46,28,21,0.85)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(96, 200); ctx.lineTo(190, 1250); ctx.stroke();
  ctx.fillStyle = SAIL; ctx.beginPath(); ctx.moveTo(700, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, 260); ctx.quadraticCurveTo(940, 300 + Math.sin(lt * 1.4) * 14, 820, 180); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,80,40,0.18)'; ctx.fillRect(700, 150, 500, 10);
  // deck rail + planks
  ctx.fillStyle = HULL; ctx.beginPath(); ctx.moveTo(-300, 1240); ctx.lineTo(W + 300, 1200); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6A4632'; ctx.beginPath(); ctx.moveTo(-300, 1220); ctx.lineTo(W + 300, 1180); ctx.lineTo(W + 300, 1212); ctx.lineTo(-300, 1252); ctx.closePath(); ctx.fill();
  ctx.fillStyle = HULL_DK; for (let i = 0; i < 9; i++) { const x = -40 + i * 140; ctx.fillRect(x, 1236 - i * 4, 22, 120); }
  ctx.fillStyle = '#7A5238'; ctx.fillRect(-300, 1360, W + 600, H);
  ctx.fillStyle = 'rgba(40,24,16,0.4)'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1400 + i * 70, W + 600, 6);
  admiral(720, 1640, 1.18, lt);
}

// kattumaram: a flat log raft with a small slanted sail and a tiny fisher silhouette
function kattu(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.5 + x) * 3); ctx.scale(s, s);
  ctx.fillStyle = '#4A3424'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(80, -10); ctx.lineTo(-74, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F3E3C0'; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(10, -100); ctx.lineTo(58, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3A2A1E'; ctx.fillRect(-46, -44, 12, 32); ctx.beginPath(); ctx.arc(-40, -52, 8, 0, TAU); ctx.fill();
  ctx.restore();
}
// faceless Nayak king: white with gold, tall gold-band headdress. y = feet. arm 0..1 gesture (raises toward screen-left)
function king(x, y, s, arm) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#F3EEE2'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-40, -170); ctx.lineTo(40, -170); ctx.lineTo(50, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-44, -170); ctx.lineTo(-40, -290); ctx.quadraticCurveTo(0, -306, 40, -290); ctx.lineTo(44, -170); ctx.closePath(); ctx.fill();
  ctx.fillStyle = KING_GOLD; ctx.fillRect(-46, -182, 92, 16); ctx.fillRect(-46, -40, 96, 12);
  ctx.strokeStyle = KING_GOLD; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-36, -284); ctx.lineTo(36, -190); ctx.stroke();
  ctx.strokeStyle = '#F3EEE2'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, -280); ctx.lineTo(54, -180); ctx.stroke();
  const ax = lerp(-56, -170, arm), ay = lerp(-180, -330, arm);
  ctx.beginPath(); ctx.moveTo(-38, -280); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.fillStyle = KING_GOLD; ctx.beginPath(); ctx.arc(ax, ay, 9, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A3A28'; ctx.beginPath(); ctx.arc(0, -330, 34, 0, TAU); ctx.fill();
  // tall headdress with gold bands
  ctx.fillStyle = '#F3EEE2'; ctx.beginPath(); ctx.moveTo(-34, -344); ctx.lineTo(-24, -440); ctx.quadraticCurveTo(0, -456, 24, -440); ctx.lineTo(34, -344); ctx.closePath(); ctx.fill();
  ctx.fillStyle = KING_GOLD; for (const yy of [-356, -390, -424]) ctx.fillRect(-34 + (-344 - yy) * 0.1, yy, 68 - (-344 - yy) * 0.2, 10);
  ctx.restore();
}
// maroon canopy on four gold poles over a low cream dais. (x, y) = ground centre
function canopy(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#EFDDB6'; ctx.fillRect(-190, -30, 380, 30); ctx.fillStyle = '#C9A877'; ctx.fillRect(-190, -6, 380, 6);
  ctx.fillStyle = KING_GOLD; for (const px of [-170, 160]) ctx.fillRect(px, -520, 12, 490);
  ctx.fillStyle = MAROON; ctx.beginPath(); ctx.moveTo(-220, -520); ctx.quadraticCurveTo(0, -620, 220, -520); ctx.lineTo(220, -470);
  for (let i = 0; i <= 8; i++) { const xx = lerp(220, -220, i / 8); ctx.quadraticCurveTo(xx + 27, -430 + Math.sin(lt * 2 + i) * 3, xx, -470); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = MAROON_DK; ctx.fillRect(-220, -486, 440, 10);
  ctx.fillStyle = KING_GOLD; ctx.beginPath(); ctx.arc(0, -580, 12, 0, TAU); ctx.fill();
  ctx.restore();
}
// Fort Dansborg as flat planes: low sloping bastion wall, then a plain two-storey block, then the upper storey. p0..p2 = slide 0..1
function fortPlanes(x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const up = (k, h) => (1 - k) * (h + 40);
  // upper storey (back plane)
  if (p[2] > 0) {
    ctx.save(); ctx.translate(0, up(p[2], 420));
    ctx.fillStyle = FORT; ctx.fillRect(-150, -430, 300, 160);
    ctx.fillStyle = FORT_DK; ctx.fillRect(110, -430, 40, 160); ctx.fillRect(-160, -444, 320, 16);
    ctx.fillStyle = FORT_WIN; for (let i = 0; i < 4; i++) ctx.fillRect(-120 + i * 62, -380, 30, 34);
    ctx.restore();
  }
  // main two-storey block
  if (p[1] > 0) {
    ctx.save(); ctx.translate(0, up(p[1], 290));
    ctx.fillStyle = FORT; ctx.fillRect(-260, -290, 520, 290);
    ctx.fillStyle = FORT_DK; ctx.fillRect(200, -290, 60, 290); ctx.fillRect(-270, -304, 540, 18); ctx.fillRect(-260, -150, 520, 10);
    ctx.fillStyle = FORT_WIN; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) ctx.fillRect(-224 + i * 72, -250 + r * 130, 32, 36);
    ctx.fillRect(-36, -90, 72, 90);
    ctx.restore();
  }
  // low sloping bastion wall (front plane)
  if (p[0] > 0) {
    ctx.save(); ctx.translate(0, up(p[0], 130));
    ctx.fillStyle = FORT_DK; ctx.beginPath(); ctx.moveTo(-420, 0); ctx.lineTo(-380, -120); ctx.lineTo(-120, -120); ctx.lineTo(-100, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = FORT; ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(120, -120); ctx.lineTo(380, -120); ctx.lineTo(430, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-120, -120); ctx.lineTo(-60, -120); ctx.lineTo(-60, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = FORT_DK; ctx.fillRect(380, -120, 6, 120);
    ctx.restore();
  }
  ctx.restore();
}
// line 3 beach: saffron Tranquebar, calm teal sea + kattumarams, king under canopy far right, the fort slides up at left
const HZB = 900, SAND_Y = 1120;
function beachPoster(lt, fp, arm) {
  P.bg(lt, { bands: SAFF, sun: [780, 520, 170], sunCol: '#FBE7B0', horizon: HZB });
  P.sea(HZB, lt, { cols: ['#3E9A98', TEAL_C, TEAL_D], amp: 6, gap: 80 });
  kattu(160 + lt * 12, HZB + 60, 0.8, lt); kattu(720 - lt * 8, HZB + 110, 1.0, lt + 1); kattu(940, HZB + 40, 0.6, lt + 2);
  ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, SAND_Y); ctx.quadraticCurveTo(540, SAND_Y - 50, W + 300, SAND_Y + 10); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  P.foam(SAND_Y - 14, lt);
  ctx.fillStyle = G.sandDk; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 5) * W, SAND_Y + 60 + rnd(i + 9) * 300, 60, 6);
  // fort on the beach (left), the admiral small in profile watching
  fortPlanes(400, SAND_Y + 130, 0.85, fp);
  admiral(640, SAND_Y + 250, 0.3, lt, { flip: true });
  // canopy + king far right
  canopy(880, SAND_Y + 230, 0.62, lt);
  king(880, SAND_Y + 212, 0.62, arm);
  P.palm(1060, SAND_Y + 380, 1.0, lt, G.palmDk); P.palm(-120, SAND_Y + 460, 0.9, lt + 1, G.palmDk);
}

// Ceylon close-up for the FAILED beat: island on a faded saffron sea; cracks draw across, it greys and the pieces drift apart
function ceylonFail(lt, tc) {
  P.bg(lt, { bands: ['#EFD9A4', '#E8C584', '#DDAE70'], sun: null, horizon: 1100 });
  P.sea(1100, lt, { cols: ['#7DA9A2', '#6A9590', '#56827E'], amp: 6, gap: 120 });
  const k = clamp((lt - tc) / 0.6), g = eo(k);
  const pieces = [[-1, -0.6], [1, -0.2], [-0.3, 1]];
  const p0 = ceylonPath(540, 1180, 1.7);
  pieces.forEach(([dx, dy], i) => {
    ctx.save();
    ctx.translate(dx * 50 * g, dy * 40 * g + 30 * g); ctx.rotate(dx * 0.05 * g);
    // wedge clip for this piece
    ctx.beginPath(); ctx.moveTo(540, 900);
    const a0 = -Math.PI / 2 + (i * TAU) / 3 + 0.4, a1 = a0 + TAU / 3;
    for (let j = 0; j <= 8; j++) { const a = lerp(a0, a1, j / 8); ctx.lineTo(540 + Math.cos(a) * 900, 900 + Math.sin(a) * 900); }
    ctx.closePath(); ctx.clip();
    ceylon(540, 1180, 1.7, 1 - 0.45 * g, { col: P.mix(CEY, '#9C9A86', g), dk: P.mix(CEY_DK, '#7E7C6C', g) });
    ctx.restore();
  });
  // crack lines drawing in
  if (lt > tc) {
    const d = eo(clamp((lt - tc) / 0.25));
    ctx.save(); ctx.clip(p0); ctx.strokeStyle = '#3A2E22'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 3 + 0.4; ctx.beginPath(); ctx.moveTo(540, 900);
      for (let j = 1; j <= 6; j++) { const r = (j / 6) * 900 * d; ctx.lineTo(540 + Math.cos(a) * r + (j % 2 ? 22 : -22), 900 + Math.sin(a) * r); }
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function buildA(add, cue) {
  const t = {
    first: Wd('first', 0), taken: Wd('taken', 0), den: Wd('denmark', 0), stop: Wd('stop', 1), fif: Wd('fifteen', 1),
    y1620: Wd('1620', 2), ceylon: Wd('ceylon', 2), failed: Wd('failed', 3), a: Wd('a', 3), king: Wd('king', 3), let: Wd('let', 3),
    build: Wd('build', 3), fort: Wd('fort', 3), here: Wd('here', 3),
  };
  const a2 = t.first - 0.05, a3 = t.taken + 0.1, a4 = L(1) - 0.35, a5 = t.stop - 0.1, a6 = L(2) + 0.4, a7 = L(3) - 0.15;

  // A1 · 0.0 HOOK: the ship's hold, lantern swinging hard, two flames bending, a wave smashes on the porthole
  add({ id: 'a1-hold', at: 0, cam: [600, 700], zoom: 0.06, note: 'extreme close in a dark ship\'s hold: an iron lantern swinging hard as the hull lurches, its TWO small flames bending sideways, a big cold slate wave crashes over the brass porthole, spray flies at camera, crimson-orange burst + flash + shake at 0.05', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 34, 0.55);
    ctx.save(); ctx.translate(sx, sy);
    holdScene(lt);
    P.burst(760, 560, lt, HIT, { col: HOT, r: 560, n: 16 });
    spray(760, 560, lt, HIT);
    ctx.restore();
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.3)), '#F2A35A');
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.8, dur: 1.4 }); cue(0.08, 'whoosh', { gain: 0.5 });

  // A2 · the East Indiaman lurching on a black sea, pulling away from a dark palm beach
  add({ id: 'a2-night-ship', at: a2, cam: [600, 1000], zoom: 0.05, note: 'night: the tall deep-brown East Indiaman (cream sails, no flag) lurching on a black sea, sliding away from a dark palm beach at far left, moon, whitecaps, black wave crest in front', draw: (lt) => {
    nightSea(lt + 1);
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 });

  // A3 · blank ledger pages flipping in the wind; DENMARK?
  add({ id: 'a3-ledger', at: a3, cam: [540, 860], zoom: 0.05, note: 'lantern-lit dark wood: a blank cream ledger (soft grey lines only, no letters) with its pages flipping in the wind, a quill, wind streaks; DENMARK? tag', draw: (lt) => {
    ledgerScene(lt);
    P.tag('DENMARK?', 540, 330, lt, t.den - a3, { size: 92, bg: SLATE, rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3 + 0.05, 'zip', { gain: 0.35 }); cue(t.den, 'thud', { gain: 0.7 });

  // A4 · mini series card over the dimmed night sea
  add({ id: 'a4-mini', at: a4, cam: [540, 900], zoom: 0.03, note: 'line 1 micro-context: drawMini series card (Mayiladuthurai 15 / 38) over the dimmed night sea with the ship', draw: (lt, d) => {
    nightSea(lt + 3);
    P.flash(0.5, '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 15, lt: lt + 0.05, d: d + 0.05, w: 640, h: 800, y: 800 });
    P.grain(); P.border();
  } });
  cue(a4 + 0.05, 'sparkle', { gain: 0.5 });

  // A5 · map zoom to district 15 + STOP 15 / 38 ticket
  add({ id: 'a5-zoom', at: a5, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Mayiladuthurai (ep 15); STOP 15 / 38 rail ticket pops + punches at bottom right', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 15, lt, d });
    ctx.save(); ctx.translate(800, 1330); P.ticket(0, 0, lt, t.fif - a5, 15); ctx.restore();
  } });
  cue(a5, 'whoosh', { gain: 0.5 }); cue(t.fif + 0.3, 'tock', { gain: 0.7 });

  // A6 · 1620 saffron poster: the young admiral from behind on deck, faded green Ceylon on the horizon
  add({ id: 'a6-admiral', at: a6, cam: [380, 900], zoom: 0.035, note: '1620 saffron travel poster: the young faceless admiral (dark doublet, wide white lace collar, broad black hat) from behind at the rail of a brown ship\'s deck, mast + rigging + a cream sail corner, looking out at a faded green Ceylon island on the teal horizon; 1620 + CEYLON tags', draw: (lt) => {
    const k = eo(clamp(lt / 0.6));
    ctx.save(); ctx.translate(0, (1 - k) * 60); deckPoster(lt); ctx.restore();
    P.tag('1620', 540, 250, lt, Math.max(0.05, t.y1620 - a6), { size: 150, bg: G.crimsonDk, rot: -0.04 });
    P.tag('CEYLON', 360, 590, lt, t.ceylon - a6, { size: 64, bg: CEY_DK, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.5 }); cue(a6 + 0.05, 'thud', { gain: 0.5 }); cue(t.ceylon, 'pop', { gain: 0.6 });

  // A7 · Ceylon cracks (FAILED) -> saffron brush wipe -> Tranquebar beach, king under canopy gestures, fort slides up
  const wipeAt = t.a - 0.2 - a7, cr = t.failed - a7;
  add({ id: 'a7-tranquebar', at: a7, cam: [540, 1000], zoom: 0.03, note: 'close on the faded green Ceylon island: cracks draw across it, it greys and splits (FAILED), a saffron brush wipe reveals the warm saffron Tranquebar beach: calm teal sea with kattumarams, the faceless Nayak king (white + gold, tall gold-band headdress) far right under a maroon canopy raises an arm, the small dark admiral in profile, and the plain ochre-cream fort slides up in flat planes on the sand (bastion wall, two-storey block, upper storey); TRANQUEBAR + A FORT tags', draw: (lt) => {
    const wp = (lt - wipeAt) / 0.55;
    if (wp < 0.82) {
      const [sx, sy] = P.shk(lt, cr, 16, 0.35);
      ctx.save(); ctx.translate(sx, sy); ceylonFail(lt, cr); ctx.restore();
      P.tag('FAILED', 540, 360, lt, cr, { size: 120, bg: G.crimsonDk, rot: -0.06 });
    }
    if (wp >= 0.78) {
      const bt = lt - wipeAt;
      const fp = [inn(lt, t.build - a7 - 0.1, 0.5), inn(lt, t.build - a7 + 0.25, 0.55), inn(lt, t.fort - a7, 0.55)];
      const arm = eio(clamp((lt - (t.let - a7 - 0.2)) / 0.5));
      beachPoster(bt, fp, arm);
      P.tag('TRANQUEBAR', 540, 250, lt, wipeAt + 0.45, { size: 84, bg: MAROON, rot: -0.03 });
      P.tag('A FORT', 400, 690, lt, t.fort - a7 + 0.15, { size: 64, bg: FORT_DK, fg: G.ink, rot: 0.04 });
    }
    P.brushWipe(wp, SAFF[1]);
    P.grain(); P.border();
  } });
  cue(t.failed, 'thud', { gain: 0.9 }); cue(a7 + wipeAt, 'whoosh', { gain: 0.6 });
  cue(t.build - 0.1, 'slide', { gain: 0.5 }); cue(t.fort, 'thud', { gain: 0.5 });
}
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));
