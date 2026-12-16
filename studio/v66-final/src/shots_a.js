// v66 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #34 Tirupathur: the Battle of Ambur (3 August 1749).
// Episode device: THE TWO DRUMS (big copper kettle drum of the Nawab / small French drill drum) + THE SMOKE CURTAIN.
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                                   colour code (ART.md): field[2] hill[2] sand river dawn[2] battle[2] smoke[2] dusk[2]
//                                       night[2] moon nawab gold turban rival saffron frCoat frBlue brRed copper drumCloth[2]
//                                       drillShell flash crimson ink cream  + extras: skin (flat faceless head tone) wood woodDk
//                                       armyGreen (the Nawab's army mass) gaiter
//   kettleDrum(x, y, s, lt, o={})       big copper bowl drum (naqqara) on a low wooden stand, green cloth with gold border.
//                                       y = ground line, ~420*s wide, ~330*s tall without sticks (sticks reach ~-860*s raised).
//                                       o.beat = [lt hit times] -> both curved sticks fall and strike (skin ripple + dust puff),
//                                       o.still = sticks lying on the ground in front, skin still, no drummer. o.a, o.tint [hex,k].
//                                       A faceless drummer (dark green, plain tan turban) stands behind it (head ~ -730*s);
//                                       o.drummer = false hides him (sticks then float).
//                                       Sticks at rest (no beat yet) are raised.
//   drillDrum(x, y, s, lt, o={})        small French side drum, three-quarter view, centre (x, y), ~260*s wide, strap to upper left.
//                                       o.beat = [lt] : EACH beat time is a crisp PAIR: left stick hits at b, right stick at b+0.12
//                                       (DRILL.pair). o.freeze = lt at which sticks freeze (pick a mid-air time). o.a, o.tint.
//                                       o.hands (default true): the unseen drummer's off-white sleeves + blue cuffs reach in from above.
//   nawab(x, y, s, lt, o={})            faceless old Nawab (green jama, gold sash, white turban, slight stoop, plain sword),
//                                       faces RIGHT (o.flip = left), y = feet, ~480*s tall. o.pose 'stand'|'point'|'look', o.a, o.tint.
//   rival(x, y, s, lt, o={})            faceless Chanda Sahib (maroon robe, saffron turban), faces RIGHT (o.flip = left),
//                                       y = feet, ~470*s tall. o.pose 'stand'|'point'|'ride' (on a plain dark horse, walking in
//                                       place; horse ~560*s long, rider top ~ -640*s). o.a, o.tint.
//   frenchLine(x0, y, n, gap, s, lt, o={}) n small faceless soldiers (~300*s tall) facing RIGHT (o.flip = left), y = feet.
//                                       o.aim bool or 0..1 (musket shouldered -> levelled), o.fire = lt of a volley (implies aim;
//                                       orange flashes + rolling smoke), o.march bool (step in place, caller moves x0),
//                                       o.red bool (British red coats), o.a, o.tint, o.stagger (volley ripple s, default 0.02).
//   smokeCurtain(x0, y, w, h, lt, o={}) rolling wall of cream-grey gunsmoke, x0 = left edge, y = BOTTOM (ground), w, h.
//                                       o.grow 0..1 (height risen; with o.dir = 1 / -1 it also rolls out from the left / right
//                                       edge across w), o.flashes = [lt] orange muzzle flashes inside it, o.a.
//   valley(lt, o={})                    full-frame Ambur valley: sky, bare rounded granite hills, monsoon-green fields, thin teal
//                                       river with pale sand banks. o.sky 'dawn'|'battle'|'dusk'|'night'|'gold' (late afternoon),
//                                       o.smoke 0..1 far haze, o.pan px, o.horizon (1000), o.river (true), o.sun [x,y,r]|null.
//                                       Returns { horizon }.
//   a1Hook(lt)                          the hook (full frame incl. shake; caller adds P.grain(); P.border()). Valid lt in [-2, 1.4].
//                                       Drill drum pairs every 0.6 s with a pair at lt=0; big volley at A1.tV = 0.45.
//   EXTRAS: armyMass(x, y, w, h, lt, o) carpet of tiny dark-green faceless figures + horsemen dots + plain spears (y = BOTTOM,
//             perspective: smaller toward the top; o.col, o.buckle 0..1 (sways/scatters), o.n, o.seed) |
//           puff(x, y, r, lt, col, a) one soft round smoke puff cluster | granite(x, y, w, h, col, hi) bare rounded rock dome |
//           glow(x, y, r, hex, a) | crimsonEdges(a) | sparks(x, y, lt, t0, o) | town(x, y, w, h, col) flat ochre walled block
//           (no bastions) | DRILL, A1 constants.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  field: ['#6E9A4E', '#9DBB6A'], hill: ['#7D7A86', '#A3A0AA'], sand: '#E2C690', river: '#4E8C8A',
  dawn: ['#F6D9A6', '#EEAE80'], battle: ['#E9C66A', '#8E8A84'], smoke: ['#D8D2C4', '#A9A396'],
  dusk: ['#E0794A', '#6B3550'], night: ['#141A2C', '#243150'], moon: '#F3EBD0',
  nawab: '#2F6B4F', gold: '#D9A63A', turban: '#EEE8DA', rival: '#7A2E3A', saffron: '#E39B3A',
  frCoat: '#E8E2D2', frBlue: '#2B4A8C', brRed: '#B5322E', copper: '#B0683A', drumCloth: ['#2F6B4F', '#D9A63A'],
  drillShell: '#EFE6D0', flash: '#FF9A3A', crimson: '#C8243A', ink: '#1A1414', cream: '#F4ECD8',
  // extras
  skin: '#3E2C26', wood: '#7A5232', woodDk: '#4E321E', armyGreen: '#24402F', gaiter: '#1E1C20',
};
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const tinter = (o = {}) => { const tn = o.tint || null; return (c) => (tn ? mix(c, tn[0], tn[1]) : c); };
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');

