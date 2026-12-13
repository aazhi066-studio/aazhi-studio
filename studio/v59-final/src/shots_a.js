// v59 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #27 Ariyalur: Gangaikonda Cholapuram, the capital that became a dam.
// Episode device: THE TRAVELLING STONES (plain cream-grey dressed wall blocks; gold outline when set / when they fly / in the dam).
//
// EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   block(x, y, s, lt, o)      one plain dressed stone block, ~160x90 at s=1, x,y = centre. o.rot radians, o.gold 0..1 gold outline
//                              glow, o.wet bool (darker, teal highlights), o.tint [hex,k] colour wash, o.a alpha.
//   cityWall(x, y, s, lt, o)   straight stretch of the city wall, y = ground line, ~900*s wide, ~260*s tall (rows of blocks + coping),
//                              ONE tiered gateway tower over a dark doorway at o.gateX (relative px at s=1, default 0). The gate tower
//                              rises to ~y - 560*s. o.missing 0..1 (blocks removed top rows first, deterministic; 1 = only stubs),
//                              o.gate 0..1 (tower present -> gone, tiers removed top-down), o.build 0..1 (rows rise bottom-up),
//                              o.goldNew bool (newest blocks flash gold during build), o.gold 0..1 (all wall blocks glow gold),
//                              o.tint [hex,k], o.night bool. Helper cityWall.slots(x,y,s,o) -> [{x,y,s,row,col,h}] block centres
//                              (screen px) so a shot can fly them away (h = deterministic 0..1 hash used for o.missing ordering).
//   templeTower(x, y, s, lt, o) the Gangaikonda vimana, y = ground, ~900*s tall, ~520*s wide at the base. o.night bool, o.glow 0..1
//                              warm rim light, o.tint [hex,k], o.sil 0..1 (flatten to a silhouette colour o.silCol).
//   kollidam(lt, o)            the Kollidam river band from o.y (default 1150) down to the bottom, seen looking along the river (it
//                              comes toward camera from a far point at o.vx, default 540). o.dam 0..1 (a low line of blocks across the
//                              river at depth o.damV 0..1, default 0.5; water piles up behind it and foams over), o.goldDam 0..1,
//                              o.night bool, o.tint [hex,k], o.dusk 0..1. kollidam.damY(o) -> screen y of the dam line.
//   plainBg(lt, o)             Ariyalur flat plain: P.bg with o.sky bands, o.sun [x,y,r] | null, o.sunCol, o.y horizon (1150),
//                              red-brown earth, limestone patches, gold grass, palmyras, scrub, faint far haze. o.night bool (stars,
//                              moon at o.moon [x,y,r]), o.pan px parallax, o.palms bool, o.tint [hex,k].
//   palmyra(x, y, s, lt, col)  straight fan palm (~420*s tall).   scrub(x, y, s, col).   puff(x, y, r, col, a) dust/smoke ball.
//   a1Fall(lt)                 the hook (full frame incl. vignette; add P.grain(); P.border()). Continuous for lt in [-2, 1.4]:
//                              lt < 0 = the block wobbling loose at the top; lt = 0 the block is already tipping (frame 0);
//                              burst + shake around lt 0.05.
//   A                          colour code object (ART.md hexes).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const A = {
  earth: '#A65A36', earthDk: '#8A4528', lime: '#E4D6B4', grass: '#D2B05A', grassDk: '#B8963E', palmyra: '#3B3A2E', scrub: '#5E6B3A',
  scrubDk: '#4A5530', haze: '#9FA7B8',
  sand: '#E3C890', sandDk: '#CDAE72', teal: '#3E8C8A', deep: '#24605F', foam: '#EAF2E4',
  granite: '#B9A48A', graniteSh: '#7F6E5C', stone: '#CFC3AA', stoneHi: '#E2D8C2', stoneSh: '#A89C84', joint: '#5A4E40',
  brick: '#B55A3A', brickDk: '#8E4A30', tile: '#8E3B26', tower: '#B9A48A', towerSh: '#8A7764',
  gold1: '#F6D58E', gold2: '#EDB25C', gold3: '#E08A4A', gold: '#E9B23C',
  night: '#1C1E33', violet: '#4A3E62', moon: '#F3EBD0', sepia1: '#E9C9B0', sepia2: '#D7A98E',
  maroon: '#7A1E2A', maroonDk: '#5A1420', sash: '#E9B23C', crimson: '#B3202F', ink: '#1C1A22', cloth: '#E6DCC4', clothDk: '#BFAE8E',
};
const mix = P.mix;
export const GOLDSKY = ['#F8E2A6', A.gold1, A.gold2, A.gold3];
export const DUSKSKY = [A.violet, '#8A5A78', '#D07A5A', A.gold3];
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
const tinter = (o) => {
  const tn = o.tint || null, night = !!o.night, dusk = clamp(o.dusk ?? 0);
  return (c) => { let v = c; if (tn) v = mix(v, tn[0], tn[1]); if (dusk > 0) v = mix(v, A.violet, dusk * 0.4); if (night) v = mix(v, A.night, 0.62); return v; };
};
export function puff(x, y, r, col = A.lime, a = 0.85) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (const [ox, oy, k] of [[0, 0, 1], [-0.75, 0.25, 0.7], [0.8, 0.2, 0.75], [0.2, -0.45, 0.7]]) { ctx.moveTo(x + ox * r + k * r, y + oy * r); ctx.arc(x + ox * r, y + oy * r, k * r, 0, TAU); }
  ctx.fill(); ctx.restore();
}

// ======================================================================= THE STONE BLOCK
export function block(x, y, s = 1, lt = 0, o = {}) {
  const gold = clamp(o.gold ?? 0), wet = !!o.wet;
  const nc = tinter(o);
  let face = A.stone, hi = A.stoneHi, sh = A.stoneSh, jt = A.joint;
  if (wet) { face = mix(face, A.deep, 0.32); hi = mix(hi, A.teal, 0.25); sh = mix(sh, A.deep, 0.45); }
  face = nc(face); hi = nc(hi); sh = nc(sh); jt = nc(jt);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  if (o.a != null) ctx.globalAlpha *= clamp(o.a);
  if (gold > 0) glow(0, 0, 150, '233,178,60', 0.45 * gold);
  const w = 160, h = 90, b = 10;
  // body (slightly irregular dressed block): shaded bottom/right bevel, lit top bevel
  ctx.fillStyle = jt; ctx.beginPath(); ctx.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 9); ctx.fill();
  ctx.fillStyle = sh; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 7); ctx.fill();
  ctx.fillStyle = face; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w - b, h - b, 6); ctx.fill();
  ctx.fillStyle = hi; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 3, w - b - 10, 12, 5); ctx.fill();
  // chisel speckle (deterministic, seeded by the block's nominal place)
  const sd = o.seed ?? 3.7;
  ctx.fillStyle = sh;
  for (let i = 0; i < 7; i++) { const px = (rnd(sd + i * 1.7) - 0.5) * (w - 40), py = (rnd(sd + i * 2.9 + 1) - 0.3) * (h - 40); ctx.fillRect(px, py, 6, 3); }
  if (wet) {
    ctx.save(); ctx.globalAlpha *= 0.7; stroke([[-w / 2 + 14, h / 2 - 22], [w / 2 - 30, h / 2 - 26]], nc(A.foam), 5); ctx.restore();
    stroke([[-w / 2 + 10, -h / 2 + 8], [-w / 2 + 50, -h / 2 + 8]], nc('#BFE3DA'), 4);
  }
  if (gold > 0) {
    ctx.save(); ctx.globalAlpha *= gold; ctx.strokeStyle = A.gold; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 8); ctx.stroke();
    ctx.strokeStyle = '#FFF1C4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 8); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= THE CITY WALL (+ one gateway tower)
