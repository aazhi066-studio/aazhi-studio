// v32 shared kit: "Risograph Duotone Print". READ THIS HEADER FULLY before writing shots.
// Every scene is a RISOGRAPH PRINT on warm cream newsprint: flat spot-colour inks (fluoro PINK, TEAL, YELLOW, plus a little
// BLACK) printed as separate plates that overprint (multiply: pink over teal = deep violet, yellow over pink = orange) and are
// slightly MISREGISTERED (each plate offset a few px, jittering). Tones are HALFTONE DOTS. Paper grain + ink speckle everywhere.
// Things "appear" when a PLATE DROPS (slides in far out of register, then snaps into place) or a HALFTONE BLOOMS (dots grow).
// Transitions = an INK ROLLER sweeping across. Hits/death = a PINK INK SPLAT + paper tear (never gore, never a body).
// All functions draw with the shared ctx and are pure functions of the times you pass (no Math.random). Only short UPPERCASE text.
// Frame 1080x1920. Keep titles/tags/key art between y 110 and 1450 (captions live at ~1540-1740).
//
// INKS  INK = { paper, paperDk, pink, teal, yellow, black, violet (pink x teal), orange (yellow x pink), blue }
//   Colour code: NANNAN + his men = TEAL | the GIRL = PINK outline figure on yellow (always small, faceless) | the MANGO = YELLOW with a
//   pink blush (the motif, appears everywhere) | blood/danger/hit = PINK splat | enemies / Chera = BLACK + teal | poems / poet = VIOLET
//   | gold = YELLOW halftone.
//
// HELPERS
//   pop(lt, t0, d=0.3) 0..1 overshoot ease | shk(lt, t0, amp, dur=0.5) -> [dx,dy] | shake([dx,dy]) translate (inside save/restore)
//   reg(lt, t0=0, amp=1) -> [dx,dy] small misregistration offset for a plate: big at t0 (40px*amp) snapping to ~3px jitter by t0+0.35
//   plate(col, [dx,dy], fn, {a=1, blend='multiply'}) draws fn() in one ink: ctx.fillStyle/strokeStyle preset to col, offset by [dx,dy],
//     multiply blend so plates overprint. Inside fn use solid fills (ctx.fill()) or the shape helpers with col omitted.
//   flash(a, col=INK.pink) full-frame wash (multiply) | glow(x,y,r,col,a) soft ink bloom
//
// BACKGROUND (always first)
//   paper(lt, {tone:'cream'|'pink'|'teal'|'dark', grain=1}) full frame newsprint + grain + speckle; 'dark' = heavy black-teal flood
//   (for hits/end), 'pink'/'teal' = paper with a flat ink flood. Also draws faint registration marks at the corners.
//   regmarks(a=0.5) registration crosses + colour bars at the frame edges (call again late in a shot for a print-sheet feel).
//
// HALFTONE
//   ht(col, tone, {cell=16, ang=0.26, ox=0, oy=0}) -> a CanvasPattern of dots (tone 0..1 = dot size). Use as ctx.fillStyle then fill a path.
//   htRect(x,y,w,h,col,tone,{cell,ang}) | htPath(pathFn, col, tone, {cell, ang, off:[dx,dy]})  pathFn builds a path (no fill) e.g. ()=>ctx.arc(...)
//   bloom(lt, t0, d=0.5) -> 0..1 tone ramp (eo) to animate dots growing in.
//
// SHAPES (col optional: defaults to current plate colour; all multiply so they overprint)
//   blob(pts, col) solid polygon | wave(y, amp, lt, {col, k=0.012, speed=1, h=1920}) flat band filled from a wavy top edge down to y+h
//   sun(x, y, r, col, {rays=0, lt}) disc (+ rays) | hills(lt, {col, y=1180, coast=true}) Ezhimalai hill on the western coast with sea
//   stream(lt, {y=1250, h=260, col=INK.teal, flow=1}) the river: layered wavy bands with moving ripples (things float on it)
//   mango(x, y, s=1, {rot=0, a=1, bite=0}) THE MOTIF (opaque yellow base, always readable): yellow fruit with pink blush, black stem + leaf, offset pink plate; bite 0..1 cut-away
//   tree(x, y, s=1, {p=1, lt, fruit=5, cut=0, col=INK.teal}) Nannan's sacred MANGO tree: trunk + halftone crown + hanging mangos;
//     p grows it (plate drop), cut 0..1 = axe-felled (trunk splits, crown tilts and falls right).
//   figure(x, y, s, {kind:'chief'|'guard'|'girl'|'elder'|'poet'|'warrior'|'king', col, a=1, dir=1, walk (pass lt), arm 0..1, spear=false,
//     axe=false, sword=false, crown=false, solid=false (opaque instead of multiply; girl is always solid)})  faceless flat-ink silhouette, feet at (x,y), ~380*s tall (girl ~0.75 of that). No faces ever.
//   crowd(x0, x1, y, n, lt, {s=0.45, kind='guard', col, spear=true}) two rows, gentle bob
//   elephant(x, y, s=1, {col=INK.black, lt, walk=0}) flat side-view elephant silhouette (~300*s wide), facing right
//   doll(x, y, s=1, {lt, a=1}) a simple GOLD DOLL (yellow halftone + orange edge, a plain faceless peg-doll shape) standing at (x,y)
//   scale(x, y, s=1, {tilt=0, lt}) a balance beam: returns {lx, ly, rx, ry} pan positions (weigh doll vs girl's weight)
//   verse(x, y, w, rows, p=1, {col=INK.violet, lt}) ABSTRACT poem lines (wavy ink strokes + dots, NOT real script) p reveals row by row
//   splat(x, y, r, lt, {col=INK.pink, seed=1}) ink SPLAT bursting from lt=0 (death / hit). Abstract, never gore.
//   tear(p, {y=900, col=INK.black}) a jagged paper tear across the frame (p 0..1 opens it)
//   axe(x, y, s=1, rot=0, col=INK.black) | sword(x, y, s=1, rot=0, col) | crownIcon(x, y, s=1, col)
//   arrowCurve(pts, p=1, col, w=10) a dotted ink path (river route / journey)
//
// TYPE
//   title(text, x, y, {size=120, col=INK.black, p=1, rot=0, off=reg}) bold Inter 900, printed twice (pink plate offset + main plate)
//   tag(text, x, y, {s=1, col=INK.teal, ink=INK.paper, rot=0, p=1, size=58}) a flat ink label box with knocked-out text (pops in)
//   stamp(text, x, y, {s=1, rot=-0.12, p=1, col=INK.pink}) a rough ink stamp box | qmark(x, y, s=1, p=1, col=INK.pink) a big halftone "?"
//
// TRANSITIONS
//   roller(p, col=INK.pink) an ink ROLLER sweeps left->right leaving a flat flood behind it (p 0..1). Use at the end of a shot (cutOut).
//   cutOut(lt, d, k=0.22) -> 0..1 progress for the last k s of a shot (feed roller()).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { rgba, cached } from './art.js';

