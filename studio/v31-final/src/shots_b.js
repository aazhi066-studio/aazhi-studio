// Worker B: script lines 4-6 (L(4) .. L(7)). "String Art: Nails & Thread on a Laterite Board".
// Line 4: SEPT 1799 wound in; indigo cannons nailed in a row; MAJOR BANNERMAN (indigo); guns fire (slam+rumble) twice;
//         the white thread FORT breaches, threads snap; night: a white figure runs out through the gap, ESCAPED.
// Line 5: Pudukottai jungle winds in, lone white figure; OCHRE men close in, CAUGHT, jute rope binds; TONDAIMAN'S MEN lead him
//         on the rope; indigo British figures above work the ochre men like puppets on indigo strings = BRITISH PRESSURE.
// Line 6: POPULAR MEMORY (white crowd points along threads) -> grey faceless ETTAPPAN? with "?"; RECORDS SAY (khaki):
//         threads from grey figure and ochre men both run to the bound chief, the red blame thread wavers; STILL ARGUED.
import * as S from './strings.js';
import { L, Wd } from './core/timing.js';
import { ctx, lerp, seg, eo, eio } from './core/lib.js';

const P = S.PAL;
// figure anchor helpers (match strings.js figure geometry: feet at (x,y), height 330*s)
const headY = (y, s) => y - 330 * s - 10 * s;
const wristY = (y, s) => y - 330 * s * 0.42;

