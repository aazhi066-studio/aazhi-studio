// v60 part C: lines 7-13 (L(7)=25.809 -> end 46.31). AAZHI 38 #28 Cuddalore: the battle after the peace.
// c1-ship     calm gold-rose evening: a British frigate (local, NO flag) glides into the Cuddalore roads past the smoking
//             redoubt; the news tracker ship reaches the pin on 'arrives' (END OF JUNE / A SHIP ARRIVES)
// c2-letter   tent table close-up: a folded blank letter with a plain red wax seal is opened by faceless hands, cream
//             light pours out (NEWS OF PEACE)
// c3-turn     THE TURN: the calendar flips BACKWARD JUN -> JAN, rewind arcs, the tracker ship slides back to JAN
//             (PEACE AGREED / MONTHS BEFORE / JAN 1783, EUROPE)
// c4-silent   the British battery: the cannon's smoke thins and stops, a gull glides in and lands on the cool barrel,
//             the redoubt quiet beyond (GUNS FALL SILENT)
// c5-over     PAYOFF dusk: rows of empty hats on the sand, the tide washes in over them, the frigate at anchor with a
//             lantern (THEY FELL / AFTER THE WAR WAS OVER)
// c6-map      continuity 28 / 38, next stop Kallakurichi (nocap)
// c7-ask      moonlight: one wet empty hat close-up, foam lapping, the ship's lantern far out (WHO DO YOU BLAME?)
// c8-loop     a1Fire preroll -> ends exactly on frame 0 (rewatch loop)
// Rules: faceless figures, no flags/emblems, blank letter (plain seal), no blood/bodies, deterministic (rnd only).
import * as P from './poster.js';
import { C, coastBg, redoubt, hat, musket, tracker, calendar, smoke, a1Fire, frigate } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- local colours (ART.md colour code) ----------
const PEACE = ['#F6D9A8', '#EDB98A', '#D99A7A'];
const DUSK = ['#2A2742', '#4A3E62', '#9A6E7A', '#D99A7A', '#EDB98A'];
const NIGHT = ['#1C1E33', '#22243C', '#2C2C4A', '#383656'];
const SEA = '#2F7F95', DEEP = '#1D4F66', FOAM = '#EEF3EA', SAND = '#E8D3A2', SAND_DK = '#CDB27C';
const HULL = '#5A3A2A', HULL_DK = '#3E271C', SAILC = '#F3EAD3', INK = '#1C1A22', CREAM = '#F6ECD2', GOLD = '#E9B23C';
const RED = '#B23A32', SEAL = '#A8322B', MOON = '#F3EBD0', LANTERN = '#FFD27A';
const CANVAS = '#D6BF92', CANVAS_DK = '#B89E70', WOOD = '#6A4530', WOOD_DK = '#4A2F20', HAND = '#6E4A36', BRASS = '#C9A04A';

function glow(x, y, r, a, rgb = '246,217,168') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stars(n, yMax, lt, seed = 3) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i * 1.7 + seed + 40) * yMax, a = 0.3 + 0.35 * Math.sin(lt * 2.4 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
}
// flat wavy band from y down
function band(y, col, lt, amp = 8, f = 0.012, sp = 1.2, ph = 0) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y + Math.sin(x * f + lt * sp + ph) * amp);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

