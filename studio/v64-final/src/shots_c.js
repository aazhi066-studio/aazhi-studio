// v64 part C: lines 7-12 (L(7)=26.691 -> end 49.06). AAZHI 38 #32 Vellore: the last king of Kandy.
// c1-crown  teak throne hall, the EMPTY throne with the plain cap-crown on its cushion, two white chiefs waiting at the side
//           (A NEW KING?); on 'kept' a red sleeve + white glove reaches down from the top, lifts the crown and carries it
//           out of frame: the throne stays empty (THE BRITISH KEPT THE CROWN)
// c2-ship   moonlit night sea, a small dark ship (no flag) sails toward a low coast, the faceless king alone at the stern
//           rail, rope loop on his wrists (CAPTURED); dissolve to the Vellore fort walls over the black moat (VELLORE FORT)
// c3-cell   stone room, one barred window, the light patch slides across the floor and climbs the wall, dust in the beam,
//           the king seated small on a plain bench without his crown, corner counter 1815 -> 1832 (A PRISONER, ~16 YEARS);
//           silent beat 35.41-36.31: no cues, no new tags, only light and dust
// c4-tomb   dusk over the wide pale Palar riverbed, the pearl-white domed memorial on the bank; its step lamp goes out,
//           then the dome glows like the pearl of frame 0 (DIED 1832, TOMB BY THE PALAR, TODAY: MUTHU MANDAPAM)
// c5-map    continuity 32 / 38, next stop Ranipet (nocap)
// c6-ask    moonlight: the memorial by the river; its reflection in the water strip is the EMPTY THRONE (HERO OR TYRANT?)
// c7-loop   a1Pearl preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless figures, no flags/emblems/religious symbols, no inscription text, no gore. Deterministic (rnd only).
import * as P from './poster.js';
import { C, throne, king, chief, velloreFort, memorial, a1Pearl, crownCap, oilLamp, glow, hall, birds } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

const pick = (k, d) => (C && C[k] !== undefined ? C[k] : d);
const TEAK = pick('teak', ['#3A2418', '#5C3A26']), GLOW = pick('glow', '#F4B860'), GOLD = pick('gold', '#D9A63A');
const SEA = pick('sea', ['#0E1A2C', '#1D2F4A']), MOON = pick('moon', '#F3EBD0'), FOAM = pick('foam', '#CFE3EA');
const CELL = pick('cell', '#2B2C33'), WIN = pick('winLight', '#F2E2B6');
const SAND = pick('sand', ['#E8D3A8', '#CDB283']), DUSK = pick('dusk', ['#F2B880', '#B9708A']);
const GRANITE = pick('granite', '#8F8578'), GRANITE_SH = pick('graniteSh', '#5F574E');
const CRIMSON = pick('crimson', '#C8243A'), REDCOAT = pick('redcoat', '#B8322E'), INK = pick('ink', '#1C1A22');
const CREAM = pick('cream', '#F6ECD2'), PEARL = pick('pearl', '#F5F1E6');
const LAKE = pick('lake', '#3E6E80');

