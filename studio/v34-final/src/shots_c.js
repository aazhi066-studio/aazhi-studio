// v34 part C: lines 8-12 (Coimbatore jail -> oil press yoke -> company wound up / sold off -> RIOT? vs UPRISING? -> EVERY MARCH
// -> continuity map 2 / 38 -> WORTH IT? -> the ember flies back up and re-ignites the town (rewatch loop)).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T, L, Wd } from './core/timing.js';
const { G } = P;

// n-th occurrence of a word in a line (Wd only finds the first)
function Wn(word, line, n = 1) {
  const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const hits = T.words.filter((w) => w.line === line && norm(w.w).startsWith(norm(word)));
  if (!hits[n - 1]) throw new Error(`word "${word}" #${n} not found in line ${line}`);
  return hits[n - 1].s;
}

// colour code
const VOC = { col: G.gold, hat: 'turban', sash: G.cream };
const SMOKY = ['#3A2A33', '#6B3A2E', '#B4532F'];
const STONE = '#8E8780', STONE_DK = '#5E5752', WOOD = '#6B4A2E', WOOD_DK = '#4A321F';

// ---------- local shapes ----------
// THE TRAVELLING EMBER (episode motif)
function ember(x, y, lt, s = 1, a = 1) {
  const p = 1 + 0.18 * Math.sin(lt * 7.3);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.globalAlpha *= 0.3; ctx.fillStyle = G.orange; ctx.beginPath(); ctx.arc(x, y, 44 * s * p, 0, TAU); ctx.fill();
  ctx.globalAlpha /= 0.3; ctx.globalAlpha *= 0.7; ctx.beginPath(); ctx.arc(x, y, 24 * s * p, 0, TAU); ctx.fill();
  ctx.globalAlpha /= 0.7; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(x, y, 13 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x - 3 * s, y - 3 * s, 5 * s, 0, TAU); ctx.fill();
  ctx.restore();
}
// one flat flame tongue
function tongue(x, y, w, h, sway) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.62, y - h * 0.55, x + sway, y - h);
  ctx.quadraticCurveTo(x + w * 0.62, y - h * 0.55, x + w / 2, y); ctx.closePath(); ctx.fill();
}
// gouache fire: crimson / orange / sunHot tongues (k scales height)
function fire(x, y, s, lt, seed = 0, k = 1) {
  if (k <= 0) return;
  for (const [col, ws, hs] of [[G.crimson, 1, 1], [G.orange, 0.74, 0.76], [G.sunHot, 0.46, 0.5]]) {
    ctx.fillStyle = col;
    for (let i = -2; i <= 2; i++) {
      const h = (230 - Math.abs(i) * 55) * s * hs * k * (0.82 + 0.22 * Math.sin(lt * 11 + i * 1.7 + seed));
      tongue(x + i * 42 * s * ws, y, 78 * s * ws, h, Math.sin(lt * 7 + i + seed) * 24 * s);
    }
  }
}
// ink smoke column rising
function smoke(x, y, lt, s = 1, a = 0.55, col = '#2A2228') {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < 9; i++) {
    const k = (lt * 0.32 + i / 9) % 1, yy = y - k * 720 * s, r = (34 + k * 120) * s, xx = x + Math.sin(k * 5 + i) * 30 * s + k * 90 * s;
    ctx.globalAlpha = a * (1 - k) * Math.min(1, k * 6); ctx.beginPath(); ctx.arc(xx, yy, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// flat poster building with tiled roof + arches (gy = ground line)
function bldg(x, gy, w, h, col, o = {}) {
  const dk = o.dk || 0, c = (v) => P.mix(v, '#1A1420', dk);
  ctx.fillStyle = c(col); ctx.fillRect(x, gy - h, w, h);
  const rh = o.rh ?? 60, rc = c(o.roof || G.lateriteDk);
  ctx.fillStyle = rc; ctx.beginPath(); ctx.moveTo(x - 20, gy - h); ctx.lineTo(x + w + 20, gy - h); ctx.lineTo(x + w - 24, gy - h - rh); ctx.lineTo(x + 24, gy - h - rh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(rc, G.ink, 0.35); for (let yy = gy - h - rh + 14; yy < gy - h; yy += 16) ctx.fillRect(x + 10, yy, w - 20, 4);
  const n = o.arches ?? 3, aw = (w / n) * 0.5, ah = h * 0.34;
  for (let i = 0; i < n; i++) {
    const ax = x + (i + 0.5) * (w / n);
    for (const [yb, lit] of [[gy, false], [gy - h * 0.52, true]]) {
      if (yb - ah < gy - h + 10) continue;
      ctx.fillStyle = lit && o.glow ? P.mix(G.orange, G.sunHot, 0.5 + 0.5 * Math.sin((o.lt || 0) * 5 + i + x)) : c(G.ink);
      ctx.fillRect(ax - aw / 2, yb - ah + aw / 2, aw, ah - aw / 2); ctx.beginPath(); ctx.arc(ax, yb - ah + aw / 2, aw / 2, Math.PI, 0); ctx.fill();
    }
  }
}
// town skyline (same specs every time so the loop matches)
const TOWN = [[-60, 250, 300, G.laterite, 2, 60], [170, 210, 430, G.cream, 3, 70], [360, 270, 270, G.sandDk, 3, 50], [610, 190, 390, G.laterite, 2, 64], [780, 330, 310, G.cream, 3, 60], [1080, 120, 260, G.sandDk, 1, 40]];
function town(gy, lt, dk = 0, glow = false) { for (const [x, w, h, col, n, rh] of TOWN) bldg(x, gy, w, h, col, { arches: n, rh, dk, glow, lt }); }
const ground = (y, col) => { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y); };
// steamship (Swadeshi by default: cream hull, gold funnel, gold pennant). y = waterline
function steamer(x, y, s, lt, o = {}) {
  const sm = o.smoke ?? 1, bob = Math.sin(lt * 1.7) * 7;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(lt * 1.2) * 0.015); ctx.scale(s, s);
  if (sm > 0) { // smoke from the funnel, drifting back
    ctx.fillStyle = '#3A3540';
    for (let i = 0; i < 8; i++) { const k = (lt * 0.45 + i / 8) % 1; ctx.globalAlpha = sm * 0.75 * (1 - k) * Math.min(1, k * 8); ctx.beginPath(); ctx.arc(30 - k * 420, -300 - k * 170, 26 + k * 70, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = G.ink; ctx.fillRect(196, -340, 8, 280); // mast
  if (o.pennant !== false) { ctx.fillStyle = G.gold; ctx.beginPath(); ctx.moveTo(204, -338); ctx.lineTo(270 + Math.sin(lt * 6) * 8, -322); ctx.lineTo(204, -306); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = o.funnel || G.gold; ctx.fillRect(-12, -290, 76, 170); ctx.fillStyle = G.ink; ctx.fillRect(-12, -290, 76, 22);
  ctx.fillStyle = P.mix(o.hull || G.cream, G.ink, 0.12); ctx.fillRect(-190, -150, 300, 76);
  ctx.fillStyle = G.ink; for (let i = 0; i < 5; i++) ctx.fillRect(-170 + i * 58, -130, 24, 24);
  ctx.fillStyle = o.hull || G.cream; ctx.beginPath(); ctx.moveTo(-320, -80); ctx.lineTo(330, -90); ctx.lineTo(270, 22); ctx.lineTo(-270, 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.boot || G.lateriteDk; ctx.beginPath(); ctx.moveTo(-292, -10); ctx.lineTo(300, -14); ctx.lineTo(270, 22); ctx.lineTo(-270, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// bullock silhouette (side view, facing left), dashed empty outline
function bullock(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.beginPath();
  ctx.moveTo(-170, -150); ctx.lineTo(-210, -175); ctx.lineTo(-245, -120); ctx.lineTo(-225, -95); ctx.lineTo(-180, -110); // head
  ctx.lineTo(-150, -90); ctx.lineTo(-140, 0); ctx.lineTo(-110, 0); ctx.lineTo(-105, -70); // front leg
  ctx.lineTo(110, -70); ctx.lineTo(115, 0); ctx.lineTo(145, 0); ctx.lineTo(150, -90); // back leg
  ctx.quadraticCurveTo(190, -130, 175, -190); ctx.lineTo(200, -120); // tail
  ctx.lineTo(180, -200); ctx.quadraticCurveTo(0, -215, -100, -205); // back
  ctx.quadraticCurveTo(-120, -275, -150, -215); // hump
  ctx.closePath();
  ctx.fillStyle = 'rgba(246,236,210,0.16)'; ctx.fill();
  ctx.setLineDash([22, 14]); ctx.strokeStyle = G.cream; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(-205, -170); ctx.quadraticCurveTo(-200, -215, -170, -228); ctx.moveTo(-188, -162); ctx.quadraticCurveTo(-160, -200, -130, -205); ctx.stroke(); // horns
  ctx.restore();
}
// faceless figure seen from above (turban on top)
function figTop(x, y, rot, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const sw = Math.sin(lt * 6) * 10;
  ctx.strokeStyle = G.gold; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(-30 + sw, -80); ctx.moveTo(40, -10); ctx.lineTo(30 - sw, -80); ctx.stroke();
  ctx.fillStyle = G.gold; ctx.beginPath(); ctx.ellipse(0, 0, 60, 30, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = G.cream; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-40, -14); ctx.lineTo(36, 16); ctx.stroke();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(0, -4, 27, 0, TAU); ctx.fill();
  ctx.fillStyle = P.mix(G.cream, G.sandDk, 0.5); ctx.beginPath(); ctx.arc(0, -4, 12, 0, TAU); ctx.fill();
  ctx.restore();
}
// jail wall with block lines + coping (gy = ground)
function jailWall(x0, x1, gy, h, col = '#6E6870') {
  ctx.fillStyle = col; ctx.fillRect(x0, gy - h, x1 - x0, h);
  ctx.fillStyle = P.mix(col, G.ink, 0.25);
  for (let r = 0, yy = gy - h + 60; yy < gy; yy += 60, r++) { ctx.fillRect(x0, yy, x1 - x0, 4); for (let x = x0 + (r % 2) * 60; x < x1; x += 120) ctx.fillRect(x, yy, 4, 60); }
  ctx.fillStyle = G.ink; ctx.fillRect(x0 - 10, gy - h - 26, x1 - x0 + 20, 30);
}
function watchtower(x, gy, s = 1, col = '#5A5560') {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-52, -760); ctx.lineTo(52, -760); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-100, -860, 200, 110); ctx.fillStyle = G.ink; ctx.fillRect(-110, -760, 220, 16);
  ctx.beginPath(); ctx.moveTo(-130, -860); ctx.lineTo(0, -950); ctx.lineTo(130, -860); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2A2228'; ctx.fillRect(-70, -840, 50, 60); ctx.fillRect(20, -840, 50, 60);
  ctx.restore();
}
// paper sheet with blank lines (no real writing)
function sheet(x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(10,10,20,0.35)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);
  ctx.fillStyle = G.cream; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#C9BFA6'; for (let yy = -h / 2 + 70; yy < h / 2 - 40; yy += 44) ctx.fillRect(-w / 2 + 50, yy, w - 100 - ((yy * 7) % 90 + 90) % 90, 8);
  ctx.restore();
}
// rubber-stamp imprint
function stampMark(text, x, y, sc, rot, col, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-210, -80, 420, 160, 18); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-190, -62, 380, 124, 12); ctx.stroke();
  P.title(text, 0, 4, 104, col, { shadow: null, track: 8 });
  ctx.restore();
}
const swing = (lt, a = 0.04, f = 2) => Math.sin(lt * f) * a;

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t8 = L(8), tYoke = Wd('yoked', 8) - 0.15, tLike = Wd('like', 8) - 0.1, tBull = Wd('bullock', 8);
  const t9 = L(9), tWound = Wd('wound', 9), tSold = Wd('sold', 9) - 0.1;
  const t10 = L(10), tBrit = Wd('british', 10) - 0.1, tRiot2 = Wn('riot', 10, 2), tTir = Wd('tirunelveli', 10) - 0.1;
  const tEvery = Wd('every', 10) - 0.2, tMarch = Wd('march', 10), tUp2 = Wn('uprising', 10, 2);
  const t11 = L(11) - 0.05, t12 = L(12) - 0.05, tBelow = Wd('below', 12), tWatch = Wd('watch', 12), tWhole = Wd('whole', 12) - 0.15;

  // 1 ── COIMBATORE JAIL: high grey wall + watchtower, smoky sky, gold figure led to the gate ─────────
  S('c_jail', t8, { cam: [540, 1000], zoom: 0.08, note: 'smoky sky, high grey jail wall + watchtower rise, navy guards lead the small gold figure in, gate shuts' }, (lt, d) => {
    P.bg(lt, { bands: SMOKY, sun: [250, 420, 110], sunCol: '#D98A55' });
    // drifting haze bands
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#2A2228';
    for (let i = 0; i < 3; i++) ctx.fillRect(((lt * (40 + i * 25) + i * 300) % 1600) - 500, 300 + i * 170, 900, 60);
    ctx.restore();
    const rise = P.inn(lt, 0, 0.55);
    ctx.save(); ctx.translate(0, (1 - rise) * 260);
    watchtower(840, 1250, 1, '#57525C');
    jailWall(-100, 1180, 1250, 520);
    // gate
    ctx.fillStyle = G.ink; ctx.fillRect(400, 1000, 220, 250); ctx.beginPath(); ctx.arc(510, 1000, 110, Math.PI, 0); ctx.fill();
    ctx.restore();
    ground(1250, '#3B3236');
    ctx.fillStyle = '#4A3F44'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 3) * W, 1290 + rnd(i + 8) * 260, 70, 6);
    // guard on the tower
    ctx.save(); ctx.translate(0, (1 - rise) * 260); P.person(840, 410, 0.36, { col: G.navy, hat: 'cap', gun: true, t: lt }); ctx.restore();
    // gold figure walked in between two navy police, toward the gate
    const tg = clamp((lt - 0.2) / (d - 0.5));
    const fx = lerp(980, 560, eio(tg)), fa = 1 - clamp((lt - d + 0.45) / 0.35);
    ctx.save(); ctx.globalAlpha = fa;
    P.person(fx + 150, 1330, 0.62, { col: G.navy, hat: 'cap', pose: 'march', t: lt, flip: true, gun: true });
    P.person(fx, 1340, 0.66, { ...VOC, pose: 'march', t: lt * 0.7, flip: true });
    P.person(fx - 150, 1330, 0.62, { col: G.navy, hat: 'cap', pose: 'march', t: lt + 0.2, flip: true });
    ctx.restore();
    P.tag('ACCOUNTS SAY', 300, 230, lt, 0.1, { bg: G.ink, size: 40, rot: -0.05 });
    P.tag('COIMBATORE JAIL', 540, 600, lt, Wd('coimbatore', 8) - t8, { bg: G.navy, size: 60, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t8, 'whoosh', { gain: 0.45 }); cue(t8 + 0.1, 'pop', { gain: 0.45 }); cue(Wd('coimbatore', 8), 'tock', { gain: 0.5 });
  cue(t8 + 0.2, 'rumble', { gain: 0.3, dur: 1.5 });

  // 2 ── OIL PRESS from above: the gold figure walks the beam in a slow circle ─────────────────────────
  S('c_press', tYoke, { cam: [540, 820], zoom: 0.1, note: 'top-down chekku: stone mortar, pestle, long beam; the gold figure pushes the beam round a worn circle, bar shadows' }, (lt, d) => {
    P.bg(lt, { bands: ['#5A4636', '#5E4A38', '#614C3A'], sun: null });
    const cx = 540, cy = 820;
    // worn circular track
    ctx.fillStyle = '#7A604A'; ctx.beginPath(); ctx.arc(cx, cy, 400, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5A4636'; ctx.beginPath(); ctx.arc(cx, cy, 280, 0, TAU); ctx.fill();
    // footprints along the track
    ctx.fillStyle = '#5E4A38'; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * (330 + (i % 2) * 24), cy + Math.sin(a) * (330 + (i % 2) * 24), 14, 8, a, 0, TAU); ctx.fill(); }
    const a = Math.PI - 0.35 + lt * 0.62; // slow walk
    // beam
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = 'rgba(10,8,14,0.35)'; ctx.fillRect(10, -8, 350, 60);
    ctx.fillStyle = WOOD; ctx.fillRect(0, -30, 350, 60); ctx.fillStyle = WOOD_DK; ctx.fillRect(0, 16, 350, 14);
    ctx.restore();
    // mortar + pestle top
    ctx.fillStyle = 'rgba(10,8,14,0.4)'; ctx.beginPath(); ctx.arc(cx + 16, cy + 18, 150, 0, TAU); ctx.fill();
    ctx.fillStyle = STONE; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, TAU); ctx.fill();
    ctx.fillStyle = STONE_DK; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3A2E1E'; ctx.beginPath(); ctx.arc(cx, cy, 74, 0, TAU); ctx.fill();
    const px = cx + Math.cos(a) * 30, py = cy + Math.sin(a) * 30;
    ctx.fillStyle = WOOD_DK; ctx.beginPath(); ctx.arc(px, py, 46, 0, TAU); ctx.fill(); ctx.fillStyle = WOOD; ctx.beginPath(); ctx.arc(px, py, 34, 0, TAU); ctx.fill();
    // the tiny dim ember: a spark in the oil
    ember(cx - Math.cos(a) * 40, cy - Math.sin(a) * 40, lt, 0.32, 0.55 + 0.2 * Math.sin(lt * 3));
    // gold figure at the beam end, pushing (trailing the beam)
    const fa = a - 0.1, fx = cx + Math.cos(fa) * 340, fy = cy + Math.sin(fa) * 340;
    ctx.fillStyle = 'rgba(10,8,14,0.35)'; ctx.beginPath(); ctx.ellipse(fx + 14, fy + 16, 64, 34, fa + Math.PI / 2, 0, TAU); ctx.fill();
    figTop(fx, fy, fa, 1.7, lt);
    // jail-bar shadows across the floor
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#140E12';
    for (let i = -6; i < 12; i++) { const x0 = i * 150 + (lt * 8) % 150; ctx.beginPath(); ctx.moveTo(x0, -100); ctx.lineTo(x0 + 40, -100); ctx.lineTo(x0 + 440, 1800); ctx.lineTo(x0 + 400, 1800); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    P.tag('OIL PRESS', 540, 1390, lt, Wd('oil', 8) - tYoke, { bg: G.laterite, size: 64, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tYoke, 'zip', { gain: 0.4 }); cue(tYoke + 0.3, 'chisel', { gain: 0.45 }); cue(tYoke + 0.9, 'tock', { gain: 0.35 }); cue(Wd('oil', 8), 'pop', { gain: 0.5 });

  // 3 ── side view: yoked to the beam where a bullock should be; the bullock outline fades out ─────────
  S('c_yoke', tLike, { cam: [620, 1050], zoom: 0.09, note: 'side view: gold figure leans into the beam, an empty dashed bullock outline around him fades out on "bullock"' }, (lt, d) => {
    P.bg(lt, { bands: SMOKY, sun: null });
    jailWall(-100, 1180, 1180, 560, '#5E5860');
    ground(1180, '#4A3B34');
    ctx.fillStyle = '#5A4A40'; ctx.beginPath(); ctx.ellipse(400, 1260, 560, 70, 0, 0, TAU); ctx.fill();
    // the figure walks right -> left in front of the mortar
    const a = 0.32 + lt * 0.42, R = 470, cx = 340;
    const fx = cx + Math.cos(a) * R, fy = 1290 + Math.sin(a) * 50, s = 0.95 + Math.sin(a) * 0.08;
    // mortar (side)
    ctx.fillStyle = STONE_DK; ctx.beginPath(); ctx.ellipse(cx, 1250, 200, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(cx - 190, 1250); ctx.lineTo(cx - 160, 990); ctx.lineTo(cx + 160, 990); ctx.lineTo(cx + 190, 1250); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.mix(STONE, G.cream, 0.2); ctx.beginPath(); ctx.ellipse(cx, 990, 160, 30, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3A2E1E'; ctx.beginPath(); ctx.ellipse(cx, 992, 110, 18, 0, 0, TAU); ctx.fill();
    // pestle: tall wooden pole tilting as it turns
    const tip = cx + Math.cos(a) * 110;
    ctx.strokeStyle = WOOD; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, 1000); ctx.lineTo(tip, 560); ctx.stroke();
    ctx.strokeStyle = WOOD_DK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx + 10, 1000); ctx.lineTo(tip + 10, 560); ctx.stroke();
    // empty bullock outline where the animal should be, fading out on "bullock"
    const ba = 1 - clamp((lt - (tBull - tLike)) / 0.55);
    bullock(fx - 40, fy + 4, 1.25, ba * (0.6 + 0.4 * P.inn(lt, 0, 0.3)));
    // beam from the pestle base to the figure's chest
    const chestY = fy - 200 * s;
    ctx.strokeStyle = WOOD; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(cx + 60, 1060); ctx.lineTo(fx + 30, chestY); ctx.stroke();
    // gold figure leaning into the beam
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(-0.26);
    P.person(0, 0, s, { ...VOC, pose: 'march', t: lt * 0.55, flip: true });
    ctx.restore();
    // yoke rope over the shoulders
    ctx.strokeStyle = G.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx + 30, chestY); ctx.quadraticCurveTo(fx - 30, chestY - 30, fx - 70, chestY - 50); ctx.stroke();
    // dust behind the feet
    ctx.save(); ctx.fillStyle = '#7A604A'; for (let i = 0; i < 4; i++) { const k = (lt * 1.2 + i / 4) % 1; ctx.globalAlpha = 0.5 * (1 - k); ctx.beginPath(); ctx.arc(fx + 60 + k * 120, fy - 10 - k * 40, 16 + k * 26, 0, TAU); ctx.fill(); } ctx.restore();
    ember(cx + 30, 990, lt, 0.28, 0.5); // still only a tiny dim spark
    P.tag('ACCOUNTS SAY', 300, 240, lt, 0.05, { bg: G.ink, size: 40, rot: -0.05 });
    P.tag('OIL PRESS', 720, 400, lt, 0.2, { bg: G.laterite, size: 54, rot: 0.04 });
    P.grain(); P.border();
  });
  cue(tLike, 'whoosh', { gain: 0.35 }); cue(tLike + 0.2, 'chisel', { gain: 0.45 }); cue(tLike + 0.9, 'chisel', { gain: 0.4 }); cue(tBull + 0.1, 'heartbeat', { gain: 0.5 });

  // 4 ── the Swadeshi steamship at the quay: WOUND UP, smoke stops ─────────────────────────────────────
  S('c_quay', t9, { cam: [600, 1050], zoom: 0.07, note: 'Swadeshi steamship at the laterite quay, gold funnel smoking; WOUND UP: smoke stops, sky dims' }, (lt, d) => {
    const kw = clamp((lt - (tWound - t9)) / 0.6);
    P.bg(lt, { bands: [P.mix(G.sky1, '#6B5A60', kw * 0.6), P.mix(G.sky2, '#5A4A55', kw * 0.6), P.mix(G.sky3, '#4A3A45', kw * 0.6)], sun: [800, 860 + kw * 90, 170] });
    P.hills(960, P.mix(G.hill2, G.ink, 0.3), 4, 40);
    P.sea(1000, lt, { cols: [G.sea2, G.sea1, G.sea0], amp: 10, gap: 70 });
    const sl = (1 - P.inn(lt, 0, 0.6)) * 500;
    steamer(620 + sl, 1110, 1.05, lt, { smoke: 1 - kw });
    // quay
    ctx.fillStyle = G.laterite; ctx.fillRect(-300, 1210, W + 600, 400); ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1210, W + 600, 26);
    for (let i = 0; i < 10; i++) ctx.fillRect(i * 120 - 20, 1236, 6, 400);
    // bollard + mooring rope
    ctx.fillStyle = G.ink; ctx.fillRect(160, 1160, 50, 60); ctx.fillRect(150, 1150, 70, 18);
    ctx.strokeStyle = G.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(185, 1160); ctx.quadraticCurveTo(260 + sl * 0.5, 1170, 330 + sl, 1060); ctx.stroke();
    // two crimson townspeople watching
    P.person(860, 1380, 0.55, { col: G.crimson, hat: 'turban', t: lt });
    P.person(960, 1390, 0.5, { col: G.crimsonDk, t: lt + 0.4, pose: kw > 0.5 ? 'stand' : 'stand' });
    P.tag('SWADESHI STEAMSHIPS', 540, 260, lt, 0.1, { bg: G.gold, fg: G.ink, size: 46 });
    const kp = P.pop(lt, tWound - t9 - 0.05, 0.35);
    if (kp > 0) stampMark('WOUND UP', 540, 560, 1.6 - 0.6 * kp + 0.001, -0.08, G.crimson, clamp(kp * 2));
    P.grain(); P.border();
  });
  cue(t9, 'slide', { gain: 0.4 }); cue(t9 + 0.15, 'pop', { gain: 0.4 }); cue(tWound - 0.05, 'thud', { gain: 0.65 }); cue(tWound + 0.2, 'sizzle', { gain: 0.3 });

  // 5 ── SOLD OFF: a navy tag hangs on the funnel and the ship slides away off-frame ───────────────────
  S('c_sold', tSold, { cam: [540, 1000], zoom: 0.05, note: 'close on the silent ship, navy SOLD OFF tag swings from the funnel, ship slides away off-frame right' }, (lt, d) => {
    P.bg(lt, { bands: ['#7E6A68', '#6A5560', '#4F4050'], sun: [220, 900, 140], sunCol: '#E8B892' });
    P.sea(1060, lt, { cols: [G.sea1, G.sea0, '#0A2A38'], amp: 10, gap: 70 });
    const go = eio(clamp((lt - 0.55) / (d - 0.55))), sx = 520 + go * 1300, s = 1.4;
    // wake behind the leaving ship
    if (go > 0) { ctx.save(); ctx.globalAlpha = 0.6 * go; ctx.strokeStyle = G.foam; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx - 380, 1170 + i * 18); ctx.lineTo(sx - 380 - go * 500 - i * 80, 1180 + i * 30); ctx.stroke(); } ctx.restore(); }
    steamer(sx, 1170, s, lt, { smoke: 0 });
    // string from the funnel top + the hanging navy tag
    const fxp = sx + 26 * s, fyp = 1170 - 270 * s + Math.sin(lt * 1.7) * 7, rot = swing(lt, 0.12, 3) * (1 - clamp(lt / 2));
    const tx = fxp + Math.sin(rot) * 230, ty = fyp + 120 + Math.cos(rot) * 120;
    const kt = P.pop(lt, 0.1, 0.4);
    if (kt > 0) { ctx.strokeStyle = G.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fxp, fyp); ctx.lineTo(tx, lerp(fyp, ty - 40, kt)); ctx.stroke(); }
    P.tag('SOLD OFF', tx, ty, lt, 0.1, { bg: G.navy, size: 60, rot });
    // quay edge foreground
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1330, W + 600, 400);
    ctx.fillStyle = G.ink; ctx.fillRect(820, 1270, 54, 64); ctx.fillRect(808, 1260, 78, 18);
    P.grain(); P.border();
  });
  cue(tSold, 'pop', { gain: 0.55 }); cue(tSold + 0.15, 'tock', { gain: 0.4 }); cue(tSold + 0.6, 'slide', { gain: 0.45 }); cue(tSold + 0.7, 'whoosh', { gain: 0.35 });

  // 6 ── RIOT? vs UPRISING?: split poster, navy left / crimson right ───────────────────────────────────
  S('c_split', t10, { cam: [540, 900], zoom: 0.06, note: 'split poster: navy half RIOT? with navy officials, crimson half UPRISING? with crowd raising hands; halves slide in' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: null });
    const kl = P.inn(lt, 0, 0.4), kr = P.inn(lt, Wd('uprising', 10) - t10 - 0.2, 0.4);
    const edge = (y) => 540 + Math.sin(y * 0.01 + lt * 2) * 14;
    // left navy half
    ctx.save(); ctx.translate((kl - 1) * 600, 0);
    ctx.fillStyle = '#3E5384'; ctx.beginPath(); ctx.moveTo(-300, -300); for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(edge(y), y); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33476F'; ctx.fillRect(-300, 1240, 840, 600);
    for (let i = 0; i < 3; i++) P.person(110 + i * 150, 1300 + (i % 2) * 20, 0.75, { col: '#18264A', hat: 'cap', t: lt + i, gun: i === 1 });
    P.title('RIOT?', 280, 420, 118, G.cream, { sc: P.pop(lt, 0.05) || 0.001, rot: swing(lt, 0.03) });
    ctx.restore();
    // right crimson half
    ctx.save(); ctx.translate((1 - kr) * 600, 0);
    ctx.fillStyle = G.crimson; ctx.beginPath(); ctx.moveTo(W + 300, -300); for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(edge(y), y); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.crimsonDk; ctx.fillRect(540, 1240, 840, 600);
    for (let i = 0; i < 4; i++) { const up = Math.sin(lt * 5 + i * 1.3) > -0.2; P.person(620 + i * 120, 1310 + (i % 2) * 24, 0.62, { col: '#5E0F18', hat: i % 2 ? 'turban' : 'none', hatCol: G.cream, pose: up ? 'raise' : 'stand', t: lt, flip: i % 2 === 1 }); }
    P.title('UPRISING?', 810, 700, 76, G.cream, { sc: P.pop(lt, Wd('uprising', 10) - t10) || 0.001, rot: -swing(lt, 0.03), track: 2 });
    ctx.restore();
    // ink seam
    ctx.strokeStyle = G.ink; ctx.lineWidth = 8; ctx.beginPath(); for (let y = 0; y <= H; y += 40) y ? ctx.lineTo(edge(y), y) : ctx.moveTo(edge(y), y); ctx.globalAlpha = kr; ctx.stroke(); ctx.globalAlpha = 1;
    P.grain(); P.border();
  });
  cue(t10, 'zip', { gain: 0.5 }); cue(t10 + 0.05, 'pop', { gain: 0.5 }); cue(Wd('uprising', 10) - 0.2, 'zip', { gain: 0.5 }); cue(Wd('uprising', 10), 'pop', { gain: 0.5 });

  // 7 ── BRITISH RECORDS: a navy official stamps RIOT on a blank sheet ─────────────────────────────────
  S('c_records', tBrit, { cam: [540, 900], zoom: 0.07, note: 'navy desk: stack of navy record books, navy official silhouette, stamp block slams RIOT onto a blank cream sheet on "riot"' }, (lt, d) => {
    P.bg(lt, { bands: ['#22355E', '#2C4070', '#3A4E7A'], sun: null });
    // high arched window glow
    ctx.fillStyle = '#4C6290'; ctx.fillRect(680, 260, 260, 420); ctx.beginPath(); ctx.arc(810, 260, 130, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#22355E'; ctx.fillRect(805, 140, 10, 540); ctx.fillRect(680, 470, 260, 10);
    // desk
    ctx.fillStyle = '#1A2848'; ctx.fillRect(-300, 1050, W + 600, 900);
    ctx.fillStyle = '#2E3F68'; ctx.fillRect(-300, 1050, W + 600, 24);
    // record books stack (blank spines)
    const sl = (1 - P.inn(lt, 0, 0.45)) * -400;
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? G.navy : '#2A3E6E'; ctx.fillRect(60 + sl + (i % 2) * 14, 1050 - (i + 1) * 70, 300, 64); ctx.fillStyle = G.cream; ctx.fillRect(60 + sl + (i % 2) * 14 + 30, 1050 - (i + 1) * 70 + 26, 60, 10); }
    // official silhouette (behind the desk, faceless)
    P.person(880, 1280, 1.0, { col: '#101A33', hat: 'cap', pose: 'stand', t: lt, flip: true });
    // blank sheet
    sheet(560, 1250, 440, 360, -0.05);
    // stamp: block comes down on "riot"
    const ts = tRiot2 - tBrit - 0.08, kd = clamp((lt - (ts - 0.35)) / 0.35), up = clamp((lt - ts - 0.25) / 0.4);
    const sy = lt < ts ? lerp(520, 1180, eio(kd)) : lerp(1180, 620, eo(up));
    if (lt >= ts) stampMark('RIOT', 560, 1250, 0.9, -0.12, G.navy, 0.92);
    ctx.save(); ctx.translate(560, sy); ctx.rotate(-0.12);
    ctx.fillStyle = WOOD; ctx.fillRect(-40, -260, 80, 200); ctx.beginPath(); ctx.arc(0, -270, 60, 0, TAU); ctx.fill();
    ctx.fillStyle = G.ink; ctx.fillRect(-200, -70, 400, 70); ctx.fillStyle = G.navy; ctx.fillRect(-200, -10, 400, 14);
    ctx.restore();
    P.burst(560, 1250, lt, ts, { col: G.cream, r: 300, n: 12 });
    P.tag('BRITISH RECORDS', 540, 240, lt, 0.1, { bg: G.navy, size: 54, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tBrit, 'whoosh', { gain: 0.4 }); cue(tBrit + 0.1, 'pop', { gain: 0.5 }); cue(tRiot2 - 0.08, 'slam', { gain: 0.75 });

  // 8 ── TIRUNELVELI: the crimson crowd raises hands in the street, UPRISING? ──────────────────────────
  S('c_uprising', tTir, { cam: [540, 1050], zoom: 0.08, note: 'town street at dusk, crimson crowd surges forward raising hands in waves, UPRISING? title' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky2, G.sky3, G.crimsonDk], sun: [540, 820, 230], sunCol: G.sunHot });
    town(1150, lt, 0.15);
    ground(1150, G.sandDk);
    // crowd rows (back -> front), surging forward
    const surge = P.inn(lt, 0, 0.6);
    for (let r = 0; r < 3; r++) {
      const y = 1240 + r * 90 + (1 - surge) * 60, s = 0.5 + r * 0.14, n = 7 - r;
      for (let i = 0; i < n; i++) {
        const x = 60 + (i + (r % 2) * 0.5) * (980 / (n - 0.5)), up = Math.sin(lt * 4 - i * 0.9 + r) > -0.3;
        P.person(x, y, s, { col: r === 2 ? G.crimson : r ? '#97202C' : G.crimsonDk, hat: (i + r) % 3 === 0 ? 'turban' : 'none', pose: up ? 'raise' : 'stand', t: lt, flip: i % 2 === 1 });
      }
    }
    P.title('UPRISING?', 540, 440, 136, G.cream, { sc: P.pop(lt, 0.05) || 0.001, rot: swing(lt, 0.025) });
    P.tag('TIRUNELVELI', 540, 640, lt, 0.2, { bg: G.crimson, size: 50, rot: 0.03 });
    ember(540 + Math.sin(lt * 2) * 30, 820 - lt * 30, lt, 0.7);
    P.grain(); P.border();
  });
  cue(tTir, 'zip', { gain: 0.45 }); cue(tTir + 0.05, 'drum', { gain: 0.55 }); cue(tTir + 0.5, 'drum', { gain: 0.5 }); cue(tTir + 0.2, 'rumble', { gain: 0.4, dur: 1.2 });

  // 9 ── EVERY MARCH: calendar pages flip until MARCH lands, crowd hands up below ─────────────────────
  S('c_march', tEvery, { cam: [540, 760], zoom: 0.07, note: 'calendar card: blank pages flip over until the MARCH page lands (no other text), EVERY MARCH tag, crowd hands raised below' }, (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [540, 1080, 300] });
    town(1250, lt, 0.35);
    // calendar card
    const cx = 540, top = 380, cw = 600, ch = 640, drop = (1 - P.pop(lt, 0, 0.4)) * -700;
    ctx.save(); ctx.translate(0, drop); ctx.translate(cx, top + ch / 2); ctx.rotate(swing(lt, 0.025, 1.6)); ctx.translate(-cx, -(top + ch / 2));
    ctx.fillStyle = G.ink; ctx.fillRect(cx - cw / 2 + 14, top + 16, cw, ch);
    const page = (col, head) => {
      ctx.fillStyle = col; ctx.fillRect(cx - cw / 2, top, cw, ch);
      ctx.fillStyle = head; ctx.fillRect(cx - cw / 2, top, cw, 170);
      ctx.fillStyle = P.mix(col, G.ink, 0.15);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillRect(cx - cw / 2 + 40 + c * 76, top + 210 + r * 80, 62, 64);
    };
    page(G.cream, G.crimson);
    P.title('MARCH', cx, top + 90, 104, G.cream, { track: 6 });
    // ember circles one day square
    const kd = P.pop(lt, tMarch - tEvery + 0.3, 0.4);
    if (kd > 0) { ctx.strokeStyle = G.orange; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx - cw / 2 + 40 + 3 * 76 + 31, top + 210 + 2 * 80 + 32, 52 * kd, 0, TAU); ctx.stroke(); }
    // earlier blank pages flipping up over the binding
    const pages = [[G.paper, G.sandDk], [G.cream, G.laterite], [G.paper, G.orange]];
    for (let i = pages.length - 1; i >= 0; i--) {
      const fp = eio(clamp((lt - 0.1 - (pages.length - 1 - i) * 0.12) / 0.16));
      if (fp >= 1) continue;
      ctx.save(); ctx.translate(0, top); ctx.scale(1, 1 - fp); ctx.translate(0, -top); page(pages[i][0], pages[i][1]); ctx.restore();
    }
    // binding rings
    ctx.fillStyle = G.ink; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.roundRect(cx - cw / 2 + 60 + i * 96, top - 26, 18, 52, 9); ctx.fill(); }
    ctx.restore();
    if (kd > 0) ember(cx - cw / 2 + 40 + 3 * 76 + 31 + Math.cos(lt * 4) * 52, top + 210 + 2 * 80 + 32 + Math.sin(lt * 4) * 52, lt, 0.6);
    // crowd below, hands up
    for (let i = 0; i < 8; i++) { const up = Math.sin(lt * 4 - i) > -0.2; P.person(40 + i * 143, 1420 + (i % 2) * 16, 0.5, { col: i % 2 ? G.crimson : G.crimsonDk, hat: i % 3 ? 'none' : 'turban', pose: up ? 'raise' : 'stand', t: lt }); }
    P.tag('EVERY MARCH', 540, 1130, lt, tMarch - tEvery, { bg: G.crimson, size: 62, rot: -0.03 });
    P.tag('UPRISING?', 820, 250, lt, tUp2 - tEvery - 0.05, { bg: G.ink, size: 44, rot: 0.05 });
    P.grain(); P.border();
  });
  cue(tEvery, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 3; i++) cue(tEvery + 0.12 + i * 0.12, 'zip', { gain: 0.3 });
  cue(tMarch, 'pop', { gain: 0.6 }); cue(tMarch + 0.3, 'sparkle', { gain: 0.45 }); cue(tUp2, 'drum', { gain: 0.5 });

  // 10 ── series continuity map (counter ticks to 2 / 38, next stop Tenkasi) ──────────────────────────
  add({ id: 'c_map38', at: t11, nocap: true, zoom: 0.02, note: 'continuity map, Tirunelveli paints next to Kanyakumari, 2 / 38, next stop Tenkasi', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 2, lt, d }) });
  cue(t11, 'whoosh', { gain: 0.4 }); cue(t11 + 0.6, 'sparkle', { gain: 0.5 }); cue(t11 + 1.4, 'sparkle', { gain: 0.45 }); cue(t11 + 2.0, 'bell', { gain: 0.6 });
  cue(Wd('next', 11), 'tock', { gain: 0.4 });

  // 11 ── WORTH IT?: night town with smoke, the gold figure small in front, arrow down on "below" ───────
  S('c_worth', t12, { cam: [540, 900], zoom: 0.07, note: 'night town with smoke columns and glowing windows, small gold figure looks at it, WORTH IT? title, arrow down to captions on "below"' }, (lt, d) => {
    P.night(lt);
    smoke(250, 860, lt, 1, 0.4, '#3A3040'); smoke(760, 820, lt + 1.3, 1, 0.4, '#3A3040');
    town(1180, lt, 0.55, true);
    ground(1180, '#2A2230');
    for (let i = 0; i < 3; i++) fire([120, 470, 900][i], 1185, 0.28, lt, i * 2, 0.6 + 0.4 * Math.sin(lt * 2 + i));
    // the gold figure, small, back to us
    const sl = (1 - P.inn(lt, 0, 0.5)) * -260;
    P.person(330 + sl, 1420, 0.62, { ...VOC, t: lt });
    P.title('WORTH IT?', 540, 250, 150, G.sunHot, { sc: P.pop(lt, Wd('worth', 12) - t12 - 0.1) || 0.001, rot: swing(lt, 0.025) });
    P.tag('1908', 540, 650, lt, 0.15, { bg: G.crimson, size: 46, rot: 0.04 });
    const tb = tBelow - t12 - 0.1;
    P.arrow(780, 1180, 780, 1440, clamp((lt - tb) / 0.35) + Math.sin(lt * 8) * 0.02 * (lt > tb + 0.35 ? 1 : 0), G.sunHot, 22);
    P.grain(); P.border();
  });
  cue(t12, 'pop', { gain: 0.55 }); cue(Wd('worth', 12) - 0.1, 'pop', { gain: 0.6 }); cue(tBelow - 0.1, 'zip', { gain: 0.5 }); cue(t12 + 0.1, 'sizzle', { gain: 0.25 });

  // 12 ── the ember flies up from the bottom through the dark street ──────────────────────────────────
  S('c_rise', tWatch, { cam: [540, 900], zoom: 0.12, note: 'low angle dark street, the ember shoots up from the bottom of frame with a spark trail, walls rush past' }, (lt, d) => {
    P.bg(lt, { bands: SMOKY, sun: null });
    // street walls in perspective, looking up
    const vy = 200, rush = (lt * 320) % 240;
    for (const sd of [-1, 1]) {
      ctx.fillStyle = sd < 0 ? '#4A2E2A' : '#5A3A30';
      ctx.beginPath(); ctx.moveTo(540 + sd * 120, vy); ctx.lineTo(540 + sd * 900, H + 200); ctx.lineTo(540 + sd * 900, -300); ctx.lineTo(540 + sd * 180, -300); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.mix(G.orange, '#2A1A1E', 0.35);
      for (let i = 0; i < 8; i++) { const y = 1900 - ((i * 240 + rush) % 1920), k = clamp((y - vy) / (H - vy)); const x = 540 + sd * lerp(160, 760, k); ctx.fillRect(x - (sd < 0 ? 80 * (0.3 + k) : 0), y, 80 * (0.3 + k), 110 * (0.3 + k)); }
    }
    ctx.fillStyle = '#1E1A26'; ctx.beginPath(); ctx.moveTo(420, vy); ctx.lineTo(660, vy); ctx.lineTo(1200, -300); ctx.lineTo(-120, -300); ctx.closePath(); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;
    // ember path from the bottom up
    const k = eio(clamp(lt / (d * 0.92))), ey = lerp(1440, 260, k), ex = 540 + Math.sin(lt * 3) * 70;
    for (let i = 1; i < 14; i++) { const kk = clamp(k - i * 0.025), yy = lerp(1440, 260, kk), xx = 540 + Math.sin((lt - i * 0.04) * 3) * 70; ctx.fillStyle = i % 2 ? G.orange : G.sunHot; ctx.globalAlpha = (1 - i / 14) * 0.8; ctx.beginPath(); ctx.arc(xx + Math.sin(i * 7) * 14, yy, 10 * (1 - i / 16), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    ember(ex, ey, lt, 1.2 + k * 0.8);
    P.tag('WATCH AGAIN', 290, 1330, lt, 0.15, { bg: G.ink, size: 44, rot: -0.03 });
    P.grain(); P.border();
  });
  cue(tWatch, 'whoosh', { gain: 0.5 }); cue(tWatch + 0.2, 'sparkle', { gain: 0.6 }); cue(tWatch + 0.9, 'sparkle', { gain: 0.5 });

  // 13 ── rewatch loop: the ember lands on a roof and the skyline re-ignites (like frame 0) ─────────────
  S('c_loop', tWhole, { cam: [540, 950], zoom: 0.1, note: 'town skyline, the ember drops onto a roof: crimson flash + shake + a tall flame column erupts (frame-0 echo, rewatch loop)' }, (lt, d) => {
    const hit = 0.35, [dx, dy] = P.shk(lt, hit, 22, 0.5);
    ctx.save(); ctx.translate(dx, dy);
    P.bg(lt, { bands: SMOKY, sun: [830, 700, 130], sunCol: '#E89A5A' });
    const er = clamp((lt - hit) / 0.8);
    smoke(470, 760, lt, 1.2, 0.5 * er);
    town(1250, lt, 0.1, true);
    ground(1250, G.lateriteDk);
    // flame column out of the tall cream roof (x 170..380)
    const kf = eob(clamp((lt - hit) / 0.5));
    fire(275, 820 - 4, 1.4, lt, 0, kf * (1 + 0.4 * er));
    fire(700, 790, 0.6, lt, 3, clamp((lt - hit - 0.5) / 0.4));
    fire(930, 940, 0.55, lt, 5, clamp((lt - hit - 0.8) / 0.4));
    // the ember dropping in from above
    if (lt < hit) ember(275, lerp(120, 760, eio(lt / hit)), lt, 1.6);
    else ember(275 + Math.sin(lt * 2) * 40, 600 - (lt - hit) * 140, lt, 0.9);
    P.burst(275, 760, lt, hit, { col: G.sunHot, r: 380, n: 14 });
    P.title('1908', 540, 400, 200, G.sunHot, { sc: P.pop(lt, hit + 0.35, 0.35) || 0.001, a: clamp((lt - hit - 0.35) * 4) });
    // crowd silhouettes in front with flame light
    for (let i = 0; i < 6; i++) P.person(80 + i * 185, 1430 + (i % 2) * 20, 0.6, { col: P.mix(G.crimsonDk, G.ink, 0.4), hat: i % 2 ? 'turban' : 'none', hatCol: G.cream, pose: lt > hit && (i % 2 === 0) ? 'raise' : 'stand', t: lt, flip: i % 2 === 1 });
    ctx.restore();
    P.flash(0.6 * (1 - clamp((lt - hit) / 0.3)) * (lt >= hit ? 1 : 0), G.crimson);
    P.grain(); P.border();
  });
  cue(tWhole + 0.35, 'slam', { gain: 0.8 }); cue(tWhole + 0.4, 'sizzle', { gain: 0.5 }); cue(tWhole + 0.4, 'rumble', { gain: 0.5, dur: 1.5 }); cue(tWhole + 0.75, 'pop', { gain: 0.5 });
}
