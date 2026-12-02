// v38 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #6 Ramanathapuram, the boy king. Episode device: THE GATE.
// HOOK: low angle, a huge dark teak double gate with iron studs SLAMS shut toward camera (dust, shake, cream flash, 0.0);
// wide dusk shot: a pale fort by a dark sea, a tiny gold figure marched in between two brick-red coats, the gate swallows him
// (BRITISH FORT, ILLUSTRATION); the closed gate far away at night, the thin line of light under it shrinks to nothing (GONE?).
// Line 1 (series concept, calm): cream poster, the 38-district map (1-5 painted), AAZHI 38 / THE TAMIL NADU JOURNEY,
// outlines pulse south -> north (EVERY DISTRICT), a tiny closed gate waits on Ramanathapuram.
// Line 2: hot pale Ramanathapuram coastal plain (thin teal sea, low bleached fort, palmyras) + STOP 6 / 38 ticket; the poster
// splits down the middle and swings open like two gate doors onto the map zoom.
// "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

const GOLD = '#D9A23A', BRICK = '#A8442E', NAVYC = '#22355E';
const TEAK = '#4A2C1A', TEAK_DK = '#2E1A0F', TEAK_LT = '#6A4127', IRON = '#1E1B1E', IRON_HI = '#6E6A66';
const HOTSKY = ['#FBF3DC', '#F8E9C4', '#F3DBA7', '#EDCB8B'];          // hot pale sky
const DUSK = ['#1B2140', '#2B2A55', '#4A3463', '#7A4560', '#B8604F'];  // dusk over the sea
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];                        // poster paper
const STONE = '#E4D3AE', STONE_DK = '#C9B385', STONE_SH = '#B59C6E';   // sun-bleached stone
const PALE = '#DCDCD4', PALE_DK = '#B7B8B2', PALE_SH = '#8E918F';      // pale grey-white fort (dusk)
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// ---------- local shapes ----------
// Company soldier: brick-red coat, cream cross-belts, navy cap, musket. y = feet.
function coat(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: BRICK, pose: o.pose || 'march', t: lt, gun: true, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = G.cream; ctx.lineWidth = 11; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-34, -266); ctx.lineTo(38, -160); ctx.moveTo(34, -266); ctx.lineTo(-38, -160); ctx.stroke();
  ctx.fillStyle = NAVYC; ctx.fillRect(-36, -392, 72, 52); ctx.fillRect(-44, -346, 88, 10);
  ctx.restore();
}
// the king: gold faceless figure, cream turban, tiny plain crown band. y = feet.
function king(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: GOLD, hat: 'turban', hatCol: G.cream, pose: o.pose || 'march', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#F0C24E'; ctx.fillRect(-24, -378, 48, 12); ctx.restore();
}
// palmyra palm: straight tapered trunk + spiky fan crown. y = ground
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-9, -480); ctx.lineTo(9, -480); ctx.lineTo(16, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -485); ctx.rotate(Math.sin(lt * 1.1 + x * 0.013) * 0.05);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 1.08 + (i / 10) * Math.PI * 1.16 + Math.sin(lt * 1.5 + i) * 0.04;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -8);
    for (let k = 0; k <= 5; k++) { const b = -0.36 + k * 0.144; ctx.lineTo(Math.cos(b) * (k % 2 ? 100 : 135), Math.sin(b) * (k % 2 ? 100 : 135)); }
    ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill(); ctx.restore();
}
// flat teak door panel (rect, local coords), iron bands + studs; used for small/flat doors
function flatDoor(x, y, w, h, o = {}) {
  ctx.fillStyle = o.col || TEAK; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = TEAK_DK; for (let i = 1; i < 4; i++) ctx.fillRect(x + (w * i) / 4 - 1, y, 2, h);
  ctx.fillStyle = IRON; for (const v of [0.18, 0.5, 0.82]) ctx.fillRect(x, y + h * v - h * 0.025, w, h * 0.05);
  if (o.studs !== false) { ctx.fillStyle = IRON_HI; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.arc(x + w * (0.22 + c * 0.28), y + h * (0.1 + r * 0.2), Math.max(1.5, w * 0.035), 0, TAU); ctx.fill(); } }
}
// one big door in fake 3D: hinge edge at screen x hx (z=0), door width dw, open angle th (0 = shut), eye centre (ex, ey).
// y0/y1 = top/bottom of the door at z = 0. side = -1 left door (opens to the left), +1 right door.
function bigDoor(hx, y0, y1, dw, th, side, ex, ey, D = 520) {
  const X = -side * dw * Math.cos(th), Z = -dw * Math.sin(th), k = D / (D + Z);
  const fx = ex + (hx + X - ex) * k, fy0 = ey + (y0 - ey) * k, fy1 = ey + (y1 - ey) * k;
  const Pt = (u, v) => { // u 0 hinge -> 1 free edge, v 0 top -> 1 bottom (bilinear on the quad)
    const top = [lerp(hx, fx, u), lerp(y0, fy0, u)], bot = [lerp(hx, fx, u), lerp(y1, fy1, u)];
    return [top[0], lerp(top[1], bot[1], v)];
  };
  const quad = (u0, v0, u1, v1, col) => {
    const a = Pt(u0, v0), b = Pt(u1, v0), c = Pt(u1, v1), d = Pt(u0, v1);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
  };
  const shade = 0.35 * Math.sin(th);
  quad(0, 0, 1, 1, P.mix(TEAK, TEAK_DK, shade));
  for (let i = 0; i < 4; i++) quad(i / 4 + 0.012, 0.02, (i + 1) / 4 - 0.012, 0.98, P.mix(i % 2 ? TEAK_LT : TEAK, TEAK_DK, shade));
  for (const v of [0.12, 0.42, 0.72]) quad(0, v, 1, v + 0.05, IRON);
  // iron studs + short spikes in a grid
  const ss = (y1 - y0) / 1170;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
    const u = 0.125 + c * 0.25, v = 0.05 + r * 0.15, [px, py] = Pt(u, v), kk = lerp(1, k, u), rr = 15 * ss * kk;
    ctx.fillStyle = IRON; ctx.beginPath(); ctx.arc(px, py, rr * 1.25, 0, TAU); ctx.fill();
    ctx.fillStyle = IRON_HI; ctx.beginPath(); ctx.arc(px - rr * 0.3, py - rr * 0.3, rr * 0.55, 0, TAU); ctx.fill();
  }
  // edge band on the free edge
  quad(0.96, 0, 1, 1, TEAK_DK);
  return fx;
}
// pale European bastioned fort (dusk, faraway), gate centred at gx, ground y, scale s. doors 0 open .. 1 shut. Returns opening rect.
function paleFort(gx, y, s, shut, lt) {
  ctx.save(); ctx.translate(gx, y); ctx.scale(s, s);
  // buildings inside (plain colonnaded blocks) + flagpole with NO flag
  ctx.fillStyle = PALE_DK; ctx.fillRect(-330, -330, 250, 130); ctx.fillRect(110, -360, 230, 160);
  ctx.fillStyle = PALE; ctx.fillRect(-330, -346, 250, 18); ctx.fillRect(110, -376, 230, 18);
  ctx.fillStyle = PALE_SH; for (let i = 0; i < 7; i++) ctx.fillRect(-318 + i * 36, -320, 14, 110); for (let i = 0; i < 6; i++) ctx.fillRect(124 + i * 38, -350, 14, 140);
  ctx.fillStyle = G.ink; ctx.fillRect(-14, -560, 7, 380); ctx.beginPath(); ctx.arc(-10.5, -562, 8, 0, TAU); ctx.fill();
  // curtain wall + angular bastions
  ctx.fillStyle = PALE; ctx.fillRect(-470, -210, 940, 210);
  ctx.fillStyle = PALE_DK; ctx.fillRect(-470, -222, 940, 16);
  for (const bx of [-520, 520]) {
    ctx.fillStyle = PALE; ctx.beginPath(); ctx.moveTo(bx - 120, 0); ctx.lineTo(bx - 150, -150); ctx.lineTo(bx, -250); ctx.lineTo(bx + 150, -150); ctx.lineTo(bx + 120, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALE_SH; ctx.beginPath(); ctx.moveTo(bx, -250); ctx.lineTo(bx + 150, -150); ctx.lineTo(bx + 120, 0); ctx.lineTo(bx, 0); ctx.closePath(); ctx.fill();
  }
  // gate arch frame + dark interior
  ctx.fillStyle = PALE_DK; ctx.fillRect(-120, -270, 240, 270);
  ctx.fillStyle = PALE; ctx.beginPath(); ctx.moveTo(-140, -270); ctx.lineTo(0, -320); ctx.lineTo(140, -270); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1A1418'; ctx.fillRect(-80, -200, 160, 200);
  ctx.restore();
  return { x: gx - 80 * s, y: y - 200 * s, w: 160 * s, h: 200 * s };
}
function gateLeaves(r, shut) { // two flat leaves swinging shut inside the opening r (seen from front: width grows from hinge)
  const hw = r.w / 2, w = hw * shut;
  if (w <= 0.5) return;
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  flatDoor(r.x, r.y, w, r.h); flatDoor(r.x + r.w - w, r.y, w, r.h);
  ctx.restore();
}

export function buildA(add, cue) {
  const t = {
    british: Wd('british', 0), never: Wd('never', 0), out: Wd('out', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), ram: Wd('ramanathapuram', 2),
  };
  const a2 = t.british - 0.1, a3 = t.never, a4 = L(1), a5 = Le(1) + 0.04, zoomAt = t.ram + 0.3;

  // A1 · 0.0 HOOK: low angle, huge dark teak double gate SLAMS shut toward camera
  const SLAM = 0.12;
  add({ id: 'a1-slam', at: 0, cam: [540, 860], zoom: 0.08, note: 'low angle: huge teak double gate with iron studs slams shut toward camera, dust burst + shake + cream flash', draw: (lt) => {
    P.bg(lt, { bands: HOTSKY, sun: [540, 760, 420], sunCol: '#FFFBEE', horizon: 1400 });
    const [sx, sy] = P.shk(lt, SLAM, 34, 0.6);
    ctx.save(); ctx.translate(sx, sy);
    // sun-bleached stone wall + gate towers, low angle (towers lean in toward the top)
    ctx.fillStyle = STONE; ctx.fillRect(-300, 120, W + 600, 1400);
    ctx.fillStyle = STONE_DK; for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) ctx.fillRect(-140 + c * 170 + (r % 2) * 85, 140 + r * 92, 150, 6);
    for (const [x0, x1, dir] of [[-200, 160, 1], [920, 1280, -1]]) {
      ctx.fillStyle = STONE_SH; ctx.beginPath(); ctx.moveTo(x0, 1500); ctx.lineTo(x0 + dir * 30, 40); ctx.lineTo(x1 + dir * 30, 40); ctx.lineTo(x1, 1500); ctx.closePath(); ctx.fill();
      ctx.fillStyle = STONE_DK; for (let i = 0; i < 4; i++) ctx.fillRect(Math.min(x0, x1) + 20 + i * 90 + dir * 30, 6, 56, 50);
    }
    // lintel + blind arch above the opening
    ctx.fillStyle = STONE_SH; ctx.fillRect(110, 150, 860, 90);
    ctx.fillStyle = STONE_DK; ctx.beginPath(); ctx.moveTo(220, 150); ctx.quadraticCurveTo(540, -60, 860, 150); ctx.closePath(); ctx.fill();
    // the opening: hot white light beyond (only visible before the slam)
    const ex = 540, ey = 1180, y0 = 240, y1 = 1410;
    ctx.fillStyle = '#FFF8E6'; ctx.fillRect(150, y0, 780, y1 - y0);
    const k = clamp(lt / SLAM), th = (Math.PI / 2) * 0.86 * (1 - k * k);
    bigDoor(150, y0, y1, 390, th, -1, ex, ey);
    bigDoor(930, y0, y1, 390, th, 1, ex, ey);
    // light leaks through the seam and under the doors after the slam, fading
    const leak = lt < SLAM ? 0 : 1 - eo(clamp((lt - SLAM) / 0.9));
    if (leak > 0) {
      ctx.fillStyle = `rgba(255,236,170,${leak})`; ctx.fillRect(540 - 5 * leak, y0, 10 * leak, y1 - y0); ctx.fillRect(150, y1 - 10, 780, 12 * leak);
    }
    // ground (dry pale earth) in front
    ctx.fillStyle = '#D9BE8A'; ctx.fillRect(-300, 1405, W + 600, 600);
    ctx.fillStyle = '#C7A671'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 3) * W, 1440 + rnd(i + 8) * 80, 70, 6);
    // dust burst rolling out along the threshold
    for (let i = 0; i < 26; i++) {
      const u = lt - SLAM - rnd(i + 40) * 0.08; if (u < 0) continue;
      const side = i % 2 ? 1 : -1, sp = 300 + 600 * rnd(i + 5), x = 540 + side * (80 + sp * eo(clamp(u / 1.2))) + (rnd(i + 2) - 0.5) * 200;
      const y = 1400 - 140 * eo(clamp(u / 1.4)) * rnd(i + 9) - 20, r = (40 + 90 * rnd(i + 1)) * (0.4 + eo(clamp(u / 0.9)));
      ctx.fillStyle = i % 3 ? 'rgba(231,212,170,0.82)' : 'rgba(205,178,130,0.82)'; ctx.globalAlpha = 1 - clamp(u / 1.6);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    // grit falling from the lintel
    for (let i = 0; i < 14; i++) {
      const u = lt - SLAM - rnd(i + 60) * 0.25; if (u < 0 || u > 1) continue;
      ctx.fillStyle = STONE_SH; ctx.fillRect(200 + rnd(i + 70) * 680, 250 + 1300 * u * u, 10, 10);
    }
    P.burst(540, 1390, lt, SLAM, { col: G.cream, r: 520, n: 16 });
    ctx.restore();
    P.flash(0.55 * (lt < SLAM ? 0 : 1 - clamp((lt - SLAM) / 0.3)), G.cream);
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0.12, 'rumble', { gain: 0.5, dur: 0.8 });

  // A2 · "a British fort": wide dusk, pale fort by a dark sea; tiny gold figure marched in between two brick-red coats; gate swallows him
  add({ id: 'a2-in', at: a2, cam: [540, 1040], zoom: 0.07, note: 'wide dusk: pale fort by a dark sea, tiny gold figure marched in between two brick-red coats, the gate shuts on him, BRITISH FORT, ILLUSTRATION', draw: (lt) => {
    P.bg(lt, { bands: DUSK, sun: [860, 860, 120], sunCol: '#F6C27A', horizon: 900 });
    P.sea(890, lt, { cols: ['#24405A', '#16304A', '#0E2238'], amp: 6, gap: 50 });
    // shore
    ctx.fillStyle = '#5A4A52'; ctx.fillRect(-300, 1060, W + 600, 900);
    const g = { x: 540, y: 1080, s: 0.85 };
    // the road toward the gate
    ctx.fillStyle = '#7A6668'; ctx.beginPath(); ctx.moveTo(470, 1080); ctx.lineTo(610, 1080); ctx.lineTo(820, 1520); ctx.lineTo(260, 1520); ctx.closePath(); ctx.fill();
    const shut = eio(clamp((lt - 0.62) / 0.2));
    const r = paleFort(g.x, g.y, g.s, shut, lt);
    // the three figures walk up the road away from camera and into the opening (clipped to below-wall + the opening)
    const u = eio(clamp(lt / 0.62)), fy = lerp(1330, 1070, u), fs = lerp(0.42, 0.26, u), fade = 1 - clamp((lt - 0.55) / 0.15) * 0.6;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, g.y, W + 600, 900); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.globalAlpha = fade;
    const gap = 130 * fs / 0.42;
    coat(540 - gap, fy, fs, lt); coat(540 + gap, fy, fs, lt + 0.3, { flip: true }); king(540, fy + 4, fs * 0.95, lt + 0.15);
    ctx.restore();
    gateLeaves(r, shut);
    if (shut >= 1) { const p = P.pop(lt, 0.82, 0.25); ctx.fillStyle = `rgba(246,236,210,${0.5 * (1 - clamp((lt - 0.82) / 0.4))})`; ctx.fillRect(r.x - 10 * p, r.y + r.h - 6, r.w + 20 * p, 8); }
    P.burst(540, r.y + r.h - 30, lt, 0.82, { col: G.cream, r: 150, n: 12 });
    P.tag('BRITISH FORT', 540, 380, lt, 0.1, { size: 78, bg: BRICK, rot: -0.04 });
    P.tag('ILLUSTRATION', 540, 1400, lt, 0.25, { size: 40, bg: G.navy, rot: 0.02 });
    P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.45 }); cue(a2 + 0.82, 'thud', { gain: 0.8 });

  // A3 · "he never came out": the closed gate far away at night, the line of light under it shrinks to nothing, GONE?
  const gone = t.out - a3;
  add({ id: 'a3-gone', at: a3, cam: [540, 1010], zoom: 0.07, note: 'night, the closed gate far away in a dark wall, a thin line of light under it shrinks to nothing, GONE? slams', draw: (lt) => {
    P.night(lt);
    ctx.fillStyle = '#1D2236'; ctx.fillRect(-300, 1060, W + 600, 900);
    // dark fort wall silhouette with square bastions + crenels
    ctx.fillStyle = '#0B0F1C'; ctx.fillRect(-300, 820, W + 600, 250);
    for (let i = -300; i < W + 300; i += 64) ctx.fillRect(i, 790, 38, 34);
    for (const bx of [140, 940]) { ctx.fillRect(bx - 110, 700, 220, 370); for (let i = -110; i < 110; i += 56) ctx.fillRect(bx + i, 668, 34, 34); }
    // the gate: arch + shut teak doors
    ctx.fillStyle = '#151A2A'; ctx.fillRect(420, 830, 240, 240);
    ctx.save(); ctx.globalAlpha = 0.55; flatDoor(450, 870, 90, 200, { col: '#2A1C14' }); flatDoor(540, 870, 90, 200, { col: '#2A1C14' }); ctx.restore();
    // the thin line of light under the gate: shrinks to nothing
    const w = 180 * (1 - eio(clamp((lt - 0.15) / 0.85)));
    if (w > 0.5) {
      const gl = ctx.createRadialGradient(540, 1072, 4, 540, 1072, 40 + w * 1.4);
      gl.addColorStop(0, `rgba(255,214,130,${0.55 * w / 180 + 0.2})`); gl.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(540, 1072, 40 + w * 1.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFE3A0'; ctx.fillRect(540 - w / 2, 1066, w, 7);
    }
    // a faint path to the gate
    ctx.fillStyle = 'rgba(120,130,160,0.18)'; ctx.beginPath(); ctx.moveTo(500, 1075); ctx.lineTo(580, 1075); ctx.lineTo(760, 1520); ctx.lineTo(320, 1520); ctx.closePath(); ctx.fill();
    P.tag('GONE?', 520, 610, lt, gone, { size: 130, bg: G.crimson, rot: -0.05 });
    P.vignette(0.55); P.grain(); P.border();
  } });
  cue(t.out, 'slam', { gain: 0.8 });

  // A4 · line 1, series concept (calm, ~4.4 s): the 38-district map on a cream poster, AAZHI 38, every outline pulses S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-5 painted), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, EVERY DISTRICT, tiny shut gate on Ramanathapuram', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 960, 500], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: G.orange };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 395 + (1 - rise) * 60, w: 860, h: 950 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.5; ctx.fillStyle = G.sunHot; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = BRICK; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = G.gold; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = G.gold; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    ctx.restore();
    ctx.restore();
    // a tiny shut teak gate waits on Ramanathapuram (the next stop)
    const [gx, gy] = labelXY(TN, v, 6), ga = clamp((lt - ev - 1.5) / 0.4);
    if (ga > 0) {
      const k = eob(ga); ctx.save(); ctx.translate(gx, gy - 8); ctx.scale(k, k);
      ctx.fillStyle = G.ink; ctx.fillRect(-27, -40, 58, 50);
      ctx.fillStyle = STONE_SH; ctx.fillRect(-32, -46, 60, 50); flatDoor(-24, -38, 22, 42, { studs: false }); flatDoor(2, -38, 22, 42, { studs: false });
      ctx.restore();
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 210 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, BRICK, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 330, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1420, lt, ev, { size: 52, bg: G.navy, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: hot pale Ramanathapuram coastal plain + STOP 6 / 38 ticket; the poster swings open like two gate doors onto the map zoom
  const poster = (lt) => {
    P.bg(lt, { bands: HOTSKY, sun: [300, 520, 210], sunCol: '#FFFDF2', horizon: 900 });
    // heat shimmer
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = 830 + k * 16 + Math.sin(x * 0.03 + lt * 5 + k) * 4; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.restore();
    // thin teal sea line + dry flat plain
    ctx.fillStyle = G.sea2; ctx.fillRect(-300, 900, W + 600, 16); ctx.fillStyle = '#7FB9B2'; ctx.fillRect(-300, 912, W + 600, 4);
    ctx.fillStyle = '#E6CB93'; ctx.fillRect(-300, 916, W + 600, 1100);
    ctx.fillStyle = '#D8B97C'; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 21) * W - lt * 20, 960 + rnd(i + 31) * 420, 90, 6);
    // far palmyras
    for (let i = 0; i < 5; i++) palmyra(80 + i * 230 + (i % 2) * 50 - lt * 18, 930 + sl(lt, 0.04 * i, 0.5, 160), 0.36 + (i % 3) * 0.05, lt, '#6B5A48');
    // low sun-bleached fort with square bastions
    ctx.save(); ctx.translate(640 - lt * 30, 1040 + sl(lt, 0.1, 0.55, 220));
    ctx.fillStyle = STONE; ctx.fillRect(-300, -100, 600, 100);
    for (const bx of [-330, -110, 110, 330]) { ctx.fillStyle = STONE; ctx.fillRect(bx - 50, -150, 100, 150); ctx.fillStyle = STONE_SH; ctx.fillRect(bx + 20, -150, 30, 150); for (let i = -50; i < 50; i += 34) { ctx.fillStyle = STONE; ctx.fillRect(bx + i, -172, 22, 24); } }
    for (let i = -300; i < 300; i += 40) ctx.fillRect(i, -116, 24, 18);
    ctx.fillStyle = STONE_DK; ctx.fillRect(-40, -80, 80, 80); flatDoor(-32, -72, 32, 72, { studs: false }); flatDoor(0, -72, 32, 72, { studs: false });
    ctx.restore();
    // near palmyras (frame the poster)
    palmyra(110 - lt * 35, 1500, 1.25, lt, '#3C2E24');
    palmyra(990 - lt * 45, 1460, 0.95, lt, '#4B3A2E');
    ctx.save(); ctx.translate(540, 1250); ctx.scale(1.6, 1.6); P.ticket(0, 0, lt, t.stop - a5, 6); ctx.restore();
  };
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'hot pale Ramanathapuram coastal plain (thin teal sea, low bleached fort, palmyras) + STOP 6/38 ticket; poster splits open like two gate doors onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    if (lt <= zt) { poster(lt); P.grain(); P.border(); return; }
    const z = lt - zt, open = eio(clamp(z / 0.45));
    drawZoom(ctx, TNS.TN, { ep: 6, lt: z, d: Math.max(0.8, Math.min(d, L(3) - a5) - zt) });
    if (open >= 1) return;
    // two poster halves swing apart like gate doors (teak edge with iron studs on each inner edge)
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(side * 620 * open, 0);
      ctx.beginPath(); side < 0 ? ctx.rect(-300, -300, 540 + 300, H + 600) : ctx.rect(540, -300, W, H + 600); ctx.clip();
      poster(zt); P.grain(); P.border();
      ctx.fillStyle = TEAK; ctx.fillRect(side < 0 ? 510 : 540, -300, 30, H + 600);
      ctx.fillStyle = IRON_HI; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(side < 0 ? 525 : 555, 80 + i * 160, 7, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.3, 'tock', { gain: 0.7 }); cue(zoomAt, 'whoosh', { gain: 0.6 }); cue(t.ram + 1.0, 'sparkle', { gain: 0.6 });
}
