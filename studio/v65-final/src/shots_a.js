// v65 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #33 Ranipet: the Battle of Takkolam (~949 CE), Rajaditya on the war elephant.
// Episode devices: THE ELEPHANT BELL + THE HERO STONE.
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                              colour code (ART.md): earth[2] grass dust farHills[2] dawn[2] battle[2] smoke night[2] moon
//                                  stone stoneSh stoneHi lichen prince gold enemy bronze eleph elephSh cloth brass crimson ink cream
//                                  + extras: skin (flat faceless head tone) wood woodDk
//   elephant(x, y, s, lt, o={})    ONE war elephant, front three-quarter view (head toward screen-left, o.flip = right),
//                                  y = feet line, ~650*s tall incl. howdah + rider, ~600*s wide (x is roughly the centre).
//                                  o.walk (slow heavy step + bob), o.rider (default true), o.bell = bell swing offset (radians;
//                                  with o.walk the bell also swings with the steps), o.flip, o.a, o.tint [hex,k].
//                                  The bell hangs from the howdah at local (120*s, -440*s) (use ELEPH.bell for positions).
//   bell(x, y, s, lt, o={})        brass bell on a short chain hanging from (x, y); ~76*s tall. o.swing (radians), o.a,
//                                  o.glint 0..1, o.tint, o.depth (-1..1: toward camera = bigger).
//   prince(x, y, s, lt, o={})      faceless Rajaditya (teal tunic, gold waistband with fluttering ends, plain gold headband,
//                                  small round shield), y = feet, ~480*s tall, faces screen-right-ish (o.flip = left).
//                                  o.pose 'stand'|'look' (hand to brow), o.flip, o.a, o.tint, o.wind (sash flutter, default 1).
//   enemy(x, y, s, lt, o={})       faceless indigo archer with a plain bronze helmet and bow, facing RIGHT (o.flip = left),
//                                  y = feet, ~470*s tall. o.draw 0..1 (bow drawn, arrow nocked), o.flip, o.a, o.tint.
//   heroStone(x, y, s, lt, o={})   upright granite slab ~300*s wide, ~520*s tall, rounded top, three carved relief panels
//                                  (top: archer drawing a bow, middle: elephant + rider, bottom: three plain figures), no letters,
//                                  lichen, dry grass at the foot. y = ground line. o.glow 0..1 (warm raking light from the left),
//                                  o.night (moonlit blue), o.a. Relief points (local, multiply by s, add to x/y): HERO.bow,
//                                  HERO.rider, HERO.archer, HERO.elephant.
//   plain(lt, o={})                full-frame Takkolam plain: sky bands, far mauve hills, palmyra silhouettes, red laterite earth,
//                                  dry grass. o.sky 'dawn'|'battle'|'night'|'dusk', o.dust 0..1, o.pan px, o.horizon (1040).
//                                  Returns { horizon }.
//   a1Hook(lt)                     the hook (full frame incl. shake; caller adds P.grain(); P.border()). Valid lt in [-2, 1.4].
//                                  The gold arrow strikes the brass rail at A1.tI = 0.45.
//   EXTRAS: dust(x, y, w, h, lt, n, col, a) motes | crimsonEdges(a) | palmyra(x, y, s, lt, col) | tuft(x, y, s, lt, col)
//           soldier(x, y, h, lt, o) tiny faceless spear silhouette (o.flip, o.col) | smoke(x, y, r, lt, a, col)
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, fitView } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  earth: ['#B4553A', '#D9895E'], grass: '#D8B868', dust: '#E9C9A0', farHills: ['#8E7A93', '#B79FB0'],
  dawn: ['#F7D9A8', '#EFAE86'], battle: ['#E07A45', '#9C3B2E'], smoke: '#3B2A2A', night: ['#141A2C', '#243150'], moon: '#F3EBD0',
  stone: '#8F8A80', stoneSh: '#5E5A54', stoneHi: '#C2BCAF', lichen: '#9AA27A',
  prince: '#1F5C5A', gold: '#D9A63A', enemy: '#2E3466', bronze: '#9A6B3C',
  eleph: '#6B5E58', elephSh: '#4A403C', cloth: '#7A2232', brass: '#C9A24A',
  crimson: '#C8243A', ink: '#1A1414', cream: '#F4ECD8',
  skin: '#3E2C26', wood: '#7A5232', woodDk: '#4E321E',
};
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const rrect = (x, y, w, h, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const tinter = (o = {}) => { const tn = o.tint || null; return (c) => (tn ? mix(c, tn[0], tn[1]) : c); };
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
const bez = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1]];

export function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  if (rgb[0] === '#') rgb = hexRgb(rgb);
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function crimsonEdges(a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150);
  g.addColorStop(0, 'rgba(200,36,58,0)'); g.addColorStop(1, `rgba(200,36,58,${clamp(a)})`);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
export function dust(x, y, w, h, lt, n = 40, col = '#F3D9B0', a = 0.7) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const q = fract(rnd(i * 3.3) + lt * (0.03 + rnd(i * 5.1) * 0.05));
    const dx = x + (rnd(i * 1.9) - 0.5) * w + Math.sin(lt * 0.8 + i) * 18 + lt * 14, dy = y + h - q * h;
    ctx.globalAlpha = a * Math.sin(Math.PI * q) * (0.5 + 0.5 * rnd(i * 2.2)); ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(dx, dy, 2 + rnd(i * 4.4) * 4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// soft flat smoke / dust cloud (cluster of discs)
export function smoke(x, y, r, lt, a = 0.6, col = C.smoke) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const ang = i / 7 * TAU + rnd(i + x * 0.01) * 0.6, rr = r * (0.45 + 0.25 * rnd(i * 2.7 + y * 0.01));
    const cx = x + Math.cos(ang) * r * 0.55 + Math.sin(lt * 0.5 + i) * r * 0.05, cy = y + Math.sin(ang) * r * 0.28;
    ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr * (1 + 0.04 * Math.sin(lt * 0.9 + i)), 0, TAU);
  }
  ctx.fill(); ctx.restore();
}
export function palmyra(x, y, s = 1, lt = 0, col = '#5E4A58') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-4, 0], [-2.5, -130], [2.5, -130], [4, 0]], col);
  ctx.translate(0, -132); ctx.rotate(Math.sin(lt * 0.9 + x) * 0.04);
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 1.08 + (i / 12) * Math.PI * 1.16, l = 34 + (i % 2) * 6;
    ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.09) * l, Math.sin(a - 0.09) * l); ctx.lineTo(Math.cos(a + 0.09) * l, Math.sin(a + 0.09) * l); ctx.closePath();
  }
  ctx.fill(); circ(0, 2, 8, col);
  // a couple of drooping dry fronds
  stroke([[0, 0], [-16, 14], [-22, 30]], col, 4); stroke([[0, 0], [15, 16], [20, 30]], col, 4);
  ctx.restore();
}
export function tuft(x, y, s = 1, lt = 0, col = C.grass) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 4;
  const sw = Math.sin(lt * 1.4 + x * 0.05) * 6;
  for (let i = 0; i < 6; i++) {
    const bx = (i - 2.5) * 6, h = 30 + rnd(i + x) * 26, lean = (i - 2.5) * 5 + sw;
    ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + lean * 0.3, -h * 0.6, bx + lean, -h); ctx.stroke();
  }
  ctx.restore();
}
// tiny faceless soldier silhouette with a plain spear (no flags), h px tall, faces right (o.flip = left)
export function soldier(x, y, h, lt = 0, o = {}) {
  const col = o.col || C.smoke, f = o.flip ? -1 : 1, bob = Math.sin(lt * 3 + x * 0.3) * h * 0.012;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(f, 1); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  ctx.lineWidth = h * 0.09; ctx.beginPath(); ctx.moveTo(-h * 0.05, -h * 0.42); ctx.lineTo(-h * 0.08, 0); ctx.moveTo(h * 0.05, -h * 0.42); ctx.lineTo(h * 0.09, 0); ctx.stroke();
  poly([[-h * 0.12, -h * 0.4], [-h * 0.1, -h * 0.76], [h * 0.1, -h * 0.76], [h * 0.12, -h * 0.4]], col);
  circ(0, -h * 0.87, h * 0.1, col);
  ctx.lineWidth = Math.max(1.5, h * 0.035); ctx.beginPath(); ctx.moveTo(h * 0.17, -h * 0.05); ctx.lineTo(h * 0.2, -h * 1.28); ctx.stroke();
  poly([[h * 0.17, -h * 1.26], [h * 0.205, -h * 1.42], [h * 0.235, -h * 1.26]], col);
  if (o.shield) circ(-h * 0.12, -h * 0.58, h * 0.13, col);
  ctx.restore();
}

