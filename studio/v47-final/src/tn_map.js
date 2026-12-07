// AAZHI 38 | The Tamil Nadu Journey -- reusable continuity-shot module (series map). Plain ES module, no deps.
// Draws the REAL 38-district Tamil Nadu map from data/tn_districts.geojson (Survey of India derived, see SERIES_TN.md):
// finished districts PAINTED (one fixed colour per district, same in every episode), unfinished ones as OUTLINES,
// the current district animating from outline to painted, plus the 'N / 38 districts' counter.
//
// USE IN AN EPISODE PROJECT (studio/vN-final):
//   cp studio/autopilot/tools/tn_map.js src/tn_map.js ; cp studio/autopilot/data/tn_districts.geojson data/
//   import { loadTN, drawContinuity, drawMini, drawTNMap, zoomView, fitView, DONE_BEFORE } from './tn_map.js';
//   const TN = await loadTN('data/tn_districts.geojson');            // once, at boot (before buildShots)
//   END shot (~4 s, after the payoff):   drawContinuity(ctx, TN, { ep: 1, lt, d })
//   MINI (1-2 s right after the hook):   drawMini(ctx, TN, { ep: 1, lt, d })
//   MAP ZOOM to the district (~2 s):     drawZoom(ctx, TN, { ep: 1, lt, d })
//   Custom: drawTNMap(ctx, TN, { view: zoomView(TN, ep, box, k), done: [..], current: ep, paint: 0..1, t })
// All functions are pure functions of the times passed (no Math.random), so frame capture is deterministic.
// `done` = the episodes already finished BEFORE this one (default: 1..ep-1, the series goes strictly in order).

export const SERIES = 'AAZHI 38', SERIES_LONG = 'AAZHI 38 | The Tamil Nadu Journey', TOTAL = 38;

// on-screen names by series_ep (data names are SoI upper case, e.g. KANNIYAKUMARI, VILUPPURAM)
export const NAMES = [null, 'Kanyakumari', 'Tirunelveli', 'Tenkasi', 'Thoothukudi', 'Virudhunagar', 'Ramanathapuram', 'Sivaganga',
  'Madurai', 'Theni', 'Dindigul', 'Pudukkottai', 'Thanjavur', 'Tiruvarur', 'Nagapattinam', 'Mayiladuthurai', 'Tiruchirappalli',
  'Karur', 'Namakkal', 'Erode', 'Tiruppur', 'Coimbatore', 'Nilgiris', 'Krishnagiri', 'Dharmapuri', 'Salem', 'Perambalur', 'Ariyalur',
  'Cuddalore', 'Kallakurichi', 'Villupuram', 'Tiruvannamalai', 'Vellore', 'Ranipet', 'Tirupathur', 'Kancheepuram', 'Chengalpattu',
  'Tiruvallur', 'Chennai'];

// one fixed paint colour per district (index = series_ep). Warm/cool alternate so neighbours (consecutive eps) differ.
export const PAINT = (() => {
  const out = [null];
  for (let i = 1; i <= TOTAL; i++) {
    const h = (i * 137.508 + 18) % 360, s = 62 + (i % 3) * 8, l = 52 + ((i * 7) % 3) * 5;
    out.push(`hsl(${h.toFixed(1)} ${s}% ${l}%)`);
  }
  return out;
})();

export const THEME = {
  bg: '#0B1016', bg2: '#14202B', sea: '#0E2433', outline: 'rgba(235,228,210,0.85)', outlineDim: 'rgba(235,228,210,0.35)',
  empty: 'rgba(235,228,210,0.06)', text: '#F2ECDD', accent: '#FFC94A', sub: 'rgba(242,236,221,0.72)',
  font: 'Inter, "Helvetica Neue", Arial, sans-serif',
};

const LON0 = 78.4, LAT0 = 10.8, KX = Math.cos((LAT0 * Math.PI) / 180);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = (t) => 1 - Math.pow(1 - t, 3);
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
const P = (lon, lat) => [(lon - LON0) * KX, -(lat - LAT0)];          // unit space: 1 unit ~ 1 degree of latitude, y down

