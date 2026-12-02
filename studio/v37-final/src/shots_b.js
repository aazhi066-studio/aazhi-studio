// Part B: lines 3-5 (L(3) .. L(6)): 1922 dawn over dry Sivakasi, the two cousins (ochre + teal-green) walk out with bundles;
// misty grey-blue river city with an arched bridge + train, inset India card with the route arrow north (CALCUTTA);
// close: a match dipped and struck, one flame; back home under the huge white sun, tiled sheds slide up;
// racks of drying red-headed splints (HOT + DRY) become stacks of blank matchboxes (MATCHES); night poster fireworks;
// LITTLE JAPAN cream banner over the busy town. Calm 1.6-3.2 s shots.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const OCHRE = '#C98A3A', TEALG = '#2F7D6B', SOIL = '#2B2622', SOIL2 = '#3A332C';
const DAWNDRY = ['#F7E7C4', '#F3D6A0', '#EDC27E'];
const HOTW = ['#FBF3DD', '#F6E6BC', '#EFD39A'];
const MISTY = ['#9FB0BE', '#B5C2CC', '#C9D2D6'];
const ROOM = ['#3A2A24', '#4A342A', '#5A3E2E'];
const BLEACH = ['#EAD3A6', '#DDBE88', '#CFA66C', '#E6CC9A'];
const TILE = '#9E4A2E', TILEDK = '#76351F', WOOD = '#6B4A30', SPLINT = '#F3E6C4', HEAD = '#C2312A';

// ---------- local shapes ----------
function shake(fn, dx, dy) { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); }