// ======================================================================= BELL
export function bell(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), br = tn(C.brass), dk = mix(br, '#3A2A10', 0.5), hi = mix(br, '#FFF3C0', 0.6);
  const sw = o.swing || 0, dep = 1 + 0.16 * (o.depth || 0);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(sw);
  // short chain (3 links) + ring
  ctx.strokeStyle = dk; ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 5 + i * 8, i % 2 ? 2 : 3.4, 5.4, 0, 0, TAU); ctx.stroke(); }
  ctx.scale(dep, dep); ctx.translate(0, 28 / dep - 28);
  rrect(-6, 25, 12, 7, 3, dk);
  // body
  const body = () => { ctx.beginPath(); ctx.moveTo(-10, 30); ctx.quadraticCurveTo(-17, 32, -17, 44); ctx.quadraticCurveTo(-17, 58, -25, 64); ctx.quadraticCurveTo(0, 71, 25, 64); ctx.quadraticCurveTo(17, 58, 17, 44); ctx.quadraticCurveTo(17, 32, 10, 30); ctx.closePath(); };
  // clapper peeks below the mouth, lagging the swing
  circ(-sw * 14, 72, 5.5, dk);
  body(); ctx.fillStyle = br; ctx.fill();
  ctx.save(); body(); ctx.clip(); rect(4, 20, 30, 60, mix(br, dk, 0.55)); poly([[-11, 34], [-6, 34], [-12, 64], [-19, 64]], hi); rect(-30, 50, 60, 3, dk); ctx.restore();
  ell(0, 65, 25, 4.5, dk);
  const g = clamp(o.glint ?? 0);
  if (g > 0) {
    ctx.save(); ctx.globalAlpha *= g; ctx.fillStyle = '#FFF8DC'; ctx.translate(-9, 42); ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 16, an = i / 8 * TAU; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= PRINCE (faceless Rajaditya)
export function prince(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), teal = tn(C.prince), tealDk = mix(teal, '#0A1E1E', 0.4), gold = tn(C.gold), goldDk = mix(gold, '#4A2E0C', 0.4);
  const skin = tn(C.skin), sh = tn('#5A3A24'), wind = o.wind ?? 1, look = o.pose === 'look';
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const br = Math.sin(lt * 1.6) * 2;
  // sash ends fluttering behind (to the left = behind when facing right)
  const fl = (k) => Math.sin(lt * 7 + k) * 10 * wind;
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(-50, -262); ctx.quadraticCurveTo(-110, -250 + fl(0), -170 * (0.6 + 0.4 * wind), -228 + fl(1));
  ctx.lineTo(-165 * (0.6 + 0.4 * wind), -212 + fl(1.6)); ctx.quadraticCurveTo(-105, -230 + fl(0.6), -50, -238); ctx.closePath(); ctx.fill();
  ctx.fillStyle = goldDk; ctx.beginPath(); ctx.moveTo(-50, -250); ctx.quadraticCurveTo(-95, -222 + fl(2), -140 * (0.6 + 0.4 * wind), -196 + fl(2.8));
  ctx.lineTo(-132 * (0.6 + 0.4 * wind), -184 + fl(3.2)); ctx.quadraticCurveTo(-90, -210 + fl(2.4), -48, -234); ctx.closePath(); ctx.fill();
  // legs
  stroke([[-20, -160], [-26, -6]], skin, 30); stroke([[20, -160], [28, -6]], skin, 30);
  ell(-30, -4, 24, 9, skin); ell(34, -4, 24, 9, skin);
  // tunic (to the knee)
  ctx.fillStyle = teal; ctx.beginPath(); ctx.moveTo(-56, -372 + br); ctx.quadraticCurveTo(0, -392 + br, 56, -372 + br); ctx.lineTo(70, -150); ctx.quadraticCurveTo(0, -136, -70, -150); ctx.closePath(); ctx.fill();
  poly([[20, -372 + br], [56, -372 + br], [70, -150], [34, -146]], tealDk);
  // gold waistband
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(-62, -270); ctx.lineTo(62, -270); ctx.lineTo(64, -244); ctx.lineTo(-64, -244); ctx.closePath(); ctx.fill();
  rect(-62, -250, 126, 6, goldDk);
  // far arm with the small round shield (left side)
  stroke([[-50, -362 + br], [-74, -300], [-70, -248]], tealDk, 24);
  ell(-86, -280, 50, 54, sh); ell(-86, -280, 40, 44, tn('#6E4A2E')); circ(-86, -280, 12, gold);
  ctx.strokeStyle = gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(-86, -280, 50, 54, 0, 0, TAU); ctx.stroke();
  // neck + head (faceless)
  rect(-13, -400 + br, 26, 30, skin);
  circ(0, -432 + br, 44, skin);
  // plain gold headband
  ctx.save(); ctx.beginPath(); ctx.arc(0, -432 + br, 44, 0, TAU); ctx.clip(); rect(-50, -458 + br, 100, 14, gold); ctx.restore();
  ell(-46, -452 + br, 6, 9, gold);
  // near arm
  if (look) { stroke([[50, -362 + br], [104, -404 + br], [40, -436 + br]], teal, 24); ell(36, -440 + br, 16, 10, skin, -0.2); }
  else { stroke([[50, -362 + br], [70, -300], [66, -236]], teal, 24); circ(66, -232, 13, skin); }
  ctx.restore();
}

