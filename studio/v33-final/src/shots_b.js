// Part B: lines 4-7 (L(4) .. L(8)): the Dutch land at Colachel, Travancore strikes back, the Dutch give up,
// the prisoners are marched off, one Flemish captain is singled out, the king spares him and THE COLOUR SWITCH
// (navy -> crimson) makes him commander.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- local shapes ----------
// waving horizontal-striped flag; (x,y) = top-left at the pole, w wide, each stripe sh tall
function stripeFlag(x, y, w, sh, cols, lt, amp = 8) {
  cols.forEach((c, i) => {
    ctx.beginPath();
    const y0 = y + i * sh;
    for (let k = 0; k <= 10; k++) { const xx = x + (k / 10) * w; ctx.lineTo(xx, y0 + Math.sin(lt * 6 - k * 0.7) * amp * (k / 10)); }
    for (let k = 10; k >= 0; k--) { const xx = x + (k / 10) * w; ctx.lineTo(xx, y0 + sh + 1 + Math.sin(lt * 6 - k * 0.7) * amp * (k / 10)); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
}
const DUTCH = [G.orange, G.cream, G.navy];
// Dutch flag on a pole planted at (x, y=ground), pole height h; down 0..1 lowers the flag to the ground
function dutchPole(x, y, h, lt, down = 0, s = 1) {
  ctx.fillStyle = G.ink; ctx.fillRect(x - 5 * s, y - h, 10 * s, h);
  ctx.beginPath(); ctx.arc(x, y - h, 10 * s, 0, TAU); ctx.fill();
  const top = lerp(y - h + 10 * s, y - 100 * s, eio(clamp(down)));
  stripeFlag(x + 5 * s, top, 170 * s, 30 * s, DUTCH, lt, 9 * s * (1 - down * 0.7));
}
// a musket lying / falling: pivot at (x,y), angle a (0 = upright)
function musket(x, y, a, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = G.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -170 * s); ctx.stroke();
  ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(12 * s, 0); ctx.lineTo(6 * s, -60 * s); ctx.lineTo(-6 * s, -60 * s); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// small rowing boat with n faceless navy soldiers, oars stroking
function boat(x, y, s, lt, n = 4) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 2.4 + x * 0.01) * 6 * s); ctx.scale(s, s);
  for (let i = 0; i < n; i++) P.person(-110 + i * 72, 0, 0.42, { col: G.navy, hat: 'tricorn', t: lt });
  const st = Math.sin(lt * 5);
  ctx.strokeStyle = G.lateriteDk; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const ox of [-80, 60]) { ctx.beginPath(); ctx.moveTo(ox, -60); ctx.lineTo(ox - 70 - st * 40, 40); ctx.stroke(); }
  ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.moveTo(-190, -50); ctx.lineTo(190, -60); ctx.quadraticCurveTo(170, 30, 120, 30); ctx.lineTo(-140, 30); ctx.quadraticCurveTo(-180, 20, -190, -50); ctx.fill();
  ctx.fillStyle = G.orange; ctx.fillRect(-180, -46, 360, 10);
  ctx.restore();
}
function anchor(x, y0, y1, p, s = 1) {
  if (p <= 0) return; const y = lerp(y0, y1, eo(clamp(p)));
  ctx.strokeStyle = G.ink; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = G.ink; ctx.fillRect(-4, 0, 8, 50); ctx.fillRect(-20, 6, 40, 7);
  ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 30, 24, 0.15, Math.PI - 0.15); ctx.stroke(); ctx.restore();
}
// rotating sun rays (gouache wedges)
function rays(x, y, r, lt, n = 16, col = G.sunHot, a = 0.5) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.translate(x, y); ctx.rotate(lt * 0.35);
  for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, w = TAU / n * 0.42; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0 - w) * r, Math.sin(a0 - w) * r); ctx.lineTo(Math.cos(a0 + w) * r, Math.sin(a0 + w) * r); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// four-point sparkle that twinkles over ~0.8 s from t0
