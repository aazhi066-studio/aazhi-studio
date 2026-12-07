// v48 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #16 Tiruchirappalli: the end of Chanda Sahib (1751-1752).
// Episode device: THE TENT FLAP + THE GREEN SASH.
// HOOK (line 0, fast cuts): a1 night, a big striped saffron-and-maroon tent in a hard wind, its door flap whipping and
// slamming shut, the swinging oil lamp inside makes its glow jerk across the cloth, embers stream from a fire pit,
// crimson-orange burst + flash + shake at 0.05, NO person. a2 close on a guy rope: the long green gold-edged sash knotted
// on it streams and twists in the wind. a3 a dashed gold 'promise' path draws across dark night water to the small glowing
// tent on the far bank (A PROMISE?). Line 1: a4 drawMini card over the dimmed Tiruchirappalli poster (Rock Fort over a flat
// town by the Kaveri), card leaves, STOP 16 / 38 ticket; a5 drawZoom ep 16. Line 2: a6 saffron dawn, Chanda Sahib from
// behind on a dark rock ledge, sash streaming, his arm sweeps out over the wide Carnatic plain, a gold dashed ring closes
// round it on 'whole' (1751, CHANDA SAHIB). Line 3: a7 the huge granite Rock Fort, the far white rival rises on the gate
// tower, red-coat rows slide in along the walls, cannon smoke puffs outward (TRICHINOPOLY, BRITISH).
// B/C can copy tentScene(lt, o) locally for the loop shot / the lamp going out (o.flap = open 0..1, o.lamp = 0..1).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const ROCK = '#6B5E55', ROCK_L = '#8E8174', ROCK_CR = '#4A403A', WALL = '#D8C08A', WALL_DK = '#B39A62';
const EMERALD = '#2F6B4F', EMERALD_DK = '#22513B', SASH = '#3E8A5E', SASH_DK = '#2B6644', SASH_GOLD = '#D9A94A', TURBAN = '#F3EFE6';
const RIVAL = '#EDE6D6', RIVAL_SASH = '#8C2F39', REDCOAT = '#B23A2E';
const SAFFRON = '#E08A2E', MAROON = '#7A2431', MAROON_DK = '#4E1520';
const INDIGO = '#1E2440', EMBER = '#C2412D', TEAL = '#3E9AA0';
const NIGHT = ['#0A0D1E', '#11172E', INDIGO, '#2E2342', '#7A2E36', EMBER];
const DAWN = ['#F8E2A6', '#F5CB7E', '#F0AE62', '#E68E4C'];
const LAMP = '#FFD15C', HOT = '#D9402F';
const inn = (lt, t0, d) => eo(clamp((lt - t0) / d));

// ---------- local shapes ----------
// long cloth ribbon (the green sash). Anchored at (x0,y0), streaming along angle `ang`, waving + twisting in the wind.
function ribbon(x0, y0, len, w, lt, o = {}) {
  const ang = o.ang ?? 0, amp = o.amp ?? 70, fq = o.fq ?? 7, sp = o.sp ?? 9, n = 46;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, wav = amp * Math.pow(s, 0.8) * Math.sin(s * fq - lt * sp) + (o.droop ?? 0) * s * s;
    const tw = Math.cos(s * fq * 0.8 - lt * sp * 1.1 + 0.6);
    const cx = x0 + ca * len * s - sa * wav, cy = y0 + sa * len * s + ca * wav;
    const hw = (w / 2) * (0.3 + 0.7 * Math.abs(tw)) * (1 - 0.25 * s);
    pts.push({ cx, cy, nx: -sa, ny: ca, hw, tw });
  }
  // normals from local tangent
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b.cx - a.cx, dy = b.cy - a.cy, l = Math.hypot(dx, dy) || 1;
    pts[i].nx = -dy / l; pts[i].ny = dx / l;
  }
  const E = (p, k) => [p.cx + p.nx * p.hw * k, p.cy + p.ny * p.hw * k];
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1], [x1, y1] = E(a, 1), [x2, y2] = E(b, 1), [x3, y3] = E(b, -1), [x4, y4] = E(a, -1);
    ctx.fillStyle = a.tw >= 0 ? (o.col || SASH) : (o.dk || SASH_DK);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
  }
  ctx.strokeStyle = o.edge || SASH_GOLD; ctx.lineWidth = Math.max(3, w * 0.09); ctx.lineJoin = 'round';
  for (const k of [1, -1]) { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = E(p, k * 0.92); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
  // gold fringe at the free end
  const e = pts[n], ex = pts[n].cx - pts[n - 1].cx, ey = pts[n].cy - pts[n - 1].cy, el = Math.hypot(ex, ey) || 1;
  ctx.lineWidth = Math.max(2, w * 0.05); ctx.lineCap = 'round';
  for (let k = -3; k <= 3; k++) {
    const bx = e.cx + e.nx * e.hw * k / 3.4, by = e.cy + e.ny * e.hw * k / 3.4, fl = w * 0.35 + Math.sin(lt * 20 + k) * w * 0.06;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + ex / el * fl + Math.sin(lt * 17 + k) * 4, by + ey / el * fl); ctx.stroke();
  }
}