const WALL = { bw: 90, bh: 50, rows: 5, w: 900 };
function wallSlots(x, y, s, o = {}) {
  const gx = o.gateX ?? 0, out = [], { bw, bh, rows, w } = WALL;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0, n = Math.ceil(w / bw) + 1;
    for (let c = 0; c < n; c++) {
      const cx = -w / 2 + off + c * bw + bw / 2 - bw / 2;
      if (cx - bw / 2 < -w / 2 - 1 || cx + bw / 2 > w / 2 + 1) continue;
      if (Math.abs(cx - gx) < 120) continue; // the gateway sits here
      const h = rnd(r * 31.7 + c * 7.3 + 0.5);
      out.push({ x: x + cx * s, y: y - (bh / 2 + r * bh) * s, s: s * (bw / 160) * 1.0, sy: s * (bh / 90), row: r, col: c, h, rx: cx, ry: -(bh / 2 + r * bh) });
    }
  }
  return out;
}
// order in which blocks go missing: top rows first, then random; bottom row only partly (stubs stay)
const missKey = (b) => (WALL.rows - 1 - b.row) / WALL.rows * 0.75 + b.h * 0.25;
function gateTower(gx, s, lt, o, nc, pres) {
  // plain tiered gate tower (gopura-like, no sculpture): stone base with a dark doorway, 4 stepped tiers, a barrel-vault cap
  if (pres <= 0) return;
  const base = nc(A.granite), sh = nc(A.towerSh), dk = nc('#2B2420');
  ctx.save(); ctx.translate(gx, 0);
  // base (two storeys of stone) with door
  const bw = 230, bH = 300;
  rect(-bw / 2, -bH, bw, bH, base); rect(bw / 2 - 70, -bH, 70, bH, sh);
  rect(-bw / 2 - 10, -bH - 14, bw + 20, 16, sh); rect(-bw / 2 - 6, -150, bw + 12, 10, sh);
  for (const px of [-bw / 2 + 30, bw / 2 - 40]) rect(px, -bH + 20, 12, bH - 40, mix(base, sh, 0.5));
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-44, -150); ctx.quadraticCurveTo(0, -196, 44, -150); ctx.lineTo(44, 0); ctx.closePath(); ctx.fill();
  // tiers: removed top-down as pres falls
  const nT = 4, shown = Math.ceil(pres * (nT + 1) - 1e-6);
  let yy = -bH - 14, tw = bw + 4;
  for (let i = 0; i < nT; i++) {
    if (i >= shown) break;
    const th = 54 - i * 4, nw = tw - 36;
    poly([[-tw / 2, yy], [tw / 2, yy], [nw / 2, yy - th], [-nw / 2, yy - th]], base);
    poly([[tw / 2 - 60, yy], [tw / 2, yy], [nw / 2, yy - th], [nw / 2 - 52, yy - th]], sh);
    rect(-nw / 2 - 6, yy - th - 8, nw + 12, 9, sh);
    // small plain pavilion bumps along the tier
    for (let k = -2; k <= 2; k++) { const bx = (k / 2.6) * (nw / 2); ctx.fillStyle = k > 0 ? sh : mix(base, '#FFF3DA', 0.18); ctx.beginPath(); ctx.ellipse(bx, yy - th - 8, 12, 12, 0, Math.PI, 0); ctx.fill(); }
    yy -= th + 8; tw = nw;
  }
  if (shown > nT) {
    // barrel-vault cap with 3 small pots on its ridge (plain)
    const cw = tw + 30;
    ctx.fillStyle = base; ctx.beginPath(); ctx.moveTo(-cw / 2, yy); ctx.quadraticCurveTo(-cw / 2, yy - 70, 0, yy - 74); ctx.quadraticCurveTo(cw / 2, yy - 70, cw / 2, yy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(cw / 2 - 40, yy); ctx.quadraticCurveTo(cw / 2 - 30, yy - 60, 0, yy - 74); ctx.quadraticCurveTo(cw / 2, yy - 70, cw / 2, yy); ctx.closePath(); ctx.fill();
    for (const k of [-1, 0, 1]) { circ(k * cw * 0.28, yy - 76, 9, nc(A.gold2)); rect(k * cw * 0.28 - 2, yy - 98, 4, 16, nc(A.gold2)); }
  }
  ctx.restore();
}
export function cityWall(x, y, s = 1, lt = 0, o = {}) {
  const nc = tinter(o), miss = clamp(o.missing ?? 0), gate = clamp(o.gate ?? 1), build = clamp(o.build ?? 1), goldAll = clamp(o.gold ?? 0);
  const gx = o.gateX ?? 0, { bw, bh, rows, w } = WALL;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // shadow + footing
  ell(0, 6, w * 0.56, 18, 'rgba(40,20,10,0.25)');
  rect(-w / 2 - 14, -14, w + 28, 16, nc(A.stoneSh));
  // the gateway: dark passage behind (the wall opening) + gate tower
  if (gate > 0) gateTower(gx, 1, lt, o, nc, gate * build);
  else {
    // only rubble stubs where the tower stood
    for (let i = 0; i < 4; i++) block(gx - 90 + i * 60, -22 - (i % 2) * 8, 0.42, lt, { rot: (rnd(i + 4) - 0.5) * 0.5, tint: o.tint, night: o.night, seed: i });
  }
  ctx.restore();
  // blocks
  const slots = wallSlots(x, y, s, o), N = slots.length;
  const order = slots.map((b, i) => i).sort((a, b) => slots[a].row - slots[b].row || slots[a].col - slots[b].col);
  const rank = new Array(N); order.forEach((idx, k) => (rank[idx] = k));
  slots.forEach((b, i) => {
    // build: block k set when build passes k/N; drops in from above
    const kb = rank[i] / N, since = (build - kb) * N;
    if (since <= 0) return;
    if (miss > 0) { const key = missKey(b); const keep = b.row === 0 && b.h > 0.45; if (!keep && key > 1 - miss * 1.02) return; }
    const drop = clamp(since / 1.2), dy = -(1 - eo(drop)) * 70 * s;
    const goldNew = o.goldNew ? clamp(1 - (since - 1) / 6) : 0;
    block(b.x, b.y + dy, b.s, lt, { tint: o.tint, night: o.night, gold: Math.max(goldAll, goldNew), seed: i * 1.3 });
  });
  // coping (cap course) once the wall is finished
  if (build >= 1 && miss < 0.15) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= 1 - miss / 0.15;
    const top = -rows * bh;
    for (const [a, b2] of [[-w / 2, gx - 120], [gx + 120, w / 2]]) {
      if (b2 - a < 10) continue;
      rect(a - 6, top - 16, b2 - a + 12, 18, nc(A.granite)); rect(a - 6, top - 4, b2 - a + 12, 5, nc(A.towerSh));
      ctx.fillStyle = nc(A.granite); ctx.beginPath();
      for (let i = a + 10; i < b2 - 20; i += 44) { ctx.moveTo(i, top - 15); ctx.arc(i + 14, top - 15, 14, Math.PI, 0); }
      ctx.fill();
    }
    ctx.restore();
  }
}
cityWall.slots = (x, y, s = 1, o = {}) => wallSlots(x, y, s, o).map((b, i) => ({ x: b.x, y: b.y, s: b.s, row: b.row, col: b.col, h: b.h, i }));
cityWall.missKey = missKey;

