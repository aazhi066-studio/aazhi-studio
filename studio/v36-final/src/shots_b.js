// Part B: lines 4-7 (L(4) .. L(8)): 1908 night street + lantern police (ARREST), the teal figure slips over a dashed
// boundary into a pastel French Pondicherry street at dawn, ten years of seasons over the yellow houses, he walks back POOR,
// MADRAS, the plain gopuram + temple tank, he offers the COCONUT to the big grey elephant; 1921, the head swings,
// STRUCK DOWN = burst + the coconut and the cream turban falling to the ground (no contact shown), the ochre friend
// carries him away: ALIVE.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const TEAL = '#1F6E6E', ELE = '#6B6670', ELED = '#4E4A55', EAR = '#5D5863', OCHRE = '#C98A3A';
const PLUM = '#3A2238', PLUMDK = '#24152A', LAMP = '#FFC75A';
const YEL = '#F2D27A', YEL2 = '#F7E6B0', SHUT = '#3F78A8', NUT = '#7A4B2A', NUTDK = '#4F2F1A', NUTHI = '#9C6438';
const NIGHTB = ['#0E1628', '#18233D', '#24304D'];
const DAWN = ['#F6D2B4', '#F4C3A2', '#F2DFC4'];
const PALESEA = ['#BCD8D2', '#A3C8C3', '#8BB8B6'];
const HOT = ['#EBC995', '#E0A56C', '#CD8752'];
const DUSKT = ['#F2B36B', '#E08850', '#B65A4A'];
const WARM = ['#F4C873', '#EE9A55', '#E3A46C'];
const BLOOD = ['#E5562E', '#C7352B', '#8E1F27'];
const RAIN = ['#8FA3B0', '#A7B7BF', '#C4CDD0'];
const SUNNY = ['#F6D9A0', '#F1BE78', '#F4DDA6'];

// ---------- local shapes ----------
function shake(fn, dx, dy) { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); }
const mixB = (a, b, k) => a.map((c, i) => P.mix(c, b[i], k));

// thick tapering trunk from (x0,y0), start angle a0, curl per segment
function trunk(x0, y0, a0, curl, n = 12, len = 34, w0 = 84, w1 = 30) {
  const Lp = [], Rp = []; let x = x0, y = y0, a = a0;
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = lerp(w0, w1, u) / 2, nx = -Math.sin(a), ny = Math.cos(a);
    Lp.push([x + nx * w, y + ny * w]); Rp.push([x - nx * w, y - ny * w]);
    if (i < n) { x += Math.cos(a) * len; y += Math.sin(a) * len; a += curl * (0.4 + u * 1.2); }
  }
  ctx.beginPath(); Lp.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, w1 / 2, 0, TAU); ctx.fill();
}

// THE ELEPHANT: big flat slate silhouette, side view facing right (flip = facing left). y = feet.
// o: lt, head (rad, + = up/back), ear 0..1 flare, ta (trunk angle), tc (trunk curl), col/dk override, walk
function elephant(x, y, s = 1, o = {}) {
  const lt = o.lt || 0, col = o.col || ELE, dk = o.dk || ELED, earC = o.earCol || EAR;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const st = o.walk ? Math.sin(lt * 4) : 0;
  ctx.fillStyle = dk;
  ctx.beginPath(); ctx.roundRect(-150 + st * 12, -330, 96, 330, [0, 0, 26, 26]); ctx.fill();
  ctx.beginPath(); ctx.roundRect(240 - st * 12, -330, 96, 330, [0, 0, 26, 26]); ctx.fill();
  // tail
  const tw = Math.sin(lt * 2.2) * 0.3 + (o.tail || 0);
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-320, -500); ctx.quadraticCurveTo(-360, -420, -350 + Math.sin(tw) * 80, -300); ctx.stroke();
  ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(-350 + Math.sin(tw) * 80, -290, 14, 26, 0, 0, TAU); ctx.fill();
  // body + near legs
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(-10, -450, 330, 200, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-40, -560, 240, 120, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-250 - st * 12, -340, 104, 340, [0, 0, 28, 28]); ctx.fill();
  ctx.beginPath(); ctx.roundRect(140 + st * 12, -340, 104, 340, [0, 0, 28, 28]); ctx.fill();
  ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(-10, -285, 250, 36, 0, 0, TAU); ctx.fill(); ctx.restore();
  // plain cream caparison with gold border + gold fringe
  if (o.cap !== false) {
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-250, -612); ctx.quadraticCurveTo(-30, -735, 200, -622); ctx.lineTo(212, -400); ctx.lineTo(-262, -400); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = G.gold; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = G.gold; for (let i = 0; i < 10; i++) { const fx = -255 + i * 48; ctx.beginPath(); ctx.moveTo(fx, -402); ctx.lineTo(fx + 24, -402); ctx.lineTo(fx + 12, -368 + Math.sin(lt * 3 + i) * 5); ctx.closePath(); ctx.fill(); }
  }
  // head group (pivot at the neck)
  ctx.save(); ctx.translate(200, -560); ctx.rotate(-(o.head || 0)); ctx.translate(-200, 560);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(140, -650); ctx.quadraticCurveTo(250, -730, 330, -700); ctx.lineTo(410, -470); ctx.lineTo(200, -320); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(310, -560, 140, 150, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(330, -660, 100, 62, 0, 0, TAU); ctx.fill();
  trunk(385, -470, o.ta ?? (1.45 + Math.sin(lt * 1.4) * 0.08), o.tc ?? -0.02);
  if (o.tusk !== false) { ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(380, -440); ctx.quadraticCurveTo(455, -410, 495, -458); ctx.quadraticCurveTo(450, -392, 372, -408); ctx.closePath(); ctx.fill(); }
  if (o.cap !== false) {
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(282, -706); ctx.lineTo(398, -696); ctx.quadraticCurveTo(404, -585, 352, -505); ctx.quadraticCurveTo(292, -585, 282, -706); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = G.gold; ctx.lineWidth = 10; ctx.stroke();
  }
  const e = o.ear || 0, ef = Math.sin(lt * 2.5) * 0.05;
  ctx.save(); ctx.translate(250, -610); ctx.rotate(e * 0.45 + ef); ctx.scale(1 + e * 0.55, 1 + e * 0.15);
  ctx.fillStyle = earC; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-150, -40, -200, 140, -125, 250); ctx.quadraticCurveTo(-60, 305, 12, 230); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