// palmyra: straight thin trunk with a round fan crown
function palmyra(x, y, s = 1, lt = 0, col = '#3B2E25') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-7, -520); ctx.lineTo(7, -520); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -530); ctx.rotate(Math.sin(lt * 1.1 + x * 0.01) * 0.04);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + Math.sin(lt * 1.5 + i) * 0.03, r = 95 + (i % 3) * 14;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.13) * r, Math.sin(a - 0.13) * r * 0.85); ctx.lineTo(Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r * 0.85); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.fill();
  ctx.restore();
}
// low flat-roofed town on a ground line y (bleached sand colours)
function town(x0, x1, y, seed = 1, cols = BLEACH, dark = '#8A6A44') {
  let x = x0, i = 0;
  while (x < x1) {
    const w = 90 + rnd(seed * 13 + i) * 110, h = 70 + rnd(seed * 7 + i * 3) * 110, c = cols[i % cols.length];
    ctx.fillStyle = c; ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = P.mix(c, '#FFFFFF', 0.3); ctx.fillRect(x - 4, y - h - 10, w + 8, 12);
    ctx.fillStyle = dark; ctx.fillRect(x + w * 0.4, y - h * 0.45, w * 0.18, h * 0.45);
    if (i % 2) ctx.fillRect(x + w * 0.12, y - h * 0.75, w * 0.14, h * 0.16);
    x += w + 6; i++;
  }
}
// long low shed with a tiled roof (y = ground), optional chimney
function shed(x, y, w, h, o = {}) {
  const wall = o.wall || '#E3C48E', roof = o.roof || TILE;
  ctx.fillStyle = wall; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = P.mix(wall, '#000000', 0.25); for (let i = 0; i < w / 90 - 1; i++) ctx.fillRect(x + 40 + i * 90, y - h * 0.6, 30, h * 0.6);
  ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 24, y - h); ctx.lineTo(x + 30, y - h - h * 0.55); ctx.lineTo(x + w - 30, y - h - h * 0.55); ctx.lineTo(x + w + 24, y - h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = TILEDK; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { const yy = y - h - h * 0.55 * i / 4; ctx.beginPath(); ctx.moveTo(x - 20 + i * 12, yy); ctx.lineTo(x + w + 20 - i * 12, yy); ctx.stroke(); }
  if (o.chim) { ctx.fillStyle = o.chimCol || '#7E5A3C'; ctx.fillRect(x + w * o.chim - 16, y - h - h * 1.6, 32, h * 1.2); }
}
function smoke(x, y, lt, n = 5, col = 'rgba(246,236,210,0.55)', sc = 1) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const u = ((lt * 0.35 + i / n) % 1); ctx.beginPath(); ctx.arc(x + u * 120 * sc + Math.sin(u * 5 + i) * 10, y - u * 260 * sc, (16 + u * 40) * sc, 0, TAU); ctx.fill(); }
}
// a cousin: faceless P.person in his colour + cream dhoti + optional cloth bundle on a stick
function cousin(x, y, s, col, lt, o = {}) {
  P.person(x, y, s, { col, pose: o.pose || 'march', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const st = (o.pose || 'march') === 'march' ? Math.sin(lt * 8 + x * 0.01) : 0;
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-48, -158); ctx.lineTo(48, -158); ctx.lineTo(46 - st * 8, -40); ctx.lineTo(-46 + st * 8, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(G.cream, '#000000', 0.12); ctx.fillRect(-48, -162, 96, 12);
  if (o.bundle !== false) {
    ctx.strokeStyle = '#5A3E26'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(30, -262); ctx.lineTo(-90, -340); ctx.stroke();
    ctx.fillStyle = '#EFE0BE'; ctx.beginPath(); ctx.ellipse(-104, -318 + Math.sin(lt * 8) * 3, 46, 38, 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = P.mix('#EFE0BE', '#000000', 0.15); ctx.beginPath(); ctx.arc(-92, -354, 10, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// the single match: stick from (0,0) up to the head; flame 0..1
function match(x, y, len, rot, flame = 0, lt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = SPLINT; ctx.fillRect(-7, -len, 14, len);
  ctx.fillStyle = HEAD; ctx.beginPath(); ctx.ellipse(0, -len - 6, 12, 18, 0, 0, TAU); ctx.fill();
  if (flame > 0) {
    ctx.rotate(-rot); const f = flame, fl = 1 + Math.sin(lt * 17) * 0.06 + Math.sin(lt * 29) * 0.04;
    const hx = Math.sin(rot) * (len + 6), hy = -Math.cos(rot) * (len + 6);
    ctx.save(); ctx.globalAlpha = 0.28 * f; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(hx, hy - 40, 150 * f * fl, 0, TAU); ctx.fill(); ctx.restore();
    ctx.translate(hx, hy); ctx.scale(f * fl, f / fl);
    ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(40, 0, 30, -60, Math.sin(lt * 7) * 8, -110); ctx.bezierCurveTo(-30, -60, -40, 0, 0, 18); ctx.fill();
    ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(22, 0, 16, -36, Math.sin(lt * 7) * 5, -66); ctx.bezierCurveTo(-16, -36, -22, 0, 0, 12); ctx.fill();
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.ellipse(0, -6, 8, 16, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// rough India silhouette (lon/lat outline, no borders inside), projected into box x,y,w,h
const IND = [[68.5, 23.5], [70, 20.8], [72.8, 19], [73.5, 16], [74.8, 12.8], [76.3, 9.5], [77.5, 8.1], [78.2, 9], [79.3, 10.3], [79.9, 12.5], [80.2, 15.5], [82.3, 17], [84.5, 19], [86.5, 20.5], [87, 21.6], [88.8, 21.6], [89.5, 22.2], [91.8, 22.4], [92.5, 24], [94.5, 26], [97, 27.5], [96, 29], [94, 28.6], [91.5, 27.8], [88.8, 27.3], [88, 26.4], [85.5, 27.2], [81, 30], [79, 31], [78.5, 32.5], [77, 35], [75, 36.8], [73.8, 35], [73.6, 33], [74.4, 32], [71, 28], [70, 27], [69.5, 25]];
const prj = (lon, lat, x, y, w, h) => [x + (lon - 68) / 29 * w, y + (37 - lat) / 29 * h];
function india(x, y, w, h, col) {
  ctx.beginPath(); IND.forEach(([a, b], i) => { const [px, py] = prj(a, b, x, y, w, h); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
// plain arched bridge silhouette (deck y, from x0 to x1, arch rise)
function bridge(x0, x1, y, rise, col) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'butt';
  const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, top = (u) => y - rise * (1 - u * u);
  ctx.lineWidth = 22; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; const px = mid + u * half; i ? ctx.lineTo(px, top(u)) : ctx.moveTo(px, top(u)); } ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; const px = mid + u * half; i ? ctx.lineTo(px, top(u) + 46) : ctx.moveTo(px, top(u) + 46); } ctx.stroke();
  ctx.lineWidth = 7; for (let i = 1; i < 20; i++) { const u = i / 10 - 1; const px = mid + u * half; ctx.beginPath(); ctx.moveTo(px, top(u)); ctx.lineTo(px, y); ctx.stroke(); }
  ctx.fillRect(x0 - 80, y, x1 - x0 + 160, 22);
  for (const px of [x0, x1]) ctx.fillRect(px - 30, y - 40, 60, 260);
}
// a drying rack: frame with many cream splints with red heads; fade 0..1 for the splints
function rack(x, y, w, s, lt, splA = 1) {
  ctx.fillStyle = WOOD; ctx.fillRect(x, y, w, 14 * s); ctx.fillRect(x, y - 110 * s, w, 10 * s);
  ctx.fillRect(x + 6, y - 110 * s, 10 * s, 150 * s); ctx.fillRect(x + w - 16 * s, y - 110 * s, 10 * s, 150 * s);
  if (splA <= 0) return;
  ctx.save(); ctx.globalAlpha *= splA;
  const n = Math.floor(w / (13 * s));
  for (let i = 1; i < n - 1; i++) {
    const px = x + i * 13 * s, sh = Math.sin(lt * 2.5 + px * 0.02 + y) * 2 * s;
    ctx.fillStyle = SPLINT; ctx.fillRect(px + sh, y - 96 * s, 4.5 * s, 96 * s);
    ctx.fillStyle = HEAD; ctx.beginPath(); ctx.ellipse(px + 2.2 * s + sh, y - 98 * s, 4.6 * s, 7 * s, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// plain blank matchbox (sleeve colour + blank cream label)
function box(x, y, s, col) {
  ctx.fillStyle = G.ink; ctx.fillRect(x + 4 * s, y + 4 * s, 64 * s, 42 * s);
  ctx.fillStyle = col; ctx.fillRect(x, y, 64 * s, 42 * s);
  ctx.fillStyle = G.cream; ctx.fillRect(x + 12 * s, y + 9 * s, 40 * s, 24 * s);
}
// small hand silhouette (back of hand, fingers pointing right) at x,y
function hand(x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.roundRect(-220, -38, 200, 80, 30); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 50, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.roundRect(36, -40 + i * 21, 70 - Math.abs(i - 1.3) * 12, 19, 9); ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(10, -64, 56, 22, 10); ctx.fill();
  ctx.restore();
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('went', 3) - 0.15, b3 = Wd('how', 3) - 0.1, b4 = t4 - 0.05, b5 = Wd('factories', 4) + 0.25;
  const b6 = Wd('fireworks', 5) - 0.15, b7 = Wd('nickname', 5) - 0.15;

  // ---- s1: 1922 dawn over Sivakasi, cousins walk out of the flat-roofed town ----
  const y22 = Wd('1922', 3) - t3, yCous = Wd('cousins', 3) - t3, ySiv = Wd('sivakasi', 3) - t3;
  cue(t3 + y22, 'thud', { gain: 0.6 });
  add({ id: 'b1-1922', at: t3, cam: [540, 1000], zoom: 0.05, note: 'dawn over the dry black-soil plain, pale sun rising behind a low flat-roofed bleached town and palmyras; 1922 title; the ochre + teal-green cousins walk out with cloth bundles; SIVAKASI', draw: (lt, d) => {
    P.bg(lt, { bands: DAWNDRY, sun: [560, 900 - lt * 22, 250], sunCol: '#FFF4DA', horizon: 1150 });
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#FFF8E8'; for (let i = 0; i < 3; i++) ctx.fillRect(-300 + ((lt * 30 + i * 400) % 1400), 640 + i * 110, 520, 16); ctx.restore();
    ctx.save(); ctx.translate(-lt * 10, 0);
    palmyra(150, 1140, 0.55, lt); palmyra(250, 1150, 0.45, lt); palmyra(960, 1140, 0.6, lt);
    town(330, 900, 1150, 3);
    ctx.restore();
    ctx.fillStyle = SOIL; ctx.fillRect(-300, 1146, W + 600, H);
    ctx.fillStyle = SOIL2; for (let i = 0; i < 9; i++) ctx.fillRect(-300 + ((rnd(i) * 1500 + lt * 40 * (1 + i * 0.1)) % 1600), 1190 + i * 34, 220 + rnd(i + 3) * 200, 8);
    // cousins
    const k = clamp((lt - yCous + 0.15) / 2.2);
    if (lt > yCous - 0.15) {
      const s = lerp(0.42, 0.78, eio(k)), yy = lerp(1170, 1400, eio(k));
      cousin(lerp(700, 460, k), yy, s, OCHRE, lt, { flip: true });
      cousin(lerp(800, 610, k) + 30, yy + 14, s * 1.02, TEALG, lt + 0.3, { flip: true });
    }
    P.title('1922', 540, 400, 230 * P.pop(lt, y22, 0.45), G.cream, { shadow: G.lateriteDk, track: 10, a: P.inn(lt, y22, 0.2) });
    P.tag('SIVAKASI', 540, 610, lt, ySiv, { bg: G.lateriteDk, size: 56 });
    P.grain(); P.border();
  } });

  // ---- s2: misty river city, arched bridge + train, inset India card with the route arrow ----
  const yCal = Wd('calcutta', 3) - b2;
  cue(b2 + 0.05, 'slide', { gain: 0.5 }); cue(b2 + 0.1, 'rumble', { gain: 0.35, dur: 1.4 });
  add({ id: 'b2-calcutta', at: b2, cam: [540, 950], zoom: 0.04, note: 'misty grey-blue river city: plain arched bridge with a small train crossing, warehouse sheds + chimneys with smoke, mist bands; inset cream card: India silhouette, route arrow slides north Sivakasi -> Calcutta; CALCUTTA', draw: (lt, d) => {
    P.bg(lt, { bands: MISTY, sun: [820, 520, 120], sunCol: '#E9EEF0', horizon: 1060 });
    // far sheds + chimneys
    ctx.save(); ctx.translate(lt * 12, 0);
    for (let i = 0; i < 6; i++) { const x = -120 + i * 220; ctx.fillStyle = '#7C8C9A'; ctx.fillRect(x, 960 - (i % 2) * 40, 190, 120 + (i % 2) * 40); ctx.fillStyle = '#6E7E8C'; ctx.beginPath(); ctx.moveTo(x - 10, 960 - (i % 2) * 40); ctx.lineTo(x + 95, 900 - (i % 2) * 40); ctx.lineTo(x + 200, 960 - (i % 2) * 40); ctx.fill(); }
    for (const cx of [60, 410, 780]) { ctx.fillStyle = '#5F6F7D'; ctx.fillRect(cx, 760, 34, 260); smoke(cx + 17, 750, lt + cx, 5, 'rgba(225,232,236,0.6)', 0.9); }
    ctx.restore();
    // river
    P.sea(1080, lt, { cols: ['#8397A8', '#6F8496', '#5D7184'], amp: 6, gap: 70 });
    bridge(140, 940, 1060, 300, '#3E4D5C');
    // train across the deck
    const tx = lerp(-700, 1200, clamp(lt / (d + 0.6)));
    ctx.fillStyle = '#2A3440';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.roundRect(tx - i * 150, 990, 136, 62, 8); ctx.fill(); }
    ctx.fillRect(tx + 70, 960, 26, 40); smoke(tx + 83, 950, lt, 4, 'rgba(240,242,244,0.7)', 0.7);
    // mist bands
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#E4EAEE'; for (let i = 0; i < 4; i++) ctx.fillRect(-400 + ((lt * 40 * (1 + i * 0.3) + i * 350) % 1600), 860 + i * 90, 600, 26 + i * 6); ctx.restore();
    // inset card with India + route
    const ci = P.inn(lt, 0.05, 0.4);
    ctx.save(); ctx.translate(lerp(-420, 0, ci), 0); ctx.translate(270, 410); ctx.rotate(-0.04);
    ctx.fillStyle = G.ink; ctx.fillRect(-182, -228, 380, 470); ctx.fillStyle = G.cream; ctx.fillRect(-190, -236, 380, 470);
    const bx = -160, by = -205, bw = 320, bh = 410;
    india(bx, by, bw, bh, '#D9B98A');
    const [sx, sy] = prj(77.8, 9.45, bx, by, bw, bh), [kx, ky] = prj(88.36, 22.57, bx, by, bw, bh);
    const ap = eio(clamp((lt - 0.2) / 1.1));
    ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.arc(sx, sy, 11, 0, TAU); ctx.fill();
    P.arrow(sx, sy, kx, ky, ap, G.crimson, 9);
    if (ap >= 1) { ctx.fillStyle = '#3E4D5C'; ctx.beginPath(); ctx.arc(kx, ky, 13 + Math.sin(lt * 6) * 2, 0, TAU); ctx.fill(); }
    ctx.restore();
    P.tag('CALCUTTA', 740, 300, lt, yCal, { bg: '#3E4D5C', size: 56 });
    P.grain(); P.border();
  } });

  // ---- s3: close workbench, a match dipped and struck: one flame ----
  const strike = 1.0;
  cue(b3 + strike, 'sizzle', { gain: 0.7 }); cue(b3 + strike + 0.02, 'pop', { gain: 0.4 });
  add({ id: 'b3-strike', at: b3, cam: [540, 900], zoom: 0.05, note: 'warm dim workroom, the two cousins seen from behind in the foreground (ochre + teal shoulders) watch a brown hand dip one match in red paste and strike it on a dark strip: one flame, held', draw: (lt, d) => {
    P.bg(lt, { bands: ROOM, sun: null });
    const fl = clamp((lt - strike) / 0.25);
    const g = ctx.createRadialGradient(520, 820, 40, 520, 820, 760); g.addColorStop(0, `rgba(255,209,92,${0.08 + 0.3 * fl})`); g.addColorStop(1, 'rgba(255,209,92,0)');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    // bench
    ctx.fillStyle = P.mix('#7A5238', G.sunHot, 0.15 * fl); ctx.fillRect(-300, 940, W + 600, H); ctx.fillStyle = '#946645'; ctx.fillRect(-300, 930, W + 600, 18);
    // paste pan + strip
    ctx.fillStyle = '#3A2A20'; ctx.beginPath(); ctx.ellipse(330, 1010, 130, 40, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = HEAD; ctx.beginPath(); ctx.ellipse(330, 1005, 108, 28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#211A16'; ctx.fillRect(560, 990, 330, 36); ctx.fillStyle = '#4B3B2E'; ctx.fillRect(560, 990, 330, 6);
    // match path: dip (0..0.45), to strip (0.45..0.8), strike sweep (0..strike), raise + hold. Head points down-left, the hand holds it from the right.
    const A0 = -(Math.PI / 2 + 0.75), A1 = -(Math.PI / 2 + 0.25);
    let mx, my, rot = A0;
    if (lt < 0.45) { const k = eio(lt / 0.45); mx = 330; my = lerp(780, 990, Math.sin(k * Math.PI) * 0.7 + k * 0.3); }
    else if (lt < 0.8) { const k = eio((lt - 0.45) / 0.35); mx = lerp(330, 600, k); my = lerp(920, 995, k); }
    else if (lt < strike) { const k = eio((lt - 0.8) / (strike - 0.8)); mx = lerp(600, 860, k); my = 995; }
    else { const k = eo(clamp((lt - strike) / 0.6)); mx = lerp(860, 470, k); my = lerp(995, 760, k) + Math.sin(lt * 1.5) * 6; rot = lerp(A0, A1, k); }
    const len = 300, bx = mx - Math.sin(rot) * len, byy = my + Math.cos(rot) * len; // base of stick (right of the head)
    match(bx, byy, len, rot, fl * 1.5, lt);
    hand(bx + 30, byy, 1.0, rot + 1.5 * Math.PI, '#8A5A3C');
    if (lt > strike) P.burst(mx, my, lt, strike, { col: G.sunHot, r: 200, n: 10 });
    // cousins from behind (foreground)
    for (const [x, col, ph] of [[170, OCHRE, 0], [910, TEALG, 1]]) {
      const bob = Math.sin(lt * 1.2 + ph) * 6, lean = Math.sin(lt * 0.8 + ph) * 0.02;
      ctx.save(); ctx.translate(x, 1640 + bob); ctx.rotate(lean);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 120, 270, 290, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-190, -60); ctx.quadraticCurveTo(0, -20, 150, 160); ctx.lineTo(90, 220); ctx.quadraticCurveTo(-40, 20, -230, 30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2A1E18'; ctx.beginPath(); ctx.arc(0, -200, 120, 0, TAU); ctx.fill();
      ctx.restore();
    }
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ---- s4: back home under the huge white sun; tiled sheds slide up behind ----
  const yFac = Wd('factories', 4) - b4;
  cue(b4 + yFac, 'slide', { gain: 0.55 });
  add({ id: 'b4-home', at: b4, cam: [540, 1000], zoom: 0.04, note: 'bleached sky, huge white shimmering sun, black-soil plain + palmyras; the two cousins walk back home with bundles; long low tiled sheds slide up behind them on "factories"', draw: (lt, d) => {
    P.bg(lt, { bands: HOTW, sun: [540, 600, 300 + Math.sin(lt * 3) * 6], sunCol: '#FFFDF4', horizon: 1180 });
    ctx.save(); ctx.translate(lt * 18, 0); palmyra(90, 1180, 0.7, lt); palmyra(1000, 1180, 0.62, lt); palmyra(880, 1180, 0.45, lt); ctx.restore();
    const up = (1 - eob(clamp((lt - yFac) / 0.6))) * 420;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, 1480); ctx.clip(); ctx.translate(0, up);
    shed(160, 1180, 360, 120, { chim: 0.8 }); shed(560, 1180, 420, 140, { wall: '#EAD0A0', chim: 0.25 });
    ctx.restore();
    ctx.fillStyle = SOIL; ctx.fillRect(-300, 1176, W + 600, H);
    ctx.fillStyle = SOIL2; for (let i = 0; i < 7; i++) ctx.fillRect(-300 + ((rnd(i + 20) * 1500 - lt * 60) % 1600 + 1600) % 1600, 1220 + i * 36, 260, 8);
    // heat shimmer lines
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = 1110 + i * 22 + Math.sin(x * 0.03 + lt * 4 + i) * 5; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
    const wx = lt * 70;
    cousin(250 + wx, 1400, 0.72, OCHRE, lt);
    cousin(420 + wx, 1390, 0.7, TEALG, lt + 0.3);
    P.grain(); P.border();
  } });

  // ---- s5: racks of drying splints (HOT + DRY) become stacks of blank matchboxes (MATCHES) ----
  const yHot = Wd('hot', 4) - b5, yMorph = t5 - b5, yMat = Wd('matches', 5) - b5;
  cue(b5 + yHot, 'tock', { gain: 0.35 }); cue(b5 + yMat, 'plop', { gain: 0.55 });
  add({ id: 'b5-racks', at: b5, cam: [540, 950], zoom: 0.05, note: 'yard in front of long tiled sheds: three receding rows of racks with thousands of cream splints with red heads drying, heat shimmer, slow pan; HOT + DRY; at line 5 the splints give way to stacks of blank matchboxes popping onto the racks; MATCHES title', draw: (lt, d) => {
    P.bg(lt, { bands: HOTW, sun: [860, 320, 170], sunCol: '#FFFDF4', horizon: 760 });
    shed(-60, 760, 520, 110, { chim: 0.7 }); shed(520, 760, 600, 120, { wall: '#EAD0A0' });
    ctx.fillStyle = '#D9B98A'; ctx.fillRect(-300, 756, W + 600, H);
    ctx.fillStyle = '#CDA977'; for (let i = 0; i < 8; i++) ctx.fillRect(-300, 800 + i * 80 + i * i * 4, W + 600, 5);
    const mk = clamp((lt - yMorph + 0.1) / 0.5);
    const rows = [[900, 0.85, 3], [1130, 1.25, 2], [1440, 1.8, 1]];
    const pan = -lt * 22;
    rows.forEach(([y, s, ri]) => {
      ctx.save(); ctx.translate(pan * s, Math.sin(lt * 3 + ri) * 2);
      const w = 820 * s, gap = 60 * s;
      for (let j = -1; j < 3; j++) {
        const x = 40 + j * (w + gap) + (ri % 2) * 200 * s;
        rack(x, y, w, s, lt, 1 - mk);
        // boxes pop onto the rack frame after the morph
        if (mk > 0) {
          const n = Math.floor(w / (72 * s));
          for (let b = 0; b < n; b++) for (let h = 0; h < 2; h++) {
            const k = P.pop(lt, yMorph + 0.05 + (b * 0.04 + h * 0.12 + ri * 0.05));
            if (k <= 0) continue;
            ctx.save(); const bxp = x + 8 * s + b * 72 * s, byp = y - (h + 1) * 48 * s;
            ctx.translate(bxp + 32 * s, byp + 21 * s); ctx.scale(k, k); box(-32 * s, -21 * s, s, [HEAD, OCHRE, TEALG, G.navy][(b + h + ri) % 4]); ctx.restore();
          }
        }
      }
      ctx.restore();
    });
    // shimmer
    ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = 720 + i * 26 + Math.sin(x * 0.025 + lt * 4 + i) * 6; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - mk; P.tag('HOT + DRY', 540, 380, lt, yHot, { bg: G.lateriteDk, size: 60 }); ctx.restore();
    P.title('MATCHES', 540, 360, 150 * P.pop(lt, yMat, 0.4), G.cream, { shadow: HEAD, track: 8, a: P.inn(lt, yMat, 0.15) });
    P.grain(); P.border();
  } });

  // ---- s6: night, flat poster fireworks bloom over the town ----
  const yFw = Wd('fireworks', 5) - b6;
  cue(b6 + yFw, 'pop', { gain: 0.6 }); cue(b6 + yFw + 0.15, 'sparkle', { gain: 0.5 });
  const FW = [[540, 520, 0.05, G.gold, 240], [270, 700, 0.45, HEAD, 180], [810, 660, 0.75, '#5FB3A3', 200], [420, 360, 1.15, G.orange, 170], [700, 420, 1.45, G.cream, 190]];
  add({ id: 'b6-fireworks', at: b6, cam: [540, 800], zoom: 0.05, note: 'night poster: dark flat-roof town + shed chimneys silhouette, flat star-petal fireworks bloom one after another (gold, red, teal, orange, cream) with rising trails; FIREWORKS', draw: (lt, d) => {
    P.night(lt);
    FW.forEach(([x, y, t0, col, r], i) => {
      // rising trail
      const tr = clamp((lt - t0 + 0.35) / 0.35);
      if (tr > 0 && tr < 1) { ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x, lerp(1150, y, eo(tr)), 6, 0, TAU); ctx.fill(); ctx.fillRect(x - 2, lerp(1150, y, eo(tr)), 4, 80); }
      const k = clamp((lt - t0) / 1.4); if (lt < t0 || k >= 1) return;
      const rr = r * eo(clamp(k * 1.6)), a = 1 - k * k;
      ctx.save(); ctx.globalAlpha = a;
      ctx.globalAlpha = a * 0.18; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rr * 1.1, 0, TAU); ctx.fill(); ctx.globalAlpha = a;
      for (let j = 0; j < 18; j++) {
        const an = (j / 18) * TAU + i, px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr + k * k * 40;
        ctx.save(); ctx.translate(px, py); ctx.rotate(an); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-rr * 0.18, 0, rr * 0.2, 7, 0, 0, TAU); ctx.fill(); ctx.restore();
        if (j % 2) { ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x + Math.cos(an) * rr * 0.6, y + Math.sin(an) * rr * 0.6 + k * k * 30, 5, 0, TAU); ctx.fill(); }
      }
      ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x, y, 14 * (1 - k), 0, TAU); ctx.fill();
      ctx.restore();
    });
    // town silhouette
    ctx.save(); ctx.translate(-lt * 8, 0);
    town(-80, 1200, 1160, 9, ['#1B2236', '#20283E', '#1A2033'], '#E9B25A');
    ctx.fillStyle = '#151B2C'; ctx.fillRect(120, 960, 30, 200); ctx.fillRect(820, 990, 30, 170);
    ctx.restore();
    ctx.fillStyle = '#10151F'; ctx.fillRect(-300, 1156, W + 600, H);
    P.tag('FIREWORKS', 540, 1320, lt, yFw + 0.1, { bg: HEAD, size: 60 });
    P.grain(); P.border();
  } });

  // ---- s7: LITTLE JAPAN banner over the busy town ----
  const yLit = Wd('little', 5) - b7;
  cue(b7 + yLit - 0.2, 'whoosh', { gain: 0.6 });
  add({ id: 'b7-littlejapan', at: b7, cam: [540, 900], zoom: 0.05, note: 'hot day over the busy town: rows of tiled sheds with smoking chimneys, flat roofs, tiny figures and carts moving; a cream banner slides in with LITTLE JAPAN (no symbols)', draw: (lt, d) => {
    P.bg(lt, { bands: HOTW, sun: [200, 330, 150], sunCol: '#FFFDF4', horizon: 900 });
    smoke(330, 830, lt, 6, 'rgba(255,250,236,0.7)', 1.2); smoke(740, 860, lt + 0.5, 6, 'rgba(255,250,236,0.7)', 1.2);
    shed(-40, 1000, 420, 100, { chim: 0.85 }); shed(420, 1000, 300, 90, { wall: '#EAD0A0' }); shed(760, 1000, 380, 110, { chim: 0.15 });
    ctx.fillStyle = '#D9B98A'; ctx.fillRect(-300, 996, W + 600, H);
    town(-60, 1200, 1170, 5);
    ctx.fillStyle = '#C9A877'; ctx.fillRect(-300, 1166, W + 600, H);
    // tiny figures + hand carts moving along the road
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 ? 1 : -1, x = ((rnd(i + 40) * 1400 + dir * lt * (50 + i * 8)) % 1400 + 1400) % 1400 - 160;
      if (i % 3 === 2) { ctx.fillStyle = WOOD; ctx.fillRect(x, 1290, 110, 34); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(x + 25, 1330, 14, 0, TAU); ctx.arc(x + 85, 1330, 14, 0, TAU); ctx.fill(); box(x + 12, 1262, 0.5, HEAD); box(x + 50, 1262, 0.5, OCHRE); }
      else P.person(x, 1340, 0.34, { col: ['#5A4030', '#7E5A3C', '#3D4A5C'][i % 3], pose: 'march', t: lt + i, flip: dir < 0 });
    }
    // banner
    const k = eob(clamp((lt - yLit + 0.2) / 0.55));
    if (k > 0) {
      ctx.save(); ctx.translate(lerp(-1100, 0, k), Math.sin(lt * 1.4) * 4); ctx.rotate(-0.035);
      ctx.fillStyle = G.ink; ctx.fillRect(90 + 12, 470 + 14, 900, 250);
      ctx.fillStyle = G.cream; ctx.fillRect(90, 470, 900, 250);
      ctx.strokeStyle = HEAD; ctx.lineWidth = 6; ctx.strokeRect(112, 492, 856, 206);
      P.title('LITTLE JAPAN', 540, 598, 118, HEAD, { shadow: G.ink, track: 6 });
      ctx.restore();
    }
    P.grain(); P.border();
  } });
}
