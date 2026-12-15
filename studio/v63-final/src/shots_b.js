// v63 part B: lines 4-6 + silent beat 1 (L(4)=17.131 -> L(7)=27.687). AAZHI 38 #31 Tiruvannamalai: the last king of Padavedu.
// b1-march   golden dust, backlit sun on a ridge: a column of war elephants walks TOWARD camera (front view), the lead big
//            with Kampana (indigo, gold-banded turban) on it, smaller ones winding back over the ridge; faceless indigo-grey
//            spearmen flank the column; dust puffs at every footfall (KUMARA KAMPANA, FROM VIJAYANAGARA).
// b2-way     the real Tamil Nadu map on warm paper: a painted indigo arrow grows from the top edge toward Madurai (target
//            ring); a small round stone fort icon on Tiruvannamalai blocks it: the arrow stops, buckles and bends aside
//            (MADURAI, IN HIS WAY).
// b3-siege   siege night at Padavedu (fortHill night, pushed in): ladders swing up onto the walls with tiny climbers, fire
//            pots arc in and splash, two elephant silhouettes butt the gate; on 'falls' the right wall section crumbles
//            (wallBreak) with a big orange burst + shake (BESIEGED, IT FALLS). SILENT BEAT 26.69-27.69: no cues, no new tags:
//            smoke drifts over the broken wall, embers rise, slow push.
// Rules: faceless people, no flags/banners/symbols, deterministic (rnd only), no ctx.filter, no shadowBlur.
import * as P from './poster.js';
import { C, crown, elephant, palmLeaf, lamp, fortHill, leafCluster } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawTNMap, fitView, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

void crown; void palmLeaf; void lamp; // shared kit imported per brief (not needed in these three shots)

// ---------- local colours ----------
const DUST = '#E8B97C', DUSTD = '#C98B52', EARTH = '#B9743F', EARTHD = '#9A5C33';
const PAPER = ['#EFE3C6', '#EADBB8', '#E3CFA6'], PAPERDK = '#6B4A2E', WOOD = '#3A2A22';
const mix = P.mix;

// ---------- local primitives ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function line(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const fract = (v) => v - Math.floor(v);
function puff(x, y, r, col, a) { alpha(a, () => { disc(x, y, r, col); disc(x - r * 0.75, y + r * 0.22, r * 0.68, col); disc(x + r * 0.8, y + r * 0.18, r * 0.62, col); }); }

// ================= b1 pieces =================
// rolling dusty ridge band from y down
function ridge(y0, amp, seed, col) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.005 + seed)) - amp * 0.3 * Math.sin(x * 0.019 + seed * 1.7));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
}
// the column: [x, feetY, scale, phase, haze]
const COLUMN = [[540, 820, 0.11, 0.15, 0.7], [470, 852, 0.15, 0.55, 0.6], [612, 902, 0.21, 0.85, 0.5], [418, 985, 0.3, 0.35, 0.38], [690, 1110, 0.44, 0.7, 0.24]];
// spearmen flanking: [x, feetY, scale, haze]
const MEN = [[352, 870, 0.13, 0.62], [700, 880, 0.13, 0.62], [300, 935, 0.17, 0.55], [770, 955, 0.17, 0.55], [245, 1030, 0.24, 0.42],
  [862, 1060, 0.25, 0.4], [170, 1170, 0.36, 0.28], [965, 1210, 0.37, 0.26], [115, 1400, 0.56, 0.12], [965, 1430, 0.58, 0.1]];