// ======================================================================= THE GREAT TEMPLE TOWER (Gangaikonda vimana; architecture only)
export function templeTower(x, y, s = 1, lt = 0, o = {}) {
  const nc0 = tinter(o), sil = clamp(o.sil ?? 0), silCol = o.silCol || '#3A2E3E';
  const nc = (c) => mix(nc0(c), silCol, sil);
  const lit = nc(A.tower), shd = nc(A.towerSh), dk = nc(mix(A.towerSh, '#2A2028', 0.45)), hi = nc(mix(A.tower, '#FFF0D0', 0.22));
  const gl = clamp(o.glow ?? 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (gl > 0) glow(0, -520, 620, '246,190,110', 0.32 * gl);
  // ---- plinth + base walls (two storeys with plain pilasters and dark recesses)
  const pw = 290, baseTop = -250;
  rect(-pw - 14, -34, (pw + 14) * 2, 34, shd); rect(-pw - 14, -40, (pw + 14) * 2, 8, hi);
  rect(-pw, baseTop, pw * 2, 214, lit); rect(pw * 0.18, baseTop, pw * 0.82, 214, shd);
  rect(-pw - 10, -146, pw * 2 + 20, 12, shd); rect(-pw - 12, baseTop - 12, pw * 2 + 24, 16, shd);
  for (let i = 0; i < 9; i++) {
    const px = -pw + 22 + i * ((pw * 2 - 44) / 8), onSh = px > pw * 0.18;
    rect(px - 7, baseTop + 16, 14, 92, onSh ? dk : shd); rect(px - 7, -130, 14, 90, onSh ? dk : shd);
    if (i < 8) { const mx = px + (pw * 2 - 44) / 16; rect(mx - 12, baseTop + 34, 24, 56, dk); rect(mx - 12, -116, 24, 56, dk); }
  }
  // ---- concave pyramid: 9 tier bands, gently curved-in profile
  const t0 = baseTop - 12, tTop = -760, hw0 = 262, hw1 = 58, nT = 9;
  const hwAt = (u) => lerp(hw0, hw1, 1 - Math.pow(1 - u, 1.55));
  const yAt = (u) => lerp(t0, tTop, u);
  // full silhouette (lit) + shade side
  ctx.fillStyle = lit; ctx.beginPath(); ctx.moveTo(-hw0, t0);
  for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(-hwAt(u), yAt(u)); }
  for (let i = 24; i >= 0; i--) { const u = i / 24; ctx.lineTo(hwAt(u), yAt(u)); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shd; ctx.beginPath(); ctx.moveTo(hw0 * 0.16, t0);
  for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(hwAt(u) * 0.16, yAt(u)); }
  for (let i = 24; i >= 0; i--) { const u = i / 24; ctx.lineTo(hwAt(u), yAt(u)); }
  ctx.closePath(); ctx.fill();
  for (let k = 0; k < nT; k++) {
    const u0 = k / nT, u1 = (k + 1) / nT, ya = yAt(u0), yb = yAt(u1), hwa = hwAt(u0), hwb = hwAt(u1);
    // cornice ledge at the top of each tier (overhang)
    const ly = yb + 6, lw = hwb + 10;
    rect(-lw, ly - 7, lw * 2, 11, dk); rect(-lw, ly - 9, lw * 1.16, 4, hi);
    // small plain pavilion bumps along the ledge
    const nb = Math.max(3, Math.round(hwb / 34));
    for (let j = 0; j <= nb; j++) {
      const bx = lerp(-hwb + 8, hwb - 8, j / nb), onSh = bx > hwb * 0.16;
      ctx.fillStyle = onSh ? shd : hi; ctx.beginPath(); ctx.ellipse(bx, ly - 8, 11 * (1 - k * 0.05), 13 * (1 - k * 0.05), 0, Math.PI, 0); ctx.fill();
    }
    // plain recess panels in the tier
    const np = Math.max(2, Math.round(hwa / 52));
    for (let j = 0; j < np; j++) {
      const px = lerp(-hwa * 0.86, hwa * 0.86, (j + 0.5) / np), ph = (ya - yb) * 0.42;
      ctx.save(); ctx.globalAlpha *= 0.55; rect(px - 9, ya - (ya - yb) * 0.72, 18, ph, px > hwa * 0.16 ? dk : shd); ctx.restore();
    }
  }
  // ---- neck, round dome cap, small finial
  const ny = tTop;
  rect(-72, ny - 12, 144, 14, dk);
  rect(-46, ny - 52, 92, 42, lit); rect(8, ny - 52, 38, 42, shd);
  ctx.fillStyle = lit; ctx.beginPath(); ctx.moveTo(-88, ny - 50); ctx.bezierCurveTo(-92, ny - 150, 92, ny - 150, 88, ny - 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shd; ctx.beginPath(); ctx.moveTo(14, ny - 50); ctx.bezierCurveTo(30, ny - 120, 70, ny - 128, 88, ny - 50); ctx.closePath(); ctx.fill();
  rect(-90, ny - 56, 180, 10, dk);
  ell(0, ny - 132, 16, 10, nc(A.gold2)); poly([[-9, ny - 134], [9, ny - 134], [3, ny - 168], [-3, ny - 168]], nc(A.gold2)); circ(0, ny - 168, 7, nc(A.gold2));
  // warm rim light down the lit edge
  if (gl > 0) {
    ctx.save(); ctx.globalAlpha *= 0.75 * gl; ctx.strokeStyle = '#FFD99A'; ctx.lineWidth = 7; ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(-hwAt(u) + 3, yAt(u)); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-86, ny - 52); ctx.bezierCurveTo(-90, ny - 146, 0, ny - 150, 0, ny - 140); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= LANDSCAPE
export function palmyra(x, y, s = 1, lt = 0, col = A.palmyra) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(lt * 1.1 + x * 0.013) * 0.04;
  poly([[-13, 0], [13, 0], [8, -400], [-8, -400]], col);
  ctx.translate(0, -400); ctx.rotate(sw);
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; ctx.save(); ctx.rotate(a); poly([[-6, 0], [6, 0], [16, 70], [-10, 64]], mix(col, '#6E5A3A', 0.35)); ctx.restore(); }
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9 + Math.sin(lt * 1.4 + i) * 0.03, r = 70 + (i % 2) * 14;
    const fx = Math.cos(a) * r, fy = Math.sin(a) * r * 0.8;
    stroke([[0, 0], [fx * 0.6, fy * 0.6]], col, 6);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx * 0.55, fy * 0.55);
    for (let k = 0; k <= 8; k++) { const b = a - 0.9 + (k / 8) * 1.8, rr = k % 2 ? 58 : 66; ctx.lineTo(fx * 0.55 + Math.cos(b) * rr, fy * 0.55 + Math.sin(b) * rr); }
    ctx.closePath(); ctx.fill();
  }
  circ(0, 0, 20, col);
  ctx.restore();
}
export function scrub(x, y, s = 1, col = A.scrub) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[-30, 0], [-60, -50]], mix(col, '#000', 0.3), 5); stroke([[20, 0], [60, -46]], mix(col, '#000', 0.3), 5);
  ell(-40, -38, 52, 30, col); ell(30, -42, 58, 34, col); ell(-2, -62, 50, 32, mix(col, '#FFF', 0.08));
  ell(0, -6, 80, 12, mix(col, '#000', 0.25));
  ctx.restore();
}
function stars(lt, ymax, n = 90) {
  for (let i = 0; i < n; i++) {
    const sx = rnd(i * 1.3) * W, sy = 110 + rnd(i * 2.9 + 5) * (ymax - 200), a = 0.35 + 0.35 * Math.sin(lt * 2.4 + i * 1.7);
    ctx.fillStyle = `rgba(246,240,220,${a})`; ctx.fillRect(sx, sy, i % 7 ? 3 : 5, i % 7 ? 3 : 5);
  }
}
export function plainBg(lt = 0, o = {}) {
  const y = o.y ?? 1150, night = !!o.night, pan = o.pan || 0;
  const nc = tinter(o);
  if (night) {
    P.bg(lt, { bands: o.sky || ['#121427', A.night, '#262650', A.violet], sun: null, horizon: y });
    stars(lt, y);
    const [mx, my, mr] = o.moon || [790, 420, 70];
    glow(mx, my, mr * 3, '243,235,208', 0.25); circ(mx, my, mr, A.moon); circ(mx + mr * 0.3, my - mr * 0.15, mr * 0.18, mix(A.moon, '#C9C0A8', 0.5));
  } else {
    P.bg(lt, { bands: o.sky || GOLDSKY, sun: o.sun === undefined ? [780, y - 520, 120] : o.sun, sunCol: o.sunCol || '#FCEBC0', horizon: y });
  }
  // faint low haze line on the flat horizon
  ctx.save(); ctx.translate(-pan * 0.15, 0);
  ctx.fillStyle = nc(A.haze); ctx.beginPath(); ctx.moveTo(-300, y + 10);
  for (let x = -300; x <= W + 400; x += 30) ctx.lineTo(x, y - 14 - 8 * Math.sin(x * 0.006 + 1.3) - 5 * Math.sin(x * 0.019));
  ctx.lineTo(W + 400, y + 10); ctx.closePath(); ctx.fill();
  // far tree line (tiny scrub dots)
  for (let i = 0; i < 26; i++) ell(rnd(i * 3.3) * 1500 - 200, y - 4, 16 + rnd(i) * 20, 9 + rnd(i * 2) * 6, nc(mix(A.scrubDk, A.haze, 0.45)));
  ctx.restore();
  // red-brown earth
  rect(-300, y, W + 600, H + 300 - y, nc(A.earth));
  ctx.save(); ctx.translate(-pan * 0.6, 0);
  for (let i = 0; i < 10; i++) {
    const gy = y + 24 + i * i * 12 + 6, gx = rnd(i * 4.1) * W - 200;
    ell(gx, gy, 200 + i * 44, 7 + i * 3, nc(i % 2 ? A.grass : A.grassDk));
    ell(W - gx + 40, gy + 18 + i * 5, 110 + i * 30, 5 + i * 2.4, nc(i % 3 ? A.lime : A.earthDk));
  }
  ctx.restore();
  if (o.palms ?? true) {
    ctx.save(); ctx.translate(-pan * 0.5, 0);
    for (const [px, sc] of [[50, 0.46], [140, 0.36], [380, 0.24], [700, 0.22], [880, 0.38], [1020, 0.5]]) palmyra(px, y + 16, sc, lt, nc(A.palmyra));
    for (const [sx, sc] of [[250, 0.45], [600, 0.35], [960, 0.55]]) scrub(sx, y + 26, sc, nc(A.scrub));
    ctx.restore();
  }
}

