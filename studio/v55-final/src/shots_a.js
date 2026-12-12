// v55 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #23 Krishnagiri: the women riders on the Sandhanapalli hero stone.
// Episode device: THE RIDERS WHO LEAVE THE STONE.
// a1-rush    0.00               dark shrine: camera RUSHES into a dusty grey hero stone, the oil lamp at bottom-left FLARES (burst +
//                               shake), dust blows off sideways and the carved horses are revealed (already moving at frame 0).
// a1b-detail Wd(show,0)-.05     extreme close: carved horse head + a rider's small raised blade, raking lamp light sweeps across.
// a2-alive   Wd(riding,0)-.1    flash cut: the three riders in living gouache colour gallop right under a blood-orange banded sky
//                               over dark boulder silhouettes, dust trails (WOMEN AT WAR?).
// a3-mini    L(1)-0.5           drawMini (ep 23) over a Krishnagiri boulder-country travel poster + STOP 23 / 38.
// a4-zoom    Wd(Stop,1)+0.3     drawZoom ep 23.
// a5-cattle  L(2)               golden-hour grass between boulder hills, humped zebu grazing, faceless herder with a staff, slow pan;
//                               at 'stone' a grey hero stone rises from the grass (CATTLE COUNTRY, HERO STONE).
// a6-beside  L(3)               close on a hero stone 'man' panel in warm daylight, slow push down from the shield-and-spear man to the
//                               small woman standing beside him (WOMEN, BESIDE THE DEAD).
//
// EXPORTS for workers B and C (pure functions of time; shared ctx; they do NOT call grain/border/vignette):
//   heroStone(lt, o)  grey granite slab ~620x900 centred at (o.x=540, o.y=820), scale o.s=1, drawn in the current transform.
//       o.panel 'women' | 'man' | 'arm' | 'empty'; o.dust 0..1; o.colour 0..1 (carved riders tinted to living colours);
//       o.smear 0..1 turmeric; o.light {x, y, r, a} warm light pool in FRAME coordinates (same space as o.x/o.y; r in frame px):
//       inside r the stone is warm-lit, outside it falls to shadow (a = strength 0..1).
//       Panel geometry (stone-local units, multiply by o.s and add o.x/o.y): 'women' riders hooves at (-195,140) s.44 maroon,
//       (-10,150) s.52 indigo + umbrella (canopy centre ~(-33,-141)), (135,140) s.44 green; guard man at (262,150).
//       Border band (blank) y -390..-300. 'man': man feet (-70,110), woman feet (150,110), cattle tier y ~300.
//   drawRider(x, y, s, lt, o)  living faceless woman on a galloping horse, y = hooves line, ~360*s tall (umbrella adds ~260*s).
//       o.col saree colour, o.umbrella, o.flip (faces left), o.gallop speed (default 1; 0 = frozen flying-gallop pose),
//       o.phase leg-cycle offset, o.horse colour, o.stone 0..1 (1 = grey granite relief look), o.mono '#hex' flat silhouette.
//   boulderLand(lt, o)  Krishnagiri boulder-hill landscape (full frame). o.sky [bands], o.y horizon (1120), o.sun [x,y,r]|null,
//       o.pan px sideways parallax offset, o.dusk 0..1 darkens/warms the land.
//   a1Rush(lt)  the a1 hook scene (full frame, includes vignette; add P.grain(); P.border() yourself). Frame 0 = a1Rush(0).
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
const INDIGO = '#2E3A6E', GOLDB = '#E0B24A', SAFFRON = '#E8892B', MAROON = '#8C2F39', GREEN = '#4C7A3D', BAY = '#5A3A28', GREYH = '#9C948A';
const BOULDER = '#B8A49A', BOULDER_DK = '#6E5D57', FARHILL = '#8D7E93', EARTH = '#B5532F', GRASS = '#D9B45A', OLIVE = '#4E5A34';
const SKY = '#F2E3C0', DUSK = '#EE9A55', BLOOD = '#C8462B';
const GRANITE = '#8E8A84', RHI = '#B9B4AC', RSH = '#55524E', LICHEN = '#9AA36A', TURMERIC = '#E3B52B', CARVE = '#A19C94', RECESS = '#7A766F';
const CREAM = '#E9DFC8', CGREY = '#A39E95', LAMP = '#F3C66B', SHRINE = '#2B2422';
const mix = P.mix;
const frac = (v) => v - Math.floor(v);
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const rrect = (x, y, w, h, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

// ======================================================================= THE RIDER
// parts are drawn with a palette; for the carved look the same parts are drawn 3x (shadow, highlight, body)
function riderParts(p, ph, lt, o, moving) {
  const bob = moving ? -10 * Math.abs(Math.sin(ph)) : 0;
  const leg = (hx, hy, a1, a2, col) => {
    const kx = hx + Math.sin(a1) * 70, ky = hy + Math.cos(a1) * 70;
    const fx = kx + Math.sin(a1 + a2) * 74, fy = ky + Math.cos(a1 + a2) * 74;
    stroke([[hx, hy], [kx, ky], [fx, fy]], col, 20); circ(fx, fy, 11, p.hoof);
  };
  const fA = (k) => 0.55 * Math.sin(ph + k) + 0.25, fB = (k) => -(0.15 + 0.9 * Math.max(0, Math.sin(ph + k + 2)));
  const bA = (k) => 0.5 * Math.sin(ph + k + Math.PI) - 0.15, bB = (k) => 0.15 + 0.7 * Math.max(0, Math.sin(ph + k + 3.5));
  // far legs
  leg(62, -185 + bob, fA(0.5), fB(0.5), p.horseDk); leg(-78, -190 + bob, bA(0.5), bB(0.5), p.horseDk);
  // umbrella pole (behind rider, fixed to the saddle)
  if (o.umbrella) stroke([[-52, -240 + bob], [-46, -560 + bob]], p.pole, 9);
  // tail
  const sw = moving ? Math.sin(ph * 0.5) * 12 : 0;
  stroke([[-118, -228 + bob], [-165, -205 + bob + sw * 0.3], [-198, -150 + bob + sw]], p.mane, 18);
  // body
  ell(0, -205 + bob, 118, 50, p.horse); circ(-84, -212 + bob, 52, p.horse); circ(80, -208 + bob, 50, p.horse);
  poly([[50, -236 + bob], [100, -328 + bob], [142, -308 + bob], [118, -196 + bob]], p.horse);
  ell(160, -298 + bob, 48, 24, p.horse, 0.6);
  poly([[112, -326 + bob], [122, -358 + bob], [136, -330 + bob]], p.horse);
  stroke([[58, -246 + bob], [100, -322 + bob], [116, -334 + bob]], p.mane, 12);
  // near legs
  leg(80, -180 + bob, fA(0), fB(0), p.horse); leg(-92, -186 + bob, bA(0), bB(0), p.horse);
  // saddle cloth
  rrect(-58, -262 + bob, 98, 52, 10, p.saddle);
  // rider: drape + leg
  poly([[-42, -256 + bob], [36, -256 + bob], [42, -196 + bob], [14, -160 + bob], [-34, -176 + bob]], p.sari);
  stroke([[14, -170 + bob], [26, -146 + bob]], p.skin, 11);
  // torso + pallu stripe
  poly([[-32, -250 + bob], [30, -250 + bob], [18, -346 + bob], [-14, -350 + bob]], p.sari);
  stroke([[-12, -344 + bob], [26, -254 + bob]], p.border, 9);
  // rein arm
  stroke([[12, -330 + bob], [52, -298 + bob], [76, -292 + bob]], p.skin, 12);
  stroke([[76, -292 + bob], [150, -296 + bob]], p.mane, 3);
  // raised arm with a SMALL blade pointing straight up
  stroke([[-6, -336 + bob], [-30, -384 + bob], [-26, -428 + bob]], p.skin, 13);
  stroke([[-25, -442 + bob], [-22, -500 + bob]], p.blade, 8);
  stroke([[-37, -440 + bob], [-13, -440 + bob]], p.hair, 6);
  circ(-26, -432 + bob, 9, p.skin);
  // head (faceless) + hair bun
  circ(2, -376 + bob, 25, p.skin);
  ctx.fillStyle = p.hair; ctx.beginPath(); ctx.arc(2, -378 + bob, 26.5, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
  circ(-21, -384 + bob, 13, p.hair);
  // umbrella canopy with a trembling fringe
  if (o.umbrella) {
    const cx = -46, cy = -560 + bob;
    ctx.fillStyle = p.umb; ctx.beginPath(); ctx.ellipse(cx, cy, 112, 64, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
    ell(cx, cy, 112, 13, p.umbDk);
    circ(cx, cy - 70, 9, p.umbDk);
    for (let i = 0; i <= 10; i++) {
      const fx = cx - 104 + i * 20.8, tr = Math.sin(lt * 13 + i * 1.7) * (o.trem ?? 3);
      stroke([[fx, cy + 8], [fx + tr, cy + 34]], p.fringe, 7);
    }
  }
}
export function drawRider(x, y, s, lt, o = {}) {
  const st = clamp(o.stone ?? 0), gal = o.gallop ?? 1, moving = gal > 0 && st < 1;
  const ph = moving ? lt * gal * 10 + (o.phase || 0) : (o.phase ?? 1.3);
  const col = o.col || MAROON, horse = o.horse || (o.umbrella ? GREYH : BAY);
  const live = { horse, horseDk: mix(horse, '#1a1210', 0.35), mane: '#2A1E18', hoof: '#241913', sari: col, border: o.umbrella ? GOLDB : mix(col, '#F6ECD2', 0.4),
    skin: '#6E4C38', hair: '#1E1B1F', blade: '#D9D4C8', saddle: o.umbrella ? GOLDB : '#E9DFC8', pole: BAY, umb: SAFFRON, umbDk: '#B9611E', fringe: GOLDB };
  const stoneP = { horse: '#9F9A92', horseDk: '#8C8780', mane: '#97928A', hoof: '#938E87', sari: '#ABA69E', border: '#A5A098', skin: '#A39E96',
    hair: '#96918A', blade: '#AFAAA2', saddle: '#A8A39B', pole: '#9A958D', umb: '#AEA9A1', umbDk: '#98938B', fringe: '#A6A199' };
  const mono = (c) => Object.fromEntries(Object.keys(live).map((k) => [k, c]));
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  if (o.mono) { riderParts(mono(o.mono), ph, lt, o, moving); ctx.restore(); return; }
  const ra = clamp(st * 1.8);
  if (ra > 0) {
    ctx.save(); ctx.globalAlpha *= ra; ctx.translate(10, 12); riderParts(mono(RSH), ph, lt, o, moving); ctx.restore();
    ctx.save(); ctx.globalAlpha *= ra; ctx.translate(-6, -6); riderParts(mono(RHI), ph, lt, o, moving); ctx.restore();
  }
  const pal = Object.fromEntries(Object.keys(live).map((k) => [k, mix(live[k], stoneP[k], st)]));
  riderParts(pal, ph, lt, o, moving);
  ctx.restore();
}

// ======================================================================= CARVED FIGURES (stone-local)
function relief(fn, body = CARVE) {
  ctx.save(); ctx.translate(9, 11); fn(RSH); ctx.restore();
  ctx.save(); ctx.translate(-5, -5); fn(RHI); ctx.restore();
  fn(body);
}
function figMan(x, y, s, c, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[-14, -130], [-20, 0]], c, 28); stroke([[14, -130], [22, 0]], c, 28);
  poly([[-44, -130], [-36, -270], [36, -270], [46, -130]], c);
  circ(0, -306, 34, c);
  if (o.staff) { stroke([[34, -262], [50, -200]], c, 20); stroke([[56, 10], [56, -340]], c, 11); }
  if (o.spear) { stroke([[-36, -262], [-56, -200]], c, 20); stroke([[-62, 20], [-62, -400]], c, 10); poly([[-74, -396], [-62, -446], [-50, -396]], c); }
  if (o.shield) { stroke([[36, -262], [58, -210]], c, 20); circ(62, -200, 66, c); }
  ctx.restore();
}
function figWoman(x, y, s, c) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-26, -236], [26, -236], [50, 0], [-50, 0]], c);
  stroke([[-28, -226], [-40, -120]], c, 18); stroke([[28, -226], [40, -120]], c, 18);
  circ(0, -268, 30, c); circ(-24, -282, 16, c);
  ctx.restore();
}
// humped zebu facing right; o.graze head down, o.step leg phase, o.flip
function zebu(x, y, s, c, o = {}) {
  const dk = o.dk || mix(c, '#2a1d18', 0.3), st = o.step || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const lg = (hx, a, col) => stroke([[hx, -86], [hx + Math.sin(a) * 10, -42], [hx + Math.sin(a) * 14, -4]], col, 17);
  lg(50, Math.sin(st + 1.5) * 0.3, dk); lg(-62, Math.sin(st + 0.5) * 0.3, dk);
  stroke([[-92, -118], [-108, -80], [-104, -50]], c, 7); ell(-104, -44, 7, 12, dk);
  ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-100, -152, 190, 82, 40); ctx.fill();
  ell(44, -158, 34, 30, c); // hump
  if (o.graze) {
    poly([[56, -150], [86, -146], [128, -52], [100, -38], [58, -92]], c);
    ell(116, -36, 17, 32, c, -0.35); ell(96, -66, 18, 6, dk, 0.9);
    stroke([[104, -78], [100, -94], [110, -100]], dk, 6);
  } else {
    poly([[56, -150], [96, -150], [126, -126], [118, -100], [66, -80]], c);
    ell(132, -102, 17, 33, c, -0.25); ell(110, -128, 19, 6, dk, 0.35);
    stroke([[124, -132], [122, -152], [132, -160]], dk, 6);
    poly([[66, -96], [92, -60], [100, -104]], c); // dewlap
  }
  lg(66, Math.sin(st) * 0.3, c); lg(-50, Math.sin(st + 2) * 0.3, c);
  ctx.restore();
}
function recessBox(x, y, w, h) {
  rrect(x, y, w, h, 16, '#4F4C48'); rrect(x + 11, y + 11, w - 11, h - 11, 12, RECESS);
  stroke([[x + 14, y + h], [x + w, y + h], [x + w, y + 14]], '#A7A29A', 5);
}
const ALIVE = [
  { x: -195, y: 140, s: 0.44, col: MAROON, phase: 1.3 },
  { x: -10, y: 150, s: 0.52, col: INDIGO, umbrella: true, phase: 1.0 },
  { x: 135, y: 140, s: 0.44, col: GREEN, phase: 1.6 },
];
function slabPath() {
  ctx.beginPath(); ctx.moveTo(-302, 450); ctx.lineTo(-306, 120); ctx.lineTo(-311, -300);
  ctx.bezierCurveTo(-311, -420, -190, -458, 0, -458); ctx.bezierCurveTo(190, -458, 312, -420, 309, -300);
  ctx.lineTo(304, 60); ctx.lineTo(299, 450); ctx.closePath();
}