// the Thanjavur general's big striped tent. ground centre (x, y). o.flap 0 shut..1 thrown open, o.swing lamp offset, o.lamp 0..1, o.wind
function tent(x, y, s, lt, o = {}) {
  const f = o.flap ?? 0, sw = o.swing ?? 0, lamp = o.lamp ?? 1, wind = o.wind ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const peakX = Math.sin(lt * 3.1) * 14 * wind, N = 10;
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 520, 40, 0, 0, TAU); ctx.fill();
  // walls: vertical stripes, bottom hem flapping
  const wl = -380, wr = 380, wt = -470;
  const hemY = (xx) => Math.sin(xx * 0.03 + lt * 11) * 10 * wind;
  const sil = new Path2D();
  sil.moveTo(wl, 0); sil.lineTo(wl - 10, wt); sil.lineTo(-440, wt); sil.lineTo(peakX, -960); sil.lineTo(440, wt); sil.lineTo(wr + 10, wt); sil.lineTo(wr, 0); sil.closePath();
  for (let i = 0; i < N; i++) {
    const xa = lerp(wl, wr, i / N), xb = lerp(wl, wr, (i + 1) / N), rip = Math.sin(lt * 8 + i * 0.9) * 6 * wind;
    ctx.fillStyle = i % 2 ? MAROON : SAFFRON;
    ctx.beginPath(); ctx.moveTo(xa, wt); ctx.lineTo(xb, wt); ctx.lineTo(xb + rip, -hemY(xb)); ctx.lineTo(xa + rip, -hemY(xa)); ctx.closePath(); ctx.fill();
  }
  // wall billow shading (wind pushes the cloth in on the left)
  ctx.fillStyle = 'rgba(20,10,20,0.28)'; ctx.beginPath(); ctx.moveTo(wl, wt); ctx.quadraticCurveTo(wl + 120 + Math.sin(lt * 6) * 30 * wind, -240, wl, 0); ctx.closePath(); ctx.fill();
  // roof: stripes radiating from the peak
  for (let i = 0; i < 12; i++) {
    const xa = lerp(-440, 440, i / 12), xb = lerp(-440, 440, (i + 1) / 12), sag = Math.sin(lt * 5 + i) * 8 * wind;
    ctx.fillStyle = i % 2 ? MAROON : SAFFRON;
    ctx.beginPath(); ctx.moveTo(peakX, -960); ctx.lineTo(xb, wt + sag); ctx.lineTo(xa, wt + sag); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(20,10,20,0.25)'; ctx.beginPath(); ctx.moveTo(peakX, -960); ctx.lineTo(-440, wt); ctx.lineTo(-200, wt); ctx.closePath(); ctx.fill();
  // scalloped valance with gold trim
  ctx.fillStyle = MAROON_DK; ctx.beginPath(); ctx.moveTo(-450, wt - 12);
  for (let i = 0; i <= 12; i++) { const xx = lerp(-450, 450, i / 12); ctx.quadraticCurveTo(xx - 37, wt + 70 + Math.sin(lt * 9 + i) * 10 * wind, xx, wt + 10); }
  ctx.lineTo(450, wt - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SASH_GOLD; ctx.fillRect(-452, wt - 16, 904, 12);
  // plain finial ball (no flag)
  ctx.fillStyle = '#2A1A14'; ctx.fillRect(peakX - 5, -1030, 10, 80); ctx.fillStyle = SASH_GOLD; ctx.beginPath(); ctx.arc(peakX, -1036, 18, 0, TAU); ctx.fill();
  // lamp glow jerking across the cloth (light seen through the cloth)
  if (lamp > 0) {
    ctx.save(); ctx.clip(sil); ctx.globalCompositeOperation = 'lighter';
    const gx = sw * 260, g = ctx.createRadialGradient(gx, -420, 20, gx, -420, 520);
    g.addColorStop(0, `rgba(255,190,90,${0.42 * lamp})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(-600, -1100, 1200, 1200); ctx.restore();
  }
  // the door opening (warm lamp-lit inside)
  const door = new Path2D(); door.moveTo(-120, 0); door.lineTo(-96, -320); door.quadraticCurveTo(0, -430, 96, -320); door.lineTo(120, 0); door.closePath();
  ctx.save(); ctx.clip(door);
  const ig = ctx.createLinearGradient(0, -430, 0, 0); ig.addColorStop(0, lamp > 0 ? '#F2A64A' : '#120C14'); ig.addColorStop(1, lamp > 0 ? '#9A3A24' : '#0A070C');
  ctx.fillStyle = ig; ctx.fillRect(-140, -440, 280, 440);
  if (lamp > 0) {
    // hanging lamp inside, swinging
    const la = sw * 0.5, lx = Math.sin(la) * 200, ly = -420 + Math.cos(la) * 200;
    ctx.strokeStyle = '#2A1810'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -430); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.globalAlpha = lamp; const lg = ctx.createRadialGradient(lx, ly + 16, 4, lx, ly + 16, 130); lg.addColorStop(0, 'rgba(255,230,150,0.95)'); lg.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly + 16, 130, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2A1810'; ctx.beginPath(); ctx.ellipse(lx, ly + 22, 30, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = LAMP; ctx.beginPath(); ctx.ellipse(lx - la * 10, ly + 4, 8, 18, -la * 0.8, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    // rug + low cushions (empty)
    ctx.fillStyle = '#5E1C24'; ctx.fillRect(-140, -50, 280, 50); ctx.fillStyle = '#B8742E'; ctx.fillRect(-140, -54, 280, 8);
  }
  ctx.restore();
  // the flap: hinged on the door's left edge; free edge swings from x=+120 (shut) out over the left wall (open)
  const fx = 120 - 400 * f, lift = 90 * f + Math.sin(lt * 13) * 14 * wind * Math.min(1, f * 3), bowl = Math.sin(lt * 15) * 26 * wind * (0.3 + f);
  const inside = fx < -96;
  ctx.fillStyle = inside ? MAROON_DK : SAFFRON;
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-96, -320); ctx.quadraticCurveTo(-60, -400, 0, -430);
  ctx.quadraticCurveTo(fx * 0.7 + bowl, -330, fx, -lift); ctx.closePath(); ctx.fill();
  if (!inside) { // maroon centre stripe on the flap
    ctx.strokeStyle = MAROON; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-20, -415); ctx.quadraticCurveTo((fx - 120) * 0.35 + bowl * 0.5, -220, (fx - 120) * 0.5, -lift * 0.5); ctx.stroke();
  }
  ctx.strokeStyle = SASH_GOLD; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -430); ctx.quadraticCurveTo(fx * 0.7 + bowl, -330, fx, -lift); ctx.stroke();
  // thin gold light leaking round the shut flap
  if (lamp > 0 && f < 0.15) { ctx.strokeStyle = `rgba(255,209,92,${0.8 * lamp})`; ctx.lineWidth = 5; ctx.stroke(door); }
  // guy ropes + pegs
  ctx.strokeStyle = '#C9B48A'; ctx.lineWidth = 4;
  for (const [ax, ay, bx] of [[-440, wt, -640], [440, wt, 640], [-300, -700, -760], [300, -700, 760]]) { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, 0); ctx.stroke(); ctx.fillStyle = '#2A1A14'; ctx.fillRect(bx - 6, -16, 12, 24); }
  ctx.restore();
}

// embers streaming in the wind (right -> left)
function sparks(lt, x0, y0, n, o = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const life = 1.1 + rnd(i + 3) * 0.9, u = ((lt + rnd(i) * 3) % life) / life;
    const x = x0 - u * (520 + rnd(i + 7) * 700) * (o.k ?? 1) + Math.sin(lt * 9 + i) * 14, y = y0 - u * (220 + rnd(i + 11) * 380) + Math.sin(lt * 13 + i * 2) * 20 * u;
    ctx.globalAlpha = (1 - u) * 0.95; ctx.fillStyle = i % 3 ? LAMP : '#FF8A3A';
    const r = (3 + rnd(i + 5) * 6) * (1 - u * 0.6); ctx.beginPath(); ctx.ellipse(x, y, r * 2.2, r, -0.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function windStreaks(lt, n, a = 0.18, y0 = 150, y1 = 1450) {
  ctx.save(); ctx.strokeStyle = `rgba(240,225,200,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = W + 300 - ((rnd(i + 20) * 1600 + lt * 1500) % 1800), y = y0 + rnd(i + 30) * (y1 - y0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120 + rnd(i) * 80, y + 8); ctx.stroke(); }
  ctx.restore();
}
function firePit(x, y, lt, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2A1F24'; ctx.beginPath(); ctx.ellipse(0, 0, 110, 30, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const h = 110 + Math.sin(lt * 17 + i * 2) * 30, lean = -60 - Math.sin(lt * 7 + i) * 20;
    ctx.fillStyle = i % 2 ? '#F07A2E' : LAMP; ctx.beginPath(); ctx.moveTo(-60 + i * 36, 0); ctx.quadraticCurveTo(-40 + i * 36 + lean * 0.4, -h * 0.5, -40 + i * 30 + lean, -h); ctx.quadraticCurveTo(-20 + i * 36, -h * 0.4, -10 + i * 36, 0); ctx.closePath(); ctx.fill();
  }
  const g = ctx.createRadialGradient(0, -40, 10, 0, -40, 380); g.addColorStop(0, 'rgba(255,150,70,0.35)'); g.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -40, 380, 0, TAU); ctx.fill();
  ctx.restore();
}
// night camp ground with ember horizon
function nightGround(lt, hz) {
  P.bg(lt, { bands: NIGHT, sun: null, horizon: hz });
  for (let i = 0; i < 50; i++) { const a = 0.3 + 0.3 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(rnd(i) * W, 100 + rnd(i + 99) * (hz - 500), 3, 3); }
  ctx.fillStyle = '#1C1626'; ctx.fillRect(-300, hz, W + 600, H + 300 - hz);
  ctx.fillStyle = '#140F1C'; ctx.beginPath(); ctx.moveTo(-300, hz + 140); ctx.quadraticCurveTo(540, hz + 80, W + 300, hz + 160); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
}
// the whole night tent scene (export look for B/C)
export function tentScene(lt, o = {}) {
  const hz = 1080;
  nightGround(lt, hz);
  // far dark tents on the horizon
  ctx.fillStyle = '#251B2C'; for (const [x, s] of [[90, 0.16], [210, 0.12], [960, 0.15]]) { ctx.beginPath(); ctx.moveTo(x - 90 * s * 5, hz + 4); ctx.lineTo(x, hz - 160 * s * 5); ctx.lineTo(x + 90 * s * 5, hz + 4); ctx.closePath(); ctx.fill(); }
  const swing = Math.sin(lt * 5.2) * 0.8 + Math.sin(lt * 13.7) * 0.35;
  tent(520, 1400, 0.95, lt, { flap: o.flap ?? 0, swing, lamp: o.lamp ?? 1, wind: o.wind ?? 1 });
  firePit(960, 1420, lt, 0.8);
  sparks(lt, 960, 1370, 34);
  windStreaks(lt, 16, 0.16);
  // blowing sand along the ground
  ctx.fillStyle = 'rgba(200,170,140,0.18)'; for (let i = 0; i < 18; i++) { const x = W + 200 - ((rnd(i + 3) * 1500 + lt * 1200) % 1700); ctx.fillRect(x, 1380 + rnd(i + 8) * 70, 90, 4); }
}

// the Rock Fort: huge rounded granite rock, plain pavilion on top, crenellated cream-ochre walls at its foot. (x, y) = ground
function rockFort(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const rk = new Path2D();
  rk.moveTo(-380, 0); rk.bezierCurveTo(-400, -180, -330, -330, -230, -400); rk.bezierCurveTo(-170, -470, -120, -520, -60, -540);
  rk.bezierCurveTo(-20, -600, 40, -600, 70, -560); rk.bezierCurveTo(150, -520, 230, -440, 280, -340); rk.bezierCurveTo(340, -230, 380, -110, 390, 0); rk.closePath();
  ctx.fillStyle = ROCK; ctx.fill(rk);
  ctx.save(); ctx.clip(rk);
  ctx.fillStyle = ROCK_L; ctx.beginPath(); ctx.moveTo(30, -620); ctx.bezierCurveTo(140, -520, 260, -380, 300, -200); ctx.lineTo(420, 0); ctx.lineTo(140, 0); ctx.bezierCurveTo(160, -200, 120, -400, 30, -620); ctx.fill();
  ctx.fillStyle = 'rgba(40,30,28,0.18)'; ctx.beginPath(); ctx.ellipse(-200, -120, 160, 90, -0.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = ROCK_CR; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const c of [[-180, -380, -140, -260, -170, -140], [-40, -470, -10, -330, -50, -210], [180, -400, 150, -300, 190, -170], [-290, -150, -240, -80, -260, 0], [60, -230, 90, -130, 70, -40]]) {
    ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2], c[3]); ctx.lineTo(c[4], c[5]); ctx.stroke();
  }
  ctx.restore();
  // plain pavilion on top (no symbol)
  ctx.fillStyle = WALL; ctx.fillRect(-30, -640, 110, 70);
  ctx.fillStyle = WALL_DK; ctx.fillRect(-42, -654, 134, 18); ctx.fillRect(-14, -560, 6, 0);
  ctx.fillStyle = '#5A4A36'; for (let i = 0; i < 3; i++) ctx.fillRect(-14 + i * 32, -626, 16, 40);
  ctx.fillStyle = WALL; ctx.beginPath(); ctx.moveTo(-36, -654); ctx.lineTo(25, -700); ctx.lineTo(86, -654); ctx.closePath(); ctx.fill();
  // walls round the foot
  if (o.walls !== false) {
    ctx.fillStyle = WALL; ctx.fillRect(-560, -120, 1120, 120);
    for (let i = -560; i < 560; i += 44) ctx.fillRect(i, -146, 26, 28);
    ctx.fillStyle = WALL_DK; ctx.fillRect(-560, -24, 1120, 24); ctx.fillRect(-560, -122, 1120, 8);
    // gate tower + bastions
    for (const bx of [-470, 470]) { ctx.fillStyle = WALL; ctx.fillRect(bx - 60, -190, 120, 190); for (let i = -60; i < 60; i += 34) ctx.fillRect(bx + i, -214, 22, 26); ctx.fillStyle = WALL_DK; ctx.fillRect(bx + 36, -190, 24, 190); }
    ctx.fillStyle = WALL; ctx.fillRect(-90, -200, 180, 200); for (let i = -90; i < 90; i += 36) ctx.fillRect(i, -226, 22, 28);
    ctx.fillStyle = '#4A3826'; ctx.fillRect(-40, -110, 80, 110); ctx.beginPath(); ctx.arc(0, -110, 40, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}
// flat town: blocks of flat-roofed houses
function town(y, lt, seed, n, x0, x1, sc = 1) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + rnd(seed + i) * 0.6) / n), w = (60 + rnd(seed + i + 9) * 70) * sc, h = (40 + rnd(seed + i + 3) * 50) * sc;
    ctx.fillStyle = i % 3 === 0 ? '#C9785A' : i % 3 === 1 ? '#EBD9B0' : '#D9B888';
    ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = 'rgba(60,40,30,0.25)'; ctx.fillRect(x + w - 10 * sc, y - h, 10 * sc, h);
    ctx.fillStyle = '#5A3E2C'; ctx.fillRect(x + w * 0.35, y - h * 0.55, 10 * sc, 14 * sc);
  }
}
// the Tiruchirappalli poster: Rock Fort over a flat town by the Kaveri
function trichyPoster(lt) {
  P.bg(lt, { bands: DAWN, sun: [830, 420, 150], sunCol: '#FBE7B0', horizon: 1000 });
  P.hills(1000, '#D99A62', 3, 40);
  rockFort(540, 1040, 1.05, lt);
  town(1090, lt, 11, 11, -60, 1100, 1);
  ctx.fillStyle = '#C99C5E'; ctx.fillRect(-300, 1090, W + 600, 30);
  P.sea(1120, lt, { cols: [TEAL, '#2E8088', '#246A72'], amp: 6, gap: 70 });
  ctx.fillStyle = 'rgba(246,236,210,0.5)'; for (let i = 0; i < 10; i++) ctx.fillRect(((rnd(i) * 1200 + lt * 30) % 1300) - 100, 1150 + rnd(i + 4) * 260, 70, 5);
  ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, 1400); ctx.quadraticCurveTo(540, 1340, W + 300, 1420); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  P.palm(-40, 1460, 1.1, lt, G.palmDk); P.palm(980, 1480, 0.95, lt + 1, G.palmDk);
}