// ======================================================================= THE KOLLIDAM (looking along the river; it comes toward camera)
const CH = [ // braided channels: [x offset at the near end (fraction of half-width), wiggle amp, freq, phase, width frac]
  [-0.55, 0.12, 5.0, 0.3, 0.16], [-0.1, 0.18, 3.6, 1.7, 0.24], [0.42, 0.14, 4.4, 2.9, 0.18], [0.78, 0.08, 6.2, 4.1, 0.1],
];
function kGeom(o) {
  const y0 = o.y ?? 1150, yB = H + 60, vx = o.vx ?? 540;
  const Y = (v) => y0 + (yB - y0) * Math.pow(v, 1.7);
  const half = (v) => 34 + (o.wide ?? 1) * 1250 * Math.pow(v, 1.7);
  return { y0, yB, vx, Y, half };
}
export function kollidam(lt = 0, o = {}) {
  const nc = tinter(o), dam = clamp(o.dam ?? 0), gd = clamp(o.goldDam ?? 0), damV = o.damV ?? 0.5;
  const { y0, vx, Y, half } = kGeom(o);
  // banks: earth + grass beyond the bed
  rect(-300, y0, W + 600, H + 300 - y0, nc(A.earth));
  for (let i = 0; i < 8; i++) { const v = 0.08 + i * 0.12; ell(rnd(i * 3.1) < 0.5 ? vx - half(v) - 120 - 160 * v : vx + half(v) + 120 + 160 * v, Y(v), 120 + 260 * v, 6 + 22 * v, nc(i % 2 ? A.grass : A.scrub)); }
  // the wide sandy bed
  ctx.fillStyle = nc(A.sand); ctx.beginPath(); ctx.moveTo(vx - half(0) - 20, y0);
  for (let i = 0; i <= 30; i++) { const v = i / 30; ctx.lineTo(vx - half(v) * 1.08 - 20 + Math.sin(v * 9) * 14 * v, Y(v)); }
  for (let i = 30; i >= 0; i--) { const v = i / 30; ctx.lineTo(vx + half(v) * 1.08 + 20 + Math.sin(v * 7 + 1) * 14 * v, Y(v)); }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) { const v = 0.1 + rnd(i * 2.2) * 0.9; ell(vx + (rnd(i * 5.3) - 0.5) * 1.6 * half(v), Y(v), 40 + 120 * v, 3 + 9 * v, nc(A.sandDk)); }
  const cx = (c, v) => vx + half(v) * (c[0] * 0.85 + c[1] * 1.6 * Math.sin(Math.pow(v, 0.6) * c[2] * 1.6 + c[3] + lt * 0.05)) * Math.min(1, 0.35 + v * 1.4);
  const cw = (c, v) => half(v) * c[4] * (0.7 + 0.3 * Math.sin(v * 5 + c[3])) + 6;
  // pool backed up behind the dam (upstream = smaller v)
  const pool = dam * 0.22;
  const drawCh = (vA, vB, col, wMul = 1) => {
    for (const c of CH) {
      ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const v = lerp(vA, vB, i / 24); ctx.lineTo(cx(c, v) - cw(c, v) * wMul, Y(v)); }
      for (let i = 24; i >= 0; i--) { const v = lerp(vA, vB, i / 24); ctx.lineTo(cx(c, v) + cw(c, v) * wMul, Y(v)); }
      ctx.closePath(); ctx.fill();
    }
  };
  drawCh(0, 1, nc(A.teal), 1);
  drawCh(0, 1, nc(A.deep), 0.42);
  if (dam > 0) {
    // water piles up behind the dam: a full-width teal pool from the dam back upstream
    // layered so the far edge melts into the braided channels (wavy, softer) and the water deepens toward the dam
    const va = Math.max(0, damV - pool);
    const layer = (vFar, col, a, inset) => {
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i <= 24; i++) { const v = lerp(vFar, damV, i / 24), k = i / 24, wv = Math.sin(i * 1.7 + lt * 1.2) * 6 * (1 - k); ctx.lineTo(vx - half(v) * (inset + (1.04 - inset) * eo(k)) - 6, Y(v) + wv); }
      for (let i = 24; i >= 0; i--) { const v = lerp(vFar, damV, i / 24), k = i / 24, wv = Math.sin(i * 2.3 + 1 + lt * 1.2) * 6 * (1 - k); ctx.lineTo(vx + half(v) * (inset + (1.04 - inset) * eo(k)) + 6, Y(v) + wv); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };
    layer(va, nc(A.teal), 0.55, 0.55); layer(lerp(va, damV, 0.25), nc(A.teal), 1, 0.7);
    layer(lerp(va, damV, 0.55), nc(mix(A.teal, A.deep, 0.5)), 0.9, 0.85); layer(lerp(va, damV, 0.8), nc(A.deep), 0.8, 0.95);
    // calm reflections on the held water
    ctx.save(); ctx.globalAlpha *= 0.35; ctx.strokeStyle = nc(A.foam); ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const v = lerp(va + pool * 0.3, damV - 0.01, rnd(i * 3.7)), x = vx + (rnd(i * 5.1) - 0.5) * half(v) * 1.4, len = 20 + half(v) * 0.12; ctx.lineWidth = 2 + 4 * v; ctx.beginPath(); ctx.moveTo(x - len / 2 + Math.sin(lt + i) * 6, Y(v)); ctx.lineTo(x + len / 2 + Math.sin(lt + i) * 6, Y(v)); ctx.stroke(); }
    ctx.restore();
  }
  // flow streaks moving toward camera
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const c = CH[i % CH.length], q = (rnd(i * 1.9) + lt * (0.08 + 0.04 * rnd(i))) % 1, v = q;
    if (dam > 0 && v > damV - pool && v < damV + 0.02) continue;
    const x = cx(c, v) + (rnd(i * 4.7) - 0.5) * cw(c, v) * 1.2, yy = Y(v), len = 10 + 90 * v;
    ctx.globalAlpha = 0.55 * Math.sin(q * Math.PI); ctx.strokeStyle = nc(A.foam); ctx.lineWidth = 2 + 5 * v;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + (x - vx) * 0.04, yy + len * 0.25); ctx.stroke();
  }
  ctx.restore();
  // the dam: a low line of blocks across the river
  if (dam > 0) {
    const yd = Y(damV), hw = half(damV) * 1.1 + 26, sc = 0.08 + 1.25 * Math.pow(damV, 1.7);
    const bw = 160 * sc * 0.98, n = Math.ceil((hw * 2) / bw);
    const shown = Math.round(n * eo(dam));
    // foam spilling over the front edge + downstream white water
    const spill = clamp((dam - 0.6) / 0.4);
    for (let j = 0; j < n; j++) {
      if (j >= shown) continue;
      const bx = vx - hw + bw * (j + 0.5), mid = Math.abs(j - n / 2) < n * 0.47;
      block(bx, yd, sc, lt, { wet: true, gold: gd, tint: o.tint, night: o.night, dusk: o.dusk, seed: j * 2.3, rot: (rnd(j * 7.7) - 0.5) * 0.03 });
      if (spill > 0 && mid) {
        // water sheets over the top of the block
        const fy = yd - 46 * sc, ph = lt * 3 + j * 0.9;
        ctx.save(); ctx.globalAlpha *= 0.85 * spill; ctx.fillStyle = nc(A.foam);
        ctx.beginPath(); ctx.ellipse(bx, fy + Math.sin(ph) * 2 * sc, bw * 0.52, 10 * sc, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha *= 0.7;
        for (let k = 0; k < 3; k++) { const q = (lt * 1.6 + k / 3 + rnd(j)) % 1; ell(bx + (k - 1) * bw * 0.28, yd + 50 * sc + q * 60 * sc, (14 + 18 * q) * sc, (8 + 6 * q) * sc, nc(A.foam)); }
        ctx.restore();
      }
    }
    if (spill > 0) {
      ctx.save(); ctx.globalAlpha *= 0.65 * spill; ctx.strokeStyle = nc(A.foam); ctx.lineWidth = 6 * sc + 2; ctx.beginPath();
      for (let x = vx - hw; x <= vx + hw; x += 10) { const yy = yd + 58 * sc + Math.sin(x * 0.04 + lt * 4) * 6 * sc; x === vx - hw ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
      ctx.stroke(); ctx.restore();
    }
  }
}
kollidam.damY = (o = {}) => kGeom(o).Y(o.damV ?? 0.5);
kollidam.geom = (o = {}) => kGeom(o);

// ======================================================================= A1 · THE FALL (hook)
const BLOODSKY = ['#F6C27A', '#EE9A55', '#DE6A3E', '#C2442E', '#9A2E2A'];
// low-angle wall receding to the right toward a vanishing point near eye level (the camera sits at its foot)
const VP = [1500, 1450], WX0 = -80, WTOP0 = 140, WBOT0 = 2150, WROWS = 12, WCOLS = 11, WZ1 = 2.32;
const wz = (a) => 1 + a * (WZ1 - 1); // a 0..1 along the wall -> depth
const wpt = (a, h) => { const z = wz(a); return [VP[0] + (WX0 - VP[0]) / z, VP[1] + (lerp(WTOP0, WBOT0, h) - VP[1]) / z]; };
const GAP = { r: 0, c: 3 };
function lowWall(lt, gapOn) {
  const q = (a, h) => wpt(a, h);
  poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], mix(A.joint, A.stoneSh, 0.45));
  for (let r = 0; r < WROWS; r++) {
    const h0 = r / WROWS, h1 = (r + 1) / WROWS, off = r % 2 ? 0.5 : 0;
    for (let c = -1; c <= WCOLS; c++) {
      const a0 = clamp((c + off) / WCOLS), a1 = clamp((c + off + 1) / WCOLS);
      if (a1 - a0 <= 0.001) continue;
      if (gapOn && r === GAP.r && c === GAP.c) continue;
      const [x0, y0] = q(a0, h0), [x1, y1] = q(a1, h0), [x2, y2] = q(a1, h1), [x3, y3] = q(a0, h1);
      const z = wz((a0 + a1) / 2), j = 4.5 / z;
      const hsh = rnd(r * 13.1 + c * 3.7), dark = 0.12 + 0.5 * h0; // darker toward the foot (in shadow)
      const face = mix(mix(A.stone, hsh > 0.5 ? A.stoneHi : A.stoneSh, 0.3 * hsh), '#7A4A3E', dark * 0.55);
      const ins = (px, py, cx, cy) => [px + (cx - px) * 0.0 + Math.sign(cx - px) * j, py + Math.sign(cy - py) * j];
      const cx = (x0 + x2) / 2, cy = (y0 + y2) / 2;
      const p0 = ins(x0, y0, cx, cy), p1 = ins(x1, y1, cx, cy), p2 = ins(x2, y2, cx, cy), p3 = ins(x3, y3, cx, cy);
      poly([p0, p1, p2, p3], face);
      // warm lit top lip of each block
      const lip = 0.16; poly([p0, p1, [lerp(p1[0], p2[0], lip), lerp(p1[1], p2[1], lip)], [lerp(p0[0], p3[0], lip), lerp(p0[1], p3[1], lip)]], mix(A.stoneHi, '#FFD9A6', 0.35 - dark * 0.3));
      // the gap's neighbours at the top course glow warm in the rim light
    }
  }
  if (gapOn) { const [x0, y0] = q(GAP.c / WCOLS, 0), [x1, y1] = q((GAP.c + 1) / WCOLS, 0), [x2, y2] = q((GAP.c + 1) / WCOLS, 1 / WROWS), [x3, y3] = q(GAP.c / WCOLS, 1 / WROWS); poly([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], '#3A2422'); }
  // coping course with rounded merlons along the top edge (silhouette against the sky)
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N, [xa, ya] = q(a, 0), [xb, yb] = q(b, 0), hh = 34 / wz(a);
    if (gapOn && a >= GAP.c / WCOLS - 0.01 && b <= (GAP.c + 1) / WCOLS + 0.01) continue;
    poly([[xa, ya], [xb, yb], [xb, yb - hh * 0.5], [xa, ya - hh * 0.5]], A.granite);
    if (i % 2 === 0) { ctx.fillStyle = A.granite; ctx.beginPath(); ctx.ellipse((xa + xb) / 2, (ya + yb) / 2 - hh * 0.5, (xb - xa) * 0.42, hh * 0.55, 0, Math.PI, 0); ctx.fill(); }
  }
  const [ta, tay] = q(0, 0), [tb, tby] = q(1, 0); stroke([[ta, tay - 2], [tb, tby - 2]], '#FFD39A', 4);
}
const fallPos = (lt) => {
  const a = (GAP.c + 0.5) / WCOLS, [x0, y0] = wpt(a, 0.5 / WROWS), s0 = 1.02 / wz(a) * 1.25;
  if (lt <= 0) { const w = clamp((lt + 2) / 2); return { x: x0, y: y0 - 6 * w, s: s0, r: Math.sin(lt * 24) * 0.04 * w + 0.1 * w * w, tip: 0.15 * w * w }; }
  const k = clamp(lt / 1.15), kk = Math.pow(k, 1.8);
  return { x: lerp(x0, 560, eio(k)), y: lerp(y0 - 6, 1020, eio(k)) - 140 * Math.sin(k * Math.PI) * (1 - k), s: s0 / (1 - 0.88 * kk), r: 0.1 + 0.55 * kk + 0.35 * k, tip: 0.15 + 0.2 * k };
};
export function a1Fall(lt) {
  const [dx, dy] = P.shk(lt, 0.05, 26, 0.55);
  ctx.save(); ctx.translate(dx, dy);
  P.bg(lt, { bands: BLOODSKY, sun: [800, 520, 150], sunCol: '#FBD99A', horizon: 1500 });
  // far flat plain + palmyras at eye level beyond the end of the wall
  rect(-300, 1450, W + 600, 600, A.earth); rect(-300, 1440, W + 600, 14, '#C77A55');
  for (const [px, sc] of [[1000, 0.6], [1060, 0.42]]) palmyra(px, 1460, sc, lt, '#5A2A28');
  // a gateway tower where the wall turns, dark against the sun
  ctx.save(); ctx.translate(wpt(1, 1)[0] + 70, wpt(1, 1)[1] + 4); ctx.scale(1.5, 1.5); gateTower(0, 1, lt, {}, (c) => mix(c, '#6A3430', 0.5), 1); ctx.restore();
  const p = fallPos(lt);
  lowWall(lt, lt > -0.02);
  // grit trickling from the joint, dust + chips after it goes
  for (let i = 0; i < 10; i++) { const q = ((lt * 1.3 + rnd(i * 2.1)) % 1 + 1) % 1; const [gx, gy] = wpt((GAP.c + rnd(i * 4.3)) / WCOLS, 1 / WROWS); circ(gx + q * 30, gy + q * 1100, 3 + 6 * q, mix(A.stone, '#6A3A2A', 0.3)); }
  if (lt > 0) for (let j = 6; j >= 1; j--) { const tj = lt - j * 0.07; if (tj < 0) continue; const pj = fallPos(tj); puff(pj.x + 30 * Math.sin(j * 2), pj.y - 30, 46 * pj.s * (0.6 + j * 0.15), j % 2 ? '#E8CFA6' : '#CDAA86', 0.6 * (1 - j / 7)); }
  const [bx0, by0] = wpt((GAP.c + 0.5) / WCOLS, 0);
  P.burst(bx0, by0, lt, 0.05, { col: '#B3202F', r: 400, n: 14 });
  P.burst(bx0, by0, lt, 0.09, { col: '#F6A04A', r: 200, n: 12 });
  // the loose block: underside face showing as it tips toward camera
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.s, p.s);
  const th = 90 * p.tip;
  ctx.fillStyle = '#8A7466'; ctx.beginPath(); ctx.moveTo(-80, 40); ctx.lineTo(80, 40); ctx.lineTo(80 - 14 * p.tip, 40 + th); ctx.lineTo(-80 + 14 * p.tip, 40 + th); ctx.closePath(); ctx.fill();
  ctx.restore();
  block(p.x, p.y, p.s, lt, { rot: p.r, seed: 9.1 });
  if (lt > 0) for (let i = 0; i < 9; i++) { const k = lt + 0.05, a = -Math.PI / 2 + (i - 4) * 0.33; rect(bx0 + Math.cos(a) * 520 * k, by0 + Math.sin(a) * 320 * k + 1000 * k * k, 16, 11, A.stoneSh); }
  ctx.restore();
  P.vignette(0.5);
}

