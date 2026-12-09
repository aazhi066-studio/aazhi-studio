// Part B: lines 5-9 (L(5) .. L(10)).  AAZHI 38 #20 Tiruppur (Tiruppur Kumaran, 'Kodi Kaatha Kumaran').
// b1 dawn road before the squat whitewashed police station (red-tile roof, blank board): khaki/red-turban silhouettes step out,
//    raise lathis; their long shadows reach down the road to the white marchers (backs to camera, Kumaran in front holding the
//    bunched cloth up); on 'lathis', 'came', 'down' the lathi SHADOWS whip across the marchers + dust bursts (POLICE STATION).
// b2 top-down dusty road: the white figure tips over and falls flat, dust ring, the bunched cloth lands beside his head still
//    in his fist; standing police shadows at the top, lathi shadows sweep over (HE FELL). No blood.
// b3 extreme close: the dark fist on the dust gripping the stick with the bunched cream-grey cloth; lathi shadows keep passing
//    over it, dust specks drift, fingers tighten on 'never' (ACCOUNTS SAY / NEVER LET GO).
// b4 the same fist, quiet: on 'flag' the fingers ease and the cloth UNROLLS across the dust into saffron / white / green bands
//    with a blank centre, lifting and rippling in the wind; camera pulls back (THE FLAG). SILENT BEAT 27.04-28.04: no cues,
//    no new tags, only the flag ripples.
// b5 dark teak desk: a blank order paper (grey strokes, a pencil sketch of the three-band flag); a khaki sleeve slams a
//    rubber stamp on 'banned', leaving a red prohibition ring over the sketch (BANNED).
// export flagScene(lt, o) = the unrolled flag on the dusty ground, rippling (full frame; o.u unroll 0..1, o.fist, o.open).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- episode colour code ----------
const PEACH = '#F2C9A0', DUSTB = '#9FB4C7', HILLC = '#6E7C8C', EARTH = '#9A5A3C', COT = '#F4F0E6';
const KHADI = '#EDE6D6', SKIN = '#3A2A22', HAIR = '#2A1F1A';
const KHAKI = '#A88F5C', TURBAN = '#7A2A26', LATHI = '#C9A66B', SHD = '#1A1512';
const CLOTH = '#CFC8BA', CLOTH_DK = '#8F877A', SAFF = '#E07B2A', WHITE = '#F1ECE0', GREEN = '#2E7D4F';
const WASH = '#E8E0CF', TILE = '#A2492E', DUST = '#D3AE86', STICK = '#6B4A2E', INK = '#B3202F';
const ROAD = P.mix(EARTH, '#E0B48A', 0.35), GSH = P.mix(EARTH, SHD, 0.55); // road + opaque ground-shadow tone

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// a lathi shadow: a long near-black rod at 60% alpha from (x, y), angle a (0 = straight down the screen), length len
function rodShadow(x, y, a, len, w = 26, al = 0.6) {
  const dx = Math.sin(a), dy = Math.cos(a), nx = -dy * w / 2, ny = dx * w / 2;
  ctx.save(); ctx.globalAlpha *= al; ctx.fillStyle = SHD; ctx.beginPath();
  ctx.moveTo(x + nx, y + ny); ctx.lineTo(x + dx * len + nx * 0.7, y + dy * len + ny * 0.7); ctx.lineTo(x + dx * len - nx * 0.7, y + dy * len - ny * 0.7); ctx.lineTo(x - nx, y - ny);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// dust cloud: puffs thrown out from (x, y) and fading
function dustCloud(x, y, lt, t0, o = {}) {
  const dur = o.dur || 1.1, k = (lt - t0) / dur; if (lt < t0 || k >= 1) return;
  const r = o.r || 200, n = o.n || 10, sq = o.sq ?? 0.45;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rnd(i + t0 * 7) * 0.7, dd = r * eo(k) * (0.55 + 0.6 * rnd(i * 3 + t0));
    ctx.globalAlpha = (1 - k) * (o.a ?? 0.8);
    disc(x + Math.cos(a) * dd, y + Math.sin(a) * dd * sq - k * (o.rise ?? 40), (30 + rnd(i * 5 + 2) * 38) * (0.6 + k) * (o.s ?? 1), o.col || DUST);
  }
  ctx.restore();
}
// dusty red-brown ground (top-down), with soft patches and pebbles
function ground(seed = 3, col = EARTH) {
  ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 16; i++) oval(rnd(i * 3.3 + seed) * W, rnd(i * 5.1 + seed) * H, 140 + rnd(i + seed) * 220, 60 + rnd(i * 2 + seed) * 90, P.mix(col, '#E2B48A', 0.12 + 0.12 * rnd(i * 7 + seed)), rnd(i) * 3);
  for (let i = 0; i < 150; i++) {
    const x = rnd(i * 1.7 + seed) * (W + 200) - 100, y = rnd(i * 2.9 + seed) * (H + 200) - 100, r = 3 + rnd(i * 4.1 + seed) * 8;
    oval(x, y, r * 1.4, r, i % 3 ? P.mix(col, '#2E1A12', 0.3) : P.mix(col, '#F0D2B0', 0.4), rnd(i));
  }
}
// drifting dust specks in the light
function motes(lt, n = 26, seed = 5, a = 0.55) {
  for (let i = 0; i < n; i++) {
    const x = (rnd(i + seed) * W + lt * (14 + rnd(i * 3) * 20)) % W, y = 200 + rnd(i * 2.2 + seed) * 1200 + Math.sin(lt * 0.9 + i) * 20;
    ctx.fillStyle = `rgba(246,236,210,${a * (0.4 + 0.6 * rnd(i * 5))})`; ctx.fillRect(x, y, 5, 5);
  }
}

