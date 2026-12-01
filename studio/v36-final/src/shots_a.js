// v36 part A: lines 0-3 (0 .. L(4)). HOOK: low angle, the grey temple elephant's trunk sweeps up against a blood-orange sky and the
// COCONUT spins straight at camera (burst at 0.0), KILLED?; the teal poet on a sun disc with song sheets wheeling round him like birds;
// ground level: the cream turban drops into the dust and rolls under the elephant's passing shadow. STOP 4/38 over the Thoothukudi
// salt pans + map zoom. Ettayapuram at dawn: the small teal child walks past the laterite palace wall, BORN 1882 across the sun,
// the lamp-lit gateway, pull-back over black-soil fields to the sea (THOOTHUKUDI DISTRICT). Line 3: the grown poet on a rock throws
// out song sheets that catch fire-colour (FIERY SONGS), navy officials slide in reading them, a WANTED poster slams on a wall.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const TEAL = '#1F6E6E', TEAL_DK = '#154F50', ELE = '#6B6670', ELE_DK = '#4E4A55', NUT = '#6B4226', NUT_DK = '#4A2C18';
const BLOOD = ['#4A1020', '#7E1E26', '#B8362A', '#E0602F'], DAWN = ['#F7DDA8', '#F3BC82', '#EC9563'];
const DAY = ['#CDE6E2', '#B3DAD6', '#F4E2B4'], DUSKF = ['#2E1430', '#5E1E36', '#A33530', '#E07436'];
const SOIL = '#2E2524', SOIL_LT = '#45372F', PLUM = '#2A1726', WALL = '#E3CFA6', WALL_DK = '#C9B183';
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// trunk tip in elephant-local coords for a swing value sw (0 = hanging down, 1 = swung forward + up)
function trunkPts(sw, lt = 0) {
  const pts = [[390, -470]]; let a = lerp(Math.PI / 2 - 0.25, -0.75, sw) + Math.sin(lt * 2.3) * 0.04;
  const curl = lerp(0.05, -0.1, sw);
  for (let i = 0; i < 12; i++) { const [x, y] = pts[i]; pts.push([x + Math.cos(a) * 34, y + Math.sin(a) * 34]); a += curl * (1 + i * 0.12); }
  return pts;
}
// big flat side-view temple elephant, facing right (flip = facing left). gy = ground. o: { trunk 0..1, ear 0..1, lt, flip }
// returns the trunk tip in screen coords
function elephant(x, gy, s, o = {}) {
  const lt = o.lt || 0, sw = o.trunk ?? 0.1, ear = o.ear ?? 0, fx = o.flip ? -1 : 1;
  ctx.save(); ctx.translate(x, gy); ctx.scale(fx * s, s);
  const sway = Math.sin(lt * 1.6) * 6;
  ctx.fillStyle = ELE_DK; ctx.beginPath(); ctx.roundRect(-235, -310, 86, 310, 22); ctx.fill(); ctx.beginPath(); ctx.roundRect(150, -310, 86, 310, 22); ctx.fill();
  ctx.strokeStyle = ELE_DK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-372, -470); ctx.quadraticCurveTo(-400 + sway, -380, -390 + sway, -300); ctx.stroke();
  ctx.fillStyle = ELE; ctx.beginPath(); ctx.moveTo(-380, -430); ctx.bezierCurveTo(-390, -650, -60, -720, 170, -640); ctx.lineTo(270, -560); ctx.lineTo(260, -300);
  ctx.bezierCurveTo(100, -250, -250, -250, -365, -310); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-325, -340, 98, 340, 26); ctx.fill(); ctx.beginPath(); ctx.roundRect(78, -340, 98, 340, 26); ctx.fill();
  ctx.fillStyle = '#B9B1A6'; for (const lx of [-325, 78]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(lx + 20 + k * 29, -6, 11, Math.PI, 0); ctx.fill(); }
  // trunk (tapered segments)
  const pts = trunkPts(sw, lt); ctx.strokeStyle = ELE; ctx.lineCap = 'round';
  for (let i = 0; i < pts.length - 1; i++) { ctx.lineWidth = lerp(92, 30, i / (pts.length - 2)); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); }
  ctx.strokeStyle = ELE_DK; ctx.lineWidth = 4; for (let i = 3; i < pts.length - 1; i += 2) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], lerp(40, 16, i / 12), 0.4, 1.4); ctx.stroke(); }
  // head + dome
  ctx.fillStyle = ELE; ctx.beginPath(); ctx.ellipse(310, -560, 140, 150, 0.15, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(285, -655, 92, 0, TAU); ctx.fill();
  // tusk
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(370, -450); ctx.quadraticCurveTo(450, -400, 500, -430); ctx.quadraticCurveTo(450, -380, 362, -420); ctx.closePath(); ctx.fill();
  // forehead caparison (plain cream, gold border)
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(290, -720); ctx.lineTo(378, -660); ctx.lineTo(392, -560); ctx.lineTo(352, -500); ctx.lineTo(312, -565); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.stroke();
  // ear (flares outward)
  ctx.save(); ctx.translate(235, -620); ctx.rotate(-ear * 0.55 + Math.sin(lt * 2.1) * 0.05); ctx.fillStyle = ELE_DK;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-150, -50, -210, 150, -80, 250); ctx.quadraticCurveTo(0, 230, 30, 130); ctx.closePath(); ctx.fill(); ctx.restore();
  // back caparison cloth
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-250, -650); ctx.quadraticCurveTo(-60, -700, 120, -660); ctx.lineTo(110, -390); ctx.quadraticCurveTo(-70, -360, -245, -400); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 16; ctx.stroke();
  ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.moveTo(-210, -620); ctx.quadraticCurveTo(-60, -660, 85, -628); ctx.lineTo(78, -430); ctx.quadraticCurveTo(-70, -405, -205, -438); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.gold; for (let k = 0; k < 12; k++) { const u = k / 11; ctx.fillRect(lerp(-240, 105, u) - 5, lerp(-398, -392, u) + Math.sin(u * 3) * 18, 10, 30 + Math.sin(lt * 5 + k) * 4); }
  ctx.restore();
  const tip = pts[pts.length - 1];
  return [x + fx * s * tip[0], gy + s * tip[1]];
}
// a single brown coconut (husk ellipse + fibre strokes), spin = rotation
function coconut(x, y, r, spin = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
  ctx.fillStyle = NUT; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.84, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = NUT_DK; ctx.beginPath(); ctx.ellipse(r * 0.18, r * 0.16, r * 0.8, r * 0.64, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = NUT; ctx.beginPath(); ctx.ellipse(-r * 0.06, -r * 0.06, r * 0.82, r * 0.68, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8A5A34'; ctx.lineWidth = Math.max(2, r * 0.05); ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const a = -2.4 + k * 0.32; ctx.beginPath(); ctx.arc(-r * 0.15, -r * 0.1, r * (0.4 + k * 0.07), a, a + 0.9); ctx.stroke(); }
  ctx.fillStyle = '#A0703F'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
// cream wrapped turban seen side-on (rolls), r = radius
function turban(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#D8C9A2'; ctx.beginPath(); ctx.ellipse(4, 6, r, r * 0.9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#CDBB90'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, 0, r * (0.82 - k * 0.18), r * (0.74 - k * 0.16), 0.5, -0.4 + k, 2.2 + k); ctx.stroke(); }
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(r * 0.6, r * 0.5); ctx.quadraticCurveTo(r * 1.4, r * 0.9, r * 1.5, r * 0.4); ctx.lineTo(r * 1.2, r * 0.3); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// blank cream song sheet with ruled wavy lines only (no text). flap -1..1 squashes like a wingbeat; heat 0..1 -> orange/crimson
function sheet(x, y, s, rot = 0, flap = 1, heat = 0) {
  const col = heat < 0.5 ? P.mix(G.cream, G.orange, heat * 2) : P.mix(G.orange, G.crimson, (heat - 0.5) * 2);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (0.25 + 0.75 * Math.abs(flap)), s);
  ctx.fillStyle = 'rgba(28,26,34,0.35)'; ctx.fillRect(-36, -46, 80, 104);
  ctx.fillStyle = col; ctx.fillRect(-40, -52, 80, 104);
  ctx.strokeStyle = P.mix(col, G.ink, 0.35); ctx.lineWidth = 3;
  for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let u = 0; u <= 6; u++) { const xx = -28 + u * 9.5, yy = -36 + k * 14 + Math.sin(u * 1.7 + k) * 2.5; u ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  if (heat > 0.35) { // flame tongues licking off the top edge
    const f = (heat - 0.35) / 0.65; ctx.fillStyle = heat > 0.7 ? G.sunHot : G.orange;
    for (let k = 0; k < 3; k++) { const fx = -26 + k * 26, fh = (28 + 20 * Math.sin(x * 0.05 + k * 2 + heat * 20)) * f; ctx.beginPath(); ctx.moveTo(fx - 12, -52); ctx.quadraticCurveTo(fx - 4, -52 - fh * 0.6, fx, -52 - fh); ctx.quadraticCurveTo(fx + 6, -52 - fh * 0.5, fx + 12, -52); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
// palmyra palm: straight tapered trunk + spiky fan crown. y = ground
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-9, -500); ctx.lineTo(9, -500); ctx.lineTo(17, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -505); ctx.rotate(Math.sin(lt * 1.1 + x * 0.013) * 0.05);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 1.08 + (i / 10) * Math.PI * 1.16 + Math.sin(lt * 1.5 + i) * 0.04;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -8);
    for (let k = 0; k <= 5; k++) { const b = -0.36 + k * 0.144; ctx.lineTo(Math.cos(b) * (k % 2 ? 105 : 140), Math.sin(b) * (k % 2 ? 105 : 140)); }
    ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.restore();
}
// flat black-soil field with perspective furrows from y down; dx scrolls the furrow tips
function blackSoil(y, lt, dx = 0) {
  ctx.fillStyle = SOIL; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.strokeStyle = SOIL_LT; ctx.lineWidth = 5;
  for (let i = -16; i <= 16; i++) { const x0 = 540 + i * 30 + dx * 0.2, x1 = 540 + i * 170 + dx; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(lerp(x0, x1, 0.4) + 30, lerp(y, H, 0.5), x1, H + 200); ctx.stroke(); }
  ctx.fillStyle = SOIL_LT; for (let i = 0; i < 26; i++) { const yy = y + 20 + rnd(i + 70) * (H - y), xx = ((rnd(i + 90) * 1400 + dx * (yy - y) / 600) % 1400 + 1400) % 1400 - 160; ctx.beginPath(); ctx.ellipse(xx, yy, 14 + (yy - y) * 0.03, 6 + (yy - y) * 0.012, 0, 0, TAU); ctx.fill(); }
}
// white salt pans: rows of flat rectangles with darker bunds, perspective from y0 to y1
function saltPans(y0, y1, lt, dx = 0) {
  ctx.fillStyle = '#B9A98A'; ctx.fillRect(-300, y0, W + 600, y1 - y0 + 300);
  let y = y0;
  for (let r = 0; r < 7; r++) {
    const h = 16 + r * r * 4, w = 110 + r * 45, gap = 12 + r * 4, off = ((dx * (0.4 + r * 0.25) + r * 57) % (w + gap) + (w + gap)) % (w + gap);
    for (let x = -300 - off; x < W + 300; x += w + gap) {
      const shine = 0.85 + 0.15 * Math.sin(lt * 2 + x * 0.01 + r);
      ctx.fillStyle = P.mix('#B7CFCB', '#F2EFE4', shine); ctx.fillRect(x, y, w, h);
      if ((Math.floor((x + off) / (w + gap)) + r) % 4 === 0) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x + w * 0.35, y + h * 0.8); ctx.lineTo(x + w * 0.45, y + h * 0.8 - h * 0.55); ctx.lineTo(x + w * 0.55, y + h * 0.8); ctx.closePath(); ctx.fill(); }
    }
    y += h + gap;
  }
}
// low laterite palace / court wall with a gateway and two low flat towers. gy = ground line, glow = lamp-lit gateway 0..1
function palaceWall(cx, gy, s, lt, glow = 0) {
  ctx.save(); ctx.translate(cx, gy); ctx.scale(s, s);
  ctx.fillStyle = G.laterite; ctx.fillRect(-900, -170, 1800, 170);
  for (let i = -900; i < 900; i += 60) ctx.fillRect(i + 8, -196, 36, 28);
  for (const tx of [-330, 330]) { ctx.fillRect(tx - 110, -300, 220, 300); ctx.fillStyle = G.lateriteDk; ctx.fillRect(tx - 120, -312, 240, 22); ctx.fillRect(tx - 24, -250, 48, 70); ctx.fillStyle = G.laterite; }
  ctx.fillRect(-150, -330, 300, 330);
  ctx.fillStyle = G.lateriteDk; ctx.fillRect(-165, -346, 330, 26); ctx.fillRect(-900, -80, 1800, 12);
  const fl = 0.85 + 0.15 * Math.sin(lt * 11) * Math.sin(lt * 6.3);
  ctx.fillStyle = P.mix('#3A1A14', G.sunHot, glow * fl); ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-80, -170); ctx.arc(0, -170, 80, Math.PI, 0); ctx.lineTo(80, 0); ctx.closePath(); ctx.fill();
  if (glow > 0) { ctx.fillStyle = P.mix('#3A1A14', G.sun, glow * fl); ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-46, -150); ctx.arc(0, -150, 46, Math.PI, 0); ctx.lineTo(46, 0); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// teal figure (Bharathi colour code)
const bharathi = (x, y, s, o = {}) => P.person(x, y, s, { col: TEAL, hat: 'turban', hatCol: G.cream, sash: G.cream, ...o });

export function buildA(add, cue) {
  const t = {
    kill: Wd('kill', 0), tamil: Wd('tamil', 0), poet: Wd('poet', 0),
    aazhi: Wd('aazhi', 1), stop: Wd('stop', 1), four: Wd('four', 1), thoo: Wd('thoothukudi', 1),
    subr: Wd('subramania', 2), bhar: Wd('bharathi', 2), born: Wd('born', 2), y1882: Wd('1882', 2), etta: Wd('ettayapuram', 2), today: Wd('today', 2), district: Wd('district', 2),
    fiery: Wd('fiery', 3), songs: Wd('songs', 3), british: Wd('british', 3), rule: Wd('rule', 3), wanted: Wd('wanted', 3),
  };
  const a2 = t.tamil, a3 = t.poet - 0.05, a4 = t.aazhi, a5 = t.four + 0.2, a6 = L(2), a7 = t.born, a8 = t.etta - 0.15, a9 = t.today - 0.2;
  const a10 = L(3), a11 = t.british - 0.06, a12 = t.wanted - 0.1;

  // A1 · 0.0 HOOK: low angle, the huge grey elephant's trunk sweeps up, the coconut spins straight at camera; KILLED?
  add({ id: 'a1-trunk', at: 0, cam: [460, 900], zoom: 0.1, note: 'low angle elephant vs blood-orange sky, trunk sweeps, coconut spins at camera, KILLED?', draw: (lt) => {
    P.bg(lt, { bands: BLOOD, sun: [300, 520, 170], sunCol: '#F7C27A', horizon: 1480 });
    const kk = t.kill;
    const [sx, sy] = P.shk(lt, 0, 40, 0.55), [kx, ky] = P.shk(lt, kk, 22, 0.4);
    ctx.save(); ctx.translate(sx + kx, sy + ky);
    ctx.translate(540, 1500); ctx.rotate(-0.05 + 0.03 * Math.sin(lt * 1.5)); ctx.translate(-540, -1500);
    // dust ground
    ctx.fillStyle = '#5A2418'; ctx.fillRect(-300, 1480, W + 600, 700); ctx.fillStyle = '#3E1812'; ctx.fillRect(-300, 1560, W + 600, 700);
    // trunk swing: up fast from the first frame, sways, then swings back down before KILLED?
    const sw = lerp(0.35, 1, eo(clamp(lt / 0.35))) - 0.75 * eio(clamp((lt - 0.95) / 0.4)) + 0.04 * Math.sin(lt * 5);
    const tip = elephant(1010, 1520, 1.5, { trunk: sw, ear: 0.5 + 0.4 * Math.sin(lt * 3), lt, flip: true });
    // dust kicked at the feet
    ctx.fillStyle = G.sand; for (let i = 0; i < 6; i++) { const p = (lt * 0.8 + rnd(i)) % 1; ctx.globalAlpha = 0.35 * (1 - p); ctx.beginPath(); ctx.ellipse(500 + rnd(i + 2) * 600 - p * 120, 1500 - p * 60, 60 + p * 90, 20 + p * 20, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    // swing streaks on the back-swing
    const bk = clamp((lt - 0.95) / 0.4); if (bk > 0 && bk < 1) { ctx.save(); ctx.globalAlpha = 0.35 * Math.sin(bk * Math.PI); ctx.strokeStyle = G.cream; ctx.lineWidth = 14; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(330, 820, 380 + k * 60, 2.2 - bk * 0.6, 3.1 - bk * 0.4); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
    // the coconut: launched from the trunk tip at 0.0, spins straight at camera
    const s0 = [250, 470], k = clamp((lt + 0.06) / 0.72);
    if (k < 1) {
      const x = lerp(s0[0], 600, eio(k)), y = lerp(s0[1], 1050, eio(k)), r = lerp(46, 900, Math.pow(k, 2.4));
      ctx.save(); ctx.globalAlpha = 1 - clamp((k - 0.88) / 0.12);
      // motion trail
      for (let j = 1; j <= 3; j++) { const kj = clamp(k - j * 0.06); ctx.globalAlpha *= 0.75; coconut(lerp(s0[0], 600, eio(kj)), lerp(s0[1], 1050, eio(kj)), lerp(46, 900, Math.pow(kj, 2.4)) * 0.96, -(lt - j * 0.04) * 11); }
      ctx.globalAlpha = 1 - clamp((k - 0.88) / 0.12); coconut(x, y, r, -lt * 11); ctx.restore();
    }
    P.burst(s0[0], s0[1], lt, -0.14, { col: G.crimson, r: 460, n: 16 });
    P.burst(s0[0], s0[1], lt, -0.04, { col: G.cream, r: 240, n: 10 });
    P.flash((1 - clamp(lt / 0.18)) * 0.28, G.cream);
    if (tip) P.burst(tip[0], tip[1], lt, kk - 0.02, { col: G.orange, r: 300, n: 12 });
    P.tag('KILLED?', 540, 300, lt, kk, { bg: G.crimson, size: 110, rot: -0.07 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.9 }); cue(0.02, 'swell', { gain: 0.5, dur: 0.9 }); cue(0.05, 'rumble', { gain: 0.6, dur: 0.8 });
  cue(t.kill - 0.35, 'whoosh', { gain: 0.8, pan: -0.4 }); cue(t.kill, 'slam', { gain: 1 });

  // A2 · the teal poet as a silhouette on a huge sun disc, cream song sheets wheel round him like birds
  add({ id: 'a2-sun', at: a2, cam: [540, 860], zoom: 0.12, note: 'teal turbaned figure on sun disc, song sheets wheel round him like birds, ILLUSTRATION', draw: (lt, d) => {
    P.bg(lt, { bands: ['#5E1A2A', '#A0302C', '#D9583A', '#EE8A48'], sun: [540, 800, 400], sunCol: '#F9D98C', horizon: 1300 });
    ctx.fillStyle = PLUM; ctx.beginPath(); ctx.moveTo(-300, 1320); ctx.quadraticCurveTo(540, 1180, 1380, 1320); ctx.lineTo(1380, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    const orb = (i, front) => {
      const a = lt * 2.6 + (i / 14) * TAU, sn = Math.sin(a); if ((sn > 0) !== front) return;
      const rr = 1 + (i % 3) * 0.12, x = 540 + Math.cos(a) * 430 * rr, y = 760 + sn * 200 * rr - (i % 4) * 50 + Math.sin(lt * 3 + i) * 20;
      sheet(x, y, (0.75 + 0.25 * sn) * (0.8 + (i % 3) * 0.15), Math.cos(a) * 0.5, Math.sin(lt * 14 + i * 1.3), 0);
    };
    for (let i = 0; i < 14; i++) orb(i, false);
    bharathi(540, 1255 + sl(lt, 0, 0.35, 120), 1.75, { pose: 'stand', t: lt });
    for (let i = 0; i < 14; i++) orb(i, true);
    P.tag('ILLUSTRATION', 820, 1400, lt, 0.1, { bg: G.ink, size: 30 });
    P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 }); cue(a2 + 0.08, 'sparkle', { gain: 0.5 });

  // A3 · ground level: the elephant's shadow sweeps over the dust, the cream turban drops and rolls (cut away, no contact)
  add({ id: 'a3-turban', at: a3, cam: [540, 1150], zoom: 0.08, note: 'ground level dust, trunk shadow sweeps, cream turban drops + rolls, sheets drift down', draw: (lt) => {
    P.bg(lt, { bands: BLOOD, sun: [220, 760, 120], sunCol: '#F7C27A', horizon: 1000 });
    // the elephant's legs as huge columns far behind
    ctx.fillStyle = P.mix(ELE_DK, '#7E1E26', 0.35); for (const lx of [760, 960]) { ctx.beginPath(); ctx.roundRect(lx + Math.sin(lt * 1.4) * 6, -100, 130, 1140, 30); ctx.fill(); }
    ctx.fillStyle = '#8A4A2A'; ctx.fillRect(-300, 1000, W + 600, 1200);
    ctx.fillStyle = '#7A3E22'; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 3) * W, 1060 + rnd(i + 7) * 380, 90 + rnd(i) * 80, 8);
    // the passing trunk shadow
    const shx = lerp(-700, 1500, eio(clamp(lt / 0.55)));
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#2A1012'; ctx.beginPath(); ctx.ellipse(shx, 1220, 420, 90, -0.1, 0, TAU); ctx.fill(); ctx.restore();
    // turban drops from above, bounces, rolls left
    const land = 0.28, gy = 1200, r = 95;
    let x, y, rot;
    if (lt < land) { const k = lt / land; x = lerp(700, 640, k); y = lerp(-150, gy - r, k * k); rot = lt * 6; }
    else { const u = lt - land, b = Math.abs(Math.sin(u * 9)) * Math.exp(-u * 6) * 120, dist = 420 * (1 - Math.exp(-u * 2.2)); x = 640 - dist; y = gy - r - b; rot = land * 6 - dist / r; }
    turban(x, y, r, rot);
    if (lt > land) { const u = lt - land; ctx.save(); ctx.globalAlpha = 0.5 * (1 - clamp(u / 0.6)); ctx.fillStyle = G.sand; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(640 + (i - 2.5) * 70 * (1 + u * 2), gy - 20 - u * 80 * rnd(i), 50 + u * 90, 22 + u * 20, 0, 0, TAU); ctx.fill(); } ctx.restore(); }
    // song sheets drifting down
    for (let i = 0; i < 6; i++) { const p = clamp(lt * 0.7 + rnd(i) * 0.4); sheet(150 + i * 160 + Math.sin(lt * 3 + i) * 50, lerp(-80, 1150, p) + (i % 2) * 60, 0.8, Math.sin(lt * 4 + i) * 0.7, Math.sin(lt * 9 + i), 0); }
    P.burst(640, gy - 40, lt, land, { col: G.cream, r: 200, n: 10 });
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a3, 'whoosh', { gain: 0.7, pan: 0.3 }); cue(a3 + 0.28, 'thud', { gain: 0.8 }); cue(a3 + 0.45, 'tock', { gain: 0.4 }); cue(a3 + 0.6, 'tock', { gain: 0.25 });

  // A4 · "Aazhi thirty eight, stop four": Thoothukudi coast poster (pale sea, salt pans, palmyras) + mini map + STOP 4/38
  add({ id: 'a4-mini', at: a4, cam: [540, 900], zoom: 0.06, note: 'Thoothukudi coast: pale sea, white salt pans, palmyras + mini map card + STOP 4/38 ticket', draw: (lt, d) => {
    P.bg(lt, { bands: DAY, sun: [820, 300, 110], horizon: 560 });
    P.sea(560, lt, { cols: ['#A8D3CE', '#8CC2BE', '#72B0AE'], amp: 8, gap: 50 });
    ctx.fillStyle = G.sand; ctx.fillRect(-300, 720, W + 600, 70); P.foam(724, lt);
    saltPans(790, 1500, lt, -lt * 60);
    for (const [x, s, y] of [[60, 1.0, 1560], [990, 1.1, 1580], [230, 0.55, 800], [880, 0.5, 795]]) palmyra(x + sl(lt, 0.05, 0.45, x < 540 ? -300 : 300) - lt * 20, y, s, lt, x < 540 ? G.palmDk : '#24402E');
    drawMini(ctx, TNS.TN, { ep: 4, lt, d, y: 700, h: 640 });
    P.ticket(540, 1270, lt, t.stop - a4, 4);
    P.grain(); P.border();
  } });
  cue(a4, 'zip', { gain: 0.6 }); cue(a4 + 0.3, 'sparkle', { gain: 0.6 }); cue(t.stop, 'pop', { gain: 0.8 }); cue(t.stop + 0.3, 'tock', { gain: 0.8 });

  // A5 · map zooms into Thoothukudi district
  add({ id: 'a5-zoom', at: a5, zoom: 0.03, note: 'drawZoom to Thoothukudi', draw: (lt, d) => { drawZoom(ctx, TNS.TN, { ep: 4, lt, d }); } });
  cue(a5, 'whoosh', { gain: 0.7 }); cue(a5 + 0.45, 'sparkle', { gain: 0.7 }); cue(t.thoo + 0.3, 'bell', { gain: 0.6 });

  // A6 · dawn at Ettayapuram: low laterite palace wall, palmyras, black-soil field; a small teal child walks in. BHARATHI
  add({ id: 'a6-village', at: a6, cam: [500, 1000], zoom: 0.08, note: 'dawn Ettayapuram: laterite palace wall, palmyras, black soil; teal child walks in, BHARATHI + ILLUSTRATION', draw: (lt, d) => {
    P.bg(lt, { bands: DAWN, sun: [760, 700, 170], horizon: 960 });
    for (let i = 0; i < 7; i++) palmyra(80 + i * 160 + (i % 2) * 40, 900 + sl(lt, 0.05 + i * 0.03, 0.45, 260), 0.55 + (i % 3) * 0.08, lt, '#5A3A3A');
    palaceWall(540, 1060 + sl(lt, 0, 0.45, 300), 0.62, lt, 0.3);
    blackSoil(1060, lt, -lt * 40);
    ctx.fillStyle = '#C9A06A'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(540, 1200, 1380, 1270); ctx.lineTo(1380, 1320); ctx.quadraticCurveTo(540, 1260, -300, 1310); ctx.closePath(); ctx.fill();
    const cx = lerp(-60, 470, eo(clamp(lt / (d * 0.95))));
    bharathi(cx, 1290, 0.62, { pose: 'march', t: lt * 1.3 });
    for (const [x, s] of [[-20, 1.15], [1080, 1.05]]) palmyra(x + sl(lt, 0.1, 0.5, x < 540 ? -400 : 400), 1600, s, lt, G.palmDk);
    P.tag('BHARATHI', 540, 330, lt, t.bhar - a6, { bg: TEAL, size: 76 });
    P.tag('ILLUSTRATION', 800, 1400, lt, 0.3, { bg: G.ink, size: 30 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.8 }); cue(a6 + 0.2, 'swell', { gain: 0.4, dur: 1 }); cue(t.bhar, 'pop', { gain: 0.8 });

  // A7 · BORN 1882: the child's silhouette walks a field ridge across a huge rising sun, palmyras sliding past in front
  add({ id: 'a7-1882', at: a7, cam: [540, 900], zoom: 0.08, note: 'child silhouette walks a ridge across a huge rising sun, palmyra parallax, BORN 1882 title', draw: (lt, d) => {
    const sy = lerp(1060, 900, eo(clamp(lt / d)));
    P.bg(lt, { bands: DAWN, sun: [540, sy, 340], sunCol: G.sunHot, horizon: 1180 });
    ctx.fillStyle = SOIL; ctx.beginPath(); ctx.moveTo(-300, 1200); ctx.quadraticCurveTo(540, 1150, 1380, 1200); ctx.lineTo(1380, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    blackSoil(1300, lt, lt * 60);
    const cx = lerp(820, 360, clamp(lt / d));
    P.person(cx, 1185, 0.95, { col: TEAL_DK, hat: 'turban', hatCol: G.cream, pose: 'march', t: lt * 1.3, flip: true });
    for (const x0 of [-60, 1130]) palmyra(x0 + lt * 70, 1720, 1.2, lt, '#2A1E1E');
    const k = t.y1882 - a7;
    P.burst(540, 450, lt, k, { col: G.orange, r: 360, n: 14 });
    P.title('BORN', 540, 300, 96, G.cream, { a: lt > k - 0.25 ? 1 : 0, sc: P.pop(lt, k - 0.25, 0.3), shadow: G.lateriteDk, track: 12 });
    P.title('1882', 540, 450, 210, G.cream, { sc: P.pop(lt, k, 0.3), rot: -0.04, a: lt > k ? 1 : 0, shadow: G.lateriteDk });
    P.grain(); P.border();
  } });
  cue(a7, 'whoosh', { gain: 0.6 }); cue(t.y1882, 'slam', { gain: 0.85 }); cue(t.y1882 + 0.05, 'bell', { gain: 0.4 });

  // A8 · ETTAYAPURAM: close on the palace wall, the lamp-lit gateway glows; the child passes in front
  add({ id: 'a8-gate', at: a8, cam: [540, 1000], zoom: 0.09, note: 'close laterite palace wall slides in, lamp-lit gateway glows, child passes; ETTAYAPURAM', draw: (lt, d) => {
    P.bg(lt, { bands: DAWN, sun: [200, 420, 120], horizon: 700 });
    palaceWall(540 + sl(lt, 0, 0.45, 700), 1260, 1.45, lt, inn(lt, 0.2, 0.5));
    ctx.fillStyle = SOIL; ctx.fillRect(-300, 1260, W + 600, 700);
    ctx.save(); ctx.globalAlpha = 0.35 * inn(lt, 0.2, 0.5); ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.moveTo(424, 1260); ctx.lineTo(656, 1260); ctx.lineTo(820, 1700); ctx.lineTo(260, 1700); ctx.closePath(); ctx.fill(); ctx.restore();
    const cx = lerp(980, 160, clamp(lt / d));
    bharathi(cx, 1330, 0.85, { pose: 'march', t: lt * 1.3, flip: true });
    palmyra(1060 - lt * 50, 1650, 1.2, lt, G.palmDk);
    P.tag('ETTAYAPURAM', 540, 300, lt, t.etta - a8, { bg: G.laterite, size: 70 });
    P.grain(); P.border();
  } });
  cue(a8, 'slide', { gain: 0.7, pan: 0.4 }); cue(t.etta, 'pop', { gain: 0.8 });

  // A9 · pull back over the black-soil fields: village wall, palmyra groves, salt pans and the sea far off. THOOTHUKUDI DISTRICT
  add({ id: 'a9-district', at: a9, cam: [540, 960], zoom: 0.02, note: 'pull-back: black-soil furrows -> village wall, palmyra groves, salt pans + sea far off; THOOTHUKUDI DISTRICT', draw: (lt, d) => {
    const z = lerp(1.9, 1, eio(clamp(lt / (d * 0.85))));
    ctx.save(); ctx.translate(540, 1150); ctx.scale(z, z); ctx.translate(-540, -1150);
    P.bg(lt, { bands: ['#F6E2B0', '#F1C68E', '#E9A46E'], sun: [860, 420, 90], horizon: 640 });
    P.sea(600, lt, { cols: ['#9CCBC6', '#7FB8B4'], amp: 5, gap: 30 });
    saltPans(660, 760, lt, lt * 20);
    ctx.fillStyle = '#6E5A46'; ctx.fillRect(-300, 760, W + 600, 140);
    for (let i = 0; i < 16; i++) palmyra(rnd(i + 21) * 1200 - 60, 840 + rnd(i + 5) * 80, 0.22 + rnd(i) * 0.1, lt, '#3A3A30');
    palaceWall(330, 930, 0.3, lt, 0.4);
    blackSoil(930, lt, lt * 30);
    bharathi(540, 1150, 0.3, { pose: 'march', t: lt * 1.3 });
    ctx.restore();
    for (const [x, s] of [[-30, 1.25], [1110, 1.15]]) palmyra(x + sl(lt, 0.3, 0.6, x < 540 ? -400 : 400), 1680, s, lt, '#241A1A');
    P.tag('THOOTHUKUDI DISTRICT', 540, 300, lt, t.district - a9, { bg: G.ink, size: 52 });
    P.grain(); P.border();
  } });
  cue(a9, 'whoosh', { gain: 0.5 }); cue(t.district, 'pop', { gain: 0.8 }); cue(t.district + 0.1, 'sparkle', { gain: 0.4 });

  // A10 · the grown teal poet on a stage-like rock raises an arm: song sheets arc out and catch fire-colour. FIERY SONGS
  add({ id: 'a10-fiery', at: a10, cam: [540, 820], zoom: 0.1, note: 'grown teal figure on rock stage raises arm, sheets arc out and turn flame-coloured; faceless crowd; FIERY SONGS', draw: (lt) => {
    P.bg(lt, { bands: DUSKF, sun: [540, 980, 260], sunCol: '#F6B062', horizon: 1100 });
    ctx.fillStyle = PLUM; ctx.beginPath(); ctx.moveTo(180, 1300); ctx.lineTo(250, 1090); ctx.lineTo(420, 1060); ctx.lineTo(700, 1062); ctx.lineTo(850, 1100); ctx.lineTo(910, 1300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3E2236'; ctx.fillRect(250, 1060, 450, 16);
    const up = lt > 0.12;
    bharathi(540, 1068, 1.25, { pose: up ? 'raise' : 'stand', t: lt });
    const hx = 540 + 70 * 1.25, hy = 1068 - 380 * 1.25;
    for (let i = 0; i < 14; i++) {
      const t0 = 0.1 + i * 0.055, p = clamp((lt - t0) / 1.0); if (p <= 0) continue;
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.35 + (i >> 1) * 0.16), dist = eo(p) * (520 + rnd(i) * 180);
      const x = hx + Math.cos(a) * dist, y = hy + Math.sin(a) * dist * 0.75 + p * p * 260;
      sheet(x, y, 0.75 + p * 0.35, Math.sin(lt * 6 + i) * 0.5 + a * 0.3, Math.sin(lt * 12 + i), clamp(p * 1.4 - 0.1));
    }
    // faceless listeners: rows of head-and-shoulder silhouettes
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
      const x = 20 + i * 130 + r * 65, y = 1400 + r * 70 + Math.sin(lt * 4 + i) * 4; ctx.fillStyle = r ? '#1A0E18' : '#26142A';
      ctx.beginPath(); ctx.ellipse(x, y + 60, 62, 50, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 10, 30, 0, TAU); ctx.fill();
    }
    P.tag('FIERY SONGS', 540, 290, lt, t.fiery - a10, { bg: G.crimson, size: 72, rot: -0.05 });
    P.grain(); P.border();
  } });
  cue(a10, 'swell', { gain: 0.6, dur: 1 }); cue(t.fiery, 'sizzle', { gain: 0.7 }); cue(t.fiery + 0.05, 'pop', { gain: 0.7 }); cue(t.songs, 'whoosh', { gain: 0.5 });

  // A11 · navy-coated officials slide in from both sides, each reading a glowing song sheet; more sheets drift down
  add({ id: 'a11-officials', at: a11, cam: [540, 950], zoom: 0.07, note: 'navy-coated officials slide in from both sides reading song sheets, colonial office wall', draw: (lt) => {
    P.bg(lt, { bands: ['#E9D9B6', '#DCC8A0'], sun: null, horizon: 1300 });
    ctx.fillStyle = WALL; ctx.fillRect(-300, 160, W + 600, 1200);
    for (const wx of [200, 540, 880]) { ctx.fillStyle = WALL_DK; ctx.beginPath(); ctx.moveTo(wx - 100, 1000); ctx.lineTo(wx - 100, 560); ctx.arc(wx, 560, 100, Math.PI, 0); ctx.lineTo(wx + 100, 1000); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2B3550'; ctx.beginPath(); ctx.moveTo(wx - 76, 980); ctx.lineTo(wx - 76, 566); ctx.arc(wx, 566, 76, Math.PI, 0); ctx.lineTo(wx + 76, 980); ctx.closePath(); ctx.fill();
      ctx.fillStyle = WALL_DK; ctx.fillRect(wx - 4, 500, 8, 480); ctx.fillRect(wx - 76, 760, 152, 8); }
    ctx.fillStyle = '#8C6A48'; ctx.fillRect(-300, 1320, W + 600, 800); ctx.fillStyle = '#7A5A3C'; ctx.fillRect(-300, 1320, W + 600, 14);
    // falling sheets (flame-edged)
    for (let i = 0; i < 7; i++) { const p = clamp(lt * 0.65 + rnd(i + 40) * 0.5); sheet(100 + i * 150 + Math.sin(lt * 2.5 + i) * 40, lerp(-80, 1250, p), 0.7, Math.sin(lt * 3 + i) * 0.6, Math.sin(lt * 8 + i), 0.55); }
    const offs = [[-1, 120, 0], [-1, 330, 0.08], [1, 750, 0.04], [1, 960, 0.12]];
    offs.forEach(([sd, x0, dl], i) => {
      const x = x0 + sl(lt, dl, 0.5, sd * 640), y = 1400 + (i % 2) * 20, s = 1.15;
      P.person(x, y, s, { col: G.navy, hat: 'cap', pose: 'stand', t: lt, flip: sd > 0 });
      // held sheet in front of the head: both arms up to it
      const shx = x - sd * 92, shy = y - 330 * s + Math.sin(lt * 3 + i) * 6;
      ctx.strokeStyle = G.navy; ctx.lineWidth = 26; ctx.lineCap = 'round';
      for (const ax of [-40, 40]) { ctx.beginPath(); ctx.moveTo(x + ax * s, y - 262 * s); ctx.lineTo(shx + ax * 0.5, shy + 50); ctx.stroke(); }
      sheet(shx, shy, 1.35, sd * -0.12, 1, 0.12 + 0.05 * Math.sin(lt * 7 + i));
    });
    P.grain(); P.border();
  } });
  cue(a11, 'slide', { gain: 0.8, pan: -0.5 }); cue(a11 + 0.06, 'slide', { gain: 0.8, pan: 0.5 }); cue(t.rule, 'drum', { gain: 0.6 });

  // A12 · WANTED: a blank cream poster with only a big teal turban silhouette slams onto the wall
  add({ id: 'a12-wanted', at: a12, cam: [540, 800], zoom: 0.1, note: 'blank cream WANTED poster with a big teal turbaned silhouette slams on a wall; navy shadow passes', draw: (lt, d) => {
    P.bg(lt, { bands: ['#D7B98A', '#C9A577'], sun: null, horizon: 1400 });
    ctx.fillStyle = '#CDAE80'; ctx.fillRect(-300, -300, W + 600, 1700);
    ctx.fillStyle = '#B8976A'; for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) ctx.fillRect(c * 220 - 80 + (r % 2) * 110, r * 120 - 40, 210, 6);
    ctx.fillStyle = '#5A4232'; ctx.fillRect(-300, 1400, W + 600, 800);
    const k = 0.1, s = lt < k ? 0 : lerp(1.7, 1, eob(clamp((lt - k) / 0.22)));
    const [sx, sy] = P.shk(lt, k + 0.18, 28, 0.4);
    P.burst(540, 760, lt, k + 0.16, { col: G.crimson, r: 560, n: 16 });
    if (s > 0) {
      ctx.save(); ctx.translate(540 + sx, 780 + sy); ctx.rotate(-0.035 + Math.sin(lt * 2) * 0.004); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(28,26,34,0.4)'; ctx.fillRect(-300 + 16, -400 + 20, 600, 800);
      ctx.fillStyle = G.cream; ctx.fillRect(-300, -400, 600, 800);
      // a flapping lower-right corner
      const fl = 0.5 + 0.5 * Math.sin(lt * 7); ctx.fillStyle = '#E2D5B4'; ctx.beginPath(); ctx.moveTo(300, 400); ctx.lineTo(300 - 70, 400); ctx.lineTo(300 - 10 * fl, 400 - 60 - 20 * fl); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 10; ctx.strokeRect(-270, -370, 540, 740);
      P.title('WANTED', 0, -270, 100, G.crimson, { shadow: null, track: 6 });
      // big teal turbaned silhouette (faceless bust)
      ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(-210, 330); ctx.quadraticCurveTo(-200, 120, 0, 110); ctx.quadraticCurveTo(200, 120, 210, 330); ctx.closePath(); ctx.fill();
      ctx.fillRect(-42, 60, 84, 70); ctx.beginPath(); ctx.ellipse(0, 10, 92, 108, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -80, 128, 72, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-18, -120, 98, 50, -0.12, 0, TAU); ctx.fill();
      ctx.strokeStyle = TEAL_DK; ctx.lineWidth = 8; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(0, -80 - j * 18, 118 - j * 14, 54 - j * 6, -0.08, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
      // paste nails / blobs at the corners
      ctx.fillStyle = G.ink; for (const [cx, cy] of [[-272, -372], [272, -372], [-272, 372]]) { ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    P.flash(lt > k + 0.16 ? (1 - clamp((lt - k - 0.16) / 0.15)) * 0.35 : 0, G.cream);
    // a navy official's shadow passes in the foreground
    const px = lerp(-400, 1500, clamp((lt - 0.55) / (d - 0.5)));
    ctx.save(); ctx.globalAlpha = 0.55; P.person(px, 1900, 2.2, { col: '#141B30', hat: 'cap', pose: 'march', t: lt }); ctx.restore();
    P.grain(); P.border();
  } });
  cue(a12, 'whoosh', { gain: 0.7 }); cue(t.wanted + 0.08, 'slam', { gain: 1 }); cue(t.wanted + 0.12, 'thud', { gain: 0.6 }); cue(Wd('man', 3) + 0.2, 'drum', { gain: 0.4 });
}

const inn = (lt, t0, d = 0.5) => P.inn(lt, t0, d);
