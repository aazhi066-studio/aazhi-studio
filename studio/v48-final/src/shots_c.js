// v48 part C: lines 8-12 (L(8) -> end). AAZHI 38 #16 Tiruchirappalli: the end of Chanda Sahib, 1752.
// c_shadows  night, inside a striped tent wall lit from behind: four tinted shadow-puppet silhouettes in a ring each turn
//            away and point to the next round a big '?' (DISPUTED)
// c_rider    pale dawn: a far faceless rider with a covered cloth bundle splashes across the shallow teal river toward
//            the small far granite Rock Fort (TO HIS RIVAL)
// c_gate     dusk: the huge Rock Fort, cream-ochre walls, big gate; on 'never' the doors swing shut; the green sash
//            flutters on the sand outside (NEVER INSIDE)
// c_map      continuity 16 / 38, next stop Karur (no captions)
// c_who      the four shadows again, faint, still, the lamp low (WHO?)
// c_loop     LOOP: the same night striped tent as A s1 in hard wind, flap whipping, lamp glow jerking, sparks; the flap
//            slams at the very end (crimson-orange burst + flash + shake) -> frame 0
// Content rules: faceless, no flags, no deity, no blade, no gore, short UPPERCASE tags only. Deterministic.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { tentScene } from './shots_a.js'; // A s1's exact tent look, so the loop matches frame 0
const { G } = P;

// ---------- colour code (ART.md) ----------
const ROCK = '#6B5E55', ROCK_LIT = '#8E8174', ROCK_CR = '#4A403A';
const WALL = '#D8C08A', WALL_DK = '#B39B66';
const TEAL = '#3E9AA0';
const ROBE = '#2F6B4F', SASH = '#3E8A5E', SASH_GOLD = '#D9A94A';
const RIVAL_W = '#EDE6D6', RIVAL_R = '#8C2F39';
const REDCOAT = '#B23A2E';
const SAFFRON = '#E08A2E', MAROON = '#6E1F2A';
const INDIGO = '#1E2440', EMBER = '#C2412D';
const HOT = '#D9502F', LAMP = '#FFD15C';

