// v67 part C: lines 7-13 (L(7)=23.881 -> end 48.937). AAZHI 38 #35 Kancheepuram: Bodhidharma, legend vs record.
// c1-persian  dusk light on the cave wall: the small monk seated at the bottom (from behind); his shadow on the rock MORPHS
//             from 'monk' into the 'traveller' (long coat, tall cap) on 'calls'..'Persian' (THE OLDEST RECORD, small
//             YANG XUANZHI, 547 CE, A PERSIAN); 26.20-27.10: the traveller shadow holds, no new tags
// c2-south    simplified painted travel-poster map of Asia (flat land, teal sea, no borders, no names): two dashed roads draw
//             toward a gold dot in China: indigo over land from the far west, crimson by sea from the tip of South India; the
//             south road lights up on 'South' (ANOTHER EARLY WRITER, small TANLIN, 6TH CENTURY, A KING'S SON, FROM SOUTH INDIA,
//             note SIMPLIFIED MAP)
// c3-neither  the woven prince on the silk panel; on 'Neither' the gold threads unravel from the bottom and curl away
//             (NEITHER NAMES KANCHEEPURAM)
// c4-kungfu   rock wall: three kung-fu fighter shadows strike palms out in turn; on 'That' they fold down into a book shadow
//             (KUNG FU?)
// c4-book     dark desk under moonlight: a closed thread-bound book (blue cover, white stitches, NO letters) opens slowly to
//             blank pages (A BOOK OF THE 1600s, small YIJIN JING, ABOUT 1624); SILENT BEAT 37.32-38.22: pages settle, dust motes
// c5-real     dawn mountains: the monk walks away up a misty path (small, from behind), his long shadow behind him; an indigo
//             road from the west and a crimson road from the south meet under his feet (THE MONK WAS REAL, small MOST SCHOLARS,
//             BIRTHPLACE: STILL ARGUED); SILENT BEAT 41.31-42.20: he keeps walking into the mist
// c6-map      drawContinuity ep 35 (nocap), 35 / 38, NEXT STOP: CHENGALPATTU
// c7-ask      rock wall: TRAVELLER shadow (left) and PRINCE shadow (right), the small seated monk between them from behind;
//             each brightens on its word (PERSIAN MONK?, TAMIL PRINCE?, YOU DECIDE)
// c8-loop     a1Hook preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless figures, no religious symbols, no lettering on book or map, no borders. Deterministic (rnd only).
import * as P from './poster.js';
import { C, monk, rockWall, castShadow, mountains, silkLoom, a1Hook } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const INK = C.ink, CREAM = C.cream, CRIMSON = C.crimson;
const fract = (v) => v - Math.floor(v);
// grain + border at the identity transform (same as part A), so a cut's camera never moves the poster frame
function fin() { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); P.grain(); P.border(); ctx.restore(); }

