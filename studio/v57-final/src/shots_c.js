// v57 part C: lines 10-15 (L(10)=29.182 -> end 49.62). AAZHI 38 #25 Salem: C. Vijayaraghavachariar sues the government.
// c1-sued     cream High Court hall, tall arched windows with green louvres, swinging punkah; three black-robed judges behind a
//             raised teak bench; the lawyer ('speak') in the left foreground; blank papers fanned on the near table
//             (HE SUED / THE SECRETARY OF STATE FOR INDIA)
// c2-verdict  a big brass balance scale in a teak-panelled hall: the chair on one pan, plain silver discs dropping onto the
//             other until the beam settles level as a gavel falls (REMOVAL ILLEGAL / ₹100 + COSTS)
// c3-1920     payoff: saffron evening, plain open-air stage under a cream canopy (no flags), crowd of faceless silhouettes; the
//             same chair glowing at the centre, the older lawyer walks to it (1920 / PRESIDED OVER THE CONGRESS)
// c4-proof    close on a stack of plain silver discs on dark teak; one disc rolls in and spins down flat; warm light rises
//             behind (SMALL MONEY / PROOF THE EMPIRE COULD LOSE)
// c5-map      continuity 25 / 38, next stop Perambalur (nocap)
// c6-ask      the empty chair alone in the dark council hall, one light shaft with dust (WOULD YOU FIGHT BACK?)
// c7-loop     a1Throw again -> frame 0 (rewatch loop)
// Rules: faceless figures, no text on papers, plain silver discs, no flags/emblems/portraits, deterministic (rnd only).
import * as P from './poster.js';
import { chair, lawyer, official, salemTown, a1Throw } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const WALL = '#E9DFC8', TEAK = '#6B4428', LOUVRE = '#4F7A5E', PUNKAH = '#D8CBA8', NIGHT = '#1F2233', EVE = '#F0C98A';
const COAT = '#22252B', GOLD = '#D9A441', TAPE = '#B23A2E', PAPER = '#F3EBD6', SCARLET = '#A7322B', KHAKI = '#C8B48A';
const SILVER = '#CDD2D8', SILVER_DK = '#8E96A0', SILVER_HI = '#E6E9EC', BRASS = '#C99A3E', BRASS_DK = '#8A6524';
const TEAK_DK = '#4A2E1A', TEAK_XDK = '#2A1A10', VIOLET = '#6F6F9A';

