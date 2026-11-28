// v30 worker C: script lines 8-10 ("No body. No grave. No record of how." / belief vs sceptics / miracle or mystery + "watch the door").
// Cyanotype Sun-Print & Darkroom.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T, L, Wd, lineWords } from './core/timing.js';
import { rgba } from './art.js';
import * as C from './cyano.js';
const P = C.PAL;

// ---------- local helpers ----------
const tagIn = (text, x, y, lt, t0, size = 50, o = {}) => { if (lt < t0) return; C.tag(text, x, y, size, { ...o, s: C.pop(lt, t0, 0.3) }); };
const bump = (lt, t0, w) => { const u = (lt - t0) / w; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };
// drifting pale dust motes in a light beam / dark room
function motes(lt, n, seed = 1, col = P.cyanW, box = [120, 200, 960, 1400], a0 = 0.5) {
  const [x0, y0, x1, y1] = box;
  for (let i = 0; i < n; i++) { const u = (rnd(i * 7 + seed) + lt * (0.04 + rnd(i * 3 + seed) * 0.07)) % 1;
    const x = lerp(x0, x1, rnd(i * 5 + seed)) + Math.sin(lt * 1.1 + i) * 16, y = lerp(y1, y0, u), a = Math.sin(u * Math.PI) * a0;
    C.glow(x, y, 10 + rnd(i) * 10, col, a); }
}
// small down arrow (pointing to the comments)
function arrow(x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  C.shape([[-16, -90], [16, -90], [16, -10], [48, -10], [0, 46], [-48, -10], [-16, -10]], 1, { col: P.paper, halo: 0.5 });
  ctx.restore();
}
// plain bare earth (no mounds, no markers): a ragged ground patch, pebbles and grass blades as photograms
function earth(lt, p) {
  const top = (x) => 930 + Math.sin(x * 0.006 + 1.3) * 26 + Math.sin(x * 0.021) * 9;
  const pts = []; for (let x = -80; x <= W + 80; x += 30) pts.push([x, top(x)]); pts.push([W + 80, 1500], [-80, 1500]);
  C.expose(pts, p, { col: P.light, halo: 0.25, blur: 8 });
  if (p < 0.2) return; const k = seg(p, 0.2, 1);
  // soil texture streaks
  ctx.save(); ctx.globalAlpha *= 0.35 * k; ctx.strokeStyle = P.prussian; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = rnd(i * 3.3) * W, y = 1000 + rnd(i * 4.4) * 420, L = 30 + rnd(i * 5.5) * 90; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y + (rnd(i) - 0.5) * 8); ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i < 14; i++) { const x = 60 + rnd(i * 2.7 + 4) * 960, y = 1000 + rnd(i * 6.1 + 2) * 400, r = 6 + rnd(i * 8.3) * 16;
    C.shape(() => { ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, rnd(i) * 2, 0, TAU); }, k, { col: P.cyanW, halo: 0.2, haloR: 14 }); }
  for (let i = 0; i < 9; i++) { const x = 70 + rnd(i * 9.1 + 1) * 940, y = top(x) + 6;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(lt * 2.4 + i) * 0.08);
    C.shape(() => { ctx.beginPath(); for (let b = -2; b <= 2; b++) { ctx.moveTo(b * 8 - 3, 0); ctx.quadraticCurveTo(b * 12, -30, b * 18 + 2, -48 - rnd(i * 3 + b) * 26); ctx.lineTo(b * 8 + 3, 0); } }, k, { col: P.cyan, halo: 0.2, haloR: 12 });
    ctx.restore(); }
}

