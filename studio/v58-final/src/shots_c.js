// v58 part C: lines 9-15 (L(9)=27.453 -> end 49.573). AAZHI 38 #26 Perambalur: Valikandapuram, July 1751.
// c1-guns     cold grey-pink dawn, side view along the fort's rampart edge: two black cannons point left over the parapet,
//             white-coat gunners behind them; flat smoke balls roll down the slope toward the small red camp far left
//             (20 JULY, DAWN / FRENCH GUNS)
// c2-panic    top-down over red-ochre earth: the red camp's fire kicked apart, red-coats (seen from above: tricorns,
//             white cross-belts) run left out of frame along the dust road, dropped tricorns, a plain drum rolling
//             (PANIC / BACK TO TRICHY)
// c3-clive    night cut-paper relief of the plain: young Clive (bare head, profile) on a dark rise by a lantern and a
//             bedroll, looking toward a far fort silhouette (Arcot); one red ember lifts and drifts to it
//             (ROBERT CLIVE / THE ARCOT GAMBLE, 1751)
// c4-start    payoff: warm sunrise, Arcot fort lit red in the middle distance; a thin red line of marching red-coats
//             grows out of it, one arm to the far horizon, one toward camera (MANY CALL IT / THE START OF BRITISH RULE)
// c5-retreat  aftershock: violet-rose dusk, the small fort alone on its hillock; the old red fire a cold smoking heap in
//             the foreground, one black tricorn in the dust, boot prints leading away; light fades (BEGAN WITH A RETREAT?)
// c6-map      continuity 26 / 38, next stop Ariyalur (nocap)
// c7-ask      inside the dark gateway: timber doors half open toward us, red fire far left and blue fire far right
//             outside (WOULD YOU OPEN THE GATES?)
// c8-loop     a1Run again -> frame 0 (rewatch loop)
// Rules: faceless figures, no flags/emblems/text on objects, no gore, deterministic (rnd only).
import * as P from './poster.js';
import { fortHill, redcoat, whitecoat, campFire, plain1751, a1Run, tricornHat } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const DAWN = ['#C9B8C2', '#B8AAB6', '#A39BA8', '#8C8A92'];
const DUSK = ['#6A4E7A', '#B8607A', '#E89A6A'];
const SUNRISE = ['#D98A6A', '#E9A77A', '#EFC27A', '#F4D9A0'];
const NIGHT = '#1C1E33', EARTH = '#B4643A', ROAD = '#D9B27A', GRASS = '#D6B45A', SCRUB = '#5E6B3A', PALMYRA = '#3B3A2E';
const RED = '#B2322A', WHITE = '#E6E1D4', BLUE = '#2F4A7A', INK = '#1C1A22', CREAM = '#F6ECD2';
const STONE = '#9A8470', STONE_DK = '#6E5C4E', TIMBER = '#3A2A20', FIRE_R = '#E2572B', FIRE_B = '#BFD3F0';