function glow(x, y, r, a, rgb = '240,201,138') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function wash(a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
function archPath(x, y, w, h) { // x,y = bottom-left; semicircular top
  const r = w / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h + r); ctx.arc(x + r, y - h + r, r, Math.PI, 0); ctx.lineTo(x + w, y); ctx.closePath();
}
// tall colonial arched window: teak frame, pale glass light, green louvre shutters folded open at the sides
function archWindow(x, y, w, h, light = '#FFF4DA', o = {}) {
  ctx.fillStyle = o.frame || TEAK; archPath(x - 14, y + 14, w + 28, h + 28); ctx.fill();
  ctx.fillStyle = light; archPath(x, y, w, h); ctx.fill();
  ctx.strokeStyle = o.frame || TEAK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y - h + w / 2 - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - h * 0.42); ctx.lineTo(x + w, y - h * 0.42); ctx.stroke();
  if (o.shutters !== false) for (const sx of [x - 14 - w * 0.36, x + w + 14]) {
    ctx.fillStyle = o.louvre || LOUVRE; ctx.fillRect(sx, y - h + w / 2, w * 0.36, h - w / 2 + 14);
    ctx.fillStyle = P.mix(o.louvre || LOUVRE, '#1C2A22', 0.35);
    for (let yy = y - h + w / 2 + 16; yy < y; yy += 22) ctx.fillRect(sx + 8, yy, w * 0.36 - 16, 6);
  }
}
// a soft diagonal light shaft from (x0,y0,width w0) to the floor (x1,y1,width w1)
function shaft(x0, y0, w0, x1, y1, w1, a, col = '255,244,218') {
  const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},${a * 0.25})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0 / 2, y0); ctx.lineTo(x0 + w0 / 2, y0); ctx.lineTo(x1 + w1 / 2, y1); ctx.lineTo(x1 - w1 / 2, y1); ctx.closePath(); ctx.fill();
}
function dust(lt, x0, y0, x1, y1, w, n, seed, a = 0.6) {
  for (let i = 0; i < n; i++) {
    const p = (rnd(i + seed) + lt * 0.03 * (0.5 + rnd(i + seed + 7))) % 1, side = (rnd(i * 2.3 + seed) - 0.5) * w * lerp(0.4, 1, p);
    const x = lerp(x0, x1, p) + side + Math.sin(lt * 0.8 + i) * 8, y = lerp(y0, y1, p) + Math.cos(lt * 0.6 + i * 1.7) * 6;
    ctx.fillStyle = `rgba(255,244,218,${a * (0.4 + 0.6 * Math.abs(Math.sin(lt * 1.3 + i)))})`; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i + 3) * 3, 0, TAU); ctx.fill();
  }
}
// punkah: a cream cloth fan hanging from a teak rail, swinging slowly
function punkah(x, y, w, h, lt, ph = 0) {
  const a = Math.sin(lt * 1.6 + ph) * 0.16;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = TEAK_DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w * 0.35, -400); ctx.lineTo(-w * 0.35, 0); ctx.moveTo(w * 0.35, -400); ctx.lineTo(w * 0.35, 0); ctx.stroke();
  ctx.rotate(a);
  ctx.fillStyle = TEAK; ctx.fillRect(-w / 2 - 10, -8, w + 20, 16);
  ctx.fillStyle = PUNKAH; ctx.fillRect(-w / 2, 8, w, h);
  ctx.fillStyle = P.mix(PUNKAH, '#8A7A58', 0.3); ctx.fillRect(-w / 2, 8 + h - 14, w, 14);
  for (let i = 0; i <= 24; i++) ctx.fillRect(-w / 2 + (i * w) / 24 - 2, 8 + h, 4, 18);
  ctx.restore();
}

