// v30 shared kit: "Cyanotype Sun-Print & Darkroom". READ THIS HEADER FULLY before writing shots.
// Every scene is a CYANOTYPE: deep Prussian-blue sun-print paper (fibres, blotchy brushed emulsion, ragged brushed edges);
// every subject is a WHITE / pale-cyan PHOTOGRAM (soft-edged, with a faint halo where it "lifted" off the paper).
// Amber is the ONLY warm colour (light under the door + kitchen fire). Sepia only for British records / officials.
// All functions draw with the shared ctx, are pure functions of the time you pass (no Math.random), and use only short UPPERCASE text you pass.
// Coordinates: frame 1080x1920. Keep titles/tags/key art between y 110 and 1450 (captions live at ~1540-1740).
//
// PALETTE  PAL = { ink, deep, prussian, mid, light, cyan, cyanW, paper, white, sepiaLt, sepia, sepiaDk, amber, amberHi, rust }
//   ink #04152F darkest blue (iron, shadows) | deep / prussian / mid / light: blues dark->light | cyan pale-cyan (followers)
//   cyanW cyan-white | paper warm paper white (photogram white) | sepiaLt/sepia/sepiaDk tea-brown | amber/amberHi door-line + fire | rust warnings
//
// HELPERS
//   pop(lt, t0, d=0.3) -> 0..1 overshoot ease starting at lt=t0 (use for s: of tags)
//   shk(lt, t0, amp, dur=0.5) -> [dx,dy] decaying shake offset ; shake(sh) translate by it (with 5% over-scale so edges never show)
//   glow(x, y, r, col, a) radial glow (col hex) ; flash(a, col=PAL.white) full-frame fill at alpha a
//   part(pts, p) -> the first fraction p of a polyline ; circPts(x,y,r,n=48,a0) ; rectPts(x,y,w,h) closed rect polyline
//
// BACKGROUND (always draw first)
//   paper(lt, {tone:'blue'|'deep'|'sepia'|'wet', grain=0.5, edge=true}) full-frame cyanotype paper; slow drift + moving grain.
//     'blue' rich Prussian (default) | 'deep' night/dark room | 'sepia' tea-toned record paper | 'wet' wet print with running sheen.
//     edge:false hides the ragged white paper margin (draws an over-scaled copy).
//
// PHOTOGRAMS
//   SRC (shape source) = [[x,y],...] polygon | [[[x,y]...],[[x,y]...]] several polygons | () => { ctx.beginPath(); ...subpaths... } (build a path, DON'T fill)
//   shape(src, a=1, {col, blur=5, halo=0.35, haloCol, haloR=36}) soft-edged white photogram fill (col default = textured photogram white).
//   expose(src, p, {col, blur, halo, a, dark}) the shape DEVELOPS as p 0..1: faint cyan ghost -> sharp white, halo pulse mid-way.
//     dark 0..1 darkens the blue around the shape's bbox (only for point sources, or pass cx,cy,r).
//
// FIGURES (faceless, feet at (x,y), ~320*s tall)
//   figure(x, y, s, {kind:'robed'|'follower'|'official'|'hungry', p=1 expose-in, a=1, bleach 0..1, walk (pass lt to walk), bow 0..1,
//                    arm 0..1 (raise right arm), bowl:true, dir 1|-1 facing})
//     robed = Ramalinga: tall white figure, cloth draped over the head (no face). follower = pale cyan. hungry = thin pale figure, bowl by default.
//     official = sepia figure with pith hat. bleach: over-exposes to white bloom then fades to nothing (the vanish) - at 1 nothing is drawn.
//   crowd(x0, x1, y, n, lt, {s=0.5, kind='hungry', bowl, p=1, a=1, walk:false, dir=1}) n figures in two depth rows between x0..x1, gentle bob.
//
// THE MOTIF
//   door(x, y, s, {open 0..1 (two leaves swing inward), bolt 0..1 (0 drawn back, 1 shot home), lock:true (padlock on the bolt),
//                  lockSwing: seconds since the padlock was knocked (damped swing; omit = still), light 0..1 amber line under the door,
//                  crack 0..1 white light spill from the leaf gap + under the door, empty:true -> empty blue room behind when open,
//                  pour 0..1 white light pours out of the open doorway, forced 0..1 splinter burst + staple & lock fall off})
//     base centre at (x,y); ~700*s tall, ~490*s wide. Bolt/lock are only drawn while open < 0.05. DOOR_H = 700.
//   room(x, y, w, h, p=1, {a, lw=5}) plain room interior (back wall + corner lines) as photogram outlines, centre (x,y), lines draw in with p.
//
// PROPS
//   fire(x, y, s, lt, {a}) amber kitchen fire (hearth stones, logs, flickering tongues, embers), base at (x,y), ~260*s tall.
//   pot(x, y, s, {lt, a}) white photogram cooking pot, base at (x,y), ~180*s tall; pass lt for steam wisps.
//   record(x, y, w, h, p=1, {tone:'sepia'|'blue', rot, clip=true, seal=true, a, seed}) abstract document centred (x,y) (dash lines, never text);
//     p writes the lines in. Pinned with a bulldog clip at the top.
//   clipLine(lt, y=230, items=[{x, w=300, h=380, tone:'sepia'|'blue', p, draw:(w,h)=>{}, amp=0.045}], {sag=40}) darkroom line with
//     pegged prints swinging. 'blue' items are a small cyanotype print; draw(w,h) paints inside it (origin top-left of the blue area).
//   drips(x, y, lt, n=6, {w=240, len=520, a=1, seed}) water drip streaks running down from (x,y) as lt grows.
//
// TRANSITIONS / OVERLAYS (draw last)
//   sunFlash(lt, t0=0, a=1) white over-exposure bloom: snaps up at lt=t0, decays over ~1.2 s (cover a cut with it).
//   rinse(p, dir='down'|'right'|'left'|'up') running-water wipe: 0..1 the wet sheet covers (front with drip tongues), 1..2 it uncovers.
//     Swap the scene underneath at p=1. dir also accepts 1 (=right) / -1 (=left).
//   sepiaTone(p, {a=1}) tea-brown toning sweeps diagonally across the frame (p>=1 = fully toned).
//   lightLeak(lt, a=0.4, {warm=0}) drifting pale light leak at the edges. vignette(a=0.55). bloom(x, y, r, a=1) white divine-light bloom (abstract).
//
// TEXT (UPPERCASE short strings only)
//   tag(text, x, y, size=44, {col, bg ('none' = bare glowing text), rot, s (scale, use pop()), a}) torn paper stamp label.
//   title(text, x, y, size, {p=1, col=PAL.paper, s=1, rot=0, a=1}) big title whose letters EXPOSE in left to right with p.
//
// GOTCHAS: shadowBlur halos are in screen px (not scaled by s). Call paper() first every frame. figure(...{bleach:1}) draws nothing.
// door() expects you to ease open yourself (e.g. open: eo(seg(lt, .2, .8))). A slam = open going 1 -> 0 fast + shk() + light/crack flash.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { cached, rgba, mixc } from './art.js';

export const PAL = {
  ink: '#04152F', deep: '#0A2C5C', prussian: '#0F3D78', mid: '#1B5794', light: '#5A97CC',
  cyan: '#AEDCEE', cyanW: '#DFF3FA', paper: '#F3F5EE', white: '#FFFFFF',
  sepiaLt: '#D8B080', sepia: '#9A6A3E', sepiaDk: '#4E3219', amber: '#F2A13A', amberHi: '#FFD98A', rust: '#B5523A',
};
export const DOOR_H = 700;
const SANS = 'Inter, Arial, sans-serif';

