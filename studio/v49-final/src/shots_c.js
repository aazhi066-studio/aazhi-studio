// v49 part C: lines 8-12 (L(8) -> end). AAZHI 38 #17 Karur: the lost Chera capital Vanji.
// c_coin     a round silver coin turns in a dark light shaft with motes; at 'helmet' it lands face-on: a dark profile
//            silhouette in a crested, bristled Roman-style helmet (no facial features, no letters) (SILVER COIN,
//            ROMAN-STYLE HELMET?); through the 1.0 s silence it settles on pale-gold sand and a thin sheet of water slides over it
// c_pins     poster map of south India: Karur on the dry Tamil plain, Kodungallur on the green Kerala coast, a taut gold
//            thread; Karur pin painted solid gold on 'proved' (TO MANY: VANJI), the Kerala pin keeps glowing on 'disagree'
//            (STILL DISPUTED)
// c_dusk     dusk rose-amber riverbed: an empty wooden pan on the sand, gold grains glint as the water carries sand away,
//            a faint dashed city outline only as a reflection in the channel (FOUND IN A RIVER)
// c_map      continuity 17 / 38, next stop Namakkal (no captions)
// c_ask      the two pins again, close, both glowing, the thread trembling (KARUR OR KERALA?)
// c_loop     LOOP: A a1's top-down wooden pan, sand starts to spiral in the water, a coin edge flashes at the very end
// Content rules: faceless, no letters on coins, no flags, no deity. Deterministic (no Math.random).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const OCHRE = '#D9B77A', ROSE = '#C98F72', PALMYRA = '#4F5B3A', GRANITE = '#8A7D70';
const SANDBED = '#E6CB8E', RIPPLE = '#C9A66B', TEAL = '#4FA3A5';
const PAN = '#7A5230', PAN_LT = '#9A6C42', PAN_DK = '#553821';
const SILVER = '#C9CED6', SILVER_DK = '#8E96A3', SILVER_LT = '#EEF1F5', HEAD = '#2B2F38';
const VGOLD = '#E8B04A';
const KGREEN = '#3F7D4E', KBLUE = '#2F6F8F';
const DUSK = '#E0875A';

function glow(x, y, r, a, rgb = '255,200,110') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- the silver coin ----------
// face-on coin of radius r at (0,0); turn = x-scale (-1..1, the coin spinning on its vertical axis); face shown when turn > 0
function silverCoin(x, y, r, turn, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const sx = Math.max(0.06, Math.abs(turn));
  // edge thickness (visible while turned)
  const th = r * 0.09 * (1 - sx);
  ctx.fillStyle = SILVER_DK; ctx.beginPath(); ctx.ellipse(th * Math.sign(turn || 1), 0, r * sx, r, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.scale(sx, 1);
  ctx.fillStyle = SILVER; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  // rim + beaded border (no letters)
  ctx.strokeStyle = SILVER_DK; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, TAU); ctx.stroke();
  ctx.fillStyle = SILVER_DK;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.022, 0, TAU); ctx.fill(); }
  if (turn > 0) helmetHead(r * 0.72, o.headA ?? 1);
  else { // worn plain reverse: soft abstract wear, nothing readable
    ctx.fillStyle = 'rgba(120,128,140,0.35)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fill();
  }
  // sheen sweeping across
  const sh = o.sheen ?? 0.3;
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(clamp(sh - 0.12), 'rgba(255,255,255,0)');
  g.addColorStop(clamp(sh), 'rgba(255,255,255,0.55)'); g.addColorStop(clamp(sh + 0.12), 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.restore(); ctx.restore();
}
// a dark profile silhouette (facing right) in a crested, bristled helmet. No eye / nose / mouth details.
function helmetHead(s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.scale(s / 100, s / 100); ctx.translate(-4, 12);
  ctx.fillStyle = HEAD;
  // neck + shoulder edge
  ctx.beginPath(); ctx.moveTo(-34, 30); ctx.lineTo(-40, 92); ctx.quadraticCurveTo(0, 104, 34, 90); ctx.lineTo(22, 34); ctx.closePath(); ctx.fill();
  // head: smooth profile silhouette (back of head left, face right, a plain rounded outline)
  ctx.beginPath(); ctx.moveTo(-46, 8); ctx.quadraticCurveTo(-52, -40, -10, -52); ctx.quadraticCurveTo(36, -56, 44, -18);
  ctx.quadraticCurveTo(52, -6, 48, 8); ctx.quadraticCurveTo(50, 26, 36, 38); ctx.quadraticCurveTo(10, 50, -22, 40); ctx.closePath(); ctx.fill();
  // helmet bowl + brim + cheek guard
  ctx.beginPath(); ctx.moveTo(-54, 0); ctx.quadraticCurveTo(-58, -64, 0, -66); ctx.quadraticCurveTo(50, -64, 54, -20); ctx.lineTo(34, -18); ctx.lineTo(-20, -14); ctx.lineTo(-24, 24); ctx.lineTo(-48, 30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5C6370'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, -2); ctx.quadraticCurveTo(-10, -22, 52, -22); ctx.stroke();
  // crest: a curved ridge carrying a row of short bristles
  ctx.strokeStyle = HEAD; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, -26); ctx.quadraticCurveTo(-10, -96, 40, -54); ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, bx = lerp(lerp(-50, -10, k), lerp(-10, 40, k), k), by = lerp(lerp(-26, -96, k), lerp(-96, -54, k), k);
    const tx = 2 * (1 - k) * 40 + 2 * k * 50, ty = 2 * (1 - k) * -70 + 2 * k * 42, n = Math.hypot(tx, ty);
    const nx = ty / n, ny = -tx / n, len = 18 + 6 * Math.sin(k * Math.PI);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + nx * len, by + ny * len); ctx.stroke();
  }
  ctx.restore();
}

