// v65 part C: lines 7-13 (L(7)=25.017 -> end 45.093). AAZHI 38 #33 Ranipet: the Battle of Takkolam, Rajaditya.
// c1-record  night, lamp light from the left: the hero stone and, beside it, a second, different record: a ring-bound stack of
//            dark bronze-brown plates (only plain grooves) that fan open on 'differently' (ANOTHER RECORD, ACCOUNTS DIFFER)
// c2-embrace crimson dusk: teal prince + indigo enemy step together into an embrace; behind the prince's back a cold steel
//            glint (A DAGGER?, A FALSE EMBRACE); a small crimson burst far behind; silent beat 29.67-30.57: glint fades, hold
// c3-north   paper Tamil Nadu map (drawTNMap, unlabelled) + TAKKOLAM dot; an indigo shadow pours down from the top edge
//            over the northern districts (THE NORTH LOST, FOR YEARS)
// c4-name    dusk, empty plain: the elephant stands still, howdah EMPTY, bell dead still (ONE NAME, HE WHO DIED / ON THE
//            ELEPHANT + small YANAI MEL THUNJINA DEVAR); silent beat 37.69-38.59: dust only
// c5-map     drawContinuity ep 33 (nocap): 33 / 38, next stop Tirupathur
// c6-ask     moonrise on the plain: the hero stone; the long shadows of an arrow and of a dagger cross on its face
//            (NEVER KING, ARROW OR BETRAYAL?)
// c7-loop    a1Hook preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless figures, no flags/emblems/religious symbols, no letters on stone/plates, no blood. Deterministic (rnd only).
import * as P from './poster.js';
import { C, elephant, bell, prince, enemy, heroStone, plain, a1Hook } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity, drawTNMap, fitView, toScreen } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

const INK = C.ink, CREAM = C.cream, CRIMSON = C.crimson, GOLD = C.gold;

// ---------- local shapes ----------
function glow(x, y, r, col, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function stars(lt, n = 40, yMax = 800) {
  for (let i = 0; i < n; i++) {
    const x = 70 + rnd(i * 3.1) * 940, y = 120 + rnd(i * 7.7) * (yMax - 120), a = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(lt * 2 + i));
    ctx.fillStyle = `rgba(243,235,208,${a.toFixed(3)})`; ctx.fillRect(x, y, 4, 4);
  }
}
// drifting dust motes / specks (deterministic)
function dust(lt, n, col, y0 = 700, y1 = 1500, a = 0.5) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sp = 18 + rnd(i * 5.3) * 40, x = ((rnd(i * 1.7) * 1400 + lt * sp) % 1400) - 160;
    const y = y0 + rnd(i * 9.1) * (y1 - y0) + Math.sin(lt * 0.9 + i) * 14, r = 2 + rnd(i * 2.9) * 5;
    ctx.globalAlpha = a * (0.4 + 0.6 * rnd(i * 4.4)); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// low drifting dust band (flat gouache streaks)
