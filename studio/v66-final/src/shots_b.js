// v66 part B: lines 4-6 + silent beat 1 (L(4)=15.018 -> L(7)=24.555). AAZHI 38 #34 Tirupathur: the Battle of Ambur (1749).
// b1-rival  dusk over a dry pale-sand river bed: the small faceless old Nawab on the low left bank, the rival (Chanda Sahib)
//           on a bare granite boulder on the right, flipped to face him; far on the horizon a flat gold city wall with a gate
//           (ARCOT label); a thin gold dashed line draws from the gate to each figure (KEEP ARCOT, RIVAL: CHANDA SAHIB).
// b2-army   high wide: the Nawab's huge army spreads over the green plain (dark-green mass of tiny figures + horsemen dots,
//           dust), three big kettle drums boom on the near ridge (HUGE ARMY, small ~20,000 IN MOST ACCOUNTS).
// b3-drill  close, low, battle sky: the small drill drum in front, sticks in crisp perfect pairs every 0.5 s; behind it a
//           short line of off-white French soldiers levels muskets together on a beat (FRENCH MUSKETS, AND DRILL, ~400
//           EUROPEANS). SILENT BEAT 23.56-24.56 (same shot): no cues, no new tags, muskets stay levelled, sticks raised and
//           still, only a thin wisp of smoke from one musket lock, slow extra push.
// Rules: faceless people, no flags/banners/emblems/symbols, no elephants, no blood; deterministic (rnd only).
import * as P from './poster.js';
import { C, kettleDrum, drillDrum, nawab, rival, frenchLine, smokeCurtain, valley } from './shots_a.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const mix = P.mix;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const fract = (v) => v - Math.floor(v);
function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
function rect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
function ell(x, y, rx, ry, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fill(); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function softPuff(x, y, r, col, a) {
  alpha(a, () => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + rnd(x * 0.01 + i); ctx.moveTo(x + Math.cos(an) * r * 0.45 + r * 0.6, y + Math.sin(an) * r * 0.25); ctx.arc(x + Math.cos(an) * r * 0.45, y + Math.sin(an) * r * 0.25, r * 0.6, 0, TAU); } ctx.fill(); });
}