// ---------- people + props ----------
// 1932 Madras policeman: faceless khaki silhouette, tall dark-red turban; lathi in the raised right hand at angle a (0 = up)
function police(x, y, s, lt, o = {}) {
  const col = o.col || KHAKI, flip = o.flip ? -1 : 1, a = o.a ?? 0;
  P.person(x, y, s, { col, pose: o.pose || 'raise', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  poly([[-40, -346], [-34, -398], [34, -398], [40, -346]], o.tcol || TURBAN); oval(0, -346, 44, 16, o.tcol || TURBAN);
  poly([[6, -396], [26, -430], [34, -396]], o.tcol || TURBAN); // turban fan
  ctx.fillStyle = P.mix(col, SHD, 0.35); ctx.fillRect(-46, -168, 92, 16); // belt
  // lathi from the hand
  const hx = (o.pose || 'raise') === 'raise' ? 70 : 52, hy = (o.pose || 'raise') === 'raise' ? -380 : -160;
  ctx.translate(hx, hy); ctx.rotate(a); ctx.fillStyle = o.lcol || LATHI; ctx.beginPath(); ctx.roundRect(-7, -330, 14, 380, 7); ctx.fill();
  ctx.restore();
}
// furled cloth wrapped round the top of a stick (local: stick top at 0,0, cloth hangs down along it to y ~ len)
function bunch(x, y, s, lt, o = {}) {
  const len = o.len || 380, sw = Math.sin(lt * 2.2 + (o.ph || 0));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // one continuous lumpy furl around the stick (not separate balls), darker on the shade side, diagonal wrap folds
  const n = 22, rad = (k) => 44 + 14 * Math.sin(k * 1.9 + 0.6) + 8 * Math.sin(k * 3.7) - (k < 2 ? (2 - k) * 10 : 0) - (k > n - 3 ? (k - n + 3) * 9 : 0);
  const side = (dir) => { const pts = []; for (let k = 0; k <= n; k++) pts.push([dir * rad(k) + sw * 2 * Math.sin(k), (k / n) * len]); return pts; };
  const R = side(1), Lp = side(-1).reverse();
  poly([[0, -14], ...R, [0, len + 10], ...Lp], P.mix(CLOTH, CLOTH_DK, 0.45));
  poly([[0, -10], ...R.map(([x, y]) => [x * 0.55, y]), [0, len], ...Lp.map(([x, y]) => [x * 0.95 + 4, y])], CLOTH);
  ctx.strokeStyle = CLOTH_DK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const yy = 30 + i * (len - 60) / 5, r0 = rad((yy / len) * n); ctx.beginPath(); ctx.moveTo(-r0 * 0.9, yy - 18); ctx.quadraticCurveTo(-r0 * 0.1, yy + 8 + sw * 3, r0 * 0.9, yy + 30); ctx.stroke(); }
  ctx.strokeStyle = P.mix(CLOTH, '#FFFFFF', 0.4); ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const yy = 60 + i * (len - 80) / 3; ctx.beginPath(); ctx.moveTo(-30, yy); ctx.quadraticCurveTo(-18, yy + 14, -4, yy + 20); ctx.stroke(); }
  // a loose corner flicking in the wind
  poly([[40, 70], [96 + sw * 14, 52 + sw * 10], [84 + sw * 8, 120], [44, 120]], CLOTH);
  ctx.restore();
}
// dark fist round a vertical stick (local: stick at x = 0, fist centred at 0,0, wrist to the lower left); open 0..1 eases the grip
function fist(x, y, s, o = {}) {
  const e = o.open || 0, sq = o.sq || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 - sq * 0.04), s);
  const rim = '#5A4234';
  poly([[-30, -86], [-170, -70], [-200, 40], [-150, 110], [-30, 96]], SKIN); // back of the hand
  ctx.save(); ctx.translate(e * 26, 0); ctx.rotate(e * 0.12);
  for (let i = 0; i < 4; i++) { const yy = -74 + i * 40; rrect(-24, yy, 112 - i * 8, 42, 21, SKIN); rrect(70 - i * 8, yy + 6, 14, 30, 7, rim); }
  ctx.strokeStyle = '#21160F'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-10, -74 + i * 40); ctx.lineTo(80 - i * 8, -74 + i * 40); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.translate(-40, -96); ctx.rotate(-0.18 - e * 0.35); rrect(0, -18, 118, 38, 19, SKIN); rrect(92, -12, 18, 26, 9, rim); ctx.restore(); // thumb over the top
  ctx.restore();
}

