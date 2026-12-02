// Part B: lines 3-5 (L(3) .. L(6)): the Ramnad gate by day, the small gold boy with a too-big crown band (RAMNAD, BOY KING);
// 1772 over a dust-red sky; olive Nawab rows + brick-red Company rows slide in on the plain; the gate battered open and the
// boy led away between two red coats (CAPTIVE); from inside the gatehouse the doors swing open to blazing light (FREED 1781);
// split-sky poster: gold figure vs a row of red coats across a crack of light (CLASH). Calm 1.7-4.9 s shots.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const GOLD = '#D9A23A', CROWN = '#F4CB4E', RED = '#A8442E', NAVY = '#22355E', OLIVE = '#6B7A36', OLIVE2 = '#8C9A52', OLIVEDK = '#4E5A26';
const STONE = '#E3D0A4', STONE2 = '#CDB383', STONEDK = '#9E7F52', TEAK = '#5B3A22', TEAKDK = '#3F2716', IRON = '#2A2420';
const SANDP = '#E6CF9C', SANDP2 = '#D4B67C', SEAL = '#3F9A97';
const HOT = ['#FBF5E2', '#F7E9C4', '#F1DBA6'];
const DUSTRED = ['#EDB48A', '#DE8A5E', '#C4613F', '#A9472F'];
const BLAZE = ['#FFFBEE', '#FDF1CC', '#F9E2A2'];
const SPLITR = ['#C98068', '#A8442E', '#7C2E20'];