// ---------- helpers ----------
export const pop = (lt, t0, d = 0.3) => eob(clamp((lt - t0) / d));
export function shk(lt, t0, amp, dur = 0.5) { const k = 1 - seg(lt, t0, t0 + dur); if (lt < t0 || k <= 0) return [0, 0]; const a = amp * k * k; return [Math.sin(lt * 93) * a, Math.cos(lt * 71) * a]; }
export function shake(sh) { ctx.translate(540, 900); ctx.scale(1.05, 1.05); ctx.translate(-540 + sh[0], -900 + sh[1]); }
export function glow(x, y, r, col, a) { if (a <= 0 || r <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
export function flash(a, col = PAL.white) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
export function part(pts, p) {
  let tot = 0; const Ls = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); Ls.push(d); tot += d; }
  let left = tot * clamp(p); const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) { const d = Ls[i - 1]; if (d <= left) { out.push(pts[i]); left -= d; } else { const u = left / d; out.push([lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u)]); left = 0; } }
  return out;
}
export const circPts = (x, y, r, n = 48, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a0 + i / n * TAU) * r, y + Math.sin(a0 + i / n * TAU) * r]);
export const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const addPoly = (pts) => { pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
const polyPath = (pts) => { ctx.beginPath(); addPoly(pts); };
const builder = (src) => (typeof src === 'function' ? src : () => { ctx.beginPath(); if (Array.isArray(src[0][0])) src.forEach(addPoly); else addPoly(src); });
function strokeLine(pts, col, w, a = 1) { if (pts.length < 2) return; ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
const Q = (A, B, C, D, u, v) => [lerp(lerp(A[0], B[0], u), lerp(D[0], C[0], u), v), lerp(lerp(A[1], B[1], u), lerp(D[1], C[1], u), v)];

// ---------- textures ----------
const TONES = {
  blue: { a: '#1E62A4', b: '#0F3D78', c: '#06224D', fib: '#A8D8F0', edge: '#EEF0E6' },
  deep: { a: '#134479', b: '#0A2B56', c: '#030F24', fib: '#7FB2D8', edge: '#D5DEE2' },
  sepia: { a: '#83603C', b: '#5C3D22', c: '#2A180B', fib: '#E8CDA2', edge: '#EFE5CF' },
  wet: { a: '#2470B4', b: '#104788', c: '#06295A', fib: '#C4E8F8', edge: '#E6EFF0' },
};
function raggedRect(x0, y0, x1, y1, seed, amp = 22) {
  const pts = [], st = Math.max(6, amp * 0.6), j = (i) => amp * (0.5 + 0.28 * Math.sin(i * 0.013 + seed) + 0.17 * Math.sin(i * 0.047 + seed * 2.3) + 0.2 * (rnd(i * 1.7 + seed) - 0.5));
  for (let x = x0; x <= x1; x += st) pts.push([x, y0 + j(x)]);
  for (let y = y0; y <= y1; y += st) pts.push([x1 - j(y + 5000), y]);
  for (let x = x1; x >= x0; x -= st) pts.push([x, y1 - j(x + 9000)]);
  for (let y = y1; y >= y0; y -= st) pts.push([x0 + j(y + 13000), y]);
  return pts;
}
function paperImg(tone) {
  return cached('cy_paper_' + tone, W, H, 0.5, () => {
    const t = TONES[tone] || TONES.blue;
    ctx.fillStyle = t.edge; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { ctx.fillStyle = `rgba(120,110,90,${0.04 + rnd(i * 2.1) * 0.06})`; ctx.fillRect(rnd(i * 1.3) * W, rnd(i * 4.1) * H, 1 + rnd(i) * 20, 1.2); }
    const edge = raggedRect(14, 14, W - 14, H - 14, 3, 30);
    ctx.save(); polyPath(edge); ctx.clip();
    let g = ctx.createRadialGradient(540, 820, 80, 540, 900, 1250); g.addColorStop(0, t.a); g.addColorStop(0.55, t.b); g.addColorStop(1, t.c);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) { // uneven emulsion blotches
      const x = rnd(i * 1.3 + 1) * W, y = rnd(i * 2.7 + 2) * H, r = 50 + rnd(i * 3.1 + 3) * 260, lt = rnd(i * 4.3) > 0.55;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, rgba(lt ? t.a : t.c, 0.08 + rnd(i * 5.9) * 0.16)); gg.addColorStop(1, rgba(lt ? t.a : t.c, 0));
      ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 80; i++) { // brushed emulsion strokes
      const y0 = rnd(i * 5.7 + 7) * H, lw = 10 + rnd(i * 6.1) * 46; ctx.strokeStyle = rgba(i % 2 ? t.a : t.c, 0.035 + rnd(i * 8.3) * 0.05); ctx.lineWidth = lw;
      ctx.beginPath(); for (let x = -40; x <= W + 40; x += 40) { const y = y0 + Math.sin(x * 0.003 + i) * 30 + Math.sin(x * 0.011 + i * 3) * 6; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { // paper fibres
      const x = rnd(i * 0.91 + 11) * W, y = rnd(i * 1.37 + 13) * H, L = 6 + rnd(i * 2.3) * 34, a = rnd(i * 3.7) * TAU, dark = i % 5 === 0;
      ctx.strokeStyle = rgba(dark ? t.c : t.fib, dark ? 0.14 : 0.03 + rnd(i * 4.9) * 0.08); ctx.lineWidth = 0.7 + rnd(i * 5.3) * 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + 0.2) * L * 0.5, y + Math.sin(a + 0.2) * L * 0.5, x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke();
    }
    for (let i = 0; i < 900; i++) { const lt = i % 3 !== 0; ctx.fillStyle = rgba(lt ? t.fib : t.c, lt ? 0.1 + rnd(i * 6.1) * 0.25 : 0.3); ctx.beginPath(); ctx.arc(rnd(i * 7.3 + 1) * W, rnd(i * 8.9 + 2) * H, 0.8 + rnd(i * 9.7) * 2, 0, TAU); ctx.fill(); }
    g = ctx.createRadialGradient(540, 900, 520, 540, 900, 1150); g.addColorStop(0, rgba(t.c, 0)); g.addColorStop(1, rgba(t.c, 0.6)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    // dry-brush hairs where the emulsion stops
    for (let i = 0; i < 140; i++) {
      const side = i % 4, u = rnd(i * 2.9 + 5), L = 6 + rnd(i * 3.9) * 26; ctx.strokeStyle = rgba(t.b, 0.15 + rnd(i * 1.1) * 0.25); ctx.lineWidth = 1 + rnd(i * 4.4) * 2.5;
      ctx.beginPath();
      if (side === 0) { const y = u * H; ctx.moveTo(30, y); ctx.lineTo(30 - L, y + (rnd(i) - 0.5) * 6); } else if (side === 1) { const y = u * H; ctx.moveTo(W - 30, y); ctx.lineTo(W - 30 + L, y + (rnd(i) - 0.5) * 6); }
      else if (side === 2) { const x = u * W; ctx.moveTo(x, 30); ctx.lineTo(x + (rnd(i) - 0.5) * 30, 30 - L * 0.6); } else { const x = u * W; ctx.moveTo(x, H - 30); ctx.lineTo(x + (rnd(i) - 0.5) * 30, H - 30 + L * 0.6); }
      ctx.stroke();
    }
  });
}
let _grain = null, _white = null;
function grainPat() {
  if (!_grain) _grain = ctx.createPattern(cached('cy_grain', 256, 256, 1, () => {
    for (let i = 0; i < 2600; i++) { const lt = i % 2; ctx.fillStyle = lt ? `rgba(215,238,250,${0.08 + rnd(i * 3.3) * 0.22})` : `rgba(2,10,30,${0.12 + rnd(i * 2.2) * 0.25})`; ctx.fillRect(Math.floor(rnd(i * 1.9 + 3) * 256), Math.floor(rnd(i * 2.6 + 9) * 256), 1 + (i % 7 === 0), 1 + (i % 11 === 0)); }
  }), 'repeat');
  return _grain;
}
/** textured photogram white (faint cyan mottling + fibres); pattern sticks to the object's transform */
function whitePat() {
  if (!_white) _white = ctx.createPattern(cached('cy_white', 256, 256, 1, () => {
    ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const x = rnd(i * 3.1) * 256, y = rnd(i * 4.7) * 256, r = 20 + rnd(i * 5.3) * 60;
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(170,215,235,${0.12 + rnd(i) * 0.14})`); g.addColorStop(1, 'rgba(170,215,235,0)'); ctx.fillStyle = g; ctx.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 160; i++) { const x = rnd(i * 6.1 + 2) * 256, y = rnd(i * 7.7 + 1) * 256, a = rnd(i * 8.3) * TAU, L = 5 + rnd(i * 9.1) * 16;
      ctx.strokeStyle = `rgba(120,170,205,${0.08 + rnd(i * 2.9) * 0.12})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); }
  }), 'repeat');
  return _white;
}

