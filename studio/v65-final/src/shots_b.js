// v65 part B: lines 4-6 + silent beat 1 (L(4)=15.029 -> L(7)=25.017). AAZHI 38 #33 Ranipet: the Battle of Takkolam.
// b1-dust   over the prince's shoulder (small, dark, lower left on the mud-brick rampart): across the plain a huge wall of
//           dust rolls in, dark plain spear tips glinting along its foot (no flags), the sky darkening
//           (RASHTRAKUTA ARMY, STOP THEM HERE).
// b2-ride   battle sky, dust: the one war elephant strides slowly toward camera (front three-quarter), prince in the howdah,
//           the bell swinging with each heavy step, dust kicked up at the feet (WAR ELEPHANT).
// b3-stone  close on the grey hero stone in raking battle light; at 'stone' THE ENEMY'S STONE (+ small ATAKUR INSCRIPTION);
//           at 'arrow' a thin gold line traces from the carved archer's bow to the carved rider (BUTUGA'S ARROW);
//           at 'struck' a crimson burst flares BEHIND the stone.
// b3b-still SILENT BEAT 24.02-25.02 (cut at Le(6)): close on the howdah corner, brass rail + dark-red cloth, the brass bell
//           slowing to a dead stop, dust drifting, slow push. No cues, no new tags.
// Rules: faceless people, no flags/banners/emblems/symbols, no letters on stones, no blood; deterministic (rnd only).
import * as P from './poster.js';
import { C, elephant, bell, prince, enemy, heroStone, plain, ELEPH, HERO, glow, dust, smoke, soldier, tuft, crimsonEdges } from './shots_a.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

void enemy; void ELEPH; // shared kit imported per brief (no enemy figure in these shots)

const mix = P.mix;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const fract = (v) => v - Math.floor(v);
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function rect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function stroke(pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
function sparkle(x, y, r, a, col = '#FFF4D0') {
  if (a <= 0 || r <= 0) return;
  alpha(a, () => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.22 : r, an = i / 8 * TAU; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); });
}