// ---------- local shapes ----------
function glow(x, y, r, col, a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// a polyline drawn to progress p (0..1) along its length, dashed
function pathTo(pts, p, col, w, dash = [w * 1.6, w * 1.2], a = 1) {
  if (p <= 0) return null;
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let rem = tot * clamp(p), end = pts[0];
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const k = Math.min(1, rem / seg[i - 1]);
    end = [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
    ctx.lineTo(end[0], end[1]); rem -= seg[i - 1];
  }
  ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  return end;
}
// smooth a sparse polyline (Catmull-Rom sampled) so the roads curve gently
function smooth(pts, n = 8) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// --- simplified Asia (lon/lat -> frame). No borders, no names. ---
const MX = (lon) => 40 + (lon - 44) * 12.5, MY = (lat) => 600 + (50 - lat) * 12.5;
const M = (a) => a.map(([lo, la]) => [MX(lo), MY(la)]);
const ASIA = M([[20, 90], [140, 90], [140, 46], [133, 43], [129, 41], [126, 39], [122, 40.5], [119, 38.5], [121.5, 36.8], [120.5, 34],
  [121.8, 31], [121, 28], [119.5, 25.5], [117, 23.4], [114, 22.3], [110.5, 21], [108.5, 21.5], [107.5, 18.5], [109.2, 15], [109, 11.8],
  [106.5, 9.2], [105, 8.8], [104.8, 10.5], [102.5, 12.5], [101, 13.5], [99.8, 11], [100.2, 7], [102, 5.8], [103.5, 4], [104.2, 1.4],
  [103.4, 1.3], [101.2, 2.9], [100.3, 5.3], [98.3, 8.2], [98.6, 12.5], [97.6, 16.4], [94.5, 16.2], [94, 19.5], [92.3, 21.4],
  [91.5, 22.6], [90, 21.8], [88.5, 21.8], [86.8, 21.2], [85.2, 19.6], [82.3, 17], [80.3, 15.5], [80.2, 13.3], [79.8, 10.3], [78.9, 9.2],
  [77.5, 8.1], [76.3, 9.6], [74.9, 12.8], [73.4, 16.3], [72.8, 19.2], [72.7, 21.2], [70.2, 20.9], [68.8, 22.4], [67.3, 24.6], [66.4, 25.4],
  [61.6, 25.2], [57.3, 25.8], [56.3, 27.1], [54, 26.6], [51.5, 27.9], [50.2, 30], [48.6, 30], [48.4, 28.4], [50.2, 26.1], [51.6, 24.2],
  [54.4, 24.2], [56.1, 26.2], [56.3, 24.8], [57.8, 23.5], [59.8, 22.4], [57.8, 19], [55.1, 17.2], [52.2, 15.6], [48.7, 14], [45, 12.9],
  [43.4, 12.7], [20, 12]]);
const ISLANDS = [
  M([[79.9, 9.8], [81.2, 8.5], [81.9, 7.3], [81.3, 6.2], [80.2, 6], [79.8, 7.5]]), // Sri Lanka
  M([[95.3, 5.6], [97.5, 5.2], [100.4, 2.2], [104.6, -2.3], [106, -3.2], [105.8, -5.8], [104.5, -5.6], [102.3, -4], [100.3, -1], [98.6, 1.7]]), // Sumatra
  M([[105.2, -6.8], [108.3, -6.3], [111, -6.4], [114.6, -7.7], [114.4, -8.7], [110.5, -8.2], [106.4, -7.4]]), // Java
  M([[109, 1.5], [109.6, -1.2], [110.5, -3], [114.5, -3.9], [116.3, -3.5], [116.8, -1], [118, 1], [119, 5], [117.2, 7], [115.6, 5.2], [113, 3.2], [111, 1.8]]), // Borneo
  M([[108.6, 19.2], [109.5, 20.1], [110.9, 20], [111, 19.6], [110.2, 18.3], [109.2, 18.4]]), // Hainan
  M([[120.1, 23], [121, 25.2], [121.9, 25], [121, 22], [120.7, 22]]), // Taiwan
  M([[119.5, 18.5], [122, 18.5], [122.5, 16], [121.2, 14], [124, 13], [126, 9], [125, 6], [122, 7], [120.5, 10.5], [119.8, 14.5]]), // Philippines (rough)
];
const WEST_ROAD = smooth(M([[52.5, 32.5], [58.5, 36.5], [63.5, 37.3], [69, 39.6], [75.8, 39.5], [82, 41.6], [89, 42.8], [95, 40.5], [100.5, 37.5], [104, 36], [108, 34.4], [112.4, 34.6]]));
const SOUTH_ROAD = smooth(M([[79.8, 12.8], [80.6, 11.2], [81.6, 9.6], [83.2, 6.2], [88, 5.2], [93, 5.4], [97, 6.2], [99.8, 4.2], [101.8, 2.3], [104.5, 1.8], [106, 5.5], [108, 9.5], [110.8, 13.5], [113.2, 18.5], [113.7, 22.6], [113.5, 26.5], [113, 30.5], [112.4, 34.6]]));
const CHINA_DOT = [MX(112.4), MY(34.6)];
function poly(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
function asiaMap(lt) {
  // sea: flat teal bands
  ctx.fillStyle = C.sea[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = P.mix(C.sea[0], C.sea[1], 0.5);
  for (let i = 0; i < 9; i++) { const y = 900 + i * 70 + Math.sin(lt * 0.8 + i) * 6; ctx.fillRect(-300, y, W + 600, 10); }
  // soft shelf around the land (offset copy, lighter sea)
  ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(6, 10); poly(ASIA, C.sea[1]); ISLANDS.forEach((p) => poly(p, C.sea[1])); ctx.restore();
  // land: warm flat gouache, deeper ochre band for the high plateau, misty peaks, pine dots: no borders
  const land = '#E3C893';
  poly(ASIA, land); ISLANDS.forEach((p) => poly(p, land));
  ctx.save(); ctx.beginPath(); ASIA.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.clip();
  // plateau + mountain belt
  poly(M([[71, 37.5], [80, 36], [88, 33.5], [96, 31.5], [101, 33], [99, 37], [90, 38.5], [80, 39], [73, 39.5]]), '#D3B07C');
  ctx.fillStyle = C.mist[1];
  for (let i = 0; i < 16; i++) {
    const lo = 72 + i * 1.75, la = 36 - i * 0.42 + Math.sin(i * 1.7) * 0.6, x = MX(lo), y = MY(la), h = 34 + rnd(i * 3.3) * 26;
    ctx.beginPath(); ctx.moveTo(x - 26, y + 10); ctx.lineTo(x, y - h); ctx.lineTo(x + 26, y + 10); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = C.snow;
  for (let i = 0; i < 16; i += 2) { const lo = 72 + i * 1.75, la = 36 - i * 0.42 + Math.sin(i * 1.7) * 0.6, x = MX(lo), y = MY(la), h = 34 + rnd(i * 3.3) * 26; ctx.beginPath(); ctx.moveTo(x - 9, y - h + 12); ctx.lineTo(x, y - h); ctx.lineTo(x + 9, y - h + 12); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// loose gold weft threads: rows below the unravel line pull out sideways and drift down/away as curls
function looseThreads(x, w, fy, fh, cut, u, lt) {
  if (u <= 0) return;
  const n = 34, fx = x + w / 2;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ry = fy - (i / n) * fh; const rel = clamp((ry - cut) / 220); if (rel <= 0) continue;
    const side = rnd(i * 3.1) > 0.5 ? 1 : -1, x0 = fx + (rnd(i * 5.3) - 0.5) * w * 0.28;
    const dx = side * rel * (160 + rnd(i * 7) * 300), dy = rel * (90 + rnd(i * 2) * 320);
    ctx.globalAlpha = clamp(1.3 - rel * 0.8);
    ctx.strokeStyle = i % 3 ? C.silk.gold : '#F0CF6A'; ctx.lineWidth = 5; ctx.beginPath();
    for (let k = 0; k <= 30; k++) {
      const q = k / 30, cx = x0 + dx * q + Math.sin(q * 10 + lt * 2 + i) * 34 * rel * q, cy = ry + dy * q * q + Math.cos(q * 10 + lt * 2 + i) * 26 * rel * q;
      k ? ctx.lineTo(cx, cy) : ctx.moveTo(cx, cy);
    }
    ctx.stroke();
  }
  // the bright fraying edge on the unravel line
  if (u < 1) { ctx.globalAlpha = 0.85; ctx.fillStyle = '#F0CF6A'; for (let i = 0; i < 18; i++) ctx.fillRect(fx - 230 + i * 26 + Math.sin(lt * 5 + i) * 4, cut - 2 + Math.sin(i * 2.3 + lt * 4) * 5, 16, 4); }
  ctx.restore();
}

// --- thread-bound book (top view). x = spine, y = centre, w x h = one page. open 0..1. No letters. ---
function book(x, y, w, h, open, lt, o = {}) {
  ctx.save();
  // soft shadow under the book
  ctx.globalAlpha = 0.45; ctx.fillStyle = '#05070F';
  const lw = w * Math.max(0, -Math.cos(open * Math.PI));
  ctx.beginPath(); ctx.roundRect(x - lw - 10 + 18, y - h / 2 + 22, w + lw + 20, h + 10, 8); ctx.fill(); ctx.globalAlpha = 1;
  // page block on the right (blank cream)
  const page = C.page;
  ctx.fillStyle = P.mix(page, '#8A7A5A', 0.35); ctx.fillRect(x, y - h / 2 + 4, w + 6, h); // page edges
  ctx.fillStyle = page; ctx.fillRect(x, y - h / 2, w, h);
  // faint fibre speckle (no lines, no letters)
  ctx.fillStyle = 'rgba(120,100,70,0.10)';
  for (let i = 0; i < 26; i++) ctx.fillRect(x + 20 + rnd(i * 4.1) * (w - 40), y - h / 2 + 20 + rnd(i * 2.7) * (h - 40), 4, 3);
  // fluttering top page during the settle (o.flutter 0..1)
  if (o.flutter > 0 && o.flutter < 1) {
    const f = Math.sin(o.flutter * Math.PI);
    ctx.fillStyle = P.mix(page, '#FFFFFF', 0.25); ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w * (1 - 0.55 * f), y - h / 2 - 30 * f); ctx.lineTo(x + w * (1 - 0.55 * f), y + h / 2 - 30 * f); ctx.lineTo(x, y + h / 2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // left page block once open (inside of the cover + first leaf)
  const k = Math.cos(open * Math.PI); // 1 closed (cover on the right) -> -1 open (cover on the left)
  if (k < 0) {
    const cw = w * -k;
    ctx.fillStyle = C.book; ctx.fillRect(x - cw - 8, y - h / 2 - 8, cw + 8, h + 16);
    ctx.fillStyle = page; ctx.fillRect(x - cw, y - h / 2, cw, h);
    ctx.fillStyle = 'rgba(120,100,70,0.10)';
    for (let i = 0; i < 20; i++) ctx.fillRect(x - cw + 20 + rnd(i * 5.3) * (cw - 40), y - h / 2 + 20 + rnd(i * 1.9) * (h - 40), 4, 3);
    // gutter shade
    const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0); g.addColorStop(0, 'rgba(60,40,20,0)'); g.addColorStop(0.5, 'rgba(60,40,20,0.35)'); g.addColorStop(1, 'rgba(60,40,20,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 40, y - h / 2, 80, h);
  } else {
    // the closed (or lifting) cover on the right: dark blue, white stitching along the spine edge
    const cw = w * k + 8;
    ctx.fillStyle = C.book; ctx.fillRect(x, y - h / 2 - 8, cw, h + 16);
    ctx.fillStyle = P.mix(C.book, '#000000', 0.25); ctx.fillRect(x, y - h / 2 - 8, 10 * k, h + 16);
    // stitching: holes along the spine, each thread loops over the spine edge; one long thread links them
    const sx = x + 30 * k, n = 5; ctx.strokeStyle = '#F4F1EA'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, y - h / 2 - 8); ctx.lineTo(sx, y + h / 2 + 8); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const yy = y - h / 2 + (i + 0.5) * (h / n);
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(sx, yy); ctx.stroke();
      ctx.fillStyle = '#0D1220'; ctx.beginPath(); ctx.arc(sx, yy, 4, 0, TAU); ctx.fill();
    }
    // corner loops (top + bottom)
    ctx.beginPath(); ctx.moveTo(x, y - h / 2 + 14); ctx.lineTo(sx, y - h / 2 + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + h / 2 - 14); ctx.lineTo(sx, y + h / 2 - 14); ctx.stroke();
    // moonlit sheen on the cover
    ctx.fillStyle = 'rgba(243,235,208,0.07)'; ctx.fillRect(x + cw * 0.45, y - h / 2 - 8, cw * 0.55, h + 16);
  }
  ctx.restore();
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── c1 the oldest record (line 7); 26.20-27.10 the traveller shadow holds, no new tags
  const t1 = L(7), tOld = Wd('oldest', 7) - t1, tCalls = Wd('calls', 7) - t1, tPer = Wd('Persian', 7) - t1;
  S('c1-persian', t1, { cam: [540, 900], zoom: 0.035, note: 'dusk light on the cave wall: small monk seated from behind at the bottom; his shadow on the rock morphs monk -> traveller (long coat, tall cap) on calls..Persian (THE OLDEST RECORD, YANG XUANZHI 547 CE, A PERSIAN); 26.20-27.10 holds, no new tags' }, (lt, d) => {
    rockWall(lt, { light: { x: 1000, y: 620 }, dark: 0.1 });
    // dusk wash from the cave mouth on the right
    glow(1080, 640, 900, C.dusk[2], 0.38);
    glow(1080, 420, 600, C.dusk[0], 0.25);
    glow(470, 820, 520, C.mouth, 0.22 * clamp((lt - tPer) / 0.4));
    const m = eio(clamp((lt - tCalls) / (tPer + 0.3 - tCalls)));
    castShadow('monk', 470, 1200, 1.0, lt, { a: 0.55, skew: -0.08, pose: 'sit', morph: { to: 'traveller', p: m } });
    monk(560, 1440, 0.5, lt, { pose: 'sit', back: true });
    P.vignette(0.4);
    P.tag('THE OLDEST RECORD', 540, 200, lt, tOld, { bg: INK, fg: CREAM, size: 56 });
    P.tag('YANG XUANZHI, 547 CE', 540, 305, lt, tOld + 0.3, { bg: CREAM, fg: INK, size: 32, rot: 0.02 });
    P.tag('A PERSIAN', 760, 470, lt, tPer, { bg: C.trav, size: 58, rot: 0.04 });
    fin();
  });
  cue(t1 + tOld, 'heartbeat', { gain: 0.3 });
  cue(t1 + tPer, 'thud', { gain: 0.4 });

  // ── c2 another early writer (line 8): the simplified Asia map, two roads to China
  const t2 = L(8), tAno = Wd('Another', 8) - t2, tKing = Wd('king', 8) - t2, tSou = Wd('South', 8) - t2;
  S('c2-south', t2, { cam: [700, 820], zoom: 0.035, note: 'simplified travel-poster map of Asia (flat land, teal sea, no borders/names): indigo road over land from the far west and crimson road by sea from the tip of South India draw to a gold dot in China; south road lights on South (ANOTHER EARLY WRITER, TANLIN 6TH CENTURY, A KING\'S SON, FROM SOUTH INDIA, SIMPLIFIED MAP)' }, (lt, d) => {
    asiaMap(lt);
    const pw = eio(clamp((lt - 0.2) / 2.0)), ps = eio(clamp((lt - 0.5) / (tSou + 0.6 - 0.5)));
    const lit = clamp((lt - tSou) / 0.3);
    pathTo(WEST_ROAD, pw, C.trav, 11, [18, 14], lerp(1, 0.55, lit));
    // south road: glow underlay once it lights
    if (lit > 0) pathTo(SOUTH_ROAD, ps, '#FFD9A0', 30, [], 0.45 * lit * (0.8 + 0.2 * Math.sin(lt * 6)));
    pathTo(SOUTH_ROAD, ps, lit > 0 ? P.mix(CRIMSON, '#FF5A4A', lit) : CRIMSON, lerp(11, 15, lit), [18, 14]);
    // start points
    ctx.fillStyle = C.trav; ctx.beginPath(); ctx.arc(WEST_ROAD[0][0], WEST_ROAD[0][1], 13 * P.pop(lt, 0.2), 0, TAU); ctx.fill();
    ctx.fillStyle = CRIMSON; ctx.beginPath(); ctx.arc(SOUTH_ROAD[0][0], SOUTH_ROAD[0][1], 13 * P.pop(lt, 0.5), 0, TAU); ctx.fill();
    // the gold dot (China)
    const [gx, gy] = CHINA_DOT;
    glow(gx, gy, 90, C.silk.gold, 0.5 + 0.15 * Math.sin(lt * 3));
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(gx + 3, gy + 4, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = C.silk.gold; ctx.beginPath(); ctx.arc(gx, gy, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(gx - 6, gy - 6, 6, 0, TAU); ctx.fill();
    P.burst(SOUTH_ROAD[0][0], SOUTH_ROAD[0][1], lt, tSou, { col: C.silk.gold, r: 110, n: 9 });
    P.vignette(0.3);
    P.tag('ANOTHER EARLY WRITER', 540, 200, lt, Math.max(tAno, 0.1), { bg: INK, fg: CREAM, size: 52 });
    P.tag('TANLIN, 6TH CENTURY', 540, 302, lt, tAno + 0.35, { bg: CREAM, fg: INK, size: 32, rot: 0.02 });
    P.tag("A KING'S SON", 560, 420, lt, tKing, { bg: C.silk.gold, fg: INK, size: 52, rot: 0.03 });
    P.tag('FROM SOUTH INDIA', 420, 1400, lt, tSou, { bg: CRIMSON, size: 48, rot: -0.03 });
    P.title('SIMPLIFIED MAP', 900, 1450, 22, CREAM, { shadow: INK, track: 2, a: 0.8 });
    fin();
  });
  cue(t2 + 0.2, 'slide', { gain: 0.35 });
  cue(t2 + tSou, 'swell', { gain: 0.3, dur: 1.6 });

  // ── c3 neither names Kancheepuram (line 9): the woven prince unravels
  const t3 = L(9), tNei = Wd('Neither', 9) - t3, tNam = Wd('names', 9) - t3, tEnd3 = Le(9) - t3;
  S('c3-neither', t3, { cam: [540, 820], zoom: 0.03, note: 'the silk panel from b3 (woven prince complete); on Neither the gold threads unravel from the bottom, curls drifting away (NEITHER NAMES KANCHEEPURAM)' }, (lt, d) => {
    ctx.fillStyle = '#2A1418'; ctx.fillRect(-300, -300, W + 600, H + 600);
    glow(540, 800, 900, '#F2C98A', 0.25);
    const u = clamp((lt - tNei - 0.15) / (tEnd3 - tNei - 0.15));
    const lx = 110, ly = 140, lw = 860, lh = 1300;
    // the cloth without the image, then the woven gold prince only ABOVE the unravel line (below it the crimson ground shows
    // again), then our own loose gold threads pulling away from that line
    const fh = lh * 0.72, fy = ly + lh * 0.9, cut = fy - u * (fh + 40);
    silkLoom(lx, ly, lw, lh, lt, { weave: 1, image: 'none' });
    ctx.save(); ctx.beginPath(); ctx.rect(lx - 20, ly - 20, lw + 40, cut - ly + 20); ctx.clip();
    silkLoom(lx, ly, lw, lh, lt, { weave: 1, image: 'prince' });
    ctx.restore();
    looseThreads(lx, lw, fy, fh, cut, u, lt);
    P.vignette(0.4);
    P.tag('NEITHER NAMES KANCHEEPURAM', 540, 205, lt, tNei, { bg: INK, fg: CREAM, size: 44 });
    fin();
  });
  cue(t3 + tNei, 'pop', { gain: 0.5 });
  cue(t3 + tNam, 'pop', { gain: 0.3 });

  // ── c4 kung fu? (line 10, first half): three fighter shadows strike, fold into a book shadow on 'That'
  const t4 = L(10), tKung = Wd('kung', 10) - t4, tThat = Wd('That', 10) - t4;
  const t4b = Wd('That', 10) + 0.75;
  const strikes = [0.08, 0.42, 0.76];
  S('c4-kungfu', t4, { cam: [540, 860], zoom: 0.03, note: 'rock wall: three kung-fu fighter shadows strike palms out in turn, on That they fold down into the shadow of a book (KUNG FU?)' }, (lt, d) => {
    rockWall(lt, { light: { x: 540, y: 1500 }, dark: 0.15 });
    glow(540, 1400, 800, C.mouth, 0.2);
    const f = eio(clamp((lt - tThat) / 0.6));
    // book shadow grows as the fighters fold down into it
    if (f > 0) {
      ctx.save(); ctx.globalAlpha = 0.55 * f; ctx.fillStyle = C.shadow;
      const bw = 300 * lerp(0.3, 1, f), bh = 400 * lerp(0.3, 1, f), by = 1000;
      ctx.beginPath(); ctx.moveTo(540 - bw, by - bh / 2 + 30); ctx.quadraticCurveTo(540 - bw / 2, by - bh / 2 - 10, 540, by - bh / 2 + 20);
      ctx.quadraticCurveTo(540 + bw / 2, by - bh / 2 - 10, 540 + bw, by - bh / 2 + 30); ctx.lineTo(540 + bw, by + bh / 2); ctx.quadraticCurveTo(540 + bw / 2, by + bh / 2 - 30, 540, by + bh / 2 - 10);
      ctx.quadraticCurveTo(540 - bw / 2, by + bh / 2 - 30, 540 - bw, by + bh / 2); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // three fighters stacked down the wall like the plates of a manual, all facing right (nobody faces anybody)
    const F = [[430, 650, 0.56], [430, 995, 0.56], [430, 1340, 0.56]];
    F.forEach(([x, y, s], i) => {
      const p = clamp((lt - strikes[i]) / 0.3) * (1 - 0.35 * clamp((lt - strikes[i] - 0.5) / 0.3));
      const fx = lerp(x, 540, f), sy = 1 - f, sx = 1 - 0.6 * f;
      if (sy <= 0.02) return;
      ctx.save(); ctx.translate(fx, lerp(y, 1060, f)); ctx.scale(sx, sy * (1 - 0.4 * f)); ctx.translate(-x, -y);
      castShadow('fighter', x, y, s, lt, { p, a: 0.55, skew: 0.05 });
      ctx.restore();
    });
    P.vignette(0.45);
    P.tag('KUNG FU?', 540, 230, lt, tKung, { bg: CRIMSON, size: 68 });
    fin();
  });
  strikes.forEach((s) => cue(t4 + s, 'whoosh', { gain: 0.3 }));
  cue(t4 + strikes[2] + 0.12, 'thud', { gain: 0.25 });

  // ── c4 the book (rest of line 10 + SILENT BEAT 37.32-38.22: pages settle, dust motes; no cues, no tags)
  const tBook = Wd('book', 10) - t4b, tSil = Le(10) - t4b;
  S('c4-book', t4b, { cam: [540, 1000], zoom: 0.035, note: 'dark desk under moonlight: closed thread-bound book (blue cover, white stitches, no letters) opens slowly to blank pages (A BOOK OF THE 1600s, YIJIN JING ABOUT 1624); silent beat: pages settle, dust motes' }, (lt, d) => {
    // night room: dark wall, plain window with the moon, a beam of light onto the desk
    ctx.fillStyle = C.night[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#1A2238'; ctx.fillRect(-300, -300, W + 600, 1030);
    ctx.fillStyle = C.night[1]; ctx.fillRect(700, 300, 260, 320);
    ctx.fillStyle = C.moon; ctx.beginPath(); ctx.arc(840, 420, 52, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3A2E26'; ctx.lineWidth = 18; ctx.strokeRect(700, 300, 260, 320);
    // desk (dark wood plane) from y 730
    ctx.fillStyle = '#3A2A22'; ctx.fillRect(-300, 730, W + 600, 1500);
    ctx.fillStyle = '#4A3428'; ctx.fillRect(-300, 730, W + 600, 22);
    ctx.fillStyle = 'rgba(20,12,8,0.35)'; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 820 + i * 120 + i * i * 6, W + 600, 5);
    // moon beam
    ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = C.moon;
    ctx.beginPath(); ctx.moveTo(700, 300); ctx.lineTo(960, 300); ctx.lineTo(880, 1380); ctx.lineTo(160, 1380); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = C.moon; ctx.beginPath(); ctx.ellipse(540, 1080, 470, 300, 0, 0, TAU); ctx.fill(); ctx.restore();
    // the book opens slowly between 0.3 and tBook+0.8; settles in the silent beat
    const op = eio(clamp((lt - 0.3) / (tBook + 0.8 - 0.3)));
    const fl = clamp((lt - tSil + 0.1) / 0.8);
    const settle = Math.sin(clamp((lt - (tBook + 0.8)) / 0.5) * Math.PI) * 0.015;
    book(540, 1080, 400, 540, Math.min(1, op + settle), lt, { flutter: fl });
    // dust motes drifting in the beam
    for (let i = 0; i < 26; i++) {
      const x = 260 + rnd(i * 3.7) * 600 + Math.sin(lt * 0.7 + i) * 20, y = 420 + fract(rnd(i * 1.3) - lt * 0.03 * (0.5 + rnd(i))) * 900;
      ctx.fillStyle = `rgba(243,235,208,${(0.25 + 0.35 * (0.5 + 0.5 * Math.sin(lt * 1.5 + i * 2))).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 2.5 + rnd(i) * 2.5, 0, TAU); ctx.fill();
    }
    P.vignette(0.55);
    P.tag('A BOOK OF THE 1600s', 540, 220, lt, tBook, { bg: C.silk.gold, fg: INK, size: 58 });
    P.tag('YIJIN JING, ABOUT 1624', 540, 330, lt, tBook + 0.35, { bg: CREAM, fg: INK, size: 32, rot: 0.02 });
    fin();
  });
  cue(t4b + 0.3, 'slide', { gain: 0.25 });
  cue(t4b + tBook, 'swell', { gain: 0.22, dur: 1.4 });

  // ── c5 the monk was real (line 11 + SILENT BEAT 41.31-42.20: keeps walking into mist; no cues, no tags)
  const t5 = L(11), t6 = L(12) - 0.6, tReal = Wd('real', 11) - t5, tArg = Wd('argued', 11) - t5;
  S('c5-real', t5, { cam: [540, 1000], zoom: 0.035, note: 'dawn mountains: the small monk walks away up a misty path from behind, long shadow behind him; indigo road from the west and crimson road from the south meet under his feet (THE MONK WAS REAL, MOST SCHOLARS, BIRTHPLACE: STILL ARGUED); silent beat: walks into the mist' }, (lt, d) => {
    mountains(lt, { sky: 'dawn' });
    const k = clamp(lt / d);
    // the path: a pale winding band from the bottom up to the ridge
    ctx.fillStyle = '#E6D2AE';
    ctx.beginPath(); ctx.moveTo(380, 1500); ctx.quadraticCurveTo(520, 1250, 470, 1120); ctx.quadraticCurveTo(430, 1000, 560, 900); ctx.lineTo(590, 905); ctx.quadraticCurveTo(480, 1010, 540, 1120); ctx.quadraticCurveTo(620, 1260, 760, 1500); ctx.closePath(); ctx.fill();
    // foreground slope planes either side of the path
    ctx.fillStyle = '#5F7A74'; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(200, 1180, 400, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#56706B'; ctx.beginPath(); ctx.moveTo(1380, 1230); ctx.quadraticCurveTo(900, 1180, 740, 1500); ctx.lineTo(1380, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.pine; for (const [px, py, s] of [[90, 1300, 1], [210, 1360, 0.8], [960, 1300, 1.1], [860, 1380, 0.8]]) { ctx.beginPath(); ctx.moveTo(px, py - 150 * s); ctx.lineTo(px - 50 * s, py); ctx.lineTo(px + 50 * s, py); ctx.closePath(); ctx.fill(); }
    // the monk walks up the path (shrinks with distance)
    const mx = lerp(505, 500, k), my = lerp(1150, 1035, eio(k)), ms = lerp(0.5, 0.36, k);
    // two faint roads meeting under his feet
    pathTo([[-40, 1330], [200, 1290], [380, 1240], [mx, my]], 1, C.trav, 9, [16, 12], 0.75);
    pathTo([[1120, 1480], [900, 1380], [680, 1260], [mx, my]], 1, CRIMSON, 9, [16, 12], 0.75);
    // long shadow behind him (toward camera), the rising sun ahead
    ctx.save(); ctx.translate(mx, my); ctx.scale(1, -0.45); ctx.translate(-mx, -my);
    castShadow('monk', mx, my, ms * 0.85, lt, { a: 0.3 });
    ctx.restore();
    const bob = Math.abs(Math.sin(lt * 4.2)) * 6, sway = Math.sin(lt * 4.2) * 0.035;
    ctx.save(); ctx.translate(mx, my - bob); ctx.rotate(sway); monk(0, 0, ms, lt, { pose: 'stand', back: true }); ctx.restore();
    // mist thickening around him as he goes (strongest in the silent beat)
    const mist = 0.25 + 0.5 * clamp((lt - (Le(11) - t5)) / 1.2);
    for (let i = 0; i < 6; i++) {
      const y = 880 + i * 60, x = fract(rnd(i * 2.1) + lt * 0.012 * (1 + i * 0.2)) * 1600 - 260;
      ctx.save(); ctx.globalAlpha = mist * (0.5 + 0.3 * rnd(i)); ctx.fillStyle = C.mist[1];
      ctx.beginPath(); ctx.ellipse(x, y, 420, 46, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 900, y + 20, 380, 40, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    P.vignette(0.3);
    P.tag('THE MONK WAS REAL', 540, 210, lt, tReal, { bg: C.robe[0], size: 60 });
    P.tag('MOST SCHOLARS', 540, 315, lt, tReal + 0.3, { bg: CREAM, fg: INK, size: 32, rot: 0.02 });
    P.tag('BIRTHPLACE: STILL ARGUED', 540, 440, lt, tArg, { bg: INK, fg: CREAM, size: 48, rot: 0.03 });
    fin();
  });
  cue(t5 + tReal, 'swell', { gain: 0.3, dur: 2.0 });

  // ── c6 continuity map (captions off); starts inside silent beat 3, its cue waits until after 42.20
  const t7 = L(13) - 0.3;
  S('c6-map', t6, { nocap: true, zoom: 0, note: 'continuity: TN map, Kancheepuram paints in, 35 / 38, NEXT STOP: CHENGALPATTU (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 35, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(Math.max(t6 + 0.4, 42.3), 'sparkle', { gain: 0.3 });

  // ── c7 the ask (line 13): traveller (left) and prince (right) shadows, the seated monk between them
  const t8 = Wd('think', 13) + 0.5, tP = Wd('Persian', 13) - t7, tT = Wd('Tamil', 13) - t7, tW = Wd('What', 13) - t7;
  S('c7-ask', t7, { cam: [540, 900], zoom: 0.03, note: 'rock wall: TRAVELLER shadow (left) and PRINCE shadow (right), small seated monk between them from behind; each brightens on its word (PERSIAN MONK?, TAMIL PRINCE?, YOU DECIDE)' }, (lt, d) => {
    rockWall(lt, { light: { x: 540, y: 1500 }, dark: 0.1 });
    const bl = clamp((lt - tP) / 0.35) * (1 - 0.5 * clamp((lt - tT) / 0.4)), br = clamp((lt - tT) / 0.35);
    const both = clamp((lt - tW) / 0.4);
    glow(290, 900, 440, C.mouth, 0.7 * Math.max(bl, both * 0.6));
    glow(790, 900, 440, C.silk.gold, 0.7 * Math.max(br * (1 - 0.4 * both), both * 0.6));
    castShadow('traveller', 290, 1220, 0.95, lt, { a: 0.55 + 0.25 * bl, skew: 0.06 });
    castShadow('prince', 790, 1220, 0.95, lt, { a: 0.55 + 0.25 * br, skew: -0.06, flip: true });
    monk(540, 1440, 0.48, lt, { pose: 'sit', back: true });
    P.vignette(0.4);
    P.tag('PERSIAN MONK?', 300, 470, lt, tP, { bg: C.trav, size: 36, rot: -0.04 });
    P.tag('TAMIL PRINCE?', 785, 470, lt, tT, { bg: C.silk.crimson, size: 36, rot: 0.04 });
    P.tag('YOU DECIDE', 540, 230, lt, tW, { bg: C.silk.gold, fg: INK, size: 64 });
    fin();
  });
  cue(t7 + tP, 'heartbeat', { gain: 0.3 });
  cue(t7 + tW, 'sparkle', { gain: 0.2 });

  // ── c8 loop: a1Hook preroll (lt - d -> 0). cam + zoom 0.06 make the last frame's scale equal a1-hook frame 0's punch-in.
  S('c8-loop', t8, { cam: [540, 900], zoom: 0.06, nocap: true, note: "LOOP: a1Hook preroll (lt from -d to 0), ends exactly on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Hook(lt - d); fin();
  });
}
