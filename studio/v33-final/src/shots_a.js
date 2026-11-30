// v33 part A: lines 0-3 (0 .. L(4)). Surrender hook on Colachel beach, series stop 1 card, map zoom, Colachel + Travancore,
// the king seizing the pepper lands the Dutch traded in. "Gouache Travel Poster" kit.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- local shapes ----------
// Dutch tricolour (orange-white-navy) on a pole. (x, y) = foot of pole, ph = pole height, fy = 0..1 flag position down the pole
function dutchFlag(x, y, ph, fy, lt, s = 1, droop = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.fillRect(-7, -ph, 14, ph); ctx.beginPath(); ctx.arc(0, -ph, 14, 0, TAU); ctx.fill();
  const top = -ph + 20 + fy * (ph - 200), fw = 260, bh = 46;
  [G.orange, G.cream, G.navy].forEach((c, i) => {
    ctx.beginPath(); ctx.moveTo(7, top + i * bh);
    for (let k = 0; k <= 10; k++) { const xx = 7 + (k / 10) * fw * (1 - droop * 0.35); ctx.lineTo(xx, top + i * bh + Math.sin(k * 0.7 - lt * 7) * 10 * (k / 10) + droop * k * 6); }
    for (let k = 10; k >= 0; k--) { const xx = 7 + (k / 10) * fw * (1 - droop * 0.35); ctx.lineTo(xx, top + (i + 1) * bh + Math.sin(k * 0.7 - lt * 7) * 10 * (k / 10) + droop * k * 6); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  ctx.restore();
}
// Travancore crimson banner (vertical pennant with gold edge), swaying
function banner(x, y, w, h, lt, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.fillRect(-w / 2 - 20, -10, w + 40, 16);
  const sw = Math.sin(lt * 2.2) * 14;
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 + sw, h); ctx.lineTo(sw, h - w * 0.45); ctx.lineTo(-w / 2 + sw, h); ctx.closePath();
  ctx.fillStyle = G.gold; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-w / 2 + 16, 6); ctx.lineTo(w / 2 - 16, 6); ctx.lineTo(w / 2 - 16 + sw, h - 30); ctx.lineTo(sw, h - w * 0.45 - 20); ctx.lineTo(-w / 2 + 16 + sw, h - 30); ctx.closePath();
  ctx.fillStyle = G.crimson; ctx.fill();
  ctx.fillStyle = G.gold; ctx.beginPath(); ctx.arc(sw * 0.4, h * 0.36, w * 0.16, 0, TAU); ctx.fill();
  ctx.restore();
}
// small crimson pennant on a stick (planted on seized land)
function pennant(x, y, s, lt, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.fillStyle = G.ink; ctx.fillRect(-4, -170, 8, 170);
  ctx.beginPath(); ctx.moveTo(4, -170); ctx.lineTo(110, -140 + Math.sin(lt * 6 + x) * 8); ctx.lineTo(4, -110); ctx.closePath(); ctx.fillStyle = G.crimson; ctx.fill();
  ctx.restore();
}
// a musket lying / falling: centre (x,y), rotation r
function musket(x, y, r, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
  ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-60, -12); ctx.lineTo(-40, 6); ctx.lineTo(-150, 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.ink; ctx.fillRect(-60, -12, 230, 12);
  ctx.restore();
}
// soft smoke puffs (cream), k = 0..1 life
function smoke(x, y, k, r = 120, n = 5) {
  if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 0.85 * (1 - k); ctx.fillStyle = G.cream;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.4; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * k * 1.3, y + Math.sin(a) * r * k * 0.7 - k * 60, r * (0.5 + k * 0.6) * (0.7 + rnd(i) * 0.4), 0, TAU); ctx.fill(); }
  ctx.restore();
}
// pepper sack (burlap) with black corns spilling from the top
function sack(x, y, s = 1, col = G.sandDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.ellipse(10, 4, 110, 18, 0, 0, TAU); ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-120, -110, -60, -190); ctx.lineTo(60, -190); ctx.quadraticCurveTo(120, -110, 90, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.lateriteDk; ctx.fillRect(-56, -200, 112, 16);
  ctx.fillStyle = G.pepper; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-44 + i * 11, -212 - (i % 3) * 9, 10, 0, TAU); ctx.fill(); }
  ctx.fillStyle = G.sand; ctx.fillRect(-40, -110, 80, 8);
  ctx.restore();
}
// palm that leans left when s < 0 (poster palm() would flip upside down with a negative scale)
function palm(x, y, s, lt, col = G.palmDk) {
  if (s >= 0) return P.palm(x, y, s, lt, col);
  ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); P.palm(0, y, -s, lt + 0.7, col); ctx.restore();
}
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d))); // slide offset with overshoot

