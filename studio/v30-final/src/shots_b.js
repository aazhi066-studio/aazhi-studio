// Worker B: script lines 4-7 (L(4) .. L(8)). "Cyanotype Sun-Print & Darkroom".
// Line 4: the robed figure at the threshold turns to the followers (arm raised, DO NOT OPEN); the door closes slowly, bolt home on "door".
// Line 5: padlock clamps + SHUT; time passes (day / night tones cycle) while followers wait and the amber line dims; sepia sweep.
// Line 6: sepia record world: the Collector (pith hat) COLLECTOR / GARSTIN; a record on the darkroom line writes in; NEVER SEEN AGAIN.
// Line 7: SOME ACCOUNTS SAY: sepia officials walk to the door; FORCED (splinters, lock falls); MAY 1874 leaves creak open; EMPTY room.
import * as C from './cyano.js';
import { L, Wd } from './core/timing.js';
import { ctx, lerp, seg, eo, eio } from './core/lib.js';

const P = C.PAL;
const nz = (v) => (Math.abs(v) < 0.08 ? (v < 0 ? -0.08 : 0.08) : v); // figure dir must never be 0

export function buildB(add, cue) {
  const t4 = L(4), tFol = Wd('followers', 4), tNot = Wd('not', 4), tDoor4 = Wd('door', 4);
  const t5 = L(5), tShut = Wd('shut', 5);
  const t6 = L(6), tCol = Wd('collector', 6), tGar = Wd('garstin', 6), tWrote = Wd('wrote', 6), tNever = Wd('never', 6);
  const t7 = L(7), tAcc = Wd('accounts', 7), tOff = Wd('officials', 7), tForced = Wd('forced', 7), tMay = Wd('may', 7), tEmpty = Wd('empty', 7);


  // ---------------- line 4 ----------------
  const s1 = t4;
  add({ id: 'b1_threshold', at: s1, cam: [540, 1050], zoom: 0.07, note: 'white robed figure on the threshold of the open door turns to the small pale-cyan followers and raises his arm; white spill behind',
    draw(lt) {
      C.paper(lt, { tone: 'blue' });
      C.door(540, 1260, 1.15, { open: 0.82, crack: 0 });
      C.glow(540, 960, 360, P.cyanW, 0.18 + 0.05 * Math.sin(lt * 5));
      const turn = eio(seg(lt, 0.05, 0.5));
      C.figure(540, 1262, 1.45, { kind: 'robed', dir: nz(lerp(-1, 1, turn)), arm: eo(seg(lt, 0.45, 0.85)) * 0.85 });
      C.crowd(90, 990, 1450, 7, lt, { kind: 'follower', s: 0.62, p: seg(lt, tFol - s1 - 0.3, tFol - s1 + 0.25) * 0.9 + 0.1 });
      C.lightLeak(lt, 0.35);
      C.vignette(0.55);
    } });
  cue(s1, 'whoosh', { gain: 0.35 }); cue(s1 + 0.45, 'inhale', { gain: 0.3 }); cue(tFol, 'plop', { gain: 0.3, pan: -0.3 });

  const s2 = tFol + 0.42;
  add({ id: 'b2_close', at: s2, cam: [540, 960], zoom: 0.08, note: 'DO NOT OPEN tag; the door swings shut slowly (eased), white crack narrows, bolt slides home on "door", amber line wakes; followers in front',
    draw(lt, d) {
      const tb = tDoor4 - s2, op = 0.85 * (1 - eio(seg(lt, 0.0, tb - 0.04)));
      const sh = C.shk(lt, tb + 0.1, 10, 0.4);
      ctx.save(); C.shake(sh);
      C.paper(lt, { tone: 'blue' });
      C.door(540, 1300, 1.2, { open: op, bolt: eo(seg(lt, tb, tb + 0.14)), crack: op < 0.05 ? 1 - seg(lt, tb - 0.1, tb + 0.4) : 0,
        light: seg(lt, tb + 0.05, tb + 0.5) });
      if (op > 0.02) C.glow(540, 960, 160 + 400 * op, P.cyanW, 0.3 * op);
      C.crowd(120, 960, 1460, 6, lt, { kind: 'follower', s: 0.55 });
      C.tag('DO NOT OPEN', 540, 300, 64, { s: C.pop(lt, tNot - s2), col: P.rust });
      C.vignette(0.55);
      ctx.restore();
      C.flash(0.25 * (1 - seg(lt, tb + 0.1, tb + 0.35)) * (lt > tb + 0.1 ? 1 : 0));
    } });
  cue(s2 + 0.05, 'slide', { gain: 0.3 }); cue(tNot, 'pop', { gain: 0.35 }); cue(tDoor4 - 0.05, 'thud', { gain: 0.4 });
  cue(tDoor4 + 0.1, 'tock', { gain: 0.55, pan: -0.2 }); cue(tDoor4 + 0.12, 'chisel', { gain: 0.3 });

  // ---------------- line 5 ----------------
  const s3 = t5;
  add({ id: 'b3_padlock', at: s3, cam: [560, 760], zoom: 0.1, note: 'close on the bolt: hard hit, the padlock clamps on and swings, white flash + shake; SHUT stamp slams in',
    draw(lt) {
      const th = 0.08, ts = tShut - s3;
      const sh = C.shk(lt, th, 28, 0.5), sh2 = C.shk(lt, ts, 16, 0.35);
      ctx.save(); C.shake([sh[0] + sh2[0], sh[1] + sh2[1]]);
      C.paper(lt, { tone: 'deep', edge: false });
      C.door(430, 1480, 2.1, { open: 0, bolt: 1, lock: lt >= th, lockSwing: lt - th, light: 0.9 });
      C.glow(590, 820, 260, P.cyanW, 0.35 * (1 - seg(lt, th, th + 0.5)));
      const ss = lt < ts ? 0 : lerp(1.7, 1, eo(seg(lt, ts, ts + 0.14)));
      C.tag('SHUT', 540, 330, 120, { s: ss, a: seg(lt, ts, ts + 0.06), rot: -0.06, col: P.deep });
      C.vignette(0.6);
      ctx.restore();
      C.flash(0.6 * (1 - seg(lt, th, th + 0.3)) * (lt >= th ? 1 : 0));
    } });
  cue(s3 + 0.08, 'slam', { gain: 0.6 }); cue(s3 + 0.1, 'tock', { gain: 0.5, pan: 0.3 }); cue(s3 + 0.35, 'tock', { gain: 0.25, pan: 0.3 }); cue(tShut, 'thud', { gain: 0.55 });

  const s4 = tShut + 0.3;
  add({ id: 'b4_waiting', at: s4, cam: [540, 1000], zoom: 0.05, note: 'time passes: door held still, day / night tones cycle across the paper with a sun-bloom arcing over, followers wait, amber line under the door dims; sepia tone sweeps in on line 6',
    draw(lt, d) {
      const u = lt / 0.62, night = 0.5 - 0.5 * Math.cos(u * 2 * Math.PI);
      C.paper(lt, { tone: 'blue' });
      if (night > 0.01) { ctx.save(); ctx.globalAlpha = night; C.paper(lt, { tone: 'deep', grain: 0.3 }); ctx.restore(); }
      const f = u % 1; C.bloom(lerp(-60, 1140, f), 300 - Math.sin(f * Math.PI) * 120, 200, (1 - night) * 0.6);
      const lk = lerp(1, 0.15, seg(lt, 0, d));
      C.door(540, 1250, 1.05, { open: 0, bolt: 1, lock: true, light: lk * (0.85 + 0.15 * Math.sin(lt * 17)) });
      C.crowd(110, 970, 1440, 8, lt, { kind: 'follower', s: 0.44 });
      ctx.save(); ctx.globalAlpha = 0.4 * night; ctx.fillStyle = P.ink; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore();
      C.glow(540, 1250, 300, P.amber, 0.25 * lk * night);
      C.sepiaTone(seg(lt, t6 - s4, d + 0.05));
      C.vignette(0.55);
    } });
  cue(s4, 'heartbeat', { gain: 0.45 }); cue(s4 + 0.62, 'heartbeat', { gain: 0.4 }); cue(t6, 'slide', { gain: 0.45, pan: -0.3 });

  // ---------------- line 6 ----------------
  const s5 = tCol - 0.08;
  add({ id: 'b5_collector', at: s5, cam: [540, 950], zoom: 0.08, note: 'sepia record world: a sepia official in a pith hat develops in and steps forward; COLLECTOR tag, then GARSTIN title exposes letter by letter',
    draw(lt, d) {
      C.paper(lt, { tone: 'sepia' });
      C.record(800, 700, 300, 400, 1, { rot: 0.12 + Math.sin(lt * 1.4) * 0.02, a: 0.55, seed: 3 });
      C.figure(lerp(600, 470, eo(seg(lt, 0, d))), 1400, 1.75, { kind: 'official', p: seg(lt, 0, 0.55), walk: lt * 0.6, arm: 0.12 });
      C.tag('COLLECTOR', 540, 260, 56, { s: C.pop(lt, 0.05), col: P.sepiaDk, bg: P.sepiaLt });
      C.title('GARSTIN', 540, 420, 118, { p: seg(lt, tGar - s5 - 0.05, tGar - s5 + 0.45), col: P.paper });
      C.lightLeak(lt, 0.25);
      C.vignette(0.6);
    } });
  cue(s5, 'whoosh', { gain: 0.3 }); cue(s5 + 0.08, 'pop', { gain: 0.35 }); cue(tGar, 'sparkle', { gain: 0.3 });

  const s6 = tWrote - 0.35;
  add({ id: 'b6_record', at: s6, cam: [540, 650], zoom: 0.1, note: 'a sepia record sheet pegged on the darkroom line swings; abstract lines write in; small blue prints swing beside it',
    draw(lt, d) {
      C.paper(lt, { tone: 'sepia' });
      C.clipLine(lt, 200, [
        { x: 120, w: 220, h: 300, tone: 'blue', amp: 0.06, draw: (w, h) => C.shape(C.circPts(w / 2, h * 0.45, 46, 24), 0.8) },
        { x: 540, w: 560, h: 760, tone: 'sepia', p: eo(seg(lt, 0.05, d)), amp: 0.03 },
        { x: 960, w: 220, h: 300, tone: 'blue', amp: 0.06, draw: (w, h) => C.door(w / 2, h - 20, 0.34, { bolt: 1, lock: true, light: 0.8 }) },
      ], { sag: 50 });
      C.vignette(0.55);
    } });
  cue(s6, 'slide', { gain: 0.3 }); cue(s6 + 0.25, 'zip', { gain: 0.2 }); cue(s6 + 0.6, 'zip', { gain: 0.2, pan: 0.2 });

  const s7 = tNever - 0.12;
  add({ id: 'b7_never', at: s7, cam: [540, 780], zoom: 0.07, note: 'close on the swinging record; NEVER SEEN AGAIN stamp slams onto it with a shake; drips run off the sheet',
    draw(lt, d) {
      const ts = 0.12, sh = C.shk(lt, ts, 18, 0.4);
      ctx.save(); C.shake(sh);
      C.paper(lt, { tone: 'sepia' });
      C.drips(500, 1230, lt, 7, { w: 600, len: 220, a: 0.5, seed: 2 });
      C.record(500, 760, 700, 920, 1, { rot: -0.04 + Math.sin(lt * 1.5) * 0.02, seed: 2 });
      const ss = lt < ts ? 0 : lerp(1.8, 1, eo(seg(lt, ts, ts + 0.15)));
      C.tag('NEVER SEEN AGAIN', 520, 820, 64, { s: ss, a: seg(lt, ts, ts + 0.06), rot: -0.1, col: P.rust, bg: '#EFDDBB' });
      C.vignette(0.55);
      ctx.restore();
    } });
  cue(s7 + 0.12, 'slam', { gain: 0.5 }); cue(s7 + 0.4, 'swell', { gain: 0.25, dur: 1.0 });

  // ---------------- line 7 ----------------
  const s8 = t7 - 0.12;
  add({ id: 'b8_accounts', at: s8, cam: [600, 1000], zoom: 0.07, note: 'rinse wipe uncovers the blue door; SOME ACCOUNTS SAY tag; three sepia officials in pith hats walk in from the left toward the locked door',
    draw(lt, d) {
      C.paper(lt, { tone: 'blue' });
      C.door(660, 1280, 1.05, { open: 0, bolt: 1, lock: true, light: 0.2 });
      for (let i = 0; i < 3; i++) { const x = lerp(-120 - i * 150, 300 - i * 120, eo(seg(lt, 0, d + 0.3)));
        C.figure(x, 1430 - i * 18, 0.95 - i * 0.07, { kind: 'official', walk: lt + i * 0.3, p: seg(lt, 0.1, 0.5) }); }
      C.tag('SOME ACCOUNTS SAY', 540, 280, 56, { s: C.pop(lt, tAcc - s8 - 0.05) });
      C.vignette(0.55);
      C.rinse(1 + seg(lt, 0, 0.55), 'down');
    } });
  cue(s8, 'slide', { gain: 0.4 }); cue(s8 + 0.05, 'bubbles', { gain: 0.3 }); cue(tAcc, 'pop', { gain: 0.3 }); cue(tOff, 'drum', { gain: 0.3 });

  const s9 = tOff - 0.06;
  add({ id: 'b9_forced', at: s9, cam: [540, 950], zoom: 0.08, note: 'officials flank the door, arms raised; the door is FORCED on "forced": splinter burst, staple and padlock fall, big shake, leaves shudder',
    draw(lt, d) {
      const tf = tForced - s9, fp = seg(lt, tf, tf + 0.85), sh = C.shk(lt, tf, 34, 0.6);
      const pre = lt < tf ? Math.sin(lt * 40) * 4 * seg(lt, 0.1, tf) : 0;
      ctx.save(); C.shake([sh[0] + pre, sh[1]]);
      C.paper(lt, { tone: 'blue' });
      C.door(540, 1330, 1.3, { open: 0.03 * seg(lt, tf, tf + 0.1) * (1 - seg(lt, tf + 0.3, d)), bolt: 1, lock: true, lockSwing: lt - tf, forced: fp });
      C.figure(210, 1450, 1.15, { kind: 'official', arm: eo(seg(lt, 0, 0.35)) * 0.8, dir: 1 });
      C.figure(880, 1450, 1.15, { kind: 'official', arm: eo(seg(lt, 0.1, 0.45)) * 0.8, dir: -1 });
      C.tag('FORCED', 540, 280, 70, { s: C.pop(lt, tf + 0.05), col: P.rust, rot: 0.05 });
      C.vignette(0.55);
      ctx.restore();
      C.flash(0.4 * (1 - seg(lt, tf, tf + 0.25)) * (lt >= tf ? 1 : 0));
    } });
  cue(s9 + 0.1, 'chisel', { gain: 0.35 }); cue(s9 + 0.32, 'chisel', { gain: 0.4 }); cue(tForced, 'slam', { gain: 0.65 }); cue(tForced + 0.05, 'rumble', { gain: 0.4, dur: 0.8 });
  cue(tForced + 0.35, 'tock', { gain: 0.35, pan: 0.2 });

  const s10 = tForced + 0.78;
  add({ id: 'b10_creak', at: s10, cam: [540, 900], zoom: 0.1, note: 'deep tone: the splintered leaves swing slowly inward on an eased curve, dark gap widening; officials as backs in front; MAY 1874 tag',
    draw(lt, d) {
      C.paper(lt, { tone: 'deep' });
      const op = 0.5 * eio(seg(lt, 0.1, d));
      C.door(540, 1300, 1.25, { open: op, forced: 1 });
      C.figure(250, 1470, 1.0, { kind: 'official', a: 0.9 });
      C.figure(830, 1470, 1.0, { kind: 'official', a: 0.9, dir: -1 });
      C.tag('MAY 1874', 540, 270, 70, { s: C.pop(lt, tMay - s10 - 0.05) });
      C.vignette(0.65);
    } });
  cue(s10 + 0.1, 'rumble', { gain: 0.3, dur: 1.4 }); cue(tMay, 'drum', { gain: 0.35 }); cue(tEmpty - 0.6, 'heartbeat', { gain: 0.45 });

  const s11 = tEmpty;
  add({ id: 'b11_empty', at: s11, cam: [540, 880], zoom: 0.12, note: 'HIT on "empty": leaves fly fully open onto an EMPTY blue room, sun flash bloom, EMPTY tag; push into the doorway',
    draw(lt, d) {
      C.paper(lt, { tone: 'blue' });
      const op = lerp(0.5, 1, eo(seg(lt, 0, 0.35)));
      C.door(540, 1300, 1.3, { open: op, empty: true, forced: 1 });
      C.drips(540, 450, lt, 6, { w: 420, len: 300, a: 0.6, seed: 4 });
      C.tag('EMPTY', 540, 260, 96, { s: C.pop(lt, 0.15), col: P.deep });
      C.vignette(0.5);
      C.sunFlash(lt, 0, 0.9);
    } });
  cue(s11, 'thud', { gain: 0.65 }); cue(s11, 'swell', { gain: 0.45, dur: 1.2 }); cue(s11 + 0.15, 'sparkle', { gain: 0.3 });
}
