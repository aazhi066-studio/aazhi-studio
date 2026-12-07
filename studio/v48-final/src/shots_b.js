// Part B: lines 4-7 (L(4) .. L(8)), incl. the 1.0 s silent beat after line 7.  AAZHI 38 #16 Tiruchirappalli (Chanda Sahib, 1752).
// b1 smoky dusk, high poster view down the long green Srirangam island receding to far stepped gopurams between TWO teal rivers,
//    tiny emerald camp tents + smoke; at 'trapped' the rivers squeeze in, the island narrows, tiny red-coat rows pop on both banks.
// b2 night river bank: the big striped saffron-and-maroon tent with two torch poles, the saffron general at its mouth; Chanda Sahib
//    (emerald robe, white turban, green sash, from behind) walks slowly toward it (1752).
// b3 high night view across dark water: island bank below, the small glowing tent on the far bank; at 'safe' a dashed gold path
//    lights from the island to the tent (ACCOUNTS SAY, SAFE PASSAGE?).
// b4 the tent close at night: flap drops shut at 'seized', lamp glow goes out at 'head'; through the silence only wind, the dark
//    tent under the moon and the empty green sash settling on the sand (JUNE 1752 small, gone before the silence).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const ISLE = '#5E8F4A', ISLE_DK = '#4A7639', RIVER = '#3E9AA0', RIVER_DK = '#2E7A82', RIVER_HI = '#7CC4C4';
const GOP = '#C9B48A', GOP_DK = '#A8936A';
const EMER = '#2F6B4F', EMER_DK = '#21503A', SASH = '#3E8A5E', SASH_GOLD = '#D9A94A', TURBAN = '#F2ECE0';
const SAFF = '#E08A2E', SAFF_DK = '#B86A1E', MAROON = '#7A2430', MAROON_DK = '#561821';
const REDCOAT = '#B23A2E', NIGHT = '#1E2440', EMBER = '#C2412D', SKIN = '#6B4630';
const SMOKY = ['#7E7072', '#A27C70', '#C08A66', '#D59C62'];
const NIGHTB = ['#151a30', '#1E2440', '#2A2C4A', '#4A2E40', '#8A3A32'];

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function stars(n, yMax, lt, seed = 0) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i + seed + 77) * yMax, a = 0.3 + 0.3 * Math.sin(lt * 2.5 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
function moon(x, y, r) { glow(x, y, r * 3, '233,225,200', 0.18); disc(x, y, r, '#E9E1C8'); disc(x + r * 0.25, y - r * 0.1, r * 0.2, '#D6CDB2'); }
// small flame on a pole top
function torch(x, y, h, s, lt, seed = 0) {
  ctx.fillStyle = '#2A1A12'; ctx.fillRect(x - 6 * s, y - h, 12 * s, h);
  const f = 1 + Math.sin(lt * 12 + seed) * 0.1;
  glow(x, y - h - 20 * s, 120 * s, '255,170,70', 0.4);
  ctx.save(); ctx.translate(x, y - h); ctx.rotate(Math.sin(lt * 3 + seed) * 0.12);
  const tear = (hh, ww, col) => { ctx.beginPath(); ctx.moveTo(0, -hh); ctx.bezierCurveTo(ww * 0.6, -hh * 0.55, ww, -hh * 0.1, 0, 0); ctx.bezierCurveTo(-ww, -hh * 0.1, -ww * 0.6, -hh * 0.55, 0, -hh); ctx.fillStyle = col; ctx.fill(); };
  tear(60 * s * f, 22 * s, '#FFD15C'); tear(32 * s * f, 13 * s, '#F08A2A');
  ctx.restore();
}

// THE TENT: big striped saffron-and-maroon marquee, plain knob finial (no flag). y = ground. flap 0 open .. 1 shut, lamp 0..1, dark 0..1 night tint.
function tent(x, y, s, lt, o = {}) {
  const flap = o.flap || 0, lamp = o.lamp ?? 1, dark = o.dark ?? 0.25, wind = o.wind ?? 1;
  const tint = (c) => P.mix(P.mix(c, NIGHT, dark), '#F2A64A', lamp * (o.inner ?? 0) * 0.35);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // shadow on the ground
  ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(30, 6, 380, 34, 0, 0, TAU); ctx.fillStyle = '#0C0E1A'; ctx.fill(); ctx.restore();
  // walls with vertical stripes, hem ripples in the wind
  const ww = 300, wh = 360, n = 10, sw = (2 * ww) / n;
  for (let i = 0; i < n; i++) {
    const x0 = -ww + i * sw, r0 = Math.sin(lt * 3.2 + i * 0.9) * 7 * wind, r1 = Math.sin(lt * 3.2 + (i + 1) * 0.9) * 7 * wind;
    poly([[x0, -wh], [x0 + sw, -wh], [x0 + sw + r1, 0], [x0 + r0, 0]], tint(i % 2 ? MAROON : SAFF));
  }
  // right side in shade
  ctx.save(); ctx.globalAlpha = 0.28; poly([[120, -wh], [ww, -wh], [ww + 6, 0], [120, 0]], '#0C0E1A'); ctx.restore();
  // roof: radiating stripes to the apex
  const ry = -wh, ax = 0, ay = -wh - 290, rw = 340, rn = 12;
  for (let i = 0; i < rn; i++) {
    const x0 = -rw + (i * 2 * rw) / rn, x1 = -rw + ((i + 1) * 2 * rw) / rn;
    poly([[ax, ay], [x0, ry], [x1, ry]], tint(i % 2 ? SAFF : MAROON));
  }
  ctx.save(); ctx.globalAlpha = 0.25; poly([[ax, ay], [rw * 0.3, ry], [rw, ry]], '#0C0E1A'); ctx.restore();
  // plain knob finial
  ctx.fillStyle = tint('#3A2418'); ctx.fillRect(-5, ay - 50, 10, 54); disc(0, ay - 56, 14, tint(SASH_GOLD));
  // scalloped valance
  ctx.fillStyle = tint(MAROON_DK); ctx.fillRect(-rw, ry - 4, 2 * rw, 26);
  for (let i = 0; i < 14; i++) { const cx = -rw + 24 + i * ((2 * rw - 48) / 13); ctx.beginPath(); ctx.arc(cx, ry + 20, 24, 0, Math.PI); ctx.fillStyle = tint(MAROON_DK); ctx.fill(); }
  ctx.fillStyle = tint(SASH_GOLD); ctx.fillRect(-rw, ry - 8, 2 * rw, 6);
  // doorway
  const dw = 96, dtop = -280;
  const inside = P.mix('#140A0A', '#F6B858', lamp);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-dw, 0); ctx.lineTo(-dw * 0.4, dtop); ctx.lineTo(dw * 0.4, dtop); ctx.lineTo(dw, 0); ctx.closePath(); ctx.fillStyle = inside; ctx.fill(); ctx.clip();
  if (lamp > 0.02) { // hanging lamp inside
    const sx = Math.sin(lt * 1.8) * 8;
    ctx.strokeStyle = '#3A2418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, dtop); ctx.lineTo(sx, dtop + 90); ctx.stroke();
    glow(sx, dtop + 104, 120, '255,236,170', 0.8 * lamp); disc(sx, dtop + 104, 12, P.mix('#5A3A20', '#FFF3C8', lamp));
    ctx.fillStyle = P.mix('#3A1E10', '#C9803A', lamp); ctx.fillRect(-dw, -40, 2 * dw, 40); // rug
  }
  // the flap: a striped panel dropping from the top of the doorway
  if (flap > 0) {
    const fb = lerp(dtop, 4, Math.min(flap, 1.04)), sk = flap >= 1 ? Math.sin(lt * 9) * 10 * (o.flapSwing ?? 0) : 0;
    for (let i = 0; i < 4; i++) {
      const x0 = -dw + i * (dw / 2), x1 = x0 + dw / 2;
      poly([[x0, dtop - 4], [x1, dtop - 4], [x1 + sk, fb], [x0 + sk, fb]], tint(i % 2 ? SAFF : MAROON));
    }
    ctx.fillStyle = tint(MAROON_DK); ctx.fillRect(-dw + sk, fb - 14, 2 * dw, 14);
  }
  ctx.restore();
  // tied-back flaps at the sides of the doorway (only while open)
  const tie = 1 - clamp(flap * 3);
  if (tie > 0) {
    ctx.save(); ctx.globalAlpha = tie;
    poly([[-dw * 0.4, dtop], [-dw - 20, -130], [-dw - 4, 0], [-dw, 0]], tint(MAROON));
    poly([[dw * 0.4, dtop], [dw + 20, -130], [dw + 4, 0], [dw, 0]], tint(MAROON));
    ctx.restore();
  }
  // door frame line
  ctx.strokeStyle = tint(MAROON_DK); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-dw, 0); ctx.lineTo(-dw * 0.4, dtop); ctx.lineTo(dw * 0.4, dtop); ctx.lineTo(dw, 0); ctx.stroke();
  ctx.restore();
}