// shared Colachel beach scene (wide): used by the hook end and as the backdrop of the mini map card
function beachScene(lt, o = {}) {
  const pan = o.pan || 0;
  P.bg(lt, { sun: [700 + pan * 0.2, 620 + lt * 20, 200] });
  P.hills(900, G.hill1, 3, 50);
  ctx.save(); ctx.translate(-pan * 0.4, 0);
  P.ship(820, 960, 0.42, lt); P.ship(330, 975, 0.3, lt + 1);
  ctx.restore();
  P.sea(950, lt, { amp: 10, gap: 60 });
  P.beach(1150, lt);
  ctx.save(); ctx.translate(-pan, 0);
  dutchFlag(560, 1250, 420, o.fy ?? 0.9, lt, 1, o.droop ?? 1);
  musket(450, 1290, 0.08, 0.9);
  ctx.restore();
  palm(80 - (o.palmIn ?? 0), 1500, 1.25, lt);
  palm(1010 + (o.palmIn ?? 0), 1520, -1.1, lt);
}

export function buildA(add, cue) {
  const t = {
    y1741: Wd('1741', 0), european: Wd('european', 0), force: Wd('force', 0), surr: Wd('surrendered', 0), thisw: Wd('this', 0),
    aazhi: Wd('aazhi', 1), stop: Wd('stop', 1), kanya: Wd('kanyakumari', 1),
    beach2: Wd('beach', 2), colachel: Wd('colachel', 2), back: Wd('back', 2), kingdom: Wd('kingdom', 2), trav: Wd('travancore', 2),
    king: Wd('king', 3), marth: Wd('marthanda', 3), seizing: Wd('seizing', 3), pepper: Wd('pepper', 3), dutch: Wd('dutch', 3), traded: Wd('traded', 3),
    end: L(4),
  };
  const zoomAt = t.beach2 - 0.1, colAt = zoomAt + 1.72, travAt = t.kingdom - 0.1, kingAt = t.king - 0.1, pepAt = t.seizing - 0.1, dutchAt = t.dutch - 0.1;

  // A1 · 0: the Dutch flag-pole SLAMS into the sand, cannon smoke bursts, crimson flash, a musket drops; 1741 pops
  add({ id: 'a1-slam', at: 0, cam: [540, 1000], zoom: 0.1, note: 'flag slams down + musket drops + smoke + 1741', draw: (lt) => {
    const hit = 0.14;
    P.bg(lt, { sun: [540, 640, 230], bands: [G.sky1, G.sky2, G.sky3, G.crimsonDk] });
    const [sx, sy] = P.shk(lt, hit, 34, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.hills(950, G.hill2, 7, 70);
    P.sea(1020, lt, { amp: 12, gap: 50 });
    P.beach(1180, lt);
    // cannon smoke rolling across from the left
    smoke(200, 960, clamp((lt + 0.25) / 1.2), 150, 6);
    smoke(880, 1000, clamp((lt - 0.05) / 1.1), 120, 5);
    P.burst(540, 1260, lt, hit, { col: G.orange, r: 420, n: 16 });
    P.burst(540, 1260, lt, hit + 0.05, { col: G.crimson, r: 260, n: 12 });
    // pole falls in from above, then the flag lowers down the pole
    const py = lt < hit ? lerp(820, 1300, eio(lt / hit)) : 1300;
    const fy = clamp((lt - 0.35) / 0.8);
    if (lt < hit + 0.04) { ctx.fillStyle = G.ink; for (let i = 0; i < 6; i++) ctx.fillRect(480 + i * 26, py - 1000 - rnd(i) * 200, 6, 260 + rnd(i + 3) * 200); }
    dutchFlag(540, py, 640, eo(fy) * 0.85, lt, 1, eo(fy));
    // musket tumbles down and hits the sand
    const ml = 0.42, mk = clamp(lt / ml);
    const my = lt < ml ? lerp(300, 1300, mk * mk) : 1300 - Math.abs(Math.sin((lt - ml) * 14)) * 40 * Math.exp(-(lt - ml) * 8);
    musket(780 - mk * 60, my, lt < ml ? -1.6 + mk * 1.7 : 0.1, 1.2);
    ctx.restore();
    P.flash((1 - clamp(lt / 0.12)) * 0.75, G.crimson);
    P.flash(lt > hit ? (1 - clamp((lt - hit) / 0.16)) * 0.6 : 0, G.cream);
    P.title('1741', 540, 360, 230, G.cream, { sc: P.pop(lt, t.y1741, 0.3), rot: -0.04 });
    P.grain(); P.border();
  } });
  cue(0, 'slam', { gain: 1 }); cue(0, 'rumble', { gain: 0.8, dur: 1.2 }); cue(0.14, 'thud', { gain: 1 });
  cue(0.42, 'tock', { gain: 0.8, pan: 0.3 }); cue(t.y1741, 'pop', { gain: 0.7 }); cue(0.35, 'slide', { gain: 0.5, dur: 0.8 });

  // A2 · "force surrendered": a row of navy coats kneels one by one, muskets drop; crimson spears close in; SURRENDERED
  const a2 = t.force - 0.1;
  add({ id: 'a2-kneel', at: a2, cam: [540, 1100], zoom: 0.08, note: 'navy row kneels, muskets drop, SURRENDERED', draw: (lt) => {
    P.bg(lt, { bands: [G.sky2, G.sky3, G.crimsonDk], sun: [820, 560, 170] });
    P.sea(900, lt, { amp: 10, gap: 50, cols: [G.sea1, G.sea0] });
    P.beach(1040, lt);
    const pan = -lt * 70;
    ctx.save(); ctx.translate(pan, 0);
    for (let i = 0; i < 5; i++) {
      const x = 220 + i * 190, tk = 0.18 + i * 0.12, kneel = lt > tk;
      person(x, 1380, 0.95, { col: G.navy, hat: 'tricorn', pose: kneel ? 'kneel' : 'stand', t: lt, gun: !kneel });
      if (kneel) { const k = clamp((lt - tk) / 0.22); musket(x + 90, lerp(1080, 1400, k * k), lerp(-1.4, 0.05, k), 0.8); }
    }
    ctx.restore();
    // crimson spears enter from the left edge
    const cin = sl(lt, 0, 0.5, -300);
    person(-30 + cin, 1420, 1.25, { col: G.crimson, spear: true, pose: 'point', t: lt });
    person(1110 - cin, 1420, -1.25, { col: G.crimson, spear: true, pose: 'point', t: lt, flip: false });
    P.tag('SURRENDERED', 540, 330, lt, t.surr - a2, { size: 72, bg: G.navy });
    P.grain(); P.border();
  } });
  function person(x, y, s, o) { if (s < 0) { o.flip = true; s = -s; } P.person(x, y, s, o); }
  cue(a2, 'whoosh', { gain: 0.8 }); cue(a2 + 0.2, 'thud', { gain: 0.5 }); cue(a2 + 0.44, 'thud', { gain: 0.45 }); cue(a2 + 0.68, 'thud', { gain: 0.4 }); cue(t.surr, 'pop', { gain: 0.7 });

  // A3 · "this beach": wide beach poster, palms slide in from both sides; ILLUSTRATION tag
  const a3 = t.thisw - 0.05;
  add({ id: 'a3-beach', at: a3, cam: [540, 1000], zoom: 0.1, note: 'wide beach, palms slide in, ILLUSTRATION', draw: (lt) => {
    beachScene(lt, { pan: lt * 50, palmIn: sl(lt, 0, 0.45, 320) });
    P.tag('ILLUSTRATION', 540, 220, lt, 0.12, { size: 40, bg: G.ink, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.7 }); cue(a3 + 0.12, 'tock', { gain: 0.5 }); cue(a3 + 0.1, 'bubbles', { gain: 0.4, dur: 1 });

  // A4 · "Aazhi thirty eight, stop one": beach behind + mini map card + STOP 1/38 ticket
  add({ id: 'a4-mini', at: t.aazhi, cam: [540, 900], zoom: 0.05, note: 'mini map card + STOP 1/38 ticket', draw: (lt, d) => {
    beachScene(lt + 1.1, { pan: 55 + lt * 30 });
    P.flash(0.25, G.ink);
    drawMini(ctx, TNS.TN, { ep: 1, lt, d, y: 720, h: 660 });
    P.ticket(540, 1270, lt, t.stop - t.aazhi, 1);
    P.grain(); P.border();
  } });
  cue(t.aazhi, 'whoosh', { gain: 0.7 }); cue(t.aazhi + 0.3, 'sparkle', { gain: 0.6 }); cue(t.stop, 'pop', { gain: 0.8 }); cue(t.stop + 0.3, 'tock', { gain: 0.8 });

  // A5 · "Kanyakumari": the cape tip, seas on three sides, sun rising; KANYAKUMARI title slides in
  const a5 = t.kanya - 0.05;
  add({ id: 'a5-cape', at: a5, cam: [540, 900], zoom: 0.08, note: 'cape tip poster + KANYAKUMARI title', draw: (lt) => {
    // dawn at the tip of India: sun rises out of the sea, rock islets, shore planes slide in, title slides across
    P.bg(lt, { bands: ['#F4DDA6', G.sky1, G.sky2, G.sky3], sun: [540, 900 - eo(clamp(lt / 1.4)) * 190, 220], sunCol: G.sunHot, horizon: 960 });
    P.sea(900, lt, { amp: 10, gap: 70 });
    const up = sl(lt, 0, 0.5, 500);
    P.rock(330, 1020 + up * 0.4, 0.9, G.lateriteDk); P.rock(760, 1000 + up * 0.5, 0.65, G.lateriteDk);
    P.foam(1030 + up * 0.4, lt);
    ctx.save(); ctx.translate(0, up);
    ctx.fillStyle = G.sandDk; ctx.beginPath(); ctx.moveTo(-300, 1260); ctx.quadraticCurveTo(540, 1150, W + 300, 1260); ctx.lineTo(W + 300, 2200); ctx.lineTo(-300, 2200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.sand; ctx.beginPath(); ctx.moveTo(-300, 1300); ctx.quadraticCurveTo(540, 1200, W + 300, 1300); ctx.lineTo(W + 300, 2200); ctx.lineTo(-300, 2200); ctx.closePath(); ctx.fill();
    ctx.restore();
    palm(60 - up * 0.5, 1460, 1.15, lt); palm(1030 + up * 0.5, 1470, -1.0, lt);
    P.title('KANYAKUMARI', 540 + sl(lt, 0.08, 0.45, 900), 330, 112, G.cream, { track: 2 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.7 }); cue(a5 + 0.1, 'whoosh', { gain: 0.6 }); cue(a5 + 0.3, 'bubbles', { gain: 0.4, dur: 0.8 });

  // A6 · "The beach is Colachel": series map zooms into Kanyakumari district
  add({ id: 'a6-zoom', at: zoomAt, zoom: 0.03, note: 'drawZoom to Kanyakumari', draw: (lt, d) => { drawZoom(ctx, TNS.TN, { ep: 1, lt, d }); } });
  cue(zoomAt, 'whoosh', { gain: 0.7 }); cue(zoomAt + 0.6, 'sparkle', { gain: 0.7 }); cue(zoomAt + 1.0, 'bell', { gain: 0.6 });

  // A7 · Colachel travel poster: sea planes rise, title COLACHEL drops + KANYAKUMARI DISTRICT tag
  add({ id: 'a7-colachel', at: colAt, cam: [540, 800], zoom: 0.08, note: 'COLACHEL poster + KANYAKUMARI DISTRICT', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, '#F2B465', G.sky2], sun: [540, 820, 240] });
    const up = sl(lt, 0, 0.45, 400);
    ctx.save(); ctx.translate(0, up * 0.5); P.hills(1000, G.hill1, 11, 60); ctx.restore();
    ctx.save(); ctx.translate(0, up); P.sea(1040, lt, { amp: 14, gap: 70 }); P.beach(1260, lt); ctx.restore();
    ctx.save(); ctx.translate(-lt * 40, 0); P.ship(760, 1080 + up, 0.35, lt); ctx.restore();
    P.rock(200, 1110 + up, 0.6, G.lateriteDk);
    palm(-20 - up * 0.6, 1480, 1.2, lt); palm(1100 + up * 0.6, 1480, -1.05, lt);
    const dy = -400 * (1 - eob(clamp((lt - 0.05) / 0.4)));
    P.title('COLACHEL', 540, 300 + dy, 150, G.cream, { track: 6 });
    P.tag('KANYAKUMARI DISTRICT', 540, 450, lt, 0.4, { size: 42, bg: G.sea0 });
    P.grain(); P.border();
  } });
  cue(colAt, 'slide', { gain: 0.8 }); cue(colAt + 0.1, 'thud', { gain: 0.5 }); cue(colAt + 0.4, 'pop', { gain: 0.7 });

  // A8 · "the kingdom of Travancore": crimson banners drop in, laterite fort rises from the ground, spear guards; TRAVANCORE
  add({ id: 'a8-travancore', at: travAt, cam: [540, 900], zoom: 0.08, note: 'crimson banners + fort rises + TRAVANCORE', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [540, 700, 260] });
    P.hills(1000, G.hill2, 5, 90);
    // banner plane slides down from the top
    const bd = -700 * (1 - eob(clamp(lt / 0.45)));
    banner(250, 120 + bd, 190, 560, lt); banner(830, 120 + bd * 1.2, 190, 560, lt + 1);
    // fort rises
    const rise = 380 * (1 - eob(clamp((lt - 0.15) / 0.5)));
    ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, 1260 + 300); ctx.clip();
    P.fort(540, 1260 + rise, 1.05, G.laterite);
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.moveTo(542, 1260 + rise - 400); ctx.lineTo(650, 1260 + rise - 375 + Math.sin(lt * 6) * 8); ctx.lineTo(542, 1260 + rise - 345); ctx.fill();
    ctx.restore();
    ctx.fillStyle = G.sandDk; ctx.fillRect(-300, 1260, W + 600, 700);
    ctx.fillStyle = G.sand; ctx.fillRect(-300, 1300, W + 600, 700);
    // spear guards march in from both sides
    const g = sl(lt, 0.3, 0.6, 400);
    P.row(60 - g, 1440, 2, 120, 0.62, { col: G.crimson, spear: true, pose: 'march' }, lt);
    P.row(900 + g, 1440, 2, 120, 0.62, { col: G.crimson, spear: true, pose: 'march', flip: true }, lt);
    P.title('TRAVANCORE', 540, 790, 118, G.cream, { sc: P.pop(lt, t.trav - travAt, 0.3), track: 3 });
    P.brushWipe((lt - (d - 0.28)) / 0.5, G.crimson);
    P.grain(); P.border();
  } });
  cue(travAt, 'slide', { gain: 0.8 }); cue(travAt + 0.4, 'thud', { gain: 0.7 }); cue(travAt + 0.4, 'rumble', { gain: 0.4, dur: 0.6 });
  cue(t.trav, 'pop', { gain: 0.8 }); cue(travAt + 0.6, 'drum', { gain: 0.5 });

  // A9 · "Its king, Marthanda Varma": crowned crimson king (faceless) points out over the green hills; painted route arrow
  add({ id: 'a9-king', at: kingAt, cam: [400, 1000], zoom: 0.1, note: 'crimson crowned king points, MARTHANDA VARMA', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [330, 760, 300], sunCol: G.sunHot });
    const px = -lt * 40;
    ctx.save(); ctx.translate(px * 0.4, 0); P.hills(920, G.hill1, 2, 80); ctx.restore();
    ctx.save(); ctx.translate(px * 0.8, 0); P.hills(1060, G.palm, 9, 70);
    for (let i = 0; i < 5; i++) P.pepperVine(560 + i * 130, 1080, 150 + (i % 2) * 40, lt + i, 0.5);
    ctx.restore();
    // terrace
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1340, W + 600, 700); ctx.fillStyle = G.laterite; ctx.fillRect(-300, 1310, 700, 40);
    const kin = sl(lt, 0, 0.45, -500);
    P.person(80 + kin, 1340, 0.75, { col: G.crimsonDk, spear: true, t: lt });
    P.person(330 + kin, 1340, 1.55, { col: G.crimson, hat: 'crown', pose: lt > 0.35 ? 'point' : 'stand', t: lt });
    P.arrow(600, 920, 960, 980, eo(clamp((lt - 0.45) / 0.8)), G.crimson, 16);
    P.tag('MARTHANDA VARMA', 540, 260, lt, t.marth - kingAt, { size: 56 });
    P.grain(); P.border();
  } });
  cue(kingAt, 'whoosh', { gain: 0.7 }); cue(kingAt + 0.12, 'tock', { gain: 0.6 }); cue(t.marth, 'pop', { gain: 0.8 }); cue(kingAt + 0.5, 'zip', { gain: 0.5 });

  // A10 · "seizing the pepper lands": vines grow, sacks slide in and stack, crimson pennants plant on the hills; PEPPER
  add({ id: 'a10-pepper', at: pepAt, cam: [540, 1100], zoom: 0.1, note: 'pepper vines + sacks + crimson pennants, PEPPER', draw: (lt) => {
    P.bg(lt, { bands: ['#F4DDA6', G.sky1, G.sky2], sun: [800, 520, 170] });
    const seize = eio(clamp((lt - 0.1) / 0.9));
    P.hills(820, P.mix(G.hill1, G.crimson, seize * 0.85), 4, 80); P.hills(960, G.palm, 8, 90);
    [[200, 820, 0.15], [520, 780, 0.3], [860, 830, 0.45]].forEach(([x, y, t0]) => pennant(x, y, 0.8, lt, P.pop(lt, t0, 0.3)));
    ctx.fillStyle = G.palmDk; ctx.fillRect(-300, 1000, W + 600, 1000);
    // vines grow up from the ground
    const gh = eo(clamp(lt / 0.7));
    P.pepperVine(110, 1460, 640 * gh, lt, 1); P.pepperVine(970, 1460, 600 * gh, lt + 2, 1);
    // sacks slide in from the right and stack
    const sx = (k) => sl(lt, k, 0.35, 700);
    sack(420 + sx(0.2), 1420, 1); sack(650 + sx(0.32), 1420, 1, G.sand); sack(535 + sx(0.46), 1240, 0.95);
    P.tag('PEPPER', 540, 360, lt, t.pepper - pepAt, { size: 84, bg: G.pepper });
    P.grain(); P.border();
  } });
  cue(pepAt, 'slide', { gain: 0.7 }); cue(pepAt + 0.15, 'tock', { gain: 0.5 }); cue(pepAt + 0.3, 'tock', { gain: 0.5 }); cue(pepAt + 0.45, 'tock', { gain: 0.5 });
  cue(pepAt + 0.25, 'thud', { gain: 0.5 }); cue(pepAt + 0.5, 'thud', { gain: 0.5 }); cue(t.pepper, 'pop', { gain: 0.8 });

  // A11 · "the Dutch traded in": Dutch ships sail in, a boat ferries pepper sacks; DUTCH EAST INDIA CO.
  add({ id: 'a11-dutch', at: dutchAt, cam: [540, 950], zoom: 0.08, note: 'Dutch ships sail in, sacks on boat, DUTCH EAST INDIA CO.', draw: (lt) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [300, 640, 190] });
    P.sea(940, lt, { amp: 10, gap: 50, cols: [G.sea2, G.sea1] });
    const s1 = sl(lt, 0, 0.6, 700), s2 = sl(lt, 0.15, 0.6, 800);
    P.ship(380 + s2 - lt * 30, 990, 0.45, lt + 1);
    P.ship(700 + s1 - lt * 50, 1160, 0.85, lt);
    P.sea(1180, lt, { amp: 12, gap: 60, cols: [G.sea1, G.sea0] });
    // rowing boat with sacks heading out to the ship
    const bx = 180 + lt * 120;
    ctx.save(); ctx.translate(bx, 1330 + Math.sin(lt * 2.4) * 8);
    sack(-40, -18, 0.42); sack(40, -18, 0.42, G.sand);
    ctx.fillStyle = G.navy; ctx.beginPath(); ctx.moveTo(-150, -30); ctx.lineTo(150, -30); ctx.lineTo(110, 20); ctx.lineTo(-110, 20); ctx.closePath(); ctx.fill();
    ctx.restore();
    P.foam(1330, lt);
    P.tag('DUTCH EAST INDIA CO.', 540, 290, lt, 0.12, { size: 52, bg: G.orange, fg: G.ink });
    P.grain(); P.border();
  } });
  cue(dutchAt, 'whoosh', { gain: 0.7 }); cue(dutchAt + 0.12, 'pop', { gain: 0.7 }); cue(dutchAt + 0.2, 'bubbles', { gain: 0.5, dur: 1.2 }); cue(t.traded, 'tock', { gain: 0.6 });
}
