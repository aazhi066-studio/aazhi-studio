// Part B: lines 5-9 (L(5) .. L(10)).  AAZHI 38 #22 The Nilgiris (the Chinese convicts of the 1860s).
// b1-labour   cold wet hillside in slanting rain: a diagonal terrace path is being cut up across a dark slope by a staggered line
//             of faceless convicts (pose 'dig'), the cut stops at the lead digger; a small khaki/red-turban guard stands far right,
//             arms down; layered blue ridges + mist; slow sideways pan (COLD. WET. HARD.).
// b2-cinchona bright morning estate: neat curved contour rows of young cinchona saplings spread over a green ridge under a pale
//             sky, two big foreground saplings (red-veined leaves, pink-white flower clusters) frame it, small convicts plant
//             in the mid rows (SOME SAY, then CINCHONA / QUININE TREE).
// b3-escape   lockScene open: the barrack door stands open in the night mist, lock hanging loose; brush wipe to a moonlit ridge:
//             a tiny barrack with an open lit doorway lower left, small faceless figures run up the ridge line (ESCAPED).
// b4-fight    night forest edge lit by an off-frame torch: long dark shadows of running figures (bare heads) and turbaned
//             police shapes stretch across the lit ground and up tree trunks, meet in the middle; one orange star burst + dust +
//             shake on 'fought'. Shadows only; no weapons, no bodies (A GAZETTEER SAYS, FOUGHT).
// b5-caught   grey dawn: lockScene, the shackle swings shut on 'caught'; brush wipe to the same door years later: faded warm
//             light, grass + creeper grown over the threshold, motes (SENTENCES OVER).
//
// export saplingScene(lt, o = {})  full-frame scene (call it as the whole draw of a shot). Dusk close-up on wet grass: a rusted
//   iron padlock lies on its side with its shackle sprung open; a cinchona sapling grows up from behind it, through the open
//   shackle loop. Layered blue hills + mist behind, rose dusk sky.
//   Options (all optional):
//     o.grow    0..1  0.1 = a tiny curled sprout poking through the shackle; 0.5 = a young sapling with red-veined leaves;
//                     1 = a small full tree with pink-white flower clusters                                    (default 0.1)
//     o.dark    0..1  night: sky to deep blue with stars + moon, everything darker (the tree stays readable)   (default 0)
//     o.gold    0..1  warm golden back-glow behind the tree + gold rim wash (for the family-tree payoff)        (default 0)
//     o.tremble 0..1  extra leaf/sprout tremble (silent beat)                                                 (default 0.4)
//     o.behind  fn(lt) called after the sky + far hills are painted, before the near slope (e.g. lamp-lit village windows)
//     o.frame   bool  finish with vignette + grain + border                                                    (default true)
//   Screen anchors: SAPLING.lock = padlock centre, SAPLING.base = stem base, SAPLING.top(g) = approx top of the tree.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { lockScene, drawConvict } from './shots_a.js';

// ---------- episode colour code ----------
const HD = '#2F4858', HM = '#4F6D7A', HF = '#8FA9B5', MIST = '#E4ECEF', SHOLA = '#2E4A3A', EST = '#5E8C4A';
const SKY = '#C9D8DF', ROSE = '#E7B9A6', TIMBER = '#4A3A2E', WALL = '#E6E0D2', IRON = '#3B3F45', RUST = '#9A4E2C';
const CON = '#6E7F8C', KHAKI = '#B59A64', TURBAN = '#7A2430', LAMP = '#F3C66B', EARTH = '#6B5646', NIGHT = '#141E33';
const LEAF = '#4C7A3D', LEAF2 = '#5E8C4A', LEAFR = '#8E3B2E', VEIN = '#B2413A', FLW = '#F2C4CF', FLW2 = '#FFF3EE', BARK = '#4A3A2E';
export const SAPLING = { lock: [500, 1340], base: [433, 1250], top: (g) => [433, 1250 - lerp(290, 900, eo(clamp(g)))] };

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
// soft translucent mist band drifting sideways
function mist(y, lt, a = 0.35, speed = 12, seed = 1, h = 70, col = MIST) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 7; i++) {
    const x = ((rnd(i + seed) * 1700 + lt * speed * (0.7 + rnd(i * 2 + seed) * 0.6)) % 1700) - 300;
    oval(x, y + Math.sin(lt * 0.5 + i) * 8 + (rnd(i * 3 + seed) - 0.5) * h, 260 + rnd(i * 5 + seed) * 220, h * (0.5 + rnd(i * 7) * 0.5), col);
  }
  ctx.fillStyle = col; ctx.globalAlpha = a * 0.5; ctx.fillRect(-300, y - h * 0.25, W + 600, h * 0.5);
  ctx.restore();
}
function rain(lt, n = 90, a = 0.35, col = '#DDE6EA') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = 1500 + rnd(i * 3) * 700, y = ((rnd(i) * (H + 300) + lt * sp) % (H + 300)) - 150, x = ((rnd(i + 40) * (W + 400) - (y * 0.25)) % (W + 400) + W + 400) % (W + 400) - 200;
    ctx.globalAlpha = a * (0.4 + 0.6 * rnd(i * 7)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 22, y + 80); ctx.stroke();
  }
  ctx.restore();
}
function motes(lt, n = 24, seed = 5, a = 0.5, y0 = 200, h = 1200, rgb = '246,236,210') {
  for (let i = 0; i < n; i++) {
    const x = (rnd(i + seed) * W + lt * (10 + rnd(i * 3) * 18)) % W, y = y0 + rnd(i * 2.2 + seed) * h + Math.sin(lt * 0.9 + i) * 18;
    ctx.fillStyle = `rgba(${rgb},${a * (0.4 + 0.6 * rnd(i * 5))})`; ctx.fillRect(x, y, 5, 5);
  }
}
function puff(x, y, lt, t0, o = {}) { // dust puffs bursting from (x, y)
  const dur = o.dur || 1.2, k = (lt - t0) / dur; if (lt < t0 || k >= 1) return;
  ctx.save();
  for (let i = 0; i < (o.n || 8); i++) {
    const a = (o.dir ?? -Math.PI / 2) + (rnd(i + t0 * 3) - 0.5) * (o.spread ?? 3), dd = (o.r || 160) * eo(k) * (0.5 + 0.7 * rnd(i * 3 + t0));
    ctx.globalAlpha = (1 - k) * (o.a ?? 0.6);
    disc(x + Math.cos(a) * dd, y + Math.sin(a) * dd * 0.6 - k * 40, (24 + rnd(i * 5) * 28) * (0.6 + k) * (o.s ?? 1), o.col || '#C9B08A');
  }
  ctx.restore();
}
function grassTufts(y0, y1, n, lt, col, seed = 1, hgt = 60, sway = 1) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 1.7 + seed) * (W + 100) - 50, y = lerp(y0, y1, rnd(i * 2.9 + seed)), h = hgt * (0.6 + rnd(i * 4.1 + seed) * 0.8) * (0.6 + 0.4 * (y - y0) / Math.max(1, y1 - y0));
    const sw = Math.sin(lt * 1.6 + i) * 8 * sway;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + k * 10 - 7, y); ctx.quadraticCurveTo(x + k * 14, y - h * 0.6, x + k * 18 + sw, y - h * (k ? 0.8 : 1)); ctx.lineTo(x + k * 10 + 7, y); ctx.closePath(); ctx.fill(); }
  }
}

