// v68 part C: lines 8-14 (L(8)=25.354 -> end 50.459). AAZHI 38 #36 Chengalpattu: the Seven Pagodas, legend vs record.
// c1-pullback bright eerie morning, high wide view out over the beach: the waterline slides FAR back toward the horizon,
//             wet seabed + stranded puddles uncovered, a crimson arrow follows the water out; tiny far faceless people stand
//             still on the dry sand staring; small shoreTemple at the left (DECEMBER 2004, THE SEA PULLED BACK, small
//             BEFORE THE TSUNAMI). NO wave on land, nobody in danger.
// c2-ruins    low close view across the exposed seabed: rows of cut granite blocks rise into view (stones 0 -> 1) and
//             glisten; near the line end the water slides back in over them (PEOPLE SAID, STONE RUINS, small DIVERS HAD
//             REPORTED WALLS OFFSHORE IN 2002)
// c3-brick    cut-away cross-section of the beach: wind blows the top dry sand off, the dark sand under a grey granite slab
//             layer parts and a small plain red-brick shrine is revealed (A BRICK TEMPLE, small FOUND AFTER THE TSUNAMI, ASI;
//             ~2,000 YEARS?, small ESTIMATES VARY); SILENT BEAT 38.26-39.06: grains settle, slow push on the brick
// c4-proven   dusk sea: the seven outlines stand in a LINEUP along the horizon: the solid shore temple first, then six
//             ghosts; one ghost fills in as red brick, the other five stay dashed (SIX TEMPLES?, NOT PROVEN, small DIVERS
//             FOUND WALLS, NOT SIX TEMPLES)
// c5-memory   calm dusk, close on the shore temple at the water's edge; its reflection in the still water is a whole city
//             of ghost towers (A MEMORY?, small LEGEND VS RECORD); SILENT BEAT 43.41-44.31: the reflection shimmers
// c6-map      drawContinuity ep 36 (nocap), 36 / 38, NEXT STOP: TIRUVALLUR (cue after the silent beat)
// c7-ask      night: the shore temple dark on the right of the beach, the six ghosts pulse in turn along the horizon
//             (CITY UNDER THE WAVES?, OR JUST A STORY?, YOU DECIDE gold)
// c8-loop     a1Hook preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless figures, no wave on land, no victims, no religious symbols, no lettering except tags. Deterministic.
import * as P from './poster.js';
import { C, shoreTemple, ghostTower, seaPlane, seabed, sunkenCity, a1Hook } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const INK = C.ink, CREAM = C.cream, CRIMSON = C.crimson, GOLD = C.gold;
// grain + border at the identity transform, so a cut's camera never moves the poster frame
function fin() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); P.grain(); P.border(); ctx.restore(); }
function glow(x, y, r, col, a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function sky(bands, horizon, lt) {
  const n = bands.length, top = -200, hh = (horizon - top) / n;
  ctx.fillStyle = bands[n - 1]; ctx.fillRect(-300, -300, W + 600, horizon + 300);
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, top + i * hh + Math.sin(lt * 0.5 + i) * 3, W + 600, hh + 6); });
}
function disc(x, y, r, col, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
// a small faceless far figure standing still (person scaled down, tiny idle sway only)
function farFigure(x, y, s, col, lt, i, pose = 'stand') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(lt * 0.9 + i * 1.7) * 0.012);
  P.person(0, 0, s, { col, pose, t: 0, flip: i % 2 === 1 });
  ctx.restore();
}
// the small plain red-brick shrine: square cell + stepped top, mortar lines; x = centre, y = base
function brickShrine(x, y, s, lt, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  const tiers = [[-150, -230, 300, 230], [-120, -290, 240, 60], [-88, -338, 176, 48], [-56, -376, 112, 38], [-20, -398, 40, 22]];
  // ink shadow offset
  ctx.fillStyle = 'rgba(26,20,20,0.35)';
  for (const [x0, y0, w, h] of tiers) ctx.fillRect(x0 + 12, y0 + 10, w, h);
  for (const [x0, y0, w, h] of tiers) {
    ctx.fillStyle = C.brick; ctx.fillRect(x0, y0, w, h);
    // mortar courses
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    ctx.fillStyle = C.mortar; ctx.globalAlpha *= 0.75;
    let r = 0;
    for (let yy = y0 + h - 22; yy > y0 - 22; yy -= 22, r++) {
      ctx.fillRect(x0, yy, w, 3);
      for (let xx = x0 + (r % 2 ? 0 : 24); xx < x0 + w; xx += 48) ctx.fillRect(xx, yy + 3, 3, 19);
    }
    ctx.restore();
  }
  // lit left edge, shade right
  ctx.fillStyle = 'rgba(255,220,190,0.18)'; for (const [x0, y0, w, h] of tiers) ctx.fillRect(x0, y0, w * 0.22, h);
  ctx.fillStyle = 'rgba(40,10,10,0.22)'; for (const [x0, y0, w, h] of tiers) ctx.fillRect(x0 + w * 0.72, y0, w * 0.28, h);
  // plain dark doorway
  ctx.fillStyle = '#3A1814'; ctx.fillRect(-36, -130, 72, 130);
  ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── c1 the sea pulls back (line 8)
  const t1 = L(8), tDec = Wd('December', 8) - t1, tPull = Wd('pulled', 8) - t1, tTsu = Wd('tsunami', 8) - t1;
  S('c1-pullback', t1, { cam: [540, 760], zoom: 0.035, note: 'bright eerie morning, high wide view over the beach: the waterline slides far back toward the horizon, wet seabed + puddles uncovered, crimson arrow follows the water out; tiny far faceless people stand still on the dry sand; small shore temple at left (DECEMBER 2004, THE SEA PULLED BACK, BEFORE THE TSUNAMI); no wave on land' }, (lt, d) => {
    const HZ = 640, DRY = 1130;
    sky(['#F7E7C4', C.dawn[0], '#F1C795'], HZ, lt);
    disc(820, 470, 70, C.sun, 0.9); glow(820, 470, 260, C.sun, 0.35);
    // the water line slides back from just below the dry sand toward the horizon
    const k = eio(clamp((lt - (tPull - 0.6)) / 2.6));
    const yW = lerp(DRY - 30, HZ + 70, k) + Math.sin(lt * 1.3) * 3;
    seaPlane(HZ, lt, { calm: 0.85 });
    seabed(yW, DRY, lt, { stones: 0.12 * k, water: 0 });
    // dry sand foreground
    ctx.fillStyle = C.sand; ctx.fillRect(-300, DRY, W + 600, H + 300 - DRY);
    ctx.fillStyle = C.sandDk; ctx.fillRect(-300, DRY, W + 600, 8);
    for (let i = 0; i < 16; i++) { ctx.globalAlpha = 0.45; ctx.fillRect(rnd(i + 3) * W, DRY + 60 + rnd(i + 11) * 420, 50 + rnd(i) * 50, 6); } ctx.globalAlpha = 1;
    // small shore temple on the dry sand at the left
    shoreTemple(240, DRY + 40, 0.42, lt, { light: 'right' });
    // the arrow following the water out
    if (k > 0.02) P.arrow(640, DRY - 40, 640, lerp(DRY - 40, yW + 30, k), 1, CRIMSON, 14);
    // tiny far figures standing still on the dry sand edge, all facing the sea
    const figs = [[360, 0.16], [430, 0.15], [770, 0.17], [840, 0.15], [905, 0.16], [980, 0.14]];
    figs.forEach(([x, s], i) => farFigure(x, DRY + 30 + (i % 3) * 14, s, '#3B3330', lt, i, i === 3 ? 'point' : 'stand'));
    P.vignette(0.25);
    P.tag('DECEMBER 2004', 540, 210, lt, tDec, { bg: INK, fg: CREAM, size: 58 });
    P.tag('THE SEA PULLED BACK', 540, 330, lt, tPull, { bg: CRIMSON, size: 56, rot: 0.03 });
    P.tag('BEFORE THE TSUNAMI', 540, 430, lt, tTsu - 0.3, { bg: CREAM, fg: INK, size: 32, rot: -0.02 });
    fin();
  });
  cue(t1 + tDec, 'heartbeat', { gain: 0.25 });
  cue(t1 + tPull - 0.1, 'inhale', { gain: 0.6 });
  cue(t1 + tPull + 0.2, 'slide', { gain: 0.25, dur: 1.6 });

  // ── c2 stone ruins on the seabed (line 9)
  const t2 = L(9), tPeo = Wd('People', 9) - t2, tSt = Wd('stone', 9) - t2, tBack = Le(9) - t2 - 0.6;
  S('c2-ruins', t2, { cam: [540, 980], zoom: 0.035, note: 'low close view across the exposed wet seabed: rows of cut granite blocks rise into view and glisten; near the line end the water slides back in over them (PEOPLE SAID, STONE RUINS, DIVERS HAD REPORTED WALLS OFFSHORE IN 2002)' }, (lt, d) => {
    const HZ = 640;
    sky(['#F4E2BE', C.dawn[0], '#EBC08E'], HZ, lt);
    disc(260, 520, 54, C.sun, 0.85);
    seaPlane(HZ, lt, { calm: 0.7 });
    const st = eo(clamp((lt - (tSt - 0.4)) / 1.4));
    const water = 0.5 * eio(clamp((lt - tBack) / 1.6));
    seabed(HZ + 50, 1560, lt, { stones: 0.15 + 0.85 * st, water });
    P.vignette(0.3);
    P.tag('PEOPLE SAID', 540, 220, lt, tPeo, { bg: INK, fg: CREAM, size: 50 });
    P.tag('STONE RUINS', 540, 340, lt, tSt, { bg: CRIMSON, size: 64, rot: 0.03 });
    P.tag('DIVERS HAD REPORTED WALLS', 540, 450, lt, tSt + 0.7, { bg: CREAM, fg: INK, size: 30, rot: -0.02 });
    P.tag('OFFSHORE IN 2002', 540, 516, lt, tSt + 0.85, { bg: CREAM, fg: INK, size: 30, rot: -0.02 });
    fin();
  });
  cue(t2 + tSt, 'swell', { gain: 0.35, dur: 2.0 });

  // ── c3 the brick temple (line 10 + SILENT BEAT 38.26-39.06: grains settle, slow push; no cues, no tags)
  const t3 = L(10), tBr = Wd('brick', 10) - t3, tTwo = Wd('two', 10) - t3;
  S('c3-brick', t3, { cam: [540, 1060], zoom: 0.04, note: 'cut-away cross-section of the beach: wind blows the top dry sand off, the dark sand under a grey granite slab layer parts and a small plain red-brick shrine is revealed (A BRICK TEMPLE, FOUND AFTER THE TSUNAMI, ASI; ~2,000 YEARS?, ESTIMATES VARY); silent beat: grains settle' }, (lt, d) => {
    const SURF0 = 600, blow = eo(clamp(lt / 1.8)), surf = lerp(SURF0, 660, blow);
    sky(['#F6DDB0', C.dawn[0], C.dawn[1]], surf + 20, lt);
    disc(860, 300, 60, C.sun, 0.9);
    // strata
    const layers = [[surf, C.sand], [720, '#C9AE84'], [790, C.sandDk], [880, C.wet], [1290, '#5E5142'], [1420, '#4F4438']];
    layers.forEach(([y, c], i) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-300, H + 300);
      for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.006 + i * 1.9) * (i ? 10 : 6));
      ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
    });
    // pebbles in the strata
    for (let i = 0; i < 40; i++) { const x = rnd(i * 2.3) * W, y = 730 + rnd(i * 5.1) * 700; if (Math.abs(x - 540) < 260 && y > 860 && y < 1300) continue; ctx.fillStyle = i % 2 ? 'rgba(40,30,20,0.25)' : 'rgba(255,240,210,0.18)'; ctx.beginPath(); ctx.ellipse(x, y, 7 + rnd(i) * 9, 4 + rnd(i) * 4, 0, 0, TAU); ctx.fill(); }
    // granite slab layer (the later granite temple floor): a row of plain cut blocks
    const SL = 800;
    for (let i = -1; i < 9; i++) {
      const x = i * 136 + (rnd(i + 4) - 0.5) * 10, w = 128, h = 62 + rnd(i) * 8;
      ctx.fillStyle = C.granShadow; ctx.fillRect(x + 6, SL + 6, w, h);
      ctx.fillStyle = i % 2 ? C.granite[0] : C.granite[1]; ctx.fillRect(x, SL, w, h);
      ctx.fillStyle = C.granite[2]; ctx.fillRect(x, SL, w, 8);
    }
    // the shrine, revealed as the dark sand parts to both sides
    const open = eio(clamp((lt - (tBr - 0.5)) / 1.3));
    const cx = 540, base = 1300;
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 872, W + 600, base - 872 + 8); ctx.clip();
    // pocket behind the shrine (slightly darker hollow)
    ctx.fillStyle = '#3F362C'; ctx.beginPath(); ctx.ellipse(cx, 1110, 320 * open + 1, 230, 0, 0, TAU); ctx.fill();
    glow(cx, 1120, 340, C.sun, 0.25 * open);
    brickShrine(cx, base, 0.95, lt);
    // the two halves of sand sliding apart
    const off = open * 400 - 60;
    ctx.fillStyle = C.wet;
    ctx.beginPath(); ctx.moveTo(-300, 872); ctx.lineTo(cx - off + 20, 872); ctx.quadraticCurveTo(cx - off - 30, 1090, cx - off + 10, base + 10); ctx.lineTo(-300, base + 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W + 300, 872); ctx.lineTo(cx + off - 20, 872); ctx.quadraticCurveTo(cx + off + 30, 1090, cx + off - 10, base + 10); ctx.lineTo(W + 300, base + 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    // wind-blown sand grains streaming off the top (thinning out, gone by the silent beat)
    const gA = 1 - clamp((lt - 3.2) / 1.4);
    for (let i = 0; i < 70; i++) {
      const sp = 300 + rnd(i * 1.7) * 380, x = ((rnd(i * 3.3) * 1400 - lt * sp) % 1400 + 1400) % 1400 - 160;
      const y = surf - 10 - rnd(i * 7.1) * 200 + Math.sin(lt * 3 + i) * 8;
      ctx.fillStyle = `rgba(217,192,154,${(0.75 * gA * (0.4 + 0.6 * rnd(i))).toFixed(3)})`; ctx.fillRect(x, y, 10 + rnd(i) * 14, 3);
    }
    // grains trickling down in the opened pocket, settling
    const tr = clamp((lt - tBr) / 3) * (1 - clamp((lt - 4.6) / 0.6));
    for (let i = 0; i < 18; i++) {
      const x = cx + (rnd(i * 4.1) - 0.5) * 520, y = 900 + ((rnd(i * 2.9) * 400 + lt * 120) % 400);
      ctx.fillStyle = `rgba(217,192,154,${(0.6 * tr).toFixed(3)})`; ctx.fillRect(x, y, 4, 4);
    }
    P.vignette(0.3);
    P.tag('A BRICK TEMPLE', 540, 200, lt, tBr, { bg: C.brick, size: 60 });
    P.tag('FOUND AFTER THE TSUNAMI, ASI', 540, 300, lt, tBr + 0.4, { bg: CREAM, fg: INK, size: 30, rot: 0.02 });
    P.tag('~2,000 YEARS?', 540, 420, lt, tTwo, { bg: INK, fg: CREAM, size: 54, rot: -0.03 });
    P.tag('ESTIMATES VARY', 540, 510, lt, tTwo + 0.5, { bg: CREAM, fg: INK, size: 30, rot: 0.02 });
    fin();
  });
  cue(t3 + 0.1, 'sizzle', { gain: 0.12, dur: 1.6 });
  cue(t3 + tBr, 'swell', { gain: 0.35, dur: 2.0 });

  // ── c4 not proven (line 11): the seven outlines in a lineup
  const t4 = L(11), tSix = Wd('Six', 11) - t4, tNot = Wd('Not', 11) - t4;
  S('c4-proven', t4, { cam: [540, 980], zoom: 0.035, note: 'dusk sea: seven outlines in a lineup on the horizon: solid shore temple first, six ghosts; one ghost fills in as red brick, five stay dashed (SIX TEMPLES?, NOT PROVEN, DIVERS FOUND WALLS, NOT SIX TEMPLES)' }, (lt, d) => {
    const HZ = 1080;
    sky([C.dusk[2], C.dusk[1], C.dusk[0], '#EFA067'], HZ, lt);
    disc(540, 640, 110, C.sun, 0.9); glow(540, 640, 360, C.dusk[0], 0.3);
    seaPlane(HZ, lt, { calm: 0.6 });
    const xs = [175, 330, 455, 580, 705, 830, 955];
    // solid shore temple first, on its low rock
    shoreTemple(xs[0], HZ + 6, 0.3, lt, { light: 'right' });
    for (let i = 1; i < 7; i++) {
      const isBrick = i === 3;
      const br = isBrick ? eo(clamp((lt - 0.6) / 0.8)) : 0;
      const pulse = 0.5 + 0.5 * Math.sin(lt * 2.4 + i * 1.1);
      ghostTower(xs[i], HZ + 6, 0.56, lt, { flicker: isBrick ? 0.2 * (1 - br) : 0.5 + 0.3 * pulse, a: isBrick ? 1 : 1 - 0.3 * clamp((lt - tNot) / 0.6), brick: br });
    }
    // NOT PROVEN: a crimson dashed underline under the five ghosts
    const u = eo(clamp((lt - tNot - 0.1) / 0.6));
    if (u > 0) {
      ctx.save(); ctx.strokeStyle = CRIMSON; ctx.lineWidth = 10; ctx.setLineDash([22, 14]); ctx.lineCap = 'round';
      for (const [a, b] of [[xs[1] - 55, xs[2] + 55], [xs[4] - 55, xs[6] + 55]]) { ctx.beginPath(); ctx.moveTo(a, HZ + 60); ctx.lineTo(lerp(a, b, u), HZ + 60); ctx.stroke(); }
      ctx.restore();
    }
    P.vignette(0.3);
    P.tag('SIX TEMPLES?', 540, 230, lt, tSix, { bg: INK, fg: CREAM, size: 60 });
    P.tag('NOT PROVEN', 540, 360, lt, tNot, { bg: CRIMSON, size: 66, rot: 0.04 });
    P.tag('DIVERS FOUND WALLS, NOT SIX TEMPLES', 540, 470, lt, tNot + 0.6, { bg: CREAM, fg: INK, size: 28, rot: -0.02 });
    fin();
  });
  cue(t4 + tNot, 'thud', { gain: 0.35 });

  // ── c5 a memory (line 12 + SILENT BEAT 43.41-44.31: the reflection shimmers; no cues, no tags)
  const t5 = L(12), t6 = L(13) - 0.6, tLeg = Wd('legend', 12) - t5, tMem = Wd('memory', 12) - t5;
  S('c5-memory', t5, { cam: [540, 960], zoom: 0.035, note: 'calm dusk, close on the shore temple at the water edge; its reflection in the still water is a whole city of ghost towers (A MEMORY?, LEGEND VS RECORD)' }, (lt, d) => {
    const HZ = 980;
    sky([C.dusk[2], C.dusk[1], C.dusk[0]], HZ, lt);
    disc(820, 640, 90, C.sun, 0.85);
    const rk = eo(clamp((lt - 0.3) / 1.6));
    seaPlane(HZ, lt, { calm: 1, reflect: () => { ctx.save(); ctx.globalAlpha *= rk; sunkenCity(540, HZ, 0.9, lt, { ghost: true }); ctx.restore(); }, reflectA: 0.85 });
    shoreTemple(470, HZ + 4, 0.85, lt, { light: 'right' });
    P.vignette(0.35);
    P.tag('A MEMORY?', 540, 220, lt, tMem, { bg: CRIMSON, size: 66 });
    P.tag('LEGEND VS RECORD', 540, 330, lt, tMem + 0.4, { bg: CREAM, fg: INK, size: 32, rot: 0.03 });
    fin();
  });
  cue(t5 + tLeg, 'swell', { gain: 0.3, dur: 2.0 });

  // ── c6 continuity map (captions off); starts inside silent beat 3, its cue waits until after 44.31
  const t7 = L(14) - 0.3;
  S('c6-map', t6, { nocap: true, zoom: 0, note: 'continuity: TN map, Chengalpattu paints in, 36 / 38, NEXT STOP: TIRUVALLUR (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 36, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(Math.max(t6 + 0.4, 44.4), 'sparkle', { gain: 0.3 });

  // ── c7 the ask (line 14)
  const t8 = Le(14) + 0.5, tCity = Wd('city', 14) - t7, tStory = Wd('story', 14) - t7, tYou = Le(14) - t7;
  S('c7-ask', t7, { cam: [540, 960], zoom: 0.03, note: 'night: shore temple dark on the right of the beach, the six ghosts pulse in turn along the horizon (CITY UNDER THE WAVES?, OR JUST A STORY?, YOU DECIDE)' }, (lt, d) => {
    const HZ = 1020;
    sky([C.night[0], C.night[1], '#2A3D5E'], HZ, lt);
    for (let i = 0; i < 50; i++) { const a = 0.3 + 0.3 * Math.sin(lt * 2.5 + i); ctx.fillStyle = `rgba(243,235,208,${a.toFixed(3)})`; ctx.fillRect(80 + rnd(i) * 920, 120 + rnd(i + 77) * 760, 4, 4); }
    disc(240, 640, 56, C.moon, 0.95); glow(240, 640, 220, C.moon, 0.25);
    seaPlane(HZ, lt, { night: true, calm: 0.7 });
    const xs = [110, 230, 350, 470, 590, 710];
    for (let i = 0; i < 6; i++) {
      const wave = Math.max(0, Math.sin(lt * 2.2 - i * 0.7));
      glow(xs[i], HZ - 80, 120, C.ghost, 0.18 * wave);
      ghostTower(xs[i], HZ + 4, 0.34, lt, { flicker: 0.3 + 0.6 * wave, a: 0.45 + 0.45 * wave });
    }
    // dark beach in the foreground, the temple on it at the right
    ctx.fillStyle = '#2B2A36'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(500, 1200, 1380, 1120); ctx.lineTo(1380, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(243,238,223,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, 1252 + Math.sin(lt * 1.5) * 4); ctx.quadraticCurveTo(500, 1202, 1380, 1122); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.9; shoreTemple(860, 1170, 0.6, lt, { light: 'left', wet: 0.3 }); ctx.restore();
    P.vignette(0.45);
    P.tag('CITY UNDER THE WAVES?', 540, 230, lt, tCity, { bg: C.sea[1], size: 52 });
    P.tag('OR JUST A STORY?', 540, 350, lt, tStory, { bg: CRIMSON, size: 52, rot: 0.04 });
    P.tag('YOU DECIDE', 540, 480, lt, tYou, { bg: GOLD, fg: INK, size: 64, rot: -0.02 });
    fin();
  });
  cue(t7 + tCity, 'heartbeat', { gain: 0.3 });
  cue(t7 + tYou, 'pop', { gain: 0.25 });

  // ── c8 loop: a1Hook preroll (lt - d -> 0); cam/zoom set so the last frame's scale equals a1-hook frame 0's punch-in
  S('c8-loop', t8, { cam: [540, 900], zoom: 0.06, nocap: true, note: "LOOP: a1Hook preroll (lt from -d to 0), ends exactly on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Hook(lt - d); fin();
  });
}