// faceless figure (no features). back = seen from behind. y = feet, height ~300*s.
function figure(x, y, s, lt, o = {}) {
  const walk = o.walk || 0, step = Math.sin(lt * 4.2) * walk, bob = Math.abs(Math.sin(lt * 4.2)) * 4 * walk;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s);
  // feet
  ctx.fillStyle = '#2A1A12'; ctx.beginPath(); ctx.ellipse(-20 + step * 14, -4, 20, 9, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(20 - step * 14, -4, 20, 9, 0, 0, TAU); ctx.fill();
  // long robe
  const sway = Math.sin(lt * 2.1) * 6;
  poly([[-62 + sway, -10], [62 + sway, -10], [44, -150], [40, -236], [-40, -236], [-44, -150]], o.robe);
  ctx.save(); ctx.globalAlpha = 0.45; poly([[18 + sway, -10], [62 + sway, -10], [44, -150], [40, -236], [20, -236]], o.robeDk); ctx.restore();
  // waist band / cummerbund
  if (o.band) { ctx.fillStyle = o.band; ctx.fillRect(-46, -158, 92, 22); }
  // sash across the back from the right shoulder to the left hip, gold-edged, a tail flutters
  if (o.sash) {
    ctx.lineCap = 'butt';
    ctx.strokeStyle = o.sashEdge || o.sash; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(38, -232); ctx.lineTo(-40, -138); ctx.stroke();
    ctx.strokeStyle = o.sash; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(38, -232); ctx.lineTo(-40, -138); ctx.stroke();
    if (o.tail) {
      const tw = Math.sin(lt * 5) * 14, tw2 = Math.sin(lt * 5 - 1) * 20;
      ctx.lineCap = 'round';
      ctx.strokeStyle = o.sashEdge || o.sash; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-40, -138); ctx.quadraticCurveTo(-74, -110 + tw, -96, -70 + tw2); ctx.stroke();
      ctx.strokeStyle = o.sash; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-40, -138); ctx.quadraticCurveTo(-74, -110 + tw, -96, -70 + tw2); ctx.stroke();
    }
  }
  // arms
  ctx.strokeStyle = o.robe; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-44, -222); ctx.lineTo(-56 - step * 10, -128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, -222); ctx.lineTo(56 + step * 10, -128); ctx.stroke();
  // neck + head (faceless) + turban
  ctx.fillStyle = SKIN; ctx.fillRect(-11, -258, 22, 26);
  disc(0, -280, 30, SKIN);
  ctx.beginPath(); ctx.ellipse(0, -294, 40, 30, 0, 0, TAU); ctx.fillStyle = o.turban; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -282, 34, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
  ctx.restore();
}
const chanda = (x, y, s, lt, walk = 0) => figure(x, y, s, lt, { robe: EMER, robeDk: EMER_DK, turban: TURBAN, sash: SASH, sashEdge: SASH_GOLD, tail: true, walk });
const general = (x, y, s, lt) => figure(x, y, s, lt, { robe: SAFF, robeDk: SAFF_DK, turban: MAROON, band: MAROON });