// ---------- background ----------
export function paper(lt = 0, o = {}) {
  const tone = o.tone || 'blue', img = paperImg(tone), over = o.edge === false ? 70 : 12;
  const dx = Math.sin(lt * 0.23) * 6, dy = Math.cos(lt * 0.19) * 5;
  ctx.drawImage(img, -over + dx, -over * 1.4 + dy, W + over * 2, H + over * 2.8);
  // slow exposure shimmer
  const sx = lerp(-400, W + 400, ((lt * 0.07) % 1)); const g = ctx.createLinearGradient(sx - 380, 0, sx + 380, 500);
  g.addColorStop(0, 'rgba(160,210,240,0)'); g.addColorStop(0.5, 'rgba(160,210,240,0.045)'); g.addColorStop(1, 'rgba(160,210,240,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (tone === 'wet') for (let i = 0; i < 9; i++) { const x = rnd(i * 3.3) * W, y = ((lt * (90 + rnd(i) * 120) + rnd(i * 5) * H) % (H + 600)) - 300;
    const gg = ctx.createLinearGradient(0, y - 260, 0, y + 260); gg.addColorStop(0, 'rgba(210,240,255,0)'); gg.addColorStop(0.5, 'rgba(210,240,255,0.10)'); gg.addColorStop(1, 'rgba(210,240,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x - 6 - rnd(i * 7) * 14, y - 260, 12 + rnd(i * 7) * 28, 520); }
  ctx.save(); ctx.globalAlpha = o.grain ?? 0.5; ctx.translate((lt * 14) % 256 - 256, (lt * 9) % 256 - 256); ctx.fillStyle = grainPat(); ctx.fillRect(-300, -300, W + 900, H + 900); ctx.restore();
}

// ---------- photograms ----------
/** draw only the blurred shadow of a path (shape itself is pushed off-canvas) */
function haloPass(build, col, blur) {
  ctx.save(); const m = ctx.getTransform(); ctx.setTransform(m.a, m.b, m.c, m.d, m.e - 30000, m.f); build(); ctx.setTransform(m);
  ctx.shadowOffsetX = 30000; ctx.shadowOffsetY = 0; ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
}
export function shape(src, a = 1, o = {}) {
  if (a <= 0) return; const build = builder(src), halo = o.halo ?? 0.35;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  if (halo > 0) haloPass(build, rgba(o.haloCol || PAL.cyanW, clamp(0.55 * halo)), o.haloR ?? 36);
  ctx.fillStyle = o.col || whitePat(); ctx.shadowColor = rgba(o.haloCol || PAL.cyanW, 0.9); ctx.shadowBlur = o.blur ?? 5; build(); ctx.fill();
  ctx.restore();
}
function bbox(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const f = Array.isArray(pts[0][0]) ? pts.flat() : pts; for (const [x, y] of f) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; }
export function expose(src, p, o = {}) {
  if (p <= 0) return; const k = Math.pow(clamp(p), 1.6), build = builder(src), a = (o.a ?? 1) * clamp(p * 4);
  if (o.dark) { let { cx, cy, r } = o; if (cx == null && typeof src !== 'function') { const b = bbox(src); cx = (b[0] + b[2]) / 2; cy = (b[1] + b[3]) / 2; r = Math.max(b[2] - b[0], b[3] - b[1]) * 0.9; } if (cx != null) glow(cx, cy, r, PAL.ink, o.dark * k); }
  if (k < 1) { ctx.save(); ctx.globalAlpha *= a * (1 - k) * 0.85; ctx.fillStyle = PAL.cyan; ctx.shadowColor = rgba(PAL.cyan, 0.9); ctx.shadowBlur = lerp(40, 12, k); build(); ctx.fill(); ctx.restore(); }
  shape(build, a * k, { ...o, blur: lerp(26, o.blur ?? 5, k), halo: (o.halo ?? 0.35) + Math.sin(clamp(p) * Math.PI) * 0.9 });
}

// ---------- figures ----------
function sleeve(sx, sy, ar, w = 30, L = 148) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.1 - ar * 2.35); ctx.roundRect(-w / 2, -8, w, L, w / 2); ctx.restore(); }
function bowlPath(x, y, r = 40) { ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI); ctx.closePath(); }
function legs(ph, walking, w = 32, L = 124) { for (const i of [-1, 1]) { ctx.save(); ctx.translate(i * 20, -120); ctx.rotate(walking ? Math.sin(ph + (i > 0 ? Math.PI : 0)) * 0.3 : 0); ctx.roundRect(-w / 2, 0, w, L, 12); ctx.restore(); } }
const BODY = {
  robed(o, ph, wk) {
    const sw = wk ? Math.sin(ph) * 8 : 0;
    ctx.moveTo(0, -324); ctx.bezierCurveTo(27, -324, 42, -304, 42, -278); ctx.bezierCurveTo(42, -262, 44, -252, 50, -244);
    ctx.bezierCurveTo(62, -236, 76, -230, 80, -212); ctx.bezierCurveTo(84, -150, 82, -70, 90 + sw, 0); ctx.quadraticCurveTo(44, 10, 0, 3); ctx.quadraticCurveTo(-44, 10, -90 + sw, 0);
    ctx.bezierCurveTo(-82, -70, -84, -150, -80, -212); ctx.bezierCurveTo(-76, -230, -62, -236, -50, -244); ctx.bezierCurveTo(-44, -252, -42, -262, -42, -278); ctx.bezierCurveTo(-42, -304, -27, -324, 0, -324); ctx.closePath();
    if (o.arm) sleeve(62, -214, o.arm, 34, 150);
    if (o.bowl) { sleeve(58, -210, 0.62, 30, 120); bowlPath(118, -166, 42); }
  },
  follower(o, ph, wk) {
    ctx.moveTo(32, -282); ctx.arc(0, -282, 32, 0, TAU); ctx.closePath();
    addPoly([[-28, -246], [28, -246], [56, -228], [48, -112], [-48, -112], [-56, -228]]); legs(ph, wk);
    if (o.arm) sleeve(48, -224, o.arm, 26, 124);
    if (o.bowl) { sleeve(44, -222, 0.62, 26, 110); bowlPath(98, -186, 36); }
  },
  hungry(o, ph, wk) {
    ctx.moveTo(29, -278); ctx.arc(0, -278, 29, 0, TAU); ctx.closePath();
    addPoly([[-22, -244], [22, -244], [46, -226], [38, -112], [-38, -112], [-46, -226]]); legs(ph, wk, 24, 124);
    if (o.arm) sleeve(40, -222, o.arm, 20, 120);
    if (o.bowl ?? true) { sleeve(36, -220, 0.66, 20, 104); bowlPath(92, -190, 36); }
  },
  official(o, ph, wk) {
    ctx.moveTo(28, -268); ctx.arc(0, -268, 28, 0, TAU); ctx.closePath();
    ctx.moveTo(56, -292); ctx.ellipse(0, -292, 56, 11, 0, 0, TAU); ctx.closePath();
    ctx.moveTo(34, -292); ctx.ellipse(0, -292, 34, 34, 0, Math.PI, TAU); ctx.closePath();
    addPoly([[-30, -240], [30, -240], [58, -224], [52, -100], [-52, -100], [-58, -224]]); legs(ph, wk, 30, 124);
    if (o.arm) sleeve(50, -222, o.arm, 26, 124);
  },
};
export function figure(x, y, s = 1, o = {}) {
  const kind = BODY[o.kind] ? o.kind : 'robed', p = o.p ?? 1, b = clamp(o.bleach || 0), dir = o.dir || 1;
  if (p <= 0 || b >= 1) return;
  const wk = o.walk != null && o.walk !== false, ph = wk ? o.walk * 6 : 0, bob = wk ? Math.abs(Math.sin(ph)) * 7 : 0;
  ctx.save(); ctx.translate(x, y - bob * s); ctx.scale(s * dir, s * (1 + b * 0.06));
  const bow = (o.bow ?? (kind === 'hungry' ? 0.15 : 0)) + (wk ? Math.sin(ph * 2) * 0.02 : 0); if (bow) ctx.transform(1, 0, -bow * 0.42, 1 - bow * 0.05, 0, 0);
  const base = { robed: null, follower: PAL.cyan, hungry: PAL.cyanW, official: PAL.sepiaLt }[kind];
  const col = b > 0 && base ? mixc(base, '#FFFFFF', seg(b, 0, 0.45)) : base || undefined;
  const haloCol = kind === 'official' && b < 0.3 ? PAL.sepiaLt : PAL.cyanW, a = (o.a ?? 1) * (1 - seg(b, 0.45, 1));
  const build = () => { ctx.beginPath(); BODY[kind](o, ph, wk); };
  if (b > 0) glow(0, -170, 230 * (1 + b * 1.6), PAL.cyanW, Math.sin(b * Math.PI) * 0.55);
  expose(build, p, { col, a, blur: lerp(5, 46, b), halo: 0.35 + b * 1.4, haloR: 36 + b * 60, haloCol });
  const da = a * clamp(p * 2 - 1) * (1 - seg(b, 0, 0.3));
  if (da > 0) {
    if (kind === 'robed') { const c = PAL.light;
      strokeLine([[-40, -262], [-18, -250], [18, -250], [40, -262]], c, 3, da * 0.6); strokeLine([[-62, -214], [-36, -200], [0, -196], [36, -200], [62, -214]], c, 2.5, da * 0.4);
      strokeLine([[-22, -190], [-30, -110], [-36, -14]], c, 3, da * 0.42); strokeLine([[24, -188], [30, -100], [34, -14]], c, 3, da * 0.42); strokeLine([[-66, -200], [-60, -120]], c, 2.5, da * 0.35); strokeLine([[66, -200], [62, -120]], c, 2.5, da * 0.35);
    } else if (kind === 'official') { strokeLine([[-52, -150], [52, -150]], PAL.sepiaDk, 5, da * 0.8); for (let i = 0; i < 4; i++) { ctx.globalAlpha = da; ctx.fillStyle = PAL.sepiaDk; ctx.beginPath(); ctx.arc(0, -226 + i * 26, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
      strokeLine([[-34, -298], [34, -298]], PAL.sepia, 4, da * 0.8);
    } else strokeLine([[-40, -200], [0, -170], [40, -200]], PAL.light, 2.5, da * 0.35);
  }
  if (b > 0) glow(0, -170, 160 * (1 + b), PAL.white, Math.sin(b * Math.PI) * 0.75);
  ctx.restore();
}
export function crowd(x0, x1, y, n, lt, o = {}) {
  const kind = o.kind || 'hungry', s = o.s ?? 0.5, P = o.p ?? 1; const order = [];
  for (let i = 0; i < n; i++) order.push(i); order.sort((a, b) => (b % 2) - (a % 2));
  for (const i of order) { const u = n > 1 ? i / (n - 1) : 0.5, back = i % 2 === 1, ss = s * (back ? 0.84 : 1) * (0.92 + rnd(i * 3.7) * 0.16);
    const xx = lerp(x0, x1, u) + (rnd(i * 5.1) - 0.5) * 30, yy = y - (back ? 46 * s : 0) - Math.abs(Math.sin(lt * 2.2 + i * 1.3)) * 4;
    figure(xx, yy, ss, { kind, bowl: o.bowl ?? kind === 'hungry', p: clamp(P * 1.6 - u * 0.6), a: (o.a ?? 1) * (back ? 0.8 : 1), walk: o.walk ? lt + i * 0.37 : undefined, dir: o.dir || 1, bow: kind === 'hungry' ? 0.12 + rnd(i) * 0.12 : 0 }); }
}

// ---------- THE DOOR ----------
const OW = 200, TOP = -660, EYE = -330, BY = -330;
function interior(o) {
  ctx.save(); ctx.beginPath(); ctx.rect(-OW, TOP, OW * 2, -TOP); ctx.clip();
  ctx.fillStyle = PAL.ink; ctx.fillRect(-OW, TOP, OW * 2, -TOP);
  if (o.empty) {
    const bw = [[-118, -548], [118, -548], [118, -152], [-118, -152]];
    const fill = (pts, c) => { polyPath(pts); ctx.fillStyle = c; ctx.fill(); };
    fill([[-OW, TOP], [OW, TOP], bw[1], bw[0]], '#051A3A'); fill([[-OW, 0], [OW, 0], bw[2], bw[3]], '#124782');
    fill([[-OW, TOP], bw[0], bw[3], [-OW, 0]], '#0A2B58'); fill([[OW, TOP], bw[1], bw[2], [OW, 0]], '#0C3264');
    polyPath(bw); const g = ctx.createRadialGradient(0, -360, 20, 0, -350, 240); g.addColorStop(0, '#2468A8'); g.addColorStop(1, '#14457F'); ctx.fillStyle = g; ctx.fill();
    for (const [a, b] of [[[-OW, TOP], bw[0]], [[OW, TOP], bw[1]], [[OW, 0], bw[2]], [[-OW, 0], bw[3]]]) strokeLine([a, b], PAL.light, 2.5, 0.55);
    strokeLine([...bw, bw[0]], PAL.light, 2.5, 0.55);
    polyPath([[-150, 0], [150, 0], [80, -152], [-80, -152]]); ctx.fillStyle = 'rgba(200,235,250,0.10)'; ctx.fill();
  } else { const g = ctx.createLinearGradient(0, TOP, 0, 0); g.addColorStop(0, '#020A1A'); g.addColorStop(1, '#0A2550'); ctx.fillStyle = g; ctx.fillRect(-OW, TOP, OW * 2, -TOP); }
  const pr = o.pour || 0; if (pr > 0) { const g = ctx.createRadialGradient(0, -360, 10, 0, -330, 420); g.addColorStop(0, rgba(PAL.white, pr)); g.addColorStop(1, rgba(PAL.cyanW, pr * 0.75)); ctx.fillStyle = g; ctx.fillRect(-OW, TOP, OW * 2, -TOP); }
  ctx.restore();
}
function leaf(side, th, forced) {
  const hx = side * OW, Lw = OW - 3, fx = hx - side * Lw * Math.cos(th), f = 1 - 0.17 * Math.sin(th);
  const A = [hx, TOP], B = [fx, EYE + (TOP - EYE) * f], C = [fx, EYE + (0 - EYE) * f], D = [hx, 0], q = (u, v) => Q(A, B, C, D, u, v);
  shape([A, B, C, D], 1, { halo: 0.25, blur: 4 });
  if (th > 0.01) { polyPath([A, B, C, D]); ctx.fillStyle = rgba(PAL.mid, 0.6 * Math.sin(th)); ctx.fill(); }
  for (let k = 1; k < 4; k++) strokeLine([q(k / 4, 0.01), q(k / 4, 0.99)], PAL.light, 3, 0.6);
  for (const v of [0.15, 0.2, 0.8, 0.85]) strokeLine([q(0.03, v), q(0.97, v)], PAL.light, 2.5, 0.5);
  strokeLine([q(0.08, 0.8), q(0.92, 0.2)], PAL.light, 2.5, 0.38); strokeLine([q(0.08, 0.85), q(0.92, 0.25)], PAL.light, 2.5, 0.38);
  ctx.fillStyle = rgba(PAL.mid, 0.7); for (const v of [0.175, 0.825]) for (let k = 0; k < 4; k++) { const [x, y] = q(0.125 + k / 4, v); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill(); }
  if (forced > 0) for (let i = 0; i < 4; i++) { const pts = [q(1, 0.5 + (i - 1.5) * 0.03)]; let u = 1, v = 0.5 + (i - 1.5) * 0.03;
    const n = Math.ceil(6 * clamp(forced * 2)); for (let j = 0; j < n; j++) { u -= 0.05 + rnd(i * 9 + j + side * 3) * 0.06; v += (rnd(i * 7 + j * 3 + side) - 0.5) * 0.09; pts.push(q(u, v)); }
    strokeLine(pts, PAL.deep, 3.5, 0.9); }
  if (th > 0.01) strokeLine([B, C], PAL.cyan, 7, 0.9);
}
export function door(x, y, s = 1, o = {}) {
  const open = clamp(o.open || 0), forced = clamp(o.forced || 0), th = open * 1.32;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  glow(0, -330, 560, PAL.ink, 0.45);
  if (open > 0.001) interior(o);
  leaf(-1, th, forced); leaf(1, th, forced);
  shape([[-244, -704], [244, -704], [244, 4], [204, 4], [204, -664], [-204, -664], [-204, 4], [-244, 4]], 1, { col: PAL.cyanW, halo: 0.3 });
  for (const fx of [-232, -216, 216, 232]) strokeLine([[fx, -690], [fx, -4]], PAL.light, 2, 0.35); strokeLine([[-230, -684], [230, -684]], PAL.light, 2, 0.35);
  shape(rectPts(-276, 4, 552, 18), 1, { col: PAL.cyan, halo: 0.15 });
  if (open < 0.02) strokeLine([[0, TOP + 4], [0, -4]], PAL.deep, 3, 0.8);
  const ck = o.crack || 0;
  if (ck > 0) { ctx.save(); ctx.shadowColor = PAL.white; ctx.shadowBlur = 26; ctx.fillStyle = rgba(PAL.white, clamp(ck)); ctx.fillRect(-3, TOP + 6, 6, -TOP - 8); ctx.fillRect(-196, -6, 392, 6); ctx.restore();
    polyPath([[-200, 2], [200, 2], [420, 170], [-420, 170]]); const g = ctx.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, rgba(PAL.white, 0.55 * ck)); g.addColorStop(1, rgba(PAL.white, 0)); ctx.fillStyle = g; ctx.fill();
    glow(0, -330, 300, PAL.white, 0.25 * ck); }
  if (open < 0.05) {
    const bp = clamp(o.bolt ?? 0), x0 = lerp(-195, -100, bp), fall = forced, iron = (fn) => { ctx.fillStyle = PAL.ink; ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 2.5; fn(); ctx.fill(); ctx.stroke(); };
    ctx.save(); ctx.shadowColor = 'rgba(2,10,30,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    iron(() => { ctx.beginPath(); ctx.roundRect(x0, BY - 11, 190, 22, 6); });
    iron(() => { ctx.beginPath(); ctx.rect(x0 + 66, BY - 44, 10, 34); ctx.moveTo(x0 + 83, BY - 50); ctx.arc(x0 + 71, BY - 50, 12, 0, TAU); });
    for (const sx of [-172, -60]) iron(() => { ctx.beginPath(); ctx.roundRect(sx - 12, BY - 20, 24, 40, 4); });
    ctx.save(); ctx.translate(fall * 60, 760 * fall * fall); ctx.rotate(fall * 1.6);
    iron(() => { ctx.beginPath(); ctx.roundRect(58, BY - 22, 26, 44, 4); });
    if (o.lock) { const ts = o.lockSwing, ang = ts == null || ts < 0 ? 0 : 0.7 * Math.exp(-ts * 2.2) * Math.sin(ts * 9);
      ctx.translate(71, BY + 18); ctx.rotate(ang + fall * 1.2);
      ctx.beginPath(); ctx.arc(0, 22, 19, Math.PI, 0); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 4; ctx.stroke();
      iron(() => { ctx.beginPath(); ctx.roundRect(-34, 34, 68, 64, 10); }); ctx.shadowColor = 'transparent';
      ctx.fillStyle = PAL.light; ctx.beginPath(); ctx.arc(0, 60, 7, 0, TAU); ctx.fill(); ctx.fillRect(-3, 60, 6, 20); }
    ctx.restore(); ctx.restore();
  }
  const lk = o.light || 0;
  if (lk > 0) { ctx.save(); ctx.scale(1, 0.24); glow(0, 30, 460, PAL.amber, 0.5 * lk); ctx.restore();
    ctx.save(); ctx.shadowColor = PAL.amber; ctx.shadowBlur = 24; ctx.fillStyle = rgba(PAL.amberHi, clamp(lk)); ctx.fillRect(-196, -8, 392, 8); ctx.fillRect(-196, -8, 392, 8); ctx.restore(); }
  if (forced > 0 && forced < 1) for (let i = 0; i < 18; i++) { const a = rnd(i * 3 + 1) * TAU, v = 200 + rnd(i * 7 + 2) * 520;
    ctx.save(); ctx.translate(Math.cos(a) * v * forced, BY + Math.sin(a) * v * forced * 0.6 + 700 * forced * forced); ctx.rotate(forced * 10 * rnd(i * 5) + a);
    ctx.globalAlpha = 1 - forced; polyPath([[-4, -24], [4, -24], [2, 24], [-2, 24]]); ctx.fillStyle = PAL.paper; ctx.fill(); ctx.restore(); }
  const pr = o.pour || 0;
  if (pr > 0 && open > 0.001) { polyPath([[-200, 2], [200, 2], [600, 460], [-600, 460]]); const g = ctx.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, rgba(PAL.white, 0.6 * pr)); g.addColorStop(1, rgba(PAL.cyanW, 0)); ctx.fillStyle = g; ctx.fill();
    bloom(0, -340, 640, pr * 0.8); }
  ctx.restore();
}
export function room(x, y, w, h, p = 1, o = {}) {
  if (p <= 0) return; const a = o.a ?? 1, x0 = x - w / 2, y0 = y - h / 2, x1 = x + w / 2, y1 = y + h / 2, bw = w * 0.26, bh = h * 0.26, by = y - h * 0.04;
  const b = [[x - bw, by - bh], [x + bw, by - bh], [x + bw, by + bh], [x - bw, by + bh]];
  ctx.save(); ctx.globalAlpha *= a * clamp(p * 2);
  polyPath([[x0, y1], [x1, y1], b[2], b[3]]); ctx.fillStyle = rgba(PAL.light, 0.16); ctx.fill(); polyPath(b); ctx.fillStyle = rgba(PAL.light, 0.1); ctx.fill(); ctx.restore();
  const lines = [[...b, b[0]], [[x0, y0], b[0]], [[x1, y0], b[1]], [[x1, y1], b[2]], [[x0, y1], b[3]]];
  ctx.save(); ctx.shadowColor = PAL.cyanW; ctx.shadowBlur = 12; lines.forEach((L, i) => strokeLine(part(L, clamp(p * 1.5 - i * 0.1)), PAL.cyanW, o.lw ?? 5, a)); ctx.restore();
}