function spark(x, y, r, lt, t0, col = G.cream) {
  const k = lt - t0; if (k < 0 || k > 0.8) return; const a = Math.sin(clamp(k / 0.8) * Math.PI), rr = r * (0.4 + a * 0.8);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.translate(x, y); ctx.rotate(k * 1.5);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = (i / 8) * TAU, q = i % 2 ? rr * 0.2 : rr; ctx.lineTo(Math.cos(ang) * q, Math.sin(ang) * q); } ctx.closePath(); ctx.fill(); ctx.restore();
}
// dark overlay with a spotlight cone from (sx,sy) down to an ellipse at (x,y)
function spotlight(sx, sy, x, y, rw, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#0C0F1C';
  ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600);
  ctx.moveTo(sx - 40, sy); ctx.lineTo(sx + 40, sy); ctx.lineTo(x + rw, y); ctx.ellipse(x, y, rw, rw * 0.22, 0, 0, Math.PI); ctx.lineTo(x - rw, y); ctx.closePath();
  ctx.fill('evenodd'); ctx.restore();
  ctx.save(); ctx.globalAlpha = a * 0.22; ctx.fillStyle = G.sun; ctx.beginPath(); ctx.moveTo(sx - 40, sy); ctx.lineTo(sx + 40, sy); ctx.lineTo(x + rw, y); ctx.lineTo(x - rw, y); ctx.closePath(); ctx.fill(); ctx.restore();
}
// crimson spear tips + pennants rising over a crest
function spearLine(x0, x1, y, rise, lt, n = 14) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1)) + rnd(i + 3) * 20, yy = y - rise * (120 + rnd(i) * 70) + Math.sin(lt * 4 + i) * 6;
    P.person(x - 50, yy + 330, 0.5, { col: i % 2 ? G.crimson : G.crimsonDk, spear: true, t: lt + i });
    if (i % 3 === 0 && rise > 0.15) stripeFlag(x + 4, yy + 10, 70, 20, [G.crimson, G.crimsonDk], lt + i, 6);
  }
}
const shake = (fn, dx, dy) => { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); };