// ======================================================================= b1: the dust wall
const HZ1 = 980;
function dustWall(lt, k) {
  // k 0..1 = how far the wall has rolled in (its foot comes down + forward, its top climbs)
  const foot = HZ1 + 10 + 120 * k, top = lerp(HZ1 - 300, HZ1 - 820, k);
  const cols = [mix(C.earth[1], '#6E3A30', 0.45), mix(C.earth[1], C.earth[0], 0.35), mix(C.dust, C.earth[1], 0.45)];
  // back rows of billows (higher, darker), front rows (lower, paler)
  for (let r = 0; r < 3; r++) {
    const yy = lerp(top, foot - 60, r / 2.4), rad = lerp(220, 150, r / 2) * (0.85 + 0.3 * k);
    for (let i = -1; i < 9; i++) {
      const xx = i * 150 + (r % 2) * 75 + Math.sin(lt * 0.6 + i * 1.3 + r) * 18 - lt * 10 * (r + 1);
      smoke(xx, yy + rnd(i * 3.1 + r) * 50 - Math.sin(lt * 0.9 + i) * 10, rad * (0.85 + 0.35 * rnd(i * 5.3 + r)), lt, 0.92, cols[r]);
    }
  }
  // dark smoke threads inside the top of the wall
  for (let i = 0; i < 5; i++) smoke(fract(rnd(i * 7.1) + lt * 0.01) * 1300 - 110, top + 40 + rnd(i) * 90, 120 + rnd(i * 2.2) * 80, lt, 0.3, C.smoke);
  // the army inside the foot of the dust: a dark band + rows of plain spear tips glinting (no flags)
  alpha(0.75, () => { ctx.beginPath(); ctx.moveTo(-300, foot + 30); for (let xx = -300; xx <= W + 300; xx += 30) ctx.lineTo(xx, foot - 26 + Math.sin(xx * 0.05 + lt * 2) * 5); ctx.lineTo(W + 300, foot + 30); ctx.closePath(); ctx.fillStyle = mix(C.smoke, '#6E3A30', 0.25); ctx.fill(); });
  for (let row = 0; row < 3; row++) {
    const yb = foot - 20 + row * 16, h = 54 + row * 14, n = 34 + row * 4;
    for (let i = 0; i < n; i++) {
      const xx = (i / n) * (W + 160) - 80 + (row % 2) * 14 + rnd(i * 2.7 + row) * 10, bob = Math.sin(lt * 3.2 + i * 0.7 + row) * 4;
      const lean = (rnd(i * 1.3 + row * 9) - 0.5) * 0.12;
      const col = mix(C.smoke, '#1A1010', 0.4);
      stroke([[xx, yb + bob], [xx + lean * h, yb - h + bob]], col, 3 + row * 0.6);
      poly([[xx + lean * h - 5, yb - h + bob + 2], [xx + lean * h, yb - h - 18 + bob], [xx + lean * h + 5, yb - h + bob + 2]], col);
      // glint: a few tips catch the light, travelling along the line
      const gl = Math.max(0, Math.sin(lt * 2.4 - i * 0.55 + row * 1.7)) ** 12;
      if (gl > 0.05) sparkle(xx + lean * h, yb - h - 12 + bob, 16 * gl + 4, gl * clamp(k * 3), '#FFE8B0');
    }
  }
  // dust spilling forward over the plain
  alpha(0.55, () => { for (let i = 0; i < 6; i++) smoke(i * 220 - 60 + Math.sin(lt + i) * 20, foot + 60 + rnd(i) * 30, 130, lt, 0.5, C.dust); });
}
function rampartFore(top) {
  // the mud-brick rampart top, close to camera, lower left -> right (same wall as a6, seen from behind)
  ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, top);
  for (let xx = -300; xx <= W + 300; xx += 60) ctx.lineTo(xx, top + Math.sin(xx * 0.008) * 6 + xx * 0.06);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = '#8A4230'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, top - 4); for (let xx = -300; xx <= W + 300; xx += 60) ctx.lineTo(xx, top - 4 + Math.sin(xx * 0.008) * 6 + xx * 0.06); ctx.lineTo(W + 300, top + 26 + (W + 300) * 0.06); ctx.lineTo(-300, top + 26 - 18); ctx.closePath(); ctx.fillStyle = '#B86A48'; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#5E2A1C'; ctx.lineWidth = 4;
  for (let r = 0; r < 7; r++) { const yy = top + 70 + r * 56; ctx.beginPath(); ctx.moveTo(-300, yy - 18); ctx.lineTo(W + 300, yy + 76); ctx.stroke(); for (let c = 0; c < 10; c++) { const xx = c * 130 + (r % 2) * 65 - 60; ctx.beginPath(); ctx.moveTo(xx, yy - 56 + xx * 0.06); ctx.lineTo(xx, yy + xx * 0.06); ctx.stroke(); } }
  ctx.restore();
}
function drawB1(lt, d) {
  const tR = Wd('Rashtrakuta', 4) - L(4), tH = Wd('here', 4) - L(4);
  const k = eio(seg(lt, 0, d + 0.4));
  plain(lt + 4, { sky: 'dusk', horizon: HZ1, pan: -lt * 6, dust: 0.25 });
  // the sky darkens from the top: smoke-brown wash creeping down
  const dk = 0.15 + 0.45 * k;
  const g = ctx.createLinearGradient(0, -100, 0, HZ1);
  g.addColorStop(0, `rgba(59,42,42,${dk})`); g.addColorStop(0.7, `rgba(90,42,38,${dk * 0.45})`); g.addColorStop(1, 'rgba(90,42,38,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, HZ1 + 300);
  dustWall(lt, 0.45 + 0.55 * k);
  // the plain darkens a touch under the shadow of the dust
  alpha(0.18 + 0.2 * k, () => rect(-300, HZ1 + 120, W + 600, H, '#3B2A2A'));
  // the prince on the rampart, seen from behind: small, lower left, near-silhouette against the dust
  const top = 1430;
  rampartFore(top);
  for (const [sx, lean] of [[820, -0.1], [858, -0.04]]) { ctx.save(); ctx.translate(sx, top + sx * 0.06 + 10); ctx.rotate(lean); stroke([[0, 0], [0, -300]], '#2A1E1A', 7); poly([[-8, -296], [0, -334], [8, -296]], '#2A1E1A'); ctx.restore(); }
  prince(270, top + 4 + 270 * 0.06, 1.05, lt, { pose: 'look', wind: 1.4, tint: ['#24181A', 0.42] });
  // rim light on him from the low sun hidden in the dust
  glow(330, 900, 260, '#F7C98A', 0.18);
  dust(540, 700, 1300, 1000, lt, 46, '#F3D9B0', 0.65);
  P.tag('RASHTRAKUTA ARMY', 540, 300, lt, tR, { size: 60, bg: C.enemy, rot: -0.03 });
  P.tag('STOP THEM HERE', 690, 1240, lt, tH, { size: 54, bg: C.crimson, rot: 0.03 });
  P.vignette(0.45);
}

// ======================================================================= b2: the elephant comes on
const HZ2 = 1060;
const STEP = Math.PI / 2.6; // elephant(): ph = lt*2.6, front feet land every PI/2.6 s
function drawB2(lt, d) {
  const tE = Wd('elephant', 5) - L(5);
  plain(lt + 7, { sky: 'battle', horizon: HZ2, pan: lt * 10, dust: 0.6 });
  // far tiny spear lines in the haze on both sides (no flags)
  alpha(0.55, () => {
    for (let i = 0; i < 16; i++) soldier(40 + i * 22 + rnd(i) * 6, HZ2 + 26, 34, lt + i * 0.2, { col: '#4A2A26', flip: false });
    for (let i = 0; i < 14; i++) soldier(760 + i * 22 + rnd(i * 3) * 6, HZ2 + 30, 34, lt + i * 0.2, { col: '#4A2A26', flip: true });
  });
  // a dust haze band behind him
  for (let i = 0; i < 7; i++) smoke(i * 190 - 40 + Math.sin(lt * 0.7 + i) * 16, HZ2 + 40, 170, lt, 0.45, mix(C.dust, '#C07050', 0.35));
  // the elephant: strides toward camera (grows), slow heavy step, bell swinging with each step
  const s = lerp(1.18, 1.36, eio(seg(lt, 0, d)));
  const ex = 470 + lt * 6, ey = 1540;
  elephant(ex, ey, s, lt, { walk: true, bell: Math.sin(lt * 2.6 + 0.9) * 0.1, glint: 0.35 + 0.35 * Math.max(0, Math.sin(lt * 2.6)) });
  // dust kicked up at each front footfall
  for (let n = 0; n < 4; n++) {
    const tf = n * STEP, age = lt - tf;
    if (age < 0 || age > 1.4) continue;
    const fx = ex + (n % 2 ? -6 : -112) * s, a = (1 - age / 1.4);
    smoke(fx - 20, ey - 10 - age * 40, (60 + age * 120) * s, lt, 0.55 * a, C.dust);
    smoke(fx + 60, ey - age * 20, (40 + age * 90) * s, lt, 0.4 * a, mix(C.dust, C.earth[1], 0.4));
  }
  // foreground drifting dust + tufts
  for (let i = 0; i < 6; i++) tuft(fract(rnd(i * 4.7) - lt * 0.02) * 1300 - 100, 1600 + rnd(i) * 200, 2.2, lt, i % 2 ? C.grass : '#C9A658');
  dust(540, 900, 1300, 900, lt, 50, '#F3D9B0', 0.7);
  alpha(0.22, () => smoke(160 + lt * 30, 1720, 300, lt, 1, C.dust));
  P.tag('WAR ELEPHANT', 540, 330, lt, tE, { size: 76, bg: C.cloth, rot: -0.03 });
  P.vignette(0.42);
}

// ======================================================================= b3: the enemy's stone
const ST = { x: 520, y: 1520, s: 2.15 };
const at = (p) => [ST.x + p[0] * ST.s, ST.y + p[1] * ST.s];
function drawB3(lt, d) {
  const tS = Wd('stone', 6) - L(6), tA = Wd('arrow', 6) - L(6), tK = Wd('struck', 6) - L(6);
  const [sx, sy] = P.shk(lt, tK, 14, 0.5);
  ctx.save(); ctx.translate(sx, sy);
  plain(lt + 11, { sky: 'battle', horizon: 1180, pan: lt * 4, dust: 0.35 });
  // crimson burst BEHIND the stone at 'struck' (+ a lingering crimson glow)
  const kb = clamp((lt - tK) / 0.25);
  if (lt > tK) {
    glow(ST.x + 60, 620, 700, C.crimson, 0.55 * kb * (1 - 0.35 * seg(lt, tK + 0.4, d)));
    P.burst(ST.x + 60, 620, lt, tK, { col: C.crimson, r: 640, n: 16 });
    P.burst(ST.x + 60, 620, lt, tK + 0.06, { col: '#F2A65A', r: 380, n: 12 });
  }
  // the stone, close, in raking battle light (glow warms as the light rakes across)
  heroStone(ST.x, ST.y, ST.s, lt, { glow: 0.65 + 0.3 * Math.sin(lt * 0.8) * 0.5 + 0.2 * seg(lt, tS, tS + 0.6) });
  // gold line traces from the carved archer's bow to the carved rider
  const [bx, by] = at(HERO.bow), [rx, ry] = at(HERO.rider);
  const p = eio(seg(lt, tA, tA + 0.55));
  if (p > 0) {
    const mx = (bx + rx) / 2 + 30, my = Math.min(by, ry) - 40;
    const q = (u) => [(1 - u) * (1 - u) * bx + 2 * (1 - u) * u * mx + u * u * rx, (1 - u) * (1 - u) * by + 2 * (1 - u) * u * my + u * u * ry];
    const pts = []; for (let i = 0; i <= 30; i++) pts.push(q((i / 30) * p));
    alpha(0.45, () => stroke(pts, '#FFD98A', 16));
    stroke(pts, C.gold, 6);
    const [hx, hy] = pts[pts.length - 1];
    glow(hx, hy, 90, '#FFE2A0', 0.7);
    sparkle(hx, hy, 26, 1);
    // on arrival: a small crimson ring at the carved rider
    if (p >= 1) { const a2 = clamp(1 - (lt - tA - 0.55) / 0.9); alpha(a2, () => { ctx.strokeStyle = C.crimson; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rx, ry, 30 + (1 - a2) * 60, 0, TAU); ctx.stroke(); }); }
  }
  dust(540, 800, 1300, 900, lt, 36, '#F3D9B0', 0.55);
  ctx.restore();
  crimsonEdges(0.35 * clamp((lt - tK) / 0.2) * (1 - 0.6 * seg(lt, tK + 0.5, d)));
  P.tag("THE ENEMY'S STONE", 540, 205, lt, tS, { size: 58, bg: C.enemy, rot: -0.03 });
  P.tag('ATAKUR INSCRIPTION', 540, 300, lt, tS + 0.25, { size: 32, bg: C.stoneSh, rot: 0.02 });
  P.tag("BUTUGA'S ARROW", 760, 1000, lt, tA + 0.15, { size: 46, bg: C.crimson, rot: 0.04 });
  P.vignette(0.45);
}

