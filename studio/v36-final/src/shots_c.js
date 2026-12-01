// v36 part C: lines 8-12 (sick room: cot, lamp, window light day -> night, WEEKS LATER -> SEPT 1921 window ->
// lamp flame goes out -> empty cot + folded shawl, AGED 38 -> split poster BLOW? / ILLNESS? with the coconut spinning like a coin ->
// ACCOUNTS DIFFER orbit -> dusk funeral street, tiny bier procession -> tracking mourners -> count dots 1..12, ~12 PEOPLE? ->
// continuity map 4 / 38 -> ELEPHANT? / ILLNESS? -> trunk + arrow down to captions -> recount flicker -> coconut rolls back, trunk swings (loop)).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// colour code (this episode)
const TEAL = '#1F6E6E', TEAL_DK = '#164F4F';
const ELE = '#6B6670', ELE_DK = '#4E4A55', ELE_LT = '#7E7983';
const NUT = '#7A4A26', NUT_DK = '#4F2E17', NUT_LT = '#A8723F';
const WOOD = '#4A2E20', WOOD_LT = '#6A4430';
const ROOM = ['#231C29', '#2C2333', '#35293C'];
const BLOOD = ['#5E1018', '#8E1A24', '#B3202F', '#D9653F', '#EE9A55'];
const DUSK = ['#3A2A4A', '#6E3E58', '#B4585A', '#E08A5A', '#F2B46E'];
const FEVER = '#D8402F';

// ---------- small helpers ----------
function glow(x, y, r, a = 0.6, rgb = '255,190,90') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const flick = (lt, seed = 0) => 0.82 + 0.1 * Math.sin(lt * 13 + seed) + 0.08 * Math.sin(lt * 31 + seed * 2);
const road = (y0, y1) => { ctx.fillStyle = '#B87458'; ctx.fillRect(-300, y0, W + 600, y1 - y0); ctx.fillStyle = '#C98A62'; ctx.fillRect(-300, y0, W + 600, 10); ctx.fillStyle = '#8E5444'; ctx.fillRect(-300, y1 - 10, W + 600, 10); };
const ground = (y, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y); };
function stripes(lt, a = 0.1, col = G.cream, sp = 70) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = -5; i < 14; i++) { const x = i * 170 + (lt * sp) % 170; ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x + 56, -100); ctx.lineTo(x - 520, H + 100); ctx.lineTo(x - 576, H + 100); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function motes(lt, x0, y0, w, h, a = 0.5, n = 26) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i) * w + lt * (8 + rnd(i + 5) * 14)) % w), y = y0 + ((rnd(i + 30) * h - lt * (10 + rnd(i + 9) * 16) + h * 10) % h);
    ctx.globalAlpha = a * (0.4 + 0.6 * Math.sin(lt * 2 + i) ** 2); ctx.fillStyle = G.cream; ctx.fillRect(x, y, 4, 4);
  }
  ctx.restore();
}