// a single brown coconut (no 'eyes': fibre stripes only)
function coconut(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = NUT; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.86, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = NUTHI; ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.3, r * 0.45, r * 0.22, -0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = NUTDK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.75, i * r * 0.26); ctx.quadraticCurveTo(0, i * r * 0.26 + r * 0.16, r * 0.75, i * r * 0.26); ctx.stroke(); }
  ctx.restore();
}
// the fallen cream turban (cloth roll)
function turban(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.ellipse(0, 0, 70, 40, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#D6C59C'; ctx.lineWidth = 7;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, i * 10, 60, 18, 0.2 * i, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
  ctx.restore();
}
function bh(x, y, s, lt, o = {}) { P.person(x, y, s, { col: TEAL, hat: 'turban', sash: G.cream, t: lt, ...o }); }
function glow(x, y, r, a, col = LAMP) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,199,90,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function lantern(x, y, s, lt, i = 0) {
  const sw = Math.sin(lt * 5 + i) * 0.18;
  glow(x, y + 40 * s, 90 * s, 0.45 + 0.15 * Math.sin(lt * 13 + i * 2));
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s);
  ctx.strokeStyle = G.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
  ctx.fillStyle = G.ink; ctx.fillRect(-20, 14, 40, 10); ctx.fillRect(-20, 66, 40, 10);
  ctx.fillStyle = LAMP; ctx.fillRect(-15, 24, 30, 42);
  ctx.restore();
}
// navy policeman marching left with a lantern in the front hand
function police(x, y, s, lt, i = 0) {
  const t = lt + i * 0.13;
  P.person(x, y, s, { col: G.navy, hat: 'cap', pose: 'march', t, flip: true });
  const step = Math.sin(t * 8 + x * 0.01);
  lantern(x - (52 - step * 20) * s, y - 165 * s, s, lt, i);
}
// pastel colonial house front, y = ground, x = left edge
function house(x, y, w, h, col, lt, seed = 0) {
  ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = G.cream; ctx.fillRect(x - 10, y - h - 28, w + 20, 28); ctx.fillRect(x - 4, y - h * 0.52, w + 8, 14);
  ctx.fillStyle = P.mix(col, '#9C7A4A', 0.35); ctx.fillRect(x, y - 22, w, 22);
  const n = Math.max(2, Math.round(w / 130));
  for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) {
    const cx = x + (i + 0.5) * w / n, cy = f ? y - h * 0.25 : y - h * 0.76, ww = 46, wh = 96;
    if (f && i === Math.floor(n / 2)) { // arched door
      ctx.fillStyle = '#5B4A3A'; ctx.beginPath(); ctx.moveTo(cx - 36, y - 22); ctx.lineTo(cx - 36, cy - 30); ctx.arc(cx, cy - 30, 36, Math.PI, 0); ctx.lineTo(cx + 36, y - 22); ctx.closePath(); ctx.fill();
      continue;
    }
    ctx.fillStyle = '#2E3D4E'; ctx.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
    const op = 0.55 + 0.45 * Math.sin(lt * 1.6 + i * 1.7 + f + seed), sw = (ww / 2) * (0.35 + 0.65 * op);
    ctx.fillStyle = SHUT; ctx.fillRect(cx - ww / 2 - sw, cy - wh / 2, sw, wh); ctx.fillRect(cx + ww / 2, cy - wh / 2, sw, wh);
    ctx.fillStyle = G.cream; ctx.fillRect(cx - ww / 2 - 6, cy + wh / 2, ww + 12, 8);
  }
}
// low building row silhouette with lit windows (night)
function skyline(y, col, seed, lt, lit = 0.4) {
  let x = -300, k = 0;
  while (x < W + 300) {
    const w = 120 + rnd(seed + k) * 140, h = 160 + rnd(seed + k + 50) * 240;
    ctx.fillStyle = col; ctx.fillRect(x, y - h, w + 2, h + 600);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      if (rnd(seed + k * 7 + r * 3 + c) < lit) { ctx.save(); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(lt * 4 + k + r); ctx.fillStyle = LAMP; ctx.fillRect(x + 24 + c * (w * 0.5), y - h + 40 + r * 70, 26, 38); ctx.restore(); }
    }
    x += w; k++;
  }
}
// plain stepped gopuram silhouette (no figures, no symbols), y = ground, lamp-glow doorway
function gopuram(x, y, s, lt, col = PLUM) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-520, -170, 1040, 170);
  for (let i = 0; i < 7; i++) { const w = 300 - i * 34, b = -150 - i * 88; ctx.fillRect(-w, b - 92, w * 2, 96); ctx.fillRect(-w - 14, b - 10, w * 2 + 28, 14); }
  ctx.beginPath(); ctx.roundRect(-110, -820, 220, 70, 34); ctx.fill();
  const fl = 0.85 + 0.15 * Math.sin(lt * 11) * Math.sin(lt * 7.3);
  ctx.fillStyle = P.mix(LAMP, '#FF9B3D', 0.3 * (1 - fl)); ctx.beginPath(); ctx.moveTo(-62, 0); ctx.lineTo(-62, -150); ctx.arc(0, -150, 62, Math.PI, 0); ctx.lineTo(62, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  glow(x, y - 100 * s, 260 * s, 0.45 * fl);
}
function dust(x, y, r, a, i) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#E6C99A'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + (rnd(i + k) - 0.5) * r * 1.6, y - rnd(i + k + 9) * r * 0.6, r * (0.4 + rnd(i + k * 3) * 0.4), 0, TAU); ctx.fill(); } ctx.restore(); }
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-8, -520); ctx.lineTo(8, -520); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -530); ctx.rotate(Math.sin(lt * 1.2 + x * 0.01) * 0.05);
  for (let i = 0; i < 11; i++) { const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 0.9; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(120, -24); ctx.lineTo(132, 0); ctx.lineTo(120, 24); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.restore();
}
// ochre friend carrying the teal figure over his shoulder (turban gone), walking right
function carry(x, y, s, lt) {
  P.person(x, y, s, { col: OCHRE, pose: 'march', t: lt });
  ctx.save(); ctx.translate(x - 6 * s, y - 282 * s); ctx.rotate(-Math.PI / 2 + 0.14 + Math.sin(lt * 8) * 0.03);
  P.person(0, 190 * s, s * 0.92, { col: TEAL, sash: '#D8CDB0' });
  ctx.restore();
  ctx.save(); ctx.strokeStyle = OCHRE; ctx.lineWidth = 24 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30 * s, y - 262 * s); ctx.lineTo(x + 70 * s, y - 300 * s); ctx.stroke(); ctx.restore();
}

