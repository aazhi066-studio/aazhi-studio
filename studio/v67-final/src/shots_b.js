// v67 part B: lines 4-6 + silent beat 1 (L(4)=13.786 -> L(7)=23.881). AAZHI 38 #35 Kancheepuram: Bodhidharma, legend vs record.
// b1-wall    inside the cave, from behind: the monk sits cross-legged facing the rough rock wall, his still seated shadow on it;
//            through the cave mouth (right) the seasons pass in time-lapse (snow -> pink blossom -> orange leaves) and the light
//            on the wall shifts with them; a small cream YEAR counter (bottom-left) ticks 1 -> 9 (LEGEND SAYS, 9 YEARS).
// b2-zen     dawn over misty Song mountains: a big near peak, the small monk at its summit, a zig-zag path with a long line of
//            tiny student figures climbing toward him, mist rolling across; slow tilt up (ZEN, CHAN IN CHINA, FIRST TEACHER).
// b3-prince  warm light: the Kancheepuram silk panel on a plain wooden loom fills the frame; a wooden shuttle flies along the
//            weaving front while gold weft rows weave the faceless prince (HERE, A PALLAVA PRINCE?, POPULAR TRADITION).
//            SILENT BEAT 22.88-23.88: no cues, no new tags, the woven prince holds, one loose gold thread trembles, slow push.
// Rules: faceless figures, no religious symbols, no lettering except UPPERCASE tags (+ the year digit); deterministic (rnd only).
import * as P from './poster.js';
import { C, monk, rockWall, castShadow, mountains, silkLoom } from './shots_a.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const mix = P.mix;
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const fract = (v) => v - Math.floor(v);
function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
function ell(x, y, rx, ry, col, rot = 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); }
function stroke(pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
function glowB(x, y, r, hex, a) {
  if (a <= 0) return; const rgb = hexRgb(hex), g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.5, `rgba(${rgb},${clamp(a) * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
// colour picked along a list of stops by a continuous index (0..n-1)
function pickCol(cols, k) { const i = clamp(Math.floor(k), 0, cols.length - 2); return mix(cols[i], cols[i + 1], clamp(k - i)); }

// ======================================================================= b1: the cave wall, the seasons, the year counter
// season index 0 = winter (snow), 1 = spring (pink blossom), 2 = autumn (orange leaves)
const SEASON = {
  sky: [['#C9D6DE', '#E6ECEC'], ['#F4D3D6', '#FBEBDD'], ['#F0A35A', '#F7CF8E']],
  hill: ['#9FB0BC', '#9FB59E', '#B9774A'],
  light: ['#D6E4EC', '#F6CDD4', '#F2A050'],
  fall: ['#F4F6F2', '#F3A7BC', '#E0782E'],
};
const MOUTH = [[812, 300], [880, 236], [990, 214], [1120, 236], [1120, 1100], [990, 1112], [890, 1060], [836, 950], [806, 780], [796, 560]];
function caveMouth(lt, sk) {
  const si = Math.round(clamp(sk, 0, 2)), sc = (arr) => pickCol(arr, sk);
  ctx.save();
  ctx.beginPath(); MOUTH.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
  // sky
  const g = ctx.createLinearGradient(0, 220, 0, 1100); g.addColorStop(0, pickCol([SEASON.sky[0][0], SEASON.sky[1][0], SEASON.sky[2][0]], sk)); g.addColorStop(1, pickCol([SEASON.sky[0][1], SEASON.sky[1][1], SEASON.sky[2][1]], sk));
  ctx.fillStyle = g; ctx.fillRect(780, 200, 360, 920);
  // far peaks (misty) + near hill in season colour
  poly([[790, 760], [850, 640], [900, 700], [960, 560], [1030, 660], [1080, 600], [1130, 680], [1130, 1120], [790, 1120]], mix(C.mist[1], sc(SEASON.sky.map((s) => s[1])), 0.3));
  poly([[790, 900], [880, 830], [960, 870], [1040, 800], [1130, 850], [1130, 1120], [790, 1120]], sc(SEASON.hill));
  // snow cover on the hill in winter
  alpha(1 - clamp(sk * 1.5), () => poly([[790, 900], [880, 830], [960, 870], [1040, 800], [1130, 850], [1130, 880], [1040, 832], [960, 900], [880, 862], [790, 930]], C.snow));
  // a branch reaching into the mouth from the top-right, foliage per season
  const sw = Math.sin(lt * 1.6) * 4;
  stroke([[1130, 330], [1040, 380 + sw], [960, 400 + sw], [900, 440 + sw]], '#3A2A22', 14);
  stroke([[1040, 380 + sw], [1000, 330 + sw]], '#3A2A22', 8); stroke([[960, 400 + sw], [930, 470 + sw]], '#3A2A22', 7);
  const fol = [[1080, 360], [1040, 372], [1002, 334], [980, 392], [940, 410], [905, 436], [930, 466], [1015, 352], [1060, 340], [960, 380]];
  fol.forEach(([x, y], i) => {
    const yy = y + sw;
    alpha(1 - clamp(sk * 1.6), () => ell(x, yy - 8, 20, 9, C.snow));                       // snow on the twigs
    alpha(clamp(1 - Math.abs(sk - 1) * 1.6), () => ell(x + (i % 3) * 6, yy + (i % 2) * 8, 17, 15, i % 2 ? '#F3A7BC' : '#F8C6D2')); // blossom
    alpha(clamp((sk - 1.4) * 1.8), () => ell(x + (i % 3) * 6, yy + (i % 2) * 8, 18, 12, i % 2 ? '#E0782E' : '#C9562A', 0.5)); // leaves
  });
  ctx.restore();
  // falling things blow in from the mouth and drift into the cave (left), fading
  for (let i = 0; i < 46; i++) {
    const sp = 0.18 + rnd(i * 2.1) * 0.22, u = fract(rnd(i * 5.7) + lt * sp);
    const x = 1080 - u * (360 + rnd(i) * 360) + Math.sin(lt * 2 + i) * 14, y = 260 + rnd(i * 3.3) * 520 + u * 520;
    const a = (1 - u) * (x > 790 ? 1 : 0.7);
    const kind = si; const col = SEASON.fall[kind];
    alpha(a, () => {
      if (kind === 0) ell(x, y, 5, 5, col);
      else if (kind === 1) ell(x, y, 8, 5, col, lt * 3 + i);
      else ell(x, y, 10, 5, col, lt * 4 + i);
    });
  }
  // the rock rim around the mouth (dark lip so it reads as an opening in the wall)
  ctx.save(); ctx.strokeStyle = C.caveDark; ctx.lineWidth = 26; ctx.lineJoin = 'round';
  ctx.beginPath(); MOUTH.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke(); ctx.restore();
  poly([[796, 560], [806, 780], [836, 950], [890, 1060], [870, 1100], [790, 1000], [770, 760], [778, 560]], mix(C.rock[0], C.caveDark, 0.4));
}
function yearCounter(x, y, lt, t0, n) {
  const k = P.pop(lt, t0); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(k, k);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(-88 + 8, -96 + 10, 176, 192, 14); ctx.fill();
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.roundRect(-88, -96, 176, 192, 14); ctx.fill();
  ctx.strokeStyle = C.crimson; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.roundRect(-74, -82, 148, 164, 8); ctx.stroke(); ctx.setLineDash([]);
  P.title('YEAR', 0, -52, 30, C.crimson, { shadow: null, track: 4 });
  // the digit flips in (small drop) on each tick
  const ph = fract(n.f);
  const drop = n.v > 1 && n.v < 9 ? eo(clamp(ph * 4)) : 1;
  P.title(String(n.v), 0, 18 - (1 - drop) * 18, 96, C.ink, { shadow: null, track: 0, a: 0.4 + 0.6 * drop });
  // nine pips fill along the bottom
  for (let i = 0; i < 9; i++) ell(-56 + i * 14, 70, 5, 5, i < n.v ? C.crimson : '#CDBF9F');
  ctx.restore();
}
function drawB1(lt, d) {
  const tFor = Wd('for', 4) - L(4), tEnd = Wd('years', 4) + 0.6 - L(4), tNine = Wd('nine', 4) - L(4);
  // seasons: winter -> spring -> autumn over the shot; faster while the years tick
  const sk = clamp(lt / (tEnd + 0.2) * 2, 0, 2);
  const lightCol = pickCol(SEASON.light, sk);
  rockWall(lt, { light: { x: 930, y: 620 }, lightCol, pan: -lt * 5 });
  caveMouth(lt, sk);
  // a soft beam of seasonal light from the mouth across the wall
  const bm = ctx.createLinearGradient(806, 0, 120, 0); bm.addColorStop(0, `rgba(${hexRgb(lightCol)},0.22)`); bm.addColorStop(1, `rgba(${hexRgb(lightCol)},0)`);
  ctx.save(); ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(806, 330); ctx.lineTo(806, 1030); ctx.lineTo(60, 1330); ctx.lineTo(40, 480); ctx.closePath(); ctx.fill(); ctx.restore();
  // the monk's still seated shadow on the wall (light from the mouth throws it a little left)
  castShadow('monk', 400, 1312, 1.02, lt, { pose: 'sit', a: 0.52, skew: 0.14 });
  // cave floor: a low dark ledge the monk sits on
  poly([[-300, 1330], [300, 1300], [760, 1316], [1380, 1290], [1380, 2200], [-300, 2200]], mix(C.caveDark, C.rock[0], 0.35));
  poly([[-300, 1330], [300, 1300], [760, 1316], [1380, 1290], [1380, 1312], [760, 1338], [300, 1322], [-300, 1352]], mix(C.rock[1], lightCol, 0.25));
  // the monk, from behind, warm rim from the mouth side
  monk(470, 1418, 0.92, lt, { pose: 'sit', back: true, staff: false, tint: [mix(lightCol, C.caveDark, 0.5), 0.12] });
  // year counter: 1 -> 9 between 'for' and 'years'+0.6
  const f = 8 * seg(lt, tFor, tEnd), v = 1 + Math.min(8, Math.floor(f + 1e-6));
  yearCounter(150, 1230, lt, tFor - 0.15, { v, f });
  P.tag('LEGEND SAYS', 440, 230, lt, 0.08, { size: 62, bg: C.ink, fg: C.mouth, rot: -0.04 });
  P.tag('9 YEARS', 470, 380, lt, tNine, { size: 84, bg: C.crimson, rot: 0.03 });
  P.vignette(0.4);
}

// ======================================================================= b2: the first teacher on the mountain
const PEAKC = mix(C.mist[0], C.pine, 0.55);
const PEAK = [[-300, 1440], [40, 1260], [240, 1110], [420, 950], [560, 810], [668, 724], [720, 698], [770, 716], [860, 790], [1000, 930], [1400, 1110], [1400, 2200], [-300, 2200]];
const PATH = [[150, 1520], [600, 1420], [290, 1310], [630, 1205], [380, 1100], [660, 998], [540, 905], [690, 800], [720, 700]];
function pathPt(u) {
  const segs = PATH.length - 1, lens = []; let tot = 0;
  for (let i = 0; i < segs; i++) { const l = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); lens.push(l); tot += l; }
  let r = clamp(u) * tot;
  for (let i = 0; i < segs; i++) { if (r <= lens[i] || i === segs - 1) { const k = clamp(r / lens[i]); return [lerp(PATH[i][0], PATH[i + 1][0], k), lerp(PATH[i][1], PATH[i + 1][1], k), PATH[i + 1][0] > PATH[i][0] ? 1 : -1]; } r -= lens[i]; }
  return PATH[PATH.length - 1];
}
function student(x, y, s, lt, i, dir) {
  // tiny faceless climber: grey-ochre robe, shaved head, a stepping bob; seen walking along the path
  const bob = Math.abs(Math.sin(lt * 5 + i * 1.3)) * 3 * s, st = Math.sin(lt * 5 + i * 1.3);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(dir * s, s);
  stroke([[-3, -14], [-3 - st * 6, 0]], mix(C.skin, '#000', 0.25), 5); stroke([[3, -14], [3 + st * 6, 0]], C.skin, 5);
  poly([[-10, -48], [9, -48], [14, -12], [-13, -12]], C.student);
  poly([[2, -48], [9, -48], [14, -12], [6, -12]], mix(C.student, '#3A2A1A', 0.35));
  ell(1, -56, 8, 9, C.skin);
  ctx.restore();
}
function drawB2(lt, d) {
  const tZ = Wd('Zen', 5) - L(5), tF = Wd('first', 5) - L(5);
  const tilt = 80 * eio(clamp(lt / d));     // camera tilts up: the scene drifts down a little
  ctx.save(); ctx.translate(0, tilt);
  mountains(lt + 6, { sky: 'dawn', horizon: 1180, sun: [905, 430, 105], pan: lt * 6 });
  // the near peak: lit left face, shaded right face
  poly(PEAK, PEAKC);
  poly([[720, 698], [770, 716], [860, 790], [1000, 930], [1400, 1110], [1400, 2200], [760, 2200], [700, 1300], [690, 900]], mix(C.pine, C.ink, 0.25));
  poly([[-300, 1440], [40, 1260], [240, 1110], [420, 950], [560, 810], [668, 724], [720, 698], [640, 880], [520, 1100], [330, 1360], [100, 1640], [-300, 1800]], mix(PEAKC, C.dawn[1], 0.22));
  // a few pine clumps on the slopes
  for (const [x, y, s] of [[110, 1300, 1], [820, 930, 0.8], [940, 1060, 1.1], [470, 1010, 0.6]]) {
    for (let k = 0; k < 3; k++) { const px = x + k * 26 * s, ph = (64 + rnd(x + k) * 30) * s; for (let j = 0; j < 3; j++) { const w = (20 - j * 5) * s, yy = y - j * ph * 0.26; poly([[px - w, yy], [px, yy - ph * 0.5], [px + w, yy]], C.pine); } }
  }
  // the zig-zag path (worn pale earth)
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = mix(C.dawn[0], C.earth, 0.25); ctx.lineWidth = 20; ctx.beginPath(); PATH.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.strokeStyle = mix(C.dawn[0], '#FFFFFF', 0.3); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  // the long line of tiny students climbing toward him
  const N = 26;
  for (let i = N - 1; i >= 0; i--) {
    const u = 0.04 + (i / N) * 0.84 + lt * 0.012;
    if (u > 0.9) continue;
    const [x, y, dir] = pathPt(u), sc = lerp(0.55, 1.25, clamp((y - 700) / 820));
    student(x, y - 4, sc, lt, i, dir);
  }
  // the small monk at the summit, facing the climbers
  monk(722, 700, 0.3, lt, { pose: 'stand', staff: true, tint: [C.dawn[1], 0.1] });
  // rolling mist across the slopes
  for (let i = 0; i < 7; i++) {
    const x = fract(rnd(i * 3.7) + lt * (0.02 + i * 0.004)) * (W + 900) - 450, y = 880 + i * 95 + Math.sin(lt * 0.7 + i) * 10;
    alpha(0.38, () => { for (let k = 0; k < 4; k++) ell(x + k * 120, y + (k % 2) * 16, 170, 40, '#EEF0EA'); });
  }
  ctx.restore();
  P.tag('ZEN', 230, 250, lt, tZ + 0.02, { size: 110, bg: C.crimson, rot: -0.04 });
  P.tag('CHAN IN CHINA', 640, 260, lt, tZ + 0.3, { size: 38, bg: C.ink, fg: C.cream, rot: 0.03 });
  P.tag('FIRST TEACHER', 560, 420, lt, tF, { size: 60, bg: C.silk.gold, fg: C.ink, rot: -0.02 });
  P.vignette(0.32);
}

// ======================================================================= b3: the silk weaves the prince
const LX = 110, LY = 170, LW = 860, LH = 1250;
const B3PASS = 0.3;   // seconds per shuttle pass
function shuttle(x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ell(4, 8, 64, 10, 'rgba(30,10,10,0.35)');
  poly([[-70, 0], [-40, -15], [40, -15], [74, 0], [40, 14], [-40, 14]], C.wood);
  poly([[-70, 0], [-40, -15], [40, -15], [74, 0]], mix(C.wood, '#FFFFFF', 0.18));
  ell(0, 0, 24, 8, C.silk.gold); ell(0, -2, 14, 4, '#F4D27A');
  ctx.restore();
}
function drawB3(lt, d) {
  const tH = Wd('Here', 6) - L(6), tP = Wd('prince', 6) - L(6), tW = Wd('Kancheepuram', 6) + 0.4 - L(6), tS = Le(6) - L(6);
  const weave = clamp(lt / tW);
  // silent beat: an extra slow push toward the woven figure
  const push = 1 + 0.03 * eio(seg(lt, tS, d));
  ctx.save(); ctx.translate(540, 820); ctx.scale(push, push); ctx.translate(-540, -820);
  // warm room light behind the loom
  P.bg(lt, { bands: ['#7A2A22', '#A8492C', '#C9733A', '#E2A55A'], sun: null, horizon: 1900 });
  glowB(540, 700, 900, C.mouth, 0.45);
  // loom frame: two posts, the warp beam above, the cloth beam below
  ctx.fillStyle = mix(C.wood, C.ink, 0.25); ctx.fillRect(LX - 48, 100, 34, 1500); ctx.fillRect(LX + LW + 14, 100, 34, 1500);
  ctx.fillStyle = C.wood; ctx.fillRect(LX - 60, LY - 52, LW + 120, 40); ctx.fillRect(LX - 60, LY + LH + 6, LW + 120, 40);
  ctx.fillStyle = mix(C.wood, '#FFFFFF', 0.15); ctx.fillRect(LX - 60, LY - 52, LW + 120, 8); ctx.fillRect(LX - 60, LY + LH + 6, LW + 120, 8);
  // warp threads running up into the beam
  ctx.fillStyle = 'rgba(240,200,170,0.35)'; for (let x = LX + 10; x < LX + LW; x += 18) ctx.fillRect(x, LY - 14, 2, 16);
  // the panel + warp, then the woven figure only below the weaving front (the unwoven part of the image stays hidden)
  const r = silkLoom(LX, LY, LW, LH, lt, { weave, image: 'none' });
  const fellY = LY + LH * (1 - weave);
  if (weave > 0) { ctx.save(); ctx.beginPath(); ctx.rect(LX - 20, fellY, LW + 40, LH + 40); ctx.clip(); silkLoom(LX, LY, LW, LH, lt, { weave, image: 'prince' }); ctx.restore(); }
  // the shuttle flies along the weaving front while weaving
  if (lt < tW + 0.05) {
    const ph = lt / B3PASS, k = fract(ph), dir = Math.floor(ph) % 2 ? -1 : 1;
    const u = eio(k), sx = dir > 0 ? lerp(LX + 60, LX + LW - 60, u) : lerp(LX + LW - 60, LX + 60, u);
    const fy = r && r.fellY != null ? r.fellY : fellY;
    // the gold weft thread trailing from the selvedge to the shuttle
    ctx.save(); ctx.strokeStyle = '#F2CF6A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dir > 0 ? LX + 60 : LX + LW - 60, fy); ctx.lineTo(sx, fy - 2); ctx.stroke(); ctx.restore();
    shuttle(sx, fy - 4, dir);
    glowB(sx, fy, 90, '#FFE6A8', 0.35);
  }
  // one loose gold thread hanging from the bottom of the woven figure; trembles in the silent beat
  const lk = seg(lt, tW - 0.2, tW + 0.4);
  if (lk > 0) {
    const tr = 4 + 10 * seg(lt, tS, tS + 0.3), x0 = 610, y0 = LY + LH * 0.9;
    ctx.save(); ctx.globalAlpha = lk; ctx.strokeStyle = C.silk.gold; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const u = i / 20, x = x0 + Math.sin(u * 7 + lt * 5.5) * tr * u + u * 26, y = y0 + u * 95 * lk; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  // a soft warm glint sweeps over the finished figure
  const gl = seg(lt, tW, tW + 1.2);
  if (gl > 0 && gl < 1) glowB(lerp(260, 820, gl), lerp(1100, 560, gl), 240, '#FFF0C0', 0.28 * Math.sin(gl * Math.PI));
  ctx.restore();
  P.tag('HERE', 250, 250, lt, tH + 0.02, { size: 72, bg: C.silk.green, rot: -0.04 });
  P.tag('A PALLAVA PRINCE?', 560, 395, lt, tP, { size: 64, bg: C.silk.gold, fg: C.ink, rot: 0.02 });
  P.tag('POPULAR TRADITION', 640, 500, lt, tP + 0.3, { size: 34, bg: C.ink, fg: C.cream, rot: -0.02 });
  P.vignette(0.38);
}

export function buildB(add, cue) {
  // ---------------- b1-wall
  const b1 = L(4);
  add({ id: 'b1-wall', at: b1, cam: [520, 1000], zoom: 0.035, note: 'inside the cave, from behind: the monk sits cross-legged facing the rough rock wall, his still seated shadow on it; through the cave mouth (right) the seasons pass: snow, pink blossom, orange leaves, the light on the wall shifting; a cream YEAR counter ticks 1 -> 9 (LEGEND SAYS, 9 YEARS)', draw: (lt, d) => {
    drawB1(lt, d); P.grain(); P.border();
  } });
  const tFor = Wd('for', 4), tEnd = Wd('years', 4) + 0.6;
  for (let k = 0; k <= 8; k++) cue(tFor + (k / 8) * (tEnd - tFor) + (k ? 0 : 0.02), 'tock', { gain: 0.28 });

  // ---------------- b2-zen
  const b2 = L(5);
  add({ id: 'b2-zen', at: b2, cam: [560, 820], zoom: 0.035, note: 'dawn over misty Song mountains: the small monk on the summit of a near peak, a long line of tiny faceless students (grey-ochre robes) climbing a zig-zag path toward him, mist rolling; slow tilt up (ZEN, CHAN IN CHINA, FIRST TEACHER)', draw: (lt, d) => {
    drawB2(lt, d); P.grain(); P.border();
  } });
  cue(Wd('Zen', 5) + 0.02, 'sparkle', { gain: 0.3 });
  cue(Wd('first', 5), 'swell', { gain: 0.3 });

  // ---------------- b3-prince (+ SILENT BEAT 1 at Le(6)..L(7): no cues, no new tags)
  const b3 = L(6);
  add({ id: 'b3-prince', at: b3, cam: [540, 820], zoom: 0.03, note: 'warm light: the Kancheepuram silk panel on a plain wooden loom fills the frame; a wooden shuttle flies along the weaving front and gold weft rows weave the faceless prince with a thin circlet (HERE, A PALLAVA PRINCE?, POPULAR TRADITION); silent beat: the woven prince holds, one loose gold thread trembles, slow push', draw: (lt, d) => {
    drawB3(lt, d); P.grain(); P.border();
  } });
  const tW = Wd('Kancheepuram', 6) + 0.4, silent0 = Le(6) - 0.05;
  for (let t = b3 + B3PASS; t < Math.min(tW, silent0); t += B3PASS) cue(t, 'tock', { gain: 0.14 });
  cue(Wd('prince', 6) + 0.02, 'swell', { gain: 0.3 });
}
