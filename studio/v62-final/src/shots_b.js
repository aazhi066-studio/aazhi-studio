// Part B: lines 4-7 + silent beat 1 (L(4)=13.63 .. L(8)=29.461).  AAZHI 38 #30 Villupuram (Raja Desingu of Gingee, 1714).
// b1-demand   golden day on the plain below Gingee: a striped camp tent (cream / grey-violet, plain gold valance, no symbols);
//             the big faceless maroon Nawab sits on a cushion in the lit doorway; a long scroll unrolls toward camera with rows
//             of blank gold coins stamped on it (NAWAB OF ARCOT, TRIBUTE).
// b2-no       close: Desingu's saffron sleeve + hand shoves the coin scroll back; on "no" it tears in two, coins fly, saffron
//             burst + shake (NO.).
// b3-odds     top-down board view of the red-ochre plain: a small saffron wedge of riders at the bottom; a vast grey-violet
//             carpet of riders with spear tips floods in from the top on "The Nawab brings" (A FEW HUNDRED, ACCOUNTS SAY, THOUSANDS).
// b4-friends  golden dusk side view, tracking: the TWO HORSES gallop side by side (white + Mahabat behind, dark bay + Desingu
//             in front), long shadows streaming over the plain (BEST FRIEND, MAHABAT KHAN).
// b5-falls    battle dusk, lower camera, dust: the pair again; on "falls" an orange burst at Mahabat, dust swallows him, his cream
//             turban drops and rolls in the dust; the white horse runs on riderless while Desingu rides out ahead (FALLS FIRST).
//             SILENT BEAT 28.46-29.46 (inside b5): no cues, no new tags: the camera stops tracking, the riderless white horse slows
//             to a stop in drifting dust, the turban lies behind it, the tag fades.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { C, horse, gingeeBg, plainBg } from './shots_a.js';

