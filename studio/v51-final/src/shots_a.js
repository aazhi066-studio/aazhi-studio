// v51 part A: lines 0-5 (0 .. L(6)). AAZHI 38 #19 Erode: Dheeran Chinnamalai.
// Episode device: THE SILVER COINS + THE COOK'S POT; the red-coat LANTERN SEARCH opens (a1) and closes (loop, worker C).
// a1-search  0.00            night palmyra forest, three red-coat lantern bearers sweep pale beams that cross on an EMPTY
//                            clearing; burst + flash + shake at 0.05; on 'army' a row of marching red-coats slides in behind.
// a1b-tracks Wd(catch,0)     top-down on dark ground: bare footprints run up the frame and simply stop; three lantern pools
//                            slide in and converge on the last print. Nobody there.
// a2-coins   Wd(gave,0)      extreme close-up: a red sleeve tips silver coins into an open grey palm, crimson flash;
//                            on 'away' one coin spins off the palm and falls (WHO?).
// a3-erode   L(1)-0.5        drawMini (ep 19) over the dimmed Erode travel poster (turmeric fields, teal river, two mauve
//                            hills, palmyras, sun); STOP 19 / 38 ticket.
// a4-zoom    Wd(Stop,1)+0.3  drawZoom ep 19.
// a5-kongu   L(2)            red Kongu plain at morning, Chinnamalai from behind on a rock with spear + turmeric sash,
//                            a thin row of red-coats crossing the far horizon (AROUND 1800, KONGU).
// a6-tax     L(3)-0.1        dusty road between the two mauve hills, bullock cart with cloth pouches; on 'seized' he lifts
//                            a pouch overhead and silver coins spill and glint onto the road (LEGEND SAYS, TAX FOR MYSORE).
// a7-name    Le(3)+0.1       sunset between the two rounded hills, the small silhouette between them; villagers from behind
//                            raise their arms (CHINNAMALAI).
// a8-odanilai Le(4)+0.1      low mud-brick fort on red plain, a red-coat cannon's smoke balls bounce off the wall while the
//                            sun arcs over it three times (ODANILAI FORT, HELD OUT FOR YEARS).
// Export for worker C:
//   forestScene(lt, o)  the a1 night lantern search. o.rowT = seconds since the marching row started (omit = no row),
//                       o.toCam 0..1 = lanterns swing toward the camera (beams aim at the viewer, glow grows),
//                       o.hit = time of a shake (omit = none). Draws its own sky; does NOT call grain/border.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const SOIL = '#B5542E', SOIL_DK = '#8E3F22', TURM = '#E2A72E', PALMYRA = '#2B3326', RIVER = '#3E8C8A', HILL = '#8A6E74', HILL_DK = '#74585F';
const HERO = '#1E1A16', SASH = '#E2A72E', RED = '#B0302A', BELT = '#EDE6D6', LANT = '#F3D27A';
const COOK = '#3A3A44', COOK_CLOTH = '#9A9AA4', COIN = '#D9D6CC', COIN_DK = '#A8A498', MUD = '#9C5B3A', MUD_DK = '#7A4428', NIGHTC = '#141C33';
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));