// ======================================================================= ENEMY (faceless indigo archer)
export function enemy(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), ind = tn(C.enemy), indDk = mix(ind, '#0A0C1E', 0.4), bz = tn(C.bronze), bzHi = mix(bz, '#F0C890', 0.45), bzDk = mix(bz, '#2A1808', 0.4);
  const skin = tn(C.skin), dr = clamp(o.draw ?? 0), wood = tn('#5A3A22');
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const br = Math.sin(lt * 1.5 + 1) * 2;
  // legs (stance)
  stroke([[-16, -170], [-46, -6]], skin, 30); stroke([[18, -170], [44, -6]], skin, 30);
  ell(-52, -4, 24, 9, skin); ell(52, -4, 24, 9, skin);
  // tunic
  ctx.fillStyle = ind; ctx.beginPath(); ctx.moveTo(-54, -360 + br); ctx.quadraticCurveTo(0, -378 + br, 54, -360 + br); ctx.lineTo(64, -160); ctx.quadraticCurveTo(0, -148, -64, -160); ctx.closePath(); ctx.fill();
  poly([[-54, -360 + br], [-20, -364 + br], [-30, -156], [-64, -160]], indDk);
  rect(-60, -262, 122, 18, bzDk);
  // quiver on the back
  ctx.save(); ctx.translate(-50, -330); ctx.rotate(-0.35); rrect(-14, -40, 28, 120, 8, wood); stroke([[-6, -40], [-10, -70]], bzHi, 4); stroke([[6, -40], [8, -72]], bzHi, 4); ctx.restore();
  // bow arm forward + the bow
  const hy = -335 + br, bx = 150, pull = lerp(110, 0, dr);
  stroke([[40, -350 + br], [bx - 10, hy]], ind, 22);
  const bend = 40 + 26 * dr;
  ctx.strokeStyle = wood; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(bx - 14, hy - 130); ctx.quadraticCurveTo(bx + bend, hy, bx - 14, hy + 130); ctx.stroke();
  ctx.strokeStyle = tn('#E8DCC0'); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx - 14, hy - 130); ctx.lineTo(pull, hy); ctx.lineTo(bx - 14, hy + 130); ctx.stroke();
  if (dr > 0.05) { stroke([[pull, hy], [bx + 70, hy]], tn('#2A1E16'), 4); poly([[bx + 66, hy - 9], [bx + 92, hy], [bx + 66, hy + 9]], bz); }
  // draw arm
  stroke([[34, -350 + br], [lerp(70, -20, dr), lerp(-290, -330, dr) + br], [pull, hy]], indDk, 22);
  circ(bx - 6, hy, 12, skin); circ(pull, hy, 11, skin);
  // neck + head (faceless) + plain bronze helmet
  rect(-12, -392 + br, 24, 30, skin);
  circ(0, -422 + br, 42, skin);
  ctx.beginPath(); ctx.arc(0, -426 + br, 47, Math.PI, 0); ctx.closePath(); ctx.fillStyle = bz; ctx.fill();
  rect(-50, -430 + br, 100, 10, bzDk); poly([[-6, -470 + br], [0, -490 + br], [6, -470 + br]], bz);
  ell(-16, -452 + br, 10, 14, bzHi, -0.5);
  ctx.restore();
}

