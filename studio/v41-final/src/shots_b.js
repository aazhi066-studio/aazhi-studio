// Part B: lines 3-5 (L(3) .. L(6)): a dry dawn village, a small faceless boy walks down the dirt road (VILLAGE BOY,
// MARUTHANAYAGAM); the road becomes a parade ground, the boy grows into Yusuf Khan (white tunic, green sash, white turban)
// as the camera rises and rows of scarlet Company sepoys slide in behind him (YUSUF KHAN, COMMANDER); Madurai's laterite
// walls from across the Vaigai at noon (1759); his figure rises onto a bastion, the city glows (RULED MADURAI); top view of
// an irrigation tank with stepped stone banks filling with teal water, fields turning green (TANKS); he turns away from a
// scarlet + a mustard officer, a plain white pennant drops (1763, BROKE AWAY); top view: a rope-like ring of tiny scarlet and
// mustard soldiers forms around the square city and tightens (SIEGE), sun and moon race over, the fields brown (MONTHS).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const TUNIC = '#F2EBDD', SASH = '#2F5D3A', TURBAN = '#FAF6EC', RED = '#C23A2E', MUST = '#C9A23A';
const WALL = '#A9472C', WALLDK = '#83351F', TEAL = '#3E8C96', BANK = '#CDB58A', BANKDK = '#B39C70';
const ROPE = '#C7A26A', ROPEDK = '#8C6B3E', SKIN = '#5E3D2A', BOY = '#E3CFA6';
const ROOF = '#D9A54A', ROOFDK = '#B4822F', SANDBED = '#EAD7AE', SANDDK = '#D8C192';
const DRY = '#C8985E', DRYDK = '#B5834C', PARADE = '#E2C690', GREEN1 = '#6F9A45', GREEN2 = '#86AE52', BROWN1 = '#A8794A', BROWN2 = '#93653B';
const DAWN = ['#F8E6B8', '#F5CF9A', '#F0B07E', '#E8956C'];
const HOT = ['#F8D9A0', '#F3BE76', '#ECA05A', '#E3864A'];
const DUSTY = ['#F2B66C', '#E58E4E', '#D46A3C', '#BE5235'];