// ---------- local colours (ART.md colour code; the shared ones come from C) ----------
const MAROON = '#7A2E3A', MAROOND = '#5A1F2A', GOLD = '#E9B23C', GOLDD = '#B9862A', GOLDHI = '#F7D77A';
const CREAM = '#F3E6C8', CREAMD = '#D9C8A4', INK = '#1C1A22';
const ARMY = '#5B5470', ARMYD = '#3E3850', SAFF = '#E58A2E', SAFFD = '#B8621C', TEAL = '#2E6F86';
const EARTH = '#C77A45', EARTHD = '#A9633A', DUST = '#E2B27E', SCRUB = '#6E8A4E';
const DAY = ['#F6D38E', '#F0B46A', '#E69A5E'];
const DUSK = ['#3A2638', '#7E3B3F', '#D2603C', '#F29A4F'];
const SKIN = '#8E5B3C', SKIND = '#6E4228', WOOD = '#6A4028';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function strokeL(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
// soft flat dust puff (three overlapping discs, no blur)
function puffCloud(x, y, r, col, a) {
  if (a <= 0 || r <= 0) return;
  alpha(a, () => { disc(x, y, r, col); disc(x - r * 0.7, y + r * 0.25, r * 0.7, col); disc(x + r * 0.75, y + r * 0.2, r * 0.65, col); });
}
// a blank gold coin seen at a slant (no letters, no marks)
function coin(x, y, r, k = 1) {
  if (k <= 0) return; const rr = r * k;
  oval(x + rr * 0.12, y + rr * 0.16, rr, rr * 0.62, GOLDD);
  oval(x, y, rr, rr * 0.62, GOLD);
  oval(x - rr * 0.08, y - rr * 0.06, rr * 0.7, rr * 0.4, GOLDHI);
  oval(x, y, rr * 0.55, rr * 0.32, GOLD);
}

// ================= the Nawab's tent (plain stripes, gold valance, no symbols) =================
function tent(cx, gy, lt) {
  const peakY = 300, eaveY = 640, L0 = cx - 400, R0 = cx + 400;
  const sw = Math.sin(lt * 1.4) * 6;
  // shadow on the ground
  alpha(0.28, () => poly([[L0 - 20, gy], [R0 + 20, gy], [R0 + 320, gy + 70], [L0 + 120, gy + 70]], '#6E3A2A'));
  // walls: vertical stripes
  ctx.save(); ctx.beginPath(); ctx.rect(L0 + 20, eaveY - 10, R0 - L0 - 40, gy - eaveY + 10); ctx.clip();
  for (let i = 0; i < 12; i++) { const x = L0 + 20 + i * 64; ctx.fillStyle = i % 2 ? ARMY : CREAM; ctx.fillRect(x, eaveY - 10, 64, gy - eaveY + 10); }
  ctx.restore();
  // roof: radiating stripes from the peak
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx, peakY); ctx.quadraticCurveTo(cx + 230, peakY + 120, R0 + 40 + sw, eaveY); ctx.lineTo(L0 - 40 + sw, eaveY); ctx.quadraticCurveTo(cx - 230, peakY + 120, cx, peakY); ctx.closePath(); ctx.clip();
  const n = 10; for (let i = 0; i < n; i++) { const xa = lerp(L0 - 40, R0 + 40, i / n) + sw, xb = lerp(L0 - 40, R0 + 40, (i + 1) / n) + sw; poly([[cx, peakY - 4], [xa, eaveY + 4], [xb, eaveY + 4]], i % 2 ? '#4A4460' : '#E9DCBC'); }
  ctx.restore();
  // finial (plain gold ball) + short pole
  ctx.fillStyle = GOLDD; ctx.fillRect(cx - 5, peakY - 50, 10, 54); disc(cx, peakY - 58, 14, GOLD);
  // scalloped gold valance along the eaves
  ctx.beginPath(); ctx.moveTo(L0 - 40 + sw, eaveY - 6); ctx.lineTo(R0 + 40 + sw, eaveY - 6);
  for (let i = 16; i >= 0; i--) { const x = lerp(L0 - 40, R0 + 40, i / 16) + sw, xm = x - (R0 - L0 + 80) / 32; ctx.lineTo(x, eaveY + 26); if (i > 0) ctx.quadraticCurveTo(xm, eaveY + 62, x - (R0 - L0 + 80) / 16, eaveY + 26); }
  ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill();
  ctx.fillStyle = GOLDD; ctx.fillRect(L0 - 40 + sw, eaveY + 20, R0 - L0 + 80, 6);
  // doorway: warm lamplit interior
  const dx0 = cx - 210, dx1 = cx + 210, dy0 = eaveY + 60;
  poly([[dx0, gy], [dx0 + 30, dy0], [dx1 - 30, dy0], [dx1, gy]], '#E7B86A');
  poly([[dx0 + 40, gy], [dx0 + 70, dy0 + 60], [dx1 - 70, dy0 + 60], [dx1 - 40, gy]], '#F0C982');
  ctx.fillStyle = '#C9904E'; ctx.fillRect(dx0, gy - 40, dx1 - dx0, 40); // carpet edge
  // tied-back flaps
  poly([[dx0 - 30, dy0 - 10], [dx0 + 60, dy0 - 10], [dx0 + 10, gy - 260], [dx0 - 20, gy]], CREAMD);
  poly([[dx1 + 30, dy0 - 10], [dx1 - 60, dy0 - 10], [dx1 - 10, gy - 260], [dx1 + 20, gy]], CREAMD);
  ctx.fillStyle = GOLD; ctx.fillRect(dx0 - 14, gy - 280, 44, 14); ctx.fillRect(dx1 - 30, gy - 280, 44, 14);
}

// the big faceless Nawab seated (maroon, plain gold turban jewel). cx = centre, gy = cushion bottom.
function nawab(cx, gy, lt, armK = 1) {
  const br = Math.sin(lt * 2.2) * 3;
  rrect(cx - 200, gy - 70, 400, 70, 30, '#B07A3E'); rrect(cx - 190, gy - 74, 380, 22, 12, '#C9963E'); // cushion
  // body: big rounded mass
  ctx.beginPath(); ctx.moveTo(cx - 170, gy - 50); ctx.quadraticCurveTo(cx - 190, gy - 220, cx - 110, gy - 290 + br); ctx.quadraticCurveTo(cx, gy - 320 + br, cx + 110, gy - 290 + br); ctx.quadraticCurveTo(cx + 190, gy - 220, cx + 170, gy - 50); ctx.closePath(); ctx.fillStyle = MAROON; ctx.fill();
  // sash (plain)
  poly([[cx - 150, gy - 150], [cx + 150, gy - 150], [cx + 156, gy - 118], [cx - 156, gy - 118]], MAROOND);
  // head (faceless) + turban with a plain gold jewel
  disc(cx, gy - 345 + br, 50, MAROON);
  oval(cx, gy - 392 + br, 66, 40, '#E6D3A8'); oval(cx - 8, gy - 404 + br, 50, 26, '#F1E2BE');
  disc(cx, gy - 400 + br, 11, GOLD); disc(cx - 2, gy - 402 + br, 5, GOLDHI);
  // arms reaching forward/down to hold the scroll top
  const ay = gy - 30 + (1 - armK) * 30;
  strokeL([[cx - 120, gy - 250 + br], [cx - 150, gy - 120], [cx - 110, ay]], MAROON, 50);
  strokeL([[cx + 120, gy - 250 + br], [cx + 150, gy - 120], [cx + 110, ay]], MAROON, 50);
}