// plain stepped gopuram silhouette (no sculpture). y = base, w = base width, h = height.
function gopuram(x, y, w, h, col, dk) {
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const k0 = i / tiers, k1 = (i + 1) / tiers, w0 = lerp(w, w * 0.42, k0), w1 = lerp(w, w * 0.42, k1);
    poly([[x - w0 / 2, y - h * k0], [x + w0 / 2, y - h * k0], [x + w1 / 2, y - h * k1 + 2], [x - w1 / 2, y - h * k1 + 2]], col);
    ctx.fillStyle = dk; ctx.fillRect(x - w0 / 2, y - h * k0 - 4, w0, 4);
  }
  const tw = w * 0.42; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - tw / 2 - 6, y - h - h * 0.08, tw + 12, h * 0.09, h * 0.04); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.35; poly([[x + w * 0.1, y], [x + w / 2, y], [x + tw / 2, y - h], [x + tw * 0.1, y - h]], dk); ctx.restore();
}
// smoke puff column (deterministic), rising from (x, y)
function smokeCol(x, y, s, lt, seed, col = '#6E6266', a = 0.45) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < 7; i++) {
    const ph = (lt * 0.18 + i / 7 + rnd(seed) * 0.3) % 1;
    ctx.globalAlpha = a * (1 - ph) * clamp(ph * 6);
    disc(x + ph * 160 * s + Math.sin(ph * 6 + seed) * 16 * s, y - ph * 420 * s, (26 + ph * 70) * s, col);
  }
  ctx.restore();
}
// small emerald camp tent. y = ground
function campTent(x, y, s, col = EMER) {
  poly([[x - 40 * s, y], [x + 40 * s, y], [x, y - 46 * s]], col);
  poly([[x, y - 46 * s], [x + 40 * s, y], [x + 6 * s, y]], EMER_DK);
}
// the empty sash lying on the sand: a flat cloth ribbon that twists (width varies, gold underside shows at the twists);
// lift 0..1 lets the free end ripple and rise in the wind.
function sashOnSand(lt, lift, k) {
  const N = 40, pts = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, x = lerp(230, 870, f), base = 1372 + Math.sin(f * 4.2 + 0.6) * 30;
    const free = f * f, wave = Math.sin(f * 9 - lt * 6) * 30 * lift * free + Math.sin(f * 5 - lt * 3.3) * 16 * lift * free;
    pts.push([x + Math.cos(f * 3) * 10, base - wave - 26 * lift * free]);
  }
  const wid = (f) => 9 + 14 * Math.abs(Math.cos(f * 5.2 + 0.3 + lift * Math.sin(lt * 2) * 0.6));
  const edge = (sd, grow) => pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(N, i + 1)], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
    const w = wid(i / N) + grow; return [x - (dy / l) * w * sd, y + (dx / l) * w * sd];
  });
  const ribbon = (grow, col, ox = 0, oy = 0) => { const a = edge(1, grow), b = edge(-1, grow).reverse(); poly(a.concat(b).map(([x, y]) => [x + ox, y + oy]), col); };
  ctx.save(); ctx.globalAlpha = 0.35; ribbon(4, '#0C0E1A', 8, 16 + 10 * lift); ctx.restore();
  ribbon(5, P.mix(SASH_GOLD, NIGHT, 0.3 * k));
  ribbon(0, P.mix(SASH, NIGHT, 0.25 * k));
  // a darker fold line down the middle
  ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = EMER_DK; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
  // gold fringe at both ends
  ctx.strokeStyle = P.mix(SASH_GOLD, NIGHT, 0.3 * k); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [end, dir] of [[N, 1], [0, -1]]) {
    const [ex, ey] = pts[end], w = wid(end / N);
    for (let j = -2; j <= 2; j++) { const yy = ey + (j / 2) * w; ctx.beginPath(); ctx.moveTo(ex, yy); ctx.lineTo(ex + dir * (22 + Math.sin(lt * 7 + j) * 5 * lift * (dir > 0)), yy + 3); ctx.stroke(); }
  }
}
// blowing dust / wind streaks
function windStreaks(lt, y0, y1, n, a = 0.25, col = '#C9C2B5') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const sp = 260 + rnd(i + 4) * 240, x = ((rnd(i) * 1600 + lt * sp) % 1600) - 300, y = lerp(y0, y1, rnd(i + 31)) + Math.sin(lt * 2 + i) * 6, len = 60 + rnd(i + 9) * 120;
    ctx.globalAlpha = a * (0.4 + 0.6 * rnd(i + 17)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - 4); ctx.stroke();
  }
  ctx.restore();
}