// Chanda Sahib from behind: emerald robe, white turban, green sash at the waist. feet (x, y). height ~ 760*s. arm 0..1 sweeps out right
function chanda(x, y, s, lt, arm = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sway = Math.sin(lt * 1.2) * 4;
  ctx.fillStyle = '#2A1E18'; ctx.beginPath(); ctx.ellipse(-50, -8, 40, 14, 0, 0, TAU); ctx.ellipse(50, -8, 40, 14, 0, 0, TAU); ctx.fill();
  // long flared robe, hem fluttering
  ctx.fillStyle = EMERALD; ctx.beginPath(); ctx.moveTo(-110 + sway, -470); ctx.lineTo(110 + sway, -470);
  ctx.quadraticCurveTo(150, -250, 175 + Math.sin(lt * 6) * 10, -20);
  for (let i = 0; i <= 6; i++) { const xx = lerp(175, -165, i / 6); ctx.lineTo(xx, -20 + Math.sin(lt * 7 + i * 1.3) * 8); }
  ctx.quadraticCurveTo(-140, -250, -110 + sway, -470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = EMERALD_DK; ctx.lineWidth = 8; for (const fx of [-60, 10, 80]) { ctx.beginPath(); ctx.moveTo(fx * 0.6 + sway, -440); ctx.quadraticCurveTo(fx, -240, fx * 1.4, -30); ctx.stroke(); }
  // torso
  ctx.fillStyle = EMERALD; ctx.beginPath(); ctx.moveTo(-120 + sway, -700); ctx.quadraticCurveTo(0, -730, 120 + sway, -700); ctx.lineTo(112 + sway, -460); ctx.lineTo(-112 + sway, -460); ctx.closePath(); ctx.fill();
  ctx.fillStyle = EMERALD_DK; ctx.fillRect(-4 + sway, -690, 8, 220);
  // waist sash wrap with gold edges
  ctx.fillStyle = SASH; ctx.fillRect(-116 + sway, -486, 232, 44); ctx.fillStyle = SASH_GOLD; ctx.fillRect(-116 + sway, -488, 232, 6); ctx.fillRect(-116 + sway, -446, 232, 6);
  // arms: left hangs; right sweeps out over the plain
  ctx.strokeStyle = EMERALD; ctx.lineCap = 'round'; ctx.lineWidth = 56;
  ctx.beginPath(); ctx.moveTo(-112 + sway, -670); ctx.quadraticCurveTo(-160, -560, -140, -450); ctx.stroke();
  const a = lerp(0.15, 1.25, eio(arm)), ex = 112 + Math.sin(a) * 250, ey = -670 + Math.cos(a) * 230;
  ctx.beginPath(); ctx.moveTo(112 + sway, -670); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.fillStyle = '#6A4A36'; ctx.beginPath(); ctx.arc(-140, -432, 22, 0, TAU); ctx.arc(ex + Math.sin(a) * 30, ey + Math.cos(a) * 30, 22, 0, TAU); ctx.fill();
  // neck + white turban from behind
  ctx.fillStyle = '#6A4A36'; ctx.fillRect(-32 + sway, -760, 64, 70);
  ctx.fillStyle = TURBAN; ctx.beginPath(); ctx.ellipse(sway, -810, 86, 70, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(sway + 6, -858, 64, 44, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#D6CDBA'; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(sway, -830 + i * 22, 80 - i * 4, 22, 0.15 * (i % 2 ? 1 : -1), 0.15, Math.PI - 0.15); ctx.stroke(); }
  ctx.restore();
}

// line 2 dawn plain: the wide Carnatic, villages + far forts, a winding teal river
const HZP = 880;
function plain(lt, glint) {
  P.bg(lt, { bands: DAWN, sun: [700, HZP - 20, 170], sunCol: '#FCEBB8', horizon: HZP });
  ctx.fillStyle = '#C98A5E'; ctx.beginPath(); ctx.moveTo(-300, HZP + 6); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, HZP - 18 - 14 * Math.sin(x * 0.01)); ctx.lineTo(W + 300, HZP + 6); ctx.closePath(); ctx.fill();
  const bands = ['#D9A766', '#BFA05E', '#D4985A', '#9AA35E', '#C98F52', '#8E9C55', '#BE8648'];
  let y = HZP; for (let i = 0; i < bands.length; i++) { const h = 22 + i * i * 7; ctx.fillStyle = bands[i]; ctx.fillRect(-300, y, W + 600, h + 2); y += h; }
  ctx.fillStyle = '#8A6A42'; ctx.fillRect(-300, y, W + 600, H);
  // winding teal river from the horizon toward right foreground
  ctx.strokeStyle = TEAL; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(400, HZP + 4); ctx.bezierCurveTo(620, HZP + 40, 380, HZP + 110, 640, HZP + 190); ctx.bezierCurveTo(860, HZP + 260, 760, HZP + 360, 1200, HZP + 480);
  ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = 'rgba(240,250,240,0.35)'; ctx.lineWidth = 5; ctx.stroke();
  // far villages / fort dots across the plain; they glint gold one by one
  const spots = [[180, HZP + 30, 0.5], [880, HZP + 22, 0.45], [520, HZP + 70, 0.7], [960, HZP + 120, 0.8], [300, HZP + 150, 0.9], [760, HZP + 250, 1.1], [1000, HZP + 330, 1.2]];
  spots.forEach(([x, yy, s], i) => {
    ctx.fillStyle = '#E9D3A0'; ctx.fillRect(x - 22 * s, yy - 16 * s, 44 * s, 16 * s); ctx.fillRect(x - 26 * s, yy - 22 * s, 10 * s, 22 * s); ctx.fillRect(x + 16 * s, yy - 22 * s, 10 * s, 22 * s);
    ctx.fillStyle = 'rgba(80,60,40,0.3)'; ctx.fillRect(x + 6 * s, yy - 16 * s, 16 * s, 16 * s);
    const k = clamp((glint - i * 0.12) / 0.3); if (k > 0) { const r = 20 * s * (1 + 0.3 * Math.sin(lt * 6 + i)); ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(x, yy - 12 * s, r + 8 * s, 0, TAU); ctx.fill(); ctx.restore(); }
  });
  for (let i = 0; i < 9; i++) P.palm(rnd(i + 40) * 1100, HZP + 40 + rnd(i + 50) * 260, 0.08 + rnd(i + 60) * 0.12, lt + i, '#6E6A3E');
}
function ridge(lt) {
  ctx.fillStyle = '#4A3A35'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.lineTo(120, 1290); ctx.lineTo(360, 1350); ctx.lineTo(560, 1370); ctx.lineTo(700, 1440); ctx.lineTo(820, 1560); ctx.lineTo(W + 300, 1600); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6A5650'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.lineTo(120, 1290); ctx.lineTo(360, 1350); ctx.lineTo(560, 1370); ctx.lineTo(540, 1400); ctx.lineTo(-300, 1300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#382B28'; ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.quadraticCurveTo(200, 1460, 500, 1560); ctx.lineTo(500, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  // grass tufts bending in the wind
  ctx.strokeStyle = '#8A7A4A'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const x = rnd(i + 70) * 560 - 40, y = 1262 + x * 0.17 + 30, b = 26 + Math.sin(lt * 4 + i) * 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + b * 0.4, y - 30, x + b, y - 44); ctx.stroke(); }
}
// dashed gold ring drawn round the plain
function goldRing(cx, cy, rx, ry, p, lt) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = G.gold; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([34, 24]); ctx.lineDashOffset = -lt * 60;
  ctx.shadowColor = 'rgba(255,210,100,0.8)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -0.04, Math.PI * 0.9, Math.PI * 0.9 + TAU * p); ctx.stroke(); ctx.restore();
}