// the coin scroll unrolling toward camera: top edge at y0 (width w0), bottom edge at y1 (width grows with perspective).
function coinScroll(cx, y0, y1, w0, wMax, yMax, lt, revealAt) {
  const wAt = (y) => lerp(w0, wMax, clamp((y - y0) / (yMax - y0)));
  const wb = wAt(y1);
  poly([[cx - w0 / 2, y0], [cx + w0 / 2, y0], [cx + wb / 2, y1], [cx - wb / 2, y1]], CREAM);
  // faint ruled border lines
  ctx.strokeStyle = CREAMD; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - w0 / 2 + 14, y0); ctx.lineTo(cx - wb / 2 + 22, y1); ctx.moveTo(cx + w0 / 2 - 14, y0); ctx.lineTo(cx + wb / 2 - 22, y1); ctx.stroke();
  // coin rows
  COIN_ROWS.forEach((f, r) => {
    const y = lerp(y0, yMax, f); if (y > y1 - 30) return;
    const w = wAt(y) - 70, n = 3 + r, rad = lerp(16, 34, f);
    const k = P.pop(lt, revealAt[r], 0.3);
    for (let i = 0; i < n; i++) coin(cx - w / 2 + (i + 0.5) * (w / n), y, rad, k);
  });
  // the roll itself at the bottom edge (wooden knobs at the ends)
  const rh = lerp(26, 52, clamp((y1 - y0) / (yMax - y0)));
  rrect(cx - wb / 2 - 10, y1 - rh / 2, wb + 20, rh, rh / 2, CREAMD);
  rrect(cx - wb / 2 - 10, y1 - rh / 2, wb + 20, rh * 0.45, rh / 3, CREAM);
  disc(cx - wb / 2 - 16, y1, rh * 0.55, WOOD); disc(cx + wb / 2 + 16, y1, rh * 0.55, WOOD);
}
const COIN_ROWS = [0.12, 0.3, 0.48, 0.66, 0.84];

// ================= Desingu's hand + sleeve (b2) =================
function hand(hx, hy) {
  // sleeve (saffron jama) from the bottom of the frame
  poly([[hx - 120, 2100], [hx - 78, hy + 36], [hx + 78, hy + 36], [hx + 140, 2100]], SAFF);
  poly([[hx - 20, 2100], [hx - 10, hy + 120], [hx + 30, hy + 120], [hx + 50, 2100]], SAFFD);
  rrect(hx - 86, hy + 20, 172, 34, 12, GOLD); // plain gold cuff band
  // back of the hand, fingers up, pressing
  rrect(hx - 66, hy - 120, 132, 150, 44, SKIN);
  for (let i = 0; i < 4; i++) rrect(hx - 62 + i * 32, hy - 222 + Math.abs(i - 1.5) * 12, 28, 130, 14, SKIN);
  ctx.save(); ctx.translate(hx - 46, hy - 6); ctx.rotate(-0.6); rrect(-20, -96, 40, 104, 20, SKIN); ctx.restore();
  ctx.fillStyle = SKIND; for (let i = 0; i < 3; i++) ctx.fillRect(hx - 36 + i * 32, hy - 96, 4, 40);
}