export function glow(x, y, r, hex, a) {
  if (a <= 0 || r <= 0) return;
  const rgb = hex[0] === '#' ? hexRgb(hex) : hex;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function crimsonEdges(a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150);
  g.addColorStop(0, 'rgba(200,36,58,0)'); g.addColorStop(1, `rgba(200,36,58,${clamp(a)})`);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
/** one soft round gouache smoke puff (cluster of discs), flat colour */
export function puff(x, y, r, lt, col = C.smoke[0], a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * TAU + rnd(i + x * 0.013) * 0.7, rr = r * (0.5 + 0.22 * rnd(i * 2.7 + y * 0.011));
    const cx = x + Math.cos(ang) * r * 0.5 + Math.sin(lt * 0.6 + i) * r * 0.04, cy = y + Math.sin(ang) * r * 0.32;
    ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr * (1 + 0.05 * Math.sin(lt * 0.9 + i * 1.7)), 0, TAU);
  }
  ctx.moveTo(x + r * 0.62, y); ctx.arc(x, y, r * 0.62, 0, TAU);
  ctx.fill(); ctx.restore();
}
/** sparks radiating from (x, y) after t0 */
export function sparks(x, y, lt, t0, o = {}) {
  const k = (lt - t0) / (o.dur || 0.6); if (k < 0 || k >= 1) return;
  const n = o.n || 18, r = o.r || 420;
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = o.col || C.flash; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rnd(i * 3.1 + t0) * 0.5, d0 = r * eo(k) * (0.4 + 0.6 * rnd(i * 1.7)), len = 40 * (1 - k) + 10;
    ctx.lineWidth = 5 + 4 * rnd(i);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0 + k * k * 120); ctx.lineTo(x + Math.cos(a) * (d0 + len), y + Math.sin(a) * (d0 + len) + k * k * 120); ctx.stroke();
  }
  ctx.restore();
}
/** bare rounded granite dome (grey rock hill), y = base, w x h, with a lighter flank */
export function granite(x, y, w, h, col = C.hill[0], hi = null) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  ctx.bezierCurveTo(x - w * 0.42, y - h * 0.9, x - w * 0.18, y - h * 1.02, x + w * 0.02, y - h);
  ctx.bezierCurveTo(x + w * 0.25, y - h * 0.98, x + w * 0.44, y - h * 0.7, x + w / 2, y); ctx.closePath(); ctx.fill();
  if (hi) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.bezierCurveTo(x - w * 0.42, y - h * 0.9, x - w * 0.18, y - h * 1.02, x + w * 0.02, y - h);
    ctx.bezierCurveTo(x - w * 0.12, y - h * 0.7, x - w * 0.2, y - h * 0.3, x - w * 0.16, y); ctx.closePath(); ctx.fill();
    // a couple of exfoliation streaks
    ctx.strokeStyle = mix(col, '#000000', 0.15); ctx.lineWidth = Math.max(2, w * 0.01); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const u = 0.15 + i * 0.25; ctx.beginPath(); ctx.moveTo(x + w * (u - 0.1), y - h * (0.85 - i * 0.12)); ctx.quadraticCurveTo(x + w * u, y - h * (0.6 - i * 0.1), x + w * (u + 0.05), y - h * (0.3 - i * 0.05)); ctx.stroke(); }
    ctx.restore();
  }
}
/** flat ochre walled town block, no bastions (y = base) */
export function town(x, y, w, h, col = '#C99A55') {
  rect(x - w / 2, y - h, w, h, col);
  ctx.fillStyle = col; for (let i = 0; i < Math.floor(w / 22); i++) ctx.fillRect(x - w / 2 + i * 22, y - h - h * 0.18, 12, h * 0.18);
  const dk = mix(col, '#3A2410', 0.35);
  // roofs peeking over the wall
  for (let i = 0; i < 6; i++) rect(x - w * 0.4 + i * w * 0.14, y - h - h * (0.35 + 0.3 * rnd(i * 3.3)), w * 0.1, h * 0.4, mix(col, '#F4ECD8', 0.25));
  rect(x - w / 2, y - h, w, h, col);
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(x - h * 0.22, y); ctx.lineTo(x - h * 0.22, y - h * 0.5); ctx.arc(x, y - h * 0.5, h * 0.22, Math.PI, 0); ctx.lineTo(x + h * 0.22, y); ctx.closePath(); ctx.fill();
}

// stick lift 0 (touching the skin) .. 1 (raised), from a sorted list of hit times
function lift(t, hits, up, down) {
  let last = -Infinity, next = Infinity;
  for (const h of hits) { if (h <= t) last = Math.max(last, h); else next = Math.min(next, h); }
  const r = last === -Infinity ? 1 : eo(clamp((t - last) / up));
  const f = next === Infinity ? 1 : Math.pow(clamp((next - t) / down), 0.7);
  return Math.min(r, f);
}
const lastHit = (t, hits) => { let l = -Infinity; for (const h of hits) if (h <= t && h > l) l = h; return l; };