export function buildC(add, cue) {
  const l8 = L(8), l9 = L(9), l10 = L(10), end = T.dur;
  const tBody = Wd('body', 8), tGrave = Wd('grave', 8), tRecord = Wd('record', 8), tHow = Wd('how', 8);
  const tBelieve = Wd('believe', 9), tInto = Wd('into', 9), tDivine = Wd('divine', 9), tLight = Wd('light', 9), tScep = Wd('sceptics', 9);
  const tQuiet = Wd('quieter', 9), tHuman = Wd('human', 9), tNobody = Wd('nobody', 9), tWrote = Wd('wrote', 9);
  const tMir = Wd('miracle', 10), tMys = Wd('mystery', 10), tTell = Wd('tell', 10), tBelow = Wd('below', 10);
  const w10 = lineWords(10).filter((w) => w.w.toLowerCase().startsWith('watch'));
  const tWatch = Wd('watch', 10), tAgain = Wd('again', 10), tWatch2 = w10.length > 1 ? w10[1].s : tAgain + 0.6, tDoor = Wd('door', 10);

  // c1 - NO BODY: the empty room, bare walls drawing in, dust in a slab of light
  const a1 = l8;
  add({ id: 'c1_nobody', at: a1, cam: [540, 820], zoom: 0.12, note: 'empty cyanotype room outlines draw in, dust in a slab of door light, NO BODY stamp on "body" + shake',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      const hb = tBody - a1; ctx.save(); C.shake(C.shk(lt, hb, 16, 0.4));
      C.room(540, 860, 1000, 1240, seg(lt, 0, 0.5), { lw: 6 });
      // a slab of pale light on the empty floor from the forced doorway behind camera
      ctx.save(); ctx.beginPath(); ctx.moveTo(330, 1480); ctx.lineTo(750, 1480); ctx.lineTo(640, 1020); ctx.lineTo(440, 1020); ctx.closePath();
      const g = ctx.createLinearGradient(0, 1480, 0, 1020); g.addColorStop(0, rgba(P.cyanW, 0.32)); g.addColorStop(1, rgba(P.cyanW, 0.04)); ctx.fillStyle = g; ctx.fill(); ctx.restore();
      motes(lt, 16, 4, P.cyanW, [380, 600, 720, 1450], 0.55);
      ctx.restore();
      tagIn('NO BODY', 540, 400, lt, hb, 66, { rot: -0.04 });
      C.vignette(0.6);
    } });
  cue(a1, 'whoosh', { gain: 0.3 }); cue(tBody, 'thud', { gain: 0.8 });

  // c2 - NO GRAVE: plain bare earth exposing in (nothing on it), wind dust
  const a2 = tGrave - 0.15;
  add({ id: 'c2_nograve', at: a2, cam: [540, 1000], zoom: 0.1, note: 'plain patch of bare earth exposes in (no mounds/markers), grass blades sway, dust drifts, NO GRAVE stamp on "grave"',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'blue', edge: false });
      const hb = tGrave - a2; ctx.save(); C.shake(C.shk(lt, hb, 14, 0.4));
      C.glow(540, 760, 700, P.light, 0.18);
      earth(lt, eo(seg(lt, 0, 0.45)));
      for (let i = 0; i < 12; i++) { const u = (rnd(i * 4.4) + lt * 0.5) % 1; C.glow(lerp(-40, 1120, u), 900 + rnd(i * 2.2) * 140 + Math.sin(u * 9 + i) * 20, 14, P.cyanW, 0.4 * Math.sin(u * Math.PI)); }
      ctx.restore();
      tagIn('NO GRAVE', 540, 460, lt, hb, 66, { rot: 0.035 });
      C.vignette(0.5);
    } });
  cue(tGrave, 'thud', { gain: 0.85 });

  // c3 - NO RECORD: a sepia record sheet swings on its clip, a rinse washes it blank
  const a3 = tRecord - 0.15, rw0 = tRecord - a3 + 0.05, rw = 0.42;
  add({ id: 'c3_norecord', at: a3, cam: [540, 800], zoom: 0.1, note: 'sepia record (abstract lines) swings; rinse wipe washes it to a blank sheet; NO RECORD stamp on "how"; drips',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'blue', edge: false });
      const rp = seg(lt, rw0, rw0 + rw) + seg(lt, rw0 + rw, rw0 + rw * 2), blank = rp >= 1, hb = tHow - a3;
      ctx.save(); C.shake(C.shk(lt, hb, 12, 0.4));
      const sw = Math.sin(lt * 2.1) * 0.035;
      C.record(540, 800, 620, 800, blank ? 0 : 1, { rot: sw, seal: !blank, seed: 3, tone: 'sepia' });
      if (blank) C.drips(540, 420, lt - rw0 - rw, 7, { w: 520, len: 700, a: 0.8, seed: 2 });
      ctx.restore();
      C.rinse(rp, 'down');
      tagIn('NO RECORD', 540, 300, lt, hb, 62, { rot: -0.03, bg: P.sepiaLt, col: P.sepiaDk });
      C.vignette(0.45);
    } });
  cue(a3 + rw0, 'slide', { gain: 0.55 }); cue(a3 + rw0 + 0.2, 'bubbles', { gain: 0.3 }); cue(tHow, 'thud', { gain: 0.9 });

  // c4 - BELIEF: white light pours out of the empty doorway, small followers bow before it
  const a4 = l9;
  add({ id: 'c4_belief', at: a4, cam: [540, 880], zoom: 0.08, note: 'open empty doorway pours white light, row of small cyan followers bows (staggered), BELIEF tag',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      const pr = eio(seg(lt, 0, 1.4));
      C.door(540, 1080, 0.95, { open: 1, empty: true, pour: 0.25 + 0.6 * pr + 0.05 * Math.sin(lt * 5) });
      motes(lt, 18, 9, P.white, [260, 500, 820, 1300], 0.6 * pr);
      for (let i = 0; i < 5; i++) { const x = 180 + i * 180, bw = eo(seg(lt, 0.3 + i * 0.12, 1.0 + i * 0.12));
        C.figure(x, 1420 + (i % 2) * 10, 0.6, { kind: 'follower', p: seg(lt, 0, 0.4 + i * 0.05), bow: 0.05 + 0.5 * bw + 0.03 * Math.sin(lt * 2 + i), dir: x < 540 ? 1 : -1 }); }
      tagIn('BELIEF', 540, 250, lt, tBelieve - a4, 58);
      C.vignette(0.5);
    } });
  cue(a4, 'swell', { gain: 0.5, dur: 1.6 }); cue(tBelieve, 'pop', { gain: 0.35 }); cue(tBelieve + 0.2, 'sparkle', { gain: 0.25 });

  // c5 - DIVINE LIGHT?: tight on the doorway, the bloom swells (abstract light only), then rinse covers to the sceptic view
  const a5 = tInto - 0.1, r5 = tScep - a5 - 0.42;
  add({ id: 'c5_light', at: a5, cam: [540, 760], zoom: 0.16, note: 'close on the doorway, white bloom swells with rays, DIVINE LIGHT? tag; rinse wipe covers into the sceptic version',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      const k = eio(seg(lt, 0, 1.0));
      C.door(540, 1260, 1.25, { open: 1, empty: true, pour: 0.7 + 0.3 * k });
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 9; i++) { const ang = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(lt * 0.8 + i) * 0.03, L = 900 * (0.5 + 0.5 * k);
        ctx.save(); ctx.translate(540, 840); ctx.rotate(ang + Math.PI / 2); const g = ctx.createLinearGradient(0, 0, 0, -L);
        g.addColorStop(0, rgba(P.white, 0.25 * k)); g.addColorStop(1, rgba(P.cyanW, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(70, -L); ctx.lineTo(-70, -L); ctx.fill(); ctx.restore(); }
      ctx.restore();
      C.bloom(540, 840, 520 + 80 * Math.sin(lt * 3), 0.4 + 0.5 * k);
      motes(lt, 20, 13, P.white, [250, 300, 830, 1400], 0.7);
      tagIn('DIVINE LIGHT?', 540, 230, lt, tDivine - a5, 56);
      C.rinse(seg(lt, r5, d), 'right');
    } });
  cue(tDivine, 'sparkle', { gain: 0.45 }); cue(tLight, 'swell', { gain: 0.4, dur: 0.9 }); cue(a5 + r5, 'slide', { gain: 0.55 });

  // c6 - SCEPTICS: the same doorway, dim, toned sepia; the rinse uncovers it
  const a6 = tScep;
  add({ id: 'c6_sceptics', at: a6, cam: [540, 860], zoom: 0.08, note: 'rinse uncovers: same open doorway, no light, sepia toned, cold dust; SCEPTICS tag',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      C.door(540, 1260, 1.15, { open: 1, empty: true, pour: 0.04 + 0.03 * Math.sin(lt * 2) });
      motes(lt, 10, 21, P.cyan, [300, 500, 780, 1300], 0.25);
      C.vignette(0.75);
      C.sepiaTone(1, { a: 0.9 });
      C.rinse(1 + seg(lt, 0, 0.45), 'right');
      tagIn('SCEPTICS', 540, 240, lt, 0.25, 58, { bg: P.sepiaLt, col: P.sepiaDk, rot: 0.03 });
    } });
  cue(a6, 'bubbles', { gain: 0.3 }); cue(a6 + 0.25, 'thud', { gain: 0.5 });

  // c7 - HUMAN END?: a robed silhouette walks away into the dark and fades (no white bleach: just dims away)
  const a7 = tQuiet - 0.05;
  add({ id: 'c7_human', at: a7, cam: [540, 900], zoom: 0.1, note: 'sepia: robed silhouette walks away down a dark path, shrinking and fading into the dark; HUMAN END? tag',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      // a faint path receding to the dark
      ctx.save(); ctx.beginPath(); ctx.moveTo(160, 1500); ctx.lineTo(920, 1500); ctx.lineTo(580, 760); ctx.lineTo(500, 760); ctx.closePath();
      const g = ctx.createLinearGradient(0, 1500, 0, 760); g.addColorStop(0, rgba(P.light, 0.28)); g.addColorStop(1, rgba(P.light, 0)); ctx.fillStyle = g; ctx.fill(); ctx.restore();
      const u = eio(seg(lt, 0, d + 0.3)), y = lerp(1460, 900, u), s = lerp(1.5, 0.32, u);
      C.figure(540 + Math.sin(lt * 1.3) * 10 * (1 - u), y, s, { kind: 'robed', walk: lt * 0.9, a: lerp(1, 0.08, eo(u)) });
      C.glow(540, 700, 520, P.ink, 0.8);
      C.vignette(0.8);
      C.sepiaTone(1, { a: 0.9 });
      tagIn('HUMAN END?', 540, 300, lt, tHuman - a7, 56, { bg: P.sepiaLt, col: P.sepiaDk, rot: -0.03 });
    } });
  cue(a7, 'heartbeat', { gain: 0.45 }); cue(tHuman, 'pop', { gain: 0.35 });

  // c8 - UNKNOWN: a sepia record with an empty gap where the account should be, stamped UNKNOWN
  const a8 = tNobody - 0.1;
  add({ id: 'c8_unknown', at: a8, cam: [540, 820], zoom: 0.1, note: 'sepia record slides in, lines write in around an empty dashed gap; UNKNOWN stamp slams on "wrote"',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'sepia', edge: false });
      const k = eob(seg(lt, 0, 0.4)), hb = tWrote - a8;
      ctx.save(); C.shake(C.shk(lt, hb + 0.05, 12, 0.4)); ctx.translate((1 - k) * -800, 0);
      const rot = -0.025 + Math.sin(lt * 1.6) * 0.012;
      C.record(540, 820, 640, 860, seg(lt, 0.1, 1.2), { seed: 5, rot, seal: true });
      ctx.save(); ctx.translate(540, 820); ctx.rotate(rot);
      ctx.fillStyle = '#E2C89D'; ctx.fillRect(-250, -40, 500, 250);
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -lt * 30; ctx.strokeStyle = rgba(P.sepia, 0.85); ctx.lineWidth = 5; ctx.strokeRect(-250, -40, 500, 250); ctx.setLineDash([]);
      ctx.restore(); ctx.restore();
      if (lt >= hb) C.tag('UNKNOWN', 540, 905, 70, { s: lerp(1.6, 1, eo(seg(lt, hb, hb + 0.18))), a: seg(lt, hb, hb + 0.08), rot: -0.08, bg: P.sepiaDk, col: P.sepiaLt });
      C.lightLeak(lt, 0.25);
      C.vignette(0.45);
    } });
  cue(a8, 'slide', { gain: 0.45 }); cue(tWrote + 0.05, 'thud', { gain: 0.75 }); cue(a8 + 0.4, 'heartbeat', { gain: 0.35 });

  // c9 - MIRACLE OR MYSTERY?: split frame, blue bloom top / sepia below, the divide wavers
  const a9 = l10;
  add({ id: 'c9_title', at: a9, cam: [540, 860], zoom: 0.08, note: 'split title: MIRACLE exposes in white on blue with bloom, OR, MYSTERY? on sepia below; wavy divide drifts',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'blue', edge: false });
      C.bloom(540, 560, 460 + 40 * Math.sin(lt * 2.5), 0.5);
      const div = (x) => 880 + Math.sin(x * 0.006 + lt * 1.4) * 34 + Math.sin(x * 0.019 - lt) * 10;
      ctx.save(); ctx.beginPath(); ctx.moveTo(-100, div(-100)); for (let x = -100; x <= W + 100; x += 30) ctx.lineTo(x, div(x)); ctx.lineTo(W + 100, H + 100); ctx.lineTo(-100, H + 100); ctx.closePath(); ctx.clip();
      C.paper(lt + 3, { tone: 'sepia', edge: false }); C.glow(540, 1180, 420, P.sepiaDk, 0.5); ctx.restore();
      const ep = []; for (let x = -100; x <= W + 100; x += 30) ep.push([x, div(x)]);
      ctx.save(); ctx.shadowColor = P.cyanW; ctx.shadowBlur = 16; ctx.strokeStyle = rgba(P.cyanW, 0.8); ctx.lineWidth = 5; ctx.beginPath(); ep.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
      const m = tMir - a9, y = tMys - a9;
      C.title('MIRACLE', 540, 600 + Math.sin(lt * 1.7) * 6, 128, { p: seg(lt, m, m + 0.6), s: lerp(1.15, 1, eo(seg(lt, m, m + 0.5))) });
      C.tag('OR', 540, 880, 46, { s: C.pop(lt, m + 0.55, 0.25), rot: 0.04 });
      C.title('MYSTERY?', 540, 1160 + Math.sin(lt * 1.5 + 1) * 6, 118, { p: seg(lt, y, y + 0.6), col: P.sepiaLt, s: lerp(1.15, 1, eo(seg(lt, y, y + 0.5))) });
      C.vignette(0.4);
    } });
  cue(a9, 'whoosh', { gain: 0.4 }); cue(tMir, 'sparkle', { gain: 0.35 }); cue(tMys, 'drum', { gain: 0.55 });

  // c10 - TELL ME BELOW: two small prints on the darkroom line, arrow bounces down to the comments
  const a10 = tTell - 0.1;
  add({ id: 'c10_below', at: a10, cam: [540, 800], zoom: 0.08, note: 'clip line: a blue print (light bloom) and a sepia record swing; TELL ME BELOW tag, small arrow bounces down on "below"',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'blue', edge: false });
      C.clipLine(lt, 260, [
        { x: 300, w: 340, h: 420, tone: 'blue', p: 1, amp: 0.06, draw: (w, h) => { C.bloom(w / 2, h * 0.45, w * 0.7, 0.7 + 0.2 * Math.sin(lt * 3)); } },
        { x: 780, w: 340, h: 420, tone: 'sepia', p: 1, amp: 0.06 },
      ]);
      const hb = tBelow - a10;
      tagIn('TELL ME BELOW', 540, 1000, lt, hb - 0.25, 60);
      if (lt >= hb) arrow(540, 1250 + Math.abs(Math.sin((lt - hb) * 6)) * 60, 1.1, seg(lt, hb, hb + 0.15));
      C.vignette(0.45);
    } });
  cue(a10, 'slide', { gain: 0.35 }); cue(tBelow - 0.25, 'pop', { gain: 0.45 }); cue(tBelow + 0.05, 'zip', { gain: 0.3, dur: 0.5 });

  // c11 - watch again: the closed door, padlock knocked swinging
  const a11 = tWatch - 0.05;
  add({ id: 'c11_door', at: a11, cam: [540, 950], zoom: 0.1, note: 'the closed door again, bolt home, padlock swings on "again", faint amber line, dust',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      C.door(540, 1360, 1.05, { open: 0, bolt: 1, lock: true, lockSwing: lt - (tAgain - a11), light: 0.35 + 0.05 * Math.sin(lt * 4) });
      motes(lt, 10, 31, P.cyan, [200, 300, 880, 1400], 0.3);
      C.lightLeak(lt, 0.25);
      C.vignette(0.6);
    } });
  cue(a11, 'whoosh', { gain: 0.3 }); cue(tAgain, 'tock', { gain: 0.6 });

  // c12 - watch the door: slow push-in on the door, the amber line flickers ONCE, then dark (loops to the hook)
  const a12 = tDoor - 0.3, fl = Math.min(end - a12 - 0.7, tDoor - a12 + 0.55);
  add({ id: 'c12_watch', at: a12, cam: [540, 1180], zoom: 0.22, note: 'slow push-in on the locked door, padlock still settling, amber line under it flickers once then dims (loop to hook)',
    draw: (lt, d) => {
      C.paper(lt, { tone: 'deep', edge: false });
      const f = bump(lt, fl, 0.28), dim = lt > fl + 0.28 ? 0.12 : 0.35;
      C.door(540, 1390, 1.3, { open: 0, bolt: 1, lock: true, lockSwing: lt + a12 - tAgain, light: lt < fl ? 0.35 : f > 0 ? 0.1 + 0.9 * f : dim });
      if (f > 0) C.glow(540, 1390, 460, P.amber, 0.35 * f);
      motes(lt, 8, 41, P.cyan, [250, 500, 830, 1400], 0.25);
      C.vignette(0.65 + 0.15 * seg(lt, fl, d));
    } });
  cue(a12, 'heartbeat', { gain: 0.4 }); cue(a12 + fl, 'tock', { gain: 0.5 }); cue(a12 + fl + 0.05, 'bell', { gain: 0.45, dur: 1.2 });
}