function glow(x, y, r, a, rgb = '255,200,110') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- the inside tent wall (cloth lit from behind) ----------
function tentWall(lt, lampX, lampY, lampA = 1) {
  ctx.fillStyle = '#3A1A1A'; ctx.fillRect(-300, -300, W + 600, H + 600);
  // vertical stripes saffron / maroon, gently billowing
  const sw = 135;
  for (let i = -3; i < 11; i++) {
    const x0 = i * sw + Math.sin(lt * 0.9 + i) * 6;
    ctx.fillStyle = i % 2 ? '#7A2A2E' : '#B86A2A';
    ctx.beginPath(); ctx.moveTo(x0, -300);
    for (let y = -300; y <= H + 300; y += 80) ctx.lineTo(x0 + Math.sin(y * 0.004 + lt * 1.1 + i * 0.5) * 10, y);
    for (let y = H + 300; y >= -300; y -= 80) ctx.lineTo(x0 + sw + Math.sin(y * 0.004 + lt * 1.1 + (i + 1) * 0.5) * 10, y);
    ctx.closePath(); ctx.fill();
  }
  // seams / folds
  ctx.strokeStyle = 'rgba(40,14,14,0.35)'; ctx.lineWidth = 4;
  for (let i = -3; i < 11; i++) { ctx.beginPath(); ctx.moveTo(i * sw + 4, -300); ctx.lineTo(i * sw + 4 + Math.sin(lt + i) * 8, H + 300); ctx.stroke(); }
  // light from the lamp behind the cloth
  glow(lampX, lampY, 900, 0.55 * lampA, '255,190,100');
  glow(lampX, lampY, 320, 0.45 * lampA, '255,226,160');
  // darker top (tent roof) and floor
  const g = ctx.createLinearGradient(0, -100, 0, 420); g.addColorStop(0, 'rgba(14,10,20,0.85)'); g.addColorStop(1, 'rgba(14,10,20,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 720);
  ctx.fillStyle = '#2A1612'; ctx.fillRect(-300, 1470, W + 600, H);
  ctx.fillStyle = 'rgba(255,190,110,0.12)'; ctx.fillRect(-300, 1470, W + 600, 14);
}

// a shadow silhouette as cast on the cloth: tinted, soft edged. kind: general | rival | horse | redcoat
// turn: -1..1 (x-scale, the figure turning), arm: pointing angle (radians, 0 = facing direction), ak 0..1 arm out
function shadowFig(x, y, s, kind, turn, arm, ak, a = 1) {
  const tint = { general: SAFFRON, rival: RIVAL_W, horse: '#6A4A2E', redcoat: REDCOAT }[kind];
  const body = P.mix(tint, '#1A0C0C', kind === 'rival' ? 0.66 : 0.56);
  ctx.save(); ctx.globalAlpha *= a; ctx.filter = 'blur(2.5px)';
  ctx.translate(x, y); ctx.scale(s * (Math.abs(turn) < 0.12 ? 0.12 * Math.sign(turn || 1) : turn), s);
  ctx.fillStyle = body; ctx.strokeStyle = body; ctx.lineCap = 'round';
  let hy = -318;
  if (kind === 'horse') {
    // horse body, neck, head, legs; rider on top
    ctx.beginPath(); ctx.ellipse(0, -150, 150, 60, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(110, -190); ctx.lineTo(170, -300); ctx.lineTo(215, -290); ctx.lineTo(180, -170); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(205, -292, 52, 24, 0.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(170, -320); ctx.lineTo(178, -350); ctx.lineTo(188, -318); ctx.fill();
    ctx.lineWidth = 22; for (const lx of [-110, -80, 80, 110]) { ctx.beginPath(); ctx.moveTo(lx, -140); ctx.lineTo(lx + (lx > 0 ? 8 : -8), 0); ctx.stroke(); }
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-145, -170); ctx.quadraticCurveTo(-200, -120, -190, -40); ctx.stroke();
    ctx.translate(-10, -150); hy = -318 + 140;
    ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(-34, -120); ctx.quadraticCurveTo(0, -136, 34, -120); ctx.lineTo(40, -10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -160, 32, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -186, 38, 18, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(30, -100); ctx.lineTo(30 + Math.cos(arm) * 120 * (0.3 + 0.7 * ak), -100 + Math.sin(arm) * 120 * (0.3 + 0.7 * ak)); ctx.stroke();
    ctx.restore(); return;
  }
  // legs
  ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(-14, -140); ctx.lineTo(-20, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14, -140); ctx.lineTo(20, 0); ctx.stroke();
  // robe / coat
  ctx.beginPath();
  if (kind === 'redcoat') { ctx.moveTo(-46, -110); ctx.lineTo(-40, -270); ctx.quadraticCurveTo(0, -288, 40, -270); ctx.lineTo(56, -110); }
  else { ctx.moveTo(-70, -40); ctx.lineTo(-40, -270); ctx.quadraticCurveTo(0, -288, 40, -270); ctx.lineTo(70, -40); }
  ctx.closePath(); ctx.fill();
  // sash glint (colour code), still dim
  const sashCol = kind === 'rival' ? RIVAL_R : kind === 'general' ? MAROON : kind === 'redcoat' ? '#E8DCC0' : null;
  if (sashCol) { ctx.strokeStyle = P.mix(sashCol, '#1A0C0C', 0.35); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-34, -262); ctx.lineTo(42, -160); ctx.stroke(); ctx.strokeStyle = body; }
  // arms: back arm down, front arm pointing
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(-36, -258); ctx.lineTo(-50, -160); ctx.stroke();
  const ax = 36, ay = -258, len = 150 * (0.35 + 0.65 * ak), an = lerp(1.25, arm, ak);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(an) * len, ay + Math.sin(an) * len); ctx.stroke();
  // head (faceless) + headgear
  ctx.beginPath(); ctx.arc(0, hy, 36, 0, TAU); ctx.fill();
  if (kind === 'general') { ctx.beginPath(); ctx.ellipse(0, hy - 28, 46, 26, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, hy - 50); ctx.lineTo(0, hy - 92); ctx.lineTo(12, hy - 50); ctx.fill(); }
  if (kind === 'rival') { ctx.beginPath(); ctx.ellipse(0, hy - 26, 44, 24, 0, 0, TAU); ctx.fill(); }
  if (kind === 'redcoat') { ctx.beginPath(); ctx.moveTo(-64, hy - 16); ctx.lineTo(0, hy - 66); ctx.lineTo(64, hy - 16); ctx.lineTo(0, hy - 32); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// four figures in a ring; each turns away from the centre then points to the next (clockwise)
const RING = [
  { kind: 'general', x: 320, y: 820, s: 0.95 },
  { kind: 'rival', x: 770, y: 820, s: 0.95 },
  { kind: 'redcoat', x: 790, y: 1400, s: 0.95 },
  { kind: 'horse', x: 300, y: 1400, s: 0.82 },
];
function ring(lt, act, a = 1) {
  RING.forEach((f, i) => {
    const nx = RING[(i + 1) % 4], k = act ? clamp((lt - 0.25 - i * 0.42) / 0.35) : 0;
    // face the centre at rest; while acting the figure turns to face the next one and points to it
    const faceC = f.x < 540 ? 1 : -1;
    const faceN = nx.x > f.x + 50 ? 1 : nx.x < f.x - 50 ? -1 : faceC;
    const turn = act ? lerp(faceC, faceN === faceC ? -faceC : faceN, eio(clamp(k * 1.6))) : faceC;
    const dirx = (nx.x - f.x) * Math.sign(turn), diry = (nx.y - 150) - (f.y - 260);
    let arm = Math.atan2(diry, Math.abs(dirx) < 40 ? 0.001 : dirx);
    if (Math.abs(nx.x - f.x) < 100) arm = Math.atan2(diry > 0 ? 1 : -1, 0.25);
    const ak = act ? eo(clamp((k - 0.45) / 0.55)) : 0.15;
    shadowFig(f.x, f.y, f.s, f.kind, turn, arm, ak, a);
  });
}

// ---------- the Rock Fort ----------
function rockFort(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const shade = o.shade ?? 0;
  const c = (col) => P.mix(col, o.shadeCol || '#1A1426', shade);
  // rock dome: one huge lumpy granite hill (asymmetric, steeper on the left, a stepped shoulder on the right)
  const RK = [[-430, 0], [-410, -150], [-340, -300], [-290, -420], [-200, -520], [-110, -600], [0, -630], [90, -600], [150, -520], [230, -470], [300, -390], [340, -300], [400, -250], [440, -120], [450, 0]];
  const smooth = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); ctx.closePath(); };
  ctx.fillStyle = c(ROCK); smooth(RK); ctx.fill();
  // lit side
  ctx.fillStyle = c(ROCK_LIT); smooth([[-415, 0], [-395, -150], [-330, -300], [-280, -415], [-195, -510], [-110, -590], [-150, -450], [-210, -300], [-230, -150], [-215, 0]]); ctx.fill();
  // boulder shoulder + lower slabs
  ctx.fillStyle = c('#5E524A'); smooth([[150, 0], [170, -200], [250, -330], [330, -300], [400, -220], [440, -100], [450, 0]]); ctx.fill();
  ctx.fillStyle = c('#7C7066'); smooth([[-60, -560], [20, -610], [80, -585], [40, -540]]); ctx.fill();
  // cracks
  ctx.strokeStyle = c(ROCK_CR); ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const pts of [[[-60, -560], [-30, -420], [-70, -300]], [[120, -520], [90, -380], [140, -250], [110, -150]], [[-250, -300], [-200, -200]], [[300, -330], [260, -230]], [[10, -260], [40, -120]]]) {
    ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
  }
  // small plain pavilion on top (no symbol, no flag)
  ctx.fillStyle = c(WALL); ctx.fillRect(-70, -660, 140, 50);
  ctx.fillStyle = c(WALL_DK); for (const px of [-60, -20, 20, 50]) ctx.fillRect(px, -705, 12, 46);
  ctx.fillStyle = c(WALL); ctx.fillRect(-82, -722, 164, 22);
  ctx.beginPath(); ctx.moveTo(-60, -722); ctx.quadraticCurveTo(0, -780, 60, -722); ctx.fill();
  ctx.fillStyle = c(WALL_DK); ctx.fillRect(-100, -612, 200, 16);
  // walls round its foot
  const wy = -130;
  ctx.fillStyle = c(WALL); ctx.fillRect(-560, wy, 1120, 130 + 4);
  for (let i = -560; i < 560; i += 46) ctx.fillRect(i, wy - 26, 26, 28);
  for (const bx of [-470, 470]) { ctx.beginPath(); ctx.moveTo(bx - 70, 4); ctx.lineTo(bx - 58, wy - 50); ctx.lineTo(bx + 58, wy - 50); ctx.lineTo(bx + 70, 4); ctx.closePath(); ctx.fill(); for (let i = -58; i < 58; i += 34) ctx.fillRect(bx + i, wy - 74, 20, 26); }
  ctx.fillStyle = c(WALL_DK); ctx.fillRect(-560, wy + 96, 1120, 8);
  ctx.restore();
}