// ======================================================================= A1b · the block crashes into the river (high angle, top-down)
function riverTop(lt, land) {
  // sand banks either side, teal river flowing down the frame, a row of blocks across it with ONE gap
  rect(-300, -300, W + 600, H + 600, A.sand);
  for (let i = 0; i < 10; i++) ell(rnd(i * 2.1) < 0.5 ? 60 : 1020, rnd(i * 3.7) * H, 60 + rnd(i) * 80, 18, A.sandDk);
  rect(-300, -300, 230, H + 600, A.earth); rect(W - 70, -300, 400, H + 600, A.earth);
  for (let i = 0; i < 6; i++) { scrub(-10, 200 + i * 330, 0.9, A.scrub); scrub(1100, 360 + i * 330, 0.9, A.scrub); }
  const yd = 1000, flow = lt * 900;
  poly([[170, -300], [920, -300], [930, H + 300], [150, H + 300]], A.teal);
  poly([[300, -300], [760, -300], [780, yd], [290, yd]], A.deep); // piled-up deep water above the dam
  for (let i = 0; i < 40; i++) {
    const x = 200 + rnd(i * 3.1) * 700, y = ((rnd(i * 1.7) * 2200 + flow * (0.7 + rnd(i) * 0.6)) % 2200) - 140;
    if (y > yd - 60 && y < yd + 60) continue;
    stroke([[x, y], [x + 4, y + 40 + rnd(i) * 50]], A.foam, 5 + rnd(i * 2) * 4);
  }
  // foam tumbling below the dam
  for (let i = 0; i < 14; i++) { const q = (lt * 1.4 + i / 14) % 1; puff(200 + rnd(i * 5.1) * 700, yd + 70 + q * 260, 30 + q * 30, A.foam, 0.8 * (1 - q)); }
  const bw = 112, n = 8, x0 = 540 - (n / 2) * bw;
  for (let j = 0; j < n; j++) {
    if (j === 4 && !land) continue;
    block(x0 + bw * (j + 0.5), yd, 0.7, lt, { wet: true, rot: (rnd(j * 7.1) - 0.5) * 0.06, seed: j });
  }
  if (!land) poly([[x0 + bw * 4 + 6, yd - 30], [x0 + bw * 5 - 6, yd - 30], [x0 + bw * 5 - 6, yd + 30], [x0 + bw * 4 + 6, yd + 30]], A.foam);
  return { gx: x0 + bw * 4.5, yd };
}
function a1bSplash(lt) {
  const land = 0.14, [dx, dy] = P.shk(lt, land, 22, 0.4);
  ctx.save(); ctx.translate(dx, dy);
  const { gx, yd } = riverTop(lt, lt >= land);
  if (lt < land) {
    const k = lt / land;
    block(lerp(500, gx, k), lerp(900, yd, k), lerp(5.5, 0.7, eo(k)), lt, { rot: lerp(1.1, 0.02, eo(k)), seed: 9.1 });
  }
  // spray ring + droplets
  const sk = clamp((lt - land) / 0.4);
  if (lt >= land && sk < 1) {
    ctx.save(); ctx.globalAlpha = 1 - sk; ctx.strokeStyle = A.foam; ctx.lineWidth = 26 * (1 - sk) + 4;
    ctx.beginPath(); ctx.ellipse(gx, yd, 80 + 330 * eo(sk), 60 + 220 * eo(sk), 0, 0, TAU); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.2, r = 60 + 380 * eo(sk) * (0.6 + 0.4 * rnd(i)); circ(gx + Math.cos(a) * r, yd + Math.sin(a) * r * 0.8, (14 + 10 * rnd(i * 3)) * (1 - sk), A.foam); }
    puff(gx, yd, 90 + 120 * sk, '#FFFFFF', 0.9 * (1 - sk));
  }
  ctx.restore();
  P.flash(0.5 * clamp(1 - Math.abs(lt - land) / 0.08), '#FFFFFF');
  P.vignette(0.35);
}