// ---------- local shapes ----------
// palmyra: straight trunk, round spiky fan crown, gentle sway
function palmyra(x, y, s = 1, lt = 0, col = '#4A3A28') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-4, -260, -8, -500); ctx.lineTo(8, -500); ctx.quadraticCurveTo(4, -260, 13, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -510); ctx.rotate(Math.sin(lt * 0.9 + x * 0.013) * 0.05);
  for (let i = 0; i < 18; i++) {
    const a = Math.PI * (0.95 + (i / 17) * 1.1) + Math.sin(lt * 1.3 + i) * 0.03, r = 100 + (i % 3) * 16;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.1) * r, Math.sin(a - 0.1) * r * 0.9 + 20); ctx.lineTo(Math.cos(a + 0.1) * r, Math.sin(a + 0.1) * r * 0.9 + 20); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 4, 36, 0, TAU); ctx.fill();
  ctx.restore();
}
// a door leaf in pseudo-perspective: hinge at xh, dir +1 opens to the right, k 0..1 open (swinging away from camera)
function door(xh, dir, top, bot, ww, k) {
  const a = k * 1.32, c = Math.cos(a), e = Math.sin(a) * ww * 0.14;
  const Q = (u, v) => [xh + dir * u * ww * c, lerp(top + u * e, bot - u * e, v)];
  const poly = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  poly([Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], P.mix(TEAK, TEAKDK, k * 0.6));
  ctx.strokeStyle = TEAKDK; ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) { const [x0, y0] = Q(i / 4, 0), [x1, y1] = Q(i / 4, 1); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  for (const v of [0.18, 0.5, 0.82]) {
    poly([Q(0, v - 0.025), Q(1, v - 0.025), Q(1, v + 0.025), Q(0, v + 0.025)], IRON);
  }
  const sr = ww * 0.045 * (0.55 + 0.45 * c);
  for (const v of [0.08, 0.34, 0.66, 0.93]) for (let i = 0; i < 4; i++) {
    const [x, y] = Q(0.14 + i * 0.24, v); ctx.fillStyle = IRON; ctx.beginPath(); ctx.arc(x, y, sr, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(246,236,210,0.35)'; ctx.beginPath(); ctx.arc(x - sr * 0.3, y - sr * 0.3, sr * 0.35, 0, TAU); ctx.fill();
  }
}
// doorway path (round arch) in local coords: width w, height h (ground at 0)
function archPath(w, h) { const r = w / 2; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r, -h + r); ctx.arc(0, -h + r, r, Math.PI, 0); ctx.lineTo(r, 0); ctx.closePath(); }
// the gate: doorway with behind() painted inside, two teak doors open k, stone arch frame
function gate(w, h, k, behind, frame = STONEDK) {
  ctx.save(); archPath(w, h); ctx.clip();
  if (behind) behind(); else { ctx.fillStyle = '#21170F'; ctx.fillRect(-w, -h - 10, w * 2, h + 20); }
  door(-w / 2, 1, -h, 0, w / 2, k); door(w / 2, -1, -h, 0, w / 2, k);
  if (k < 0.05) { ctx.fillStyle = TEAKDK; ctx.fillRect(-3, -h, 6, h); }
  ctx.restore();
  archPath(w + 34, h + 17); ctx.lineWidth = 26; ctx.strokeStyle = frame; ctx.stroke();
}
function crenel(x0, x1, top, col, bw = 34, gap = 22, bh = 30) { ctx.fillStyle = col; for (let x = x0; x < x1 - bw * 0.5; x += bw + gap) ctx.fillRect(x, top - bh, Math.min(bw, x1 - x), bh + 1); }
function block(x0, x1, top, bot, col, shade) {
  ctx.fillStyle = col; ctx.fillRect(x0, top, x1 - x0, bot - top); crenel(x0, x1, top, col);
  ctx.fillStyle = shade; ctx.fillRect(x1 - (x1 - x0) * 0.16, top, (x1 - x0) * 0.16, bot - top);
  ctx.fillStyle = 'rgba(120,90,50,0.18)'; for (let y = top + 46; y < bot - 10; y += 46) ctx.fillRect(x0, y, x1 - x0, 4);
}
// low sun-bleached Ramnad fort in local coords (ground y = 0), gate open k; o.mono = flat silhouette colour
function ramnad(cx, gy, sc, k, lt, o = {}) {
  ctx.save(); ctx.translate(cx, gy); ctx.scale(sc, sc);
  const m = o.mono, c1 = m || STONE, c2 = m || STONE2;
  block(-760, 760, -380, 0, c1, c2);
  for (const bx of [-640, 640]) block(bx - 85, bx + 85, -470, 0, c1, c2);
  for (const bx of [-235, 235]) block(bx - 95, bx + 95, -540, 0, c1, c2);
  if (!m) { ctx.fillStyle = 'rgba(110,80,40,0.25)'; ctx.fillRect(-760, -18, 1520, 18); }
  if (m) { ctx.save(); archPath(260, 340); ctx.fillStyle = o.monoGate || P.mix(m, '#000000', 0.35); ctx.fill(); ctx.restore(); }
  else gate(260, 340, k, o.behind);
  ctx.restore();
}
// faceless people
function king(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: GOLD, hat: 'turban', hatCol: G.cream, pose: o.pose || 'stand', t: lt, flip: o.flip });
  if (o.crown === false) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = G.ink; ctx.fillRect(-27, -375, 58, 14); ctx.fillStyle = CROWN; ctx.fillRect(-29, -378, 58, 13);
  ctx.restore();
}
function coat(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: RED, pose: o.pose || 'march', t: lt, gun: o.gun !== false, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = G.cream; ctx.lineWidth = 9; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-32, -266); ctx.lineTo(38, -158); ctx.moveTo(32, -266); ctx.lineTo(-38, -158); ctx.stroke();
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.roundRect(-34, -380, 68, 40, 10); ctx.fill(); ctx.fillRect(-42, -346, 84, 9);
  ctx.restore();
}
function olive(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: OLIVE, pose: 'march', t: lt, spear: true, flip: o.flip, hat: 'turban', hatCol: OLIVEDK });
  const step = Math.sin(lt * 8 + x * 0.01), ax = 52 - step * 20, ay = -160;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const fl = Math.sin(lt * 5 + x * 0.05) * 10;
  ctx.fillStyle = OLIVE2; ctx.beginPath(); ctx.moveTo(ax + 6, ay - 176); ctx.lineTo(ax + 104, ay - 150 + fl); ctx.lineTo(ax + 6, ay - 118); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function shadow(x, y, rx, a = 0.22) { ctx.fillStyle = `rgba(60,40,20,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.16, 0, 0, TAU); ctx.fill(); }
function dust(lt, y0, y1, col = 'rgba(246,236,210,0.35)', n = 7, sp = 30) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const w = 260 + rnd(i + 4) * 380, x = ((rnd(i) * 1600 + lt * sp * (0.7 + rnd(i + 9))) % 1700) - 400; ctx.fillRect(x, y0 + (y1 - y0) * rnd(i + 2), w, 10 + rnd(i + 7) * 16); }
  ctx.restore();
}
function plain(y, lt, c1 = SANDP, c2 = SANDP2, drift = 0) {
  ctx.fillStyle = c1; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.fillStyle = c2; for (let i = 0; i < 10; i++) ctx.fillRect(-300 + (((rnd(i + 30) * 1600 + lt * drift) % 1700) + 1700) % 1700, y + 30 + i * 42 + rnd(i) * 20, 180 + rnd(i + 1) * 240, 7);
}
function puff(x, y, lt, t0, sc = 1, col = 'rgba(236,214,170,0.8)') {
  const k = clamp((lt - t0) / 1.4); if (lt < t0 || k >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = col;
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI, r = (60 + 260 * eo(k)) * sc; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 0.45, (40 + 70 * k) * sc, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = t4, b3 = Wd('nawab', 4) - 0.15, b4 = Wd('took', 4) - 0.1, b5 = t5, b6 = Wd('clashed', 5) - 0.15;

  // ---- s1: the Ramnad gate by day, the small gold boy, a too-big crown band lowered onto him ----
  const yKing = Wd('king', 3) - t3, yRam = Wd('ramnad', 3) - t3, ySmall = Wd('small', 3) - t3;
  cue(t3 + yKing, 'bell', { gain: 0.45 });
  add({ id: 'b1-boyking', at: t3, cam: [540, 1150], zoom: 0.05, note: 'hot pale sky, thin teal sea line, palmyras; the low sun-bleached Ramnad fort with square bastions and the heavy teak gate (shut) fills the frame; the small gold boy (scale ~0.55) stands before it; a too-big plain crown band slowly lowers and lands tilted on him on "king"; RAMNAD, BOY KING', draw: (lt, d) => {
    P.bg(lt, { bands: HOT, sun: [830, 330, 150], sunCol: '#FFF9EA', horizon: 1000 });
    ctx.fillStyle = SEAL; ctx.fillRect(-300, 978, W + 600, 24); ctx.fillStyle = 'rgba(234,242,228,0.6)'; for (let i = 0; i < 6; i++) ctx.fillRect(((i * 230 + lt * 25) % 1400) - 200, 986, 90, 4);
    ctx.save(); ctx.translate(-lt * 6, 0);
    palmyra(70, 1000, 0.85, lt); palmyra(190, 1000, 0.6, lt); palmyra(890, 1000, 0.62, lt); palmyra(1010, 1000, 0.9, lt);
    ctx.restore();
    plain(1000, lt, SANDP, SANDP2, 10);
    ramnad(540, 1260, 1.25, 0, lt);
    plain(1258, lt, '#E9D4A2', SANDP2, -14);
    shadow(540, 1392, 70);
    king(540, 1390, 0.6, lt, { crown: false });
    // the oversized crown band: descends, lands on "king", slips tilted
    const hx = 540, hy = 1390 - 352 * 0.6, kd = eio(clamp((lt - 0.25) / (yKing - 0.25)));
    const land = clamp((lt - yKing) / 0.5), tilt = 0.2 * eob(land), slip = 10 * eob(land);
    ctx.save(); ctx.translate(hx + slip * 0.6, lerp(140, hy, kd) + slip); ctx.rotate(tilt + (1 - kd) * Math.sin(lt * 2) * 0.05);
    ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-58, -18, 122, 44, 6); ctx.fill();
    ctx.fillStyle = CROWN; ctx.beginPath(); ctx.moveTo(-62, 22); ctx.lineTo(-62, -14); for (let i = 0; i <= 6; i++) ctx.lineTo(-62 + i * 20.6, i % 2 ? -14 : -34); ctx.lineTo(62, 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,230,0.5)'; ctx.fillRect(-56, -6, 112, 6);
    ctx.restore();
    if (lt > yKing) { ctx.save(); ctx.globalAlpha = 0.5 * (1 - land); ctx.strokeStyle = G.cream; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hx, hy, 60 + 90 * land, 0, TAU); ctx.stroke(); ctx.restore(); }
    dust(lt, 1270, 1420, 'rgba(250,240,214,0.35)', 6, 26);
    P.tag('RAMNAD', 540, 250, lt, yRam, { bg: G.lateriteDk, size: 64 });
    P.tag('BOY KING', 540, 430, lt, ySmall, { bg: GOLD, fg: G.ink, size: 64, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- s2: 1772 over a dust-red sky, the fort a low silhouette ----
  const y72 = Wd('1772', 4) - b2;
  cue(b2 + y72, 'thud', { gain: 0.6 });
  add({ id: 'b2-1772', at: b2, cam: [540, 900], zoom: 0.04, note: 'dust-red banded sky, dull low sun, the Ramnad fort a dark low silhouette on the flat plain, dust bands drifting across; big 1772 title', draw: (lt, d) => {
    P.bg(lt, { bands: DUSTRED, sun: [540, 860 + lt * 14, 210], sunCol: '#F6CFA0', horizon: 1180 });
    dust(lt, 600, 1100, 'rgba(250,215,170,0.25)', 8, 60);
    ramnad(540, 1185, 0.42, 0, lt, { mono: '#6E3424', monoGate: '#3E1C14' });
    palmyra(120, 1185, 0.55, lt, '#5A2A1E'); palmyra(960, 1185, 0.6, lt, '#5A2A1E');
    plain(1180, lt, '#B8694A', '#A25A3E', 30);
    dust(lt, 1150, 1400, 'rgba(240,190,150,0.35)', 7, 90);
    const k = P.pop(lt, y72, 0.5);
    if (k > 0) P.title('1772', 540, 470, 260 * k, G.cream, { shadow: '#5A2418', track: 12, a: P.inn(lt, y72, 0.2) });
    P.grain(); P.border();
  } });

  // ---- s3: olive Nawab rows slide in from the left, brick-red Company rows from the right ----
  const yNaw = Wd('nawab', 4) - b3, yCo = Wd('company', 4) - b3;
  cue(b3 + 0.1, 'drum', { gain: 0.6, dur: 1.6 });
  add({ id: 'b3-armies', at: b3, cam: [540, 1050], zoom: 0.04, note: 'dusty plain under the red sky, the small Ramnad fort in the middle distance; olive-green Nawab troops with plain olive pennants slide in from the left and brick-red Company coats with cream cross-belts, navy caps and muskets from the right, two parallax rows each; NAWAB OF ARCOT, EAST INDIA COMPANY', draw: (lt, d) => {
    P.bg(lt, { bands: DUSTRED, sun: [540, 760, 170], sunCol: '#F6CFA0', horizon: 1060 });
    dust(lt, 650, 1000, 'rgba(250,215,170,0.22)', 6, 50);
    ramnad(540, 1065, 0.34, 0, lt);
    plain(1060, lt, '#C98A5E', '#B57750', 20);
    const sl = (t0, dist) => (1 - eob(clamp((lt - t0) / 0.75))) * dist;
    // back rows
    const bo = -sl(0.0, 700) + lt * 10, br = sl(yCo - 0.35, 700) - lt * 10;
    for (let i = 0; i < 4; i++) olive(40 + i * 95 + bo, 1150, 0.42, lt + i * 0.2);
    for (let i = 0; i < 4; i++) coat(760 + i * 95 + br, 1160, 0.42, lt + i * 0.2, { flip: true });
    // front rows (parallax: further travel)
    const fo = -sl(0.12, 900) + lt * 16, fr = sl(yCo - 0.2, 900) - lt * 16;
    for (let i = 0; i < 3; i++) { shadow(60 + i * 140 + fo, 1352, 50, 0.18); olive(60 + i * 140 + fo, 1350, 0.62, lt + i * 0.3); }
    for (let i = 0; i < 3; i++) { shadow(740 + i * 140 + fr, 1362, 50, 0.18); coat(740 + i * 140 + fr, 1360, 0.62, lt + i * 0.3, { flip: true }); }
    dust(lt, 1250, 1430, 'rgba(240,200,160,0.35)', 6, 80);
    P.tag('NAWAB OF ARCOT', 400, 300, lt, yNaw, { bg: OLIVEDK, size: 54 });
    P.tag('EAST INDIA COMPANY', 600, 470, lt, yCo, { bg: RED, size: 50, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- s4: the gate battered open; the small gold boy led away between two red coats ----
  const hit = 0.3, yBoy = Wd('boy', 4) - b4;
  cue(b4 + hit, 'slam', { gain: 0.8 });
  add({ id: 'b4-captive', at: b4, cam: [540, 1100], zoom: 0.05, note: 'the Ramnad fort front under the dust-red sky; olive + red troops (small, seen from afar) flank the gate; the teak doors burst open (orange star burst, dust, shake); then the small gold boy is led out and across the plain toward camera-right between two brick-red coats; CAPTIVE', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, hit, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: DUSTRED, sun: [860, 420, 130], sunCol: '#F6CFA0', horizon: 1000 });
    palmyra(80, 1000, 0.7, lt, '#6A3424'); palmyra(1000, 1000, 0.75, lt, '#6A3424');
    plain(1000, lt, '#C98A5E', '#B57750', 0);
    const ok = eob(clamp((lt - hit) / 0.35));
    ramnad(540, 1090, 0.82, ok, lt);
    plain(1088, lt, '#CF9466', '#B57750', 12);
    // flanking troops by the walls
    for (let i = 0; i < 4; i++) olive(150 + i * 70 + Math.sin(lt + i) * 3, 1140, 0.36, lt * 0.3 + i);
    for (let i = 0; i < 4; i++) coat(720 + i * 70, 1145, 0.36, lt * 0.3 + i, { flip: true });
    P.burst(540, 1000, lt, hit, { col: G.orange, r: 330, n: 14 });
    P.burst(540, 1000, lt, hit + 0.05, { col: G.sunHot, r: 180, n: 10 });
    puff(540, 1090, lt, hit, 1.1);
    // the captive group walks out of the gate and across the plain
    const t0 = yBoy - 0.6, k = clamp((lt - t0) / (d - t0 + 0.1));
    if (lt > t0) {
      const g = lerp(1.1, 2.1, eo(k)), gx = lerp(540, 760, eo(k)), gy = lerp(1100, 1380, eo(k));
      const a = clamp((lt - t0) / 0.25);
      ctx.save(); ctx.globalAlpha = a;
      shadow(gx, gy + 2, 120 * g * 0.6, 0.2);
      coat(gx - 70 * g, gy - 4, 0.4 * g, lt, { flip: true });
      king(gx, gy, 0.24 * g, lt, { pose: 'march', crown: true, flip: true });
      coat(gx + 70 * g, gy + 4, 0.4 * g, lt + 0.4, { flip: true });
      ctx.restore();
    }
    dust(lt, 1200, 1430, 'rgba(240,200,160,0.35)', 6, 60);
    ctx.restore();
    P.flash(0.5 * (1 - clamp((lt - hit) / 0.18)) * (lt > hit ? 1 : 0));
    P.tag('CAPTIVE', 540, 330, lt, yBoy, { bg: RED, size: 66 });
    P.grain(); P.border();
  } });

  // ---- s5: inside the gatehouse, the doors swing OPEN to blazing light, the gold man walks out ----
  const y81 = Wd('1781', 5) - b5;
  cue(b5 + 0.1, 'swell', { gain: 0.7, dur: 2 });
  add({ id: 'b5-freed', at: b5, cam: [540, 1000], zoom: 0.04, note: 'from inside the dim gatehouse: the teak gate swings open outward to a blazing pale-gold day (sun disc, palmyras, plain), a trapezoid of light pours across the floor; the gold figure (full size) walks from the foreground out into the sun; FREED, 1781', draw: (lt, d) => {
    const ok = eio(clamp((lt - 0.1) / 1.3));
    P.bg(lt, { bands: ['#4A3324', '#553A28', '#5E412C'], sun: null, horizon: 1200 });
    // inner wall courses
    ctx.fillStyle = 'rgba(30,18,10,0.25)'; for (let y = 140; y < 1200; y += 70) ctx.fillRect(-300, y, W + 600, 5);
    for (let r = 0; r < 16; r++) for (let i = 0; i < 6; i++) { ctx.fillRect(((r % 2) * 90 + i * 180) - 40, 140 + r * 70, 5, 70); }
    // floor
    ctx.fillStyle = '#3A281B'; ctx.fillRect(-300, 1200, W + 600, H);
    // doorway with the bright day beyond
    ctx.save(); ctx.translate(540, 1200);
    gate(460, 660, ok, () => {
      ctx.save(); ctx.translate(-540, -1200);
      P.bg(lt, { bands: BLAZE, sun: [540, 760, 120], sunCol: '#FFFFFF', horizon: 1100 });
      palmyra(380, 1100, 0.4, lt, '#C9A86A'); palmyra(700, 1100, 0.34, lt, '#C9A86A');
      ctx.fillStyle = '#F2DFAE'; ctx.fillRect(0, 1095, W, 200);
      ctx.restore();
    }, '#2E1F14');
    ctx.restore();
    // light pouring in
    if (ok > 0) {
      ctx.save(); ctx.globalAlpha = 0.55 * ok; ctx.fillStyle = '#FBEBC0';
      ctx.beginPath(); ctx.moveTo(540 - 230 * ok, 1200); ctx.lineTo(540 + 230 * ok, 1200); ctx.lineTo(540 + 620 * ok, 1700); ctx.lineTo(540 - 620 * ok, 1700); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.16 * ok; ctx.beginPath(); ctx.moveTo(540 - 230, 540); ctx.lineTo(540 + 230, 540); ctx.lineTo(540 + 760, 1700); ctx.lineTo(540 - 760, 1700); ctx.closePath(); ctx.fill();
      ctx.restore();
      dust(lt, 600, 1400, `rgba(255,246,220,${0.3 * ok})`, 8, 20);
    }
    // the man walks out (seen from behind)
    const wk = eio(clamp((lt - 0.5) / (d - 0.3)));
    const s = lerp(1.05, 0.62, wk), y = lerp(1440, 1215, wk);
    shadow(540, y + 6, 90 * s, 0.3 * ok);
    king(540, y, s, lt, { pose: lt > 0.5 ? 'march' : 'stand' });
    P.tag('FREED', 540, 190, lt, 0.2, { bg: GOLD, fg: G.ink, size: 70 });
    const k = P.pop(lt, y81, 0.45); if (k > 0) P.title('1781', 540, 375, 170 * k, G.cream, { shadow: G.ink, track: 10, a: P.inn(lt, y81, 0.2) });
    P.grain(); P.border();
  } });

  // ---- s6: split-sky poster: gold figure vs a row of red coats across a crack of light ----
  const yCl = Wd('clashed', 5) - b6;
  cue(b6 + yCl, 'thud', { gain: 0.75 });
  add({ id: 'b6-clash', at: b6, cam: [540, 1000], zoom: 0.04, note: 'split-sky poster: warm gold sky + sand on the left with the gold figure on a low rise pointing across; brick-red dusk sky on the right with a staggered row of red coats with muskets; a jagged crack of cream light splits the frame between them and flares on "clashed"; CLASH', draw: (lt, d) => {
    const split = (side, fn) => { ctx.save(); ctx.beginPath(); if (side < 0) ctx.rect(-300, -300, 840 + 300, H + 600); else ctx.rect(540, -300, W, H + 600); ctx.clip(); fn(); ctx.restore(); };
    split(-1, () => { P.bg(lt, { bands: ['#FBF0D2', '#F6E0AA', '#F0CF8A'], sun: [260, 560, 150], sunCol: '#FFF4CF', horizon: 1180 }); P.hills(1250, '#D9B06A', 2, 70); plain(1250, lt, '#E8C98A', '#D2AE6C', 8); });
    split(1, () => { P.bg(lt, { bands: SPLITR, sun: null, horizon: 1180 }); P.hills(1250, '#6A281C', 5, 50); plain(1250, lt, '#8A3A28', '#742F20', -8); });
    // crack of light
    const fl = 1 + 0.6 * Math.max(0, 1 - Math.abs(lt - yCl) / 0.4) + Math.sin(lt * 9) * 0.06;
    const pts = []; for (let i = 0; i <= 14; i++) pts.push([540 + (rnd(i + 11) - 0.5) * 70, 80 + i * 100]);
    for (const [wd, col, a] of [[60 * fl, '#FFF2C8', 0.35], [24 * fl, '#FFF8E4', 0.9], [8, '#FFFFFF', 1]]) {
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineJoin = 'miter'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore();
    }
    P.burst(540, 1000, lt, yCl, { col: '#FFF2C8', r: 220, n: 12 });
    // the two sides
    const adv = eio(clamp(lt / d)) * 30;
    ctx.fillStyle = '#A8743A'; ctx.beginPath(); ctx.ellipse(270, 1330, 240, 70, 0, Math.PI, 0); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.45; P.person(290 + adv * 0.5, 1304, 1.0, { col: G.ink, hat: 'turban', hatCol: G.ink, pose: lt > yCl ? 'point' : 'stand', t: lt }); ctx.restore();
    shadow(280 + adv * 0.5, 1302, 70, 0.25);
    king(280 + adv * 0.5, 1300, 1.0, lt, { pose: lt > yCl ? 'point' : 'stand' });
    for (let i = 0; i < 3; i++) coat(760 + i * 120 - adv, 1150, 0.58, lt * 0.25 + i, { flip: true, pose: 'stand' });
    for (let i = 0; i < 3; i++) { shadow(700 + i * 140 - adv, 1342, 55, 0.25); coat(700 + i * 140 - adv, 1340, 0.82, lt * 0.25 + i + 0.5, { flip: true, pose: 'stand' }); }
    P.tag('CLASH', 540, 300, lt, yCl, { bg: G.ink, size: 80, rot: -0.05 });
    P.grain(); P.border();
  } });
}