// ======================================================================= KETTLE DRUM
export function kettleDrum(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), cu = tn(C.copper), cuDk = tn(mix(C.copper, '#2A1208', 0.45)), cuHi = tn(mix(C.copper, '#FFE2B0', 0.45));
  const wd = tn(C.woodDk), wdHi = tn(C.wood), cl = tn(C.drumCloth[0]), clDk = tn(mix(C.drumCloth[0], '#0A1A10', 0.35)), gd = tn(C.drumCloth[1]);
  const skin = tn('#D9C49A'), skinDk = tn('#B9A274');
  const hits = o.still ? [] : (o.beat || []);
  const lh = lastHit(lt, hits), since = lt - lh;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  // stick poses (grip in the drummer's hand, hooked tip strikes the skin)
  const drummer = !o.still && (o.drummer ?? true);
  const kL = o.still ? 1 : lift(lt, hits, 0.45, 0.16), kR = o.still ? 1 : lift(lt - 0.05, hits, 0.45, 0.16);
  const pose = (sx, k) => {
    const grip = [sx * lerp(225, 250, k), lerp(-480, -760, k)];
    const ang0 = sx > 0 ? Math.PI - 0.72 : 0.72, ang1 = sx > 0 ? TAU - 1.1 : -Math.PI + 1.1;   // strike: down-inward; raised: up-outward (rotates over the top)
    const ang = lerp(ang0, ang1, k), len = 200;
    return { grip, ang, tip: [grip[0] + Math.cos(ang) * len, grip[1] + Math.sin(ang) * len] };
  };
  const pL = pose(-1, kL), pR = pose(1, kR);
  const dGreen = tn(C.armyGreen), dGreenDk = tn(mix(C.armyGreen, '#000000', 0.3)), dSkin = tn(C.skin), dTur = tn('#C9B48A');
  // the drummer: a faceless figure standing behind the drum (only shoulders, arms and head show above the rim)
  if (drummer) {
    const bob = (1 - Math.min(kL, kR)) * 10;
    ctx.save(); ctx.translate(0, bob);
    poly([[-95, -330], [-82, -600], [-40, -628], [40, -628], [82, -600], [95, -330]], dGreen);
    rect(-14, -664, 28, 40, dSkin); circ(0, -690, 40, dSkin);
    ell(0, -716, 46, 24, dTur); ell(-2, -730, 36, 20, dTur);
    ctx.restore();
  }
  // ground shadow
  ell(0, 0, 250, 22, 'rgba(20,14,10,0.28)');
  // low wooden stand: two splayed legs + top board + crossbar
  poly([[-170, -96], [-138, -96], [-176, 0], [-214, 0]], wd); poly([[170, -96], [138, -96], [176, 0], [214, 0]], wd);
  poly([[-40, -96], [40, -96], [30, -10], [-30, -10]], mix(wd, '#000000', 0.25));
  rect(-190, -40, 380, 16, wd);
  rect(-200, -112, 400, 26, wdHi); rect(-200, -90, 400, 6, wd);
  // copper bowl
  const R = 205, top = -330;
  const bowl = () => { ctx.beginPath(); ctx.ellipse(0, top, R, 250, 0, 0, Math.PI); ctx.closePath(); };
  bowl(); ctx.fillStyle = cu; ctx.fill();
  ctx.save(); bowl(); ctx.clip();
  ell(110, top + 120, 170, 220, cuDk);
  ell(-120, top + 60, 34, 150, cuHi, -0.2);
  // green cloth drape with scalloped gold border + gold top band
  const sc = 7, low = top + 150;
  ctx.beginPath(); ctx.moveTo(-R - 10, top + 18);
  ctx.lineTo(R + 10, top + 18); ctx.lineTo(R + 10, low);
  for (let i = sc; i > 0; i--) { const x1 = -R + ((i - 1) / sc) * 2 * R, xm = (x1 + (-R + (i / sc) * 2 * R)) / 2; ctx.quadraticCurveTo(xm, low + 46, x1, low); }
  ctx.closePath(); ctx.fillStyle = cl; ctx.fill();
  ctx.save(); ctx.clip(); ell(120, top + 110, 140, 160, clDk); ctx.restore();
  ctx.strokeStyle = gd; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(R + 10, low);
  for (let i = sc; i > 0; i--) { const x1 = -R + ((i - 1) / sc) * 2 * R, xm = (x1 + (-R + (i / sc) * 2 * R)) / 2; ctx.quadraticCurveTo(xm, low + 46, x1, low); }
  ctx.stroke();
  rect(-R - 10, top + 18, 2 * R + 20, 16, gd);
  // little gold dots on the cloth (plain, no symbols)
  for (let i = 0; i < 6; i++) circ(-150 + i * 60, top + 80, 7, gd);
  ctx.restore();
  // gold tassels under each scallop point
  for (let i = 1; i < sc; i++) { const tx = -R + (i / sc) * 2 * R, sw = Math.sin(lt * 2 + i) * 3 + (since < 0.6 ? Math.sin(since * 30) * 6 * (1 - since / 0.6) : 0); stroke([[tx, low], [tx + sw, low + 30]], gd, 5); circ(tx + sw, low + 34, 8, gd); }
  // rim + skin
  ell(0, top, R + 6, 44, cuDk);
  ell(0, top - 2, R - 6, 36, skin);
  ell(10, top + 4, R - 40, 24, skinDk);
  ell(-6, top - 2, R - 60, 18, skin);
  // ripple on the skin after a hit
  if (since >= 0 && since < 0.7) {
    const k = since / 0.7; ctx.save(); ctx.globalAlpha *= (1 - k) * 0.9; ctx.strokeStyle = mix(skin, '#FFF6DC', 0.6); ctx.lineWidth = 5;
    for (let j = 0; j < 3; j++) { const kk = clamp(k * 1.4 - j * 0.18); if (kk <= 0) continue; ctx.beginPath(); ctx.ellipse(0, top - 2, (R - 20) * kk, 34 * kk, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  // dust puffs on each hit
  if (since >= 0 && since < 0.9) {
    const k = since / 0.9;
    for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) puff(sx * (220 + k * 110 + j * 40), -20 - k * 40 - j * 18, (36 + j * 10) * (0.5 + k), lt, mix('#D9C3A0', '#FFFFFF', 0.1), (1 - k) * 0.85);
  }
  // sticks (+ the drummer's arms)
  const stick = ({ grip, ang, tip }, sx) => {
    const nx = -Math.sin(ang) * sx, ny = Math.cos(ang) * sx;
    const mid = [(grip[0] + tip[0]) / 2 + nx * 30, (grip[1] + tip[1]) / 2 + ny * 30];
    ctx.strokeStyle = tn('#3A2414'); ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(grip[0] - Math.cos(ang) * 30, grip[1] - Math.sin(ang) * 30); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
    circ(tip[0], tip[1], 13, tn('#3A2414'));
  };
  const arm = ({ grip }, sx) => {
    const bob = (1 - Math.min(kL, kR)) * 10, sh = [sx * 80, -600 + bob];
    const el = [(sh[0] + grip[0]) / 2 + sx * 60, (sh[1] + grip[1]) / 2 + 50];
    stroke([sh, el, grip], dGreenDk, 34); stroke([el, grip], dGreen, 30);
    rect(grip[0] - 18, grip[1] - 10, 36, 14, gd); circ(grip[0], grip[1] + 8, 18, dSkin);
  };
  if (o.still) {
    // sticks lying on the ground in front, slightly crossed
    ctx.save(); ctx.translate(-60, 26); ctx.rotate(0.08); stroke([[-200, 0], [10, -6]], tn('#3A2414'), 15); circ(10, -6, 13, tn('#3A2414')); ctx.restore();
    ctx.save(); ctx.translate(80, 34); ctx.rotate(-0.12); ctx.strokeStyle = tn('#3A2414'); ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(60, -24, 150, 4); ctx.stroke(); circ(-60, 0, 13, tn('#3A2414')); ctx.restore();
  } else {
    stick(pL, -1); stick(pR, 1);
    if (drummer) { arm(pL, -1); arm(pR, 1); }
  }
  ctx.restore();
}

// ======================================================================= DRILL DRUM
export const DRILL = { pair: 0.12 };
export function drillDrum(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), sh = tn(C.drillShell), shDk = tn(mix(C.drillShell, '#6A5A40', 0.4)), bl = tn(C.frBlue), blDk = tn(mix(C.frBlue, '#000000', 0.35));
  const rope = tn('#FBF5E4'), ropeSh = tn('#B8AA8A'), head = tn('#F7F0DE'), wdc = tn('#4A2E1E');
  const t = o.freeze != null ? Math.min(lt, o.freeze) : lt;
  const beats = o.beat || [], hl = beats, hr = beats.map((b) => b + DRILL.pair);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  // strap up to the upper left (worn by an unseen drummer)
  stroke([[-90, -40], [-260, -520]], tn('#5A3E2A'), 26); stroke([[-90, -40], [-260, -520]], tn('#7A5A3E'), 10);
  ctx.rotate(-0.1);
  const R = 128, ry = 44, top = -70, bot = 80;
  // shell
  ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(-R, top); ctx.lineTo(-R, bot); ctx.ellipse(0, bot, R, ry, 0, Math.PI, 0, true); ctx.lineTo(R, top); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.moveTo(-R, top); ctx.lineTo(-R, bot); ctx.ellipse(0, bot, R, ry, 0, Math.PI, 0, true); ctx.lineTo(R, top); ctx.closePath(); ctx.clip();
  rect(50, top - 60, 120, 260, shDk); rect(-110, top, 26, 200, tn(mix(C.drillShell, '#FFFFFF', 0.5)));
  // zig-zag cream ropes between the hoops
  const zz = (col, w, dy) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const ang = Math.PI - (i / 12) * Math.PI, px = Math.cos(ang) * R, up = i % 2 === 0; const yy = (up ? top + 24 : bot - 18) + Math.sin(ang) * ry * 0.95 + dy; i ? ctx.lineTo(px, yy) : ctx.moveTo(px, yy); } ctx.stroke(); };
  zz(ropeSh, 9, 3); zz(rope, 7, 0);
  ctx.restore();
  // blue hoops (bottom + top band, following the ellipse)
  const hoop = (yy, w) => { ctx.strokeStyle = bl; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, yy, R + 3, ry, 0, 0, Math.PI); ctx.stroke(); ctx.strokeStyle = blDk; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, yy + w / 2 - 2, R + 3, ry, 0, 0.2, Math.PI - 0.2); ctx.stroke(); };
  hoop(bot - 6, 22); hoop(top + 10, 24);
  // top hoop ring + head
  ctx.strokeStyle = bl; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(0, top, R, ry, 0, 0, TAU); ctx.stroke();
  ell(0, top, R - 10, ry - 9, head);
  ell(14, top + 6, R - 46, ry - 22, tn('#E9DFC6'));
  // hit ring on the head
  const lst = Math.max(lastHit(t, hl), lastHit(t, hr)), since = t - lst;
  if (since >= 0 && since < 0.25) { const k = since / 0.25; ctx.save(); ctx.globalAlpha *= 1 - k; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, top, (R - 14) * (0.3 + 0.7 * k), (ry - 10) * (0.3 + 0.7 * k), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  // straight sticks, rotating around unseen hands
  const stick = (sx, k) => {
    const grip = [sx * 200, -190];
    const tipStrike = [sx * 34, top - 4];
    const a0 = Math.atan2(tipStrike[1] - grip[1], tipStrike[0] - grip[0]);
    const a1 = sx < 0 ? -0.95 : -Math.PI + 0.95;
    const ang = lerp(a0, a1, k), len = Math.hypot(tipStrike[0] - grip[0], tipStrike[1] - grip[1]) + 4;
    const tip = [grip[0] + Math.cos(ang) * len, grip[1] + Math.sin(ang) * len], back = [grip[0] - Math.cos(ang) * 60, grip[1] - Math.sin(ang) * 60];
    stroke([back, tip], wdc, 13); circ(tip[0], tip[1], 10, tn('#6A4630'));
    if (o.hands ?? true) {
      // the unseen drummer's forearm: off-white sleeve, blue cuff, faceless dark hand round the grip
      const el = [grip[0] + sx * 150, grip[1] - 520], wr = [grip[0] + sx * 10, grip[1] - 26];
      stroke([el, wr], tn(mix(C.frCoat, '#8A8070', 0.12)), 58);
      stroke([el, [lerp(el[0], wr[0], 0.5), lerp(el[1], wr[1], 0.5)]], tn(mix(C.frCoat, '#8A8070', 0.3)), 18);
      stroke([[lerp(el[0], wr[0], 0.86), lerp(el[1], wr[1], 0.86)], wr], bl, 62);
      ell(grip[0], grip[1], 26, 22, tn(C.skin));
    }
  };
  stick(-1, lift(t, hl, 0.2, 0.07)); stick(1, lift(t, hr, 0.2, 0.07));
  ctx.restore();
}