// ======================================================================= b3b: silent beat, the bell stops
function howdahCorner(lt) {
  // local close-up shape: the corner of the plain wooden howdah (brass rails, one corner post), dark-red cloth hanging below
  const br = C.brass, brDk = mix(br, '#3A2A10', 0.45), brHi = mix(br, '#FFF3C0', 0.5), wd = C.wood, wdDk = C.woodDk;
  const cl = C.cloth, clDk = mix(cl, '#2A0A10', 0.4);
  // cloth draped down the left side and out of frame
  ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(-300, 470); ctx.lineTo(420, 470);
  ctx.quadraticCurveTo(470 + Math.sin(lt * 0.7) * 4, 900, 380, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) rect(-200 + i * 150, 470, 46, 1100, clDk); ctx.restore();
  ctx.strokeStyle = br; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(420, 470); ctx.quadraticCurveTo(470 + Math.sin(lt * 0.7) * 4, 900, 380, 1500); ctx.stroke();
  for (let i = 0; i < 5; i++) { const y = 620 + i * 190, x = 446 - (i * i) * 4; stroke([[x, y], [x + 26, y + 8]], brDk, 6); ctx.fillStyle = br; ctx.beginPath(); ctx.arc(x + 34, y + 12, 11, 0, TAU); ctx.fill(); }
  // howdah box: front panel (wood) with dark inset, base beam in brass
  poly([[-300, 150], [560, 150], [540, 470], [-300, 470]], wd);
  rect(-260, 196, 330, 230, wdDk); rect(110, 196, 380, 230, wdDk);
  rect(-300, 440, 880, 40, brDk); rect(-300, 440, 880, 8, brHi);
  // brass top rail + corner post with a round finial
  rect(-300, 128, 880, 30, br); rect(-300, 128, 880, 7, brHi);
  rect(-300, -60, 880, 26, br); rect(-300, -60, 880, 6, brHi);
  rect(528, -60, 28, 540, br); rect(528, -60, 8, 540, brHi);
  ctx.fillStyle = br; ctx.beginPath(); ctx.arc(542, -78, 30, 0, TAU); ctx.fill();
  rect(170, -60, 22, 200, br);
  // the iron hook under the corner for the bell chain
  rect(534, 480, 16, 26, brDk);
}
function drawB3b(lt, d) {
  plain(lt + 14, { sky: 'battle', horizon: 1500, dust: 0.3 });
  P.flash(0.22 + 0.14 * seg(lt, 0, d), '#2A1A1C');
  ctx.save(); ctx.translate(120, 260);
  howdahCorner(lt);
  // the bell: still swinging at the cut, decays to a dead stop by ~0.9 s, then hangs dead still
  const sw = 0.32 * Math.exp(-lt * 3.0) * Math.cos(lt * 6.2) * clamp(1 - lt / 0.95);
  bell(542, 500, 5.4, lt, { swing: sw, glint: 0.4 * Math.exp(-lt * 2.5) });
  ctx.restore();
  for (let i = 0; i < 4; i++) smoke(fract(rnd(i * 2.9) + lt * 0.03) * 1500 - 200, 1000 + i * 160, 200, lt, 0.14, C.dust);
  dust(540, 500, 1300, 1200, lt + 3, 40, '#F3D9B0', 0.6);
  P.vignette(0.55);
}

