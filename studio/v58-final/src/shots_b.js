// Part B: lines 4-8 (L(4)=12.152 .. L(9)=27.453).  AAZHI 38 #26 Perambalur (Valikandapuram, July 1751).
// b1-neither  NIGHT, THE TWO FIRES: wide, the dark fort in the centre on its hillock, a small warm red fire far left, a small
//             cold blue-white fire far right, the tower window DARK; the tiny indigo governor on the rampart turns his head
//             from one fire to the other; star trails wheel round the sky (nights passing) (2 WEEKS, GOVERNOR ANSWERS NEITHER).
// b2-gingens  low close at the red fire: big flat fire left-of-centre throwing a warm pool, stacked muskets; Captain Gingens
//             (red coat, gold sash) paces right of it, stops and lowers his sword; the fort small and dark on the far hill
//             (CAPT. GINGENS (BRITISH), LOSES PATIENCE).
// b3-attack   violet-rose DUSK looking up a diagonal slope: the town wall across the middle, the fort above it; two ladders,
//             a red-coat line climbing from bottom-left, flat white musket puffs, crimson bursts on the wall + shake
//             (DUSK, 19 JULY, ATTACK).
// b4-holds    night, the fort big in the centre: red-coats slide back down the slope in dust (THE FORT HOLDS); SILENT BEAT
//             22.98-23.98 = only smoke drifting over the dark fort, the two fires small at the sides; then the tower window
//             lights, the timber gate swings open, the gateway glows cold blue-white toward the right-hand fire, white-coat
//             silhouettes file in from the right (GATES OPEN, TO THE OTHER SIDE).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { fortHill, redcoat, whitecoat, campFire, plain1751 } from './shots_a.js';