// ======================================================================= ELEPHANT (front three-quarter)
export const ELEPH = { bell: [120, -440], howdah: [100, -470], head: [-60, -380] };
export function elephant(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), sk = tn(C.eleph), sh = tn(C.elephSh), hi = mix(sk, tn('#9C8E86'), 0.55), dk = mix(sh, '#1A1210', 0.35);
  const cl = tn(C.cloth), clDk = mix(cl, '#2A0A10', 0.4), br = tn(C.brass), brDk = mix(br, '#3A2A10', 0.45);
  const wd = tn(C.wood), wdDk = tn(C.woodDk), nail = tn('#D9CDB4'), tusk = tn('#EDE3CC');
  const walk = !!o.walk, ph = lt * 2.6;
  const lift = (k) => (walk ? Math.max(0, Math.sin(ph + k)) * 26 : 0);
  const bob = walk ? -Math.abs(Math.sin(ph)) * 10 + 5 : Math.sin(lt * 1.1) * 2;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // ground shadow
  alpha(0.3, () => ell(60, 2, 290, 28, '#1A0E0A'));
  const leg = (lx, top, foot, w, col, k) => {
    const fy = foot - lift(k);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(lx - w / 2, top + bob); ctx.lineTo(lx - w / 2 - 4, fy - 10); ctx.quadraticCurveTo(lx, fy + 6, lx + w / 2 + 4, fy - 10); ctx.lineTo(lx + w / 2, top + bob); ctx.closePath(); ctx.fill();
    ell(lx, fy - 6, w / 2 + 6, 10, mix(col, nail, 0.25));
    for (let i = -1; i <= 1; i++) ell(lx + i * w * 0.28, fy - 10, 6, 5, nail);
  };
  // rear legs (further away: higher feet, darker)
  leg(250, -300, -44, 66, dk, Math.PI * 0.5);
  leg(178, -280, -22, 72, sh, Math.PI * 1.5);
  ctx.save(); ctx.translate(0, bob);
  // body
  ell(110, -320, 205, 165, sk);
  ctx.save(); ctx.beginPath(); ctx.ellipse(110, -320, 205, 165, 0, 0, TAU); ctx.clip();
  ell(160, -190, 220, 80, sh); ell(270, -330, 60, 170, sh);
  ctx.restore();
  // plain dark-red cloth over the back with a brass edge
  const cloth = [[-30, -452], [90, -478], [250, -452], [282, -380], [276, -262]];
  ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(-30, -452); ctx.quadraticCurveTo(90, -490, 250, -452); ctx.quadraticCurveTo(290, -380, 276, -262);
  ctx.quadraticCurveTo(200, -240 + Math.sin(lt * 1.3) * 4, 120, -246); ctx.quadraticCurveTo(40, -250, -10, -262); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ell(230, -300, 70, 200, clDk); ctx.restore();
  ctx.strokeStyle = br; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(276, -262); ctx.quadraticCurveTo(200, -240 + Math.sin(lt * 1.3) * 4, 120, -246); ctx.quadraticCurveTo(40, -250, -10, -262); ctx.stroke();
  for (let i = 0; i < 5; i++) { const u = i / 4, px = lerp(-4, 268, u), py = -258 + Math.sin(u * Math.PI) * 14; stroke([[px, py], [px, py + 18]], brDk, 4); circ(px, py + 22, 6, br); }
  void cloth;
  // howdah: back rail (behind the rider)
  const hx0 = -6, hx1 = 226, hTop = -556, hBot = -446;
  rect(hx0 + 18, hTop - 52, hx1 - hx0 - 36, 9, brDk);
  // rider
  if (o.rider ?? true) prince(ELEPH.howdah[0], ELEPH.howdah[1], 0.4, lt, { tint: o.tint, wind: 0.6, pose: o.riderPose || 'stand' });
  // howdah box (simple wood, front panel) + brass rails
  poly([[hx0, hTop], [hx1, hTop], [hx1 - 8, hBot], [hx0 + 8, hBot]], wd);
  rect(hx0 + 16, hTop + 18, (hx1 - hx0) / 2 - 26, hBot - hTop - 36, wdDk); rect((hx0 + hx1) / 2 + 10, hTop + 18, (hx1 - hx0) / 2 - 26, hBot - hTop - 36, wdDk);
  rect(hx0 - 6, hTop - 6, hx1 - hx0 + 12, 12, br);
  for (const px of [hx0 + 2, (hx0 + hx1) / 2, hx1 - 2]) { rect(px - 5, hTop - 58, 10, 58, br); circ(px, hTop - 60, 9, br); }
  rect(hx0 - 4, hTop - 62, hx1 - hx0 + 8, 11, br); rect(hx0 - 4, hTop - 55, hx1 - hx0 + 8, 3, mix(br, '#FFF3C0', 0.5));
  rect(hx0 + 8, hBot - 4, hx1 - hx0 - 16, 10, brDk);
  // the bell on its short chain
  const swing = (o.bell ?? 0) + (walk ? Math.sin(ph - 0.6) * 0.38 : 0);
  bell(ELEPH.bell[0], ELEPH.bell[1], 1.05, lt, { swing, tint: o.tint, glint: o.glint ?? 0 });
  ctx.restore();
  // front legs (pillars)
  leg(-6, -250, 0, 80, sh, 0);
  leg(-112, -260, 0, 84, sk, Math.PI);
  ctx.save(); ctx.translate(0, bob);
  // ears (behind the head), slow flap
  const flap = Math.sin(lt * 1.4) * 0.06;
  ctx.save(); ctx.translate(30, -420); ctx.rotate(flap); poly([[0, 0], [90, -10], [112, 60], [80, 150], [20, 120]], sh); ell(56, 50, 52, 82, mix(sh, sk, 0.4), -0.1); ctx.restore();
  ctx.save(); ctx.translate(-150, -420); ctx.rotate(-flap); poly([[0, 0], [-70, -4], [-90, 60], [-66, 140], [-10, 110]], dk); ctx.restore();
  // head dome
  ell(-60, -390, 112, 122, sk);
  ell(-92, -470, 46, 34, hi); ell(-24, -472, 46, 34, hi);
  ell(-6, -380, 40, 100, mix(sk, sh, 0.5));
  // plain red forehead cloth with a brass edge
  poly([[-104, -474], [-16, -474], [-26, -430], [-60, -414], [-94, -430]], cl); rect(-104, -478, 88, 7, br);
  // eye spots
  circ(-128, -372, 7, dk); circ(10, -372, 6, dk);
  // tusks
  const tk = (sx, d) => { ctx.fillStyle = tusk; ctx.beginPath(); ctx.moveTo(sx - 9, -300); ctx.quadraticCurveTo(sx + d * 10, -240, sx + d * 34, -222); ctx.quadraticCurveTo(sx + d * 6, -248, sx + 9, -300); ctx.closePath(); ctx.fill(); };
  tk(-104, -1); tk(-20, 1);
  // trunk: tapered chain of discs, gentle sway, curl at the tip
  const sway = Math.sin(lt * 1.2) * 18 + (walk ? Math.sin(ph) * 10 : 0);
  const p0 = [-62, -320], p1 = [-56 + sway * 0.3, -170], p2 = [-80 + sway, -46];
  for (let i = 0; i <= 26; i++) { const u = i / 26, [px, py] = bez(p0, p1, p2, u); circ(px, py, lerp(46, 18, u), i % 6 === 3 ? mix(sk, sh, 0.35) : sk); }
  for (let i = 0; i < 5; i++) { const u = 0.15 + i * 0.15, [px, py] = bez(p0, p1, p2, u); stroke([[px - lerp(34, 16, u), py], [px + lerp(34, 16, u), py + 3]], sh, 3); }
  ctx.save(); ctx.translate(p2[0], p2[1]); circ(-14, 10, 16, sk); circ(-24, 0, 11, sh); ctx.restore();
  ctx.restore();
  ctx.restore();
}