// line 0 promise path: dark river at night, dashed gold path from near shore to the glowing tent on the far bank
function promiseScene(lt, p) {
  const hz = 760;
  P.bg(lt, { bands: NIGHT, sun: [260, 330, 60], sunCol: '#E9E1C8', horizon: hz });
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 7) * W, 120 + rnd(i + 70) * 400, 3, 3); }
  ctx.fillStyle = '#1A1424'; ctx.beginPath(); ctx.moveTo(-300, hz + 30); ctx.lineTo(-300, hz - 10); ctx.quadraticCurveTo(540, hz - 40, W + 300, hz - 6); ctx.lineTo(W + 300, hz + 30); ctx.closePath(); ctx.fill();
  // water
  ctx.fillStyle = '#0E1A2A'; ctx.fillRect(-300, hz + 24, W + 600, H);
  for (let i = 0; i < 26; i++) { const yy = hz + 30 + Math.pow(i / 26, 1.7) * 760, w = 40 + (yy - hz) * 0.4; ctx.fillStyle = `rgba(90,120,150,${0.18 + 0.1 * (i % 2)})`; const x = ((rnd(i + 3) * 1300 - lt * (20 + i * 4)) % 1300 + 1300) % 1300 - 110; ctx.fillRect(x, yy, w, 3 + i * 0.25); }
  // tent glow + reflection
  const tx = 700, ty = hz - 4;
  const rg = ctx.createLinearGradient(0, hz + 20, 0, hz + 480); rg.addColorStop(0, 'rgba(255,190,90,0.5)'); rg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = rg; for (let i = 0; i < 14; i++) { const yy = hz + 26 + i * 32, ww = 40 + i * 6 + Math.sin(lt * 5 + i) * 10; ctx.fillRect(tx - ww / 2 + Math.sin(lt * 3 + i) * 8, yy, ww, 10); }
  const gg = ctx.createRadialGradient(tx, ty - 80, 10, tx, ty - 80, 300); gg.addColorStop(0, 'rgba(255,190,90,0.45)'); gg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(tx, ty - 80, 300, 0, TAU); ctx.fill();
  tent(tx, ty, 0.2, lt, { flap: 0.55 + 0.25 * Math.sin(lt * 6), swing: Math.sin(lt * 4) * 0.6, wind: 0.6 });
  // dashed gold path (perspective) from near shore to the tent
  const B = (u) => { const a = [460, 1470], c = [180, 1020], b = [tx - 10, hz + 28], v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
  ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,210,100,0.9)'; ctx.shadowBlur = 16;
  const N = 22;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = u0 + 0.55 / N; if (u0 > p) break;
    const [x0, y0] = B(u0), [x1, y1] = B(Math.min(u1, p + 0.001)), dep = clamp((y0 - hz) / 700);
    ctx.strokeStyle = G.gold; ctx.lineWidth = lerp(4, 26, dep); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
  // near shore (dark sand + reeds)
  ctx.fillStyle = '#17121E'; ctx.beginPath(); ctx.moveTo(-300, 1480); ctx.quadraticCurveTo(540, 1420, W + 300, 1500); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#17121E'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const x = 40 + i * 24 + rnd(i) * 12, h = 120 + rnd(i + 2) * 120, b = -30 - Math.sin(lt * 4 + i) * 12; ctx.beginPath(); ctx.moveTo(x, 1490); ctx.quadraticCurveTo(x, 1490 - h * 0.6, x + b, 1490 - h); ctx.stroke(); }
  windStreaks(lt, 8, 0.12, 200, 1400);
}