// ---------- light shaft scene (c_coin part 1) ----------
function shaftScene(lt, a = 1) {
  ctx.fillStyle = '#16121C'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(250,236,200,0.38)'); g.addColorStop(1, 'rgba(250,236,200,0.04)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(440, -200); ctx.lineTo(720, -200); ctx.lineTo(980, H + 200); ctx.lineTo(160, H + 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(250,236,200,0.12)'; ctx.beginPath(); ctx.moveTo(520, -200); ctx.lineTo(640, -200); ctx.lineTo(760, H + 200); ctx.lineTo(380, H + 200); ctx.closePath(); ctx.fill();
  // motes drifting in the shaft
  for (let i = 0; i < 46; i++) {
    const y = ((rnd(i) * H + lt * (20 + rnd(i + 3) * 30)) % H), x = 300 + rnd(i + 7) * 480 + Math.sin(lt * 0.7 + i) * 20;
    ctx.fillStyle = `rgba(255,240,205,${0.25 + 0.35 * Math.sin(lt * 2 + i * 1.7) ** 2})`; ctx.fillRect(x, y, 4, 4);
  }
  ctx.restore();
}
// ---------- coin on sand under a sliding sheet of water (c_coin part 2) ----------
function sandBed(lt) {
  ctx.fillStyle = SANDBED; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = RIPPLE; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y0 = -100 + i * 140; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 30) { const y = y0 + Math.sin(x * 0.011 + i * 1.3) * 22; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  for (let i = 0; i < 120; i++) { ctx.fillStyle = i % 3 ? 'rgba(160,120,70,0.35)' : 'rgba(255,245,215,0.5)'; ctx.fillRect(rnd(i + 40) * W, rnd(i + 90) * H, 5, 5); }
}
function waterSheet(p, lt) {
  // a thin translucent sheet sliding from left to right; p 0..1 front position
  if (p <= 0) return;
  const fx = lerp(-200, W + 500, eio(p));
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-300, -300);
  for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(fx + Math.sin(y * 0.006 + lt * 2) * 70 - y * 0.12, y);
  ctx.lineTo(-300, H + 300); ctx.closePath();
  ctx.fillStyle = 'rgba(79,163,165,0.30)'; ctx.fill();
  ctx.strokeStyle = 'rgba(240,250,245,0.75)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.clip();
  // caustic lines inside the water
  ctx.strokeStyle = 'rgba(240,252,248,0.28)'; ctx.lineWidth = 5;
  for (let i = 0; i < 14; i++) {
    const y0 = i * 150 - 60; ctx.beginPath();
    for (let x = -300; x <= W + 300; x += 30) { const y = y0 + Math.sin(x * 0.02 + lt * 3 + i) * 14; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- the south India poster map ----------
const PX = (lon) => 540 + (lon - 77.6) * 200, PY = (lat) => 1500 - (lat - 8) * 200;
const pt = ([lat, lon]) => [PX(lon), PY(lat)];
const WEST = [[16.5, 73.4], [15.5, 73.8], [14, 74.4], [13, 74.75], [12, 75.05], [11, 75.8], [10, 76.25], [9, 76.5], [8.5, 76.95], [8.08, 77.55]].map(pt);
const EAST = [[8.08, 77.55], [8.8, 78.2], [9.25, 79.0], [9.5, 79.3], [10.3, 79.3], [10.8, 79.85], [11.5, 79.78], [12.5, 80.15], [13.1, 80.3], [14, 80.1], [15.5, 80.3], [16.5, 81.2]].map(pt);
const GHATS = [[16.5, 74.1], [14.5, 74.9], [12.8, 75.3], [12, 75.9], [11.5, 76.5], [10.6, 76.85], [9.6, 77.2], [8.4, 77.4]].map(pt);
const KAVERI = [[12.4, 75.9], [12.0, 77.2], [11.8, 77.8], [11.2, 77.9], [10.95, 78.1], [10.85, 78.7], [10.9, 79.2], [11.1, 79.8]].map(pt);
const KARUR = pt([10.96, 78.08]), KODU = pt([10.22, 76.2]);
function polyPath(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
function mapPoster(lt, o = {}) {
  const dusk = o.dusk ?? 0;
  P.bg(lt, { bands: dusk ? ['#2A2340', '#3D2E4A', '#5A3A4E'] : [KBLUE, '#2A6585', '#255B78'], sun: null, horizon: 2000 });
  // sea wave dashes
  ctx.strokeStyle = 'rgba(234,242,228,0.22)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const x = rnd(i + 3) * W, y = 300 + rnd(i + 11) * 1300, s = Math.sin(lt * 1.5 + i) * 6; ctx.beginPath(); ctx.moveTo(x - 26 + s, y); ctx.quadraticCurveTo(x + s, y - 10, x + 26 + s, y); ctx.stroke(); }
  // land: whole peninsula (north = neutral dim sand)
  const land = [...WEST, ...EAST.slice(1)];
  polyPath(land); ctx.lineTo(1400, PY(16.5)); ctx.lineTo(1400, -300); ctx.lineTo(-300, -300); ctx.lineTo(-300, PY(16.5)); ctx.closePath();
  ctx.fillStyle = P.mix('#A8987C', '#3A2E40', dusk * 0.5); ctx.fill();
  // Tamil plain: east of the ghats, south of ~13N (pale ochre with dusty rose fields)
  ctx.save(); polyPath(land); ctx.closePath(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(GHATS[0][0], PY(16.5)); ctx.lineTo(1300, PY(16.5)); ctx.lineTo(1300, 1700);
  [...GHATS].reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
  ctx.fillStyle = P.mix(OCHRE, '#5A3A4E', dusk * 0.4); ctx.fill();
  ctx.fillStyle = P.mix(ROSE, '#5A3A4E', dusk * 0.4);
  for (let i = 0; i < 9; i++) { const x = PX(78) + (rnd(i + 21) - 0.3) * 420, y = PY(11.8) + rnd(i + 31) * 420; ctx.beginPath(); ctx.ellipse(x, y, 70, 34, 0.3, 0, TAU); ctx.fill(); }
  // Kerala: between the west coast and the ghats
  ctx.beginPath(); ctx.moveTo(-300, PY(16.5)); GHATS.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(PX(77.6), PY(7.5)); ctx.lineTo(-300, PY(7.5)); ctx.closePath();
  ctx.fillStyle = P.mix(KGREEN, '#24303A', dusk * 0.4); ctx.fill();
  // backwater blues along the Kerala coast
  ctx.strokeStyle = P.mix(KBLUE, '#24303A', dusk * 0.3); ctx.lineWidth = 9;
  ctx.beginPath(); [[11.4, 75.75], [10.6, 76.15], [9.9, 76.38], [9.2, 76.55]].map(pt).forEach(([x, y], i) => (i ? ctx.lineTo(x + 26, y) : ctx.moveTo(x + 26, y))); ctx.stroke();
  // ghats ridge: darker green hills
  ctx.strokeStyle = P.mix('#2E5A3A', '#1E2430', dusk * 0.4); ctx.lineWidth = 34; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  polyPath(GHATS); ctx.stroke();
  ctx.restore();
  // coast edge
  polyPath(land); ctx.strokeStyle = 'rgba(234,242,228,0.55)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
  // Kaveri / Amaravathi river line
  ctx.strokeStyle = TEAL; ctx.lineWidth = 8; polyPath(KAVERI); ctx.stroke();
  ctx.lineWidth = 5; polyPath([[10.3, 77.3], [10.6, 77.7], [10.96, 78.08]].map(pt)); ctx.stroke(); // Amaravathi
  // granite hillocks + palmyra palms on the plain, coconut palms on the coast
  ctx.fillStyle = P.mix(GRANITE, '#3A2E40', dusk * 0.4);
  for (const [la, lo] of [[11.6, 78.2], [10.4, 78.6], [11.3, 79.0]]) { const [x, y] = pt([la, lo]); ctx.beginPath(); ctx.ellipse(x, y, 40, 24, 0, Math.PI, 0); ctx.fill(); }
  for (const [la, lo] of [[11.3, 78.4], [10.6, 78.35], [10.7, 77.8], [11.5, 78.9]]) { const [x, y] = pt([la, lo]); palmyra(x, y, 0.55, lt, P.mix(PALMYRA, '#1E2430', dusk * 0.4)); }
  for (const [la, lo] of [[11.0, 75.95], [9.6, 76.6], [10.6, 76.45]]) { const [x, y] = pt([la, lo]); P.palm(x, y, 0.28, lt, P.mix('#1F4A2E', '#151C24', dusk * 0.4)); }
}
function palmyra(x, y, s, lt, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col;
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2, -110); ctx.stroke();
  const sw = Math.sin(lt * 1.2 + x) * 0.06;
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36 + sw; ctx.beginPath(); ctx.moveTo(2, -110); ctx.lineTo(2 + Math.cos(a - 0.12) * 46, -110 + Math.sin(a - 0.12) * 46); ctx.lineTo(2 + Math.cos(a + 0.12) * 46, -110 + Math.sin(a + 0.12) * 46); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// a poster pin (teardrop) whose head sits at (x, y-110); fill 0..1 = painted solid gold from the bottom up
function pin(x, y, lt, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  const hy = y - 110, r = 46;
  glow(x, hy, 170 + 20 * Math.sin(lt * 4 + x), (o.glow ?? 0.5) * k, o.rgb || '255,206,120');
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 4, 22, 8, 0, 0, TAU); ctx.fill();
  const head = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 14, y - 40, x - r, hy + 30, x - r, hy); ctx.arc(x, hy, r, Math.PI, 0); ctx.bezierCurveTo(x + r, hy + 30, x + 14, y - 40, x, y); ctx.closePath(); };
  head(); ctx.fillStyle = o.col || G.cream; ctx.fill();
  if (o.fill > 0) { ctx.save(); head(); ctx.clip(); ctx.fillStyle = VGOLD; ctx.fillRect(x - 60, lerp(y, hy - r - 4, eo(clamp(o.fill))), 120, 200); ctx.restore(); }
  head(); ctx.strokeStyle = G.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = o.fill >= 1 ? '#FFF2C8' : (o.dot || VGOLD); ctx.beginPath(); ctx.arc(x, hy, 15, 0, TAU); ctx.fill();
  ctx.restore();
}
// taut gold thread between the two pin heads; tw = twang amplitude
function thread(a, b, lt, tw = 0, k = 1) {
  if (k <= 0) return;
  const [x0, y0] = a, [x1, y1] = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0), ny = x1 - x0, n = Math.hypot(nx, ny) || 1;
  const off = tw * Math.sin(lt * 40);
  ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x0 + 6, y0 + 8); ctx.quadraticCurveTo(mx + 6 + nx / n * off, my + 8 + ny / n * off, x1 + 6, y1 + 8); ctx.stroke();
  ctx.strokeStyle = VGOLD; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + nx / n * off, my + ny / n * off, x1, y1); ctx.stroke(); ctx.restore();
}
function pinLabel(text, x, y, size = 34, col = G.cream) {
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '3px'; const w = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(28,26,34,0.82)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.75, w, size * 1.5, 8); ctx.fill(); ctx.restore();
  P.title(text, x, y + 2, size, col, { shadow: null, track: 3 });
}