// ---------- episode colour code ----------
const RED = '#B2322A', GOLD = '#D9A441', WHITE = '#E6E1D4', BLUE = '#2F4A7A', INDIGO = '#2E2A52';
const EARTH = '#B4643A', ROAD = '#D9B27A', GRASS = '#D6B45A', GRANITE = '#7E7690', HAZE = '#B7AFC2';
const PALMD = '#3B3A2E', SCRUB = '#5E6B3A', NIGHT = '#1C1E33', WALL = '#9A8470', WALLD = '#6E5C4E', TIMBER = '#3A2A20';
const DUSK = ['#6A4E7A', '#B8607A', '#E89A6A'];
const FIRE_R = '226,87,43', FIRE_B = '191,211,240';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
const flick = (lt, ph = 0) => 0.8 + 0.12 * Math.sin(lt * 7.3 + ph) + 0.08 * Math.sin(lt * 17.1 + ph * 2);
// flat gouache smoke ball: a cluster of overlapping discs (one colour, one alpha)
function puff(x, y, r, col, a, seed = 0) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 5; i++) { const ang = rnd(seed + i) * TAU, d = r * 0.45 * rnd(seed + i * 3.3); ctx.moveTo(x + Math.cos(ang) * d + r * (0.55 + 0.3 * rnd(seed + i * 7)), y + Math.sin(ang) * d * 0.7); ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d * 0.7, r * (0.55 + 0.3 * rnd(seed + i * 7)), 0, TAU); }
  ctx.fill(); ctx.restore();
}
// a drifting smoke band: long flat gouache streaks (overlapping ellipses in one path) moving slowly sideways
function smokeBand(lt, x0, x1, y, r, col, a, seed, sp = 18) {
  const span = x1 - x0;
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < 4; i++) {
    const x = x0 + ((rnd(seed + i) * span + lt * sp * (0.7 + 0.6 * rnd(seed + i * 2))) % span);
    const edge = clamp(Math.min((x - x0) / 260, (x1 - x) / 260)), yy = y + Math.sin(lt * 0.5 + i * 1.7) * 8 + (rnd(seed + i * 5) - 0.5) * r * 1.4;
    ctx.globalAlpha = a * edge; ctx.beginPath();
    for (let k = 0; k < 3; k++) { const ox = (k - 1) * r * 1.3, rr = r * (0.75 + 0.35 * rnd(seed + i * 3 + k)); ctx.moveTo(x + ox + rr * 2.2, yy - (k % 2) * r * 0.3); ctx.ellipse(x + ox, yy - (k % 2) * r * 0.3, rr * 2.2, rr * 0.75, 0, 0, TAU); }
    ctx.fill();
  }
  ctx.restore();
}
// two-line ticket tag in the kit's tag style (for long labels that must fit inside 1000 px)
function tag2(l1, l2, x, y, lt, t0, o = {}) {
  const k = P.pop(lt, t0); if (k <= 0) return;
  const s1 = o.s1 || 40, s2 = o.s2 || 64;
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot ?? -0.035); ctx.scale(k, k);
  ctx.letterSpacing = '3px';
  ctx.font = `900 ${s1}px Inter`; const w1 = ctx.measureText(l1).width;
  ctx.font = `900 ${s2}px Inter`; const w2 = ctx.measureText(l2).width;
  const w = Math.max(w1, w2) + 80, h = s1 * 1.25 + s2 * 1.2 + 34;
  ctx.fillStyle = P.G.ink; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = o.bg || P.G.crimson; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill();
  ctx.fillStyle = P.G.cream; ctx.beginPath(); ctx.arc(-w / 2, 0, 12, 0, TAU); ctx.arc(w / 2, 0, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = o.fg || P.G.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${s1}px Inter`; ctx.globalAlpha *= 0.85; ctx.fillText(l1, 0, -h / 2 + 17 + s1 * 0.62); ctx.globalAlpha /= 0.85;
  ctx.font = `900 ${s2}px Inter`; ctx.fillText(l2, 0, h / 2 - 15 - s2 * 0.6);
  ctx.letterSpacing = '0px'; ctx.restore();
}
// single tag that can fade (kit tag + alpha)
function tagA(text, x, y, lt, t0, o = {}, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); P.tag(text, x, y, lt, t0, o); ctx.restore(); }

// ---------- local shapes ----------
// THE GOVERNOR: tiny faceless indigo-robed figure with a cream turban; look = -1 (left) .. 1 (right): the turban's knot
// and the body's slight lean show which fire he is facing (no face, ever)
function governor(x, y, s, look) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-30, 0], [30, 0], [20, -120], [-20, -120]], INDIGO);
  disc(0, -138, 20, INDIGO);
  oval(look * 4, -152, 25, 13, '#EFE3C6');
  oval(-look * 22, -148, 9, 8, '#EFE3C6'); // knot at the back of the turban (opposite the look)
  stroke([[18 * look, -112], [30 * look, -70]], INDIGO, 11);
  // rim light: warm from the left fire, cold from the right fire
  stroke([[-30, -2], [-20, -118]], 'rgba(226,120,60,0.85)', 4); stroke([[30, -2], [20, -118]], 'rgba(191,211,240,0.85)', 4);
  ctx.beginPath(); ctx.arc(0, -138, 21, Math.PI * 0.6, Math.PI * 1.25); ctx.strokeStyle = 'rgba(226,120,60,0.85)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -138, 21, -Math.PI * 0.25, Math.PI * 0.4); ctx.strokeStyle = 'rgba(191,211,240,0.85)'; ctx.stroke();
  ctx.restore();
}
// star trails wheeling round a pole above the frame (time passing)
function starTrails(lt, cx, cy, n, a, maxY) {
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, maxY + 300); ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r = 260 + rnd(i * 1.7) * 1400, a0 = Math.PI * (0.15 + 0.7 * rnd(i * 4.1)), len = 0.06 + lt * 0.11;
    ctx.strokeStyle = `rgba(246,236,210,${a * (0.25 + 0.5 * rnd(i * 2.3))})`; ctx.lineWidth = 2 + 2 * rnd(i * 6.1);
    ctx.beginPath(); ctx.arc(cx, cy, r, a0 - len, a0); ctx.stroke();
    disc(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, 2.5 + 2 * rnd(i * 6.1), `rgba(246,236,210,${a * 0.9})`);
  }
  ctx.restore();
}
// stacked muskets (a flat tripod of three guns)
function musketStack(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [dx, k] of [[-50, -1], [50, 1], [0, 0.2]]) stroke([[dx, 0], [-k * 6, -170]], '#2A1E18', 9);
  stroke([[-6, -150], [6, -190]], '#2A1E18', 6);
  ctx.restore();
}
// timber ladder leaning on a wall (bottom at x0,y0; top at x1,y1)
function ladder(x0, y0, x1, y1, w, col) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = -dy / len * w / 2, ny = dx / len * w / 2;
  stroke([[x0 - nx, y0 - ny], [x1 - nx, y1 - ny]], col, 9); stroke([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny]], col, 9);
  const n = Math.floor(len / 46);
  for (let i = 1; i < n; i++) { const k = i / n, cx = lerp(x0, x1, k), cy = lerp(y0, y1, k); stroke([[cx - nx, cy - ny], [cx + nx, cy + ny]], col, 6); }
}
// the low town wall below the fort: crenellated mud-and-granite wall band (top edge y, from x0 to x1)
function townWall(x0, x1, y, h, col, colD) {
  poly([[x0, y + h], [x0, y], [x1, y - 30], [x1, y + h - 30]], col);
  ctx.fillStyle = col;
  const n = Math.floor((x1 - x0) / 46);
  for (let i = 0; i < n; i += 2) { const x = x0 + i * 46, yy = lerp(y, y - 30, (x - x0) / (x1 - x0)); ctx.fillRect(x, yy - 26, 30, 28); }
  poly([[x0, y + h], [x0, y + h - 26], [x1, y + h - 56], [x1, y + h - 30]], colD);
}
// dust kicked up (flat ochre puffs)
function dust(x, y, r, a, seed) { puff(x, y, r, '#C99A66', a, seed); }

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6), b4 = L(7), b5 = L(9);
  const BEAT0 = 22.98, BEAT1 = 23.98;

  // ================= b1: two weeks, the governor answers neither =================
  const tWeeks = Wd('two', 4) - b1, tGov = Wd('governor', 4) - b1;
  cue(b1 + tGov + 0.05, 'heartbeat', { gain: 0.12 });
  add({ id: 'b1-neither', at: b1, cam: [540, 1000], zoom: 0.035, note: 'night, THE TWO FIRES: dark fort centre on its hillock, small red fire far left, small blue-white fire far right, tower window dark, tiny indigo governor on the rampart turning his head fire to fire; star trails wheel (2 WEEKS, GOVERNOR ANSWERS NEITHER)', draw: (lt) => {
    plain1751(lt, { night: true, y: 1060 });
    starTrails(lt, 540, -420, 70, 0.75, 800);
    // the two fires, far apart in the dark plain
    const fl = flick(lt), fb = flick(lt, 2.1);
    glow(120, 1240, 300, FIRE_R, 0.35 * fl); glow(960, 1240, 300, FIRE_B, 0.3 * fb);
    campFire(120, 1250, 0.55, lt, { side: 'red' });
    campFire(960, 1250, 0.55, lt + 0.7, { side: 'blue' });
    // the fort, dark, window unlit
    fortHill(540, 1180, 0.95, lt, { night: true, window: 0, gateGlow: 0, gateOpen: 0, smoke: 0.15 });
    // the governor on the rampart, looking from one fire to the other (slow, undecided)
    const look = Math.sin(lt * 1.9 - 0.6);
    governor(GOV_B1[0], GOV_B1[1], 0.66, look);
    P.tag('2 WEEKS', 290, 250, lt, tWeeks, { bg: INDIGO, size: 70 });
    tag2('GOVERNOR ANSWERS', 'NEITHER', 600, 430, lt, tGov, { bg: '#4A4470', s1: 40, s2: 78, rot: 0.03 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b2: Gingens loses patience =================
  const tGin = Wd('Gingens', 5) - b2, tPat = Wd('patience', 5) - b2, tStop = Wd('loses', 5) - b2 - 0.2;
  cue(b2 + 0.05, 'whoosh', { gain: 0.06 });
  cue(b2 + tPat, 'drum', { gain: 0.22 });
  add({ id: 'b2-gingens', at: b2, cam: [600, 1050], zoom: 0.035, note: 'low close at the red fire: big flat fire left, stacked muskets, Gingens (red coat, gold sash) paces right of it, stops and lowers his sword; fort small and dark on the far hill (CAPT. GINGENS (BRITISH), LOSES PATIENCE)', draw: (lt) => {
    plain1751(lt, { night: true, y: 900 });
    fortHill(800, 930, 0.36, lt, { night: true, window: 0, smoke: 0.1 });
    // near ground: dark plain lit warm by the fire
    poly([[-300, 1080], [1380, 1050], [1380, 2200], [-300, 2200]], '#3A2422');
    const fl = flick(lt);
    glow(330, 1330, 760, FIRE_R, 0.42 * fl);
    glow(330, 1300, 300, '255,190,110', 0.3 * fl);
    // far blue fire, a tiny cold point on the right horizon
    glow(1000, 960, 70, FIRE_B, 0.7 * flick(lt, 3)); disc(1000, 962, 6, '#EAF2FF');
    musketStack(130, 1340, 1.1);
    // Gingens pacing: right of the fire, turns at the ends, stops before 'loses'
    const walkT = Math.min(lt, tStop), per = 1.6, ph = (walkT % (per * 2)) / per;
    const px = ph < 1 ? lerp(620, 860, eio(ph)) : lerp(860, 620, eio(ph - 1));
    const dir = ph < 1 ? 1 : -1, stopped = lt >= tStop;
    oval(px, 1442, 120, 18, 'rgba(20,10,10,0.45)');
    redcoat(px, 1440, 1.25, lt, { officer: true, pose: stopped ? 'stand' : 'march', flip: stopped ? true : dir < 0 });
    campFire(330, 1380, 1.5, lt, { side: 'red' });
    // sparks rising
    for (let i = 0; i < 22; i++) {
      const u = (lt * (0.3 + rnd(i) * 0.25) + rnd(i * 9)) % 1, x = 330 + (rnd(i * 5) - 0.5) * 160 + Math.sin(u * 6 + i) * 40, y = 1260 - u * 640;
      ctx.fillStyle = `rgba(255,${150 + Math.round(rnd(i) * 80)},70,${0.85 * (1 - u)})`; ctx.fillRect(x, y, 5, 5);
    }
    tag2('CAPT. GINGENS', '(BRITISH)', 560, 280, lt, tGin, { bg: RED, s1: 64, s2: 44, rot: -0.03 });
    P.tag('LOSES PATIENCE', 560, 500, lt, tPat, { bg: '#7A1620', size: 66, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b3: dusk, 19 July, attack =================
  const tDusk = Wd('dusk', 6) - b3, tAtt = Wd('attacks', 6) - b3, tH1 = tAtt + 0.12, tH2 = tAtt + 0.75;
  cue(b3 + tDusk - 0.05, 'drum', { gain: 0.14 });
  cue(b3 + tH1, 'thud', { gain: 0.26 });
  cue(b3 + tH2, 'thud', { gain: 0.22 });
  add({ id: 'b3-attack', at: b3, cam: [560, 900], zoom: 0.035, note: 'violet-rose dusk looking up a diagonal slope: town wall across the middle, fort above; ladders, red-coat line climbing from bottom-left, flat white musket puffs, crimson bursts on the wall + shake (DUSK, 19 JULY, ATTACK)', draw: (lt) => {
    const [sx, sy] = P.shk(lt, tH1, 14, 0.4), [sx2, sy2] = P.shk(lt, tH2, 10, 0.4);
    ctx.save(); ctx.translate(sx + sx2, sy + sy2);
    plain1751(lt, { sky: DUSK, y: 980 });
    fortHill(640, 820, 0.85, lt, { smoke: 0.35 });
    // the slope: rises from bottom-left to the town wall (right)
    poly([[-300, 1900], [-300, 1360], [200, 1180], [700, 1000], [1380, 900], [1380, 1900]], '#8E4A2E');
    poly([[-300, 1900], [-300, 1460], [300, 1250], [800, 1090], [1380, 1010], [1380, 1900]], EARTH);
    for (let i = 0; i < 9; i++) { const x = 60 + i * 120, y = 1500 - x * 0.42; oval(x, y + rnd(i) * 40, 40 + rnd(i * 3) * 30, 10, SCRUB); }
    // town wall across the middle (below the fort)
    townWall(260, 1380, 1000, 150, WALL, WALLD);
    // ladders
    ladder(470, 1150, 540, 960, 46, TIMBER);
    ladder(770, 1110, 820, 930, 46, TIMBER);
    // red-coat line climbing (lower-left to the wall)
    for (let i = 0; i < 9; i++) {
      const k = clamp(i / 9 + lt * 0.05), x = lerp(-60, 700, k) + (i % 2) * 30, y = 1500 - (x + 60) * 0.48 + (i % 3) * 14;
      redcoat(x, y, 0.42 + (1 - k) * 0.2, lt + i * 0.21, { pose: i % 3 === 1 ? 'aim' : 'march' });
    }
    // climbers on the ladders (small, moving up a little)
    const c1 = clamp(lt / 3); redcoat(lerp(486, 520, c1), lerp(1120, 1050, c1), 0.33, lt, { pose: 'march' });
    redcoat(lerp(782, 800, c1), lerp(1080, 1020, c1), 0.3, lt + 0.4, { pose: 'march' });
    // musket puffs: from the wall top (defenders) and from the climbing line
    for (let i = 0; i < 8; i++) {
      const t0 = 0.3 + i * 0.36, u = clamp((lt - t0) / 1.6); if (lt < t0) continue;
      const fromWall = i % 2 === 0, x = fromWall ? 360 + rnd(i) * 900 : 80 + rnd(i * 3) * 520, y = fromWall ? 950 - (x - 260) * 0.027 : 1310 - x * 0.4;
      puff(x + u * 40, y - u * 30, 22 + u * 50, '#F4EEE4', 0.9 * (1 - u), i * 13);
    }
    // crimson bursts on the wall at the hits
    P.burst(560, 950, lt, tH1, { col: P.G.crimson, r: 220 });
    P.burst(860, 930, lt, tH2, { col: '#E2572B', r: 180 });
    puff(560, 950, 70 * clamp((lt - tH1) / 0.6), '#E9E3DA', 0.7 * (1 - clamp((lt - tH1 - 0.6) / 1.5)), 77);
    puff(860, 925, 60 * clamp((lt - tH2) / 0.6), '#E9E3DA', 0.7 * (1 - clamp((lt - tH2 - 0.6) / 1.5)), 79);
    wash('#3A2448', 0.12);
    ctx.restore();
    tag2('DUSK', '19 JULY', 290, 250, lt, tDusk, { bg: '#4E3560', s1: 46, s2: 74 });
    P.tag('ATTACK!', 330, 640, lt, tAtt, { bg: RED, size: 96, rot: 0.04 });
    P.vignette(0.4); P.grain(); P.border();
  } });

  // ================= b4: the fort holds -> silent beat -> the gates open to the other side =================
  const tHold = Wd('holds', 7) - b4, tOpen = Wd('opens', 8) - b4, tEnemy = Wd('enemy', 8) - b4;
  const tBeat0 = BEAT0 - b4, tBeat1 = BEAT1 - b4, tWin = tBeat1;
  cue(b4 + tHold, 'tock', { gain: 0.22 });
  cue(b4 + tOpen, 'slam', { gain: 0.12 });
  cue(b4 + tOpen + 0.2, 'rumble', { gain: 0.12, dur: 1.4 });
  cue(b4 + tEnemy, 'swell', { gain: 0.2 });
  add({ id: 'b4-holds', at: b4, cam: [540, 1000], zoom: 0.035, note: 'night: red-coats slide back down the slope in dust (THE FORT HOLDS); silent beat = smoke over the dark fort, two fires small; then tower window lights, gate opens, gateway glows cold blue-white toward the right fire, white-coats file in (GATES OPEN, TO THE OTHER SIDE)', draw: (lt) => {
    plain1751(lt, { night: true, y: 1080 });
    const win = eo(clamp((lt - tWin) / 0.5)), open = eio(clamp((lt - tOpen) / 1.1)), gl = eo(clamp((lt - tOpen - 0.1) / 1.2));
    // the two fires, small at the sides
    const fl = flick(lt), fb = flick(lt, 2.1);
    glow(110, 1330, 260, FIRE_R, 0.3 * fl); glow(970, 1330, 260 + 120 * gl, FIRE_B, (0.3 + 0.2 * gl) * fb);
    campFire(110, 1340, 0.5, lt, { side: 'red' });
    campFire(970, 1340, 0.5, lt + 0.7, { side: 'blue' });
    // cold path of light from the gate toward the right-hand fire
    if (gl > 0) { ctx.save(); ctx.globalAlpha = 0.35 * gl; ctx.filter = 'blur(12px)'; poly([[GATE[0] - 40, GATE[1]], [GATE[0] + 40, GATE[1]], [1100, 1380], [900, 1400]], 'rgb(191,211,240)'); ctx.restore(); }
    fortHill(540, 1230, 1.1, lt, { night: true, window: win, gateGlow: gl, gateOpen: open, smoke: 0.5 + 0.3 * clamp((lt - tHold) / 1.5) });
    // red-coats sliding back down the slope, dust (all gone before the beat)
    for (let i = 0; i < 6; i++) {
      const u = clamp((lt + 0.25 - i * 0.07) / 1.1); if (u >= 1) continue;
      const side = i % 2 ? 1 : -1, x = 540 + side * (120 + i * 40 + u * 340), y = 1160 + u * 300;
      ctx.save(); ctx.globalAlpha = 1 - clamp((u - 0.75) / 0.25);
      dust(x - side * 30, y - 10, 30 + u * 40, 0.6, i * 7);
      redcoat(x, y, 0.52 + u * 0.16, lt + i * 0.3, { pose: i % 3 === 0 ? 'fall' : 'run', flip: side < 0 });
      ctx.restore();
    }
    // the drift: smoke across the dark fort (through the silent beat)
    smokeBand(lt, -200, 1280, 760, 46, '#8C8A92', 0.35, 31, 26);
    smokeBand(lt + 3, -200, 1280, 930, 36, '#6F6C78', 0.3, 57, 16);
    // white-coats file in from the right toward the glowing gate
    for (let i = 0; i < 6; i++) {
      const t0 = tOpen + 0.6 + i * 0.32, u = clamp((lt - t0) / 2.0); if (lt < t0 || u >= 1) continue;
      const x = lerp(1060, GATE[0] + 30, u), y = lerp(1360, GATE[1], u);
      ctx.save(); ctx.globalAlpha = 1 - clamp((u - 0.8) / 0.2);
      whitecoat(x, y, lerp(0.42, 0.26, u), lt + i * 0.2, { pose: 'march', flip: true });
      ctx.restore();
    }
    // tags: THE FORT HOLDS fades out across the silent beat (no new tags inside it)
    tagA('THE FORT HOLDS', 540, 380, lt, tHold, { bg: '#6E5C4E', size: 72, rot: -0.03 }, 1 - clamp((lt - tBeat0 - 0.1) / 0.7));
    P.tag('GATES OPEN', 340, 330, lt, tOpen, { bg: BLUE, size: 72, rot: -0.04 });
    tag2('TO THE', 'OTHER SIDE', 690, 520, lt, tEnemy, { bg: '#5C7BB0', s1: 42, s2: 76, rot: 0.03 });
    P.vignette(0.5); P.grain(); P.border();
  } });
}

// positions that depend on fortHill's geometry (tuned against shots_a.js)
const GOV_B1 = [540 + 190 * 0.95, 1180 - 292 * 0.95];
const GATE = [540, 1230 - 168 * 1.1];