export function buildB(add, cue) {
  const t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7);

  // B1 ---- Dutch ships slide in and anchor, boats row for the shore, LANDED
  const tLanded = Wd('landed', 4), b2 = Wd('soldiers', 4) - 0.05;
  add({ id: 'b1-anchor', at: t4, cam: [540, 1000], zoom: 0.08, note: 'Dutch ships slide in + drop anchor, boats row ashore; LANDED', draw: (lt, d) => {
    P.bg(lt, { sun: [300, 560, 170] });
    P.hills(930, G.hill1, 3, 50);
    P.sea(960, lt, { cols: [G.sea2, G.sea1], amp: 10, gap: 120 });
    const sx1 = lerp(1300, 420, eo(clamp(lt / 0.8))), sx2 = lerp(1500, 820, eo(clamp((lt - 0.1) / 0.8)));
    P.ship(sx2, 1000, 0.55, lt); P.ship(sx1, 1080, 0.8, lt);
    anchor(sx1 + 170, 1010, 1180, (lt - 0.55) / 0.35, 0.9);
    P.sea(1160, lt, { cols: [G.sea1, G.sea0], amp: 14, gap: 130 });
    boat(lerp(820, 540, eio(clamp(lt / d))), 1330, 1, lt, 4);
    boat(lerp(240, 60, eio(clamp(lt / d))), 1250, 0.7, lt + 1, 3);
    P.tag('LANDED', 540, 330, lt, tLanded - t4, { size: 64 });
    P.grain(); P.border();
  } });
  cue(t4, 'slide', { gain: 0.8 }); cue(t4 + 0.6, 'plop', { gain: 0.6 }); cue(t4 + 0.2, 'bubbles', { gain: 0.4, dur: 1 }); cue(tLanded, 'pop');

  // B2 ---- soldiers march up the beach, a cannon is hauled ashore
  const tGuns = Wd('guns', 4), b3 = Wd('colachel', 4) - 0.05;
  add({ id: 'b2-soldiers', at: b2, cam: [540, 1150], zoom: 0.1, note: 'navy soldier rows march ashore, flag planted, cannon hauled in', draw: (lt, d) => {
    P.bg(lt, { bands: P.DAY, sun: [820, 420, 150] });
    P.sea(760, lt, { cols: [G.sea2, G.sea1], amp: 10, gap: 80 });
    P.beach(960, lt);
    boat(140, 1000, 0.8, lt, 2);
    dutchPole(880, 1180, 420, lt, 0, 0.9);
    const p = lt * 140;
    P.row(lerp(-100, 120, eo(clamp(lt / 0.6))) + p * 0.6, 1200, 5, 130, 0.55, { col: G.navy, hat: 'tricorn', gun: true, pose: 'march' }, lt);
    P.row(lerp(-300, -40, eo(clamp(lt / 0.5))) + p, 1440, 4, 190, 0.8, { col: G.navy, hat: 'tricorn', gun: true, pose: 'march' }, lt + 0.3);
    const kg = clamp((lt - (tGuns - b2) + 0.15) / 0.7), cx = lerp(1350, 760, eo(kg));
    if (kg > 0) { P.cannon(cx, 1380, 0.9, -0.15, 0); P.person(cx + 200, 1440, 0.7, { col: G.navy, hat: 'tricorn', pose: 'march', t: lt, flip: true }); }
    P.grain(); P.border();
  } });
  cue(b2, 'drum', { gain: 0.7, dur: 1.1 }); cue(tGuns + 0.4, 'thud', { gain: 0.8 });

  // B3 ---- siege: cannons on the beach fire at the laterite fort on the headland; COLACHEL
  const tFire = [0.25, 0.75, 1.1];
  add({ id: 'b3-siege', at: b3, cam: [500, 1000], zoom: 0.08, note: 'Dutch cannons fire at the Travancore fort; COLACHEL', draw: (lt, d) => {
    let dx = 0, dy = 0; for (const f of tFire) { const [a, b] = P.shk(lt, f, 14, 0.35); dx += a; dy += b; }
    P.bg(lt, { sun: [780, 520, 160] });
    shake(() => {
      P.hills(820, G.hill1, 1.5, 70);
      ctx.fillStyle = G.hill2; ctx.beginPath(); ctx.moveTo(-300, 1100); ctx.lineTo(-300, 820); ctx.quadraticCurveTo(250, 740, 560, 1000); ctx.lineTo(560, 1100); ctx.fill();
      P.fort(250, 860, 0.6);
      stripeFlag(252, 640, 90, 26, [G.crimson, G.crimsonDk], lt, 6);
      for (const f of tFire) P.burst(170 + rnd(f * 9) * 200, 720 + rnd(f * 3) * 80, lt, f + 0.18, { col: G.orange, r: 150 });
      P.sea(980, lt, { cols: [G.sea1, G.sea0], amp: 10, gap: 90 });
      P.beach(1180, lt);
      for (const [i, cx] of [[0, 640], [1, 900]]) {
        let fire = 0; for (const f of tFire) if (lt >= f + i * 0.08 && lt < f + i * 0.08 + 0.6) fire = (lt - f - i * 0.08) / 0.6;
        ctx.save(); ctx.translate(cx + (fire > 0 ? (1 - fire) * 14 : 0), 1330 - i * 60); ctx.scale(-1, 1); P.cannon(0, 0, 1 - i * 0.2, -0.28, fire); ctx.restore();
      }
      P.person(960, 1440, 0.62, { col: G.navy, hat: 'tricorn', pose: 'raise', t: lt, flip: true });
    }, dx, dy);
    P.tag('COLACHEL', 540, 250, lt, 0.08, { size: 64, bg: G.navy });
    P.grain(); P.border();
  } });
  for (const f of tFire) { cue(b3 + f, 'slam', { gain: 0.8 }); cue(b3 + f + 0.05, 'rumble', { gain: 0.5, dur: 0.6 }); }
  cue(b3 + 0.08, 'tock');

  // B4 ---- AUGUST 1741 title; Travancore spears rise over the hills; TRAVANCORE; ends in a crimson brush wipe
  const tTrav = Wd('travancore', 5), b5 = Wd('struck', 5) - 0.17;
  add({ id: 'b4-august', at: t5, cam: [540, 700], zoom: 0.1, note: 'AUGUST 1741 title; crimson spears rise over the crest; wipe', draw: (lt, d) => {
    P.bg(lt, { sun: [540, 760, 260], bands: [G.sky1, G.sky2, G.sky3, G.crimsonDk] });
    rays(540, 760, 900, lt, 18, G.sun, 0.18);
    const k = P.inn(lt, 0.05, 0.4), k2 = P.inn(lt, 0.25, 0.4);
    P.title('AUGUST', lerp(-400, 540, k), 330, 150, G.cream);
    P.title('1741', lerp(1500, 540, k2), 500, 190, G.gold);
    P.hills(1180, G.hill2, 4, 80);
    spearLine(60, 1020, 1120, P.inn(lt, tTrav - t5 - 0.2, 0.5), lt);
    P.hills(1260, G.palmDk, 7, 60);
    P.palm(130, 1420, 0.9, lt); P.palm(980, 1440, 0.8, lt + 1);
    P.tag('TRAVANCORE', 540, 1000, lt, tTrav - t5, { size: 58 });
    P.brushWipe(clamp((lt - (d - 0.32)) / 0.32) * 0.62, G.crimson);
    P.grain(); P.border();
  } });
  cue(t5, 'whoosh'); cue(t5 + 0.3, 'tock'); cue(tTrav, 'pop'); cue(tTrav - 0.1, 'drum', { gain: 0.8, dur: 0.6 }); cue(b5 - 0.3, 'zip');

  // B5 ---- crimson army sweeps in from the left, cannon bursts; STRUCK BACK
  const tDutch = Wd('dutch', 5) - 0.05;
  const hits5 = [0.3, 0.65];
  add({ id: 'b5-strike', at: b5, cam: [540, 1100], zoom: 0.1, note: 'crimson army sweeps in from the left, bursts; STRUCK BACK', draw: (lt, d) => {
    let dx = 0, dy = 0; for (const f of hits5) { const [a, b] = P.shk(lt, f, 16, 0.35); dx += a; dy += b; }
    P.bg(lt, { sun: [860, 520, 150] });
    shake(() => {
      P.hills(880, G.hill1, 2, 60);
      P.sea(900, lt, { cols: [G.sea1], amp: 8 });
      P.beach(1060, lt);
      P.row(900, 1200, 3, 110, 0.5, { col: G.navy, hat: 'tricorn', gun: true, t: lt, flip: true }, lt);
      P.burst(880, 1030, lt, hits5[0], { col: G.orange, r: 200 }); P.burst(1000, 1180, lt, hits5[1], { col: G.sunHot, r: 180 });
      const sw = lerp(-700, 0, eo(clamp(lt / 0.75)));
      P.row(sw - 40 + lt * 60, 1260, 5, 140, 0.62, { col: G.crimson, spear: true, pose: 'march' }, lt);
      P.row(sw - 160 + lt * 90, 1450, 4, 190, 0.85, { col: G.crimson, spear: true, pose: 'march' }, lt + 0.2);
    }, dx, dy);
    P.tag('STRUCK BACK', 540, 330, lt, 0.12, { size: 66 });
    P.brushWipe(0.62 + lt * 2.6, G.crimson);
    P.grain(); P.border();
  } });
  for (const f of hits5) { cue(b5 + f, 'slam', { gain: 0.75 }); } cue(b5 + 0.1, 'drum', { gain: 0.9, dur: 0.9 }); cue(b5 + 0.12, 'pop');

  // B6 ---- the Dutch flag lowers, muskets drop, men kneel; GAVE UP
  const tGave = Wd('gave', 5), tUp = Wd('up', 5), b7 = Wd('men', 5) - 0.05;
  add({ id: 'b6-gaveup', at: tDutch, cam: [600, 1050], zoom: 0.1, note: 'Dutch flag lowers, muskets drop, navy soldiers kneel; GAVE UP', draw: (lt, d) => {
    const kg = tGave - tDutch, kneelT = tUp - tDutch;
    P.bg(lt, { bands: [G.sky2, G.sky3, '#B6553A'], sun: [300, 700, 140] });
    P.sea(860, lt, { cols: [G.sea1, G.sea0], amp: 8, gap: 80 });
    P.beach(1020, lt);
    dutchPole(820, 1120, 560, lt, (lt - 0.05) / 0.9, 1);
    const xs = [200, 380, 560, 740];
    xs.forEach((x, i) => {
      const td = kg - 0.1 + i * 0.07, fa = clamp((lt - td) / 0.35);
      const kneeling = lt > kneelT + i * 0.05;
      P.person(x, 1400 + (kneeling ? 0 : 0), 0.78, { col: G.navy, hat: 'tricorn', pose: kneeling ? 'kneel' : 'stand', t: lt });
      if (fa <= 0) musket(x + 118, 1400 - 130, 0, 0.9);
      else musket(x + 118 + fa * 30, lerp(1400 - 130, 1440, eob(fa)), eo(fa) * 1.45, 0.9);
    });
    P.person(1010, 1440, 0.8, { col: G.crimson, spear: true, flip: true, t: lt });
    P.tag('GAVE UP', 540, 300, lt, kg, { size: 76, bg: G.navy });
    P.grain(); P.border();
  } });
  cue(tDutch, 'slide', { gain: 0.6 }); cue(tGave - 0.05, 'tock'); cue(tGave + 0.05, 'tock'); cue(tGave + 0.15, 'tock'); cue(tGave, 'pop'); cue(tUp, 'thud', { gain: 0.7 });

  // B7 ---- prisoners marched off in a roped line, crimson guards; PRISONERS
  const tPris = Wd('prisoners', 5);
  add({ id: 'b7-prisoners', at: b7, cam: [540, 1100], zoom: 0.08, note: 'roped line of navy prisoners marched off by crimson guards; PRISONERS', draw: (lt, d) => {
    P.bg(lt, { sun: [760, 600, 200] });
    P.hills(900, G.hill1, 5, 60);
    const pan = -lt * 110;
    P.hills(1010, G.hill2, 8, 50);
    P.palm(900 + pan * 0.4, 1060, 0.6, lt); P.palm(150 + pan * 0.4, 1040, 0.5, lt + 2);
    P.beach(1060, lt);
    // back line
    P.row(1200 + pan - lt * 70, 1170, 7, 115, 0.42, { col: G.navy, hat: 'tricorn', pose: 'march', flip: true }, lt);
    // front roped line
    const x0 = 140 + pan * 0.3 - lt * 90, gap = 175, s = 0.72;
    ctx.strokeStyle = G.lateriteDk; ctx.lineWidth = 6; ctx.beginPath();
    for (let i = 0; i < 6; i++) { const x = x0 + i * gap; ctx.lineTo(x - 40, 1400 - 175); ctx.quadraticCurveTo(x + 40, 1400 - 140, x + gap - 40, 1400 - 175); } ctx.stroke();
    for (let i = 0; i < 6; i++) P.person(x0 + i * gap, 1400, s, { col: G.navy, hat: 'tricorn', pose: 'march', flip: true, t: lt + i * 0.13 });
    P.person(x0 - 170, 1440, 0.8, { col: G.crimson, spear: true, pose: 'march', flip: true, t: lt });
    P.person(x0 + 6 * gap + 20, 1440, 0.8, { col: G.crimson, spear: true, pose: 'march', flip: true, t: lt + 0.3 });
    P.tag('PRISONERS', 540, 330, lt, tPris - b7, { size: 66, bg: G.navy });
    P.grain(); P.border();
  } });
  for (let k = 0; k < 4; k++) cue(b7 + 0.1 + k * 0.55, 'drum', { gain: 0.5, dur: 0.3 }); cue(tPris, 'pop');

  // B8 ---- dusk; the line walks on, a spotlight-sun singles out one navy figure with an orange sash; FLEMISH CAPTAIN
  const tFlem = Wd('flemish', 6), b9 = Wd('captain', 6) - 0.05;
  add({ id: 'b8-spotlight', at: t6, cam: [540, 1150], zoom: 0.12, note: 'spotlight from the sun picks one prisoner out of the line; FLEMISH CAPTAIN', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky3, '#9C4636', '#5A2E3A'], sun: [540, 330, 120], sunCol: G.sunHot });
    P.sea(900, lt, { cols: ['#2D5A6E', G.sea0], amp: 8, gap: 70 });
    P.beach(1060, lt);
    const walk = -lt * 160;
    [-480, -300, -130, 220, 390, 560].forEach((o, i) => P.person(540 + o + walk, 1400, 0.66, { col: G.navy, hat: 'tricorn', pose: 'march', flip: true, t: lt + i * 0.13 }));
    const stop = clamp(lt / 0.4);
    P.person(540 + walk * (1 - stop) * 0.2, 1400, 0.7, { col: G.navy, hat: 'tricorn', sash: G.orange, pose: stop < 1 ? 'march' : 'stand', flip: true, t: lt });
    spotlight(540, 330, 540, 1405, 150, 0.6 * P.inn(lt, 0.05, 0.35));
    spark(540, 1110, 60, lt, 0.3, G.sun);
    P.tag('FLEMISH CAPTAIN', 540, 760, lt, tFlem - t6, { size: 56, bg: G.orange, fg: G.ink });
    P.grain(); P.border();
  } });
  cue(t6, 'swell', { gain: 0.45, dur: 0.8 }); cue(t6 + 0.3, 'bell', { gain: 0.5 }); cue(tFlem, 'pop');

  // B9 ---- hero shot: the captain big against the sun, sash and flag fluttering, sea planes sliding
  const b10 = Wd('de', 6) - 0.1;
  add({ id: 'b9-captain', at: b9, cam: [540, 900], zoom: 0.1, note: 'the Flemish captain, navy coat + orange sash + tricorn, against a big sun', draw: (lt, d) => {
    P.bg(lt, { sun: [540, 660, 300], bands: [G.sky1, G.sky2, G.sky3] });
    rays(540, 660, 800, lt, 14, G.sun, 0.22);
    const sl = P.inn(lt, 0, 0.6);
    ctx.save(); ctx.translate(lerp(200, 0, sl), 0); P.hills(1060, G.hill1, 9, 60); P.ship(880, 1050, 0.45, lt); ctx.restore();
    P.sea(1080, lt, { cols: [G.sea2, G.sea1], amp: 10, gap: 90 });
    ctx.save(); ctx.translate(lerp(-260, 0, sl), 0); P.beach(1260, lt); P.palm(80, 1340, 1.1, lt); ctx.restore();
    const s = 1.5, y = 1440 - (1 - sl) * 40;
    P.person(560, y, s, { col: G.navy, hat: 'tricorn', sash: G.orange, t: lt, flip: true });
    // sash tail fluttering
    stripeFlag(560 + 40 * s, y - 165 * s, 90, 18, [G.orange], lt * 1.3, 10);
    P.grain(); P.border();
  } });
  cue(b9, 'whoosh', { gain: 0.6 });

  // B10 ---- DE LANNOY: led between two crimson guards toward the king's laterite fort
  const b11 = Wd('king', 7) - 0.1;
  add({ id: 'b10-name', at: b10, cam: [540, 900], zoom: 0.1, note: 'DE LANNOY tag; captain led between crimson guards toward the fort gate', draw: (lt, d) => {
    P.bg(lt, { sun: [820, 480, 150] });
    P.hills(1000, G.hill1, 6, 50);
    P.fort(540, 1110, 0.95);
    stripeFlag(543, 750, 110, 30, [G.crimson, G.crimsonDk], lt, 7);
    ctx.fillStyle = G.sandDk; ctx.fillRect(-300, 1100, W + 600, 30);
    ctx.fillStyle = G.sand; ctx.fillRect(-300, 1130, W + 600, H);
    const adv = lt * 50, s = 0.95 + lt * 0.05;
    P.person(330, 1440 - adv * 0.3, 0.9 * s, { col: G.crimson, spear: true, pose: 'march', t: lt });
    P.person(560, 1450 - adv * 0.3, 1.0 * s, { col: G.navy, hat: 'tricorn', sash: G.orange, pose: 'march', t: lt + 0.4 });
    P.person(790, 1440 - adv * 0.3, 0.9 * s, { col: G.crimson, spear: true, pose: 'march', t: lt + 0.2, flip: true });
    P.tag('DE LANNOY', 540, 300, lt, 0.08, { size: 84, bg: G.navy });
    P.grain(); P.border();
  } });
  cue(b10 + 0.08, 'pop', { gain: 0.9 }); cue(b10 + 0.1, 'drum', { gain: 0.5, dur: 1 });

  // B11 ---- the king and the kneeling captain face each other; NOT EXECUTED
  const tExec = Wd('execute', 7), tMade = Wd('made', 7), b12 = tMade - 0.3;
  add({ id: 'b11-mercy', at: b11, cam: [540, 1100], zoom: 0.08, note: 'crowned crimson king raises a hand over the kneeling navy captain; NOT EXECUTED', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.laterite], sun: [540, 600, 170] });
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 820, W + 600, 330);
    for (let x = -260; x < W + 300; x += 90) ctx.fillRect(x, 790, 54, 40);
    ctx.fillStyle = G.laterite; ctx.fillRect(-300, 1150, W + 600, H);
    for (const x of [130, 950]) { stripeFlag(x, 860, 90, 120, [G.crimson], lt + x, 5); }
    P.row(110, 1150, 2, 140, 0.45, { col: G.crimsonDk, spear: true }, lt);
    P.row(830, 1150, 2, 140, 0.45, { col: G.crimsonDk, spear: true, flip: true }, lt);
    const raise = lt > (tExec - b11) - 0.25;
    P.person(330 + P.inn(lt, 0, 0.6) * 30, 1440, 1.05, { col: G.crimson, hat: 'crown', pose: raise ? 'raise' : 'stand', t: lt });
    P.person(780 - P.inn(lt, 0, 0.6) * 20, 1440, 0.95, { col: G.navy, hat: 'tricorn', sash: G.orange, pose: 'kneel', t: lt, flip: true });
    P.tag('MARTHANDA VARMA', 330, 250, lt, 0.1, { size: 40 });
    P.tag('NOT EXECUTED', 600, 420, lt, tExec - b11, { size: 64, bg: G.ink, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(b11, 'tock'); cue(b11 + 0.1, 'pop', { gain: 0.6 }); cue(tExec, 'slam', { gain: 0.6 }); cue(tExec + 0.02, 'pop');

  // B12 ---- THE COLOUR SWITCH: captain rises, sun bursts, navy -> crimson paints up from his feet; COMMANDER
  const tCmd = Wd('commander', 7);
  add({ id: 'b12-switch', at: b12, cam: [600, 1000], zoom: 0.12, note: 'THE COLOUR SWITCH: captain turns navy -> crimson in a sun burst; COMMANDER', draw: (lt, d) => {
    const tm = tMade - b12, k = eio(clamp((lt - tm) / 0.8));
    const [dx, dy] = P.shk(lt, tm, 12, 0.4);
    P.bg(lt, { bands: [P.mix('#24304D', G.sky1, k), P.mix('#3B3F63', G.sky2, k), P.mix('#6A4A5E', G.sky3, k)], sun: [620, 720, 200 + 60 * eob(clamp((lt - tm) / 0.5))], sunCol: P.mix(G.sun, G.sunHot, k) });
    rays(620, 720, 1100, lt, 20, G.sunHot, 0.45 * k);
    P.burst(620, 720, lt, tm, { col: G.sun, r: 700, n: 18 });
    P.burst(620, 720, lt, tm + 0.12, { col: G.crimson, r: 520, n: 12 });
    shake(() => {
      P.hills(1180, P.mix(G.hill2, G.hill1, k), 2, 70);
      // crimson ranks rise behind on 'commander'
      const rk = P.inn(lt, tCmd - b12 - 0.1, 0.45);
      if (rk > 0) { ctx.save(); ctx.translate(0, (1 - rk) * 260); P.row(780, 1270, 3, 110, 0.5, { col: G.crimsonDk, spear: true }, lt); ctx.restore(); }
      ctx.fillStyle = G.laterite; ctx.fillRect(-300, 1260, W + 600, H);
      P.person(250, 1440, 0.9, { col: G.crimson, hat: 'crown', pose: 'point', t: lt });
      // the captain: stands up on 'made'; crimson paints up from the feet (clip) over a navy base
      const st = lt > tm - 0.1, cx = 640, cy = 1440, s = 1.55, top = cy - 400 * s;
      const opts = { hat: 'tricorn', sash: G.orange, pose: st ? 'stand' : 'kneel', t: lt, flip: true, gun: false };
      P.person(cx, cy, s, { ...opts, col: G.navy });
      if (k > 0) {
        const ly = lerp(cy + 10, top, k);
        ctx.save(); ctx.beginPath(); ctx.rect(-300, ly, W + 600, H); ctx.clip(); P.person(cx, cy, s, { ...opts, col: P.mix(G.navy, G.crimson, 0.4 + 0.6 * k) }); ctx.restore();
        if (k < 1) { ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = G.sun; ctx.fillRect(cx - 120 * s, ly - 6, 240 * s, 12); ctx.restore(); }
      }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.4, r = 260 + rnd(i) * 140; spark(cx + Math.cos(a) * r * 0.7, cy - 300 * s * 0.6 + Math.sin(a) * r, 34 + rnd(i + 2) * 30, lt, tm + 0.05 + i * 0.08, i % 2 ? G.cream : G.gold); }
    }, dx, dy);
    P.flash(0.7 * (1 - clamp((lt - tm) / 0.18)) * (lt >= tm ? 1 : 0), G.cream);
    P.tag('COMMANDER', 600, 300, lt, tCmd - b12, { size: 80 });
    P.grain(); P.border();
  } });
  cue(tMade - 0.12, 'swell', { gain: 1, dur: 1.2 }); cue(tMade + 0.02, 'sparkle', { gain: 0.9 }); cue(tMade + 0.45, 'sparkle', { gain: 0.7 });
  cue(tMade, 'slam', { gain: 0.5 }); cue(tCmd, 'bell', { gain: 0.8 }); cue(tCmd + 0.02, 'pop'); cue(tCmd + 0.05, 'drum', { gain: 0.6, dur: 0.6 });
}