// a horizontal coin scroll (b2 close-up), drawn in local coords: centred at 0,0, length 1500, height h
function flatScroll(h, wob) {
  rrect(-760, -h / 2, 1520, h, 10, CREAM);
  ctx.fillStyle = CREAMD; ctx.fillRect(-760, -h / 2 + 18, 1520, 6); ctx.fillRect(-760, h / 2 - 24, 1520, 6);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) {
    const x = -700 + i * 120 + (r % 2) * 60, y = -h / 2 + 80 + r * ((h - 160) / 2);
    coin(x, y + Math.sin(i + r + wob) * 2, 40, 1);
  }
}

// ================= top-down rider tokens, batched into a few paths (b3) =================
// list: [{x,y}] ; dir = -1 faces up, +1 faces down
function tokens(list, s, dir, cols, lt, spear) {
  const P0 = new Path2D(), P1 = new Path2D(), P2 = new Path2D(), P3 = new Path2D(), P4 = new Path2D();
  for (const t of list) {
    const b = Math.sin(lt * 14 + t.x * 0.05 + t.y * 0.03) * 2.2 * s, x = t.x, y = t.y + b * 0.3;
    // long shadow to the lower right (low sun)
    P0.ellipse(x + 16 * s, y + 10 * s, 12 * s, 30 * s, -0.5, 0, TAU);
    P1.moveTo(x + 11 * s, y); P1.ellipse(x, y, 11 * s, 26 * s, 0, 0, TAU);
    P1.moveTo(x + 6 * s, y + dir * 30 * s + b); P1.ellipse(x, y + dir * 30 * s + b, 6 * s, 11 * s, 0, 0, TAU);
    P2.moveTo(x + 9 * s, y + dir * 2 * s); P2.arc(x, y + dir * 2 * s, 9 * s, 0, TAU);
    P3.moveTo(x + 5 * s, y + dir * 2 * s); P3.arc(x, y + dir * 2 * s, 5 * s, 0, TAU);
    if (spear) { P4.moveTo(x + 7 * s, y); P4.lineTo(x + 7 * s, y + dir * 52 * s); }
  }
  ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#5A2E1E'; ctx.fill(P0); ctx.restore();
  ctx.fillStyle = cols[0]; ctx.fill(P1);
  ctx.fillStyle = cols[1]; ctx.fill(P2);
  ctx.fillStyle = cols[2]; ctx.fill(P3);
  if (spear) { ctx.strokeStyle = cols[3]; ctx.lineWidth = 3 * s; ctx.stroke(P4); }
}

// the wedge of a few hundred (saffron riders on bay horses), apex at (ax, ay), pointing up
const WEDGE = (() => { const out = []; for (let r = 0; r < 7; r++) for (let i = 0; i <= r; i++) out.push({ x: (i - r / 2) * 44 + (rnd(r * 9 + i) - 0.5) * 8, y: r * 46 + (rnd(r * 5 + i + 3) - 0.5) * 8 }); return out; })();
// the carpet of thousands: a dense staggered grid (relative to its front edge at y 0, extending upward)
const CARPET = (() => { const out = []; for (let r = 0; r < 26; r++) for (let i = 0; i < 21; i++) out.push({ x: -40 + i * 54 + (r % 2) * 27 + (rnd(r * 31 + i) - 0.5) * 10, y: -r * 44 + (rnd(r * 17 + i * 3) - 0.5) * 10 }); return out; })();