// ======================================================================= ROBED FIGURES (Nawab, rival)
function robeFigure(s, lt, o, k) {
  const tn = tinter(o), robe = tn(k.robe), robeDk = tn(mix(k.robe, '#000000', 0.28)), sash = tn(k.sash), tur = tn(k.turban), turDk = tn(mix(k.turban, '#5A4A30', 0.3)), skin = tn(C.skin);
  const pose = o.pose || 'stand', breath = 1 + 0.006 * Math.sin(lt * 1.6), stoop = k.stoop || 0;
  // feet
  ell(-26, -6, 30, 10, tn(C.ink)); ell(36, -6, 32, 10, tn(C.ink));
  ctx.save(); ctx.translate(0, -260); ctx.rotate(stoop); ctx.scale(1, breath); ctx.translate(0, 260);
  // back arm (behind body)
  stroke([[-20, -390], [-50, -300], [-44, -230]], robeDk, 30);
  // sword (plain, slightly curved scabbard hanging back from the hip)
  if (k.sword) {
    ctx.strokeStyle = tn('#2A1E1A'); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, -272); ctx.quadraticCurveTo(-62, -200, -96, -126); ctx.stroke();
    stroke([[-92, -134], [-100, -118]], tn(C.gold), 16);
    stroke([[-26, -276], [4, -300]], tn(C.gold), 12); stroke([[-40, -264], [-14, -292]], tn(C.gold), 6);
  }
  // long robe (jama): fitted top, flared skirt to the ankles
  ctx.fillStyle = robe; ctx.beginPath();
  ctx.moveTo(-50, -410); ctx.quadraticCurveTo(0, -428, 52, -410); ctx.lineTo(46, -280); ctx.quadraticCurveTo(110, -150, 120, -26);
  ctx.quadraticCurveTo(0, -12, -110, -26); ctx.quadraticCurveTo(-96, -150, -44, -280); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); poly([[-120, -280], [-30, -280], [-60, 0], [-130, 0]], robeDk); ctx.restore();
  // a few skirt folds
  ctx.strokeStyle = robeDk; ctx.lineWidth = 5; for (const fx of [10, 55]) { ctx.beginPath(); ctx.moveTo(fx * 0.4, -270); ctx.quadraticCurveTo(fx, -150, fx * 1.3, -30); ctx.stroke(); }
  // sash
  poly([[-48, -296], [50, -296], [52, -268], [-48, -268]], sash);
  poly([[22, -274], [40, -274], [52 + Math.sin(lt * 1.8) * 4, -180], [34 + Math.sin(lt * 1.8) * 4, -176]], sash);
  // neck + head (faceless) + turban
  ctx.save(); ctx.translate(k.headDx || 0, 0);
  rect(-12, -440, 24, 30, skin);
  circ(4, -462, 35, skin);
  if (k.turbanBig) {
    ell(2, -486, 48, 28, tur); ell(0, -500, 42, 26, tur); circ(-2, -514, 24, tur);
    ctx.strokeStyle = turDk; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(2, -492, 44, 18, -0.15, 0.2, Math.PI - 0.3); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -506, 38, 14, 0.2, 0.3, Math.PI - 0.2); ctx.stroke();
  } else {
    ell(2, -486, 44, 26, tur); ell(-2, -500, 36, 22, tur);
    ctx.strokeStyle = turDk; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(2, -490, 40, 16, -0.2, 0.2, Math.PI - 0.3); ctx.stroke();
  }
  ctx.restore();
  // front arm by pose
  const sh = [26, -396];
  if (pose === 'point') { stroke([sh, [120, -400], [200, -404]], robe, 30); circ(208, -404, 15, skin); }
  else if (pose === 'look') { const hx = 62 + (k.headDx || 0); stroke([sh, [92, -372], [hx, -468]], robe, 30); ell(hx + 10, -474, 26, 10, skin, -0.15); }
  else { stroke([sh, [40, -320], [18, -268]], robe, 30); circ(16, -262, 15, skin); }
  ctx.restore();
}

export function nawab(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  robeFigure(s, lt, o, { robe: C.nawab, sash: C.gold, turban: C.turban, stoop: 0.09, sword: true, headDx: 14, turbanBig: true });
  ctx.restore();
}