// ---------- green sash on the sand ----------
function sash(x, y, s, lt, wind = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const n = 22, pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, lift = u * u * wind;
    pts.push([u * 520, Math.sin(u * 6 - lt * 6) * (6 + 40 * lift) - lift * 60 + Math.sin(u * 2.3) * 10]);
  }
  const wdt = (u) => 34 * (1 - u * 0.35);
  const edge = (sgn) => pts.map(([px, py], i) => [px, py + sgn * wdt(i / n)]);
  const top = edge(-1), bot = edge(1);
  ctx.fillStyle = 'rgba(40,24,10,0.25)'; ctx.beginPath(); ctx.ellipse(220, 30, 300, 24, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = SASH_GOLD; ctx.beginPath(); top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py - 7) : ctx.moveTo(px, py - 7))); bot.slice().reverse().forEach(([px, py]) => ctx.lineTo(px, py + 7)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SASH; ctx.beginPath(); top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); bot.slice().reverse().forEach(([px, py]) => ctx.lineTo(px, py)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,60,40,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
  // fringe at the free end
  const [ex, ey] = pts[n]; ctx.strokeStyle = SASH_GOLD; ctx.lineWidth = 5;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(ex, ey + k * 9); ctx.lineTo(ex + 30, ey + k * 10 + Math.sin(lt * 9 + k) * 8); ctx.stroke(); }
  ctx.restore();
}