// ======================================================================= A5 · the living city about 1025 (high wide)
const ringPt = (cx, cy, rx, ry, a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
function ringWall(cx, cy, rx, ry, a0, a1, lt) {
  // a band of wall following the ellipse from angle a0 to a1; height grows toward the camera (sin a > 0)
  const N = 70;
  for (let i = 0; i < N; i++) {
    const aa = lerp(a0, a1, i / N), ab = lerp(a0, a1, (i + 1) / N);
    const [xa, ya] = ringPt(cx, cy, rx, ry, aa), [xb, yb] = ringPt(cx, cy, rx, ry, ab);
    const ha = 18 + 22 * (0.5 + 0.5 * Math.sin(aa)), hb = 18 + 22 * (0.5 + 0.5 * Math.sin(ab));
    const facing = Math.sin((aa + ab) / 2) > 0, lit = Math.cos((aa + ab) / 2) < 0.2;
    const col = facing ? (lit ? A.stone : mix(A.stone, A.stoneSh, 0.55)) : mix(A.stoneSh, A.towerSh, 0.3);
    poly([[xa, ya], [xb, yb], [xb, yb - hb], [xa, ya - ha]], col);
    // joints
    if (facing) { ctx.save(); ctx.globalAlpha = 0.35; stroke([[xa, ya - ha * 0.5], [xb, yb - hb * 0.5]], A.joint, 1.5); if (i % 2) stroke([[xa, ya], [xa, ya - ha]], A.joint, 1.5); ctx.restore(); }
    // cap + merlons
    poly([[xa, ya - ha], [xb, yb - hb], [xb, yb - hb - 5], [xa, ya - ha - 5]], A.granite);
    if (i % 2 === 0) circ((xa + xb) / 2, (ya + yb) / 2 - (ha + hb) / 2 - 5, 3 + 2 * Math.sin(aa) + 2, A.granite);
  }
}
function house(x, y, s, col, roof) {
  rect(x - 16 * s, y - 14 * s, 32 * s, 14 * s, col);
  poly([[x - 19 * s, y - 13 * s], [x + 19 * s, y - 13 * s], [x + 12 * s, y - 24 * s], [x - 12 * s, y - 24 * s]], roof);
  rect(x + 4 * s, y - 14 * s, 12 * s, 14 * s, mix(col, '#5A3020', 0.25));
}
function palace(x, y, s) {
  // brick palace: courtyard ring of terracotta halls with red-tile roofs, a taller central hall
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = A.brick, bd = A.brickDk, tl = A.tile, tlh = mix(A.tile, '#D87A50', 0.35);
  poly([[-170, 0], [170, 0], [130, -90], [-130, -90]], mix(A.lime, A.earth, 0.25)); // courtyard ground
  const hall = (hx, hy, w, h, rh) => {
    rect(hx - w / 2, hy - h, w, h, br); rect(hx + w * 0.2, hy - h, w * 0.3, h, bd);
    for (let k = 0; k < 4; k++) rect(hx - w / 2 + 8 + k * (w - 16) / 4, hy - h * 0.7, 6, h * 0.4, '#5A2A1C');
    poly([[hx - w / 2 - 8, hy - h], [hx + w / 2 + 8, hy - h], [hx + w / 2 - 6, hy - h - rh], [hx - w / 2 + 6, hy - h - rh]], tl);
    poly([[hx - w / 2 - 8, hy - h], [hx - w / 2 + 6, hy - h - rh], [hx, hy - h - rh], [hx - 10, hy - h]], tlh);
  };
  hall(-40, -90, 200, 26, 18); // back hall
  hall(-130, -40, 70, 30, 18); hall(130, -40, 70, 30, 18);
  hall(0, -36, 110, 58, 34); // central tall hall
  hall(-90, 0, 130, 28, 18); hall(95, 0, 120, 28, 18);
  ctx.restore();
}
function tinyPerson(x, y, s, col, head) {
  ell(x, y - 9 * s, 4 * s, 9 * s, col); circ(x, y - 21 * s, 3.6 * s, '#5A3A2A'); if (head) ell(x, y - 23 * s, 4.4 * s, 2.4 * s, head);
}
function cityScene(lt, d) {
  const pan = lerp(-30, 30, eio(clamp(lt / d)));
  const HZ = 520;
  plainBg(lt, { y: HZ, sky: ['#F9E8B6', A.gold1, A.gold2, '#E9A060'], sun: [860, 260, 110], sunCol: '#FFF0C8', palms: false, pan });
  ctx.save(); ctx.translate(-pan, 0);
  // far palmyras along the horizon
  for (const [px, sc] of [[40, 0.2], [110, 0.16], [300, 0.12], [820, 0.14], [960, 0.2], [1060, 0.17]]) palmyra(px, HZ + 30, sc, lt, mix(A.palmyra, A.haze, 0.25));
  // the big tank (beyond the wall, upper right) glinting
  ell(890, 640, 260, 54, mix(A.earthDk, A.grass, 0.3)); ell(890, 640, 236, 44, A.teal); ell(880, 634, 190, 26, mix(A.teal, '#9FD3CB', 0.35));
  for (let i = 0; i < 9; i++) { const q = (lt * 0.7 + i / 9) % 1; ctx.save(); ctx.globalAlpha = Math.sin(q * Math.PI); stroke([[740 + rnd(i * 2.3) * 300, 628 + rnd(i * 3.1) * 22], [762 + rnd(i * 2.3) * 300, 628 + rnd(i * 3.1) * 22]], '#FFF6D8', 4); ctx.restore(); }
  // fields + grass patches on the plain
  for (let i = 0; i < 8; i++) ell(rnd(i * 4.7) * 1200 - 60, 700 + rnd(i * 2.2) * 700, 150, 22, i % 2 ? A.grass : A.lime);
  const cx = 540, cy = 1010, rx = 520, ry = 300;
  // inside ground
  ell(cx, cy, rx, ry, mix(A.earth, A.lime, 0.42));
  // streets (cross + ring road)
  ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = A.lime; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(cx - rx, cy); ctx.lineTo(cx + rx, cy); ctx.moveTo(cx, cy - ry); ctx.lineTo(cx, cy + ry); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.72, ry * 0.72, 0, 0, TAU); ctx.stroke(); ctx.restore();
  // back half of the ring wall
  ringWall(cx, cy, rx, ry, Math.PI, TAU, lt);
  // gate tower at the back (north)
  ctx.save(); ctx.translate(cx, cy - ry + 2); ctx.scale(0.2, 0.2); gateTower(0, 1, lt, {}, (c) => c, 1); ctx.restore();
  // houses: rows of small cream / terracotta homes (back to front)
  const items = [];
  for (let i = 0; i < 120; i++) {
    const a = rnd(i * 1.37) * TAU, r = 0.3 + 0.62 * Math.sqrt(rnd(i * 2.71));
    const hx = cx + Math.cos(a) * rx * r, hy = cy + Math.sin(a) * ry * r;
    if (Math.abs(hx - cx) < 20 || Math.abs(hy - cy) < 12) continue;
    if (hx > 330 && hx < 760 && hy > 860 && hy < 1110) continue; // temple + palace precinct
    items.push({ y: hy, f: () => house(hx, hy, 0.55 + 0.5 * (hy - 700) / 600, i % 3 ? A.lime : mix(A.brick, A.lime, 0.35), i % 2 ? A.tile : mix(A.tile, A.brick, 0.5)) });
  }
  // palace (left of centre) and temple precinct (right of centre)
  items.push({ y: 1080, f: () => palace(400, 1080, 0.95) });
  items.push({ y: 1020, f: () => {
    // temple enclosure (low inner wall) + the tower
    poly([[560, 1040], [780, 1040], [750, 960], [590, 960]], mix(A.lime, A.granite, 0.4));
    stroke([[560, 1040], [780, 1040], [750, 960], [590, 960], [560, 1040]], A.granite, 8);
    templeTower(670, 1010, 0.52, lt, { glow: 0.8 });
  } });
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  // tiny faceless people along the main streets
  for (let i = 0; i < 26; i++) {
    const q = (rnd(i * 3.3) + lt * (0.012 + 0.01 * rnd(i)) * (i % 2 ? 1 : -1) + 4) % 1;
    let px, py; if (i % 3 === 0) { px = cx + 10; py = lerp(cy - ry, cy + ry, q); } else { px = lerp(cx - rx * 0.9, cx + rx * 0.9, q); py = cy + 12; }
    tinyPerson(px + (i % 2) * 14, py, 0.8 + 0.6 * (py - 700) / 600, i % 2 ? A.cloth : A.clothDk, i % 4 === 0 ? A.cloth : null);
  }
  // front half of the ring wall + gate towers east, west, south
  ringWall(cx, cy, rx, ry, 0, Math.PI, lt);
  for (const [a, sc] of [[0, 0.24], [Math.PI, 0.24], [Math.PI / 2, 0.34]]) { const [gx, gy] = ringPt(cx, cy, rx, ry, a); ctx.save(); ctx.translate(gx, gy + 2); ctx.scale(sc, sc); gateTower(0, 1, lt, {}, (c) => c, 1); ctx.restore(); }
  // a road out of the south gate toward camera with people + a cart
  poly([[cx - 30, cy + ry], [cx + 30, cy + ry], [cx + 120, 1700], [cx - 120, 1700]], A.lime);
  for (let i = 0; i < 6; i++) { const q = (rnd(i * 5.5) + lt * 0.03) % 1, py = lerp(cy + ry + 20, 1560, q); tinyPerson(cx - 30 + (i % 2) * 50 + (py - 1300) * 0.12 * (i % 2 ? 1 : -1), py, 1.2 + 1.6 * q, i % 2 ? A.cloth : A.clothDk, A.cloth); }
  ctx.restore();
  // foreground: palmyras framing + scrub (fast parallax)
  palmyra(40 - pan * 1.4, 1640, 0.95, lt); palmyra(1060 - pan * 1.4, 1700, 1.1, lt); scrub(900 - pan * 1.2, 1500, 1.0); scrub(170 - pan * 1.2, 1470, 0.8);
}