// ---------- props ----------
export function fire(x, y, s = 1, lt = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1;
  glow(0, -90, 330, PAL.amber, 0.3 + 0.06 * Math.sin(lt * 11) + 0.04 * Math.sin(lt * 23));
  for (const r of [-0.22, 0.22]) { ctx.save(); ctx.translate(0, -22); ctx.rotate(r); shape(() => { ctx.beginPath(); ctx.roundRect(-120, -12, 240, 24, 8); }, 1, { col: PAL.light, halo: 0 }); ctx.restore(); }
  shape(() => { ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-170, -52); ctx.lineTo(-150, -64); ctx.lineTo(-100, -60); ctx.lineTo(-92, 0); ctx.closePath();
    ctx.moveTo(92, 0); ctx.lineTo(100, -58); ctx.lineTo(152, -66); ctx.lineTo(172, -50); ctx.lineTo(170, 0); ctx.closePath(); ctx.roundRect(-210, 0, 420, 20, 6); }, 1, { col: PAL.cyanW, halo: 0.2 });
  const tongue = (bx, w, h, tip) => { ctx.beginPath(); ctx.moveTo(bx - w, -20); ctx.bezierCurveTo(bx - w * 1.15, -h * 0.4, tip - w * 0.2, -h * 0.7, tip, -h); ctx.bezierCurveTo(tip + w * 0.35, -h * 0.62, bx + w * 1.1, -h * 0.35, bx + w, -20); ctx.quadraticCurveTo(bx, 0, bx - w, -20); };
  const T = []; for (const i of [0, 6, 1, 5, 2, 4, 3]) { const d = Math.abs(i - 3); T.push([(i - 3) * 24, 44 - d * 5, (250 - d * 42 - rnd(i * 3) * 30) * (0.82 + 0.12 * Math.sin(lt * 8.3 + i * 1.7) + 0.06 * Math.sin(lt * 21 + i * 2.3)), (i - 3) * 24 + Math.sin(lt * 4.7 + i * 2.1) * 26 + Math.sin(lt * 11 + i) * 8]); }
  ctx.save(); ctx.shadowColor = PAL.amber; ctx.shadowBlur = 34; ctx.fillStyle = rgba(PAL.amber, 0.92); for (const [bx, w, h, tp] of T) { tongue(bx, w, h, tp); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.fillStyle = PAL.amberHi; for (const [bx, w, h, tp] of T) { tongue(bx, w * 0.55, h * 0.62, lerp(bx, tp, 0.7)); ctx.fill(); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,245,220,0.6)'; for (const [bx, w, h, tp] of T.slice(4)) { tongue(bx, w * 0.3, h * 0.34, lerp(bx, tp, 0.4)); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.shadowColor = PAL.amber; ctx.shadowBlur = 10;
  for (let i = 0; i < 16; i++) { const per = 1.3 + rnd(i) * 1.3, u = (((lt + rnd(i * 3) * per) / per) % 1 + 1) % 1;
    ctx.globalAlpha = (o.a ?? 1) * (1 - u) * 0.95; ctx.fillStyle = PAL.amberHi; ctx.beginPath();
    ctx.arc((rnd(i * 5) - 0.5) * 140 + Math.sin(lt * 3 + i) * 24 * u, -60 - u * (300 + rnd(i * 7) * 220), 2.5 + rnd(i * 9) * 3, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
export function pot(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1;
  if (o.lt != null) for (let i = 0; i < 3; i++) { const u = ((o.lt * 0.5 + i / 3) % 1); const pts = []; for (let k = 0; k <= 10; k++) { const v = k / 10; pts.push([(i - 1) * 34 + Math.sin(v * 5 + o.lt * 2 + i) * 22 * v, -190 - v * 240 * (0.5 + u)]); }
    strokeLine(pts, PAL.cyanW, 10 - u * 4, 0.28 * Math.sin(u * Math.PI)); }
  shape(() => { ctx.beginPath(); ctx.moveTo(-64, -182); ctx.lineTo(64, -182); ctx.lineTo(56, -162); ctx.bezierCurveTo(134, -140, 134, -18, 60, -4); ctx.quadraticCurveTo(0, 6, -60, -4); ctx.bezierCurveTo(-134, -18, -134, -140, -56, -162); ctx.closePath(); }, 1, { halo: 0.3 });
  strokeLine([[-58, -164], [58, -164]], PAL.light, 3, 0.6); strokeLine([[-100, -96], [-40, -88], [40, -88], [100, -96]], PAL.light, 3, 0.45);
  ctx.restore();
}
export function record(x, y, w, h, p = 1, o = {}) {
  const tone = o.tone || 'sepia', seed = o.seed ?? 1, blue = tone === 'blue';
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.globalAlpha *= o.a ?? 1;
  const edge = raggedRect(-w / 2, -h / 2, w / 2, h / 2, seed * 7, 5);
  ctx.save(); ctx.shadowColor = 'rgba(2,10,28,0.55)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; polyPath(edge);
  if (blue) ctx.fillStyle = whitePat(); else { const g = ctx.createRadialGradient(0, 0, Math.min(w, h) * 0.2, 0, 0, Math.max(w, h) * 0.7); g.addColorStop(0, '#EBD5AE'); g.addColorStop(1, '#C49A66'); ctx.fillStyle = g; }
  ctx.fill(); ctx.restore();
  const ink = blue ? PAL.mid : PAL.sepiaDk;
  if (!blue) { ctx.save(); polyPath(edge); ctx.clip(); for (let i = 0; i < 5; i++) glow((rnd(i * 3 + seed) - 0.5) * w, (rnd(i * 5 + seed) - 0.5) * h, 60 + rnd(i * 7) * 90, PAL.sepia, 0.16); ctx.restore(); }
  const xs = -w / 2 + w * 0.09, xe = w / 2 - w * 0.09, top = -h / 2 + h * 0.1, rows = Math.max(3, Math.floor((h * 0.72) / 34)), lh = (h * 0.72) / rows;
  ctx.save(); ctx.globalAlpha *= clamp(p * 6); ctx.fillStyle = rgba(ink, 0.8); ctx.fillRect(xs, top, (xe - xs) * 0.45 * clamp(p * 5), 14); ctx.restore();
  ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) { const rp = clamp(p * (rows + 2) * 1.05 - r - 1); if (rp <= 0) break; const yy = top + 40 + r * lh, end = lerp(xs, r === rows - 1 ? lerp(xs, xe, 0.55) : xe, rp);
    let cx = xs + (r % 4 === 0 ? 30 : 0), k = 0; ctx.strokeStyle = rgba(ink, 0.62); ctx.lineWidth = 4.5; ctx.beginPath();
    while (cx < end) { const ww = 16 + rnd(r * 31 + k * 7 + seed) * 70; ctx.moveTo(cx, yy + Math.sin(k + r) * 1.5); ctx.lineTo(Math.min(cx + ww, end), yy + Math.sin(k + r + 1) * 1.5); cx += ww + 12; k++; }
    ctx.stroke(); }
  if (o.seal !== false && p > 0.85) { const sa = seg(p, 0.85, 1); ctx.save(); ctx.globalAlpha *= sa; ctx.translate(w * 0.3, h * 0.36); ctx.rotate(-0.3);
    ctx.strokeStyle = rgba(blue ? PAL.mid : PAL.rust, 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 38, 0, TAU); ctx.stroke(); ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  if (o.clip !== false) { ctx.save(); ctx.translate(0, -h / 2); ctx.shadowColor = 'rgba(2,10,28,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    strokeLine([[-26, -12], [-16, -52], [16, -52], [26, -12]], PAL.cyanW, 5);
    polyPath([[-46, -14], [46, -14], [40, 26], [-40, 26]]); ctx.fillStyle = PAL.ink; ctx.fill(); ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 2.5; ctx.stroke();
    strokeLine([[-38, -2], [38, -2]], PAL.light, 2, 0.7); ctx.restore(); }
  ctx.restore();
}
export function clipLine(lt, y = 230, items = [], o = {}) {
  const sag = o.sag ?? 40, ly = (x) => y + sag * Math.sin(clamp((x + 60) / (W + 120)) * Math.PI), pts = [];
  for (let x = -60; x <= W + 60; x += 40) pts.push([x, ly(x)]);
  ctx.save(); ctx.shadowColor = PAL.cyanW; ctx.shadowBlur = 6; strokeLine(pts, PAL.cyanW, 3, 0.85); ctx.restore();
  items.forEach((it, i) => { const w = it.w ?? 300, h = it.h ?? 380, ang = Math.sin(lt * 1.6 + i * 1.9) * (it.amp ?? 0.045);
    ctx.save(); ctx.translate(it.x, ly(it.x)); ctx.rotate(ang);
    if ((it.tone || 'sepia') === 'sepia') record(0, 24 + h / 2, w, h, it.p ?? 1, { clip: false, seed: i + 1, seal: false });
    else { ctx.save(); ctx.shadowColor = 'rgba(2,10,28,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; ctx.fillStyle = PAL.paper; ctx.fillRect(-w / 2, 24, w, h); ctx.restore();
      const g = ctx.createRadialGradient(0, 24 + h / 2, 20, 0, 24 + h / 2, h * 0.7); g.addColorStop(0, '#1E62A4'); g.addColorStop(1, '#082854'); ctx.fillStyle = g; ctx.fillRect(-w / 2 + 16, 40, w - 32, h - 32);
      if (it.draw) { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 16, 40, w - 32, h - 32); ctx.clip(); ctx.translate(-w / 2 + 16, 40); it.draw(w - 32, h - 32); ctx.restore(); } }
    shape(() => { ctx.beginPath(); ctx.roundRect(-16, -26, 13, 74, 4); ctx.roundRect(3, -26, 13, 74, 4); }, 1, { col: PAL.cyan, halo: 0.1 });
    ctx.fillStyle = PAL.deep; ctx.beginPath(); ctx.arc(0, 4, 6, 0, TAU); ctx.fill(); ctx.restore(); });
}
export function drips(x, y, lt, n = 6, o = {}) {
  const w = o.w ?? 240, len = o.len ?? 520, a = o.a ?? 1, sd = o.seed ?? 0; if (lt <= 0) return;
  for (let i = 0; i < n; i++) { const dx = x + (rnd(i * 7 + sd) - 0.5) * w, delay = rnd(i * 3 + sd) * 0.8, v = 140 + rnd(i * 5 + sd) * 280;
    const L = Math.min((lt - delay) * v, len * (0.4 + rnd(i * 11 + sd) * 0.6)); if (L <= 0) continue;
    const pts = []; for (let k = 0; k <= 8; k++) pts.push([dx + Math.sin(k * 0.9 + i) * 3 * (k / 8), y + L * k / 8]);
    strokeLine(pts, PAL.cyanW, 3 + rnd(i * 13 + sd) * 3, 0.32 * a);
    ctx.save(); ctx.shadowColor = PAL.cyanW; ctx.shadowBlur = 10; ctx.fillStyle = rgba(PAL.cyanW, 0.85 * a); ctx.beginPath(); ctx.ellipse(pts[8][0], y + L, 5 + rnd(i) * 3, 7 + rnd(i) * 4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
}

// ---------- transitions & overlays ----------
export function sunFlash(lt, t0 = 0, a = 1) {
  const u = lt - t0; if (u < -0.02 || u > 1.4) return; const k = (u < 0.1 ? clamp(u / 0.1) : Math.exp(-(u - 0.1) * 3.2)) * a;
  bloom(540, 860, 900 * (0.7 + u), k); flash(k * 0.88, PAL.white);
}
function wetImg() {
  return cached('cy_wet', W, H, 0.5, () => {
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0B3468'); g.addColorStop(0.5, '#155592'); g.addColorStop(1, '#0B3468'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = rnd(i * 2.3) * W, ww = 2 + rnd(i * 3.1) * 22, a = 0.015 + rnd(i * 4.7) * (i % 11 === 0 ? 0.1 : 0.04); ctx.fillStyle = `rgba(200,236,252,${a})`; ctx.fillRect(x, 0, ww, H); }
    for (let i = 0; i < 60; i++) { const x = rnd(i * 7.7) * W, y = rnd(i * 8.8) * H, r = 80 + rnd(i * 9.9) * 220;
      for (const yy of [y - H, y, y + H]) { const gg = ctx.createRadialGradient(x, yy, 0, x, yy, r); gg.addColorStop(0, `rgba(${i % 2 ? '4,20,48' : '120,190,235'},0.12)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.fillRect(x - r, yy - r, 2 * r, 2 * r); } }
  });
}
export function rinse(p, dir = 'down') {
  if (p <= 0 || p >= 2) return; let LW = W, LH = H; ctx.save();
  if (dir === 1 || dir === 'right') { ctx.translate(0, H); ctx.rotate(-Math.PI / 2); LW = H; LH = W; }
  else if (dir === -1 || dir === 'left') { ctx.translate(W, 0); ctx.rotate(Math.PI / 2); LW = H; LH = W; }
  else if (dir === 'up') { ctx.translate(W, H); ctx.rotate(Math.PI); }
  const cover = p <= 1, e = cover ? eio(p) : eio(p - 1), base = cover ? lerp(-140, LH + 320, e) : lerp(-320, LH + 140, e);
  const ed = (x) => base + Math.sin(x * 0.012 + p * 9) * 18 + Math.sin(x * 0.037 + p * 5) * 8;
  const tongues = []; for (let i = 0; i < 16; i++) { const tx = rnd(i * 4.1) * LW, tl = (30 + rnd(i * 3.3) * 100) * (0.6 + 0.4 * Math.sin(p * 6 + i)), tw = 10 + rnd(i * 5.7) * 14; tongues.push([tx, tl, tw]); }
  const region = () => { ctx.beginPath();
    if (cover) { ctx.moveTo(-300, -300); ctx.lineTo(LW + 300, -300); for (let x = LW + 300; x >= -300; x -= 24) ctx.lineTo(x, ed(x)); ctx.closePath();
      for (const [tx, tl, tw] of tongues) ctx.roundRect(tx - tw / 2, ed(tx) - 10, tw, tl + 10, tw / 2); }
    else { for (let x = -300; x <= LW + 300; x += 24) x === -300 ? ctx.moveTo(x, ed(x)) : ctx.lineTo(x, ed(x)); ctx.lineTo(LW + 300, LH + 300); ctx.lineTo(-300, LH + 300); ctx.closePath(); } };
  if (!cover) for (let i = 0; i < 12; i++) { const tx = rnd(i * 9.1 + 3) * LW, L = (base + 300) * (0.3 + rnd(i * 2.2) * 0.6); if (L > 0) strokeLine([[tx, base - L], [tx + Math.sin(i) * 4, base]], PAL.cyanW, 3 + rnd(i) * 3, 0.22); }
  ctx.save(); region(); ctx.clip(); ctx.globalAlpha = 1; const off = (p * 1400) % LH, img = wetImg();
  ctx.drawImage(img, -300, off - LH, LW + 600, LH); ctx.drawImage(img, -300, off, LW + 600, LH); ctx.drawImage(img, -300, off - 2 * LH, LW + 600, LH); ctx.restore();
  const epts = []; for (let x = -300; x <= LW + 300; x += 24) epts.push([x, ed(x)]);
  ctx.save(); ctx.shadowColor = PAL.cyanW; ctx.shadowBlur = 16; strokeLine(epts, PAL.cyanW, 5, 0.8); ctx.restore();
  strokeLine(epts.map(([x, y]) => [x, y + (cover ? -16 : 16)]), PAL.cyan, 3, 0.35);
  if (cover) { ctx.fillStyle = rgba(PAL.cyanW, 0.85); for (const [tx, tl, tw] of tongues) { ctx.beginPath(); ctx.ellipse(tx, ed(tx) + tl - tw * 0.3, tw * 0.45, tw * 0.6, 0, 0, TAU); ctx.fill(); } }
  for (let i = 0; i < 30; i++) { const fx = rnd(i * 6.3) * LW; ctx.fillStyle = rgba(PAL.white, 0.5); ctx.beginPath(); ctx.arc(fx, ed(fx) + (rnd(i * 2.1) - 0.5) * 20, 2 + rnd(i * 3) * 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function sepiaTone(p, o = {}) {
  if (p <= 0) return; const a = o.a ?? 1; ctx.save();
  let fs; if (p >= 1) fs = rgba(PAL.sepia, a); else { const u = lerp(-0.12, 1.12, eio(p)); fs = ctx.createLinearGradient(-200, -200, W + 200, H + 200);
    fs.addColorStop(0, rgba(PAL.sepia, a)); fs.addColorStop(clamp(u - 0.08, 0.001, 0.998), rgba(PAL.sepia, a)); fs.addColorStop(clamp(u + 0.08, 0.002, 0.999), rgba(PAL.sepia, 0)); fs.addColorStop(1, rgba(PAL.sepia, 0)); }
  ctx.fillStyle = fs; ctx.globalCompositeOperation = 'color'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.45; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.restore();
  if (p < 1) { const u = lerp(-0.12, 1.12, eio(p)), g = ctx.createLinearGradient(-200, -200, W + 200, H + 200);
    g.addColorStop(clamp(u - 0.02), rgba(PAL.sepiaDk, 0)); g.addColorStop(clamp(u), rgba(PAL.sepiaDk, 0.3 * a)); g.addColorStop(clamp(u + 0.02), rgba(PAL.sepiaDk, 0)); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
}
export function lightLeak(lt, a = 0.4, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen';
  glow(W * 0.94 + Math.sin(lt * 0.4) * 90, 320 + Math.sin(lt * 0.27) * 220, 720, PAL.cyanW, a * 0.55);
  glow(W * 0.04, 1500 + Math.cos(lt * 0.33) * 160, 600, PAL.cyan, a * 0.35);
  if (o.warm) glow(W * 0.9, 1650 + Math.sin(lt * 0.5) * 80, 520, PAL.amber, a * o.warm * 0.5);
  ctx.restore();
}
export function vignette(a = 0.55) { const g = ctx.createRadialGradient(540, 880, 380, 540, 900, 1250); g.addColorStop(0, rgba(PAL.ink, 0)); g.addColorStop(1, rgba(PAL.ink, a)); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
export function bloom(x, y, r, a = 1) { if (a <= 0) return; glow(x, y, r, PAL.cyanW, 0.5 * clamp(a)); glow(x, y, r * 0.55, PAL.white, 0.7 * clamp(a)); glow(x, y, r * 0.22, PAL.white, clamp(a)); }

// ---------- text ----------
export function tag(text, x, y, size = 44, o = {}) {
  const s = o.s ?? 1, a = o.a ?? 1; if (s <= 0 || a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.03); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.font = `900 ${size}px ${SANS}`; ctx.letterSpacing = `${size * 0.08}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width, pw = tw + size * 1.1, ph = size * 1.55;
  if (o.bg === 'none') { ctx.shadowColor = PAL.cyanW; ctx.shadowBlur = 22; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = rgba(PAL.ink, 0.7); ctx.strokeText(text, 0, 0); ctx.fillStyle = o.col || PAL.paper; ctx.fillText(text, 0, 0); }
  else {
    let sd = 0; for (const ch of text) sd += ch.charCodeAt(0);
    const pts = [], jx = (i) => (rnd(i + sd) - 0.5) * size * 0.14;
    for (let i = 0; i <= 6; i++) pts.push([lerp(-pw / 2, pw / 2, i / 6), -ph / 2 + (rnd(i * 3 + sd) - 0.5) * 3]);
    for (let i = 1; i <= 5; i++) pts.push([pw / 2 + jx(i * 7), lerp(-ph / 2, ph / 2, i / 6)]);
    for (let i = 6; i >= 0; i--) pts.push([lerp(-pw / 2, pw / 2, i / 6), ph / 2 + (rnd(i * 5 + sd) - 0.5) * 3]);
    for (let i = 5; i >= 1; i--) pts.push([-pw / 2 + jx(i * 11), lerp(-ph / 2, ph / 2, i / 6)]);
    ctx.save(); ctx.shadowColor = 'rgba(2,10,28,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7; polyPath(pts); ctx.fillStyle = o.bg || PAL.paper; ctx.fill(); ctx.restore();
    ctx.strokeStyle = rgba(o.col || PAL.deep, 0.55); ctx.lineWidth = 3; ctx.strokeRect(-pw / 2 + 9, -ph / 2 + 9, pw - 18, ph - 18);
    ctx.fillStyle = o.col || PAL.deep; ctx.fillText(text, 0, size * 0.04);
  }
  ctx.restore(); ctx.letterSpacing = '0px';
}
export function title(text, x, y, size, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.globalAlpha *= o.a ?? 1;
  ctx.font = `900 ${size}px ${SANS}`; ctx.letterSpacing = `${size * 0.03}px`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const tw = ctx.measureText(text).width, n = text.length, base = ctx.globalAlpha;
  for (let i = 0; i < n; i++) { const k = clamp(p * 1.7 - (i / Math.max(1, n)) * 0.7); if (k <= 0) continue; const cx = -tw / 2 + ctx.measureText(text.slice(0, i)).width, ch = text[i];
    ctx.globalAlpha = base * clamp(k * 1.5); ctx.shadowColor = 'transparent'; ctx.lineWidth = size * 0.14; ctx.strokeStyle = rgba(PAL.ink, 0.6); ctx.strokeText(ch, cx, 0);
    ctx.shadowColor = rgba(PAL.cyanW, 0.95); ctx.shadowBlur = lerp(46, 10, eo(k)); ctx.fillStyle = k < 1 ? mixc(PAL.cyan, PAL.white, k) : (o.col || PAL.paper); ctx.fillText(ch, cx, 0); }
  ctx.restore(); ctx.letterSpacing = '0px';
}