export const INK = {
  paper: '#F3EAD8', paperDk: '#E2D5BC', pink: '#FF4AA0', teal: '#1E8C93', yellow: '#FFD83A', black: '#262224',
  violet: '#6B3C8E', orange: '#FF8A3D', blue: '#3B6BD6',
};

// ─────────── helpers ───────────
export const pop = (lt, t0, d = 0.3) => (lt < t0 ? 0 : eob(clamp((lt - t0) / d)));
export function shk(lt, t0, amp, dur = 0.5) {
  const k = lt - t0; if (k < 0 || k > dur) return [0, 0]; const f = (1 - k / dur) * amp;
  return [Math.sin(k * 71) * f, Math.cos(k * 53) * f];
}
export const shake = ([dx, dy]) => ctx.translate(dx, dy);
export function reg(lt, t0 = 0, amp = 1) {
  const k = clamp((lt - t0) / 0.35), big = (1 - eo(k)) * 40 * amp;
  const j = 2.5 * amp;
  return [big + Math.sin(lt * 9.1 + t0) * j, -big * 0.6 + Math.cos(lt * 7.3 + t0 * 2) * j];
}
export function plate(col, off, fn, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = o.blend || 'multiply'; ctx.globalAlpha *= o.a ?? 1;
  ctx.translate(off ? off[0] : 0, off ? off[1] : 0); ctx.fillStyle = col; ctx.strokeStyle = col; fn(); ctx.restore();
}
export function flash(a, col = INK.pink) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgba(col, clamp(a)); ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
}
export function glow(x, y, r, col, a = 0.5) {
  if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
const P = (pts) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

// ─────────── background ───────────
function grainImg() {
  return cached('riso-grain', 540, 960, 1, () => {
    const c = ctx; const im = c.createImageData(540, 960);
    for (let i = 0; i < 540 * 960; i++) { const v = rnd(i * 0.37 + 3) ; const g = v > 0.985 ? 150 : 225 + v * 30; im.data[i * 4] = g; im.data[i * 4 + 1] = g - 6; im.data[i * 4 + 2] = g - 16; im.data[i * 4 + 3] = v > 0.985 ? 120 : 60; }
    c.putImageData(im, 0, 0);
  });
}
export function regmarks(a = 0.5) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 3;
  const cr = (x, y, c) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.moveTo(x, y - 26); ctx.lineTo(x, y + 26); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.stroke(); };
  cr(60, 70, INK.black); cr(1020, 70, INK.black); cr(60, 1860, INK.black); cr(1020, 1860, INK.black);
  [INK.pink, INK.teal, INK.yellow, INK.black].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(110 + i * 46, 52, 38, 28); });
  ctx.restore();
}
export function paper(lt, o = {}) {
  const tone = o.tone || 'cream';
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = INK.paper; ctx.fillRect(-300, -300, W + 600, H + 600);
  const flood = { pink: INK.pink, teal: INK.teal, dark: INK.black }[tone];
  if (flood) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tone === 'dark' ? INK.black : rgba(flood, 0.85); ctx.fillRect(-300, -300, W + 600, H + 600);
    if (tone === 'dark') { ctx.fillStyle = rgba(INK.teal, 0.6); ctx.fillRect(-300, -300, W + 600, H + 600); } }
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.55 * (o.grain ?? 1);
  const g = grainImg(), dx = (Math.floor(lt * 12) % 7) * 3, dy = (Math.floor(lt * 12) % 5) * 4;
  ctx.drawImage(g, -40 - dx, -40 - dy, 1160, 2040);
  ctx.restore();
  if (o.marks !== false) regmarks(tone === 'dark' ? 0.25 : 0.4);
}