// ---------- the flag (shared) ----------
const FW = 680, FH = 440;
function flagDy(x, lt, amp, lift) {
  const u = x / FW;
  return (Math.sin(x * 0.014 - lt * 2.6) * 18 + Math.sin(x * 0.029 - lt * 3.9 + 1) * 7) * u * amp - lift * 70 * u * u;
}
// o.u unroll 0..1 (0 = bunched cream-grey cloth, colours hidden), o.lift 0..1, o.fist, o.open 0..1, o.ground, o.x/y/s/rot
export function flagScene(lt, o = {}) {
  const u = clamp(o.u ?? 1), lift = o.lift ?? clamp(u * 1.4 - 0.4), amp = clamp((u - 0.25) / 0.75) * (0.6 + 0.4 * lift);
  if (o.ground !== false) {
    ground(11);
    glow(620, 820, 760, '246,214,168', 0.35); // low winter sun on the dust
  }
  const ox = o.x ?? 250, oy = o.y ?? 600, s = o.s ?? 1;
  ctx.save(); ctx.translate(ox, oy); ctx.rotate(o.rot ?? -0.07); ctx.scale(s, s);
  // stick + sleeve shadows on the ground
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = SHD; ctx.fillRect(4, -50, 18, FH + 260); ctx.restore();
  const vis = FW * u, N = 44;
  // the flag's shadow on the dust grows as it lifts
  if (vis > 4) {
    const sx = 14 + lift * 34, sy = 18 + lift * 60;
    ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = SHD; ctx.beginPath(); ctx.moveTo(sx, sy);
    for (let i = 0; i <= N; i++) { const x = (i / N) * vis; ctx.lineTo(x + sx, flagDy(x, lt, amp, 0) * 0.5 + sy); }
    for (let i = N; i >= 0; i--) { const x = (i / N) * vis; ctx.lineTo(x + sx, FH + flagDy(x, lt, amp, 0) * 0.5 + sy); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // stick (along the hoist)
  rrect(-20, -60, 24, FH + 300, 12, STICK);
  // flag slices: three horizontal bands, blank centre, shaded by the ripple slope
  if (vis > 2) {
    const cols = [SAFF, WHITE, GREEN];
    for (let i = 0; i < N; i++) {
      const x0 = (i / N) * vis, x1 = ((i + 1) / N) * vis, d0 = flagDy(x0, lt, amp, lift), d1 = flagDy(x1, lt, amp, lift);
      const sl = clamp(((d1 - d0) / (x1 - x0 + 1e-6)) * 1.6, -0.3, 0.3);
      for (let j = 0; j < 3; j++) {
        const c = sl > 0 ? P.mix(cols[j], '#2A1A10', sl) : P.mix(cols[j], '#FFFFFF', -sl * 0.5);
        const y0 = (j * FH) / 3, y1 = ((j + 1) * FH) / 3 + (j < 2 ? 1 : 0), w0 = Math.sin(x0 * 0.02 + j) * 3 * amp, w1 = Math.sin(x1 * 0.02 + j) * 3 * amp;
        poly([[x0, y0 + d0 + (j ? w0 : 0)], [x1 + 1, y0 + d1 + (j ? w1 : 0)], [x1 + 1, y1 + d1 + (j < 2 ? Math.sin(x1 * 0.02 + j + 1) * 3 * amp : 0)], [x0, y1 + d0 + (j < 2 ? Math.sin(x0 * 0.02 + j + 1) * 3 * amp : 0)]], c);
      }
    }
  }
  // the roll still unwinding (cream-grey outside), or the whole furled bunch before the reveal
  if (u < 1) {
    const r = 16 + 40 * (1 - u), dr = flagDy(vis, lt, amp, lift);
    if (u > 0.02) {
      rrect(vis - r * 0.7, dr - 14, r * 1.5, FH + 28, r * 0.7, P.mix(CLOTH, CLOTH_DK, 0.3));
      rrect(vis - r * 0.7 + 4, dr - 10, r * 1.1, FH + 20, r * 0.55, CLOTH);
      ctx.strokeStyle = CLOTH_DK; ctx.lineWidth = 5; for (let k = 1; k < 5; k++) { const yy = dr + (k * FH) / 5; ctx.beginPath(); ctx.moveTo(vis - r * 0.6, yy); ctx.quadraticCurveTo(vis, yy + 12, vis + r * 0.7, yy - 4); ctx.stroke(); }
    }
    if (u < 0.25) { ctx.save(); ctx.globalAlpha *= clamp(1 - u * 4); bunch(-8, -10, 1, lt, { len: FH + 20 }); ctx.restore(); }
  }
  // the fist on the stick, sleeve trailing off to the lower left
  if (o.fist !== false) {
    const fy = FH + 150;
    poly([[-150, fy - 70], [-900, fy + 330], [-900, fy + 620], [-120, fy + 120]], KHADI);
    poly([[-150, fy - 70], [-900, fy + 330], [-900, fy + 380], [-160, fy - 20]], P.mix(KHADI, '#8A7E6A', 0.35)); // fold
    fist(-8, fy, 1, { open: o.open || 0, sq: o.sq || 0 });
  }
  ctx.restore();
}

// ---------- b1 pieces ----------
function station(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = P.mix(WASH, '#5A4A3E', 0.3); ctx.fillRect(-390, -22, 780, 26);
  ctx.fillStyle = WASH; ctx.fillRect(-360, -235, 720, 215);
  ctx.fillStyle = P.mix(WASH, '#6B5A48', 0.5); ctx.fillRect(-340, -205, 680, 186); // shaded verandah
  ctx.fillStyle = '#2A211C'; ctx.fillRect(-54, -170, 108, 150); // doorway
  for (const wx of [-230, 230]) { ctx.fillStyle = '#4F6B5A'; ctx.fillRect(wx - 46, -160, 92, 110); ctx.fillStyle = '#3B5244'; ctx.fillRect(wx - 3, -160, 6, 110); }
  for (let i = 0; i < 8; i++) { const px = -334 + i * (668 / 7); ctx.fillStyle = WASH; ctx.fillRect(px - 15, -214, 30, 196); }
  // hipped red-tile roof with a front gable and a BLANK board
  poly([[-410, -228], [-300, -370], [300, -370], [410, -228]], TILE);
  ctx.strokeStyle = P.mix(TILE, '#000', 0.25); ctx.lineWidth = 5; for (let k = 1; k < 4; k++) { const yy = -228 - k * 35; ctx.beginPath(); ctx.moveTo(-410 + k * 27, yy); ctx.lineTo(410 - k * 27, yy); ctx.stroke(); }
  poly([[-180, -228], [0, -350], [180, -228]], P.mix(TILE, '#000', 0.12));
  ctx.fillStyle = WASH; ctx.fillRect(-120, -300, 240, 64); ctx.fillStyle = '#34443A'; ctx.fillRect(-108, -290, 216, 44); // blank board
  ctx.restore();
}
function lathiAngle(lt, hits, base, swing) { // raised at base; each hit whips to base + swing and recovers
  let a = base;
  for (const h of hits) { if (lt < h - 0.12) continue; const k = lt - (h - 0.12); a = k < 0.12 ? lerp(base, base + swing, eio(k / 0.12)) : k < 0.55 ? lerp(base + swing, base, eio((k - 0.12) / 0.43)) : base; if (k < 0.55) break; }
  return a;
}

export function buildB(add, cue) {
  // ================= b1: police station, lathi shadows fall =================
  const b1 = L(5), b2 = Wd('fell', 6) - 0.5, b3 = L(7) - 0.12, b4 = L(8) - 0.1, b5 = 28.04;
  const tL = Wd('lathis', 5) - b1, tC = Wd('came', 5) - b1, tD = Wd('down', 5) - b1, hits = [tL, tC, tD];
  cue(b1 + 0.03, 'whoosh', { gain: 0.14 });
  [0.45, 0.8, 1.15].forEach((k) => cue(b1 + k, 'tock', { gain: 0.16 }));
  cue(b1 + tL, 'slam', { gain: 0.5 }); cue(b1 + tL + 0.06, 'thud', { gain: 0.4 });
  cue(b1 + tC, 'thud', { gain: 0.45 });
  cue(b1 + tD, 'slam', { gain: 0.5 }); cue(b1 + tD + 0.04, 'rumble', { gain: 0.3, dur: 1.4 });
  const PO = [[250, 1110, 0.78, 1, 0.0], [430, 1170, 0.84, -1, 0.15], [660, 1160, 0.82, 1, 0.3], [850, 1100, 0.78, -1, 0.45]];
  add({ id: 'b1-station', at: b1, cam: [540, 1100], zoom: 0.035, note: 'winter dawn, dusty red-brown road before a squat whitewashed police station (red-tile roof, blank board); khaki red-turban silhouettes step out and raise lathis, their long shadows stretch down the road to the white marchers (backs to camera, Kumaran in front with the bunched cloth raised); on lathis/came/down the lathi SHADOWS whip across the marchers + dust bursts + shake (POLICE STATION)', draw: (lt, d) => {
    let sh = [0, 0]; for (const h of hits) { const s = P.shk(lt, h, 14, 0.4); sh = [sh[0] + s[0], sh[1] + s[1]]; }
    ctx.save(); ctx.translate(sh[0], sh[1]);
    P.bg(lt, { bands: [DUSTB, '#B5BEC4', '#D4C3B0', '#E8C6A4', PEACH], sun: [720, 520, 96], sunCol: '#FBE7C8', horizon: 900 });
    P.hills(860, P.mix(HILLC, PEACH, 0.35), 1.7, 70); P.hills(890, HILLC, 3.1, 50);
    // cotton bushes on the verge, far
    ctx.fillStyle = EARTH; ctx.fillRect(-300, 880, W + 600, H);
    poly([[470, 900], [610, 900], [1180, 1920], [-100, 1920]], ROAD);
    for (let i = 0; i < 10; i++) { const x = i < 5 ? 30 + i * 70 : 760 + (i - 5) * 70, y = 905 + rnd(i) * 30; oval(x, y, 30, 16, '#5E6B3A'); disc(x - 10, y - 10, 7, COT); disc(x + 12, y - 6, 6, COT); }
    station(540, 900, 0.85);
    // police step out of the doorway
    const pos = PO.map(([x, y, s, f, dl]) => { const k = eio(clamp((lt - dl) / 1.1)); return [lerp(540, x, k), lerp(890, y, k), lerp(0.36, s, k), f, k]; });
    // their opaque ground shadows (sun behind the station) + lathi shadows reaching for the marchers
    pos.forEach(([x, y, s, f, k], i) => {
      const len = 300 * s * 1.25, sx = x + (x - 720) * 0.25;
      poly([[x - 22 * s, y], [x + 22 * s, y], [sx + 40 * s, y + len], [sx - 40 * s, y + len]], GSH); oval(sx, y + len + 30 * s, 40 * s, 44 * s, GSH);
      const raise = clamp((lt - 0.9 - i * 0.08) / 0.5), a = lathiAngle(lt, hits.map((h) => h + i * 0.04), -0.2 * f, 1.25 * f) * raise;
      rodShadow(sx + 70 * s * f, y + len * 0.95, -a * 0.9 + (x - 540) * 0.0006, lerp(120, 330 * s * 2.6, raise), 26 * s + 8, 0.6 * clamp(k * 2));
    });
    pos.forEach(([x, y, s, f, k], i) => {
      const raise = clamp((lt - 0.9 - i * 0.08) / 0.5), a = lathiAngle(lt, hits.map((h) => h + i * 0.04), -0.2 * f, 1.25 * f);
      police(x, y + Math.abs(Math.sin(lt * 7 + i)) * -8 * (1 - k), s, lt, { flip: f < 0, pose: raise > 0.5 ? 'raise' : 'march', a: raise > 0.5 ? a * f : 0, col: P.mix(KHAKI, SHD, 0.18) });
    });
    // marchers, backs to camera; Kumaran in the middle, ahead, bunched cloth raised
    const M = [[170, 1760, 1.25], [930, 1780, 1.3], [370, 1690, 1.12], [740, 1700, 1.12]];
    const flinch = hits.reduce((s, h) => s + (lt >= h ? Math.max(0, 1 - (lt - h) / 0.35) : 0), 0);
    P.person(560, 1560 + flinch * 8, 1.0, { col: KHADI, pose: 'raise', t: lt });
    ctx.fillStyle = HAIR; disc(560, 1560 - 318 + flinch * 8, 30, HAIR);
    rrect(560 + 64, 1560 - 600 + flinch * 8, 14, 260, 7, STICK);
    bunch(571 + 60, 1560 - 610 + flinch * 8, 0.42, lt, { rot: 0.05 });
    M.forEach(([x, y, s], i) => { P.person(x, y + flinch * 10, s, { col: P.mix(KHADI, '#9C9384', 0.12), pose: 'stand', t: lt + i, flip: i % 2 === 1 }); disc(x, y - 318 * s + flinch * 10, 30 * s, HAIR); });
    // the lathi shadows also fall across the marchers' backs (translucent, on top) + dust at their feet
    pos.forEach(([x, y, s, f], i) => { const a = lathiAngle(lt, hits.map((h) => h + i * 0.04), 0, 1.0 * f); if (Math.abs(a) > 0.08) rodShadow(x + (x - 720) * 0.25 + 70 * s * f, y + 600 * s, -a * 1.1, 900, 40, 0.55 * clamp(Math.abs(a) * 2)); });
    hits.forEach((h, i) => { dustCloud(380 + i * 160, 1600, lt, h + 0.02, { r: 240, n: 11 }); dustCloud(620 - i * 60, 1520, lt, h + 0.08, { r: 160, n: 8, s: 0.8 }); });
    P.tag('POLICE STATION', 540, 230, lt, 0.25, { bg: '#7A2A26', size: 56 });
    ctx.restore();
    P.vignette(0.3); P.grain(); P.border();
  } });

  // ================= b2: top-down, he falls, dust ring, cloth by his head =================
  const tF = Wd('fell', 6) - b2;
  cue(b2 + 0.04, 'whoosh', { gain: 0.12 });
  cue(b2 + tF + 0.02, 'thud', { gain: 0.6 }); cue(b2 + tF + 0.05, 'rumble', { gain: 0.35, dur: 1.8 });
  add({ id: 'b2-fall', at: b2, cam: [560, 900], zoom: 0.03, note: 'top-down dusty red-brown road: the faceless white khadi figure tips and falls flat, a dust ring bursts out, the bunched cream-grey cloth lands beside his head still in his dark fist; standing police shadows at the top edge, lathi shadows sweep over (HE FELL). No blood.', draw: (lt, d) => {
    const imp = tF + 0.04, k = eio(clamp((lt - (imp - 0.32)) / 0.32)) ** 1.4;
    const [sx, sy] = P.shk(lt, imp, 16, 0.45); ctx.save(); ctx.translate(sx, sy);
    ground(4);
    // footprints in the dust
    for (let i = 0; i < 9; i++) oval(150 + i * 95 + rnd(i) * 30, 1380 + (i % 2) * 40, 18, 32, P.mix(EARTH, SHD, 0.22), 0.3);
    // standing police shadows from the top edge (sun behind them)
    const PS = [[170, 120, 0.25], [520, 60, -0.05], [880, 140, -0.3]];
    PS.forEach(([x, y, r]) => { oval(x, y - 120, 150, 110, GSH, r); oval(x - 60, y - 10, 46, 70, GSH, r); oval(x + 60, y - 10, 46, 70, GSH, r); }); // police: shoulder + leg shadows at the top edge
    // the figure: pivots at the feet; upright = foreshortened + a long shadow, then flat
    const fx = 640, fy = 1180, rot = -0.55, sc = lerp(1.22, 1, k), ax = lerp(0.3, 1, k);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
    ctx.save(); ctx.globalAlpha = 0.45 * (1 - k); ctx.fillStyle = SHD; ctx.beginPath(); ctx.ellipse(0, 280 * (1 - k), 60, 280 * (1 - k) + 10, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.scale(sc, sc * ax);
    oval(-22, 0, 20, 28, SKIN); oval(22, 0, 20, 28, SKIN);
    poly([[-58, -262], [58, -262], [52, -20], [-52, -20]], KHADI);
    ctx.strokeStyle = P.mix(KHADI, '#8A7E6A', 0.4); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -250); ctx.lineTo(4, -30); ctx.moveTo(-30, -200); ctx.lineTo(-24, -60); ctx.stroke();
    rrect(-68, -480, 136, 236, 48, KHADI);
    rrect(-104, -462, 38, 200, 19, KHADI); oval(-86, -252, 22, 26, SKIN);
    ctx.strokeStyle = KHADI; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(52, -455); ctx.lineTo(lerp(70, 118, k), lerp(-560, -650, k)); ctx.stroke();
    disc(0, -540, 52, HAIR);
    ctx.restore();
    // fist + bunched cloth beside his head (in screen space so the cloth lies flat on the ground)
    const hp = [fx + Math.sin(-rot) * 0 + (lerp(70, 118, k) * Math.cos(rot) - lerp(-560, -650, k) * Math.sin(rot)) * sc, fy + (lerp(70, 118, k) * Math.sin(rot) + lerp(-560, -650, k) * Math.cos(rot)) * sc * lerp(0.3, 1, k)];
    ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(rot + 1.5);
    rrect(-8, -250, 16, 290, 8, STICK); bunch(0, -250, 0.5, lt, { len: 380 }); fist(0, 0, 0.42);
    ctx.restore();
    // dust ring at impact (no blood, no hit shown)
    P.burst(fx - 120, fy - 260, lt, imp, { col: '#E3C39C', r: 420, n: 16 });
    dustCloud(fx - 120, fy - 260, lt, imp, { r: 380, n: 16, sq: 0.8, dur: 1.4, rise: 0 });
    dustCloud(fx - 300, fy - 500, lt, imp + 0.1, { r: 220, n: 9, sq: 0.8, dur: 1.2, rise: 0 });
    // lathi shadows sweeping over (from the police shadows)
    PS.forEach(([x, y, r], i) => { const a = r + Math.sin(lt * 1.6 + i * 2.1) * 0.35 + (lt > imp - 0.4 && lt < imp + 0.2 ? (i - 1) * 0.6 : 0); rodShadow(x + 40, y - 60, -a, 900, 30, 0.6); });
    P.tag('HE FELL', 540, 250, lt, imp + 0.12, { bg: '#7A2A26', size: 64 });
    ctx.restore();
    P.vignette(0.35); P.grain(); P.border();
  } });

  // ================= b3: the fist on the dust, fingers stay closed =================
  const tN = Wd('never', 7) - b3;
  cue(b3 + 0.06, 'heartbeat', { gain: 0.22 }); cue(b3 + tN, 'heartbeat', { gain: 0.3 }); cue(b3 + tN + 0.85, 'heartbeat', { gain: 0.22 });
  add({ id: 'b3-fist', at: b3, cam: [520, 1000], zoom: 0.035, note: 'extreme close: the dark fist lying on the red-brown dust, gripping the short stick with the bunched cream-grey cloth (khadi sleeve from the lower left); lathi shadows keep sliding over it, dust specks drift; the fingers tighten on never (ACCOUNTS SAY / NEVER LET GO)', draw: (lt, d) => {
    const sq = clamp(1 - Math.abs(lt - tN - 0.15) / 0.35);
    ctx.save(); const fr = 0.22, fxs = 250 - 8 * Math.cos(fr) - (FH + 150) * Math.sin(fr), fys = 600 - 8 * Math.sin(fr) + (FH + 150) * Math.cos(fr);
    ctx.translate(600, 1080); ctx.scale(1.75, 1.75); ctx.translate(-fxs, -fys);
    flagScene(lt, { u: 0, sq, x: 250, y: 600, rot: fr });
    ctx.restore();
    // passing lathi shadows (slow sweeps across the frame)
    for (let i = 0; i < 3; i++) { const p = (lt * 0.34 + i * 0.37) % 1, x = lerp(-500, 1500, p); rodShadow(x, -200, -0.55 - i * 0.12, 2600, 70 - i * 14, 0.55); }
    // a police boot shadow edge at the top
    ctx.fillStyle = GSH; ctx.save(); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(900 + Math.sin(lt) * 10, 80, 260, 150, 0.2, 0, TAU); ctx.fill(); ctx.restore();
    motes(lt, 30, 9, 0.6);
    P.tag('ACCOUNTS SAY', 540, 250, lt, 0.2, { bg: '#5A4A3E', size: 54 });
    P.tag('NEVER LET GO', 560, 1360, lt, tN + 0.05, { bg: '#7A2A26', size: 64, rot: 0.03 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b4: the cloth unrolls into the flag; silent beat =================
  const tG = Wd('flag', 8) - b4;
  cue(b4 + 0.05, 'heartbeat', { gain: 0.16 });
  cue(b4 + tG - 0.06, 'swell', { gain: 0.42, dur: 0.6 });
  // (nothing between 27.04 and 28.04)
  add({ id: 'b4-flag', at: b4, cam: [540, 900], zoom: 0.03, note: 'quiet: the fist and the bunched cloth on the dust; on flag the fingers ease and the cloth UNROLLS across the dust into saffron / white / green bands (blank centre), lifting and rippling; camera pulls back (THE FLAG); SILENT BEAT 27.04-28.04: only the flag ripples', draw: (lt, d) => {
    const u = eio(clamp((lt - tG + 0.05) / 0.7)), pull = eio(clamp((lt - tG + 0.1) / 1.3));
    const z = lerp(1.45, 1.0, pull), fx = lerp(250, 540, pull), fy = lerp(1140, 900, pull);
    ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-fx, -fy);
    flagScene(lt, { u, open: clamp((lt - tG + 0.15) / 0.3) * 0.8, lift: clamp((lt - tG - 0.3) / 1.2) });
    ctx.restore();
    glow(560, 820, 700, '255,236,200', 0.25 * clamp((lt - tG) / 0.6));
    motes(lt, 22, 13, 0.45);
    P.tag('THE FLAG', 540, 260, lt, tG + 0.05, { bg: '#1F4F3A', size: 66 });
    P.vignette(0.32); P.grain(); P.border();
  } });

  // ================= b5: the order, the stamp: BANNED =================
  const tB = Wd('banned', 9) - b5;
  cue(b5 + 0.08, 'slide', { gain: 0.14, dur: 0.6 });
  cue(b5 + tB, 'slam', { gain: 0.55 }); cue(b5 + tB + 0.03, 'rumble', { gain: 0.25, dur: 1.2 });
  add({ id: 'b5-banned', at: b5, cam: [540, 860], zoom: 0.035, note: 'top-down dark teak desk in a lamp pool: a blank order paper (grey abstract strokes, a pencil sketch of the three-band flag, no letters); a khaki sleeve with a brass-and-wood rubber stamp slams down on banned, leaving a red prohibition ring over the sketch + burst + shake (BANNED)', draw: (lt, d) => {
    const imp = tB, [sx, sy] = P.shk(lt, imp, 18, 0.45); ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#3E2618'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = '#4E3220'; ctx.lineWidth = 6; for (let i = 0; i < 26; i++) { const y = i * 80 + rnd(i) * 30; ctx.beginPath(); ctx.moveTo(-50, y); ctx.bezierCurveTo(300, y + 30 * Math.sin(i), 700, y - 30, 1150, y + 10); ctx.stroke(); }
    glow(520, 820, 900, '243,210,122', 0.32);
    // inkpot + pen
    disc(900, 360, 70, '#1C1A22'); disc(900, 360, 40, '#2E2A36'); ctx.save(); ctx.translate(880, 600); ctx.rotate(0.5); rrect(-8, -170, 16, 300, 8, '#1C1A22'); ctx.restore();
    // the order paper
    const pin = eo(clamp(lt / 0.5));
    ctx.save(); ctx.translate(lerp(-300, 0, pin), 0); ctx.translate(520, 830); ctx.rotate(-0.06);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-300 + 16, -400 + 20, 600, 800);
    ctx.fillStyle = '#EFE8D6'; ctx.fillRect(-300, -400, 600, 800);
    // flag sketch (pencil outline, faint band washes, blank centre)
    const fx0 = -130, fy0 = -330, fw = 260, fh = 170;
    [SAFF, WHITE, GREEN].forEach((c, j) => { ctx.fillStyle = P.mix(c, '#EFE8D6', 0.45); ctx.fillRect(fx0, fy0 + (j * fh) / 3, fw, fh / 3); });
    ctx.strokeStyle = '#6A6458'; ctx.lineWidth = 4; ctx.strokeRect(fx0, fy0, fw, fh); ctx.beginPath(); ctx.moveTo(fx0 - 14, fy0 - 10); ctx.lineTo(fx0 - 14, fy0 + fh + 80); ctx.stroke();
    // abstract grey strokes (no letters)
    ctx.strokeStyle = '#A39C8E'; ctx.lineCap = 'round'; ctx.lineWidth = 12;
    for (let i = 0; i < 9; i++) { const y = -60 + i * 46, w = 470 - (i % 3) * 60 - (i === 8 ? 200 : 0); ctx.beginPath(); ctx.moveTo(-240, y); ctx.lineTo(-240 + w, y); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.strokeStyle = '#6A6458'; ctx.beginPath(); ctx.moveTo(60, 340); for (let i = 0; i <= 12; i++) ctx.lineTo(60 + i * 16, 340 + Math.sin(i * 1.7) * 14 - i); ctx.stroke(); // wavy mark
    // the red prohibition ring left by the stamp
    if (lt >= imp) {
      const a = clamp((lt - imp) / 0.05);
      ctx.save(); ctx.translate(fx0 + fw / 2, fy0 + fh / 2 + 10); ctx.rotate(0.08); ctx.globalAlpha = 0.9 * a; ctx.strokeStyle = INK; ctx.lineWidth = 24;
      ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-106, -106); ctx.lineTo(106, 106); ctx.stroke();
      ctx.globalAlpha = 0.35 * a; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 124, 0, TAU); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    // the stamp in a khaki sleeve: hovers, slams on 'banned', lifts away
    const cx = 520 + Math.cos(-0.06) * 0 - 0, cy = 830 - 330 + 95 + 10, down = lt < imp ? eio(clamp((lt - (imp - 0.16)) / 0.16)) ** 2 : 1, up = eio(clamp((lt - imp - 0.3) / 0.5));
    const hov = lerp(1, 0, down) + up * 1.2, sc = 1 + hov * 0.22, ox = hov * 70 + up * 200, oy = -hov * 140 - up * 260, ent = eo(clamp((lt - 0.1) / 0.55));
    ctx.save(); ctx.translate(lerp(500, 0, ent), lerp(-400, 0, ent));
    ctx.save(); ctx.globalAlpha = 0.35 * (1 - clamp(hov)); ctx.fillStyle = '#000'; oval(cx + 20 + hov * 120, cy + 30 + hov * 80, 140, 70, '#000'); ctx.restore();
    ctx.translate(cx + ox, cy + oy); ctx.scale(sc, sc);
    ctx.lineCap = 'butt'; ctx.strokeStyle = KHAKI; ctx.lineWidth = 150; ctx.beginPath(); ctx.moveTo(700, -700); ctx.quadraticCurveTo(380, -360, 120, -150); ctx.stroke();
    ctx.strokeStyle = P.mix(KHAKI, SHD, 0.3); ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(150, -270); ctx.lineTo(60, -150); ctx.stroke();
    oval(0, 0, 150, 60, '#6B4A2E'); oval(0, -14, 150, 56, '#8A6440'); rrect(-30, -140, 60, 130, 20, '#6B4A2E'); oval(0, -150, 62, 40, '#B08A3E'); // stamp base + handle
    oval(40, -120, 90, 60, SKIN); for (let i = 0; i < 3; i++) oval(-20 + i * 30, -90, 22, 36, SKIN); // dark fist on the handle
    ctx.restore();
    P.burst(520 - 0, 600, lt, imp, { col: INK, r: 330, n: 14 });
    P.flash(0.3 * clamp(1 - (lt - imp) / 0.25) * (lt >= imp ? 1 : 0), PEACH);
    P.tag('BANNED', 760, 1340, lt, imp + 0.06, { bg: INK, size: 78, rot: 0.05 });
    ctx.restore();
    P.vignette(0.45); P.grain(); P.border();
  } });
}