// ---------- dusk riverbed (c_dusk) ----------
function cityOutline(x, y, s, a, lt, flip = 1) {
  // dashed walled city with low towers, outline only; flip=-1 draws it upside down (a reflection)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * flip);
  ctx.globalAlpha *= a; ctx.strokeStyle = VGOLD; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -lt * 20; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-360, 0);
  const segs = [[-360, -80], [-300, -80], [-300, -150], [-240, -150], [-240, -80], [-120, -80], [-120, -190], [-90, -215], [-60, -190], [-60, -80], [60, -80], [60, -160], [120, -160], [120, -80], [240, -80], [240, -140], [300, -140], [300, -80], [360, -80], [360, 0]];
  segs.forEach(([px, py]) => ctx.lineTo(px, py)); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}
function duskScene(lt) {
  P.bg(lt, { bands: ['#F4B784', '#EFA06C', DUSK, '#C96E5A'], sun: [360, 720, 120], sunCol: '#FCD9A0', horizon: 780 });
  P.hills(780, '#9A6E66', 2, 50); P.hills(800, '#7E5A58', 5, 30);
  // sand bed
  ctx.fillStyle = P.mix(SANDBED, DUSK, 0.28); ctx.fillRect(-300, 790, W + 600, H);
  ctx.strokeStyle = P.mix(RIPPLE, DUSK, 0.3); ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const y = 830 + i * i * 9 + i * 20; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 30) { const yy = y + Math.sin(x * 0.01 + i) * (4 + i * 1.5); x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  // braided far channels (sky reflected)
  ctx.fillStyle = P.mix(TEAL, DUSK, 0.45);
  for (const [y, x0, x1, h] of [[820, -100, 500, 10], [845, 380, 1200, 12], [880, -100, 300, 14]]) { ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y, (x1 - x0) / 2, h, 0, 0, TAU); ctx.fill(); }
  // main channel sweeping across the middle
  const top = (x) => 1000 + Math.sin(x * 0.004 + 1) * 40 + x * 0.06, bot = (x) => 1230 + Math.sin(x * 0.005 + 2) * 50 + x * 0.05;
  ctx.beginPath(); ctx.moveTo(-300, top(-300)); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, top(x)); for (let x = W + 300; x >= -300; x -= 30) ctx.lineTo(x, bot(x)); ctx.closePath();
  const wg = ctx.createLinearGradient(0, 980, 0, 1290); wg.addColorStop(0, P.mix(TEAL, '#F2A070', 0.55)); wg.addColorStop(1, P.mix(TEAL, DUSK, 0.25));
  ctx.fillStyle = wg; ctx.fill();
  ctx.save(); ctx.clip();
  // the lost city: only its reflection, wobbling
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.beginPath(); ctx.rect(-300, 1040 + i * 30, W + 600, 30); ctx.clip(); cityOutline(600 + Math.sin(lt * 2.4 + i * 0.9) * 10, 1036, 0.85, 0.85 + 0.15 * Math.sin(lt * 1.5), lt, -1); ctx.restore(); }
  // sun reflection streaks + flow lines
  ctx.fillStyle = 'rgba(252,217,160,0.55)'; for (let i = 0; i < 6; i++) ctx.fillRect(330 + Math.sin(lt * 2 + i) * 20 - 50 + i * 5, 1020 + i * 30, 100 - i * 10, 6);
  ctx.strokeStyle = 'rgba(255,240,220,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) { const x = ((rnd(i) * 1600 + lt * 90) % 1600) - 300, y = 1030 + rnd(i + 5) * 180; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70, y + 4); ctx.stroke(); }
  // sand + gold grains carried downstream
  for (let i = 0; i < 70; i++) {
    const sp = 60 + rnd(i + 2) * 80, x = ((rnd(i + 9) * 1500 + lt * sp) % 1500) - 200, y = 1060 + rnd(i + 13) * 160 + Math.sin(lt * 3 + i) * 6;
    const gold = i % 5 === 0;
    if (gold) { const tw = 0.5 + 0.5 * Math.sin(lt * 7 + i * 2.1); glow(x, y, 26, 0.55 * tw, '255,214,120'); ctx.fillStyle = '#FFE19A'; ctx.fillRect(x - 3, y - 3, 7, 7); }
    else { ctx.fillStyle = 'rgba(230,203,142,0.8)'; ctx.fillRect(x, y, 5, 4); }
  }
  ctx.restore();
  // foam edge
  ctx.strokeStyle = 'rgba(255,240,225,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 30) { const y = top(x) + Math.sin(x * 0.03 + lt * 2) * 3; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  // the empty wooden pan lying tilted on the near sand
  ctx.save(); ctx.translate(600, 1400); ctx.rotate(-0.1); ctx.scale(1.25, 1.5);
  ctx.fillStyle = 'rgba(90,50,40,0.35)'; ctx.beginPath(); ctx.ellipse(30, 40, 290, 70, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(PAN_DK, DUSK, 0.15); ctx.beginPath(); ctx.ellipse(0, 10, 280, 96, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = P.mix(PAN, DUSK, 0.15); ctx.beginPath(); ctx.ellipse(0, 0, 280, 96, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(PAN_DK, DUSK, 0.1); ctx.beginPath(); ctx.ellipse(0, 4, 236, 74, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = P.mix(PAN_LT, '#F2B07A', 0.4); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 270, 90, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,24,14,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 6, 200 - i * 40, 60 - i * 12, 0, 0.2, 2.9); ctx.stroke(); }
  // a last few grains in the empty pan
  for (let i = 0; i < 5; i++) { const tw = 0.5 + 0.5 * Math.sin(lt * 5 + i * 1.9); glow(-60 + i * 35, 22 + (i % 2) * 10, 18, 0.5 * tw, '255,214,120'); ctx.fillStyle = '#FFE19A'; ctx.fillRect(-62 + i * 35, 20 + (i % 2) * 10, 5, 5); }
  ctx.restore();
}

// ---------- the loop pan (top-down; same look as A a1) ----------
export function panScene(lt, o = {}) {
  const sw = o.swirl ?? 1, cx = 540, cy = 900, R = 470;
  // shallow river water around the pan
  ctx.fillStyle = P.mix(TEAL, '#1E4F58', 0.35); ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = 'rgba(230,246,240,0.18)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) { const x = ((rnd(i) * 1500 + lt * 60) % 1500) - 200, y = rnd(i + 4) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 10, x + 90, y); ctx.stroke(); }
  // pan shadow, rim, bowl
  ctx.fillStyle = 'rgba(10,30,34,0.45)'; ctx.beginPath(); ctx.arc(cx + 24, cy + 30, R + 24, 0, TAU); ctx.fill();
  ctx.fillStyle = PAN; ctx.beginPath(); ctx.arc(cx, cy, R + 20, 0, TAU); ctx.fill();
  ctx.strokeStyle = PAN_LT; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, R + 8, Math.PI * 1.0, Math.PI * 1.7); ctx.stroke();
  // wood grain rings
  ctx.strokeStyle = PAN_DK; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, R - 6 - i * 10, 0.3 + i, 2.4 + i); ctx.stroke(); }
  // water in the bowl
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 34, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, R); g.addColorStop(0, P.mix(TEAL, '#BFE3D8', 0.25)); g.addColorStop(1, P.mix(TEAL, PAN_DK, 0.45));
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  // sand spiral arms rotating
  const rot = lt * 1.6 * sw + (o.phase || 0);
  for (let arm = 0; arm < 3; arm++) {
    for (let i = 0; i < 60; i++) {
      const k = i / 60, a = rot + arm * (TAU / 3) + k * 4.2, r = 40 + k * (R - 90);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = 34 * (1 - k * 0.5) * (0.6 + 0.4 * sw);
      ctx.fillStyle = i % 4 ? SANDBED : RIPPLE; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.55, a + 1.2, 0, TAU); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // sand pile at centre
  ctx.fillStyle = SANDBED; ctx.beginPath(); ctx.arc(cx, cy, 90, 0, TAU); ctx.fill();
  ctx.fillStyle = RIPPLE; ctx.beginPath(); ctx.arc(cx + 12, cy + 14, 60, 0, TAU); ctx.fill();
  // gold glints riding the spiral
  for (let i = 0; i < 18; i++) {
    const a = rot * 1.1 + i * 2.39, r = 110 + rnd(i + 2) * (R - 180), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, tw = 0.5 + 0.5 * Math.sin(lt * 6 + i * 1.7);
    glow(x, y, 26, 0.6 * tw, '255,214,120'); ctx.fillStyle = '#FFE19A'; ctx.fillRect(x - 4, y - 4, 8, 8);
  }
  // water surface swirl highlights
  ctx.strokeStyle = 'rgba(240,252,248,0.35)'; ctx.lineWidth = 6;
  for (let i = 0; i < 5; i++) { const r = 140 + i * 65; ctx.beginPath(); ctx.arc(cx, cy, r, rot * 1.3 + i, rot * 1.3 + i + 0.9); ctx.stroke(); }
  // coin edge (o.coin 0..1 = emerges + flashes)
  const ck = o.coin ?? 0;
  if (ck > 0) {
    const x = cx + 150, y = cy - 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
    ctx.fillStyle = SILVER_DK; ctx.beginPath(); ctx.ellipse(0, 6, 70 * ck, 18 * ck, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = SILVER_LT; ctx.beginPath(); ctx.ellipse(0, 0, 70 * ck, 14 * ck, 0, Math.PI, 0); ctx.fill();
    ctx.restore();
    glow(x, y, 260 * ck, 0.75 * ck, '255,240,200');
  }
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 8 ── silver coin in a light shaft -> helmet silhouette -> silence: settles on sand under a sheet of water
  const t8 = L(8), tSil = Wd('silver', 8), tHelm = Wd('helmet', 8), tQuiet = Le(8), t9 = L(9) - 0.05;
  S('c_coin', t8, { cam: [540, 860], zoom: 0.035, note: 'dark light shaft with motes: a round silver coin spins; on "helmet" it lands face-on showing a dark profile silhouette in a crested bristled Roman-style helmet (no features, no letters) (SILVER COIN, ROMAN-STYLE HELMET?); in the 1.0 s silence it settles on pale-gold sand and a thin sheet of water slides over it' }, (lt, d) => {
    const hk = tHelm - t8, qk = tQuiet - t8;
    // spin: slows down and lands face-on at 'helmet'
    const spinP = clamp(lt / hk), ang = (1 - eo(spinP)) * 7.5 * Math.PI;
    const turn = lt >= hk ? 1 : Math.cos(ang);
    const settle = eio(clamp((lt - qk + 0.15) / 0.55));
    // part 1: shaft
    shaftScene(lt, 1 - settle);
    // part 2: sand bed fades up
    if (settle > 0) { ctx.save(); ctx.globalAlpha = settle; sandBed(lt); ctx.restore(); }
    const bob = Math.sin(lt * 1.6) * 14 * (1 - settle);
    const r = lerp(250, 280, settle), y = lerp(820, 900, settle) + bob;
    // shadow on sand
    if (settle > 0) { ctx.fillStyle = `rgba(110,80,40,${0.35 * settle})`; ctx.beginPath(); ctx.ellipse(560, y + 30, r, r * 0.98, 0, 0, TAU); ctx.fill(); }
    glow(540, y, 420, 0.4 * (1 - settle) + 0.25 * P.pop(lt, hk, 0.3) * (1 - settle), '250,236,200');
    silverCoin(540, y, r, turn, { rot: lerp(0, -0.18, settle), sheen: (lt * 0.45) % 1.4 - 0.2 });
    P.burst(540, y, lt, hk + 0.02, { col: '#F4F1E8', r: 420, n: 16 });
    // the thin water sheet slides over it in the quiet
    waterSheet(clamp((lt - qk - 0.05) / 0.95), lt);
    // tags
    const tagA = 1 - clamp((lt - qk - 0.1) / 0.3);
    ctx.save(); ctx.globalAlpha = tagA;
    P.tag('SILVER COIN', 540, 330, lt, tSil - t8, { bg: '#5E6672', size: 54 });
    P.tag('ROMAN-STYLE HELMET?', 540, 1330, lt, hk + 0.05, { bg: G.ink, size: 50, rot: 0.03 });
    ctx.restore();
    P.vignette(0.55); P.grain(); P.border();
  });
  cue(tSil, 'whoosh', { gain: 0.15 });
  cue(tHelm + 0.02, 'sparkle', { gain: 0.35 });
  cue(tQuiet + 0.08, 'slide', { gain: 0.22 });

  // 9 ── two pins: Karur painted gold on 'proved', the Kerala pin keeps glowing on 'disagree'
  const tProved = Wd('proved', 9), tDis = Wd('disagree', 9), tOthers = Wd('Others', 9), t10 = L(10) - 0.1;
  S('c_pins', t9, { cam: [500, 960], zoom: 0.035, note: 'gouache poster map of south India: Karur pin on the dry ochre Tamil plain, Kodungallur pin on the green Kerala coast, a taut gold thread; on "proved" the Karur pin is painted solid gold (TO MANY: VANJI); on "disagree" the Kerala pin still glows and the thread twangs (STILL DISPUTED)' }, (lt) => {
    const pk = tProved - t9, ok = tOthers - t9, dk = tDis - t9;
    mapPoster(lt);
    const fill = clamp((lt - pk) / 0.45);
    const kerGlow = 0.45 + 0.25 * Math.sin(lt * 3) + 0.35 * P.pop(lt, ok, 0.4);
    const tw = 26 * Math.max(0, 1 - Math.abs(lt - dk - 0.3) / 0.6) + 10 * Math.max(0, 1 - Math.abs(lt - pk - 0.2) / 0.4);
    thread([KODU[0], KODU[1] - 110], [KARUR[0], KARUR[1] - 110], lt, tw);
    pin(KODU[0], KODU[1], lt, { k: P.pop(lt, 0.1), glow: kerGlow, rgb: '170,240,190' });
    pin(KARUR[0], KARUR[1], lt, { k: P.pop(lt, 0.0), fill, glow: 0.45 + 0.4 * fill });
    P.burst(KARUR[0], KARUR[1] - 110, lt, pk + 0.1, { col: VGOLD, r: 230, n: 14 });
    pinLabel('KARUR', KARUR[0], KARUR[1] + 46);
    pinLabel('KODUNGALLUR', KODU[0], KODU[1] + 46, 30);
    P.tag('TO MANY: VANJI', 560, 300, lt, pk + 0.15, { bg: '#B8733A', size: 54 });
    P.tag('STILL DISPUTED', 540, 1330, lt, dk, { bg: G.ink, size: 54, rot: 0.03 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(t9 + 0.05, 'whoosh', { gain: 0.15 });
  cue(tProved + 0.1, 'sparkle', { gain: 0.35 });
  cue(tDis + 0.2, 'boing', { gain: 0.2 });

  // 10 ── dusk riverbed aftershock: empty pan, grains carried away, the city only as a reflection
  const tFound = Wd('found', 10), tMap = Le(10) + 0.25;
  S('c_dusk', t10, { cam: [600, 1150], zoom: 0.04, note: 'dusk rose-amber over the wide Amaravathi riverbed: an empty wooden pan tilted on the sand, gold grains glint as the channel carries sand away, a faint dashed gold walled-city outline only as a wobbling reflection in the water (FOUND IN A RIVER)' }, (lt) => {
    duskScene(lt);
    P.tag('FOUND IN A RIVER', 540, 330, lt, tFound - t10, { bg: '#A4553A', size: 56 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(t10 + 0.1, 'slide', { gain: 0.2 });
  cue(tFound + 0.1, 'sparkle', { gain: 0.25 });

  // 11 ── continuity 17 / 38, next stop Namakkal (captions off)
  const t12 = L(12) - 0.1;
  S('c_map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Karur paints in, 17 / 38, next stop Namakkal (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 17, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 12 ── the last question: both pins glowing, the thread trembling
  const tLoop = Wd('Tell', 12) - 0.45;
  S('c_ask', t12, { cam: [480, 980], zoom: 0.03, note: 'dusk-tinted poster map close on the two pins, both glowing, the gold thread trembling between them (KARUR OR KERALA?)' }, (lt) => {
    ctx.save(); ctx.translate(480, 980); ctx.scale(1.35, 1.35); ctx.translate(-480, -980);
    mapPoster(lt + 5, { dusk: 1 });
    thread([KODU[0], KODU[1] - 110], [KARUR[0], KARUR[1] - 110], lt, 8 * Math.sin(lt * 2) + 6);
    pin(KODU[0], KODU[1], lt, { glow: 0.75 + 0.2 * Math.sin(lt * 5), rgb: '170,240,190' });
    pin(KARUR[0], KARUR[1], lt, { glow: 0.75 + 0.2 * Math.sin(lt * 5 + 2), fill: 1 });
    ctx.restore();
    P.tag('KARUR OR KERALA?', 540, 340, lt, 0.02, { bg: G.ink, size: 58 });
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(t12 + 0.05, 'whoosh', { gain: 0.16 });

  // 12b ── LOOP: A a1's pan close; sand begins to spiral, a coin edge flashes at the very end -> frame 0
  const PRE = 0.55;
  S('c_loop', tLoop, { cam: [540, 900], zoom: 0.05, note: "LOOP: A a1's top-down round wooden pan of river water and pale-gold sand; the sand starts to spiral faster and a silver coin edge flashes out of it at the very end (flash + shake) -> frame 0" }, (lt, d) => {
    const hit = d - PRE, k = lt - hit;
    const [sx, sy] = P.shk(lt, hit, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    panScene(lt, { swirl: lerp(0.35, 1.1, eio(clamp(lt / d))), coin: eo(clamp((k + 0.2) / 0.25)) });
    P.burst(690, 840, lt, hit, { col: VGOLD, r: 380, n: 16 });
    ctx.restore();
    P.flash(k > 0 ? 0.6 * (1 - clamp(k / 0.35)) : 0, '#FFF2C8');
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'whoosh', { gain: 0.2 });
  cue(T.dur - PRE, 'sparkle', { gain: 0.45 });
}