// ---------- local shapes ----------
// red sleeve with a white glove, reaching down from above the frame to the point (hx, hy)
function gloveArm(hx, hy, grip, lt) {
  ctx.save();
  const sx = hx + 150, sy = -260;
  const ang = Math.atan2(hy - sy, hx - sx), len = Math.hypot(hx - sx, hy - sy);
  ctx.translate(sx, sy); ctx.rotate(ang);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(14, -40, len - 60, 92);
  ctx.fillStyle = REDCOAT; ctx.fillRect(0, -46, len - 70, 92);
  ctx.fillStyle = '#8E2220'; ctx.fillRect(0, 22, len - 70, 24);
  // white cuff
  ctx.fillStyle = '#F4F1EA'; ctx.fillRect(len - 110, -50, 40, 100);
  ctx.restore();
  // glove (fingers curl as grip 0..1)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang - Math.PI / 2);
  ctx.fillStyle = '#F4F1EA';
  ctx.beginPath(); ctx.ellipse(0, -10, 44, 40, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const fx = -30 + i * 20, fl = 52 - grip * 22;
    ctx.beginPath(); ctx.roundRect(fx - 9, 10, 18, fl, 9); ctx.fill();
  }
  ctx.beginPath(); ctx.roundRect(36, -20, 18, 44 - grip * 10, 9); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-40, 4, 80, 6);
  ctx.restore();
}
// small dark sailing ship, no flag. (x, y) = waterline centre, faces +x. Returns the stern rail point.
function darkShip(x, y, s, lt) {
  const bob = Math.sin(lt * 2.2) * 6, roll = Math.sin(lt * 1.7) * 0.025;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(roll); ctx.scale(s, s);
  // sails (dim moonlit canvas)
  ctx.fillStyle = '#C9C4B4';
  ctx.beginPath(); ctx.moveTo(-20, -90); ctx.quadraticCurveTo(80, -260, -10, -430); ctx.lineTo(-20, -430); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#B5B0A2';
  ctx.beginPath(); ctx.moveTo(130, -100); ctx.quadraticCurveTo(210, -230, 140, -350); ctx.lineTo(130, -350); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(150, -110); ctx.lineTo(320, -70); ctx.lineTo(150, -300); ctx.closePath(); ctx.fill();
  // masts
  ctx.strokeStyle = '#141A26'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-20, -60); ctx.lineTo(-20, -450); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(130, -60); ctx.lineTo(130, -370); ctx.stroke();
  // hull
  ctx.fillStyle = '#141A26';
  ctx.beginPath(); ctx.moveTo(-300, -110); ctx.lineTo(-250, -110); ctx.lineTo(-240, -80); ctx.lineTo(260, -80); ctx.lineTo(340, -110);
  ctx.quadraticCurveTo(290, 10, 200, 20); ctx.lineTo(-220, 20); ctx.quadraticCurveTo(-290, 0, -300, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2A3348'; ctx.fillRect(-240, -70, 490, 10);
  // stern rail
  ctx.strokeStyle = '#2A3348'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-300, -150); ctx.lineTo(-180, -150); ctx.stroke();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-296 + i * 28, -150); ctx.lineTo(-296 + i * 28, -110); ctx.stroke(); }
  ctx.restore();
}
function moonPath(x, y, r) {
  glow(x, y, r * 3, MOON, 0.22);
  ctx.fillStyle = MOON; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function stars(lt, n = 40, yMax = 900) {
  for (let i = 0; i < n; i++) {
    const x = 60 + rnd(i * 3.1) * 960, y = 120 + rnd(i * 7.7) * (yMax - 120), a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(lt * 2 + i));
    ctx.fillStyle = `rgba(243,235,208,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
function smokeCurl(x, y, lt, t0) {
  const k = clamp((lt - t0) / 1.4); if (lt < t0 || k >= 1) return;
  ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = '#EFE6D2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12, yy = y - u * 160 * eo(k); ctx.lineTo(x + Math.sin(u * 7 + lt * 3) * 14 * u, yy); } ctx.stroke(); ctx.restore();
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── c1 the crown leaves the empty throne (line 7)
  const t1 = L(7), t2 = L(8);
  const tNew = Wd('new', 7) - t1, tKept = Wd('kept', 7) - t1;
  S('c1-crown', t1, { cam: [540, 820], zoom: 0.035, note: 'empty throne, crown on cushion, chiefs wait (A NEW KING?); red-sleeved glove lifts the crown out of frame (THE BRITISH KEPT THE CROWN)' }, (lt, d) => {
    hall(lt, { floorY: 1300, lamps: false });
    // throne, empty
    const ty = 1300, ts = 1.1;
    throne(540, ty, ts, lt, { crown: false, glow: 0.8 });
    // the crown: rests on the cushion, then is lifted up and out
    const cy0 = ty - 262 * ts;
    const reach = eio(clamp((lt - tKept + 0.15) / 0.55));          // arm comes down
    const lift = eio(clamp((lt - tKept - 0.6) / 0.9));             // arm carries crown up and out
    const handY = lerp(-150, cy0 - 70, reach) - lift * (cy0 + 300);
    const handX = 540 + lift * 120;
    const cx = lift > 0 ? handX : 540, cyy = lift > 0 ? handY + 82 : cy0;
    // chiefs waiting at the side (look toward the throne)
    chief(180, 1330, 0.62, lt, { turn: 0.15, flip: false });
    chief(890, 1340, 0.6, lt + 0.4, { turn: 0.15, flip: true });
    crownCap(cx, cyy, 1.0, lt, { rot: lift * 0.12 });
    if (lift <= 0) glow(540, cy0 - 40, 160, '#FFDC8C', 0.3 * (1 - reach));
    if (reach > 0 && lift < 1) gloveArm(handX, handY, clamp((lt - tKept - 0.45) / 0.2), lt);
    P.vignette(0.45);
    P.tag('A NEW KING?', 540, 250, lt, tNew, { bg: CREAM, fg: INK, size: 60 });
    P.tag('THE BRITISH KEPT THE CROWN', 540, 1450, lt, tKept, { bg: CRIMSON, size: 46, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t1 + tNew, 'swell', { gain: 0.25 });
  cue(t1 + tKept + 0.6, 'thud', { gain: 0.5 });

  // ── c2 shipped across the night sea, dissolve to Vellore fort (line 8)
  const t3 = L(9);
  const tVel = Wd('Vellore', 8) - t2, tFort = Wd('Fort', 8) - t2;
  S('c2-ship', t2, { cam: [540, 1000], zoom: 0.03, note: 'night sea, dark ship (no flag), bound faceless king at the stern rail (CAPTURED); dissolve to Vellore fort walls over the moat (VELLORE FORT)' }, (lt, d) => {
    // night sky bands
    const bands = ['#0B1424', SEA[0], '#16243B', SEA[1]];
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, -300 + i * 330, W + 600, 340 + (i === 3 ? 900 : 0)); });
    stars(lt, 46, 820);
    moonPath(800, 420, 92);
    // low coast on the right horizon
    const hz = 1060;
    ctx.fillStyle = '#0A1220'; ctx.beginPath(); ctx.moveTo(620, hz); ctx.quadraticCurveTo(760, hz - 50, 900, hz - 38); ctx.quadraticCurveTo(1000, hz - 70, 1400, hz - 46); ctx.lineTo(1400, hz); ctx.closePath(); ctx.fill();
    // sea
    ctx.fillStyle = SEA[1]; ctx.fillRect(-300, hz, W + 600, 1200);
    // moon road on the water
    for (let i = 0; i < 14; i++) {
      const y = hz + 20 + i * i * 4.2 + i * 10, w = 40 + i * 14, o = Math.sin(lt * 2 + i * 1.3) * (10 + i * 2);
      ctx.fillStyle = `rgba(243,235,208,${0.5 - i * 0.03})`; ctx.fillRect(800 - w / 2 + o, y, w, 5 + i * 0.6);
    }
    for (let i = 0; i < 5; i++) {
      const y = hz + 80 + i * 120, c = i % 2 ? SEA[0] : '#16243B';
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-300, y + 40);
      for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.012 + lt * (1.2 + i * 0.2) + i) * (8 + i * 3));
      ctx.lineTo(W + 300, y + 400); ctx.lineTo(-300, y + 400); ctx.closePath(); ctx.fill();
    }
    // ship crossing left -> right toward the coast
    const sx = lerp(330, 560, eio(clamp(lt / d))), sy = hz + 170, ss = 1.05;
    darkShip(sx, sy, ss, lt);
    // the king at the stern rail, bound
    const bob = Math.sin(lt * 2.2) * 6;
    king(sx - 215 * ss, sy + bob - 108 * ss, 0.36, lt, { pose: 'stand', crown: false, bound: true, tint: ['#9DB2C8', 0.35] });
    // wake + foam
    ctx.strokeStyle = FOAM; ctx.lineWidth = 5; ctx.globalAlpha = 0.7;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx - 330 - i * 90, sy + 10 + i * 14); ctx.quadraticCurveTo(sx - 260 - i * 60, sy + 2 + i * 10, sx - 300 * ss, sy + 8); ctx.stroke(); }
    ctx.globalAlpha = 1;
    P.tag('CAPTURED', 540, 260, lt, 0.05, { bg: CRIMSON, size: 62 });
    // dissolve to the fort
    const k = eio(clamp((lt - tVel + 0.1) / 0.75));
    if (k > 0) {
      ctx.save(); ctx.globalAlpha = k; velloreFort(lt, { night: true }); ctx.restore();
      P.tag('VELLORE FORT', 540, 260, lt, tVel + 0.2, { bg: CREAM, fg: INK, size: 62 });
    }
    P.vignette(0.4);
    P.grain(); P.border();
  });
  cue(t2 + 0.05, 'whoosh', { gain: 0.25 });
  cue(t2 + tFort, 'slam', { gain: 0.55 });

  // ── c3 the cell, sixteen years (line 9 + silent beat 2)
  const t4 = L(10);
  const tPris = Wd('prisoner', 9) - t3, tSix = Wd('sixteen', 9) - t3;
  const silent = 35.41 - t3;
  S('c3-cell', t3, { cam: [540, 900], zoom: 0.03, note: 'stone cell, barred window, light patch crosses floor and climbs wall, king seated without crown, 1815->1832 (A PRISONER, ~16 YEARS); silent beat = light + dust only' }, (lt, d) => {
    const p = clamp(lt / d);
    // back wall of granite blocks in cold grey
    ctx.fillStyle = CELL; ctx.fillRect(-300, -300, W + 600, H + 600);
    for (let r = 0; r < 10; r++) for (let c = -1; c < 6; c++) {
      const bx = c * 220 + (r % 2) * 110, by = r * 120;
      ctx.fillStyle = (r + c) % 3 === 0 ? '#33343C' : (r + c) % 3 === 1 ? '#2F3037' : '#282930';
      ctx.fillRect(bx + 6, by + 6, 208, 108);
    }
    // floor
    const fy = 1200;
    ctx.fillStyle = '#212228'; ctx.fillRect(-300, fy, W + 600, 900);
    ctx.fillStyle = '#1A1B20'; ctx.fillRect(-300, fy, W + 600, 14);
    // window (high, left)
    const wx = 190, wy = 300, ww = 220, wh = 260;
    ctx.fillStyle = '#17181D'; ctx.fillRect(wx - 22, wy - 22, ww + 44, wh + 44);
    ctx.fillStyle = WIN; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#17181D'; for (let i = 1; i < 4; i++) ctx.fillRect(wx + i * ww / 4 - 8, wy, 16, wh);
    // light patch: on the floor at first, slides right and climbs the right wall (time passing)
    const px = lerp(140, 980, eio(p));
    const climb = clamp((px - 760) / 220);
    const patch = [];
    const pw = 300, depth = 170;
    // floor quad (with climb, top edge rises on the wall)
    const x0 = px - pw / 2, x1 = px + pw / 2;
    patch.push([x0 - 60, fy + 40 + depth], [x1 + 60, fy + 40 + depth], [x1, fy + 40], [x0, fy + 40]);
    const beam = [[wx, wy], [wx + ww, wy], [x1 + 60, fy + 40 + depth], [x0 - 60, fy + 40 + depth]];
    // beam
    ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = WIN; ctx.beginPath(); beam.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.restore();
    // patch on floor
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - climb * 0.6); ctx.fillStyle = WIN; ctx.beginPath(); patch.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
    // bar shadows on the patch
    ctx.fillStyle = '#212228';
    for (let i = 1; i < 4; i++) { const u = i / 4; ctx.beginPath(); ctx.moveTo(lerp(x0, x1, u) - 8, fy + 40); ctx.lineTo(lerp(x0, x1, u) + 8, fy + 40); ctx.lineTo(lerp(x0 - 60, x1 + 60, u) + 12, fy + 40 + depth); ctx.lineTo(lerp(x0 - 60, x1 + 60, u) - 12, fy + 40 + depth); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // patch climbing the wall (right)
    if (climb > 0) {
      ctx.save(); ctx.globalAlpha = 0.5 * climb; ctx.fillStyle = WIN;
      const wyTop = fy - 420 * climb; ctx.fillRect(820, wyTop, 200, 380 * climb);
      ctx.fillStyle = CELL; for (let i = 1; i < 4; i++) ctx.fillRect(820 + i * 50 - 6, wyTop, 12, 380 * climb);
      ctx.restore();
    }
    // dust in the beam
    ctx.save(); ctx.beginPath(); beam.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 60; i++) {
      const x = (rnd(i) * 900 + lt * (12 + rnd(i + 9) * 20)) % 900 + 120, y = (rnd(i * 2.3) * 1000 + lt * (8 + rnd(i + 3) * 14) + Math.sin(lt + i) * 10) % 1000 + 280;
      ctx.fillStyle = `rgba(242,226,182,${0.35 + 0.4 * rnd(i * 5)})`; ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i * 7) * 3, 0, TAU); ctx.fill();
    }
    ctx.restore();
    // plain bench + the king seated, no crown
    const bx = 640, by = 1240;
    ctx.fillStyle = '#3B3C44'; ctx.fillRect(bx - 170, by - 120, 340, 34); ctx.fillRect(bx - 150, by - 90, 30, 90); ctx.fillRect(bx + 120, by - 90, 30, 90);
    king(bx, by, 0.6, lt, { pose: 'sit', crown: false, tint: ['#2B2C33', 0.25] });
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(bx, by + 6, 200, 18, 0, 0, TAU); ctx.fill();
    // year counter, top right (finishes before the silent beat)
    const yr = Math.round(lerp(1815, 1832, clamp((lt - 0.25) / (silent - 0.45))));
    ctx.save(); ctx.translate(880, 210); ctx.rotate(0.03);
    ctx.fillStyle = INK; ctx.fillRect(-122, -52, 250, 112); ctx.fillStyle = CREAM; ctx.fillRect(-130, -60, 250, 112);
    P.title(String(yr), -5, -4, 68, INK, { shadow: null, track: 2 });
    ctx.restore();
    P.vignette(0.5);
    P.tag('A PRISONER', 380, 820, lt, tPris, { bg: CRIMSON, size: 58 });
    P.tag('~16 YEARS', 380, 950, lt, tSix, { bg: CREAM, fg: INK, size: 58, rot: 0.03 });
    P.grain(); P.border();
  });
  // soft year ticks, all before the silent beat (35.41)
  for (let i = 0; i < 4; i++) cue(t3 + 0.35 + i * 0.4, 'tock', { gain: 0.12 });
  cue(t3 + tSix, 'heartbeat', { gain: 0.22 });

  // ── c4 the tomb by the Palar at dusk (line 10)
  const t5 = L(11) - 0.6;
  const tDied = Wd('died', 10) - t4, t1832 = Wd('1832', 10) - t4, tTomb = Wd('tomb', 10) - t4;
  S('c4-tomb', t4, { cam: [540, 1000], zoom: 0.035, note: 'dusk, pale Palar riverbed, pearl-white memorial; step lamp goes out then dome glows (DIED 1832, TOMB BY THE PALAR, TODAY: MUTHU MANDAPAM)' }, (lt, d) => {
    P.bg(lt, { bands: ['#F6D3A0', DUSK[0], '#D98F86', DUSK[1]], sun: [300, 700, 90], sunCol: '#FBE3A1' });
    // far low granite hills
    P.hills(760, '#9C7E8A', 3, 50);
    P.hills(820, '#7E6474', 7, 34);
    // wide sand bed
    ctx.fillStyle = SAND[0]; ctx.fillRect(-300, 880, W + 600, 1300);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? SAND[1] : '#DCC294'; ctx.beginPath(); const y = 940 + i * 60 + i * i * 7; ctx.ellipse(540 + Math.sin(i * 2.1) * 300, y, 520 + i * 40, 7 + i, 0, 0, TAU); ctx.fill(); }
    // thin river channel reflecting the dusk
    ctx.fillStyle = '#C48A8E'; ctx.beginPath(); ctx.moveTo(-300, 1340); ctx.quadraticCurveTo(400, 1270, 1400, 1310); ctx.lineTo(1400, 1360); ctx.quadraticCurveTo(400, 1330, -300, 1400); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(246,211,160,0.6)'; ctx.fillRect(200, 1318, 160, 4); ctx.fillRect(620, 1310, 120, 4);
    // bank
    ctx.fillStyle = '#CDB283'; ctx.beginPath(); ctx.moveTo(240, 1080); ctx.quadraticCurveTo(560, 1020, 920, 1080); ctx.lineTo(980, 1120); ctx.lineTo(180, 1120); ctx.closePath(); ctx.fill();
    // memorial, glow after the lamp goes out
    const out = tDied + 0.45, glw = eo(clamp((lt - out - 0.35) / 1.3));
    glow(570, 870, 460, '#FFFAEB', 0.42 * glw);
    memorial(570, 1090, 1.15, lt, { glow: glw });
    oilLamp(400, 1106, 0.8, lt, { lit: 1 - clamp((lt - out) / 0.25) });
    smokeCurl(434, 1080, lt, out + 0.1);
    birds(220, 420, lt, 4, 1, '#5A3E4E');
    P.tag('DIED 1832', 540, 230, lt, t1832, { bg: INK, fg: CREAM, size: 62 });
    P.tag('TOMB BY THE PALAR', 540, 380, lt, tTomb, { bg: CRIMSON, size: 54, rot: 0.03 });
    P.tag('TODAY: MUTHU MANDAPAM', 540, 1450, lt, tTomb + 0.8, { bg: CREAM, fg: INK, size: 36, rot: -0.02 });
    P.grain(); P.border();
  });
  cue(t4 + tDied + 0.45, 'bell', { gain: 0.25 });
  cue(t4 + tDied + 0.8, 'swell', { gain: 0.25 });

  // ── c5 continuity map
  const t6 = L(12) - 0.3;
  S('c5-map', t5, { nocap: true, zoom: 0, note: 'continuity: TN map, Vellore paints in, 32 / 38, next stop Ranipet (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 32, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(t5 + 0.4, 'sparkle', { gain: 0.3 });

  // ── c6 the memorial by moonlight; the river reflects the empty throne
  const t7 = Wd('tyrant', 12) + 0.5, tHero = Wd('Hero', 12) - t6;
  S('c6-ask', t6, { cam: [540, 1000], zoom: 0.03, note: 'moonlit memorial on the bank; in the river strip below its reflection is the EMPTY THRONE (HERO OR TYRANT?)' }, (lt, d) => {
    const bands = ['#0C1424', '#132038', '#1B2B47', '#243656'];
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, -300 + i * 300, W + 600, 320); });
    stars(lt, 36, 700);
    moonPath(810, 330, 70);
    P.hills(820, '#18223A', 5, 40);
    const gy = 1010;
    ctx.fillStyle = '#2C3346'; ctx.fillRect(-300, 860, W + 600, gy - 860 + 4);
    ctx.fillStyle = '#3A4157'; ctx.beginPath(); ctx.moveTo(-300, gy - 20); ctx.quadraticCurveTo(540, 940, 1400, gy - 20); ctx.lineTo(1400, gy + 4); ctx.lineTo(-300, gy + 4); ctx.closePath(); ctx.fill();
    glow(540, 830, 380, '#F5F1E6', 0.3);
    memorial(540, gy, 1.0, lt, { night: true, glow: 0.75 });
    // river strip
    const ry = gy + 4, rh = 520;
    ctx.fillStyle = '#132038'; ctx.fillRect(-300, ry, W + 600, rh);
    // reflection: the empty throne, upside down, rippling in slices
    ctx.save(); ctx.beginPath(); ctx.rect(-300, ry, W + 600, rh); ctx.clip();
    const sl = 12;
    for (let y = 0; y < rh; y += sl) {
      ctx.save(); ctx.beginPath(); ctx.rect(-300, ry + y, W + 600, sl); ctx.clip();
      ctx.translate(Math.sin(y * 0.05 + lt * 2.4) * (2 + y * 0.02), 0);
      ctx.globalAlpha = 0.6 * (1 - y / rh * 0.6);
      ctx.translate(540, ry); ctx.scale(1, -1); ctx.translate(-540, -ry);
      throne(540, ry, 0.82, lt, { crown: false, glow: 0.2, a: 1 });
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(19,32,56,0.35)'; ctx.fillRect(-300, ry, W + 600, rh);
    for (let i = 0; i < 10; i++) { const y = ry + 30 + i * 48, w = 80 + rnd(i) * 200, x = 200 + rnd(i * 3) * 700 + Math.sin(lt + i) * 20; ctx.fillStyle = 'rgba(207,227,234,0.35)'; ctx.fillRect(x - w / 2, y, w, 3); }
    ctx.restore();
    ctx.fillStyle = '#0C1424'; ctx.fillRect(-300, ry + rh, W + 600, 600);
    P.vignette(0.45);
    P.tag('HERO OR TYRANT?', 540, 300, lt, tHero, { bg: CRIMSON, size: 70 });
    P.grain(); P.border();
  });
  cue(t6 + tHero, 'pop', { gain: 0.3 });

  // ── c7 loop: a1Pearl preroll (lt - d runs from about -1.38 up to 0 = frame 0's state)
  S('c7-loop', t7, { cam: [540, 1100], zoom: 0.06, note: "LOOP: a1Pearl preroll (lt from -d to 0), ends exactly on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Pearl(lt - d); P.grain(); P.border();
  });
  cue(t7 + 0.1, 'whoosh', { gain: 0.15 });
}
