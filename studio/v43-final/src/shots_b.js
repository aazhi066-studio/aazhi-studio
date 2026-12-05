// Part B: lines 3-5 (L(3) .. L(6)).
// b1 warm gold day: the red-ochre/cream Pudukkottai palace across a sunlit courtyard, palmyras sway, slow pan (1886 title).
// b2 the courtyard pavilion: a big empty stepped dais under a scalloped canopy, a too-big plain seat; the small faceless boy
//    (cream coat, emerald turban, gold sash) stands alone (AGE 11); a plain gold crown-band lowers slowly and glows (CROWNED).
// b3 same dais, the camera cranes up; the boy grows into the slim adult Raja in a cross-dissolve, same pose (MARTANDA TONDAIMAN).
// b4 evening Melbourne: one-point blue-grey Victorian street, iron-lace verandas, gas lamps light one by one far->near,
//    a tram crosses far back (1915 title, MELBOURNE tag).
// b5 close-up: two gloved hands, rose sleeve / cream sleeve; the plain gold ring slides onto a finger, soft gold burst (MARRIED).
// b6 same lamp-lit street: the Raja and Molly walk away side by side from behind, rose petals drift (MOLLY FINK title).
// b7 grey colonial office: long dark table in perspective, 3 faceless officials at the far end; a cream card with a blank oval
//    slides up the table and is pushed back (NOT ACCEPTED, NO QUEEN).
// b8 misty green Nilgiri slopes with tea rows, a pale cottage behind a white picket gate; the gate swings shut and a blank cream
//    board drops across it (NO HOUSE, OOTY).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const COAT = '#F1E9DA', TURBAN = '#1F5E4E', TURBAN_DK = '#174739', SASH = '#D9A94A', SKIN = '#6B4A3A';
const ROSE = '#E7B7B0', ROSE_DK = '#C9918A', HAT = '#F3E6CF', HAIR = '#5A3E2E';
const FROCK = '#3C4A5E', FROCK_DK = '#2C3747';
const OCHRE = '#B5563A', OCHRE_DK = '#8E3F2A', PCREAM = '#EFE2C6', EARTH = '#C8754A';
const GOLDDAY = ['#F8E3A6', '#F4CF7E', '#EDB864', '#E6A55A'];
const EVE = ['#4F5F78', '#66768E', '#8492A6', '#B3A9AE'];
const GREYOFF = ['#8C969D', '#9AA3A9', '#A9B0B4'];
const MIST = ['#D3DDD8', '#C2D2CA', '#B0C5B9', '#A6BEB0'];
const RING = '#E2B54A', RING_HI = '#FBE6A0';