function marchScene(lt, d) {
  P.bg(lt, { bands: C.day, sun: [540, 690, 190], sunCol: '#FBE3A1' });
  // sun rays (flat, faint) behind the ridge
  alpha(0.12, () => { for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI + lt * 0.02; poly([[540, 690], [540 + Math.cos(a) * 1400, 690 + Math.sin(a) * 1400], [540 + Math.cos(a + 0.09) * 1400, 690 + Math.sin(a + 0.09) * 1400]], '#FFF1C4'); } });
  // far blue-green hills, hazed into the gold
  ridge(760, 120, 1.1, mix(C.hillsBlue[0], C.day[1], 0.55));
  ridge(830, 70, 3.2, mix(C.hillsBlue[1], C.day[2], 0.5));
  // the dusty ridge the column comes over
  ridge(880, 40, 5.3, mix(DUSTD, C.day[1], 0.25));
  alpha(0.55, () => { ctx.fillStyle = DUST; ctx.fillRect(-300, 820 + Math.sin(lt * 0.6) * 5, W + 600, 60); });
  ridge(1000, 30, 2.4, DUSTD);
  ridge(1180, 26, 4.4, EARTH);
  ridge(1380, 20, 0.7, EARTHD);
  // the winding track (lighter band snaking up to the ridge)
  alpha(0.45, () => {
    ctx.beginPath();
    const pts = [[540, 1700], [560, 1300], [700, 1120], [430, 990], [610, 905], [470, 852], [540, 815]];
    const wds = [520, 380, 230, 140, 90, 54, 30];
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x - wds[i] / 2, y) : ctx.moveTo(x - wds[i] / 2, y)));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] + wds[i] / 2, pts[i][1]);
    ctx.closePath(); ctx.fillStyle = DUST; ctx.fill();
  });
  // column back to front (everything walks slowly toward camera: scale creeps up)
  const creep = 1 + 0.06 * (lt / d);
  const drawMen = (minY, maxY) => MEN.forEach(([x, y, s, hz], i) => {
    if (y < minY || y >= maxY) return;
    const col = mix(i % 2 ? C.army : C.armyDk, C.day[1], hz);
    P.person(x, y, s * creep, { col, pose: 'march', t: lt * 0.9 + i * 0.37, spear: true });
  });
  drawMen(0, 860);
  COLUMN.forEach(([x, y, s, ph, hz], i) => {
    drawMen(i === 0 ? 860 : COLUMN[i - 1][1], y);
    elephant(x, y, s * creep, lt, { view: 'front', walk: true, phase: ph, speed: 0.93, rider: true, spear: true, tint: [C.day[1], hz] });
    puff(x, y - 8, 60 * s * creep, DUST, 0.5 * (1 - hz));
  });
  drawMen(COLUMN[COLUMN.length - 1][1], 1300);
  // the lead elephant: Kampana on it
  const ls = 1.22 * creep;
  elephant(540, 1452, ls, lt, { view: 'front', walk: true, phase: 0, speed: 0.93, rider: true, kampana: true });
  drawMen(1300, 2000);
  // footfall dust: the front feet land every ~0.54 s
  for (let k = 0; k < 9; k++) {
    const tf = 0.27 + k * 0.537, q = (lt - tf) / 1.1; if (q < 0 || q > 1) continue;
    const sx = k % 2 ? 1 : -1;
    puff(540 + sx * (90 + q * 60) * ls, 1440 - q * 24, (30 + q * 60) * ls * 0.8, DUST, 0.42 * (1 - q));
  }
  // drifting dust haze across the bottom
  for (let i = 0; i < 6; i++) { const x = fract(rnd(i) + lt * 0.03 * (i % 2 ? 1 : -1)) * 1500 - 210; puff(x, 1420 + rnd(i + 9) * 60, 70 + rnd(i + 3) * 40, DUST, 0.22); }
}

