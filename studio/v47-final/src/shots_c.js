// v47 part C: lines 8-12 (L(8) -> end). AAZHI 38 #15 Mayiladuthurai: Tranquebar, Cathi and Mari, Fort Dansborg.
// c_ledger  dim slate light: the blank cream ledger closes slowly on a dark desk, dust motes in a light shaft, two cold
//           empty lamp wicks with a last thread of smoke where the two flames were (SILENT)
// c_route   flat poster sea-route map: dashed route from the Tranquebar coast round Africa to a cold slate Denmark shape,
//           small cream dots (people) drift along it as faint pale lights (TRADE, TAMIL SERVANTS)
// c_fort    dusk teal today: plain ochre-cream Fort Dansborg on the beach, catamarans drawn up, slow push (STILL STANDS)
// c_window  closer on the fort's upper storey at deepening dusk; on 'names' two small lamp flames re-light in one window (THEIR NAMES)
// c_map     continuity 15 / 38, next stop Tiruchirappalli (no captions)
// c_where   two small flames floating over a dark night sea (WHERE?)
// c_loop    LOOP: the same extreme close as A s1, dark ship's hold, low lantern with two flames starts to swing as the hull
//           lurches, a cold slate wave hits the porthole at the very end (crimson-orange burst + flash + shake) -> frame 0
// Content rules: faceless, no flags, no crosses, no letters on documents (soft grey lines only), short UPPERCASE tags.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const FORT = '#E2C27A', FORT_DK = '#B8954E', FORT_WIN = '#5A4632';
const FLAME = '#FFD15C', FLAME_CORE = '#EB7A2B';
const SLATE = '#4C5D73', INDIGO = '#1E2440';
const LEDGER = '#F1E6CB', LEDGER_SH = '#D9CBA8', COVER = '#5A3A2C', COVER_DK = '#3E271D';
const DUSK = ['#1C3A46', '#25505A', '#3D6E70', '#6E8E84', '#C99A78'];
const SLATE_SKY = ['#2A3342', '#343F50', '#3E4A5C', '#46536A'];

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,206,120') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.35, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// one small oil-lamp flame (teardrop), lean = sideways bend, s = size, k = 0..1 alive
function flame(x, y, s, lt, k = 1, lean = 0, seed = 0) {
  if (k <= 0.01) return;
  const fl = 1 + 0.08 * Math.sin(lt * 17 + seed * 3) + 0.05 * Math.sin(lt * 29 + seed);
  const h = 62 * s * k * fl, w = 20 * s * k;
  glow(x, y - h * 0.4, 90 * s * k, 0.55 * k);
  ctx.save(); ctx.translate(x, y);
  const tip = lean * h * 0.9;
  ctx.fillStyle = FLAME; ctx.beginPath(); ctx.moveTo(-w, 0);
  ctx.bezierCurveTo(-w, -h * 0.45, tip - w * 0.2, -h * 0.75, tip, -h); ctx.bezierCurveTo(tip + w * 0.2, -h * 0.75, w, -h * 0.45, w, 0);
  ctx.arc(0, 0, w, 0, Math.PI); ctx.fill();
  ctx.fillStyle = FLAME_CORE; ctx.beginPath(); ctx.ellipse(tip * 0.25, -h * 0.18, w * 0.45, h * 0.22, lean * 0.3, 0, TAU); ctx.fill();
  ctx.restore();
}
// small clay oil lamp (side view)
function clayLamp(x, y, s, col = '#8A5A3C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-50, 30, 0, 32); ctx.quadraticCurveTo(50, 30, 70, -4); ctx.lineTo(92, -14); ctx.lineTo(80, -20); ctx.lineTo(-60, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, -18, 56, 8, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function smoke(x, y, lt, a, seed = 0) {
  if (a <= 0.01) return;
  ctx.save(); ctx.strokeStyle = `rgba(200,205,214,${a})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const k = i / 24, yy = y - k * 260, xx = x + Math.sin(k * 7 + lt * 1.6 + seed) * 22 * k + k * 30; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke(); ctx.restore();
}
function motes(lt, x0, y0, w, h, n, a = 0.5, seed = 0) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i + seed) * w + lt * (8 + rnd(i + 3) * 14)) % w), y = y0 + ((rnd(i + seed + 40) * h - lt * (6 + rnd(i + 9) * 10)) % h + h) % h;
    ctx.fillStyle = `rgba(240,232,210,${a * (0.4 + 0.6 * Math.abs(Math.sin(lt * 1.3 + i)))})`; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i + 7) * 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Fort Dansborg: plain low two-storey ochre-cream sea fort, flat roofline, small square windows, a low sloping bastion wall.
// (x, y) = centre of the front face at ground level. litWin: [col, row] of the window that holds the two lamps.
const FW = 640, FH = 300, SIDE = 170;
function winXY(c, r) { return [-FW / 2 + 70 + c * 100, -FH + 60 + r * 140]; }
function dansborg(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // shadow side (receding to the right)
  ctx.fillStyle = FORT_DK; ctx.beginPath(); ctx.moveTo(FW / 2, 0); ctx.lineTo(FW / 2 + SIDE, -60); ctx.lineTo(FW / 2 + SIDE, -FH - 60 - 18); ctx.lineTo(FW / 2, -FH - 18); ctx.closePath(); ctx.fill();
  // front face
  ctx.fillStyle = FORT; ctx.fillRect(-FW / 2, -FH, FW, FH);
  // flat roof parapet + storey band
  ctx.fillStyle = mixc(FORT, '#FFF4D8', 0.35); ctx.fillRect(-FW / 2 - 10, -FH - 18, FW + 20, 22);
  ctx.fillStyle = FORT_DK; ctx.fillRect(-FW / 2, -FH / 2 - 8, FW, 10);
  ctx.fillStyle = mixc(FORT_DK, '#000', 0.12); ctx.beginPath(); ctx.moveTo(FW / 2 + 10, -FH + 4); ctx.lineTo(FW / 2 + SIDE, -FH - 56); ctx.lineTo(FW / 2 + SIDE, -FH - 78); ctx.lineTo(FW / 2 + 10, -FH - 18); ctx.closePath(); ctx.fill();
  // windows: two rows of six small squares
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
    const [wx, wy] = winXY(c, r);
    if (r === 1 && (c === 2 || c === 3)) continue; // gate space
    const lit = o.lit && o.lit[0] === c && o.lit[1] === r;
    ctx.fillStyle = lit ? mixc(FORT_WIN, '#C88A3A', o.litK || 0) : FORT_WIN; ctx.fillRect(wx - 22, wy - 22, 44, 44);
    ctx.fillStyle = 'rgba(255,244,216,0.35)'; ctx.fillRect(wx - 26, wy + 22, 52, 6);
  }
  // side windows (smaller, receding)
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const sx = FW / 2 + 45 + c * 75, sy = -FH + 50 + r * 140 - (45 + c * 75) * 0.35;
    ctx.fillStyle = mixc(FORT_WIN, '#000', 0.2); ctx.beginPath(); ctx.moveTo(sx - 14, sy - 18); ctx.lineTo(sx + 14, sy - 28); ctx.lineTo(sx + 14, sy + 10); ctx.lineTo(sx - 14, sy + 20); ctx.closePath(); ctx.fill();
  }
  // plain gate (flat lintel)
  ctx.fillStyle = FORT_WIN; ctx.fillRect(-56, -110, 112, 110); ctx.fillStyle = FORT_DK; ctx.fillRect(-70, -126, 140, 16);
  // low sloping bastion wall to the left
  ctx.fillStyle = FORT_DK; ctx.beginPath(); ctx.moveTo(-FW / 2 + 30, 0); ctx.lineTo(-FW / 2 + 30, -120); ctx.lineTo(-FW / 2 - 200, -100); ctx.lineTo(-FW / 2 - 290, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FORT; ctx.beginPath(); ctx.moveTo(-FW / 2 + 30, -120); ctx.lineTo(-FW / 2 - 200, -100); ctx.lineTo(-FW / 2 - 226, -70); ctx.lineTo(-FW / 2 + 30, -88); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mixc(FORT, '#FFF4D8', 0.35); ctx.fillRect(-FW / 2 - 200, -108, 230, 10);
  ctx.restore();
}
const mixc = (a, b, k) => P.mix(a, b, k);
// kattumaram: a few lashed logs with an upturned prow, drawn up on the sand (side view)
function catamaran(x, y, s, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  ctx.fillStyle = '#4A3326'; ctx.beginPath(); ctx.moveTo(-150, -8); ctx.lineTo(110, -8); ctx.quadraticCurveTo(170, -12, 190, -50); ctx.quadraticCurveTo(170, 6, 120, 12); ctx.lineTo(-150, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6A4A36'; ctx.fillRect(-150, -8, 260, 6);
  ctx.fillStyle = 'rgba(30,20,16,0.3)'; ctx.beginPath(); ctx.ellipse(0, 16, 170, 10, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3A271D'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, -8); ctx.lineTo(-90, -120); ctx.stroke(); // leaning pole
  ctx.restore();
}

// ---------- loop hold: local copy of A's holdScene (src/shots_a.js), same framing, colours, lantern and porthole ----------
// holdScene(u) is called with u = lt - d (A's clock, ending at A's frame 0), so the lantern swing runs straight into a1-hold.
const WOOD = '#2B1C15', WOOD_M = '#3A271D', WOOD_L = '#4C3426', WOOD_DK = '#1A110C';
const SLATE_L = '#7C8DA3', SLATE_DK = '#2C3748', LAMP = '#FFD15C', LAMP_CORE = '#EB7A2B', HOT = '#D9502F';
function aFlame(x, y, s, bend, t, a = 1) {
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
  aFlame(-48, 330, 0.95, bend, t); aFlame(48, 330, 0.95, bend * 1.1, t + 0.4);
  ctx.fillStyle = '#5A3A20'; ctx.fillRect(-90, 330, 180, 22);
  // cage bars + base
  ctx.fillStyle = '#1E1510';
  for (const bx of [-128, -66, -4, 58, 120]) ctx.fillRect(bx, 142, 8, 250);
  ctx.fillRect(-128, 254, 256, 8);
  ctx.fillStyle = '#231913'; ctx.fillRect(-150, 390, 300, 30); ctx.beginPath(); ctx.moveTo(-120, 420); ctx.lineTo(120, 420); ctx.lineTo(80, 452); ctx.lineTo(-80, 452); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(-116, 150, 14, 230);
  ctx.restore();
}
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
function spray(cx, cy, lt, t0) {
  const u = lt - t0; if (u < 0 || u > 0.9) return;
  ctx.save(); ctx.fillStyle = G.foam;
  for (let i = 0; i < 22; i++) {
    const a = rnd(i + 1) * TAU, sp = 500 + rnd(i + 7) * 900, x = cx + Math.cos(a) * sp * u, y = cy + Math.sin(a) * sp * u + 600 * u * u, r = (6 + rnd(i) * 14) * (1 + u * 2);
    ctx.globalAlpha = 0.85 * (1 - u / 0.9); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function holdScene(lt, o = {}) {
  const roll = 0.07 * Math.sin(lt * 2.4 + 0.5) + (lt >= 0 ? 0.04 * Math.exp(-lt * 2) * Math.sin(lt * 14) : 0);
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
  porthole(760, 560, 170, lt, o.hit ?? clamp((lt + 0.12) / 1.1), roll);
  // a coil of rope + a barrel in the lower dark
  ctx.fillStyle = '#20150F'; ctx.beginPath(); ctx.ellipse(220, 1480, 220, 60, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3A2A1C'; ctx.beginPath(); ctx.roundRect(780, 1150, 260, 340, 40); ctx.fill(); ctx.fillStyle = '#1A120C'; ctx.fillRect(780, 1210, 260, 16); ctx.fillRect(780, 1410, 260, 16);
  ctx.restore();
  // lantern swinging hard (pendulum from above the frame), lit planks around it
  const w0 = 3.3, A = 0.26 * (o.amp ?? 1), ang = A * Math.sin(lt * w0 + 1.3), angV = A * w0 * Math.cos(lt * w0 + 1.3);
  lantern(500, -120, 560, ang + roll, angV, lt, 1.25);
  return { roll };
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 8 ── the blank ledger closes in dim slate light; the two lamps are cold (SILENT)
  const t8 = L(8), tSil = Wd('silent', 8);
  S('c_ledger', t8, { cam: [540, 860], zoom: 0.035, note: 'dim slate light on a dark desk: the blank cream ledger (soft grey lines, no letters) closes slowly, dust motes drift in a light shaft, two cold clay lamps with dark wicks and a last thread of smoke where the two flames were (SILENT)' }, (lt, d) => {
    ctx.fillStyle = '#1E2430'; ctx.fillRect(-300, -300, W + 600, H + 600);
    // desk planks
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#2C2622' : '#332B26'; ctx.fillRect(-300, 300 + i * 150, W + 600, 150); }
    // slanting cold light shaft
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#9AAAC0'; ctx.beginPath(); ctx.moveTo(760, -100); ctx.lineTo(1100, -100); ctx.lineTo(560, 1500); ctx.lineTo(120, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
    // ledger: right half stays, left half (cover + page) swings over onto it
    const bx = 560, by = 860, pw = 360, ph = 560, cl = eio(clamp((lt - 0.4) / 1.8));
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(bx - pw - 20 + cl * pw, by - ph / 2 + 24, (pw + 20) * (2 - cl) + 20, ph + 10, 14); ctx.fill();
    ctx.fillStyle = COVER_DK; ctx.beginPath(); ctx.roundRect(bx - 10, by - ph / 2 - 14, pw + 24, ph + 28, 10); ctx.fill();
    const page = (x0, w, flip) => {
      ctx.fillStyle = LEDGER; ctx.fillRect(x0, by - ph / 2, w, ph);
      ctx.fillStyle = LEDGER_SH; ctx.fillRect(flip ? x0 + w - 18 : x0, by - ph / 2, 18 * Math.sign(w) || 0, ph);
      ctx.strokeStyle = 'rgba(120,120,128,0.35)'; ctx.lineWidth = 4;
      for (let r = 0; r < 14; r++) { const yy = by - ph / 2 + 50 + r * 34; const a = x0 + 30 * Math.sign(w), b = x0 + w * (0.55 + 0.35 * rnd(r + (flip ? 30 : 0))); ctx.beginPath(); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.stroke(); }
    };
    page(bx, pw, false);
    // the swinging half: angle 0 (open, lying left) -> PI (closed onto the right)
    const ang = cl * Math.PI, wv = -pw * Math.cos(ang), lift = Math.sin(ang) * 40;
    ctx.save(); ctx.translate(0, -lift);
    if (wv < 0) {
      ctx.fillStyle = COVER; ctx.beginPath(); ctx.roundRect(bx + wv - 14, by - ph / 2 - 14, -wv + 14, ph + 28, 10); ctx.fill();
      page(bx + wv, -wv, true);
    } else {
      ctx.fillStyle = COVER; ctx.beginPath(); ctx.roundRect(bx, by - ph / 2 - 14, wv + 14, ph + 28, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,210,0.08)'; ctx.fillRect(bx + 20, by - ph / 2 + 10, Math.max(0, wv - 30), ph - 20);
      ctx.strokeStyle = COVER_DK; ctx.lineWidth = 8; ctx.strokeRect(bx + 30, by - ph / 2 + 30, Math.max(0, wv - 50), ph - 60);
    }
    ctx.restore();
    // spine
    ctx.fillStyle = COVER_DK; ctx.fillRect(bx - 8, by - ph / 2 - 14, 16, ph + 28);
    // quill resting at an angle (plain)
    ctx.save(); ctx.translate(300, 1300); ctx.rotate(-0.5); ctx.fillStyle = '#D8D0BC'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(140, -40, 300, -10); ctx.quadraticCurveTo(140, 10, 0, 0); ctx.fill(); ctx.strokeStyle = '#2A2420'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(300, -10); ctx.stroke(); ctx.restore();
    // two cold lamps, the empty space where the flames were
    clayLamp(720, 1300, 0.9); clayLamp(880, 1300, 0.9);
    for (const [i, x] of [[0, 800], [1, 960]]) { ctx.fillStyle = '#1A1412'; ctx.fillRect(x - 4, 1270, 8, 14); smoke(x, 1268, lt, 0.35 * (1 - clamp(lt / d)) + 0.08, i * 3); }
    ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = G.cream; ctx.setLineDash([10, 10]); ctx.lineWidth = 3;
    for (const x of [800, 960]) { ctx.beginPath(); ctx.ellipse(x, 1235, 22, 40, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    motes(lt, 150, 200, 820, 1200, 40, 0.45, 3);
    P.tag('SILENT', 540, 330, lt, tSil - t8, { size: 96, bg: SLATE, rot: -0.04 });
    P.vignette(0.55); P.grain(); P.border();
  });
  cue(t8 + 0.05, 'whoosh', { gain: 0.2 });
  cue(t8 + 0.4 + 1.75, 'thud', { gain: 0.45 });

  // 9 ── flat poster sea-route map: Tranquebar -> round Africa -> cold Denmark, small pale lights travel (TRADE, TAMIL SERVANTS)
  const t9 = L(9) - 0.15, tTrade = Wd('trade', 9), tServ = Wd('Tamil', 9);
  const ROUTE = [[860, 900], [760, 1060], [560, 1290], [400, 1380], [290, 1300], [210, 1020], [130, 840], [160, 640], [250, 520], [420, 430], [520, 330]];
  const routeLen = (() => { let s = 0; const acc = [0]; for (let i = 1; i < ROUTE.length; i++) { s += Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); acc.push(s); } return acc; })();
  const along = (k) => { const s = clamp(k) * routeLen[routeLen.length - 1]; let i = 1; while (i < ROUTE.length - 1 && routeLen[i] < s) i++; const f = (s - routeLen[i - 1]) / (routeLen[i] - routeLen[i - 1]); return [lerp(ROUTE[i - 1][0], ROUTE[i][0], f), lerp(ROUTE[i - 1][1], ROUTE[i][1], f)]; };
  S('c_route', t9, { cam: [520, 860], zoom: 0.035, note: 'flat poster sea-route map in muted teal: India with the Tranquebar coast lower right, Africa left, Europe top with a cold slate Denmark shape; a dashed cream route draws round the Cape, small cream dots (people, no faces) drift along it as faint pale lights (TRADE, TAMIL SERVANTS)' }, (lt, d) => {
    ctx.fillStyle = '#2C5560'; ctx.fillRect(-300, -300, W + 600, H + 600);
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = 'rgba(234,242,228,0.07)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, 250 + i * 150 + Math.sin(x * 0.01 + i + lt * 0.5) * 8); ctx.stroke(); }
    const land = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
    // Africa
    land([[60, 700], [200, 640], [330, 660], [420, 760], [470, 880], [430, 1000], [380, 1140], [330, 1280], [290, 1320], [250, 1240], [220, 1080], [150, 960], [60, 900]], '#C9A46A');
    // Arabia + Asia shelf
    land([[440, 690], [560, 640], [640, 760], [600, 820], [500, 800]], '#C9A46A');
    land([[600, 600], [1100, 520], [1100, 760], [960, 780], [880, 760], [820, 700], [700, 680]], '#BC9A66');
    // India (Tranquebar coast at its south-east)
    land([[760, 720], [960, 740], [920, 860], [870, 960], [840, 990], [810, 930], [780, 820]], '#E2B067');
    // Ceylon, faded
    land([[880, 1000], [905, 1010], [900, 1050], [878, 1040]], 'rgba(110,150,100,0.6)');
    // Europe (warm grey) + cold slate Denmark / Scandinavia
    land([[-100, 560], [120, 560], [240, 500], [360, 520], [480, 480], [640, 460], [720, 380], [600, 300], [460, 360], [360, 320], [220, 380], [120, 420], [-100, 420]], '#9C9A86');
    land([[470, 360], [520, 300], [540, 340], [520, 380]], SLATE);
    land([[560, 120], [640, 160], [620, 280], [580, 320], [550, 250]], '#5E6E84');
    // cold glow over Denmark, warm glow at Tranquebar
    glow(510, 340, 160, 0.35, '170,190,215'); glow(860, 905, 140, 0.6, '255,200,110');
    // the route draws itself
    const draw = eio(clamp((lt - 0.2) / 2.2));
    ctx.save(); ctx.strokeStyle = G.cream; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.setLineDash([22, 18]); ctx.lineDashOffset = -lt * 30;
    ctx.beginPath(); ctx.moveTo(ROUTE[0][0], ROUTE[0][1]);
    const steps = 160; for (let i = 1; i <= steps * draw; i++) { const [x, y] = along(i / steps); ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
    // endpoints
    ctx.fillStyle = FLAME; ctx.beginPath(); ctx.arc(860, 900, 16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#C8D2E0'; ctx.beginPath(); ctx.arc(520, 330, 16 * clamp(draw * 3 - 2), 0, TAU); ctx.fill();
    // small pale lights (people) drifting along the route, staggered; they dim as they go north
    for (let i = 0; i < 9; i++) {
      const k = ((lt - 0.8 - i * 0.32) / 3.4); if (k <= 0 || k > draw) continue;
      const kk = clamp(k), [x, y] = along(kk), a = 0.9 - 0.55 * kk;
      glow(x, y, 46, a, '255,236,200'); ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill();
    }
    P.tag('TRADE', 800, 1200, lt, tTrade - t9, { size: 96, bg: '#8C2F39', rot: -0.05 });
    P.tag('TAMIL SERVANTS', 560, 1420, lt, tServ - t9, { size: 72, bg: INDIGO, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t9 + 0.1, 'whoosh', { gain: 0.25 });
  cue(tTrade, 'tock', { gain: 0.35 });

  // 10a ── dusk teal today: Fort Dansborg on the beach with catamarans, slow push (STILL STANDS); holds through the silence
  const t10 = Le(9) + 0.05, tStill = Wd('still', 10), tWin = Wd('names', 10) - 0.25, tNames = Wd('names', 10);
  const beachScene = (lt) => {
    P.bg(lt, { bands: DUSK, sun: [250, 980, 90], sunCol: '#F2C49A', horizon: 1040 });
    P.sea(1000, lt, { cols: ['#2E6670', '#245560', '#1C4650'], amp: 6, gap: 36 });
    ctx.fillStyle = '#C9A876'; ctx.beginPath(); ctx.moveTo(-300, 1150); ctx.quadraticCurveTo(540, 1100, W + 300, 1130); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.fill();
    ctx.strokeStyle = 'rgba(234,242,228,0.7)'; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const y = 1140 + Math.sin(x * 0.02 + lt * 1.6) * 6 - (x > 540 ? (x - 540) * 0.02 : (540 - x) * 0.04); x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.fillStyle = '#B89566'; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 21) * W, 1220 + rnd(i + 29) * 220, 70, 5);
  };
  S('c_fort', t10, { cam: [600, 960], zoom: 0.04, note: 'dusk teal today: the plain low two-storey ochre-cream Fort Dansborg (flat roofline, small square windows, sloping bastion wall, no flag or symbol) on the sand by a calm teal Bay of Bengal, three kattumaram catamarans drawn up in front, slow push (STILL STANDS)' }, (lt) => {
    beachScene(lt);
    dansborg(580, 1170, 0.95);
    ctx.strokeStyle = 'rgba(20,36,44,0.7)'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const bx = 300 + i * 120 + lt * 30, by = 520 + rnd(i + 80) * 160, f = Math.sin(lt * 5 + i) * 8; ctx.beginPath(); ctx.moveTo(bx - 22, by - f); ctx.quadraticCurveTo(bx - 10, by - 10, bx, by); ctx.quadraticCurveTo(bx + 10, by - 10, bx + 22, by - f); ctx.stroke(); }
    P.palm(1040, 1180, -0.5, lt, '#1E3A38');
    catamaran(180, 1330, 0.9); catamaran(520, 1390, 1.0, true); catamaran(860, 1350, 0.8);
    P.tag('STILL STANDS', 540, 300, lt, tStill - t10, { size: 96, bg: FORT_DK, rot: -0.04 });
    P.grain(); P.border();
  });
  cue(t10 + 0.1, 'swell', { gain: 0.25 });

  // 10b ── closer on the upper storey at deeper dusk; two lamp flames re-light in one window on 'names' (THEIR NAMES)
  const LIT = [1, 0];
  S('c_window', tWin, { cam: [540, 860], zoom: 0.04, note: 'closer on the ochre-cream fort front at deeper teal dusk, small square windows dark; on "names" two small warm lamp flames re-light side by side in one upper window and glow (THEIR NAMES)' }, (lt) => {
    const lk = clamp((lt - (tNames - tWin)) / 0.5);
    P.bg(lt, { bands: ['#152E3A', '#1C3E4A', '#2A5458', '#4E7470'], sun: null, horizon: 1200 });
    P.sea(1240, lt, { cols: ['#24525C', '#1C4650'], amp: 5, gap: 40 });
    ctx.fillStyle = '#B8996C'; ctx.fillRect(-300, 1360, W + 600, H);
    const fx = 870, fy = 1390, s = 2.2;
    dansborg(fx, fy, s, { lit: LIT, litK: lk });
    // dusk wash over the wall (fort darkens a little), then the warm window
    ctx.fillStyle = 'rgba(20,40,56,0.28)'; ctx.fillRect(-300, -300, W + 600, H + 600);
    const [wx, wy] = winXY(LIT[0], LIT[1]), X = fx + wx * s, Y = fy + wy * s;
    glow(X, Y, 340, 0.55 * lk, '255,196,110');
    ctx.fillStyle = P.mix('#3A2E26', '#E9A24A', lk * 0.8); ctx.fillRect(X - 22 * s, Y - 22 * s, 44 * s, 44 * s);
    for (const [i, ox] of [[0, -12], [1, 12]]) {
      const k = clamp((lt - (tNames - tWin) - i * 0.18) / 0.4);
      ctx.fillStyle = '#4A3020'; ctx.fillRect(X + ox * s - 8, Y + 16 * s - 4, 16, 8);
      flame(X + ox * s, Y + 16 * s - 4, 0.85, lt, eo(k), 0.05 * Math.sin(lt * 2 + i), i);
    }
    P.tag('THEIR NAMES', 540, 300, lt, tNames - tWin + 0.1, { size: 100, bg: '#8C2F39', rot: -0.04 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(tNames, 'sparkle', { gain: 0.45 });
  cue(tNames + 0.18, 'sparkle', { gain: 0.3 });

  // 11 ── continuity map 15 / 38, next stop Tiruchirappalli (no captions)
  const tMap = Wd('Next', 11) - 0.3;
  S('c_map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Mayiladuthurai paints in, 15 / 38, next stop Tiruchirappalli (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 15, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 12a ── question: two small flames over a dark night sea (WHERE?)
  const t12 = L(12) - 0.2, tLoop = Wd('Tell', 12) - 0.6;
  S('c_where', t12, { cam: [540, 820], zoom: 0.03, note: 'night: two small warm flames float side by side over a dark indigo sea under faint stars, their reflections trembling (WHERE? small)' }, (lt) => {
    P.bg(lt, { bands: ['#10162A', INDIGO, '#252C4A', '#2C3454'], sun: null, horizon: 1000 });
    for (let i = 0; i < 50; i++) { const a = 0.25 + 0.25 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(rnd(i + 70) * W, 120 + rnd(i + 170) * 760, 4, 4); }
    P.sea(1000, lt, { cols: ['#1A2440', '#141C34', '#10162A'], amp: 7, gap: 60 });
    const y = 880 + Math.sin(lt * 1.4) * 8;
    for (const [i, x] of [[0, 500], [1, 580]]) {
      flame(x, y, 1.0, lt, 1, 0.08 * Math.sin(lt * 1.7 + i), i);
      ctx.save(); ctx.globalAlpha = 0.35; for (let r = 0; r < 6; r++) { ctx.fillStyle = FLAME; ctx.fillRect(x - 14 + Math.sin(lt * 5 + r + i) * 6, 1030 + r * 26, 28 - r * 3, 6); } ctx.restore();
    }
    P.tag('WHERE?', 540, 560, lt, 0.25, { size: 76, bg: INDIGO, rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(t12 + 0.05, 'whoosh', { gain: 0.18 });

  // 12b ── LOOP: same extreme close as A s1; the lantern starts to swing, the cold wave hits the porthole at the very end
  const PRE = 0.5; // the loop's own wave hit lands PRE s before the end (ahead of main.js's 0.35 s fade); A s1 hits again at 0.05
  S('c_loop', tLoop, { cam: [600, 700], zoom: 0.05, note: "LOOP: local copy of A s1's hold (same extreme close, same iron lantern + brass porthole): the lantern with TWO small flames starts to swing as the hull lurches, a cold slate wave rises over the porthole and hits near the very end (crimson-orange burst + flash + shake), the swing runs straight into frame 0" }, (lt, d) => {
    const u = lt - d, hit = d - PRE, k = lt - hit;
    const [sx, sy] = P.shk(lt, hit, 30, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    holdScene(u, { amp: lerp(0.35, 1, eio(clamp(lt / d))), hit: clamp((k + 0.35) / 1.1) });
    P.burst(790, 560, lt, hit, { col: HOT, r: 480, n: 16 });
    spray(790, 560, lt, hit);
    ctx.restore();
    P.flash(k > 0 ? 0.5 * (1 - clamp(k / 0.3)) : 0, '#F2A35A');
    P.vignette(0.55); P.grain(); P.border();
  });
  const tHit = T.dur - PRE;
  cue(tLoop + 0.1, 'rumble', { gain: 0.3, dur: 1.4 });
  cue(tHit, 'slam', { gain: 0.7 });
}