// ---------- local shapes ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// The Raja / the boy: faceless, cream long coat (sherwani), thin gold sash, emerald turban. y = feet, height ~ 390*s.
function raja(x, y, s, o = {}) {
  const col = o.suit ? '#3A3A44' : COAT;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  P.person(0, 0, 1, { col, sash: o.suit ? null : SASH, pose: o.pose || 'stand', t: o.t || 0 });
  // long coat skirt to the knees
  const sw = o.pose === 'march' ? Math.sin((o.t || 0) * 8) * 5 : 0;
  poly([[-46, -152], [46, -152], [56 + sw, -62], [-56 + sw, -62]], col);
  if (!o.suit) { ctx.strokeStyle = SASH; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-34, -266); ctx.lineTo(40, -160); ctx.stroke(); }
  // faceless head + emerald turban
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -318, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = TURBAN; ctx.beginPath(); ctx.ellipse(0, -344, 44, 26, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -364, 36, 20, -0.15, 0, TAU); ctx.fill();
  ctx.strokeStyle = TURBAN_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-38, -340); ctx.quadraticCurveTo(0, -366, 38, -352); ctx.stroke();
  ctx.restore();
}
// Molly: faceless, slim, pale rose 1910s long dress, wide-brimmed cream hat; seen from behind. y = feet.
function molly(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const sw = o.walk ? Math.sin(lt * 8) * 8 : Math.sin(lt * 1.5) * 3;
  // dress: fitted bodice, long flared skirt to the ground
  ctx.beginPath(); ctx.moveTo(-34, -268); ctx.quadraticCurveTo(0, -282, 34, -268); ctx.lineTo(26, -196);
  ctx.quadraticCurveTo(52, -100, 66 + sw, 0); ctx.lineTo(-66 + sw, 0); ctx.quadraticCurveTo(-52, -100, -26, -196); ctx.closePath();
  ctx.fillStyle = ROSE; ctx.fill();
  ctx.fillStyle = ROSE_DK; ctx.fillRect(-27, -204, 54, 10);
  ctx.strokeStyle = ROSE_DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -190); ctx.quadraticCurveTo(-14 + sw * 0.5, -90, -22 + sw, -4); ctx.stroke();
  // arms
  ctx.strokeStyle = ROSE; ctx.lineCap = 'round'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(-32, -258); ctx.lineTo(-44 - sw * 0.6, -170); ctx.stroke();
  if (!o.noRightArm) { ctx.beginPath(); ctx.moveTo(32, -258); ctx.lineTo(44 + sw * 0.6, -170); ctx.stroke(); }
  // head (hair from behind, low bun) + hat
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -310, 30, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -290, 18, 0, TAU); ctx.fill();
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.ellipse(0, -330, 80, 17, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -348, 36, 24, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-36, -348, 72, 16);
  ctx.fillStyle = ROSE_DK; ctx.fillRect(-36, -342, 72, 8);
  ctx.restore();
}
// palmyra palm: straight dark trunk, round fan-leaf crown
function palmyra(x, y, s, lt, col = '#2F3A26') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(lt * 1.1 + x * 0.01) * 0.04;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-7, -460); ctx.lineTo(7, -460); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -465); ctx.rotate(sw);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * 1.08 + (i / 12) * Math.PI * 0.84 + Math.sin(lt * 1.4 + i) * 0.04, r = 70 + (i % 3) * 14;
    ctx.save(); ctx.rotate(a); ctx.translate(r, 0);
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, k * 14 - 6); ctx.lineTo(74, k * 14 + 2); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 22, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.rotate(a); ctx.fillRect(0, -3, r, 6); ctx.restore();
  }
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(0.4 + i * 0.75); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(80, -12); ctx.lineTo(84, 10); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.restore();
}
// Pudukkottai palace facade: red-ochre with cream arches, cornices, small balustrade, raised central block. y = base.
function palace(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = OCHRE; ctx.fillRect(-470, -420, 940, 420);
  ctx.fillStyle = OCHRE; ctx.fillRect(-170, -580, 340, 170);
  ctx.fillStyle = PCREAM;
  ctx.fillRect(-490, -430, 980, 22); ctx.fillRect(-490, -214, 980, 16); ctx.fillRect(-190, -590, 380, 18);
  for (let i = -470; i < 470; i += 34) ctx.fillRect(i, -458, 14, 28);
  for (let i = -170; i < 170; i += 34) ctx.fillRect(i, -616, 14, 28);
  ctx.beginPath(); ctx.ellipse(0, -620, 60, 36, 0, Math.PI, 0); ctx.fill();
  // ground-floor arches (deep shadow inside, cream frame)
  for (let i = 0; i < 9; i++) {
    const ax = -420 + i * 105;
    ctx.fillStyle = PCREAM; ctx.fillRect(ax - 4, -180, 78, 180); ctx.beginPath(); ctx.arc(ax + 35, -180, 39, Math.PI, 0); ctx.fill();
    ctx.fillStyle = OCHRE_DK; ctx.fillRect(ax + 6, -174, 58, 174); ctx.beginPath(); ctx.arc(ax + 35, -174, 29, Math.PI, 0); ctx.fill();
  }
  // upper windows
  for (let i = 0; i < 9; i++) {
    const ax = -410 + i * 105;
    ctx.fillStyle = PCREAM; ctx.fillRect(ax, -370, 50, 110); ctx.beginPath(); ctx.arc(ax + 25, -370, 25, Math.PI, 0); ctx.fill();
    ctx.fillStyle = OCHRE_DK; ctx.fillRect(ax + 8, -364, 34, 98); ctx.beginPath(); ctx.arc(ax + 25, -364, 17, Math.PI, 0); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const ax = -120 + i * 90;
    ctx.fillStyle = PCREAM; ctx.fillRect(ax, -540, 60, 100); ctx.beginPath(); ctx.arc(ax + 30, -540, 30, Math.PI, 0); ctx.fill();
    ctx.fillStyle = OCHRE_DK; ctx.fillRect(ax + 9, -532, 42, 92); ctx.beginPath(); ctx.arc(ax + 30, -532, 21, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}
// plain gold crown-band: a smooth band with low rounded points, no gems, no emblem
function crownBand(x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.fillStyle = '#C8932E'; ctx.beginPath(); ctx.ellipse(0, 18, 80, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = RING; ctx.beginPath(); ctx.moveTo(-80, 18);
  for (let i = 0; i <= 6; i++) { const px = -80 + i * (160 / 6); ctx.lineTo(px, i % 2 ? -14 : -40); }
  ctx.lineTo(80, 18); ctx.ellipse(0, 18, 80, 16, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.fillStyle = RING_HI; ctx.fillRect(-70, 2, 140, 6);
  ctx.restore();
}
// stepped dais under a scalloped canopy with a too-big plain seat. y = floor line at front step.
function dais(lt) {
  // canopy posts
  ctx.fillStyle = '#C8932E'; for (const px of [150, 930]) ctx.fillRect(px - 14, 420, 28, 820);
  // canopy cloth (gentle ripple)
  ctx.fillStyle = '#6E2A1E'; ctx.fillRect(110, 380, 860, 70);
  ctx.beginPath(); ctx.moveTo(110, 450);
  for (let i = 0; i <= 12; i++) { const x0 = 110 + i * (860 / 12); ctx.quadraticCurveTo(x0 - 36, 510 + Math.sin(lt * 2 + i) * 5, x0, 450); }
  ctx.lineTo(970, 450); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SASH; ctx.fillRect(110, 372, 860, 14); ctx.fillRect(110, 440, 860, 8);
  // big plain seat (empty, too big)
  ctx.fillStyle = OCHRE_DK; ctx.beginPath(); ctx.roundRect(370, 700, 340, 330, [60, 60, 8, 8]); ctx.fill();
  ctx.fillStyle = '#9B4A33'; ctx.fillRect(340, 930, 400, 90);
  ctx.fillStyle = PCREAM; ctx.fillRect(340, 922, 400, 12);
  // stepped dais
  const steps = [[260, 1020, 560, 70], [200, 1090, 680, 70], [140, 1160, 800, 80]];
  steps.forEach(([x, y, w, h], i) => { ctx.fillStyle = i % 2 ? '#E7D6B4' : PCREAM; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(120,70,40,0.25)'; ctx.fillRect(x, y + h - 10, w, 10); });
}
// Melbourne street in one-point perspective. off = forward travel; lit(i) 0..1 lamp state.
const VP = [540, 880], GY = 420, FX = 660;
function proj(sx, sy, z) { return [VP[0] + sx / z, VP[1] + sy / z]; }
function street(lt, off, lit) {
  P.bg(lt, { bands: EVE, sun: [540, 800, 60], sunCol: '#E8D9C4', horizon: 900 });
  // far city blocks at the vanishing point
  ctx.fillStyle = '#56637A'; for (let i = 0; i < 9; i++) { const bx = 372 + i * 38, bh = 50 + rnd(i + 3) * 70; ctx.fillRect(bx, 892 - bh, 34, bh); }
  const near = 0.45, far = 40;
  // road + footpaths
  poly([proj(-430, GY, near), proj(430, GY, near), proj(430, GY, far), proj(-430, GY, far)], '#4A4F5C');
  poly([proj(-430, GY, near), proj(-FX, GY, near), proj(-FX, GY, far), proj(-430, GY, far)], '#7E7F86');
  poly([proj(430, GY, near), proj(FX, GY, near), proj(FX, GY, far), proj(430, GY, far)], '#7E7F86');
  ctx.strokeStyle = '#8D93A0'; ctx.lineWidth = 4;
  for (const rx of [-120, -40, 40, 120]) { const a = proj(rx, GY, near), b = proj(rx, GY, far); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  // tram crossing far back
  const tk = ((lt * 0.09 + 0.15) % 1.2) - 0.1, tz = 7;
  const [px, py] = proj(lerp(-700, 700, tk), GY, tz), ts = 1 / tz * 6;
  ctx.fillStyle = '#E9DFC7'; ctx.fillRect(px - 30 * ts / 0.86, py - 40 * ts, 60 * ts / 0.86, 32 * ts); ctx.fillStyle = '#6E3A33'; ctx.fillRect(px - 30 * ts / 0.86, py - 14 * ts, 60 * ts / 0.86, 10 * ts);
  ctx.fillStyle = '#F6D58A'; for (let i = 0; i < 4; i++) ctx.fillRect(px + (-24 + i * 13) * ts, py - 36 * ts, 8 * ts, 10 * ts);
  ctx.strokeStyle = '#2E2F38'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py - 40 * ts); ctx.lineTo(px + 10 * ts, py - 60 * ts); ctx.stroke();
  const glowWin = lit(99) > 0.5;
  const zs = []; for (let i = 0; i < 14; i++) zs.push(Math.max(0.25, 0.6 + i * 0.7 - off));
  const cols = ['#6A7890', '#5C6A82', '#76839A', '#647289'];
  for (const side of [-1, 1]) {
    for (let i = zs.length - 2; i >= 0; i--) {
      const za = zs[i], zb = zs[i + 1], fx = side * FX, roof = -760 - rnd(i * 3 + (side > 0 ? 7 : 1)) * 420;
      poly([proj(fx, GY, za), proj(fx, roof, za), proj(fx, roof, zb), proj(fx, GY, zb)], cols[(i + (side > 0 ? 1 : 0)) % 4]);
      poly([proj(fx, roof, za), proj(fx, roof - 40, za), proj(fx, roof - 40, zb), proj(fx, roof, zb)], '#48546A');
      for (const [y0, y1] of [[-600, -460], [-360, -220]]) for (let k = 0; k < 2; k++) {
        const z0 = lerp(za, zb, 0.18 + k * 0.45), z1 = lerp(za, zb, 0.36 + k * 0.45);
        poly([proj(fx, y0, z0), proj(fx, y0, z1), proj(fx, y1, z1), proj(fx, y1, z0)], glowWin && (i + k + (side > 0)) % 3 === 0 ? '#E9C77E' : '#3E4A5E');
      }
      // shop door / window glow at street level
      const z0 = lerp(za, zb, 0.25), z1 = lerp(za, zb, 0.6);
      poly([proj(fx, GY, z0), proj(fx, GY, z1), proj(fx, 150, z1), proj(fx, 150, z0)], glowWin ? '#C9A46A' : '#2E3646');
      // veranda: roof slab, lace frieze, posts
      const vx = side * 450, vr = -60, vl = 30;
      poly([proj(fx, vr - 50, za), proj(vx, vr, za), proj(vx, vr, zb), proj(fx, vr - 50, zb)], '#3B4456');
      const lw = Math.max(1.5, 4 / za); ctx.strokeStyle = '#D8DCE2'; ctx.lineWidth = lw;
      const a0 = proj(vx, vr, za), a1 = proj(vx, vr, zb), b0 = proj(vx, vl, za), b1 = proj(vx, vl, zb), p0 = proj(vx, GY, za);
      ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(p0[0], p0[1]); ctx.stroke();
      for (let k = 0; k < 5; k++) { const zz = lerp(za, zb, (k + 0.5) / 5), c = proj(vx, (vr + vl) / 2, zz); ctx.beginPath(); ctx.arc(c[0], c[1], 30 / zz, 0, TAU); ctx.stroke(); }
    }
  }
  // gas lamps along both kerbs
  for (let i = 8; i >= 0; i--) {
    const z = 0.8 + i * 1.0 - off; if (z < 0.3) continue;
    for (const side of [-1, 1]) {
      const b = proj(side * 400, GY, z), t = proj(side * 400, -200, z), k = lit(i), w = Math.max(2, 12 / z);
      ctx.strokeStyle = '#23262E'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); ctx.stroke();
      ctx.fillStyle = '#23262E'; ctx.fillRect(t[0] - 26 / z, t[1] - 64 / z, 52 / z, 64 / z);
      ctx.beginPath(); ctx.moveTo(t[0] - 32 / z, t[1] - 64 / z); ctx.lineTo(t[0], t[1] - 90 / z); ctx.lineTo(t[0] + 32 / z, t[1] - 64 / z); ctx.fill();
      if (k > 0) {
        glow(t[0], t[1] - 32 / z, 240 / z, 'rgba(255,214,130,0.7)', k);
        ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#FFE3A0'; ctx.fillRect(t[0] - 19 / z, t[1] - 57 / z, 38 / z, 50 / z); ctx.restore();
      }
    }
  }
}
// gloved hand seen from above, fingers pointing +x; y centre; ring finger index 2 (from top). sleeve colour.
function hand(x, y, s, glove, sleeve, cuff) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = sleeve; ctx.fillRect(-700, -110, 560, 220);
  ctx.fillStyle = cuff; ctx.fillRect(-170, -114, 34, 228);
  ctx.fillStyle = glove; ctx.beginPath(); ctx.roundRect(-150, -95, 260, 190, 60); ctx.fill();
  const fy = [-66, -22, 22, 64], fl = [190, 215, 205, 165];
  fy.forEach((yy, i) => { ctx.beginPath(); ctx.roundRect(60, yy - 20, fl[i], 40, 20); ctx.fill(); });
  ctx.strokeStyle = 'rgba(120,100,80,0.25)'; ctx.lineWidth = 3;
  fy.forEach((yy) => { ctx.beginPath(); ctx.moveTo(140, yy); ctx.lineTo(170, yy); ctx.stroke(); });
  ctx.restore();
}
function ringOnFinger(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#B4862E'; ctx.beginPath(); ctx.roundRect(-14, -30, 28, 60, 10); ctx.fill();
  ctx.fillStyle = RING; ctx.beginPath(); ctx.roundRect(-11, -28, 20, 56, 9); ctx.fill();
  ctx.fillStyle = RING_HI; ctx.fillRect(-6, -24, 5, 40);
  ctx.restore();
}
// faceless official seated, frock coat; hat: 'top' | 'helmet'
function official(x, y, s, hat, lt, i) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(lt * 1.2 + i * 2) * 2;
  ctx.fillStyle = FROCK; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-58, -150 + b); ctx.quadraticCurveTo(0, -172 + b, 58, -150 + b); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FROCK_DK; ctx.beginPath(); ctx.moveTo(-8, -158 + b); ctx.lineTo(0, -40); ctx.lineTo(8, -158 + b); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8E2D6'; ctx.beginPath(); ctx.moveTo(-14, -160 + b); ctx.lineTo(0, -128 + b); ctx.lineTo(14, -160 + b); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#D6BCA4'; ctx.beginPath(); ctx.arc(0, -200 + b, 36, 0, TAU); ctx.fill();
  if (hat === 'top') { ctx.fillStyle = '#1F2229'; ctx.fillRect(-50, -232 + b, 100, 12); ctx.fillRect(-32, -306 + b, 64, 78); }
  else { ctx.fillStyle = '#E6DCC3'; ctx.beginPath(); ctx.ellipse(0, -224 + b, 58, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -228 + b, 40, 38, 0, Math.PI, 0); ctx.fill(); }
  ctx.restore();
}
// white picket fence + two-leaf gate. close 0..1 (0 open inward, 1 shut). y = ground line.
function fenceGate(y, close) {
  ctx.fillStyle = '#F2F0EA'; ctx.strokeStyle = '#F2F0EA';
  const picket = (x, h) => { ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 14, y - h); ctx.lineTo(x, y - h - 22); ctx.lineTo(x + 14, y - h); ctx.lineTo(x + 14, y); ctx.closePath(); ctx.fill(); };
  for (let x = -60; x < 380; x += 52) picket(x, 210);
  for (let x = 720; x < 1160; x += 52) picket(x, 210);
  ctx.fillRect(-60, y - 170, 440, 18); ctx.fillRect(700, y - 170, 460, 18); ctx.fillRect(-60, y - 70, 440, 18); ctx.fillRect(700, y - 70, 460, 18);
  // gate posts
  ctx.fillRect(380, y - 290, 36, 290); ctx.fillRect(664, y - 290, 36, 290);
  ctx.beginPath(); ctx.arc(398, y - 296, 22, 0, TAU); ctx.arc(682, y - 296, 22, 0, TAU); ctx.fill();
  // leaves: width shrinks with cos of the open angle; open leaves seen swung inward (slightly raised and shaded)
  const ang = (1 - close) * 1.25, wfull = 124, w = wfull * Math.cos(ang), lift = Math.sin(ang) * 26;
  const leaf = (hx, dir) => {
    ctx.save(); ctx.fillStyle = close < 0.98 ? P.mix('#D9D6CE', '#F2F0EA', close) : '#F2F0EA';
    const x0 = hx, x1 = hx + dir * w;
    const n = 4;
    for (let k = 0; k < n; k++) {
      const a = lerp(x0, x1, (k + 0.5) / n), h = 230 - lift * ((k + 0.5) / n);
      ctx.beginPath(); ctx.moveTo(a - 11 * Math.cos(ang), y - 6); ctx.lineTo(a - 11 * Math.cos(ang), y - h); ctx.lineTo(a, y - h - 18); ctx.lineTo(a + 11 * Math.cos(ang), y - h); ctx.lineTo(a + 11 * Math.cos(ang), y - 6); ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(x0, y - 186); ctx.lineTo(x1, y - 186 - lift * 0.8); ctx.lineTo(x1, y - 168 - lift * 0.8); ctx.lineTo(x0, y - 168); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, y - 66); ctx.lineTo(x1, y - 66 - lift * 0.3); ctx.lineTo(x1, y - 48 - lift * 0.3); ctx.lineTo(x0, y - 48); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  leaf(416, 1); leaf(664, -1);
}
function cottage(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#EDE8DC'; ctx.fillRect(-200, -190, 400, 190);
  ctx.fillStyle = '#D8D0C0'; ctx.fillRect(-200, -190, 400, 18);
  poly([[-240, -180], [0, -330], [240, -180]], '#5D6E7E');
  ctx.fillStyle = '#7B5E4E'; ctx.fillRect(110, -330, 40, 100);
  ctx.fillStyle = '#7A8C96'; ctx.fillRect(-150, -140, 70, 70); ctx.fillRect(80, -140, 70, 70);
  ctx.fillStyle = '#EDE8DC'; ctx.fillRect(-117, -140, 4, 70); ctx.fillRect(113, -140, 4, 70);
  ctx.fillStyle = '#6E5A4A'; ctx.fillRect(-32, -120, 64, 120);
  ctx.restore();
}
function mistBand(y, lt, a, spd, seed) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#F1F4F1';
  for (let i = 0; i < 7; i++) {
    const x = ((rnd(seed + i) * 1600 + lt * spd) % 1700) - 300;
    ctx.beginPath(); ctx.ellipse(x, y + rnd(seed + i * 3) * 40, 260 + rnd(seed + i * 5) * 160, 34, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function petals(lt, n = 22) {
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i) * 1200 + lt * (30 + rnd(i + 3) * 40) + Math.sin(lt * 1.3 + i) * 30) % 1200) - 60;
    const y = ((rnd(i + 11) * 1500 + lt * (90 + rnd(i + 5) * 60)) % 1500) + 100;
    ctx.save(); ctx.translate(x, y); ctx.rotate(lt * 2 + i); ctx.fillStyle = i % 3 ? '#E9A9A6' : '#F3CFC6';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('eleven', 3), b3 = Wd('martanda', 3) - 0.1;
  const b5 = Wd('married', 4) - 0.3, b6 = Wd('molly', 4) - 0.3;
  const b7 = t5 + 0.25, b8 = Wd('writers', 5) - 0.1;

  // ---- b1: palace courtyard, warm gold day, 1886 ----
  const y1886 = Wd('1886', 3) - t3;
  cue(t3 + 0.05, 'swell', { gain: 0.45, dur: 1.6 });
  add({ id: 'b1-palace-1886', at: t3, cam: [540, 900], zoom: 0.04, note: 'warm gold day: the red-ochre and cream Pudukkottai palace with arches across a sunlit stone courtyard, palmyras sway at the sides, slow sideways pan (1886 big title)', draw: (lt, d) => {
    const pan = lt * 14;
    P.bg(lt, { bands: GOLDDAY, sun: [800, 470, 120], horizon: 1000 });
    ctx.save(); ctx.translate(-pan * 0.3, 0); P.hills(1010, P.mix(EARTH, GOLDDAY[3], 0.4), 3, 50); ctx.restore();
    // courtyard floor with tile lines in perspective
    ctx.fillStyle = '#E3C89A'; ctx.fillRect(-300, 1180, W + 600, 800);
    ctx.strokeStyle = 'rgba(150,100,60,0.3)'; ctx.lineWidth = 3;
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60 - pan * 0.6, 1180); ctx.lineTo(540 + i * 260 - pan * 1.6, 1950); ctx.stroke(); }
    for (const yy of [1230, 1300, 1400, 1540, 1720]) { ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); }
    ctx.save(); ctx.translate(-pan * 0.6, 0); palace(560, 1180, 0.95); ctx.restore();
    ctx.save(); ctx.translate(-pan * 1.3, 0);
    palmyra(40, 1300, 1.25, lt); palmyra(170, 1220, 0.9, lt); palmyra(1060, 1320, 1.3, lt); palmyra(1180, 1230, 0.85, lt);
    ctx.restore();
    const k = P.pop(lt, y1886 - 0.05, 0.5);
    if (k > 0) P.title('1886', 540, 330, 230, G.cream, { sc: k, a: clamp(k * 1.5), shadow: OCHRE_DK });
    P.grain(); P.border();
  } });

  // ---- b2: the boy alone on the dais, crown-band lowers ----
  const yAge = Wd('eleven', 3) - b2, yCr = Wd('crowned', 3) - b2;
  cue(b2 + yCr, 'bell', { gain: 0.5 });
  add({ id: 'b2-boy-dais', at: b2, cam: [540, 860], zoom: 0.05, note: 'courtyard pavilion in warm gold light: a big empty stepped cream dais under a scalloped red-ochre canopy with a too-big plain seat; the small faceless boy (cream coat, emerald turban, gold sash) stands alone in front of it (AGE 11 tag); a plain gold crown-band lowers slowly above him and glows (CROWNED tag)', draw: (lt, d) => {
    P.bg(lt, { bands: GOLDDAY, sun: null, horizon: 1100 });
    // back wall arches
    ctx.fillStyle = OCHRE; ctx.fillRect(-300, 300, W + 600, 900);
    for (let i = -1; i < 6; i++) {
      const ax = i * 230 + 30 - lt * 6;
      ctx.fillStyle = PCREAM; ctx.fillRect(ax, 560, 170, 640); ctx.beginPath(); ctx.arc(ax + 85, 560, 85, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#F2D79A'; ctx.fillRect(ax + 16, 570, 138, 630); ctx.beginPath(); ctx.arc(ax + 85, 570, 69, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = PCREAM; ctx.fillRect(-300, 300, W + 600, 20);
    ctx.fillStyle = '#E3C89A'; ctx.fillRect(-300, 1200, W + 600, 800);
    dais(lt);
    // light shaft
    ctx.save(); ctx.globalAlpha = 0.18 + 0.05 * Math.sin(lt * 1.5); ctx.fillStyle = '#FFF1C4';
    poly([[420, 450], [660, 450], [780, 1240], [300, 1240]], '#FFF1C4'); ctx.restore();
    const by = 1240;
    ctx.fillStyle = 'rgba(90,50,30,0.25)'; ctx.beginPath(); ctx.ellipse(540, by, 70, 14, 0, 0, TAU); ctx.fill();
    raja(540, by, 0.62, { t: lt });
    // crown-band lowers
    const kd = eio(seg(lt, yCr - 0.1, yCr + 1.3));
    if (lt > yCr - 0.3) {
      const cy = lerp(480, 972, kd), a = clamp((lt - yCr + 0.3) / 0.4);
      glow(540, cy, 150 + 30 * Math.sin(lt * 4), 'rgba(255,220,120,0.75)', a * (0.5 + kd * 0.5));
      crownBand(540, cy, 0.62, a);
    }
    P.tag('AGE 11', 260, 220, lt, yAge, { bg: TURBAN, size: 62 });
    P.tag('CROWNED', 790, 1340, lt, yCr + 0.2, { bg: '#B8862E', size: 62, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- b3: crane up, boy grows into the adult Raja ----
  const yMt = Wd('martanda', 3) - b3;
  cue(b3 + 0.05, 'whoosh', { gain: 0.3 });
  add({ id: 'b3-boy-to-raja', at: b3, cam: [540, 820], zoom: 0.03, note: 'same dais, the camera cranes up; the small boy grows into the slim adult Raja (cream long coat, gold sash, emerald turban) in a smooth cross-dissolve, same pose, the gold crown-band glow fading above (MARTANDA TONDAIMAN title)', draw: (lt, d) => {
    const up = eio(clamp(lt / d)), k = eio(seg(lt, 0.25, 1.6));
    ctx.save(); ctx.translate(0, up * 160);
    P.bg(lt, { bands: GOLDDAY, sun: null, horizon: 1100 });
    ctx.fillStyle = OCHRE; ctx.fillRect(-300, 140, W + 600, 1060);
    for (let i = -1; i < 6; i++) {
      const ax = i * 230 + 30 - 6 * 3;
      ctx.fillStyle = PCREAM; ctx.fillRect(ax, 560, 170, 640); ctx.beginPath(); ctx.arc(ax + 85, 560, 85, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#F2D79A'; ctx.fillRect(ax + 16, 570, 138, 630); ctx.beginPath(); ctx.arc(ax + 85, 570, 69, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = PCREAM; ctx.fillRect(-300, 300, W + 600, 20);
    ctx.fillStyle = '#E3C89A'; ctx.fillRect(-300, 1200, W + 600, 900);
    dais(lt);
    const by = 1240;
    ctx.fillStyle = 'rgba(90,50,30,0.25)'; ctx.beginPath(); ctx.ellipse(540, by, lerp(70, 100, k), 16, 0, 0, TAU); ctx.fill();
    glow(540, lerp(972, 790, k), 170, 'rgba(255,220,120,0.6)', 1 - k * 0.7);
    ctx.save(); ctx.globalAlpha = 1 - k; raja(540, by, 0.62, { t: lt }); crownBand(540, 972, 0.62); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; raja(540, by, 1.05, { t: lt }); ctx.restore();
    ctx.restore();
    const kt = P.pop(lt, yMt + 0.05, 0.45);
    if (kt > 0) { P.title('MARTANDA', 540, 200, 120, G.cream, { sc: kt, a: clamp(kt), shadow: OCHRE_DK }); P.title('TONDAIMAN', 540, 330, 120, G.cream, { sc: kt, a: clamp(kt), shadow: OCHRE_DK }); }
    P.grain(); P.border();
  } });

  // ---- b4: Melbourne street, lamps lighting ----
  const y1915 = Wd('1915', 4) - t4, yMel = Wd('melbourne', 4) - t4;
  cue(t4 + 0.05, 'tock', { gain: 0.35 });
  add({ id: 'b4-melbourne-street', at: t4, cam: [540, 900], zoom: 0.04, note: 'evening blue-grey sky; a one-point Victorian Melbourne street, terraces with iron-lace verandas, tram rails, a small tram crossing far back; the gas lamps light one by one from far to near as the camera glides forward (1915 big title, MELBOURNE tag)', draw: (lt, d) => {
    const lit = (i) => (i === 99 ? clamp(lt / 1.2) : clamp((lt - 0.2 - (8 - i) * 0.17) / 0.25));
    street(lt, lt * 0.12, lit);
    const k = P.pop(lt, y1915 - 0.05, 0.5);
    if (k > 0) P.title('1915', 540, 330, 230, G.cream, { sc: k, a: clamp(k * 1.5), shadow: '#2B3446' });
    P.tag('MELBOURNE', 540, 560, lt, yMel, { bg: '#3E5068', size: 64 });
    P.grain(); P.border();
  } });

  // ---- b5: two gloved hands, the ring ----
  const yMar = Wd('married', 4) - b5;
  cue(b5 + yMar + 0.25, 'sparkle', { gain: 0.5 });
  add({ id: 'b5-ring-hands', at: b5, cam: [540, 860], zoom: 0.05, note: 'close-up on soft evening bokeh: two gloved hands only (rose sleeve from the left, cream sleeve with gold cuff from the right); the plain gold ring slides onto a finger, a soft gold burst (MARRIED tag)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#3E4658', '#4D5468', '#5E5F73', '#6F6577'], sun: null });
    for (let i = 0; i < 14; i++) {
      const x = rnd(i + 2) * 1100 + Math.sin(lt * 0.5 + i) * 20 - lt * 10, y = 200 + rnd(i + 7) * 1300, r = 40 + rnd(i + 9) * 70;
      ctx.save(); ctx.globalAlpha = 0.18 + 0.08 * Math.sin(lt * 2 + i); ctx.fillStyle = i % 3 ? '#F3D08E' : '#E9A9A6'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
    }
    const fy = 880, ringFy = fy + 22 * 1.05;
    hand(360, fy, 1.05, '#F6F1E7', ROSE, ROSE_DK);
    // ring travels from beyond the fingertip to the base of the finger
    const p = eio(seg(lt, 0.15, yMar + 0.2)), rx = lerp(360 + 1.05 * 330, 360 + 1.05 * 115, p);
    // the second hand pinches the ring, then lets go and draws back
    const back = eo(seg(lt, yMar + 0.35, yMar + 1.1));
    ctx.save(); ctx.translate(rx + 34 + back * 260, ringFy - back * 40);
    ctx.fillStyle = COAT; ctx.fillRect(130, -80, 600, 160); ctx.fillStyle = SASH; ctx.fillRect(118, -84, 26, 168);
    ctx.fillStyle = '#EDE6D6'; ctx.beginPath(); ctx.roundRect(10, -78, 150, 156, 56); ctx.fill();
    ctx.strokeStyle = '#EDE6D6'; ctx.lineCap = 'round'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(60, -48); ctx.quadraticCurveTo(10, -50, -46, -32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 46); ctx.quadraticCurveTo(10, 50, -46, 32); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,100,80,0.3)'; ctx.beginPath(); ctx.moveTo(40, -20); ctx.lineTo(70, -20); ctx.moveTo(40, 14); ctx.lineTo(70, 14); ctx.stroke();
    ctx.restore();
    const rk = 1 + 0.15 * Math.sin(clamp((lt - yMar - 0.2) / 0.4) * Math.PI);
    ringOnFinger(rx, ringFy, 1.05 * rk);
    if (lt > yMar + 0.15) glow(rx, ringFy, 220, 'rgba(255,220,120,0.6)', clamp(1.3 - (lt - yMar - 0.15) * 0.8));
    P.burst(rx, ringFy, lt, yMar + 0.2, { col: '#F3C96A', r: 240, n: 12 });
    P.tag('MARRIED', 540, 1260, lt, yMar + 0.2, { bg: '#B8862E', size: 72 });
    P.grain(); P.border();
  } });

  // ---- b6: the couple walk away down the lamp-lit street ----
  const yMo = Wd('molly', 4) - b6;
  cue(b6 + 0.05, 'whoosh', { gain: 0.25 });
  add({ id: 'b6-couple-walk', at: b6, cam: [540, 980], zoom: 0.03, note: 'the same Melbourne street, all gas lamps lit; the Raja (emerald turban, cream coat) and Molly (rose dress, cream hat) seen from behind walk away side by side down the middle, rose petals drifting (MOLLY FINK title)', draw: (lt, d) => {
    street(lt + 3, 0.6 + lt * 0.05, () => 1);
    const z = 1.0 + lt * 0.2, s = 0.8 / z, [gx, gy] = proj(0, GY, z);
    ctx.fillStyle = 'rgba(20,24,34,0.35)'; ctx.beginPath(); ctx.ellipse(gx, gy, 170 * s, 22 * s, 0, 0, TAU); ctx.fill();
    raja(gx - 70 * s, gy, 1.0 * s, { pose: 'march', t: lt * 0.6 });
    molly(gx + 70 * s, gy, 0.98 * s, lt * 0.6, { walk: 1 });
    petals(lt);
    const kt = P.pop(lt, yMo + 0.05, 0.45);
    if (kt > 0) P.title('MOLLY FINK', 540, 300, 130, '#F6E2DC', { sc: kt, a: clamp(kt), shadow: '#2B3446' });
    P.grain(); P.border();
  } });

  // ---- b7: colonial office, the card pushed back ----
  const yNot = Wd('not', 5) - b7, yQu = Wd('queen', 5) - b7, push = Wd('accept', 5) - b7 + 0.25;
  cue(b7 + push, 'thud', { gain: 0.55 });
  add({ id: 'b7-office-card', at: b7, cam: [540, 980], zoom: 0.04, note: 'grey colonial office, tall pale window; a long dark table in perspective, 3 faceless officials in grey-blue frock coats (two top hats, one pith helmet) sit at the far end; a small cream card with a blank oval slides up the table toward them and is shoved back (NOT ACCEPTED, NO QUEEN tags)', draw: (lt, d) => {
    P.bg(lt, { bands: GREYOFF, sun: null });
    ctx.fillStyle = '#7F8A8C'; ctx.fillRect(-300, 160, W + 600, 1000);
    ctx.fillStyle = '#5E686B'; ctx.fillRect(-300, 960, W + 600, 220);
    // tall windows with soft light
    for (const wx of [150, 750]) {
      ctx.fillStyle = '#D9DEE0'; ctx.fillRect(wx, 300, 180, 560);
      ctx.fillStyle = '#7F8A8C'; ctx.fillRect(wx + 86, 300, 8, 560); ctx.fillRect(wx, 560, 180, 8);
    }
    ctx.save(); ctx.globalAlpha = 0.12; poly([[150, 860], [330, 860], [520, 1500], [100, 1500]], '#FFFFFF'); ctx.restore();
    // officials (behind the table)
    official(330, 1110, 1.0, 'top', lt, 0); official(540, 1100, 1.05, 'helmet', lt, 1); official(750, 1110, 1.0, 'top', lt, 2);
    // the middle official's arm shoving the card back
    const arm = Math.sin(clamp((lt - push + 0.25) / 0.5) * Math.PI);
    if (arm > 0) { ctx.strokeStyle = FROCK; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(580, 960); ctx.lineTo(580 + arm * 20, 1000 + arm * 110); ctx.stroke(); }
    // table in perspective
    poly([[300, 1060], [780, 1060], [1180, 1560], [-100, 1560]], '#3B2A22');
    poly([[300, 1060], [780, 1060], [800, 1080], [280, 1080]], '#4E3A2E');
    ctx.save(); ctx.globalAlpha = 0.15; poly([[400, 1070], [520, 1070], [380, 1560], [120, 1560]], '#E9DCC6'); ctx.restore();
    // the card: slides up (0.15 -> push-0.2), then is shoved back toward camera and spins off
    const up = eio(seg(lt, 0.1, push - 0.15)), bk = eo(seg(lt, push, push + 0.55));
    const cz = lerp(lerp(1.0, 0.42, up), 1.25, bk), cyy = lerp(lerp(1440, 1110, up), 1520, bk), cx = 540 + bk * 140;
    ctx.save(); ctx.translate(cx, cyy); ctx.rotate(-0.05 + bk * 0.5); ctx.scale(cz, cz * 0.62);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-110, -66, 230, 150);
    ctx.fillStyle = '#F3E8D2'; ctx.fillRect(-120, -80, 240, 160);
    ctx.strokeStyle = '#B9A88A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 56, 62, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    P.tag('NOT ACCEPTED', 540, 220, lt, yNot, { bg: G.crimson, size: 64 });
    P.tag('NO QUEEN', 540, 640, lt, yQu, { bg: FROCK, size: 76, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- b8: Ooty slopes, the white gate shuts, a blank board drops ----
  const yRef = Wd('refused', 5) - b8, yHo = Wd('house', 5) - b8, yOo = Wd('ooty', 5) - b8, drop = yRef + 0.7;
  cue(b8 + drop + 0.2, 'thud', { gain: 0.5 });
  add({ id: 'b8-ooty-gate', at: b8, cam: [540, 1000], zoom: 0.05, note: 'misty silver-green Nilgiri slopes with tea-bush rows, drifting mist bands; a pale cottage with a slate roof on the slope behind an open white picket gate; at REFUSED the gate swings shut and a plain blank cream board drops across it (NO HOUSE tag, OOTY tag)', draw: (lt, d) => {
    P.bg(lt, { bands: MIST, sun: [780, 420, 90], sunCol: '#F4F2E8', horizon: 900 });
    ctx.save(); ctx.translate(-lt * 6, 0); P.hills(760, '#9DBBA8', 2, 120); ctx.restore();
    mistBand(720, lt, 0.5, 30, 3);
    ctx.save(); ctx.translate(-lt * 10, 0); P.hills(900, '#7CA48A', 6, 140); ctx.restore();
    mistBand(880, lt, 0.45, 45, 9);
    ctx.save(); ctx.translate(-lt * 14, 0); P.hills(1060, '#5E8C6E', 11, 120);
    // tea rows on the near slope
    ctx.fillStyle = '#4C7A5B';
    for (let r = 0; r < 6; r++) for (let i = 0; i < 18; i++) { const x = -200 + i * 80 + (r % 2) * 40, y = 1110 + r * 46; ctx.beginPath(); ctx.ellipse(x, y, 40, 16, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    cottage(540, 1080, 0.85);
    ctx.fillStyle = '#C8C1AE'; poly([[500, 1080], [580, 1080], [640, 1420], [440, 1420]], '#C8C1AE');
    ctx.fillStyle = '#6D9A78'; ctx.fillRect(-300, 1260, W + 600, 700);
    poly([[470, 1260], [610, 1260], [660, 1440], [420, 1440]], '#C8C1AE');
    mistBand(1180, lt, 0.3, 60, 17);
    const close = eio(seg(lt, yRef, yRef + 0.6));
    fenceGate(1400, close);
    // blank board drops across the gate
    if (lt > drop) {
      const k = clamp((lt - drop) / 0.45), yb = lerp(400, 1270, eob(k) > 1 ? 1 + (eob(k) - 1) * 0.3 : eob(k));
      const [sx, sy] = P.shk(lt, drop + 0.3, 10, 0.35);
      ctx.save(); ctx.translate(540 + sx, yb + sy); ctx.rotate(-0.06);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-196, -62, 400, 140);
      ctx.fillStyle = '#F3E6CF'; ctx.fillRect(-206, -74, 412, 140);
      ctx.fillStyle = '#D9C9A8'; ctx.fillRect(-206, 50, 412, 16);
      ctx.restore();
    }
    P.tag('NO HOUSE', 540, 260, lt, yHo, { bg: G.crimson, size: 70 });
    P.tag('OOTY', 820, 470, lt, yOo, { bg: '#3F6E52', size: 64, rot: 0.04 });
    P.grain(); P.border();
  } });
}