// ─────────── halftone ───────────
const HT = {};
export function ht(col, tone, o = {}) {
  const cell = o.cell || 16, q = Math.round(clamp(tone) * 12) / 12, key = col + cell + q;
  if (!HT[key]) {
    const c = document.createElement('canvas'); c.width = c.height = cell; const x = c.getContext('2d');
    x.fillStyle = col; x.beginPath(); x.arc(cell / 2, cell / 2, Math.max(0.01, q * cell * 0.72), 0, TAU); x.fill();
    HT[key] = ctx.createPattern(c, 'repeat');
  }
  const p = HT[key]; p.setTransform(new DOMMatrix().translate(o.ox || 0, o.oy || 0).rotate((o.ang ?? 0.26) * 57.3)); return p;
}
export function htPath(pathFn, col, tone, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; if (o.off) ctx.translate(o.off[0], o.off[1]);
  ctx.beginPath(); pathFn(); ctx.fillStyle = ht(col, tone, o); ctx.fill(); ctx.restore();
}
export const htRect = (x, y, w, h, col, tone, o = {}) => htPath(() => ctx.rect(x, y, w, h), col, tone, o);
export const bloom = (lt, t0, d = 0.5) => eo(clamp((lt - t0) / d));

// ─────────── shapes ───────────
const setC = (col) => { if (col) { ctx.fillStyle = col; ctx.strokeStyle = col; } };
export function blob(pts, col) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; setC(col); P(pts); ctx.fill(); ctx.restore(); }
export function wave(y, amp, lt, o = {}) {
  const k = o.k || 0.012, sp = o.speed ?? 1, h = o.h || 1920;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; setC(o.col); ctx.beginPath(); ctx.moveTo(-60, y + h);
  for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, y + Math.sin(x * k + lt * 2 * sp) * amp + Math.sin(x * k * 2.3 - lt * 1.3 * sp) * amp * 0.4);
  ctx.lineTo(W + 60, y + h); ctx.closePath(); ctx.fill(); ctx.restore();
}
export function sun(x, y, r, col, o = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  if (o.rays) { ctx.strokeStyle = col; ctx.lineWidth = 10; for (let i = 0; i < o.rays; i++) { const a = i / o.rays * TAU + (o.lt || 0) * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25); ctx.lineTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7); ctx.stroke(); } }
  ctx.restore();
}
export function hills(lt, o = {}) {
  const y = o.y ?? 1180, col = o.col || INK.teal;
  if (o.coast !== false) { wave(y + 120, 10, lt, { col: rgba(INK.blue, 0.75), k: 0.02 }); htRect(0, y + 120, W, 700, INK.teal, 0.35, { cell: 18 }); }
  blob([[-40, y + 160], [80, y - 40], [240, y - 210], [360, y - 330], [470, y - 300], [600, y - 380], [720, y - 250], [860, y - 120], [1120, y + 60], [1120, y + 200]], col);
  htPath(() => P([[180, y + 60], [360, y - 330], [470, y - 300], [600, y - 380], [700, y - 120], [500, y + 80]]), INK.black, 0.35, { cell: 14 });
}
export function stream(lt, o = {}) {
  const y = o.y ?? 1250, h = o.h ?? 260, col = o.col || INK.teal, f = o.flow ?? 1;
  wave(y, 14, lt * f, { col: rgba(col, 0.9), k: 0.01, h }); wave(y + h * 0.35, 10, lt * f + 2, { col: rgba(INK.blue, 0.55), k: 0.016, h: h * 0.65 });
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(255,250,235,0.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const yy = y + 30 + (i % 5) * h * 0.17, x = ((rnd(i) * W + lt * 160 * f * (0.6 + rnd(i + 9))) % (W + 200)) - 100; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 60 + rnd(i + 3) * 70, yy); ctx.stroke(); }
  ctx.restore();
}
export function mango(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1; ctx.globalCompositeOperation = 'multiply';
  const body = () => { ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(62, -76, 86, 10, 52, 58); ctx.bezierCurveTo(24, 92, -40, 84, -56, 40); ctx.bezierCurveTo(-74, -8, -46, -62, 0, -70); ctx.closePath(); };
  if (o.bite) { ctx.save(); ctx.beginPath(); ctx.rect(-200, -200, 400, 400); ctx.arc(70, -20, 60 * o.bite, 0, TAU, true); ctx.clip(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.yellow; body(); ctx.fill(); ctx.globalCompositeOperation = 'multiply';
  ctx.save(); ctx.translate(5, 4); body(); ctx.clip(); ctx.fillStyle = ht(INK.pink, 0.55, { cell: 9 }); ctx.fillRect(10, -80, 100, 120); ctx.restore();
  ctx.save(); ctx.translate(-6, 5); ctx.strokeStyle = INK.pink; ctx.lineWidth = 5; body(); ctx.stroke(); ctx.restore();
  if (o.bite) ctx.restore();
  ctx.fillStyle = INK.black; ctx.fillRect(-4, -96, 8, 30);
  ctx.fillStyle = INK.teal; ctx.beginPath(); ctx.moveTo(2, -90); ctx.quadraticCurveTo(50, -130, 92, -100); ctx.quadraticCurveTo(50, -76, 2, -90); ctx.fill();
  ctx.restore();
}
export function tree(x, y, s = 1, o = {}) {
  const p = o.p ?? 1, lt = o.lt || 0, cut = o.cut || 0, col = o.col || INK.teal; if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply';
  const g = eob(clamp(p)); ctx.scale(1, g);
  // stump stays; upper part tilts right when cut
  blob([[-40, 0], [40, 0], [30, -140], [-30, -140]], INK.black);
  ctx.save(); ctx.translate(30, -140); ctx.rotate(eio(cut) * 1.35); ctx.translate(-30, 140);
  blob([[-30, -140], [30, -140], [22, -330], [70, -420], [10, -350], [-10, -440], [-20, -330]], INK.black);
  const sw = Math.sin(lt * 1.3) * 6;
  const crown = () => { ctx.ellipse(sw, -520, 300, 200, 0, 0, TAU); ctx.moveTo(-180 + sw, -440); ctx.ellipse(-170 + sw, -430, 160, 120, 0, 0, TAU); ctx.moveTo(340 + sw, -440); ctx.ellipse(180 + sw, -430, 170, 120, 0, 0, TAU); };
  ctx.fillStyle = col; ctx.beginPath(); crown(); ctx.fill();
  ctx.save(); ctx.translate(14, 10); ctx.beginPath(); crown(); ctx.fillStyle = ht(INK.black, 0.4, { cell: 14 }); ctx.fill(); ctx.restore();
  const n = o.fruit ?? 5;
  for (let i = 0; i < n; i++) mango(-200 + (i / Math.max(1, n - 1)) * 400 + sw, -400 + (i % 2) * 60 + Math.sin(lt * 2 + i) * 4, 0.42, { rot: 0.3 * Math.sin(i * 2.1 + lt) });
  ctx.restore();
  if (cut > 0) blob([[-34, -140], [-10, -150], [8, -136], [34, -150], [30, -140]], INK.pink);
  ctx.restore();
}
export function figure(x, y, s = 1, o = {}) {
  const kind = o.kind || 'guard', dir = o.dir || 1, lt = o.walk ?? null, arm = o.arm || 0;
  const col = o.col || { chief: INK.teal, guard: INK.teal, girl: INK.pink, elder: INK.violet, poet: INK.violet, warrior: INK.black, king: INK.black }[kind];
  const gs = kind === 'girl' ? 0.74 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * gs * dir, s * gs); ctx.globalAlpha *= o.a ?? 1; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.strokeStyle = col;
  const st = lt == null ? 0 : Math.sin(lt * 7) * 0.32, bob = lt == null ? 0 : Math.abs(Math.sin(lt * 7)) * 6;
  ctx.translate(0, -bob); ctx.lineCap = 'round'; if (kind === 'girl' || o.solid) ctx.globalCompositeOperation = 'source-over';
  // legs
  ctx.lineWidth = 30; [st, -st].forEach((a) => { ctx.beginPath(); ctx.moveTo(0, -170); ctx.lineTo(Math.sin(a) * 170, -170 + Math.cos(a) * 170); ctx.stroke(); });
  // body: robe / dhoti shapes
  if (kind === 'girl') P([[-50, -300], [50, -300], [92, -110], [-92, -110]]);
  else if (kind === 'elder' || kind === 'poet') P([[-56, -310], [56, -310], [80, -40], [-80, -40]]);
  else P([[-58, -320], [58, -320], [48, -150], [-48, -150]]);
  ctx.fill();
  // head (no face) + hair / headgear
  ctx.beginPath(); ctx.arc(0, -362, 40, 0, TAU); ctx.fill();
  if (kind === 'girl') { ctx.beginPath(); ctx.ellipse(-30, -340, 18, 46, 0.3, 0, TAU); ctx.fill(); }
  if (kind === 'chief' || kind === 'king' || o.crown) P([[-36, -392], [-30, -440], [-12, -412], [0, -452], [12, -412], [30, -440], [36, -392]]), ctx.fill();
  if (kind === 'guard' || kind === 'warrior') { ctx.beginPath(); ctx.ellipse(0, -394, 46, 16, 0, 0, TAU); ctx.fill(); }
  if (kind === 'poet') { ctx.beginPath(); ctx.ellipse(10, -398, 30, 22, 0.2, 0, TAU); ctx.fill(); }
  // arm
  ctx.lineWidth = 24; const aa = lerp(0.25, -2.3, arm), hx = 30 - Math.sin(aa) * 130, hy = -300 + Math.cos(aa) * 130; ctx.beginPath(); ctx.moveTo(30, -300); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, -300); ctx.lineTo(-56, -180); ctx.stroke();
  if (o.spear) { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(hx, hy + 120); ctx.lineTo(hx, hy - 300); ctx.stroke(); P([[hx - 16, hy - 296], [hx, hy - 360], [hx + 16, hy - 296]]); ctx.fill(); }
  if (o.axe) axe(hx, hy, 0.9, -0.3 - arm, col);
  if (o.sword) sword(hx, hy, 0.9, -0.5 - arm * 1.2, col);
  ctx.restore();
}
export function crowd(x0, x1, y, n, lt, o = {}) {
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + (r ? 0.5 : 0)) / Math.max(1, n - 1)), b = Math.sin(lt * 3 + i * 1.7 + r) * 4;
    figure(x, y - r * 40 + b, (o.s || 0.45) * (r ? 0.86 : 1), { kind: o.kind || 'guard', col: o.col, spear: o.spear ?? true, a: r ? 0.8 : 1, dir: o.dir || 1 });
  }
}
export function elephant(x, y, s = 1, o = {}) {
  const col = o.col || INK.black, lt = o.lt || 0, w = o.walk || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  const lg = (lx, ph) => { const a = Math.sin(lt * 5 * w + ph) * 0.25 * w; ctx.save(); ctx.translate(lx, -90); ctx.rotate(a); ctx.fillRect(-20, 0, 40, 92); ctx.restore(); };
  lg(-110, 0); lg(-60, 3.1); lg(70, 3.1); lg(115, 0);
  ctx.beginPath(); ctx.ellipse(0, -150, 160, 100, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(150, -190, 70, 70, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(200, -170); ctx.quadraticCurveTo(250, -80 + Math.sin(lt * 2) * 10, 220, -20); ctx.stroke();
  ctx.fillStyle = ht(INK.pink, 0.5, { cell: 10 }); ctx.beginPath(); ctx.ellipse(120, -200, 46, 60, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = INK.paper; ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.moveTo(196, -150); ctx.lineTo(250, -140); ctx.lineTo(200, -132); ctx.fill();
  ctx.restore();
}
export function doll(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1; ctx.globalCompositeOperation = 'multiply';
  const shape = () => { ctx.beginPath(); ctx.arc(0, -250, 44, 0, TAU); ctx.moveTo(-40, -200); ctx.lineTo(40, -200); ctx.lineTo(86, 0); ctx.lineTo(-86, 0); ctx.closePath(); };
  ctx.fillStyle = INK.yellow; shape(); ctx.fill();
  ctx.save(); ctx.translate(8, 6); shape(); ctx.fillStyle = ht(INK.orange, 0.55, { cell: 10 }); ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK.orange; ctx.lineWidth = 5; ctx.save(); ctx.translate(-5, 3); shape(); ctx.stroke(); ctx.restore();
  const sp = (Math.sin((o.lt || 0) * 3) + 1) / 2; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,255,240,${0.6 * sp})`;
  ctx.beginPath(); ctx.moveTo(-20, -280); ctx.lineTo(-14, -258); ctx.lineTo(8, -252); ctx.lineTo(-14, -246); ctx.lineTo(-20, -224); ctx.lineTo(-26, -246); ctx.lineTo(-48, -252); ctx.lineTo(-26, -258); ctx.fill();
  ctx.restore();
}
export function scale(x, y, s = 1, o = {}) {
  const tl = o.tilt || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = INK.black; ctx.strokeStyle = INK.black;
  ctx.fillRect(-12, -420, 24, 420); P([[-90, 0], [90, 0], [40, -40], [-40, -40]]); ctx.fill();
  ctx.save(); ctx.translate(0, -420); ctx.rotate(tl); ctx.fillRect(-300, -10, 600, 20); ctx.restore();
  ctx.restore();
  const c = Math.cos(tl), sn = Math.sin(tl);
  return { lx: x - 300 * s * c, ly: y - 420 * s - 300 * s * sn, rx: x + 300 * s * c, ry: y - 420 * s + 300 * s * sn };
}
export function verse(x, y, w, rows, p = 1, o = {}) {
  const col = o.col || INK.violet, lt = o.lt || 0;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const k = clamp(p * rows - r); if (k <= 0) break; const yy = y + r * 58, ww = w * (0.65 + rnd(r + 5) * 0.35) * k;
    ctx.lineWidth = 9; ctx.beginPath();
    for (let xx = 0; xx <= ww; xx += 14) { const h = Math.sin(xx * 0.09 + r * 2) * 9 + Math.sin(xx * 0.23 + r) * 5; xx ? ctx.lineTo(x + xx, yy + h) : ctx.moveTo(x + xx, yy + h); }
    ctx.stroke();
    for (let d = 0; d < ww / 60; d++) { ctx.beginPath(); ctx.arc(x + d * 60 + 20 * rnd(d + r), yy - 22, 5, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
export function splat(x, y, r, lt, o = {}) {
  if (lt < 0) return; const col = o.col || INK.pink, sd = o.seed || 1, k = eo(clamp(lt / 0.25));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, rr = r * k * (0.65 + rnd(i * 3 + sd) * 0.5 + (i % 4 === 0 ? 0.5 * rnd(i + sd) : 0)); i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const a = rnd(i + sd * 7) * TAU, dd = r * (1.1 + rnd(i + 2 + sd) * 0.9) * eo(clamp(lt / 0.4)); ctx.beginPath(); ctx.arc(x + Math.cos(a) * dd, y + Math.sin(a) * dd, 6 + rnd(i + sd) * 16, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function tear(p, o = {}) {
  if (p <= 0) return; const y = o.y ?? 900, g = eo(clamp(p)) * 60;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = o.col || INK.black; ctx.beginPath(); ctx.moveTo(-50, y);
  for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, y - g * (0.5 + rnd(x) * 0.6));
  for (let x = W + 50; x >= -50; x -= 30) ctx.lineTo(x, y + g * (0.5 + rnd(x + 1) * 0.6));
  ctx.closePath(); ctx.fill(); ctx.restore();
}
export function axe(x, y, s = 1, rot = 0, col = INK.black) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  ctx.fillRect(-7, -200, 14, 240); P([[0, -200], [70, -230], [86, -150], [0, -160]]); ctx.fill(); ctx.restore();
}
export function sword(x, y, s = 1, rot = 0, col = INK.black) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  P([[-9, 0], [9, 0], [6, -260], [0, -290], [-6, -260]]); ctx.fill(); ctx.fillRect(-34, -4, 68, 14); ctx.fillRect(-7, 10, 14, 44); ctx.restore();
}
export function crownIcon(x, y, s = 1, col = INK.black) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  P([[-90, 40], [90, 40], [100, -50], [50, 0], [0, -70], [-50, 0], [-100, -50]]); ctx.fill(); ctx.restore();
}
export function arrowCurve(pts, p = 1, col = INK.pink, w = 10) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col;
  const n = pts.length - 1, m = Math.floor(n * clamp(p) * 6);
  for (let i = 0; i <= m; i++) { const f = i / 6, a = Math.floor(f), b = Math.min(n, a + 1), u = f - a; const X = lerp(pts[a][0], pts[b][0], u), Y = lerp(pts[a][1], pts[b][1], u); ctx.beginPath(); ctx.arc(X, Y, w / 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ─────────── type ───────────
export function title(text, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; const size = o.size || 120, off = o.off || [6, 4];
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const sc = eob(clamp(p)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = INK.pink; ctx.fillText(text, off[0], off[1]); ctx.fillStyle = o.col || INK.black; ctx.fillText(text, 0, 0); ctx.restore();
}
export function tag(text, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; const s = (o.s || 1) * eob(clamp(p)), size = o.size || 58;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.45;
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.col || INK.teal; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = o.ink || INK.paper; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 3, 4); ctx.restore();
}
export function stamp(text, x, y, o = {}) {
  const p = o.p ?? 1; if (p <= 0) return; const s = (o.s || 1) * lerp(1.6, 1, eo(clamp(p)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 2); ctx.globalCompositeOperation = 'multiply';
  ctx.font = '900 76px Inter'; const w = ctx.measureText(text).width + 60, col = o.col || INK.pink;
  ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.strokeRect(-w / 2, -58, w, 116); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(-w / 2 + rnd(i) * w, -58 + rnd(i + 40) * 116, 2 + rnd(i + 80) * 5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function qmark(x, y, s = 1, p = 1, col = INK.pink) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const k = eob(clamp(p)) * s; ctx.scale(k, k);
  ctx.font = '900 420px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = ht(col, 0.8, { cell: 14 }); ctx.fillText('?', 0, 0); ctx.fillStyle = INK.black; ctx.globalAlpha *= 0.85; ctx.fillText('?', -8, -6); ctx.restore();
}

// ─────────── transitions ───────────
export const cutOut = (lt, d, k = 0.22) => clamp((lt - (d - k)) / k);
export function roller(p, col = INK.pink) {
  if (p <= 0) return; const x = lerp(-160, W + 160, eio(clamp(p)));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = col; ctx.fillRect(-300, -300, x + 300, H + 600);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = INK.black; ctx.fillRect(x - 10, -300, 70, H + 600);
  ctx.fillStyle = '#5A5458'; ctx.fillRect(x + 6, -300, 18, H + 600); ctx.restore();
}
