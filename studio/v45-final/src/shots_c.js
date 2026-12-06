// v45 part C: lines 6-10 (L(6) -> end). Tiruvarur: the temple's stone chariot + MANU NEEDHI CHOLA, the unreadable inscription
// wall, the strait to Sri Lanka + the blank Mahavamsa book, two bells on one beam, Elara's Lanka, two kings across the strait,
// NO PROOF, continuity 13 / 38, the dusk question and the LOOP back to A s1's extreme low bell close-up.
// Content rules: all figures faceless, no calf / prince / wheel accident, no body, no blood, no deity / icon / religious symbol
// (gopuram + Lankan dome only as far soft silhouettes), no real script (inscription = blurred grooves), books + pages blank,
// the bell has no writing, rope only for the bell.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, setCtx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const KING = '#C8642A', KGOLD = '#D9A94A', BRONZE = '#B9822E', TEAK = '#5A3A22', COW = '#EDE4D3', HORN = '#5A4A3A';
const ELARA = '#2F6F7A', LANKA = '#2F7F6E', PALEGOLD = '#E6D28A', TEALBELL = '#3E9A8E';
const NIGHT = '#14303A', BURNT = '#E07A3A';
const STONE = '#A8957A', STONE_DK = '#7E6E58', STONE_LT = '#C8B898', STONE_D2 = '#6A5C4A';
const GRANITE = '#8C8272', GRANITE_DK = '#5E5648';
const PAPER = '#F4EAD2';
const MORNING = ['#F6D58E', '#F1BE6E', '#E9A85A'];

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,206,120') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.35, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// concentric gouache sound rings from (x,y), starting at t0, n rings every `per` s
function rings(x, y, lt, t0, o = {}) {
  const n = o.n || 3, per = o.per || 0.3, life = o.life || 1.2, r0 = o.r0 || 80, r1 = o.r1 || 700, col = o.col || '246,236,210';
  for (let i = 0; i < n; i++) {
    const u = (lt - t0 - i * per) / life; if (u < 0 || u > 1) continue;
    const r = lerp(r0, r1, eo(u));
    ctx.save(); ctx.globalAlpha *= (1 - u) * (o.a ?? 0.8); ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = (o.w || 18) * (1 - u * 0.6); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const a = (k / 60) * TAU, rr = r * (1 + 0.018 * Math.sin(a * 5 + i * 2)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * (o.sy ?? 1); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
}
// plain bronze bell (no writing). (x,y) = hang point on the beam, ang = swing, s: body ~ 330*s tall. Returns world rope point.
function bell(x, y, s, ang, o = {}) {
  const col = o.col || BRONZE, dk = P.mix(col, '#000', 0.38), hi = P.mix(col, '#FFF4D8', 0.35), clap = o.clap || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  // hanger
  ctx.fillStyle = '#3A2A1C'; ctx.fillRect(-10, -6, 20, 30);
  ctx.strokeStyle = dk; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 30, 20, Math.PI, 0); ctx.stroke();
  // body
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-62, 40);
  ctx.bezierCurveTo(-104, 42, -104, 120, -108, 190); ctx.bezierCurveTo(-112, 250, -140, 282, -162, 300);
  ctx.lineTo(162, 300); ctx.bezierCurveTo(140, 282, 112, 250, 108, 190); ctx.bezierCurveTo(104, 120, 104, 42, 62, 40); ctx.closePath(); ctx.fill();
  // side shading + highlight (flat gouache planes)
  ctx.fillStyle = dk; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(60, 44); ctx.bezierCurveTo(96, 60, 96, 130, 100, 190); ctx.bezierCurveTo(104, 250, 130, 282, 160, 300); ctx.lineTo(118, 300); ctx.bezierCurveTo(96, 270, 80, 220, 76, 180); ctx.bezierCurveTo(72, 120, 70, 70, 60, 44); ctx.fill();
  ctx.globalAlpha = 0.55; ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(-50, 52); ctx.bezierCurveTo(-80, 70, -80, 140, -82, 190); ctx.bezierCurveTo(-84, 240, -100, 270, -112, 290); ctx.lineTo(-90, 290); ctx.bezierCurveTo(-70, 250, -62, 200, -60, 160); ctx.bezierCurveTo(-58, 110, -50, 70, -50, 52); ctx.fill();
  ctx.globalAlpha = 1;
  // plain bands
  ctx.fillStyle = dk; ctx.fillRect(-100, 96, 200, 10); ctx.fillRect(-150, 268, 300, 14);
  // mouth + clapper
  ctx.fillStyle = '#1A120C'; ctx.beginPath(); ctx.ellipse(0, 300, 162, 22, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2A1E14'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(clap, 318); ctx.stroke();
  ctx.fillStyle = '#3A2A1C'; ctx.beginPath(); ctx.arc(clap, 326, 22, 0, TAU); ctx.fill();
  ctx.restore();
  const lx = clap * s, ly = 340 * s; return [x + Math.cos(ang) * lx - Math.sin(ang) * ly, y + Math.sin(ang) * lx + Math.cos(ang) * ly];
}
function rope(x0, y0, x1, y1, sag = 20) {
  ctx.save(); ctx.strokeStyle = '#B79A64'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2, x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,66,30,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([8, 10]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2, x1, y1); ctx.stroke(); ctx.restore();
}
function beam(x0, x1, y, h = 40, col = '#6A4426') {
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x0 + 6, y + 8, x1 - x0, h);
  ctx.fillStyle = col; ctx.fillRect(x0, y, x1 - x0, h);
  ctx.fillStyle = P.mix(col, '#fff', 0.18); ctx.fillRect(x0, y, x1 - x0, h * 0.25);
}
// far gopuram: soft tiered silhouette with a plain barrel top, no ornament
function gopuram(x, y, s, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-130, -110, 260, 110);
  let w = 240, yy = -110;
  for (let i = 0; i < 8; i++) { const h = 40; ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(-w / 2 + 8, yy - h); ctx.lineTo(w / 2 - 8, yy - h); ctx.lineTo(w / 2, yy); ctx.fill(); yy -= h; w *= 0.88; }
  ctx.beginPath(); ctx.roundRect(-w / 2 - 10, yy - 46, w + 20, 50, 24); ctx.fill();
  ctx.restore();
}
// cream Indian cow (side, facing right), hump + short horns; low 0..1 head lowered
function cow(x, y, s, lt, o = {}) {
  const low = o.low ?? 0, col = o.col || COW, dk = P.mix(col, '#000', 0.2);
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = dk; for (const lx of [-120, -92, 100, 128]) ctx.fillRect(lx - 9, -124, 18, 124);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, -172, 168, 60, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(108, -222, 40, 30, -0.3, 0, TAU); ctx.fill();
  const hx = 200, hy = -196 + low * 86;
  ctx.beginPath(); ctx.moveTo(122, -214); ctx.quadraticCurveTo(hx - 10, hy - 30, hx + 22, hy - 12); ctx.lineTo(hx + 62, hy + 30); ctx.lineTo(hx + 46, hy + 52); ctx.quadraticCurveTo(hx - 10, hy + 40, 136, -126); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(hx + 6, hy - 4, 18, 8, 0.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = o.horn || HORN; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx + 18, hy - 14); ctx.quadraticCurveTo(hx + 12, hy - 44, hx + 30, hy - 58); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 7; const tw = Math.sin(lt * 2.2) * 8;
  ctx.beginPath(); ctx.moveTo(-164, -192); ctx.quadraticCurveTo(-188 + tw, -130, -178 + tw, -80); ctx.stroke();
  ctx.restore();
}
// the temple's carved grey-ochre stone chariot (plain carving, stone wheels, no figures). y = ground, ~880*s tall
function stoneWheel(x, y, r) {
  ctx.fillStyle = STONE_D2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = STONE; ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, TAU); ctx.fill();
  ctx.fillStyle = STONE_DK; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(r * 0.2, -7); ctx.lineTo(r * 0.8, -12); ctx.lineTo(r * 0.8, 12); ctx.lineTo(r * 0.2, 7); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = STONE_LT; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r * 0.93, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = STONE_LT; ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, TAU); ctx.fill();
  ctx.fillStyle = STONE_D2; ctx.beginPath(); ctx.arc(x, y, r * 0.08, 0, TAU); ctx.fill();
}
function stoneChariot(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(70,46,20,0.3)'; ctx.beginPath(); ctx.ellipse(60, 4, 460, 30, 0, 0, TAU); ctx.fill();
  // plinth
  ctx.fillStyle = STONE_DK; ctx.fillRect(-380, -96, 760, 96);
  ctx.fillStyle = STONE_LT; ctx.fillRect(-392, -110, 784, 24);
  ctx.fillStyle = STONE_D2; for (let i = 0; i < 10; i++) ctx.fillRect(-356 + i * 72, -70, 44, 44);
  // tier 1
  ctx.fillStyle = STONE; ctx.fillRect(-320, -340, 640, 230);
  ctx.fillStyle = STONE_LT; ctx.fillRect(-336, -356, 672, 22);
  ctx.fillStyle = STONE_DK; ctx.fillRect(-320, -136, 640, 18);
  for (let k = 0; k < 5; k++) { const px = -300 + k * 124; ctx.fillStyle = STONE_D2; ctx.fillRect(px, -318, 100, 160); ctx.fillStyle = STONE; ctx.fillRect(px + 12, -306, 76, 136); ctx.fillStyle = STONE_LT; ctx.fillRect(px + 12, -306, 76, 8); }
  // tier 2
  ctx.fillStyle = STONE; ctx.fillRect(-262, -480, 524, 124);
  ctx.fillStyle = STONE_LT; ctx.fillRect(-276, -494, 552, 18);
  for (let k = 0; k < 7; k++) { ctx.fillStyle = STONE_D2; ctx.fillRect(-236 + k * 70, -458, 40, 80); }
  // pavilion: dark interior + plain pillars
  ctx.fillStyle = '#4A3E32'; ctx.fillRect(-232, -660, 464, 168);
  ctx.fillStyle = STONE; for (const px of [-214, -72, 72, 214]) { ctx.fillRect(px - 16, -660, 32, 168); ctx.fillStyle = STONE_LT; ctx.fillRect(px - 22, -664, 44, 14); ctx.fillStyle = STONE; }
  // stepped roof + plain dome + knob
  ctx.fillStyle = STONE_LT; ctx.fillRect(-276, -692, 552, 30);
  ctx.fillStyle = STONE; ctx.fillRect(-232, -740, 464, 50); ctx.fillStyle = STONE_DK; ctx.fillRect(-232, -704, 464, 10);
  ctx.fillStyle = STONE; ctx.fillRect(-182, -786, 364, 48);
  ctx.beginPath(); ctx.ellipse(0, -786, 150, 70, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = STONE_LT; ctx.beginPath(); ctx.ellipse(-40, -812, 60, 26, -0.3, Math.PI, 0); ctx.fill();
  ctx.fillStyle = STONE_DK; ctx.fillRect(-14, -884, 28, 34); ctx.beginPath(); ctx.arc(0, -890, 20, 0, TAU); ctx.fill();
  // wheels
  stoneWheel(-210, -156, 156); stoneWheel(230, -156, 156);
  ctx.restore();
}
// granite course wall with blurred unreadable grooves (NOT letters: soft dents and arcs at random)
function grooves(x0, y0, w, h, seed, col, hiCol) {
  ctx.save(); ctx.filter = 'blur(2.2px)'; ctx.lineCap = 'round';
  for (let row = 0, y = y0; y < y0 + h; row++, y += 56) {
    let x = x0 + rnd(row + seed) * 30;
    for (let i = 0; x < x0 + w; i++) {
      const id = row * 97 + i * 13 + seed, ww = 16 + rnd(id) * 28, kind = Math.floor(rnd(id + 3) * 3);
      for (const [c, dx, dy] of [[hiCol, 3, 3], [col, 0, 0]]) {
        ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath();
        if (kind === 0) ctx.arc(x + ww / 2 + dx, y + dy, ww / 2, Math.PI * (0.2 + rnd(id + 5) * 0.5), Math.PI * (1.2 + rnd(id + 6) * 0.6));
        else if (kind === 1) { ctx.moveTo(x + dx, y - 12 + dy + rnd(id + 7) * 10); ctx.quadraticCurveTo(x + ww / 2 + dx, y + 14 + dy, x + ww + dx, y - 6 + dy); }
        else { ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + ww * 0.5 + dx, y + dy + (rnd(id + 8) - 0.5) * 20); }
        ctx.stroke();
      }
      x += ww + 10 + rnd(id + 9) * 18;
    }
  }
  ctx.filter = 'none'; ctx.restore();
}
// plain blank cream book lying open-ish; open 0..1 flips the cover from right to left around the spine
function book(x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = 300, h = 380;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w + 14, -h / 2 + 18, w * 2, h);
  if (open > 0.5) { ctx.fillStyle = '#E0D2B2'; ctx.fillRect(-w - 6, -h / 2 + 6, w, h); ctx.fillStyle = PAPER; ctx.fillRect(-w, -h / 2, w, h - 6); }
  ctx.fillStyle = '#E0D2B2'; ctx.fillRect(0, -h / 2 + 6, w + 6, h); ctx.fillStyle = PAPER; ctx.fillRect(0, -h / 2, w, h - 6);
  ctx.fillStyle = 'rgba(120,100,70,0.25)'; ctx.fillRect(-10, -h / 2, 20, h - 6);
  // cover
  const cw = w * Math.cos(Math.PI * open), lift = Math.sin(Math.PI * open) * 60;
  ctx.fillStyle = open < 0.5 ? '#2F5A58' : '#3A6E6A';
  ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(cw, -h / 2 - lift); ctx.lineTo(cw, h / 2 - lift * 0.6); ctx.lineTo(0, h / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C9A860'; ctx.fillRect(-8, -h / 2 - 4, 16, h + 8);
  ctx.restore();
}
// far elephant silhouette walking (facing right)
function elephant(x, y, s, lt, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  const st = Math.sin(lt * 3 + x) * 8;
  for (const [lx, ph] of [[-50, st], [-24, -st], [36, -st], [60, st]]) ctx.fillRect(lx + ph * 0.3, -70, 20, 70);
  ctx.beginPath(); ctx.ellipse(0, -96, 82, 52, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(84, -110, 36, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, -100); ctx.quadraticCurveTo(126, -60, 116 + st * 0.4, -22); ctx.stroke();
  ctx.restore();
}
// offscreen outline of whatever drawFn paints (for kings fading to outlines)
let OFF = null, OFF2 = null;
function outlined(drawFn, col, w, a) {
  if (a <= 0.01) return;
  if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; OFF2 = document.createElement('canvas'); OFF2.width = W; OFF2.height = H; }
  const main = ctx, c1 = OFF.getContext('2d'), c2 = OFF2.getContext('2d');
  c1.setTransform(1, 0, 0, 1, 0, 0); c1.globalAlpha = 1; c1.globalCompositeOperation = 'source-over'; c1.clearRect(0, 0, W, H);
  c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, W, H);
  setCtx(c1); try { drawFn(); } finally { setCtx(main); }
  c1.globalCompositeOperation = 'source-in'; c1.fillStyle = col; c1.fillRect(0, 0, W, H); c1.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; c2.drawImage(OFF, Math.cos(an) * w, Math.sin(an) * w); }
  c2.globalCompositeOperation = 'destination-out'; c2.drawImage(OFF, 0, 0); c2.globalCompositeOperation = 'source-over';
  main.save(); main.globalAlpha *= a; main.drawImage(OFF2, 0, 0); main.restore();
}
const sepia = (k) => {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = 0.85 * k; ctx.fillStyle = '#808080'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#D9B27A'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
};
// map of the strait (map space ~1400 x 2400): Tamil Nadu coast (west) and Sri Lanka (south-east)
function straitMap(lt) {
  ctx.fillStyle = '#2F7F7E'; ctx.fillRect(-600, -600, 2600, 3400);
  ctx.strokeStyle = 'rgba(234,242,228,0.18)'; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const y = -200 + i * 110; ctx.beginPath(); for (let x = -400; x <= 1800; x += 40) { const yy = y + Math.sin(x * 0.01 + lt * 1.2 + i) * 8; x === -400 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  // TN land
  const tn = [[-600, -600], [980, -600], [900, -200], [780, 300], [720, 640], [840, 760], [700, 880], [620, 1040], [700, 1160], [600, 1260], [460, 1520], [300, 1800], [200, 2100], [-600, 2400]];
  ctx.fillStyle = G.sand; ctx.beginPath(); tn.forEach(([x, y], i) => (i ? ctx.lineTo(x + 14, y) : ctx.moveTo(x + 14, y))); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7FA65A'; ctx.beginPath(); tn.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6E9650'; ctx.beginPath(); ctx.ellipse(300, 600, 260, 520, 0.3, 0, TAU); ctx.fill();
  // island chain across the strait
  ctx.fillStyle = G.sand; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(720 + i * 34, 1190 + i * 12, 22 - (i % 2) * 6, 8, 0.3, 0, TAU); ctx.fill(); }
  // Sri Lanka (different palette)
  ctx.fillStyle = G.sand; ctx.beginPath(); ctx.ellipse(1124, 1680, 300, 420, -0.12, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5FA07E'; ctx.beginPath(); ctx.moveTo(1010, 1250); ctx.bezierCurveTo(1260, 1220, 1420, 1600, 1360, 1880); ctx.bezierCurveTo(1300, 2120, 1000, 2140, 900, 1900); ctx.bezierCurveTo(820, 1700, 860, 1420, 1010, 1250); ctx.fill();
  ctx.fillStyle = LANKA; ctx.beginPath(); ctx.ellipse(1130, 1760, 130, 200, -0.1, 0, TAU); ctx.fill();
}
const TVR = [760, 700], ANU = [1060, 1440];   // Tiruvarur coast dot, Anuradhapura dot (map space)

// ---------- LOOP: local copy of worker A's s1 bell close (shots_a.js bell/beam/jute/rings/cowHead/bellClose) so the frames match ----------
// colour constants copied from shots_a.js (for the loop copy)
const TEAL_N = '#14303A', TEAL_DK = '#0B1C23', BURNT_L = '#F2A35E', BURNT_DK = '#9C4A22';
const BRONZE_DK = '#7A5220', BRONZE_L = '#E2B465', TEAK_DK = '#38230F', IRON = '#2B2624';
const JUTE = '#B89A62', JUTE_DK = '#8A7044', COW_DK = '#CDBFA6';
const A_BELL_L = 470;
function aBell(x, y, s, ang, clap, col = BRONZE, dk = BRONZE_DK, li = BRONZE_L) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  // iron hanger
  ctx.fillStyle = IRON; ctx.fillRect(-16, -10, 32, 60); ctx.beginPath(); ctx.arc(0, -6, 26, Math.PI, 0); ctx.lineWidth = 12; ctx.strokeStyle = IRON; ctx.stroke();
  // open mouth (dark inside) behind the clapper
  ctx.fillStyle = TEAL_DK; ctx.beginPath(); ctx.ellipse(0, 505, 222, 46, 0, 0, TAU); ctx.fill();
  // clapper
  const cx = -Math.sin(clap) * (A_BELL_L - 60), cy = 80 + Math.cos(clap) * (A_BELL_L - 60);
  ctx.strokeStyle = IRON; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 80); ctx.lineTo(cx, cy); ctx.stroke();
  ctx.fillStyle = IRON; ctx.beginPath(); ctx.arc(-Math.sin(clap) * A_BELL_L, 80 + Math.cos(clap) * A_BELL_L, 40, 0, TAU); ctx.fill();
  // body: crown -> shoulder -> flared lip (drawn as an outer shell so the mouth stays visible below)
  const body = new Path2D();
  body.moveTo(-74, 40); body.quadraticCurveTo(-84, 20, -40, 18); body.lineTo(40, 18); body.quadraticCurveTo(84, 20, 74, 40);
  body.quadraticCurveTo(150, 120, 160, 300); body.quadraticCurveTo(170, 430, 236, 500);
  body.quadraticCurveTo(0, 470, -236, 500);
  body.quadraticCurveTo(-170, 430, -160, 300); body.quadraticCurveTo(-150, 120, -74, 40); body.closePath();
  ctx.fillStyle = col; ctx.fill(body);
  ctx.save(); ctx.clip(body);
  ctx.fillStyle = li; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(-90, 260, 38, 230, 0.05, 0, TAU); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = dk; ctx.fillRect(-300, 120, 600, 18); ctx.fillRect(-300, 400, 600, 14); ctx.fillRect(-300, 440, 600, 10);
  ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(120, 300, 70, 260, -0.05, 0, TAU); ctx.fill();
  ctx.restore();
  // lip band
  ctx.strokeStyle = dk; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-236, 500); ctx.quadraticCurveTo(0, 470, 236, 500); ctx.stroke();
  ctx.restore();
  // clapper tip in screen space
  const lx = -Math.sin(clap) * A_BELL_L * s, ly = (80 + Math.cos(clap) * A_BELL_L) * s;
  return [x + lx * Math.cos(ang) - ly * Math.sin(ang), y + lx * Math.sin(ang) + ly * Math.cos(ang)];
}
// plain wooden beam
function aBeam(y, h = 70, lt = 0) {
  ctx.fillStyle = TEAK_DK; ctx.fillRect(-300, y + 10, W + 600, h);
  ctx.fillStyle = TEAK; ctx.fillRect(-300, y, W + 600, h - 10);
  ctx.fillStyle = 'rgba(255,220,170,0.12)'; ctx.fillRect(-300, y + 6, W + 600, 8);
}
// jute bell-rope from (x0,y0) down to (x1,y1), slight sag, twisted texture
function aJute(x0, y0, x1, y1, sag = 30, w = 22) {
  const mx = (x0 + x1) / 2 + sag, my = (y0 + y1) / 2;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = JUTE_DK; ctx.lineWidth = w + 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = JUTE; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = JUTE_DK; ctx.lineWidth = 4;
  for (let i = 1; i < 24; i++) {
    const u = i / 24, px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    ctx.beginPath(); ctx.moveTo(px - w * 0.45, py - 6); ctx.lineTo(px + w * 0.45, py + 6); ctx.stroke();
  }
  ctx.restore();
}
// concentric gouache sound rings pulsing out from (x, y)
function aRings(x, y, lt, t0, o = {}) {
  const n = o.n || 4, sp = o.sp || 1500, col = o.col || BURNT_L, gap = o.gap || 0.12, life = o.life || 0.75;
  ctx.save(); ctx.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const k = (lt - t0 - i * gap) / life; if (k < 0 || k > 1) continue;
    const r = 60 + eo(k) * sp * (o.sc || 1);
    ctx.globalAlpha = (1 - k) * (o.a ?? 0.85);
    for (let j = 0; j < 3; j++) { ctx.lineWidth = (30 - j * 9) * (1 - k * 0.6); ctx.beginPath(); ctx.ellipse(x + j * 3, y - j * 2, r + j * 6, r * (o.squash || 1) + j * 4, 0, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
}
// cream horned cow head silhouette (no features), muzzle tilted up toward the rope; (x, y) = muzzle tip
function aCowHead(x, y, s, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ctx.fillStyle = COW_DK; // neck + hump shading behind
  ctx.beginPath(); ctx.moveTo(-60, 120); ctx.quadraticCurveTo(-40, 340, -150, 520); ctx.lineTo(260, 520); ctx.quadraticCurveTo(170, 300, 140, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COW;
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, -18, 34, 0); ctx.quadraticCurveTo(60, 90, 96, 190); ctx.quadraticCurveTo(40, 230, -70, 196); ctx.quadraticCurveTo(-60, 90, -34, 0); ctx.closePath(); ctx.fill();
  // ears
  ctx.beginPath(); ctx.ellipse(-104, 170, 56, 22, 0.35, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(128, 176, 56, 22, -0.4, 0, TAU); ctx.fill();
  // short horns
  ctx.fillStyle = COW_DK;
  ctx.beginPath(); ctx.moveTo(-52, 200); ctx.quadraticCurveTo(-110, 160, -96, 96); ctx.quadraticCurveTo(-74, 150, -24, 186); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(70, 206); ctx.quadraticCurveTo(140, 168, 132, 100); ctx.quadraticCurveTo(108, 156, 44, 192); ctx.closePath(); ctx.fill();
  ctx.restore();
}
const A_HIT = 0.1;
function aBellAng0(lt) {
  if (lt < A_HIT) return lerp(-0.5, 0.3, Math.pow(lt / A_HIT, 1.25));
  const u = lt - A_HIT; return 0.3 * Math.cos(u * 7.5) * Math.exp(-u * 1.6);
}
// s1 + reused for nothing else: the bell close (also the look C's final shot mirrors)
function aBellClose(lt, angF) {
  P.bg(lt, { bands: [TEAL_DK, TEAL_N, '#2A4A4C', '#7A5240', BURNT_DK, BURNT], sun: [540, 980, 330], sunCol: BURNT_L, horizon: 1500 });
  // warm glow behind the bell
  const gl = ctx.createRadialGradient(540, 720, 60, 540, 720, 760); gl.addColorStop(0, 'rgba(242,163,94,0.55)'); gl.addColorStop(1, 'rgba(242,163,94,0)');
  ctx.fillStyle = gl; ctx.fillRect(-300, -300, W + 600, H + 600);
  const ang = angF(lt), sc = 1.12 + 0.16 * Math.exp(-Math.pow((lt - A_HIT) / 0.14, 2));
  const clap = Math.max(-0.42, -ang * 1.25);
  const tip = aBell(540, 230, sc, ang, clap);
  // the cow's head tugs the rope from below
  const tug = Math.max(0, Math.sin(lt * 9 + 0.6)) * 34;
  const hx = 640, hy = 1220 + tug;
  aJute(tip[0], tip[1], hx - 6, hy + 10, (tip[0] - hx) * -0.15, 22);
  aRings(tip[0], tip[1] - 220 * sc, lt, A_HIT, { n: 4, sp: 1300, col: BURNT_L, gap: 0.09, life: 0.6 });
  P.burst(tip[0] - 40, tip[1] - 40, lt, A_HIT, { col: BURNT, r: 560, n: 16 });
  P.burst(tip[0] - 40, tip[1] - 40, lt, A_HIT + 0.03, { col: '#FFD9A0', r: 230, n: 10 });
  aCowHead(hx, hy, 0.95, -0.12 + tug * 0.002);
  aBeam(150, 90, lt);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 6a ── line 6: the temple's stone chariot beside the temple wall in golden morning light (MANU NEEDHI CHOLA) ─────────
  const t6 = L(6), tManu = Wd('manu', 6), tInsc = Wd('inscription', 6), tRet = Wd('retells', 6);
  S('c_stone', t6, { cam: [480, 820], zoom: 0.05, note: "golden morning in Tiruvarur: the carved grey-ochre STONE chariot with big stone wheels beside the long granite temple wall, far soft gopuram silhouette, palms; slow push in (TAMIL TRADITION), MANU NEEDHI CHOLA title on 'manu'" }, (lt) => {
    P.bg(lt, { bands: MORNING, sun: [880, 380, 130], sunCol: '#FFF0C0', horizon: 900 });
    gopuram(800, 800, 1.25, '#D8A070', 0.6);
    P.palm(1010, 900, 0.7, lt, '#7A8A50');
    // temple wall
    ctx.fillStyle = '#C2AE8A'; ctx.fillRect(-300, 780, W + 600, 520);
    ctx.fillStyle = '#D6C4A0'; ctx.fillRect(-300, 764, W + 600, 26);
    ctx.strokeStyle = 'rgba(110,90,60,0.35)'; ctx.lineWidth = 3;
    for (let r = 0; r < 6; r++) { const y = 840 + r * 76; ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); for (let x = (r % 2) * 90 - 300; x < W + 300; x += 180) { ctx.beginPath(); ctx.moveTo(x, y - 76); ctx.lineTo(x, y); ctx.stroke(); } }
    // paving
    ctx.fillStyle = '#DDBF86'; ctx.fillRect(-300, 1300, W + 600, H);
    ctx.fillStyle = '#C9A870'; for (let i = 0; i < 8; i++) ctx.fillRect(-300, 1330 + i * i * 6, W + 600, 4);
    // light shafts
    ctx.save(); ctx.globalAlpha = 0.16 + 0.04 * Math.sin(lt * 1.5); ctx.fillStyle = '#FFF2C8';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(900 - i * 160, 300); ctx.lineTo(980 - i * 160, 300); ctx.lineTo(500 - i * 220, 1400); ctx.lineTo(380 - i * 220, 1400); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    stoneChariot(480 - lt * 6, 1320, 0.95);
    P.palm(-40, 1340, 0.85, lt, '#3E5A34');
    P.tag('TAMIL TRADITION', 330, 1420, lt, 0.25, { size: 44, bg: '#7A5A3A' });
    const k = P.pop(lt, tManu - t6, 0.45);
    if (k > 0) { P.title('MANU NEEDHI', 540, 230, 112, G.cream, { sc: 0.6 + 0.4 * k, a: clamp(k) }); P.title('CHOLA', 540, 350, 124, KGOLD, { sc: 0.6 + 0.4 * k, a: clamp(k) }); }
    P.grain(); P.border();
  });
  cue(tManu, 'swell', { gain: 0.35 });

  // 6b ── close slow pan along the granite temple wall: unreadable grooves in raking light; on 'retells' they glow + a bell vignette
  S('c_wall', tInsc, { cam: [540, 820], zoom: 0.04, note: "close slow pan along a tall granite temple wall covered in soft blurred unreadable grooves (not letters) in raking light (INSCRIPTION, TEMPLE WALL); on 'retells' the grooves glow faint orange and a small gouache vignette of the bell on its beam is painted over them (RETELLS)" }, (lt) => {
    const r0 = tRet - tInsc, gk = clamp((lt - r0) / 0.6);
    P.bg(lt, { bands: [GRANITE, GRANITE, GRANITE], sun: null });
    ctx.save(); ctx.translate(-lt * 34, 0);
    // stone courses
    for (let r = 0; r < 7; r++) {
      const y = 130 + r * 196;
      for (let x = (r % 2) * 160 - 200; x < W + 400; x += 320) { ctx.fillStyle = P.mix(GRANITE, rnd(r * 7 + x) > 0.5 ? '#9A9080' : '#7E7464', 0.6); ctx.fillRect(x + 3, y + 3, 314, 190); }
    }
    grooves(-160, 170, W + 520, 1260, 11, GRANITE_DK, 'rgba(210,200,180,0.55)');
    if (gk > 0) { ctx.save(); ctx.globalAlpha = 0.5 * gk; grooves(-160, 170, W + 520, 1260, 11, '#F08A3C', 'rgba(255,190,110,0.4)'); ctx.restore(); }
    ctx.restore();
    // raking light from the left
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,214,150,0.35)'); g.addColorStop(0.5, 'rgba(255,214,150,0.05)'); g.addColorStop(1, 'rgba(20,16,12,0.45)');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    // painted vignette of the bell (brush-reveal circle)
    const vk = eo(clamp((lt - r0 - 0.15) / 0.6));
    if (vk > 0) {
      ctx.save(); ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = 250 * vk * (1 + 0.07 * Math.sin(a * 7)); const px = 540 + Math.cos(a) * rr, py = 820 + Math.sin(a) * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
      ctx.fillStyle = 'rgba(244,224,180,0.92)'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#E9A85A'; ctx.fillRect(280, 560, 520, 220);
      beam(380, 700, 640, 26); ctx.fillStyle = '#6A4426'; ctx.fillRect(390, 640, 22, 320); ctx.fillRect(668, 640, 22, 320);
      const rp = bell(540, 666, 0.48, Math.sin(lt * 2.4) * 0.12); rope(rp[0], rp[1], 548, 960, 6);
      ctx.fillStyle = '#C9A870'; ctx.fillRect(280, 960, 520, 140);
      ctx.restore();
      rings(540, 760, lt, r0 + 0.5, { n: 2, per: 0.4, r0: 120, r1: 340, w: 10, col: '240,138,60', a: 0.7 });
    }
    const fa = 1 - clamp((lt - r0) / 0.3) * 0.7;
    ctx.save(); ctx.globalAlpha = fa;
    P.tag('INSCRIPTION', 340, 290, lt, 0.25, { size: 76, bg: '#4E4A44' });
    P.tag('TEMPLE WALL', 720, 1360, lt, 0.85, { size: 60, bg: '#7A5A3A', rot: 0.03 });
    ctx.restore();
    P.tag('RETELLS', 540, 470, lt, r0 + 0.2, { size: 80, bg: KING });
    P.grain(); P.border();
  });
  cue(tInsc, 'chisel', { gain: 0.3 });

  // 7a ── strait map glide south-east to Sri Lanka, then a blank cream book opens in teal light (MAHAVAMSA) ─────────────
  const t7 = L(7), tMaha = Wd('mahavamsa', 7), tSame = Wd('same', 7), tBells = tSame - 0.35, tElara = Wd('elara', 7), tTwo = Wd('two', 7);
  S('c_strait', t7, { cam: [540, 900], zoom: 0.03, note: "flat gouache map poster of the sea strait: Tamil Nadu green land, sandy island chain, teal sea, Sri Lanka in teal-green; camera glides south-east, a dashed route arrow runs from a tiny bronze bell at Tiruvarur across the strait (SRI LANKA); on 'mahavamsa' the map dims and a plain blank cream book rises and opens with teal light (MAHAVAMSA)" }, (lt) => {
    const m0 = tMaha - t7, gk = eio(clamp(lt / 2.6));
    P.bg(lt, { bands: ['#2F7F7E', '#2F7F7E'], sun: null });
    const cx = lerp(640, 900, gk), cy = lerp(820, 1220, gk);
    ctx.save(); ctx.translate(540 - cx, 860 - cy);
    straitMap(lt);
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(TVR[0], TVR[1], 14, 0, TAU); ctx.fill();
    bell(TVR[0] - 40, TVR[1] - 120, 0.22, Math.sin(lt * 3) * 0.15);
    P.arrow(TVR[0] + 20, TVR[1] + 30, ANU[0], ANU[1], eio(clamp((lt - 0.3) / 1.0)), G.cream, 12);
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(ANU[0], ANU[1] + 30, 12, 0, TAU); ctx.fill();
    ctx.restore();
    P.title('TAMIL NADU', 290, 400, 54, G.cream, { a: 1 - gk * 0.8 });
    const bk = clamp((lt - m0) / 0.4);
    ctx.save(); ctx.globalAlpha = 1 - bk * 0.7; P.tag('SRI LANKA', 700, 1300, lt, 0.6, { size: 78, bg: LANKA }); ctx.restore();
    if (bk > 0) {
      ctx.fillStyle = `rgba(10,30,34,${0.6 * bk})`; ctx.fillRect(-300, -300, W + 600, H + 600);
      const ok = eio(clamp((lt - m0 - 0.3) / 0.7));
      glow(540, 920, 620, ok, '90,200,190');
      book(540, lerp(1500, 920, eo(bk)), 1.1, ok);
      P.title('MAHAVAMSA', 540, 420, 110, G.cream, { a: bk, sc: 0.8 + 0.2 * eo(bk) });
    }
    P.grain(); P.border();
  });
  cue(t7 + 0.05, 'whoosh', { gain: 0.35 });

  // 7b ── two bells on one long beam over the strait: bronze left (Tamil coast), teal right (Lanka), same rhythm ───────
  S('c_bells', tBells, { cam: [540, 760], zoom: 0.04, note: "one long wooden beam across the sea strait on two posts (warm Tamil shore left, teal Lankan shore right); a bronze bell left and a teal bell right swing in the SAME rhythm, rings pulse together (SAME STORY)" }, (lt) => {
    const s0 = tSame - tBells;
    P.bg(lt, { bands: ['#1E4A52', '#2F6E6A', '#C9875A', '#E8A868'], sun: [540, 1060, 110], sunCol: '#F6D29A', horizon: 1080 });
    P.sea(1080, lt, { cols: ['#2E7C7C', '#226468', '#164A52'], amp: 10, gap: 120 });
    ctx.fillStyle = '#B4743E'; ctx.beginPath(); ctx.moveTo(-300, 1060); ctx.lineTo(260, 1080); ctx.lineTo(360, 1300); ctx.lineTo(200, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3E7A64'; ctx.beginPath(); ctx.moveTo(W + 300, 1060); ctx.lineTo(820, 1080); ctx.lineTo(720, 1300); ctx.lineTo(880, H); ctx.lineTo(W + 300, H); ctx.closePath(); ctx.fill();
    P.palm(60, 1120, 0.5, lt, '#5A3A22'); P.palm(1000, 1120, 0.5, lt, '#1E4A3A');
    ctx.fillStyle = '#5A3A22'; ctx.fillRect(130, 380, 36, 760); ctx.fillStyle = '#2E4A40'; ctx.fillRect(914, 380, 36, 760);
    beam(90, 990, 360, 46, '#6A4426');
    const sw = Math.sin(lt * 3.0) * 0.26;
    const r1 = bell(330, 406, 0.95, sw, { col: BRONZE, clap: -Math.sin(lt * 3.0) * 18 });
    const r2 = bell(750, 406, 0.95, sw, { col: TEALBELL, clap: -Math.sin(lt * 3.0) * 18 });
    rope(r1[0], r1[1], 300, 1080, 10); rope(r2[0], r2[1], 780, 1080, -10);
    const per = Math.PI / 3.0; // a ring at each swing peak
    for (let k = 0; k < 4; k++) { const tk = per / 2 + k * per; rings(330, 620, lt, tk, { n: 1, r0: 120, r1: 420, w: 12, col: '240,170,90', life: 0.9 }); rings(750, 620, lt, tk, { n: 1, r0: 120, r1: 420, w: 12, col: '130,210,200', life: 0.9 }); }
    P.tag('SAME STORY', 540, 1260, lt, s0, { size: 92, bg: NIGHT });
    P.grain(); P.border();
  });
  cue(tSame, 'bell', { gain: 0.5 });

  // 7c ── Elara's Lanka: palm-fringed tank, far white dome silhouette, elephants far off, Elara from behind at a gate with a bell
  S('c_elara', tElara, { cam: [600, 900], zoom: 0.04, note: "cool teal-green Lanka: palace gate frame with a teal bell + rope, through it a palm-fringed tank, a far soft white round dome silhouette, two elephants far off; faceless Elara (deep teal, plain crown, pale gold sash) from behind (ELARA); on 'two' the colours age to sepia (2,000+ YEARS)" }, (lt) => {
    const a0 = tTwo - tElara;
    P.bg(lt, { bands: ['#7FBBA8', '#9FCFC0', '#D6E2B8'], sun: [260, 560, 90], sunCol: '#F4E6B0', horizon: 1000 });
    ctx.save(); ctx.filter = 'blur(3px)'; ctx.globalAlpha = 0.7; ctx.fillStyle = '#F2EEE2';
    ctx.fillRect(700, 930, 260, 40); ctx.beginPath(); ctx.arc(830, 930, 120, Math.PI, 0); ctx.fill(); ctx.fillRect(808, 790, 44, 26); ctx.restore();
    P.hills(1000, '#5E9A84', 2.2, 30);
    // tank
    ctx.fillStyle = '#4FA0A0'; ctx.fillRect(-300, 1010, W + 600, 260);
    ctx.fillStyle = 'rgba(240,236,210,0.5)'; for (let i = 0; i < 7; i++) { const x = ((rnd(i) * 1200 + lt * 30) % 1300) - 100; ctx.fillRect(x, 1040 + rnd(i + 4) * 200, 70, 4); }
    ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(0, 2020); ctx.scale(1, -1); ctx.fillStyle = '#F2EEE2'; ctx.beginPath(); ctx.arc(830, 1000, 110, Math.PI, 0); ctx.fill(); ctx.restore();
    elephant(220 + lt * 10, 1004, 0.42, lt, '#3E6A5E'); elephant(330 + lt * 10, 1006, 0.34, lt + 0.4, '#3E6A5E');
    for (let i = 0; i < 6; i++) P.palm(-40 + i * 230 + rnd(i) * 40, 1012, 0.32 + rnd(i + 2) * 0.12, lt, '#2E5A4A');
    ctx.fillStyle = '#C8B07A'; ctx.fillRect(-300, 1270, W + 600, H);
    ctx.fillStyle = '#B49A64'; for (let i = 0; i < 4; i++) ctx.fillRect(-300, 1290 + i * 34, W + 600, 6);
    // gate frame
    ctx.fillStyle = '#E8DEC4'; ctx.fillRect(60, 360, 80, 1100); ctx.fillRect(940, 360, 80, 1100);
    ctx.fillStyle = LANKA; ctx.fillRect(40, 340, 120, 34); ctx.fillRect(920, 340, 120, 34);
    beam(40, 1040, 300, 60, '#5A4630');
    const rp = bell(460, 360, 0.75, Math.sin(lt * 1.6) * 0.06, { col: TEALBELL }); rope(rp[0], rp[1], 470, 1300, 8);
    P.person(680, 1440, 1.1, { col: ELARA, hat: 'crown', sash: PALEGOLD, t: lt });
    P.title('ELARA', 540, 220, 120, G.cream, { a: P.inn(lt, 0.1), sc: 0.9 + 0.1 * P.pop(lt, 0.1) });
    sepia(clamp((lt - a0) / 0.9));
    P.tag('2,000+ YEARS', 600, 860, lt, a0 + 0.1, { size: 84, bg: '#7A5A3A' });
    P.grain(); P.border();
  });
  cue(tTwo, 'swell', { gain: 0.22 });

  // 8a ── two kings far apart across a dark water strait, one bell in the sky between them; on 'neither' both fade to outlines
  const t8 = L(8), tNeither = Wd('neither', 8), tNo = Wd('no', 8);
  S('c_kings', t8, { cam: [540, 900], zoom: 0.04, note: "night: the orange king (left shore) and teal Elara (right shore), tiny and far apart, face each other across a dark water strait, a single glowing bronze bell floats in the sky between them (WHICH KING?); on 'neither' both silhouettes fade to cream outlines (NEITHER?)" }, (lt) => {
    const n0 = tNeither - t8, ok = clamp((lt - n0) / 0.5);
    P.bg(lt, { bands: ['#0B1A22', NIGHT, '#1C3C44'], sun: null, horizon: 1040 });
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 2 + i)})`; ctx.fillRect(rnd(i + 40) * W, rnd(i + 140) * 900, 3, 3); }
    P.sea(1040, lt, { cols: ['#163A44', '#102E36', '#0A222A'], amp: 8, gap: 120 });
    ctx.fillStyle = '#3A2A1E'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.lineTo(340, 1250); ctx.lineTo(430, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#163A36'; ctx.beginPath(); ctx.moveTo(W + 300, 1250); ctx.lineTo(740, 1250); ctx.lineTo(650, H); ctx.lineTo(W + 300, H); ctx.closePath(); ctx.fill();
    const by = 600 + Math.sin(lt * 1.4) * 10;
    glow(540, by + 120, 340, 0.6 + 0.1 * Math.sin(lt * 2), '233,178,90');
    bell(540, by, 0.62, Math.sin(lt * 1.8) * 0.1);
    rings(540, by + 140, lt, 0.2, { n: 2, per: 0.7, r0: 120, r1: 460, w: 8, col: '233,178,90', a: 0.5, life: 1.6 });
    const k1 = () => P.person(190, 1260, 0.85, { col: KING, hat: 'crown', sash: KGOLD, t: lt });
    const k2 = () => P.person(890, 1260, 0.85, { col: ELARA, hat: 'crown', sash: PALEGOLD, t: lt, flip: true });
    ctx.save(); ctx.globalAlpha = 1 - ok; k1(); k2(); ctx.restore();
    outlined(() => { k1(); k2(); }, '#F6ECD2', 4, ok);
    const wa = 1 - 0.5 * ok;
    ctx.save(); ctx.globalAlpha = wa; P.tag('WHICH KING?', 540, 300, lt, 0.1, { size: 92, bg: KING }); ctx.restore();
    P.tag('NEITHER?', 540, 1000, lt, n0 + 0.05, { size: 84, bg: ELARA, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t8 + 0.1, 'heartbeat', { gain: 0.3 });

  // 8b ── a blank cream record page slides onto a dark desk and stays empty (NO PROOF) ──────────────────────────────────
  S('c_noproof', tNo, { cam: [540, 900], zoom: 0.04, note: 'dark teal-teak desk in a soft warm pool of light: a blank cream record page slides in from the right, settles and stays empty (NO PROOF)' }, (lt) => {
    P.bg(lt, { bands: ['#10262E', '#163038', '#1C3A42'], sun: null, horizon: 900 });
    ctx.fillStyle = '#3A281C'; ctx.fillRect(-300, 760, W + 600, H);
    ctx.strokeStyle = 'rgba(20,10,4,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-300, 800 + i * i * 9 + i * 40); ctx.lineTo(W + 300, 806 + i * i * 9 + i * 40); ctx.stroke(); }
    glow(540, 980, 620, 0.5 + 0.05 * Math.sin(lt * 2), '255,206,140');
    ctx.save(); ctx.globalAlpha = 0.18; rings(540, 520, lt, 0, { n: 1, life: 3, r0: 200, r1: 260, w: 10 }); ctx.restore();
    const k = eob(clamp((lt - 0.1) / 0.6)), x = lerp(1500, 540, k), r = lerp(0.35, -0.04, k) + Math.sin(lt * 1.2) * 0.005;
    ctx.save(); ctx.translate(x, 1000); ctx.rotate(r);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-250, -320, 520, 680);
    ctx.fillStyle = PAPER; ctx.fillRect(-270, -340, 520, 680);
    ctx.fillStyle = '#E4D6B6'; ctx.fillRect(-270, 310, 520, 30);
    ctx.restore();
    P.tag('NO PROOF', 540, 470, lt, 0.45, { size: 100, bg: '#3C3A44' });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(tNo + 0.45, 'tock', { gain: 0.5 });

  // 9 ── continuity map 13 / 38, next stop Nagapattinam (no captions) ──────────────────────────────────────────────────
  S('c_map', L(9) - 0.05, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Tiruvarur paints in, 13 / 38, next stop Nagapattinam (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 13, lt, d });
  });
  cue(L(9) + 0.4, 'sparkle', { gain: 0.45 });

  // 10a ── burnt-orange dusk: the cow and the king far apart on the empty temple street, the bell between them (JUSTICE? CRUELTY?)
  const t10 = L(10), tAnd = Wd('and', 10), tBell = Wd('bell', 10);
  S('c_dusk', t10, { cam: [540, 900], zoom: 0.04, note: "burnt-orange dusk on the wide empty temple street, far soft gopuram silhouette: the cream cow (head low) far left and the king's dark tiger-orange silhouette far right, the bell on its beam between them, long shadows (JUSTICE? / CRUELTY?), arrow down to the captions on 'below'" }, (lt) => {
    const o = (w) => Wd(w, 10) - t10;
    P.bg(lt, { bands: ['#1E3A44', '#5A4048', '#A85A3C', BURNT, '#F0A060'], sun: [540, 1000, 110], sunCol: '#F8C890', horizon: 1010 });
    gopuram(540, 1010, 1.1, '#7A4A3E', 0.75);
    // street in perspective + low houses
    ctx.fillStyle = '#8A5A3A'; ctx.beginPath(); ctx.moveTo(470, 1010); ctx.lineTo(610, 1010); ctx.lineTo(W + 300, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6A3E2E'; ctx.beginPath(); ctx.moveTo(-300, 900); ctx.lineTo(470, 1000); ctx.lineTo(470, 1012); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W + 300, 900); ctx.lineTo(610, 1000); ctx.lineTo(610, 1012); ctx.lineTo(W + 300, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4E2C22'; for (let i = 0; i < 6; i++) { const f = i / 6, xl = lerp(-200, 440, f), xr = lerp(1280, 640, f), y0 = lerp(950, 1003, f), y1 = lerp(1400, 1012, f); ctx.fillRect(xl, y0, 12 * (1 - f) + 2, y1 - y0); ctx.fillRect(xr, y0, 12 * (1 - f) + 2, y1 - y0); }
    // long shadows
    ctx.fillStyle = 'rgba(40,20,20,0.35)'; ctx.beginPath(); ctx.ellipse(250, 1290, 200, 16, 0, 0, TAU); ctx.ellipse(840, 1290, 120, 14, 0, 0, TAU); ctx.fill();
    // bell gate in the middle distance
    ctx.fillStyle = '#4A2E20'; ctx.fillRect(420, 640, 18, 470); ctx.fillRect(642, 640, 18, 470);
    beam(400, 680, 630, 22, '#5A3826');
    const rp = bell(540, 652, 0.42, Math.sin(lt * 1.3) * 0.08); rope(rp[0], rp[1], 546, 1100, 4);
    const sw = Math.sin(lt * 0.7) * 4;
    cow(230 + sw, 1290, 0.72, lt, { low: 0.9, col: P.mix(COW, '#E8B080', 0.25) });
    P.person(860 - sw, 1300, 0.8, { col: P.mix(KING, '#2A1A16', 0.45), hat: 'crown', sash: P.mix(KGOLD, '#2A1A16', 0.3), t: lt });
    const fade = 1 - clamp((lt - o('below') + 0.2) / 0.3) * 0.5;
    ctx.save(); ctx.globalAlpha = fade;
    P.tag('JUSTICE?', 300, 340, lt, o('justice') + 0.05, { size: 96, bg: BRONZE });
    P.tag('CRUELTY?', 760, 520, lt, o('cruelty'), { size: 96, bg: G.crimsonDk, rot: 0.04 });
    ctx.restore();
    const ap = eo(clamp((lt - o('below')) / 0.4));
    if (ap > 0) P.arrow(540, 1150, 540, 1430, ap, G.cream, 20);
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'swell', { gain: 0.3 });

  // 10b ── LOOP: the same extreme low bell close as A s1; the bell swings in and strikes on 'bell' -> burst -> back to frame 0
  S('c_loop', tAnd, { cam: [540, 700], zoom: 0.1, note: "LOOP (local copy of A s1's bell close): extreme low close on the plain bronze bell under its wooden beam, teal-night sky to burnt orange, the cream horned cow head tugging the jute rope from below; the bell swings out, comes back toward camera and strikes on 'bell' (burnt-orange star burst + flash + shake, sound rings) -> frame 0" }, (lt) => {
    const la = lt - (tBell - tAnd) + A_HIT, h0 = tBell - tAnd - A_HIT;   // A s1's clock: strike at A_HIT
    const angF = (x) => {
      if (x >= 0) return aBellAng0(x);
      if (x < -0.3) return lerp(0.25, -0.65, eio(clamp((x + h0) / Math.max(0.1, h0 - 0.3))));
      const k = (x + 0.3) / 0.3; return lerp(-0.65, -0.5, k * k);
    };
    const [sx, sy] = P.shk(la, A_HIT, 32, 0.45);
    ctx.save(); ctx.translate(sx, sy);
    aBellClose(la, angF);
    ctx.restore();
    P.flash(0.55 * (la < A_HIT ? 0 : 1 - clamp((la - A_HIT) / 0.25)), '#FFD9A0');
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(tAnd + 0.05, 'whoosh', { gain: 0.25 });
  cue(tBell, 'bell', { gain: 0.8 });
  cue(tBell + 0.01, 'thud', { gain: 0.7 });
}