// ======================================================================= HERO STONE
export const HERO = { bow: [-36, -416], rider: [56, -296], archer: [-70, -420], elephant: [20, -258] };
export function heroStone(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const nt = o.night ? (c) => mix(c, '#2A3656', 0.45) : (c) => c;
  const st = nt(C.stone), sh = nt(C.stoneSh), hi = nt(C.stoneHi), li = nt(C.lichen), rec = mix(st, sh, 0.35);
  const gl = clamp(o.glow ?? 0);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  alpha(0.35, () => ell(20, 4, 200, 20, '#1A1010'));
  const slab = (dx) => { ctx.beginPath(); ctx.moveTo(-150 + dx, 4); ctx.lineTo(-146 + dx, -372); ctx.quadraticCurveTo(-140 + dx, -516, 4 + dx, -522); ctx.quadraticCurveTo(146 + dx, -516, 150 + dx, -366); ctx.lineTo(152 + dx, 4); ctx.closePath(); };
  // side thickness
  slab(26); ctx.fillStyle = sh; ctx.fill();
  slab(0); ctx.fillStyle = st; ctx.fill();
  ctx.save(); slab(0); ctx.clip();
  // stone mottling
  for (let i = 0; i < 18; i++) alpha(0.25, () => ell(-140 + rnd(i * 3.1) * 280, -500 + rnd(i * 7.3) * 490, 10 + rnd(i) * 30, 6 + rnd(i * 2) * 14, i % 2 ? hi : sh, rnd(i * 5) * 3));
  // recessed panels
  const panel = (y0, y1) => { rrect(-122, y0, 244, y1 - y0, 10, rec); rect(-122, y1 - 6, 244, 6, hi); rect(-122, y0, 244, 5, sh); };
  panel(-480, -350); panel(-336, -184); panel(-170, -40);
  // relief helper: raised shape = shadow offset + highlight offset + body
  const relief = (draw) => { ctx.save(); ctx.translate(4, 4); draw(sh); ctx.restore(); ctx.save(); ctx.translate(-2.5, -2.5); draw(hi); ctx.restore(); draw(st); };
  const fig = (fx, fy, k, col, pose) => {
    circ(fx, fy - 74 * k, 11 * k, col);
    poly([[fx - 13 * k, fy - 62 * k], [fx + 13 * k, fy - 62 * k], [fx + 16 * k, fy - 24 * k], [fx - 16 * k, fy - 24 * k]], col);
    stroke([[fx - 6 * k, fy - 26 * k], [fx - 10 * k, fy]], col, 8 * k); stroke([[fx + 6 * k, fy - 26 * k], [fx + 10 * k, fy]], col, 8 * k);
    if (pose === 'arms') { stroke([[fx - 12 * k, fy - 58 * k], [fx - 22 * k, fy - 30 * k]], col, 7 * k); stroke([[fx + 12 * k, fy - 58 * k], [fx + 22 * k, fy - 30 * k]], col, 7 * k); }
  };
  // top panel: archer drawing a bow toward the right
  relief((c) => {
    fig(-70, -364, 1, c, null);
    stroke([[-58, -424], [-36, -416]], c, 7); stroke([[-60, -424], [-82, -416], [-62, -416]], c, 7);
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -456); ctx.quadraticCurveTo(-16, -416, -40, -376); ctx.stroke();
    stroke([[-40, -456], [-62, -416], [-40, -376]], c, 2.5);
    stroke([[-62, -416], [10, -416]], c, 3.5); poly([[8, -422], [20, -416], [8, -410]], c);
    // a plain rising sun-disc groove at the right (decorative, no symbol)
    stroke([[40, -400], [100, -400]], c, 4); stroke([[52, -430], [88, -430]], c, 4);
  });
  // middle panel: elephant (simple side relief) with a rider
  relief((c) => {
    ell(20, -258, 76, 44, c); ell(-56, -262, 34, 34, c);
    stroke([[-80, -248], [-94, -214], [-84, -200]], c, 13);
    for (const lx of [-30, 0, 40, 70]) stroke([[lx, -230], [lx, -196]], c, 16);
    rrect(26, -318, 64, 24, 4, c);
    fig(56, -312, 0.55, c, null);
  });
  // bottom panel: three plain figures
  relief((c) => { fig(-70, -54, 1.1, c, 'arms'); fig(0, -54, 1.1, c, 'arms'); fig(70, -54, 1.1, c, 'arms'); });
  // weathering grooves + lichen
  for (let i = 0; i < 9; i++) alpha(0.85, () => ell(-130 + rnd(i * 4.4) * 260, -510 + rnd(i * 9.1) * 120 + (i > 5 ? 380 : 0), 8 + rnd(i * 2.2) * 14, 5 + rnd(i * 3.2) * 8, li, rnd(i) * 2));
  alpha(0.9, () => ell(-120, -40, 30, 18, li)); alpha(0.9, () => ell(120, -480, 22, 14, li));
  // raking light
  if (gl > 0) {
    const g = ctx.createLinearGradient(-160, -300, 170, -200);
    g.addColorStop(0, `rgba(255,196,120,${0.55 * gl})`); g.addColorStop(0.55, `rgba(255,160,90,${0.12 * gl})`); g.addColorStop(1, `rgba(40,10,10,${0.35 * gl})`);
    ctx.fillStyle = g; ctx.fillRect(-200, -560, 400, 600);
  }
  if (o.night) { const g = ctx.createLinearGradient(160, -500, -160, 0); g.addColorStop(0, 'rgba(243,235,208,0.28)'); g.addColorStop(1, 'rgba(20,26,44,0.25)'); ctx.fillStyle = g; ctx.fillRect(-200, -560, 400, 600); }
  ctx.restore();
  // dry grass at the foot
  for (let i = 0; i < 12; i++) tuft(-170 + i * 32 + rnd(i) * 10, 8, 0.9 + rnd(i * 3) * 0.6, lt, nt(i % 3 ? C.grass : mix(C.grass, '#8A6A3A', 0.4)));
  ctx.restore();
}