// ======================================================================= HERO STONE
export function heroStone(lt, o = {}) {
  const x = o.x ?? 540, y = o.y ?? 820, s = o.s ?? 1, panel = o.panel || 'women', dust = clamp(o.dust ?? 0), tint = clamp(o.colour ?? 0), smear = clamp(o.smear ?? 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(18, 10); slabPath(); ctx.fillStyle = '#3A3633'; ctx.fill(); ctx.restore();
  slabPath(); ctx.fillStyle = GRANITE; ctx.fill();
  ctx.save(); slabPath(); ctx.clip();
  const sg = ctx.createLinearGradient(-310, 0, 310, 0); sg.addColorStop(0, 'rgba(255,250,240,0.10)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(20,16,14,0.22)');
  ctx.fillStyle = sg; ctx.fillRect(-320, -470, 640, 940);
  // weathering blotches + granite grain
  for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.10; ell((rnd(i * 5.3) - 0.5) * 560, (rnd(i * 3.9 + 2) - 0.5) * 860, 70 + rnd(i) * 110, 40 + rnd(i + 4) * 70, i % 2 ? '#6F6B66' : '#A8A39B'); }
  ctx.globalAlpha = 0.38;
  for (let i = 0; i < 520; i++) { const px = (rnd(i * 1.37) - 0.5) * 620, py = (rnd(i * 2.71 + 5) - 0.5) * 920, z = 2 + rnd(i * 4.1) * 4; ctx.fillStyle = i % 3 ? '#625E59' : '#C2BDB5'; ctx.fillRect(px, py, z, z); }
  ctx.globalAlpha = 1;
  // blank weathered border band (NO inscription)
  rrect(-262, -392, 524, 92, 20, '#7F7B75'); rrect(-254, -384, 516, 84, 16, '#88847E');
  stroke([[-252, -300], [262, -300], [262, -386]], '#ABA69E', 4);
  for (let i = 0; i < 7; i++) { ctx.globalAlpha = 0.5; ell(-220 + rnd(i * 9.1) * 440, -366 + rnd(i * 4.3) * 50, 6 + rnd(i) * 12, 4 + rnd(i + 2) * 7, '#6E6A64'); }
  ctx.globalAlpha = 1;
  // carved panel
  if (panel === 'women' || panel === 'empty') {
    recessBox(-288, -232, 576, 408);
    if (panel === 'women') {
      ALIVE.forEach((r) => drawRider(r.x, r.y, r.s, lt, { col: r.col, umbrella: r.umbrella, gallop: 0, phase: r.phase, stone: 1 - tint * 0.999 }));
    } else {
      ALIVE.forEach((r) => {
        drawRider(r.x, r.y, r.s, lt, { col: r.col, gallop: 0, phase: r.phase, mono: '#4A4744' });
        ctx.save(); ctx.globalAlpha = 0.85; drawRider(r.x + 4, r.y + 4, r.s, lt, { col: r.col, gallop: 0, phase: r.phase, mono: '#6B6761' }); ctx.restore();
      });
    }
    relief((c) => figMan(262, 152, 0.4, c, { staff: true }));
  } else if (panel === 'man') {
    recessBox(-288, -262, 576, 600);
    relief((c) => figMan(-70, 112, 0.86, c, { shield: true, spear: true }));
    relief((c) => figWoman(150, 112, 0.6, c));
    relief((c) => rrect(-280, 128, 566, 20, 6, c), '#959089');
    relief((c) => { zebu(-150, 318, 0.62, c, { dk: c }); zebu(110, 318, 0.62, c, { dk: c }); });
  } else if (panel === 'arm') {
    recessBox(-210, -282, 420, 640);
    relief((c) => {
      rrect(-46, -120, 92, 480, 40, c);
      rrect(-62, -250, 124, 150, 40, c);
      [-56, -26, 4, 34].forEach((fx, i) => rrect(fx - 2, -330 + (i === 0 || i === 3 ? 18 : 0), 26, 110, 13, c));
      ctx.save(); ctx.translate(-62, -170); ctx.rotate(-0.5); rrect(-14, -70, 26, 90, 13, c); ctx.restore();
    });
    for (let i = 0; i < 6; i++) relief((c) => rrect(-62, -40 + i * 30, 124, 20, 10, c), '#ABA69E');
  }
  // lichen
  for (let k = 0; k < 7; k++) {
    const cx = [-272, 232, 282, -262, 60, -292, 292][k], cy = [-330, -412, 300, 384, 432, 190, -120][k];
    for (let i = 0; i < 16; i++) { const a = rnd(k * 40 + i) * TAU, rr = rnd(k * 17 + i * 3) * 44; circ(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7, 2.5 + rnd(i * 7 + k) * 4.5, i % 4 ? LICHEN : '#C9C48A'); }
  }
  // turmeric smears
  if (smear > 0) {
    ctx.globalAlpha = 0.85 * smear;
    [[-230, -250, -120, -262], [150, -262, 250, -246], [-260, 220, -150, 236], [130, 230, 240, 214], [-40, 260, 60, 270]].forEach(([a, b, c2, d2], i) => {
      stroke([[a, b], [(a + c2) / 2, (b + d2) / 2 - 6], [c2, d2]], TURMERIC, 26 - i * 2);
    });
    [[-20, -420], [0, 380], [-210, 30], [220, 20]].forEach(([a, b]) => circ(a, b, 22, TURMERIC));
    ctx.globalAlpha = 1;
  }
  // loose dust covering
  if (dust > 0) {
    ctx.fillStyle = `rgba(150,140,124,${0.42 * dust})`; ctx.fillRect(-320, -470, 640, 940);
    for (let i = 0; i < 34; i++) { ctx.globalAlpha = 0.45 * dust; ell((rnd(i * 3.3 + 1) - 0.5) * 600, (rnd(i * 6.1 + 3) - 0.5) * 900, 60 + rnd(i * 2.2) * 120, 26 + rnd(i * 1.7) * 50, i % 2 ? '#B3A58E' : '#9C8F7B'); }
    ctx.globalAlpha = 1;
  }
  // warm light pool (frame coords -> local)
  if (o.light) {
    const L0 = o.light, lx = (L0.x - x) / s, ly = (L0.y - y) / s, lr = Math.max(10, L0.r / s), a = L0.a ?? 1;
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, lr);
    g.addColorStop(0, `rgba(255,200,110,${0.2 * a})`); g.addColorStop(0.45, `rgba(255,186,96,${0.07 * a})`); g.addColorStop(1, `rgba(22,14,12,${0.62 * a})`);
    ctx.fillStyle = g; ctx.fillRect(-320, -470, 640, 940);
  }
  ctx.restore();
  // chisel edge highlight top-left
  ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = RHI; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-304, 300); ctx.lineTo(-309, -300);
  ctx.bezierCurveTo(-309, -418, -190, -455, 0, -455); ctx.stroke(); ctx.restore();
  ctx.restore();
}

