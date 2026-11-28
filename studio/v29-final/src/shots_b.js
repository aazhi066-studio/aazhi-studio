// Worker B: script lines 4-7 (L(4) .. L(8)). The payment and the oath on the wrapped bundle; the fort gate opens; c. 1736 the flag turns
// padauk and the bone queen is barred inside her palace; the poison cup tips, her veneer cracks and falls away; WHEN? two records grind
// against each other (DISPUTED) and a third glows (ALIVE IN 1739?) while her pieces slide half-way back as a ghost. "Rosewood Marquetry" kit.
import * as M from './inlay.js';
import { L, Wd } from './core/timing.js';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { mixc } from './art.js';

const P = M.PAL;
/** brass floor inlay line that draws in, plus pins */
function floor(y, p, x0 = 90, x1 = 990) { M.brass([[x0, y], [x1, y]], p, { w: 5 }); M.pins([[x0, y + 22], [x1, y + 22]], 9, p); }
/** the closed bundle sitting in a corner, gently glinting */
const cornerBundle = (lt, x = 905, y = 1330, s = 0.42, p = 1) => M.bundle(x, y + Math.sin(lt * 2) * 3, s, { p, glow: 0.35 + 0.15 * Math.sin(lt * 3) });
const queen = (x, y, s, o = {}) => M.figure(x, y, s, { col: P.bone, crown: true, ...o });
const chanda = (x, y, s, o = {}) => M.figure(x, y, s, { col: P.padauk, turban: true, turbanCol: P.satin, sword: true, ...o });