export function buildB(add, cue) {
  const t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8);

  // B1 ---- 1908: night street in deep perspective, lantern glows approaching up the road, big 1908 slams
  const b2 = Wd('facing', 4) - 0.12, y1908 = Wd('1908', 4) - t4;
  add({ id: 'b1-1908', at: t4, cam: [540, 900], zoom: 0.1, note: 'night street in perspective, lantern lights of police coming up the road; 1908 title slams', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, y1908, 16, 0.4);
    shake(() => {
      P.night(lt);
      ctx.fillStyle = '#1A2238'; ctx.fillRect(-300, 900, W + 600, H);
      skyline(905, '#121A2C', 3, lt, 0.25);
      ctx.fillStyle = '#2C3350'; ctx.beginPath(); ctx.moveTo(500, 905); ctx.lineTo(580, 905); ctx.lineTo(1250, 1600); ctx.lineTo(-170, 1600); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3A4160'; for (let k = 0; k < 6; k++) { const u = ((k / 6 + lt * 0.18) % 1), uu = u * u, y = lerp(910, 1600, uu); ctx.fillRect(540 - 6 - uu * 14, y, 12 + uu * 28, 18 + uu * 60); }
      // facades (flat planes) both sides
      for (const sd of [-1, 1]) {
        ctx.fillStyle = sd < 0 ? '#1B1530' : '#221A38'; ctx.beginPath();
        const nx = 540 + sd * 600, fx = 540 + sd * 90; ctx.moveTo(nx, 180); ctx.lineTo(fx, 820); ctx.lineTo(fx, 910); ctx.lineTo(nx, 1600); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 4; k++) { const u = 0.12 + k * 0.2, xx = lerp(nx, fx, u), top = lerp(180, 820, u), bot = lerp(1600, 910, u), hh = bot - top, w = (1 - u) * 70 + 10;
          ctx.save(); ctx.globalAlpha = k === 1 ? 0.9 : 0.25; ctx.fillStyle = LAMP; ctx.fillRect(xx - (sd < 0 ? w : 0) * 0 - w / 2, top + hh * 0.25, w, hh * 0.2); ctx.restore(); }
      }
      // lanterns coming
      for (let i = 0; i < 4; i++) {
        const u = clamp(0.3 + lt * 0.42 + i * 0.07), uu = u * u, x = lerp(540, 540 + (i - 1.5) * 170, uu), y = lerp(915, 1420, uu), s = lerp(0.12, 0.55, uu);
        P.person(x, y, s, { col: G.navy, hat: 'cap', pose: 'march', t: lt + i * 0.2 });
        lantern(x + 50 * s, y - 170 * s, s, lt, i);
      }
      const k = P.pop(lt, y1908, 0.3);
      if (k > 0) { P.title('1908', 540, 470, 300, G.cream, { shadow: G.crimson, sc: lerp(1.6, 1, k) * (1 + lt * 0.03), a: clamp(k * 2) }); }
      P.vignette(0.5); P.grain(); P.border();
    }, sx, sy);
  } });
  cue(t4, 'whoosh', { gain: 0.6 }); cue(t4 + 0.05, 'drum', { gain: 0.6, dur: 1.1 });
  cue(t4 + y1908, 'slam', { gain: 0.85 }); cue(t4 + y1908 + 0.02, 'pop', { gain: 0.5 });

  // B2 ---- ARREST: low side view, navy police with lanterns march left past a dark wall, long shadows
  const b3 = Wd('slipped', 4) - 0.1, yAr = Wd('arrest', 4) - b2;
  add({ id: 'b2-arrest', at: b2, cam: [540, 1100], zoom: 0.08, note: 'low side view: row of navy capped police with swinging lanterns marching left past a dark lane wall; ARREST tag', draw: (lt, d) => {
    P.bg(lt, { bands: NIGHTB, sun: [210, 360, 60], sunCol: '#E9E1C8' });
    const pan = lt * 40;
    ctx.save(); ctx.translate(-pan * 0.4, 0); skyline(760, '#141C30', 11, lt, 0.3); ctx.restore();
    ctx.fillStyle = PLUMDK; ctx.fillRect(-300, 700, W + 600, 620);
    ctx.save(); ctx.translate(pan, 0);
    for (let i = -1; i < 6; i++) { const x = i * 300 - 60; ctx.fillStyle = '#170E1C'; ctx.beginPath(); ctx.moveTo(x, 1320); ctx.lineTo(x, 1000); ctx.arc(x + 70, 1000, 70, Math.PI, 0); ctx.lineTo(x + 140, 1320); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#2A2238'; ctx.fillRect(-300, 1320, W + 600, H);
    const head = lerp(1300, 140, eo(clamp(lt / 1.0)));
    for (let i = 0; i < 5; i++) {
      const x = head + i * 230; ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#0C0812'; ctx.beginPath(); ctx.ellipse(x + 160, 1440, 190, 20, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 5; i++) police(head + i * 230, 1440, 0.95, lt, i);
    P.tag('ARREST', 560, 420, lt, yAr, { bg: G.crimson, size: 96, rot: -0.06 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  for (let k = 0; k < 4; k++) cue(b2 + 0.1 + k * 0.26, 'drum', { gain: 0.45, dur: 0.2 });
  cue(b2 + yAr, 'slam', { gain: 0.8 }); cue(b2 + yAr + 0.03, 'pop', { gain: 0.5 });

  // B3 ---- he slips across a dashed boundary line in the dark; yellow brush wipe -> FRENCH PONDICHERRY dawn street by the sea
  const b4 = Wd('stayed', 4) - 0.1, ySl = Wd('slipped', 4) - b3, yFr = Wd('french', 4) - b3, wipe0 = yFr - 0.33;
  add({ id: 'b3-slip', at: b3, cam: [540, 1000], zoom: 0.08, note: 'night ground, glowing dashed boundary line; teal figure slips over it; yellow brush wipe to pastel yellow/cream house fronts with blue shutters by a pale dawn sea; FRENCH PONDICHERRY', draw: (lt, d) => {
    const p = (lt - wipe0) * 2.4;
    if (p < 0.8) {
      P.bg(lt, { bands: NIGHTB, sun: null });
      const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(14,22,40,0)'); g.addColorStop(1, 'rgba(244,160,120,0.55)');
      ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 1300);
      P.hills(980, '#0E1628', 4, 50);
      ctx.fillStyle = '#1C2540'; ctx.fillRect(-300, 960, W + 600, H);
      ctx.fillStyle = '#4A3E5C'; ctx.beginPath(); ctx.moveTo(620, 960); ctx.lineTo(W + 300, 960); ctx.lineTo(W + 300, H); ctx.lineTo(560, H); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.strokeStyle = G.cream; ctx.lineWidth = 16; ctx.setLineDash([46, 34]); ctx.lineDashOffset = -lt * 80;
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(lt * 9); ctx.beginPath(); ctx.moveTo(620, 960); ctx.lineTo(560, H); ctx.stroke(); ctx.restore();
      const x = lerp(220, 860, eio(clamp((lt + 0.05) / 0.85)));
      ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#0A0F1C'; ctx.beginPath(); ctx.ellipse(x, 1440, 90, 16, 0, 0, TAU); ctx.fill(); ctx.restore();
      bh(x, 1440, 1.05, lt * 1.4, { pose: 'march' });
      const cross = clamp((x - 520) / 300); if (cross > 0 && cross < 1) { ctx.save(); ctx.globalAlpha = 1 - cross; ctx.strokeStyle = G.cream; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(590, 1440, 80 + cross * 200, 14 + cross * 30, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    } else {
      const k = lt - (wipe0 + 0.33);
      P.bg(lt, { bands: DAWN, sun: [830, 760, 110], sunCol: '#FBE7C2' });
      P.sea(900, lt, { cols: PALESEA, amp: 8, gap: 70 });
      ctx.fillStyle = '#EADBB8'; ctx.fillRect(-300, 1200, W + 600, H); P.foam(1200, lt);
      const sl = (1 - eob(clamp(k / 0.5))) * -700;
      ctx.save(); ctx.translate(sl, 0);
      house(40, 1240, 300, 560, YEL, lt, 0); house(340, 1240, 250, 470, YEL2, lt, 2);
      ctx.restore();
      P.palm(860, 1240, 1.0, lt, '#3F6B55');
      const fx = lerp(880, 700, clamp(k / 1.2));
      bh(fx, 1430, 0.75, lt, { pose: 'march', flip: true });
      P.tag('FRENCH PONDICHERRY', 540, 300, lt, yFr, { bg: SHUT, size: 52, rot: -0.04 });
    }
    P.brushWipe(p, YEL, { dir: 1 });
    P.grain(); P.border();
  } });
  cue(b3 + ySl, 'whoosh', { gain: 0.6 }); cue(b3 + ySl + 0.25, 'tock', { gain: 0.4 });
  cue(b3 + wipe0 + 0.05, 'zip', { gain: 0.8 }); cue(b3 + yFr, 'pop', { gain: 0.6 }); cue(b3 + yFr + 0.05, 'sparkle', { gain: 0.4 });

  // B4 ---- ~10 YEARS: seasons race over the row of yellow houses: rain bands, sun arcs, the tide breathes; ten year pips fill
  const yTen = Wd('ten', 4) - b4;
  add({ id: 'b4-seasons', at: b4, cam: [540, 950], zoom: 0.07, note: 'wide row of pastel yellow/cream houses with blue shutters above a tidal beach; sky cycles monsoon rain <-> sun arcs fast, tide in/out; 10 pips fill; ~10 YEARS', draw: (lt, d) => {
    const rk = clamp(Math.sin(lt * TAU * 0.85) * 1.6), bands = mixB(SUNNY, RAIN, rk);
    P.bg(lt, { bands, sun: null });
    const u = (lt * 1.7) % 1; ctx.save(); ctx.globalAlpha = 1 - rk; ctx.fillStyle = G.sun; ctx.beginPath(); ctx.arc(lerp(-100, 1180, u), 700 - Math.sin(u * Math.PI) * 420, 110, 0, TAU); ctx.fill(); ctx.restore();
    const cols = [YEL, YEL2, '#EFC766', YEL2, YEL];
    const xs = [-40, 200, 420, 640, 860];
    xs.forEach((x, i) => house(x, 1120, 230, 420 + (i % 2) * 70, P.mix(cols[i], '#8A9AA4', rk * 0.35), lt * 2, i));
    ctx.fillStyle = P.mix('#EADBB8', '#B9B5A8', rk * 0.5); ctx.fillRect(-300, 1120, W + 600, H);
    const tide = 1250 + Math.sin(lt * 4.2) * 70;
    P.sea(tide, lt * 2, { cols: mixB(PALESEA, ['#8A9EA8', '#7890A0', '#647F92'], rk), amp: 12, gap: 60 }); P.foam(tide, lt * 2);
    if (rk > 0.02) { ctx.save(); ctx.globalAlpha = rk * 0.6; ctx.strokeStyle = '#E8EEF0'; ctx.lineWidth = 5;
      for (let i = 0; i < 70; i++) { const x = (rnd(i) * 1400 + lt * 700) % 1400 - 160, y = (rnd(i + 30) * 2100 + lt * 2200) % 2100 - 200; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y + 90); ctx.stroke(); }
      ctx.restore(); }
    for (let i = 0; i < 10; i++) { const on = P.pop(lt, 0.1 + i * 0.17, 0.25); const x = 225 + i * 70;
      ctx.fillStyle = 'rgba(28,26,34,0.35)'; ctx.beginPath(); ctx.arc(x, 330, 22, 0, TAU); ctx.fill();
      if (on > 0) { ctx.fillStyle = i % 2 ? SHUT : G.gold; ctx.beginPath(); ctx.arc(x, 330, 22 * on, 0, TAU); ctx.fill(); } }
    P.tag('~10 YEARS', 540, 470, lt, yTen, { bg: G.crimson, size: 76, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(b4, 'sizzle', { gain: 0.5, dur: 0.7 }); for (let i = 0; i < 10; i++) cue(b4 + 0.1 + i * 0.17, 'tock', { gain: 0.25 });
  cue(b4 + 1.2, 'sizzle', { gain: 0.4, dur: 0.6 }); cue(b4 + yTen, 'pop', { gain: 0.7 }); cue(b4 + yTen + 0.03, 'slam', { gain: 0.5 });

  // B5 ---- POOR: big teal figure trudges back left over a dry dusty road, thin pale shawl, a limp empty cloth bag
  const b6 = Wd('madras', 5) - 0.1, yPoor = Wd('poor', 5) - t5;
  add({ id: 'b5-poor', at: t5, cam: [540, 1100], zoom: 0.1, note: 'dusty dry plain at hot dusk, big teal figure walks back left with a thin pale shawl and a limp empty bag, dust blowing; POOR', draw: (lt, d) => {
    P.bg(lt, { bands: HOT, sun: [300, 640, 170], sunCol: '#F8E3B8' });
    P.hills(960, '#B9875A', 2, 40);
    ctx.save(); ctx.translate(lt * 30, 0); for (let i = 0; i < 4; i++) palmyra(80 + i * 330, 1000, 0.42, lt, '#7A5238'); ctx.restore();
    ctx.fillStyle = '#B98955'; ctx.fillRect(-300, 1000, W + 600, H);
    ctx.strokeStyle = '#9A6E42'; ctx.lineWidth = 5; for (let i = 0; i < 10; i++) { const x = rnd(i + 3) * W, y = 1060 + rnd(i + 7) * 380; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y + 10); ctx.lineTo(x + 70, y - 6); ctx.stroke(); }
    const x = lerp(860, 470, clamp(lt / d)), s = 1.4, step = Math.sin(lt * 0.8 * 8 + x * 0.01);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#5A3A22'; ctx.beginPath(); ctx.ellipse(x + 160, 1440, 260, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
    bh(x, 1440, s, lt * 0.8, { pose: 'march', flip: true, sash: '#D8CDB0' });
    // limp empty bag from the back hand
    ctx.save(); ctx.translate(x, 1440); ctx.scale(-s, s); ctx.translate(-52 + step * 20, -160);
    ctx.rotate(Math.sin(lt * 5) * 0.12); ctx.fillStyle = '#D9CCA8'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-34, 40, -26, 92); ctx.quadraticCurveTo(0, 104, 26, 92); ctx.quadraticCurveTo(30, 40, 10, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B8A780'; ctx.fillRect(-12, 50, 18, 16); ctx.restore();
    for (let i = 0; i < 7; i++) { const dx = (i * 210 - lt * 420) % 1300 + 1200; dust(dx - 200, 1380 - i * 40, 46, 0.3, i); }
    P.tag('POOR', 600, 420, lt, yPoor, { bg: G.ink, fg: G.cream, size: 110, rot: -0.05 });
    P.grain(); P.border();
  } });
  cue(t5, 'whoosh', { gain: 0.4 }); cue(t5 + yPoor, 'thud', { gain: 0.7 }); cue(t5 + yPoor + 0.02, 'pop', { gain: 0.5 });

  // B6 ---- MADRAS: bright morning, a city plane of pale arcaded buildings slides up behind a broad road; he walks in small
  const b7 = Wd('parthasarathy', 5) - 0.12, yMad = Wd('madras', 5) - b6;
  add({ id: 'b6-madras', at: b6, cam: [540, 1000], zoom: 0.08, note: 'bright city poster: pale arcaded buildings + plain tower slide up, sea strip, broad road with palms; small teal figure walks in; MADRAS', draw: (lt, d) => {
    P.bg(lt, { bands: ['#BFE0DF', '#D7E6D6', '#F4DDA6'], sun: [800, 420, 130] });
    P.sea(860, lt, { cols: [G.sea2, G.sea1], amp: 8, gap: 40 });
    const up = (1 - eob(clamp(lt / 0.55))) * 500;
    ctx.save(); ctx.translate(0, up);
    const bx = [[-40, 240, 300, '#E9D9BE'], [200, 330, 380, '#D98E6A'], [470, 260, 290, '#EFE3C6'], [700, 380, 330, '#C9775A']];
    bx.forEach(([x, w, h, c], i) => { ctx.fillStyle = c; ctx.fillRect(x, 1060 - h, w, h + 40); ctx.fillStyle = P.mix(c, G.ink, 0.35);
      for (let k = 0; k < Math.floor(w / 70); k++) { const ax = x + 30 + k * 70; ctx.beginPath(); ctx.moveTo(ax, 1060); ctx.lineTo(ax, 1060 - h * 0.35); ctx.arc(ax + 20, 1060 - h * 0.35, 20, Math.PI, 0); ctx.lineTo(ax + 40, 1060); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = G.cream; ctx.fillRect(x - 6, 1060 - h - 18, w + 12, 18); });
    ctx.fillStyle = '#E8D3B0'; ctx.fillRect(560, 540, 90, 280); ctx.beginPath(); ctx.moveTo(545, 540); ctx.lineTo(605, 470); ctx.lineTo(665, 540); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#C9B48E'; ctx.fillRect(-300, 1060, W + 600, H); ctx.fillStyle = '#B39C76'; ctx.fillRect(-300, 1180, W + 600, 20);
    P.palm(60, 1300, 1.0, lt); P.palm(980, 1320, 0.9, lt + 1, G.palm);
    const x = lerp(-60, 420, eo(clamp(lt / d)));
    bh(x, 1430, 0.85, lt, { pose: 'march', sash: '#D8CDB0' });
    P.tag('MADRAS', 540, 330, lt, yMad, { bg: G.navy, size: 96, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(b6, 'slide', { gain: 0.6 }); cue(b6 + yMad, 'pop', { gain: 0.7 }); cue(b6 + yMad + 0.03, 'tock', { gain: 0.4 });

  // B7 ---- PARTHASARATHY TEMPLE: plain plum gopuram silhouette slides up behind a stepped temple tank, lamp-glow doorway
  const b8 = Wd('fed', 5) - 0.15, yPar = Wd('parthasarathy', 5) - b7;
  add({ id: 'b7-temple', at: b7, cam: [540, 1000], zoom: 0.1, note: 'plain stepped plum gopuram silhouette slides up at dusk with lamp-glow doorway; temple tank of flat water steps with reflection; small teal figure on the tank edge; PARTHASARATHY TEMPLE', draw: (lt, d) => {
    P.bg(lt, { bands: DUSKT, sun: [540, 520, 230], sunCol: '#FBE3A1' });
    const up = (1 - eob(clamp(lt / 0.6))) * 900;
    ctx.save(); ctx.translate(0, up); gopuram(540, 1080, 0.95, lt); ctx.restore();
    palmyra(110, 1090, 0.7, lt, PLUMDK); palmyra(980, 1090, 0.62, lt + 1, PLUMDK);
    // tank: flat stepped rectangles
    const stp = ['#D3A577', '#BF915F', '#AA7C4C', '#93683D'];
    stp.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300 + i * 70, 1080 + i * 42, W + 600 - i * 140, H); });
    const wy = 1080 + 4 * 42; ctx.fillStyle = '#3E6F7A'; ctx.fillRect(-300 + 280, wy, W + 600 - 560, H);
    ctx.save(); ctx.beginPath(); ctx.rect(-20, wy, W + 40, 500); ctx.clip(); ctx.globalAlpha = 0.35; ctx.translate(Math.sin(lt * 3) * 6, wy * 2); ctx.scale(1, -1);
    gopuram(540, wy - up, 0.95, lt, '#1E2A3A'); ctx.restore();
    ctx.strokeStyle = 'rgba(234,242,228,0.5)'; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const y = wy + 40 + i * 50, o = Math.sin(lt * 2 + i) * 40; ctx.beginPath(); ctx.moveTo(240 + o, y); ctx.lineTo(420 + o, y); ctx.moveTo(620 - o, y + 20); ctx.lineTo(820 - o, y + 20); ctx.stroke(); }
    const x = lerp(160, 300, clamp(lt / d));
    bh(x, 1180, 0.5, lt, { pose: 'march' });
    P.tag('PARTHASARATHY TEMPLE', 540, 220, lt, yPar, { bg: PLUM, size: 46, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(b7, 'slide', { gain: 0.7 }); cue(b7 + 0.05, 'swell', { gain: 0.4, dur: 1.2 }); cue(b7 + yPar, 'bell', { gain: 0.5 }); cue(b7 + yPar + 0.03, 'pop', { gain: 0.5 });

  // B8 ---- fed its elephant: close side view, the teal figure holds the coconut up, the big grey elephant's trunk curls down gently
  const yFed = Wd('fed', 5) - b8;
  add({ id: 'b8-feed', at: b8, cam: [420, 1000], zoom: 0.1, note: 'close side view: teal figure holds the coconut up; huge slate elephant with plain cream/gold caparison faces left, trunk curls down gently toward it; far gopuram silhouette', draw: (lt, d) => {
    P.bg(lt, { bands: WARM, sun: [250, 560, 160] });
    ctx.save(); ctx.globalAlpha = 0.55; gopuram(260, 1200, 0.5, lt, '#8C4A4A'); ctx.restore();
    ctx.fillStyle = '#C9A26E'; ctx.fillRect(-300, 1200, W + 600, H); ctx.fillStyle = '#B58D5C'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 1260 + i * 50, W + 600, 6);
    const k = eio(clamp(lt / d));
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#5A3A22'; ctx.beginPath(); ctx.ellipse(790, 1430, 380, 30, 0, 0, TAU); ctx.fill(); ctx.restore();
    elephant(800 + (1 - eo(clamp(lt / 0.5))) * 60, 1430, 1.02, { lt, flip: true, head: 0.05 + 0.05 * k, ta: lerp(1.35, 0.95, k), tc: lerp(-0.02, -0.11, k), ear: 0.05 + 0.05 * Math.sin(lt * 3) });
    const fx = 170, s = 1.1, hy = 1440 - 380 * s - Math.sin(lt * 3) * 6;
    bh(fx, 1440, s, lt, { pose: 'raise' });
    coconut(fx + 70 * s + 6, hy - 22, 42, Math.sin(lt * 2) * 0.2);
    P.grain(); P.border();
  } });
  cue(b8, 'whoosh', { gain: 0.35 }); cue(b8 + yFed, 'tock', { gain: 0.6 }); cue(b8 + yFed + 0.4, 'swell', { gain: 0.4, dur: 0.8 });

  // B9 ---- 1921: elephant silhouette against a huge sun disc, small figure offers the coconut, 1921 slams
  const b10 = Wd('elephant', 6) - 0.55, y21 = Wd('1921', 6) - t6;
  add({ id: 'b9-1921', at: t6, cam: [540, 1000], zoom: 0.08, note: 'elephant broadside against a huge sun disc, small teal figure with coconut raised; 1921 title slams', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, y21, 14, 0.35);
    shake(() => {
      P.bg(lt, { bands: ['#F1BE78', '#E89A5C', '#D9653F'], sun: [500, 900, 360], sunCol: G.sun });
      ctx.fillStyle = PLUM; ctx.fillRect(-300, 1300, W + 600, H);
      elephant(430, 1330, 0.88, { lt: lt * 1.3, head: Math.sin(lt * 2) * 0.04, tail: Math.sin(lt * 5) * 0.4, ear: 0.1 + 0.1 * Math.sin(lt * 4) });
      const fx = 900, s = 0.7; bh(fx, 1330, s, lt, { pose: 'raise', flip: true });
      coconut(fx - 70 * s - 4, 1330 - 380 * s - 16, 28, lt);
      const k = P.pop(lt, y21, 0.3);
      if (k > 0) P.title('1921', 540, 380, 280, G.cream, { shadow: G.crimsonDk, sc: lerp(1.5, 1, k) * (1 + lt * 0.03), a: clamp(k * 2) });
      P.grain(); P.border();
    }, sx, sy);
  } });
  cue(t6 + y21, 'slam', { gain: 0.85 }); cue(t6 + y21 + 0.05, 'rumble', { gain: 0.5, dur: 1.0 });

  // B10 ---- the head swings, ears flare, trunk sweeps across the frame, sky turns blood-orange (no figure in frame)
  const b11 = Wd('struck', 6) - 0.03, yEl = Wd('elephant', 6) - b10;
  add({ id: 'b10-swing', at: b10, cam: [540, 900], zoom: 0.12, note: 'close on the elephant head facing left: sky shifts to blood-orange, ears flare, head tosses, trunk sweeps across frame with motion streaks', draw: (lt, d) => {
    const k = P.inn(lt, yEl - 0.1, 0.35), sw = eio(clamp((lt - yEl) / 0.32));
    const [sx, sy] = P.shk(lt, yEl, 10, 0.6);
    shake(() => {
      P.bg(lt, { bands: mixB(WARM, BLOOD, k), sun: [300, 520, 170], sunCol: P.mix(G.sun, '#F3B08A', k) });
      ctx.fillStyle = P.mix('#C9A26E', '#6E2A2A', k); ctx.fillRect(-300, 1500, W + 600, H);
      elephant(1260, 1920, 1.85, { lt, flip: true, head: 0.06 + 0.28 * k - 0.1 * sw, ear: 0.1 + 0.9 * k, ta: lerp(1.45, -0.55, sw), tc: lerp(-0.02, 0.06, sw) });
      if (sw > 0.05 && sw < 0.98) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - sw); ctx.strokeStyle = G.cream; ctx.lineWidth = 12; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(560, 1040, 380 + i * 50, Math.PI * 0.55 + sw * 0.6, Math.PI * 0.95 + sw * 0.6); ctx.stroke(); } ctx.restore(); }
      P.grain(); P.border();
    }, sx, sy);
  } });
  cue(b10 + yEl - 0.05, 'swell', { gain: 0.8, dur: 0.9 }); cue(b10 + yEl, 'rumble', { gain: 0.7, dur: 0.9 }); cue(b10 + yEl + 0.05, 'whoosh', { gain: 0.8 });

  // B11 ---- STRUCK DOWN: crimson burst + flash + shake; ground level: the coconut drops and rolls, the cream turban falls (no body)
  const yDown = Wd('down', 6) - b11;
  add({ id: 'b11-struck', at: b11, cam: [540, 1150], zoom: 0.08, note: 'blood-orange sky, crimson burst + flash; ground level: huge grey legs in background, coconut drops/bounces/rolls, cream turban tumbles down onto the dust; STRUCK DOWN (no figure shown)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, 0.02, 30, 0.6);
    shake(() => {
      P.bg(lt, { bands: BLOOD, sun: [780, 420, 150], sunCol: '#F3B08A' });
      ctx.fillStyle = '#7A3A30'; ctx.fillRect(-300, 1230, W + 600, H);
      ctx.fillStyle = ELED; for (const [lx, w] of [[30, 150], [250, 140]]) { ctx.beginPath(); ctx.roundRect(lx, 120, w, 1130, [0, 0, 40, 40]); ctx.fill(); }
      ctx.fillStyle = ELE; ctx.beginPath(); ctx.ellipse(160, 120, 360, 200, 0, 0, TAU); ctx.fill();
      // trunk shadow sweeping across
      const tsw = clamp(lt / 0.35); if (tsw < 1) { ctx.save(); ctx.globalAlpha = 0.45 * (1 - tsw); ctx.fillStyle = '#2A0E14'; ctx.beginPath(); ctx.ellipse(lerp(-100, 1200, tsw), 1330, 260, 40, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      // coconut
      const tc = 0.35; let cx, cy, cr;
      if (lt < tc) { const u = lt / tc; cx = lerp(560, 600, u); cy = lerp(250, 1290, u * u); cr = lt * 14; }
      else { const v = lt - tc; cx = 600 + v * 360 * Math.exp(-v * 0.6); cy = 1290 - Math.abs(Math.sin(v * 9)) * 160 * Math.exp(-v * 4); cr = 4.9 + v * 9; }
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#2A0E14'; ctx.beginPath(); ctx.ellipse(cx, 1330, 50, 10, 0, 0, TAU); ctx.fill(); ctx.restore();
      coconut(cx, cy, 60, cr);
      // turban
      const tt = 0.62; let ux, uy, ur;
      if (lt < tt) { const u = lt / tt; ux = lerp(380, 400, u); uy = lerp(120, 1300, u * u); ur = u * 3.2; }
      else { const v = lt - tt; ux = 400 - v * 60 * Math.exp(-v * 2); uy = 1300 - Math.abs(Math.sin(v * 7)) * 50 * Math.exp(-v * 5); ur = 3.2 + Math.sin(v * 6) * 0.1 * Math.exp(-v * 3); }
      turban(ux, uy, 1.7, ur);
      if (lt > tc) dust(600, 1330, 60, 0.6 * (1 - clamp((lt - tc) / 0.5)), 3);
      if (lt > tt) dust(400, 1330, 70, 0.6 * (1 - clamp((lt - tt) / 0.5)), 7);
      P.burst(560, 760, lt, 0, { col: G.crimson, r: 620, n: 16 }); P.burst(560, 760, lt, 0.06, { col: G.orange, r: 380, n: 12 });
      P.flash(0.7 * (1 - clamp(lt / 0.2)), G.cream);
      P.tag('STRUCK DOWN', 560, 430, lt, yDown, { bg: G.ink, fg: G.cream, size: 84, rot: -0.05 });
      P.grain(); P.border();
    }, sx, sy);
  } });
  cue(b11, 'slam', { gain: 1 }); cue(b11 + 0.02, 'thud', { gain: 0.9 }); cue(b11 + 0.35, 'tock', { gain: 0.6 }); cue(b11 + 0.62, 'thud', { gain: 0.5 });
  cue(b11 + yDown, 'pop', { gain: 0.5 });

  // B12 ---- A FRIEND: dark elephant silhouette + its long shadow; the ochre friend runs in through dust, rises carrying him
  const b13 = Wd('alive', 7) - 0.1, yFriend = Wd('friend', 7) - t7, yDrag = Wd('dragged', 7) - t7;
  add({ id: 'b12-friend', at: t7, cam: [540, 1100], zoom: 0.1, note: 'dusk: backlit dark elephant silhouette left + long shadow; ochre friend runs in from right into a dust cloud and rises with the teal figure over his shoulder, heading right; A FRIEND', draw: (lt, d) => {
    P.bg(lt, { bands: ['#8C3F4A', '#C2563B', '#E08A4A'], sun: [880, 820, 120], sunCol: '#F6C08A' });
    ctx.fillStyle = '#5E2E2E'; ctx.fillRect(-300, 1200, W + 600, H);
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#2A1420'; ctx.beginPath(); ctx.moveTo(-300, 1230); ctx.lineTo(300, 1230); ctx.lineTo(560 + lt * 20, 1560); ctx.lineTo(-300, 1560); ctx.closePath(); ctx.fill(); ctx.restore();
    elephant(90, 1240, 0.95, { lt, col: '#3A3140', dk: '#2A2330', earCol: '#33293A', ear: 0.3 + 0.1 * Math.sin(lt * 4), ta: 1.3 + Math.sin(lt * 2) * 0.15 });
    const up = lt > yDrag + 0.12;
    if (!up) { const x = lerp(1250, 560, eo(clamp(lt / (yDrag + 0.05)))); P.person(x, 1440, 1.05, { col: OCHRE, pose: 'march', t: lt * 1.6, flip: true }); }
    else { const x = 560 + (lt - yDrag - 0.12) * 330; carry(x, 1440, 1.05, lt); }
    if (lt > yDrag - 0.1) { const a = 0.85 * (1 - clamp((lt - yDrag) / 0.6)); for (let i = 0; i < 5; i++) dust(470 + i * 50, 1440 - i * 20, 90, a, i * 3); }
    P.tag('A FRIEND', 560, 400, lt, yFriend, { bg: OCHRE, fg: G.ink, size: 86, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(t7, 'whoosh', { gain: 0.6 }); cue(t7 + yFriend, 'pop', { gain: 0.6 }); cue(t7 + yDrag, 'thud', { gain: 0.5 }); cue(t7 + yDrag + 0.05, 'zip', { gain: 0.4 });

  // B13 ---- ALIVE: wide lane at dusk, the friend carries him toward a lamplit doorway; heartbeat rings pulse
  const yAl = Wd('alive', 7) - b13;
  add({ id: 'b13-alive', at: b13, cam: [620, 1100], zoom: 0.1, note: 'wide dusk lane: friend carries the teal figure toward a glowing doorway, elephant shadow shrinking behind; cream heartbeat rings; ALIVE', draw: (lt, d) => {
    P.bg(lt, { bands: ['#4A2A44', '#7A3A4A', '#C2643E'], sun: null });
    ctx.fillStyle = '#2E1C30'; ctx.fillRect(-300, 640, W + 600, 620);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#26162A'; ctx.fillRect(-60 + i * 270, 560 + (i % 2) * 60, 230, 700); }
    const fl = 0.85 + 0.15 * Math.sin(lt * 12) * Math.sin(lt * 7);
    ctx.fillStyle = P.mix(LAMP, '#FF9B3D', 0.3 * (1 - fl)); ctx.beginPath(); ctx.moveTo(820, 1260); ctx.lineTo(820, 1000); ctx.arc(880, 1000, 60, Math.PI, 0); ctx.lineTo(940, 1260); ctx.closePath(); ctx.fill();
    glow(880, 1120, 360, 0.5 * fl);
    ctx.fillStyle = '#4A2E36'; ctx.fillRect(-300, 1260, W + 600, H);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#1C0E18'; ctx.beginPath(); ctx.ellipse(-120, 1350, 420 - lt * 120, 70, 0, 0, TAU); ctx.fill(); ctx.restore();
    const x = lerp(380, 560, clamp(lt / d)); carry(x, 1420, 0.85, lt);
    for (const t0 of [yAl, yAl + 0.5]) { const k = clamp((lt - t0) / 0.6); if (lt > t0 && k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = G.cream; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x - 60, 1180, 80 + k * 240, 0, TAU); ctx.stroke(); ctx.restore(); } }
    P.tag('ALIVE', 560, 420, lt, yAl, { bg: TEAL, fg: G.cream, size: 120, rot: -0.04 });
    P.grain(); P.border();
  } });
  cue(b13 + yAl, 'heartbeat', { gain: 0.9 }); cue(b13 + yAl + 0.02, 'pop', { gain: 0.4 });
}
