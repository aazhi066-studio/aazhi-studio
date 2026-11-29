// v31 worker A: script lines 0-3 (t = 0 .. L(4)). "String Art: Nails & Thread on a Laterite Board".
// Hook: the jute rope whips taut across the frame (red flash, slam) over the bound white chief (BETRAYED?); a white thread snaps at his
// roped wrists; open loop: grey "?" figure + indigo redcoats under a dangling rope end. Line 1: chief winds in (KATTABOMMAN), CHIEF tag,
// thread map pin in the far south (PANCHALANKURICHI), dry land (wound sun, cracked-earth threads). Line 2: REFUSED stamp, indigo Company
// files in, TRIBUTE coins with the pulling thread snapped. Line 3: 1798, table meeting (COLLECTOR JACKSON), RAMANATHAPURAM pin + route,
// the meeting erupts (threads snap, red flash on "fight"), a red thread snaps and an indigo shako falls (CLARKE KILLED).
import * as S from './strings.js';
import { L, Wd } from './core/timing.js';
import { ctx, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { rgba } from './art.js';

const P = S.PAL;

// ---------- local helpers ----------
// the kit's figure head does not scale with s (gap at big s): draw at s=1 and scale the canvas instead
const KCOL = { chief: P.white, soldier: P.white, villager: P.white, redcoat: P.indigo, pudu: P.ochre, rival: P.grey };
function fig(x, y, k, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const p = o.p ?? 1; if (p > 0.3) { ctx.save(); ctx.globalAlpha *= (o.a ?? 1) * clamp((p - 0.3) * 4); S.thread([[0, -292], [0, -266]], 1, { col: rgba(KCOL[o.kind || 'soldier'], 0.75), w: 11, nails: false }); ctx.restore(); }
  S.figure(0, 0, 1, o); ctx.restore();
}
// a thread that is intact until ts, then snaps (S.snap) at index k
function snapAt(pts, k, lt, ts, o = {}) {
  if (lt < ts) S.thread(pts, 1, { col: o.col || P.red, w: o.w || 3, vib: o.vib || 0, lt });
  else S.snap(pts, k, lt - ts, o);
}
// a coiled jute rope lying in a corner (subtle motif), tail swaying
function coil(x, y, s, lt, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 4; i++) {
    const rx = (78 - i * 12) * s, ry = (30 - i * 4) * s, yy = y - i * 13 * s;
    ctx.lineWidth = 16 * s; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(x + 4, yy + 6, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = P.juteDk; ctx.beginPath(); ctx.ellipse(x, yy, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 10 * s; ctx.strokeStyle = P.jute; ctx.beginPath(); ctx.ellipse(x, yy, rx, ry, 0, Math.PI * 0.05, Math.PI * 1.1); ctx.stroke();
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= a;
  S.rope(x + 70 * s, y + 4 * s, x + 230 * s, y + 40 * s, { lt, sway: 8 * s, slack: 14 * s, w: 14 * s });
  ctx.restore();
}
// indigo British shako hat (thread fill + outline), centred at (x,y), rotation r
function shako(x, y, s, r, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
  const body = [[-46, -60], [46, -60], [54, 40], [-54, 40]];
  S.fill(body, 1, { col: P.indigo, a: 0.9, step: 5 }); S.thread(body, 1, { col: P.indigoHi, w: 4, closed: true, nails: false });
  S.thread([[-80, 46], [80, 46]], 1, { col: P.indigoHi, w: 7, nails: false });
  S.thread([[-50, -20], [50, -20]], 1, { col: P.white, w: 3, nails: false });
  S.thread([[0, -60], [0, -100]], 1, { col: P.red, w: 6, nails: false }); S.glow(0, -104, 18, P.redHi, 0.6);
  ctx.restore();
}
// cracked dry earth: branching thread cracks wound in from seeds
function cracks(x0, y0, x1, y1, p, lt, n = 9, col = P.jute) {
  for (let i = 0; i < n; i++) {
    let x = lerp(x0, x1, rnd(i * 3.3)), y = lerp(y0, y1, rnd(i * 5.1)); const pts = [[x, y]]; let a = rnd(i * 7.7) * TAU;
    for (let k = 0; k < 6; k++) { a += (rnd(i * 13 + k) - 0.5) * 1.6; x += Math.cos(a) * 85; y += Math.sin(a) * 50; pts.push([x, y]); }
    S.thread(pts, clamp(p * 1.6 - rnd(i) * 0.6), { col, w: 2.5, vib: 0.6 * Math.sin(lt * 3 + i), lt, nails: true });
  }
}
// wound sun: string-art disc + rotating hatch rays
function sun(x, y, r, p, lt) {
  S.glow(x, y, r * 2.6, P.ochre, 0.35 * p);
  const disc = S.circPts(x, y, r, 40);
  S.fill(disc, p, { col: P.ochre, a: 0.85, step: 11, density: 1.4 }); S.thread(disc, p, { col: P.nailHi, w: 3, closed: true, nails: false });
  const inner = S.circPts(x, y, r * 1.15, 24, lt * 0.15), outer = S.circPts(x, y, r * 1.9, 24, lt * 0.15 + 0.4);
  ctx.save(); ctx.strokeStyle = rgba(P.redHi, 0.7 * p); ctx.lineWidth = 2.4; ctx.beginPath();
  for (let i = 0; i < 24 * clamp(p * 1.3); i++) { ctx.moveTo(inner[i][0], inner[i][1]); ctx.lineTo(outer[i][0], outer[i][1]); } ctx.stroke(); ctx.restore();
  S.nails(outer, p, 0.7);
}
// heat shimmer threads
function shimmer(y0, lt, a = 0.25) {
  ctx.save(); ctx.strokeStyle = rgba(P.paper, a); ctx.lineWidth = 1.6;
  for (let j = 0; j < 4; j++) { ctx.beginPath(); for (let x = 40; x <= 1040; x += 20) { const y = y0 + j * 26 + Math.sin(x * 0.02 + lt * 4 + j) * 6; x === 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.restore();
}
// red snap thread burst: several red threads across the frame, each snapping at a staggered time
function burst(lt, t0, n, seed = 0) {
  for (let i = 0; i < n; i++) {
    const ya = 200 + rnd(i * 4 + seed) * 1150, yb = 200 + rnd(i * 9 + seed) * 1150, ts = t0 + i * 0.07;
    const pts = [[-20, ya], [270, lerp(ya, yb, 0.25)], [540, lerp(ya, yb, 0.5)], [810, lerp(ya, yb, 0.75)], [1100, yb]];
    if (lt > ts + 1.4) continue;
    ctx.save(); ctx.globalAlpha *= clamp(1 - (lt - ts - 0.6) / 0.8);
    snapAt(pts, 1 + (i % 3) + 1, lt, ts, { col: P.red, w: 3 }); ctx.restore();
  }
}

export function buildA(add, cue) {
  const t0 = 0, tRebel = Wd('rebel', 0), tHang = Wd('hangman', 0), tHand = Wd('handed', 0);
  const tK = Wd('kattabomman', 1), tChief = Wd('chief', 1), tPan = Wd('panchalankurichi', 1), tDry = Wd('dry', 1), tSouth = Wd('south', 1);
  const tRef = Wd('refused', 2), tComp = Wd('company', 2), tTrib = Wd('tribute', 2);
  const tSev = Wd('seventeen', 3), tJack = Wd('jackson', 3), tRam = Wd('ramanathapuram', 3), tFight = Wd('fight', 3), tClarke = Wd('clarke', 3), tKill = Wd('killed', 3);

  // ===== LINE 0: hook =====
  // a01: frame 0 the rope whips taut across the frame over the bound chief, red flash, BETRAYED?
  const a01 = t0;
  add({ id: 'a01_rope_snaps_taut', at: a01, cam: [540, 860], zoom: 0.1, note: 'frame 0: jute rope whips taut, red flash, bound chief, BETRAYED?',
    draw: (lt) => {
      S.board(lt, { tone: 'dark' });
      ctx.save(); S.shake(S.shk(lt, 0, 22, 0.45));
      S.glow(540, 820, 520, P.red, 0.25 + 0.15 * Math.sin(lt * 6));
      fig(540, 1380, 1.75, { kind: 'chief', bound: true, p: 1 });
      ctx.restore();
      S.flash(0.7 * (1 - seg(lt, 0, 0.35)));
      ctx.save(); S.shake(S.shk(lt, 0, 22, 0.45));
      // rope whips: deep sag at frame 0, oscillates taut
      const sl = 360 * Math.exp(-lt * 6.5) * Math.cos(lt * 21);
      S.rope(-40, 640, 1120, 860, { lt, slack: sl, w: 30 });
      S.nail(1060, 850, 1.8);
      S.tag('BETRAYED?', 540, 250, { p: S.pop(lt, 0.12), size: 76, rot: -0.04 });
      ctx.restore();
      S.flash(0.12 * Math.max(0, Math.sin(lt * 9)) * (1 - seg(lt, 0.3, 0.9)));
    } });
  cue(a01, 'slam', { gain: 1 }); cue(a01, 'thud', { gain: 0.9 }); cue(a01 + 0.02, 'zip', { gain: 0.7 }); cue(a01 + 0.12, 'pop', { gain: 0.6 });

  // a02: close on the roped wrists, a white thread SNAPS, indigo threads wind in from the right; ILLUSTRATION
  const a02 = tRebel - 0.05;
  add({ id: 'a02_wrists_thread_snap', at: a02, cam: [540, 820], zoom: 0.12, note: 'close on roped wrists, white thread snaps, indigo threads wind in, ILLUSTRATION',
    draw: (lt, d) => {
      S.board(lt, { tone: 'red' });
      ctx.save(); S.shake(S.shk(lt, 0.05, 14, 0.35));
      fig(540, 1230, 2.4, { kind: 'chief', bound: true });
      // rope across the wrists, plucked
      S.rope(-40, 860, 1120, 920, { lt, slack: S.pluck(lt, 0.05, 40, 0.9), w: 26 });
      snapAt([[120, 420], [400, 470], [700, 500], [980, 460]], 2, lt, 0.08, { col: P.white, w: 4 });
      for (let i = 0; i < 4; i++) S.thread([[1100, 300 + i * 90], [lerp(1100, 700, 1), 600 + i * 60]], seg(lt, 0.25 + i * 0.08, 0.6 + i * 0.08), { col: P.indigo, w: 3, glow: 0.4 });
      S.tag('ILLUSTRATION', 300, 1380, { s: 0.6, p: S.pop(lt, 0.15), size: 60, hang: false, col: P.khaki });
      ctx.restore();
      S.flash(0.35 * (1 - seg(lt, 0.08, 0.3)), P.redHi);
      S.sweep(S.cut(lt, d));
    } });
  cue(a02 + 0.08, 'zip', { gain: 0.9 }); cue(a02 + 0.1, 'thud', { gain: 0.6 }); cue(a02 + 0.3, 'slide', { gain: 0.4, pan: 0.5 }); cue(a02 + 0.75, 'whoosh', { gain: 0.6 });

  // a03: open loop: grey "?" figure in shadow, indigo redcoats behind, rope end dangling from the top
  const a03 = tHang - 0.05;
  add({ id: 'a03_who_handed_him', at: a03, cam: [540, 760], zoom: 0.14, note: 'open loop: grey ? figure, indigo redcoats, rope end dangling, big ?',
    draw: (lt) => {
      S.board(lt, { tone: 'night' });
      S.crowd(560, 940, 1300, 6, lt, { s: 0.75, kind: 'redcoat', p: seg(lt, 0, 0.6), a: 0.9 });
      S.glow(330, 1000, 380, P.grey, 0.15);
      fig(330, 1380, 1.25, { kind: 'rival', p: seg(lt, 0.05, 0.6) });
      S.rope(820, 110, 820, 560, { lt, sway: 22, p: eo(seg(lt, 0, 0.5)), w: 20 });
      S.qmark(800, 860, 1.6, seg(lt, 0.2, 0.7), P.red);
      S.flash(0.3 * (1 - seg(lt, 0, 0.25)));
    } });
  cue(a03, 'thud', { gain: 0.7 }); cue(a03 + 0.1, 'heartbeat', { gain: 0.7 }); cue(a03 + 0.25, 'slide', { gain: 0.5 }); cue(L(1) - 0.2, 'whoosh', { gain: 0.6 });

  // ===== LINE 1 =====
  // a04: the white chief winds in nail to nail, KATTABOMMAN title
  const a04 = L(1);
  add({ id: 'a04_chief_wind_in_name', at: a04, cam: [540, 820], zoom: 0.08, note: 'white chief winds in, KATTABOMMAN title',
    draw: (lt) => {
      S.board(lt);
      S.sweep(seg(lt, 0, 0.35));
      const sw = Math.sin(lt * 1.6) * 0.015;
      ctx.save(); ctx.translate(540, 1420); ctx.rotate(sw); ctx.translate(-540, -1420);
      fig(540, 1420, 2.2, { kind: 'chief', p: eo(seg(lt, 0.05, 1.0)) });
      ctx.restore();
      S.title('KATTABOMMAN', 540, 230, { size: 90, p: seg(lt, tK - a04 - 0.1, tK - a04 + 0.5), glow: 0.5 });
      S.tag('ILLUSTRATION', 860, 1390, { s: 0.5, size: 60, hang: false, col: P.khaki, p: S.pop(lt, 0.2) });
    } });
  cue(a04, 'whoosh', { gain: 0.5 }); cue(a04 + 0.05, 'slide', { gain: 0.7 }); [0.2, 0.45, 0.7].forEach((o) => cue(a04 + o, 'tock', { gain: 0.5 })); cue(tK - 0.05, 'pop', { gain: 0.8 });

  // a05: close on turban + shoulder, CHIEF tag nailed in, outline plucked
  const a05 = tChief - 0.45;
  add({ id: 'a05_chief_tag', at: a05, cam: [540, 760], zoom: 0.14, note: 'chief inside a hammered nail ring + string-art envelope, CHIEF tag nailed in, pluck',
    draw: (lt) => {
      S.board(lt);
      const ring = S.circPts(540, 860, 430, 28, lt * 0.12);
      S.nails(ring, seg(lt, 0, 0.5), 1.1);
      const A = ring.slice(0, 14), B = ring.slice(14);
      S.hatch(A, B, seg(lt, 0.1, 0.8), { col: P.white, n: 22, a: 0.28, w: 1.3 });
      const k = S.pluck(lt, 0.45, 12, 0.7);
      ctx.save(); ctx.translate(k, 0); fig(540, 1380, 1.75, { kind: 'chief' }); ctx.restore();
      S.tag('CHIEF', 540, 250, { p: S.pop(lt, 0.42), size: 96, rot: 0.04 });
    } });
  cue(a05, 'whoosh', { gain: 0.4 }); cue(tChief - 0.03, 'tock', { gain: 0.9 }); cue(tChief, 'pop', { gain: 0.6 });

  // a06: thread map wound in, push to the far south, PANCHALANKURICHI pin
  const a06 = tPan - 0.15, panX = 545, panY = 1300;
  add({ id: 'a06_map_far_south_pin', at: a06, cam: [540, 1150], zoom: 0.22, note: 'thread map, push south, PANCHALANKURICHI pin',
    draw: (lt) => {
      S.board(lt, { tone: 'dark' });
      S.map(lt, eo(seg(lt, 0, 0.9)), {});
      const k = seg(lt, 0.25, 0.55);
      if (k > 0) {
        S.nail(panX, panY, 2.6 * S.pop(lt, 0.25)); S.glow(panX, panY, 90, P.red, 0.7 * k * (0.8 + 0.2 * Math.sin(lt * 8)));
        S.thread(S.circPts(panX, panY, 34, 16), k, { col: P.red, w: 3, closed: true, nails: false });
      }
      S.tag('PANCHALANKURICHI', 540, 1080, { s: 0.75, size: 60, p: S.pop(lt, 0.35), rot: -0.03 });
      S.thread([[540, 1100], [panX, panY - 30]], seg(lt, 0.4, 0.6), { col: P.white, w: 2, nails: false });
    } });
  cue(a06, 'slide', { gain: 0.6 }); cue(a06 + 0.25, 'tock', { gain: 0.9 }); cue(a06 + 0.36, 'pop', { gain: 0.6 });

  // a07: dry land close: cracked earth threads wind in under a burning sun
  const a07 = tDry - 0.4;
  add({ id: 'a07_dry_cracked_earth', at: a07, cam: [540, 1000], zoom: 0.12, note: 'wound sun, cracked earth threads wind in, heat shimmer',
    draw: (lt) => {
      S.board(lt);
      sun(540, 420, 150, eo(seg(lt, 0, 0.7)), lt);
      S.thread([[-20, 880], [1100, 880]], seg(lt, 0, 0.4), { col: P.jute, w: 3 });
      ctx.save(); ctx.fillStyle = 'rgba(30,10,4,0.35)'; ctx.fillRect(-100, 880, 1300, 700); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-200, 884, 1500, 900); ctx.clip();
      cracks(20, 920, 1060, 1440, seg(lt, 0.1, 0.9), lt, 22, P.ochre); ctx.restore();
      shimmer(820, lt, 0.2);
    } });
  cue(a07, 'whoosh', { gain: 0.4 }); cue(a07 + 0.1, 'slide', { gain: 0.6 }); cue(a07 + 0.3, 'sizzle', { gain: 0.3 });

  // a08: wide: the chief walks the dry far south, sun heavy, rope coiled in the corner
  const a08 = tSouth - 0.04;
  add({ id: 'a08_chief_walks_south', at: a08, cam: [540, 1100], zoom: 0.1, note: 'tiny chief walks cracked land under the sun, rope coil corner',
    draw: (lt) => {
      S.board(lt);
      sun(820, 330, 110, 1, lt);
      ctx.save(); ctx.fillStyle = 'rgba(30,10,4,0.3)'; ctx.fillRect(-100, 1240, 1300, 400); ctx.restore();
      S.thread([[-20, 1240], [1100, 1240]], 1, { col: P.jute, w: 3, nails: false });
      ctx.save(); ctx.beginPath(); ctx.rect(-200, 1244, 1500, 500); ctx.clip(); cracks(40, 1280, 1040, 1440, 1, lt, 12, P.ochre); ctx.restore();
      fig(lerp(260, 520, lt / 1.1), 1260, 1.0, { kind: 'chief', walk: lt });
      shimmer(1180, lt, 0.25);
      coil(150, 1420, 0.9, lt, 0.9);
      S.sweep(seg(lt, 0.85, 1.1));
    } });
  cue(a08, 'whoosh', { gain: 0.4 }); cue(a08 + 0.85, 'whoosh', { gain: 0.7 });

  // ===== LINE 2 =====
  // a09: the chief raises his arm; an indigo demand thread snaps; REFUSED stamp slams
  const a09 = tRef - 0.2;
  add({ id: 'a09_refused_stamp', at: a09, cam: [540, 900], zoom: 0.08, note: 'chief raises arm, indigo thread snaps, REFUSED stamp',
    draw: (lt) => {
      S.board(lt);
      ctx.save(); S.shake(S.shk(lt, 0.22, 16, 0.4));
      fig(330, 1400, 1.6, { kind: 'chief', arm: eo(seg(lt, 0, 0.3)) });
      snapAt([[1100, 640], [800, 700], [470, 790]], 1, lt, 0.2, { col: P.indigo, w: 5 });
      S.stamp('REFUSED', 700, 980, { p: seg(lt, 0.2, 0.42), s: 1.05 });
      ctx.restore();
      S.flash(0.25 * (1 - seg(lt, 0.22, 0.45)));
    } });
  cue(a09 + 0.2, 'zip', { gain: 0.8 }); cue(a09 + 0.22, 'slam', { gain: 0.9 });

  // a10: indigo Company redcoats file in from the right, plucking the line
  const a10 = tComp - 0.65;
  add({ id: 'a10_company_files_in', at: a10, cam: [600, 1000], zoom: 0.1, note: 'indigo Company redcoats march in, khaki tag',
    draw: (lt) => {
      S.board(lt, { tone: 'night' });
      S.thread([[-20, 1360], [1100, 1360]], 1, { col: P.indigo, w: 3, vib: S.pluck(lt, 0.3, 10, 1.0), lt });
      for (let i = 0; i < 4; i++) fig(lerp(1250, 420, eo(seg(lt, 0, 1.0))) + i * 190, 1340 - i * 10, 1.05 - i * 0.12, { kind: 'redcoat', dir: -1, walk: lt + i * 0.3, p: seg(lt, 0, 0.5 + i * 0.1), a: 1 - i * 0.15 });
      S.tag('EAST INDIA COMPANY', 540, 330, { s: 1.0, col: P.khaki, p: S.pop(lt, tComp - a10) });
    } });
  cue(a10, 'drum', { gain: 0.6 }); cue(a10 + 0.4, 'drum', { gain: 0.6 }); cue(tComp, 'pop', { gain: 0.7 });

  // a11: TRIBUTE coins drop into a stack; the indigo thread pulling them snaps red
  const a11 = tTrib - 0.15;
  add({ id: 'a11_tribute_coins_snap', at: a11, cam: [540, 980], zoom: 0.12, note: 'TRIBUTE coins stack, indigo pull thread snaps red, rope coil',
    draw: (lt) => {
      S.board(lt);
      ctx.save(); ctx.translate(430, 1200); ctx.scale(2.2, 2.2); S.coins(0, 0, 8, seg(lt, 0, 0.6), lt); ctx.restore();
      const tug = Math.sin(lt * 12) * 8 * (1 - seg(lt, 0.7, 0.75));
      if (lt < 0.72) S.thread([[560, 1080], [800 + tug, 900], [1100, 760]], 1, { col: P.indigo, w: 5, vib: 3, lt });
      else S.snap([[560, 1080], [800, 900], [1100, 760]], 1, lt - 0.72, { col: P.red, w: 5 });
      S.tag('TRIBUTE', 430, 560, { p: S.pop(lt, 0.15), size: 80 });
      S.stamp('REFUSED', 700, 700, { s: 0.55, p: seg(lt, 0.75, 0.95), rot: 0.1 });
      coil(900, 1420, 0.8, lt, 0.85);
    } });
  [0.05, 0.13, 0.21, 0.29, 0.37].forEach((o, i) => cue(a11 + o, 'plop', { gain: 0.5 - i * 0.04 })); cue(a11 + 0.17, 'pop', { gain: 0.6 }); cue(a11 + 0.72, 'zip', { gain: 0.9 }); cue(a11 + 0.76, 'thud', { gain: 0.6 });

  // ===== LINE 3 =====
  // a12: red sweep, 1798 wound in big with a string-art envelope
  const a12 = tSev - 0.25;
  add({ id: 'a12_1798_title', at: a12, cam: [540, 760], zoom: 0.12, note: 'red sweep, 1798 title, string-art envelope wind',
    draw: (lt) => {
      S.board(lt, { tone: 'dark' });
      const A = [[140, 260], [140, 1300]], B = [[140, 1300], [940, 1300]];
      S.hatch(A, B, seg(lt, 0.1, 1.4), { col: P.red, n: 26, a: 0.6 });
      const C2 = [[940, 1300], [940, 260]], D = [[940, 260], [140, 260]];
      S.hatch(C2, D, seg(lt, 0.3, 1.6), { col: P.white, n: 26, a: 0.35 });
      S.title('1798', 540, 760, { size: 230, p: seg(lt, 0.2, 0.7), glow: 0.6 });
      S.sweep(seg(lt, 0, 0.4));
    } });
  cue(a12, 'whoosh', { gain: 0.8 }); cue(a12 + 0.2, 'slam', { gain: 0.6 }); cue(a12 + 0.3, 'slide', { gain: 0.5 });

  // a13: long meeting table: white chief left, indigo Jackson right; COLLECTOR JACKSON tag; rope coil
  const a13 = Wd('meeting', 3) - 0.1;
  add({ id: 'a13_table_jackson', at: a13, cam: [540, 900], zoom: 0.1, note: 'long table winds in, chief vs indigo Jackson, COLLECTOR JACKSON',
    draw: (lt) => {
      S.board(lt);
      fig(110, 1180, 1.15, { kind: 'chief', p: seg(lt, 0, 0.6) });
      fig(970, 1180, 1.15, { kind: 'redcoat', dir: -1, p: seg(lt, 0.2, 0.8), arm: 0.3 + 0.1 * Math.sin(lt * 3) });
      S.table(540, 1090, 0.8, seg(lt, 0.1, 0.9));
      // tension thread across the table, plucked
      S.thread([[200, 930], [880, 930]], seg(lt, 0.4, 0.8), { col: P.red, w: 2, vib: 2 + S.pluck(lt, tJack - a13, 10), lt, glow: 0.4 });
      S.tag('COLLECTOR JACKSON', 600, 480, { s: 0.8, col: P.khaki, p: S.pop(lt, tJack - a13 - 0.05) });
      coil(110, 1470, 0.6, lt, 0.7);
    } });
  cue(a13, 'slide', { gain: 0.6 }); cue(a13 + 0.3, 'tock', { gain: 0.4 }); cue(tJack - 0.05, 'pop', { gain: 0.7 }); cue(tJack, 'heartbeat', { gain: 0.5 });

  // a14: map: route thread from Panchalankurichi to the coast, RAMANATHAPURAM pin
  const a14 = tRam - 0.2, ramX = 690, ramY = 1100;
  add({ id: 'a14_ramanathapuram_route', at: a14, cam: [620, 1180], zoom: 0.18, note: 'map, red route to the coast, RAMANATHAPURAM pin',
    draw: (lt) => {
      S.board(lt, { tone: 'dark' });
      S.map(lt, 1, { route: [[panX, panY], [600, 1220], [ramX, ramY]], rp: eo(seg(lt, 0.05, 0.6)) });
      S.nail(panX, panY, 2.2); S.glow(panX, panY, 50, P.white, 0.4);
      const k = seg(lt, 0.5, 0.75);
      if (k > 0) { S.nail(ramX, ramY, 2.6 * S.pop(lt, 0.5)); S.glow(ramX, ramY, 90, P.red, 0.7 * k); }
      S.tag('RAMANATHAPURAM', 600, 860, { s: 0.78, size: 60, p: S.pop(lt, 0.55), rot: 0.03 });
      S.thread([[600, 880], [ramX, ramY - 30]], seg(lt, 0.6, 0.8), { col: P.white, w: 2, nails: false });
    } });
  cue(a14, 'zip', { gain: 0.5 }); cue(a14 + 0.5, 'tock', { gain: 0.9 }); cue(a14 + 0.56, 'pop', { gain: 0.6 });

  // a15: the meeting erupts: table threads snap, red flash on "fight", red threads burst
  const a15 = tFight - 0.35;
  add({ id: 'a15_meeting_erupts', at: a15, cam: [540, 1000], zoom: 0.14, note: 'table threads snap, red flash on fight, red thread burst',
    draw: (lt) => {
      const h = tFight - a15;
      S.board(lt, { tone: lt < h ? 'red' : 'dark' });
      ctx.save(); S.shake(S.shk(lt, h, 26, 0.6));
      fig(lerp(150, 230, eo(seg(lt, h, h + 0.3))), 1300, 1.0, { kind: 'chief', arm: eo(seg(lt, h - 0.1, h + 0.2)) });
      fig(lerp(930, 860, eo(seg(lt, h, h + 0.3))), 1300, 1.0, { kind: 'redcoat', dir: -1, arm: 0.8 });
      // the table top threads snap, legs topple
      snapAt([[80, 1080], [320, 1080], [540, 1080], [760, 1080], [1000, 1080]], 2, lt, h, { col: P.white, w: 4 });
      snapAt([[60, 1140], [540, 1140], [1020, 1140]], 1, lt, h + 0.08, { col: P.white, w: 4 });
      const tip = eo(seg(lt, h, h + 0.5));
      [-400, -190, 190, 400].forEach((lx, i) => { const a = (i < 2 ? -1 : 1) * tip * 0.5; const x = 540 + lx, y = 1140;
        S.thread([[x, y], [x + Math.sin(a) * 170, y + Math.cos(a) * 170]], 1, { col: P.white, w: 4 }); });
      burst(lt, h + 0.02, 7, 3);
      ctx.restore();
      S.flash(0.7 * (1 - seg(lt, h, h + 0.3)));
    } });
  cue(a15 + 0.1, 'heartbeat', { gain: 0.6 }); cue(tFight, 'slam', { gain: 1 }); cue(tFight + 0.02, 'zip', { gain: 0.9 }); cue(tFight + 0.25, 'zip', { gain: 0.6, pan: 0.4 }); cue(tFight + 0.05, 'thud', { gain: 0.8 });

  // a16: one red thread taut across, an indigo shako hooked on it; on "Clarke" it snaps, the hat drops
  const a16 = Wd('british', 3) - 0.1;
  add({ id: 'a16_red_thread_shako', at: a16, cam: [540, 700], zoom: 0.12, note: 'taut red thread with indigo shako, snaps on Clarke, hat drops',
    draw: (lt) => {
      S.board(lt, { tone: 'dark' });
      const h = tClarke - a16, pts = [[90, 640], [320, 660], [540, 680], [760, 660], [990, 640]];
      S.glow(540, 680, 420, P.red, 0.18 + 0.08 * Math.sin(lt * 7));
      snapAt(pts, 2, lt, h, { col: P.red, w: 6, vib: 2 + 2 * Math.sin(lt * 9) });
      const f = Math.max(0, lt - h), y = 610 + 1400 * f * f, r = f * 2.2;
      shako(540 + f * 60, y, 1.3, Math.sin(lt * 2) * 0.05 + r, 1);
      S.tag('CLARKE', 540, 300, { col: P.khaki, size: 70, p: S.pop(lt, h - 0.05) });
      S.flash(lt >= h ? 0.3 * (1 - seg(lt, h, h + 0.2)) : 0);
    } });
  cue(a16, 'heartbeat', { gain: 0.7 }); cue(tClarke - 0.05, 'pop', { gain: 0.5 }); cue(tClarke + 0.02, 'zip', { gain: 1 }); cue(tClarke + 0.05, 'thud', { gain: 0.6 });

  // a17: the hat lands on the board floor and rolls; snapped halves droop; CLARKE KILLED stamp; rope coil; red sweep out
  const a17 = tKill - 0.15;
  add({ id: 'a17_clarke_killed', at: a17, cam: [540, 1100], zoom: 0.14, note: 'shako lands and rolls, snapped red halves, CLARKE KILLED stamp, rope coil',
    draw: (lt, d) => {
      S.board(lt, { tone: 'dark' });
      S.snap([[60, 260], [540, 290], [1020, 260]], 1, 1 + lt, { col: P.red, w: 6 });
      S.thread([[-20, 1378], [1100, 1378]], 1, { col: P.grey, w: 2, nails: false });
      const fall = eo(seg(lt, 0, 0.25)), y = lerp(700, 1270, fall), bounce = Math.abs(Math.sin(seg(lt, 0.25, 0.75) * Math.PI)) * 40 * (1 - seg(lt, 0.25, 0.9));
      const roll = eo(seg(lt, 0.25, 1.1));
      shako(lerp(520, 640, roll), y - bounce, 1.3, lerp(0.9, 1.57, roll), 1);
      S.stamp('CLARKE KILLED', 540, 760, { p: seg(lt, 0.15, 0.38), s: 0.85 });
      coil(170, 1450, 0.75, lt, 0.85);
      S.sweep(S.cut(lt, d));
    } });
  cue(a17 + 0.15, 'slam', { gain: 0.9 }); cue(a17 + 0.25, 'thud', { gain: 0.6 }); cue(L(4) - 0.2, 'whoosh', { gain: 0.6 });
}