// ---------- cinchona: leaf, flower cluster, branching tree ----------
function leaf(x, y, ang, sz, red = false, sh = 0) {
  if (sz < 1.5) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sz * 0.55, -sz * 0.42, sz * 1.25, 0); ctx.quadraticCurveTo(sz * 0.55, sz * 0.42, 0, 0); ctx.closePath();
  ctx.fillStyle = red ? LEAFR : (sh ? LEAF2 : LEAF); ctx.fill();
  ctx.strokeStyle = VEIN; ctx.lineWidth = Math.max(1.2, sz * 0.045); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sz * 1.1, 0); ctx.stroke(); // red midvein (cinchona's red-veined leaf)
  if (sz > 22) { ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(1, sz * 0.022); for (let i = 1; i < 4; i++) { const u = i * 0.26 * sz; ctx.beginPath(); ctx.moveTo(u, 0); ctx.lineTo(u + sz * 0.16, -sz * 0.17); ctx.moveTo(u, 0); ctx.lineTo(u + sz * 0.16, sz * 0.17); ctx.stroke(); } }
  ctx.restore();
}
function flowers(x, y, s, k, lt, seed) {
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) {
    const a = rnd(i + seed) * TAU, r = (6 + rnd(i * 3 + seed) * 20) * s * k;
    disc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 - 6 * s * k + Math.sin(lt * 2 + i) * 1.2, (5 + rnd(i * 7 + seed) * 5) * s * k, i % 3 ? FLW : FLW2);
  }
  disc(x, y - 6 * s * k, 4 * s * k, '#D98AA0');
}
// recursive cinchona tree; base (x, y), scale s, growth g 0..1, trem = tremble amount. Pure function of (g, lt).
export function cinTree(x, y, s, g, lt, o = {}) {
  g = clamp(g); if (g <= 0.005) return;
  const trem = o.tremble ?? 0.4, MAXD = o.depth ?? 5, bark = o.bark || BARK;
  const leaves = [], blooms = [];
  const fk = clamp((g - 0.66) / 0.26);
  // trunk: a curling sprout when young, straightening as it grows
  const tl = 360 * s * lerp(0.82, 1, clamp(g / 0.6)) * clamp(g / 0.04), curl = 1.15 * (1 - clamp((g - 0.06) / 0.3));
  const tw = lerp(7, 34, eo(clamp(g / 0.95))) * s;
  let px = x, py = y, ang = -Math.PI / 2 + Math.sin(lt * 0.9) * 0.015;
  const pts = [[px, py]];
  for (let i = 1; i <= 10; i++) {
    const u = i / 10; ang += (curl * u * u * 0.55) + Math.sin(lt * 2.3 + i) * 0.006 * trem * (1 + 3 * (1 - clamp(g / 0.3)));
    px += Math.cos(ang) * tl / 10; py += Math.sin(ang) * tl / 10; pts.push([px, py]);
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const stemCol = g < 0.3 ? P.mix('#6F9A4E', bark, clamp(g / 0.3)) : bark;
  for (let i = 1; i < pts.length; i++) { ctx.strokeStyle = stemCol; ctx.lineWidth = tw * lerp(1, 0.55, i / 10); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
  // sprout leaves along the young stem
  const tip = pts[10], sk = 1 - clamp((g - 0.35) / 0.3);
  if (g < 0.65) {
    const ls = lerp(30, 56, clamp(g / 0.3)) * s * clamp(g / 0.06);
    leaves.push([tip[0], tip[1], ang - 0.7 + Math.sin(lt * 3.1) * 0.08 * trem, ls * sk, false, 0]);
    leaves.push([tip[0], tip[1], ang + 0.7 + Math.PI * 0 + Math.sin(lt * 2.7 + 1) * 0.08 * trem, ls * 0.85 * sk, g > 0.2, 1]);
    const m = pts[5]; leaves.push([m[0], m[1], -Math.PI / 2 - 1.2 + Math.sin(lt * 2.2) * 0.05 * trem, ls * 0.9 * clamp((g - 0.08) / 0.1) * sk, false, 1]);
    leaves.push([m[0], m[1], -Math.PI / 2 + 1.2 + Math.PI * 0 + Math.sin(lt * 2.0) * 0.05 * trem, ls * 0.8 * clamp((g - 0.12) / 0.1) * sk, true, 0]);
  }
  // branches
  function br(bx, by, a, len, w, d, id) {
    const birth = 0.14 + (d - 1) * 0.135 + rnd(id * 1.37) * 0.04, q = eo(clamp((g - birth) / 0.24));
    if (q <= 0) return;
    const sway = Math.sin(lt * (1.1 + d * 0.3) + id) * 0.012 * d * (0.5 + trem);
    const aa = a + sway, l = len * q, ex = bx + Math.cos(aa) * l, ey = by + Math.sin(aa) * l;
    ctx.strokeStyle = bark; ctx.lineWidth = Math.max(2, w * q); ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2 + Math.sin(id) * 8 * s, (by + ey) / 2, ex, ey); ctx.stroke();
    const lk = clamp((g - birth - 0.04) / 0.2), ls = (d >= 3 ? 58 : 62) * s * lk;
    if (d >= 2 || g < 0.8) {
      for (let j = 0; j < 3; j++) {
        const u = 0.45 + j * 0.27, lx = bx + Math.cos(aa) * l * u, ly = by + Math.sin(aa) * l * u, side = (j + d) % 2 ? 1 : -1;
        leaves.push([lx, ly, aa + side * (0.9 + rnd(id + j) * 0.4) + Math.sin(lt * 2 + id + j) * 0.05 * (0.5 + trem), ls * (0.75 + rnd(id * 3 + j) * 0.4), rnd(id * 5 + j) < 0.16, j % 2]);
      }
    }
    if (d >= MAXD) { leaves.push([ex, ey, aa + Math.sin(lt * 2.4 + id) * 0.06, ls, false, 1]); blooms.push([ex, ey, id]); return; }
    const n = d === 1 ? 3 : 2;
    for (let c = 0; c < n; c++) {
      const spread = n === 3 ? (c - 1) * 0.62 : (c ? 1 : -1) * (0.36 + rnd(id * 7 + c) * 0.22);
      let na = a + spread; na = lerp(na, -Math.PI / 2, 0.22);
      br(ex, ey, na, len * (0.74 + rnd(id * 11 + c) * 0.08), w * 0.66, d + 1, id * 3 + c + 1);
    }
  }
  // the trunk forks from about 70% up once the sapling is old enough
  const fp = pts[7];
  br(fp[0], fp[1], -Math.PI / 2 - 0.5, 230 * s, tw * 0.7, 1, 2);
  br(tip[0], tip[1], -Math.PI / 2 + 0.05, 230 * s, tw * 0.7, 1, 5);
  br(pts[8][0], pts[8][1], -Math.PI / 2 + 0.55, 210 * s, tw * 0.6, 1, 9);
  ctx.restore();
  // leaves then flower clusters on top
  leaves.forEach(([lx, ly, la, ls, red, sh]) => leaf(lx, ly, la, ls, red, sh));
  if (fk > 0) blooms.forEach(([bx, by, id]) => flowers(bx, by, s * 1.2, fk * (0.7 + 0.3 * rnd(id)), lt, id));
}
// a tiny estate sapling (rows)
function seedling(x, y, s, lt, i) {
  ctx.strokeStyle = '#3E4F2E'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 40 * s); ctx.stroke();
  const sw = Math.sin(lt * 1.5 + i) * 0.06;
  leaf(x, y - 38 * s, -Math.PI / 2 - 0.9 + sw, 24 * s, i % 5 === 0, 0); leaf(x, y - 38 * s, -Math.PI / 2 + 0.9 + sw, 22 * s, false, 1);
  leaf(x, y - 20 * s, -Math.PI / 2 - 1.4 + sw, 18 * s, false, 1); leaf(x, y - 20 * s, -Math.PI / 2 + 1.4 + sw, 18 * s, i % 4 === 1, 0);
  if (i % 3 === 0) { disc(x - 2 * s, y - 46 * s, 5 * s, FLW); disc(x + 4 * s, y - 50 * s, 4 * s, FLW2); }
}

