// v33 part C: lines 8-12 (drill + forts + neighbours -> how big? -> 1777 Udayagiri -> continuity map -> mercy or strategy? -> rewatch loop).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T, L, Le, Wd } from './core/timing.js';
const { G } = P;

// the commander (crimson, orange sash, tricorn) and the captain before the switch (navy)
const CMD = { col: G.crimson, hat: 'tricorn', sash: G.orange };
const KING = { col: G.crimson, hat: 'crown' };

// wobbly flat gouache blob (abstract kingdom shape)
function blob(x, y, r, seed, col, lt = 0) {
  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * TAU;
    const rr = r * (1 + 0.16 * Math.sin(a * 3 + seed * 1.7) + 0.09 * Math.sin(a * 5 + seed * 3.1) + 0.02 * Math.sin(lt * 2 + a * 2 + seed));
    const px = x + Math.cos(a) * rr * 1.08, py = y + Math.sin(a) * rr * 0.92;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
// flat ground strip
const ground = (y, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y); };
// long laterite wall with merlons (y = ground line)
function wall(x0, x1, y, h, col) {
  ctx.fillStyle = col; ctx.fillRect(x0, y - h, x1 - x0, h);
  for (let x = x0; x < x1 - 20; x += 50) ctx.fillRect(x, y - h - 30, 28, 32);
}
// plain stone slab lying in the grass (no marks, no symbols)
function slab(x, y, s, col = '#9A968C') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(10,10,20,0.35)'; ctx.beginPath(); ctx.ellipse(10, 20, 250, 40, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(col, G.ink, 0.45); ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(230, 0); ctx.lineTo(230, 34); ctx.lineTo(-230, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-170, -90); ctx.lineTo(170, -90); ctx.lineTo(230, 0); ctx.lineTo(-230, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(col, G.cream, 0.25); ctx.beginPath(); ctx.moveTo(-170, -90); ctx.lineTo(170, -90); ctx.lineTo(178, -78); ctx.lineTo(-180, -78); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// dust puff row at a ground line
function dust(x, y, k, w = 240) {
  if (k <= 0 || k >= 1) return; ctx.save(); ctx.globalAlpha = 0.7 * (1 - k); ctx.fillStyle = G.sand;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - w / 2 + (i / 5) * w + Math.sin(i * 3) * 20, y - 20 - k * 60 * rnd(i + 3), 40 + k * 50, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// question-mark swing helper
const swing = (lt, a = 0.04, f = 2) => Math.sin(lt * f) * a;

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t8 = L(8), tEuro = Wd('european', 8) - 0.15, tRebuilt = Wd('rebuilt', 8) - 0.1, tMap = Wd('travancore', 8) + 0.15;
  const t9 = L(9), tSome = Wd('some', 9) - 0.1, tOthers = Wd('others', 9) - 0.1, tArg = Wd('force', 9) + 0.3;
  const t10 = L(10), tBur = Wd('buried', 10) - 0.25, t11 = L(11) - 0.05, t12 = L(12) - 0.05;
  const tEnemy = Wd('enemy', 12) - 0.1, tWatch = Wd('watch', 12);

  // 1 ── commander drills the army ───────────────────────────────────────────
  S('c_drill', t8, { cam: [300, 1000], zoom: 0.07, note: 'crimson commander barks orders, crimson rows march in step behind' }, (lt, d) => {
    P.bg(lt, { bands: P.DAY, sun: [820, 380, 150] });
    P.hills(980, G.hill1, 2, 70); P.hills(1080, G.hill2, 5, 50);
    ground(1120, G.sand);
    ctx.fillStyle = G.sandDk; for (let i = 0; i < 10; i++) ctx.fillRect(((rnd(i) * W + lt * 30) % (W + 200)) - 100, 1160 + rnd(i + 4) * 260, 70, 6);
    // two back rows marching in step (same t = in step)
    const off = (lt * 120) % 140;
    for (let r = 0; r < 2; r++) {
      const y = 1170 + r * 90, s = 0.5 + r * 0.1;
      for (let i = -1; i < 8; i++) P.person(380 + i * 140 - off + r * 50, y, s, { col: r ? G.crimson : G.crimsonDk, pose: 'march', t: lt, gun: true });
    }
    // commander, big foreground left, arm snaps up on the beat
    const beat = Math.floor(lt / 0.55) % 2;
    const sl = (1 - P.inn(lt, 0, 0.45)) * -300;
    P.person(210 + sl, 1440, 1.25, { ...CMD, pose: beat ? 'raise' : 'point', t: lt });
    P.tag('COMMANDER', 300, 520, lt, 0.2, { bg: G.crimson, size: 44 });
    P.grain(); P.border();
  });
  cue(t8, 'whoosh', { gain: 0.5 }); cue(t8 + 0.2, 'pop', { gain: 0.5 });
  for (let i = 0; i < 3; i++) cue(t8 + 0.1 + i * 0.55, 'drum', { gain: 0.45 });

  // 2 ── EUROPEAN DRILL: muskets up / down in sync ───────────────────────────
  S('c_drill2', tEuro, { cam: [540, 1150], zoom: 0.08, note: 'side-on rank presents muskets in sync, EUROPEAN DRILL tag' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [540, 760, 260] });
    P.hills(1150, G.laterite, 3, 40);
    ground(1230, G.sandDk);
    const beat = Math.floor(lt / 0.4) % 2, dx = -lt * 60;
    for (let r = 0; r < 2; r++) {
      const s = r ? 0.85 : 0.65, y = r ? 1440 : 1290;
      for (let i = 0; i < 7; i++) {
        const x = 100 + i * (r ? 210 : 170) + dx + (r ? 40 : 0);
        P.person(x, y, s, { col: r ? G.crimson : G.crimsonDk, pose: beat ? 'raise' : 'stand', gun: true, t: lt });
      }
    }
    P.tag('EUROPEAN DRILL', 540, 380, lt, 0.1, { bg: G.navy, size: 56 });
    P.grain(); P.border();
  });
  cue(tEuro, 'slide', { gain: 0.5 }); cue(tEuro + 0.1, 'pop', { gain: 0.6 });
  for (let i = 0; i < 3; i++) cue(tEuro + i * 0.4, 'tock', { gain: 0.4 });

  // 3 ── FORTS REBUILT: laterite forts rise from the ground ───────────────────
  S('c_forts', tRebuilt, { cam: [540, 1000], zoom: 0.06, note: 'three laterite forts push up out of the ground with dust, FORTS REBUILT' }, (lt, d) => {
    P.bg(lt, { sun: [540, 640, 200] });
    P.hills(1000, G.hill1, 7, 80);
    ground(1100, G.sand);
    const F = [[260, 1160, 0.55, 0.0], [800, 1200, 0.6, 0.25], [530, 1360, 0.8, 0.5]];
    for (const [x, y, s, t0] of F) {
      const k = P.pop(lt, t0, 0.5);
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, y + 300); ctx.clip();
      const [sx, sy] = P.shk(lt, t0 + 0.4, 8, 0.3);
      P.fort(x + sx, y + (1 - k) * 330 * s + sy, s, G.laterite);
      ctx.restore();
      dust(x, y, (lt - t0) / 0.8, 520 * s);
    }
    P.tag('FORTS REBUILT', 540, 340, lt, Wd('forts', 8) - tRebuilt, { bg: G.laterite, size: 56 });
    P.grain(); P.border();
  });
  cue(tRebuilt, 'rumble', { gain: 0.5 }); [0, 0.25, 0.5].forEach((o) => cue(tRebuilt + o + 0.35, 'thud', { gain: 0.6 }));
  cue(Wd('forts', 8), 'pop', { gain: 0.5 });

  // 4 ── NEIGHBOURS TAKEN: painted blob map, crimson floods north ─────────────
  const NB = [[300, 980, 120, 1, G.hill1], [720, 940, 140, 2, G.sky1], [500, 760, 130, 3, G.sea2], [820, 660, 110, 4, G.sandDk], [280, 620, 120, 5, G.sky2], [600, 470, 120, 6, G.palm]];
  S('c_map', tMap, { cam: [540, 900], zoom: 0.1, note: 'abstract painted blob map; crimson home blob swallows the neighbour blobs one by one' }, (lt, d) => {
    P.bg(lt, { bands: [G.sea1, G.sea2, G.sea1], sun: null });
    // paper card
    ctx.save(); ctx.translate(540, 820); ctx.rotate(-0.02 + Math.sin(lt * 0.7) * 0.006);
    ctx.fillStyle = G.ink; ctx.fillRect(-430 + 14, -560 + 16, 860, 1120);
    ctx.fillStyle = G.paper; ctx.fillRect(-430, -560, 860, 1120);
    ctx.restore();
    // home kingdom at the southern tip, grows
    const grow = eio(clamp(lt / (d - 0.3)));
    blob(560, 1240, 120 + grow * 60, 9, G.crimson, lt);
    NB.forEach(([x, y, r, s, c], i) => {
      const k = clamp((lt - 0.35 - i * 0.28) / 0.3);
      blob(x, y, r, s, P.mix(c, G.crimson, eo(k)), lt);
      if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = 0.6; blob(x, y, r * (0.4 + k * 0.7), s + 2, G.crimsonDk, lt); ctx.restore(); }
      P.burst(x, y, lt, 0.35 + i * 0.28 + 0.25, { col: G.gold, r: 120, n: 8 });
    });
    // flood arrow north
    P.arrow(560, 1180, 560, 560, clamp((lt - 0.2) / 1.6), G.crimsonDk, 16);
    P.tag('TRAVANCORE', 560, 1250, lt, 0.05, { bg: G.ink, size: 40 });
    P.tag('NEIGHBOURS TAKEN', 540, 300, lt, Wd('neighbours', 8) - tMap, { bg: G.crimson, size: 54 });
    P.grain(); P.border();
  });
  cue(tMap, 'zip', { gain: 0.5 });
  NB.forEach((_, i) => cue(tMap + 0.6 + i * 0.28, 'sparkle', { gain: 0.35 + i * 0.03 }));
  cue(Wd('neighbours', 8), 'bell', { gain: 0.6 });

  // 5 ── HOW BIG? ───────────────────────────────────────────────────────────
  S('c_howbig', t9, { cam: [540, 700], zoom: 0.08, note: 'HOW BIG? slams onto the Colachel beach poster' }, (lt, d) => {
    P.bg(lt, { bands: P.DAY, sun: [540, 820, 230] });
    P.sea(1000, lt); P.beach(1260, lt);
    P.ship(860 - lt * 30, 1010, 0.35, lt);
    P.palm(120, 1440, 0.9, lt);
    const k = P.pop(lt, 0.05, 0.4), [sx, sy] = P.shk(lt, 0.3, 14);
    P.title('HOW BIG?', 540 + sx, 520 + sy, 160, G.cream, { sc: 0.4 + 0.6 * k, rot: swing(lt, 0.03), a: clamp(k * 3) });
    P.tag('COLACHEL', 540, 760, lt, 0.4, { bg: G.navy, size: 44 });
    P.grain(); P.border();
  });
  cue(t9, 'slam', { gain: 0.8 });

  // 6 ── CRUSHING BLOW? ─────────────────────────────────────────────────────
  S('c_crush', tSome, { cam: [540, 900], zoom: 0.1, note: 'giant cannon bursts over the beach, CRUSHING BLOW?' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky3, G.crimson, G.crimsonDk], sun: [540, 700, 220], sunCol: G.sunHot });
    const [sx, sy] = P.shk(lt, 0.15, 22, 0.6);
    ctx.save(); ctx.translate(sx, sy);
    P.burst(540, 760, lt, 0.1, { col: G.orange, r: 700, n: 16 });
    P.burst(540, 760, lt, 0.5, { col: G.sunHot, r: 520, n: 12 });
    P.burst(300, 900, lt, 0.9, { col: G.orange, r: 380, n: 12 });
    P.sea(1080, lt, { cols: [G.sea1, G.sea0] }); P.beach(1240, lt);
    P.cannon(240, 1330, 0.9, -0.25, clamp((lt - 0.1) / 0.7));
    P.cannon(760, 1380, 0.9, -0.2, clamp((lt - 0.55) / 0.7));
    ctx.restore();
    P.title('CRUSHING', 540, 380, 150, G.cream, { sc: P.pop(lt, 0.05) || 0.001 });
    P.title('BLOW?', 540, 540, 170, G.sunHot, { sc: P.pop(lt, 0.25) || 0.001 });
    P.grain(); P.border();
  });
  cue(tSome, 'slam', { gain: 0.9 }); cue(tSome + 0.05, 'rumble', { gain: 0.6 }); cue(tSome + 0.55, 'thud', { gain: 0.6 }); cue(Wd('crushing', 9), 'slam', { gain: 0.7 });

  // 7 ── SMALL FORCE? ───────────────────────────────────────────────────────
  S('c_small', tOthers, { cam: [540, 1000], zoom: 0.08, note: 'calm wide beach, one tiny ship + three tiny navy figures, SMALL FORCE?' }, (lt, d) => {
    P.bg(lt, { bands: P.DAY, sun: [800, 560, 120] });
    P.sea(900, lt, { amp: 8 }); P.beach(1180, lt);
    P.ship(380 + lt * 25, 910, 0.18, lt);
    for (let i = 0; i < 3; i++) P.person(470 + i * 40 + lt * 20, 1290, 0.16, { col: G.navy, hat: 'tricorn', pose: 'march', t: lt + i * 0.2 });
    // magnifier ring around them
    const k = P.inn(lt, 0.3, 0.5);
    ctx.save(); ctx.strokeStyle = G.crimson; ctx.lineWidth = 10; ctx.setLineDash([24, 16]); ctx.lineDashOffset = -lt * 60;
    ctx.beginPath(); ctx.arc(530 + lt * 20, 1250, 130, 0, TAU * k); ctx.stroke(); ctx.restore();
    P.title('SMALL', 540, 380, 150, G.navy, { shadow: G.cream, sc: P.pop(lt, 0.05) || 0.001 });
    P.title('FORCE?', 540, 540, 150, G.navy, { shadow: G.cream, sc: P.pop(lt, 0.2) || 0.001 });
    P.grain(); P.border();
  });
  cue(tOthers, 'whoosh', { gain: 0.5 }); cue(tOthers + 0.1, 'pop', { gain: 0.5 }); cue(Wd('small', 9), 'plop', { gain: 0.6 });

  // 8 ── ARGUED: split poster + stamp ───────────────────────────────────────
  S('c_argued', tArg, { cam: [540, 860], zoom: 0.06, note: 'two half-posters (burst vs tiny ship) slide apart, ARGUED stamp slams' }, (lt, d) => {
    P.bg(lt, { bands: [G.paper, G.paper], sun: null });
    const sep = P.inn(lt, 0, 0.4) * 30;
    // left half: blow
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 0, 540 - sep + 300, H); ctx.clip();
    P.bg(lt, { bands: [G.sky3, G.crimson, G.crimsonDk], sun: [270, 760, 160], sunCol: G.sunHot });
    P.burst(270, 760, (lt % 0.6), 0, { col: G.orange, r: 360, n: 12 });
    P.sea(1100, lt, { cols: [G.sea1, G.sea0] });
    P.title('BLOW?', 270, 420, 110, G.cream);
    ctx.restore();
    // right half: small
    ctx.save(); ctx.beginPath(); ctx.rect(540 + sep, 0, 840, H); ctx.clip();
    P.bg(lt, { bands: P.DAY, sun: [820, 600, 90] });
    P.sea(1000, lt, { amp: 8 }); P.ship(810, 1010, 0.2, lt);
    P.title('SMALL?', 810, 420, 110, G.navy, { shadow: G.cream });
    ctx.restore();
    ctx.fillStyle = G.ink; ctx.fillRect(540 - sep, 0, sep * 2, H);
    // stamp
    const k = P.pop(lt, 0.2, 0.3), sc = lerp(2.4, 1, k);
    if (lt > 0.2) {
      ctx.save(); ctx.translate(540, 1150); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 2);
      ctx.strokeStyle = G.crimson; ctx.lineWidth = 14; ctx.strokeRect(-270, -85, 540, 170);
      ctx.fillStyle = 'rgba(246,236,210,0.85)'; ctx.fillRect(-263, -78, 526, 156);
      ctx.restore();
      P.title('ARGUED', 540, 1150, 130, G.crimson, { rot: -0.12, sc, a: clamp(k * 2), shadow: null });
    }
    P.grain(); P.border();
  });
  cue(tArg, 'zip', { gain: 0.4 }); cue(tArg + 0.2, 'slam', { gain: 0.85 });

  // 9 ── 1777: night, the commander walks inland ────────────────────────────
  S('c_1777', t10, { cam: [540, 900], zoom: 0.07, note: 'night beach, crimson commander walks inland away from the sea, 1777' }, (lt, d) => {
    P.night(lt);
    P.hills(1020, '#1E2A3F', 4, 90);
    P.sea(1080, lt, { cols: ['#1A2E44', '#12243A'], amp: 10 });
    ground(1250, '#3A3346'); P.foam(1250, lt);
    P.palm(90, 1450, 1, lt, '#0B1220'); P.palm(980, 1420, 0.9, lt, '#0B1220');
    const x = lerp(380, 700, eio(clamp(lt / d))), a = 1 - 0.5 * clamp((lt - d + 0.5) / 0.5);
    ctx.save(); ctx.globalAlpha = a; P.person(x, 1400, 0.8, { ...CMD, pose: 'march', t: lt, flip: false }); ctx.restore();
    const k = P.pop(lt, Wd('1777', 10) - t10 - 0.1, 0.4);
    P.title('1777', 540, 520, 220, G.sunHot, { sc: k || 0.001, a: clamp(k * 3) });
    P.tag('DE LANNOY', 540, 740, lt, 0.15, { bg: G.crimson, size: 44 });
    P.grain(); P.border();
  });
  cue(t10, 'whoosh', { gain: 0.4 }); cue(Wd('1777', 10), 'bell', { gain: 0.5 });

  // 10 ── UDAYAGIRI FORT: walls + a plain stone slab ─────────────────────────
  const tSlab = Wd('inland', 10) - 0.35;
  const grave = (lt) => {
    P.night(lt);
    P.hills(880, '#223049', 8, 120); P.hills(960, '#1B2840', 2, 70);
    // palms behind the wall
    P.palm(160, 1060, 0.75, lt, '#0E1A28'); P.palm(860, 1040, 0.8, lt, '#0E1A28'); P.palm(620, 1020, 0.6, lt, '#0E1A28');
    const wc = P.mix(G.laterite, G.night, 0.45), wd = P.mix(G.lateriteDk, G.night, 0.4);
    const rise = P.inn(lt, 0, 0.6);
    // back wall + bastions slide up
    ctx.save(); ctx.translate(0, (1 - rise) * 120);
    wall(-100, 1180, 1100, 230, wc);
    for (const bx of [130, 950]) { ctx.fillStyle = wd; ctx.beginPath(); ctx.moveTo(bx - 90, 1100); ctx.lineTo(bx - 70, 820); ctx.lineTo(bx + 70, 820); ctx.lineTo(bx + 90, 1100); ctx.closePath(); ctx.fill(); for (let i = -70; i < 70; i += 46) ctx.fillRect(bx + i, 788, 28, 34); }
    ctx.fillStyle = wd; ctx.fillRect(490, 980, 100, 120); ctx.beginPath(); ctx.arc(540, 980, 50, Math.PI, 0); ctx.fill();
    ctx.restore();
    // courtyard grass
    ground(1100, '#24352E');
    ctx.fillStyle = '#2E4438'; for (let i = 0; i < 16; i++) ctx.fillRect(rnd(i + 21) * W, 1130 + rnd(i + 40) * 300, 50, 5);
    // side walls in perspective
    ctx.fillStyle = wd; ctx.beginPath(); ctx.moveTo(-100, 1100); ctx.lineTo(60, 1100); ctx.lineTo(-40, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1020, 1100); ctx.lineTo(1180, 1100); ctx.lineTo(1380, 1500); ctx.lineTo(1120, 1500); ctx.closePath(); ctx.fill();
    // moonlight pool + slab
    ctx.save(); ctx.globalAlpha = 0.18 + 0.04 * Math.sin(lt * 2); ctx.fillStyle = '#E9E1C8'; ctx.beginPath(); ctx.ellipse(540, 1330, 360, 90, 0, 0, TAU); ctx.fill(); ctx.restore();
    slab(540, 1350, 1.05);
    // fireflies
    for (let i = 0; i < 14; i++) {
      const fx = 120 + rnd(i + 7) * 840 + Math.sin(lt * 0.9 + i) * 30, fy = 1000 + rnd(i + 70) * 400 + Math.cos(lt * 1.1 + i * 2) * 24;
      ctx.fillStyle = `rgba(255,209,92,${0.4 + 0.4 * Math.sin(lt * 4 + i)})`; ctx.beginPath(); ctx.arc(fx, fy, 6, 0, TAU); ctx.fill();
    }
    P.tag('UDAYAGIRI FORT', 500, 580, lt, Wd('udayagiri', 10) - tBur, { bg: G.laterite, size: 54 });
    P.tag('1777', 540, 710, lt, 0.2, { bg: G.ink, size: 46, rot: 0.04 });
    P.grain(); P.border();
  };
  S('c_grave', tBur, { cam: [540, 1000], zoom: 0.06, note: 'moonlit Udayagiri fort walls rise inland, palms, a plain stone slab in the courtyard, fireflies' }, (lt) => grave(lt));
  S('c_slab', tSlab, { cam: [540, 1360], zoom: 0.32, note: 'push in on the plain stone slab inside the fort walls (no symbols)' }, (lt) => grave(lt + tSlab - tBur));
  cue(tBur, 'slide', { gain: 0.4 }); cue(Wd('udayagiri', 10), 'pop', { gain: 0.5 }); cue(Wd('inland', 10), 'tock', { gain: 0.3 });

  // 11 ── series continuity map (counter ticks to 1 / 38) ─────────────────────
  add({ id: 'c_map38', at: t11, nocap: true, zoom: 0.02, note: 'continuity map, Kanyakumari paints, 1 / 38', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 1, lt, d }) });
  cue(t11, 'whoosh', { gain: 0.4 }); cue(t11 + 0.6, 'sparkle', { gain: 0.5 }); cue(t11 + 1.4, 'sparkle', { gain: 0.45 }); cue(t11 + 2.0, 'bell', { gain: 0.6 });
  cue(Wd('next', 11), 'tock', { gain: 0.4 });

  // 12 ── MERCY OR STRATEGY? king + commander ─────────────────────────────────
  S('c_mercy', t12, { cam: [540, 1100], zoom: 0.08, note: 'king and crimson commander face each other on the beach, MERCY / OR STRATEGY? title' }, (lt, d) => {
    P.bg(lt, { sun: [540, 900, 240] });
    P.sea(1050, lt); P.beach(1250, lt);
    P.palm(60, 1450, 0.8, lt); P.palm(1000, 1430, 0.75, lt, G.palmDk);
    const sl = (1 - P.inn(lt, 0, 0.5)) * 260;
    P.person(330 - sl, 1440, 1.05, { ...KING, pose: 'point', t: lt });
    P.person(750 + sl, 1440, 1.05, { ...CMD, t: lt, flip: true });
    P.title('MERCY', 540, 380, 150, G.cream, { sc: P.pop(lt, 0.05) || 0.001, rot: swing(lt, 0.02) });
    const ts = Wd('smart', 12) - t12 - 0.15;
    P.title('OR STRATEGY?', 540, 560, 100, G.crimson, { shadow: G.ink, sc: P.pop(lt, ts) || 0.001, rot: -swing(lt, 0.02) });
    P.grain(); P.border();
  });
  cue(t12, 'pop', { gain: 0.6 }); cue(Wd('smart', 12) - 0.1, 'pop', { gain: 0.6 });

  // 13 ── the balance: MERCY? vs STRATEGY?, arrow down to the comments ───────
  S('c_scale', tEnemy, { cam: [540, 800], zoom: 0.06, note: 'balance tips MERCY? vs STRATEGY?, painted arrow points down to captions on "below"' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky2], sun: null });
    P.hills(1250, G.sandDk, 3, 30);
    const tilt = Math.sin(lt * 2.6) * 0.16 * (1 - 0.4 * clamp(lt / d));
    const cx = 540, cy = 520;
    ctx.fillStyle = G.ink; ctx.fillRect(cx - 12, cy, 24, 640); ctx.fillRect(cx - 110, cy + 630, 220, 30);
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.fillRect(-360, -10, 720, 20); ctx.restore();
    for (const sd of [-1, 1]) {
      const ex = cx + Math.cos(tilt) * 340 * sd, ey = cy + Math.sin(tilt) * 340 * sd;
      ctx.strokeStyle = G.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 110, ey + 260); ctx.moveTo(ex, ey); ctx.lineTo(ex + 110, ey + 260); ctx.stroke();
      ctx.fillStyle = sd < 0 ? G.crimson : G.navy; ctx.beginPath(); ctx.ellipse(ex, ey + 262, 150, 34, 0, 0, Math.PI); ctx.fill();
      if (sd < 0) P.person(ex, ey + 250, 0.5, { ...KING, t: lt });
      else P.person(ex, ey + 250, 0.5, { ...CMD, t: lt, flip: true });
      P.tag(sd < 0 ? 'MERCY?' : 'STRATEGY?', ex, ey + 380, lt, sd < 0 ? 0.1 : 0.3, { bg: sd < 0 ? G.crimson : G.navy, size: 40 });
    }
    const tb = Wd('below', 12) - tEnemy - 0.1;
    P.arrow(540, 1250, 540, 1440, clamp((lt - tb) / 0.35) + Math.sin(lt * 8) * 0.02 * (lt > tb + 0.35 ? 1 : 0), G.crimson, 22);
    P.grain(); P.border();
  });
  cue(tEnemy, 'slide', { gain: 0.4 }); cue(tEnemy + 0.15, 'tock', { gain: 0.4 }); cue(tEnemy + 0.35, 'tock', { gain: 0.4 }); cue(Wd('below', 12) - 0.1, 'zip', { gain: 0.5 });

  // 14 ── rewatch loop: the captain turns navy -> crimson again, sun sets ────
  S('c_loop', tWatch, { cam: [540, 1100], zoom: 0.1, note: 'captain alone on the beach, navy -> crimson again at "became", sun sinks' }, (lt, d) => {
    const ts = Wd('became', 12) - tWatch, k = eio(clamp((lt - ts) / 0.8));
    const sy = lerp(700, 1080, clamp(lt / d));
    P.bg(lt, { sun: [540, sy, 230] });
    P.sea(1060, lt); P.beach(1270, lt);
    P.palm(80, 1460, 0.85, lt); P.palm(1010, 1440, 0.7, lt);
    // light rays at the switch
    if (lt > ts) {
      ctx.save(); ctx.globalAlpha = 0.35 * (1 - clamp((lt - ts - 0.6) / 1.2)); ctx.fillStyle = G.sunHot;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + lt * 0.4; ctx.beginPath(); ctx.moveTo(540, 1050); ctx.lineTo(540 + Math.cos(a) * 900, 1050 + Math.sin(a) * 900); ctx.lineTo(540 + Math.cos(a + 0.12) * 900, 1050 + Math.sin(a + 0.12) * 900); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    P.burst(540, 1050, lt, ts, { col: G.sunHot, r: 420, n: 14 });
    const col = P.mix(G.navy, G.crimson, k);
    P.person(540, 1460, 1.35, { col, hat: 'tricorn', sash: G.orange, pose: k > 0.5 ? 'raise' : 'stand', t: lt });
    P.tag('DE LANNOY', 540, 400, lt, 0.1, { bg: G.navy, size: 50 });
    P.tag('COMMANDER', 540, 560, lt, Wd('general', 12) - tWatch - 0.1, { bg: G.crimson, size: 56, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(tWatch, 'whoosh', { gain: 0.4 }); cue(tWatch + 0.1, 'pop', { gain: 0.4 });
  cue(Wd('became', 12) - 0.15, 'swell', { gain: 0.7, dur: 1.2 }); cue(Wd('became', 12) + 0.3, 'sparkle', { gain: 0.6 }); cue(Wd('general', 12), 'pop', { gain: 0.5 });
}