export function buildB(add, cue) {
  const t4 = L(4), tNinety = Wd('ninety', 4), tMajor = Wd('major', 4), tGuns = Wd('guns', 4), tPound = Wd('pounded', 4);
  const tFort = Wd('fort', 4), tHe = Wd('he', 4), tSlip = Wd('slipped', 4);
  const t5 = L(5), tCaught = Wd('caught', 5), tPudu = Wd('pudukottai', 5), tBy = Wd('by', 5), tTond = Wd('tondaiman', 5), tMen = Wd('men', 5);
  const tUnder = Wd('under', 5), tPress = Wd('pressure', 5);
  const t6 = L(6), tMem = Wd('memory', 6), tRival = Wd('rival', 6), tEtt = Wd('ettappan', 6), tWho = Wd('who', 6), tReally = Wd('really', 6);
  const tStill = Wd('still', 6), tArg = Wd('argued', 6);

  // ---------------- line 4 ----------------
  // b1: SEPT 1799 winds in on a thread grid, a rope runs across the top
  const s1 = t4;
  add({ id: 'b1_sept1799', at: s1, cam: [540, 760], zoom: 0.08, note: 'SEPT 1799 title; calendar of nails hammered in a grid, red thread winds through them; jute rope runs across the top',
    draw(lt) {
      S.board(lt);
      S.rope(-40, 250 + Math.sin(lt * 2) * 6, 1120, 230, { lt, slack: 40, sway: 4, w: 14, p: eo(seg(lt, 0, 0.6)) });
      // a 7x4 nail grid (a month), the red thread winds across 30 days
      const grid = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) grid.push([210 + c * 110, 900 + r * 100 + (r % 2 ? 0 : 0)]);
      S.nails(grid, seg(lt, 0, 0.8), 1);
      const path = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) path.push(grid[r * 7 + (r % 2 ? 6 - c : c)]);
      S.thread(path, seg(lt, 0.2, 1.3), { col: P.red, w: 3, nails: false, glow: 0.4 });
      S.title('SEPT 1799', 540, 600, { size: 150, p: seg(lt, 0.05, 0.6) });
      S.fort(540, 1440, 0.42, { lt, p: seg(lt, 0.3, 1.2) });
    } });
  cue(s1, 'slide', { gain: 0.4 }); cue(s1 + 0.1, 'tock', { gain: 0.3 }); cue(s1 + 0.4, 'tock', { gain: 0.3, pan: 0.3 }); cue(s1 + 0.7, 'slide', { gain: 0.25 });

  // b2: MAJOR BANNERMAN, tall indigo figure winds in while his cannons are nailed in a row; arm raised to order fire
  const s2 = tNinety;
  add({ id: 'b2_bannerman_guns', at: s2, cam: [540, 1000], zoom: 0.1, note: 'MAJOR BANNERMAN: tall indigo redcoat winds in from nails and raises his arm; three indigo cannons wind in along the ridge below, aiming right; tag nailed on "Major"',
    draw(lt) {
      const tm = tMajor - s2;
      S.board(lt, { tone: 'dark' });
      S.glow(400, 900, 480, P.indigo, 0.22);
      S.figure(380, 1200, 1.2, { kind: 'redcoat', p: seg(lt, 0, 0.7), arm: eo(seg(lt, tm + 0.2, tm + 0.6)) });
      S.thread([[-40, 1420], [300, 1395], [700, 1410], [1120, 1380]], seg(lt, 0, 0.4), { col: P.juteDk, w: 4 });
      for (let i = 0; i < 3; i++) S.cannon(200 + i * 330, 1395 - i * 10, 0.9 - i * 0.1, { p: seg(lt, 0.2 + i * 0.2, 0.75 + i * 0.2), lt });
      S.fort(850, 760, 0.32, { lt, p: seg(lt, 0.3, 0.9) });
      S.tag('SEPT 1799', 900, 330, { s: 0.55, p: 1, rot: 0.05 });
      S.tag('MAJOR BANNERMAN', 520, 200, { s: 0.85, p: S.pop(lt, tm), col: P.paper });
    } });
  cue(s2, 'whoosh', { gain: 0.3 }); cue(s2 + 0.25, 'tock', { gain: 0.35, pan: -0.4 }); cue(s2 + 0.45, 'tock', { gain: 0.35 }); cue(s2 + 0.65, 'tock', { gain: 0.35, pan: 0.4 });
  cue(tMajor, 'pop', { gain: 0.45 }); cue(tMajor + 0.25, 'zip', { gain: 0.25 });

  // b4: the guns fire, recoil twice ("guns", "pounded")
  const s4 = tGuns - 0.08;
  add({ id: 'b4_guns_fire', at: s4, cam: [540, 1100], zoom: 0.05, note: 'cannons fire right in sequence, muzzle flashes, recoil, red thread trajectories fly to the fort; board shakes',
    draw(lt) {
      const f1 = tGuns - s4, f2 = tPound - s4;
      ctx.save(); S.shake(S.shk(lt, f1, 16, 0.4)); S.shake(S.shk(lt, f2, 20, 0.5));
      S.board(lt, { tone: 'dark' });
      S.fort(800, 900, 0.5, { lt, breach: lt > tPound - s4 + 0.3 ? 0.4 : 0 });
      const fires = [f1, f1 + 0.08, f2, f2 + 0.1];
      // each cannon shows its latest fire
      const lastFire = (a, b) => (lt >= b ? lt - b : lt >= a ? lt - a : -1);
      S.cannon(260, 1360, 1, { lt, fire: lastFire(fires[0], fires[2]) });
      S.cannon(560, 1300, 0.85, { lt, fire: lastFire(fires[1], fires[3]) });
      // shot trajectories: red threads arc to the fort
      for (const [ft, sx, sy] of [[fires[0], 450, 1255], [fires[1], 722, 1211], [fires[2], 450, 1255], [fires[3], 722, 1211]]) {
        const k = seg(lt, ft, ft + 0.3); if (k <= 0 || lt > ft + 0.7) continue;
        const arc = Array.from({ length: 12 }, (_, j) => { const u = j / 11; return [lerp(sx, 820, u), lerp(sy, 800, u) - Math.sin(u * Math.PI) * 260]; });
        S.thread(arc, k, { col: P.redHi, w: 4, glow: 0.8, nails: false });
        if (k >= 1) S.glow(820, 800, 160, P.redHi, 1 - seg(lt, ft + 0.3, ft + 0.7));
      }
      ctx.restore();
      S.flash(0.45 * (1 - seg(lt, f1, f1 + 0.15)) * (lt >= f1 ? 1 : 0)); S.flash(0.5 * (1 - seg(lt, f2, f2 + 0.18)) * (lt >= f2 ? 1 : 0));
    } });
  cue(tGuns, 'slam', { gain: 0.8 }); cue(tGuns + 0.02, 'rumble', { gain: 0.6, dur: 1.2 }); cue(tPound, 'slam', { gain: 0.85, pan: 0.2 }); cue(tPound + 0.05, 'rumble', { gain: 0.6, dur: 1.4 });

  // b5: the FORT breaches, its threads snap
  const s5 = tFort - 0.06;
  add({ id: 'b5_fort_breach', at: s5, cam: [600, 1000], zoom: 0.09, note: 'white thread FORT close: a hit, the right wall breaches, threads snap and whip; red flash; FORT tag swings',
    draw(lt) {
      ctx.save(); S.shake(S.shk(lt, 0.05, 18, 0.5));
      S.board(lt);
      S.fort(540, 1250, 1.15, { lt, breach: eo(seg(lt, 0.08, 0.45)) });
      // extra snapped threads flying from the breach
      for (let i = 0; i < 4; i++) {
        const y = 1250 - 80 - i * 50, pts = [[540 + 100, y], [540 + 200, y - 10], [540 + 300, y + 4]];
        if (lt > 0.08 + i * 0.05) S.snap(pts, 1, lt - 0.08 - i * 0.05, { col: i % 2 ? P.red : P.white, w: 3 });
      }
      S.tag('FORT', 300, 420, { s: 0.9, p: S.pop(lt, 0.15), rot: Math.sin(lt * 9) * 0.05 * (1 - seg(lt, 0.2, 0.6)) - 0.04 });
      S.rope(-30, 1430, 1110, 1415, { lt, w: 14, slack: 30, sway: 6 });
      ctx.restore();
      S.flash(0.55 * (1 - seg(lt, 0.05, 0.25)) * (lt > 0.05 ? 1 : 0));
    } });
  cue(s5 + 0.05, 'thud', { gain: 0.7 }); cue(s5 + 0.1, 'zip', { gain: 0.5 }); cue(s5 + 0.2, 'zip', { gain: 0.4, pan: 0.4 }); cue(s5 + 0.15, 'pop', { gain: 0.3 });

  // b6: night, a white figure slips out through the gap and runs; ESCAPED
  const s6 = tSlip + 0.1;
  add({ id: 'b6_escape_night', at: s6, cam: [700, 1050], zoom: 0.08, note: 'night board: breached fort in the back, a small white figure runs out of the gap to the right along a thread path; ESCAPED tag',
    draw(lt, d) {
      S.board(lt, { tone: 'night' });
      S.glow(860, 330, 200, '#C8D6F0', 0.35); S.thread(S.circPts(860, 330, 60, 20), 1, { col: '#DDE6F5', w: 2, closed: true, nails: false });
      S.fort(430, 1150, 0.95, { lt, breach: 1 });
      const k = eio(seg(lt, 0.0, d)), x = lerp(620, 1000, k);
      // the running path thread, wound ahead of him
      S.thread([[600, 1150], [760, 1180], [900, 1210], [1060, 1230]], seg(lt, 0, 0.6), { col: '#8E8A84', w: 2, nails: true });
      S.figure(x, 1150 + k * 70, 0.62, { kind: 'chief', walk: lt * 1.6, dir: 1 });
      // indigo soldiers too late, at the fort's left
      S.crowd(120, 360, 1250, 4, lt, { kind: 'redcoat', s: 0.36, a: 0.6 });
      S.tag('ESCAPED', 700, 560, { s: 0.95, p: S.pop(lt, 0.15), rot: -0.05 });
      S.rope(-30, 1420, 1110, 1440, { lt, w: 13, slack: 20, sway: 5 });
      S.sweep(seg(lt, d - 0.3, d), P.red);
    } });
  cue(tSlip, 'whoosh', { gain: 0.45 }); cue(s6 + 0.15, 'pop', { gain: 0.4 }); cue(L(5) - 0.3, 'whoosh', { gain: 0.35 });

  // ---------------- line 5 ----------------
  // b7: weeks later, the jungle winds in; lone white figure walking
  const s7 = t5;
  add({ id: 'b7_jungle_wind', at: s7, cam: [540, 1150], zoom: 0.08, note: 'WEEKS LATER: thread palms wind in across the bottom; a lone small white figure walks left; ochre spear tips rise from the bushes',
    draw(lt, d) {
      S.board(lt, { tone: 'dark' });
      S.jungle(lt, eo(seg(lt, 0, 0.7)), { y: 1330, n: 9 });
      S.figure(lerp(760, 560, lt / d), 1360, 0.55, { kind: 'chief', walk: lt, dir: -1 });
      for (let i = 0; i < 5; i++) { const x = 120 + i * 210, k = seg(lt, 0.5 + i * 0.12, 0.9 + i * 0.12); if (k > 0) S.thread([[x, 1420], [x, 1420 - 230 * eo(k)]], 1, { col: P.ochre, w: 3, nails: false, glow: 0.5 }); }
      S.title('WEEKS LATER', 540, 330, { size: 96, p: seg(lt, 0.05, 0.6) });
    } });
  cue(s7, 'slide', { gain: 0.4 }); cue(s7 + 0.6, 'heartbeat', { gain: 0.4 });

  // b8: CAUGHT: ochre men close in, the jute rope binds him
  const s8 = tCaught;
  add({ id: 'b8_caught', at: s8, cam: [540, 1100], zoom: 0.07, note: 'ochre Pudukottai spearmen close in from both sides on the white chief; jute rope coils round his wrists (bound); CAUGHT stamp; PUDUKOTTAI tag',
    draw(lt) {
      ctx.save(); S.shake(S.shk(lt, 0.08, 12, 0.35));
      S.board(lt);
      S.jungle(lt, 1, { y: 1360, n: 8 });
      const c = eo(seg(lt, 0, 0.5));
      S.figure(540, 1380, 0.95, { kind: 'chief', bound: lt > 0.55 });
      [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([side, r]) => {
        const x = 540 + side * lerp(520, 210 + r * 150, c);
        S.figure(x, 1390 + r * 20, 0.8 - r * 0.1, { kind: 'pudu', dir: -side, arm: 0.35 + 0.1 * Math.sin(lt * 4 + r), walk: c < 1 ? lt : null });
      });
      // the rope winds around his wrists then runs to the right captor's hand
      const wy = wristY(1380, 0.95);
      for (let i = 0; i < 3; i++) S.rope(480, wy - 20 + i * 18, 600, wy - 10 + i * 18, { lt, w: 11, p: seg(lt, 0.35 + i * 0.08, 0.55 + i * 0.08) });
      S.rope(600, wy + 10, 820, wy - 40, { lt, w: 11, slack: 24, p: seg(lt, 0.6, 0.9) });
      ctx.restore();
      S.stamp('CAUGHT', 540, 420, { p: seg(lt, 0.05, 0.25), s: 1.1 });
      S.tag('PUDUKOTTAI', 540, 640, { s: 0.75, p: S.pop(lt, tPudu - s8), col: P.paper });
      S.flash(0.35 * (1 - seg(lt, 0.05, 0.2)) * (lt > 0.05 ? 1 : 0));
    } });
  cue(s8 + 0.05, 'slam', { gain: 0.7 }); cue(s8 + 0.4, 'zip', { gain: 0.4 }); cue(s8 + 0.65, 'zip', { gain: 0.35, pan: 0.3 }); cue(tPudu, 'pop', { gain: 0.4 });

  // b9: TONDAIMAN'S MEN lead him away on the rope
  const s9 = tBy;
  add({ id: 'b9_tondaiman_men', at: s9, cam: [540, 1150], zoom: 0.09, note: "TONDAIMAN'S MEN: a file of ochre spearmen walks right, the taut jute rope runs from the lead man back to the bound white chief; plucks on each step",
    draw(lt, d) {
      S.board(lt);
      S.jungle(lt, 1, { y: 1440, n: 7 });
      const off = lt * 70, sc = 1.0, fy = 1420;
      const xs = [330, 560, 790].map((x) => x + off), cx = 90 + off;
      const wy = wristY(fy, sc);
      S.figure(cx, fy, sc, { kind: 'chief', bound: true, walk: lt, dir: 1 });
      xs.forEach((x, i) => S.figure(x, fy + i * 6, 0.95, { kind: 'pudu', dir: 1, walk: lt + i * 0.3 }));
      S.rope(cx + 50, wy, xs[0] - 40, wristY(fy, 0.95) + 10, { lt, w: 12, slack: 14 + Math.sin(lt * 7) * 8 });
      S.tag("TONDAIMAN'S MEN", 540, 560, { s: 0.8, p: S.pop(lt, tTond - s9), col: P.ochre });
    } });
  cue(s9, 'whoosh', { gain: 0.3 }); cue(tTond, 'pop', { gain: 0.45 }); cue(tMen, 'tock', { gain: 0.3 });

  // b10: BRITISH PRESSURE: indigo figures above work the ochre men like puppets
  const s10 = tUnder;
  add({ id: 'b10_puppet_strings', at: s10, cam: [540, 820], zoom: 0.1, note: 'BRITISH PRESSURE: large indigo British figures loom above; indigo threads run down from their hands to the ochre men\'s heads and arms, which jerk like puppets; plucks on "pressure"',
    draw(lt) {
      S.board(lt, { tone: 'dark' });
      S.glow(540, 420, 600, P.indigo, 0.2);
      const pp = tPress - s10;
      // British puppeteers high up
      const brit = [[250, 760, 1.0], [830, 740, 1.05]];
      const arms = brit.map(([, , ], i) => 0.55 + 0.15 * Math.sin(lt * 3 + i));
      brit.forEach(([x, y, s], i) => S.figure(x, y, s, { kind: 'redcoat', arm: arms[i], dir: i ? -1 : 1, p: seg(lt, 0, 0.4) }));
      // ochre men below, jerked up and down by the strings
      const men = [[180, 1400], [420, 1420], [660, 1420], [900, 1400]];
      men.forEach(([x, y], i) => {
        const jerk = Math.max(0, Math.sin(lt * 5 + i * 1.3)) * 22 + S.pluck(lt, pp, 10);
        const fy = y - jerk;
        S.figure(x, fy, 0.72, { kind: 'pudu', arm: 0.3 + jerk / 60, dir: i < 2 ? 1 : -1 });
        const bi = i < 2 ? 0 : 1, b = brit[bi], bs = b[2], bd = bi ? -1 : 1, ang = lerp(1.35, -1.1, arms[bi]);
        const hx = b[0] + (42 * bs * 0.9 + Math.cos(ang) * 130 * bs) * bd, hy = b[1] - 330 * bs + 80 * bs + Math.sin(ang) * 130 * bs;
        const vib = S.pluck(lt, pp + i * 0.05, 16) + S.pluck(lt, 0.2 + i * 0.1, 8);
        S.thread([[hx, hy], [x, headY(fy, 0.72)]], seg(lt, 0.15 + i * 0.08, 0.5 + i * 0.08), { col: P.indigoHi, w: 2.5, vib, lt, glow: 0.5 });
        S.thread([[hx, hy], [x + (i < 2 ? 1 : -1) * 70, wristY(fy, 0.72) - 20]], seg(lt, 0.25 + i * 0.08, 0.6 + i * 0.08), { col: P.indigo, w: 2, vib: vib * 0.6, lt, nails: false });
      });
      S.rope(-30, 1460, 1110, 1450, { lt, w: 13, slack: 18, sway: 4 });
      S.tag('BRITISH PRESSURE', 540, 210, { s: 0.85, p: S.pop(lt, pp - 0.1), col: P.paper, ink: P.ink });
    } });
  cue(s10, 'slide', { gain: 0.35 }); cue(s10 + 0.3, 'zip', { gain: 0.3 }); cue(tPress, 'zip', { gain: 0.45 }); cue(tPress, 'heartbeat', { gain: 0.5 }); cue(tPress + 0.05, 'pop', { gain: 0.35 });

  // ---------------- line 6 ----------------
  // b11: POPULAR MEMORY: a white crowd points along threads off-frame
  const s11 = t6;
  add({ id: 'b11_popular_memory', at: s11, cam: [540, 1000], zoom: 0.08, note: 'POPULAR MEMORY: a crowd of small white villagers, arms raised, white threads fan out from their hands and converge to one nail at the upper left',
    draw(lt) {
      S.board(lt);
      S.crowd(120, 960, 1400, 10, lt, { kind: 'villager', s: 0.55, p: seg(lt, 0, 0.6) });
      const target = [170 + Math.sin(lt * 2) * 10, 520];
      for (let i = 0; i < 7; i++) {
        const x = 200 + i * 120, y = 1180 - (i % 2) * 30;
        S.thread([[x, y], target], seg(lt, 0.3 + i * 0.05, 0.8 + i * 0.05), { col: P.white, w: 2, vib: S.pluck(lt, 1.0 + i * 0.04, 8), lt, nails: false });
      }
      S.nail(target[0], target[1], 2.4); S.glow(target[0], target[1], 80, P.grey, 0.5);
      S.qmark(target[0] + 20, target[1] - 40, 0.8, seg(lt, 0.8, 1.3), P.grey);
      S.tag('POPULAR MEMORY', 600, 330, { s: 0.85, p: S.pop(lt, 0.15) });
    } });
  cue(s11, 'whoosh', { gain: 0.35 }); cue(s11 + 0.15, 'pop', { gain: 0.4 }); cue(s11 + 0.4, 'slide', { gain: 0.3 }); cue(tMem + 0.6, 'zip', { gain: 0.25 });

  // b12: the grey faceless rival ETTAPPAN? winds in, big "?"
  const s12 = tRival - 0.05;
  add({ id: 'b12_ettappan_q', at: s12, cam: [540, 900], zoom: 0.1, note: 'grey faceless rival figure winds in from nails (no face), a big wound grey "?" beside him; ETTAPPAN? tag; white blame threads converge on him but slack',
    draw(lt) {
      S.board(lt, { tone: 'dark' });
      S.glow(460, 1000, 500, P.grey, 0.12);
      S.figure(420, 1400, 1.25, { kind: 'rival', p: seg(lt, 0, 0.9) });
      S.qmark(820, 760, 1.6, seg(lt, 0.5, 1.2), P.grey);
      for (let i = 0; i < 5; i++) S.thread([[1100, 1000 + i * 90], [480, 1000 + i * 40]], seg(lt, 0.2, 0.7), { col: P.white, w: 1.6, sag: 30 + Math.sin(lt * 2 + i) * 10, lt, nails: false });
      S.tag('ETTAPPAN?', 540, 230, { s: 0.95, p: S.pop(lt, tEtt - s12), col: P.paper });
    } });
  cue(s12, 'slide', { gain: 0.4 }); cue(tEtt, 'pop', { gain: 0.45 }); cue(tEtt + 0.1, 'heartbeat', { gain: 0.45 });

  // b13: RECORDS SAY: two thread routes to the bound chief, the red blame thread wavers
  const s13 = tWho;
  const blame = (lt) => { const v = Math.sin(lt * 2.6); return 0.5 + 0.5 * Math.sign(v) * Math.pow(Math.abs(v), 0.35); };
  const twoRoutes = (lt, p) => {
    const chief = [540, 1400];
    // grey rival left, ochre men right, indigo above the ochre men (pressure)
    S.figure(190, 1100, 0.8, { kind: 'rival', p });
    S.figure(820, 1110, 0.72, { kind: 'pudu', dir: -1, p }); S.figure(960, 1120, 0.62, { kind: 'pudu', dir: -1, p });
    S.figure(890, 660, 0.55, { kind: 'redcoat', a: 0.55, p, dir: -1 });
    S.thread([[880, 500], [840, headY(1110, 0.72)]], p, { col: P.indigo, w: 1.6, nails: false, vib: 3, lt });
    S.figure(chief[0], chief[1], 0.85, { kind: 'chief', bound: true });
    const wy = wristY(chief[1], 0.85);
    S.thread([[250, 900], [350, 1080], [470, wy]], p, { col: P.grey, w: 3, vib: S.pluck(lt, 0.4, 8), lt });
    S.thread([[800, 940], [700, 1080], [610, wy]], p, { col: P.ochre, w: 3, vib: S.pluck(lt, 0.6, 8), lt });
    S.rope(470, wy, 610, wy, { lt, w: 11, slack: 14 });
    // the red blame thread: from a nail above, its end wavers between the two
    const b = blame(lt), ex = lerp(215, 815, b), ey = lerp(900, 930, b);
    S.thread([[540, 600], [lerp(540, ex, 0.5), 720 + Math.sin(lt * 9) * 8], [ex, ey]], p, { col: P.red, w: 4, glow: 0.6, nails: false });
    S.nail(540, 600, 2.2);
    S.glow(ex, ey, 60, P.redHi, 0.6);
  };
  add({ id: 'b13_records_say', at: s13, cam: [540, 1000], zoom: 0.07, note: 'RECORDS SAY (khaki): grey rival with ? at left, ochre men (indigo string above) at right, both threads run to the bound white chief; a red blame thread swings between them',
    draw(lt) {
      S.board(lt);
      twoRoutes(lt, seg(lt, 0, 0.5));
      S.tag('RECORDS SAY', 540, 300, { s: 0.85, p: S.pop(lt, 0.1), col: P.khaki });
    } });
  cue(s13, 'whoosh', { gain: 0.35 }); cue(s13 + 0.1, 'pop', { gain: 0.4 }); cue(tReally, 'zip', { gain: 0.3 }); cue(s13 + 0.6, 'zip', { gain: 0.3, pan: 0.3 });

  // b14: STILL ARGUED stamp over the web, camera pulls closer, threads pluck
  const s14 = tStill;
  add({ id: 'b14_still_argued', at: s14, cam: [540, 900], zoom: 0.12, note: 'same two-route web, both threads plucked hard; red STILL ARGUED stamp slams; blame thread keeps swinging; slow push',
    draw(lt, d) {
      const ta = tArg - s14;
      ctx.save(); S.shake(S.shk(lt, ta + 0.05, 12, 0.4));
      S.board(lt);
      twoRoutes(lt + 2, 1);
      ctx.restore();
      S.stamp('STILL ARGUED', 540, 330, { p: seg(lt, ta, ta + 0.2), s: 0.9 });
      S.flash(0.25 * (1 - seg(lt, ta + 0.05, ta + 0.2)) * (lt > ta + 0.05 ? 1 : 0));
      S.sweep(seg(lt, d - 0.3, d), P.red);
    } });
  cue(s14, 'zip', { gain: 0.3 }); cue(tArg + 0.05, 'slam', { gain: 0.7 }); cue(L(7) - 0.3, 'whoosh', { gain: 0.35 });
}