export function buildB(add, cue) {
  const b1 = L(4), b2 = Wd('Desingu', 4) - 0.1, b3 = L(5), b4 = L(6), b5 = L(7), END = L(8);

  // ================= b1: the Nawab's demand =================
  const tNaw = Wd('Nawab', 4) - b1, tTri = Wd('tribute', 4) - b1;
  const UNROLL0 = 0.25, UNROLL = 1.45;
  const unroll = (lt) => eio(clamp((lt - UNROLL0) / UNROLL));
  const SY0 = 1010, SYMAX = 1420;
  // reveal time of each coin row (when the roll has passed it)
  const revealAt = COIN_ROWS.map((f) => { for (let t = 0; t < 3; t += 0.01) if (lerp(SY0, SYMAX, unroll(t)) > lerp(SY0, SYMAX, f) + 34) return t; return 3; });
  cue(b1 + 0.03, 'drum', { gain: 0.22 });
  cue(b1 + UNROLL0, 'slide', { gain: 0.12 });
  revealAt.forEach((t, i) => { if (b1 + t < b2 - 0.05) cue(b1 + t, 'plop', { gain: 0.1 + i * 0.02 }); });
  add({ id: 'b1-demand', at: b1, cam: [540, 820], zoom: 0.035, note: 'golden day below Gingee: striped camp tent (cream/grey-violet, plain gold valance), the big faceless maroon Nawab seated in the lit doorway; a long scroll unrolls toward camera with rows of blank gold coins (NAWAB OF ARCOT, TRIBUTE)', draw: (lt) => {
    plainBg(lt, { y: 1000, sky: DAY, sun: [880, 470, 120], sunCol: '#FBE3A1', hills: true, dust: 0.15 });
    // distant grey-violet camp tents on the horizon (plain cones, no flags)
    for (let i = 0; i < 9; i++) { const x = i < 4 ? 40 + i * 70 : 760 + (i - 4) * 70, h = 40 + rnd(i) * 26; poly([[x - 34, 1004], [x, 1004 - h], [x + 34, 1004]], i % 2 ? ARMY : ARMYD); }
    tent(540, 1010, lt);
    nawab(540, 1006, lt, unroll(lt));
    coinScroll(540, SY0 - 6, lerp(SY0 + 20, SYMAX, unroll(lt)), 240, 660, SYMAX, lt, revealAt);
    P.tag('NAWAB OF ARCOT', 540, 190, lt, tNaw, { bg: MAROON, fg: GOLDHI, size: 62, rot: -0.03 });
    P.tag('TRIBUTE', 870, 1120, lt, tTri, { bg: GOLD, fg: INK, size: 54, rot: 0.05 });
    P.vignette(0.28); P.grain(); P.border();
  } });

  // ================= b2: NO. =================
  const tNo = Wd('no', 4) - b2;
  cue(b2 + 0.12, 'whoosh', { gain: 0.18 });
  cue(b2 + tNo - 0.01, 'slam', { gain: 0.5 });
  add({ id: 'b2-no', at: b2, cam: [540, 860], zoom: 0.03, note: "close: Desingu's saffron sleeve and hand shove the coin scroll back; on 'no' it tears in two, coins fly, saffron burst + shake (NO.)", draw: (lt) => {
    const [sx, sy] = P.shk(lt, tNo, 26, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#3A2638', '#5A2C3A', '#7E3B3F', '#A44A3E'], horizon: 1900, sun: null });
    // radiating flat rays behind (poster light)
    alpha(0.12, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + lt * 0.05; poly([[540, 880], [540 + Math.cos(a) * 1600, 880 + Math.sin(a) * 1600], [540 + Math.cos(a + 0.18) * 1600, 880 + Math.sin(a + 0.18) * 1600]], '#F29A4F'); } });
    const push = eo(clamp((lt - 0.1) / (tNo - 0.1)));
    const scY = 860 - push * 110, h = 330, rot = -0.06 + push * 0.03;
    const tear = clamp((lt - tNo) / 0.7), te = eo(tear);
    if (lt < tNo) {
      ctx.save(); ctx.translate(540, scY); ctx.rotate(rot); flatScroll(h, 0); ctx.restore();
    } else {
      // two halves fly apart along a jagged tear
      const jag = []; for (let i = 0; i <= 10; i++) jag.push([(i % 2 ? 18 : -18) + Math.sin(i * 2.3) * 8, -h / 2 - 20 + i * (h + 40) / 10]);
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(540 + side * te * 260, scY - te * 120 + te * te * 60); ctx.rotate(rot + side * te * 0.32);
        ctx.beginPath();
        if (side < 0) { ctx.moveTo(-900, -h); jag.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(-900, h); }
        else { ctx.moveTo(900, -h); jag.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(900, h); }
        ctx.closePath(); ctx.clip(); flatScroll(h, 0);
        ctx.restore();
      }
      // loose coins spin out of the tear
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (rnd(i + 40) - 0.5) * 2.4, v = 700 + rnd(i + 70) * 600, tt = Math.max(0, lt - tNo);
        const x = 540 + Math.cos(a) * v * tt, y = scY + Math.sin(a) * v * tt + 900 * tt * tt;
        ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(lt * 9 + i), 1); coin(0, 0, 30, 1); ctx.restore();
      }
    }
    P.burst(540, scY, lt, tNo, { col: SAFF, r: 420, n: 14 });
    P.burst(540, scY, lt, tNo + 0.05, { col: '#FFD15C', r: 230, n: 10 });
    // the hand follows the push, then punches through as the scroll parts
    const hy = scY + h / 2 + 222 - 10 + (lt > tNo ? -te * 120 : 0);
    hand(560, hy);
    P.tag('NO.', 540, 430, lt, tNo, { bg: SAFF, fg: '#2A1626', size: 190, rot: -0.05 });
    ctx.restore();
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ================= b3: the odds, top-down like a board =================
  const tHun = Wd('hundred', 5) - b3, tAcc = Wd('accounts', 5) - b3, tNb = Wd('Nawab', 5) - b3 - 0.15, tTh = Wd('thousands', 5) - b3;
  cue(b3 + 0.05, 'drum', { gain: 0.15 });
  cue(b3 + tHun, 'pop', { gain: 0.14 });
  cue(b3 + tNb, 'rumble', { gain: 0.24, dur: 2.6 });
  cue(b3 + tTh, 'drum', { gain: 0.2 });
  add({ id: 'b3-odds', at: b3, cam: [540, 900], zoom: 0.03, note: 'top-down board view of the red-ochre plain: a small saffron wedge of riders at the bottom; on "The Nawab brings" a vast grey-violet carpet of riders with spear tips floods in from the top and fills two-thirds of the frame (A FEW HUNDRED, ACCOUNTS SAY, THOUSANDS)', draw: (lt, d) => {
    ctx.fillStyle = EARTH; ctx.fillRect(-300, -300, W + 600, H + 600);
    // dry ground texture: patches, cracks, scrub dots (fixed)
    alpha(0.45, () => { for (let i = 0; i < 26; i++) oval(rnd(i * 3.3) * W, rnd(i * 5.1 + 2) * H, 40 + rnd(i) * 70, 16 + rnd(i + 8) * 22, i % 3 ? EARTHD : DUST, 0); });
    ctx.strokeStyle = '#9C5532'; ctx.lineWidth = 3;
    ctx.beginPath(); for (let i = 0; i < 14; i++) { const x = rnd(i * 13 + 1) * W, y = rnd(i * 19 + 5) * H; ctx.moveTo(x, y); ctx.lineTo(x + 40, y + 18); ctx.lineTo(x + 70, y + 6); } ctx.stroke();
    for (let i = 0; i < 30; i++) disc(rnd(i * 23 + 7) * W, rnd(i * 29 + 3) * H, 8 + rnd(i) * 8, SCRUB);
    // THE FEW: a saffron wedge at the bottom, creeping up
    const wy = 1180 - lt * 6;
    puffCloud(540, wy + 330, 170, DUST, 0.35);
    tokens(WEDGE.map((p) => ({ x: 540 + p.x, y: wy + p.y })), 1.12, -1, ['#5A3A2A', SAFF, CREAM], lt, false);
    // THE MANY: the carpet floods in from the top edge
    const arr = eio(clamp((lt - tNb) / 1.25));
    const front = lerp(-120, 930, arr) + Math.max(0, lt - tNb - 1.25) * 10;
    if (arr > 0) {
      // dust boiling along the front edge
      for (let i = 0; i < 9; i++) puffCloud(i * 135 + (rnd(i) - 0.5) * 40, front + 40 + Math.sin(lt * 2 + i) * 8, 70 + rnd(i + 2) * 40, DUST, 0.45 * clamp(arr * 2));
      tokens(CARPET.map((p) => ({ x: p.x, y: front + p.y })).filter((p) => p.y > -80 && p.y < H), 1.0, 1, [ARMYD, ARMY, '#2E2A3C', '#2A2633'], lt, true);
    } else {
      // before they come: a dust haze on the top edge
      alpha(0.4 * clamp(lt / 1.5), () => { for (let i = 0; i < 8; i++) puffCloud(i * 150, 60 + Math.sin(lt + i) * 10, 90, DUST, 0.6); });
    }
    P.tag('A FEW HUNDRED', 540, 1050, lt, tHun, { bg: SAFF, fg: CREAM, size: 62, rot: -0.03 });
    P.tag('ACCOUNTS SAY', 820, 1150, lt, tAcc, { bg: CREAM, fg: INK, size: 32, rot: 0.04 });
    P.tag('THOUSANDS', 540, 520, lt, tTh, { bg: ARMYD, fg: CREAM, size: 92, rot: -0.04 });
    P.vignette(0.3); P.grain(); P.border();
  } });

  // ================= b4: the two friends gallop side by side =================
  const tFr = Wd('friend', 6) - b4, tMah = Wd('Mahabat', 6) - b4, d4 = b5 - b4;
  for (let t = 0.06; t < d4 - 0.25; t += 0.44) cue(b4 + t, 'drum', { gain: 0.1 + 0.03 * Math.sin(t * 7) });
  cue(b4 + tMah, 'slide', { gain: 0.12 });
  add({ id: 'b4-friends', at: b4, cam: [540, 1050], zoom: 0.035, note: 'golden dusk, side view, tracking: the TWO HORSES gallop side by side across the plain (white horse + Mahabat Khan in teal behind, dark bay + Desingu in saffron in front), long shadows streaming (BEST FRIEND, MAHABAT KHAN)', draw: (lt) => {
    const HZ = 990, off = lt * 520;
    plainBg(lt, { y: HZ, sky: DAY, sun: [230, 800, 150], sunCol: '#F7C26A', hills: true, dust: 0.2, scroll: -off });
    // long shadows (sun low on the left: shadows stretch right)
    const mx = lerp(420, 500, eio(clamp(lt / 3))), my = 1180, dx = 570, dy = 1400;
    horse(mx, my, 0.82, lt, { col: C.white, gait: 'gallop', phase: 0.37, saddle: TEAL, rider: 'mahabat', dust: true, shadow: 420 });
    horse(dx, dy, 1.0, lt, { col: C.bay, gait: 'gallop', saddle: C.saddle, rider: 'desingu', dust: true, shadow: 460 });
    P.tag('BEST FRIEND', 540, 300, lt, tFr, { bg: SAFF, fg: CREAM, size: 60, rot: -0.03 });
    P.tag('MAHABAT KHAN', 560, 440, lt, tMah, { bg: TEAL, fg: CREAM, size: 70, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });

  // ================= b5: Mahabat Khan falls first + SILENT BEAT =================
  const tF = Wd('falls', 7) - b5, tFirst = Wd('first', 7) - b5, d5 = END - b5;
  const tS = Math.min(1.72, (L(8) - 1.0) - b5); // silence starts (28.46)
  const V = 430, SLOW = 0.85;
  const kS = (lt) => clamp((lt - tS) / SLOW);
  const gOff = (lt) => (lt < tS ? V * lt : V * tS + V * SLOW * (1 - Math.pow(1 - kS(lt), 3)) / 3);
  cue(b5 + 0.04, 'drum', { gain: 0.14 });
  cue(b5 + 0.48, 'drum', { gain: 0.12 });
  cue(b5 + tF - 0.01, 'thud', { gain: 0.65 });
  cue(b5 + tF + 0.4, 'heartbeat', { gain: 0.14 });
  add({ id: 'b5-falls', at: b5, cam: [520, 1100], zoom: 0.03, note: "battle dusk, lower camera, dust: the pair again; on 'falls' an orange burst at Mahabat, dust swallows him (no body), his cream turban drops and rolls in the dust; the white horse runs on riderless while Desingu rides out ahead (FALLS FIRST). SILENT BEAT 28.46-29.46: tracking stops, the riderless white horse slows to a stop in drifting dust, the turban lies behind, the tag fades", draw: (lt) => {
    const HZ = 1060, off = gOff(lt);
    const [sx, sy] = P.shk(lt, tF, 20, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    plainBg(lt, { y: HZ, sky: DUSK, sun: [700, 840, 230], dust: 0.6, scroll: -off });
    // the far grey-violet army on the horizon: tiny riders facing our two (no flags)
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
      const x = -60 + i * 52 + r * 26 + (rnd(i * 3 + r) - 0.5) * 20 - (off * (0.04 + r * 0.02)) % 52;
      horse(x, HZ + 4 + r * 10, 0.1 + r * 0.02, lt, { col: ARMYD, rider: 'army', saddle: null, flip: true, gait: 'walk', phase: rnd(i + r * 30), tint: ['#B8503A', 0.3 - r * 0.1] });
    }
    const ph = off / V, k = kS(lt);
    // drifting dust behind the riders; thickens a little in the silence
    const haze = 0.2 + 0.2 * k;
    for (let i = 0; i < 6; i++) {
      const x = ((rnd(i * 5 + 1) * (W + 400) - off * 0.2 - lt * 26) % (W + 400) + W + 400) % (W + 400) - 200;
      puffCloud(x, 1110 + rnd(i * 7 + 2) * 140 - lt * 6, 70 + rnd(i) * 50, DUST, haze * (0.5 + 0.5 * rnd(i + 9)));
    }
    // Desingu (behind, further) rides on ahead and out of frame to the right after the fall
    const dxp = 650 + eio(clamp((lt - tF - 0.15) / 1.0)) * 900, dyp = 1220;
    if (dxp < W + 400) horse(dxp, dyp, 0.88, ph, { col: C.bay, gait: 'gallop', phase: 0.4, saddle: C.saddle, rider: 'desingu', sword: true, dust: true, shadow: -220 });
    // the white horse (near): slows its gallop with the camera, walks, then stands
    const S5 = 1.08, wx = 450 + 70 * eio(k), wy = 1425;
    const hasRider = lt < tF + 0.06;
    // gallop -> walk -> stand, cross-faded (walk and stand legs barely differ, so no visible ghosting)
    const mG = 1 - clamp((k - 0.3) / 0.25), mS = clamp((k - 0.75) / 0.25), mW = 1 - mG - mS;
    const wo = { col: C.white, saddle: TEAL, rider: hasRider ? 'mahabat' : null, shadow: -260 };
    if (mG > 0) horse(wx, wy, S5, ph, { ...wo, gait: 'gallop', dust: true, a: mG > 0.99 ? 1 : mG });
    if (mW > 0) horse(wx, wy, S5, ph * 2.2, { ...wo, gait: 'walk', a: mW });
    if (mS > 0) horse(wx, wy, S5, lt, { ...wo, gait: 'stand', a: mS });
    // the fall: burst + a dust puff swallowing the rider (no body)
    const headX = wx + 25 * S5, headY = wy - 380 * S5;
    P.burst(headX, headY + 40, lt, tF, { col: '#F29A4F', r: 300, n: 12 });
    const pf = clamp((lt - tF) / 1.1);
    if (lt >= tF) for (let i = 0; i < 3; i++) puffCloud(headX - 20 - i * 70 - (off - gOff(tF)) * 0.4, headY + 60 + i * 40, (60 + i * 18) * (0.7 + pf), DUST, 0.85 * (1 - pf));
    // the cream turban drops, then rolls in the dust behind the horse
    if (lt >= tF) {
      const tl = lt - tF, land = 0.38, gy = wy + 6;
      let x, y, rot;
      if (tl < land) { const q = tl / land; x = headX - 20 * q; y = lerp(headY, gy - 28, q * q); rot = tl * 6; }
      else { const roll = -70 * (1 - Math.exp(-(tl - land) * 2.2)), drift = off - gOff(tF + land); x = headX - 20 + roll - drift * 0.62; y = gy - 28 - Math.abs(Math.sin((tl - land) * 9)) * 18 * Math.exp(-(tl - land) * 3); rot = land * 6 + (roll - drift * 0.62) * 0.025; }
      x = Math.max(x, 120);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      oval(0, 0, 42, 29, CREAM); ctx.strokeStyle = CREAMD; ctx.lineWidth = 5;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 42 - Math.abs(i) * 8, 29, i * 0.6, -1.2, 1.2); ctx.stroke(); }
      ctx.restore();
      alpha(0.5 * Math.exp(-tl * 1.5), () => puffCloud(x - 30, gy - 6, 30, DUST, 1));
    }
    // a few thin dust wisps in front
    alpha(0.12 + 0.12 * k, () => { for (let i = 0; i < 3; i++) oval(((rnd(i + 50) * 1500 - lt * 40 - off * 0.3) % 1500 + 1500) % 1500 - 200, 1330 + i * 40, 260, 26, DUST); });
    ctx.restore();
    const fade = 1 - clamp((lt - tS - 0.15) / 0.75);
    alpha(fade, () => P.tag('FALLS FIRST', 540, 380, lt, tFirst, { bg: C.white, fg: INK, size: 76, rot: -0.04 }));
    P.vignette(0.32 + 0.12 * kS(lt)); P.grain(); P.border();
  } });
  void gingeeBg; void d5;
}