// ======================================================================= THE PLAIN
const SKIES = {
  dawn: { bands: ['#E7A48C', '#EFAE86', '#F3C294', '#F7D9A8'], sun: [720, -170, 118], sunCol: '#FCE9C4', tint: null },
  battle: { bands: ['#4A2422', '#702E28', '#9C3B2E', '#C25838', '#E07A45'], sun: [640, -300, 105], sunCol: '#F2A65A', tint: ['#5A2A26', 0.28] },
  night: { bands: ['#141A2C', '#1A2238', '#243150'], sun: [760, -620, 68], sunCol: C.moon, tint: ['#18213A', 0.62] },
  dusk: { bands: ['#5E3450', '#8E4458', '#C25E50', '#E5885A', '#EFAE86'], sun: [560, -120, 170], sunCol: '#F7C98A', tint: ['#6A3048', 0.22] },
};
export function plain(lt = 0, o = {}) {
  const key = SKIES[o.sky] ? o.sky : 'dawn', SK = SKIES[key], hz = o.horizon ?? 1040, pan = o.pan || 0;
  const tE = (c) => (SK.tint ? mix(c, SK.tint[0], SK.tint[1]) : c);
  P.bg(lt, { bands: SK.bands, sun: [SK.sun[0], hz + SK.sun[1], SK.sun[2]], sunCol: SK.sunCol, horizon: hz });
  if (key === 'night') {
    for (let i = 0; i < 70; i++) { const sx = rnd(i) * W, sy = rnd(i + 99) * (hz - 200), al = 0.3 + 0.35 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(243,235,208,${al})`; ctx.fillRect(sx, sy, 4, 4); }
    glow(SK.sun[0], hz + SK.sun[1], 260, C.moon, 0.25);
  }
  if (key === 'battle') for (let i = 0; i < 7; i++) smoke(fract(rnd(i * 2.3) + lt * 0.012 * (1 + rnd(i))) * 1700 - 300, 160 + rnd(i * 5.1) * (hz - 420), 180 + rnd(i) * 160, lt, 0.5, i % 2 ? C.smoke : '#5A3330');
  if (key === 'dusk' || key === 'dawn') for (let i = 0; i < 4; i++) alpha(0.5, () => rrect(fract(rnd(i * 3.7) + lt * 0.008) * 1500 - 300, 220 + i * 150 + rnd(i) * 60, 240 + rnd(i * 2) * 200, 22, 11, mix(SK.bands[1 + (i % 2)], '#FFF0D8', 0.35)));
  // far mauve hills
  ctx.save(); ctx.translate(pan * 0.15, 0);
  P.hills(hz - 34, tE(C.farHills[1]), 2.2, 120); P.hills(hz + 6, tE(C.farHills[0]), 5.1, 70);
  ctx.restore();
  // palmyra silhouettes, far + small
  const pc = { dawn: '#6E5868', battle: '#3B2A2A', dusk: '#4A2E40', night: '#0E1220' }[key];
  ctx.save(); ctx.translate(pan * 0.35, 0);
  for (const [px, ps] of [[70, 0.62], [150, 0.46], [330, 0.38], [690, 0.42], [880, 0.66], [960, 0.5], [1120, 0.55], [-120, 0.5]]) palmyra(px, hz + 14, ps, lt, pc);
  ctx.restore();
  // laterite earth bands
  rect(-300, hz + 8, W + 600, H + 300 - hz, tE(C.earth[1]));
  const band = (yy, col, amp, seed) => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let xx = -300; xx <= W + 300; xx += 40) ctx.lineTo(xx, yy + Math.sin(xx * 0.004 + seed + pan * 0.002) * amp); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  band(hz + 70, tE('#C97250'), 10, 1); band(hz + 230, tE(C.earth[0]), 18, 3); band(hz + 560, tE(mix(C.earth[0], '#7E3420', 0.3)), 26, 5);
  // dry grass patches (flattened by perspective) + foreground tufts
  ctx.save(); ctx.translate(pan, 0);
  for (let i = 0; i < 26; i++) {
    const d = rnd(i * 1.7), yy = hz + 20 + d * d * (H - hz), xx = rnd(i * 4.1) * 1500 - 210;
    alpha(0.75, () => ell(xx, yy, 60 + d * 260, 6 + d * 30, tE(i % 3 ? C.grass : mix(C.grass, C.earth[1], 0.4))));
  }
  for (let i = 0; i < 22; i++) { const d = 0.55 + rnd(i * 2.9) * 0.45, yy = hz + d * d * (H - hz) + 40; tuft(rnd(i * 6.3) * 1500 - 210, yy, 0.6 + d * 1.6, lt, tE(i % 2 ? C.grass : '#C9A658')); }
  ctx.restore();
  const du = clamp(o.dust ?? 0);
  if (du > 0) {
    for (let i = 0; i < 12; i++) {
      const xx = fract(rnd(i * 3.9) + lt * (0.012 + rnd(i) * 0.02) + pan * 0.0003) * 1800 - 360, yy = hz - 30 + rnd(i * 2.2) * 560, r = 80 + rnd(i * 5.5) * 150;
      smoke(xx, yy, r, lt, du * 0.22, tE(C.dust));
    }
    dust(540, hz - 200, 1300, 900, lt, 40, tE(C.dust), 0.7 * du);
  }
  return { horizon: hz };
}

// ======================================================================= HOOK: the bell + the arrow
export const A1 = { tI: 0.45, hit: [640, 652], speed: 640, dir: [1, -0.2] };
const bellPhase = (lt) => lt * 4.0 - 0.5;
export function a1Hook(lt) {
  const { tI, hit, speed, dir } = A1, k = lt - tI;
  const [sx, sy] = P.shk(lt, tI, 32, 0.55);
  ctx.save(); ctx.translate(sx, sy);
  // smoky battle sky
  P.bg(lt, { bands: ['#3E201E', '#6A2C26', '#9C3B2E', '#C25838', '#E07A45'], sun: null, horizon: 1500 });
  glow(260, 420, 380, '#F2A65A', 0.55);
  for (let i = 0; i < 6; i++) smoke(fract(rnd(i * 2.3) + (lt + 2) * 0.03) * 1800 - 360, 150 + rnd(i * 5.1) * 700, 200 + rnd(i) * 160, lt, 0.55, i % 2 ? C.smoke : '#5A3330');
  P.hills(1380, '#6E3E3E', 3, 90);
  // elephant flank (lower left), wrinkles
  const bob = Math.sin(lt * 2.6) * 6;
  ctx.save(); ctx.translate(0, bob);
  ell(330, 1640, 820, 640, C.eleph);
  ell(560, 1880, 700, 300, C.elephSh);
  for (let i = 0; i < 7; i++) { ctx.strokeStyle = C.elephSh; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-120 + i * 70, 1560 + i * 26, 140 + i * 10, -0.3, 0.45); ctx.stroke(); }
  // dark-red cloth with brass edge
  ctx.fillStyle = C.cloth; ctx.beginPath(); ctx.moveTo(-300, 1010); ctx.lineTo(1300, 1040); ctx.lineTo(1300, 1300);
  ctx.quadraticCurveTo(900, 1390 + Math.sin(lt * 2) * 8, 500, 1350); ctx.quadraticCurveTo(160, 1320, -300, 1420); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); ell(820, 1240, 260, 160, mix(C.cloth, '#2A0A10', 0.35)); ctx.restore();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(1300, 1300); ctx.quadraticCurveTo(900, 1390 + Math.sin(lt * 2) * 8, 500, 1350); ctx.quadraticCurveTo(160, 1320, -300, 1420); ctx.stroke();
  // howdah corner: wood box + brass posts + rails
  poly([[380, 760], [1300, 760], [1300, 1060], [400, 1060]], C.wood);
  rect(440, 800, 300, 210, C.woodDk); rect(790, 800, 520, 210, C.woodDk);
  rect(372, 1040, 940, 26, mix(C.brass, '#3A2A10', 0.4));
  const brHi = mix(C.brass, '#FFF3C0', 0.55), brDk = mix(C.brass, '#3A2A10', 0.45);
  for (const px of [400, 860]) { rect(px - 14, 560, 28, 220, C.brass); rect(px - 14, 560, 8, 220, brHi); circ(px, 548, 24, C.brass); circ(px - 6, 542, 8, brHi); }
  rect(380, 740, 940, 30, C.brass); rect(380, 742, 940, 7, brHi);
  rect(380, 626, 940, 32, C.brass); rect(380, 628, 940, 8, brHi); rect(380, 652, 940, 6, brDk);
  ctx.restore();
  // the embedded arrow (after the hit): quivering shaft sticking out of the rail
  if (k >= 0) {
    const q = Math.exp(-k * 5) * Math.sin(k * 46) * 0.07, ang = Math.atan2(dir[1], dir[0]) + q;
    ctx.save(); ctx.translate(hit[0], hit[1] + bob); ctx.rotate(ang);
    stroke([[0, 0], [190, 0]], '#2A1E16', 7); poly([[170, 0], [205, -16], [196, 0], [205, 16]], C.cream);
    ctx.restore();
  }
  // the bell on its chain under the howdah corner, swinging toward camera
  const ph = bellPhase(lt), jolt = k > 0 ? Math.exp(-k * 3) * Math.sin(k * 13) * 0.75 : 0;
  bell(540, 1066 + bob, 4.2, lt, { swing: 0.34 * Math.sin(ph) + jolt, depth: Math.sin(ph + 1.0) + (k > 0 ? Math.exp(-k * 4) * 0.8 : 0), glint: 0.5 + 0.5 * Math.sin(ph * 2) });
  // the gold arrow streak in flight
  if (k < 0) {
    const dd = -k * speed, tip = [hit[0] + dir[0] * dd, hit[1] + dir[1] * dd + bob], len = 520;
    const tail = [tip[0] + dir[0] * len, tip[1] + dir[1] * len];
    const g = ctx.createLinearGradient(tip[0], tip[1], tail[0], tail[1]);
    g.addColorStop(0, 'rgba(255,220,120,0.95)'); g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.save(); ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tail[0], tail[1]); ctx.stroke();
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,246,210,0.95)'; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] + dir[0] * 200, tip[1] + dir[1] * 200); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(Math.atan2(dir[1], dir[0])); poly([[-26, 0], [6, -15], [0, 0], [6, 15]], C.gold); ctx.restore();
  } else {
    P.burst(hit[0], hit[1], lt, tI, { col: C.crimson, r: 330, n: 13 });
    P.burst(hit[0], hit[1], lt, tI + 0.03, { col: '#F2A65A', r: 170, n: 9 });
    // sparks
    const ks = clamp(k / 0.6);
    if (ks < 1) {
      ctx.save(); ctx.globalAlpha = 1 - ks; ctx.strokeStyle = '#FFE39A'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
      for (let i = 0; i < 14; i++) {
        const an = rnd(i * 3.3) * TAU, r0 = 30 + 420 * eo(ks) * (0.5 + 0.5 * rnd(i)), r1 = r0 - 50;
        ctx.beginPath(); ctx.moveTo(hit[0] + Math.cos(an) * r1, hit[1] + Math.sin(an) * r1 + ks * ks * 120); ctx.lineTo(hit[0] + Math.cos(an) * r0, hit[1] + Math.sin(an) * r0 + ks * ks * 140); ctx.stroke();
      }
      ctx.restore();
    }
    P.flash(0.3 * (1 - clamp(k / 0.25)), C.crimson);
  }
  dust(540, 900, 1200, 1100, lt + 2, 50, '#F6D7A8', 0.75);
  ctx.restore();
  crimsonEdges(0.35 + (k > 0 ? 0.4 * Math.exp(-k * 3) : 0));
}

// ======================================================================= map card (a6)
const KX = Math.cos((10.8 * Math.PI) / 180);
const U = (lon, lat) => [(lon - 78.4) * KX, -(lat - 10.8)];
function mapCard(lt, k, arrowP) {
  if (k <= 0 || !TNS.TN) return;
  const cx = 540, cw = 560, ch = 560, cy = 120 + ch / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.025); ctx.translate(-cx, -cy);
  const x0 = cx - cw / 2, y0 = cy - ch / 2;
  rrect(x0 + 12, y0 + 14, cw, ch, 16, C.ink);
  rrect(x0, y0, cw, ch, 16, C.cream);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 16, y0 + 16, cw - 32, ch - 32, 10); ctx.clip();
  rect(x0, y0, cw, ch, '#A9C6C2');
  const v = fitView(TNS.TN, { x: x0 + 40, y: y0 + 90, w: cw - 80, h: ch - 110 });
  drawTNMap(ctx, TNS.TN, { view: v, done: [], current: 33, paint: 1, t: lt, glow: false, lw: 1.4,
    theme: { empty: '#EAD3A0', outline: 'rgba(60,40,20,0.75)', outlineDim: 'rgba(60,40,20,0.22)', accent: C.gold } });
  const [ux, uy] = U(79.73, 13.02), px = ux * v.s + v.ox, py = uy * v.s + v.oy;
  // gold arrow pointing north from the dot
  if (arrowP > 0) { P.arrow(px, py - 18, px, y0 + 40, arrowP, C.ink, 12); P.arrow(px - 2, py - 20, px - 2, y0 + 38, arrowP, C.gold, 8); }
  const pulse = 0.5 + 0.5 * Math.sin(lt * 6);
  circ(px, py, 16 + pulse * 4, C.ink); circ(px, py, 11 + pulse * 3, C.crimson);
  ctx.restore();
  // label
  ctx.save(); ctx.font = '900 34px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const [ux2, uy2] = U(79.73, 13.02), lx = ux2 * v.s + v.ox + 26, ly = uy2 * v.s + v.oy + 4;
  const tw = ctx.measureText('TAKKOLAM').width + 24;
  rrect(lx - 8, ly - 24, tw, 48, 8, C.ink); ctx.fillStyle = C.cream; ctx.fillText('TAKKOLAM', lx + 4, ly + 2); ctx.restore();
  ctx.restore();
}

// ======================================================================= SHOTS
export function buildA(add, cue) {
  const t = { chola0: Wd('Chola', 0), el0: Wd('elephant', 0), stop: Wd('Stop', 1), tak: Wd('Takkolam', 2), ark: Wd('Arakkonam', 2), y949: Wd('949', 2),
    crown: Wd('crown', 3), raj: Wd('Rajaditya', 3), north: Wd('north', 3) };
  const a1b = t.chola0 - 0.05, a1c = t.el0 - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-hook', at: 0, cam: [600, 900], zoom: 0.03, note: 'smoky battle sky, close on the howdah corner (brass rails, dark-red cloth, elephant flank); the brass bell already swinging toward camera at frame 0, a gold arrow streak flying in from the right strikes the rail at 0.45: crimson burst + sparks + shake, the bell jolts', draw: (lt) => {
    a1Hook(lt); P.grain(); P.border();
  } });
  cue(0, 'whoosh', { gain: 0.8, dur: 0.4 }); cue(A1.tI, 'thud', { gain: 0.9 }); cue(A1.tI, 'slam', { gain: 0.35 }); cue(A1.tI + 0.05, 'bell', { gain: 0.35 });

  add({ id: 'a1b-giant', at: a1b, cam: [540, 900], zoom: 0.02, note: 'hard cut: low angle, the huge war elephant looms against a crimson-orange smoky sky, small faceless rider in the howdah, dust, fast push, crimson edge flash', draw: (lt, d) => {
    const k = 1 + 0.14 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 1300); ctx.scale(k, k); ctx.translate(-540, -1300);
    plain(lt + 3, { sky: 'battle', horizon: 1500, dust: 0.9 });
    elephant(470, 1800, 2.15, lt + 1.2, { bell: Math.sin(lt * 4 + 2) * 0.3, glint: 0.4 });
    dust(540, 1100, 1300, 800, lt + 5, 50, '#F3D2A0', 0.8);
    ctx.restore();
    P.vignette(0.45);
    crimsonEdges(0.8 * (1 - eo(clamp(lt / 0.5))) + 0.2);
    P.grain(); P.border();
  } });
  cue(a1b, 'rumble', { gain: 0.6 }); cue(a1b + 0.1, 'heartbeat', { gain: 0.3 });

  add({ id: 'a1c-stone', at: a1c, cam: [540, 900], zoom: 0.02, note: 'hard cut: the grey hero stone (plain relief panels, no letters) in dry grass at dusk, fast push; WHO KILLED HIM? (crimson)', draw: (lt, d) => {
    const k = 1 + 0.13 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 1100); ctx.scale(k, k); ctx.translate(-540, -1100);
    plain(lt + 4, { sky: 'dusk', horizon: 1120, dust: 0.4 });
    heroStone(540, 1420, 1.45, lt, { glow: 0.8 });
    ctx.restore();
    P.tag('WHO KILLED HIM?', 540, 330, lt, 0.08, { size: 86, bg: C.crimson, rot: -0.04 });
    P.vignette(0.3);
    P.grain(); P.border();
  } });
  cue(a1c, 'whoosh', { gain: 0.5 });

  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Ranipet 33 / 38) over a small golden travel poster of the red Takkolam plain + far hills; STOP 33 / 38 ticket', draw: (lt, d) => {
    plain(lt, { sky: 'dawn', horizon: 1180, pan: -lt * 14, dust: 0.3 });
    P.flash(0.25, '#2A1A1A');
    drawMini(ctx, TNS.TN, { ep: 33, lt, d: d + 0.3, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 33);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Ranipet (ep 33)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 33, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  add({ id: 'a5-plain', at: a5, cam: [540, 1080], zoom: 0.035, note: 'Takkolam plain at dawn: flat red earth, dry grass, far mauve hills, palmyras; two armies as long thin dark lines of tiny spear silhouettes facing each other across the plain (no flags), dust rising in the gap; TAKKOLAM / NEAR ARAKKONAM / ~949 CE', draw: (lt) => {
    const hz = 1000;
    plain(lt, { sky: 'dawn', horizon: hz, pan: -lt * 10, dust: 0.55 });
    // two armies facing each other across the plain: thin dark lines of tiny spear silhouettes, two ranks each, no flags
    for (const side of [-1, 1]) {
      for (let rk = 2; rk >= 0; rk--) {
        const yy = hz + 70 + rk * 46, h = 34 + rk * 14, col = mix(C.smoke, C.farHills[0], 0.5 - rk * 0.2), n = 13 + rk;
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1), xx = 540 + side * (lerp(120, 560, u) + (rnd(i * 3.7 + rk + side) - 0.5) * 22) + side * rk * 12;
          soldier(xx, yy + (rnd(i * 5.3 + rk) - 0.5) * 8, h * (0.9 + 0.2 * rnd(i * 2.2 + side + rk)), lt, { flip: side < 0 ? false : true, col, shield: (i + rk) % 3 === 0 });
        }
      }
    }
    // dust rising in the gap between them
    for (let i = 0; i < 6; i++) smoke(540 + Math.sin(lt * 0.5 + i) * 40 + (rnd(i) - 0.5) * 160, hz + 120 - rnd(i * 3) * 120 - lt * 22 * (0.5 + rnd(i)), 70 + rnd(i * 2) * 60, lt, 0.3, C.dust);
    dust(540, hz - 100, 600, 600, lt, 40, C.dust, 0.7);
    P.tag('TAKKOLAM', 540, 290, lt, t.tak - a5, { size: 112, bg: C.earth[0], rot: -0.03 });
    P.tag('NEAR ARAKKONAM', 540, 430, lt, t.ark - a5, { size: 44, bg: C.farHills[0], rot: 0.02 });
    P.tag('~949 CE', 780, 1380, lt, t.y949 - a5, { size: 78, bg: C.crimson, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(t.tak, 'whoosh', { gain: 0.3 }); cue(t.y949, 'swell', { gain: 0.3 });

  const tN = t.north - a6;
  add({ id: 'a6-prince', at: a6, cam: [540, 1000], zoom: 0.035, note: 'dusk, on a low mud-brick rampart of a field camp (no tents): the faceless prince (teal, gold waistband + headband, round shield) looks north, hand to brow, sash in the wind; at "north" an inset map card (TN, TAKKOLAM dot, gold arrow north); RAJADITYA / CHOLA CROWN PRINCE / GUARDS THE NORTH', draw: (lt) => {
    const hz = 1120;
    plain(lt + 2, { sky: 'dusk', horizon: hz, pan: -lt * 8, dust: 0.35 });
    // low mud-brick rampart
    const top = 1250;
    ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, top + 30);
    for (let xx = -300; xx <= W + 300; xx += 60) ctx.lineTo(xx, top + Math.sin(xx * 0.01) * 6 + (xx > 760 ? (xx - 760) * 0.12 : 0));
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = '#9A4A32'; ctx.fill();
    rect(-300, top - 4, W + 600, 22, '#B86A48');
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#6E3222'; ctx.lineWidth = 4;
    for (let r = 0; r < 9; r++) { const yy = top + 40 + r * 44; ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); ctx.stroke(); for (let c = 0; c < 16; c++) { const xx = c * 90 + (r % 2) * 45 - 40; ctx.beginPath(); ctx.moveTo(xx, yy - 44); ctx.lineTo(xx, yy); ctx.stroke(); } }
    ctx.restore();
    // plain spears leaning on the rampart + a clay pot
    for (const [sx, lean] of [[170, 0.12], [205, 0.06], [930, -0.08]]) { ctx.save(); ctx.translate(sx, top + 10); ctx.rotate(lean); stroke([[0, 0], [0, -330]], '#2A1E1A', 7); poly([[-8, -326], [0, -366], [8, -326]], '#2A1E1A'); ctx.restore(); }
    ell(880, top - 4, 46, 40, '#8A4428'); rect(862, top - 54, 36, 16, '#7A3A22');
    prince(560, top + 6, 1.05, lt, { pose: 'look', flip: true, wind: 1.2 });
    dust(540, 700, 1200, 700, lt, 30, '#F6D2A8', 0.6);
    mapCard(lt, P.pop(lt, tN, 0.45), eio(seg(lt, tN + 0.3, tN + 1.2)));
    P.tag('GUARDS THE NORTH', 540, 690, lt, tN + 0.5, { size: 56, bg: C.crimson, rot: -0.03 });
    P.tag('CHOLA CROWN PRINCE', 540, 1335, lt, t.crown - a6, { size: 40, bg: C.gold, fg: C.ink, rot: 0.02 });
    P.tag('RAJADITYA', 540, 1430, lt, t.raj - a6, { size: 84, bg: C.prince, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(t.raj, 'bell', { gain: 0.3 }); cue(t.north, 'slide', { gain: 0.45 });
}