function dustBand(y, lt, col, a = 0.35) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < 5; i++) {
    const w = 500 + rnd(i * 2.2) * 500, x = ((rnd(i * 6.1) * 1600 + lt * (20 + i * 6)) % 1700) - 400;
    ctx.beginPath(); ctx.ellipse(x, y + i * 26 - 50, w / 2, 16 + rnd(i) * 14, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// plain shallow clay lamp with a small flame (no symbols). (x, y) = base.
function clayLamp(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = 1 + Math.sin(lt * 13) * 0.08 + Math.sin(lt * 7.3) * 0.05;
  glow(0, -60, 300, 'rgba(255,190,100,0.9)', 0.55);
  ctx.fillStyle = '#8A4A2E'; ctx.beginPath(); ctx.ellipse(0, -18, 60, 20, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#A35A36'; ctx.beginPath(); ctx.ellipse(0, -18, 60, 10, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A2E1C'; ctx.beginPath(); ctx.moveTo(40, -24); ctx.lineTo(78, -30); ctx.lineTo(44, -12); ctx.fill();
  ctx.fillStyle = '#FFB547'; ctx.beginPath(); ctx.moveTo(62, -30); ctx.quadraticCurveTo(54 + Math.sin(lt * 9) * 4, -60 * f, 70, -86 * f); ctx.quadraticCurveTo(84, -56 * f, 74, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFF1C2'; ctx.beginPath(); ctx.ellipse(69, -44 * f, 5, 12 * f, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// ring-bound stack of dark bronze-brown plates on a low granite block. (x, y) = ground. fan 0..1 = plates spread.
// Only plain straight grooves: NO letters, NO seal.
function plates(x, y, s, lt, fan, light = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // granite block
  ctx.fillStyle = C.stoneSh; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 70, 10); ctx.fill();
  ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 22, 8); ctx.fill();
  const rx = -70, ry = -430;                                    // ring pivot
  const n = 4;
  for (let i = n - 1; i >= 0; i--) {
    const ang = (i - (n - 1)) * 0.11 * fan + (i === 0 ? 0 : 0) - 0.03 * i * (1 - fan);
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(-ang); ctx.translate(-rx, -ry);
    const px = -110 + i * 6, py = -440 - i * 4, pw = 240, ph = 370;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(px + 10, py + 10, pw, ph, 16); ctx.fill();
    ctx.fillStyle = P.mix('#3E2518', '#6E4428', 0.35 + 0.15 * i); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16); ctx.fill();
    // lamp-lit left edge
    ctx.fillStyle = P.mix('#6E4428', '#C98A4E', light * (0.5 + 0.12 * i)); ctx.fillRect(px, py + 14, 9, ph - 28);
    if (i === n - 1 || fan > 0.2) {
      // plain grooves: straight lines of varying lengths (no glyphs)
      ctx.strokeStyle = 'rgba(28,16,10,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let r = 0; r < 9; r++) {
        const gy = py + 70 + r * 32, l = 120 + rnd(i * 17 + r) * 70;
        ctx.beginPath(); ctx.moveTo(px + 40, gy); ctx.lineTo(px + 40 + l, gy); ctx.stroke();
        ctx.strokeStyle = `rgba(230,170,110,${(0.22 * light).toFixed(3)})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + 40, gy + 4); ctx.lineTo(px + 40 + l, gy + 4); ctx.stroke();
        ctx.strokeStyle = 'rgba(28,16,10,0.75)'; ctx.lineWidth = 5;
      }
    }
    // ring hole
    ctx.fillStyle = '#1E120C'; ctx.beginPath(); ctx.arc(rx, ry + 2, 16, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // plain bronze ring (no seal)
  ctx.strokeStyle = '#8C5E34'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.ellipse(rx, ry - 8, 34, 46, 0.2, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(240,190,120,${(0.6 * light).toFixed(3)})`; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(rx, ry - 8, 34, 46, 0.2, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
  ctx.restore();
}
// cold steel glint: short blade + four-point star. k 0..1 visibility
function glint(x, y, s, k, lt) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(x, y); ctx.scale(s, s);
  glow(0, 0, 160, 'rgba(210,232,250,0.9)', 0.5 * k);
  ctx.fillStyle = '#C9D8E6'; ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(0, -70); ctx.lineTo(8, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#F4FAFF'; ctx.fillRect(-2, -50, 3, 70);
  const r = 70 + Math.sin(lt * 9) * 10;
  ctx.fillStyle = '#F4FAFF'; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + lt * 0.8, rr = i % 2 ? 7 : r * (i % 4 === 0 ? 1 : 0.55); ctx.lineTo(Math.cos(a) * rr, -40 + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
// long cast shadows (dark translucent shapes), drawn over the stone face
function arrowShadow(x0, y0, ang, len, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x0, y0); ctx.rotate(ang); ctx.fillStyle = '#0B0E1A';
  ctx.fillRect(0, -10, len, 20);                                                   // shaft
  ctx.beginPath(); ctx.moveTo(len + 70, 0); ctx.lineTo(len - 10, -32); ctx.lineTo(len - 10, 32); ctx.closePath(); ctx.fill(); // head
  for (const sg of [1, -1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, 0); ctx.lineTo(30, 40 * sg); ctx.lineTo(-30, 40 * sg); ctx.closePath(); ctx.fill(); } // fletching
  ctx.restore();
}
function daggerShadow(x0, y0, ang, len, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x0, y0); ctx.rotate(ang); ctx.fillStyle = '#0B0E1A';
  ctx.beginPath(); ctx.roundRect(-150, -20, 150, 40, 14); ctx.fill();                 // grip
  ctx.fillRect(-10, -48, 26, 96);                                                  // guard
  ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(len, 0); ctx.lineTo(10, 30); ctx.closePath(); ctx.fill(); // blade
  ctx.restore();
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── c1 the second record (line 7)
  const t1 = L(7), tRec = Wd('record', 7) - t1, tDiff = Wd('differently', 7) - t1;
  S('c1-record', t1, { cam: [540, 1000], zoom: 0.035, note: 'night, lamp light from the left: hero stone + a ring-bound stack of dark bronze plates (plain grooves only) that fan open (ANOTHER RECORD, ACCOUNTS DIFFER)' }, (lt, d) => {
    plain(lt, { sky: 'night', dust: 0.1 });
    stars(lt, 30, 640);
    // dark ground pool + warm lamp wash from the left
    ctx.fillStyle = 'rgba(12,14,26,0.45)'; ctx.fillRect(-300, 1050, W + 600, 900);
    glow(170, 1150, 900, 'rgba(255,170,90,0.75)', 0.42);
    heroStone(700, 1260, 1.12, lt, { night: true, glow: 0.55 });
    const fan = eo(clamp((lt - tDiff) / 0.7));
    plates(330, 1300, 0.95, lt, fan, 1);
    clayLamp(120, 1330, 1.25, lt);
    glow(300, 1000, 500, 'rgba(255,170,90,0.6)', 0.18);
    dust(lt, 26, '#F2C98A', 800, 1400, 0.35);
    P.vignette(0.5);
    P.tag('ANOTHER RECORD', 520, 200, lt, tRec, { bg: CRIMSON, size: 64 });
    P.tag('ACCOUNTS DIFFER', 470, 310, lt, tDiff, { bg: CREAM, fg: INK, size: 44, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t1 + tRec, 'swell', { gain: 0.25 });
  cue(t1 + tDiff + 0.1, 'slide', { gain: 0.15 });

  // ── c2 the false embrace (line 8 + silent beat 29.67-30.57)
  const t2 = L(8), tDag = Wd('dagger', 8) - t2, tFalse = Wd('false', 8) - t2, tEmb = Wd('embrace', 8) - t2;
  const tSil2 = 29.67 - t2;
  S('c2-embrace', t2, { cam: [540, 1000], zoom: 0.035, note: 'crimson dusk: teal prince + indigo enemy step together into an embrace; cold glint behind the prince\'s back (A DAGGER?, A FALSE EMBRACE); far crimson burst; silent beat: glint fades, hold' }, (lt, d) => {
    P.bg(lt, { bands: ['#3B2A2A', '#7A2E2E', C.battle[1], C.battle[0], '#EFA070'], sun: [540, 1030, 150], sunCol: '#F7C58A', horizon: 1180 });
    P.hills(1040, '#5A3140', 7, 40);
    P.hills(1120, '#41263A', 3, 30);
    // far crimson burst behind them, after the embrace
    P.burst(860, 1080, lt, tEmb + 0.25, { col: CRIMSON, r: 160, n: 12 });
    ctx.fillStyle = '#3A1E22'; ctx.fillRect(-300, 1180, W + 600, 900);
    ctx.fillStyle = '#4C2628'; ctx.fillRect(-300, 1180, W + 600, 16);
    dustBand(1260, lt, '#E9A57A', 0.2);
    const k = eio(clamp(lt / 0.9)), gy = 1400, s = 1.45;
    const px = lerp(360, 470, k), ex = lerp(740, 640, k);
    // enemy (flipped, facing the prince); his near arm reaches round behind the prince's back (drawn before the prince)
    ctx.save(); ctx.beginPath(); ctx.rect(px + 20 * s, -300, W + 600, H + 600); ctx.clip();   // bow hides behind the prince as they close
    enemy(ex, gy, s, lt, { flip: true, draw: 0 });
    ctx.restore();
    const ak = clamp((k - 0.55) / 0.45);
    if (ak > 0) {
      ctx.save(); ctx.strokeStyle = P.mix(C.enemy, '#0A0C1E', 0.4); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 22 * s;
      ctx.beginPath(); ctx.moveTo(ex - 40 * s, gy - 350 * s); ctx.quadraticCurveTo(px + 10 * s, gy - 380 * s, lerp(px + 30 * s, px - 92 * s, ak), gy - 352 * s); ctx.stroke();
      ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(lerp(px + 30 * s, px - 92 * s, ak), gy - 352 * s, 12 * s, 0, TAU); ctx.fill();
      ctx.restore();
    }
    prince(px, gy, s, lt, { wind: 0.8 });
    // the prince's near arm over the enemy's shoulder
    const pk = clamp((k - 0.45) / 0.55);
    if (pk > 0) {
      ctx.save(); ctx.strokeStyle = C.prince; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * s;
      ctx.beginPath(); ctx.moveTo(px + 50 * s, gy - 362 * s); ctx.quadraticCurveTo(lerp(px + 80 * s, ex, pk), gy - 420 * s, lerp(px + 70 * s, ex + 46 * s, pk), gy - 372 * s); ctx.stroke();
      ctx.restore();
    }
    // cold glint behind the prince's back (fades in the silent beat)
    const gk = clamp((lt - Math.max(tDag, 0.6)) / 0.25) * (1 - clamp((lt - tSil2 - 0.1) / 0.6));
    glint(px - 92 * s, gy - 372 * s, 0.9, gk, lt);
    dust(lt, 22, '#F0B98A', 1100, 1450, 0.35);
    P.vignette(0.45);
    P.tag('A DAGGER?', 350, 520, lt, tDag, { bg: INK, fg: CREAM, size: 58 });
    P.tag('A FALSE EMBRACE', 600, 300, lt, tFalse, { bg: CRIMSON, size: 58, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t2 + Math.max(tDag, 0.6) + 0.05, 'sizzle', { gain: 0.12 });
  cue(t2 + tFalse, 'slide', { gain: 0.15 });

  // ── c3 the north lost (line 9)
  const t3 = L(9), tLost = Wd('lost', 9) - t3, tYears = Wd('years', 9) - t3;
  const TAK = [79.73, 13.02];                                    // Takkolam lon/lat (approx.)
  const KX = Math.cos((10.8 * Math.PI) / 180), unit = ([lon, lat]) => [(lon - 78.4) * KX, -(lat - 10.8)];
  S('c3-north', t3, { cam: [540, 760], zoom: 0.04, note: 'paper TN map (unlabelled districts) + TAKKOLAM dot; an indigo shadow pours down from the top edge over the northern districts (THE NORTH LOST, FOR YEARS)' }, (lt, d) => {
    P.bg(lt, { bands: [C.dawn[0], '#F2CC98', C.dust], sun: null, horizon: 1920 });
    const TN = TNS.TN; if (!TN) return;
    const box = { x: 110, y: 330, w: 860, h: 1120 };
    const v = fitView(TN, box, 0.04);
    const th = { empty: '#D9895E', outline: 'rgba(26,20,20,0.9)', outlineDim: 'rgba(26,20,20,0.35)', accent: GOLD };
    drawTNMap(ctx, TN, { view: v, done: [], current: null, t: lt, theme: th, lw: 3 });
    // indigo shadow from the top edge, clipped to the state
    const [, ty] = toScreen(v, unit(TAK));
    const p = eio(clamp((lt - tLost + 0.25) / 1.6));
    const edge = lerp(box.y - 40, ty + 260, p);
    ctx.save();
    { const m = ctx.getTransform(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.clip(TN.all); ctx.setTransform(m); }
    ctx.globalAlpha = 0.82; ctx.fillStyle = C.enemy;
    ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300);
    for (let i = 24; i >= 0; i--) { const x = -100 + i * 55; ctx.lineTo(x, edge + Math.sin(i * 1.7 + lt * 2.2) * 22 + Math.sin(i * 0.6 - lt) * 16); }
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#141A2C';
    ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, edge - 90); ctx.lineTo(-300, edge - 60); ctx.closePath(); ctx.fill();
    ctx.restore();
    // shadow above the map (it comes from the top edge of the frame)
    ctx.save(); ctx.globalAlpha = 0.55 * p + 0.15; ctx.fillStyle = C.enemy;
    ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, box.y - 60 + 30 * p);
    for (let i = 24; i >= 0; i--) ctx.lineTo(-100 + i * 55, box.y - 60 + 30 * p + Math.sin(i * 1.3 + lt * 2) * 14);
    ctx.closePath(); ctx.fill(); ctx.restore();
    // TAKKOLAM dot + label
    const [dx, dy] = toScreen(v, unit(TAK)), pk = P.pop(lt, 0.2);
    ctx.save(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(dx, dy, 18 * pk, 0, TAU); ctx.fill();
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(dx, dy, 11 * pk, 0, TAU); ctx.fill(); ctx.restore();
    P.tag('TAKKOLAM', dx - 170, dy + 62, lt, 0.25, { bg: CREAM, fg: INK, size: 32, rot: -0.02 });
    P.tag('THE NORTH LOST', 540, 1300, lt, tLost, { bg: C.enemy, size: 62 });
    P.tag('FOR YEARS', 540, 1430, lt, tYears, { bg: CRIMSON, size: 54, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t3 + tLost, 'rumble', { gain: 0.3 });

  // ── c4 one name: the riderless elephant (lines 10-11 + silent beat 37.69-)
  const t4 = L(10), t5 = L(12) - 0.6;
  const tOne = Wd('one', 10) - t4, tName = Wd('name', 10) - t4, tDied = Wd('died', 11) - t4;
  S('c4-name', t4, { cam: [540, 1000], zoom: 0.035, note: 'dusk, empty plain: the elephant stands still, howdah EMPTY, bell dead still (ONE NAME; HE WHO DIED / ON THE ELEPHANT + YANAI MEL THUNJINA DEVAR); silent beat: dust only' }, (lt, d) => {
    plain(lt, { sky: 'dusk', dust: 0.5 });
    glow(540, 1020, 700, 'rgba(255,200,140,0.7)', 0.25);
    elephant(540, 1330, 1.35, lt, { walk: false, rider: false, bell: 0, glint: Math.exp(-Math.max(0, lt - tName) * 3) * (lt > tName ? 1 : 0) });
    dust(lt, 30, C.dust, 1000, 1500, 0.45);
    dustBand(1340, lt, C.dust, 0.25);
    P.vignette(0.4);
    const fadeOne = 1 - clamp((lt - tDied) / 0.3);
    if (fadeOne > 0) { ctx.save(); ctx.globalAlpha = fadeOne; P.tag('ONE NAME', 540, 280, lt, tOne, { bg: CRIMSON, size: 66 }); ctx.restore(); }
    P.tag('HE WHO DIED', 540, 250, lt, tDied, { bg: CREAM, fg: INK, size: 64, rot: -0.03 });
    P.tag('ON THE ELEPHANT', 540, 380, lt, tDied + 0.15, { bg: CREAM, fg: INK, size: 64, rot: 0.02 });
    P.tag('YANAI MEL THUNJINA DEVAR', 540, 490, lt, tDied + 0.45, { bg: INK, fg: CREAM, size: 32, rot: -0.01 });
    P.grain(); P.border();
  });
  cue(t4 + tName, 'bell', { gain: 0.12 });
  cue(t4 + tDied, 'swell', { gain: 0.28 });

  // ── c5 continuity map (captions off); starts inside silent beat 3: its cue waits until 38.65
  const t6 = L(13) - 0.3;
  S('c5-map', t5, { nocap: true, zoom: 0, note: 'continuity: TN map, Ranipet paints in, 33 / 38, NEXT STOP: TIRUPATHUR (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 33, lt: lt * 1.2, d: d * 1.2 });
  });
  cue(Math.max(t5 + 0.4, 38.65), 'sparkle', { gain: 0.3 });

  // ── c6 moonrise: arrow and dagger shadows cross on the hero stone (line 13)
  const t7 = Wd('betrayal', 13) + 0.5, tNever = Wd('never', 13) - t6, tArrow = Wd('Arrow', 13) - t6;
  S('c6-ask', t6, { cam: [540, 950], zoom: 0.035, note: 'moonrise on the plain: hero stone; the long shadow of an arrow and the shadow of a dagger slide in and cross on its face (NEVER KING, ARROW OR BETRAYAL?)' }, (lt, d) => {
    const hz = plain(lt, { sky: 'night', dust: 0.15 })?.horizon ?? 1050;
    stars(lt, 34, 700);
    glow(760, hz - 620, 520, 'rgba(243,235,208,0.9)', 0.12 + 0.2 * eo(clamp(lt / d)));   // the moon (from plain) brightens
    const sx = 540, sy = 1330, ss = 1.35;
    heroStone(sx, sy, ss, lt, { night: true, glow: 0.35 });
    // shadows clipped to the stone face (approx. ~300*s wide, ~520*s tall, rounded top)
    const sw = 300 * ss, sh = 520 * ss;
    ctx.save(); ctx.beginPath(); ctx.roundRect(sx - sw / 2, sy - sh, sw, sh, [sw / 2, sw / 2, 8, 8]); ctx.clip();
    const ka = eo(clamp((lt - 0.2) / 1.4)), kd = eo(clamp((lt - tNever) / 1.2));
    const cx = sx, cy = sy - sh * 0.5;
    arrowShadow(cx + lerp(700, 0, ka) - 330, cy - 260 + lerp(-200, 0, ka), 0.62, 600, 0.62 * ka);
    daggerShadow(cx + 190 + lerp(-700, 0, kd), cy - 180 + lerp(-160, 0, kd), Math.PI - 0.68, 380, 0.55 * kd);
    ctx.restore();
    // a moonlit rim on the stone
    glow(sx, sy - sh * 0.6, 420, 'rgba(243,235,208,0.6)', 0.12);
    dust(lt, 16, '#C9C2D8', 1100, 1500, 0.3);
    P.vignette(0.45);
    P.tag('NEVER KING', 540, 180, lt, tNever, { bg: INK, fg: CREAM, size: 62 });
    P.tag('ARROW OR BETRAYAL?', 540, 292, lt, tArrow, { bg: CRIMSON, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t6 + tNever + 0.05, 'heartbeat', { gain: 0.25 });
  cue(t6 + tArrow, 'heartbeat', { gain: 0.25 });

  // ── c7 loop: a1Hook preroll (lt - d runs from about -1.36 up to 0 = frame 0's state)
  S('c7-loop', t7, { cam: [600, 900], zoom: 0.06, note: "LOOP: a1Hook preroll (lt from -d to 0), ends exactly on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Hook(lt - d); P.grain(); P.border();
  });
}