export function buildB(add, cue) {
  // ===== b1: high poster view down Srirangam island between two teal rivers; the rivers squeeze in at 'trapped' =====
  const b1 = L(4), b2 = L(5) - 0.15, tSiege = Wd('siege', 4), tTrap = Wd('trapped', 4);
  cue(b1 + 0.05, 'whoosh', { gain: 0.25 });
  cue(tTrap + 0.02, 'thud', { gain: 0.35 });
  cue(tTrap + 0.1, 'rumble', { gain: 0.18 });
  add({ id: 'b1-island-squeeze', at: b1, cam: [540, 900], zoom: 0.035, note: 'smoky dusk, high poster view down the long green Srirangam island receding to far pale stepped gopurams, between two teal rivers; tiny emerald camp tents + smoke columns; at "trapped" both river bands squeeze inward, the island narrows, tiny red-coat rows pop on both outer banks (SIEGE TURNS, TRAPPED)', draw: (lt, d) => {
    const HZ = 560, NY = 1500;
    P.bg(lt, { bands: SMOKY, sun: [760, 500, 80], sunCol: '#F2C27A', horizon: HZ });
    // far plain + haze hills
    P.hills(HZ + 6, '#8A6E5E', 2, 26);
    ctx.fillStyle = '#9C7E5E'; ctx.fillRect(-300, HZ, W + 600, H);
    const k = eio(seg(lt, tTrap - b1 - 0.05, tTrap - b1 + 0.9));
    // geometry along depth u (0 far .. 1 near, >1 below frame)
    const Y = (u) => HZ + (NY - HZ) * u, CX = (u) => 540 + Math.sin(u * 2.6 + 0.4) * 70 * u;
    const IHW = (u) => lerp(26, 330, u) * (1 - 0.34 * k), RW = (u) => lerp(14, 200, u) * (1 + 0.18 * k);
    const us = []; for (let i = 0; i <= 40; i++) us.push(i / 40 * 1.6 + 0.0001);
    // outer banks: ochre fields with darker stripes
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#86684C';
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 7; ctx.fillRect(-300, Y(u), W + 600, 3 + u * 10); }
    ctx.restore();
    // rivers (left + right): polygon between outer and inner edges
    for (const sd of [-1, 1]) {
      const pts = us.map((u) => [CX(u) + sd * (IHW(u) + RW(u)), Y(u)]).concat(us.slice().reverse().map((u) => [CX(u) + sd * IHW(u) * 0.98, Y(u)]));
      poly(pts, RIVER);
      // flow ripples
      ctx.save(); ctx.strokeStyle = RIVER_HI; ctx.lineCap = 'round';
      for (let j = 0; j < 10; j++) {
        const u = ((j / 10 + lt * 0.06) % 1) * 1.1 + 0.05, x = CX(u) + sd * (IHW(u) + RW(u) * (0.3 + 0.4 * rnd(j + sd))), y = Y(u);
        ctx.globalAlpha = 0.5; ctx.lineWidth = 2 + u * 5; ctx.beginPath(); ctx.moveTo(x - 4 * u, y - 30 * u); ctx.lineTo(x + 4 * u, y + 30 * u); ctx.stroke();
      }
      ctx.restore();
      // darker outer-bank edge line
      ctx.strokeStyle = RIVER_DK; ctx.lineWidth = 6; ctx.beginPath(); us.forEach((u, i) => { const x = CX(u) + sd * (IHW(u) + RW(u)); i ? ctx.lineTo(x, Y(u)) : ctx.moveTo(x, Y(u)); }); ctx.stroke();
    }
    // island
    poly(us.map((u) => [CX(u) - IHW(u), Y(u)]).concat(us.slice().reverse().map((u) => [CX(u) + IHW(u), Y(u)])), ISLE);
    ctx.save(); ctx.globalAlpha = 0.5; poly(us.map((u) => [CX(u) + IHW(u) * 0.35, Y(u)]).concat(us.slice().reverse().map((u) => [CX(u) + IHW(u), Y(u)])), ISLE_DK); ctx.restore();
    // pale foam lines where water presses on the island (brighten on the squeeze)
    ctx.strokeStyle = G.foam; ctx.lineWidth = 4 + 3 * k;
    for (const sd of [-1, 1]) { ctx.globalAlpha = 0.55 + 0.4 * k; ctx.beginPath(); us.forEach((u, i) => { const x = CX(u) + sd * IHW(u); i ? ctx.lineTo(x, Y(u)) : ctx.moveTo(x, Y(u)); }); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // far gopurams at the end of the island + palms
    gopuram(CX(0.04) - 80, Y(0.04), 96, 130, GOP_DK, '#8E7A58');
    gopuram(CX(0.03) + 105, Y(0.03), 80, 105, GOP_DK, '#8E7A58');
    gopuram(CX(0.05) + 10, Y(0.05), 130, 185, GOP, GOP_DK);
    // camp tents and palms, scaled by depth, crowding as the island narrows
    const items = [];
    for (let i = 0; i < 26; i++) items.push({ u: 0.14 + rnd(i * 3 + 1) * 0.82, f: (rnd(i * 5 + 2) - 0.5) * 1.5, kind: i % 4 === 0 ? 'palm' : 'tent', i });
    items.sort((a, b) => a.u - b.u);
    for (const it of items) {
      const x = CX(it.u) + it.f * IHW(it.u) * 0.82, y = Y(it.u), s = lerp(0.12, 1.1, it.u);
      if (it.kind === 'palm') P.palm(x, y, s * 0.42, lt, '#2C5432'); else campTent(x, y, s * 0.9);
    }
    // smoke from the camp
    smokeCol(CX(0.35) - 40, Y(0.35), 0.7, lt, 1); smokeCol(CX(0.6) + 80, Y(0.6), 1, lt, 2); smokeCol(CX(0.22) + 20, Y(0.22), 0.5, lt, 3);
    // tiny red-coat rows on both outer banks, popping in at 'trapped'
    const rp = P.pop(lt, tTrap - b1 + 0.15, 0.4);
    if (rp > 0) for (const [u, sd] of [[0.45, -1], [0.62, 1], [0.8, -1], [0.3, 1]]) {
      const bx = CX(u) + sd * (IHW(u) + RW(u) + 40 * u + 20), by = Y(u), sc = lerp(0.2, 1, u) * rp;
      for (let j = 0; j < 6; j++) { const xx = bx + sd * j * 22 * sc * 1.4, yy = by + j * 6 * sc; ctx.fillStyle = REDCOAT; ctx.fillRect(xx - 6 * sc, yy - 30 * sc, 12 * sc, 24 * sc); disc(xx, yy - 36 * sc, 6 * sc, '#2A1A12'); ctx.fillStyle = '#EDE6D6'; ctx.fillRect(xx - 6 * sc, yy - 6 * sc, 12 * sc, 6 * sc); }
    }
    // drifting smoke haze across the sky
    ctx.save(); for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.18; const x = ((i * 300 + lt * 20) % 1500) - 250; ctx.beginPath(); ctx.ellipse(x, 380 + i * 40, 260, 40, 0, 0, TAU); ctx.fillStyle = '#5E5358'; ctx.fill(); } ctx.restore();
    P.tag('SIEGE TURNS', 330, 190, lt, tSiege - b1 + 0.1, { bg: '#5E4A4A', size: 60 });
    P.tag('TRAPPED', 760, 310, lt, tTrap - b1 + 0.05, { bg: RIVER_DK, size: 70, rot: 0.04 });
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ===== b2: night bank, the striped tent, the general at its mouth; Chanda Sahib walks toward it =====
  const b3 = L(6) - 0.15, t1752 = Wd('1752', 5);
  cue(b2 + 0.05, 'slide', { gain: 0.22 });
  cue(t1752 + 0.02, 'tock', { gain: 0.3 });
  add({ id: 'b2-walk-to-tent', at: b2, cam: [600, 1100], zoom: 0.035, note: 'night river bank under a moon, ember horizon: the big striped saffron-and-maroon tent with two torch poles, the faceless saffron general standing at its lit mouth; Chanda Sahib (emerald robe, white turban, gold-edged green sash) from behind walks slowly toward it across the sand (1752)', draw: (lt, d) => {
    P.bg(lt, { bands: NIGHTB, sun: null, horizon: 900 });
    stars(50, 560, lt, 3); moon(860, 300, 54);
    // far bank + river
    P.hills(880, '#20243A', 5, 40);
    ctx.fillStyle = '#25395A'; ctx.fillRect(-300, 890, W + 600, 140);
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#E9E1C8'; for (let i = 0; i < 7; i++) { const ww = 90 - i * 10; ctx.fillRect(300 - ww / 2 + Math.sin(lt * 1.5 + i) * 14, 905 + i * 17, ww, 5); } ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = RIVER; for (let i = 0; i < 6; i++) ctx.fillRect(((i * 230 + lt * 18) % 1400) - 200, 930 + (i % 3) * 30, 120, 4); ctx.restore();
    for (const [px, ps] of [[90, 0.5], [960, 0.42], [1040, 0.55]]) P.palm(px, 900, ps, lt, '#151a2a');
    // sand
    ctx.fillStyle = '#5A4E56'; ctx.fillRect(-300, 1020, W + 600, H);
    ctx.fillStyle = '#6A5C5E'; ctx.beginPath(); ctx.moveTo(-300, 1040); ctx.quadraticCurveTo(540, 1010, 1380, 1060); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    // warm light pool in front of the tent
    glow(680, 1190, 360, '240,150,70', 0.35);
    torch(400, 1180, 230, 1, lt, 1); torch(960, 1180, 230, 1, lt, 2);
    tent(680, 1180, 0.82, lt, { lamp: 1, dark: 0.22, wind: 0.5 });
    general(680, 1196, 0.6, lt);
    // Chanda Sahib walks from the foreground toward the tent
    const k = eio(clamp(lt / (d + 0.4)));
    ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(lerp(250, 450, k) + 10, lerp(1440, 1320, k), 70 * lerp(1, 0.78, k), 14, 0, 0, TAU); ctx.fillStyle = '#0C0E1A'; ctx.fill(); ctx.restore();
    chanda(lerp(250, 450, k), lerp(1440, 1320, k), lerp(1.0, 0.78, k), lt, 1);
    windStreaks(lt, 1050, 1450, 10, 0.15);
    P.tag('1752', 300, 300 + 0 * lt, lt, t1752 - b2 + 0.05, { bg: MAROON, size: 82 });
    P.vignette(0.4); P.grain(); P.border();
  } });

  // ===== b3: high view across dark water; at 'safe' a dashed gold path lights from the island to the tent =====
  const b4 = L(7) - 0.12, tAcc = Wd('Accounts', 6), tSafe = Wd('safe', 6);
  cue(tAcc + 0.03, 'tock', { gain: 0.22 });
  cue(tSafe + 0.02, 'sparkle', { gain: 0.25 });
  add({ id: 'b3-promise-path', at: b3, cam: [540, 1000], zoom: 0.035, note: 'high night view across wide dark water: the green island bank with palms below, Chanda Sahib small from behind at the edge, the small glowing striped tent on the far bank under the moon; at "safe" a dashed gold path lights across the water to the tent (ACCOUNTS SAY, SAFE PASSAGE?)', draw: (lt, d) => {
    P.bg(lt, { bands: NIGHTB, sun: null, horizon: 640 });
    stars(40, 380, lt, 11); moon(880, 170, 40);
    P.hills(630, '#1A1E33', 7, 30);
    // far bank sand strip
    ctx.fillStyle = '#3E3846'; ctx.fillRect(-300, 640, W + 600, 90);
    // dark water
    ctx.fillStyle = '#16304A'; ctx.fillRect(-300, 720, W + 600, 700);
    ctx.save(); ctx.fillStyle = '#24486A';
    for (let i = 0; i < 18; i++) { const y = 740 + i * 34 + (i * i) * 0.6, w = 60 + i * 8, x = ((rnd(i) * 1400 + lt * (10 + i)) % 1400) - 160; ctx.globalAlpha = 0.6; ctx.fillRect(x, y, w, 3 + i * 0.3); }
    ctx.globalAlpha = 0.45; ctx.fillStyle = '#E9E1C8'; for (let i = 0; i < 8; i++) { const ww = 80 - i * 7; ctx.fillRect(880 - ww / 2 + Math.sin(lt * 1.4 + i) * 12, 735 + i * 24, ww, 4); }
    ctx.restore();
    // the far tent, small and glowing
    const tx = 680, ty = 712;
    glow(tx, ty - 60, 220, '240,150,70', 0.35);
    torch(tx - 160, ty, 90, 0.45, lt, 3); torch(tx + 160, ty, 90, 0.45, lt, 4);
    tent(tx, ty, 0.4, lt, { lamp: 1, dark: 0.2, wind: 0.4 });
    // its reflection
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#F2A64A'; for (let i = 0; i < 6; i++) ctx.fillRect(tx - 60 + Math.sin(lt * 2 + i) * 10, 740 + i * 20, 120 - i * 14, 4); ctx.restore();
    // near island bank
    ctx.fillStyle = ISLE_DK; ctx.beginPath(); ctx.moveTo(-300, 1320); ctx.quadraticCurveTo(300, 1250, 620, 1300); ctx.quadraticCurveTo(900, 1340, 1380, 1290); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    ctx.fillStyle = P.mix(ISLE, NIGHT, 0.45); ctx.beginPath(); ctx.moveTo(-300, 1350); ctx.quadraticCurveTo(300, 1290, 620, 1330); ctx.quadraticCurveTo(900, 1370, 1380, 1320); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    P.foam(1305, lt);
    P.palm(60, 1420, 0.85, lt, '#14261c'); P.palm(980, 1400, 0.7, lt, '#14261c');
    // the promise: dashed gold path from the island to the tent
    const p0 = [400, 1290], pc = [300, 960], p1 = [tx - 4, ty - 8];
    const pk = eo(seg(lt, tSafe - b3, tSafe - b3 + 0.9));
    if (pk > 0) {
      const N = 60, pts = [];
      for (let i = 0; i <= N * pk; i++) { const f = i / N, a = (1 - f) * (1 - f), b = 2 * f * (1 - f), c = f * f; pts.push([a * p0[0] + b * pc[0] + c * p1[0], a * p0[1] + b * pc[1] + c * p1[1]]); }
      ctx.save(); ctx.lineCap = 'round';
      ctx.globalAlpha = 0.35; ctx.strokeStyle = '#FFD15C'; ctx.lineWidth = 34; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = G.gold; ctx.lineWidth = 12; ctx.setLineDash([30, 22]); ctx.lineDashOffset = -lt * 40;
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
      const [hx, hy] = pts[pts.length - 1]; glow(hx, hy, 60, '255,220,120', 0.8 * (1 - clamp((pk - 0.95) * 20)));
      ctx.restore();
    }
    // Chanda Sahib at the edge of the island, from behind
    chanda(400, 1380, 0.42, lt, 0);
    P.tag('ACCOUNTS SAY', 330, 250, lt, tAcc - b3 + 0.1, { bg: '#3A3A52', size: 52 });
    P.tag('SAFE PASSAGE?', 600, 385, lt, tSafe - b3 + 0.05, { bg: '#9A6A16', size: 62, rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  } });

  // ===== b4: the tent close; flap drops at 'seized', lamp out at 'head'; silence: wind + the empty sash settling =====
  const tSeize = Wd('seized', 7), tHead = Wd('head', 7), tSoon = Wd('Soon', 7);
  cue(tSeize + 0.02, 'slam', { gain: 0.4 });
  cue(tHead + 0.04, 'rumble', { gain: 0.22 });
  add({ id: 'b4-flap-lamp-sash', at: b4, cam: [540, 1200], zoom: 0.04, note: 'night, the big striped tent close under the moon, the empty gold-edged green sash rippling on the moonlit sand in front; the flap drops shut at "seized", the glow through the cloth goes out at "head"; through the silence only wind, the dark tent and the sash settling flat (JUNE 1752 small, gone before the silence)', draw: (lt, d) => {
    const at = (t) => t - b4;
    const fk = lt < at(tSeize) ? 0 : Math.min(1.04, P.pop(lt, at(tSeize), 0.28));
    const lamp = 1 - eo(seg(lt, at(tHead), at(tHead) + 0.35));
    const after = seg(lt, at(tHead), at(Le(7)) + 0.6);
    const [sx, sy] = P.shk(lt, at(tSeize), 8, 0.35);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: NIGHTB, sun: null, horizon: 1160 });
    stars(55, 640, lt, 21); moon(850, 290, 50);
    P.hills(1150, '#181c30', 9, 50);
    // moonlit sand
    ctx.fillStyle = '#3E3A4E'; ctx.fillRect(-300, 1150, W + 600, H);
    ctx.fillStyle = '#4A4558'; ctx.beginPath(); ctx.moveTo(-300, 1260); ctx.quadraticCurveTo(540, 1220, 1380, 1270); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#9A96AA'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 40) * W, 1290 + rnd(i + 41) * 160, 70, 4); ctx.restore();
    // light pool from the open door / glow from the cloth, fading out
    const openL = lamp * (1 - clamp(fk));
    if (openL > 0.01) { ctx.save(); ctx.globalAlpha = 0.45 * openL; poly([[460, 1176], [620, 1176], [780, 1320], [300, 1320]], '#F2A64A'); ctx.restore(); }
    glow(540, 900, 520, '240,150,70', 0.32 * lamp);
    tent(540, 1176, 0.92, lt, { flap: fk, lamp, dark: lerp(0.2, 0.55, 1 - lamp), inner: clamp(fk), wind: 1.2, flapSwing: Math.exp(-(lt - at(tSeize)) * 2.5) });
    // after the lamp: colder, darker night
    ctx.save(); ctx.globalAlpha = 0.18 * (1 - lamp) + 0.1 * after; ctx.fillStyle = '#0B1024'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
    // moonlight rim on the dark tent once the lamp is out
    if (lamp < 0.99) { ctx.save(); ctx.globalAlpha = 0.25 * (1 - lamp); ctx.strokeStyle = '#C9C4DA'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(540, 1176 - 0.92 * 650); ctx.lineTo(540 + 0.92 * 340, 1176 - 0.92 * 360); ctx.stroke(); ctx.restore(); }
    windStreaks(lt, 1180, 1460, 16, 0.22);
    // the empty sash: ripples in the wind, settles flat through the silence
    const lift = lerp(1, 0.12, eio(after));
    sashOnSand(lt, lift, 1 - lamp);
    ctx.restore();
    if (lt < at(Le(7))) { ctx.save(); ctx.globalAlpha = 1 - clamp((lt - at(tHead) - 0.2) / 0.4); P.tag('JUNE 1752', 300, 300, lt, at(tSoon) + 0.1, { bg: '#3A3A52', size: 46 }); ctx.restore(); }
    P.vignette(0.5); P.grain(); P.border();
  } });
}