// ======================================================================= b1: two claimants across the dry river bed
const HZ1 = 860;
function cityWall(x, y, w, h, col) {
  // flat gold silhouette: a long plain wall with simple crenels, a taller gate block with an arched opening (no bastions, no flags)
  rect(x - w / 2, y - h, w, h, col);
  for (let i = 0; i < Math.floor(w / 26); i++) rect(x - w / 2 + 4 + i * 26, y - h - 12, 14, 12, col);
  const gw = h * 1.5, gh = h * 1.7;
  rect(x - gw / 2, y - gh, gw, gh, col);
  for (let i = 0; i < 4; i++) rect(x - gw / 2 + 4 + i * (gw - 8) / 3.5, y - gh - 12, 12, 12, col);
  const dk = mix(col, '#5A2A30', 0.55);
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(x - gw * 0.22, y); ctx.lineTo(x - gw * 0.22, y - gh * 0.42); ctx.arc(x, y - gh * 0.42, gw * 0.22, Math.PI, 0); ctx.lineTo(x + gw * 0.22, y); ctx.closePath(); ctx.fill();
}
function boulder(x, y, w, h) {
  const base = mix(C.hill[0], C.dusk[1], 0.3), hi = mix(C.hill[1], C.dusk[0], 0.25), sh = mix(C.hill[0], '#2A1A24', 0.45);
  ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.5, y - h * 0.8, x - w * 0.2, y - h * 1.02, x + w * 0.05, y - h);
  ctx.bezierCurveTo(x + w * 0.35, y - h * 0.98, x + w * 0.52, y - h * 0.6, x + w / 2, y); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  // dusk light from the left on its flank, shade on the right
  ell(x - w * 0.28, y - h * 0.62, w * 0.3, h * 0.42, hi);
  ell(x + w * 0.42, y - h * 0.3, w * 0.3, h * 0.7, sh);
  ctx.restore();
  ell(x, y + 6, w * 0.56, 16, 'rgba(40,20,30,0.3)');
}
function dashed(x0, y0, x1, y1, p, lt) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120;
  const q = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([18, 16]); ctx.lineDashOffset = -lt * 40;
  const path = () => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = q((i / 40) * p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
  path(); ctx.strokeStyle = 'rgba(60,20,30,0.45)'; ctx.lineWidth = 11; ctx.stroke();
  path(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
  const [hx, hy] = q(p); ell(hx, hy, 10, 10, '#FFE6A8');
}
function drawB1(lt, d) {
  const tK = Wd('keep', 4) - L(4), tC = Wd('Chanda', 4) - L(4);
  valley(lt, { sky: 'dusk', horizon: HZ1, river: false, sun: [820, 600, 120], pan: -lt * 6 });
  // the far city wall on the horizon (flat gold silhouette), haze line under it
  const gx = 540, gy = HZ1 + 8;
  alpha(0.35, () => rect(-300, HZ1 - 30, W + 600, 50, mix(C.dusk[0], C.sand, 0.4)));
  cityWall(gx, gy, 330, 46, mix(C.gold, C.dusk[0], 0.12));
  // the dry Palar bed: a wide pale-sand band across the frame, a thin teal trickle, ripples
  const by0 = 1090, by1 = 1330;
  ctx.fillStyle = mix(C.sand, C.dusk[0], 0.12); ctx.beginPath(); ctx.moveTo(-300, by0 + 30);
  for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, by0 + Math.sin(x * 0.006 + 0.4) * 24);
  for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, by1 + Math.sin(x * 0.005 + 2) * 22);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.strokeStyle = mix(C.sand, '#8A5A40', 0.25); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const yy = by0 + 50 + (i % 4) * 50, xx = rnd(i * 3.3) * W; ctx.beginPath(); ctx.moveTo(xx - 70, yy); ctx.quadraticCurveTo(xx, yy - 8, xx + 70, yy); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 30) { const y = 1215 + Math.sin(x * 0.009 + 1.2) * 20; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = mix(C.river, C.dusk[1], 0.2); ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.45)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // near banks: low left bank (Nawab), darker foreground
  const bankL = mix(C.field[0], C.dusk[1], 0.35);
  poly([[-300, 1150], [120, 1135], [340, 1160], [420, 1210], [-300, 1230]], bankL);
  rect(-300, 1330, W + 600, 700, mix(C.field[0], C.dusk[1], 0.5));
  poly([[-300, 1340], [W + 300, 1310], [W + 300, 1400], [-300, 1400]], mix(C.field[0], C.dusk[1], 0.42));
  // the rival's boulder on the right
  boulder(830, 1250, 380, 230);
  // figures (dusk tint) + slight warm rim from the sun side
  const nx = 220, ny = 1160, rx = 830, ry = 1040;
  nawab(nx, ny, 0.6, lt, { pose: 'look', tint: [C.dusk[1], 0.18] });
  rival(rx, ry, 0.6, lt, { flip: true, pose: lt > tC ? 'point' : 'stand', tint: [C.dusk[1], 0.18] });
  // gold dashed claims: gate -> Nawab (from 'keep'), gate -> rival (from 'Chanda')
  dashed(gx - 6, gy - 70, nx + 10, ny - 330, eio(seg(lt, tK - 0.1, tK + 0.8)), lt);
  dashed(gx + 6, gy - 70, rx - 4, ry - 330, eio(seg(lt, tC - 0.1, tC + 0.7)), lt);
  P.tag('ARCOT', gx, gy - 160, lt, 0.25, { size: 34, bg: C.ink, fg: C.gold, rot: 0.02 });
  P.tag('KEEP ARCOT', 540, 300, lt, tK, { size: 72, bg: C.nawab, rot: -0.03 });
  P.tag('RIVAL: CHANDA SAHIB', 560, 1420 - 30, lt, tC, { size: 54, bg: C.rival, rot: 0.03 });
  P.vignette(0.42);
}