// ---------- local shapes ----------
// faceless figure: kit person() with a dark plain head and our own hats (no features, ever)
function fig(x, y, s, o = {}) {
  P.person(x, y, s, { ...o, hat: 'none' });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = o.skin || SKIN; ctx.beginPath(); ctx.arc(0, -318, 37, 0, TAU); ctx.fill();
  const hat = o.hat || 'none';
  if (hat === 'turban') { ctx.fillStyle = TURBAN; ctx.beginPath(); ctx.ellipse(0, -344, 46, 25, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -352, 34, Math.PI, 0); ctx.fill(); }
  if (hat === 'tricorn') { ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(-62, -334); ctx.lineTo(0, -384); ctx.lineTo(62, -334); ctx.lineTo(0, -348); ctx.closePath(); ctx.fill(); }
  if (hat === 'cap') { ctx.fillStyle = '#5A4A2A'; ctx.beginPath(); ctx.arc(0, -340, 36, Math.PI, 0); ctx.fill(); ctx.fillRect(-38, -344, 76, 12); }
  ctx.restore();
}
function shadowEll(x, y, rx, a = 0.22, dx = 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#2A1A10'; ctx.beginPath(); ctx.ellipse(x + dx, y, rx, rx * 0.22, 0, 0, TAU); ctx.fill(); ctx.restore(); }
// small mud hut with a thatch roof (y = ground)
function hut(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#C9A27A'; ctx.fillRect(-90, -110, 180, 110);
  ctx.fillStyle = '#B48C62'; ctx.fillRect(-90, -110, 40, 110);
  ctx.fillStyle = '#8C6A3E'; ctx.beginPath(); ctx.moveTo(-120, -100); ctx.lineTo(0, -200); ctx.lineTo(120, -100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6E5230'; ctx.beginPath(); ctx.moveTo(-120, -100); ctx.lineTo(0, -200); ctx.lineTo(-40, -100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3A2A1C'; ctx.fillRect(10, -70, 40, 70);
  ctx.restore();
}
// plain stepped tapering tower silhouette (far away, no detail)
function tower(x, y, h, col) {
  ctx.fillStyle = col; const n = 6, w0 = h * 0.42, w1 = h * 0.16;
  for (let i = 0; i < n; i++) {
    const yb = y - (i / n) * h, yt = y - ((i + 1) / n) * h, wb = lerp(w0, w1, i / n), wt = lerp(w0, w1, (i + 1) / n) * 0.94;
    ctx.beginPath(); ctx.moveTo(x - wb / 2, yb); ctx.lineTo(x - wt / 2, yt + 4); ctx.lineTo(x + wt / 2, yt + 4); ctx.lineTo(x + wb / 2, yb); ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(x - w1 * 0.5, y - h - 14, w1, 16);
}
// Madurai from the front: laterite wall with square bastions, flat ochre roofs above it, far plain towers (local ground y = 0)
function cityFront(cx, gy, s, lt, o = {}) {
  ctx.save(); ctx.translate(cx, gy); ctx.scale(s, s);
  const far = o.far || '#D69A68';
  tower(-330, -170, 420, far); tower(140, -170, 500, far); tower(420, -170, 360, far);
  for (let i = 0; i < 16; i++) {
    const x = -470 + i * 60, h = 50 + rnd(i + 3) * 90, w = 50 + rnd(i + 7) * 30;
    ctx.fillStyle = i % 3 ? ROOF : '#E2B862'; ctx.fillRect(x, -240 - h, w, h + 10);
    ctx.fillStyle = ROOFDK; ctx.fillRect(x, -240 - h, w * 0.25, h + 10);
  }
  ctx.fillStyle = WALL; ctx.fillRect(-480, -240, 960, 240);
  ctx.fillStyle = WALLDK; ctx.fillRect(-480, -240, 960, 18);
  for (const bx of [-480, -200, 200, 480]) {
    ctx.fillStyle = WALL; ctx.fillRect(bx - 65, -330, 130, 330);
    ctx.fillStyle = WALLDK; ctx.fillRect(bx - 65, -330, 34, 330); ctx.fillRect(bx - 65, -330, 130, 16);
  }
  ctx.fillStyle = '#3A1E16'; ctx.fillRect(-55, -150, 110, 150); ctx.beginPath(); ctx.arc(0, -150, 55, Math.PI, 0); ctx.fill();
  if (o.glow > 0) {
    ctx.globalAlpha = 0.3 * o.glow; ctx.fillStyle = '#FFD37A';
    for (let i = 0; i < 16; i++) { const x = -470 + i * 60, h = 50 + rnd(i + 3) * 90, w = 50 + rnd(i + 7) * 30; ctx.fillRect(x, -240 - h, w, h + 10); }
    ctx.fillRect(-480, -240, 960, 240); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// Madurai from above: square laterite wall, square bastions, a grid of flat ochre roofs, palm tops
function cityTop(cx, cy, hs, lt, o = {}) {
  ctx.save(); ctx.translate(cx, cy);
  const t = 30;
  ctx.fillStyle = '#5C2A1A'; ctx.fillRect(-hs + 10, -hs + 14, hs * 2, hs * 2);
  ctx.fillStyle = WALL; ctx.fillRect(-hs, -hs, hs * 2, hs * 2);
  ctx.fillStyle = '#D8BC8C'; ctx.fillRect(-hs + t, -hs + t, (hs - t) * 2, (hs - t) * 2);
  const n = 6, cell = ((hs - t) * 2 - 20) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if ((i === 2 || i === 3) && (j === 2 || j === 3)) continue;
    const x = -hs + t + 10 + i * cell, y = -hs + t + 10 + j * cell, k = rnd(i * 7 + j * 13);
    ctx.fillStyle = k > 0.6 ? '#E2B862' : ROOF; ctx.fillRect(x + 6, y + 6, cell - 14, cell - 14);
    ctx.fillStyle = ROOFDK; ctx.fillRect(x + 6, y + cell - 14, cell - 14, 6);
  }
  ctx.fillStyle = '#C9A877'; ctx.fillRect(-cell, -cell, cell * 2, cell * 2);
  for (let k = 0; k < 7; k++) {
    const x = (rnd(k + 40) - 0.5) * (hs - 60) * 1.8, y = (rnd(k + 50) - 0.5) * (hs - 60) * 1.8, sw = Math.sin(lt * 1.4 + k) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.fillStyle = G.palm;
    for (let f = 0; f < 6; f++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.ellipse(12, 0, 16, 5, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  for (const bx of [-hs, 0, hs]) for (const by of [-hs, 0, hs]) {
    if (bx === 0 && by === 0) continue;
    ctx.fillStyle = WALLDK; ctx.fillRect(bx - 30 + 6, by - 30 + 8, 60, 60);
    ctx.fillStyle = WALL; ctx.fillRect(bx - 30, by - 30, 60, 60);
    ctx.fillStyle = '#C05A3A'; ctx.fillRect(bx - 18, by - 18, 36, 36);
  }
  if (o.dim > 0) { ctx.fillStyle = `rgba(40,20,20,${0.25 * o.dim})`; ctx.fillRect(-hs, -hs, hs * 2, hs * 2); }
  ctx.restore();
}
// plain white pennant (no emblem) on a pole; drop 0..1 detaches and lets the cloth fall to ground gy
function pennant(x, y, h, lt, drop = 0, gy = y) {
  ctx.fillStyle = G.ink; ctx.fillRect(x - 4, y - h, 8, h);
  const fy = y - h + 6 + (gy - (y - h + 6) - 10) * drop * drop, rot = drop * 1.2;
  ctx.save(); ctx.translate(x + 4, fy); ctx.rotate(rot); ctx.fillStyle = '#F7F3EA';
  const fl = Math.sin(lt * 5) * 10 * (1 - drop);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(60, fl, 120, 26 + fl * 0.5); ctx.quadraticCurveTo(60, 40 - fl * 0.4, 0, 56); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// thick hemp rope following a circle (the episode motif)
function ropeRing(cx, cy, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = ROPE; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = ROPEDK; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const n = Math.round(r * TAU / 22);
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
    const x0 = cx + ca * (r - 13), y0 = cy + sa * (r - 13), x1 = cx + Math.cos(ang + 0.04) * (r + 13), y1 = cy + Math.sin(ang + 0.04) * (r + 13);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  ctx.restore();
}
function dust(lt, n, y0, y1, col = 'rgba(250,236,205,0.55)') {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const x = ((rnd(i) * W + lt * (14 + rnd(i + 3) * 20)) % (W + 40)) - 20, y = lerp(y0, y1, rnd(i + 11)) + Math.sin(lt * 0.8 + i) * 10; ctx.fillRect(x, y, 5, 5); }
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('became', 3) - 0.1, b4 = Wd('ruled', 4) - 0.15, b5 = Wd('repaired', 4) - 0.15, b7 = Wd('armies', 5) - 0.15;

  // ---- s1: dry dawn village, coconut palms, dirt road; a small faceless boy walks toward us ----
  const yMar = Wd('maruthanayagam', 3) - t3;
  cue(t3 + 0.05, 'slide', { gain: 0.4 });
  add({ id: 'b1-village', at: t3, cam: [540, 1050], zoom: 0.04, note: 'dawn village: low sun on the horizon, dry ochre ground, mud huts with thatch, coconut palms, a dirt road narrowing to the horizon; a small faceless boy walks down the road toward camera, long dawn shadow, dust drifting; VILLAGE BOY tag, MARUTHANAYAGAM title', draw: (lt, d) => {
    const px = -lt * 8;
    P.bg(lt, { bands: DAWN, sun: [330, 960, 120], sunCol: '#FFEBC0', horizon: 1000 });
    P.hills(1000, '#D4A57A', 2, 34);
    ctx.fillStyle = DRY; ctx.fillRect(-300, 1000, W + 600, H);
    ctx.fillStyle = DRYDK; for (let i = 0; i < 16; i++) ctx.fillRect(rnd(i + 2) * W, 1060 + rnd(i + 8) * 500, 50 + rnd(i) * 70, 6);
    ctx.fillStyle = '#DDB884'; ctx.beginPath(); ctx.moveTo(515, 1000); ctx.lineTo(565, 1000); ctx.lineTo(1000, 1950); ctx.lineTo(80, 1950); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#C9A06A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(530, 1000); ctx.lineTo(380, 1950); ctx.moveTo(550, 1000); ctx.lineTo(700, 1950); ctx.stroke();
    ctx.save(); ctx.translate(px * 0.3, 0);
    hut(250, 1012, 0.42); hut(370, 1004, 0.33); hut(760, 1006, 0.38); hut(880, 1016, 0.48);
    P.palm(160, 1020, 0.5, lt, G.palm); P.palm(450, 1004, 0.32, lt, G.palm); P.palm(930, 1030, 0.55, lt, G.palm);
    ctx.restore();
    // the boy
    const p = clamp(lt / d), by = lerp(1050, 1235, p), bs = lerp(0.17, 0.34, p), bx = 540 + Math.sin(lt * 0.7) * 6;
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#4A2E1A'; ctx.beginPath(); ctx.moveTo(bx - 14 * bs * 3, by); ctx.lineTo(bx + 520 * bs, by + 30 * bs); ctx.lineTo(bx + 520 * bs, by + 60 * bs); ctx.lineTo(bx + 14 * bs * 3, by + 6); ctx.closePath(); ctx.fill(); ctx.restore();
    fig(bx, by, bs, { col: BOY, pose: 'march', t: lt });
    ctx.save(); ctx.translate(px * 1.3, 0);
    P.palm(-60, 1720, 1.25, lt, G.palmDk);
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); P.palm(-80, 1760, 1.1, lt, G.palmDk); ctx.restore();
    ctx.restore();
    dust(lt, 26, 900, 1400);
    P.tag('VILLAGE BOY', 540, 560, lt, 0.25, { bg: G.lateriteDk, size: 56 });
    const k = P.pop(lt, yMar, 0.45);
    if (k > 0) P.title('MARUTHANAYAGAM', 540, 330, 80, G.cream, { shadow: G.lateriteDk, track: 1, sc: k, a: P.inn(lt, yMar, 0.2) });
    P.grain(); P.border();
  } });

  // ---- s2: the road becomes a parade ground; the boy grows into Yusuf Khan as the camera rises; sepoy rows slide in ----
  const yYu = Wd('yusuf', 3) - b2, yCo = Wd('commander', 3) - b2;
  cue(b2 + 0.05, 'swell', { gain: 0.6, dur: 1.6 });
  add({ id: 'b2-commander', at: b2, cam: [540, 1100], zoom: 0.05, note: 'the dirt road turns into a pale parade ground as the camera rises (horizon sinks up the frame, huts slide out); the small boy grows into Yusuf Khan, faceless, white tunic, deep green sash, plain white turban; three rows of scarlet Company sepoys with tricorns and muskets slide in behind him, plain white pennants on the row ends; YUSUF KHAN title, COMMANDER tag', draw: (lt, d) => {
    const rise = eio(clamp(lt / d)), hz = lerp(1000, 880, rise), k = eio(seg(lt, 0.12, 1.3));
    P.bg(lt, { bands: [P.mix(DAWN[0], HOT[0], k), P.mix(DAWN[1], HOT[1], k), P.mix(DAWN[2], HOT[2], k), P.mix(DAWN[3], HOT[3], k)], sun: [lerp(330, 800, k), hz - lerp(40, 380, k), 120], sunCol: '#FFEBC0', horizon: hz });
    P.hills(hz, '#D4A57A', 2, 34);
    ctx.fillStyle = P.mix(DRY, PARADE, k); ctx.fillRect(-300, hz, W + 600, H);
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#DDB884'; ctx.beginPath(); ctx.moveTo(515, hz); ctx.lineTo(565, hz); ctx.lineTo(1000, 1950); ctx.lineTo(80, 1950); ctx.closePath(); ctx.fill(); ctx.restore();
    // parade lines drawn on the ground
    ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#F2DFB4'; for (let r = 0; r < 5; r++) ctx.fillRect(-300, hz + 30 + r * r * 34 + r * 30, W + 600, 6 + r * 2); ctx.restore();
    const out = eio(seg(lt, 0, 0.9));
    ctx.save(); ctx.globalAlpha = 1 - out; hut(250 - out * 500, hz + 12, 0.42); hut(880 + out * 500, hz + 16, 0.48); P.palm(160 - out * 500, hz + 20, 0.5, lt, G.palm); P.palm(930 + out * 500, hz + 30, 0.55, lt, G.palm); ctx.restore();
    // sepoy rows (back to front), sliding in from alternating sides
    for (let r = 0; r < 3; r++) {
      const s = 0.2 + r * 0.06, y = hz + 50 + r * 70, gap = 300 * s * 0.8, n = 9 - r, dir = r % 2 ? 1 : -1;
      const off = (1 - P.pop(lt, yYu - 0.35 + r * 0.14, 0.6)) * 1300 * dir;
      const x0 = 540 - ((n - 1) * gap) / 2 + off;
      for (let i = 0; i < n; i++) fig(x0 + i * gap, y, s, { col: RED, hat: 'tricorn', gun: true, pose: 'stand', t: lt + i * 0.1 });
      if (r === 2) { pennant(x0 - gap * 0.9, y, 520 * s, lt + r); pennant(x0 + n * gap - gap * 0.1, y, 520 * s, lt + r + 1); }
    }
    // the boy -> Yusuf Khan
    const ys = lerp(0.34, 1.1, k), yy = lerp(1235, 1430, k);
    shadowEll(540, yy, 80 * ys, 0.25, 30 * ys);
    fig(540, yy, ys, { col: P.mix(BOY, TUNIC, k), sash: k > 0.35 ? SASH : null, hat: k > 0.55 ? 'turban' : 'none', pose: k < 0.5 ? 'march' : 'stand', t: lt });
    if (k > 0.35 && k < 0.9) { ctx.save(); ctx.globalAlpha = 0.4 * Math.sin(seg(k, 0.35, 0.9) * Math.PI); ctx.fillStyle = '#FFF3D0'; ctx.beginPath(); ctx.arc(540, yy - 200 * ys, 260 * ys, 0, TAU); ctx.fill(); ctx.restore(); }
    dust(lt, 18, 900, 1400);
    const tk = P.pop(lt, yYu, 0.45);
    if (tk > 0) P.title('YUSUF KHAN', 540, 310, 118, G.cream, { shadow: SASH, track: 4, sc: tk, a: P.inn(lt, yYu, 0.2) });
    P.tag('COMMANDER', 540, 510, lt, yCo, { bg: RED, size: 60 });
    P.grain(); P.border();
  } });

  // ---- s3: Madurai's square laterite walls from across the Vaigai at noon; 1759 ----
  const y59 = Wd('1759', 4) - t4;
  cue(t4 + y59, 'tock', { gain: 0.5 });
  add({ id: 'b3-1759', at: t4, cam: [540, 1000], zoom: 0.04, note: 'noon, hot dusty orange sky with high pale sun; Madurai from the front across the pale Vaigai sand bed with a teal channel: laterite-red wall with square bastions and a dark gate, flat ochre roofs above, far plain stepped tower silhouettes, palms; slow slide; big 1759 title', draw: (lt, d) => {
    const px = -lt * 12;
    P.bg(lt, { bands: HOT, sun: [820, 300, 110], sunCol: '#FFF4D6', horizon: 1150 });
    P.hills(1150, '#D9A070', 4, 30);
    cityFront(540 + px * 0.5, 1150, 0.95, lt, { far: '#DC9C66' });
    ctx.fillStyle = SANDBED; ctx.fillRect(-300, 1150, W + 600, H);
    ctx.fillStyle = SANDDK; for (let i = 0; i < 12; i++) ctx.fillRect(rnd(i + 4) * W + px, 1190 + rnd(i + 9) * 300, 70, 6);
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, 1330 + Math.sin(x * 0.006 + 1 + lt * 0.3) * 26); for (let x = W + 300; x >= -300; x -= 20) ctx.lineTo(x, 1362 + Math.sin(x * 0.006 + 1.3 + lt * 0.3) * 26); ctx.closePath(); ctx.fillStyle = TEAL; ctx.fill();
    ctx.fillStyle = 'rgba(234,242,228,0.8)'; for (let j = 0; j < 6; j++) { const x = ((j * 200 + lt * 40) % (W + 200)) - 100; ctx.fillRect(x, 1340 + Math.sin(x * 0.006 + 1.1) * 26, 40, 4); }
    ctx.save(); ctx.translate(px * 1.2, 0); P.palm(-30, 1200, 0.8, lt, G.palmDk); P.palm(70, 1180, 0.6, lt, G.palm); ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); P.palm(-60, 1200, 0.75, lt, G.palmDk); ctx.restore(); ctx.restore();
    dust(lt, 20, 700, 1300);
    const k = P.pop(lt, y59, 0.5);
    if (k > 0) P.title('1759', 540, 520, 250, G.cream, { shadow: WALLDK, track: 12, sc: k, a: P.inn(lt, y59, 0.2) });
    P.grain(); P.border();
  } });

  // ---- s4: closer on a bastion: Yusuf Khan's figure rises onto it, the city glows warm ----
  cue(b4 + 0.2, 'bell', { gain: 0.4 });
  add({ id: 'b4-ruled', at: b4, cam: [540, 900], zoom: 0.04, note: 'closer on the laterite wall: a square bastion in the centre; the faceless white-tunic, green-sash, turbaned figure rises onto its top and stands; warm light spreads over the flat ochre roofs and the wall; RULED MADURAI tag', draw: (lt, d) => {
    const s = 1.6, cx = 540 - 200 * s + lt * 10, gy = 1360, glow = eo(seg(lt, 0.3, 1.5));
    P.bg(lt, { bands: HOT, sun: [300, 360, 130], sunCol: '#FFF4D6', horizon: 1300 });
    const g = ctx.createRadialGradient(540, 700, 40, 540, 700, 700); g.addColorStop(0, `rgba(255,226,150,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
    cityFront(cx, gy, s, lt, { far: '#DC9C66', glow });
    ctx.fillStyle = SANDBED; ctx.fillRect(-300, gy, W + 600, H);
    const bx = cx + 200 * s, top = gy - 330 * s, rk = P.pop(lt, 0.15, 0.6);
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, top + 300 + 2); ctx.clip();
    shadowEll(bx, top, 60, 0.25);
    fig(bx, top + (1 - rk) * 300, 0.78, { col: TUNIC, sash: SASH, hat: 'turban', pose: 'stand', t: lt });
    ctx.restore();
    dust(lt, 18, 600, 1300, 'rgba(255,240,200,0.6)');
    P.tag('RULED MADURAI', 540, 300, lt, 0.35, { bg: SASH, size: 66 });
    P.grain(); P.border();
  } });

  // ---- s5: top view: an irrigation tank with stepped stone banks fills with teal water, fields turn green ----
  const yTk = Wd('tanks', 4) - b5;
  cue(b5 + yTk, 'bubbles', { gain: 0.5 });
  add({ id: 'b5-tank', at: b5, cam: [540, 820], zoom: 0.04, note: 'top view: a big rectangular tank with four stepped stone banks; teal water floods the cracked bed from an inlet on the left and rises up two steps, ripples spreading; small channels draw out to the field plots, which turn from dry brown to green outward; slow drift; TANKS tag', draw: (lt, d) => {
    const cx = 540, cy = 820, hw = 380, hh = 300, st = 26, f1 = eio(seg(lt, 0.1, 1.2)), f2 = eio(seg(lt, 0.9, d)), fk = eo(seg(lt, 0.5, d));
    P.bg(lt, { bands: ['#C9A06A', '#C49A64'], sun: null });
    ctx.save(); ctx.translate(Math.sin(lt * 0.4) * 10, -lt * 6);
    // field plots, greening outward from the tank
    const cs = 120;
    for (let i = -1; i < 11; i++) for (let j = -1; j < 17; j++) {
      const x = i * cs, y = j * cs, mx = x + cs / 2, my = y + cs / 2;
      if (Math.abs(mx - cx) < hw + 40 && Math.abs(my - cy) < hh + 40) continue;
      const dd = Math.hypot((mx - cx) / hw, (my - cy) / hh) - 1, on = clamp((fk * 2.6 - dd) * 3);
      const alt = (i + j) % 2;
      ctx.fillStyle = P.mix(alt ? BROWN1 : BROWN2, alt ? GREEN1 : GREEN2, on); ctx.fillRect(x + 5, y + 5, cs - 10, cs - 10);
      if (on > 0.5) { ctx.fillStyle = 'rgba(40,70,30,0.25)'; for (let r = 0; r < 4; r++) ctx.fillRect(x + 14, y + 18 + r * 24, cs - 28, 4); }
    }
    // channels to the fields
    ctx.strokeStyle = TEAL; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[cx - hw, cy + 120, 0, cy + 120], [cx + hw, cy - 120, W, cy - 120], [cx - 120, cy + hh, cx - 120, H], [cx + 160, cy - hh, cx + 160, 0]]) {
      const p = seg(lt, 0.8, 1.9); if (p <= 0) continue; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); ctx.stroke();
    }
    // stepped stone banks
    for (let s = 0; s < 4; s++) { ctx.fillStyle = s % 2 ? BANKDK : BANK; ctx.fillRect(cx - hw + s * st, cy - hh + s * st, (hw - s * st) * 2, (hh - s * st) * 2); }
    ctx.fillStyle = 'rgba(60,40,20,0.25)'; for (let s = 1; s < 4; s++) { ctx.fillRect(cx - hw + s * st, cy - hh + s * st, (hw - s * st) * 2, 4); }
    const ix = hw - 4 * st, iy = hh - 4 * st;
    ctx.fillStyle = '#9C7448'; ctx.fillRect(cx - ix, cy - iy, ix * 2, iy * 2);
    ctx.strokeStyle = '#7E5A34'; ctx.lineWidth = 4;
    for (let c = 0; c < 14; c++) { const x = cx - ix + rnd(c + 30) * ix * 2, y = cy - iy + rnd(c + 60) * iy * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 * (rnd(c) - 0.5), y + 40 * (rnd(c + 1) - 0.5)); ctx.lineTo(x + 70 * (rnd(c + 2) - 0.5), y + 60 * (rnd(c + 3) - 0.5)); ctx.stroke(); }
    // water: flood front sweeps from the left inlet, then rises up two steps
    const ex = f2 * st * 2, wx0 = cx - ix - ex, wy0 = cy - iy - ex, ww = (ix + ex) * 2, wh = (iy + ex) * 2;
    ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy0, lerp(0, ww, f1), wh); ctx.clip();
    ctx.fillStyle = TEAL; ctx.fillRect(wx0, wy0, ww, wh);
    ctx.fillStyle = '#4FA0A8'; ctx.fillRect(wx0, wy0, ww, 10);
    ctx.strokeStyle = 'rgba(234,242,228,0.7)'; ctx.lineWidth = 4;
    for (let r = 0; r < 4; r++) { const ph = ((lt * 0.6 + r * 0.25) % 1), rx = cx - 80 + r * 60, ry = cy - 40 + (r % 2) * 90; ctx.globalAlpha = (1 - ph) * f1; ctx.beginPath(); ctx.ellipse(rx, ry, 30 + ph * 200, 18 + ph * 120, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    // inlet
    ctx.fillStyle = TEAL; ctx.fillRect(cx - hw - 200, cy - 30, 220, 60);
    ctx.restore();
    P.tag('TANKS', 540, 1330, lt, yTk, { bg: TEAL, size: 80 });
    P.grain(); P.border();
  } });

  // ---- s6: he turns away from a scarlet and a mustard officer; a plain white pennant drops; 1763 ----
  const y63 = Wd('1763', 5) - t5, yBr = Wd('broke', 5) - t5;
  cue(t5 + yBr, 'thud', { gain: 0.7 });
  add({ id: 'b6-break', at: t5, cam: [540, 1100], zoom: 0.04, note: 'dusty red-orange sky, Madurai walls small on the horizon; left: the white-tunic green-sash figure; right: a scarlet tricorn officer and a mustard capped officer pointing at him; between them a pole with a plain white pennant; on BROKE he turns (squash-flip) and walks away left, the pennant cloth drops to the dust, the officers drift apart; 1763 title, BROKE AWAY tag', draw: (lt, d) => {
    const tb = yBr, turn = eio(seg(lt, tb, tb + 0.4)), walk = Math.max(0, lt - tb - 0.3), gy = 1420;
    P.bg(lt, { bands: DUSTY, sun: [540, 760, 150], sunCol: '#FBD49A', horizon: 1240 });
    cityFront(540 - lt * 6, 1240, 0.42, lt, { far: '#C66F48' });
    ctx.fillStyle = '#C48A55'; ctx.fillRect(-300, 1240, W + 600, H);
    ctx.fillStyle = '#B07A48'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 1) * W, 1280 + rnd(i + 5) * 300, 60, 6);
    // the officers (right), pointing left at him
    const od = walk * 22;
    shadowEll(740 + od, gy, 70); shadowEll(910 + od, gy + 10, 66);
    fig(740 + od, gy, 0.95, { col: RED, hat: 'tricorn', pose: 'point', flip: true, t: lt });
    fig(910 + od, gy + 10, 0.9, { col: MUST, hat: 'cap', pose: 'point', flip: true, t: lt });
    // pennant between them
    pennant(570, gy - 10, 560, lt, eio(seg(lt, tb + 0.1, tb + 0.9)), gy - 10);
    // Yusuf Khan: turns (scale x 1 -> -1) and walks away left
    const yx = 330 - walk * 70, sx = Math.cos(Math.PI * turn);
    shadowEll(yx, gy, 70);
    ctx.save(); ctx.translate(yx, 0); ctx.scale(Math.abs(sx) < 0.08 ? 0.08 * Math.sign(sx || 1) : sx, 1); ctx.translate(-yx, 0);
    fig(yx, gy, 0.95, { col: TUNIC, sash: SASH, hat: 'turban', pose: walk > 0 ? 'march' : 'stand', t: lt });
    ctx.restore();
    dust(lt, 22, 900, 1420);
    const k = P.pop(lt, y63, 0.5);
    if (k > 0) P.title('1763', 540, 380, 230, G.cream, { shadow: WALLDK, track: 12, sc: k, a: P.inn(lt, y63, 0.2) });
    P.tag('BROKE AWAY', 540, 610, lt, tb, { bg: SASH, size: 64 });
    P.grain(); P.border();
  } });

  // ---- s7: top view: the rope-like ring of scarlet + mustard soldiers forms and tightens; months pass ----
  const yMo = Wd('months', 5) - b7;
  cue(b7 + 0.15, 'drum', { gain: 0.45 });
  cue(b7 + yMo, 'rumble', { gain: 0.6, dur: 1.2 });
  add({ id: 'b7-siege', at: b7, cam: [540, 860], zoom: 0.05, note: 'TOP VIEW: the square walled city in the centre (laterite walls, square bastions, ochre roof grid, palm tops), the pale Vaigai sand bed with its teal channel to the north, green field plots around; tiny scarlet and mustard soldiers slide in from the edges into a ring over a thick hemp-rope circle (THE ROPE device) that slowly tightens, small cannon puffs on the ring; on MONTHS sun and moon race along an arc overhead, light pulses day-night, the fields turn brown; SIEGE tag, MONTHS tag', draw: (lt, d) => {
    const cx = 540, cy = 880, hs = 210, mk = eio(seg(lt, yMo, d)), R = lerp(560, 330, eio(seg(lt, 0.3, d)));
    P.bg(lt, { bands: ['#BFA06A', '#B89A64'], sun: null });
    // fields, browning with the months
    const cs = 110;
    for (let i = -1; i < 11; i++) for (let j = 3; j < 18; j++) {
      const x = i * cs + 20, y = j * cs - 10, alt = (i * 3 + j) % 3;
      const gc = alt === 0 ? GREEN1 : alt === 1 ? GREEN2 : '#7DA24C', bc = alt === 0 ? BROWN1 : alt === 1 ? BROWN2 : '#9E7044';
      ctx.fillStyle = P.mix(gc, bc, clamp(mk * 1.6 - rnd(i * 5 + j) * 0.6)); ctx.fillRect(x + 4, y + 4, cs - 8, cs - 8);
    }
    // Vaigai sand bed (north) with a teal thread
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, 250 + Math.sin(x * 0.008) * 22); for (let x = W + 300; x >= -300; x -= 20) ctx.lineTo(x, 420 + Math.sin(x * 0.007 + 2) * 22); ctx.closePath(); ctx.fillStyle = SANDBED; ctx.fill();
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, 330 + Math.sin(x * 0.01 + 1) * 30); for (let x = W + 300; x >= -300; x -= 20) ctx.lineTo(x, 346 + Math.sin(x * 0.01 + 1.1) * 30); ctx.closePath(); ctx.fillStyle = TEAL; ctx.fill();
    cityTop(cx, cy, hs, lt, { dim: mk });
    // the ring: rope underlay + soldiers
    const N = 84; let formed = 0;
    for (let i = 0; i < N; i++) formed += eo(seg(lt, 0.02 + rnd(i) * 0.5, 0.4 + rnd(i) * 0.5));
    ropeRing(cx, cy, R, 0.75 * (formed / N));
    for (let i = 0; i < N; i++) {
      const fi = eo(seg(lt, 0.02 + rnd(i) * 0.5, 0.4 + rnd(i) * 0.5)); if (fi <= 0) continue;
      const a = (i / N) * TAU, rr = R + (1 - fi) * 800 + Math.sin(lt * 3 + i) * 3, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, red = Math.floor(i / 7) % 2 === 0;
      ctx.fillStyle = 'rgba(40,24,14,0.3)'; ctx.beginPath(); ctx.arc(x + 4, y + 5, 14, 0, TAU); ctx.fill();
      ctx.fillStyle = red ? RED : MUST; ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill();
      if (red) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(0, -10); ctx.lineTo(9, 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
      else { ctx.fillStyle = '#5A4A2A'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); }
    }
    // cannon puffs on the ring, pointing inward
    if (lt > 0.7) for (let j = 0; j < 8; j++) {
      const a = (j / 8) * TAU + 0.2, x = cx + Math.cos(a) * (R + 30), y = cy + Math.sin(a) * (R + 30), ph = (lt * 0.8 + rnd(j + 20)) % 1;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-10, -8, 40, 16, 7); ctx.fill(); ctx.restore();
      if (ph < 0.6) {
        const px = cx + Math.cos(a) * (R - 10 - ph * 50), py = cy + Math.sin(a) * (R - 10 - ph * 50);
        if (ph < 0.12) { ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(px, py, 14, 0, TAU); ctx.fill(); }
        ctx.save(); ctx.globalAlpha = 0.8 * (1 - ph / 0.6); ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(px, py, 10 + ph * 50, 0, TAU); ctx.fill(); ctx.restore();
      }
    }
    // months: sun and moon race along an arc, light pulses day-night
    if (lt > yMo) {
      const q = (lt - yMo) * 1.6, cyc = Math.floor(q), ph = q - cyc, sun = cyc % 2 === 0, ar = 470, a = Math.PI + ph * Math.PI;
      const nightA = 0.22 * (0.5 - 0.5 * Math.cos(q * Math.PI)) * clamp((lt - yMo) / 0.25);
      ctx.fillStyle = `rgba(30,26,60,${nightA})`; ctx.fillRect(-300, -300, W + 600, H + 600);
      ctx.save(); ctx.strokeStyle = 'rgba(246,236,210,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.arc(cx, cy, ar, Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      const bx = cx + Math.cos(a) * ar, by = cy + Math.sin(a) * ar;
      if (sun) { ctx.fillStyle = 'rgba(255,209,92,0.35)'; ctx.beginPath(); ctx.arc(bx, by, 62, 0, TAU); ctx.fill(); ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(bx, by, 42, 0, TAU); ctx.fill(); }
      else { ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 36, 0, TAU); ctx.clip(); ctx.fillStyle = '#EDE6CF'; ctx.beginPath(); ctx.arc(bx, by, 36, 0, TAU); ctx.arc(bx + 16, by - 8, 30, 0, TAU, true); ctx.fill('evenodd'); ctx.restore(); }
    }
    P.tag('SIEGE', 540, 1360, lt, 0.3, { bg: RED, size: 78 });
    P.tag('MONTHS', 540, 170, lt, yMo, { bg: G.ink, fg: G.gold, size: 60, rot: 0.04 });
    P.grain(); P.border();
  } });
}