// ---------- small helpers ----------
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function stars(lt, n = 50, ymax = 800, seed = 0) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 70 + rnd(i + seed + 77) * ymax, a = 0.25 + 0.3 * Math.sin(lt * 3 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
// palmyra palm: straight tall trunk, round crown of spiky FAN leaves (not the leaning coconut of P.palm)
function palmyra(x, y, s = 1, col = PALMYRA, lt = 0, h = 520) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-11, -h); ctx.lineTo(11, -h); ctx.lineTo(17, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -h * 0.55, 15, 22, 0, 0, TAU); ctx.fill(); // the trunk's middle bulge
  ctx.translate(0, -h); ctx.rotate(Math.sin(lt * 1.1 + x * 0.01) * 0.03);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9 + Math.sin(lt * 1.4 + i + x) * 0.03, r = 70;
    const cx = Math.cos(a) * 62, cy = Math.sin(a) * 52;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + Math.PI / 2);
    ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let k = 0; k <= 10; k++) { const aa = -Math.PI * 0.85 + (k / 10) * Math.PI * 0.7, rr = k % 2 ? r * 0.78 : r; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
  ctx.restore();
}
// red-coat soldier: P.person in red + white cross-belts + tall dark shako; returns the lantern hand in world coords
function redcoat(x, y, s, o = {}) {
  const flip = !!o.flip, pose = o.pose || 'stand', t = o.t || 0;
  P.person(x, y, s, { col: RED, pose, t, flip, gun: !!o.gun });
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  ctx.strokeStyle = BELT; ctx.lineWidth = 11; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-34, -266); ctx.lineTo(40, -156); ctx.moveTo(34, -266); ctx.lineTo(-40, -156); ctx.stroke();
  ctx.fillStyle = '#1A1418'; ctx.fillRect(-30, -416, 60, 80); ctx.fillRect(-42, -344, 84, 12); // shako + brim
  ctx.fillStyle = BELT; ctx.fillRect(-30, -416, 60, 8);
  ctx.fillStyle = '#2A2226'; ctx.fillRect(-44, -150, 88, 16); // dark trouser band
  ctx.restore();
  const step = pose === 'march' ? Math.sin(t * 8 + x * 0.01) : 0;
  const hx = pose === 'point' ? 150 : 52 - step * 20, hy = pose === 'point' ? -270 : -160;
  return [x + (flip ? -hx : hx) * s, y + hy * s];
}
// hanging lantern at a hand; returns the lantern centre
function lantern(hx, hy, s, swing, bright = 1) {
  const Ln = 70 * s, lx = hx + Math.sin(swing) * Ln, ly = hy + Math.cos(swing) * Ln;
  ctx.strokeStyle = '#1A1418'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(lx, ly - 34 * s); ctx.stroke();
  glow(lx, ly, 140 * s, '243,210,122', 0.45 * bright);
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(-swing * 0.6); ctx.scale(s, s);
  ctx.fillStyle = '#1A1418'; ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(26, -34); ctx.lineTo(18, -46); ctx.lineTo(-18, -46); ctx.closePath(); ctx.fill();
  ctx.fillRect(-24, 30, 48, 10);
  ctx.fillStyle = LANT; ctx.fillRect(-20, -32, 40, 62);
  ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.ellipse(0, 4, 8, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1A1418'; ctx.fillRect(-3, -32, 6, 62); ctx.fillRect(-22, -32, 4, 62); ctx.fillRect(18, -32, 4, 62);
  ctx.restore();
  return [lx, ly];
}
// soft pale-amber beam from (x0,y0) toward (x1,y1)
function beam(x0, y0, x1, y1, spread, a = 0.32) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(243,210,122,${a})`); g.addColorStop(0.75, `rgba(243,210,122,${a * 0.45})`); g.addColorStop(1, 'rgba(243,210,122,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0 + nx * 10, y0 + ny * 10); ctx.lineTo(x1 + nx * spread, y1 + ny * spread); ctx.lineTo(x1 - nx * spread, y1 - ny * spread); ctx.lineTo(x0 - nx * 10, y0 - ny * 10); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// silver coin (blank face) seen at a tilt; spin = horizontal squash 0..1
function coin(x, y, r, spin = 1, rot = 0, glint = 0) {
  const sx = Math.max(0.08, Math.abs(spin));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = COIN_DK; ctx.beginPath(); ctx.ellipse(r * 0.08, r * 0.1, r * sx, r, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = COIN; ctx.beginPath(); ctx.ellipse(0, 0, r * sx, r, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = COIN_DK; ctx.lineWidth = Math.max(2, r * 0.12); ctx.beginPath(); ctx.ellipse(0, 0, r * sx * 0.74, r * 0.74, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  if (glint > 0) sparkle(x - r * 0.3 * sx, y - r * 0.35, r * 1.1 * glint);
}
function sparkle(x, y, r) {
  if (r <= 0) return;
  ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha *= 0.9; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, rr = i % 2 ? r * 0.18 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// rounded hill hump (Chennimalai / Sivanmalai)
function hump(cx, top, base, hw, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - hw, base);
  ctx.bezierCurveTo(cx - hw * 0.62, base - (base - top) * 0.7, cx - hw * 0.4, top, cx, top);
  ctx.bezierCurveTo(cx + hw * 0.4, top, cx + hw * 0.62, base - (base - top) * 0.7, cx + hw, base);
  ctx.closePath(); ctx.fill();
}
function band(y0, y1, col) { ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); }
function cloud(x, y, s, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  for (const [dx, dy, r] of [[-80, 10, 50], [-20, -14, 64], [50, 0, 54], [110, 14, 38]]) { ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.3, r * s * 0.7, 0, 0, TAU); ctx.fill(); }
  ctx.fillRect(x - 120 * s, y + 4 * s, 260 * s, 36 * s); ctx.restore();
}
// cloth tax pouch (cream, tied neck)
function pouch(x, y, s, rot = 0, col = '#E8DCC0') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-14, -40); ctx.quadraticCurveTo(-58, -10, -46, 26); ctx.quadraticCurveTo(0, 50, 46, 26); ctx.quadraticCurveTo(58, -10, 14, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C9B992'; ctx.beginPath(); ctx.moveTo(10, -38); ctx.quadraticCurveTo(46, -8, 40, 24); ctx.quadraticCurveTo(20, 34, 6, 34); ctx.quadraticCurveTo(26, 0, 10, -38); ctx.fill();
  ctx.fillStyle = '#E8DCC0'; ctx.beginPath(); ctx.moveTo(-20, -60); ctx.lineTo(20, -60); ctx.lineTo(10, -40); ctx.lineTo(-10, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7A3A22'; ctx.fillRect(-16, -46, 32, 8);
  ctx.restore();
}

// ---------- the night lantern search (a1, exported for the loop) ----------
export function forestScene(lt, o = {}) {
  const toCam = clamp(o.toCam ?? 0), [sx, sy] = o.hit != null ? P.shk(lt, o.hit, 34, 0.5) : [0, 0];
  ctx.save(); ctx.translate(sx, sy);
  P.bg(lt, { bands: ['#0A1024', '#0F1730', NIGHTC, '#18223D', '#1C2744'], sun: null, horizon: 1200 });
  stars(lt, 55, 700, 11);
  glow(300, 420, 210, '233,225,200', 0.16); ctx.fillStyle = '#E9E1C8'; ctx.beginPath(); ctx.arc(300, 420, 64, 0, TAU); ctx.fill();
  ctx.fillStyle = NIGHTC; ctx.beginPath(); ctx.arc(326, 404, 58, 0, TAU); ctx.fill(); // crescent
  // far palmyra line + ground
  for (let i = 0; i < 14; i++) palmyra(-40 + i * 86 + rnd(i + 3) * 40, 1190, 0.5 + rnd(i + 8) * 0.2, '#0F1628', lt, 520);
  band(1180, H + 300, '#10172A');
  // marching row (behind the clearing) on 'army'
  if (o.rowT != null && o.rowT >= 0) {
    const k = inn(o.rowT, 0, 0.45), x0 = lerp(-760, 40, k) + o.rowT * 40;
    for (let i = 0; i < 9; i++) {
      const x = x0 + i * 92, y = 1196, t = o.rowT + i * 0.13;
      if (x < -120 || x > W + 120) continue;
      const [hx, hy] = redcoat(x, y, 0.25, { pose: 'march', t, gun: i % 2 === 0 });
      lantern(hx, hy, 0.25, Math.sin(t * 5 + i) * 0.4, 0.8);
    }
  }
  // mid palmyras (lit faintly by the beams)
  for (const [x, s] of [[110, 0.85], [330, 0.7], [760, 0.75], [960, 0.9], [560, 0.55]]) palmyra(x, 1260, s, P.mix(PALMYRA, NIGHTC, 0.35), lt, 560);
  band(1250, H + 300, '#141A2C');
  // the empty clearing
  ctx.fillStyle = '#212A45'; ctx.beginPath(); ctx.ellipse(540, 1330, 330, 66, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#29334F'; ctx.beginPath(); ctx.ellipse(540, 1334, 200, 34, 0, 0, TAU); ctx.fill();
  // three lantern bearers
  const S3 = [[170, 1420, 0.82, false, 0], [915, 1425, 0.86, true, 1.7], [640, 1262, 0.46, true, 3.1]];
  const lamps = S3.map(([x, y, s, flip, ph]) => {
    const [hx, hy] = redcoat(x, y, s, { pose: 'point', flip, t: lt });
    return [lantern(hx, hy, s, Math.sin(lt * 2.3 + ph) * 0.45, 1), ph, s];
  });
  // beams: sweeping, crossing over the clearing; with toCam they swing to the viewer
  lamps.forEach(([[lx, ly], ph, s]) => {
    const tx = 540 + Math.sin(lt * 1.5 + ph) * 260, ty = 1335 + Math.cos(lt * 1.2 + ph) * 40;
    const cx = lerp(tx, 540 + (lx - 540) * 0.2, toCam), cy = lerp(ty, 1700, toCam);
    beam(lx, ly, cx, cy, lerp(150, 520, toCam) * (0.6 + s * 0.5), lerp(0.3, 0.42, toCam));
    glow(tx, ty, 170 * (1 - toCam), '243,210,122', 0.22);
  });
  if (toCam > 0) { glow(540, 1150, 900 * toCam, '243,210,122', 0.35 * toCam); }
  // foreground trunks framing the frame
  ctx.fillStyle = '#0B0F18';
  ctx.beginPath(); ctx.moveTo(-40, 1920); ctx.lineTo(10, -200); ctx.lineTo(70, -200); ctx.lineTo(60, 1920); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1000, 1920); ctx.lineTo(1030, -200); ctx.lineTo(1100, -200); ctx.lineTo(1120, 1920); ctx.fill();
  palmyra(1040, 260, 0.9, '#0B0F18', lt, 10);
  palmyra(40, 210, 0.8, '#0B0F18', lt, 10);
  ctx.restore();
  P.vignette(0.55);
}

// ---------- a2 hands + coins ----------
function coinsScene(lt, tAway) {
  P.bg(lt, { bands: ['#150F14', '#1C1418', '#24171A', '#2E1A1A'], sun: null, horizon: 1500 });
  glow(300, 1500, 700, '232,131,58', 0.35 + 0.05 * Math.sin(lt * 9)); // hearth glow from below
  P.burst(470, 900, lt, 0.04, { col: '#B3202F', r: 420, n: 14 });
  // the cook's open palm (grey) from lower-left, grey shoulder cloth edge
  ctx.save(); ctx.translate(430, 1080); ctx.rotate(-0.12);
  ctx.fillStyle = COOK; ctx.beginPath(); ctx.moveTo(-620, 380); ctx.quadraticCurveTo(-300, 120, -120, 40); ctx.lineTo(-60, 150); ctx.quadraticCurveTo(-260, 260, -520, 520); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 60, 190, 92, 0, 0, TAU); ctx.fill(); // palm
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(150 + i * 8, -10 + i * 44, 92, 24, -0.25 + i * 0.12, 0, TAU); ctx.fill(); } // fingers curled up
  ctx.beginPath(); ctx.ellipse(-80, -40, 30, 86, -0.6, 0, TAU); ctx.fill(); // thumb
  ctx.fillStyle = '#4A4A56'; ctx.beginPath(); ctx.ellipse(10, 40, 130, 46, 0, 0, TAU); ctx.fill(); // cupped hollow
  ctx.fillStyle = COOK_CLOTH; ctx.beginPath(); ctx.moveTo(-700, 300); ctx.quadraticCurveTo(-460, 230, -330, 360); ctx.lineTo(-420, 600); ctx.lineTo(-700, 600); ctx.closePath(); ctx.fill();
  ctx.restore();
  // the red sleeve from top-right tipping coins
  const tilt = 0.25 + 0.15 * inn(lt, 0, 0.3);
  ctx.save(); ctx.translate(720, 560); ctx.rotate(tilt);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(560, -520); ctx.lineTo(140, -60); ctx.lineTo(10, -170); ctx.lineTo(380, -640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = BELT; ctx.beginPath(); ctx.moveTo(140, -60); ctx.lineTo(10, -170); ctx.lineTo(-20, -130); ctx.lineTo(108, -20); ctx.closePath(); ctx.fill(); // white cuff
  ctx.fillStyle = '#4A3638'; ctx.beginPath(); ctx.ellipse(-30, -40, 110, 70, 0.7, 0, TAU); ctx.fill(); // dark gloved hand
  ctx.beginPath(); ctx.ellipse(-110, 20, 64, 26, 0.9, 0, TAU); ctx.fill();
  ctx.restore();
  // coins pour: released one by one, arc down into the palm, then sit in a small heap
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t0 = 0.02 + i * 0.075, k = clamp((lt - t0) / 0.32); if (lt < t0) continue;
    const ex = 430 + (rnd(i + 2) - 0.5) * 140, ey = 1070 + (rnd(i + 5) - 0.5) * 30 - (i % 3) * 10;
    const x = lerp(640, ex, k), y = lerp(640, ey, k * k), spin = k < 1 ? Math.cos(lt * 22 + i) : 0.85;
    if (i === N - 1 && lt > tAway) continue; // the top coin is the one that spins away
    coin(x, y, 34, spin, 0.2, k >= 1 ? clamp(1 - (lt - t0 - 0.32) / 0.3) : 0);
  }
  // 'away': one coin hops, spins and falls out of frame
  if (lt > tAway) {
    const u = lt - tAway, x = 470 + u * 260, y = 1050 - 260 * u + 1500 * u * u;
    coin(x, y, 40, Math.cos(u * 26), 0.3 * u, 0.6);
  }
}

// ---------- the Erode travel poster (a3) ----------
function erodePoster(lt) {
  P.bg(lt, { bands: ['#BFE0DF', '#A9D5D2', '#F4DDA6'], sun: [780, 470, 140] });
  cloud(260 + lt * 14, 330, 0.9, '#F6ECD2', 0.85);
  hump(330, 640, 960, 330, HILL); hump(780, 700, 960, 300, HILL_DK);
  band(940, H + 300, SOIL);
  // turmeric fields: perspective rows
  for (let i = 0; i < 9; i++) {
    const y0 = 1000 + i * i * 7 + i * 30, y1 = 1000 + (i + 1) * (i + 1) * 7 + (i + 1) * 30;
    ctx.fillStyle = i % 2 ? TURM : '#7E9440'; ctx.beginPath(); ctx.moveTo(-300, y0); ctx.lineTo(W + 300, y0 + 10); ctx.lineTo(W + 300, y1 + 10); ctx.lineTo(-300, y1); ctx.closePath(); ctx.fill();
  }
  // teal river curving to the viewer
  ctx.fillStyle = RIVER; ctx.beginPath(); ctx.moveTo(620, 950); ctx.quadraticCurveTo(520, 1080, 700, 1220); ctx.quadraticCurveTo(900, 1380, 760, 1900);
  ctx.lineTo(1100, 1900); ctx.quadraticCurveTo(1120, 1350, 820, 1200); ctx.quadraticCurveTo(620, 1080, 660, 950); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(234,242,228,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(780, 1250); ctx.quadraticCurveTo(900, 1350, 880, 1500); ctx.stroke();
  palmyra(110, 1180, 1.0, PALMYRA, lt); palmyra(250, 1080, 0.7, PALMYRA, lt); palmyra(980, 1100, 0.8, PALMYRA, lt);
}

// ---------- a5 Kongu plain ----------
function kongu(lt, d) {
  P.bg(lt, { bands: ['#F3DEAE', '#F1CB92', '#EEB57E', '#E9A06C'], sun: [250, 820, 120], sunCol: '#FBE3A1', horizon: 1040 });
  cloud(700 - lt * 10, 360, 1.0, '#F6ECD2', 0.8); cloud(260 - lt * 6, 520, 0.6, '#F6ECD2', 0.6);
  hump(820, 880, 1060, 260, '#B79AA0'); hump(560, 930, 1060, 220, '#C4A9AC');
  band(1040, H + 300, SOIL);
  // far red-coat row crossing the horizon
  for (let i = 0; i < 12; i++) { const x = 1100 - lt * 45 - i * 46; if (x > -60 && x < W + 60) redcoat(x, 1052, 0.11, { pose: 'march', t: lt + i * 0.13, gun: true, flip: true }); }
  // furrows
  ctx.strokeStyle = SOIL_DK; ctx.lineWidth = 6;
  for (let i = 0; i < 9; i++) { const y = 1090 + i * i * 6 + i * 26; ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y + 6); ctx.stroke(); }
  palmyra(130, 1240, 0.95, PALMYRA, lt); palmyra(260, 1150, 0.62, PALMYRA, lt); palmyra(980, 1180, 0.7, PALMYRA, lt);
  // the rock + Chinnamalai from behind
  ctx.fillStyle = '#6E3523'; ctx.beginPath(); ctx.moveTo(400, 1460); ctx.quadraticCurveTo(430, 1300, 560, 1270); ctx.quadraticCurveTo(720, 1250, 800, 1330); ctx.quadraticCurveTo(860, 1400, 880, 1460); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#58291B'; ctx.beginPath(); ctx.moveTo(700, 1262); ctx.quadraticCurveTo(820, 1300, 880, 1460); ctx.lineTo(760, 1460); ctx.quadraticCurveTo(780, 1340, 700, 1262); ctx.fill();
  band(1455, H + 300, SOIL_DK);
  P.person(630, 1272, 0.95, { col: HERO, sash: SASH, spear: true, pose: 'stand', t: lt });
  // cloth end fluttering in the wind (turmeric edge)
  ctx.fillStyle = SASH; ctx.beginPath(); ctx.moveTo(600, 1272 - 240); ctx.quadraticCurveTo(540 + Math.sin(lt * 6) * 14, 1272 - 230, 510, 1272 - 200 + Math.sin(lt * 7) * 10); ctx.lineTo(530, 1272 - 190); ctx.quadraticCurveTo(560, 1272 - 210, 600, 1272 - 220); ctx.fill();
}

// ---------- a6 tax road ----------
function bullock(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = Math.sin(lt * 5) * 0.08;
  ctx.strokeStyle = '#B8AE9E'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-90, 0], [-60, 1], [70, 1], [100, 0]]) { ctx.beginPath(); ctx.moveTo(lx, -100); ctx.lineTo(lx + Math.sin(ph * Math.PI + lt * 5) * 10, 0); ctx.stroke(); }
  ctx.fillStyle = '#DCD3C3'; ctx.beginPath(); ctx.ellipse(0, -140, 150, 66, st * 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-90, -205, 40, 30, 0, 0, TAU); ctx.fill(); // hump
  ctx.beginPath(); ctx.moveTo(-130, -170); ctx.quadraticCurveTo(-190, -200, -220, -160); ctx.lineTo(-230, -110); ctx.quadraticCurveTo(-200, -100, -160, -120); ctx.closePath(); ctx.fill(); // head
  ctx.strokeStyle = '#2A2422'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-200, -180); ctx.quadraticCurveTo(-215, -240, -180, -250); ctx.moveTo(-190, -178); ctx.quadraticCurveTo(-170, -230, -140, -236); ctx.stroke(); // horns
  ctx.strokeStyle = '#DCD3C3'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(148, -150); ctx.quadraticCurveTo(170, -100, 160, -60); ctx.stroke(); // tail
  ctx.restore();
}
function cart(x, y, s, lt, lifted) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#4A2E1C'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-200, -150); ctx.lineTo(-420, -150); ctx.stroke(); // yoke pole
  ctx.fillStyle = '#6A4428'; ctx.fillRect(-210, -190, 420, 44);
  // cloth pouches on the bed
  const P4 = [[-150, -230], [-60, -236], [30, -232], [120, -228]];
  P4.forEach(([px, py], i) => { if (!(i === 2 && lifted)) pouch(px, py, 0.95, (i - 1.5) * 0.08); });
  ctx.fillStyle = '#6A4428'; ctx.fillRect(-210, -200, 14, 60); ctx.fillRect(196, -200, 14, 60);
  // wheel
  ctx.strokeStyle = '#3E2716'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(10, -100, 96, 0, TAU); ctx.stroke();
  ctx.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + lt * 0.4; ctx.beginPath(); ctx.moveTo(10, -100); ctx.lineTo(10 + Math.cos(a) * 92, -100 + Math.sin(a) * 92); ctx.stroke(); }
  ctx.fillStyle = '#3E2716'; ctx.beginPath(); ctx.arc(10, -100, 20, 0, TAU); ctx.fill();
  ctx.restore();
}
function taxRoad(lt, tSeize) {
  P.bg(lt, { bands: ['#F4E2B4', '#F1D39A', '#EDC283'], sun: [540, 600, 100], horizon: 960 });
  hump(170, 520, 1000, 400, HILL); hump(930, 560, 1000, 380, HILL_DK);
  band(960, H + 300, SOIL);
  // dusty road to the gap between the hills
  ctx.fillStyle = '#D6A97A'; ctx.beginPath(); ctx.moveTo(520, 960); ctx.lineTo(560, 960); ctx.lineTo(1120, 1700); ctx.lineTo(-40, 1700); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#C08C5E'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(530, 980); ctx.lineTo(300, 1700); ctx.moveTo(552, 980); ctx.lineTo(760, 1700); ctx.stroke();
  palmyra(70, 1140, 0.85, PALMYRA, lt); palmyra(1010, 1120, 0.75, PALMYRA, lt); palmyra(860, 1010, 0.45, PALMYRA, lt);
  const k = inn(lt, tSeize - 0.25, 0.4), lifted = lt > tSeize - 0.25;
  cart(640, 1360, 0.95, 0, lifted);
  bullock(330, 1330, 0.85, 0);
  // Chinnamalai beside the cart; raises the pouch on 'seized'
  const hx = 870, hy = 1420, s = 0.85;
  P.person(hx, hy, s, { col: HERO, sash: SASH, pose: lifted ? 'raise' : 'stand', t: lt, flip: true });
  const px = lerp(640 + 30 * 0.95, hx - 70 * s, k), py = lerp(1360 - 232 * 0.95, hy - 400 * s, k);
  if (lifted) pouch(px, py, 1.05, Math.sin(lt * 8) * 0.1 * k);
  // coins spill from the pouch and bounce/glint on the road
  if (lt > tSeize) {
    for (let i = 0; i < 16; i++) {
      const t0 = tSeize + i * 0.07, u = lt - t0; if (u < 0) continue;
      const vx = (rnd(i + 31) - 0.5) * 420, gy = 1380 + rnd(i + 13) * 70;
      let x = px + vx * Math.min(u, 0.6), y = py + 20 + 300 * u + 1700 * u * u;
      const landed = y >= gy; if (landed) y = gy;
      if (landed) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42); coin(0, 0, 20, 1, 0, 0); ctx.restore(); sparkle(x - 6, y - 6, 22 * clamp(Math.sin(lt * 7 + i * 2))); }
      else coin(x, y, 18, Math.cos(lt * 18 + i), 0, 0);
    }
    sparkle(px - 30, py - 30, 40 * (0.6 + 0.4 * Math.sin(lt * 10)));
  }
}

// ---------- a7 two hills at sunset ----------
function twoHills(lt, tCalled) {
  P.bg(lt, { bands: ['#F2B66B', '#E98A55', '#D7714A', '#C9673E'], sun: [540, 880, 150], sunCol: '#FBE3A1', horizon: 1040 });
  hump(250, 560, 1100, 420, HILL); hump(840, 600, 1100, 400, HILL_DK);
  band(1080, H + 300, '#7E3420');
  ctx.fillStyle = '#B5542E'; ctx.beginPath(); ctx.moveTo(500, 1100); ctx.lineTo(580, 1100); ctx.lineTo(760, 1460); ctx.lineTo(320, 1460); ctx.closePath(); ctx.fill(); // path
  // the small silhouette between the hills
  P.person(540, 1130, 0.42, { col: HERO, sash: SASH, spear: true, t: lt });
  // villagers from behind in the foreground raise their arms
  const k = inn(lt, tCalled, 0.4);
  for (let i = 0; i < 6; i++) {
    const x = 100 + i * 176 + (i % 2) * 20, y = 1450 + (i % 2) * 14, s = 0.5 + rnd(i + 4) * 0.08;
    P.person(x, y, s, { col: '#2A1E1A', pose: k > 0.5 && i % 2 === 0 ? 'raise' : 'stand', t: lt });
  }
}

// ---------- a8 Odanilai fort ----------
function mudFort(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = MUD; ctx.fillRect(-250, -150, 500, 150);
  for (let i = -250; i < 250; i += 50) { ctx.beginPath(); ctx.moveTo(i + 4, -150); ctx.lineTo(i + 8, -178); ctx.quadraticCurveTo(i + 21, -190, i + 34, -178); ctx.lineTo(i + 38, -150); ctx.fill(); }
  for (const bx of [-270, 270]) { ctx.beginPath(); ctx.moveTo(bx - 76, 0); ctx.lineTo(bx - 64, -210); ctx.quadraticCurveTo(bx, -240, bx + 64, -210); ctx.lineTo(bx + 76, 0); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = MUD_DK; ctx.lineWidth = 3;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { const bx = -240 + c * 50 + (r % 2) * 25, by = -140 + r * 24; ctx.strokeRect(bx, by, 40, 18); }
  ctx.fillStyle = MUD_DK; ctx.fillRect(-46, -110, 92, 110); ctx.beginPath(); ctx.arc(0, -110, 46, Math.PI, 0); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (const bx of [-270, 270]) { ctx.beginPath(); ctx.moveTo(bx + 10, 0); ctx.lineTo(bx + 10, -226); ctx.quadraticCurveTo(bx + 50, -220, bx + 64, -210); ctx.lineTo(bx + 76, 0); ctx.fill(); }
  ctx.restore();
}
function odanilai(lt, d, tHeld) {
  // the sun arcs over the fort three times (seasons); sky colour follows its height
  const per = Math.max(1.0, (d - 0.2) / 3), ph = (lt % per) / per, th = ph * Math.PI, hgt = Math.sin(th);
  const skyTop = P.mix('#8E5A7A', '#8FC7C6', hgt), skyMid = P.mix('#C9673E', '#BFE0DF', hgt), skyLow = P.mix('#E8A060', '#F4DDA6', hgt);
  P.bg(lt, { bands: [skyTop, P.mix(skyTop, skyMid, 0.5), skyMid, skyLow], sun: null, horizon: 1100 });
  const sx = 440 - 520 * Math.cos(th), sy = 1100 - 760 * hgt;
  glow(sx, sy, 220, '251,227,161', 0.35); ctx.fillStyle = P.mix('#F7B267', '#FBE3A1', hgt); ctx.beginPath(); ctx.arc(sx, sy, 90, 0, TAU); ctx.fill();
  hump(860, 930, 1110, 260, P.mix('#6A4E58', HILL, hgt));
  band(1080, H + 300, P.mix('#8E3F22', SOIL, hgt));
  // fort shadow sweeping opposite the sun
  ctx.save(); ctx.fillStyle = 'rgba(40,16,10,0.25)'; ctx.beginPath(); ctx.moveTo(110, 1250); ctx.lineTo(770, 1250); ctx.lineTo(770 - (sx - 440) * 0.5, 1330); ctx.lineTo(110 - (sx - 440) * 0.5, 1330); ctx.closePath(); ctx.fill(); ctx.restore();
  palmyra(70, 1220, 0.75, PALMYRA, lt); palmyra(200, 1130, 0.5, PALMYRA, lt);
  mudFort(380, 1270, 1.05);
  // red-coat gun crew on the right; three shots whose smoke balls bounce off the wall
  const shots = [0.35, 1.45, 2.55];
  let fire = 0; shots.forEach((s0) => { const u = lt - s0; if (u >= 0 && u < 0.6) fire = u / 0.6; });
  redcoat(880, 1262, 0.3, { flip: true, t: lt });
  redcoat(1012, 1400, 0.42, { flip: true, gun: true, t: lt });
  ctx.save(); ctx.translate(960, 1380); ctx.scale(-0.55, 0.55); P.cannon(0, 0, 1, 0, fire); ctx.restore();
  shots.forEach((s0) => {
    const u = lt - s0; if (u < 0 || u > 1.3) return;
    const hitT = 0.28, wallX = 755, by = 1300;
    let x, y, r = 28 + u * 20, a = 1;
    if (u < hitT) { x = lerp(830, wallX, u / hitT); y = by - 40 * Math.sin((u / hitT) * Math.PI); }
    else { const v = u - hitT; x = wallX + 120 * v; y = by - 420 * v + 200 * v * v; a = 1 - v / 0.8; r = 28 + 60 * v; }
    ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.fillStyle = '#EDE6D6';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.7, y - r * 0.4, r * 0.7, 0, TAU); ctx.arc(x - r * 0.6, y - r * 0.3, r * 0.6, 0, TAU); ctx.fill(); ctx.restore();
    if (u >= hitT) P.burst(wallX - 10, by, lt, s0 + hitT, { col: '#F3D27A', r: 110, n: 10 });
  });
}

export function buildA(add, cue) {
  const t = {
    army: Wd('army', 0), catch: Wd('catch', 0), gave: Wd('gave', 0), away: Wd('away', 0),
    stop: Wd('stop', 1), n19: Wd('nineteen', 1),
    kongu: Wd('kongu', 2), seized: Wd('seized', 3), tax: Wd('tax', 3),
    called: Wd('called', 4), chin: Wd('chinnamalai', 4), held: Wd('held', 5),
  };
  const HIT = 0.05;
  const a1b = t.catch - 0.05, a2 = t.gave - 0.04, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2) - 0.05, a6 = L(3) - 0.1, a7 = Le(3) + 0.1, a8 = L(5) - 0.1;

  // A1 · 0.0 HOOK: the lantern search in the palmyra forest, beams cross on an empty clearing
  add({ id: 'a1-search', at: 0, cam: [540, 1200], zoom: 0.05, note: 'night indigo palmyra forest; three faceless red-coat silhouettes (white cross-belts, tall shakos) swing lanterns, pale amber beams sweep and cross on an EMPTY clearing; burst + flash + shake at 0.05; on army a row of marching red-coats with lanterns slides in behind', draw: (lt) => {
    forestScene(lt + 0.6, { rowT: lt - (t.army - 0.04), hit: HIT + 0.6 });
    P.burst(540, 1330, lt, HIT, { col: '#F3D27A', r: 420, n: 16 });
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.28)), '#FFF0C8');
    P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'whoosh', { gain: 0.9 }); cue(HIT, 'rumble', { gain: 0.6, dur: 1.2 }); cue(t.army - 0.04, 'drum', { gain: 0.5 });

  // A1b · the footprints just stop
  add({ id: 'a1b-tracks', at: a1b, cam: [540, 900], zoom: 0.06, note: 'top-down dark ground at night: a line of bare footprints runs up the frame and simply stops; three pale lantern pools slide in from the edges and converge on the last print: nobody there', draw: (lt) => {
    P.bg(lt, { bands: ['#151B2E', '#171E31', '#1A2134'], sun: null, horizon: 1900 });
    for (let i = 0; i < 70; i++) { const x = rnd(i + 40) * W, y = 120 + rnd(i + 90) * 1400; ctx.fillStyle = i % 3 ? '#20283D' : '#0F1424'; ctx.beginPath(); ctx.ellipse(x, y, 10 + rnd(i) * 26, 5 + rnd(i + 1) * 8, rnd(i + 2), 0, TAU); ctx.fill(); }
    // dry grass tufts
    ctx.strokeStyle = '#2B3326'; ctx.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = rnd(i + 7) * W, y = 160 + rnd(i + 17) * 1300; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + k * 10, y - 30 - rnd(i + k) * 16); ctx.stroke(); } }
    // footprints from the bottom up to the clearing, then nothing
    for (let i = 0; i < 7; i++) {
      const x = 540 + (i % 2 ? 46 : -46) + Math.sin(i * 0.7) * 30, y = 1480 - i * 125;
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.06 * (i % 2 ? 1 : -1)); ctx.fillStyle = '#05070E';
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 44, 0, 0, TAU); ctx.fill();
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(-15 + k * 10, -52 - (k === 0 ? 4 : 0), 6, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    // three lantern pools converge
    for (const [x0, y0, ph] of [[-200, 300, 0], [1300, 500, 1.3], [540, -300, 2.6]]) {
      const k = inn(lt, 0, 0.55), x = lerp(x0, 540, k) + Math.sin(lt * 3 + ph) * 40, y = lerp(y0, 760, k) + Math.cos(lt * 2.4 + ph) * 30;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, 320, '243,210,122', 0.24);
      ctx.fillStyle = 'rgba(243,210,122,0.07)'; ctx.beginPath(); ctx.arc(x, y, 190, 0, TAU); ctx.fill(); ctx.restore();
    }
    P.vignette(0.6); P.grain(); P.border();
  } });
  cue(a1b, 'whoosh', { gain: 0.5 });

  // A2 · coins tipped into a grey palm; one spins away
  add({ id: 'a2-coins', at: a2, cam: [520, 900], zoom: 0.05, note: 'extreme close-up: a red sleeve with white cuff and dark glove tips silver coins into an open grey palm (grey shoulder cloth), hearth glow below; crimson flash; on away one coin hops off and spins out of frame (WHO?)', draw: (lt) => {
    const [sx, sy] = P.shk(lt, 0.04, 16, 0.35);
    ctx.save(); ctx.translate(sx, sy);
    coinsScene(lt, t.away - a2);
    ctx.restore();
    P.flash(0.35 * (1 - clamp(lt / 0.3)), '#B3202F');
    P.tag('WHO?', 540, 330, lt, 0.3, { size: 120, bg: '#7A1620', rot: -0.05 });
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'slam', { gain: 0.6 }); cue(a2 + 0.05, 'sparkle', { gain: 0.7 });
  for (let i = 0; i < 4; i++) cue(a2 + 0.36 + i * 0.15, 'tock', { gain: 0.5 - i * 0.07 });
  cue(t.away, 'sparkle', { gain: 0.4 }); cue(t.away + 0.5, 'tock', { gain: 0.35 });

  // A3 · mini map over the Erode poster + STOP 19 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-erode', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Erode 19 / 38) over the dimmed Erode travel poster: turmeric field stripes on red soil, teal river, two rounded mauve hills, palmyras, pale sun; STOP 19 / 38 ticket', draw: (lt) => {
    erodePoster(lt);
    P.flash(0.55 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 19, lt, d: miniD, w: 620, h: 780, y: 780 });
    P.ticket(780, 1300, lt, t.stop - a3 - 0.1, 19);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(a3 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Erode (ep 19)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 19, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · Kongu plain, Chinnamalai on a rock, red-coats on the horizon
  add({ id: 'a5-kongu', at: a5, cam: [600, 1150], zoom: 0.035, note: 'red Kongu plain at morning, low sun, palmyras; faceless dark Chinnamalai from behind on a laterite rock with a long spear and turmeric-yellow sash end fluttering; a thin row of red-coats marches along the far horizon (AROUND 1800, KONGU)', draw: (lt, d) => {
    kongu(lt, d);
    P.tag('AROUND 1800', 540, 250, lt, 0.3, { size: 64, bg: '#7E3420' });
    P.tag('KONGU', 540, 400, lt, t.kongu - a5, { size: 58, bg: TURM, fg: '#1E1A16', rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a5, 'swell', { gain: 0.35, dur: 2 }); cue(a5 + 0.3, 'pop', { gain: 0.5 }); cue(t.kongu, 'pop', { gain: 0.5 });

  // A6 · the tax cart between the two hills
  add({ id: 'a6-tax', at: a6, cam: [640, 1200], zoom: 0.035, note: 'dusty road between two rounded mauve hills, a pale bullock pulls a cart loaded with cream cloth pouches; on seized the dark silhouette beside it lifts one pouch overhead and silver coins spill, bounce and glint on the road (LEGEND SAYS, TAX FOR MYSORE)', draw: (lt) => {
    taxRoad(lt, t.seized - a6);
    P.tag('LEGEND SAYS', 540, 250, lt, 0.3, { size: 60, bg: '#5A3E6B' });
    P.tag('TAX FOR MYSORE', 540, 400, lt, t.tax - a6, { size: 52, bg: '#7E3420', rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a6 + 0.3, 'pop', { gain: 0.5 }); cue(t.seized - 0.25, 'whoosh', { gain: 0.45 }); cue(t.seized, 'sparkle', { gain: 0.7 });
  for (let i = 0; i < 4; i++) cue(t.seized + 0.35 + i * 0.14, 'tock', { gain: 0.45 - i * 0.06 });
  cue(t.tax, 'pop', { gain: 0.45 });

  // A7 · the name: the small figure between the two hills
  add({ id: 'a7-name', at: a7, cam: [540, 1050], zoom: 0.04, note: 'sunset, sun disc set between two big rounded mauve hills, a red path; the small faceless silhouette with spear stands between them; dark villagers from behind in the foreground raise their arms (CHINNAMALAI)', draw: (lt) => {
    twoHills(lt, t.called - a7);
    P.tag('CHINNAMALAI', 540, 330, lt, t.chin - a7, { size: 72, bg: TURM, fg: '#1E1A16' });
    P.grain(); P.border();
  } });
  cue(a7, 'swell', { gain: 0.35, dur: 1.6 }); cue(t.chin, 'bell', { gain: 0.5 });

  // A8 · Odanilai fort holds out, the sun arcs over it again and again
  add({ id: 'a8-odanilai', at: a8, cam: [520, 1150], zoom: 0.03, note: 'low mud-brick fort with rounded bastions on red plain (no flag); a red-coat gun crew on the right fires, cream smoke balls hit the wall and bounce away; the sun arcs over the fort three times while the sky cycles day to dusk (ODANILAI FORT, HELD OUT FOR YEARS)', draw: (lt, d) => {
    odanilai(lt, d, t.held - a8);
    P.tag('ODANILAI FORT', 540, 250, lt, 0.3, { size: 60, bg: '#7E3420' });
    P.tag('HELD OUT FOR YEARS', 540, 400, lt, t.held - a8, { size: 50, bg: '#2F4A5E', rot: 0.03 });
    P.grain(); P.border();
  } });
  for (const s0 of [0.35, 1.45, 2.55]) { cue(a8 + s0, 'thud', { gain: 0.55 }); cue(a8 + s0 + 0.28, 'tock', { gain: 0.4 }); }
  cue(a8 + 0.3, 'pop', { gain: 0.45 }); cue(t.held, 'pop', { gain: 0.45 });
}