export function buildB(add, cue) {
  // ---------------- b1-dust
  const b1 = L(4);
  add({ id: 'b1-dust', at: b1, cam: [540, 980], zoom: 0.035, note: "over the small backlit prince's shoulder on the mud-brick rampart: a huge dust wall rolls across the plain, dark plain spear tips glinting at its foot (no flags), sky darkening (RASHTRAKUTA ARMY, STOP THEM HERE)", draw: (lt, d) => {
    drawB1(lt, d); P.grain(); P.border();
  } });
  cue(b1 + 0.05, 'rumble', { gain: 0.35, dur: 2.5 });
  cue(Wd('Rashtrakuta', 4) + 0.05, 'heartbeat', { gain: 0.4 });
  cue(Wd('here', 4) + 0.05, 'heartbeat', { gain: 0.3 });

  // ---------------- b2-ride
  const b2 = L(5);
  add({ id: 'b2-ride', at: b2, cam: [520, 1050], zoom: 0.035, note: 'battle sky + dust: the one war elephant strides slowly toward camera (front three-quarter), prince in the howdah, the brass bell swinging with each heavy step, dust at each footfall (WAR ELEPHANT)', draw: (lt, d) => {
    drawB2(lt, d); P.grain(); P.border();
  } });
  for (let n = 0; n * STEP < L(6) - b2 - 0.2; n++) cue(b2 + n * STEP + 0.02, 'drum', { gain: 0.22 });
  cue(b2 + 0.55, 'bell', { gain: 0.2 });
  cue(Wd('elephant', 5) + 0.1, 'bell', { gain: 0.25 });

  // ---------------- b3-stone
  const b3 = L(6);
  add({ id: 'b3-stone', at: b3, cam: [540, 900], zoom: 0.035, note: "close on the grey hero stone (plain carved relief: archer, elephant + rider, three figures; no letters) in raking battle light; a gold line traces from the carved bow to the carved rider; crimson burst behind the stone (THE ENEMY'S STONE, small ATAKUR INSCRIPTION, BUTUGA'S ARROW)", draw: (lt, d) => {
    drawB3(lt, d); P.grain(); P.border();
  } });
  cue(Wd('arrow', 6) + 0.02, 'chisel', { gain: 0.3 });
  cue(Wd('struck', 6), 'thud', { gain: 0.6 });

  // ---------------- b3b-still (SILENT BEAT 1: 24.02-25.02, no cues, no new tags)
  const b3b = Le(6);
  add({ id: 'b3b-still', at: b3b, cam: [540, 800], zoom: 0.04, note: 'silent beat: close on the howdah corner (brass rail, dark-red cloth), the brass bell slows to a dead stop, dust drifting, slow push; no cues, no tags', draw: (lt, d) => {
    drawB3b(lt, d); P.grain(); P.border();
  } });
}