function glow(x, y, r, a, rgb = '226,87,43') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
// flat gouache smoke ball: a cluster of overlapping discs
function smokeBall(x, y, r, col, a, seed = 0) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const an = (i / 5) * TAU + seed, rr = r * (0.55 + 0.25 * rnd(i + seed * 7));
    ctx.beginPath(); ctx.arc(x + Math.cos(an) * r * 0.45, y + Math.sin(an) * r * 0.3, rr, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y - r * 0.15, r * 0.7, 0, TAU); ctx.fill();
  ctx.restore();
}
function stars(n, yMax, lt, seed = 3) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i * 1.7 + seed + 40) * yMax, a = 0.35 + 0.35 * Math.sin(lt * 2.4 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
}
// top-down tricorn (three-cornered, seen from above)
function topTricorn(x, y, r, rot, col = INK) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU, a2 = a + TAU / 6;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.quadraticCurveTo(Math.cos(a2) * r * 0.75, Math.sin(a2) * r * 0.75, Math.cos(a + TAU / 3) * r, Math.sin(a + TAU / 3) * r);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(-r * 0.05, 0, r * 0.42, 0, TAU); ctx.fillStyle = '#3A3540'; ctx.fill(); ctx.restore();
}
// a red-coat soldier seen from directly above, running in direction `ang`
function topSoldier(x, y, s, ang, ph, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const st = Math.sin(ph);
  ell(14, 16, 34, 40, 'rgba(60,25,10,.28)');
  // feet (black gaiters) striding
  ell(st * 30, -12, 13, 9, INK); ell(-st * 30, 12, 13, 9, INK);
  // arms swinging (opposite legs)
  ell(-st * 18, -30, 16, 10, RED); ell(st * 18, 30, 16, 10, RED);
  ell(-st * 30 + 6, -32, 7, 7, '#5A3A2A'); ell(st * 30 + 6, 32, 7, 7, '#5A3A2A');
  // body
  ell(0, 0, 22, 32, RED);
  ctx.strokeStyle = WHITE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(14, 22); ctx.moveTo(14, -22); ctx.lineTo(-14, 22); ctx.stroke();
  // head: tricorn or bare dark hair
  if (o.hat === false) ell(4, 0, 15, 15, '#2A1E18'); else topTricorn(4, 0, 27, Math.PI / 3);
  ctx.restore();
}
// Arcot: a long low fort with square towers (different from the Valikandapuram hill fort), x = centre, y = ground
function arcotFort(x, y, s, col, lit = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) { glow(0, -70, 520, 0.85 * lit); glow(0, -40, 220, 0.5 * lit, '255,150,80'); }
  ctx.fillStyle = col;
  // long low curtain wall with small rounded merlons
  ctx.fillRect(-220, -80, 440, 80);
  for (let i = -214; i < 214; i += 26) { ctx.beginPath(); ctx.arc(i + 9, -80, 9, Math.PI, 0); ctx.fill(); }
  // round drum bastions with flat domed caps
  for (const tx of [-230, -95, 95, 230]) {
    ctx.fillRect(tx - 34, -120, 68, 120); ctx.beginPath(); ctx.ellipse(tx, -120, 38, 16, 0, Math.PI, 0); ctx.fill();
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(tx + i * 14, -132 + Math.abs(i) * 3, 6, Math.PI, 0); ctx.fill(); }
  }
  // gatehouse: two low drums flanking an arched gate
  for (const gx of [-40, 40]) { ctx.fillRect(gx - 26, -112, 52, 112); ctx.beginPath(); ctx.arc(gx, -112, 26, Math.PI, 0); ctx.fill(); }
  const gate = P.mix(col, FIRE_R, lit);
  ctx.fillStyle = lit > 0 ? gate : P.mix(col, '#000000', 0.35);
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -40); ctx.arc(0, -40, 22, Math.PI, 0); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
  if (lit > 0) { ctx.fillStyle = gate; for (const tx of [-230, -95, 95, 230]) ctx.fillRect(tx - 6, -86, 12, 18); }
  ctx.restore();
}
// small marching red-coat marker for far distance (h = height in px)
function tinyRed(x, y, h, ph) {
  const st = Math.sin(ph) * h * 0.12;
  ctx.fillStyle = INK; ctx.fillRect(x - h * 0.1 + st, y - h * 0.4, h * 0.09, h * 0.4); ctx.fillRect(x + h * 0.02 - st, y - h * 0.4, h * 0.09, h * 0.4);
  ctx.fillStyle = RED; ctx.fillRect(x - h * 0.14, y - h * 0.8, h * 0.3, h * 0.45);
  ctx.beginPath(); ctx.arc(x, y - h * 0.88, h * 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = INK; ctx.fillRect(x - h * 0.16, y - h * 1.02, h * 0.32, h * 0.08);
}
// iron camp lantern (x, y = base)
function lantern(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = 0.85 + 0.15 * Math.sin(lt * 9) * Math.sin(lt * 5.3);
  glow(0, -60, 320, 0.45 * fl, '242,150,70');
  ctx.fillStyle = INK; ctx.fillRect(-34, -12, 68, 12); ctx.fillRect(-30, -108, 60, 10);
  poly([[-30, -108], [0, -140], [30, -108]], INK);
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -146, 14, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#F2B25A'; ctx.fillRect(-26, -98, 52, 86);
  ctx.fillStyle = '#FFE1A0'; ell(0, -50, 9 * fl, 20 * fl, '#FFE1A0');
  ctx.fillStyle = INK; for (const bx of [-28, -2, 24]) ctx.fillRect(bx, -100, 5, 90);
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 9 ── c1: dawn, 20 July: the French guns on the rampart
  const t9 = L(9), t10 = L(10);
  const tFr = Wd('French', 9), tGuns = Wd('guns', 9), tFire = Wd('fire', 9);
  S('c1-guns', t9, { cam: [520, 1050], zoom: 0.035, note: 'cold grey-pink dawn, side view along the rampart edge: two cannons point left over the parapet, white-coat gunners; flat smoke balls roll down toward the small red camp far left (20 JULY, DAWN / FRENCH GUNS)' }, (lt) => {
    const fA = tGuns - t9, fB = tFire - t9;
    const [ax, ay] = P.shk(lt, fA, 8, 0.35), [bx, by] = P.shk(lt, fB, 18, 0.5);
    ctx.save(); ctx.translate(ax + bx, ay + by);
    plain1751(lt, { sky: DAWN, y: 860, sun: [840, 470, 90], sunCol: '#E9D4CC' });
    // far red camp, low left
    const CX = 200, CY = 1010;
    campFire(CX, CY, 0.4, lt, { side: 'red' });
    for (let i = 0; i < 4; i++) redcoat(CX - 120 + i * 70 + (i > 1 ? 60 : 0), CY + 10 + (i % 2) * 8, 0.16, lt, { pose: 'stand', flip: i > 1 });
    // the rampart: stone top surface on the right, outer wall face dropping away at the left
    poly([[560, 1120], [1400, 1120], [1400, 2000], [300, 2000]], STONE);
    poly([[560, 1120], [300, 2000], [-300, 2000], [-300, 1700], [380, 1130]], STONE_DK);
    ctx.fillStyle = P.mix(STONE, STONE_DK, 0.5); for (let i = 0; i < 7; i++) ctx.fillRect(560 + i * 130 - i * 10, 1180 + i * i * 6, 1100, 5);
    // parapet blocks along the outer edge, embrasures where the barrels sit
    for (let i = 0; i < 6; i++) {
      const k = i / 5, x = lerp(540, 330, k), y = lerp(1120, 1600, k), s = lerp(1, 1.5, k);
      if (i === 1 || i === 3) continue;
      poly([[x - 40 * s, y], [x - 40 * s, y - 70 * s], [x + 40 * s, y - 64 * s], [x + 40 * s, y + 8]], P.mix(STONE, STONE_DK, 0.25));
    }
    // cannons (pointing left, slightly down), firing on 'guns' and 'fire'
    const gun = (x, y, s, f0) => {
      const f = lt >= f0 ? clamp((lt - f0) / 0.7) : 0;
      const rec = lt >= f0 ? 26 * Math.exp(-(lt - f0) * 5) * s : 0;
      ctx.save(); ctx.translate(x + rec, y); ctx.scale(-1, 1); P.cannon(0, 0, s, 0.1, f); ctx.restore();
    };
    gun(600, 1220, 0.95, fA); gun(560, 1430, 1.2, fB);
    // gunners
    whitecoat(800, 1260, 0.62, lt, { pose: 'stand', flip: true });
    whitecoat(890, 1300, 0.66, lt, { pose: 'aim', flip: true });
    whitecoat(830, 1470, 0.8, lt, { pose: 'stand', flip: true });
    // smoke balls roll from the muzzles down toward the red camp
    const balls = (mx, my, f0, seed) => {
      for (let i = 0; i < 5; i++) {
        const t0 = f0 + i * 0.08, u = clamp((lt - t0) / 1.6); if (lt < t0) continue;
        const e = eo(u), x = lerp(mx, CX + 60 + (rnd(i + seed) - 0.5) * 180, e), y = lerp(my, CY - 40 - rnd(i + seed + 3) * 80, e) - Math.sin(e * Math.PI) * 60;
        smokeBall(x, y, lerp(40, 120, e) * (0.7 + 0.5 * rnd(i + seed)), i % 2 ? '#E9E4DC' : '#D4CFCB', 0.9 - 0.35 * u, seed + i);
      }
      P.burst(mx - 30, my, lt, f0, { col: FIRE_B, r: 160, n: 12 });
    };
    balls(410, 1215, fA, 1); balls(330, 1420, fB, 7);
    P.burst(CX, CY - 40, lt, fB + 0.75, { col: P.G.crimson, r: 200, n: 12 });
    ctx.restore();
    P.vignette(0.35);
    P.tag('20 JULY, DAWN', 540, 215, lt, 0.15, { bg: '#5A5468', size: 58 });
    P.tag('FRENCH GUNS', 540, 345, lt, tFr - t9, { bg: WHITE, fg: BLUE, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tGuns, 'thud', { gain: 0.35 });
  cue(tFire, 'thud', { gain: 0.6 });
  cue(tFire + 0.1, 'rumble', { gain: 0.4, dur: 1.6 });

  // 10 ── c2: top-down panic on the dust road
  const tPanic = Wd('panic', 10), tTri = Wd('Trichy', 10), t11 = L(11);
  S('c2-panic', t10, { cam: [540, 920], zoom: 0.03, note: 'top-down: red camp fire kicked apart, red-coats from above (tricorns, cross-belts) run left out of frame along the dust road, dropped hats, a plain drum rolling (PANIC / BACK TO TRICHY)' }, (lt) => {
    ctx.fillStyle = EARTH; ctx.fillRect(-300, -300, W + 600, H + 600);
    // dry grass patches + scrub + palmyra crowns from above
    for (let i = 0; i < 26; i++) ell(rnd(i) * 1300 - 100, rnd(i + 50) * 1900, 60 + rnd(i + 3) * 90, 30 + rnd(i + 4) * 40, P.mix(EARTH, GRASS, 0.55), rnd(i + 5) * 3);
    for (let i = 0; i < 9; i++) { const x = rnd(i + 70) * 1200 - 60, y = rnd(i + 80) * 1800 + 60; if (Math.abs(y - (920 + (x - 540) * 0.25)) < 230) continue; ell(x + 14, y + 16, 60, 46, 'rgba(60,25,10,.3)'); ell(x, y, 60, 46, SCRUB); ell(x - 14, y - 10, 30, 22, P.mix(SCRUB, GRASS, 0.3)); }
    for (const [px, py] of [[130, 300], [960, 1500], [880, 260]]) {
      ell(px + 40, py + 50, 120, 90, 'rgba(60,25,10,.3)');
      ctx.fillStyle = PALMYRA; for (let k = 0; k < 14; k++) { ctx.save(); ctx.translate(px, py); ctx.rotate(k / 14 * TAU + lt * 0.05); poly([[0, -12], [130, -28], [130, 28], [0, 12]], PALMYRA); ctx.restore(); }
      ell(px, py, 30, 30, '#2A291F');
    }
    // the dust road: from the camp (right) out to the left edge
    const roadY = (x) => 930 + (x - 540) * 0.22 + Math.sin(x * 0.006) * 40;
    ctx.beginPath(); for (let x = -300; x <= 1400; x += 20) ctx.lineTo(x, roadY(x) - 110); for (let x = 1400; x >= -300; x -= 20) ctx.lineTo(x, roadY(x) + 110); ctx.closePath(); ctx.fillStyle = ROAD; ctx.fill();
    ctx.fillStyle = P.mix(ROAD, EARTH, 0.3); for (let i = 0; i < 30; i++) { const x = rnd(i + 9) * 1500 - 200; ctx.fillRect(x, roadY(x) + (rnd(i + 2) - 0.5) * 160, 40, 6); }
    // the scattered fire: stone ring, kicked logs, embers, smoke
    const FX = 900, FY = 1230;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; ell(FX + Math.cos(a) * 80, FY + Math.sin(a) * 80, 22, 16, '#6E6470'); }
    ell(FX, FY, 64, 64, '#2A1C16');
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.3, r = 100 + rnd(i) * 90; ctx.save(); ctx.translate(FX + Math.cos(a) * r, FY + Math.sin(a) * r); ctx.rotate(a + 0.4); ctx.fillStyle = '#3A2418'; ctx.fillRect(-50, -10, 100, 20); ctx.fillStyle = FIRE_R; ctx.fillRect(34, -8, 16, 16); ctx.restore(); }
    for (let i = 0; i < 14; i++) { const a = rnd(i + 30) * TAU, r = 20 + rnd(i + 31) * 60, fl = 0.5 + 0.5 * Math.sin(lt * 7 + i); ell(FX + Math.cos(a) * r, FY + Math.sin(a) * r, 8, 8, P.mix('#7A2A14', '#F2A040', fl)); }
    for (let i = 0; i < 5; i++) { const u = ((lt * 0.35 + i / 5) % 1); smokeBall(FX - u * 220, FY - u * 160, 40 + u * 70, '#CFC7C2', 0.5 * (1 - u), i); }
    // dropped hats
    topTricorn(700, roadY(700) + 50, 24, 1.1); topTricorn(430, roadY(430) - 70, 24, 2.3); topTricorn(1010, 1050, 24, 0.2);
    // the drum: plain wood shell with red hoops, rolling along the road
    const dx = 760 - lt * 130, dy = roadY(dx) + 70, roll = lt * 6;
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(-0.2 + 1.35);
    ell(10, 12, 56, 46, 'rgba(60,25,10,.3)');
    ctx.fillStyle = '#8A5A34'; ctx.fillRect(-48, -40, 96, 80);
    ctx.fillStyle = RED; ctx.fillRect(-48, -40, 14, 80); ctx.fillRect(34, -40, 14, 80);
    ctx.strokeStyle = WHITE; ctx.lineWidth = 4; ctx.beginPath();
    for (let k = 0; k < 6; k++) { const yy = -40 + (((k * 16 + roll * 12) % 96 + 96) % 96) - 8; if (yy > 36) continue; ctx.moveTo(-34, yy); ctx.lineTo(34, yy + 14); }
    ctx.stroke(); ctx.restore();
    // the runners: along the road, heading left, out of frame
    const N = 12;
    const rs = [];
    for (let i = 0; i < N; i++) {
      const v = 260 + rnd(i + 11) * 120, x0 = 560 + i * 70 + rnd(i + 12) * 60, x = x0 - v * lt;
      const y = roadY(x) + (rnd(i + 13) - 0.5) * 170, ang = Math.PI + Math.atan(0.22) + (rnd(i + 14) - 0.5) * 0.3;
      rs.push([x, y, ang, i]);
    }
    rs.sort((a, b) => a[1] - b[1]).forEach(([x, y, ang, i]) => {
      for (let k = 1; k < 4; k++) smokeBall(x + k * 50, y + 6, 18 + k * 8, P.mix(ROAD, CREAM, 0.4), 0.45 - k * 0.12, i + k);
      topSoldier(x, y, 1.25, ang, lt * 14 + i, { hat: !(i % 4 === 1) });
    });
    P.arrow(620, roadY(620) - 160, 140, roadY(140) - 160, eo(clamp((lt - (tTri - t10) + 0.1) / 0.6)), RED, 16);
    P.vignette(0.3);
    P.tag('PANIC', 540, 215, lt, tPanic - t10, { bg: RED, size: 72 });
    P.tag('BACK TO TRICHY', 540, 345, lt, tTri - t10, { bg: INK, size: 56, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tPanic, 'heartbeat', { gain: 0.45 });
  cue(tTri, 'whoosh', { gain: 0.15 });

  // 11 ── c3: Clive at night, the ember to Arcot
  const tClive = Wd('Clive', 11), tArcot = Wd('Arcot', 11), t12 = L(12);
  S('c3-clive', t11, { cam: [640, 1000], zoom: 0.04, note: 'night cut-paper relief of the plain: young Clive (bare head, profile) on a dark rise by a lantern and bedroll, looking at a far fort (Arcot); one red ember lifts from the lantern and drifts to it (ROBERT CLIVE / THE ARCOT GAMBLE, 1751)' }, (lt) => {
    const fC = tClive - t11, fA = tArcot - t11;
    P.bg(lt, { bands: ['#14162A', NIGHT, '#262A48'], horizon: 900, sun: [900, 500, 46], sunCol: '#E9E1C8' });
    stars(70, 700, lt);
    // the far fort (Arcot) on the horizon ridge
    const AX = 790, AY = 830;
    const ar = eo(clamp((lt - (fA + 0.4)) / 0.8));
    poly([[-300, 900], [-300, 860], [300, 830], [700, 836], [1000, 820], [1400, 840], [1400, 900]], '#262846');
    arcotFort(AX, AY + 6, 0.55, '#11122A', ar);
    // cut-paper ridges, each with a drop shadow
    const ridges = [[880, '#2C2E50', 1], [960, '#34375C', 2], [1060, '#3D4068', 3], [1180, '#474A73', 4]];
    ridges.forEach(([y, col, sd]) => {
      const path = () => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.005 + sd * 1.7) * 34 + Math.sin(x * 0.013 + sd) * 12); ctx.lineTo(W + 300, H + 300); ctx.closePath(); };
      ctx.save(); ctx.translate(0, -10); path(); ctx.fillStyle = 'rgba(8,8,20,.5)'; ctx.fill(); ctx.restore();
      path(); ctx.fillStyle = col; ctx.fill();
    });
    // small paper palmyras on the ridges
    for (const [px, py, s] of [[150, 990, 0.5], [600, 900, 0.35], [980, 1010, 0.45]]) {
      ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.fillStyle = '#1F2138'; ctx.fillRect(-8, -300, 16, 300);
      for (let k = 0; k < 9; k++) { ctx.save(); ctx.translate(0, -300); ctx.rotate(-Math.PI + (k / 8) * Math.PI); poly([[0, -6], [90, -22], [90, 22], [0, 6]], '#1F2138'); ctx.restore(); }
      ctx.restore();
    }
    // foreground rise (dark paper) with Clive's bivouac
    poly([[-300, 1290], [200, 1250], [560, 1290], [800, 1360], [1400, 1420], [1400, 2200], [-300, 2200]], '#16182C');
    ctx.save(); ctx.translate(0, -8); poly([[-300, 1290], [200, 1250], [560, 1290], [800, 1360], [1400, 1420], [1400, 1440], [-300, 1310]], 'rgba(120,110,160,.25)'); ctx.restore();
    const LX = 470, LY = 1290;
    lantern(LX, LY, 0.8, lt);
    // bedroll + a musket leaning on a stone
    ell(130, 1300, 110, 34, '#5A3A2E'); ell(130, 1292, 100, 24, '#6E4A38'); ell(230, 1292, 20, 34, '#4A2E24');
    ell(640, 1320, 70, 40, '#2A2B44');
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(610, 1330); ctx.lineTo(690, 1110); ctx.stroke();
    // young Clive, bare head, profile toward the far fort
    redcoat(330, 1300, 0.95, lt, { pose: 'stand', clive: true });
    // the ember
    const e0 = fC - 0.2, e1 = fA + 0.4;
    if (lt > e0) {
      const u = clamp((lt - e0) / (e1 - e0));
      const pt = (q) => { const k = eio(q); return [lerp(LX, AX, k) + Math.sin(q * 9) * 30 * (1 - q), lerp(LY - 110, AY - 40, k) - Math.sin(q * Math.PI) * 180]; };
      for (let k = 1; k <= 8; k++) { const q = u - k * 0.03; if (q <= 0) continue; const [x, y] = pt(q); ell(x, y, 6 * (1 - k / 9), 6 * (1 - k / 9), `rgba(226,87,43,${0.5 * (1 - k / 9)})`); }
      if (u < 1) { const [x, y] = pt(u), r = lerp(13, 7, u); glow(x, y, 70, 0.6); ell(x, y, r, r, '#FF7A3A'); ell(x, y, r * 0.5, r * 0.5, '#FFD08A'); }
    }
    P.vignette(0.45);
    P.tag('ROBERT CLIVE', 540, 215, lt, fC, { bg: RED, size: 62 });
    P.tag('THE ARCOT GAMBLE, 1751', 540, 345, lt, fA, { bg: INK, size: 48, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tArcot, 'swell', { gain: 0.2, dur: 2 });

  // 12 ── c4: payoff, the red line out of Arcot
  const tMany = Wd('Many', 12), tStart = Wd('start', 12), t13 = L(13);
  S('c4-start', t12, { cam: [540, 980], zoom: 0.035, note: 'payoff: warm sunrise, Arcot fort lit red in the middle distance; a thin red line of marching red-coats grows out of it, one arm to the far horizon, one toward camera (MANY CALL IT / THE START OF BRITISH RULE)' }, (lt, d) => {
    const fS = tStart - t12;
    plain1751(lt, { sky: SUNRISE, y: 820, sun: [330, 800, 150], sunCol: '#FBE3A1' });
    const lit = 0.4 + 0.6 * eo(clamp(lt / 1.2));
    const AX = 330, AY = 1040;
    // line A: from Arcot out to the far horizon (right)
    const A = [[430, 1030], [560, 980], [690, 930], [800, 880], [900, 845], [1000, 822], [1110, 808]];
    const B = [[300, 1060], [380, 1120], [520, 1180], [700, 1240], [880, 1310], [1050, 1390], [1250, 1460]];
    const at = (pts, f) => { const n = pts.length - 1, q = clamp(f) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; };
    const p = eo(clamp((lt - 0.2) / (fS + 0.8)));
    // road under the line
    ctx.strokeStyle = P.mix(ROAD, '#F4D9A0', 0.3); ctx.lineCap = 'round';
    ctx.lineWidth = 10; ctx.beginPath(); A.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.lineWidth = 34; ctx.beginPath(); B.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    // line A marchers (tiny)
    const nA = 34, march = (lt * 0.012) % (1 / nA);
    for (let i = 0; i < nA; i++) { const f = i / nA + march; if (f > p) continue; const [x, y] = at(A, f); tinyRed(x, y, lerp(30, 8, f), lt * 8 + i); }
    arcotFort(AX, AY, 0.8, P.mix('#5E4A50', '#3A2A30', 0.3), lit);
    // line B marchers (growing toward camera)
    const nB = 16, mB = (lt * 0.02) % (1 / nB);
    const ord = [];
    for (let i = 0; i < nB; i++) { const f = i / nB + mB + 0.03; if (f > p) continue; ord.push(f); }
    ord.forEach((f) => { const [x, y] = at(B, f), s = lerp(0.1, 0.42, f); if (s < 0.14) tinyRed(x, y, 300 * s, lt * 8 + f * 50); else redcoat(x, y, s, lt + f * 3, { pose: 'march' }); });
    wash(0.12 * (1 - lt / d), '#F4D9A0');
    P.vignette(0.3);
    P.tag('MANY CALL IT', 540, 215, lt, tMany - t12 + 0.1, { bg: INK, size: 58 });
    P.tag('THE START OF BRITISH RULE', 540, 345, lt, fS, { bg: RED, size: 46, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tStart, 'swell', { gain: 0.3, dur: 2.2 });

  // 13 ── c5: aftershock, the cold heap below the fort
  const tRet = Wd('retreat', 13), tMap = L(14) - 0.6;
  S('c5-retreat', t13, { cam: [540, 1080], zoom: 0.035, note: 'aftershock: violet-rose dusk, the small fort alone on its hillock; the old red fire a cold smoking heap in the foreground, one black tricorn in the dust, boot prints leading away; light fades (BEGAN WITH A RETREAT?)' }, (lt, d) => {
    plain1751(lt, { sky: DUSK, y: 930, sun: [800, 780, 110], sunCol: '#F2B07A', tint: ['#6A4E7A', 0.3] });
    fortHill(560, 1010, 0.6, lt, { smoke: 0.25, dusk: 1 });
    // boot prints leading away to the left
    for (let i = 0; i < 12; i++) { const k = i / 11, x = lerp(560, -40, k) + (i % 2) * 18, y = lerp(1440, 1150, k), s = lerp(1, 0.45, k); ell(x, y, 16 * s, 8 * s, 'rgba(70,30,15,.45)', -0.2); }
    campFire(300, 1400, 1.3, lt, { side: 'red', out: 1 });
    ell(815, 1418, 90, 16, 'rgba(40,20,10,.35)'); tricornHat(810, 1410, 1.5, -0.12);
    wash(0.5 * eio(clamp(lt / d)), NIGHT);
    P.vignette(0.4);
    P.tag('BEGAN WITH A RETREAT?', 540, 260, lt, tRet - t13, { bg: RED, size: 52 });
    P.grain(); P.border();
  });
  cue(tRet, 'bell', { gain: 0.25 });

  // 14 ── c6: continuity map (captions off)
  const tAsk = L(15) - 0.3;
  S('c6-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Perambalur paints in, 26 / 38, next stop Ariyalur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 26, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // 15 ── c7: inside the gateway, both fires outside
  const tLoop = Wd('gates', 15) + 0.25;
  S('c7-ask', tAsk, { cam: [540, 1000], zoom: 0.03, note: 'inside the dark fort gateway: timber doors half open toward us, the red fire far left and the blue-white fire far right outside (WOULD YOU OPEN THE GATES?)' }, (lt) => {
    const OX0 = 260, OX1 = 820, SPR = 860, R = (OX1 - OX0) / 2, MX = (OX0 + OX1) / 2, BOT = 1400;
    const arch = (nb) => { if (!nb) ctx.beginPath(); ctx.moveTo(OX0, BOT); ctx.lineTo(OX0, SPR); ctx.arc(MX, SPR, R, Math.PI, 0); ctx.lineTo(OX1, BOT); ctx.closePath(); };
    // outside: night plain with the two fires
    ctx.save(); arch(); ctx.clip();
    plain1751(lt, { night: true, y: 1220 });
    glow(370, 1290, 260, 0.45); glow(720, 1290, 260, 0.45, '191,211,240');
    campFire(370, 1300, 0.45, lt, { side: 'red' }); campFire(720, 1300, 0.45, lt, { side: 'blue' });
    ctx.restore();
    // gatehouse interior stone
    ctx.save(); ctx.fillStyle = '#211C1E'; ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600); arch(true); ctx.fill('evenodd'); ctx.restore();
    ctx.fillStyle = '#2B2426';
    for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { const x = -40 + c * 200 + (r % 2) * 100, y = 140 + r * 100; if (x > OX0 - 190 && x < OX1 && y > SPR - R - 100 && y < BOT) continue; ctx.fillRect(x, y, 186, 88); }
    // voussoirs around the arch
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; ctx.save(); ctx.translate(MX + Math.cos(a) * (R + 40), SPR + Math.sin(a) * (R + 40)); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = i % 2 ? '#3A3134' : '#332B2E'; ctx.fillRect(-38, -40, 76, 80); ctx.restore(); }
    ctx.fillStyle = '#332B2E'; ctx.fillRect(OX0 - 80, SPR, 80, BOT - SPR); ctx.fillRect(OX1, SPR, 80, BOT - SPR);
    // floor + light spill through the gate
    poly([[-300, BOT], [1400, BOT], [1400, 2200], [-300, 2200]], '#181416');
    ctx.save(); ctx.globalAlpha = 0.35; poly([[OX0, BOT], [MX, BOT], [MX - 80, 1900], [OX0 - 260, 1900]], '#7A3A24'); poly([[MX, BOT], [OX1, BOT], [OX1 + 260, 1900], [MX + 80, 1900]], '#4A5A78'); ctx.restore();
    // the timber doors, half open toward us (hinged on the jambs)
    const open = 0.55 + 0.05 * eio(clamp(lt / 1.2));
    const door = (hx, dir, rim) => {
      const fx = hx - dir * 330 * open, top = SPR - R * 0.6, grow = 90 * open;
      const pts = [[hx, top], [hx, BOT], [fx, BOT + grow], [fx, top - grow * 0.8]];
      poly(pts, TIMBER);
      ctx.strokeStyle = '#2A1E17'; ctx.lineWidth = 6;
      for (let k = 1; k < 5; k++) { const q = k / 5; ctx.beginPath(); ctx.moveTo(lerp(hx, fx, q), lerp(top, top - grow * 0.8, q)); ctx.lineTo(lerp(hx, fx, q), lerp(BOT, BOT + grow, q)); ctx.stroke(); }
      ctx.fillStyle = '#1A1310'; for (const q of [0.25, 0.75]) { const y0 = lerp(top, BOT, q); poly([[hx, y0 - 14], [fx, y0 - 14 + (q < 0.5 ? -grow * 0.8 * (1 - q) : grow * q) * 1], [fx, y0 + 14 + (q < 0.5 ? -grow * 0.8 * (1 - q) : grow * q)], [hx, y0 + 14]], '#1A1310'); }
      ctx.strokeStyle = rim; ctx.lineWidth = 7; ctx.globalAlpha = 0.7 + 0.2 * Math.sin(lt * 6 + dir); ctx.beginPath(); ctx.moveTo(hx, top); ctx.lineTo(hx, BOT); ctx.stroke(); ctx.globalAlpha = 1;
    };
    door(OX0, 1, FIRE_R); door(OX1, -1, FIRE_B);
    P.vignette(0.5);
    P.tag('WOULD YOU OPEN THE GATES?', 540, 250, lt, 0.12, { bg: RED, size: 50 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.15, 'slam', { gain: 0.2 });

  // 15b ── c8 LOOP: the a1 run again, so the end cuts straight back into frame 0
  S('c8-loop', tLoop, { cam: [540, 1000], zoom: 0.06, note: "LOOP: a1Run again (frame 0's composition): the red line breaking and running toward camera from the fort -> rewatch loop" }, (lt, d) => {
    const r = d - lt, A = 0.5;
    a1Run(-A * (1 - Math.exp(-r / A))); P.grain(); P.border();
  });
  cue(tLoop, 'whoosh', { gain: 0.14 });
}
