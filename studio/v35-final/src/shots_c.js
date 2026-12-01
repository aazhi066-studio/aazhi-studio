// v35 part C: lines 8-13 (guards OUTSIDE the gopuram -> empty pillared hall INSIDE -> BROKEN CHAINS on the floor ->
// MIRACLE? / ESCAPED? / split poster / HANGED? (empty noose) -> EXILE? road, fort pennant rises c.1767, dot on the horizon ->
// NO VERIFIED RECORD sheets + empty dashed outline -> continuity map 3 / 38 -> MIRACLE? ESCAPE? HANGMAN? -> arrow down ->
// the chain whips back together and the gold link SNAPS again (rewatch loop)).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// colour code
const GREEN = '#2F6B4F', GREEN_LT = '#4E8F6C';
const PULI = { col: GREEN, sash: G.gold, hat: 'turban' };
const GUARD = { col: G.navy, hat: 'cap' };
const PLUM = '#2A1830', PLUM2 = '#3A2141', PLUM3 = '#4A2A4E', TEMPLE = '#2B1A2E';
const GHAT = ['#5E8C88', '#467571', '#2F5A50'];
const DUSK = ['#E7B074', '#D98563', '#9E5A6A'];

// ---------- local shapes ----------
function glow(x, y, r, a = 0.6, rgb = '255,190,90') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const flick = (lt, seed = 0) => 0.82 + 0.1 * Math.sin(lt * 13 + seed) + 0.08 * Math.sin(lt * 31 + seed * 2);
const swing = (lt, a = 0.04, f = 2) => Math.sin(lt * f) * a;
const ground = (y, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y); };

