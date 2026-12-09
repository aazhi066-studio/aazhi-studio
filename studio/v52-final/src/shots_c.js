// v52 part C: lines 10-14 (L(10) -> end 46.941). AAZHI 38 #20 Tiruppur: Tiruppur Kumaran ('Kodi Kaatha Kumaran').
// c1-hospital  night indigo, a long low 1930s ward with a red-tile roof under neem silhouettes; ONE lit window (warm
//              lamp) spills light on the ground, then dims and goes out near the end (11 JANUARY 1932 / SOME SAY THE 12TH)
// c2-memorial  sunset railway platform: a plain stone pillar memorial on a stepped plinth (no statue, no face, no text),
//              a small three-band cloth tied round it fluttering, a dark train sliding past behind
//              (KODI KAATHA KUMARAN / THE ONE WHO SAVED THE FLAG)
// c3-1947      bright dawn, huge crowd of tiny silhouettes before a tall far pole; a furled bundle rises up the pole and
//              unfurls at 'free' into saffron / white / green with a small navy wheel (15 YEARS LATER / 1947)
// c4-map       continuity 20 / 38, next stop Coimbatore (no captions)
// c5-ask       fistScene (o.dark) in near darkness, one shaft of light on the fist + cloth, dust in the beam (LET GO?)
// c6-loop      fistScene again, the dark lifts, the lathi shadows sweep in, ending on frame 0's state -> rewatch loop
// Rules: faceless silhouettes, no letters on buildings/boards, no statue faces, only c3 shows the wheel. Deterministic.
import * as P from './poster.js';
import { fistScene } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const KHADI = '#EDE6D6', SAFF = '#E07B2A', FWHITE = '#F1ECE0', FGREEN = '#2E7D4F', WHEEL = '#1F2F6B';
const EARTH = '#9A5A3C', HILLS = '#6E7C8C', PEACH = '#F2C9A0', DUSTY = '#9FB4C7', INDIGO = '#141C33', LAMP = '#F3D27A';
const TILE = '#A2492E', WASH = '#E8E0CF', OLIVE = '#5E6B3A', COTTON = '#F4F0E6';

function glow(x, y, r, a, rgb = '243,210,122') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }

// a rounded neem-like tree silhouette (clustered blobs on a trunk)
function tree(x, y, s, col, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-4, -120, -18, -240); ctx.lineTo(18, -240); ctx.quadraticCurveTo(10, -120, 16, 0); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU, sw = Math.sin(lt * 0.9 + i) * 4;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 95 + sw, -300 + Math.sin(a) * 70, 70 + rnd(i + 3) * 30, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, -310, 110, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- c1: the ward at night ----------
function ward(lt, lamp) {
  P.bg(lt, { bands: ['#0B1022', '#0F1630', INDIGO, '#1A2440'], sun: [850, 620, 46], sunCol: '#D9D6C6', horizon: 1300 });
  for (let i = 0; i < 46; i++) { ctx.fillStyle = `rgba(246,236,210,${0.18 + 0.2 * Math.sin(lt * 2.4 + i)})`; ctx.fillRect(rnd(i + 17) * W, rnd(i + 71) * 700 + 120, 4, 4); }
  P.hills(1020, '#1C2540', 3, 70);
  tree(130, 1170, 1.25, '#0C1120', lt); tree(990, 1150, 1.05, '#0C1120', lt + 2);
  // ground
  ctx.fillStyle = '#10162A'; ctx.fillRect(-300, 1240, W + 600, H);
  // the building: long low ward, hipped red-tile roof, veranda arches
  const x0 = 110, x1 = 970, wy = 960, gy = 1250;
  const wall = P.mix('#2C3656', '#3A3F52', lamp * 0.25);
  ctx.fillStyle = wall; ctx.fillRect(x0, wy, x1 - x0, gy - wy);
  poly([[x0 - 50, wy + 6], [x0 + 90, 830], [x1 - 90, 830], [x1 + 50, wy + 6]], '#3E2228');
  ctx.fillStyle = '#4C2A2C'; for (let i = 0; i < 18; i++) ctx.fillRect(x0 - 30 + i * 50, 870, 6, 80);
  ctx.fillStyle = '#1E2540'; ctx.fillRect(x0 - 20, wy - 4, x1 - x0 + 40, 20);
  ctx.fillStyle = '#232C4A'; ctx.fillRect(x0 - 20, gy - 16, x1 - x0 + 40, 26);
  // arched openings (dark) - one of them is the lit window
  const n = 7, lit = 4;
  for (let i = 0; i < n; i++) {
    const cx = x0 + 70 + i * ((x1 - x0 - 140) / (n - 1)), w = 74, top = 1040, bot = 1190;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, bot); ctx.lineTo(cx - w / 2, top); ctx.arc(cx, top, w / 2, Math.PI, 0); ctx.lineTo(cx + w / 2, bot); ctx.closePath();
    if (i === lit) {
      ctx.fillStyle = P.mix('#141A2E', LAMP, lamp); ctx.fill();
      // bars + sill
      ctx.fillStyle = P.mix('#141A2E', '#7A5A2A', lamp); for (let b = -1; b <= 1; b++) ctx.fillRect(cx + b * 20 - 3, top - 30, 6, bot - top + 30);
      ctx.fillRect(cx - w / 2 - 10, bot, w + 20, 10);
    } else { ctx.fillStyle = '#121830'; ctx.fill(); }
  }
  const lx = x0 + 70 + lit * ((x1 - x0 - 140) / (n - 1));
  if (lamp > 0) {
    ctx.save(); ctx.globalAlpha = 0.28 * lamp; poly([[lx - 40, 1262], [lx + 40, 1262], [lx + 150, 1560], [lx - 150, 1560]], LAMP); ctx.restore();
    glow(lx, 1110, 260, 0.38 * lamp); glow(lx, 1110, 90, 0.5 * lamp, '255,236,180');
  }
  // three dark steps at the door (centre)
  ctx.fillStyle = '#1A2038'; for (let i = 0; i < 3; i++) ctx.fillRect(500 - 60 - i * 16, gy + 10 + i * 16, 120 + i * 32, 16);
}

