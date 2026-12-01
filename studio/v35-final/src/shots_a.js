// v35 part A: lines 0-3 (0 .. L(4)). THE CHAIN THAT BREAKS hook (gold link bursts off two chained green wrists), the empty glowing
// doorway with the broken chain on its threshold, a navy guard bursts in: GONE. STOP 3/38 card + map zoom to Tenkasi. Western Ghats
// poster: Puli Thevar rises on his laterite rampart, a pin drops on Nerkattumseval, the tribute chest slams shut (REFUSED), Nawab and
// Company columns close in from both sides; c.1755 sunrise, green spearmen pour down the slope, three forts pop up along the hill foot.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const PULI = '#2F6B4F', PULI_DK = '#1F4A37', PLUM = ['#24121F', '#331A2C', '#43243A'], STONE = '#4A3A4C', STONE_LT = '#6A566A';
const GHATS = ['#7FA8A4', '#5E8F8C', '#3F7270', '#2C5458'], DUSK = ['#3B2C4A', '#7A4A5E', '#D9784A'], DAWN = ['#F6D9A0', '#F2B27A', '#E98A5A'];
const PADDY = '#7FA34A', PADDY_DK = '#5E8238', WOOD = '#6B3A2E';
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// one iron link: face-on ring (face=1) or edge-on bar (face=0); gold = the motif link; open = 0..1 split of the ring
function link(x, y, ang, s, face, gold = false, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  const col = gold ? G.gold : G.ink, hi = gold ? '#FFF3C4' : G.cream;
  if (face) {
    if (open > 0) {
      const g = open * 26 * s;
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(sd * g, 0); ctx.rotate(sd * open * 0.9);
        ctx.strokeStyle = col; ctx.lineWidth = 11 * s; ctx.beginPath();
        ctx.ellipse(0, 0, 30 * s, 18 * s, 0, sd < 0 ? Math.PI * 0.62 : -Math.PI * 0.38, sd < 0 ? Math.PI * 1.38 : Math.PI * 0.38); ctx.stroke();
        ctx.strokeStyle = hi; ctx.lineWidth = 3 * s; ctx.beginPath();
        ctx.ellipse(0, 0, 30 * s, 18 * s, 0, sd < 0 ? Math.PI * 1.05 : -Math.PI * 0.3, sd < 0 ? Math.PI * 1.3 : -Math.PI * 0.05); ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = col; ctx.lineWidth = 11 * s; ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 18 * s, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = hi; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 18 * s, 0, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
    }
  } else {
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-32 * s, -8 * s, 64 * s, 16 * s, 8 * s); ctx.fill();
    ctx.fillStyle = hi; ctx.fillRect(-22 * s, -7 * s, 34 * s, 3 * s);
  }
  ctx.restore();
}
// chain(x0, y0, x1, y1, lt, {broken 0..1, sag, s, gap, drop, spin}) links along a sagging curve, the GOLD LINK in the middle
function chain(x0, y0, x1, y1, lt, o = {}) {
  const s = o.s || 1, br = o.broken || 0, sag = (o.sag ?? 60) + Math.sin(lt * 2.2) * (o.swing ?? 6);
  const dist = Math.hypot(x1 - x0, y1 - y0), n = Math.max(5, Math.round(dist / (44 * s)) | 1), mid = (n - 1) / 2;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag, gap = o.gap ?? br * 110 * s, drop = (o.drop ?? 0) * br;
  const bz = (u) => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), [px, py] = bz(u), [qx, qy] = bz(Math.min(1, u + 0.01)), [rx, ry] = bz(Math.max(0, u - 0.01));
    let ang = Math.atan2(qy - ry, qx - rx), x = px, y = py;
    if (br > 0 && i !== mid) {
      const sd = i < mid ? -1 : 1, near = 1 - Math.abs(i - mid) / mid;
      x += sd * gap * near; y += drop * near * near; ang += sd * br * 0.5 * near;
    }
    if (i === mid) link(x, y + (br > 0 ? drop * 0.4 : 0), ang + (o.spin || 0), s * 1.12, 1, true, br);
    else link(x, y, ang, s, i % 2 === 0 ? 1 : 0);
  }
}
// green forearm + iron cuff, from (ax, ay) (off frame) to the wrist (wx, wy); returns nothing. Faceless: just arm + fist.
function arm(ax, ay, wx, wy) {
  const a = Math.atan2(wy - ay, wx - ax), len = Math.hypot(wx - ax, wy - ay);
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
  ctx.fillStyle = PULI_DK; ctx.beginPath(); ctx.roundRect(0, -58, len + 10, 116, 50); ctx.fill();
  ctx.fillStyle = PULI; ctx.beginPath(); ctx.roundRect(0, -54, len, 96, 46); ctx.fill();
  ctx.beginPath(); ctx.ellipse(len + 70, -4, 66, 56, 0, 0, TAU); ctx.fill(); // fist
  ctx.fillStyle = PULI_DK; for (let k = 0; k < 3; k++) ctx.fillRect(len + 92, -40 + k * 30, 30, 8);
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(len - 70, -68, 70, 136, 12); ctx.fill(); // cuff
  ctx.fillStyle = G.cream; ctx.fillRect(len - 64, -64, 58, 5); ctx.fillStyle = '#3A3440'; ctx.fillRect(len - 46, -68, 10, 136);
  ctx.restore();
}
// translucent cream mist puffs drifting from (x, y) in direction dir
function mist(x, y, lt, o = {}) {
  const n = o.n || 12, spread = o.spread || 400, len = o.len || 500, a = o.a ?? 0.22, dir = o.dir ?? 1;
  ctx.save(); ctx.fillStyle = o.col || G.cream;
  for (let i = 0; i < n; i++) {
    const p = (lt * (o.speed ?? 0.35) + rnd(i + 3)) % 1;
    ctx.globalAlpha = a * Math.sin(p * Math.PI);
    ctx.beginPath(); ctx.ellipse(x + (rnd(i) - 0.5) * spread + Math.sin(lt + i) * 20, y + dir * p * len, 90 + p * 160, 34 + p * 40, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// stone doorway with warm lamp glow; gy = floor line, w/h = opening size. glow 0..1
function doorway(cx, gy, w, h, lt, glow = 1) {
  const fl = 0.9 + 0.1 * Math.sin(lt * 13) * Math.sin(lt * 7.3);
  ctx.fillStyle = STONE; ctx.fillRect(-300, -300, W + 600, gy + 300);
  ctx.fillStyle = P.mix(STONE, G.ink, 0.25); for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) ctx.fillRect(c * 180 - 60 + (r % 2) * 90, r * 110 - 40, 170, 6);
  // glow bands inside the opening
  const bands = [G.orange, P.mix(G.orange, G.sunHot, 0.6), G.sunHot, G.sun];
  bands.forEach((c, i) => { const k = i / bands.length; ctx.fillStyle = P.mix(G.lateriteDk, c, glow * fl); ctx.fillRect(cx - w / 2 + k * w * 0.18, gy - h + k * h * 0.22, w - k * w * 0.36, h - k * h * 0.22); });
  // jambs + lintel
  ctx.fillStyle = STONE_LT; ctx.fillRect(cx - w / 2 - 70, gy - h - 10, 70, h + 10); ctx.fillRect(cx + w / 2, gy - h - 10, 70, h + 10);
  ctx.fillStyle = P.mix(STONE_LT, G.cream, 0.15); ctx.fillRect(cx - w / 2 - 120, gy - h - 90, w + 240, 90);
  ctx.fillStyle = G.ink; ctx.fillRect(cx - w / 2 - 120, gy - h - 6, w + 240, 8);
  // floor + spill of light
  ctx.fillStyle = '#2A1F2A'; ctx.fillRect(-300, gy, W + 600, H);
  ctx.save(); ctx.globalAlpha = 0.45 * glow * fl; ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(cx - w / 2, gy); ctx.lineTo(cx + w / 2, gy); ctx.lineTo(cx + w * 1.3, H + 100); ctx.lineTo(cx - w * 1.3, H + 100); ctx.closePath(); ctx.fill(); ctx.restore();
  // threshold slab
  ctx.fillStyle = STONE_LT; ctx.fillRect(cx - w / 2 - 140, gy - 6, w + 280, 70); ctx.fillStyle = G.cream; ctx.globalAlpha = 0.5; ctx.fillRect(cx - w / 2 - 140, gy - 6, w + 280, 6); ctx.globalAlpha = 1;
}
// palmyra palm: straight tapered trunk + round fan crown. y = ground
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-10, -520); ctx.lineTo(10, -520); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -530); ctx.rotate(Math.sin(lt * 1.2 + x * 0.01) * 0.05);
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 1.05 + (i / 12) * Math.PI * 1.1 + Math.sin(lt * 1.7 + i) * 0.04;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, -10);
    for (let k = 0; k <= 6; k++) { const b = -0.45 + k * 0.15; ctx.lineTo(Math.cos(b) * (k % 2 ? 120 : 150), Math.sin(b) * (k % 2 ? 120 : 150)); }
    ctx.lineTo(70, 10); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.restore();
}
// laterite fort with ROUND bastions (towers with domed tops). gy = ground line
function rfort(x, gy, s = 1, col = G.laterite, o = {}) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-240, -180, 480, 180); for (let i = -240; i < 240; i += 48) ctx.fillRect(i + 6, -212, 28, 34);
  for (const bx of [-260, 260]) {
    ctx.beginPath(); ctx.moveTo(bx - 82, 0); ctx.lineTo(bx - 70, -250); ctx.arc(bx, -250, 70, Math.PI, 0); ctx.lineTo(bx + 82, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.mix(col, G.ink, 0.3); ctx.fillRect(bx - 10, -230, 20, 44); ctx.fillStyle = col;
  }
  ctx.fillStyle = P.mix(col, '#000', 0.25); ctx.fillRect(-240, -60, 480, 14);
  if (!o.noGate) { ctx.fillStyle = G.lateriteDk; ctx.fillRect(-46, -110, 92, 110); ctx.beginPath(); ctx.arc(0, -110, 46, Math.PI, 0); ctx.fill(); }
  ctx.restore();
}
// plain orange pennant on a pole (no emblem). y = pole foot
function pennant(x, y, h, lt, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = G.ink; ctx.fillRect(-4, -h, 8, h);
  const w1 = Math.sin(lt * 6 + x * 0.02) * 14;
  ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(4, -h); ctx.quadraticCurveTo(60, -h + 10 + w1, 130, -h + 34 + w1 * 1.4); ctx.quadraticCurveTo(60, -h + 50 - w1, 4, -h + 70); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// open wooden tribute chest; lid 0 = open (back), 1 = slammed shut
function chest(x, y, s, lid) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.fillRect(-120, -130, 240, 20);
  ctx.save(); ctx.translate(-120, -120); ctx.rotate(-lerp(1.9, 0, lid)); ctx.fillStyle = P.mix(WOOD, G.ink, 0.2); ctx.fillRect(0, -26, 240, 30); ctx.fillStyle = G.gold; ctx.fillRect(30, -26, 16, 30); ctx.fillRect(194, -26, 16, 30); ctx.restore();
  if (lid < 0.9) { ctx.fillStyle = '#1A1014'; ctx.fillRect(-110, -122, 220, 30); }
  ctx.fillStyle = WOOD; ctx.fillRect(-120, -110, 240, 110); ctx.fillStyle = G.gold; ctx.fillRect(-90, -110, 16, 110); ctx.fillRect(74, -110, 16, 110); ctx.fillRect(-12, -80, 24, 28);
  ctx.restore();
}
// blue-green Western Ghats layers; dy shifts the whole stack; k = slide-in 0..1 (staggered)
function ghats(y0, lt, k = 1, o = {}) {
  const cols = o.cols || GHATS;
  cols.forEach((c, i) => { const kk = clamp(k * 1.6 - i * 0.2); P.hills(y0 + i * (o.gap ?? 110) + (1 - eob(kk)) * 500 + Math.sin(lt * 0.5 + i) * 4, c, 1.3 + i * 1.7, 150 - i * 20); });
}
function paddy(y, lt, dx = 0) {
  ctx.fillStyle = PADDY; ctx.fillRect(-300, y, W + 600, H);
  ctx.strokeStyle = PADDY_DK; ctx.lineWidth = 5;
  for (let r = 0; r < 12; r++) {
    const yy = y + 20 + r * r * 9; ctx.beginPath();
    for (let x = -300; x < W + 300; x += 34) { const xx = ((x + dx * (1 + r * 0.2)) % (W + 600) + W + 600) % (W + 600) - 300; ctx.moveTo(xx, yy); ctx.lineTo(xx + 6, yy - 10 - r); }
    ctx.stroke();
  }
}
// a slope hill polygon (flat colour) from (x0, base) up to a summit (sx, sy) and down
function mound(x0, x1, base, sx, sy, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, base); ctx.quadraticCurveTo(lerp(x0, sx, 0.6), sy + 30, sx, sy); ctx.quadraticCurveTo(lerp(sx, x1, 0.4), sy + 30, x1, base); ctx.lineTo(x1, H + 300); ctx.lineTo(x0, H + 300); ctx.closePath(); ctx.fill();
}