// one iron link (face = ring seen flat, else edge-on bar), centred, rotated along the chain
function link(x, y, ang, s, face, col = G.ink) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const l = 34 * s, w = 19 * s;
  if (face) {
    ctx.strokeStyle = col; ctx.lineWidth = 11 * s; ctx.beginPath(); ctx.roundRect(-l, -w, 2 * l, 2 * w, w); ctx.stroke();
    ctx.globalAlpha *= 0.6; ctx.strokeStyle = G.cream; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-l + w * 0.7, -w - 3 * s); ctx.lineTo(l - w * 0.7, -w - 3 * s); ctx.stroke();
  } else {
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-l - 4 * s, -6 * s, 2 * l + 8 * s, 12 * s, 6 * s); ctx.fill();
    ctx.globalAlpha *= 0.55; ctx.fillStyle = G.cream; ctx.fillRect(-l, -6 * s, 2 * l, 2.5 * s);
  }
  ctx.restore();
}
// THE GOLD LINK (episode motif): spin = turn about its vertical axis (coin), open = gap 0..1
function goldLink(x, y, s, ang = 0, o = {}) {
  const spin = o.spin || 0, open = o.open || 0;
  if (o.glow) glow(x, y, 90 * s, 0.45 * o.glow, '255,209,92');
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const sx = Math.cos(spin); ctx.scale(Math.abs(sx) < 0.08 ? 0.08 * Math.sign(sx || 1) : sx, 1);
  const g = open * 0.9;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#A87A1F'; ctx.lineWidth = 15 * s; ctx.beginPath(); ctx.ellipse(2 * s, 3 * s, 38 * s, 22 * s, 0, g, TAU - g); ctx.stroke();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 13 * s; ctx.beginPath(); ctx.ellipse(0, 0, 38 * s, 22 * s, 0, g, TAU - g); ctx.stroke();
  ctx.strokeStyle = G.cream; ctx.lineWidth = 3.5 * s; ctx.beginPath(); ctx.ellipse(0, 0, 38 * s, 22 * s, 0, Math.max(g, Math.PI * 1.15), Math.PI * 1.75); ctx.stroke();
  ctx.restore();
}
// chain along a sagging (and optionally waving) curve; returns the points. gold:true puts the gold link in the middle.
function chain(x0, y0, x1, y1, s = 1, o = {}) {
  const dist = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(dist / (50 * s))), sag = o.sag ?? 0;
  const at = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + sag * 4 * u * (1 - u) + (o.wav ? o.wav(u) : 0)];
  const pts = [], mid = Math.floor(n / 2);
  for (let i = 0; i <= n; i++) {
    const u = i / n, [x, y] = at(u), [xa, ya] = at(Math.max(0, u - 0.01)), [xb, yb] = at(Math.min(1, u + 0.01));
    const ang = Math.atan2(yb - ya, xb - xa); pts.push([x, y, ang]);
    if (o.gold && i === mid) continue;
    link(x, y, ang, s, i % 2 === 0, o.col);
  }
  if (o.gold) { const [x, y, ang] = pts[mid]; goldLink(x, y, s, ang, o.goldOpts || {}); }
  return pts;
}
// shackle cuff (open = 0..1 swings the upper half open)
function cuff(x, y, s, ang, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-24 * s, -70 * s, 48 * s, 140 * s, 14 * s); ctx.fill();
  ctx.fillStyle = G.cream; ctx.globalAlpha *= 0.55; ctx.fillRect(-20 * s, -66 * s, 5 * s, 132 * s); ctx.globalAlpha /= 0.55;
  if (open > 0) { ctx.save(); ctx.translate(0, -70 * s); ctx.rotate(-open * 1.1); ctx.fillStyle = '#3A3440'; ctx.fillRect(-20 * s, -40 * s, 40 * s, 40 * s); ctx.restore(); }
  ctx.restore();
}
// faceless green forearm from an off-frame elbow to the wrist, fist beyond
function forearm(xe, ye, xw, yw, col = GREEN) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 118; ctx.beginPath(); ctx.moveTo(xe, ye); ctx.lineTo(xw, yw); ctx.stroke();
  const a = Math.atan2(yw - ye, xw - xe); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(xw + Math.cos(a) * 62, yw + Math.sin(a) * 62, 78, 66, a, 0, TAU); ctx.fill();
  ctx.restore();
  return a;
}
// plain stepped gopuram SILHOUETTE (no figures, no icons, no writing), gy = ground; door = glow colour or null
function gopuram(x, gy, s, col, lt, o = {}) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-300, -270, 600, 270); ctx.fillRect(-322, -292, 644, 24);
  for (let i = 0; i < 5; i++) {
    const wb = 280 - i * 42, wt = wb - 26, y0 = -292 - i * 96;
    ctx.beginPath(); ctx.moveTo(-wb, y0); ctx.lineTo(-wt, y0 - 84); ctx.lineTo(wt, y0 - 84); ctx.lineTo(wb, y0); ctx.closePath(); ctx.fill();
    ctx.fillRect(-wt - 10, y0 - 96, 2 * wt + 20, 14);
    ctx.save(); ctx.fillStyle = P.mix(col, '#000000', 0.35); ctx.fillRect(-16, y0 - 64, 32, 46); ctx.restore();
  }
  const top = -292 - 5 * 96;
  ctx.beginPath(); ctx.roundRect(-120, top - 70, 240, 80, 40); ctx.fill();
  for (const k of [-80, 0, 80]) { ctx.beginPath(); ctx.arc(k, top - 82, 13, 0, TAU); ctx.fill(); ctx.fillRect(k - 3, top - 110, 6, 30); }
  // doorway
  const dc = o.door === undefined ? P.mix(G.orange, G.sunHot, 0.5 + 0.5 * Math.sin(lt * 9)) : o.door;
  if (dc) {
    ctx.fillStyle = dc; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-70, -170); ctx.arc(0, -170, 70, Math.PI, 0); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function torch(x, y, lt, s = 1, seed = 0) {
  ctx.save(); ctx.strokeStyle = '#4A321F'; ctx.lineWidth = 10 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 * s, y - 120 * s); ctx.stroke(); ctx.restore();
  const fx = x + 8 * s, fy = y - 120 * s, f = flick(lt, seed);
  glow(fx, fy - 20 * s, 170 * s, 0.45 * f);
  for (const [c, k] of [[G.crimson, 1], [G.orange, 0.72], [G.sunHot, 0.42]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(fx - 22 * s * k, fy);
    ctx.quadraticCurveTo(fx - 26 * s * k, fy - 40 * s * k * f, fx + Math.sin(lt * 9 + seed) * 10 * s, fy - 80 * s * k * f);
    ctx.quadraticCurveTo(fx + 26 * s * k, fy - 40 * s * k * f, fx + 22 * s * k, fy); ctx.closePath(); ctx.fill();
  }
}
function oilLamp(x, y, lt, s = 1, seed = 0) {
  const f = flick(lt, seed); glow(x, y - 40 * s, 260 * s, 0.5 * f);
  ctx.fillStyle = '#7E3420'; ctx.beginPath(); ctx.ellipse(x, y, 46 * s, 16 * s, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(x - 46 * s, y - 6 * s, 92 * s, 8 * s);
  ctx.fillStyle = G.orange; ctx.beginPath(); ctx.moveTo(x + 24 * s, y - 4 * s); ctx.quadraticCurveTo(x + 10 * s, y - 30 * s * f, x + 30 * s + Math.sin(lt * 10) * 4 * s, y - 64 * s * f); ctx.quadraticCurveTo(x + 46 * s, y - 30 * s * f, x + 36 * s, y - 4 * s); ctx.fill();
  ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.ellipse(x + 31 * s, y - 20 * s, 6 * s, 14 * s * f, 0, 0, TAU); ctx.fill();
}
function mist(y, lt, a = 0.3, col = '#EAF2E4', sp = 50, n = 6, h = 70) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = ((i * 380 + lt * sp * (1 + (i % 3) * 0.3)) % 1800) - 400, yy = y + (i % 3) * h * 0.7 + Math.sin(lt + i) * 8;
    ctx.globalAlpha = a * (0.6 + 0.4 * rnd(i + 3)); ctx.beginPath(); ctx.ellipse(x, yy, 340, h, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function palmyra(x, y, s = 1, lt = 0, col = '#24402F') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-7, -440); ctx.lineTo(7, -440); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -440); ctx.rotate(Math.sin(lt * 1.2 + x) * 0.04);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9;
    ctx.save(); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-38, -120); ctx.arc(0, -120, 38, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
// bare tree on a hill with an EMPTY noose (no person, ever)
function hangTree(x, gy, s, lt, col = G.ink, noose = 1) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-20, -180, -14, -380); ctx.lineTo(10, -380); ctx.quadraticCurveTo(18, -180, 34, 0); ctx.closePath(); ctx.fill();
  for (const [x0, y0, x1, y1, w] of [[0, -300, 230, -360, 22], [150, -340, 230, -440, 10], [0, -360, -170, -470, 18], [-110, -430, -170, -540, 9], [0, -380, 30, -560, 14], [-60, -400, -230, -400, 9]]) {
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  if (noose > 0) {
    const bx = 175, by = -347, a = Math.sin(lt * 1.9) * 0.14, len = 200 * noose;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.strokeStyle = '#C9A877'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
    if (noose >= 1) {
      ctx.fillStyle = '#C9A877'; ctx.fillRect(-9, len - 6, 18, 30);
      ctx.beginPath(); ctx.ellipse(0, len + 64, 30, 42, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
// blank ruled cream sheet (no writing)
function sheet(x, y, w, h, rot, col = G.cream) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(10,6,8,0.45)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 16, w, h);
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(120,90,60,0.22)'; for (let yy = -h / 2 + h * 0.14; yy < h / 2 - 20; yy += h * 0.075) ctx.fillRect(-w / 2 + w * 0.1, yy, w * 0.8, 3);
  ctx.restore();
}
function table(lt) {
  ctx.fillStyle = '#2B1D1B'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = '#35241F'; for (let i = 0; i < 16; i++) ctx.fillRect(-300, i * 130 + 20, W + 600, 54 + rnd(i) * 30);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 40; i++) ctx.fillRect(rnd(i + 7) * W, rnd(i + 11) * H, 140 + rnd(i) * 200, 3);
  glow(300 + Math.sin(lt * 0.7) * 20, 420, 900, 0.22 * flick(lt, 4));
}
// dashed empty outline of a turbaned figure (where he should be)
function outline(x, y, s, lt, p = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = G.ink; ctx.lineWidth = 7; ctx.setLineDash([22, 16]); ctx.lineDashOffset = -lt * 60; ctx.lineJoin = 'round'; ctx.globalAlpha *= p;
  ctx.beginPath(); ctx.arc(0, -318, 38, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -350, 46, 26, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -270); ctx.lineTo(50, -270); ctx.lineTo(56, -150); ctx.lineTo(28, -150); ctx.lineTo(24, 0); ctx.lineTo(-24, 0); ctx.lineTo(-28, -150); ctx.lineTo(-56, -150); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-58, -262); ctx.lineTo(-74, -150); ctx.moveTo(58, -262); ctx.lineTo(74, -150); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();
}
// pennant (plain, no emblem) on a pole
function pennant(x, y, s, lt, col = GREEN) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0);
  for (let i = 0; i <= 8; i++) ctx.lineTo(i * 20, i * 4.5 + Math.sin(lt * 6 - i * 0.7) * 6 * (i / 8));
  ctx.lineTo(0, 76); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.gold; ctx.fillRect(0, 34, 70, 8); ctx.restore();
}