function horse(lt, tn) {
  const hc = tn('#2B2226'), hcDk = tn('#1A1416'), mane = tn('#141012');
  const ph = lt * 3.4, bob = Math.abs(Math.sin(ph)) * 6;
  const leg = (hx, phase, col) => {
    const sw = Math.sin(ph + phase) * 0.32, kn = Math.max(0, Math.sin(ph + phase + 1.2)) * 0.6;
    const k1 = [hx + Math.sin(sw) * 110, -260 + bob + Math.cos(sw) * 110];
    const f = [k1[0] + Math.sin(sw - kn) * 120, k1[1] + Math.cos(sw - kn) * 120];
    stroke([[hx, -290 + bob], k1, [f[0], Math.min(f[1], 0)]], col, 24); rect(f[0] - 12, Math.min(f[1], 0) - 10, 26, 12, mane);
  };
  leg(-150, Math.PI, hcDk); leg(150, 0, hcDk);
  // tail
  ctx.strokeStyle = mane; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-220, -330 + bob); ctx.quadraticCurveTo(-290, -280 + Math.sin(lt * 2) * 10, -270, -150); ctx.stroke();
  // body + neck + head
  ell(0, -320 + bob, 230, 92, hc);
  poly([[150, -370 + bob], [200, -320 + bob], [300, -470 + bob], [262, -520 + bob]], hc);
  poly([[256, -530 + bob], [300, -480 + bob], [380, -420 + bob], [392, -440 + bob], [326, -530 + bob]], hc);
  poly([[276, -528 + bob], [290, -566 + bob], [304, -530 + bob]], hc);
  poly([[150, -392 + bob], [262, -532 + bob], [244, -540 + bob], [130, -398 + bob]], mane);
  leg(-110, Math.PI + 1.4, hc); leg(190, 1.4, hc);
  // plain saddle cloth
  poly([[-90, -400 + bob], [80, -400 + bob], [70, -300 + bob], [-80, -300 + bob]], tn(mix(C.rival, '#000000', 0.25)));
  return bob;
}

export function rival(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (o.pose === 'ride') {
    const bob = horse(lt, tn);
    // rider seated: robe draped over the horse's side, upright torso, saffron turban
    const robe = tn(C.rival), robeDk = tn(mix(C.rival, '#000000', 0.28)), skin = tn(C.skin), tur = tn(C.saffron);
    ctx.save(); ctx.translate(0, bob);
    poly([[-40, -560], [50, -560], [70, -400], [90, -300], [-50, -300], [-60, -400]], robe);
    poly([[-50, -300], [10, -300], [0, -400], [-60, -400]], robeDk);
    stroke([[30, -540], [110, -470], [190, -470]], robe, 26); circ(196, -470, 13, skin);
    stroke([[196, -470], [300, -500]], tn('#1A1416'), 4);
    poly([[-44, -470], [46, -470], [48, -446], [-44, -446]], tn(mix(C.saffron, C.rival, 0.3)));
    rect(-10, -590, 22, 34, skin); circ(4, -612, 33, skin);
    ell(2, -636, 42, 24, tur); ell(-2, -650, 34, 20, tur);
    ctx.strokeStyle = tn(mix(C.saffron, '#5A3010', 0.35)); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(2, -640, 38, 15, -0.2, 0.2, Math.PI - 0.3); ctx.stroke();
    ctx.restore();
  } else {
    robeFigure(s, lt, o, { robe: C.rival, sash: mix(C.saffron, C.rival, 0.3), turban: C.saffron, stoop: 0, sword: true, headDx: 0 });
  }
  ctx.restore();
}

// ======================================================================= SOLDIERS
function soldier(lt, o, i, aimK, step) {
  const tn = tinter(o), coat = tn(o.red ? C.brRed : C.frCoat), coatDk = tn(mix(o.red ? C.brRed : C.frCoat, '#000000', o.red ? 0.3 : 0.18));
  const cuff = tn(o.red ? '#1F2E5A' : C.frBlue), leg = tn(o.red ? '#E8E2D2' : '#DCD5C2'), gait = tn(C.gaiter), skin = tn(C.skin), ink = tn(C.ink);
  const sw = step * 26;
  // legs with black gaiters
  stroke([[-10, -130], [-12 + sw, 0]], leg, 22); stroke([[10, -130], [12 - sw, 0]], leg, 22);
  stroke([[-12 + sw * 0.75, -46], [-12 + sw, 0]], gait, 24); stroke([[12 - sw * 0.75, -46], [12 - sw, 0]], gait, 24);
  // back arm
  const shBack = [-14, -230];
  if (aimK > 0.5) stroke([shBack, [30, -200], [62, -214]], coatDk, 20); else stroke([shBack, [-30, -170], [-24, -130]], coatDk, 20);
  // coat with flared skirts
  ctx.fillStyle = coat; ctx.beginPath(); ctx.moveTo(-32, -252); ctx.quadraticCurveTo(0, -264, 32, -252); ctx.lineTo(34, -170); ctx.lineTo(52, -96); ctx.lineTo(-48, -96); ctx.lineTo(-34, -170); ctx.closePath(); ctx.fill();
  poly([[-48, -96], [-34, -170], [-10, -170], [-20, -96]], coatDk);
  stroke([[-26, -246], [26, -150]], tn(mix(o.red ? C.frCoat : '#FFFFFF', coat, 0.2)), 7);
  // head (faceless) + black tricorn
  circ(4, -282, 25, skin);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-40, -294); ctx.lineTo(-10, -332); ctx.lineTo(14, -322); ctx.lineTo(44, -300); ctx.lineTo(6, -304); ctx.closePath(); ctx.fill();
  // musket rotating around the shoulder: shouldered (up) -> levelled (forward)
  const sh = [18, -226], ang = lerp(-1.42, -0.04, aimK), len = 230, back = 60;
  const tip = [sh[0] + Math.cos(ang) * (len - back), sh[1] + Math.sin(ang) * (len - back)], butt = [sh[0] - Math.cos(ang) * back, sh[1] - Math.sin(ang) * back];
  const front = aimK > 0.5 ? [sh, [60, -214], [sh[0] + Math.cos(ang) * 70, sh[1] + Math.sin(ang) * 70 + 8]] : [sh, [34, -170], [butt[0] + 8, butt[1] - 6]];
  stroke([butt, tip], tn('#5A3A24'), 11); stroke([[lerp(butt[0], tip[0], 0.55), lerp(butt[1], tip[1], 0.55)], tip], tn('#2A2A2E'), 6);
  stroke(front, coat, 20); const hand = front[front.length - 1]; circ(hand[0], hand[1], 10, cuff); circ(hand[0] + 4, hand[1] - 2, 8, skin);
  return tip;
}
export function frenchLine(x0, y, n, gap, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0 || n <= 0) return;
  const fl = o.flip ? -1 : 1, fire = o.fire, st = o.stagger ?? 0.02;
  let aimK = o.aim === true ? 1 : typeof o.aim === 'number' ? clamp(o.aim) : 0;
  if (fire != null) aimK = Math.max(aimK, clamp((lt - (fire - 0.6)) / 0.3));
  ctx.save(); ctx.globalAlpha *= a;
  const tips = [];
  for (let i = 0; i < n; i++) {
    const xx = x0 + i * gap, step = o.march ? Math.sin(lt * 6.2 + i * 0.35) : 0;
    ctx.save(); ctx.translate(xx, y - (o.march ? Math.abs(step) * 4 * s : 0)); ctx.scale(fl * s, s);
    const tip = soldier(lt, o, i, aimK, step);
    ctx.restore();
    tips.push([xx + fl * tip[0] * s, y + tip[1] * s, i]);
  }
  // volley: muzzle flashes + rolling smoke puffs
  if (fire != null) {
    for (const [tx, ty, i] of tips) {
      const f = fire + i * st, k = lt - f;
      if (k >= 0 && k < 3.5) {
        const sk = eo(clamp(k / 2.2));
        for (let j = 0; j < 3; j++) puff(tx + fl * (30 + sk * (90 + j * 60)) * s, ty - (sk * (40 + j * 40) + j * 10) * s, (40 + sk * 60 + j * 14) * s, lt + i, j % 2 ? C.smoke[1] : C.smoke[0], (1 - clamp((k - 1.6) / 1.9)) * 0.9 * clamp(k / 0.08));
      }
      if (k >= 0 && k < 0.18) { const q = k / 0.18; P.burst(tx + fl * 14 * s, ty, lt, f, { col: C.flash, r: 70 * s * (1.2 - q * 0.3), n: 7 }); circ(tx + fl * 10 * s, ty, 18 * s * (1 - q), '#FFF2C0'); }
    }
  }
  ctx.restore();
}