// ======================================================================= b2: the huge army
const HZ2 = 640;
const B2BEAT = [0.06, 1.06];
function drawB2(lt, d) {
  const tH = Wd('huge', 5) - L(5);
  valley(lt + 3, { sky: 'gold', horizon: HZ2, sun: [860, 420, 110], pan: lt * 8, smoke: 0.15, river: false });
  // the army: two great masses filling the plain, horsemen dots among them, swaying slowly forward
  const sw = lt * 6;
  const army = (x, y, w, h, n, seed, sc) => {
    const col = '#24402F';
    for (let i = 0; i < n; i++) {
      const u = rnd(i * 1.7 + seed), v = rnd(i * 2.9 + seed * 3); // v 0 far .. 1 near
      const dpt = 0.3 + 0.7 * v, hh = (10 + 26 * dpt) * sc;
      const px = x + (u - 0.5) * w * (0.7 + 0.3 * v) + Math.sin(lt * 2 + i) * 1.2 + sw * dpt;
      const py = y - (1 - v) * h;
      const c = mix(col, '#0E1A14', (1 - v) * 0.25);
      if (i % 6 === 0) { // horseman
        ell(px, py - hh * 0.45, hh * 0.55, hh * 0.22, c); rect(px - hh * 0.45, py - hh * 0.45, hh * 0.1, hh * 0.45, c); rect(px + hh * 0.35, py - hh * 0.45, hh * 0.1, hh * 0.45, c);
        rect(px - hh * 0.08, py - hh * 0.95, hh * 0.18, hh * 0.4, c); ell(px, py - hh * 1.05, hh * 0.1, hh * 0.1, c);
      } else {
        rect(px - hh * 0.11, py - hh * 0.8, hh * 0.22, hh * 0.8, c); ell(px, py - hh * 0.9, hh * 0.12, hh * 0.12, c);
        if (i % 3 === 0) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.2, hh * 0.05); ctx.beginPath(); ctx.moveTo(px + hh * 0.18, py); ctx.lineTo(px + hh * 0.2, py - hh * 1.5); ctx.stroke(); }
      }
    }
  };
  // ground stain under the mass
  alpha(0.45, () => { ctx.fillStyle = '#3C5A36'; ctx.beginPath(); ctx.moveTo(-300, HZ2 + 40); ctx.bezierCurveTo(200, HZ2 + 10, 800, HZ2 + 20, W + 300, HZ2 + 60); ctx.lineTo(W + 300, 1120); ctx.lineTo(-300, 1140); ctx.closePath(); ctx.fill(); });
  // dust kicked up behind and over the mass
  for (let i = 0; i < 8; i++) softPuff(fract(rnd(i * 4.1) + lt * 0.02) * (W + 400) - 200, HZ2 + 30 + rnd(i * 2.2) * 60, 120 + rnd(i) * 60, '#E8CFA0', 0.4);
  // far edge of the host: a solid dark band so the mass reads as one carpet to the horizon
  alpha(0.85, () => { ctx.fillStyle = '#2C4632'; ctx.beginPath(); ctx.moveTo(-300, HZ2 + 40); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, HZ2 + 34 - 6 * Math.abs(Math.sin(x * 0.31))); ctx.lineTo(W + 300, HZ2 + 70); ctx.lineTo(-300, HZ2 + 70); ctx.closePath(); ctx.fill(); });
  army(540, HZ2 + 170, 1500, 140, 520, 3, 0.75);
  army(540, HZ2 + 360, 1500, 200, 520, 7, 1.0);
  army(540, 1130, 1500, 220, 420, 11, 1.25);
  // the near ridge (dark, warm-lit top edge)
  const rc = mix(C.field[0], '#2A2018', 0.55);
  ctx.fillStyle = mix(C.field[1], C.gold, 0.35); ctx.beginPath(); ctx.moveTo(-300, 1300);
  for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, 1180 + Math.sin(x * 0.004 + 0.6) * 30 - 6);
  ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(-300, 1300);
  for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, 1192 + Math.sin(x * 0.004 + 0.6) * 30);
  ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  // three kettle drums booming on the ridge (slightly staggered strikes)
  const drums = [[175, 1440, 0.5, 0.05], [540, 1460, 0.56, 0], [905, 1440, 0.5, 0.1]];
  for (const [x, y, s, off] of drums) kettleDrum(x, y, s, lt, { beat: B2BEAT.map((b) => b + off) });
  // boom: a soft shake-free pulse of warm light on the ridge per beat
  for (const b of B2BEAT) { const k = lt - b; if (k >= 0 && k < 0.5) alpha((1 - k / 0.5) * 0.18, () => rect(-300, -300, W + 600, H + 600, '#FFE2A8')); }
  P.tag('HUGE ARMY', 540, 280, lt, tH, { size: 100, bg: C.nawab, rot: -0.03 });
  P.tag('~20,000 IN MOST ACCOUNTS', 540, 420, lt, tH + 0.25, { size: 36, bg: C.ink, fg: C.cream, rot: 0.02 });
  P.vignette(0.38);
}