// ================================================================================================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t8 = L(8), tOut = Wd('outside', 8), tIn = Wd('inside', 8) - 0.1, tBroke = Wd('broken', 8), tBrokeS = tBroke - 0.15;
  const t9 = L(9), tMir = Wd('miracle', 9), tEsc0 = Wd('simply', 9) - 0.35, tEsc = Wd('escaped', 9), tSplit = Wd('others', 9) - 0.15;
  const tHang = Wd('hanged', 9), tHangS = tHang - 0.15;
  const t10 = L(10), tCame = Wd('came', 10), tFight = Wd('fought', 10) - 0.1, t1767 = Wd('1767', 10), tFar = Wd('and', 10) - 0.85, tExile = Wd('exile', 10), tDot = Wd('in', 10) - 0.25;
  const t11 = L(11), tVer = Wd('verified', 11), tOutl = Wd('says', 11) + 0.15;
  const tMap = L(12) - 0.05;
  const t13 = L(13), tM = Wd('miracle', 13), tE = Wd('escape', 13), tH = Wd('hangman', 13), tTell = Wd('tell', 13) - 0.1, tBelow = Wd('below', 13);
  const tWatch = Wd('watch', 13) - 0.1, tSnapS = Wd('and', 13) + 0.3, tSnap = Wd('chains', 13);

  // 1 ── OUTSIDE: night, gopuram silhouette, navy guards with torches by the gate, doorway glow flickers ──────────
  S('c_outside', t8, { cam: [540, 1000], zoom: 0.07, note: 'night, plain gopuram silhouette with flickering lamp-lit doorway, navy guards with torches wait outside, OUTSIDE tag' }, (lt, d) => {
    P.night(lt);
    const pan = lerp(40, -40, eio(clamp(lt / d)));
    P.hills(1000, '#1E2B3C', 2, 80);
    ctx.save(); ctx.translate(pan * 0.5, (1 - P.inn(lt, 0, 0.5)) * 160);
    gopuram(540, 1240, 1.05, TEMPLE, lt);
    ctx.restore();
    // doorway light spill
    const f = flick(lt);
    ctx.save(); ctx.translate(pan * 0.5, 0); glow(540, 1120, 420, 0.4 * f); ctx.restore();
    ground(1240, '#1A1626');
    ctx.save(); ctx.translate(pan * 0.5, 0); ctx.globalAlpha = 0.35 * f; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.moveTo(468, 1240); ctx.lineTo(612, 1240); ctx.lineTo(760, 1460); ctx.lineTo(320, 1460); ctx.closePath(); ctx.fill(); ctx.restore();
    // guards (foreground slides faster)
    ctx.save(); ctx.translate(pan * 1.4, 0);
    const gd = [[200, 1400, 0.82, false], [880, 1400, 0.82, true], [345, 1290, 0.55, false], [735, 1290, 0.55, true]];
    gd.forEach(([x, y, s, fl], i) => {
      P.person(x, y, s, { ...GUARD, gun: i >= 2, flip: fl, t: lt });
      if (i < 2) torch(x + (fl ? -52 : 52) * s, y - 150 * s, lt, s, i * 3);
    });
    ctx.restore();
    mist(1300, lt, 0.12, '#9AA6C0', 40);
    P.tag('OUTSIDE', 540, 250, lt, tOut - t8, { bg: G.navy, size: 60, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(t8, 'whoosh', { gain: 0.45 }); cue(t8 + 0.1, 'heartbeat', { gain: 0.5 }); cue(tOut, 'pop', { gain: 0.55 }); cue(t8 + 0.3, 'sizzle', { gain: 0.2, dur: 1.0 });

  // 2 ── INSIDE: empty stone hall, pillars receding (dolly in), lamp glow far end, no images ────────────────────
  S('c_inside', tIn, { cam: [540, 760], zoom: 0.05, note: 'inside: empty stone hall, pillar pairs receding as camera dollies in, warm empty glow at the far end (no images), INSIDE tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#1E1222', PLUM, PLUM2], sun: null, horizon: 760 });
    const vx = 540, vy = 740;
    // floor
    ctx.fillStyle = '#3A2830'; ctx.fillRect(-300, vy, W + 600, H);
    ctx.strokeStyle = 'rgba(246,236,210,0.1)'; ctx.lineWidth = 3;
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 8, vy); ctx.lineTo(vx + i * 260, H + 200); ctx.stroke(); }
    // far doorway glow (empty)
    const f = flick(lt, 2);
    glow(vx, vy - 60, 380, 0.55 * f);
    ctx.fillStyle = P.mix(G.orange, G.sunHot, 0.5 + 0.4 * Math.sin(lt * 8)); ctx.beginPath(); ctx.moveTo(vx - 34, vy); ctx.lineTo(vx - 34, vy - 90); ctx.arc(vx, vy - 90, 34, Math.PI, 0); ctx.lineTo(vx + 34, vy); ctx.closePath(); ctx.fill();
    // floor light path
    ctx.save(); ctx.globalAlpha = 0.18 * f; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.moveTo(vx - 34, vy); ctx.lineTo(vx + 34, vy); ctx.lineTo(vx + 300, H); ctx.lineTo(vx - 300, H); ctx.closePath(); ctx.fill(); ctx.restore();
    // pillars far -> near, dolly forward
    const N = 7, sp = 1.1;
    const zs = []; for (let i = 0; i < N; i++) zs.push(((i + N - (lt * sp) % N) % N) + 0.55);
    zs.sort((a, b) => b - a);
    for (const z of zs) {
      const k = 1 / z, sh = clamp((z - 0.55) / 6);
      const col = P.mix('#8E7A6E', '#2A1A26', sh * 0.85), capc = P.mix('#A8917F', '#2A1A26', sh * 0.85);
      for (const side of [-1, 1]) {
        const cx = vx + side * 470 * k, pw = 120 * k, top = vy - 820 * k, bot = vy + 720 * k;
        ctx.fillStyle = col; ctx.fillRect(cx - pw / 2, top, pw, bot - top);
        ctx.fillStyle = capc; ctx.fillRect(cx - pw * 0.75, top, pw * 1.5, 50 * k); ctx.fillRect(cx - pw * 0.7, bot - 50 * k, pw * 1.4, 50 * k);
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(cx + side * pw * 0.1 - (side > 0 ? 0 : pw * 0.4), top + 50 * k, pw * 0.4, bot - top - 100 * k);
      }
      // ceiling beam
      ctx.fillStyle = P.mix('#4A3440', '#1E1222', sh); ctx.fillRect(vx - 560 * k, vy - 870 * k, 1120 * k, 50 * k);
    }
    // small hanging lamps flicker
    for (let i = 0; i < 2; i++) glow(vx + (i ? 230 : -230), 520, 120, 0.3 * flick(lt, i + 5));
    P.tag('INSIDE', 540, 250, lt, 0.12, { bg: G.gold, fg: G.ink, size: 60, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tIn, 'whoosh', { gain: 0.5 }); cue(tIn + 0.15, 'tock', { gain: 0.45 }); cue(tIn + 0.2, 'inhale', { gain: 0.35 });

  // 3 ── BROKEN CHAINS: floor in a pool of lamp light, broken chain halves, gold link rolls to a stop ───────────
  S('c_broken', tBrokeS, { cam: [540, 900], zoom: 0.08, note: 'stone floor in a pool of lamp light, broken chain halves with open cuffs, open gold link rolls in and wobbles to a stop, BROKEN CHAINS tag + slam' }, (lt, d) => {
    const [sx, sy] = P.shk(lt, tBroke - tBrokeS, 16, 0.45);
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#2A1C24'; ctx.fillRect(-300, -300, W + 600, H + 600);
    // flagstones
    for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) {
      const x = c * 260 - 120 + (r % 2) * 130, y = r * 200 - 40;
      ctx.fillStyle = P.mix('#3E2C32', '#4A363A', rnd(r * 7 + c)); ctx.fillRect(x + 6, y + 6, 248, 188);
    }
    const f = flick(lt, 1);
    glow(540, 880, 640, 0.55 * f);
    oilLamp(190, 640, lt, 1.4, 1);
    // chain halves lying on floor
    chain(150, 1180, 470, 930, 1.15, { sag: 40 });
    cuff(150, 1180, 1.1, 0.6, 1);
    chain(930, 1240, 640, 1010, 1.15, { sag: -50 });
    cuff(930, 1240, 1.1, -0.5, 1);
    // gold link rolls in from the right and wobbles down
    const rp = eo(clamp(lt / 1.1)), gx = lerp(1000, 560, rp), gy = lerp(760, 960, rp);
    const wob = lt < 1.1 ? lt * 14 : 1.1 * 14 + Math.sin((lt - 1.1) * 18) * 0.6 * Math.exp(-(lt - 1.1) * 3);
    goldLink(gx, gy, 1.7, -0.3 + (1 - rp) * 3, { open: 0.75, spin: wob, glow: 1 });
    P.burst(560, 900, lt, tBroke - tBrokeS, { col: G.gold, r: 300, n: 12 });
    P.flash(0.5 * (1 - clamp((lt - (tBroke - tBrokeS)) / 0.25)) * (lt >= tBroke - tBrokeS ? 1 : 0));
    P.tag('BROKEN CHAINS', 540, 300, lt, tBroke - tBrokeS, { bg: G.crimson, size: 66, rot: -0.04 });
    ctx.restore();
    P.grain(); P.border();
  });
  cue(tBroke, 'slam', { gain: 0.8 }); cue(tBroke + 0.05, 'thud', { gain: 0.5 }); cue(tBrokeS + 0.3, 'tock', { gain: 0.35 }); cue(tBrokeS + 0.7, 'tock', { gain: 0.3 }); cue(tBrokeS + 1.1, 'tock', { gain: 0.25 });

  // 4 ── MIRACLE?: the doorway blazes white, rays turn, gold link floats spinning ────────────────────────────────
  S('c_miracle', t9, { cam: [540, 820], zoom: 0.09, note: 'doorway close-up blazes white, slow turning rays, gold link floats spinning in the light, MIRACLE? title' }, (lt, d) => {
    P.bg(lt, { bands: [PLUM, PLUM2, PLUM3], sun: null });
    const w = P.inn(lt, tMir - t9, 0.35);
    // rays
    ctx.save(); ctx.translate(540, 900); ctx.rotate(lt * 0.25); ctx.globalAlpha = 0.25 * w; ctx.fillStyle = G.cream;
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1400, -110); ctx.lineTo(1400, 110); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // wall + big doorway
    ctx.fillStyle = TEMPLE; ctx.fillRect(-300, 380, 470, H); ctx.fillRect(910, 380, 600, H); ctx.fillRect(-300, 380, W + 600, 140);
    ctx.fillStyle = P.mix(TEMPLE, '#000000', 0.3); ctx.fillRect(-300, 500, W + 600, 20);
    const dc = P.mix(G.orange, '#FFFFFF', w);
    ctx.fillStyle = dc; ctx.beginPath(); ctx.moveTo(250, 1450); ctx.lineTo(250, 760); ctx.arc(540, 760, 290, Math.PI, 0); ctx.lineTo(830, 1450); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillRect(0, 0, W, H); glow(540, 950, 500, 0.8, '255,255,255'); ctx.restore();
    ctx.fillStyle = TEMPLE; ctx.fillRect(-300, 1450, W + 600, H);
    ctx.fillStyle = '#4A3440'; ctx.fillRect(200, 1430, 680, 30);
    goldLink(540, 940 + Math.sin(lt * 2.4) * 30, 2.4, 0.2, { spin: lt * 5, glow: 1 });
    P.title('MIRACLE?', 540, 250, 140, G.sunHot, { sc: P.pop(lt, tMir - t9 - 0.05) || 0.001, rot: swing(lt, 0.02) });
    P.flash(0.6 * (1 - clamp((lt - (tMir - t9)) / 0.3)) * (lt >= tMir - t9 ? 1 : 0), '#FFFFFF');
    P.grain(); P.border();
  });
  cue(t9, 'swell', { gain: 0.5, dur: 1.2 }); cue(tMir, 'bell', { gain: 0.55 }); cue(tMir + 0.1, 'sparkle', { gain: 0.5 });

  // 5 ── ESCAPED?: green silhouette runs into misty blue-green hills ──────────────────────────────────────────────
  S('c_escape', tEsc0, { cam: [540, 1000], zoom: 0.08, note: 'misty blue-green Ghats hill bands sliding, palmyra palms, green turbaned figure runs into the mist and shrinks, ESCAPED? tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#CFE3DA', '#B5D3CB', '#E9D9AE'], sun: [760, 520, 120], sunCol: '#F6ECD2' });
    const px = (k) => lerp(60, -60, lt / d) * k;
    ctx.save(); ctx.translate(px(0.3), 0); P.hills(820, GHAT[0], 1.3, 130); ctx.restore();
    mist(780, lt, 0.45, '#F2F4EC', 70);
    ctx.save(); ctx.translate(px(0.6), 0); P.hills(980, GHAT[1], 3.1, 110); ctx.restore();
    mist(960, lt + 2, 0.4, '#F2F4EC', 90);
    ctx.save(); ctx.translate(px(1), 0); P.hills(1170, GHAT[2], 5.2, 90); palmyra(140, 1230, 0.9, lt); palmyra(960, 1260, 1.05, lt); ctx.restore();
    ground(1250, '#3E6B45');
    // runner: from foreground right into the hills
    const k = eio(clamp(lt / d)), rx = lerp(820, 420, k), ry = lerp(1420, 1120, k), rs = lerp(0.85, 0.3, k);
    ctx.save(); ctx.globalAlpha = 1 - 0.5 * k; P.person(rx, ry, rs, { ...PULI, pose: 'march', t: lt * 1.7, flip: true }); ctx.restore();
    mist(1150, lt + 4, 0.35 * k + 0.1, '#F2F4EC', 110);
    P.tag('ESCAPED?', 540, 280, lt, tEsc - tEsc0, { bg: GREEN, size: 72, rot: -0.04 });
    P.grain(); P.border();
  });
  cue(tEsc0, 'whoosh', { gain: 0.5 }); cue(tEsc, 'pop', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(tEsc0 + 0.15 + i * 0.28, 'tock', { gain: 0.22 });

  // 6 ── SPLIT POSTER: three bands slide in (doorway / hills / bare tree), gold link spins down between them ──────
  S('c_split', tSplit, { cam: [540, 800], zoom: 0.05, note: 'three-way split poster: bands slide in alternately (white doorway / runner in hills / bare tree on a hill), gold link spins down through the panels' }, (lt, d) => {
    ctx.fillStyle = G.ink; ctx.fillRect(-300, -300, W + 600, H + 600);
    const bands = [[130, 560], [580, 1010], [1030, 1450]];
    bands.forEach(([y0, y1], i) => {
      const k = P.inn(lt, i * 0.18, 0.4), dir = i % 2 ? 1 : -1, ox = (1 - k) * 1200 * dir;
      ctx.save(); ctx.translate(ox, 0); ctx.beginPath(); ctx.rect(70, y0, W - 140, y1 - y0); ctx.clip();
      const cy = (y0 + y1) / 2;
      if (i === 0) {
        ctx.fillStyle = PLUM2; ctx.fillRect(70, y0, W - 140, y1 - y0);
        gopuram(540, y1 + 10, 0.5, TEMPLE, lt, { door: '#FFFFFF' }); glow(540, y1 - 60, 220, 0.6, '255,255,255');
        P.tag('MIRACLE?', 270, y0 + 80, lt, 0.2, { bg: G.gold, fg: G.ink, size: 40 });
      } else if (i === 1) {
        ctx.fillStyle = '#CFE3DA'; ctx.fillRect(70, y0, W - 140, y1 - y0);
        ctx.save(); ctx.translate(-lt * 30, 0); P.hills(cy + 40, GHAT[1], 2, 90); ctx.restore();
        mist(cy + 60, lt, 0.5, '#F2F4EC', 80, 5, 40);
        ctx.fillStyle = GHAT[2]; ctx.fillRect(70, y1 - 70, W - 140, 70);
        P.person(lerp(820, 560, lt / d), y1 - 40, 0.55, { ...PULI, pose: 'march', t: lt * 1.7, flip: true });
        P.tag('ESCAPED?', 800, y0 + 80, lt, 0.35, { bg: GREEN, size: 40, rot: 0.04 });
      } else {
        P.bg(lt, { bands: ['#6E3A48', '#9E5A6A', '#D98563'], sun: null });
        ctx.fillStyle = G.ink; ctx.beginPath(); ctx.ellipse(540, y1 + 160, 620, 300, 0, 0, TAU); ctx.fill();
        hangTree(560, y1 - 120, 0.55, lt, G.ink, 0);
      }
      ctx.restore();
    });
    // gold link spins down through the panels
    const gy = lerp(300, 1240, eio(clamp(lt / d))), gx = 540 + Math.sin(lt * 4) * 280;
    goldLink(gx, gy, 1.5, 0, { spin: lt * 9, glow: 1 });
    P.grain(); P.border();
  });
  cue(tSplit, 'slide', { gain: 0.5 }); cue(tSplit + 0.18, 'slide', { gain: 0.45 }); cue(tSplit + 0.36, 'slide', { gain: 0.45 }); cue(tSplit + 0.4, 'sparkle', { gain: 0.3 });

  // 7 ── HANGED?: bare tree on a hill at dusk, EMPTY noose swaying (no person) ───────────────────────────────────
  S('c_hanged', tHangS, { cam: [600, 900], zoom: 0.08, note: 'dusk hill with a bare tree, an EMPTY noose swaying in the wind (no person), mist drifting, HANGED? tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#6E3A48', '#9E5A6A', '#D98563'], sun: [300, 820, 150], sunCol: '#F2C88A' });
    mist(700, lt, 0.15, '#F6ECD2', 40);
    P.hills(1150, '#3A2A3A', 4, 60);
    const rise = (1 - P.inn(lt, 0, 0.45)) * 200;
    ctx.save(); ctx.translate(0, rise);
    ctx.fillStyle = G.ink; ctx.beginPath(); ctx.ellipse(560, 1520, 760, 360, 0, 0, TAU); ctx.fill();
    hangTree(520, 1210, 1.25, lt, G.ink, 1);
    ctx.restore();
    // wind streaks
    ctx.save(); ctx.strokeStyle = 'rgba(246,236,210,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const x = ((i * 260 + lt * 500) % 1500) - 200, y = 300 + i * 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 140, y + 6); ctx.stroke(); }
    ctx.restore();
    P.tag('HANGED?', 540, 250, lt, tHang - tHangS, { bg: G.crimson, size: 72, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(tHang, 'thud', { gain: 0.6 }); cue(tHang + 0.02, 'pop', { gain: 0.5 }); cue(tHangS, 'whoosh', { gain: 0.35 });

  // 8 ── EXILE? road: he walks away up a long road, turns back on "came" ─────────────────────────────────────────
  const road = (vx, vy, w, col = '#C99C5E') => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(vx - 10, vy); ctx.lineTo(vx + 10, vy); ctx.lineTo(vx + w, H + 300); ctx.lineTo(vx - w, H + 300); ctx.closePath(); ctx.fill(); };
  const paddy = (y0, lt) => { for (let i = 0; i < 14; i++) { const y = y0 + Math.pow(i / 14, 1.6) * 900; ctx.fillStyle = i % 2 ? '#7FA65A' : '#6B9450'; ctx.fillRect(-300, y, W + 600, 900); } };
  S('c_road', t10, { cam: [540, 1000], zoom: 0.07, note: 'dusk, long road through paddy toward the Ghats, palmyras slide past, green figure walks away and turns back on "came"' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 760, 140] });
    P.hills(880, GHAT[1], 1.7, 90); P.hills(940, GHAT[2], 4.4, 50);
    paddy(940, lt); road(540, 940, 380);
    for (let i = 0; i < 4; i++) { const z = ((i + lt * 0.4) % 4) / 4, k = 0.3 + z * 0.9; for (const sd of [-1, 1]) palmyra(540 + sd * (120 + 520 * z * z), 960 + 460 * z * z, k * 0.8, lt, '#2A3A2A'); }
    const tc = tCame - t10, wk = Math.min(lt, tc), turned = lt > tc;
    const kz = 1 - wk * 0.32, fy = 940 + 480 * kz, fs = 0.82 * kz;
    P.person(540, fy - (turned ? Math.abs(Math.sin((lt - tc) * 10)) * 8 * Math.exp(-(lt - tc) * 4) : 0), fs, { ...PULI, pose: turned ? 'stand' : 'march', t: lt, flip: turned });
    P.tag('EXILE?', 540, 280, lt, 0.1, { bg: G.ink, fg: G.sunHot, size: 64, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(t10, 'whoosh', { gain: 0.4 }); cue(tCame, 'tock', { gain: 0.5 }); cue(tCame + 0.05, 'heartbeat', { gain: 0.4 });

  // 9 ── FOUGHT ON: laterite fort under the Ghats, plain green pennant rises again, spearmen march, c.1767 ───────
  S('c_fight', tFight, { cam: [540, 900], zoom: 0.08, note: 'laterite fort with round bastions under the blue-green Ghats, a plain green pennant climbs the pole again, green spearmen march past, c.1767 tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#F4DDA6', '#EEC07A', '#E39A5E'], sun: [820, 520, 150] });
    P.hills(760, GHAT[0], 2.2, 140); P.hills(900, GHAT[1], 5, 90);
    const up = P.inn(lt, 0, 0.45);
    ctx.save(); ctx.translate(0, (1 - up) * 300);
    P.hills(1080, '#7E5A3A', 6.5, 70);
    P.fort(540, 1080, 0.95, G.laterite);
    const pk = eio(clamp((lt - 0.2) / 0.9));
    pennant(543, lerp(1080 - 210 * 0.95, 1080 - 380 * 0.95, pk), 1.4, lt);
    ctx.restore();
    ground(1240, '#6B9450');
    ctx.save(); ctx.translate(lerp(-160, 120, lt / d), 0);
    P.row(-40, 1420, 7, 175, 0.58, { col: GREEN, spear: true, pose: 'march' }, lt);
    ctx.restore();
    P.tag('c.1767', 540, 300, lt, t1767 - tFight, { bg: GREEN, size: 80, rot: -0.04 });
    P.grain(); P.border();
  });
  cue(tFight, 'drum', { gain: 0.55 }); cue(tFight + 0.4, 'drum', { gain: 0.5 }); cue(tFight + 0.3, 'swell', { gain: 0.35, dur: 0.8 }); cue(t1767, 'pop', { gain: 0.6 });

  // 10 ── FAR: the road again, years pass (sun sinks fast), he walks away smaller ─────────────────────────────────
  S('c_far', tFar, { cam: [540, 1100], zoom: 0.05, note: 'the long road again, camera pulls back, sun sinks fast (years passing), green figure walks away smaller' }, (lt, d) => {
    const k = clamp(lt / d);
    P.bg(lt, { bands: [P.mix(DUSK[0], '#6E3A48', k), P.mix(DUSK[1], '#4A2A4E', k), P.mix(DUSK[2], '#2A1830', k)], sun: [540, lerp(760, 960, k), 150], sunCol: P.mix(G.sun, G.orange, k) });
    P.hills(880, P.mix(GHAT[1], '#2A3040', k), 1.7, 90); P.hills(940, P.mix(GHAT[2], '#1E2430', k), 4.4, 50);
    paddy(940, lt); ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = '#1A1626'; ctx.fillRect(-300, 940, W + 600, H); ctx.restore();
    road(540, 940, 380, P.mix('#C99C5E', '#6B4A3E', k));
    const kz = lerp(0.5, 0.18, eio(k));
    P.person(540, 940 + 480 * kz, 0.82 * kz, { ...PULI, pose: 'march', t: lt });
    P.grain(); P.border();
  });
  cue(tFar, 'slide', { gain: 0.4 }); cue(tFar + 0.2, 'swell', { gain: 0.3, dur: 1.2 });

  // 11 ── DOT: huge dusk sky, he becomes a tiny dot on the horizon, EXILE? ─────────────────────────────────────
  S('c_dot', tDot, { cam: [540, 1000], zoom: 0.1, note: 'huge dusk sky over a thin far horizon, the figure shrinks to a tiny dot on exile, mist drifting, EXILE? tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#2A1830', '#4A2A4E', '#9E5A6A', '#D98563'], sun: [540, 1060, 90], sunCol: G.orange, horizon: 1080 });
    P.hills(1060, '#24202E', 3.3, 40);
    ground(1080, '#1E1A26');
    ctx.fillStyle = '#4A3A3E'; ctx.beginPath(); ctx.moveTo(536, 1080); ctx.lineTo(544, 1080); ctx.lineTo(760, 1460); ctx.lineTo(320, 1460); ctx.closePath(); ctx.fill();
    const k = eio(clamp(lt / (tExile - tDot + 0.2))), s = lerp(0.14, 0.0, k);
    if (s > 0.012) P.person(540, lerp(1140, 1084, k), s, { ...PULI, pose: 'march', t: lt });
    const dk = clamp((k - 0.8) / 0.2); if (dk > 0) { ctx.fillStyle = G.gold; ctx.beginPath(); ctx.arc(540, 1076, 6 + 2 * Math.sin(lt * 8), 0, TAU); ctx.fill(); glow(540, 1076, 40, 0.5 * dk, '255,209,92'); }
    mist(1040, lt, 0.18, '#F6ECD2', 60, 6, 40);
    P.tag('EXILE?', 540, 420, lt, tExile - tDot, { bg: G.ink, fg: G.sunHot, size: 76, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tExile, 'bell', { gain: 0.45 }); cue(tExile + 0.05, 'pop', { gain: 0.45 });

  // 12 ── NO VERIFIED RECORD: blank sheets fall onto a dark table and slide off ──────────────────────────────────
  const SH = [[380, 700, -0.12, -1], [700, 640, 0.1, 1], [520, 980, 0.05, -1], [300, 1150, -0.18, -1], [780, 1100, 0.16, 1], [540, 820, -0.04, 1]];
  S('c_sheets', t11, { cam: [540, 900], zoom: 0.07, note: 'dark wooden table under lamp light, blank ruled cream sheets fall in and slide off the edges, NO VERIFIED RECORD tag' }, (lt, d) => {
    table(lt);
    SH.forEach(([x, y, r, dir], i) => {
      const t0 = i * 0.11, fall = eo(clamp((lt - t0) / 0.3)); if (lt < t0) return;
      const slide = eio(clamp((lt - 0.75 - i * 0.08) / 0.5));
      const sc = lerp(1.5, 1, fall);
      ctx.save(); ctx.globalAlpha = clamp(fall * 3);
      sheet(x + slide * 900 * dir, y + slide * 120, 360 * sc, 470 * sc, r + (1 - fall) * 0.4 * dir + slide * 0.5 * dir, i % 2 ? G.cream : G.paper);
      ctx.restore();
    });
    P.tag('NO VERIFIED RECORD', 540, 300, lt, tVer - t11, { bg: G.ink, fg: G.cream, size: 54, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(t11, 'slide', { gain: 0.4 }); for (let i = 0; i < 6; i++) cue(t11 + i * 0.11 + 0.25, 'plop', { gain: 0.25 }); cue(tVer, 'tock', { gain: 0.5 }); cue(t11 + 0.8, 'zip', { gain: 0.35 });

  // 13 ── EMPTY OUTLINE: one sheet with a dashed outline where he should be; broken chain beside it ──────────────
  S('c_outline', tOutl, { cam: [540, 820], zoom: 0.08, note: 'one big cream sheet on the table with an empty dashed outline of the turbaned figure (no one inside), broken chain beside it, other sheets slide away' }, (lt, d) => {
    table(lt);
    for (let i = 0; i < 2; i++) { const s = eio(clamp(lt / 0.8)); sheet(i ? 760 + s * 600 : 320 - s * 600, i ? 560 : 1200, 320, 420, i ? 0.2 : -0.15, G.paper); }
    const k = P.inn(lt, 0, 0.4);
    ctx.save(); ctx.translate(0, (1 - k) * 500);
    sheet(540, 840, 620, 860, swing(lt, 0.02, 1.4), G.cream);
    outline(540, 1150, 1.6, lt, clamp(lt / 0.5));
    ctx.restore();
    chain(170, 1400, 430, 1300, 0.85, { sag: 30 }); goldLink(520, 1330, 0.85, 0.3, { open: 0.7, spin: 0.3 + Math.sin(lt * 2) * 0.2 }); chain(600, 1310, 900, 1420, 0.85, { sag: -20 });
    P.tag('NO VERIFIED RECORD', 540, 250, lt, 0, { bg: G.ink, fg: G.cream, size: 54, rot: 0.02 });
    P.grain(); P.border();
  });
  cue(tOutl, 'whoosh', { gain: 0.35 }); cue(tOutl + 0.3, 'chisel', { gain: 0.3 });

  // 14 ── series continuity map (3 / 38, next stop Thoothukudi) ──────────────────────────────────────────────────
  add({ id: 'c_map38', at: tMap, nocap: true, zoom: 0.02, note: 'continuity map, Tenkasi paints next to Kanyakumari + Tirunelveli, 3 / 38, next stop Thoothukudi', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 3, lt, d }) });
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 1.4, 'sparkle', { gain: 0.45 }); cue(tMap + 2.0, 'bell', { gain: 0.6 });
  cue(Wd('next', 12), 'tock', { gain: 0.4 });

  // 15 ── MIRACLE? ESCAPE? HANGMAN?: three coloured bands slam in on each word ──────────────────────────────────
  const Q = [['MIRACLE?', G.gold, G.ink, 400, tM], ['ESCAPE?', GREEN, G.cream, 740, tE], ['HANGMAN?', G.crimson, G.cream, 1080, tH]];
  S('c_three', t13, { cam: [540, 760], zoom: 0.06, note: 'dark plum poster, three colour bands (gold / green / crimson) slam in one per word with bursts: MIRACLE? ESCAPE? HANGMAN?' }, (lt, d) => {
    P.bg(lt, { bands: ['#1E1222', PLUM, PLUM2], sun: null });
    // diagonal drifting stripes
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = G.cream; for (let i = -4; i < 12; i++) { const x = i * 160 + (lt * 80) % 160; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x - 450, H); ctx.lineTo(x - 500, H); ctx.closePath(); ctx.fill(); } ctx.restore();
    let sx = 0, sy = 0; for (const q of Q) { const [a, b] = P.shk(lt, q[4] - t13, 18, 0.35); sx += a; sy += b; }
    ctx.save(); ctx.translate(sx, sy);
    Q.forEach(([txt, bc, fc, y, tw], i) => {
      const l = tw - t13; if (lt < l) return;
      P.burst(540, y, lt, l, { col: i === 1 ? G.gold : G.orange, r: 340, n: 14 });
      const k = clamp((lt - l) / 0.2), sc = 1 + 1.3 * (1 - eo(k));
      ctx.save(); ctx.translate(540, y); ctx.rotate((i - 1) * 0.04 + swing(lt + i, 0.012, 3)); ctx.scale(sc, sc);
      ctx.fillStyle = G.ink; ctx.fillRect(-470 + 12, -110 + 14, 940, 220);
      ctx.fillStyle = bc; ctx.fillRect(-470, -110, 940, 220);
      ctx.restore();
      P.title(txt, 540, y + 4, 140, fc, { sc, rot: (i - 1) * 0.04 + swing(lt + i, 0.012, 3), shadow: fc === G.ink ? null : G.ink });
    });
    ctx.restore();
    // icons drift in the gaps: doorway glow, runner, empty noose (small)
    P.grain(); P.border();
  });
  for (const q of Q) { cue(q[4], 'slam', { gain: 0.7 }); cue(q[4] + 0.02, 'drum', { gain: 0.4 }); }

  // 16 ── TELL ME BELOW: bands shrink up, a gold painted arrow points down to the captions ──────────────────────
  S('c_below', tTell, { cam: [540, 700], zoom: 0.06, note: 'three answer bands stacked small at the top, spinning gold link, gold painted arrow draws down to the captions on "below" and bobs' }, (lt, d) => {
    P.bg(lt, { bands: ['#1E1222', PLUM, PLUM2], sun: null });
    Q.forEach(([txt, bc, fc], i) => {
      const k = P.inn(lt, i * 0.06, 0.35), y = 260 + i * 170, x = 540 + (1 - k) * 1100 * (i % 2 ? 1 : -1);
      ctx.save(); ctx.translate(x, y); ctx.rotate((i - 1) * 0.03); ctx.fillStyle = G.ink; ctx.fillRect(-330 + 10, -70 + 10, 660, 140); ctx.fillStyle = bc; ctx.fillRect(-330, -70, 660, 140); ctx.restore();
      P.title(txt, x, y + 3, 86, fc, { rot: (i - 1) * 0.03, shadow: fc === G.ink ? null : G.ink });
    });
    goldLink(540, 860 + Math.sin(lt * 3) * 20, 1.6, 0, { spin: lt * 6, glow: 1 });
    const tb = tBelow - tTell - 0.1, p = clamp((lt - tb) / 0.3), bob = lt > tb + 0.3 ? Math.sin((lt - tb) * 9) * 18 : 0;
    P.arrow(540, 1000, 540, 1400 + bob, p, G.sunHot, 26);
    P.grain(); P.border();
  });
  cue(tTell, 'slide', { gain: 0.4 }); cue(tBelow - 0.1, 'zip', { gain: 0.55 }); cue(tBelow + 0.2, 'pop', { gain: 0.4 });

  // 17 ── WHIP: the two broken halves whip in across the frame and join, the gold link closes ────────────────────
  S('c_whip', tWatch, { cam: [540, 880], zoom: 0.08, note: 'dark plum frame with speed streaks, the two chain halves whip in from both sides on waves and join, the gold link snaps shut' }, (lt, d) => {
    P.bg(lt, { bands: [PLUM, PLUM2, PLUM], sun: null });
    ctx.save(); ctx.strokeStyle = 'rgba(246,236,210,0.12)'; ctx.lineWidth = 6;
    for (let i = 0; i < 14; i++) { const y = 200 + i * 90, x = ((i * 330 + lt * 2400) % 1800) - 400; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 260, y); ctx.stroke(); }
    ctx.restore();
    const k = eo(clamp(lt / 0.75)), y = 880, amp = (1 - k) * 260;
    glow(540, y, 700, 0.5, '233,178,60'); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = G.cream; ctx.fillRect(-300, y - 150, W + 600, 300); ctx.restore();
    const wav = (dir) => (u) => Math.sin(u * 9 - lt * 22 * dir) * amp * u;
    chain(-120, y + 60, lerp(-300, 495, k), y, 1.5, { sag: 30 * k, wav: (u) => wav(1)(u) });
    chain(W + 120, y + 60, lerp(W + 300, 585, k), y, 1.5, { sag: 30 * k, wav: (u) => wav(-1)(u) });
    const join = clamp((lt - 0.75) / 0.2);
    goldLink(540, y + (1 - k) * -200, 1.5, 0, { open: 1 - join, spin: (1 - k) * lt * 18, glow: 1 });
    P.burst(540, y, lt, 0.78, { col: G.gold, r: 200, n: 10 });
    P.grain(); P.border();
  });
  cue(tWatch, 'whoosh', { gain: 0.6 }); cue(tWatch + 0.3, 'zip', { gain: 0.4 }); cue(tWatch + 0.78, 'tock', { gain: 0.6 }); cue(tWatch + 0.8, 'chisel', { gain: 0.4 });

  // 18 ── SNAP (rewatch loop): wrists in chains like frame 0, the gold link SNAPS on "chains" ───────────────────
  S('c_snap', tSnapS, { cam: [540, 880], zoom: 0.1, note: 'close-up of two faceless green wrists in dark chains on dark plum (frame-0 match); strain, then the GOLD LINK bursts open on "chains": cream flash, star burst, links fly apart' }, (lt, d) => {
    const ls = tSnap - tSnapS, after = lt - ls, snapped = after >= 0;
    const [sx, sy] = P.shk(lt, ls, 26, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: [PLUM, PLUM2, PLUM3], sun: null });
    glow(540, 880, 520, 0.25 + (snapped ? 0.35 * (1 - clamp(after / 0.8)) : 0.1 * Math.sin(lt * 10)), '255,209,92');
    // wrists strain apart, then fly free
    const strain = snapped ? 0 : Math.sin(lt * 40) * 4 * clamp(lt / ls);
    const spread = snapped ? eo(clamp(after / 0.5)) * 170 : clamp(lt / ls) * 30;
    const wl = [340 - spread + strain, 900 + (snapped ? -40 * eo(clamp(after / 0.5)) : 0)], wr = [740 + spread - strain, 900 + (snapped ? -40 * eo(clamp(after / 0.5)) : 0)];
    const al = forearm(-120, 1440, wl[0] - 40, wl[1] + 40), ar = forearm(W + 120, 1440, wr[0] + 40, wr[1] + 40);
    cuff(wl[0] - 40, wl[1] + 40, 1.25, al + Math.PI / 2); cuff(wr[0] + 40, wr[1] + 40, 1.25, ar + Math.PI / 2);
    if (!snapped) {
      chain(wl[0] - 10, wl[1] + 20, wr[0] + 10, wr[1] + 20, 1.5, { sag: 70 - 40 * clamp(lt / ls), gold: true, goldOpts: { glow: 0.6 + 0.4 * Math.sin(lt * 12) } });
    } else {
      const rec = eo(clamp(after / 0.4));
      const wv = (dir) => (u) => Math.sin(u * 7 + after * 18 * dir) * 60 * u * Math.exp(-after * 2.5);
      chain(wl[0] - 10, wl[1] + 20, lerp(500, 380, rec), wl[1] + lerp(80, 220, rec), 1.5, { sag: 20, wav: wv(1) });
      chain(wr[0] + 10, wr[1] + 20, lerp(580, 700, rec), wr[1] + lerp(80, 220, rec), 1.5, { sag: -20, wav: wv(-1) });
      // loose links fly out
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.45, v = 700 + rnd(i + 21) * 400;
        link(540 + Math.cos(a) * v * after, 920 + Math.sin(a) * v * after + 900 * after * after, after * (6 + i), 1.4, i % 2 === 0);
      }
      // gold link bursts open and spins up
      goldLink(540 + Math.sin(after * 3) * 40, 900 - 520 * eo(clamp(after / 0.8)) + 120 * clamp(after - 0.8), 1.8, after * 4, { open: eo(clamp(after / 0.15)), spin: after * 14, glow: 1 });
    }
    P.burst(540, 900, lt, ls, { col: G.orange, r: 420, n: 16 });
    P.burst(540, 900, lt, ls + 0.06, { col: G.gold, r: 260, n: 12 });
    ctx.restore();
    P.flash(snapped ? 0.85 * (1 - clamp(after / 0.25)) : 0);
    P.grain(); P.border();
  });
  cue(tSnapS, 'chisel', { gain: 0.4 }); cue(tSnapS + 0.05, 'heartbeat', { gain: 0.5 }); cue(tSnap, 'slam', { gain: 0.9 }); cue(tSnap + 0.03, 'sparkle', { gain: 0.5 });
}