// ======================================================================= LANDSCAPE
function boulder(x, y, r, lit, dark, k = 0) {
  ell(x, y, r * 1.08, r * 0.84, dark);
  ell(x - r * 0.16, y - r * 0.15, r * 0.9, r * 0.66, lit);
  ctx.save(); ctx.globalAlpha = 0.35; ell(x - r * 0.38, y - r * 0.4, r * 0.3, r * 0.14, '#E9DCD2', -0.3); ctx.restore();
  if (k % 3 === 0) stroke([[x + r * 0.1, y - r * 0.6], [x + r * 0.2, y - r * 0.1], [x + r * 0.05, y + r * 0.3]], dark, 3);
}
function boulderHill(cx, base, w, h, seed, lit = BOULDER, dark = BOULDER_DK) {
  ctx.fillStyle = mix(dark, lit, 0.3); ctx.beginPath(); ctx.ellipse(cx, base, w / 2, h * 0.72, 0, Math.PI, TAU); ctx.fill();
  const B = [];
  for (let i = 0; i < 16; i++) {
    const u = rnd(seed * 31 + i) * 2 - 1, dome = Math.sqrt(Math.max(0, 1 - u * u)) * h;
    const v = rnd(seed * 7 + i * 3.3), r = lerp(w * 0.07, w * 0.17, rnd(seed + i * 1.9)) * (0.7 + 0.5 * (1 - v));
    B.push({ x: cx + u * w * 0.42, y: base - dome * (0.2 + 0.75 * v), r });
  }
  B.sort((a, b) => a.y - b.y).forEach((b, i) => boulder(b.x, b.y, b.r, lit, dark, i));
}
function tree(x, y, s, col = OLIVE, lt = 0) {
  const sw = Math.sin(lt * 1.3 + x) * 4 * s;
  stroke([[x, y], [x + 4 * s, y - 70 * s], [x - 10 * s, y - 110 * s]], '#3A2A20', 14 * s);
  [[-50, -120, 52], [0, -150, 62], [50, -118, 50], [-20, -100, 46], [30, -96, 44]].forEach(([dx, dy, r]) => circ(x + dx * s + sw, y + dy * s, r * s, col));
  ctx.save(); ctx.globalAlpha = 0.25; circ(x - 20 * s + sw, y - 168 * s, 30 * s, '#8A9560'); ctx.restore();
}
function farHills(y, col, seed, amp, pan = 0) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) {
    const X = x + pan, v = 0.6 * Math.sin(X * 0.004 + seed) + 0.4 * Math.sin(X * 0.0105 + seed * 2.3);
    ctx.lineTo(x, y - amp * (0.5 + 0.5 * v));
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
}
export function boulderLand(lt, o = {}) {
  const hy = o.y ?? 1120, pan = o.pan || 0, dk = clamp(o.dusk ?? 0);
  P.bg(lt, { bands: o.sky || ['#F5E8C9', SKY, '#F1CF92', DUSK], sun: o.sun === undefined ? [330, hy - 470, 150] : o.sun, horizon: hy, sunCol: o.sunCol || '#FBE7B0' });
  const sh = (c) => mix(c, '#4A2A2E', dk * 0.45);
  farHills(hy - 70, sh(FARHILL), 1.3, 200, pan * 0.2);
  farHills(hy - 10, sh(mix(FARHILL, BOULDER_DK, 0.35)), 4.1, 120, pan * 0.3);
  ctx.save(); ctx.translate(-pan * 0.5, 0);
  boulderHill(170, hy + 50, 560, 470, 3, sh(BOULDER), sh(BOULDER_DK));
  boulderHill(900, hy + 60, 640, 600, 7, sh(BOULDER), sh(BOULDER_DK));
  boulderHill(560, hy + 70, 380, 260, 11, sh(mix(BOULDER, BOULDER_DK, 0.15)), sh(BOULDER_DK));
  ctx.restore();
  ctx.save(); ctx.translate(-pan * 0.8, 0);
  ctx.fillStyle = sh(EARTH); ctx.fillRect(-400, hy + 40, W + 1200, H);
  ctx.fillStyle = sh(GRASS); ctx.beginPath(); ctx.moveTo(-400, H + 100);
  for (let x = -400; x <= W + 800; x += 30) ctx.lineTo(x, hy + 110 + 26 * Math.sin(x * 0.012) + 14 * Math.sin(x * 0.031));
  ctx.lineTo(W + 800, H + 100); ctx.closePath(); ctx.fill();
  tree(380, hy + 70, 0.8, sh(OLIVE), lt); tree(700, hy + 60, 0.6, sh(OLIVE), lt); tree(-20, hy + 100, 1.0, sh(OLIVE), lt); tree(1080, hy + 90, 0.9, sh(OLIVE), lt);
  for (let i = 0; i < 60; i++) {
    const gx = -380 + rnd(i * 2.3) * (W + 1100), gy = hy + 150 + rnd(i * 5.7) * 500, sw = Math.sin(lt * 2 + i) * 6;
    stroke([[gx, gy], [gx + sw - 8, gy - 34]], sh('#B88E35'), 5); stroke([[gx + 8, gy], [gx + sw + 10, gy - 28]], sh('#C99F45'), 5);
  }
  ctx.restore();
}