// ======================================================================= b3: French muskets, and drill (+ silent beat 1)
const HZ3 = 1210;
const B3BEAT = [0.14, 0.64, 1.14, 1.64, 2.14]; // pairs every 0.5 s; 2.14 lands on 'drill'; last tock (2.26) before the silence
const B3LEVEL = 1.14; // muskets level together on this beat
function wisp(x, y, lt, t0) {
  // a thin wisp of smoke curling up from one musket lock
  const k = seg(lt, t0, t0 + 0.8); if (k <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let j = 0; j < 2; j++) {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, yy = y - u * 300 * k, xx = x + Math.sin(u * 5 + lt * 1.1 + j) * 18 * u + u * 30;
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.strokeStyle = j ? 'rgba(244,236,216,0.35)' : 'rgba(216,210,196,0.75)'; ctx.lineWidth = j ? 12 : 5; ctx.stroke();
  }
  ctx.restore();
}
// a faceless French drummer standing behind the drill drum, his hands on the stick grips (drum drawn with hands:false)
function drummer(x, y, s, lt, tS) {
  const th = -0.1, cs = Math.cos(th), sn = Math.sin(th);
  const grip = (sx) => { const gx = sx * 200, gy = -190; return [x + (gx * cs - gy * sn) * s, y + (gx * sn + gy * cs) * s]; };
  const coat = C.frCoat, coatDk = mix(C.frCoat, '#000000', 0.18), sleeve = mix(C.frCoat, '#8A8070', 0.12);
  const bx = x - 10, sh = y - 470, breath = Math.sin(lt * 1.5) * 2;
  // legs (gaiters) below the drum
  for (const lx of [-34, 34]) { rect(bx + lx - 15, y - 60, 30, 140, '#DCD5C2'); rect(bx + lx - 17, y + 20, 34, 70, C.gaiter); }
  // coat
  poly([[bx - 70, sh + 10 + breath], [bx + 70, sh + 10 + breath], [bx + 80, y - 150], [bx + 110, y + 10], [bx - 110, y + 10], [bx - 80, y - 150]], coat);
  poly([[bx - 110, y + 10], [bx - 80, y - 150], [bx - 30, y - 150], [bx - 46, y + 10]], coatDk);
  poly([[bx - 40, sh + 20], [bx + 40, sh + 20], [bx + 8, sh + 190]], C.frBlue); // plain blue facings (no emblem)
  // head (faceless) + black tricorn
  rect(bx - 16, sh - 30 + breath, 32, 40, C.skin);
  ell(bx + 4, sh - 70 + breath, 42, 44, C.skin);
  poly([[bx - 70, sh - 86 + breath], [bx - 16, sh - 150 + breath], [bx + 22, sh - 134 + breath], [bx + 74, sh - 94 + breath], [bx + 8, sh - 102 + breath]], C.ink);
  // arms: shoulder -> elbow -> hand at the grip (follow the sticks as they lift)
  const arms = [-1, 1].map((sx) => { const [gx, gy] = grip(sx), s0 = [bx + sx * 62, sh + 30]; return { sx, gx, gy, s0, el: [bx + sx * 150, (s0[1] + gy) / 2 + 30] }; });
  // sleeves behind the sticks
  for (const { sx, gx, gy, s0, el } of arms) {
    ctx.strokeStyle = sleeve; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...s0); ctx.lineTo(...el); ctx.lineTo(gx - sx * 8, gy - 26); ctx.stroke();
    ctx.strokeStyle = C.frBlue; ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(gx - sx * 22 + (el[0] - gx) * 0.12, gy - 40); ctx.lineTo(gx - sx * 10, gy - 22); ctx.stroke();
  }
  // the drum + sticks in front, then the hands round the grips
  // (the kit's strap runs up-left to an unseen wearer; here the drummer is visible, so hide its upper half above his elbow)
  const sx0 = x - 90 * s, sy0 = y - 40 * s, sx1 = x - 260 * s, sy1 = y - 520 * s, cut = y - 340 * s;
  const at = (yy) => sx1 + (yy - sy1) * (sx0 - sx1) / (sy0 - sy1);
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, H + 800);
  ctx.moveTo(at(sy1 - 60) - 50, sy1 - 60); ctx.lineTo(at(sy1 - 60) + 50, sy1 - 60); ctx.lineTo(at(cut) + 30, cut); ctx.lineTo(at(cut) - 30, cut); ctx.closePath();
  ctx.clip('evenodd');
  drillDrum(x, y, s, lt, { beat: B3BEAT, freeze: tS, hands: false });
  ctx.restore();
  for (const { gx, gy } of arms) ell(gx, gy, 22, 22, C.skin);
}
function drawB3(lt, d) {
  const tF = Wd('French', 6) - L(6), tD = Wd('drill', 6) - L(6), tS = Le(6) - L(6);
  // extra slow push during the silent beat
  const push = 1 + 0.035 * eio(seg(lt, tS, d));
  ctx.save(); ctx.translate(600, 900); ctx.scale(push, push); ctx.translate(-600, -900);
  valley(lt + 5, { sky: 'battle', horizon: HZ3, sun: [820, 560, 110], river: false, smoke: 0.45 });
  // far smoke bank low on the horizon (the battle to come)
  smokeCurtain(-200, HZ3 + 20, W + 400, 200, lt, { grow: 1, a: 0.55 });
  // the near ground (low camera)
  rect(-300, 1330, W + 600, 900, mix(C.field[0], '#3A3020', 0.35));
  poly([[-300, 1325], [W + 300, 1300], [W + 300, 1350], [-300, 1360]], mix(C.field[1], C.battle[0], 0.3));
  // the line: 4 soldiers, big, levelling muskets together on the beat
  const aim = eo(seg(lt, B3LEVEL, B3LEVEL + 0.2));
  frenchLine(600, 1340, 4, 175, 1.15, lt, { aim });
  // match-cord / lock wisp from the third soldier (only once all is still)
  wisp(600 + 2 * 175 + 30, 1340 - 265, lt, tS - 0.2);
  // the drill drum close to camera, lower left, sticks in crisp pairs; stays still in the silent beat
  drummer(370, 1400, 1.05, lt, tS);
  ctx.restore();
  P.tag('FRENCH MUSKETS', 560, 300, lt, tF, { size: 76, bg: C.frBlue, rot: -0.03 });
  P.tag('AND DRILL', 600, 450, lt, tD, { size: 70, bg: C.crimson, rot: 0.03 });
  P.tag('~400 EUROPEANS', 600, 560, lt, tD + 0.25, { size: 36, bg: C.ink, fg: C.cream, rot: -0.02 });
  P.vignette(0.4 + 0.12 * seg(lt, tS, d));
}