// ================= b2 pieces =================
// small round stone fort icon (map marker): stone ring, rounded merlons, 3 little round towers, green hilltop inside
function fortIcon(x, y, r, lt, hit) {
  const [sx, sy] = P.shk(lt, hit, 9, 0.4);
  ctx.save(); ctx.translate(x + sx, y + sy);
  alpha(0.3, () => oval(6, r * 0.95, r * 1.25, r * 0.32, '#3A2A1A'));
  disc(0, 0, r, C.stoneSh);
  disc(0, -3, r * 0.92, C.stone);
  disc(0, -3, r * 0.62, C.forest[1]);
  disc(-r * 0.15, -r * 0.2, r * 0.32, C.forest[2]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; disc(Math.cos(a) * r * 0.92, -3 + Math.sin(a) * r * 0.92, r * 0.1, C.stoneHi); }
  for (const a of [-2.3, -0.5, 1.6]) { const tx = Math.cos(a) * r * 0.9, ty = -3 + Math.sin(a) * r * 0.9; disc(tx, ty + 3, r * 0.27, C.stoneSh); disc(tx, ty, r * 0.25, C.stone); disc(tx - 2, ty - 2, r * 0.12, C.stoneHi); }
  ctx.restore();
}
function dashedShaft(x0, y0, x1, y1, col, w) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash([w * 2, w * 1.3]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}