// ======================================================================= SMOKE CURTAIN
export function smokeCurtain(x0, y, w, h, lt, o = {}) {
  const a = clamp(o.a ?? 1), g = clamp(o.grow ?? 1); if (a <= 0 || g <= 0) return;
  const dir = o.dir || 0;
  const ww = dir ? w * g : w, xs = dir < 0 ? x0 + w - ww : x0, hh = h * (dir ? 0.55 + 0.45 * g : g);
  const cols = Math.max(3, Math.round(ww / (h * 0.32)));
  ctx.save(); ctx.globalAlpha *= a;
  const layer = (row, col, dark) => {
    const ry = y - hh * (0.2 + row * 0.28), r = hh * (0.3 - row * 0.03);
    for (let i = 0; i <= cols; i++) {
      const u = i / cols, px = xs + u * ww + Math.sin(lt * 0.5 + i * 1.3 + row) * r * 0.12 + (row % 2) * ww / cols / 2;
      const py = ry - Math.sin(lt * 0.7 + i * 2.1 + row * 1.7) * r * 0.1 - rnd(i * 3.7 + row) * r * 0.25;
      const edge = dir ? clamp((dir > 0 ? 1 - u : u) * 6 + 0.35) : 1;
      puff(px, py, r * (0.85 + 0.3 * rnd(i * 1.3 + row * 5)) * edge, lt + i, col, 1);
    }
    if (dark) return;
  };
  layer(2, C.smoke[1], true); layer(1, mix(C.smoke[1], C.smoke[0], 0.5)); layer(0, C.smoke[0]);
  // flat base so the curtain sits on the ground
  rect(xs - hh * 0.1, y - hh * 0.18, ww + hh * 0.2, hh * 0.18 + 2, C.smoke[0]);
  // highlights on top of the front puffs
  ctx.save(); ctx.globalAlpha *= 0.55;
  for (let i = 0; i <= cols; i += 2) { const u = i / cols; circ(xs + u * ww + Math.sin(lt * 0.5 + i * 1.3) * 8, y - hh * 0.36 - rnd(i * 3.7) * hh * 0.07, hh * 0.07, '#EEEAE0'); }
  ctx.restore();
  // muzzle flashes inside the smoke
  (o.flashes || []).forEach((f, fi) => {
    const k = lt - f; if (k < 0 || k > 0.5) return;
    for (let j = 0; j < 5; j++) {
      const kk = k - j * 0.03; if (kk < 0 || kk > 0.3) continue;
      const fx = xs + ww * (0.1 + 0.8 * fract(rnd(fi * 7.3 + j * 1.9) + j * 0.21)), fy = y - hh * (0.12 + 0.25 * rnd(fi + j * 4.1));
      glow(fx, fy, hh * 0.5, C.flash, (1 - kk / 0.3) * 0.8);
      if (kk < 0.16) { P.burst(fx, fy, kk, 0, { col: C.flash, r: hh * 0.18, n: 8 }); circ(fx, fy, hh * 0.05 * (1 - kk / 0.16), '#FFF2C0'); }
    }
  });
  ctx.restore();
}

// ======================================================================= ARMY MASS
export function armyMass(x, y, w, h, lt, o = {}) {
  const n = o.n || 260, col = o.col || C.armyGreen, seed = o.seed || 1, buck = clamp(o.buckle || 0), a = clamp(o.a ?? 1);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  // trampled ground + dust under the mass (irregular, flat)
  ctx.fillStyle = mix(col, '#8A7A4A', 0.6); ctx.globalAlpha *= 0.16; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const u = i / 24, ex = x + (u - 0.5) * w * 1.02; ctx.lineTo(ex, y - h * 1.02 - Math.sin(u * 9 + seed) * h * 0.04); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, ex = x + (u - 0.5) * w * 1.08; ctx.lineTo(ex, y + h * 0.04 + Math.sin(u * 7 + seed) * h * 0.03); }
  ctx.closePath(); ctx.fill(); ctx.globalAlpha /= 0.16;
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([rnd(i * 1.7 + seed), rnd(i * 2.9 + seed * 3)]);
  pts.sort((p, q) => p[1] - q[1]);
  pts.forEach(([u, v], i) => {
    const d = 0.35 + 0.65 * v, hh = (8 + 18 * d) * (o.scale || 1);
    const px = x + (u - 0.5) * w * (0.75 + 0.25 * v) + Math.sin(lt * 2 + i) * 1.5 + buck * Math.sin(i * 1.3 + lt * 3) * 18 * d;
    const py = y - (1 - v) * h + buck * Math.cos(i * 0.7) * 10 * d;
    const c = mix(col, '#0E1A14', (1 - v) * 0.2), horseman = i % 7 === 0;
    ctx.fillStyle = c; ctx.strokeStyle = c;
    if (horseman) {
      ell(px, py - hh * 0.45, hh * 0.55, hh * 0.22, c); rect(px - hh * 0.45, py - hh * 0.45, hh * 0.1, hh * 0.45, c); rect(px + hh * 0.35, py - hh * 0.45, hh * 0.1, hh * 0.45, c);
      rect(px - hh * 0.08, py - hh * 0.95, hh * 0.18, hh * 0.4, c); circ(px + hh * 0.01, py - hh * 1.05, hh * 0.1, c);
    } else {
      rect(px - hh * 0.11, py - hh * 0.8, hh * 0.22, hh * 0.8, c); circ(px, py - hh * 0.9, hh * 0.12, c);
      if (i % 3 === 0) { ctx.lineWidth = Math.max(1.2, hh * 0.05); ctx.beginPath(); ctx.moveTo(px + hh * 0.18, py); ctx.lineTo(px + hh * 0.2 + buck * 6, py - hh * 1.5); ctx.stroke(); }
    }
  });
  ctx.restore();
}