// ---------- plain silver discs (NO design) ----------
const KY = 0.43;   // foreshortening of a flat disc seen from above at an angle
function disc(x, y, r, th, o = {}) { // y = bottom of the disc's edge, flat on a surface
  ctx.fillStyle = o.edge || SILVER_DK; ctx.beginPath(); ctx.ellipse(x, y - th / 2 + th / 2, r, r * KY, 0, 0, Math.PI); ctx.lineTo(x - r, y - th); ctx.ellipse(x, y - th, r, r * KY, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.top || SILVER; ctx.beginPath(); ctx.ellipse(x, y - th, r, r * KY, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(2, r * 0.04); ctx.beginPath(); ctx.ellipse(x, y - th, r * 0.84, r * KY * 0.84, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
}
function discStack(x, y, r, th, n, seed = 0) {
  for (let i = 0; i < n; i++) disc(x + (rnd(i + seed) - 0.5) * r * 0.12, y - i * th, r, th);
}

// ---------- c2: the gavel ----------
function gavel(x, y, s, ang) { // x,y = handle grip end; ang 0 = horizontal head pointing left
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(ang);
  ctx.fillStyle = TEAK_DK; ctx.beginPath(); ctx.roundRect(-230, -9, 230, 18, 9); ctx.fill();
  ctx.fillStyle = TEAK; ctx.beginPath(); ctx.roundRect(-290, -60, 90, 120, 18); ctx.fill();
  ctx.fillStyle = BRASS; ctx.fillRect(-286, -42, 82, 10); ctx.fillRect(-286, 32, 82, 10);
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 10 ── c1: before the High Court bench
  const t10 = L(10), tSued = Wd('sued', 10), tSec = Wd('Secretary', 10), t11 = L(11);
  S('c1-sued', t10, { cam: [540, 980], zoom: 0.035, note: 'cream High Court hall, arched windows + louvres, punkah; three judges behind a raised teak bench; the lawyer (speak) left foreground, blank papers fanned on the near table (HE SUED / THE SECRETARY OF STATE FOR INDIA)' }, (lt) => {
    ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
    // high wall: pilasters + windows
    ctx.fillStyle = P.mix(WALL, '#B9A784', 0.35); ctx.fillRect(-300, 120, W + 600, 26);
    for (const px of [40, 540, 1040]) { ctx.fillStyle = P.mix(WALL, '#B9A784', 0.25); ctx.fillRect(px - 34, 140, 68, 1000); }
    archWindow(170, 900, 210, 640); archWindow(700, 900, 210, 640);
    shaft(275, 560, 210, 360, 1240, 420, 0.22); shaft(805, 560, 210, 900, 1240, 420, 0.22);
    // the raised bench: judges seated behind it
    official(330, 1000, 0.95, lt, { kind: 'judge', pose: 'seated' });
    official(540, 990, 1.0, lt, { kind: 'judge', pose: 'seated' });
    official(750, 1000, 0.95, lt, { kind: 'judge', pose: 'seated', flip: true });
    ctx.fillStyle = TEAK_DK; ctx.fillRect(150, 846, 780, 22);
    ctx.fillStyle = TEAK; ctx.fillRect(170, 868, 740, 300);
    ctx.fillStyle = P.mix(TEAK, '#2A1A10', 0.25); for (let i = 0; i < 5; i++) ctx.fillRect(196 + i * 144, 900, 118, 230);
    ctx.fillStyle = P.mix(TEAK, '#D9A441', 0.12); for (let i = 0; i < 5; i++) ctx.fillRect(196 + i * 144, 900, 118, 10);
    // floor
    ctx.fillStyle = P.mix(TEAK, WALL, 0.55); ctx.fillRect(-300, 1168, W + 600, H);
    ctx.fillStyle = P.mix(TEAK, WALL, 0.4); for (let i = 0; i < 8; i++) ctx.fillRect(-300, 1200 + i * i * 9, W + 600, 4);
    punkah(540, 470, 400, 60, lt, 0.4);
    // the lawyer, left foreground, arm raised toward the bench
    lawyer(250, 1500, 1.55, lt, { pose: 'speak' });
    // the near table with his papers fanned out (BLANK), red tape loose
    ctx.fillStyle = TEAK_XDK; ctx.fillRect(470, 1340, 700, 30);
    ctx.fillStyle = TEAK; poly([[500, 1300], [1180, 1300], [1180, 1350], [470, 1350]], TEAK);
    ctx.fillStyle = TEAK_DK; ctx.fillRect(470, 1350, 700, 300);
    const fan = eo(clamp((lt - 0.15) / 0.9));
    for (let i = 0; i < 6; i++) {
      const a = (-0.5 + i * 0.2) * fan + 0.05, cx = 790 + (i - 2.5) * 34 * fan;
      ctx.save(); ctx.translate(cx, 1316); ctx.scale(1, 0.42); ctx.rotate(a);
      ctx.fillStyle = 'rgba(28,26,34,.25)'; ctx.fillRect(-92, -126, 190, 250);
      ctx.fillStyle = i % 2 ? PAPER : P.mix(PAPER, '#D8C9A6', 0.35); ctx.fillRect(-98, -130, 190, 250);
      ctx.restore();
    }
    ctx.strokeStyle = TAPE; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(620, 1330); ctx.bezierCurveTo(660, 1300, 700, 1345, 740, 1322); ctx.stroke();
    P.vignette(0.3);
    P.tag('HE SUED', 540, 215, lt, tSued - t10, { bg: TAPE, size: 64 });
    P.tag('THE SECRETARY OF STATE FOR INDIA', 540, 345, lt, tSec - t10, { bg: COAT, size: 37, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tSued, 'drum', { gain: 0.22 });

  // 11 ── c2: the chair weighed against the silver
  const tIll = Wd('illegal', 11), tHun = Wd('hundred', 11), t12 = L(12);
  S('c2-verdict', t11, { cam: [540, 900], zoom: 0.03, note: 'big brass balance scale in a teak-panelled hall: the chair on the left pan, plain silver discs drop onto the right pan until the beam settles level as a gavel falls (REMOVAL ILLEGAL / ₹100 + COSTS)' }, (lt) => {
    const fI = tIll - t11, fH = tHun - t11;
    const [sx, sy] = P.shk(lt, fI, 10, 0.35);
    ctx.save(); ctx.translate(sx, sy);
    // panelled teak hall, warm pool of light on the scale
    ctx.fillStyle = TEAK_DK; ctx.fillRect(-300, -300, W + 600, H + 600);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = P.mix(TEAK_DK, TEAK, 0.45); ctx.fillRect(-40 + i * 200, 120, 160, 1080); ctx.fillStyle = P.mix(TEAK_DK, '#1A100A', 0.4); ctx.fillRect(-40 + i * 200, 1150, 160, 50); }
    glow(540, 820, 700, 0.42 + 0.12 * eo(clamp((lt - fI) / 0.6)));
    ctx.fillStyle = P.mix(TEAK_XDK, TEAK, 0.25); ctx.fillRect(-300, 1200, W + 600, H);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(540, 1430, 380, 40, 0, 0, TAU); ctx.fill();
    // disc count on the right pan (plain silver discs drop in until the beam levels)
    const N = 11, dropT = (i) => 0.12 + i * ((fI - 0.3) / N);
    let landed = 0; for (let i = 0; i < N; i++) if (lt >= dropT(i) + 0.22) landed++;
    // beam angle: chair side heavy at first, settles level with a damped wobble by 'illegal'
    const k = landed / N;
    let ang = lerp(-0.2, 0, eio(k));
    if (lt > fI - 0.1) { const u = lt - (fI - 0.1); ang = -0.05 * Math.exp(-u * 3) * Math.cos(u * 9); }
    // stand
    ctx.fillStyle = BRASS_DK; ctx.beginPath(); ctx.ellipse(540, 1420, 230, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(540, 1408, 220, 30, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = BRASS_DK; ctx.fillRect(522, 560, 36, 850); ctx.fillStyle = BRASS; ctx.fillRect(522, 560, 16, 850);
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.moveTo(540, 488); ctx.lineTo(566, 560); ctx.lineTo(514, 560); ctx.closePath(); ctx.fill();
    // beam
    const px = 540, py = 590, BL = 300, HANG = 420;
    const ends = [-1, 1].map((sd) => [px + Math.cos(ang) * BL * sd, py + Math.sin(ang) * BL * sd]);
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    ctx.fillStyle = BRASS_DK; ctx.beginPath(); ctx.roundRect(-BL - 12, -10, BL * 2 + 24, 26, 12); ctx.fill();
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.roundRect(-BL - 12, -14, BL * 2 + 24, 18, 9); ctx.fill();
    ctx.restore();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(px, py, 22, 0, TAU); ctx.fill(); ctx.fillStyle = BRASS_DK; ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fill();
    // pointer needle
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillStyle = BRASS_DK; poly([[-7, 0], [0, -110], [7, 0]], BRASS_DK); ctx.restore();
    // pans + chains
    const panR = 140;
    ends.forEach(([ex, ey], j) => {
      const sw = Math.sin(lt * 1.4 + j) * 3, bx = ex + sw, by = ey + HANG;
      ctx.strokeStyle = BRASS_DK; ctx.lineWidth = 4;
      for (const dx of [-panR * 0.9, 0, panR * 0.9]) { ctx.beginPath(); ctx.moveTo(ex, ey + 6); ctx.lineTo(bx + dx, by - (dx === 0 ? 40 : 0)); ctx.stroke(); }
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(ex, ey + 4, 10, 0, TAU); ctx.fill();
      // dish: back rim, load, front bowl
      ctx.fillStyle = BRASS_DK; ctx.beginPath(); ctx.ellipse(bx, by, panR, panR * 0.26, 0, 0, TAU); ctx.fill();
      if (j === 0) chair(bx, by + 6, 0.62, lt, { empty: true });
      else {
        for (let i = 0; i < N; i++) {
          const t0 = dropT(i); if (lt < t0) continue;
          const f = clamp((lt - t0) / 0.22), yy = lerp(by - 520, by + 4 - i * 15, f * f);
          disc(bx + (rnd(i + 4) - 0.5) * 10, yy, 80, 15);
        }
      }
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(bx, by + 4, panR, panR * 0.26, 0, 0, Math.PI); ctx.lineTo(bx - panR * 0.8, by + 4); ctx.ellipse(bx, by + 4, panR * 0.8, panR * 0.22, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
      ctx.fillStyle = BRASS_DK; ctx.beginPath(); ctx.ellipse(bx, by + 34, panR * 0.55, panR * 0.08, 0, 0, Math.PI); ctx.fill();
    });
    // the gavel falls on 'illegal' (right foreground, on a round sound block)
    ctx.fillStyle = TEAK_XDK; ctx.beginPath(); ctx.ellipse(760, 1352, 110, 30, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = TEAK; ctx.fillRect(650, 1322, 220, 30); ctx.beginPath(); ctx.ellipse(760, 1322, 110, 30, 0, 0, TAU); ctx.fill();
    const up = lt < fI - 0.35 ? eo(clamp(lt / 0.6)) : 1 - eo(clamp((lt - (fI - 0.35)) / 0.35)) ;
    const gA = lerp(0.0, -0.75, lt < fI ? up : 0) + (lt >= fI ? Math.exp(-(lt - fI) * 9) * 0.06 * Math.sin((lt - fI) * 40) : 0);
    gavel(1010, 1250, 1.0, gA);
    P.burst(745, 1290, lt, fI, { col: GOLD, r: 200, n: 12 });
    ctx.restore();
    P.vignette(0.45);
    P.tag('REMOVAL ILLEGAL', 540, 215, lt, fI, { bg: TAPE, size: 60 });
    P.tag('₹100 + COSTS', 540, 345, lt, fH, { bg: SILVER, fg: COAT, size: 66, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tIll, 'tock', { gain: 0.5 });
  cue(tHun + 0.02, 'sparkle', { gain: 0.16 });

  // 12 ── c3: 1920, the chair at the centre of the stage
  const tPres = Wd('presided', 12), t13 = L(13);
  S('c3-1920', t12, { cam: [540, 960], zoom: 0.035, note: 'payoff: saffron evening, plain open-air stage with a cream canopy (no flags), crowd of faceless silhouettes; the same chair glowing at centre, the older lawyer walks to it (1920 / PRESIDED OVER THE CONGRESS)' }, (lt, d) => {
    const fP = tPres - t12;
    P.bg(lt, { bands: ['#D98A52', '#E6A764', EVE, '#F4DCAA'], sun: [540, 760, 170], sunCol: '#FBE3A1', horizon: 1160 });
    // far town + trees (silhouettes, no buildings of worship)
    ctx.fillStyle = P.mix(VIOLET, EVE, 0.35); ctx.beginPath(); ctx.moveTo(-300, 1100);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, 1010 + Math.sin(x * 0.006) * 40 + Math.sin(x * 0.017) * 14); ctx.lineTo(W + 300, 1300); ctx.lineTo(-300, 1300); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) { ctx.fillStyle = P.mix('#3F5E3A', EVE, 0.45); ctx.beginPath(); ctx.arc(-20 + i * 140 + rnd(i) * 40, 1060 + rnd(i + 3) * 20, 50 + rnd(i + 8) * 30, 0, TAU); ctx.fill(); }
    // the stage platform
    ctx.fillStyle = P.mix(TEAK, EVE, 0.15); ctx.fillRect(130, 1080, 820, 26);
    ctx.fillStyle = P.mix(TEAK_DK, EVE, 0.1); ctx.fillRect(140, 1106, 800, 110);
    ctx.fillStyle = '#F1E6CC'; ctx.fillRect(140, 1106, 800, 18);
    // canopy: four thin poles + flat cream roof with a plain scalloped valance (no flags, no emblem)
    ctx.fillStyle = P.mix(TEAK, EVE, 0.1); for (const x of [160, 400, 680, 920]) ctx.fillRect(x - 7, 640, 14, 446);
    ctx.fillStyle = '#E9DCBE'; poly([[100, 650], [980, 650], [920, 580], [160, 580]], '#E9DCBE');
    ctx.fillStyle = '#F6EEDA'; ctx.fillRect(100, 650, 880, 42);
    ctx.beginPath(); ctx.moveTo(100, 692); for (let i = 0; i < 16; i++) { const x = 100 + i * 55; ctx.quadraticCurveTo(x + 27.5, 736, x + 55, 692); } ctx.closePath(); ctx.fill();
    // the chair, now glowing, at the centre
    const gl = 0.6 + 0.4 * eo(clamp((lt - fP + 0.3) / 0.8));
    glow(540, 960, 360, 0.35 * gl, '255,214,130');
    chair(540, 1082, 0.92, lt, { glow: gl, empty: true });
    // the lawyer, older, a little stooped, walking to it
    const wk = eio(clamp((lt - 0.1) / (fP + 0.6))), lx = lerp(240, 385, wk);
    lawyer(lx, 1082, 0.74, lt, { pose: wk < 0.98 ? 'walk' : 'stand', old: 1 });
    // the crowd: rows of faceless heads + shoulders from behind, swaying gently
    const rows = [[1250, 0.55, '#5A4A5E'], [1330, 0.7, '#4A3B4E'], [1430, 0.9, '#3A2D3E'], [1560, 1.15, '#2B2130']];
    rows.forEach(([y, s, col], r) => {
      const gap = 92 * s, n = Math.ceil((W + 300) / gap);
      for (let i = 0; i < n; i++) {
        const x = -120 + i * gap + (r % 2) * gap * 0.5 + rnd(i + r * 30) * 20, yy = y + Math.sin(lt * 1.5 + i * 0.9 + r) * 4 * s + rnd(i * 3 + r) * 14;
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, yy + 80 * s, 58 * s, 60 * s, 0, Math.PI, 0); ctx.lineTo(x + 58 * s, yy + 300 * s); ctx.lineTo(x - 58 * s, yy + 300 * s); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(x, yy + 18 * s, 27 * s, 0, TAU); ctx.fill();
      }
    });
    P.vignette(0.3);
    P.tag('1920', 540, 215, lt, 0.2, { bg: COAT, size: 72 });
    P.tag('PRESIDED OVER THE CONGRESS', 540, 345, lt, fP, { bg: TAPE, size: 44, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tPres, 'swell', { gain: 0.24, dur: 2.2 });

  // 13 ── c4: small money, proof
  const tProof = Wd('Proof', 13), tMap = L(14) - 0.6;
  S('c4-proof', t13, { cam: [540, 1050], zoom: 0.035, note: 'aftershock: close on a stack of plain silver discs on dark teak; one disc rolls in and spins down flat; warm light rises behind (SMALL MONEY / PROOF THE EMPIRE COULD LOSE)' }, (lt, d) => {
    const fP = tProof - t13, rise = eio(clamp((lt - 0.3) / (d - 0.5)));
    ctx.fillStyle = P.mix('#1E1510', '#5A3A22', rise * 0.6); ctx.fillRect(-300, -300, W + 600, H + 600);
    glow(540, 900, lerp(500, 1000, rise), lerp(0.15, 0.65, rise), '240,201,138');
    // table surface
    const TY = 960;
    ctx.fillStyle = P.mix(TEAK_XDK, TEAK, 0.35 + 0.25 * rise); ctx.fillRect(-300, TY, W + 600, H);
    ctx.fillStyle = P.mix(TEAK_XDK, GOLD, 0.15 + 0.2 * rise); ctx.fillRect(-300, TY, W + 600, 6);
    ctx.strokeStyle = `rgba(42,26,16,.5)`; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const y = TY + 40 + i * i * 12; ctx.beginPath(); ctx.moveTo(-300, y); ctx.bezierCurveTo(300, y + 10, 700, y - 10, W + 300, y + 6); ctx.stroke(); }
    // the stack
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(380, 1200, 215, 80, 0, 0, TAU); ctx.fill();
    discStack(370, 1190, 185, 32, 9, 11);
    // the rolling disc: 3D circle, normal n = (sin th cos ps, cos th, sin th sin ps)
    const R = 135, al = 0.45, rollEnd = 1.1;
    let cx, th, ps;
    if (lt < rollEnd) { const u = eo(clamp(lt / rollEnd)); cx = lerp(1250, 760, u); th = Math.PI / 2 - 0.12 * u; ps = 0.45; }
    else { const u = clamp((lt - rollEnd) / Math.max(0.6, fP - rollEnd + 0.4)); cx = 760 - 30 * eo(u); th = (Math.PI / 2 - 0.12) * (1 - eio(u)); ps = 0.45 + 14 * u * u; }
    const cz = 120, Y = R * Math.sin(th);   // centre height
    const n = [Math.sin(th) * Math.cos(ps), Math.cos(th), Math.sin(th) * Math.sin(ps)];
    // basis vectors in the disc plane
    let a = [n[1], -n[0], 0]; const al2 = Math.hypot(...a) || 1; a = a.map((v) => v / al2);
    if (Math.hypot(n[0], n[1]) < 1e-3) a = [1, 0, 0];
    const b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
    const proj = (X, Yy, Z) => [cx + X, TY + 230 - Yy * Math.cos(al) + Z * Math.sin(al)];
    const ring = (off) => { const pts = []; for (let i = 0; i < 48; i++) { const q = (i / 48) * TAU, c = Math.cos(q) * R, s = Math.sin(q) * R; pts.push(proj(a[0] * c + b[0] * s + n[0] * off, Y + a[1] * c + b[1] * s + n[1] * off, cz + a[2] * c + b[2] * s + n[2] * off)); } return pts; };
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.3)'; const sh = proj(0, 0, cz); ctx.beginPath(); ctx.ellipse(sh[0], sh[1], R * (0.4 + 0.6 * Math.cos(th)) + 20, R * KY * 0.7, 0, 0, TAU); ctx.fill();
    const faceTowardCam = (-n[1] * Math.cos(al) * -1 + n[2] * Math.sin(al)) >= 0;
    const back = ring(-7), front = ring(7);
    const [r1, r2] = faceTowardCam ? [back, front] : [front, back];
    poly(r1, SILVER_DK);
    for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; poly([r1[i], r1[j], r2[j], r2[i]], SILVER_DK); }
    poly(r2, SILVER);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = SILVER_HI; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 4; i < 18; i++) { const p = r2[i]; i === 4 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); ctx.restore();
    if (lt > fP - 0.1 && lt < fP + 0.8) glow(cx, TY + 200, 260, 0.35 * (1 - clamp((lt - fP) / 0.8)), '255,240,200');
    P.vignette(0.4);
    P.tag('SMALL MONEY', 540, 215, lt, 0.2, { bg: SILVER, fg: COAT, size: 62 });
    P.tag('PROOF THE EMPIRE COULD LOSE', 540, 345, lt, fP, { bg: TAPE, size: 44, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tProof, 'sparkle', { gain: 0.22 });

  // 14 ── c5: continuity map (captions off)
  const tAsk = L(15) - 0.3;
  S('c5-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Salem paints in, 25 / 38, next stop Perambalur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 25, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // 15 ── c6: the empty chair in the dark hall
  const tLoop = Wd('back', 15) + 0.25;
  S('c6-ask', tAsk, { cam: [540, 1000], zoom: 0.035, note: 'the empty council chair alone in the dark council hall, one light shaft with dust (WOULD YOU FIGHT BACK?)' }, (lt) => {
    ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600);
    archWindow(150, 980, 220, 600, '#C9CCE0', { frame: '#141626', louvre: '#2C3B3A' });
    ctx.fillStyle = '#171927'; ctx.fillRect(-300, 1180, W + 600, H);
    shaft(260, 700, 230, 600, 1330, 520, 0.3, '210,214,236');
    ctx.fillStyle = 'rgba(210,214,236,.18)'; ctx.beginPath(); ctx.ellipse(600, 1330, 300, 70, 0, 0, TAU); ctx.fill();
    dust(lt, 260, 720, 600, 1300, 300, 40, 3, 0.55);
    chair(600, 1330, 1.25, lt, { empty: true, light: 0.5, shade: 0.35 });
    P.vignette(0.55);
    P.tag('WOULD YOU FIGHT BACK?', 540, 230, lt, 0.12, { bg: TAPE, size: 60 });
    P.grain(); P.border();
  });

  // 15b ── c7 LOOP: the a1 throw again, so the end cuts straight back into frame 0
  S('c7-loop', tLoop, { cam: [540, 900], zoom: 0.06, note: "LOOP: a1Throw again (frame 0's composition): the chair flung out of the arched doorway into the storm -> rewatch loop" }, (lt, d) => {
    const r = d - lt, A = 0.5;
    a1Throw(-A * (1 - Math.exp(-r / A))); P.grain(); P.border();
  });
  cue(tLoop, 'whoosh', { gain: 0.14 });
}