// ======================================================================= SHRINE + a1 RUSH
function shrineBack(lt) {
  ctx.fillStyle = SHRINE; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) {
    const bx = -120 + c * 240 + (r % 2) * 120, by = -60 + r * 150;
    rrect(bx + 6, by + 6, 228, 138, 12, r % 3 === c % 3 ? '#352C29' : '#302825');
  }
  ctx.fillStyle = '#3A302B'; ctx.fillRect(-300, 1250, W + 600, 900);
  ctx.fillStyle = '#463A33'; ctx.fillRect(-300, 1250, W + 600, 26);
}
function lamp(x, y, s, lt, flare) {
  const fl = 1 + 0.08 * Math.sin(lt * 23) + 0.05 * Math.sin(lt * 37);
  glow(x, y - 50 * s, 380 * s * (0.8 + 0.9 * flare), '243,198,107', 0.35 + 0.4 * flare);
  ell(x, y, 70 * s, 22 * s, '#8A4A2A'); ell(x, y - 6 * s, 64 * s, 14 * s, '#5E301B');
  ctx.fillStyle = '#A85A32'; ctx.beginPath(); ctx.moveTo(x - 72 * s, y - 4 * s); ctx.quadraticCurveTo(x, y + 44 * s, x + 72 * s, y - 4 * s); ctx.fill();
  const fh = 70 * s * fl * (1 + 0.8 * flare), sw = Math.sin(lt * 9) * 6 * s;
  ctx.fillStyle = '#F7A23A'; ctx.beginPath(); ctx.moveTo(x + 40 * s - 16 * s, y - 10 * s); ctx.quadraticCurveTo(x + 40 * s + sw, y - fh * 1.2, x + 40 * s + sw * 1.5, y - fh * 1.3); ctx.quadraticCurveTo(x + 40 * s + 22 * s, y - fh * 0.4, x + 40 * s + 16 * s, y - 10 * s); ctx.fill();
  ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.ellipse(x + 40 * s + sw * 0.5, y - fh * 0.45, 8 * s, fh * 0.35, 0, 0, TAU); ctx.fill();
}
export function a1Rush(lt) {
  const HIT = 0.05, k = eo(clamp(lt / 1.5)), z = lerp(0.8, 1.6, k);
  const [sx, sy] = P.shk(lt, HIT, 22, 0.5);
  const flare = lt < HIT ? 0.25 : Math.exp(-(lt - HIT) * 3.2) * 1.0 + 0.15;
  const dust = lerp(1, 0.18, eo(clamp((lt - HIT) / 0.9)));
  ctx.save(); ctx.translate(sx, sy);
  ctx.save(); ctx.translate(600, 800); ctx.scale(z, z); ctx.translate(-600, -800);
  shrineBack(lt);
  heroStone(lt, { panel: 'women', dust, smear: 0.35, light: { x: 300 + 300 * k, y: 1150 - 200 * k, r: 700 + 500 * flare, a: 0.9 } });
  ctx.restore();
  // dust blowing off sideways (screen space, already streaming at frame 0)
  for (let i = 0; i < 90; i++) {
    const sp = 500 + rnd(i * 3.1) * 1300, t0 = (lt + 0.35) * sp, x0 = rnd(i * 1.7) * 900 + 60;
    const px = x0 + t0 - 200, py = 380 + rnd(i * 4.9) * 900 + Math.sin(lt * 5 + i) * 20 - t0 * 0.12;
    const a = clamp(1 - (lt + 0.35) / (0.8 + rnd(i) * 1.2)) * 0.8;
    if (a > 0) { ctx.globalAlpha = a; ell(px, py, 4 + rnd(i * 2) * 9, 3 + rnd(i * 5) * 4, i % 3 ? '#C9B89A' : '#E6D6B6'); }
  }
  for (let i = 0; i < 7; i++) {
    const px = 200 + i * 120 + (lt + 0.2) * (700 + i * 90), py = 560 + rnd(i * 8.3) * 600;
    ctx.globalAlpha = clamp(0.45 - lt * 0.35); ell(px, py, 220, 60, '#BBA98C');
  }
  ctx.globalAlpha = 1;
  // speed streaks of the rush
  const sa = 0.5 * (1 - clamp(lt / 0.6));
  if (sa > 0) {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + 0.2, r0 = 520 + rnd(i) * 200, r1 = r0 + 260 + rnd(i + 3) * 300;
      ctx.globalAlpha = sa; stroke([[600 + Math.cos(a) * r0, 800 + Math.sin(a) * r0], [600 + Math.cos(a) * r1, 800 + Math.sin(a) * r1]], '#E9D6B0', 5);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#1C1614'; ctx.beginPath(); ctx.moveTo(-40, 1350); ctx.lineTo(470, 1340); ctx.lineTo(520, 1960); ctx.lineTo(-40, 1960); ctx.closePath(); ctx.fill();
  stroke([[-40, 1352], [470, 1342]], '#5A4636', 6);
  lamp(190, 1330, 1.35, lt, flare);
  P.burst(240, 1250, lt, HIT, { col: LAMP, r: 420, n: 12 });
  P.flash(0.32 * (lt < HIT ? 0 : 1 - clamp((lt - HIT) / 0.25)), '#F6DFA8');
  P.vignette(0.55);
  ctx.restore();
}

// ======================================================================= SCENES
function bloodSky(lt) {
  P.bg(lt, { bands: ['#5E1F1D', '#8E2E24', BLOOD, '#D9603A', '#E98A47'], sun: [760, 900, 200], sunCol: '#F4B45C', horizon: 1180 });
  const off = (lt * 260) % 1400;
  ctx.fillStyle = '#4A1E1E';
  for (let i = -1; i < 3; i++) { const bx = 300 + i * 700 - off * 0.4; ell(bx, 1150, 260, 190, '#4A1E1E'); ell(bx + 180, 1170, 160, 130, '#4A1E1E'); ell(bx - 170, 1180, 140, 100, '#4A1E1E'); }
  ctx.fillRect(-300, 1150, W + 600, 900);
  for (let i = -1; i < 4; i++) { const bx = 200 + i * 520 - off; ell(bx, 1420, 230, 170, '#2A1416'); ell(bx + 150, 1440, 140, 120, '#2A1416'); }
  ctx.fillStyle = '#2A1416'; ctx.fillRect(-300, 1400, W + 600, 900);
}
function dustTrail(x, y, s, lt, seed) {
  for (let j = 0; j < 7; j++) {
    const f = frac(lt * 1.6 + j / 7 + seed * 0.13), px = x - s * (140 + f * 420), py = y - s * (20 + f * 60) + Math.sin(j + seed) * 10, r = s * (30 + f * 80);
    ctx.globalAlpha = 0.55 * (1 - f); ell(px, py, r * 1.3, r * 0.8, j % 2 ? '#E8B888' : '#D7976A');
  }
  ctx.globalAlpha = 1;
}
function cattleScene(lt, d, tStone) {
  const pan = 80 * eio(clamp(lt / d));
  boulderLand(lt, { sky: ['#F6E6C2', '#F4D79C', '#F0B46E', DUSK], sun: [820, 640, 140], sunCol: '#FCE0A0', pan, y: 1060 });
  ctx.save(); ctx.translate(-pan * 0.9, 0);
  const herd = [[150, 1230, 0.78, CGREY, true], [600, 1215, 0.72, CREAM, false], [420, 1290, 0.95, CREAM, true], [180, 1400, 1.15, CREAM, true], [660, 1390, 1.05, CGREY, false]];
  herd.forEach(([x, y, s, c, g], i) => { ell(x, y, 100 * s, 12 * s, 'rgba(90,50,20,0.25)'); zebu(x + Math.sin(lt * 0.4 + i) * 6, y, s, c, { graze: g && Math.sin(lt * 0.9 + i * 2) > -0.6, step: lt * 0.8 + i }); });
  // herder with a staff
  const hx = 880, hy = 1250;
  stroke([[hx + 44, hy + 8], [hx + 58, hy - 330]], '#4A3020', 9);
  P.person(hx, hy, 0.95, { col: '#3B2C2A', hat: 'turban', hatCol: CREAM, pose: 'stand' });
  ctx.restore();
  // the hero stone rises from the grass
  const k = P.pop(lt, tStone, 0.5);
  if (k > 0) {
    ctx.save();
    const sy = lerp(1900, 1110, k);
    heroStone(lt, { panel: 'man', x: 820, y: sy, s: 0.5, light: { x: 760, y: sy - 140, r: 520, a: 0.35 } });
    ctx.fillStyle = GRASS; ctx.beginPath(); ctx.moveTo(560, 1500);
    for (let x = 560; x <= 1100; x += 18) ctx.lineTo(x, 1336 + 12 * Math.sin(x * 0.09 + lt * 2));
    ctx.lineTo(1100, 1500); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 18; i++) { const gx = 580 + i * 28, sw = Math.sin(lt * 2.4 + i) * 6; stroke([[gx, 1350], [gx + sw - 6, 1300 - (i % 3) * 10]], '#B88E35', 6); }
    ctx.restore();
    P.burst(820, 900, lt, tStone + 0.15, { col: '#F3C66B', r: 300, n: 12 });
  }
}