export const DONE_BEFORE = (ep) => Array.from({ length: Math.max(0, ep - 1) }, (_, i) => i + 1);

/** Load + project the GeoJSON once. Returns { d: [null, district1..38], bbox:[x0,y0,x1,y1], all: Path2D } */
export async function loadTN(url = 'data/tn_districts.geojson') {
  const gj = typeof url === 'string' ? await (await fetch(url, { cache: 'no-store' })).json() : url;
  return buildTN(gj);
}
export function buildTN(gj) {
  const d = [null]; const BB = [1e9, 1e9, -1e9, -1e9]; const all = new Path2D();
  for (const f of gj.features) {
    const ep = f.properties.series_ep, g = f.geometry, polys = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
    const path = new Path2D(), bb = [1e9, 1e9, -1e9, -1e9]; let area = 0;
    for (const poly of polys) for (const ring of poly) {
      ring.forEach(([lon, lat], i) => {
        const [x, y] = P(lon, lat); i ? path.lineTo(x, y) : path.moveTo(x, y);
        bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], y);
      });
      path.closePath();
      for (let i = 0, n = ring.length; i < n; i++) { const a = P(...ring[i]), b = P(...ring[(i + 1) % n]); area += a[0] * b[1] - b[0] * a[1]; }
    }
    all.addPath(path);
    for (let k = 0; k < 2; k++) { BB[k] = Math.min(BB[k], bb[k]); BB[k + 2] = Math.max(BB[k + 2], bb[k + 2]); }
    d[ep] = { ep, name: NAMES[ep], raw: f.properties.district_name, path, bbox: bb, area: Math.abs(area) / 2,
      label: P(f.properties.label_lon, f.properties.label_lat) };
  }
  for (let i = 1; i <= TOTAL; i++) if (!d[i]) throw new Error('tn_map: district ' + i + ' missing in GeoJSON');
  return { d, bbox: BB, all };
}

/** view {s, ox, oy}: screen = unit*s + o. Fit a unit-space rect into a screen box {x,y,w,h} with padding pad (0..0.5). */
function fitRect(r, box, pad = 0.06) {
  const w = r[2] - r[0], h = r[3] - r[1];
  const s = Math.min((box.w * (1 - 2 * pad)) / w, (box.h * (1 - 2 * pad)) / h);
  return { s, ox: box.x + box.w / 2 - ((r[0] + r[2]) / 2) * s, oy: box.y + box.h / 2 - ((r[1] + r[3]) / 2) * s };
}
export const fitView = (TN, box, pad) => fitRect(TN.bbox, box, pad);
/** k = 0 whole state .. 1 zoomed on district ep (smooth, uses log-scale interpolation so the zoom feels even) */
export function zoomView(TN, ep, box, k, pad = 0.28) {
  const A = fitRect(TN.bbox, box), B = fitRect(TN.d[ep].bbox, box, pad);
  B.s = Math.min(B.s, A.s * 7);                               // tiny districts (Chennai): cap the zoom
  const c = TN.d[ep].bbox, cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2;
  B.ox = box.x + box.w / 2 - cx * B.s; B.oy = box.y + box.h / 2 - cy * B.s;
  const s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), k));
  // keep the zoom centre path straight in unit space
  const ucx = lerp((A.ox - box.x - box.w / 2) / -A.s, cx, eio(k)), ucy = lerp((A.oy - box.y - box.h / 2) / -A.s, cy, eio(k));
  return { s, ox: box.x + box.w / 2 - ucx * s, oy: box.y + box.h / 2 - ucy * s };
}
export const toScreen = (v, [x, y]) => [x * v.s + v.ox, y * v.s + v.oy];
export const labelXY = (TN, v, ep) => toScreen(v, TN.d[ep].label);

/**
 * The map itself. opts: { view (or box), done:[eps], current: ep|null, paint: 0..1 (current district progress),
 *  t (seconds, for the glow pulse), lw = outline px, theme, glow = true, dimOthers = 0..1 }
 */