// close on a guy rope: the green sash knotted on it, streaming in the wind
function sashScene(lt) {
  nightGround(lt, 1180);
  // corner of the tent at far left, flapping
  ctx.fillStyle = MAROON; ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(80 + Math.sin(lt * 9) * 16, -300); ctx.lineTo(40 + Math.sin(lt * 11) * 20, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SAFFRON; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-300, i * 360 - 100); ctx.lineTo(70 + Math.sin(lt * 9 + i) * 16, i * 360 - 40); ctx.lineTo(60 + Math.sin(lt * 9 + i) * 16, i * 360 + 120); ctx.lineTo(-300, i * 360 + 60); ctx.closePath(); ctx.fill(); }
  const gl = ctx.createRadialGradient(60, 800, 20, 60, 800, 600); gl.addColorStop(0, 'rgba(255,180,90,0.35)'); gl.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = gl; ctx.fillRect(-300, 0, 1000, 1700);
  // taut guy rope from top-left down to a peg, vibrating
  const vib = Math.sin(lt * 40) * 4;
  ctx.strokeStyle = '#C9B48A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(60, 120); ctx.quadraticCurveTo(480 + vib, 760, 900, 1360); ctx.stroke();
  ctx.fillStyle = '#3A2A1E'; ctx.save(); ctx.translate(900, 1360); ctx.rotate(0.5); ctx.fillRect(-14, -30, 28, 140); ctx.restore();
  // the sash: knot on the rope, long tail streaming right
  ribbon(420, 700, 1000, 200, lt, { ang: 0.05, amp: 150, fq: 6.2, sp: 10 });
  ribbon(420, 700, 760, 150, lt + 0.4, { ang: 0.45, amp: 110, fq: 7, sp: 11 });
  ctx.fillStyle = SASH_DK; ctx.beginPath(); ctx.ellipse(420, 700, 84, 66, 0.6, 0, TAU); ctx.fill(); ctx.fillStyle = SASH; ctx.beginPath(); ctx.ellipse(410, 690, 56, 42, 0.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = SASH_GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(420, 700, 84, 66, 0.6, 0, TAU); ctx.stroke();
  windStreaks(lt, 18, 0.2);
  sparks(lt * 1.2, 1200, 900, 18, { k: 1.4 });
}