// ---------- THE COCONUT (episode motif) ----------
// spin = turn about its vertical axis (coin flip), rot = roll angle
function coconut(x, y, r, rot = 0, spin = 0, shadow = true) {
  if (shadow) { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = G.ink; ctx.beginPath(); ctx.ellipse(x + r * 0.1, y + r * 0.95, r * 0.9 * Math.max(0.3, Math.abs(Math.cos(spin))), r * 0.16, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(x, y);
  const sx = Math.cos(spin); ctx.scale(Math.abs(sx) < 0.1 ? 0.1 * Math.sign(sx || 1) : sx, 1);
  ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.02); ctx.bezierCurveTo(r * 0.75, -r * 0.98, r * 1.02, -r * 0.35, r * 0.98, r * 0.15);
  ctx.bezierCurveTo(r * 0.94, r * 0.7, r * 0.5, r * 0.94, 0, r * 0.94); ctx.bezierCurveTo(-r * 0.5, r * 0.94, -r * 0.94, r * 0.7, -r * 0.98, r * 0.15);
  ctx.bezierCurveTo(-r * 1.02, -r * 0.35, -r * 0.75, -r * 0.98, 0, -r * 1.02); ctx.closePath();
  ctx.fillStyle = NUT; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = NUT_DK; ctx.beginPath(); ctx.ellipse(r * 0.45, r * 0.35, r * 0.9, r * 0.95, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = NUT; ctx.beginPath(); ctx.ellipse(-r * 0.15, -r * 0.12, r * 0.85, r * 0.9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = NUT_LT; ctx.lineWidth = Math.max(2, r * 0.05); ctx.globalAlpha = 0.7;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.08, -r); ctx.quadraticCurveTo(i * r * 0.42, 0, i * r * 0.18, r); ctx.stroke(); }
  ctx.globalAlpha = 0.35; ctx.fillStyle = G.cream; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.42, r * 0.2, r * 0.32, 0.6, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = NUT_DK; ctx.beginPath(); ctx.ellipse(0, -r * 0.98, r * 0.12, r * 0.07, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------- THE ELEPHANT (slate grey, plain caparison, no marks) ----------
// trunk as a tapered curve: base (x0,y0), start angle, curl (total bend), returns tip [x,y]
function trunk(x0, y0, s, ang, curl, o = {}) {
  const N = 26, len = (o.len || 640) * s, st = len / N, pts = [];
  let x = x0, y = y0, a = ang;
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push([x, y, a, lerp(o.w0 || 80, 22, u) * s]); a += (curl / N) * (0.3 + 1.7 * u); x += Math.cos(a) * st; y += Math.sin(a) * st; }
  ctx.fillStyle = o.col || ELE; ctx.beginPath();
  pts.forEach(([px, py, pa, w], i) => { const lx = px - Math.sin(pa) * w, ly = py + Math.cos(pa) * w; i ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); });
  for (let i = pts.length - 1; i >= 0; i--) { const [px, py, pa, w] = pts[i]; ctx.lineTo(px + Math.sin(pa) * w, py - Math.cos(pa) * w); }
  ctx.closePath(); ctx.fill();
  const [tx, ty, , tw] = pts[N]; ctx.beginPath(); ctx.arc(tx, ty, tw, 0, TAU); ctx.fill();
  if (!o.flat) {
    ctx.strokeStyle = o.dk || ELE_DK; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    for (let i = 3; i < N - 1; i += 2) { const [px, py, pa, w] = pts[i]; ctx.beginPath(); ctx.moveTo(px - Math.sin(pa) * w * 0.7, py + Math.cos(pa) * w * 0.7); ctx.lineTo(px + Math.sin(pa) * w * 0.25, py - Math.cos(pa) * w * 0.25); ctx.stroke(); }
  }
  return [tx, ty];
}
// head + ear + body facing right; (x,y) = head centre. o: { ang (trunk start angle), curl, ear 0..1, tusk }
function elephant(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // body behind, with plain cream/gold caparison
  ctx.fillStyle = ELE_DK; ctx.beginPath(); ctx.ellipse(-460, 90, 440, 330, -0.05, 0, TAU); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-700, -170); ctx.lineTo(-300, -200); ctx.lineTo(-280, 170); ctx.quadraticCurveTo(-490, 210, -690, 170); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 22; ctx.stroke();
  ctx.fillStyle = G.crimson; ctx.fillRect(-690, 120, 400, 26);
  // ear (flares with o.ear)
  const ear = o.ear || 0;
  ctx.save(); ctx.translate(-120, -20); ctx.rotate(-0.15 - ear * 0.25); ctx.scale(1 + ear * 0.25, 1 + ear * 0.08);
  ctx.fillStyle = ELE_DK; ctx.beginPath(); ctx.moveTo(0, -200); ctx.bezierCurveTo(-200, -230, -260, 60, -170, 200); ctx.bezierCurveTo(-110, 270, -20, 200, 10, 120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ELE; ctx.beginPath(); ctx.moveTo(-10, -170); ctx.bezierCurveTo(-170, -190, -220, 50, -150, 175); ctx.bezierCurveTo(-110, 220, -40, 170, -10, 110); ctx.closePath(); ctx.fill();
  ctx.restore();
  // head
  ctx.fillStyle = ELE; ctx.beginPath(); ctx.ellipse(10, 0, 215, 225, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(30, -130, 175, 120, 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = ELE_LT; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(70, -170, 90, 50, 0.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  // forehead cloth: plain cream, gold border
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-40, -230); ctx.lineTo(170, -200); ctx.lineTo(170, 10); ctx.lineTo(90, 110); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.stroke();
  // tusk (small, cream)
  if (o.tusk !== false) { ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(110, 150); ctx.quadraticCurveTo(210, 190, 250, 150); ctx.quadraticCurveTo(200, 215, 100, 195); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  return trunk(x + 120 * s, y + 140 * s, s, o.ang ?? 1.4, o.curl ?? -0.6, { len: o.len || 640 });
}

// ---------- room things ----------
function lamp(x, y, s, lt, lit = 1, seed = 0) {
  // small clay lamp on a wooden stool; lit 0..1 scales the flame
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = WOOD; ctx.fillRect(-60, 0, 120, 18); ctx.fillRect(-50, 18, 14, 120); ctx.fillRect(36, 18, 14, 120);
  ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.moveTo(-46, -26); ctx.quadraticCurveTo(0, 10, 50, -26); ctx.lineTo(64, -36); ctx.quadraticCurveTo(10, 8, -46, -26); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -14, 46, 16, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(-12, -6, 24, 8);
  ctx.restore();
  if (lit > 0.01) {
    const f = flick(lt, seed), fx = x + 56 * s, fy = y - 40 * s, h = 70 * s * lit * f, sw = Math.sin(lt * 9 + seed) * 6 * s * lit;
    glow(fx, fy - h * 0.4, 380 * s * lit * f, 0.42 * lit);
    ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(fx - 16 * s * lit, fy); ctx.quadraticCurveTo(fx - 18 * s * lit, fy - h * 0.6, fx + sw, fy - h); ctx.quadraticCurveTo(fx + 18 * s * lit, fy - h * 0.6, fx + 16 * s * lit, fy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.moveTo(fx - 8 * s * lit, fy); ctx.quadraticCurveTo(fx - 9 * s * lit, fy - h * 0.4, fx + sw * 0.6, fy - h * 0.7); ctx.quadraticCurveTo(fx + 9 * s * lit, fy - h * 0.4, fx + 8 * s * lit, fy); ctx.closePath(); ctx.fill();
  }
}
function smoke(x, y, lt, a = 0.6, s = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#B8B0B8'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const u = i / 24, yy = y - u * 300 * s, xx = x + Math.sin(u * 7 - lt * 3) * 26 * s * u; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke(); ctx.restore();
}
// arched window, sky colour inside; returns nothing
function windowArch(x, y, w, h, sky, lt, o = {}) {
  ctx.save();
  ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(x - w / 2 - 22, y + h + 22); ctx.lineTo(x - w / 2 - 22, y + w / 2); ctx.arc(x, y + w / 2, w / 2 + 22, Math.PI, 0); ctx.lineTo(x + w / 2 + 22, y + h + 22); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x - w / 2, y + w / 2); ctx.arc(x, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y + h); ctx.closePath();
  ctx.fillStyle = sky; ctx.fill();
  ctx.save(); ctx.clip();
  if (o.stars) for (let i = 0; i < 14; i++) { ctx.globalAlpha = o.stars * (0.4 + 0.5 * Math.sin(lt * 3 + i)); ctx.fillStyle = G.cream; ctx.fillRect(x - w / 2 + rnd(i + 4) * w, y + rnd(i + 40) * h * 0.7, 4, 4); }
  ctx.globalAlpha = 1;
  if (o.moon) { ctx.fillStyle = '#E9E1C8'; ctx.beginPath(); ctx.arc(x + w * 0.18, y + w * 0.35 + (1 - o.moon) * h * 0.6, w * 0.13, 0, TAU); ctx.fill(); }
  if (o.sun) { ctx.fillStyle = G.sun; ctx.beginPath(); ctx.arc(x - w * 0.1, y + h * (0.25 + o.sunY), w * 0.16, 0, TAU); ctx.fill(); }
  if (o.palms) { ctx.fillStyle = o.palms; P.hills(y + h * 0.82, o.palms, 3, 30); }
  ctx.restore();
  ctx.fillStyle = WOOD; ctx.fillRect(x - 7, y, 14, h); ctx.fillRect(x - w / 2, y + h * 0.55, w, 12);
  for (const bx of [-w / 4, w / 4]) ctx.fillRect(x + bx - 4, y + 20, 8, h - 20);
  ctx.fillStyle = WOOD_LT; ctx.fillRect(x - w / 2 - 40, y + h + 10, w + 80, 26);
  ctx.restore();
}
// cot, y = floor. sleeper: covered teal figure (alive, ill) | shawl: folded cream shawl on an empty cot
function cot(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 330, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = WOOD; for (const lx of [-280, 270]) ctx.fillRect(lx, -170, 22, 170);
  ctx.fillRect(-300, -176, 600, 30);
  ctx.fillStyle = '#B9A98A'; ctx.beginPath(); ctx.roundRect(-290, -206, 580, 34, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(74,46,32,0.4)'; ctx.lineWidth = 3; for (let i = -270; i < 290; i += 36) { ctx.beginPath(); ctx.moveTo(i, -204); ctx.lineTo(i + 14, -174); ctx.stroke(); }
  ctx.fillStyle = G.paper; ctx.beginPath(); ctx.ellipse(-225, -218, 60, 24, -0.05, 0, TAU); ctx.fill();
  if (o.sleeper) {
    const b = Math.sin(lt * 2.4) * 5;
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.arc(-215, -246, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.ellipse(-240, -262, 34, 22, -0.9, 0, TAU); ctx.fill();
    ctx.fillStyle = TEAL_DK; ctx.beginPath(); ctx.ellipse(-160, -232, 40, 26, 0, 0, TAU); ctx.fill();
    // cream sheet over him, draped over the rail
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(-190, -214);
    ctx.bezierCurveTo(-150, -300 - b, 20, -292 - b, 90, -262 - b * 0.6); ctx.bezierCurveTo(170, -240, 250, -250, 290, -214);
    ctx.lineTo(300, -150);
    for (let i = 0; i <= 10; i++) ctx.lineTo(300 - i * 49, -150 + (i % 2 ? 12 : 0));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#D9CBA8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-120, -240 - b); ctx.quadraticCurveTo(20, -250 - b, 120, -232); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -176); ctx.lineTo(-40, -150); ctx.moveTo(120, -176); ctx.lineTo(140, -150); ctx.stroke();
  }
  if (o.shawl) {
    const k = o.shawl;
    ctx.save(); ctx.translate(40, -210); ctx.globalAlpha = clamp(k * 2);
    ctx.fillStyle = '#D9CBA8'; ctx.beginPath(); ctx.roundRect(-120, -50, 240, 50, 10); ctx.fill();
    ctx.fillStyle = G.cream; ctx.beginPath(); ctx.roundRect(-112, -84, 228, 44, 10); ctx.fill();
    ctx.fillStyle = G.gold; ctx.fillRect(-112, -52, 228, 8); ctx.fillRect(-120, -14, 240, 8);
    ctx.restore();
  }
  ctx.restore();
}
function room(lt, floorY = 1220, wall = ROOM) {
  P.bg(lt, { bands: wall, sun: null, horizon: floorY });
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = -200; x < W + 200; x += 180) ctx.fillRect(x, -100, 8, floorY + 100);
  ground(floorY, '#1E161E'); ctx.fillStyle = '#2B1F28'; ctx.fillRect(-300, floorY, W + 600, 16);
}

// ---------- funeral procession ----------
// 4 bearers carry a plain draped cream bier, 8 mourners walk behind. x0 = head of line, moving right. Faceless, no body shown.
const MOURN = ['#2A2430', '#3A2E40', '#2F2A3A', '#40303E'];
function procession(x0, y, s, lt, o = {}) {
  const fig = [];
  const P0 = (dx, dy, i, col) => fig.push({ x: x0 + dx * s, y: y + dy * s, col, i });
  // order front -> back
  P0(0, 0, 0, '#2E2A36'); P0(-30, -14, 1, '#3A3442'); P0(-420, 0, 2, '#2E2A36'); P0(-450, -14, 3, '#3A3442');
  for (let k = 0; k < 8; k++) P0(-600 - k * 150 - (k % 2) * 14, (k % 2 ? -10 : 0), 4 + k, MOURN[k % 4]);
  // far bearers first, bier, near ones
  const bob = Math.sin(lt * 8) * 5 * s;
  const fstep = (f) => ({ col: f.col, pose: 'march', t: lt + f.i * 0.11, hat: f.i === 0 || f.i === 2 ? 'none' : 'none' });
  [1, 3].forEach((j) => P.person(fig[j].x, fig[j].y, s * 0.96, fstep(fig[j])));
  // bier (plain draped shape on two poles)
  const bx0 = x0 - 440 * s, bx1 = x0 + 20 * s, by = y - 250 * s + bob;
  ctx.fillStyle = WOOD; ctx.fillRect(bx0 - 30 * s, by - 6 * s, bx1 - bx0 + 60 * s, 12 * s);
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.moveTo(bx0 + 40 * s, by + 30 * s);
  ctx.quadraticCurveTo(bx0 + 60 * s, by - 90 * s, (bx0 + bx1) / 2, by - 96 * s); ctx.quadraticCurveTo(bx1 - 60 * s, by - 90 * s, bx1 - 40 * s, by + 30 * s);
  for (let i = 0; i <= 8; i++) ctx.lineTo(bx1 - 40 * s - i * (bx1 - bx0 - 80 * s) / 8, by + (30 + (i % 2 ? 14 : 0)) * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.gold; ctx.fillRect(bx0 + 50 * s, by + 8 * s, bx1 - bx0 - 100 * s, 7 * s);
  ctx.fillStyle = '#E6D8B6'; ctx.beginPath(); ctx.ellipse((bx0 + bx1) / 2, by - 70 * s, 110 * s, 16 * s, 0, 0, TAU); ctx.fill();
  [0, 2].forEach((j) => P.person(fig[j].x, fig[j].y, s, fstep(fig[j])));
  for (let k = 4; k < 12; k++) P.person(fig[k].x, fig[k].y, s, fstep(fig[k]));
  // number dots 1..12 (counting from the back of the line)
  if (o.dots != null || o.flicker) {
    const order = fig.slice().sort((a, b) => a.x - b.x);
    order.forEach((f, n) => {
      const t0 = (o.dots ?? 0) + n * (o.gap ?? 0.09), k = o.flicker ? 1 : P.pop(lt, t0, 0.25);
      if (k <= 0) return;
      let a = 1; if (o.flicker) a = Math.sin(lt * 7 + n * 1.9) > -0.2 ? 1 : 0.15;
      const r = 30 * (o.dotS || 1), dx = f.x, dy = f.y - 420 * s - 10;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(dx, dy); ctx.scale(k, k);
      ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(4, 5, r, 0, TAU); ctx.fill();
      ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.font = `900 ${Math.round(r * 1.15)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = G.ink; ctx.fillText(String(n + 1), 0, 2);
      ctx.restore();
    });
  }
  return fig;
}
function street(lt, horizon, pan = 0) {
  // far town: flat roofs, palmyras, all silhouettes
  ctx.save(); ctx.translate(pan * 0.3, 0);
  ctx.fillStyle = '#4A2E48';
  for (let i = 0; i < 16; i++) { const x = -260 + i * 110, h = 60 + rnd(i + 3) * 110, w = 90 + rnd(i + 7) * 40; ctx.fillRect(x, horizon - h, w, h + 4); }
  for (let i = 0; i < 6; i++) P.palm(-100 + i * 260 + rnd(i) * 60, horizon - 40, 0.45 + rnd(i + 2) * 0.2, lt, '#3A2238');
  ctx.restore();
  ctx.save(); ctx.translate(pan * 0.6, 0); ctx.fillStyle = '#5A3650';
  for (let i = 0; i < 9; i++) { const x = -300 + i * 210, h = 120 + rnd(i + 21) * 90; ctx.fillRect(x, horizon + 60 - h, 170, h); ctx.fillStyle = 'rgba(242,180,110,0.55)'; if (i % 3 === 1) ctx.fillRect(x + 60, horizon + 60 - h * 0.6, 34, 40); ctx.fillStyle = '#5A3650'; }
  ctx.restore();
}

// ================================================================================================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t8 = L(8), tWeeks = Wd('weeks', 8), tSept = Wd('september', 8), t1921 = Wd('1921', 8), tDied = Wd('died', 8), tThirty = Wd('thirty', 8);
  const tSeptS = tSept - 0.1, tLampS = t1921 + 0.6, tEmptyS = tDied + 0.5;
  const t9 = L(9), tBlow = Wd('blow', 9), tIll = Wd('illness', 9), tAcc = Wd('accounts', 9), tAccS = tAcc - 0.1;
  const t10 = L(10), tFun = Wd('funeral', 10), tArg = Wd('argued', 10), tMostS = Wd('most', 10) - 0.1, tDoz = Wd('dozen', 10), tDozS = tDoz - 0.12, tPeople = Wd('people', 10);
  const tMap = L(11) - 0.05;
  const t12 = L(12), tE = Wd('elephant', 12), tI = Wd('illness', 12), tTellS = Wd('tell', 12) - 0.1, tBelow = Wd('below', 12);
  const tWatchS = Wd('watch', 12) - 0.1, tLoopS = Wd('mourners', 12) - 0.3;

  // 1 ── SICK ROOM: cot with the covered teal figure, lamp flickers, window light slides day -> night ─────────────
  S('c_room', t8, { cam: [500, 1000], zoom: 0.07, note: 'dim room poster: cot with covered teal figure (cream turban on pillow), lamp flickers, window sky + light patch slide day -> dusk -> night, WEEKS LATER' }, (lt, d) => {
    const k = clamp(lt / d), pan = lerp(30, -30, eio(k));
    room(lt);
    const sky = k < 0.5 ? P.mix('#BFE0DF', '#E7905A', k * 2) : P.mix('#E7905A', '#1A2440', (k - 0.5) * 2);
    ctx.save(); ctx.translate(pan * 0.4, 0);
    windowArch(760, 360, 250, 500, sky, lt, { sun: k < 0.7 ? 1 : 0, sunY: k * 0.9, moon: clamp((k - 0.65) * 3), stars: clamp((k - 0.7) * 3), palms: '#2F3A30' });
    ctx.restore();
    // light patch on wall + floor, sliding and dimming as the day goes
    ctx.save(); ctx.globalAlpha = 0.28 * (1 - k * 0.8); ctx.fillStyle = k < 0.5 ? G.sun : G.orange;
    const sx = lerp(-260, 220, k);
    ctx.beginPath(); ctx.moveTo(635 + pan * 0.4, 860); ctx.lineTo(885 + pan * 0.4, 860); ctx.lineTo(760 + sx + 180, 1440); ctx.lineTo(760 + sx - 180, 1440); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(pan, 0);
    cot(400, 1290, 0.95, lt, { sleeper: true });
    lamp(870, 1150, 1.1, lt, 1, 1);
    ctx.restore();
    motes(lt, 600, 700, 400, 600, 0.35 * (1 - k));
    ctx.save(); ctx.globalAlpha = 0.25 + 0.3 * k; ctx.fillStyle = '#0B0E1C'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
    P.tag('WEEKS LATER', 540, 230, lt, tWeeks - t8 + 0.05, { bg: TEAL, size: 58, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(t8, 'whoosh', { gain: 0.4 }); cue(tWeeks + 0.05, 'pop', { gain: 0.5 }); cue(t8 + 0.2, 'sizzle', { gain: 0.15, dur: 1.4 });

  // 2 ── SEPT 1921: the window big at night, a monsoon-cloud band drifts across the moon, title slams ──────────
  S('c_sept', tSeptS, { cam: [540, 760], zoom: 0.08, note: 'night window close-up, clouds drift past the moon, lamp glow from below left, SEPT 1921 title slams' }, (lt, d) => {
    room(lt, 1500, ['#1A1622', '#221B2A', '#2A2131']);
    const sh = P.shk(lt, tSept - tSeptS + 0.05, 14, 0.35);
    ctx.save(); ctx.translate(sh[0], sh[1]);
    windowArch(540, 300, 520, 960, '#1A2440', lt, { moon: 1, stars: 1 });
    // clouds drifting across the window
    ctx.save(); ctx.beginPath(); ctx.rect(280, 300, 520, 960); ctx.clip();
    for (let i = 0; i < 3; i++) { const cx = ((lt * (70 + i * 30) + i * 300) % 900) + 100, cy = 420 + i * 120; ctx.fillStyle = i % 2 ? '#2C3656' : '#3A4466'; ctx.beginPath(); ctx.ellipse(cx, cy, 170, 34, 0, 0, TAU); ctx.ellipse(cx + 90, cy - 20, 90, 30, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // redraw bars over clouds
    ctx.fillStyle = WOOD; ctx.fillRect(533, 300, 14, 960); ctx.fillRect(280, 300 + 960 * 0.55, 520, 12); for (const bx of [-130, 130]) ctx.fillRect(540 + bx - 4, 320, 8, 940);
    ctx.restore();
    glow(120, 1500, 700, 0.35 * flick(lt, 4));
    const k = clamp((lt - (tSept - tSeptS)) / 0.22), sc = 1 + 1.2 * (1 - eo(k));
    if (lt >= tSept - tSeptS) { P.burst(540, 820, lt, tSept - tSeptS, { col: G.crimsonDk, r: 420, n: 12 }); P.title('SEPT', 540, 720, 170, G.cream, { sc, rot: -0.03 }); }
    const k2 = clamp((lt - (t1921 - tSeptS)) / 0.22), sc2 = 1 + 1.2 * (1 - eo(k2));
    if (lt >= t1921 - tSeptS) P.title('1921', 540, 900, 210, G.sunHot, { sc: sc2, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tSept, 'slam', { gain: 0.6 }); cue(t1921, 'drum', { gain: 0.55 });

  // 3 ── THE LAMP: close-up, flame shivers, shrinks and goes out on "died", a thin smoke thread rises ─────────
  S('c_lamp', tLampS, { cam: [540, 900], zoom: 0.1, note: 'lamp close-up in the dark, flame shivers and goes OUT on "died", smoke thread rises (death = lamp out)' }, (lt, d) => {
    room(lt, 1300, ['#120F18', '#18131F', '#1E1826']);
    const tOut = tDied - tLampS, lit = lt < tOut - 0.35 ? 1 : clamp((tOut - lt) / 0.35);
    const shiver = lt > tOut - 0.8 ? Math.sin(lt * 40) * 0.15 : 0;
    ctx.save(); ctx.translate(540, 900); ctx.scale(2.6, 2.6); ctx.translate(-540, -900);
    lamp(510, 980, 1, lt * (1 + (lt > tOut - 0.8 ? 1.5 : 0)), clamp(lit * (1 + shiver)), 2);
    if (lt > tOut) smoke(566, 935, lt, 0.6 * clamp((lt - tOut) / 0.2), 0.6);
    ctx.restore();
    if (lt > tOut) { ctx.save(); ctx.globalAlpha = 0.5 * clamp((lt - tOut) / 0.3); ctx.fillStyle = '#05060C'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
    P.grain(); P.border();
  });
  cue(tLampS + 0.15, 'heartbeat', { gain: 0.55 }); cue(tLampS + 0.65, 'heartbeat', { gain: 0.4 }); cue(tDied - 0.05, 'inhale', { gain: 0.25 });

  // 4 ── EMPTY COT: moonlight shaft, folded cream shawl, cold lamp, AGED 38 title ───────────────────────────
  S('c_empty', tEmptyS, { cam: [540, 1000], zoom: 0.07, note: 'moonlit room, EMPTY cot with a folded cream shawl, cold lamp with a smoke thread, AGED 38 big title' }, (lt, d) => {
    room(lt, 1220, ['#141826', '#1A2030', '#212839']);
    windowArch(780, 360, 250, 500, '#1A2440', lt, { moon: 1, stars: 1 });
    const sw = Math.sin(lt * 0.8) * 30;
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#C9D4F0'; ctx.beginPath(); ctx.moveTo(655, 860); ctx.lineTo(905, 860); ctx.lineTo(520 + sw, 1440); ctx.lineTo(120 + sw, 1440); ctx.closePath(); ctx.fill(); ctx.restore();
    cot(420, 1300, 0.95, lt, { shawl: P.inn(lt, 0.1, 0.5) });
    lamp(880, 1160, 1.05, lt, 0);
    smoke(939, 1118, lt, 0.4, 0.8);
    motes(lt, 200, 900, 600, 500, 0.3);
    const tl = tThirty - tEmptyS, k = clamp((lt - tl) / 0.25), sc = 1 + 1.4 * (1 - eo(k));
    if (lt >= tl) {
      const [sx, sy] = P.shk(lt, tl, 14, 0.35);
      P.title('AGED', 540 + sx, 360 + sy, 120, G.cream, { sc, rot: -0.04 });
      P.title('38', 540 + sx, 560 + sy, 280, G.sunHot, { sc, rot: -0.04 });
    }
    P.grain(); P.border();
  });
  cue(tEmptyS + 0.1, 'whoosh', { gain: 0.2 }); cue(tThirty, 'drum', { gain: 0.55 }); cue(tThirty + 0.02, 'bell', { gain: 0.35 });

  // 5 ── SPLIT POSTER: left blood-orange BLOW? (trunk swings + burst), right night ILLNESS? (fever window + lamp),
  //      the coconut spins like a coin on the seam ────────────────────────────────────────────────────────────
  S('c_split', t9, { cam: [540, 860], zoom: 0.06, note: 'diagonal split poster: left blood-orange sky, trunk swings + crimson burst, BLOW?; right night, fever-red window + lamp, ILLNESS?; coconut spins like a coin on the seam' }, (lt, d) => {
    P.bg(lt, { bands: ['#141826', '#1C2236', '#262B45'], sun: null });
    const inL = P.inn(lt, 0, 0.35), inR = P.inn(lt, 0.08, 0.35);
    const seam = (y) => lerp(640, 440, y / H);
    // left panel
    ctx.save(); ctx.translate(-(1 - inL) * 700, 0);
    ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(seam(-300), -300); ctx.lineTo(seam(H + 300), H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.clip();
    P.bg(lt, { bands: BLOOD, sun: [230, 760, 150], sunCol: G.sunHot });
    ground(1180, '#3A1418');
    const bl = tBlow - t9, sw = Math.sin(lt * 3.2 - 0.6) * 0.5;
    trunk(-120, 80, 1.15, 0.9 + sw, -0.9 + sw * 0.6, { col: ELE_DK, len: 700, dk: '#3A3740' });
    P.burst(330, 900, lt, bl, { col: G.crimson, r: 380, n: 14 }); P.burst(330, 900, lt, bl + 0.05, { col: G.cream, r: 220, n: 10 });
    if (lt >= bl) P.title('BLOW?', 320, 300, 124, G.cream, { sc: 1 + 1.2 * (1 - eo(clamp((lt - bl) / 0.22))), rot: -0.06 });
    ctx.restore();
    // right panel
    ctx.save(); ctx.translate((1 - inR) * 700, 0);
    ctx.beginPath(); ctx.moveTo(W + 300, -300); ctx.lineTo(seam(-300), -300); ctx.lineTo(seam(H + 300), H + 300); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.clip();
    P.bg(lt, { bands: ['#1E1830', '#2A2140', '#352A4C'], sun: null });
    const il = tIll - t9, fev = 0.55 + 0.25 * Math.sin(lt * 5) + (lt > il ? 0.25 : 0);
    glow(820, 640, 420, 0.5 * fev, '216,64,47');
    windowArch(820, 420, 230, 420, P.mix('#7A1620', FEVER, fev), lt, {});
    ground(1180, '#1A1424');
    lamp(760, 1080, 1.1, lt, 1, 3);
    if (lt >= il) P.title('ILLNESS?', 770, 1290, 96, G.cream, { sc: 1 + 1.2 * (1 - eo(clamp((lt - il) / 0.22))), rot: -0.05 });
    ctx.restore();
    // seam
    ctx.strokeStyle = G.cream; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(seam(-300), -300); ctx.lineTo(seam(H + 300), H + 300); ctx.stroke();
    // the coconut spins on the seam
    const sp = lt * 7, cy = 860 + Math.sin(lt * 2.4) * 40;
    glow(seam(cy), cy, 200, 0.3, '255,209,92');
    coconut(seam(cy), cy, 120, 0.15, sp, false);
    P.grain(); P.border();
  });
  cue(t9, 'zip', { gain: 0.5 }); cue(t9 + 0.08, 'zip', { gain: 0.4, pan: 0.4 }); cue(tBlow - 0.2, 'whoosh', { gain: 0.5 }); cue(tBlow, 'thud', { gain: 0.7 });
  cue(tIll, 'heartbeat', { gain: 0.5 }); cue(tIll + 0.05, 'sizzle', { gain: 0.25, dur: 0.5 });

  // 6 ── ACCOUNTS DIFFER: big spinning coconut, BLOW? and ILLNESS? cards orbit it, swapping front and back ───────
  S('c_differ', tAccS, { cam: [540, 820], zoom: 0.07, note: 'cream poster with drifting stripes, big coconut spinning, BLOW? (crimson) and ILLNESS? (plum) cards orbit it front/back, ACCOUNTS DIFFER stamps in' }, (lt, d) => {
    P.bg(lt, { bands: [G.paper, G.cream, G.paper], sun: [540, 800, 360], sunCol: G.sky1 });
    stripes(lt, 0.08, G.sky3, 90);
    const cards = [['BLOW?', G.crimson, 0], ['ILLNESS?', '#4A2A4E', Math.PI]];
    const pos = cards.map(([t, c, ph]) => { const a = lt * 2.6 + ph + P.inn(lt, 0, 0.5) * 1.2; return { t, c, x: 540 + Math.cos(a) * 330, y: 800 + Math.sin(a) * 90, z: Math.sin(a) }; });
    const card = (p) => { const s = 0.8 + 0.25 * p.z; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s); ctx.fillStyle = G.ink; ctx.fillRect(-200 + 10, -80 + 12, 400, 160); ctx.fillStyle = p.c; ctx.fillRect(-200, -80, 400, 160); ctx.restore(); P.title(p.t, p.x, p.y + 4, 84 * s, G.cream, { track: 2 }); };
    pos.filter((p) => p.z < 0).forEach(card);
    coconut(540, 800 + Math.sin(lt * 3) * 16, 170, 0.1, lt * 5);
    pos.filter((p) => p.z >= 0).forEach(card);
    P.tag('ACCOUNTS DIFFER', 540, 1260, lt, 0.12, { bg: G.ink, fg: G.cream, size: 62, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tAccS, 'whoosh', { gain: 0.4 }); cue(tAcc + 0.05, 'slam', { gain: 0.55 });

  // 7 ── FUNERAL: dusk, very wide street, a tiny line walks under a huge banded sky ─────────────────────────────
  S('c_funeral', t10, { cam: [540, 1000], zoom: 0.05, note: 'dusk, very wide street poster: far flat-roof town + palmyras, tiny bearers carry a plain draped cream bier, short line of mourners behind, FUNERAL, ARGUED' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [760, 1000, 150], sunCol: G.sun, horizon: 1100 });
    street(lt, 1080, -lt * 20);
    ground(1140, '#2A1C2C'); ctx.fillStyle = '#3A2838'; ctx.fillRect(-300, 1140, W + 600, 30);
    road(1160, 1290);
    procession(560 + lt * 50, 1250, 0.24, lt);
    P.tag('FUNERAL', 320, 260, lt, tFun - t10, { bg: G.ink, size: 60, rot: -0.04 });
    P.tag('ARGUED', 720, 400, lt, tArg - t10, { bg: G.crimson, size: 56, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t10, 'slide', { gain: 0.35 }); cue(tFun, 'tock', { gain: 0.5 }); cue(tArg, 'pop', { gain: 0.55 }); cue(t10 + 0.2, 'drum', { gain: 0.2 });

  // 8 ── TRACKING: closer side view, the mourners slide past against the low sun ─────────────────────────────
  S('c_walk', tMostS, { cam: [540, 1000], zoom: 0.06, note: 'closer side tracking: faceless mourners walk past the low dusk sun, road and palmyras slide in parallax' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 900, 230], sunCol: G.sun, horizon: 1050 });
    street(lt, 1020, -lt * 120);
    ground(1100, '#2A1C2C');
    road(1170, 1430); ctx.fillStyle = '#A0664E'; for (let i = 0; i < 8; i++) ctx.fillRect(((i * 260 - lt * 260) % 1820 + 1820) % 1820 - 300, 1300, 140, 10);
    procession(1500 - lt * 40 + 400 * eio(clamp(lt / d)), 1400, 0.62, lt);
    P.grain(); P.border();
  });
  cue(tMostS, 'whoosh', { gain: 0.3 }); cue(tMostS + 0.3, 'drum', { gain: 0.2 });

  // 9 ── COUNT: the whole line in frame, cream number dots pop 1..12, ~12 PEOPLE? ─────────────────────────────
  S('c_count', tDozS, { cam: [540, 1000], zoom: 0.05, note: 'whole procession in frame (4 bearers + 8 mourners), cream number dots pop 1..12 one per tock, ~12 PEOPLE?' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [860, 1020, 130], sunCol: G.sun, horizon: 1080 });
    street(lt, 1060, -lt * 30);
    ground(1120, '#2A1C2C'); ctx.fillStyle = '#3A2838'; ctx.fillRect(-300, 1120, W + 600, 24); road(1144, 1320);
    procession(915 + lt * 22, 1290, 0.4, lt, { dots: 0.12, gap: 0.09, dotS: 1 });
    P.tag('~12 PEOPLE?', 540, 300, lt, tPeople - tDozS, { bg: G.crimson, size: 66, rot: -0.03 });
    P.grain(); P.border();
  });
  for (let n = 0; n < 12; n++) cue(tDozS + 0.12 + n * 0.09, 'tock', { gain: 0.28 + 0.02 * (n % 3), pan: -0.6 + n * 0.1 });
  cue(tPeople, 'pop', { gain: 0.55 });

  // 10 ── series continuity map (4 / 38, next stop Virudhunagar) ─────────────────────────────────────────────
  add({ id: 'c_map38', at: tMap, nocap: true, zoom: 0.02, note: 'continuity map, Thoothukudi paints after Kanyakumari, Tirunelveli, Tenkasi, 4 / 38, next stop Virudhunagar', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 4, lt, d }) });
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 1.4, 'sparkle', { gain: 0.45 }); cue(tMap + 2.0, 'bell', { gain: 0.6 });
  cue(Wd('next', 11), 'tock', { gain: 0.4 });

  // 11 ── ELEPHANT? / ILLNESS?: blood-orange top half vs fever-plum bottom half, coconut rolls along the line ────
  S('c_two', t12, { cam: [540, 800], zoom: 0.07, note: 'horizontal split: blood-orange top with trunk swinging in, ELEPHANT? slams; fever-plum bottom with lamp, ILLNESS? slams; coconut rolls along the seam' }, (lt, d) => {
    P.bg(lt, { bands: BLOOD, sun: null, horizon: 780 });
    ctx.fillStyle = '#2E1A36'; ctx.fillRect(-300, 780, W + 600, H);
    glow(860, 1180, 420, 0.4 * (0.7 + 0.3 * Math.sin(lt * 5)), '216,64,47');
    lamp(820, 1230, 1.1, lt, 1, 5);
    const sw = Math.sin(lt * 3) * 0.35;
    trunk(-160, -60, 1.0, 0.7 + sw, -0.8, { col: ELE_DK, len: 620, dk: '#3A3740' });
    ctx.fillStyle = G.cream; ctx.fillRect(-300, 772, W + 600, 14);
    const cx = lerp(-150, 1230, clamp(lt / d));
    coconut(cx, 712, 64, cx / 64, 0);
    const te = tE - t12, ti = tI - t12;
    let sx = 0, sy = 0; for (const t0 of [te, ti]) { const [a, b] = P.shk(lt, t0, 18, 0.35); sx += a; sy += b; }
    ctx.save(); ctx.translate(sx, sy);
    P.burst(560, 470, lt, te, { col: G.sunHot, r: 420, n: 14 });
    if (lt >= te) P.title('ELEPHANT?', 560, 470, 140, ELE_DK, { sc: 1 + 1.3 * (1 - eo(clamp((lt - te) / 0.2))), rot: -0.05, shadow: G.cream });
    P.burst(480, 1020, lt, ti, { col: FEVER, r: 420, n: 14 });
    if (lt >= ti) P.title('ILLNESS?', 480, 1020, 140, G.cream, { sc: 1 + 1.3 * (1 - eo(clamp((lt - ti) / 0.2))), rot: 0.04, shadow: FEVER });
    ctx.restore();
    P.grain(); P.border();
  });
  cue(t12, 'whoosh', { gain: 0.4 }); cue(tE, 'slam', { gain: 0.7 }); cue(tE + 0.02, 'rumble', { gain: 0.35 }); cue(tI, 'slam', { gain: 0.7 }); cue(tI + 0.02, 'heartbeat', { gain: 0.4 });

  // 12 ── TELL ME BELOW: the trunk hangs down from the top, a painted arrow runs from its tip to the captions ────
  S('c_below', tTellS, { cam: [540, 760], zoom: 0.06, note: 'the two words stacked small at top, the trunk hangs down from above and sways, painted cream arrow draws from its tip down to the captions on "below"' }, (lt, d) => {
    P.bg(lt, { bands: BLOOD, sun: [540, 1100, 260], sunCol: G.sunHot });
    stripes(lt, 0.07, G.cream, 60);
    const k1 = P.inn(lt, 0, 0.35), k2 = P.inn(lt, 0.06, 0.35);
    P.title('ELEPHANT?', 360 - (1 - k1) * 900, 230, 76, G.cream, { rot: -0.04 });
    P.title('ILLNESS?', 360 - (1 - k2) * 900, 340, 76, G.cream, { rot: 0.04, shadow: FEVER });
    const sw = Math.sin(lt * 2.2) * 0.1, drop = P.inn(lt, 0.05, 0.5);
    const [tx, ty] = trunk(820, -200 - (1 - drop) * 400, 1.0, Math.PI / 2 + sw, sw * 1.5, { len: 700 });
    const tb = tBelow - tTellS - 0.1, p = clamp((lt - tb) / 0.3), bob = lt > tb + 0.3 ? Math.sin((lt - tb) * 9) * 18 : 0;
    P.arrow(tx, ty + 40, 540, 1420 + bob, p, G.cream, 24);
    P.grain(); P.border();
  });
  cue(tTellS, 'slide', { gain: 0.4 }); cue(tTellS + 0.1, 'whoosh', { gain: 0.35 }); cue(tBelow - 0.1, 'zip', { gain: 0.55 }); cue(tBelow + 0.2, 'pop', { gain: 0.4 });

  // 13 ── COUNT AGAIN: the mourner line at dusk, its number dots flicker on and off ─────────────────────────────
  S('c_recount', tWatchS, { cam: [540, 1000], zoom: 0.07, note: 'the funeral line again at dusk, closer, number dots 1..12 flicker on and off (count the mourners)' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [300, 1000, 160], sunCol: G.sun, horizon: 1080 });
    street(lt, 1060, lt * 40);
    ground(1120, '#2A1C2C'); ctx.fillStyle = '#3A2838'; ctx.fillRect(-300, 1120, W + 600, 24); road(1144, 1335);
    procession(940 + lt * 30, 1300, 0.42, lt, { flicker: true });
    P.grain(); P.border();
  });
  cue(tWatchS, 'whoosh', { gain: 0.35 }); for (let i = 0; i < 5; i++) cue(tWatchS + 0.2 + i * 0.2, 'tock', { gain: 0.22, pan: -0.5 + i * 0.25 });

  // 14 ── LOOP: blood-orange sky, low angle, the coconut rolls back into frame and the elephant's trunk swings in ──
  S('c_loop', tLoopS, { cam: [540, 900], zoom: 0.1, note: 'low angle, blood-orange banded sky, the coconut rolls back in from the right and stops, the huge grey elephant swings its trunk across frame (loops to frame 0)' }, (lt, d) => {
    P.bg(lt, { bands: BLOOD, sun: [760, 700, 240], sunCol: G.sunHot, horizon: 1250 });
    P.hills(1200, '#5E1018', 4, 50);
    ground(1300, '#3A1418'); ctx.fillStyle = '#4E1A1E'; ctx.fillRect(-300, 1300, W + 600, 20);
    const k = eo(clamp(lt / 1.0)), cx = lerp(1250, 700, k);
    coconut(cx, 1240, 70, -(1250 - cx) / 70, 0);
    const sw = Math.sin(lt * 3.4 - 1.2), ear = 0.5 + 0.5 * Math.sin(lt * 4);
    const ein = P.inn(lt, 0, 0.5);
    elephant(170 - (1 - ein) * 300, 330, 0.95, lt, { ang: 1.0 + sw * 0.7, curl: -0.7 + sw * 0.5, ear, len: 720 });
    P.burst(cx, 1150, lt, 1.0, { col: G.cream, r: 160, n: 10 });
    P.grain(); P.border();
  });
  cue(tLoopS, 'swell', { gain: 0.5 }); cue(tLoopS + 0.05, 'rumble', { gain: 0.4 }); cue(tLoopS + 0.3, 'whoosh', { gain: 0.55 }); cue(tLoopS + 1.0, 'tock', { gain: 0.5 }); cue(tLoopS + 1.2, 'whoosh', { gain: 0.45 });
}