export function buildB(add, cue) {
  // ---------------- b1-rival
  const b1 = L(4);
  add({ id: 'b1-rival', at: b1, cam: [540, 1000], zoom: 0.035, note: 'dusk over a dry pale-sand river bed: small faceless old Nawab on the low left bank, the rival (maroon, saffron turban) on a granite boulder right facing him; far flat gold city wall with a gate (ARCOT); gold dashed lines from the gate to each (KEEP ARCOT, RIVAL: CHANDA SAHIB)', draw: (lt, d) => {
    drawB1(lt, d); P.grain(); P.border();
  } });
  cue(Wd('keep', 4), 'slide', { gain: 0.35 });
  cue(Wd('Chanda', 4) + 0.03, 'heartbeat', { gain: 0.3 });

  // ---------------- b2-army
  const b2 = L(5);
  add({ id: 'b2-army', at: b2, cam: [540, 900], zoom: 0.035, note: "high wide: the Nawab's huge army as a dark-green mass of tiny faceless figures + horsemen dots and plain spears over the green plain, dust; three kettle drums boom on the near ridge (HUGE ARMY, ~20,000 IN MOST ACCOUNTS)", draw: (lt, d) => {
    drawB2(lt, d); P.grain(); P.border();
  } });
  for (const b of B2BEAT) cue(b2 + b + 0.02, 'drum', { gain: 0.75 });
  cue(b2 + 0.1, 'rumble', { gain: 0.25, dur: 1.9 });

  // ---------------- b3-drill (+ SILENT BEAT 1 at Le(6)..L(7): no cues, no new tags)
  const b3 = L(6);
  add({ id: 'b3-drill', at: b3, cam: [560, 1000], zoom: 0.03, note: 'close, low, battle sky: the small drill drum in front, sticks in crisp pairs; a short line of off-white French soldiers levels muskets together on the beat (FRENCH MUSKETS, AND DRILL, ~400 EUROPEANS); silent beat: all still, one thin wisp of smoke, slow push', draw: (lt, d) => {
    drawB3(lt, d); P.grain(); P.border();
  } });
  const silent0 = Le(6) - 0.02;
  for (const b of B3BEAT) for (const dt of [0, 0.12]) { const t = b3 + b + dt; if (t < silent0) cue(t, 'tock', { gain: 0.6 }); }
}