// line 3: the great Rock Fort close, rival on the gate tower, red-coat rows on the walls, cannon smoke puffing outward
function fortScene(lt, tr) {
  P.bg(lt, { bands: ['#F2D29A', '#EDB878', '#E39A62', '#D98257'], sun: [180, 380, 120], sunCol: '#FBE3B0', horizon: 1100 });
  P.hills(1100, '#C98A62', 6, 36);
  const gy = 1180, s = 1.5;
  rockFort(540, gy, s, lt, { walls: false });
  // walls (drawn here bigger, so figures stand on them)
  ctx.fillStyle = WALL; ctx.fillRect(-300, gy - 150, W + 600, 150 + 20);
  for (let i = -300; i < W + 300; i += 54) ctx.fillRect(i, gy - 182, 32, 34);
  ctx.fillStyle = WALL_DK; ctx.fillRect(-300, gy - 30, W + 600, 50); ctx.fillRect(-300, gy - 152, W + 600, 10);
  // red coat rows slide in along the right wall
  const rs = tr.redcoat, sl = (1 - eo(clamp(rs))) * 500;
  if (rs > 0) { P.row(640 + sl, gy - 150, 9, 44, 0.13, { col: REDCOAT, hat: 'tricorn', gun: true, pose: 'stand' }, lt); P.row(80 - sl, gy - 150, 5, 44, 0.13, { col: REDCOAT, hat: 'tricorn', gun: true }, lt + 1); }
  // gate tower in the middle; the rival rises on it
  ctx.fillStyle = WALL; ctx.fillRect(440, gy - 260, 200, 280); for (let i = 440; i < 640; i += 40) ctx.fillRect(i, gy - 290, 24, 32);
  ctx.fillStyle = WALL_DK; ctx.fillRect(600, gy - 260, 40, 280);
  ctx.fillStyle = '#4A3826'; ctx.fillRect(490, gy - 120, 100, 140); ctx.beginPath(); ctx.arc(540, gy - 120, 50, Math.PI, 0); ctx.fill();
  const rv = tr.rival;
  if (rv > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(400, 0, 300, gy - 262); ctx.clip();
    P.person(540, gy - 262 + (1 - eo(clamp(rv))) * 110, 0.3, { col: RIVAL, hat: 'turban', hatCol: '#FFFFFF', sash: RIVAL_SASH });
    ctx.restore();
  }
  // cannons on the bastion tops, firing outward (away from everyone, over the empty plain)
  const fires = [[330, -1, 0], [770, 1, 0.55], [200, -1, 1.1], [900, 1, 1.6]];
  fires.forEach(([cx, dir, off]) => {
    ctx.save(); ctx.translate(cx, gy - 175); ctx.scale(dir * 0.22, 0.22); P.cannon(0, 0, 1, -0.12, 0); ctx.restore();
    if (tr.fire >= 0) {
      const u = ((tr.fire - off) % 2.2 + 2.2) % 2.2; if (tr.fire < off) return;
      const k = u / 2.2;
      if (u < 0.25) { ctx.save(); ctx.globalAlpha = 1 - u / 0.25; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(cx + dir * 70, gy - 186, 22 + u * 80, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = 0.85 * (1 - k); ctx.fillStyle = '#F4EBD8';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + dir * (80 + k * 200 + i * 40), gy - 200 - k * 160 - i * 20, 28 + k * 70 + i * 8, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  });
  // foreground: flat town roofs + palms + river edge
  town(gy + 140, lt, 31, 10, -80, 1100, 1.4);
  ctx.fillStyle = '#C99C5E'; ctx.fillRect(-300, gy + 140, W + 600, 30);
  P.sea(gy + 170, lt, { cols: [TEAL, '#2E8088', '#246A72'], amp: 5, gap: 60 });
  P.palm(-60, 1520, 1.15, lt, G.palmDk); P.palm(1010, 1540, 1.0, lt + 2, G.palmDk);
  // thin haze drifting
  ctx.fillStyle = 'rgba(244,230,200,0.18)'; for (let i = 0; i < 5; i++) { const x = ((rnd(i) * 1400 + lt * 30) % 1500) - 300; ctx.beginPath(); ctx.ellipse(x, 700 + i * 90, 260, 30, 0, 0, TAU); ctx.fill(); }
}

const HIT = 0.05;
export function buildA(add, cue) {
  const t = {
    man: Wd('man', 0), sur: Wd('surrendered', 0), prom: Wd('promise', 0), stop: Wd('stop', 1), six: Wd('sixteen', 1), tiru: Wd('tiruchirappalli', 1),
    y1751: Wd('1751', 2), chanda: Wd('chanda', 2), wanted: Wd('wanted', 2), whole: Wd('whole', 2),
    rival: Wd('rival', 3), trich: Wd('trichinopoly', 3), backed: Wd('backed', 3), brit: Wd('british', 3),
  };
  const a2 = t.man + 0.12, a3 = t.sur + 0.42, a4 = L(1) - 0.35, a5 = t.tiru - 0.05, a6 = L(2), a7 = L(3) - 0.15;

  // A1 · 0.0 HOOK: the striped tent in a hard night wind, flap whipping then slamming shut, lamp glow jerking, embers
  add({ id: 'a1-tent', at: 0, cam: [520, 1000], zoom: 0.07, note: 'night, ember-red horizon: big striped saffron-and-maroon tent in a hard wind, door flap whips and slams shut, swinging lamp glow jerks across the cloth, embers stream from a fire pit; crimson-orange burst + flash + shake at 0.05; no person', draw: (lt) => {
    const [sx, sy] = P.shk(lt, HIT, 34, 0.55);
    // flap: thrown open at frame 0, slams shut at HIT, then the wind keeps lifting and slamming it
    const flap = lt < HIT ? 0.9 * (1 - lt / HIT) : Math.max(0, 0.55 * Math.sin((lt - 0.25) * 7.5)) * clamp((lt - 0.2) / 0.2);
    ctx.save(); ctx.translate(sx, sy);
    tentScene(lt + 0.3, { flap });
    P.burst(520, 1100, lt, HIT, { col: HOT, r: 620, n: 16 });
    ctx.restore();
    P.flash(0.55 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.3)), '#F2A35A');
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.8, dur: 1.5 }); cue(0.1, 'whoosh', { gain: 0.5 }); cue(0.62, 'thud', { gain: 0.45 });

  // A2 · the green sash on a guy rope streaming in the wind
  add({ id: 'a2-sash', at: a2, cam: [480, 760], zoom: 0.06, note: 'close at night by the striped tent wall: a taut guy rope, the long emerald sash with gold edges knotted on it streams and twists in the hard wind, embers and wind streaks fly past', draw: (lt) => {
    sashScene(lt + 1);
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.7 });

  // A3 · dashed gold promise path across dark water to the glowing tent
  add({ id: 'a3-promise', at: a3, cam: [600, 900], zoom: 0.06, note: 'night river: a dashed gold "promise" path draws in perspective from the reedy near shore across dark water to the small glowing striped tent on the far bank, its glow reflected; A PROMISE?', draw: (lt) => {
    promiseScene(lt, inn(lt, 0.05, 0.75));
    P.tag('A PROMISE?', 540, 330, lt, t.prom - a3, { size: 96, bg: G.crimsonDk, rot: -0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3 + 0.05, 'zip', { gain: 0.4 }); cue(t.prom, 'thud', { gain: 0.7 });

  // A4 · mini series card over the dimmed Tiruchirappalli poster, then the poster + STOP 16 / 38 ticket
  const miniD = t.stop - 0.05 - a4;
  add({ id: 'a4-trichy', at: a4, cam: [540, 820], zoom: 0.04, note: 'drawMini (Tiruchirappalli 16 / 38) over the dimmed travel poster, card leaves: Rock Fort rising from a flat town by the teal Kaveri in saffron morning, palms; STOP 16 / 38 ticket', draw: (lt) => {
    trichyPoster(lt);
    P.flash(0.55 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#0B0E1A');
    drawMini(ctx, TNS.TN, { ep: 16, lt, d: miniD, w: 640, h: 800, y: 800 });
    P.ticket(800, 1330, lt, t.stop - a4 + 0.05, 16);
    P.grain(); P.border();
  } });
  cue(a4 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop, 'pop', { gain: 0.6 }); cue(t.stop + 0.35, 'tock', { gain: 0.7 });

  // A5 · map zoom to district 16
  add({ id: 'a5-zoom', at: a5, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Tiruchirappalli (ep 16)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 16, lt, d });
  } });
  cue(a5, 'whoosh', { gain: 0.5 });

  // A6 · 1751 saffron dawn: Chanda Sahib from behind on a rock ledge over the wide Carnatic plain
  add({ id: 'a6-ridge', at: a6, cam: [520, 1000], zoom: 0.035, note: '1751 saffron dawn: Chanda Sahib (emerald robe, white turban, long green gold-edged sash streaming) from behind on a dark rock ledge, sweeps his arm over the wide banded Carnatic plain with a winding teal river; far villages glint gold, a dashed gold ring closes round the plain on "whole"; 1751, CHANDA SAHIB', draw: (lt) => {
    const k = eo(clamp(lt / 0.6));
    ctx.save(); ctx.translate(0, (1 - k) * 50);
    plain(lt, lt - (t.wanted - a6));
    goldRing(600, HZP + 200, 520, 190, inn(lt, t.whole - a6, 0.9), lt);
    ridge(lt);
    ribbon(370, 965, 560, 70, lt, { ang: -0.22, amp: 46, fq: 6, sp: 6 });
    chanda(300, 1330, 0.78, lt, clamp((lt - (t.wanted - a6 - 0.2)) / 0.7));
    ctx.restore();
    P.tag('1751', 540, 240, lt, Math.max(0.05, t.y1751 - a6), { size: 150, bg: G.crimsonDk, rot: -0.04 });
    P.tag('CHANDA SAHIB', 540, 470, lt, t.chanda - a6, { size: 70, bg: EMERALD, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a6, 'slide', { gain: 0.5 }); cue(t.y1751, 'thud', { gain: 0.6 }); cue(t.chanda, 'pop', { gain: 0.6 }); cue(t.whole, 'sparkle', { gain: 0.5 });

  // A7 · the great Rock Fort: far white rival on the gate tower, red-coat rows on the walls, cannon puffs outward
  add({ id: 'a7-rockfort', at: a7, cam: [540, 900], zoom: 0.035, note: 'hazy saffron afternoon: the huge rounded granite Rock Fort fills the frame over crenellated cream walls; the far white rival with a deep red sash rises on the gate tower, tiny red-coat rows slide in along the walls, small cannons puff smoke outward over the empty plain; flat town + teal river in front; TRICHINOPOLY, BRITISH', draw: (lt) => {
    fortScene(lt, { rival: (lt - (t.rival - a7)) / 0.5, redcoat: (lt - (t.backed - a7)) / 0.6, fire: lt - (t.brit - a7 - 0.1) });
    P.tag('TRICHINOPOLY', 540, 1390, lt, t.trich - a7, { size: 74, bg: '#5A4E46', rot: -0.03 });
    P.tag('BRITISH', 820, 820, lt, t.brit - a7, { size: 62, bg: REDCOAT, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a7, 'slide', { gain: 0.5 }); cue(t.rival, 'pop', { gain: 0.5 }); cue(t.trich, 'thud', { gain: 0.6 }); cue(t.backed, 'slide', { gain: 0.4 });
  cue(t.brit, 'thud', { gain: 0.5 }); cue(t.brit + 0.55, 'thud', { gain: 0.35 });
}