export function drawTNMap(ctx, TN, o = {}) {
  const th = { ...THEME, ...(o.theme || {}) };
  const v = o.view || fitView(TN, o.box || { x: 60, y: 260, w: 960, h: 1200 });
  const done = new Set(o.done || []), cur = o.current ?? null, p = clamp(o.paint ?? 1), t = o.t ?? 0;
  const lw = (o.lw ?? 2.4) / v.s;
  ctx.save();
  ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // state silhouette: soft shadow + base
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.fillStyle = th.empty; ctx.fill(TN.all); ctx.restore();
  // painted districts
  for (let i = 1; i <= TOTAL; i++) {
    const D = TN.d[i];
    if (done.has(i) && i !== cur) {
      ctx.globalAlpha = 1 - 0.55 * (o.dimOthers ?? 0); ctx.fillStyle = PAINT[i]; ctx.fill(D.path); ctx.globalAlpha = 1;
      paperTexture(ctx, D, i, 0.10);
    }
  }
  // current district: paint rises south -> north with a wavy brush edge
  if (cur) {
    const D = TN.d[cur], [x0, y0, x1, y1] = D.bbox, hgt = y1 - y0, wid = x1 - x0;
    if (p > 0) {
      ctx.save(); ctx.clip(D.path);
      const top = lerp(y1 + hgt * 0.08, y0 - hgt * 0.12, eio(p));
      ctx.beginPath(); ctx.moveTo(x0 - wid, y1 + hgt);
      const N = 24;
      for (let k = 0; k <= N; k++) {
        const x = lerp(x0 - wid * 0.1, x1 + wid * 0.1, k / N);
        const w = Math.sin(k * 1.9 + t * 6) * 0.04 + Math.sin(k * 0.7 - t * 3.1) * 0.035;
        ctx.lineTo(x, top + w * hgt * (p < 1 ? 1 : 0));
      }
      ctx.lineTo(x1 + wid, y1 + hgt); ctx.closePath();
      ctx.fillStyle = PAINT[cur]; ctx.fill();
      ctx.restore();
      paperTexture(ctx, D, cur, 0.10 * p);
    }
  }
  // outlines: every district, thin; the state edge a bit stronger
  ctx.strokeStyle = th.outlineDim; ctx.lineWidth = lw * 0.8;
  for (let i = 1; i <= TOTAL; i++) ctx.stroke(TN.d[i].path);
  ctx.strokeStyle = th.outline; ctx.lineWidth = lw * 1.3; ctx.stroke(TN.all);
  // current district glow outline (pulse)
  if (cur && (o.glow ?? true)) {
    const D = TN.d[cur], pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    ctx.save(); ctx.shadowColor = th.accent; ctx.shadowBlur = (18 + 14 * pulse) / 1; ctx.strokeStyle = th.accent;
    ctx.lineWidth = lw * (2.4 + 0.8 * pulse); ctx.stroke(D.path); ctx.restore();
  }
  ctx.restore();
  return v;
}

// a few faint diagonal brush streaks inside a painted district (deterministic per district)
function paperTexture(ctx, D, i, a) {
  if (a <= 0) return;
  const [x0, y0, x1, y1] = D.bbox, h = y1 - y0, w = x1 - x0;
  ctx.save(); ctx.clip(D.path); ctx.globalAlpha = a; ctx.strokeStyle = '#fff';
  ctx.lineWidth = Math.max(w, h) * 0.035;
  for (let k = 0; k < 6; k++) {
    const r = Math.sin(i * 91.7 + k * 13.3) * 0.5 + 0.5, yy = y0 + h * ((k + r) / 6);
    ctx.beginPath(); ctx.moveTo(x0 - w * 0.1, yy + h * 0.12); ctx.lineTo(x1 + w * 0.1, yy - h * 0.12); ctx.stroke();
  }
  ctx.restore();
}