// ---------- the rusted padlock lying in grass ----------
function rustyLock(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1); ctx.scale(s, s);
  oval(14, 118, 190, 30, 'rgba(0,0,0,0.35)');
  // shackle: sprung open (right leg out of its hole), drawn by drawShackle after the sapling so the stem threads through it
  rrect(-150, -110, 300, 230, 46, IRON);
  rrect(-150, -110, 300, 40, 30, P.mix(IRON, '#8A949C', 0.35));
  // rust blooms
  [[-90, 40, 70, 46], [60, -40, 56, 34], [100, 70, 46, 40], [-30, -70, 40, 18], [-120, -20, 26, 40]].forEach(([rx, ry, a, b], i) => oval(rx, ry, a, b, i % 2 ? RUST : P.mix(RUST, '#6A3420', 0.4), i * 0.6));
  for (let i = 0; i < 18; i++) disc(-130 + rnd(i * 3.3) * 260, -90 + rnd(i * 5.1) * 190, 3 + rnd(i) * 7, i % 3 ? RUST : '#B8693F');
  // keyhole
  disc(0, 10, 20, '#1B1D20'); poly([[-10, 18], [10, 18], [14, 70], [-14, 70]], '#1B1D20');
  // wet highlight
  ctx.save(); ctx.globalAlpha = 0.35; rrect(-120, -96, 110, 12, 6, '#DDE6EA'); ctx.restore();
  ctx.restore();
}
function drawShackle(x, y, s, part) {
  // part 'back' = the right leg (behind the stem), 'front' = the arch + left leg (in front of the stem)
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1); ctx.scale(s, s);
  ctx.translate(-92, -100); ctx.rotate(-0.25); ctx.translate(92, 0); // swung open about the left leg
  ctx.lineCap = 'round'; ctx.strokeStyle = P.mix(IRON, '#59606A', 0.4); ctx.lineWidth = 36;
  if (part === 'back') { ctx.beginPath(); ctx.moveTo(92, -150); ctx.lineTo(92, -60); ctx.stroke(); ctx.strokeStyle = RUST; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(92, -110); ctx.lineTo(92, -70); ctx.stroke(); }
  else {
    ctx.beginPath(); ctx.moveTo(-92, 10); ctx.lineTo(-92, -150); ctx.arc(0, -150, 92, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = RUST; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, -150, 92, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke();
    ctx.strokeStyle = 'rgba(221,230,234,0.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -150, 100, Math.PI * 1.55, Math.PI * 1.8); ctx.stroke();
  }
  ctx.restore();
}