// ---------- c2: platform memorial ----------
function train(x, y, lt) {
  const car = 360, gap = 14, body = '#3A2E3E', roof = '#2A2230';
  for (let i = 0; i < 7; i++) {
    const cx = x + i * (car + gap);
    if (cx > W + 400 || cx + car < -400) continue;
    ctx.fillStyle = roof; ctx.beginPath(); ctx.roundRect(cx, y - 190, car, 30, 14); ctx.fill();
    ctx.fillStyle = body; ctx.fillRect(cx, y - 172, car, 160);
    ctx.fillStyle = i === 0 ? '#2A2230' : 'rgba(243,210,122,.55)';
    for (let k = 0; k < 6; k++) ctx.fillRect(cx + 22 + k * 56, y - 146, 34, 40);
    ctx.fillStyle = '#1C1620'; for (const wx of [60, car - 60]) { ctx.beginPath(); ctx.arc(cx + wx, y - 6, 22, 0, TAU); ctx.fill(); }
  }
  // engine nose (front, to the left)
  ctx.fillStyle = '#2A2230'; ctx.beginPath(); ctx.moveTo(x, y - 190); ctx.lineTo(x - 70, y - 120); ctx.lineTo(x - 80, y - 12); ctx.lineTo(x, y - 12); ctx.closePath(); ctx.fill();
  glow(x - 60, y - 110, 70, 0.6, '255,226,160');
}
function tiedCloth(x, y, lt) {
  // a narrow three-band cloth wrapped round the pillar, its free end fluttering out to the right (blank centre)
  ctx.save(); ctx.translate(x, y);
  [[SAFF, -18], [FWHITE, 0], [FGREEN, 18]].forEach(([c, dy]) => { ctx.fillStyle = c; ctx.fillRect(-58, dy - 9, 116, 18); });
  const L2 = 190;
  [[SAFF, -1], [FWHITE, 0], [FGREEN, 1]].forEach(([c, b]) => {
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const k = i / 12, xx = 50 + k * L2, yy = b * 16 * (1 - 0.25 * k) - 8 + Math.sin(lt * 5 - k * 5) * 18 * k + k * 34; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    for (let i = 12; i >= 0; i--) { const k = i / 12, xx = 50 + k * L2, yy = b * 16 * (1 - 0.25 * k) + 8 + Math.sin(lt * 5 - k * 5) * 18 * k + k * 34; ctx.lineTo(xx, yy); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  ctx.fillStyle = 'rgba(28,26,34,.25)'; ctx.fillRect(-58, -27, 20, 54);
  ctx.restore();
}
function pillar(x, gy) {
  const stone = '#DCCBAA', shade = '#B39C78', dark = '#8E7A5E';
  // stepped plinth
  [[300, 40], [240, 40], [180, 46]].forEach(([w, h], i) => {
    const y = gy - 40 * i - h; ctx.fillStyle = stone; ctx.fillRect(x - w / 2, y, w, h); ctx.fillStyle = shade; ctx.fillRect(x + w / 2 - w * 0.22, y, w * 0.22, h);
    ctx.fillStyle = dark; ctx.fillRect(x - w / 2, y + h - 6, w, 6);
  });
  const top = gy - 126 - 480;
  // tapering shaft + simple capital + small dome cap (no figure, no text)
  poly([[x - 62, gy - 126], [x - 50, top], [x + 50, top], [x + 62, gy - 126]], stone);
  poly([[x + 22, gy - 126], [x + 18, top], [x + 50, top], [x + 62, gy - 126]], shade);
  ctx.fillStyle = stone; ctx.fillRect(x - 78, top - 34, 156, 34); ctx.fillStyle = shade; ctx.fillRect(x + 40, top - 34, 38, 34);
  ctx.fillStyle = dark; ctx.fillRect(x - 78, top - 6, 156, 6);
  ctx.fillStyle = stone; ctx.beginPath(); ctx.arc(x, top - 34, 46, Math.PI, 0); ctx.fill();
  ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(x, top - 34, 46, -Math.PI / 2, 0); ctx.lineTo(x, top - 34); ctx.fill();
  return top;
}
function platform(lt, t0) {
  P.bg(lt, { bands: [DUSTY, '#C4B9B4', '#E9C3A3', PEACH, '#EBA878'], sun: [250, 980, 150], sunCol: '#FBE3A1', horizon: 1180 });
  P.hills(1040, HILLS, 5, 80); P.hills(1080, P.mix(HILLS, '#4E5868', 0.5), 2, 50);
  // track bed + rails behind the platform
  ctx.fillStyle = '#5A4A46'; ctx.fillRect(-300, 1100, W + 600, 70);
  ctx.fillStyle = '#3A3036'; ctx.fillRect(-300, 1150, W + 600, 8);
  train(1250 - (lt - t0) * 760, 1158, lt);
  // the platform (earth-red), edge stripe, a few slabs
  ctx.fillStyle = '#B5876A'; ctx.fillRect(-300, 1170, W + 600, H);
  ctx.fillStyle = COTTON; ctx.fillRect(-300, 1170, W + 600, 14);
  ctx.fillStyle = '#A0765C'; for (let i = 0; i < 9; i++) ctx.fillRect(-60 + i * 150, 1260 + (i % 2) * 120, 6, 280);
  // platform canopy post + lamp on the left (frames the shot)
  ctx.fillStyle = '#3A2E3E'; ctx.fillRect(150, 640, 18, 760); ctx.fillRect(110, 630, 120, 16);
  ctx.beginPath(); ctx.moveTo(230, 646); ctx.lineTo(230, 700); ctx.lineTo(214, 700); ctx.lineTo(214, 646); ctx.fill();
  ctx.fillStyle = LAMP; ctx.beginPath(); ctx.arc(222, 716, 16, 0, TAU); ctx.fill(); glow(222, 716, 70, 0.4);
  // the memorial pillar with its tied cloth, long sunset shadow to the right
  ctx.save(); ctx.globalAlpha = 0.22; poly([[480, 1440], [760, 1440], [1200, 1500], [1200, 1560]], '#3A2420'); ctx.restore();
  const top = pillar(620, 1440);
  tiedCloth(620, top + 170, lt);
  // two cotton plants in pots flank the plinth (Tiruppur, cotton town)
  for (const [px, f] of [[400, 1], [850, -1]]) {
    ctx.fillStyle = '#8A4E36'; poly([[px - 46, 1440], [px - 56, 1360], [px + 56, 1360], [px + 46, 1440]], '#8A4E36');
    ctx.strokeStyle = OLIVE; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.4 * f, sw = Math.sin(lt * 1.2 + k) * 0.03; ctx.beginPath(); ctx.moveTo(px, 1362); ctx.lineTo(px + Math.cos(a + sw) * 110, 1362 + Math.sin(a + sw) * 110); ctx.stroke(); ctx.fillStyle = COTTON; ctx.beginPath(); ctx.arc(px + Math.cos(a + sw) * 114, 1362 + Math.sin(a + sw) * 114, 20, 0, TAU); ctx.fill(); }
  }
}

// ---------- c3: 1947 ----------
function flag(x, y, w, h, lt, unf, wheel = true) {
  // a flag hanging from the pole at (x, y); unf 0..1 = furled bundle -> fully flying (ripples to the right)
  if (unf <= 0.02) { ctx.fillStyle = '#E8DFCB'; ctx.beginPath(); ctx.ellipse(x + 14, y + 30, 16, 36, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(28,26,34,.2)'; ctx.fillRect(x + 14, y, 14, 64); return; }
  const fw = w * eo(unf), cols = [SAFF, FWHITE, FGREEN], N = 16;
  const Y = (k, b) => y + b * h / 3 + Math.sin(lt * 4.2 - k * 5.5) * 12 * k * unf + (1 - unf) * k * h * 0.4;
  cols.forEach((c, b) => {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const k = i / N; ctx[i ? 'lineTo' : 'moveTo'](x + k * fw, Y(k, b)); }
    for (let i = N; i >= 0; i--) { const k = i / N; ctx.lineTo(x + k * fw, Y(k, b + 1) + 1); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  // shading folds
  ctx.save(); ctx.fillStyle = '#1C1A22';
  for (let i = 0; i < N; i++) { const k = (i + 0.5) / N, s = Math.cos(lt * 4.2 - k * 5.5); ctx.globalAlpha = 0.1 * clamp(s) * unf; ctx.beginPath(); ctx.moveTo(x + i * fw / N, Y(i / N, 0)); ctx.lineTo(x + (i + 1) * fw / N, Y((i + 1) / N, 0)); ctx.lineTo(x + (i + 1) * fw / N, Y((i + 1) / N, 3)); ctx.lineTo(x + i * fw / N, Y(i / N, 3)); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  if (wheel && unf > 0.6) {
    const k = 0.5, cx = x + k * fw, cy = Y(k, 1.5), r = h * 0.13 * clamp((unf - 0.6) / 0.4);
    ctx.strokeStyle = WHEEL; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.6; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
    ctx.fillStyle = WHEEL; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, TAU); ctx.fill();
  }
}
function crowd(lt, cheer) {
  // rows of tiny faceless silhouettes, white khadi and darker, getting bigger toward the camera; arms up on 'free'
  const rows = [[1255, 7, 26, '#8C8E9A', '#C9C3B6'], [1310, 10, 34, '#6E6A72', '#D9D2C3'], [1385, 14, 46, '#4E4650', '#E4DCCB'], [1480, 19, 60, '#3A3036', KHADI]];
  rows.forEach(([y, hr, gap, dk, lt2], r) => {
    for (let x = -40 + (r % 2) * gap * 0.5, i = 0; x < W + 40; x += gap, i++) {
      const sid = r * 97 + i, col = rnd(sid) > 0.45 ? lt2 : dk, bob = Math.sin(lt * 3 + sid) * hr * 0.12 * (0.3 + cheer);
      const yy = y + bob + rnd(sid + 5) * hr * 0.8, xx = x + rnd(sid + 9) * gap * 0.3;
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(xx - hr * 1.1, yy - hr * 0.6, hr * 2.2, hr * 4, hr * 0.6); ctx.fill();
      ctx.beginPath(); ctx.arc(xx, yy - hr * 1.5, hr, 0, TAU); ctx.fill();
      if (cheer > 0 && rnd(sid + 2) > 0.45) {
        const up = cheer * (0.8 + 0.2 * Math.sin(lt * 6 + sid)), side = rnd(sid + 4) > 0.5 ? 1 : -1;
        ctx.strokeStyle = col; ctx.lineWidth = hr * 0.55; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(xx + side * hr * 0.9, yy - hr * 0.2); ctx.lineTo(xx + side * hr * (1.2 + 0.4 * up), yy - hr * (0.2 + 2.6 * up)); ctx.stroke();
      }
    }
  });
}
function dawn1947(lt, rise, unf, cheer) {
  P.bg(lt, { bands: [DUSTY, '#B8CAD6', '#DCD6CC', '#F5DDBE', PEACH], sun: [540, 1060, 210], sunCol: '#FBE7B0', horizon: 1240 });
  // soft rays behind the pole once it flies
  if (cheer > 0) {
    ctx.save(); ctx.globalAlpha = 0.16 * cheer; ctx.fillStyle = '#FFF4D6';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + lt * 0.08; ctx.beginPath(); ctx.moveTo(540, 1060); ctx.lineTo(540 + Math.cos(a) * 1400, 1060 + Math.sin(a) * 1400); ctx.lineTo(540 + Math.cos(a + 0.12) * 1400, 1060 + Math.sin(a + 0.12) * 1400); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  P.hills(1170, P.mix(HILLS, PEACH, 0.35), 4, 70);
  // low distant town roofline
  ctx.fillStyle = P.mix(HILLS, '#3A3036', 0.3);
  for (let i = 0; i < 16; i++) { const bx = i * 72 - 20, bh = 30 + rnd(i + 40) * 50; if (Math.abs(bx + 30 - 540) < 90) continue; ctx.fillRect(bx, 1230 - bh, 62, bh + 20); poly([[bx - 6, 1230 - bh], [bx + 31, 1230 - bh - 22], [bx + 68, 1230 - bh]], ctx.fillStyle); }
  ctx.fillStyle = EARTH; ctx.fillRect(-300, 1236, W + 600, H);
  ctx.fillStyle = P.mix(EARTH, '#3A2420', 0.3); ctx.fillRect(-300, 1236, W + 600, 10);
  // the tall pole on a stepped base, rope, and the flag riding up it
  const px = 528, top = 560, base = 1250;
  ctx.fillStyle = '#E8E0CF'; ctx.fillRect(px - 60, base - 24, 120, 24); ctx.fillRect(px - 40, base - 44, 80, 22);
  ctx.fillStyle = '#2A2630'; ctx.fillRect(px - 5, top, 10, base - 44 - top);
  ctx.beginPath(); ctx.arc(px, top - 6, 11, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(42,38,48,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 8, top); ctx.lineTo(px + 8, base - 50); ctx.stroke();
  const fy = lerp(base - 130, top + 6, rise);
  flag(px + 5, fy, 250, 160, lt, unf);
  // birds lifting
  if (cheer > 0) { ctx.strokeStyle = '#3A3036'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { const k = cheer, bx = 120 + i * 62 + Math.sin(i) * 30 + k * 40, by = 980 - k * (160 + i * 40) - i * 22, f = Math.sin(lt * 9 + i) * 10; ctx.beginPath(); ctx.moveTo(bx - 16, by - f); ctx.lineTo(bx, by); ctx.lineTo(bx + 16, by - f); ctx.stroke(); } }
  crowd(lt, cheer);
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 10 ── c1: the ward at night, the one lamp goes out
  const t10 = L(10), t11 = L(11) - 0.2, tOut = t11 - 0.85;
  S('c1-hospital', t10, { cam: [540, 1060], zoom: 0.035, note: 'night indigo, a long low 1930s hospital ward (hipped red-tile roof, arched openings) under dark neem trees; one arched window glows with a warm lamp and spills light on the ground; it dims and goes out near the end (11 JANUARY 1932 / SOME SAY THE 12TH)' }, (lt) => {
    const ko = tOut - t10, fl = 1 + Math.sin(lt * 13) * 0.04 + Math.sin(lt * 7.3) * 0.03;
    const lamp = clamp(fl * (1 - eio(clamp((lt - ko) / 0.55))) - 0.25 * eio(clamp((lt - 0.4) / (ko - 0.4))));
    ward(lt, lamp);
    P.vignette(0.5 + 0.2 * (1 - lamp));
    P.tag('11 JANUARY 1932', 540, 300, lt, 0.25, { bg: '#3E5A88', size: 54 });
    P.tag('SOME SAY THE 12TH', 540, 430, lt, 1.0, { bg: '#5E4A6A', size: 40, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + 0.03, 'whoosh', { gain: 0.1 });
  cue(t10 + 0.8, 'heartbeat', { gain: 0.14, dur: 1.2 });
  cue(tOut + 0.3, 'bell', { gain: 0.18 });

  // 11 ── c2: the memorial pillar on the platform at sunset, a train slides past
  const t12 = L(12) - 0.15, tKodi = Wd('Kodi', 11);
  S('c2-memorial', t11, { cam: [620, 1000], zoom: 0.035, note: 'sunset Tiruppur railway platform: plain tapering stone pillar on a stepped plinth (no statue, no face, no text) with a small saffron/white/green cloth tied round it fluttering (blank centre), two potted cotton plants, a dark train with warm windows slides past behind, low blue-grey hills (KODI KAATHA KUMARAN / THE ONE WHO SAVED THE FLAG)' }, (lt) => {
    platform(lt, 0);
    P.vignette(0.3);
    P.tag('KODI KAATHA KUMARAN', 540, 260, lt, tKodi - t11, { bg: '#2E7D4F', size: 54 });
    P.tag('THE ONE WHO SAVED THE FLAG', 540, 390, lt, tKodi - t11 + 0.6, { bg: '#C0622A', size: 38, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t11 + 0.03, 'whoosh', { gain: 0.12 });
  cue(t11 + 0.2, 'rumble', { gain: 0.12, dur: 2.6 });
  cue(tKodi + 0.02, 'sparkle', { gain: 0.24 });

  // 12 ── c3: 1947, the flag rises over a huge crowd and flies at 'free'
  const tFree = Wd('free', 12), tFlew = Wd('flew', 12), tMap = L(13) - 0.6;
  S('c3-1947', t12, { cam: [540, 820], zoom: 0.04, note: 'bright dawn, huge crowd of tiny faceless silhouettes before a tall far pole; a furled bundle rises up the pole and unfurls at "free" into saffron/white/green with a small navy wheel; crowd raises arms, birds lift (15 YEARS LATER / 1947)' }, (lt) => {
    const fk = tFree - t12;
    const rise = eio(clamp((lt - 0.3) / (fk - 0.5)));
    const unf = clamp((lt - fk + 0.05) / 0.9), cheer = eo(clamp((lt - fk) / 0.7));
    dawn1947(lt, rise, unf, cheer);
    P.vignette(0.18);
    P.tag('15 YEARS LATER', 540, 250, lt, 0.2, { bg: '#C0622A', size: 52 });
    P.tag('1947', 540, 380, lt, tFlew - t12 - 0.4, { bg: WHEEL, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t12 + 0.03, 'slide', { gain: 0.14 });
  cue(tFlew - 0.3, 'swell', { gain: 0.22, dur: 1.2 });
  cue(tFree + 0.02, 'bell', { gain: 0.24 });
  cue(tFree + 0.3, 'sparkle', { gain: 0.2 });

  // 13 ── c4: continuity 20 / 38, next stop Coimbatore (no captions)
  const tAsk = L(14) - 0.2;
  S('c4-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Tiruppur paints in, 20 / 38, next stop Coimbatore (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 20, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 14 ── c5: the fist in near darkness, one shaft of light
  const tLoop = Wd('Tell', 14) - 0.3;
  S('c5-ask', tAsk, { cam: [560, 1000], zoom: 0.03, note: 'fistScene (the dark fist gripping the bunched cream-grey cloth) in near darkness, a single diagonal shaft of light on it, dust motes in the beam (LET GO?)' }, (lt) => {
    fistScene(lt + 0.6, { dark: 0.6 + 0.4 * eo(clamp(lt / 0.4)), shadows: 0.35, wind: 0.5 });
    P.tag('LET GO?', 540, 280, lt, 0.12, { bg: '#7A2A26', size: 64 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.03, 'whoosh', { gain: 0.12 });
  cue(tAsk + 0.15, 'heartbeat', { gain: 0.16, dur: 0.9 });

  // 14b ── c6 LOOP: the light returns, lathi shadows sweep back in, ending on frame 0's state
  S('c6-loop', tLoop, { cam: [560, 1000], zoom: 0.06, note: "LOOP: fistScene again (a1's frame-0 composition), the darkness lifts from the shaft, lathi shadows sweep in; the last frame matches frame 0" }, (lt, d) => {
    // count down so the last frame lands on fistScene(0) = a1's first state
    // a1 opens on fistScene(0.4) with cam [560,1000] and a 1.06 punch: land exactly there (drift 1 + 0.06 at lt = d)
    const k = eio(clamp((lt - 0.05) / (d * 0.75)));
    fistScene(0.4 - (d - lt), { dark: 1 - k, shadows: 0.35 + 0.65 * k, wind: 0.5 + 0.5 * k });
    P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'rumble', { gain: 0.14, dur: 1.6 });
  cue(T.dur - 1.0, 'swell', { gain: 0.18, dur: 0.95 });
}