// ---------- rider with a covered bundle ----------
function rider(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = lt * 7, bob = Math.sin(g * 2) * 6;
  const hc = '#2E2A30';
  ctx.strokeStyle = hc; ctx.fillStyle = hc; ctx.lineCap = 'round'; ctx.lineWidth = 20;
  const legs = [[-100, 0], [-70, 1.6], [85, 3.1], [115, 4.6]];
  for (const [lx, ph] of legs) { const sw = Math.sin(g + ph) * 30; ctx.beginPath(); ctx.moveTo(lx, -130 + bob); ctx.lineTo(lx + sw * 0.5, -60); ctx.lineTo(lx + sw, 0); ctx.stroke(); }
  ctx.translate(0, bob);
  ctx.beginPath(); ctx.ellipse(0, -150, 140, 56, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(100, -180); ctx.lineTo(160, -290); ctx.lineTo(205, -280); ctx.lineTo(170, -160); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(196, -282, 50, 22, 0.55, 0, TAU); ctx.fill();
  ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-135, -165); ctx.quadraticCurveTo(-200, -140, -200 + Math.sin(g) * 10, -60); ctx.stroke();
  // rider (faceless, plain cloak)
  ctx.fillStyle = '#4A4048'; ctx.beginPath(); ctx.moveTo(-50, -175); ctx.lineTo(-30, -310); ctx.quadraticCurveTo(0, -326, 30, -310); ctx.lineTo(40, -175); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -348, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = '#D9CDB4'; ctx.beginPath(); ctx.ellipse(0, -370, 36, 18, 0, 0, TAU); ctx.fill();
  // covered cloth bundle, held at the side (contents never shown)
  ctx.fillStyle = '#E6DCC6'; ctx.beginPath(); ctx.ellipse(54, -232, 40, 34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#C9BCA0'; ctx.beginPath(); ctx.moveTo(40, -268); ctx.lineTo(54, -290); ctx.lineTo(68, -268); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#A8987A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(20, -236); ctx.quadraticCurveTo(54, -222, 92, -236); ctx.stroke();
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 8 ── four shadows on the lit tent wall, each turns and points to the next (DISPUTED)
  const t8 = L(8), tDisp = Wd('disputed', 8), t9 = L(9) - 0.15;
  S('c_shadows', t8, { cam: [540, 1000], zoom: 0.035, note: 'night inside a striped saffron-maroon tent, cloth lit from behind by a lamp: four tinted faceless shadow silhouettes in a ring (saffron general, white-red rival, red-coat, Maratha horseman) each turn away and point to the next round a big ? (DISPUTED)' }, (lt) => {
    const lx = 540 + Math.sin(lt * 1.3) * 40;
    tentWall(lt, lx, 1080);
    // big '?' as a hole of light in the centre
    P.title('?', 540, 1110, 300, 'rgba(255,232,180,0.9)', { shadow: 'rgba(60,20,10,0.5)', sc: 0.9 + 0.1 * P.pop(lt, 0.1) });
    ring(lt, true);
    P.tag('DISPUTED', 540, 300, lt, tDisp - t8, { size: 92, bg: MAROON, rot: -0.04 });
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(t8 + 0.05, 'whoosh', { gain: 0.2 });
  for (let i = 0; i < 4; i++) cue(t8 + 0.3 + i * 0.42, 'tock', { gain: 0.25 });
  cue(tDisp, 'thud', { gain: 0.4 });

  // 9 ── pale dawn: a far rider carries a covered bundle across the river to the Rock Fort (TO HIS RIVAL)
  const t10 = L(10) - 0.15, tRival = Wd('rival', 9);
  S('c_rider', t9, { cam: [600, 1000], zoom: 0.035, note: 'pale dawn: a far faceless rider carries a covered cloth bundle, splashing across the shallow teal river toward the small far granite Rock Fort on its flat town (TO HIS RIVAL)' }, (lt, d) => {
    P.bg(lt, { bands: ['#B9C6CC', '#D3D2C6', '#E8D9BE', '#F2D6A8'], sun: [200, 900, 80], sunCol: '#FBEBC8', horizon: 1000 });
    // far town line + Rock Fort small at right
    ctx.fillStyle = '#A9A9A2'; for (let i = 0; i < 18; i++) { const x = 520 + i * 36, h = 20 + rnd(i + 3) * 26; ctx.fillRect(x, 990 - h, 30, h + 20); }
    rockFort(820, 1000, 0.42, { shade: 0.25, shadeCol: '#B9C6CC' });
    ctx.fillStyle = '#9EA79A'; ctx.fillRect(-300, 995, W + 600, 30);
    // far bank, river, near bank
    ctx.fillStyle = '#B7B08F'; ctx.fillRect(-300, 1020, W + 600, 60);
    P.sea(1075, lt * 0.5, { cols: [P.mix(TEAL, '#DDE6E0', 0.25), TEAL, '#2F8088'], amp: 5, gap: 50 });
    ctx.strokeStyle = 'rgba(240,245,235,0.5)'; ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) { const x = ((rnd(i) * W + lt * 40) % (W + 200)) - 100, y = 1110 + rnd(i + 20) * 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke(); }
    ctx.fillStyle = '#C9B48A'; ctx.beginPath(); ctx.moveTo(-300, 1370); ctx.quadraticCurveTo(540, 1320, W + 300, 1380); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.fill();
    // rider wading left -> right toward the fort
    const k = clamp(lt / d), rx = lerp(130, 560, k), ry = 1215;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, ry - 40 + 300); ctx.clip(); rider(rx, ry, 0.42, lt); ctx.restore();
    // water line across the legs + splashes
    ctx.fillStyle = TEAL; ctx.fillRect(rx - 80, ry - 42, 160, 14);
    for (let i = 0; i < 6; i++) { const ph = (lt * 2.4 + i / 6) % 1; ctx.fillStyle = `rgba(240,248,240,${(1 - ph) * 0.8})`; ctx.beginPath(); ctx.arc(rx - 40 + i * 16 - ph * 30, ry - 46 - Math.sin(ph * Math.PI) * 40, 6, 0, TAU); ctx.fill(); }
    // ripples behind
    ctx.strokeStyle = 'rgba(240,248,240,0.45)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const r = ((lt * 60 + i * 50) % 200); ctx.globalAlpha = 1 - r / 200; ctx.beginPath(); ctx.ellipse(rx - 60 - i * 40, ry - 34, 40 + r, 8 + r * 0.08, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // reeds in the foreground
    ctx.fillStyle = '#7E7A55'; for (let i = 0; i < 14; i++) { const x = rnd(i + 60) * W, h = 80 + rnd(i + 61) * 90, sw = Math.sin(lt * 1.5 + i) * 10; ctx.beginPath(); ctx.moveTo(x - 6, 1460); ctx.quadraticCurveTo(x + sw * 0.5, 1460 - h * 0.5, x + sw, 1460 - h); ctx.lineTo(x + 6, 1460); ctx.fill(); }
    P.tag('TO HIS RIVAL', 540, 320, lt, tRival - t9, { size: 90, bg: RIVAL_R, rot: -0.04 });
    P.grain(); P.border();
  });
  cue(t9 + 0.1, 'whoosh', { gain: 0.2 });
  cue(tRival, 'tock', { gain: 0.35 });

  // 10 ── dusk: the Rock Fort gate closes on 'never'; the green sash flutters outside the wall (NEVER INSIDE)
  const tNever = Wd('never', 10), tMap = Le(10) + 0.2;
  S('c_gate', t10, { cam: [540, 1100], zoom: 0.04, note: 'dusk: the huge dark rounded granite Rock Fort with a small plain pavilion on top, cream-ochre walls at its foot with a big arched gate glowing; on "never" the gate doors swing shut (dust burst, shake), the empty green gold-edged sash flutters on the sand outside (NEVER INSIDE)' }, (lt) => {
    const kc = eio(clamp((lt - (tNever - t10)) / 0.45));
    const [sx, sy] = P.shk(lt, tNever - t10 + 0.45, 14, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#2A2444', '#4A2E4E', '#8A3E46', '#D0643C', '#F0A65A'], sun: [180, 1020, 110], sunCol: '#FFC27A', horizon: 1180 });
    rockFort(560, 1200, 1.12, { shade: 0.15 });
    // gate in the foot wall
    const gx = 560, gy = 1200, gw = 100, gh = 150;
    // plain gatehouse block in the wall (cream-ochre, crenellated) so the gate sits in masonry, not in the rock
    ctx.fillStyle = WALL; ctx.fillRect(gx - gw - 90, gy - gh - gw - 70, (gw + 90) * 2, gh + gw + 74);
    for (let i = gx - gw - 90; i < gx + gw + 90; i += 44) ctx.fillRect(i, gy - gh - gw - 98, 26, 30);
    ctx.fillStyle = WALL_DK; ctx.fillRect(gx - gw - 90, gy - gh - gw - 70, (gw + 90) * 2, 10); ctx.fillRect(gx - gw - 90, gy - 30, (gw + 90) * 2, 8);
    ctx.fillStyle = '#E2CD98'; ctx.beginPath(); ctx.moveTo(gx - gw - 26, gy + 4); ctx.lineTo(gx - gw - 26, gy - gh); ctx.arc(gx, gy - gh, gw + 26, Math.PI, 0); ctx.lineTo(gx + gw + 26, gy + 4); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(gx - gw, gy); ctx.lineTo(gx - gw, gy - gh); ctx.arc(gx, gy - gh, gw, Math.PI, 0); ctx.lineTo(gx + gw, gy); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#F6C06A'; ctx.fillRect(gx - gw, gy - gh - gw, gw * 2, gh + gw);
    glow(gx, gy - 80, 200, 0.6 * (1 - kc), '255,230,170');
    // two teak doors closing from the sides
    for (const sgn of [-1, 1]) {
      const w = gw * lerp(0.12, 1, kc), x0 = sgn < 0 ? gx - gw : gx + gw - w;
      ctx.fillStyle = '#4A2E1E'; ctx.fillRect(x0, gy - gh - gw, w, gh + gw);
      ctx.fillStyle = '#2E1C12'; for (let r = 0; r < 5; r++) for (let c2 = 0; c2 < 3; c2++) { ctx.beginPath(); ctx.arc(x0 + (c2 + 0.5) * w / 3, gy - 40 - r * 50, 5, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    if (kc > 0.98) { ctx.fillStyle = '#1E120C'; ctx.fillRect(gx - 3, gy - gh - gw, 6, gh + gw); }
    // sand outside the wall
    ctx.fillStyle = '#B8875A'; ctx.beginPath(); ctx.moveTo(-300, 1196); ctx.lineTo(W + 300, 1196); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.fill();
    ctx.fillStyle = '#A27650'; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 30) * W, 1230 + rnd(i + 31) * 200, 70, 5);
    ctx.fillStyle = 'rgba(40,20,30,0.3)'; ctx.beginPath(); ctx.moveTo(-300, 1196); ctx.lineTo(W + 300, 1196); ctx.lineTo(W + 300, 1250); ctx.lineTo(-300, 1250); ctx.fill();
    // dust burst at the threshold as the gate shuts
    P.burst(gx, gy - 20, lt, tNever - t10 + 0.42, { col: '#E8C690', r: 220, n: 12 });
    // the green sash outside, fluttering
    sash(250, 1370, 1.05, lt, 0.7 + 0.5 * kc);
    ctx.restore();
    P.tag('NEVER INSIDE', 540, 300, lt, tNever - t10 + 0.35, { size: 92, bg: SASH, rot: -0.04 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(t10 + 0.1, 'swell', { gain: 0.25 });
  cue(tNever + 0.1, 'whoosh', { gain: 0.2 });
  cue(tNever + 0.45, 'slam', { gain: 0.5 });

  // 11 ── continuity map 16 / 38, next stop Karur (no captions)
  const t12 = L(12) - 0.1;
  S('c_map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Tiruchirappalli paints in, 16 / 38, next stop Karur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 16, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 12a ── the four shadows again, faint and still, lamp low (WHO?)
  const tLoop = Wd('Tell', 12) - 0.6;
  S('c_who', t12, { cam: [540, 1000], zoom: 0.03, note: 'the lit tent wall again, lamp low: the four tinted shadows stand faint and still in their ring, all facing the empty centre (WHO?)' }, (lt) => {
    tentWall(lt, 540, 1150, 0.55);
    ring(lt, false, 0.6);
    P.tag('WHO?', 540, 1110, lt, 0.15, { size: 120, bg: MAROON, rot: -0.04 });
    P.vignette(0.6); P.grain(); P.border();
  });
  cue(t12 + 0.05, 'whoosh', { gain: 0.18 });

  // 12b ── LOOP: the night tent in hard wind (A s1); the flap slams at the very end
  const PRE = 0.45;
  S('c_loop', tLoop, { cam: [520, 1000], zoom: 0.05, note: "LOOP: A s1's own night striped saffron-maroon tent (tentScene) in hard wind, flap whipping wider and wider, lamp glow jerking across the cloth, embers; the flap slams shut near the very end (crimson-orange burst + flash + shake), then the wind throws it open again into frame 0" }, (lt, d) => {
    const hit = d - PRE, k = lt - hit;
    const [sx, sy] = P.shk(lt, hit, 30, 0.5);
    // flap whips with growing force, is flung wide just before the hit, slams, then is lifted again toward A s1's frame-0 pose (0.9)
    const grow = lerp(0.35, 0.75, eio(clamp(lt / hit)));
    let flap = Math.max(0, grow * Math.sin(lt * 7.5));
    if (k > -0.35 && k <= 0) flap = lerp(flap, 0.95, eo(clamp((k + 0.35) / 0.2))) * (k > -0.08 ? clamp(-k / 0.08) : 1);
    if (k > 0) flap = 0.9 * eio(clamp((k - 0.12) / (PRE - 0.12)));
    ctx.save(); ctx.translate(sx, sy);
    tentScene(lt + 10, { flap, wind: lerp(0.6, 1, eio(clamp(lt / hit))) });
    P.burst(520, 1100, lt, hit, { col: HOT, r: 620, n: 16 });
    ctx.restore();
    P.flash(k > 0 ? 0.55 * (1 - clamp(k / 0.3)) : 0, '#F2A35A');
    P.vignette(0.55); P.grain(); P.border();
  });
  cue(tLoop + 0.1, 'rumble', { gain: 0.3, dur: 1.4 });
  cue(T.dur - PRE, 'slam', { gain: 0.7 });
}