// ================= exported: the padlock that blossoms =================
export function saplingScene(lt, o = {}) {
  const g = clamp(o.grow ?? 0.1), dark = clamp(o.dark ?? 0), gold = clamp(o.gold ?? 0), trem = o.tremble ?? 0.4;
  const sky = [P.mix('#8FA9B5', '#1A2640', dark), P.mix('#B9C3CC', '#22304C', dark), P.mix(ROSE, '#2C3654', dark), P.mix('#F0CDB4', '#38405A', dark)];
  P.bg(lt, { bands: sky, sun: [810, 900, 78], sunCol: P.mix('#F8DCC0', '#E9E1C8', dark), horizon: 1040 });
  if (dark > 0) { ctx.save(); ctx.globalAlpha = dark; for (let i = 0; i < 50; i++) { const x = rnd(i * 1.9) * W, y = 80 + rnd(i * 4.3) * 760; ctx.fillStyle = `rgba(246,236,210,${0.4 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(x, y, 4, 4); } ctx.restore(); }
  P.hills(960, P.mix(HF, '#2A3550', dark * 0.7), 3.3, 90);
  mist(980, lt, 0.32 * (1 - dark * 0.5), 14, 2, 60);
  P.hills(1050, P.mix(HM, '#1E2A40', dark * 0.7), 6.1, 70);
  if (o.behind) o.behind(lt);
  mist(1080, lt, 0.28 * (1 - dark * 0.5), 18, 7, 50);
  P.hills(1130, P.mix(SHOLA, '#101A18', dark * 0.6), 1.7, 40);
  // wet grass bank
  ctx.fillStyle = P.mix('#35553A', '#0E1A14', dark * 0.6); ctx.fillRect(-300, 1150, W + 600, H);
  grassTufts(1150, 1260, 46, lt, P.mix('#2B4530', '#0B1510', dark * 0.6), 3, 70, 0.6);
  wash(NIGHT, dark * 0.35);
  if (gold > 0) { glow(SAPLING.base[0], lerp(1150, 700, eo(g)), lerp(380, 820, g), '243,198,107', 0.55 * gold); }
  // the lock, the shackle, the sapling threading through it
  const [lx, ly] = SAPLING.lock, [bx, by] = SAPLING.base;
  drawShackle(lx, ly, 1, 'back');
  cinTree(bx, by, 0.88, g, lt, { tremble: trem });
  rustyLock(lx, ly, 1, lt);
  drawShackle(lx, ly, 1, 'front');
  // foreground grass, droplets
  grassTufts(1330, 1560, 40, lt, P.mix('#223A28', '#08120C', dark * 0.6), 9, 110, 0.8);
  ctx.save(); for (let i = 0; i < 26; i++) { const x = rnd(i * 6.1) * W, y = 1200 + rnd(i * 2.3) * 380; ctx.globalAlpha = (0.35 + 0.35 * Math.sin(lt * 2 + i * 1.7)) * (1 - dark * 0.4); disc(x, y, 3 + rnd(i) * 3, '#E4ECEF'); } ctx.restore();
  mist(1420, lt, 0.16 * (1 - dark * 0.5), 10, 11, 80);
  if (gold > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; wash(LAMP, 0.5 * gold); ctx.restore(); }
  wash(NIGHT, dark * 0.18);
  if (o.frame !== false) { P.vignette(0.35 + 0.15 * dark); P.grain(); P.border(); }
}

// ---------- b1: terrace cut into a wet slope ----------
const pathY = (x) => 1470 - 0.62 * x; // the terrace path climbs from lower left to upper right
function labourScene(lt, d) {
  P.bg(lt, { bands: ['#7E8E99', '#9AAAB4', SKY, '#D7DEE0'], sun: null, horizon: 760 });
  P.hills(560, HF, 2.2, 110); mist(600, lt, 0.4, 10, 1, 70);
  P.hills(680, HM, 5.4, 90); mist(720, lt, 0.32, 16, 4, 60);
  // the near hillside (dark wet green), rising to the right
  poly([[-300, 900], [200, 820], [600, 640], [900, 520], [1400, 430], [1400, 2300], [-300, 2300]], P.mix(SHOLA, HD, 0.35));
  // shola clumps on the upper slope
  for (let i = 0; i < 9; i++) { const x = 80 + i * 120 + rnd(i) * 40, y = 860 - i * 48 + rnd(i * 3) * 30; oval(x, y, 60 + rnd(i * 2) * 30, 40, SHOLA); oval(x + 30, y - 20, 40, 30, P.mix(SHOLA, '#000000', 0.2)); }
  // downslope below the path
  poly([[-300, pathY(-300) + 40], [1400, pathY(1400) + 40], [1400, 2300], [-300, 2300]], P.mix(SHOLA, HD, 0.6));
  // rain-dark grass strokes on the slopes
  ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 60; i++) { const x = rnd(i * 2.1) * W, y = pathY(x) + 80 + rnd(i * 3.7) * 500; ctx.fillStyle = '#1E3328'; ctx.fillRect(x, y, 4, 22); } ctx.restore();
  // the terrace: cut face + path, already cut up to the lead digger
  const lead = 860;
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, lead + 300 + 40, H + 600); ctx.clip();
  poly([[-300, pathY(-300) - 70], [lead + 60, pathY(lead + 60) - 70], [lead + 60, pathY(lead + 60)], [-300, pathY(-300)]], P.mix(EARTH, '#000000', 0.35)); // cut face
  poly([[-300, pathY(-300)], [lead + 60, pathY(lead + 60)], [lead + 60, pathY(lead + 60) + 44], [-300, pathY(-300) + 44]], EARTH); // path
  for (let i = 0; i < 14; i++) { const x = -40 + i * 70, y = pathY(x) + 20; ctx.save(); ctx.globalAlpha = 0.35; oval(x, y, 26, 5, '#A9B8C0'); ctx.restore(); } // puddles
  ctx.restore();
  // dug earth heap at the lead
  oval(lead + 50, pathY(lead + 50) - 10, 40, 18, P.mix(EARTH, '#8A7058', 0.4));
  // the diggers, staggered along the path (front = big, left)
  const D = [[150, 1.05], [360, 0.86], [540, 0.72], [700, 0.6], [830, 0.5]];
  D.forEach(([x, s], i) => {
    const y = pathY(x) + 30;
    oval(x, y + 4, 70 * s, 12 * s, 'rgba(0,0,0,0.25)');
    drawConvict(x, y, s, lt + i * 0.37, { pose: 'dig' });
  });
  // the guard, far right on the upper slope, arms down
  P.person(985, 560, 0.46, { col: KHAKI, hat: 'turban', hatCol: TURBAN, pose: 'stand', t: lt });
  mist(1100, lt, 0.18, 22, 9, 90);
  rain(lt, 110, 0.4);
  wash('#4F6D7A', 0.12);
}

// ---------- b2: the cinchona estate ----------
function estateScene(lt) {
  P.bg(lt, { bands: ['#B9CFD9', SKY, '#E4E3D6', '#F2DCC3'], sun: [780, 380, 110], sunCol: '#FFF1D6', horizon: 820 });
  P.hills(700, HF, 1.4, 120); mist(720, lt, 0.4, 10, 3, 60);
  P.hills(790, HM, 4.6, 80);
  // the estate ridge: a big rounded green hill with curved contour rows
  const ridge = (x) => 820 - 150 * Math.exp(-Math.pow((x - 560) / 520, 2));
  ctx.beginPath(); ctx.moveTo(-300, 2300); for (let x = -300; x <= 1400; x += 20) ctx.lineTo(x, ridge(x)); ctx.lineTo(1400, 2300); ctx.closePath(); ctx.fillStyle = '#7FA05A'; ctx.fill();
  let idx = 0;
  for (let r = 0; r < 12; r++) {
    const u = r / 11, yb = lerp(40, 760, Math.pow(u, 1.5)), s = lerp(0.35, 1.25, Math.pow(u, 1.3));
    // contour furrow
    ctx.strokeStyle = P.mix('#7FA05A', '#4E6B36', 0.5); ctx.lineWidth = 6 * s; ctx.beginPath();
    for (let x = -300; x <= 1400; x += 20) { const y = ridge(x) + yb + 10 * s + Math.sin(x * 0.004 + r) * 6; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    const gap = 60 * s;
    for (let x = -60 + (r % 2) * gap / 2; x < W + 60; x += gap) { const y = ridge(x) + yb + Math.sin(x * 0.004 + r) * 6; seedling(x, y, s, lt, idx++); }
    if (r === 6 || r === 8) { // convicts planting small, in the mid rows
      const xs = r === 6 ? [300, 640] : [180, 820];
      xs.forEach((x, k) => { const y = ridge(x) + yb + 12; drawConvict(x, y, s * 0.42, lt + k * 0.6 + r, { pose: 'dig', flip: k === 1 }); });
    }
  }
  // two big foreground saplings frame the shot
  cinTree(120, 1560, 0.78, 0.8, lt, { tremble: 0.3 });
  cinTree(990, 1600, 0.7, 0.76, lt + 1.3, { tremble: 0.3 });
  motes(lt, 18, 3, 0.4, 500, 700, '255,244,220');
}

// ---------- b3: the moonlit ridge escape ----------
function ridgeScene(lt, t0) {
  P.bg(lt, { bands: ['#0E1628', '#18233D', '#24324F', '#33466A'], sun: [790, 520, 86], sunCol: '#E9E1C8', horizon: 1100 });
  for (let i = 0; i < 50; i++) { const x = rnd(i) * W, y = 120 + rnd(i + 99) * 700; ctx.fillStyle = `rgba(246,236,210,${0.35 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(x, y, 4, 4); }
  glow(790, 520, 330, '201,216,223', 0.25);
  P.hills(980, P.mix(HM, NIGHT, 0.45), 2.6, 90); mist(1000, lt, 0.22, 12, 5, 60);
  // the ridge: rises from lower left to upper right
  const ry = (x) => 1340 - 0.52 * x - 30 * Math.sin(x * 0.01);
  ctx.beginPath(); ctx.moveTo(-300, 2300); for (let x = -300; x <= 1400; x += 20) ctx.lineTo(x, ry(x)); ctx.lineTo(1400, 2300); ctx.closePath(); ctx.fillStyle = P.mix(HD, NIGHT, 0.55); ctx.fill();
  // moonlit rim along the crest
  ctx.strokeStyle = 'rgba(201,216,223,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -300; x <= 1400; x += 20) x === -300 ? ctx.moveTo(x, ry(x)) : ctx.lineTo(x, ry(x)); ctx.stroke();
  // the tiny barrack at lower left with its door open and lit
  const bx = 230, by = 1440;
  poly([[bx - 130, by - 110], [bx + 150, by - 110], [bx + 170, by - 160], [bx - 150, by - 160]], TIMBER);
  ctx.fillStyle = P.mix(WALL, NIGHT, 0.5); ctx.fillRect(bx - 130, by - 110, 280, 110);
  ctx.fillStyle = '#F3C66B'; ctx.fillRect(bx + 20, by - 78, 34, 78); glow(bx + 37, by - 20, 120, '243,198,107', 0.35);
  ctx.save(); ctx.translate(bx + 54, by - 78); ctx.transform(1, -0.25, 0, 1, 0, 0); ctx.fillStyle = TIMBER; ctx.fillRect(0, 0, 26, 78); ctx.restore(); // door swung out
  // small faceless figures running up the ridge line, one after another
  for (let i = 0; i < 4; i++) {
    const u = (lt - t0) * 0.16 + 0.42 - i * 0.075, x = lerp(260, 1040, clamp(u));
    if (u <= 0 || u >= 1) continue;
    const s = lerp(0.42, 0.24, u);
    drawConvict(x, ry(x) + 4, s, lt * 1.6 + i * 0.4, { pose: 'run' });
  }
  mist(1350, lt, 0.2, 20, 8, 90);
  rain(lt, 0);
}

// ---------- b4: torch-lit forest edge, shadows clash ----------
function shadowFig(x, y, s, lt, police, k) {
  // a long dark shadow of a running figure, stretched + skewed away from the torch (lower left) toward the upper right
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -0.55, 1, 0, 0); ctx.scale(s, s * 2.1);
  P.person(0, 0, 1, { col: '#120D0C', pose: 'march', t: lt * 1.6 + k, hat: police ? 'turban' : 'none', hatCol: '#120D0C', flip: !police });
  ctx.restore();
}
function fightScene(lt, tF) {
  // dark night sky over the forest
  P.bg(lt, { bands: ['#0B1220', '#121B2C', '#1B2436'], sun: null, horizon: 700 });
  P.hills(600, '#18222A', 3.1, 80);
  // torch light: a warm pool from the lower left
  const fl = 0.85 + 0.1 * Math.sin(lt * 13) + 0.05 * Math.sin(lt * 29);
  ctx.fillStyle = '#2A1F18'; ctx.fillRect(-300, 640, W + 600, H);
  const g = ctx.createRadialGradient(80, 1650, 60, 80, 1650, 1500 * fl);
  g.addColorStop(0, 'rgba(240,160,80,0.95)'); g.addColorStop(0.35, 'rgba(190,110,60,0.65)'); g.addColorStop(0.75, 'rgba(90,50,30,0.25)'); g.addColorStop(1, 'rgba(30,20,15,0)');
  ctx.fillStyle = g; ctx.fillRect(-300, 300, W + 600, H);
  // tall shola trunks, lit on the torch side
  const TR = [[120, 120], [330, 90], [560, 140], [760, 80], [950, 120]];
  TR.forEach(([x, w], i) => {
    const lit = clamp(1 - Math.hypot(x - 80, 1300 - 1650) / 1500) * fl;
    rrect(x - w / 2, 200, w, 1500, 20, P.mix('#1A1410', '#7A4E30', lit));
    ctx.fillStyle = P.mix('#1A1410', '#C27A44', lit * 0.8); ctx.fillRect(x - w / 2, 200, w * 0.28, 1500);
    oval(x, 230, w * 2.4, 150, P.mix(SHOLA, '#0E1712', 0.5)); // canopy mass at the top
  });
  // the shadows: escapees run in from the left, police shapes from the right, they meet at the centre on 'fought'
  const meet = eio(clamp((lt + 0.3) / (tF + 0.3)));
  for (let i = 0; i < 3; i++) shadowFig(lerp(-260, 380, meet) - i * 120, 1500 + i * 40, 0.9 - i * 0.08, lt, false, i);
  for (let i = 0; i < 3; i++) shadowFig(lerp(1340, 700, meet) + i * 120, 1480 + i * 40, 0.9 - i * 0.08, lt, true, i + 5);
  // the clash: burst + dust
  P.burst(560, 900, lt, tF, { col: P.G.orange, r: 320, n: 14 });
  P.burst(560, 900, lt, tF + 0.06, { col: '#F3C66B', r: 170, n: 10 });
  puff(560, 1380, lt, tF, { r: 260, n: 12, a: 0.6, col: '#8C6A4A', dur: 1.6 });
  puff(560, 1380, lt, tF + 0.15, { r: 180, n: 8, a: 0.5, col: '#B08860', dur: 1.4 });
  // drifting embers from the torch
  for (let i = 0; i < 16; i++) { const k = ((lt * 0.35 + rnd(i)) % 1); ctx.fillStyle = `rgba(243,198,107,${0.7 * (1 - k)})`; ctx.fillRect(60 + rnd(i * 3) * 300 + k * 120, 1700 - k * 900, 5, 5); }
  // the torch flame itself at the lower-left edge (just flame, held out of frame)
  const fx = 70, fy = 1440;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 0.85 - i * 0.2; poly([[fx - 40 + i * 10, fy], [fx + Math.sin(lt * 11 + i) * 14, fy - 150 + i * 30 - Math.sin(lt * 17) * 12], [fx + 40 - i * 10, fy]], ['#E86A2B', '#F3A24A', '#FBE3A1'][i]); ctx.restore(); }
  glow(fx, fy - 60, 200, '243,160,74', 0.4 * fl);
}

// ---------- b5: years later, warm faded light over the closed door ----------
function yearsLater(lt, t0) {
  ctx.save(); ctx.globalCompositeOperation = 'saturation'; wash('#888888', 0.4); ctx.restore(); // the paint has faded
  ctx.save(); ctx.globalCompositeOperation = 'screen'; wash('#7A5A2A', 0.55); ctx.restore();  // warm late light
  wash('#F3C66B', 0.1);
  // a warm shaft of light from the upper left
  ctx.save(); ctx.globalAlpha = 0.2; poly([[-100, 100], [260, 100], [1100, 1700], [500, 1700]], '#FBE3A1'); ctx.restore();
  // grass + a creeper grown over the threshold and up the left edge
  const k = eo(clamp((lt - t0) / 1.4));
  grassTufts(1500 - 40 * k, 1720, 40, lt, '#4C6A3A', 21, 140 * k + 10, 0.5);
  ctx.save(); ctx.strokeStyle = '#3F5E34'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(90, 1720);
  const top = lerp(1720, 700, k);
  for (let y = 1720; y >= top; y -= 30) ctx.lineTo(90 + Math.sin(y * 0.02) * 30, y); ctx.stroke(); ctx.restore();
  for (let y = 1690; y >= top; y -= 60) leaf(90 + Math.sin(y * 0.02) * 30, y, (y / 60) % 2 ? -0.6 : -2.5, 34, false, (y / 60) % 2);
  motes(lt, 26, 13, 0.55, 300, 1200, '251,227,161');
}

export function buildB(add, cue) {
  const b1 = L(5), b2 = L(6) - 0.1, b3 = L(7) - 0.35, b4 = L(8) - 0.15, b5 = L(9) - 0.1;

  // ================= b1: labour on the wet slope =================
  const tCold = Wd('cold', 5) - b1;
  cue(b1 + 0.05, 'swell', { gain: 0.14, dur: 1.4 });
  cue(b1 + 0.55, 'chisel', { gain: 0.12 }); cue(b1 + 1.35, 'chisel', { gain: 0.1 });
  cue(b1 + tCold, 'pop', { gain: 0.16 });
  add({ id: 'b1-labour', at: b1, cam: [540, 1100], zoom: 0.035, note: 'cold wet hillside in slanting rain under layered blue ridges and mist: a diagonal terrace path cut up across the dark slope by a staggered line of faceless grey-blue convicts digging, the cut ending at the lead digger; a small khaki guard with dark red turban stands far right, arms down; slow pan (COLD. WET. HARD.)', draw: (lt, d) => {
    ctx.save(); ctx.translate(lerp(36, -36, eio(clamp(lt / d))), 0);
    labourScene(lt, d);
    ctx.restore();
    P.tag('COLD. WET. HARD.', 540, 270, lt, tCold, { bg: HD, size: 60 });
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ================= b2: the cinchona estate =================
  const tCin = Wd('cinchona', 6) - b2, tQ = Wd('quinine', 6) - b2;
  cue(b2 + 0.05, 'whoosh', { gain: 0.1 });
  cue(b2 + 0.3, 'pop', { gain: 0.14 });
  cue(b2 + tCin, 'sparkle', { gain: 0.18 });
  cue(b2 + tQ, 'pop', { gain: 0.16 });
  add({ id: 'b2-cinchona', at: b2, cam: [540, 980], zoom: 0.035, note: 'bright morning estate: neat curved contour rows of young cinchona saplings spread over a green ridge, pale sky and blue far hills with mist; two big foreground saplings with red-veined leaves and pink-white flower clusters frame the frame; small convicts plant in the mid rows (SOME SAY, then CINCHONA / QUININE TREE)', draw: (lt, d) => {
    estateScene(lt);
    P.tag('SOME SAY', 540, 230, lt, 0.3, { bg: HM, size: 50, rot: 0.03 });
    P.tag('CINCHONA', 540, 380, lt, tCin, { bg: '#8C2F39', size: 80 });
    P.tag('QUININE TREE', 540, 520, lt, tQ, { bg: EST, size: 54, rot: 0.03 });
    P.vignette(0.25); P.grain(); P.border();
  } });

  // ================= b3: the door stands open, they run =================
  const tEsc = Wd('escaped', 7) - b3, tW = tEsc - 0.6; // wipe so the ridge is clear on 'escaped'
  cue(b3 + 0.05, 'tock', { gain: 0.22 });
  cue(b3 + 0.25, 'swell', { gain: 0.12, dur: 1.0 });
  cue(b3 + tW, 'whoosh', { gain: 0.18 });
  cue(b3 + tEsc, 'pop', { gain: 0.16 });
  add({ id: 'b3-escape', at: b3, cam: [540, 980], zoom: 0.035, note: 'lockScene open: the timber barrack door swings open in the night mist, the padlock hanging loose; brush wipe to a moonlit ridge: tiny barrack lower left with its lit door open, small faceless figures run up the ridge line toward the moon (ESCAPED)', draw: (lt, d) => {
    const p = clamp((lt - tW) / 0.55) * 1.6;
    if (p < 0.8) lockScene(lt, { open: 1, dark: 0.25 });
    else { ridgeScene(lt, tW); P.vignette(0.35); P.grain(); P.border(); }
    P.brushWipe(p, HD);
    P.tag('ESCAPED', 540, 300, lt, tEsc, { bg: '#8C2F39', size: 84 });
  } });

  // ================= b4: shadows clash at the forest edge =================
  const tF = Wd('fought', 8) - b4;
  cue(b4 + 0.05, 'whoosh', { gain: 0.14 });
  cue(b4 + 0.2, 'pop', { gain: 0.12 });
  cue(b4 + tF - 0.35, 'heartbeat', { gain: 0.18 });
  cue(b4 + tF, 'thud', { gain: 0.42 });
  add({ id: 'b4-fight', at: b4, cam: [560, 980], zoom: 0.035, note: 'night forest edge lit by a torch flame at the lower-left edge: long stretched dark shadows of running bare-headed figures (from left) and turbaned police shapes (from right) slide across the lit ground and up tall shola trunks and meet in the centre; one orange star burst + dust + shake on fought; shadows only (A GAZETTEER SAYS, FOUGHT)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tF, 20, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    fightScene(lt, tF);
    ctx.restore();
    P.tag('A GAZETTEER SAYS', 540, 230, lt, 0.25, { bg: HM, size: 50 });
    P.tag('FOUGHT', 560, 400, lt, tF, { bg: '#B3202F', size: 92, rot: -0.06 });
    P.vignette(0.4); P.grain(); P.border();
  } });

  // ================= b5: caught; the lock shuts; years pass =================
  const tC = Wd('caught', 9) - b5, tRan = Wd('ran', 9) - b5, tW5 = tRan - 0.55;
  cue(b5 + 0.05, 'slide', { gain: 0.12 });
  cue(b5 + tC, 'tock', { gain: 0.4 });
  cue(b5 + tW5, 'whoosh', { gain: 0.12 });
  cue(b5 + tRan, 'bell', { gain: 0.14 });
  add({ id: 'b5-caught', at: b5, cam: [540, 960], zoom: 0.03, note: 'grey dawn: lockScene, the door closed again, the padlock shackle swings shut with a click on caught; amber brush wipe to the same door years later: faded warm light shaft, grass and a creeper grown over the threshold, motes (SENTENCES OVER)', draw: (lt, d) => {
    const p = clamp((lt - tW5) / 0.55) * 1.6;
    if (p < 0.8) {
      lockScene(lt, { open: 1 - eio(clamp((lt - (tC - 0.45)) / 0.45)), hit: tC, dark: 0.1 });
      ctx.save(); ctx.globalCompositeOperation = 'screen'; wash('#8C99A3', 0.28); ctx.restore(); // grey dawn
    } else {
      lockScene(lt, { open: 0, dark: 0 });
      yearsLater(lt, tW5 + 0.4);
    }
    P.vignette(0.3);
    P.brushWipe(p, '#C9A46A');
    P.tag('CAUGHT', 540, 280, lt, tC, { bg: HD, size: 60 });
    P.tag('SENTENCES OVER', 540, 420, lt, tRan, { bg: '#D9822B', size: 64, rot: 0.03 });
  } });
}