// faceless gull, wings span ~120*s; fold 0..1 (1 = standing, wings folded)
function gull(x, y, s, lt, fold = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const flap = Math.sin(lt * 9) * (1 - fold);
  ctx.fillStyle = '#F3F0E6'; ell(0, 0, 34, 14, '#F3F0E6');
  ell(-30, -10, 12, 11, '#F3F0E6'); poly([[-42, -12], [-58, -8], [-42, -6]], GOLD);
  // wings
  ctx.fillStyle = '#9AA0A8';
  if (fold < 0.7) {
    poly([[-8, -4], [-40, -40 - flap * 40], [-70, -30 - flap * 50], [-14, 4]], '#9AA0A8');
    poly([[8, -4], [40, -44 - flap * 40], [80, -36 - flap * 50], [14, 4]], '#9AA0A8');
  } else poly([[-14, -8], [30, -10], [52, -2], [10, 4]], '#9AA0A8');
  poly([[30, -4], [54, -6], [44, 6]], '#F3F0E6');
  if (fold > 0.5) { ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-6, 26); ctx.moveTo(6, 12); ctx.lineTo(8, 26); ctx.stroke(); }
  ctx.restore();
}
// faceless hand + red sleeve coming from (sx, sy) to the hand point (hx, hy)
function arm(sx, sy, hx, hy, s = 1) {
  ctx.strokeStyle = RED; ctx.lineCap = 'round'; ctx.lineWidth = 86 * s; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
  const a = Math.atan2(hy - sy, hx - sx);
  // white cuff
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.fillStyle = '#ECE6D6'; ctx.beginPath(); ctx.roundRect(-34 * s, -48 * s, 34 * s, 96 * s, 10 * s); ctx.fill();
  // mitten hand + thumb
  ell(26 * s, 0, 44 * s, 34 * s, HAND); ell(14 * s, -32 * s, 22 * s, 12 * s, HAND, -0.5);
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 7 ── c1: the frigate arrives (tracker ship reaches the pin)
  const t7 = L(7), t8 = L(8), tJune = Wd('June', 7) - t7, tArr = Wd('arrives', 7) - t7;
  S('c1-ship', t7, { cam: [540, 980], zoom: 0.035, note: 'calm gold-rose evening: a British frigate (no flag) glides into the Cuddalore roads past the smoking redoubt; tracker ship reaches the pin on arrives (END OF JUNE / A SHIP ARRIVES)' }, (lt, d) => {
    coastBg(lt, { sky: PEACE, sun: [300, 760, 120], y: 900, palms: true, pan: lt * 6 });
    // the redoubt small on the left shore, a thin smoke trail still rising
    redoubt(840, 1150, 0.42, lt, { smoke: 0.35 });
    for (let i = 0; i < 4; i++) smoke(820 + i * 30 + lt * 12, 980 - i * 70 - lt * 10, 40 + i * 14, lt, { a: 0.45 - i * 0.08 });
    // frigate gliding in from the right
    const u = eo(clamp(lt / (tArr + 0.6)));
    const fx = lerp(-120, 400, u);
    // wake
    ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = FOAM; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx + 150, 1012 + k * 10); ctx.lineTo(fx - 260 - k * 120, 1000 + k * 22); ctx.stroke(); }
    ctx.restore();
    frigate(fx, 1010, 0.95, lt, {});
    // gulls overhead
    for (let i = 0; i < 3; i++) gull(lerp(300, 560, eo(clamp(lt / d))) + i * 90, 540 + i * 40 + Math.sin(lt * 1.3 + i) * 8, 0.45, lt + i);
    tracker(lt, lerp(0.86, 1, eio(clamp(lt / tArr))), { arrive: clamp((lt - tArr) / 0.5) });
    P.tag('END OF JUNE', 540, 330, lt, tJune, { bg: RED, size: 50 });
    P.tag('A SHIP ARRIVES', 540, 440, lt, tArr, { bg: GOLD, fg: INK, size: 50 });
    P.vignette(0.3); P.grain(); P.border();
  });
  cue(t7 + 0.1, 'whoosh', { gain: 0.25 });
  cue(t7 + tArr, 'bell', { gain: 0.3 });

  // 8 ── c2: the letter is opened
  const t9 = L(9), tPeace = Wd('peace', 8) - t8;
  S('c2-letter', t8, { cam: [540, 1000], zoom: 0.04, note: 'tent table close-up: a folded blank letter with a plain red wax seal opened by faceless red-sleeved hands, cream light pours out (NEWS OF PEACE)' }, (lt) => {
    // tent canvas back wall with seams + the doorway showing the gold-rose sea
    ctx.fillStyle = CANVAS; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = CANVAS_DK; for (let i = 0; i < 7; i++) ctx.fillRect(-60 + i * 200, -300, 10, 1200);
    poly([[640, 250], [960, 840], [320, 840]], PEACE[0]);
    ctx.save(); ctx.beginPath(); ctx.moveTo(640, 250); ctx.lineTo(960, 840); ctx.lineTo(320, 840); ctx.closePath(); ctx.clip();
    ctx.fillStyle = PEACE[1]; ctx.fillRect(300, 520, 700, 120); ctx.fillStyle = PEACE[2]; ctx.fillRect(300, 640, 700, 60);
    band(700, SEA, lt, 4); band(760, DEEP, lt, 4, 0.02, 1.4, 1);
    frigate(560, 712, 0.12, lt, { lantern: 0.6 });
    ctx.restore();
    poly([[640, 250], [700, 840], [960, 840]], CANVAS_DK); // tied-back flap
    ctx.fillStyle = WOOD_DK; ctx.fillRect(634, -300, 12, 560);
    // table top
    poly([[-300, 860], [W + 300, 860], [W + 300, H + 300], [-300, H + 300]], WOOD);
    ctx.fillStyle = WOOD_DK; for (let i = 0; i < 5; i++) ctx.fillRect(-300, 930 + i * 150 + i * i * 12, W + 600, 6);
    ctx.fillRect(-300, 852, W + 600, 14);
    // brass spyglass lying on the table
    ctx.save(); ctx.translate(820, 1330); ctx.rotate(-0.35);
    ctx.fillStyle = BRASS; ctx.beginPath(); ctx.roundRect(-160, -18, 320, 36, 14); ctx.fill();
    ctx.fillStyle = '#8E6E2E'; ctx.fillRect(-60, -20, 10, 40); ctx.fillRect(50, -21, 10, 42); ctx.restore();
    // the letter
    const cx = 520, cy = 1080, w = 440, h = 270;
    const op = eio(clamp((lt - 0.25) / 0.55)); // 0 folded -> 1 open
    const lightK = clamp((lt - 0.55) / 0.4);
    ell(cx + 14, cy + h / 2 + 18, w * 0.56, 22, 'rgba(40,20,10,.28)');
    // light burst behind the letter
    if (lightK > 0) {
      ctx.save(); ctx.globalAlpha = 0.55 * lightK; ctx.fillStyle = '#FBF1D6';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + lt * 0.15, r0 = 120, r1 = 420 + 160 * lightK + (i % 2) * 120;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - 0.05) * r0, cy - 60 + Math.sin(a - 0.05) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy - 60 + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a + 0.09) * r0, cy - 60 + Math.sin(a + 0.09) * r0); ctx.fill();
      }
      ctx.restore();
      glow(cx, cy - 40, 520, 0.7 * lightK, '251,241,214');
    }
    // base panel
    ctx.fillStyle = '#F3EAD3'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.fillStyle = '#E4D8BA'; ctx.fillRect(cx - w / 2, cy - h / 2, w, 6);
    // flap hinged on the top edge: folded down over the base -> swings up above it
    const hingeY = cy - h / 2, fh = h * 0.9 * Math.cos(op * Math.PI); // + = down over base, - = up
    poly([[cx - w / 2, hingeY], [cx + w / 2, hingeY], [cx + w / 2, hingeY + fh], [cx - w / 2, hingeY + fh]], fh > 0 ? '#E9DDBF' : '#FAF3E2');
    // wax seal rides the flap's free edge; on opening it cracks into two pieces that part a little
    {
      const sy = hingeY + fh, gap = 10 * clamp(op * 3), sq = Math.max(0.25, Math.abs(Math.cos(op * Math.PI)));
      ctx.save(); ctx.translate(cx, sy); ctx.scale(1, sq);
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-8, -10); ctx.lineTo(6, 6); ctx.lineTo(-4, 34); ctx.arc(0, 0, 34, Math.PI / 2 + 0.12, Math.PI * 1.5 - 0.12); ctx.closePath();
      ctx.save(); ctx.translate(-gap, 0); ctx.fillStyle = SEAL; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-8, -10); ctx.lineTo(6, 6); ctx.lineTo(-4, 34); ctx.arc(0, 0, 34, Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12, true); ctx.closePath();
      ctx.save(); ctx.translate(gap, 0); ctx.fillStyle = P.mix(SEAL, '#000', 0.12); ctx.fill(); ctx.restore();
      ctx.restore();
    }
    // hands: left holds the base corner, right lifts the flap edge
    arm(-120, 1700, cx - w / 2 + 30, cy + h / 2 - 20, 1);
    arm(W + 120, 1680, cx + w / 2 - 70, hingeY + fh + (fh > 0 ? -10 : 10), 1);
    P.tag('NEWS OF PEACE', 540, 330, lt, tPeace, { bg: GOLD, fg: INK, size: 54 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(t8 + 0.25, 'slide', { gain: 0.35 });
  cue(t8 + tPeace, 'sparkle', { gain: 0.35 });

  // 9 ── c3: THE TURN, calendar flips backward to JAN
  const t10 = L(10), tAgr = Wd('agreed', 9) - t9, tMon = Wd('months', 9) - t9;
  const fl0 = 0.15, fl1 = tAgr - 0.05; // backward flips JUN -> JAN between these
  S('c3-turn', t9, { cam: [540, 860], zoom: 0.035, note: 'THE TURN: calendar pages flip BACKWARD JUN -> JAN and stop on JAN; rewind arcs; tracker ship slides back to the JAN end (PEACE AGREED / MONTHS BEFORE / JAN 1783, EUROPE)' }, (lt) => {
    const k = eio(clamp((lt - fl0) / (fl1 - fl0)));
    const m = 5 * (1 - k);
    // the same captain's cabin as a7 (dark planks, stern window on the evening sea), calendar now centre stage
    ctx.fillStyle = '#4A3020'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#3A2418'; for (let i = 0; i < 14; i++) ctx.fillRect(-300, 260 + i * 70, W + 600, 4);
    ctx.save(); ctx.beginPath(); ctx.rect(130, 300, 820, 600); ctx.clip();
    P.bg(lt, { bands: PEACE, sun: [300, 640, 80], sunCol: '#FFF0C8', horizon: 700 });
    ctx.fillStyle = SEA; ctx.fillRect(130, 700, 820, 220);
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = FOAM; ctx.fillRect(130 + ((i * 170 + 700 - (lt * 60) % 700) % 700), 730 + i * 34, 90, 4); ctx.restore(); }
    frigate(820, 716, 0.22, lt, {});
    ctx.restore();
    ctx.strokeStyle = '#2E1C12'; ctx.lineWidth = 26; ctx.strokeRect(130, 300, 820, 600);
    ctx.fillStyle = '#2E1C12'; for (const fx of [335, 540, 745]) ctx.fillRect(fx - 6, 300, 12, 600); ctx.fillRect(130, 594, 820, 12);
    ctx.fillRect(90, 910, 900, 26);
    // desk
    ctx.fillStyle = '#6B4A2E'; ctx.fillRect(-300, 1180, W + 600, 400); ctx.fillStyle = '#8A6440'; ctx.fillRect(-300, 1180, W + 600, 18);
    ctx.fillStyle = '#4A3020'; ctx.fillRect(-300, 1450, W + 600, 300);
    // rewind arcs (counter-clockwise) while flipping
    const ra = clamp(Math.min((lt - fl0) / 0.2, (fl1 + 0.4 - lt) / 0.4));
    if (ra > 0) {
      ctx.save(); ctx.globalAlpha = 0.85 * ra; ctx.strokeStyle = CREAM; ctx.lineWidth = 14; ctx.lineCap = 'round';
      for (let j = 0; j < 2; j++) {
        const a0 = -lt * 7 + j * Math.PI; ctx.beginPath(); ctx.arc(540, 860, 470, a0 - 1.1, a0, false); ctx.stroke();
        const ax = 540 + Math.cos(a0 - 1.1) * 470, ay = 860 + Math.sin(a0 - 1.1) * 470, ta = a0 - 1.1 - Math.PI / 2;
        ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(ax + Math.cos(ta) * 30, ay + Math.sin(ta) * 30);
        ctx.lineTo(ax + Math.cos(ta + 2.3) * 26, ay + Math.sin(ta + 2.3) * 26); ctx.lineTo(ax + Math.cos(ta - 2.3) * 26, ay + Math.sin(ta - 2.3) * 26); ctx.fill();
      }
      ctx.restore();
    }
    // landing glow on JAN
    const land = clamp((lt - fl1) / 0.5);
    if (land > 0) glow(540, 960, 520, 0.5 * (1 - land * 0.5), '246,217,168');
    calendar(540, 1150, 1.45, lt, m, {});
    tracker(lt, lerp(1, 0, k), { arrive: 1 - clamp(k * 3) });
    P.tag('JAN 1783, EUROPE', 300, 300, lt, fl1 + 0.15, { bg: CREAM, fg: INK, size: 34 });
    P.tag('PEACE AGREED', 540, 1265, lt, tAgr, { bg: GOLD, fg: INK, size: 56 });
    P.tag('MONTHS BEFORE', 540, 1395, lt, tMon, { bg: RED, size: 56, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  });
  for (let i = 0; i < 4; i++) cue(t9 + fl0 + 0.12 + i * (fl1 - fl0 - 0.2) / 3, 'tock', { gain: 0.35 });
  cue(t9 + tAgr, 'swell', { gain: 0.45 });

  // 10 ── c4: the guns fall silent
  const t11 = L(11), tSil = Wd('silent', 10) - t10, tLand = tSil + 0.55;
  S('c4-silent', t10, { cam: [520, 1100], zoom: 0.03, note: 'the British battery: cannon smoke thins and stops, a gull glides in and lands on the cooling barrel, the redoubt quiet beyond, calm sea (GUNS FALL SILENT)' }, (lt) => {
    coastBg(lt, { sky: PEACE, sun: [800, 700, 110], y: 900, palms: true });
    redoubt(780, 1060, 0.5, lt, { smoke: clamp(0.5 - lt * 0.3) });
    // gabions / earth parapet of the battery
    poly([[-300, 1240], [120, 1180], [760, 1200], [W + 300, 1260], [W + 300, H + 300], [-300, H + 300]], SAND_DK);
    for (let i = 0; i < 5; i++) { ell(700 + i * 70, 1206, 34, 46, '#8A6A44'); ctx.fillStyle = '#6F5434'; ctx.fillRect(670 + i * 70, 1190, 60, 5); ctx.fillRect(670 + i * 70, 1214, 60, 5); }
    poly([[-300, 1330], [W + 300, 1350], [W + 300, H + 300], [-300, H + 300]], SAND);
    // cannonball stack
    for (const [bx, by] of [[740, 1380], [790, 1380], [840, 1380], [765, 1340], [815, 1340], [790, 1302]]) { ell(bx, by, 24, 24, INK); ell(bx - 7, by - 7, 6, 6, '#4A4650'); }
    // the cannon (cold), last smoke wisps leave the muzzle and thin away
    const fade = clamp(1 - lt / 1.4);
    for (let i = 0; i < 5; i++) {
      const age = (lt * 0.8 + i * 0.25) % 1.25;
      smoke(650 + age * 160 + i * 10, 1150 - age * 260, 30 + age * 60, lt, { a: 0.6 * fade * (1 - age / 1.25) });
    }
    P.cannon(230, 1290, 2.0, -0.08, 0);
    // the gull glides in from the right and lands on the barrel
    const gu = clamp((lt - 0.2) / (tLand - 0.2)), ge = eo(gu);
    const gx = lerp(1150, 520, ge), gy = lerp(620, 1188, ge) - Math.sin(gu * Math.PI) * 120;
    gull(gx, gy, 1.1, lt, clamp((lt - tLand + 0.1) / 0.2));
    P.tag('GUNS FALL SILENT', 540, 360, lt, tSil, { bg: CREAM, fg: INK, size: 54 });
    P.vignette(0.3); P.grain(); P.border();
  });
  cue(t10 + tSil, 'bell', { gain: 0.3 });

  // 11 ── c5: PAYOFF, the tide over the empty hats
  const t12 = L(12), tMap = t12 - 0.6, tFell = Wd('fell', 11) - t11, tAlr = Wd('already', 11) - t11;
  S('c5-over', t11, { cam: [540, 1120], zoom: 0.035, note: 'PAYOFF dusk: rows of empty tricorn hats + a few muskets on the sand, the tide washes in over them, the frigate at anchor with a lantern (THEY FELL / AFTER THE WAR WAS OVER)' }, (lt) => {
    P.bg(lt, { bands: DUSK, sun: [300, 760, 80], sunCol: '#F6C9A0', horizon: 800 });
    stars(18, 380, lt, 7);
    band(780, '#3E6E80', lt, 3, 0.01, 0.6);
    frigate(760, 800, 0.32, lt, { lantern: 1 });
    // moving lantern reflection
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = 0.5 - i * 0.07; ell(680 + Math.sin(lt * 2 + i) * 6, 818 + i * 14, 14 - i, 3, LANTERN); ctx.restore(); }
    band(840, '#2F5E70', lt, 5, 0.012, 1.0, 1);
    // sand foreground
    band(940, '#D8BE8E', lt * 0, 0);
    // the tide: wet sheet reaching in and pulling back
    const tide = 0.5 - 0.5 * Math.cos(lt * 1.9);
    const tideY = 960 + tide * 230;
    band(938, '#B49E78', 0, 0);
    ctx.save(); ctx.globalAlpha = 0.6; band(938, '#5FA3A6', 0, 0); ctx.restore();
    // sand below the tide line (drawn over the water)
    ctx.beginPath(); ctx.moveTo(-300, H + 300);
    for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, tideY + Math.sin(x * 0.01 + lt * 1.3) * 22);
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = '#D8BE8E'; ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.5; band(tideY + 40, '#CDB27C', 0, 0); ctx.restore();
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const yy = tideY + Math.sin(x * 0.01 + lt * 1.3) * 22; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.strokeStyle = FOAM; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    // rows of hats in perspective (far -> near)
    for (let r = 0; r < 6; r++) {
      const kk = r / 5, y = lerp(980, 1420, kk * kk * 0.6 + kk * 0.4), s = lerp(0.4, 1.15, kk), n = Math.round(lerp(11, 5, kk));
      for (let i = 0; i < n; i++) {
        const x = lerp(80, 1000, (i + 0.5) / n) + (rnd(r * 17 + i) - 0.5) * 50 * s;
        const yy = y + (rnd(r * 9 + i + 3) - 0.5) * 30 * s;
        if (r === 2 && i === 2) musket(x - 30, yy + 18 * s, s * 0.8, { rot: -0.15 });
        if (r === 4 && i === 3) musket(x + 10, yy + 22 * s, s * 0.8, { rot: 0.2 });
        hat(x, yy, s, lt, { rot: (rnd(r * 5 + i) - 0.5) * 0.6, wet: yy < tideY + 10 });
      }
    }
    P.tag('THEY FELL', 540, 330, lt, tFell, { bg: CREAM, fg: INK, size: 56 });
    P.tag('AFTER THE WAR WAS OVER', 540, 450, lt, tAlr, { bg: RED, size: 52, rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(t11 + tAlr, 'swell', { gain: 0.5 });

  // 12 ── c6: continuity map
  const t13 = L(13), tAsk = t13 - 0.3;
  S('c6-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Cuddalore paints in, 28 / 38, next stop Kallakurichi (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 28, lt: lt * 1.2, d: d * 1.2 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // 13 ── c7: moonlit wet hat, the question
  const tLoop = Wd('deaths', 13) + 0.45;
  S('c7-ask', tAsk, { cam: [540, 1150], zoom: 0.04, note: "moonlight: one wet empty tricorn hat close-up, foam lapping round it, the ship's lantern far on the sea, moon path (WHO DO YOU BLAME?)" }, (lt) => {
    P.bg(lt, { bands: NIGHT, sun: [760, 470, 70], sunCol: MOON, horizon: 860 });
    stars(50, 700, lt, 11);
    glow(760, 470, 300, 0.22, '243,235,208');
    band(860, '#24465A', lt * 0.6, 3, 0.01, 0.6);
    // far ship silhouette + lantern
    frigate(260, 866, 0.14, lt, { sil: '#14162A', lantern: 1 });
    // moon path
    for (let i = 0; i < 14; i++) { const y = 880 + i * 20 + i * i * 1.2, w = 22 + i * 9, x = 760 + Math.sin(lt * 1.5 + i * 1.3) * (6 + i * 2) + (rnd(i) - 0.5) * 30; ctx.save(); ctx.globalAlpha = 0.5 - i * 0.03; ell(x, y, w / 2, 3 + i * 0.2, MOON); ctx.restore(); }
    band(1180, '#7E7766', lt * 0, 0); // wet dark sand
    // wash in and out round the hat
    const tide = 0.5 - 0.5 * Math.cos(lt * 2.4), ty = 1180 + tide * 140;
    ctx.save(); ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(-300, 1170);
    for (let x = -300; x <= W + 300; x += 16) ctx.lineTo(x, 1170);
    for (let x = W + 300; x >= -300; x -= 16) ctx.lineTo(x, ty + Math.sin(x * 0.012 + lt * 1.4) * 16);
    ctx.closePath(); ctx.fillStyle = '#2F5E70'; ctx.fill(); ctx.restore();
    ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const yy = ty + Math.sin(x * 0.012 + lt * 1.4) * 16; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
    ctx.strokeStyle = FOAM; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
    hat(540, 1250, 3.2, lt, { rot: -0.08, wet: true });
    glow(540, 1200, 260, 0.12, '243,235,208');
    P.vignette(0.5);
    P.tag('WHO DO YOU BLAME?', 540, 330, lt, 0.15, { bg: GOLD, fg: INK, size: 58 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.15, 'pop', { gain: 0.25 });

  // 14 ── c8: loop back into the hook (ends exactly on a1Fire(0) = frame 0)
  S('c8-loop', tLoop, { cam: [540, 1000], zoom: 0.06, note: "LOOP: a1Fire preroll (lt from -d to 0), ends on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Fire(lt - d); P.grain(); P.border();
  });
  cue(tLoop, 'whoosh', { gain: 0.14 });
}
