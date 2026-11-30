// v34 part A: lines 0-3 (0 .. L(4)). Burning-town hook (flame column erupts out of a roof, the ember shoots up), crowd rushes,
// a burning roof tile falls at the camera, series STOP 2 card + map zoom, Tuticorin harbour: the Swadeshi steamship (the ember is
// born in its funnel smoke), V.O.C. on the quay, the race against British lines, MARCH 1908 calendar, police close in, ARRESTED.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const DAYB = ['#BFE0DF', '#F4DDA6', G.sky1];
const OCHRE = '#C98B3E', SMOKY = ['#3A2A33', '#6B3A2E', '#B4532F'], SMOKE = '#2A2026', STREET = '#2B1F24';
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// THE TRAVELLING EMBER: G.sunHot core, G.orange halo, soft pulse
function ember(x, y, lt, s = 1, a = 1) {
  if (a <= 0 || s <= 0) return;
  const p = 1 + 0.16 * Math.sin(lt * 9);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.globalAlpha *= 0.28; ctx.fillStyle = G.orange; ctx.beginPath(); ctx.arc(x, y, 58 * s * p, 0, TAU); ctx.fill();
  ctx.globalAlpha /= 0.28; ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.arc(x, y, 34 * s * p, 0, TAU); ctx.fill();
  ctx.globalAlpha /= 0.55; ctx.fillStyle = G.orange; ctx.beginPath(); ctx.arc(x, y, 21 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(x, y, 13 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x - 4 * s, y - 4 * s, 4.5 * s, 0, TAU); ctx.fill();
  ctx.restore();
}
// flat gouache flame tongues (crimson / orange / sunHot layers), base centre (x, y)
function flame(x, y, w, h, lt, seed = 0) {
  if (h <= 2) return;
  [[G.crimson, 1], [G.orange, 0.74], [G.sunHot, 0.44]].forEach(([c, k], li) => {
    const ww = w * k, hh = h * k, n = 5, x0 = x - ww / 2;
    ctx.beginPath(); ctx.moveTo(x0, y);
    for (let i = 0; i < n; i++) {
      const cx = x0 + ((i + 0.5) / n) * ww + Math.sin(lt * 7 + i * 2 + seed + li) * ww * 0.07;
      const centre = 1 - Math.abs((i + 0.5) / n - 0.5) * 1.15;
      const th = hh * (0.55 + 0.45 * rnd(i + seed * 3 + li)) * centre * (0.86 + 0.14 * Math.sin(lt * 11 + i * 3 + seed));
      const vx = x0 + ((i + 1) / n) * ww, vy = y - hh * 0.22 * centre;
      ctx.quadraticCurveTo(cx - ww * 0.08, y - th * 0.55, cx + Math.sin(lt * 9 + i + seed) * ww * 0.05, y - th);
      ctx.quadraticCurveTo(cx + ww * 0.08, y - th * 0.45, i === n - 1 ? x0 + ww : vx, i === n - 1 ? y : vy);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
}
// ink smoke column rising from (x, y)
function smokeCol(x, y, h, lt, s = 1, wind = 60, a = 0.6, col = SMOKE) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < 10; i++) {
    const p = (lt * 0.45 + i / 10) % 1;
    ctx.globalAlpha = a * (1 - p * 0.7);
    ctx.beginPath(); ctx.arc(x + Math.sin(p * 4 + i) * 30 * s + p * wind, y - p * h, (44 + p * 120) * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// rising fire sparks
function sparks(x, y, lt, n = 16, spread = 300, h = 600) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const p = (lt * (0.7 + rnd(i) * 0.6) + rnd(i + 7)) % 1;
    ctx.globalAlpha = 1 - p; ctx.fillStyle = i % 3 ? G.sunHot : G.orange;
    const sz = 5 + rnd(i + 2) * 8;
    ctx.fillRect(x + (rnd(i + 3) - 0.5) * spread + Math.sin(lt * 3 + i) * 30, y - p * h, sz, sz);
  }
  ctx.restore();
}
// flat poster town house: body, tiled roof, arches (glowing when the house burns). gy = ground line
function house(x, gy, w, h, col, lt = 0, o = {}) {
  const dim = o.dim || 0, c = P.mix(col, G.ink, dim), rc = P.mix(o.roofCol || G.lateriteDk, G.ink, dim * 0.8);
  ctx.fillStyle = c; ctx.fillRect(x - w / 2, gy - h, w, h + 4);
  const rh = o.roof ?? w * 0.3;
  ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - w / 2 - 22, gy - h); ctx.lineTo(x - w / 2 + w * 0.16, gy - h - rh);
  ctx.lineTo(x + w / 2 - w * 0.16, gy - h - rh); ctx.lineTo(x + w / 2 + 22, gy - h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.mix(rc, G.ink, 0.4); ctx.lineWidth = 5;
  for (let k = 1; k <= 3; k++) { const f = k / 4, hw = lerp(w / 2 + 22, w / 2 - w * 0.16, f); ctx.beginPath(); ctx.moveTo(x - hw, gy - h - rh * f); ctx.lineTo(x + hw, gy - h - rh * f); ctx.stroke(); }
  const n = Math.max(1, Math.round(w / 105)), aw = (w / n) * 0.52, ah = Math.min(h * 0.42, 190);
  for (let i = 0; i < n; i++) {
    const ax = x - w / 2 + (i + 0.5) * (w / n);
    ctx.fillStyle = o.glow ? P.mix(G.orange, G.sunHot, 0.5 + 0.5 * Math.sin(lt * 13 + ax)) : P.mix(c, G.ink, 0.5);
    ctx.beginPath(); ctx.moveTo(ax - aw / 2, gy); ctx.lineTo(ax - aw / 2, gy - ah + aw / 2); ctx.arc(ax, gy - ah + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw / 2, gy); ctx.closePath(); ctx.fill();
    if (h > 260) { ctx.fillRect(ax - aw * 0.28, gy - h + 50, aw * 0.56, 56); }
  }
}
const TOWN = [[-80, 230, 300, G.laterite], [130, 200, 380, G.cream], [330, 230, 270, OCHRE], [540, 250, 400, G.laterite],
  [750, 220, 300, G.sand], [950, 210, 360, G.cream], [1150, 230, 280, OCHRE]];
// a street of houses; o.glow = set of indices burning, o.dim night tint, o.sc scale, o.dx shift
function town(gy, lt, o = {}) {
  const sc = o.sc ?? 1, dx = o.dx || 0;
  TOWN.forEach(([x, w, h, col], i) => {
    const hx = 540 + (x - 540) * sc + dx;
    house(hx, gy, w * sc, h * sc, col, lt, { dim: o.dim, glow: o.glow?.includes(i) });
  });
}
// roof top of TOWN house i (for placing flames)
const roofTop = (i, gy, sc = 1, dx = 0) => { const [x, w, h] = TOWN[i]; return [540 + (x - 540) * sc + dx, gy - h * sc - w * sc * 0.3]; };

// steamship, facing right (dir=1) or left (dir=-1). y = waterline. Draws its own funnel smoke. Returns funnel-top [x, y].
function steamer(x, y, s, lt, o = {}) {
  const dir = o.dir ?? 1, yb = y + Math.sin(lt * 1.8 + x * 0.01) * 6 * s, hull = o.hull || G.cream, fun = o.funnel || G.gold;
  const smk = o.smoke ?? 1, fx = -40, fy = -340;
  const wx = x + dir * (fx + 35) * s, wy = yb + fy * s;
  // smoke trail (behind the ship, rising)
  ctx.save(); ctx.fillStyle = o.smokeCol || '#3B3238';
  for (let i = 0; i < 8; i++) {
    const p = (lt * 0.55 + i / 8) % 1; ctx.globalAlpha = 0.78 * (1 - p) * smk;
    ctx.beginPath(); ctx.arc(wx - dir * p * 480 * s, wy - p * 230 * s + Math.sin(p * 6 + i) * 12 * s, (26 + p * 80) * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.save(); ctx.translate(x, yb); ctx.rotate(Math.sin(lt * 1.4 + x) * 0.015); ctx.scale(dir * s, s);
  // mast + pennant
  ctx.fillStyle = G.ink; ctx.fillRect(196, -330, 8, 230);
  if (o.pennant) { ctx.fillStyle = G.gold; ctx.beginPath(); ctx.moveTo(204, -330); ctx.lineTo(280, -312 + Math.sin(lt * 8) * 6); ctx.lineTo(204, -292); ctx.closePath(); ctx.fill(); }
  // funnel
  ctx.fillStyle = fun; ctx.fillRect(fx, fy, 70, 190); ctx.fillStyle = G.ink; ctx.fillRect(fx - 4, fy, 78, 26);
  // cabin
  ctx.fillStyle = o.cabin || P.mix(hull, G.ink, 0.12); ctx.fillRect(-200, -175, 330, 85);
  ctx.fillStyle = G.ink; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-170 + i * 52, -132, 12, 0, TAU); ctx.fill(); }
  // hull
  ctx.fillStyle = hull; ctx.beginPath(); ctx.moveTo(-300, -95); ctx.lineTo(340, -115); ctx.lineTo(270, 12); ctx.lineTo(-262, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.band || G.lateriteDk; ctx.beginPath(); ctx.moveTo(-278, -24); ctx.lineTo(292, -24); ctx.lineTo(270, 12); ctx.lineTo(-262, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
  return [wx, wy];
}
// curved clay roof tile (half pipe) on fire, centre (x,y)
function tile(x, y, s, rot, lt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  flame(0, -40, 150, 190, lt, 4);
  ctx.fillStyle = G.laterite; ctx.beginPath(); ctx.moveTo(-110, -50); ctx.quadraticCurveTo(0, -95, 110, -50); ctx.lineTo(90, 60); ctx.quadraticCurveTo(0, 25, -90, 60); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.lateriteDk; ctx.lineWidth = 9;
  for (const f of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(f * 200, -70 + Math.abs(f) * 30); ctx.lineTo(f * 165, 40 + Math.abs(f) * 20); ctx.stroke(); }
  ctx.restore();
}
// faceless people
const VOC = (x, y, s, lt, pose = 'stand', flip = false) => P.person(x, y, s, { col: G.gold, hat: 'turban', sash: G.cream, pose, t: lt, flip });
const SIVA = (x, y, s, lt, pose = 'stand', flip = false) => P.person(x, y, s, { col: G.orange, hat: 'turban', hatCol: G.cream, pose, t: lt, flip });
const COP = (x, y, s, lt, o = {}) => P.person(x, y, s, { col: G.navy, hat: 'cap', gun: true, pose: 'march', t: lt, ...o });

// the burning town at night (shared by the hook shots and the mini-map backdrop)
function burningTown(lt, o = {}) {
  P.bg(lt, { bands: SMOKY, sun: [o.mx ?? 780, 470, 120], sunCol: P.mix(G.crimson, G.sunHot, 0.25) });
  const dx = o.dx || 0;
  ctx.save(); ctx.globalAlpha = 0.9; town(1050, lt, { sc: 0.55, dx: dx * 0.4 - 60, dim: 0.55, glow: [1, 4] }); ctx.restore();
  [[1, 0.55, dx * 0.4 - 60], [4, 0.55, dx * 0.4 - 60]].forEach(([i, sc, d], k) => { const [fx, fy] = roofTop(i, 1050, sc, d); smokeCol(fx, fy, 700, lt + k, 0.8); flame(fx, fy + 10, 130, 210, lt, k + 2); });
  town(1330, lt, { dx, dim: 0.35, glow: o.glow || [0, 3, 5] });
  ctx.fillStyle = STREET; ctx.fillRect(-300, 1325, W + 600, 900);
}

export function buildA(add, cue) {
  const t = {
    why: Wd('why', 0), burn: Wd('burn', 0), y1908: Wd('1908', 0),
    aazhi: Wd('aazhi', 1), stop: Wd('stop', 1), two: Wd('two', 1), tvl: Wd('tirunelveli', 1),
    spark: Wd('spark', 2), chid: Wd('chidambaram', 2), who: Wd('who', 2), steam: Wd('steamships', 2), indian: Wd('indian', 2), british: Wd('british', 2), lines: Wd('lines', 2),
    march: Wd('march', 3), y1908b: Wd('1908', 3), he: Wd('he', 3), subra: Wd('subramania', 3), siva: Wd('siva', 3), arrested: Wd('arrested', 3),
    end: L(4),
  };
  const a2 = 1.1, a3 = 2.2, a4 = t.aazhi, a5 = t.two + 0.25, a6 = L(2) - 0.05, a7 = t.chid - 0.1, a8 = t.who - 0.1, a9 = t.british - 0.1;
  const a10 = L(3) - 0.05, a11 = t.he - 0.1, a12 = t.arrested - 0.15;

  // A1 · 0.0 ERUPTION: a tall flame column bursts out of the central roof, the ember shoots up, crimson flash + shake; WHY?
  add({ id: 'a1-erupt', at: 0, cam: [540, 1000], zoom: 0.1, note: 'flame column erupts from roof, ember shoots up, WHY?', draw: (lt) => {
    P.bg(lt, { bands: SMOKY, sun: [540, 520, 210], sunCol: P.mix(G.crimson, G.sunHot, 0.3) });
    const [sx, sy] = P.shk(lt, 0, 34, 0.55), [sx2, sy2] = P.shk(lt, t.burn, 14, 0.35);
    ctx.save(); ctx.translate(sx + sx2, sy + sy2);
    // far street, dim, a couple of small fires already
    town(1040, lt, { sc: 0.5, dx: -lt * 30, dim: 0.6, glow: [2, 5] });
    const [fx0, fy0] = roofTop(5, 1040, 0.5, -lt * 30); flame(fx0, fy0 + 8, 90, 150, lt, 1);
    // eruption: the column of smoke + fire out of the middle roof
    const gy = 1340, [rx, ry] = roofTop(3, gy);
    const up = lerp(0.72, 1, eo(clamp(lt / 0.3)));
    smokeCol(rx, ry - 400 * up, 900, lt + 0.6, 1.3, -40, 0.7);
    town(gy, lt, { dim: 0.25, glow: [3, 1, 4] });
    P.burst(rx, ry, lt, -0.12, { col: G.sunHot, r: 520, n: 16 });
    P.burst(rx, ry, lt, 0.02, { col: G.crimson, r: 340, n: 12 });
    flame(rx, ry + 20, 300 * (0.8 + 0.2 * up), 820 * up, lt, 0);
    flame(roofTop(1, gy)[0], roofTop(1, gy)[1] + 16, 150, 260 * eo(clamp((lt - 0.25) / 0.3)), lt, 3);
    sparks(rx, ry - 100, lt, 26, 360, 900);
    // the ember rockets up out of the column
    const ek = eo(clamp(lt / 0.9));
    ember(rx + Math.sin(lt * 7) * 26, ry - 120 - ek * 640, lt, 1.5);
    ctx.fillStyle = STREET; ctx.fillRect(-300, gy - 4, W + 600, 900);
    // flame light on the street
    ctx.save(); ctx.globalAlpha = 0.35 + 0.1 * Math.sin(lt * 14); ctx.fillStyle = G.orange; ctx.beginPath(); ctx.ellipse(rx, gy + 40, 420, 60, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.restore();
    P.flash((1 - clamp(lt / 0.16)) * 0.22, G.crimson);
    P.title('WHY?', 540, 300, 210, G.sunHot, { sc: P.pop(lt, t.why - 0.05, 0.3), rot: -0.05 });
    P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.9, dur: 1.4 }); cue(0.02, 'sizzle', { gain: 0.7, dur: 1.1 });
  cue(0.1, 'sparkle', { gain: 0.6 }); cue(t.why, 'pop', { gain: 0.6 }); cue(t.burn, 'thud', { gain: 0.6 });

  // A2 · crowd silhouettes rush past the camera in flame light; 1908 punches in
  add({ id: 'a2-crowd', at: a2, cam: [540, 900], zoom: 0.08, note: 'crimson crowd rushes past camera, flame light, 1908', draw: (lt) => {
    burningTown(lt + 0.5, { dx: -lt * 120 });
    [[0, 1330], [3, 1330]].forEach(([i, gy], k) => { const [fx, fy] = roofTop(i, gy, 1, -lt * 120); smokeCol(fx, fy, 800, lt + k * 0.4, 1); flame(fx, fy + 18, 200, 420, lt, k + 5); });
    sparks(540, 1000, lt, 18, 900, 700);
    // mid crowd marching left with raised arms
    for (let i = 0; i < 7; i++) {
      const x = 1250 + i * 150 - lt * 520, pose = i % 2 ? 'raise' : 'march';
      P.person(x, 1440, 0.72, { col: P.mix(G.crimson, G.ink, 0.15), hat: i % 3 === 0 ? 'turban' : 'none', hatCol: G.sand, pose, t: lt + i * 0.2, flip: true });
    }
    // foreground silhouettes rush past camera (orange rim light + crimson body)
    for (let i = 0; i < 3; i++) {
      const x = 1500 + i * 620 - lt * 1750, s = 2.5 + (i % 2) * 0.35;
      P.person(x + 14, 1960, s, { col: G.orange, hat: i === 1 ? 'turban' : 'none', hatCol: G.orange, pose: 'march', t: lt * 1.4 + i, flip: true });
      P.person(x, 1960, s, { col: G.crimsonDk, hat: i === 1 ? 'turban' : 'none', hatCol: G.sand, pose: 'march', t: lt * 1.4 + i, flip: true });
    }
    const k = t.y1908 - a2;
    P.burst(540, 420, lt, k, { col: G.crimson, r: 380, n: 14 });
    P.title('1908', 540, 420, 290, G.sunHot, { sc: P.pop(lt, k, 0.28), rot: -0.04 });
    P.flash(lt > k ? (1 - clamp((lt - k) / 0.14)) * 0.35 : 0, G.cream);
    P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.9 }); cue(a2 + 0.05, 'drum', { gain: 0.7 }); cue(a2 + 0.1, 'rumble', { gain: 0.6, dur: 1 });
  cue(a2 + 0.45, 'whoosh', { gain: 0.6, pan: -0.4 }); cue(t.y1908, 'slam', { gain: 0.9 });

  // A3 · a burning roof tile falls from a roof straight at the camera
  add({ id: 'a3-tile', at: a3, cam: [540, 950], zoom: 0.05, note: 'burning roof tile falls toward camera, 1908 holds', draw: (lt, d) => {
    burningTown(lt + 1.4, { dx: -140 - lt * 60, glow: [1, 2, 3, 5] });
    const [fx, fy] = roofTop(2, 1330, 1, -140 - lt * 60); flame(fx, fy + 18, 240, 520, lt, 8); smokeCol(fx, fy - 200, 700, lt, 1.1);
    sparks(fx, fy, lt, 20, 400, 800);
    P.title('1908', 540, 300, 170, G.sunHot, { rot: -0.04, a: 1 - clamp((lt - d + 0.25) / 0.2) });
    const k = clamp(lt / (d * 0.95)), kk = k * k;
    tile(lerp(fx + 40, 470, k), lerp(fy - 60, 1050, eio(k)), lerp(0.35, 7.5, kk * kk), lt * 4.5, lt);
    P.flash(clamp((lt - d + 0.12) / 0.12) * 0.6, G.crimson);
    P.grain(); P.border();
  } });
  cue(a3, 'zip', { gain: 0.6 }); cue(a3 + 0.1, 'whoosh', { gain: 0.8, dur: 0.6 }); cue(a3 + 0.62, 'thud', { gain: 0.9 });

  // A4 · "Aazhi thirty eight, stop two": burning town behind + mini map card + STOP 2/38 ticket
  add({ id: 'a4-mini', at: a4, cam: [540, 900], zoom: 0.05, note: 'burning town + mini map card + STOP 2/38 ticket', draw: (lt, d) => {
    burningTown(lt + 2.2, { dx: -200 - lt * 40 });
    const [fx, fy] = roofTop(3, 1330, 1, -200 - lt * 40); smokeCol(fx, fy, 800, lt, 1.1); flame(fx, fy + 18, 220, 480, lt, 2);
    sparks(540, 1100, lt, 14, 900, 700);
    P.flash(0.3, G.ink);
    drawMini(ctx, TNS.TN, { ep: 2, lt, d, y: 720, h: 660 });
    P.ticket(540, 1270, lt, t.stop - a4, 2);
    P.grain(); P.border();
  } });
  cue(a4, 'whoosh', { gain: 0.7 }); cue(a4 + 0.3, 'sparkle', { gain: 0.6 }); cue(t.stop, 'pop', { gain: 0.8 }); cue(t.stop + 0.3, 'tock', { gain: 0.8 });

  // A5 · series map zooms into Tirunelveli district
  add({ id: 'a5-zoom', at: a5, zoom: 0.03, note: 'drawZoom to Tirunelveli', draw: (lt, d) => { drawZoom(ctx, TNS.TN, { ep: 2, lt, d }); } });
  cue(a5, 'whoosh', { gain: 0.7 }); cue(a5 + 0.45, 'sparkle', { gain: 0.7 }); cue(a5 + 0.8, 'bell', { gain: 0.6 });

  // A6 · "The spark": Tuticorin harbour poster, the Swadeshi steamship slides in; the ember is born in its funnel smoke
  add({ id: 'a6-harbour', at: a6, cam: [560, 950], zoom: 0.08, note: 'harbour, Swadeshi ship slides in, ember born in smoke, ILLUSTRATION', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [300, 700, 200] });
    P.hills(960, G.hill2, 6, 50);
    // distant quay town
    ctx.save(); ctx.globalAlpha = 0.9; town(1010, lt, { sc: 0.32, dx: -260, dim: 0.15 }); ctx.restore();
    P.sea(1000, lt, { amp: 10, gap: 70, cols: [G.sea2, G.sea1] });
    const sx = 600 + sl(lt, 0, 0.7, 700) - lt * 40;
    const [wx, wy] = steamer(sx, 1190, 1.05, lt, { pennant: true });
    P.sea(1220, lt, { amp: 10, gap: 60, cols: [G.sea1, G.sea0] });
    // stone quay foreground with bollards
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1360, W + 600, 700); ctx.fillStyle = G.laterite; ctx.fillRect(-300, 1340, W + 600, 34);
    ctx.fillStyle = G.ink; for (const bx of [140, 520, 900]) { ctx.beginPath(); ctx.roundRect(bx - 22, 1290, 44, 60, 10); ctx.fill(); }
    // the ember: born at lt .25 in the funnel smoke, drifts up
    const ek = clamp((lt - 0.25) / 0.5), ep = 0.25 + ek * 0.15;
    if (lt > 0.25) {
      const ex = wx - ep * 480 * 1.05, ey = wy - ep * 230 * 1.05;
      P.burst(ex, ey, lt, 0.25, { col: G.sunHot, r: 120, n: 10 });
      ember(ex, ey, lt, 1.3 * eob(clamp((lt - 0.25) / 0.3)));
    }
    P.tag('ILLUSTRATION', 540, 220, lt, 0.12, { size: 40, bg: G.ink, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.8 }); cue(a6 + 0.12, 'tock', { gain: 0.5 }); cue(a6 + 0.25, 'sparkle', { gain: 0.8 }); cue(a6 + 0.1, 'bubbles', { gain: 0.4, dur: 0.9 });

  // A7 · V.O. Chidambaram Pillai: the gold turbaned figure rises onto the quay in front of his ship
  add({ id: 'a7-voc', at: a7, cam: [430, 1050], zoom: 0.1, note: 'gold turbaned figure on quay before the ship, V.O. CHIDAMBARAM PILLAI', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, '#F2B465', G.sky2], sun: [820, 620, 230], sunCol: G.sun });
    P.sea(1080, lt, { amp: 8, gap: 60, cols: [G.sea2, G.sea1] });
    // the ship's flank behind him, gliding
    const [wx, wy] = steamer(830 - lt * 60, 1150, 1.45, lt, { pennant: true });
    const ep = 0.42;
    ember(wx - ep * 480 * 1.45 + Math.sin(lt * 3) * 10, wy - ep * 230 * 1.45, lt, 1.2);
    P.sea(1180, lt, { amp: 8, gap: 60, cols: [G.sea1, G.sea0] });
    ctx.fillStyle = G.sandDk; ctx.fillRect(-300, 1330, W + 600, 700); ctx.fillStyle = G.sand; ctx.fillRect(-300, 1310, W + 600, 40);
    // cargo crates
    const cr = sl(lt, 0.1, 0.4, -500);
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(40 + cr, 1190, 150, 130); ctx.fillStyle = OCHRE; ctx.fillRect(70 + cr, 1080, 120, 112);
    ctx.strokeStyle = G.ink; ctx.lineWidth = 6; ctx.strokeRect(40 + cr, 1190, 150, 130); ctx.strokeRect(70 + cr, 1080, 120, 112);
    const up = sl(lt, 0, 0.45, 520);
    VOC(400, 1360 + up, 1.6, lt, lt > 0.5 ? 'point' : 'stand');
    P.tag('V.O. CHIDAMBARAM PILLAI', 540, 250, lt, t.chid - a7, { size: 50, bg: G.gold, fg: G.ink });
    P.tag('TUTICORIN', 540, 380, lt, t.chid - a7 + 0.45, { size: 40, bg: G.sea0, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a7, 'whoosh', { gain: 0.7 }); cue(a7 + 0.2, 'thud', { gain: 0.5 }); cue(t.chid, 'pop', { gain: 0.8 }); cue(t.chid + 0.45, 'tock', { gain: 0.6 });

  // A8 · "who ran Indian steamships": the cream-hulled ship crosses the frame big, gold funnel smoking; SWADESHI STEAMSHIPS
  add({ id: 'a8-steam', at: a8, cam: [540, 1000], zoom: 0.08, note: 'Swadeshi steamship crosses big, SWADESHI STEAMSHIPS', draw: (lt) => {
    P.bg(lt, { bands: DAYB, sun: [820, 520, 160] });
    P.hills(1000, G.hill1, 9, 40);
    ctx.save(); ctx.globalAlpha = 0.85; town(1030, lt, { sc: 0.28, dx: 260 - lt * 30, dim: 0.1 }); ctx.restore();
    P.sea(1030, lt, { amp: 10, gap: 60, cols: [G.sea2, G.sea1] });
    const sx = lerp(-420, 520, eo(clamp(lt / 0.8))) + lt * 50;
    // wake
    ctx.save(); ctx.strokeStyle = G.foam; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const p = (lt * 1.5 + i / 4) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.moveTo(sx - 430 - p * 300, 1250 + i * 18); ctx.lineTo(sx - 300 - p * 200, 1250 + i * 18); ctx.stroke(); }
    ctx.restore();
    const [wx, wy] = steamer(sx, 1250, 1.6, lt, { pennant: true });
    ember(wx - 0.3 * 480 * 1.6, wy - 0.3 * 230 * 1.6 + Math.sin(lt * 4) * 12, lt, 1.4);
    P.sea(1270, lt, { amp: 12, gap: 70, cols: [G.sea1, G.sea0] });
    P.foam(1275, lt);
    P.tag('INDIAN-OWNED', 540, 380, lt, t.indian - a8, { size: 40, bg: G.ink, rot: 0.03 });
    P.tag('SWADESHI STEAMSHIPS', 540, 250, lt, t.steam - a8, { size: 56, bg: G.gold, fg: G.ink });
    P.grain(); P.border();
  } });
  cue(a8, 'slide', { gain: 0.8, dur: 0.8 }); cue(a8 + 0.1, 'whoosh', { gain: 0.6 }); cue(t.indian, 'tock', { gain: 0.5 }); cue(t.steam, 'pop', { gain: 0.8 });
  cue(a8 + 0.3, 'bubbles', { gain: 0.4, dur: 1.2 });

  // A9 · "against British lines": navy British steamers loom bigger behind; the two lines race; BRITISH LINES
  add({ id: 'a9-race', at: a9, cam: [540, 1000], zoom: 0.1, note: 'navy British steamers loom, the ships race, BRITISH LINES', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [860, 560, 170] });
    P.sea(900, lt, { amp: 10, gap: 60, cols: [G.sea2, G.sea1] });
    // British: big navy hulls with cream funnels, growing as they loom
    const loom = eo(clamp(lt / 0.7));
    steamer(lerp(-300, 280, loom) + lt * 60, 1040, lerp(0.8, 1.7, loom), lt, { hull: G.navy, funnel: G.cream, band: G.ink, cabin: '#3A4A70', smokeCol: SMOKE });
    steamer(lerp(-500, -120, loom) + lt * 60, 960, lerp(0.5, 1.0, loom), lt + 1, { hull: G.navy, funnel: G.cream, band: G.ink, cabin: '#3A4A70', smokeCol: SMOKE });
    P.sea(1080, lt, { amp: 12, gap: 70, cols: [G.sea1, G.sea0] });
    // speed streaks
    ctx.save(); ctx.fillStyle = G.foam;
    for (let i = 0; i < 9; i++) { const p = (lt * 2.2 + rnd(i)) % 1; ctx.globalAlpha = 0.7 * (1 - p); ctx.fillRect(W + 100 - p * 1500, 1120 + rnd(i + 4) * 280, 160, 8); }
    ctx.restore();
    // Swadeshi ship in front, holding its own
    const [wx, wy] = steamer(640 + Math.sin(lt * 2) * 20 + lt * 30, 1340, 1.15, lt, { pennant: true });
    ember(wx - 0.32 * 480 * 1.15, wy - 0.32 * 230 * 1.15, lt, 1.2);
    P.sea(1360, lt, { amp: 10, gap: 70, cols: [G.sea0] });
    P.tag('BRITISH LINES', 540, 240, lt, 0.12, { size: 64, bg: G.navy });
    P.title('VS', 540, 380, 90, G.cream, { sc: P.pop(lt, t.lines - a9, 0.3) });
    P.brushWipe((lt - (d - 0.26)) / 0.5, G.navy);
    P.grain(); P.border();
  } });
  cue(a9, 'whoosh', { gain: 0.8 }); cue(a9 + 0.1, 'rumble', { gain: 0.5, dur: 1 }); cue(a9 + 0.12, 'pop', { gain: 0.7 }); cue(t.lines, 'tock', { gain: 0.6 });
  cue(a10 - 0.25, 'zip', { gain: 0.6 });

  // A10 · MARCH 1908: a calendar card drops over the street; navy police march in at the far end
  add({ id: 'a10-march', at: a10, cam: [540, 900], zoom: 0.08, note: 'MARCH 1908 calendar card drops, police march into the street', draw: (lt) => {
    P.bg(lt, { bands: [G.sky2, G.sky3, '#8A3A2C'], sun: [540, 760, 190] });
    town(1300, lt, { dx: -lt * 50, dim: 0.12 });
    ctx.fillStyle = G.sandDk; ctx.fillRect(-300, 1296, W + 600, 900);
    // police row marching in from the right
    const pin = sl(lt, 0.15, 0.7, 700);
    for (let i = 0; i < 5; i++) COP(520 + i * 120 + pin - lt * 70, 1460, 0.62, lt + i * 0.13, { flip: true });
    // calendar card
    const k = t.march - a10, drop = -900 * (1 - eob(clamp((lt - k + 0.1) / 0.4)));
    ctx.save(); ctx.translate(540, 560 + drop); ctx.rotate(-0.05 + Math.sin(lt * 2) * 0.01);
    ctx.fillStyle = G.ink; ctx.fillRect(-300 + 14, -260 + 16, 600, 520);
    ctx.fillStyle = G.cream; ctx.fillRect(-300, -260, 600, 520);
    ctx.fillStyle = G.crimson; ctx.fillRect(-300, -260, 600, 160);
    ctx.fillStyle = G.ink; for (const rx of [-180, 180]) { ctx.beginPath(); ctx.arc(rx, -260, 20, 0, TAU); ctx.fill(); }
    P.title('MARCH', 0, -178, 104, G.cream, { shadow: G.crimsonDk, track: 8 });
    P.title('1908', 0, 80, 220, G.ink, { shadow: null, sc: P.pop(lt, t.y1908b - a10, 0.3) });
    ctx.restore();
    P.grain(); P.border();
  } });
  cue(t.march - 0.1, 'whoosh', { gain: 0.7 }); cue(t.march + 0.3, 'thud', { gain: 0.8 }); cue(t.y1908b, 'pop', { gain: 0.8 });
  cue(a10 + 0.3, 'drum', { gain: 0.5 }); cue(a10 + 0.7, 'drum', { gain: 0.5 });

  // A11 · police close in from both sides on the gold figure and the orange figure (SUBRAMANIA SIVA)
  add({ id: 'a11-closein', at: a11, cam: [540, 1100], zoom: 0.12, note: 'navy police close in on gold + orange figures, SUBRAMANIA SIVA', draw: (lt) => {
    P.bg(lt, { bands: ['#8A3A2C', '#6B3A2E', '#3A2A33'], sun: [540, 680, 150], sunCol: P.mix(G.sun, G.crimson, 0.3) });
    town(1250, lt, { sc: 0.8, dim: 0.45 });
    ctx.fillStyle = STREET; ctx.fillRect(-300, 1246, W + 600, 900);
    // spotlight pool on the two
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = G.sun; ctx.beginPath(); ctx.ellipse(540, 1440, 330, 70, 0, 0, TAU); ctx.fill(); ctx.restore();
    VOC(430, 1440, 1.25, lt);
    SIVA(660, 1440, 1.25, lt, 'stand', true);
    const c = eo(clamp(lt / 1.2));
    for (let i = 0; i < 2; i++) {
      COP(lerp(-120 - i * 170, 230 - i * 150, c), 1470 + i * 10, 1.2 - i * 0.08, lt + i * 0.3);
      COP(lerp(1200 + i * 170, 860 + i * 150, c), 1470 + i * 10, 1.2 - i * 0.08, lt + i * 0.3 + 0.1, { flip: true });
    }
    P.tag('SUBRAMANIA SIVA', 640, 330, lt, t.subra - a11, { size: 54, bg: G.orange, fg: G.ink });
    P.tag('V.O.C.', 380, 470, lt, 0.1, { size: 44, bg: G.gold, fg: G.ink, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a11, 'whoosh', { gain: 0.6 }); cue(a11 + 0.15, 'drum', { gain: 0.6 }); cue(a11 + 0.5, 'drum', { gain: 0.6 }); cue(a11 + 0.85, 'drum', { gain: 0.6 });
  cue(t.subra, 'pop', { gain: 0.7 }); cue(a11 + 0.1, 'tock', { gain: 0.5 });

  // A12 · ARRESTED: an iron bar gate slams down over the two figures, ARRESTED stamp, shake
  add({ id: 'a12-arrest', at: a12, cam: [540, 1000], zoom: 0.08, note: 'bar gate slams down over gold + orange, ARRESTED stamp', draw: (lt, d) => {
    const hit = t.arrested - a12 + 0.05, [sx, sy] = P.shk(lt, hit, 30, 0.5);
    P.bg(lt, { bands: SMOKY, sun: [540, 600, 170], sunCol: P.mix(G.sun, G.crimson, 0.35) });
    ctx.save(); ctx.translate(sx, sy);
    town(1250, lt, { sc: 0.8, dim: 0.55, dx: lt * 30 });
    ctx.fillStyle = STREET; ctx.fillRect(-300, 1246, W + 600, 900);
    VOC(420, 1450, 1.45, lt);
    SIVA(670, 1450, 1.45, lt, 'stand', true);
    COP(120, 1480, 1.5, 0, { pose: 'stand' }); COP(960, 1480, 1.5, 0, { pose: 'stand', flip: true });
    // gate drops from above
    const g = lt < hit ? -1500 * (1 - eio(clamp(lt / hit))) * 1 : Math.sin((lt - hit) * 30) * 22 * Math.exp(-(lt - hit) * 9);
    ctx.save(); ctx.translate(0, g);
    ctx.fillStyle = G.ink;
    for (let x = 90; x <= 1000; x += 100) ctx.fillRect(x - 14, -300, 28, 1780);
    ctx.fillRect(-300, 380, W + 600, 34); ctx.fillRect(-300, 1060, W + 600, 34);
    ctx.fillStyle = '#4A4450'; for (let x = 90; x <= 1000; x += 100) ctx.fillRect(x - 14, -300, 7, 1780);
    ctx.restore();
    P.burst(540, 1080, lt, hit, { col: G.orange, r: 520, n: 16 });
    ctx.restore();
    P.flash(lt > hit ? (1 - clamp((lt - hit) / 0.15)) * 0.55 : 0, G.cream);
    // ARRESTED stamp slams
    const sk = clamp((lt - hit - 0.08) / 0.18);
    if (sk > 0) {
      const sc = lerp(2.4, 1, eo(sk));
      ctx.save(); ctx.translate(540, 560); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sk * 2);
      ctx.fillStyle = 'rgba(246,236,210,0.88)'; ctx.fillRect(-360, -100, 720, 200);
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 14; ctx.strokeRect(-340, -82, 680, 164);
      P.title('ARRESTED', 0, 6, 118, G.crimson, { shadow: null, track: 6 });
      ctx.restore();
    }
    P.brushWipe((lt - (d - 0.22)) / 0.45, G.crimsonDk);
    P.grain(); P.border();
  } });
  cue(a12, 'zip', { gain: 0.5 }); cue(t.arrested + 0.05, 'slam', { gain: 1 }); cue(t.arrested + 0.06, 'thud', { gain: 0.8 }); cue(t.arrested + 0.15, 'slam', { gain: 0.7 });
  cue(t.arrested + 0.1, 'rumble', { gain: 0.5, dur: 0.8 });
}