// ======================================================================= VALLEY
const SKIES = {
  dawn: { bands: ['#F8E4BC', C.dawn[0], '#F2C493', C.dawn[1]], sun: [760, 820, 120], sunCol: '#FFF1CC', tint: null },
  gold: { bands: ['#F6DCA0', '#F2C27A', '#EBA668', '#E28E58'], sun: [860, 700, 130], sunCol: '#FFE4A6', tint: ['#E8A060', 0.12] },
  battle: { bands: [C.battle[1], '#A59E8C', '#C3B07A', C.battle[0]], sun: [700, 640, 110], sunCol: '#F4E2A0', tint: ['#C9B98A', 0.2] },
  dusk: { bands: [C.dusk[1], '#93455A', '#BC5E50', C.dusk[0]], sun: [540, 900, 160], sunCol: '#F7B56A', tint: [C.dusk[1], 0.3] },
  night: { bands: [C.night[0], '#1C2540', C.night[1]], sun: [800, 380, 70], sunCol: C.moon, tint: [C.night[1], 0.62] },
};
export function valley(lt = 0, o = {}) {
  const sk = SKIES[o.sky || 'dawn'] || SKIES.dawn, hz = o.horizon ?? 1000, pan = o.pan || 0;
  const tc = (c) => (sk.tint ? mix(c, sk.tint[0], sk.tint[1]) : c);
  P.bg(lt, { bands: sk.bands, sun: o.sun === null ? null : (o.sun || sk.sun), sunCol: sk.sunCol, horizon: hz });
  if (o.sky === 'night') for (let i = 0; i < 50; i++) { const sx = rnd(i) * W, sy = rnd(i + 99) * hz * 0.7; ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(sx, sy, 4, 4); }
  // far granite domes (bare rounded rock hills), two layers
  ctx.save(); ctx.translate(pan * 0.2, 0);
  const far = tc(mix(C.hill[1], sk.bands[sk.bands.length - 1], 0.35)), mid = tc(C.hill[0]), midHi = tc(C.hill[1]);
  for (const [hx, hw, hh] of [[-120, 520, 230], [300, 460, 180], [700, 600, 260], [1150, 520, 200]]) granite(hx, hz + 4, hw, hh, far);
  ctx.restore();
  ctx.save(); ctx.translate(pan * 0.35, 0);
  for (const [hx, hw, hh] of [[60, 560, 300], [520, 380, 170], [980, 520, 330]]) granite(hx, hz + 6, hw, hh, mid, midHi);
  ctx.restore();
  // fields: banded monsoon greens, wider toward the camera
  ctx.save(); ctx.translate(pan * 0.6, 0);
  rect(-400, hz, W + 800, H - hz + 300, tc(C.field[0]));
  let yy = hz, bw = 16, i = 0;
  while (yy < H + 200) {
    const c = tc(i % 2 ? C.field[0] : C.field[1]);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-400, yy);
    for (let x = -400; x <= W + 400; x += 60) ctx.lineTo(x, yy + Math.sin(x * 0.004 + i * 1.7) * bw * 0.25);
    ctx.lineTo(W + 400, yy + bw); ctx.lineTo(-400, yy + bw); ctx.closePath(); ctx.fill();
    // hedgerow line
    if (i % 3 === 1) { ctx.fillStyle = tc('#557A3C'); ctx.fillRect(-400, yy + bw - 3, W + 800, Math.max(2, bw * 0.08)); }
    yy += bw; bw *= 1.32; i++;
  }
  // river with pale sand banks
  if (o.river !== false) {
    const ry = hz + 70;
    const path = () => { ctx.beginPath(); for (let x = -400; x <= W + 400; x += 30) { const y2 = ry + Math.sin(x * 0.006 + 1) * 26 + (x / W) * 40; x === -400 ? ctx.moveTo(x, y2) : ctx.lineTo(x, y2); } };
    ctx.lineCap = 'round'; path(); ctx.strokeStyle = tc(C.sand); ctx.lineWidth = 34; ctx.stroke();
    path(); ctx.strokeStyle = tc(C.river); ctx.lineWidth = 12; ctx.stroke();
    ctx.globalAlpha = 0.5; path(); ctx.strokeStyle = tc('#BFE0DA'); ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
    // small round trees along the banks
    if (o.trees !== false) for (let j = 0; j < 22; j++) {
      const tx = -300 + rnd(j * 4.7 + 2) * (W + 600), side = j % 2 ? -1 : 1, ty = ry + Math.sin(tx * 0.006 + 1) * 26 + (tx / W) * 40 + side * (24 + rnd(j) * 14) + (side < 0 ? 0 : 10);
      const r = 10 + rnd(j * 2.1) * 8;
      rect(tx - 2, ty - r * 0.6, 4, r * 0.8, tc('#3B4A2C')); circ(tx, ty - r, r, tc(j % 3 ? '#3E6B3A' : '#4F7B40'));
    }
  }
  ctx.restore();
  // smoke haze over the far plain
  const sm = clamp(o.smoke || 0);
  if (sm > 0) {
    ctx.save(); ctx.globalAlpha = 0.55 * sm; rect(-300, hz - 260, W + 600, 340, C.smoke[1]); ctx.restore();
    for (let j = 0; j < 9; j++) puff(fract(rnd(j * 2.3) + lt * 0.01) * (W + 400) - 200, hz - 60 - rnd(j * 5.1) * 160, 110 + rnd(j) * 90, lt, j % 2 ? C.smoke[0] : C.smoke[1], 0.6 * sm);
  }
  return { horizon: hz };
}

// ======================================================================= HOOK
export const A1 = { tV: 0.45, beat: [-2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2] };
export function a1Hook(lt) {
  const tV = A1.tV, k = lt - tV;
  const [sx, sy] = P.shk(lt, tV, 34, 0.6);
  ctx.save(); ctx.translate(sx, sy);
  P.bg(lt, { bands: ['#7E7A76', C.battle[1], '#ADA182', '#CDB470', C.battle[0]], sun: [760, 520, 120], sunCol: '#F7E6A8', horizon: 1300 });
  glow(760, 520, 360, '#F7E6A8', 0.4);
  // far granite domes half lost in the haze
  granite(140, 1060, 520, 220, '#9E9A9C'); granite(900, 1060, 620, 280, '#8F8B90');
  // the smoke curtain rolling toward camera (grows; surges at the volley)
  const surge = k > 0 ? eo(clamp(k / 0.6)) : 0;
  const grow = clamp(0.55 + (lt + 2) * 0.06 + surge * 0.2);
  smokeCurtain(-260, 1120, 1600, 760 * (1 + surge * 0.2), lt, { grow, flashes: [-1.7, -1.1, -0.55, 0.05, tV] });
  // big puffs flying toward the camera
  for (let i = 0; i < 7; i++) {
    const z = fract((lt + 2.5) * 0.22 + i / 7 + surge * 0.06), sc = 0.4 + z * z * 3.2;
    const ang = (i / 7) * TAU + 0.6, px = 640 + Math.cos(ang) * 520 * z * z, py = 820 + Math.sin(ang) * 380 * z * z;
    puff(px, py, 130 * sc, lt + i, i % 2 ? C.smoke[0] : '#C8C1B2', 0.85 * clamp(z * 4) * (1 - clamp((z - 0.8) / 0.2)));
  }
  // the volley: crimson burst + orange core + sparks + flash
  if (k >= -0.02) {
    P.flash(0.55 * (1 - clamp(k / 0.25)), '#FFD9A0');
    P.burst(660, 860, lt, tV - 0.12, { col: C.crimson, r: 720, n: 16 });
    P.burst(660, 860, lt, tV - 0.08, { col: C.flash, r: 440, n: 12 });
    circ(660, 860, 120 * (1 - clamp(k / 0.3)), '#FFF2C0');
    glow(660, 860, 520, C.flash, 0.7 * (1 - clamp(k / 0.7)));
    sparks(660, 860, lt, tV, { n: 22, r: 620, dur: 0.7 });
  }
  // trampled ground in front
  ctx.fillStyle = '#3E5A34'; ctx.beginPath(); ctx.moveTo(-300, 1330); ctx.quadraticCurveTo(540, 1290, W + 300, 1340); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  // the small drill drum close to camera, lower left, sticks already striking
  drillDrum(330, 1240, 2.25, lt, { beat: A1.beat });
  ctx.restore();
  P.vignette(0.35);
  crimsonEdges(0.15 + (k > 0 ? 0.5 * (1 - clamp(k / 0.6)) : 0));
}