export function buildB(add, cue) {
  // ---------------- line 4: payment and oath ----------------
  const t4 = L(4), tQueen = Wd('queen', 4), tPaid = Wd('paid', 4), tSwore = Wd('swore', 4), tProt = Wd('protect', 4), tWrap = Wd('wrapped', 4), tBook = Wd('book', 4);

  const s1 = t4 - 0.05;
  add({ id: 'b1_storygoes', at: s1, cam: [540, 1000], zoom: 0.07, note: 'bone queen (crown) slides in left, padauk Chanda Sahib slides in right on a brass floor line; closed bundle seats between them; THE STORY GOES tag',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      floor(1360, eo(seg(lt, 0, 0.5)));
      queen(300, 1350, 1.25, { p: seg(lt, 0.05, 0.6) });
      chanda(790, 1350, 1.3, { p: seg(lt, 0.25, 0.85) });
      M.bundle(545, 1240, 0.5, { p: seg(lt, 0.6, 1.0), glow: 0.3 });
      M.tag('THE STORY GOES', 540, 330, 58, { s: M.pop(lt, 0.1) });
      M.sheen(seg(lt, 0.8, d + 0.4) * 1.3 - 0.15, 0.1);
      M.vignette(0.55);
    } });
  cue(s1, 'slide', { gain: 0.45 }); cue(s1 + 0.12, 'tock', { gain: 0.4, pan: -0.4 }); cue(s1 + 0.4, 'tock', { gain: 0.4, pan: 0.4 }); cue(s1 + 0.7, 'plop', { gain: 0.35 });

  const s2 = tPaid - 0.15;
  add({ id: 'b2_paid', at: s2, cam: [540, 950], zoom: 0.08, note: 'closer: brass coins arc from the bone queen across to the padauk Chanda Sahib and pile at his feet; PAID tag pops',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      floor(1380, 1);
      queen(230, 1370, 1.45, { arm: 0.25 + 0.15 * eo(seg(lt, 0, 0.3)) });
      chanda(850, 1370, 1.45, { arm: 0.15 });
      const cp = seg(lt, 0.05, d * 0.9);
      M.coins(330, 1060, 760, 1330, 14, cp);
      // the growing pile at his feet
      const n = Math.floor(cp * 12);
      for (let i = 0; i < n; i++) { const x = 700 + (i % 5) * 26 - Math.floor(i / 5) * 13, y = 1352 - Math.floor(i / 5) * 14;
        ctx.beginPath(); ctx.ellipse(x, y, 22, 8, 0, 0, TAU); ctx.fillStyle = P.brass; ctx.fill(); ctx.strokeStyle = P.brassDk; ctx.lineWidth = 3; ctx.stroke(); }
      M.glow(760, 1330, 140, P.brassHi, 0.25 * cp);
      M.tag('PAID', 540, 420, 80, { s: M.pop(lt, 0.15), col: P.brassHi });
      M.vignette(0.55);
    } });
  cue(s2, 'whoosh', { gain: 0.35 }); cue(tPaid, 'sparkle', { gain: 0.45 }); for (let i = 0; i < 4; i++) cue(tPaid + 0.15 + i * 0.18, 'tock', { gain: 0.25, pan: 0.3 + i * 0.1 });

  const s3 = tSwore - 0.15;
  add({ id: 'b3_oath', at: s3, cam: [540, 1050], zoom: 0.1, note: 'Chanda Sahib raises his arm over the closed indigo bundle between them; brass oath lines draw from his hand to the bundle to the queen; OATH tag',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      floor(1390, 1);
      const ar = eo(seg(lt, 0.0, 0.45));
      queen(220, 1380, 1.35, {});
      chanda(860, 1380, 1.35, { arm: ar });
      // a low satinwood stand with the bundle on it
      M.veneer([[420, 1390], [440, 1300], [660, 1300], [680, 1390]], P.satinDk);
      const g = seg(lt, tWrap - s3 - 0.1, tWrap - s3 + 0.4);
      M.bundle(550, 1215 + Math.sin(lt * 2.5) * 4, 0.62, { glow: 0.35 + 1.4 * g });
      // oath lines: from his raised hand down to the bundle knot, then over to the queen
      const hx = 860 + 30 * 1.35, hy = 1380 + (-270 + 156 - 210) * 1.35;
      const op = seg(lt, 0.35, tProt - s3 + 0.5);
      M.brass([[hx, hy], [700, 1000], [550, 1215]], op, { w: 6 });
      M.brass([[550, 1215], [390, 1000], [230, 1380 - 270 * 1.35 + 60]], seg(lt, tProt - s3, tProt - s3 + 0.7), { w: 6 });
      M.glow(550, 1215, 260, P.brassHi, 0.35 * g);
      M.tag('OATH', 540, 470, 86, { s: M.pop(lt, 0.3), col: P.brassHi });
      M.vignette(0.6);
    } });
  cue(s3, 'slide', { gain: 0.35 }); cue(s3 + 0.15, 'whoosh', { gain: 0.3, pan: 0.4 }); cue(s3 + 0.4, 'zip', { gain: 0.3, pan: 0.2 }); cue(tProt, 'zip', { gain: 0.3, pan: -0.3 });
  cue(tWrap, 'swell', { gain: 0.4, dur: 1.0 });

  const s4 = tBook - 0.2;
  add({ id: 'b4_wrapped', at: s4, cam: [540, 820], zoom: 0.12, note: 'close-up: the wrapped indigo bundle glows, brass cord catches a glint, sheen sweeps; his raised padauk arm frames it top right',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      M.glow(540, 820, 600, P.brassHi, 0.18 + 0.08 * Math.sin(lt * 4));
      M.bundle(540, 820 + Math.sin(lt * 2) * 6, 1.45, { glow: 1.6 });
      // a raised padauk forearm reaching in from the right edge
      M.piece([[1100, 560], [1100, 470], [760, 330], [730, 400]], P.padauk, seg(lt, 0, 0.4), 300, -100);
      M.sheen(seg(lt, 0.1, d) * 1.2 - 0.1, 0.18);
      M.tag('OATH', 540, 1240, 60, { s: 1, col: P.brassHi });
      M.vignette(0.65);
    } });
  cue(s4, 'sparkle', { gain: 0.4 }); cue(s4 + 0.3, 'bell', { gain: 0.3 });

  // ---------------- line 5: the fort ----------------
  const t5 = L(5), tFort = Wd('fort', 5);
  const s5 = t5 - 0.05;
  add({ id: 'b5_fort', at: s5, cam: [540, 1050], zoom: 0.08, note: 'satinwood fort slides together, the padauk gate swings open and a file of small padauk soldiers walks in through it; THE FORT tag',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      const fp = seg(lt, 0, 0.5), gate = eio(seg(lt, 0.35, 1.0));
      M.fort(540, 1330, 1, { p: fp, gate, flag: P.bone });
      floor(1345, fp);
      // soldiers file in from the right toward the open gate and vanish into it
      for (let i = 0; i < 6; i++) {
        const u = lt * 0.85 - 0.1 - i * 0.2; if (u < 0) continue;
        const x = lerp(1060, 540, clamp(u)), a = 1 - seg(x, 620, 545);
        const bob = Math.abs(Math.sin(lt * 8 + i)) * 6;
        M.figure(x, 1330 - bob, 0.42, { col: P.padauk, turban: true, turbanCol: P.padaukHi, sword: i % 2 === 0, arm: 0.6, a });
      }
      cornerBundle(lt, 175, 1330, 0.36);
      M.tag('THE FORT', 540, 380, 70, { s: M.pop(lt, tFort - s5 - 0.1) });
      M.vignette(0.55);
    } });
  cue(s5, 'slide', { gain: 0.45 }); cue(s5 + 0.3, 'tock', { gain: 0.35 }); cue(s5 + 0.5, 'thud', { gain: 0.3 }); cue(s5 + 0.7, 'drum', { gain: 0.3, pan: 0.3 }); cue(tFort, 'pop', { gain: 0.4 });

  // ---------------- line 6: master, shut in ----------------
  const t6 = L(6), tSev = Wd('seventeen', 6), tMaster = Wd('master', 6), tShut = Wd('shut', 6), tPal = Wd('palace', 6);
  const s6 = t6 - 0.05;
  add({ id: 'b6_1736', at: s6, cam: [540, 760], zoom: 0.08, note: 'big brass-inlay title c. 1736 hammers in over a smaller fort; the bone flag still flies; brass frame lines draw around the date',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      M.fort(540, 1340, 0.75, { p: 1, gate: 0.85, flag: P.bone });
      cornerBundle(lt, 905, 1335, 0.36);
      const tp = seg(lt, tSev - s6 - 0.15, tSev - s6 + 0.5);
      M.brass(M.rectPts(150, 400, 780, 280), seg(lt, 0.1, 1.4), { w: 5 });
      M.pins(M.rectPts(150, 400, 780, 280), 12, seg(lt, 0.4, 1.6));
      M.title('c. 1736', 540, 545, 170, { p: tp, s: 1 + 0.04 * Math.sin(lt * 3) });
      M.sheen(seg(lt, 0.6, d) * 1.2 - 0.1, 0.1);
      M.vignette(0.55);
    } });
  cue(s6, 'whoosh', { gain: 0.35 }); cue(s6 + 0.15, 'zip', { gain: 0.25 }); cue(tSev - 0.1, 'chisel', { gain: 0.45 }); cue(tSev + 0.3, 'sparkle', { gain: 0.25 });

  const s7 = tMaster - 0.25;
  add({ id: 'b7_master', at: s7, cam: [540, 760], zoom: 0.14, note: 'push on the fort tower: the bone flag turns padauk with a flash and the padauk figure stands on the wall; MASTER tag; a rosewood board slides across to cover',
    draw(lt, d) {
      M.panel(lt, { tone: 'blood' });
      const k = eo(seg(lt, 0.15, 0.55));
      M.fort(540, 1380, 1.05, { p: 1, gate: 0.3, flag: mixc(P.bone, P.padauk, k) });
      M.glow(540 + 60, 1380 - 625 * 1.05, 220, P.padaukHi, 0.6 * (1 - Math.abs(k - 0.6) * 1.6));
      chanda(300, 1380 - 300 * 1.05, 0.7, { p: seg(lt, 0.2, 0.7), arm: 0.8 });
      M.tag('MASTER', 540, 360, 84, { s: M.pop(lt, tMaster - s7), col: P.padaukHi });
      M.panelWipe(seg(lt, d - 0.35, d), 1);
    } });
  cue(s7, 'tock', { gain: 0.35 }); cue(tMaster, 'slam', { gain: 0.5 }); cue(s7 + 0.45, 'drum', { gain: 0.35 });

  const s8 = tMaster + 0.75; // after MASTER is up
  cue(s8 - 0.35, 'slide', { gain: 0.45, pan: 0.4 });
  add({ id: 'b8_shut', at: s8, cam: [540, 980], zoom: 0.08, note: 'board slides away revealing the palace arch; the bone queen stands inside; brass bars slide down shut one by one; SHUT IN tag',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      M.panelWipe(1 + seg(lt, 0, 0.4), 1);
      const s = 1.5, cy = 1340;
      M.cell(540, cy, s);
      M.glow(540, cy - 300, 350, P.bone, 0.12);
      queen(540, cy - 20, 1.3, { a: 1 });
      const bp = eo(seg(lt, tShut - s8 - 0.15, tShut - s8 + 0.55));
      M.bars(540, cy, s, bp);
      floor(cy + 15, 1);
      cornerBundle(lt, 905, cy - 20, 0.36);
      M.tag('SHUT IN', 540, 330, 76, { s: M.pop(lt, tShut - s8 + 0.25) });
      M.vignette(0.6);
    } });
  for (let i = 0; i < 6; i++) cue(tShut - 0.05 + i * 0.09, 'tock', { gain: 0.3, pan: -0.5 + i * 0.2 });
  cue(tShut + 0.5, 'thud', { gain: 0.45 });

  const s9 = tPal;
  add({ id: 'b9_heartbeat', at: s9, cam: [540, 820], zoom: 0.1, note: 'close on the barred window: brass bars in front, the bone queen behind dims and brightens with a heartbeat; bundle sits closed in the corner',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      const s = 2.2, cy = 1420;
      M.cell(540, cy, s);
      const hb = Math.pow(Math.abs(Math.sin(lt * 4.2)), 8);
      M.glow(540, 820, 420, P.bloodHi, 0.12 + 0.2 * hb);
      queen(540, cy - 30, 1.9, { arm: 0.1 + 0.05 * Math.sin(lt * 2) });
      M.bars(540, cy, s, 1);
      M.sheen(seg(lt, 0, d) * 1.2 - 0.1, 0.12);
      cornerBundle(lt, 920, 1360, 0.34);
      M.vignette(0.75);
    } });
  cue(s9 + 0.05, 'heartbeat', { gain: 0.55, dur: 1.0 }); cue(s9 + 0.8, 'heartbeat', { gain: 0.45, dur: 0.6 });

  // ---------------- line 7: poison, when?, disputed, alive in 1739? ----------------
  const t7 = L(7), tPoi = Wd('poison', 7), tWhen = Wd('when', 7), tDis = Wd('disagree', 7), tRec = Wd('record', 7), tAlive = Wd('alive', 7);
  const s10 = t7 - 0.05;
  add({ id: 'b10_tradition', at: s10, cam: [540, 1000], zoom: 0.09, note: 'bone poison cup with black lacquer slides in beside the queen; TRADITION SAYS tag; on "poison" the cup tips and a lacquer stream pours',
    draw(lt, d) {
      M.panel(lt, { tone: 'blood' });
      floor(1380, 1);
      queen(330, 1370, 1.4, { crack: seg(lt, tPoi - s10 + 0.2, d + 0.6) * 0.5 });
      const cp = seg(lt, 0.1, 0.6), tip = eio(seg(lt, tPoi - s10 - 0.1, tPoi - s10 + 0.5));
      const cx = 820 + 300 * (1 - eob(cp)), cyy = 1360;
      if (cp > 0) M.cup(cx, cyy, 1.5, { tip });
      if (tip > 0.4) { // lacquer pours from the lip
        const ang = -tip * 1.2, lx = cx + Math.cos(ang) * -60 * 1.5 - Math.sin(ang) * -150 * 1.5, ly = cyy + Math.sin(ang) * -60 * 1.5 + Math.cos(ang) * -150 * 1.5;
        const pk = seg(tip, 0.4, 1);
        ctx.strokeStyle = P.lacquer; ctx.lineWidth = 16 * pk; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx - 40, ly + 60, lx - 50, lerp(ly, 1372, pk)); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(lx - 50, 1372, 120 * pk, 16 * pk, 0, 0, TAU); ctx.fillStyle = P.lacquer; ctx.fill();
      }
      M.tag('TRADITION SAYS', 540, 360, 56, { s: M.pop(lt, 0.1) });
      M.tag('POISON?', 760, 520, 50, { s: M.pop(lt, tPoi - s10 + 0.05), col: P.bloodHi, rot: 0.04 });
      M.vignette(0.6);
    } });
  cue(s10, 'whoosh', { gain: 0.35 }); cue(s10 + 0.2, 'tock', { gain: 0.35, pan: 0.4 }); cue(tPoi, 'plop', { gain: 0.45 }); cue(tPoi + 0.1, 'heartbeat', { gain: 0.4 });

  const s11 = tPoi + 0.55;
  add({ id: 'b11_when', at: s11, cam: [540, 950], zoom: 0.06, note: 'the bone queen cracks in black lacquer and her veneer pieces lift and fall away (no gore); WHEN? slams in big in brass',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      floor(1400, 1);
      const cr = seg(lt, 0, 0.3), fall = seg(lt, 0.3, d);
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1680, 1745); ctx.clip(); queen(540, 1390, 1.7, { crack: cr, fall }); ctx.restore();
      const sh = M.shk(lt, tWhen - s11, 14, 0.45);
      ctx.save(); ctx.translate(sh[0], sh[1]);
      M.title('WHEN?', 540, 470, 210, { p: eo(seg(lt, tWhen - s11 - 0.12, tWhen - s11 + 0.18)), s: 1 + 0.15 * (1 - eo(seg(lt, tWhen - s11, tWhen - s11 + 0.35))) });
      ctx.restore();
      M.chips(540, 1100, lt - 0.3, 22, 4, P.bone);
      M.vignette(0.6);
    } });
  cue(s11, 'slam', { gain: 0.5 }); cue(s11 + 0.35, 'thud', { gain: 0.4 }); cue(tWhen, 'drum', { gain: 0.55 });

  const s12 = tDis - 0.4;
  add({ id: 'b12_disputed', at: s12, cam: [540, 900], zoom: 0.07, note: 'two satinwood record slabs with abstract brass lines slide in from opposite sides and grind against each other; DISPUTED tags',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      const k = eob(seg(lt, 0, 0.5)), grind = Math.sin(lt * 9) * 6 * seg(lt, 0.5, 0.7);
      ctx.save(); ctx.translate(lerp(-600, 0, k) + grind, 0); ctx.rotate(-0.05);
      M.record(330, 900, 430, 600, seg(lt, 0.2, 1.2)); ctx.restore();
      ctx.save(); ctx.translate(lerp(600, 0, k) - grind, 0); ctx.rotate(0.05);
      M.record(750, 940, 430, 600, seg(lt, 0.3, 1.3), { col: P.satinDk }); ctx.restore();
      M.chips(540, 920, lt - 0.45, 16, 2);
      M.crack(500, 640, 80, 600, seg(lt, 0.5, 1.2), 9);
      M.tag('DISPUTED', 330, 420, 52, { s: M.pop(lt, tDis - s12 - 0.05), rot: -0.05 });
      M.tag('DISPUTED', 750, 1340, 52, { s: M.pop(lt, tDis - s12 + 0.25), rot: 0.05 });
      cornerBundle(lt, 160, 1350, 0.32);
      M.vignette(0.55);
    } });
  cue(s12, 'slide', { gain: 0.45, pan: -0.4 }); cue(s12 + 0.1, 'slide', { gain: 0.4, pan: 0.4 }); cue(s12 + 0.5, 'thud', { gain: 0.45 }); cue(tDis + 0.3, 'tock', { gain: 0.3 });

  const s13 = tRec - 0.2;
  add({ id: 'b13_record', at: s13, cam: [540, 860], zoom: 0.1, note: 'the two slabs slide aside and a third old record slides up between them and glows brass; ALIVE IN 1739? tag hammers in',
    draw(lt, d) {
      M.panel(lt, { tone: 'rose' });
      const apart = eio(seg(lt, 0, 0.5));
      ctx.save(); ctx.translate(-260 * apart, 60); ctx.rotate(-0.08); ctx.globalAlpha = 1 - 0.5 * apart; M.record(330, 900, 430, 600, 1); ctx.restore();
      ctx.save(); ctx.translate(260 * apart, 60); ctx.rotate(0.08); ctx.globalAlpha = 1 - 0.5 * apart; M.record(750, 940, 430, 600, 1, { col: P.satinDk }); ctx.restore();
      ctx.globalAlpha = 1;
      const up = eob(seg(lt, 0.2, 0.7)), gl = seg(lt, 0.6, 1.2);
      M.glow(540, 880, 480, P.brassHi, 0.45 * gl * (0.85 + 0.15 * Math.sin(lt * 6)));
      ctx.save(); ctx.translate(0, 900 * (1 - up)); M.record(540, 880, 460, 640, seg(lt, 0.4, 1.4), { col: P.bone }); ctx.restore();
      M.sheen(seg(lt, 0.7, d) * 1.2 - 0.1, 0.15);
      M.tag('ALIVE IN 1739?', 540, 300, 64, { s: M.pop(lt, tAlive - s13 - 0.05), col: P.brassHi });
      M.vignette(0.55);
    } });
  cue(s13, 'whoosh', { gain: 0.35 }); cue(s13 + 0.3, 'slide', { gain: 0.35 }); cue(s13 + 0.65, 'swell', { gain: 0.35, dur: 0.8 }); cue(tAlive, 'bell', { gain: 0.45 });

  const s14 = tAlive + 0.55;
  add({ id: 'b14_maybe', at: s14, cam: [540, 1000], zoom: 0.1, note: 'the fallen bone queen pieces slide half-way back up as a translucent ghost: a maybe; ALIVE IN 1739? tag stays; bundle closed in the corner',
    draw(lt, d) {
      M.panel(lt, { tone: 'dark' });
      floor(1400, 1);
      const back = eio(seg(lt, 0, 1.0)), fall = lerp(0.55, 0.26, back) + 0.03 * Math.sin(lt * 3) * back;
      M.glow(540, 1100, 380, P.bone, 0.12 + 0.06 * Math.sin(lt * 2.5));
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1680, 1745); ctx.clip(); queen(540, 1390, 1.7, { fall, a: 0.5 }); ctx.restore();
      M.record(860, 560, 240, 320, 1, { col: P.bone });
      M.glow(860, 560, 220, P.brassHi, 0.2 + 0.1 * Math.sin(lt * 4));
      M.tag('ALIVE IN 1739?', 440, 330, 58, { s: 1 + 0.03 * Math.sin(lt * 3), col: P.brassHi });
      cornerBundle(lt, 190, 1335, 0.36);
      M.vignette(0.6);
    } });
  cue(s14, 'inhale', { gain: 0.4 }); cue(s14 + 0.2, 'slide', { gain: 0.3 }); cue(s14 + 1.1, 'tock', { gain: 0.3 });
}