// ======================================================================= A6 · Rajendra at the Ganges (dawn)
function rajendra(x, y, s, lt) {
  // faceless royal silhouette seen from behind: long maroon robe, gold sash, tall plain gold crown
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(lt * 1.6) * 8;
  ell(0, 0, 150, 22, 'rgba(60,30,20,0.25)');
  // robe (long, flaring slightly, hem stirring in the river wind)
  ctx.fillStyle = A.maroon; ctx.beginPath(); ctx.moveTo(-80, -520); ctx.quadraticCurveTo(-130, -260, -128 + sw * 0.3, -6); ctx.quadraticCurveTo(0, 8, 132 + sw, -10); ctx.quadraticCurveTo(122, -280, 80, -520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = A.maroonDk; ctx.beginPath(); ctx.moveTo(30, -520); ctx.quadraticCurveTo(90, -260, 96 + sw, -6); ctx.quadraticCurveTo(122, -8, 132 + sw, -10); ctx.quadraticCurveTo(122, -280, 80, -520); ctx.closePath(); ctx.fill();
  stroke([[-40, -420], [-50, -40]], A.maroonDk, 5); stroke([[10, -400], [14, -30]], A.maroonDk, 4);
  // shoulders + upper back
  ctx.fillStyle = A.maroon; ctx.beginPath(); ctx.moveTo(-96, -470); ctx.quadraticCurveTo(-100, -560, -40, -580); ctx.lineTo(40, -580); ctx.quadraticCurveTo(100, -560, 96, -470); ctx.closePath(); ctx.fill();
  // arms hanging at the sides
  ctx.fillStyle = A.maroonDk; ctx.beginPath(); ctx.ellipse(-104, -420, 26, 92, 0.08, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(104, -420, 26, 92, -0.08, 0, TAU); ctx.fill();
  // gold sash across the back + waist band
  ctx.strokeStyle = A.sash; ctx.lineWidth = 26; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(-84, -560); ctx.lineTo(80, -380); ctx.stroke();
  rect(-92, -380, 184, 22, A.sash);
  ctx.strokeStyle = A.sash; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, -362); ctx.quadraticCurveTo(76 + sw * 0.6, -280, 70 + sw, -200); ctx.stroke();
  // neck + head (from behind: plain dark, no features)
  rect(-22, -610, 44, 40, '#4A2A22');
  ell(0, -650, 50, 56, '#2E1E1A');
  // tall plain gold crown (tapering, no detail)
  ctx.fillStyle = A.sash; ctx.beginPath(); ctx.moveTo(-46, -680); ctx.quadraticCurveTo(-38, -760, -20, -810); ctx.lineTo(20, -810); ctx.quadraticCurveTo(38, -760, 46, -680); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(A.sash, '#B07A1E', 0.5); ctx.beginPath(); ctx.moveTo(14, -680); ctx.quadraticCurveTo(16, -760, 8, -810); ctx.lineTo(20, -810); ctx.quadraticCurveTo(38, -760, 46, -680); ctx.closePath(); ctx.fill();
  ell(0, -814, 22, 12, A.sash); circ(0, -828, 10, A.sash); rect(-50, -690, 100, 16, mix(A.sash, '#B07A1E', 0.35));
  ctx.restore();
}
function gangesScene(lt, d) {
  const HZ = 760, k = clamp(lt / d);
  P.bg(lt, { bands: ['#E9D2C6', '#F1D9BE', '#F3CFA4', '#F0BF8E'], sun: [250, HZ - 70, 95], sunCol: '#FFF1D2', horizon: HZ + 20 });
  // misty far bank
  ctx.fillStyle = mix('#B9B2BE', '#F1D9BE', 0.25); ctx.beginPath(); ctx.moveTo(-300, HZ + 20);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, HZ - 10 - 8 * Math.sin(x * 0.01) - 5 * Math.sin(x * 0.033));
  ctx.lineTo(W + 300, HZ + 20); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 22; i++) ell(rnd(i * 2.9) * 1300 - 100, HZ - 10, 14 + rnd(i) * 18, 8 + rnd(i * 3) * 6, mix('#9E98A8', '#F1D9BE', 0.35));
  // the very wide pale river
  rect(-300, HZ + 4, W + 600, 1260 - HZ, '#C9D3CF');
  for (let i = 0; i < 6; i++) rect(-300, HZ + 10 + i * i * 13, W + 600, 3 + i, mix('#C9D3CF', '#E8EEE6', 0.6));
  // sun path glitter on the water
  for (let i = 0; i < 22; i++) { const yy = HZ + 20 + i * 22, ww = 20 + i * 6 + Math.sin(lt * 3 + i) * 10; ctx.save(); ctx.globalAlpha = 0.65 - i * 0.02; rect(250 - ww / 2 + Math.sin(lt * 2 + i * 1.7) * 14, yy, ww, 4, '#FFF4DA'); ctx.restore(); }
  // drifting mist bands
  ctx.save(); ctx.globalAlpha = 0.35;
  for (let i = 0; i < 3; i++) { const x = ((lt * (14 + i * 6) + i * 400) % 1600) - 400; ell(x, HZ + 30 + i * 40, 420, 22, '#F6EEE6'); }
  ctx.restore();
  // near sandy bank (curving away to the right)
  ctx.fillStyle = A.sand; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(500, 1170, 1400, 1000); ctx.lineTo(1400, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#EEF2EA'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(500, 1170, 1400, 1000); ctx.stroke();
  for (let i = 0; i < 10; i++) ell(rnd(i * 3.3) * 1100, 1320 + rnd(i * 1.9) * 500, 80 + rnd(i) * 80, 6, A.sandDk);
  // a long line of tiny faceless soldiers along the bank, receding to the right (no flags)
  const items = [];
  for (let i = 0; i < 34; i++) {
    const u = i / 33, bx = lerp(560, 1120, Math.pow(u, 0.8)), by = lerp(1225, 1060, Math.pow(u, 0.8)) - 8, sc = lerp(0.2, 0.06, Math.pow(u, 0.7));
    items.push([bx + Math.sin(lt * 0.8 + i) * 1.5, by, sc, i]);
  }
  for (const [bx, by, sc, i] of items.reverse()) {
    P.person(bx, by, sc, { col: i % 3 ? '#6E5A44' : '#8A6E50', hat: 'turban', hatCol: '#E6DCC4', pose: 'stand', spear: i % 2 === 0, t: lt });
  }
  // Rajendra from behind, bottom left, looking over the river
  rajendra(330, 1560 + 20 * (1 - eo(clamp(lt / 1.2))), 1.0, lt);
  // light haze over everything far
  ctx.save(); ctx.globalAlpha = 0.18 + 0.05 * Math.sin(lt); rect(-300, HZ - 60, W + 600, 120, '#FFF2E2'); ctx.restore();
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { capital: Wd('capital', 0), into: Wd('into', 0), dam: Wd('dam', 0), stop: Wd('Stop', 1), y1025: Wd('1025', 2), raj: Wd('Rajendra', 3), ganges: Wd('Ganges', 3) };
  const a1b = t.capital - 0.05, a2 = t.into - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  // A1 · HOOK: a block breaks off the top of the tall wall and falls toward camera
  add({ id: 'a1-fall', at: 0, cam: [540, 900], zoom: 0.05, note: 'low angle at the foot of a tall cream-grey block wall against a blood-orange banded sky (gate tower + palmyra silhouettes): one plain block at the top is already tipping at frame 0, breaks loose and falls toward camera growing huge, dust trail, crimson burst + shake at 0.05', draw: (lt) => {
    a1Fall(lt); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0.1, 'rumble', { gain: 0.8 });

  // A1b · high angle: it crashes into the teal river, the gap in a row of blocks = a dam
  add({ id: 'a1b-splash', at: a1b, cam: [540, 1000], zoom: 0.04, note: 'top-down high angle on a rushing teal river between sand banks: the block drops into the one gap in a row of identical wet blocks lying across the river, white spray ring + flash, water piled up deep above and foaming below = a dam', draw: (lt) => {
    a1bSplash(lt); P.grain(); P.border();
  } });
  cue(a1b + 0.14, 'thud', { gain: 1 }); cue(a1b + 0.18, 'bubbles', { gain: 0.7 });

  // A2 · wide low across the stone dam at dusk, the lone temple tower on the horizon
  add({ id: 'a2-dam', at: a2, cam: [540, 1000], zoom: 0.035, note: 'wide low across a stone-block dam on the teal Kollidam at dusk, water spilling white over the blocks, sandy braided bed, far on the flat horizon the lone temple tower silhouette under a violet-orange banded sky (INTO A DAM?)', draw: (lt) => {
    const HZ = 980;
    plainBg(lt, { y: HZ, sky: DUSKSKY, sun: [300, HZ - 90, 90], sunCol: '#F9C98A', palms: false, dusk: 0.3 });
    templeTower(720, HZ + 6, 0.36, lt, { sil: 0.82, silCol: '#4A3550' });
    for (const [px, sc] of [[110, 0.4], [190, 0.3], [930, 0.34], [1020, 0.46]]) palmyra(px, HZ + 14, sc, lt, mix(A.palmyra, A.violet, 0.3));
    kollidam(lt, { y: HZ + 10, dam: 1, damV: 0.5, dusk: 0.5, vx: 600 });
    P.tag('INTO A DAM?', 540, 330, lt, t.dam - a2, { size: 70, bg: A.deep, rot: -0.04 });
    P.vignette(0.4); P.grain(); P.border();
  } });
  cue(t.dam, 'swell', { gain: 0.4 });

  // A3 · mini map over the Ariyalur travel poster + STOP 27 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Ariyalur 27 / 38) over an Ariyalur travel poster: gold banded sky, flat red-brown plain with limestone patches, palmyras, a small temple tower silhouette, the teal braided Kollidam at the bottom; STOP 27 / 38 ticket', draw: (lt) => {
    plainBg(lt, { pan: lt * 18, y: 1180, sun: [800, 330, 140] });
    templeTower(960 - lt * 6, 1186, 0.3, lt, { sil: 0.35, silCol: '#8A6A5A' });
    kollidam(lt, { y: 1400, wide: 1.2, vx: 700 });
    P.flash(0.45 * (1 - clamp((lt - miniD + 0.2) / 0.35)), A.night);
    drawMini(ctx, TNS.TN, { ep: 27, lt, d: miniD, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 27);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Ariyalur (ep 27)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 27, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · golden morning, high wide of the living city about 1025
  add({ id: 'a5-city', at: a5, cam: [540, 1000], zoom: 0.035, note: 'golden morning high wide of the living city ~1025: an oval ring of cream-grey block walls with four tiered gate towers, small cream/terracotta houses, the brick palace with red-tile roofs, the great temple tower rising in the middle, a big tank glinting beyond, tiny faceless people on the streets, palmyras framing, slow pan (GANGAIKONDA CHOLAPURAM, ABOUT 1025)', draw: (lt, d) => {
    cityScene(lt, d);
    P.tag('GANGAIKONDA', 540, 210, lt, 0.15, { size: 72, bg: A.towerSh, rot: -0.03 });
    P.tag('CHOLAPURAM', 540, 340, lt, 0.4, { size: 72, bg: A.towerSh, rot: 0.02 });
    P.tag('ABOUT 1025', 540, 1340, lt, t.y1025 - a5, { size: 70, bg: A.maroon, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a5 + 0.15, 'slide', { gain: 0.45 }); cue(t.y1025, 'pop', { gain: 0.45 });

  // A6 · Rajendra at the Ganges at dawn
  add({ id: 'a6-ganges', at: a6, cam: [420, 1100], zoom: 0.035, note: 'dawn: Rajendra (faceless royal silhouette, maroon robe, gold sash, tall plain gold crown) seen from behind on a sandy bank, looking over a very wide pale misty river with sun glitter; a long line of tiny faceless soldiers recedes along the bank (no flags) (RAJENDRA CHOLA, AS FAR AS THE GANGES)', draw: (lt, d) => {
    gangesScene(lt, d);
    P.tag('RAJENDRA CHOLA', 540, 250, lt, Math.max(0.1, t.raj - a6), { size: 70, bg: A.maroon, rot: -0.03 });
    P.tag('AS FAR AS THE GANGES', 560, 420, lt, t.ganges - a6, { size: 58, bg: A.deep, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a6 + 0.1, 'drum', { gain: 0.45 }); cue(t.ganges, 'pop', { gain: 0.4 });
}