// ======================================================================= SHOTS (lines 0-3)
export function buildA(add, cue) {
  const t = { fr0: Wd('French', 0), ch0: Wd('choose', 0), stop: Wd('Stop', 1), amb: Wd('Ambur', 2), y1749: Wd('1749', 2),
    nawab: Wd('Nawab', 3), anw: Wd('Anwaruddin', 3), n77: Wd('77', 3) };
  const a1b = t.fr0 - 0.05, a1c = t.ch0 - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-hook', at: 0, cam: [540, 900], zoom: 0.03, note: 'battle sky (sulphur to grey), the small French drill drum close to camera lower left, sticks already striking at frame 0; behind it a wall of musket smoke bursts toward camera with orange muzzle flashes; at 0.45 a big volley: crimson burst + sparks + shake, smoke surges', draw: (lt) => {
    a1Hook(lt); P.grain(); P.border();
  } });
  cue(0, 'tock', { gain: 0.8 }); cue(DRILL.pair, 'tock', { gain: 0.8 }); cue(A1.tV, 'slam', { gain: 0.8 }); cue(A1.tV + 0.02, 'thud', { gain: 0.9 });

  add({ id: 'a1b-drum', at: a1b, cam: [540, 1100], zoom: 0.02, note: 'hard cut: low angle on the huge copper kettle drum (green-gold cloth) against a sulphur-grey smoky sky, curved sticks smash down, dust jumps, fast push, crimson edge flash', draw: (lt, d) => {
    const kz = 1 + 0.12 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 1300); ctx.scale(kz, kz); ctx.translate(-540, -1300);
    P.bg(lt, { bands: [C.battle[1], '#9E9786', '#BDAA78', C.battle[0]], sun: null, horizon: 1460 });
    for (let i = 0; i < 6; i++) puff(fract(rnd(i * 2.3) + lt * 0.05) * 1600 - 260, 260 + rnd(i * 5.1) * 640, 180 + rnd(i) * 130, lt, i % 2 ? C.smoke[1] : '#B9B2A2', 0.75);
    ctx.fillStyle = '#4A6A3A'; ctx.fillRect(-300, 1440, W + 600, 600);
    kettleDrum(540, 1460, 1.5, lt + 2, { beat: [2.18] });
    ctx.restore();
    const [sx, sy] = P.shk(lt, 0.18, 20, 0.4); ctx.translate(sx, sy);
    P.vignette(0.4);
    crimsonEdges(0.15 + 0.6 * clamp(1 - Math.abs(lt - 0.2) / 0.3));
    P.grain(); P.border();
  } });
  cue(a1b + 0.18, 'drum', { gain: 0.9 }); cue(a1b + 0.2, 'rumble', { gain: 0.35 });

  add({ id: 'a1c-few', at: a1c, cam: [540, 960], zoom: 0.03, note: 'hard cut: high wide valley: a tiny off-white line of soldiers facing a vast dark-green army mass across green fields, fast push; WHO CHOSE THE RULER? (crimson)', draw: (lt, d) => {
    const kz = 1 + 0.12 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(380, 1150); ctx.scale(kz, kz); ctx.translate(-380, -1150);
    valley(lt + 3, { sky: 'battle', horizon: 600, smoke: 0.3, sun: [820, 380, 80] });
    armyMass(660, 1110, 940, 470, lt, { n: 1100, seed: 3 });
    frenchLine(150, 1290, 9, 34, 0.17, lt, { aim: true });
    frenchLine(160, 1318, 9, 34, 0.18, lt + 0.3, { aim: true });
    ctx.restore();
    P.tag('WHO CHOSE THE RULER?', 540, 330, lt, t.ch0 - a1c, { size: 58, bg: C.crimson, rot: -0.04 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a1c + 0.04, 'whoosh', { gain: 0.6 });

  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Tirupathur 34 / 38) over a small golden poster of green fields + bare granite hills; STOP 34 / 38 ticket', draw: (lt, d) => {
    valley(lt, { sky: 'gold', horizon: 1180, pan: -lt * 14 });
    P.flash(0.25, '#1A1A14');
    drawMini(ctx, TNS.TN, { ep: 34, lt, d: d + 0.3, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 34);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.6 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Tirupathur (ep 34)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 34, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.45 });

  add({ id: 'a5-valley', at: a5, cam: [540, 1000], zoom: 0.035, note: 'Ambur valley at dawn: bare rounded granite hills, monsoon-green fields, the thin teal river on pale sand, a far small walled town as a flat ochre block (no bastions); slow push; AMBUR / 3 AUGUST 1749', draw: (lt) => {
    const hz = 980;
    valley(lt, { sky: 'dawn', horizon: hz, pan: -lt * 10 });
    town(640 - lt * 6, hz + 40, 170, 46, '#C9975A');
    P.tag('AMBUR', 540, 300, lt, t.amb - a5, { size: 120, bg: C.nawab, rot: -0.03 });
    P.tag('3 AUGUST 1749', 540, 450, lt, t.y1749 - a5, { size: 62, bg: C.crimson, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(t.amb, 'swell', { gain: 0.3 }); cue(t.y1749, 'slide', { gain: 0.4 });

  const beats6 = [0.45, 1.75, 3.05, 4.35].filter((b) => b < L(4) - a6 - 0.2);
  add({ id: 'a6-nawab', at: a6, cam: [560, 1050], zoom: 0.035, note: 'late afternoon on a low rise over the valley: the big kettle drum beats slowly (every ~1.3 s); the faceless old Nawab (green jama, gold sash, white turban, slight stoop, sword) stands beside it looking across the valley; NAWAB OF ARCOT / ANWARUDDIN KHAN / AROUND 77 (MOST ACCOUNTS)', draw: (lt) => {
    const hz = 1080;
    valley(lt + 5, { sky: 'gold', horizon: hz, pan: -lt * 6 });
    // near rise (dry grass ridge) the figures stand on
    ctx.fillStyle = '#5C7E42'; ctx.beginPath(); ctx.moveTo(-300, 1430); ctx.quadraticCurveTo(400, 1330, W + 300, 1380); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4C6C36'; ctx.fillRect(-300, 1470, W + 600, 600);
    kettleDrum(280, 1410, 0.85, lt, { beat: beats6 });
    nawab(740, 1400, 1.45, lt, { pose: 'look' });
    P.tag('NAWAB OF ARCOT', 540, 210, lt, t.nawab - a6, { size: 54, bg: C.gold, fg: C.ink, rot: -0.03 });
    P.tag('ANWARUDDIN KHAN', 540, 335, lt, t.anw - a6, { size: 74, bg: C.nawab, rot: 0.02 });
    P.tag('AROUND 77', 330, 470, lt, t.n77 - a6, { size: 66, bg: C.crimson, rot: -0.04 });
    P.tag('MOST ACCOUNTS', 330, 565, lt, t.n77 - a6 + 0.25, { size: 36, bg: C.ink, rot: 0.02 });
    P.grain(); P.border();
  } });
  for (const b of beats6) cue(a6 + b, 'drum', { gain: 0.35 });
}