// ======================================================================= BUILD
export function buildA(add, cue) {
  const t = { show: Wd('show', 0), riding: Wd('riding', 0), war: Wd('war', 0), stop: Wd('Stop', 1), cattle: Wd('cattle', 2), stone: Wd('stone', 2),
    women: Wd('Women', 3), beside: Wd('beside', 3) };
  const a1b = t.show - 0.05, a2 = t.riding - 0.1, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  // A1 · HOOK: rush into the dusty stone, the lamp flares, dust blows off
  add({ id: 'a1-rush', at: 0, cam: [600, 800], zoom: 0.05, note: 'dark shrine of stone blocks: the camera rushes into a dusty grey hero stone, the oil lamp at bottom-left flares with a gold burst + shake, dust streams off sideways and the carved riders and horses come out under warm raking light', draw: (lt) => {
    a1Rush(lt); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0, 'whoosh', { gain: 0.8 }); cue(0.08, 'chisel', { gain: 0.4 });

  // A1b · extreme close: carved horse head + small raised blade, raking light sweeps
  add({ id: 'a1b-detail', at: a1b, cam: [540, 820], zoom: 0.08, note: 'extreme close on the carved relief: a horse head and a rider raising a small blade upward, lichen specks, a warm raking lamp light sweeps left to right across the granite', draw: (lt, d) => {
    shrineBack(lt);
    const k = eio(clamp(lt / d));
    heroStone(lt, { panel: 'women', x: 540 + 150 * 2.7, y: 820 + 40 * 2.7, s: 2.7, dust: 0.2, light: { x: lerp(-100, 1100, k), y: 760, r: 760, a: 1 } });
    P.flash(0.3 * (1 - clamp(lt / 0.2)), '#1A1412');
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(a1b, 'whoosh', { gain: 0.55 });

  // A2 · alive: three riders in colour under a blood-orange sky
  add({ id: 'a2-alive', at: a2, cam: [540, 1000], zoom: 0.05, note: 'flash cut: the same three riders now in living gouache colour (maroon on bay, indigo + gold under the saffron fringed parasol on grey, green on bay), small blades up, gallop right across a blood-orange banded sky over dark boulder silhouettes, dust trails (WOMEN AT WAR?)', draw: (lt) => {
    bloodSky(lt);
    const R = [[330, 1210, 0.82, MAROON, false, 0.4], [830, 1190, 0.78, GREEN, false, 2.1], [560, 1340, 1.0, INDIGO, true, 1.0]];
    R.forEach(([x, y, s, c, u, ph]) => {
      const xx = x + lt * 30 + Math.sin(lt * 2 + ph) * 12;
      dustTrail(xx, y, s, lt, ph);
      ell(xx, y + 4, 150 * s, 14 * s, 'rgba(20,8,8,0.45)');
      drawRider(xx, y, s, lt, { col: c, umbrella: u, gallop: 1.05, phase: ph });
    });
    P.flash(0.75 * (1 - clamp(lt / 0.22)), '#F6ECD2');
    P.tag('WOMEN AT WAR?', 540, 330, lt, t.war - a2 - 0.05, { size: 80, bg: INDIGO, rot: -0.05 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.5 }); cue(a2 + 0.05, 'drum', { gain: 0.45 }); cue(t.war, 'pop', { gain: 0.5 });

  // A3 · mini map over the Krishnagiri poster + STOP 23 / 38
  const miniD = t.stop - 0.05 - a3;
  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Krishnagiri 23 / 38) over a Krishnagiri travel poster: pale hot sky to saffron, violet far hills, huge rounded pink-grey granite boulder hills, dark olive tamarind trees, red earth, gold grass; STOP 23 / 38 ticket', draw: (lt) => {
    boulderLand(lt, { pan: lt * 20 });
    P.flash(0.5 * (1 - clamp((lt - miniD + 0.2) / 0.35)), '#1A1412');
    drawMini(ctx, TNS.TN, { ep: 23, lt, d: miniD, w: 620, h: 780, y: 740 });
    P.ticket(790, 1280, lt, t.stop - a3 - 0.1, 23);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(a3 + 0.05, 'sparkle', { gain: 0.5 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  // A4 · map zoom
  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Krishnagiri (ep 23)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 23, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  // A5 · cattle country, a hero stone rises
  add({ id: 'a5-cattle', at: a5, cam: [540, 1100], zoom: 0.035, note: 'golden hour between huge granite boulder hills: humped cream and grey zebu graze in gold grass, a faceless herder in a cream turban leans on a staff, slow pan; on "stone" a grey hero stone (shield-and-spear man, cattle) rises out of the grass in the right foreground with a gold burst (CATTLE COUNTRY, HERO STONE)', draw: (lt, d) => {
    cattleScene(lt, d, t.stone - a5);
    P.tag('CATTLE COUNTRY', 540, 300, lt, t.cattle - a5, { size: 70, bg: EARTH, rot: -0.04 });
    P.tag('HERO STONE', 760, 520, lt, t.stone - a5 + 0.2, { size: 70, bg: '#55524E', rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a5, 'slide', { gain: 0.35 }); cue(t.cattle, 'pop', { gain: 0.5 }); cue(t.stone, 'thud', { gain: 0.9 }); cue(t.stone + 0.2, 'pop', { gain: 0.45 });

  // A6 · women beside the dead
  add({ id: 'a6-beside', at: a6, cam: [540, 900], zoom: 0.03, note: 'close on a weathered grey hero stone in warm daylight: carved shield-and-spear man over carved cattle; slow push down and across to the small carved woman standing beside him (WOMEN, BESIDE THE DEAD)', draw: (lt, d) => {
    boulderLand(lt, { sun: [880, 300, 120], y: 1000 });
    const k = eio(clamp(lt / d)), s = 1.75;
    const cx = lerp(-40, 110, k), cy = lerp(-60, 60, k);
    heroStone(lt, { panel: 'man', x: 540 - cx * s, y: 860 - cy * s, s, light: { x: 380, y: 520, r: 1300, a: 0.45 } });
    P.tag('WOMEN', 540, 230, lt, t.women - a6 + 0.05, { size: 76, bg: MAROON, rot: -0.04 });
    P.tag('BESIDE THE DEAD', 540, 1330, lt, t.beside - a6, { size: 64, bg: '#55524E', rot: 0.03 });
    P.vignette(0.3); P.grain(); P.border();
  } });
  cue(a6, 'chisel', { gain: 0.4 }); cue(t.women + 0.05, 'pop', { gain: 0.5 }); cue(t.beside, 'tock', { gain: 0.6 });
}