export function buildA(add, cue) {
  const t = {
    prisoner: Wd('prisoner', 0), gone: Wd('gone', 0), broken: Wd('broken', 0),
    aazhi: Wd('aazhi', 1), stop: Wd('stop', 1), three: Wd('three', 1), tenkasi: Wd('tenkasi', 1),
    puli: Wd('puli', 2), nerk: Wd('nerkattumseval', 2), refused: Wd('refused', 2), tribute: Wd('tribute', 2), nawab: Wd('nawab', 2), east: Wd('east', 2), company: Wd('company', 2),
    y1755: Wd('1755', 3), fought: Wd('fought', 3), forts: Wd('forts', 3), hills: Wd('hills', 3),
  };
  const a2 = 1.1, a3 = t.prisoner - 0.02, a4 = t.aazhi, a5 = t.three + 0.2, a6 = L(2) - 0.05, a7 = t.nerk - 0.1, a8 = t.refused - 0.1;
  const a9 = t.nawab - 0.1, a10 = t.east - 0.1, a11 = L(3) - 0.05, a12 = t.fought - 0.3, a13 = t.forts - 0.1;

  // A1 · 0.0 THE CHAIN SNAPS: two green wrists in dark chains, the gold link bursts open, links fly apart, cream flash + shake
  add({ id: 'a1-snap', at: 0, cam: [540, 960], zoom: 0.12, note: 'chained green wrists, gold link bursts open at 0.0, links fly', draw: (lt) => {
    P.bg(lt, { bands: PLUM, sun: null });
    // radiating speed rays from the snap point
    ctx.save(); ctx.globalAlpha = 0.18 * (1 - clamp(lt / 0.9)); ctx.fillStyle = G.gold;
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.1, r0 = 120 + lt * 300, r1 = 900 + lt * 400; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r0, 930 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a + 0.04) * r1, 930 + Math.sin(a + 0.04) * r1); ctx.lineTo(540 + Math.cos(a - 0.04) * r1, 930 + Math.sin(a - 0.04) * r1); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const [sx, sy] = P.shk(lt, 0, 42, 0.6); ctx.save(); ctx.translate(sx, sy);
    // wrists jerk apart with overshoot
    const k = eob(clamp(lt / 0.35)), lx = lerp(360, 250, k), rx = lerp(720, 830, k), wy = lerp(960, 1010, k);
    arm(-160, 1650, lx - 60, wy); arm(1240, 1650, rx + 60, wy);
    // hanging halves: swing from each cuff (damped pendulum)
    const sw = Math.sin(lt * 7) * Math.exp(-lt * 2.2) * 0.9;
    for (const sd of [-1, 1]) {
      const cx = sd < 0 ? lx - 10 : rx + 10, base = Math.PI / 2 + sd * (-0.9 * Math.exp(-lt * 3) + sw * 0.6);
      for (let i = 0; i < 6; i++) link(cx + Math.cos(base) * (i * 46 + 30), wy + Math.sin(base) * (i * 46 + 30), base, 1.15, i % 2 === 0 ? 1 : 0);
    }
    // loose links flying off (ballistic, pure fn of lt)
    for (let i = 0; i < 6; i++) {
      const vx = (rnd(i + 1) - 0.5) * 1500, vy = -500 - rnd(i + 9) * 900, tt = lt + 0.03;
      link(540 + vx * tt, 930 + vy * tt + 1500 * tt * tt, tt * (6 + i * 2), 1.1, i % 2);
    }
    // the gold link: two halves spinning up and out
    for (const sd of [-1, 1]) {
      const tt = lt + 0.04, x = 540 + sd * 520 * tt, y = 920 - 1100 * tt + 1600 * tt * tt;
      ctx.save(); ctx.translate(x, y); ctx.rotate(sd * tt * 11); ctx.strokeStyle = G.gold; ctx.lineWidth = 15; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, 40, 25, 0, sd < 0 ? Math.PI * 0.62 : -Math.PI * 0.38, sd < 0 ? Math.PI * 1.38 : Math.PI * 0.38); ctx.stroke();
      ctx.strokeStyle = '#FFF3C4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 40, 25, 0, sd < 0 ? Math.PI * 1.0 : -Math.PI * 0.3, sd < 0 ? Math.PI * 1.3 : 0); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    P.burst(540, 930, lt, -0.12, { col: G.gold, r: 420, n: 16 });
    P.burst(540, 930, lt, 0.02, { col: G.cream, r: 240, n: 10 });
    P.flash((1 - clamp(lt / 0.2)) * 0.3, G.cream);
    P.tag('ILLUSTRATION', 780, 1380, lt, 0.35, { bg: G.ink, fg: G.cream, size: 30 });
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'sparkle', { gain: 0.8 }); cue(0.05, 'tock', { gain: 0.6, pan: -0.5 }); cue(0.12, 'tock', { gain: 0.5, pan: 0.5 });
  cue(t.broken, 'thud', { gain: 0.5 });

  // A2 · the empty doorway: lamp glow, mist pours out, the broken chain lies on the threshold
  add({ id: 'a2-door', at: a2, cam: [540, 1150], zoom: 0.14, note: 'empty glowing stone doorway, broken chain on threshold, mist pours out', draw: (lt) => {
    P.bg(lt, { bands: PLUM, sun: null });
    doorway(540, 1180, 400, 720, lt, 1);
    mist(540, 1080, lt + 1, { n: 14, spread: 360, len: 600, a: 0.28, speed: 0.5 });
    // broken chain on the threshold, gold link split open, settling
    const rock = Math.exp(-lt * 3) * Math.sin(lt * 14) * 0.06;
    chain(180, 1210, 900, 1210, lt, { s: 1.1, sag: 30, swing: 0, broken: 1, gap: 70 + Math.exp(-lt * 4) * 30, spin: rock });
    mist(540, 1220, lt, { n: 10, spread: 900, len: 260, a: 0.18, speed: 0.4 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.6 }); cue(a2 + 0.1, 'inhale', { gain: 0.5 }); cue(a2 + 0.3, 'plop', { gain: 0.4 });

  // A3 · a navy guard bursts into the empty doorway (backlit) -> GONE
  add({ id: 'a3-guard', at: a3, cam: [540, 900], zoom: 0.08, note: 'navy guard bursts into the empty doorway, GONE slam', draw: (lt) => {
    P.bg(lt, { bands: PLUM, sun: null });
    const [sx, sy] = P.shk(lt, t.gone - a3, 26, 0.45); ctx.save(); ctx.translate(sx, sy);
    doorway(540, 1250, 460, 820, lt + 2, 1);
    mist(540, 1180, lt + 3, { n: 10, spread: 400, len: 400, a: 0.2, speed: 0.5 });
    // guard rushes in from the left and stops in the opening
    const gx = lerp(-200, 540, eob(clamp(lt / 0.32)));
    P.person(gx, 1250, 1.9, { col: G.navy, hat: 'cap', pose: lt > 0.5 ? 'point' : 'march', t: lt * 1.5, gun: true });
    chain(260, 1290, 820, 1290, lt, { s: 0.9, sag: 20, swing: 0, broken: 1, gap: 80 });
    ctx.restore();
    const g = t.gone - a3;
    P.burst(540, 380, lt, g, { col: G.crimson, r: 420, n: 14 });
    P.title('GONE', 540, 380, 230, G.cream, { sc: P.pop(lt, g, 0.28), rot: -0.06, a: lt > g ? 1 : 0 });
    P.flash(lt > g ? (1 - clamp((lt - g) / 0.15)) * 0.35 : 0, G.cream);
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(a3, 'whoosh', { gain: 0.9 }); cue(a3 + 0.3, 'thud', { gain: 0.7 }); cue(t.gone, 'slam', { gain: 1 });

  // A4 · "Aazhi thirty eight, stop three": dusk Tenkasi hills + mini map card + STOP 3/38 ticket
  add({ id: 'a4-mini', at: a4, cam: [540, 900], zoom: 0.06, note: 'dusk Tenkasi hills + palmyras + mini map card + STOP 3/38 ticket', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 900, 150], sunCol: G.sunHot, horizon: 1100 });
    ctx.save(); ctx.translate(-lt * 30, 0); ghats(980, lt, 1, { cols: ['#5A5C7A', '#465068', '#334058', '#243048'] }); ctx.restore();
    for (let i = 0; i < 5; i++) palmyra(((i * 280 + 60 - lt * 90) % 1500 + 1500) % 1500 - 200, 1500, 0.9 + (i % 2) * 0.2, lt, '#1A1A28');
    drawMini(ctx, TNS.TN, { ep: 3, lt, d, y: 700, h: 660 });
    P.ticket(540, 1260, lt, t.stop - a4, 3);
    P.grain(); P.border();
  } });
  cue(a4, 'whoosh', { gain: 0.7 }); cue(a4 + 0.3, 'sparkle', { gain: 0.6 }); cue(t.stop, 'pop', { gain: 0.8 }); cue(t.stop + 0.3, 'tock', { gain: 0.8 });

  // A5 · map zooms into Tenkasi district
  add({ id: 'a5-zoom', at: a5, zoom: 0.03, note: 'drawZoom to Tenkasi', draw: (lt, d) => { drawZoom(ctx, TNS.TN, { ep: 3, lt, d }); } });
  cue(a5, 'whoosh', { gain: 0.7 }); cue(a5 + 0.45, 'sparkle', { gain: 0.7 }); cue(t.tenkasi, 'bell', { gain: 0.6 });

  // A6 · Western Ghats poster: laterite hill fort, the green turbaned figure rises on the rampart
  add({ id: 'a6-rampart', at: a6, cam: [540, 800], zoom: 0.08, note: 'Ghats poster, round-bastion fort, Puli Thevar rises on rampart, PULI THEVAR', draw: (lt) => {
    P.bg(lt, { bands: DAWN, sun: [540, 520, 200], horizon: 1000 });
    ctx.save(); ctx.translate(0, sl(lt, 0, 0.5, 120)); ghats(780, lt, 1); ctx.restore();
    mound(-300, 1380, 1500, 540, 1020 + sl(lt, 0.05, 0.5, 300), '#5C6B3E');
    const fy = 1060 + sl(lt, 0.05, 0.5, 300), rise = eob(clamp((lt - 0.25) / 0.5));
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, fy + 300); ctx.clip();
    P.person(540, fy + 30 + (1 - rise) * 420, 1.15, { col: PULI, sash: G.gold, hat: 'turban', pose: lt > 0.8 ? 'raise' : 'stand', t: lt });
    ctx.restore();
    rfort(540, fy + 140, 1.1, G.laterite);
    for (const [x, s] of [[80, 1.15], [1010, 1.05]]) palmyra(x + sl(lt, 0.1, 0.45, x < 540 ? -400 : 400), 1560, s, lt);
    P.tag('PULI THEVAR', 540, 250, lt, t.puli - a6, { bg: PULI, size: 58 });
    P.tag('ILLUSTRATION', 820, 1400, lt, 0.4, { bg: G.ink, size: 28 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.8 }); cue(a6 + 0.3, 'swell', { gain: 0.6, dur: 1 }); cue(t.puli, 'pop', { gain: 0.8 });

  // A7 · wide paddy plain, the fort town on its hill below the Ghats; a pin drops on it: NERKATTUMSEVAL
  add({ id: 'a7-pin', at: a7, cam: [600, 820], zoom: 0.1, note: 'paddy plain + palmyras, fort on hill below Ghats, pin drops NERKATTUMSEVAL', draw: (lt) => {
    P.bg(lt, { bands: DAY_SKY(), sun: [860, 360, 110], horizon: 900 });
    ghats(720, lt, 1);
    mound(300, 1100, 1060, 640, 860, '#5C6B3E');
    rfort(640, 880, 0.42, G.laterite);
    P.person(640, 800, 0.32, { col: PULI, hat: 'turban', pose: 'raise', t: lt });
    paddy(1040, lt, -lt * 60);
    for (let i = 0; i < 6; i++) palmyra(((i * 230 + 40 + lt * 50) % 1400) - 150, 1180 + (i % 3) * 90, 0.45 + (i % 3) * 0.12, lt, G.palmDk);
    const pk = eob(clamp((lt - 0.05) / 0.4)), py = lerp(300, 690, pk);
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.arc(640, py - 70, 44, Math.PI, 0); ctx.lineTo(640, py); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(640, py - 72, 16, 0, TAU); ctx.fill();
    P.tag('NERKATTUMSEVAL', 540, 470, lt, 0.1, { bg: PULI, size: 52 });
    P.tag('TENKASI DISTRICT', 540, 1380, lt, 0.45, { bg: G.ink, size: 34 });
    P.grain(); P.border();
  } });
  cue(a7, 'whoosh', { gain: 0.6 }); cue(t.nerk + 0.1, 'plop', { gain: 0.8 }); cue(t.nerk + 0.15, 'pop', { gain: 0.6 });

  // A8 · navy tax collectors carry an empty tribute chest to the gate; he points them away, the lid SLAMS: REFUSED
  add({ id: 'a8-refuse', at: a8, cam: [540, 1000], zoom: 0.07, note: 'navy collectors + empty tribute chest at fort gate, lid slams, REFUSED / TRIBUTE', draw: (lt) => {
    P.bg(lt, { bands: DAWN, sun: [300, 420, 150], horizon: 900 });
    ghats(700, lt, 1);
    ctx.fillStyle = G.laterite; ctx.fillRect(-300, 520, W + 600, 820);
    for (let i = -300; i < W + 300; i += 70) ctx.fillRect(i, 480, 40, 44);
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(160, 760, 300, 580); ctx.beginPath(); ctx.arc(310, 760, 150, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#C98B5E'; ctx.fillRect(-300, 1340, W + 600, 600);
    const g = t.refused - a8, lid = eob(clamp((lt - g - 0.05) / 0.18)), back = eo(clamp((lt - g - 0.35) / 0.8));
    const [sx, sy] = P.shk(lt, g + 0.2, 20, 0.35);
    ctx.save(); ctx.translate(sx, sy);
    P.person(310, 1340, 1.3, { col: PULI, sash: G.gold, hat: 'turban', pose: lt > g ? 'point' : 'stand', t: lt });
    const cx = lerp(1300, 780, eo(clamp(lt / 0.35))) + back * 520;
    P.person(cx - 170, 1360, 1.05, { col: G.navy, hat: 'cap', pose: 'march', t: lt * (back > 0 ? -1 : 1), flip: back <= 0 });
    P.person(cx + 170, 1360, 1.05, { col: G.navy, hat: 'cap', pose: 'march', t: lt * (back > 0 ? -1 : 1) + 0.4, flip: back <= 0 });
    chest(cx, 1350, 1.5, lid);
    ctx.restore();
    P.burst(cx, 1180, lt, g + 0.2, { col: G.orange, r: 300, n: 12 });
    P.tag('REFUSED', 540, 260, lt, g + 0.15, { bg: G.crimson, size: 72, rot: -0.06 });
    P.tag('TRIBUTE', 780, 1000, lt, t.tribute - a8, { bg: G.ink, size: 40, rot: 0.05 });
    P.grain(); P.border();
  } });
  cue(a8, 'slide', { gain: 0.6 }); cue(t.refused + 0.15, 'slam', { gain: 1 }); cue(t.tribute, 'pop', { gain: 0.6 });

  // A9 · close: the Nawab's navy column with plain orange pennants slides in from the left, marching
  add({ id: 'a9-nawab', at: a9, cam: [500, 1000], zoom: 0.06, note: 'navy column + orange pennants slide in from the left, NAWAB OF ARCOT', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [820, 520, 160], horizon: 1000 });
    ghats(860, lt, 1, { cols: ['#6E8F8A', '#4F7570'] });
    rfort(860 + sl(lt, 0.15, 0.5, 500), 1060, 0.45);
    paddy(1180, lt, lt * 120);
    const dx = sl(lt, 0, 0.55, -900) + lt * 70;
    for (let i = 0; i < 5; i++) pennant(dx + 60 + i * 190, 1060 - (i % 2) * 30, 520, lt + i);
    for (let i = 0; i < 7; i++) P.person(dx - 40 + i * 150, 1300 + (i % 2) * 20, 0.95, { col: G.navy, hat: 'cap', pose: 'march', t: lt + i * 0.13, gun: i % 2 === 1 });
    P.tag('NAWAB OF ARCOT', 480, 300, lt, t.nawab - a9, { bg: G.navy, size: 56 });
    P.grain(); P.border();
  } });
  cue(a9, 'whoosh', { gain: 0.8, pan: -0.5 }); cue(a9 + 0.1, 'drum', { gain: 0.7 }); cue(t.nawab, 'pop', { gain: 0.7 });

  // A10 · wide: the fort on its hill in the middle; the Company column slides in from the right, both close in
  add({ id: 'a10-company', at: a10, cam: [540, 950], zoom: 0.08, note: 'fort centred, Company column slides in from right, Nawab column left, EAST INDIA COMPANY', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [540, 470, 140], horizon: 900 });
    ghats(720, lt, 1);
    mound(160, 920, 1150, 540, 880, '#5C6B3E');
    rfort(540, 1000, 0.6);
    P.person(540, 900, 0.42, { col: PULI, sash: G.gold, hat: 'turban', pose: 'raise', t: lt });
    paddy(1140, lt);
    const close = eio(clamp(lt / d)) * 90;
    const lx = -60 + close, rx = sl(lt, 0, 0.55, 900) + 820 - close;
    for (let i = 0; i < 4; i++) { pennant(lx + i * 70, 1330, 360, lt + i, 0.8); P.person(lx - 60 + i * 70, 1360 + i * 6, 0.62, { col: G.navy, hat: 'cap', pose: 'march', t: lt + i * 0.13 }); }
    for (let i = 0; i < 4; i++) { pennant(rx + i * 70, 1330, 360, lt + i + 3, 0.8); P.person(rx + 40 + i * 70, 1360 + i * 6, 0.62, { col: G.navy, hat: 'cap', pose: 'march', t: lt + i * 0.13, gun: true, flip: true }); }
    P.arrow(120, 1240, 360, 1150, inn(lt, 0.2), G.navy, 14); P.arrow(960, 1240, 720, 1150, inn(lt, 0.45), G.navy, 14);
    P.tag('NAWAB OF ARCOT', 300, 300, lt, -1, { bg: G.navy, size: 40, rot: -0.05 });
    P.tag('EAST INDIA COMPANY', 620, 430, lt, t.east - a10, { bg: G.navy, size: 52, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a10, 'whoosh', { gain: 0.8, pan: 0.5 }); cue(a10 + 0.1, 'drum', { gain: 0.7 }); cue(t.east, 'pop', { gain: 0.7 }); cue(t.company, 'rumble', { gain: 0.5, dur: 1.2 });

  // A11 · c.1755 sunrise over the Ghats: the sun climbs behind the fort, the year slams in
  add({ id: 'a11-1755', at: a11, cam: [540, 760], zoom: 0.07, note: 'sunrise climbs behind Ghats + fort silhouette, c.1755 title', draw: (lt) => {
    const sy = lerp(980, 640, eo(clamp(lt / 1.6)));
    P.bg(lt, { bands: DAWN, sun: [540, sy, 230], horizon: 1000 });
    ghats(900, lt, 1, { cols: ['#8CB0A8', '#6A9690', '#4A7A74', '#2C5458'] });
    mound(-300, 1380, 1400, 540, 1110, '#24403A');
    rfort(540, 1180, 0.75, '#3A2A2A');
    P.person(540, 1060, 0.5, { col: '#1C2A24', hat: 'turban', pose: 'stand', t: lt });
    mist(540, 1260, lt, { n: 10, spread: 1100, len: 80, a: 0.25, speed: 0.2 });
    const k = t.y1755 - a11;
    P.title('c.1755', 540, 330, 190, G.cream, { sc: P.pop(lt, k, 0.3), rot: -0.04, a: lt > k ? 1 : 0, shadow: G.lateriteDk });
    P.grain(); P.border();
  } });
  cue(a11, 'swell', { gain: 0.6, dur: 1.4 }); cue(t.y1755, 'slam', { gain: 0.8 });

  // A12 · green spearmen pour down the slope from the fort into the plains
  add({ id: 'a12-pour', at: a12, cam: [600, 1000], zoom: 0.1, note: 'green spearmen pour down the slope from the fort into the paddy', draw: (lt) => {
    P.bg(lt, { bands: DAWN, sun: [880, 300, 120], horizon: 800 });
    ghats(560, lt, 1);
    // diagonal slope: fort top-left, plain bottom-right
    ctx.fillStyle = '#5C6B3E'; ctx.beginPath(); ctx.moveTo(-300, 620); ctx.lineTo(260, 660); ctx.quadraticCurveTo(700, 1000, 1400, 1260); ctx.lineTo(1400, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    paddy(1300, lt, -lt * 40);
    rfort(80, 700, 0.6);
    const g = t.fought - a12;
    for (let i = 0; i < 16; i++) {
      const p = clamp((lt - g * 0.3 - i * 0.05) * 0.75 + rnd(i) * 0.1), u = p;
      const x = lerp(220, 1000, u) + (rnd(i + 4) - 0.5) * 80, y = lerp(700, 1300, u * u * 0.4 + u * 0.6) + (rnd(i + 8) - 0.5) * 60;
      if (p > 0) P.person(x, y, 0.6 + u * 0.5, { col: PULI, hat: i % 3 ? 'none' : 'turban', hatCol: G.cream, pose: 'march', t: lt * 1.4 + i, spear: true });
    }
    // dust behind them
    mist(600, 1100, lt, { n: 10, spread: 700, len: -120, a: 0.25, col: G.sand, speed: 0.6 });
    P.burst(760, 1050, lt, g + 0.05, { col: G.orange, r: 200, n: 10 });
    P.tag('c.1755', 840, 320, lt, -1, { bg: PULI, size: 50 });
    P.grain(); P.border();
  } });
  cue(a12, 'drum', { gain: 0.8 }); cue(t.fought, 'rumble', { gain: 0.8, dur: 1 }); cue(t.fought + 0.1, 'whoosh', { gain: 0.6 });

  // A13 · three fort silhouettes pop up along the hill foot, then the blue-green hills slide in behind them
  add({ id: 'a13-forts', at: a13, cam: [540, 950], zoom: 0.06, note: 'three forts pop up along hill foot, Ghats hills slide in on "hills"', draw: (lt) => {
    P.bg(lt, { bands: DAWN, sun: [540, 560, 170], horizon: 1050 });
    const hk = clamp((lt - (t.hills - a13) + 0.15) / 0.6);
    ghats(780, lt, hk);
    ctx.fillStyle = '#5C6B3E'; ctx.fillRect(-300, 1160, W + 600, 900);
    paddy(1330, lt, lt * 50);
    [[190, 0], [540, 0.18], [890, 0.36]].forEach(([x, d0], i) => {
      const k = P.pop(lt, 0.1 + d0, 0.4);
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, i === 1 ? 1200 : 1240); ctx.scale(k, k); rfort(0, 0, i === 1 ? 0.5 : 0.44, i === 1 ? G.laterite : P.mix(G.laterite, G.lateriteDk, 0.3)); ctx.restore();
    });
    for (const x of [40, 1040]) palmyra(x - lt * 40, 1580, 0.8, lt);
    P.tag('c.1755', 540, 300, lt, -1, { bg: PULI, size: 50 });
    P.grain(); P.border();
  } });
  cue(t.forts, 'pop', { gain: 0.7 }); cue(t.forts + 0.18, 'pop', { gain: 0.7 }); cue(t.forts + 0.36, 'pop', { gain: 0.7 }); cue(t.hills, 'slide', { gain: 0.8 });
}

const inn = (lt, t0, d = 0.5) => P.inn(lt, t0, d);
function DAY_SKY() { return ['#BFE0DF', '#9ED0CF', '#F4DDA6']; }