function bgFill(ctx, th, W, H, t) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 50, W * 0.5, H * 0.45, H * 0.75);
  g.addColorStop(0, th.bg2); g.addColorStop(1, th.bg);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  // faint lat/lon grid that drifts slowly (a navigator's chart)
  ctx.save(); ctx.strokeStyle = 'rgba(242,236,221,0.05)'; ctx.lineWidth = 2;
  const off = (t * 12) % 120;
  for (let x = -120 + off; x < W + 120; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -120 + off; y < H + 120; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function text(ctx, s, x, y, size, col, { weight = 900, align = 'center', a = 1, track = 0 } = {}, th = THEME) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `${weight} ${size}px ${th.font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.letterSpacing = track + 'px'; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 14; ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore();
}
function pinLabel(ctx, TN, v, ep, a, th, size = 44) {
  if (a <= 0) return;
  const [x, y] = labelXY(TN, v, ep), name = NAMES[ep].toUpperCase();
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `900 ${size}px ${th.font}`; const w = ctx.measureText(name).width + size * 0.9;
  const bx = clamp(x - w / 2, 30, 1050 - w), by = y - size * 2.3;
  ctx.fillStyle = th.accent; ctx.beginPath(); ctx.roundRect(bx, by, w, size * 1.35, size * 0.3); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 12, by + size * 1.35 - 1); ctx.lineTo(x + 12, by + size * 1.35 - 1); ctx.lineTo(x, y - 8); ctx.fill();
  ctx.fillStyle = '#16110A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, bx + w / 2, by + size * 0.7);
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

/**
 * END CONTINUITY SHOT (~4 s, same design every episode). Full frame 1080x1920.
 * opts { ep, lt, d, W=1080, H=1920, done (default DONE_BEFORE(ep)), next = true (show 'NEXT: <district>'), theme }
 * Timeline: 0-0.5 map rises in (all finished districts already painted) | 0.4-2.0 current district paints outline -> colour,
 * counter ticks N-1 -> N | 1.6+ 'THE JOURNEY GOES ON...' line + next stop teaser | last 0.3 s holds.
 * Keep captions off this shot or let them sit at y ~1540-1740 (the map box ends at ~1430).
 */
export function drawContinuity(ctx, TN, o) {
  const th = { ...THEME, ...(o.theme || {}) }, W = o.W || 1080, H = o.H || 1920, lt = o.lt, ep = o.ep;
  const done = o.done || DONE_BEFORE(ep);
  bgFill(ctx, th, W, H, lt);
  const rise = eo(clamp(lt / 0.5)), paint = clamp((lt - 0.4) / 1.6);
  const box = { x: 70, y: 300 + (1 - rise) * 80, w: W - 140, h: 1130 };
  ctx.save(); ctx.globalAlpha = rise;
  const v = drawTNMap(ctx, TN, { box, done: [...done, ...(paint >= 1 ? [ep] : [])], current: ep, paint, t: lt, theme: th });
  ctx.restore();
  pinLabel(ctx, TN, v, ep, clamp((lt - 1.2) / 0.3), th);
  // header
  text(ctx, 'AAZHI 38', W / 2, 150, 92, th.text, { a: rise, track: 6 }, th);
  text(ctx, 'THE TAMIL NADU JOURNEY', W / 2, 228, 40, th.accent, { a: rise, weight: 800, track: 8 }, th);
  // counter N / 38 (ticks over when the paint completes)
  const n = done.length + (paint >= 0.98 ? 1 : 0), bump = paint >= 0.98 ? eob(clamp((lt - 2.0) / 0.35)) : 1;
  ctx.save(); ctx.translate(W - 210, 1340); ctx.scale(bump, bump);
  text(ctx, `${n} / ${TOTAL}`, 0, 0, 96, th.text, { a: rise }, th);
  text(ctx, 'DISTRICTS', 0, 64, 32, th.sub, { a: rise, weight: 800, track: 6 }, th);
  ctx.restore();
  // progress bar
  const bx = 90, by = 1462, bw = W - 180;
  ctx.save(); ctx.globalAlpha = rise; ctx.fillStyle = 'rgba(242,236,221,0.12)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 14, 7); ctx.fill();
  ctx.fillStyle = th.accent; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(14, (bw * (done.length + paint)) / TOTAL), 14, 7); ctx.fill(); ctx.restore();
  // journey line + next stop
  const a2 = clamp((lt - 1.7) / 0.4);
  text(ctx, 'THE JOURNEY GOES ON TO EVERY DISTRICT', W / 2, 1520, 36, th.text, { a: a2, weight: 800, track: 2 }, th);
  if ((o.next ?? true) && ep < TOTAL) text(ctx, `NEXT STOP: ${NAMES[ep + 1].toUpperCase()}`, W / 2, 1580, 44, th.accent, { a: clamp((lt - 2.2) / 0.4) }, th);
  return v;
}

/**
 * MINI CONTINUITY (1-2 s right after the hook): the same map small, district flashes + counter, over whatever is behind.
 * opts { ep, lt, d, x=540, y=820, w=520, h=640 (card box), done, theme, card=true }
 */
export function drawMini(ctx, TN, o) {
  const th = { ...THEME, ...(o.theme || {}) }, lt = o.lt, d = o.d || 1.5, ep = o.ep, done = o.done || DONE_BEFORE(ep);
  const w = o.w || 560, h = o.h || 700, x = (o.x ?? 540) - w / 2, y = (o.y ?? 820) - h / 2;
  const inn = eob(clamp(lt / 0.3)), out = 1 - eo(clamp((lt - (d - 0.25)) / 0.25));
  const s = inn * (0.9 + 0.1 * out), a = clamp(inn) * out;
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + w / 2, y + h / 2); ctx.scale(s, s); ctx.translate(-(x + w / 2), -(y + h / 2));
  if (o.card ?? true) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.fillStyle = 'rgba(11,16,22,0.92)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 28); ctx.fill(); ctx.restore();
    ctx.strokeStyle = th.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x, y, w, h, 28); ctx.stroke();
  }
  const paint = clamp((lt - 0.2) / Math.max(0.4, d * 0.5));
  drawTNMap(ctx, TN, { box: { x: x + 20, y: y + 90, w: w - 40, h: h - 170 }, done, current: ep, paint, t: lt, lw: 1.6, theme: th });
  text(ctx, 'AAZHI 38', x + w / 2, y + 52, 46, th.text, { track: 4 }, th);
  text(ctx, `${NAMES[ep].toUpperCase()}  ·  ${done.length + (paint >= 0.98 ? 1 : 0)} / ${TOTAL}`, x + w / 2, y + h - 44, 34, th.accent, { weight: 800 }, th);
  ctx.restore();
}

/**
 * MAP ZOOM to the district (~2 s, after the mini or instead of it): full frame, whole state -> district fills the frame,
 * district paints in, big name label. opts { ep, lt, d, W, H, done, theme, k0=0, k1=1 }
 */
export function drawZoom(ctx, TN, o) {
  const th = { ...THEME, ...(o.theme || {}) }, W = o.W || 1080, H = o.H || 1920, lt = o.lt, d = o.d || 2, ep = o.ep;
  const done = o.done || DONE_BEFORE(ep);
  bgFill(ctx, th, W, H, lt);
  const k = lerp(o.k0 ?? 0, o.k1 ?? 1, eio(clamp(lt / (d * 0.8))));
  const v = zoomView(TN, ep, { x: 40, y: 220, w: W - 80, h: 1280 }, k);
  drawTNMap(ctx, TN, { view: v, done, current: ep, paint: clamp((lt - d * 0.35) / (d * 0.5)), t: lt, theme: th, dimOthers: k * 0.6 });
  pinLabel(ctx, TN, v, ep, clamp((lt - d * 0.55) / 0.25), th, 60);
  text(ctx, `${SERIES} #${ep}`, W / 2, 150, 54, th.accent, { weight: 900, track: 6 }, th);
}