// ================= b3 pieces =================
function ladder(x0, y0, x1, y1, w, col) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); if (len < 2) return;
  const nx = -dy / len, ny = dx / len;
  line([[x0 + nx * w, y0 + ny * w], [x1 + nx * w, y1 + ny * w]], col, 5);
  line([[x0 - nx * w, y0 - ny * w], [x1 - nx * w, y1 - ny * w]], col, 5);
  const n = Math.floor(len / 20);
  for (let i = 1; i <= n; i++) { const q = i / (n + 0.5); line([[x0 + dx * q + nx * w, y0 + dy * q + ny * w], [x0 + dx * q - nx * w, y0 + dy * q - ny * w]], col, 3); }
}
// a clay fire pot in flight (pot + flame tail along its path)
function firePot(x, y, vx, vy, lt) {
  const a = Math.atan2(vy, vx);
  const tx = x - Math.cos(a) * 130, ty = y - Math.sin(a) * 130;
  alpha(0.45, () => poly([[x - Math.sin(a) * 14, y + Math.cos(a) * 14], [tx, ty], [x + Math.sin(a) * 14, y - Math.cos(a) * 14]], C.fire[2]));
  alpha(0.7, () => poly([[x - Math.sin(a) * 8, y + Math.cos(a) * 8], [lerp(x, tx, 0.6), lerp(y, ty, 0.6)], [x + Math.sin(a) * 8, y - Math.cos(a) * 8]], C.fire[1]));
  disc(x, y, 15, '#7A3A22'); disc(x - 3, y - 4, 7, '#A05030');
  disc(x + Math.cos(a) * 4, y - 14, 10 + Math.sin(lt * 30) * 2, C.fire[0]);
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6);

  // ================= b1: the march =================
  const tKum = Wd('Kumara', 4) - b1, tVij = Wd('Vijayanagara', 4) - b1;
  add({ id: 'b1-march', at: b1, cam: [540, 1000], zoom: 0.035, note: 'golden dust, backlit sun on the ridge: war elephants walk toward camera in front view (lead big with Kampana: indigo, gold-banded turban; smaller ones winding back over the ridge), faceless indigo-grey spearmen flank; footfall dust (KUMARA KAMPANA, FROM VIJAYANAGARA)', draw: (lt, d) => {
    marchScene(lt, d);
    P.tag('KUMARA KAMPANA', 540, 200, lt, tKum, { bg: C.kampana, fg: '#F7D77A', size: 64, rot: -0.03 });
    P.tag('FROM VIJAYANAGARA', 560, 320, lt, tVij, { bg: C.cream, fg: C.armyDk, size: 46, rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  for (let t = b1 + 0.27; t < b2 - 0.15; t += 0.537) cue(t, 'drum', { gain: 0.2 });
  cue(b1 + 0.05, 'rumble', { gain: 0.25 });

  // ================= b2: in his way =================
  const tMad = Wd('Madurai', 5) - b2, tPad = Wd('Padavedu', 5) - b2, tWay = Wd('way', 5) - b2;
  const ARR0 = 0.12, HIT = Math.max(0.9, tPad - 0.05);
  const BOX = { x: 110, y: 250, w: 860, h: 1170 };
  const THEME = { empty: '#E2C48E', outline: 'rgba(107,74,46,0.9)', outlineDim: 'rgba(107,74,46,0.4)' };
  add({ id: 'b2-way', at: b2, cam: [540, 760], zoom: 0.035, note: 'real TN map on warm paper: an indigo painted arrow grows from the top edge toward Madurai (gold target ring); a round stone fort icon on Tiruvannamalai blocks it: the arrow stops, buckles and bends aside (MADURAI, IN HIS WAY)', draw: (lt, d) => {
    const TN = TNS.TN;
    P.bg(lt, { bands: PAPER, sun: null });
    const v = fitView(TN, BOX);
    drawTNMap(ctx, TN, { view: v, done: [], current: null, glow: false, theme: THEME, lw: 2.6, t: lt });
    // tint the two districts that matter
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s);
    alpha(0.35 + 0.25 * P.inn(lt, tMad, 0.5) * (0.8 + 0.2 * Math.sin(lt * 5)), () => { ctx.fillStyle = C.gold; ctx.fill(TN.d[8].path); });
    alpha(0.3 * P.inn(lt, 0.2, 0.5), () => { ctx.fillStyle = C.king; ctx.fill(TN.d[31].path); });
    ctx.restore();
    const [mx, my] = labelXY(TN, v, 8), [tx, ty] = labelXY(TN, v, 31);
    // arrow line: from the top edge, through Tiruvannamalai, aimed at Madurai
    const ux = tx - mx, uy = ty - my, ul = Math.hypot(ux, uy), dx = ux / ul, dy = uy / ul;
    const kTop = (ty - 60) / -dy, sx0 = tx + dx * kTop, sy0 = 60;
    const R = 52, stopX = tx + dx * (R + 14), stopY = ty + dy * (R + 14);
    // Madurai target ring (pulses), and the ghost route it never finishes
    const tk = P.pop(lt, tMad - 0.1, 0.4);
    if (tk > 0) { ctx.save(); ctx.strokeStyle = C.crimson; ctx.lineWidth = 7; for (const rr of [34, 58]) { ctx.beginPath(); ctx.arc(mx, my, rr * tk * (1 + 0.05 * Math.sin(lt * 6)), 0, TAU); ctx.stroke(); } ctx.restore(); disc(mx, my, 10 * tk, C.crimson); }
    alpha(0.4 * P.inn(lt, tMad, 0.5), () => { ctx.save(); ctx.strokeStyle = C.kampana; ctx.lineWidth = 6; ctx.setLineDash([4, 18]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx + dx * -R, ty + dy * -R); ctx.lineTo(mx + dx * 70, my + dy * 70); ctx.stroke(); ctx.restore(); });
    // the arrow
    const p = eio(seg(lt, ARR0, HIT));
    if (lt < HIT) P.arrow(sx0, sy0, stopX, stopY, p, C.kampana, 18);
    else {
      dashedShaft(sx0, sy0, stopX, stopY, C.kampana, 18);
      // buckle: the head bends sideways (east, away from the fort) and slides off
      const bk = eo(seg(lt, HIT, HIT + 0.45));
      const dirA = Math.atan2(-uy, -ux) - 1.25 * bk; // rotate from 'toward Madurai' to aside
      const L2 = 30 + 70 * bk;
      P.arrow(stopX, stopY, stopX + Math.cos(dirA) * L2, stopY + Math.sin(dirA) * L2, 1, C.kampana, 18);
    }
    fortIcon(tx, ty, R * P.pop(lt, 0.2, 0.4), lt, HIT);
    P.burst(stopX, stopY, lt, HIT, { col: C.fire[1], r: 120, n: 10 });
    // small painted name under the fort icon
    alpha(P.inn(lt, 0.35, 0.4), () => { ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(tx - 130, ty + R + 22, 260, 50, 10); ctx.fill(); P.title('PADAVEDU', tx, ty + R + 48, 34, C.king, { shadow: null, track: 3 }); });
    P.tag('MADURAI', mx, my - 120, lt, tMad, { bg: C.gold, fg: C.ink, size: 58, rot: -0.04 });
    P.tag('IN HIS WAY', 450, 200, lt, tWay, { bg: C.crimson, fg: C.cream, size: 86, rot: -0.03 });
    P.vignette(0.25); P.grain(); P.border();
  } });
  cue(b2 + ARR0, 'whoosh', { gain: 0.35 });
  cue(b2 + HIT, 'tock', { gain: 0.7 });

  // ================= b3: the siege + silent beat =================
  const tBes = Wd('besieged', 6) - b3, tFall = Wd('falls', 6) - b3;
  const SIL0 = 26.69 - b3; // silent beat start (no cues, no new tags after this)
  const SC = 1.3;
  // ladders: x along the front wall, swing-up time, foot offset
  const LADS = [[330, 0.15, -40], [420, 0.4, 20], [610, 0.3, 30], [500, 0.65, -30]];
  // fire pots: launch time, from x, to x, flight time
  const POTS = [[0.05, -120, 420, 0.9], [0.45, 1200, 640, 0.95], [0.9, -100, 560, 0.85], [1.3, 1180, 380, 0.9], [1.05, 1220, 710, 0.8]];
  add({ id: 'b3-siege', at: b3, cam: [545, 860], zoom: 0.04, note: 'siege night at Padavedu: ladders swing onto the walls with tiny climbers, fire pots arc in and splash, two elephant silhouettes butt the gate; on falls the right wall section crumbles with a big orange burst + shake (BESIEGED, IT FALLS); silent beat 26.69-27.69: smoke drifts over the broken wall, embers rise', draw: (lt, d) => {
    const [shx, shy] = P.shk(lt, tFall, 30, 0.7);
    ctx.save(); ctx.translate(shx, shy);
    ctx.save(); ctx.translate(540, 800); ctx.scale(SC, SC); ctx.translate(-600, -790);
    const wb = eo(seg(lt, tFall, tFall + 0.75));
    const fire = 1 - 0.25 * seg(lt, SIL0, d);
    const g = fortHill(lt, { night: true, reveal: 1, fire, wallBreak: wb, leaves: false });
    const [gx, gy] = g.gate, [bx, by] = g.breach;
    // ladders + climbers (not on the breach)
    LADS.forEach(([x, t0, off], i) => {
      const k = eob(seg(lt, t0, t0 + 0.45)); if (k <= 0) return;
      const top = g.wallTop(x) - 8, foot = [x + off, top + 190];
      const ang = (1 - k) * (i % 2 ? 0.9 : -0.9);
      const tx = foot[0] + Math.sin(ang) * 200 + (x - foot[0]) * Math.cos(ang), ty = foot[1] - Math.cos(ang) * 198;
      ladder(foot[0], foot[1], tx, ty, 9, WOOD);
      if (k >= 1) for (let j = 0; j < 2; j++) {
        const q = clamp(fract(lt * 0.22 + rnd(i * 3 + j) * 0.8) * 0.9);
        P.person(lerp(foot[0], x, q), lerp(foot[1], top, q) + 30, 0.11, { col: C.armyDk, pose: 'raise', t: lt + j });
      }
    });
    // faceless spearmen climbing the slope toward the walls (dark silhouettes)
    for (let i = 0; i < 7; i++) {
      const q = fract(lt * 0.06 + rnd(i * 2.7)), x = 300 + rnd(i * 5.3) * 520, y = lerp(1130, 930, q);
      P.person(x + Math.sin(i) * 20 * q, y, lerp(0.2, 0.15, q), { col: P.mix(C.armyDk, '#0E1020', 0.3), pose: 'march', t: lt + i, spear: true });
    }
    // elephant silhouettes butting the gate (they stop when the wall goes)
    const ram = (ph) => (lt < tFall ? Math.pow(Math.max(0, Math.sin(lt * 5.2 + ph)), 6) * 18 : 0);
    elephant(gx - 120 + ram(0), gy + 26, 0.28, lt, { view: 'side', walk: false, rider: true, tint: [C.armyDk, 0.82] });
    elephant(gx - 270 + ram(1.4) * 0.6, gy + 70, 0.34, lt + 0.6, { view: 'side', walk: false, rider: true, spear: true, tint: [C.armyDk, 0.88] });
    // fire pots arcing in
    POTS.forEach(([t0, x0, x1, ft]) => {
      const q = (lt - t0) / ft; if (q < 0 || t0 > tFall) return;
      const y1 = g.wallTop(x1) - 30, y0 = 1150, peak = 520;
      if (q < 1) {
        const x = lerp(x0, x1, q), y = lerp(y0, y1, q) - Math.sin(q * Math.PI) * (y0 - peak - (y0 - y1) / 2);
        const vx = x1 - x0, vy = (y1 - y0) - Math.cos(q * Math.PI) * Math.PI * (y0 - peak - (y0 - y1) / 2);
        firePot(x, y, vx, vy, lt);
      }
      P.burst(x1, y1, lt, t0 + ft, { col: C.fire[1], r: 90, n: 9 });
      P.burst(x1, y1, lt, t0 + ft + 0.04, { col: C.fire[0], r: 50, n: 7 });
    });
    // the breach: smoke column + embers after the fall
    if (lt > tFall) {
      const sm = seg(lt, tFall, tFall + 0.8);
      for (let i = 0; i < 10; i++) {
        const q = fract(lt * 0.16 + i / 10);
        const x = bx - 60 + rnd(i) * 120 + q * 260 + Math.sin(lt * 0.8 + i) * 20, y = by + 40 - q * 560;
        puff(x, y, 40 + q * 90, i % 2 ? C.smoke : mix(C.smoke, '#2A2440', 0.4), sm * 0.55 * (1 - q) * Math.min(1, q * 6));
      }
    }
    // the fall: big burst at the breach
    P.burst(bx, by + 30, lt, tFall, { col: C.fire[1], r: 400, n: 16 });
    P.burst(bx, by + 30, lt, tFall + 0.05, { col: C.fire[0], r: 230, n: 12 });
    ctx.restore();
    // dark jungle leaves framing the bottom corners (kept clear of the breach)
    leafCluster(-60, 1560, 1.5, -0.6, P.mix(C.forest[0], C.night[0], 0.5), lt, 3);
    leafCluster(1140, 1600, 1.5, Math.PI + 0.6, P.mix(C.forest[0], C.night[0], 0.5), lt, 4);
    // embers rising over the whole front (screen space), stronger after the fall
    embersB(lt, 0.4 + 0.6 * seg(lt, tFall, tFall + 0.5));
    P.flash(0.35 * (1 - seg(lt, tFall, tFall + 0.3)) * (lt >= tFall ? 1 : 0), C.fire[0]);
    ctx.restore();
    P.tag('BESIEGED', 540, 200, lt, tBes, { bg: C.kampana, fg: C.cream, size: 84, rot: -0.03 });
    P.tag('IT FALLS', 540, 1330, lt, tFall + 0.08, { bg: C.crimson, fg: C.cream, size: 96, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(b3 + 0.05, 'rumble', { gain: 0.3, dur: 1.2 });
  cue(b3 + tBes, 'drum', { gain: 0.3 });
  cue(b3 + tFall, 'slam', { gain: 0.8 });
  cue(b3 + tFall + 0.05, 'rumble', { gain: 0.7, dur: 0.6 });
}

function embersB(lt, a) {
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const q = fract(lt * (0.18 + rnd(i * 3.3) * 0.2) + rnd(i * 7.1));
    const x = 120 + rnd(i) * 860 + Math.sin(lt * 1.6 + i) * 30 * q, y = 1250 - q * 900;
    ctx.globalAlpha = a * (1 - q) * Math.min(1, q * 8);
    ctx.fillStyle = C.fire[i % 3]; const r = 4 + rnd(i * 5.5) * 5; ctx.fillRect(x - r / 2, y - r / 2, r, r);
  }
  ctx.restore();
}
