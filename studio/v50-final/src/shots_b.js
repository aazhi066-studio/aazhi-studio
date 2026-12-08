// Part B: lines 4-7 (L(4) .. L(8)).  AAZHI 38 #18 Namakkal (Valvil Ori of the Kolli Hills).
// b1 a blank palm-leaf manuscript (abstract ink strokes only) lifts away to a wide misty Kolli forest; five flat cut-paper animals
//    recede in a diagonal line from near-left (elephant, big) to far-right (iguana, small); the single gold arrow streak flies
//    through all five, each lights gold at its word (A SANGAM POEM SAYS).
// b2 crimson-amber sky: a row of tall faceless Chera silhouettes on the far western ridge (left) looks across at the blue-green
//    Kolli Hills (right: waterfall ribbon, hairpin road) (CHERA KINGS / WANTED KOLLI).
// b3 misty Kolli ridges; Ori (faceless, long bow) small on a near ledge; at 'rival' a crimson-edged spear rises over the far
//    ridge crest and the light cools (LEGEND SAYS).
// b4 dusk: Kari (faceless, spear, crimson edge-light) on the ridge above; below, the row of SEVEN clay lamps on the dark stone
//    ledge (x 150..930, ledge y 1180); at 'Kari' a gust bends Ori's 4th lamp and it blows OUT, a smoke thread rises (KARI). Hold to L(8).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const R1 = '#2E5E4E', R2 = '#3F7A5E', R3 = '#6FA27F', MIST = '#CFE0D6', FALLS = '#E8F1F2', FOREST = '#1F3B2F';
const PADDY = '#9BBF6A', ROAD = '#E9DDBF';
const ORI = '#16222A', STRING = '#E8B04A', WRAP = '#4F8A5B';
const KARI = '#2A1A1E', KEDGE = '#B8323A', CHERA_SKY = '#C9673E';
const CLAY = '#A0522D', FLAME = '#F5C66B', LEAF = '#D8C08A';
const ANIMAL = '#22332B';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
// steep layered Kolli ridge band from y down (sharper peaks than P.hills)
function ridge(y, col, seed, amp = 120, step = 24) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += step) {
    const s = Math.sin(x * 0.0055 + seed) * 0.6 + Math.sin(x * 0.013 + seed * 3.1) * 0.3 + Math.sin(x * 0.031 + seed * 7) * 0.1;
    ctx.lineTo(x, y - amp * (0.5 + 0.5 * s));
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function ridgeY(x, y, seed, amp = 120) {
  const s = Math.sin(x * 0.0055 + seed) * 0.6 + Math.sin(x * 0.013 + seed * 3.1) * 0.3 + Math.sin(x * 0.031 + seed * 7) * 0.1;
  return y - amp * (0.5 + 0.5 * s);
}
function mistBand(y, h, lt, a = 0.55, col = '207,224,214') {
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},1)`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(-300 + Math.sin(lt * 0.4 + y) * 30, y - h, W + 600, h * 2); ctx.restore();
}
// jackfruit / pepper forest canopy: a band of round crowns
function canopy(y, col, seed, r = 46, lt = 0) {
  ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  for (let i = 0; i < 30; i++) {
    const x = -120 + i * 46 + rnd(i + seed) * 20, rr = r * (0.7 + rnd(i * 3 + seed) * 0.6);
    disc(x + Math.sin(lt * 0.8 + i) * 2, y + 10 - rr * 0.5, rr, col);
  }
}

// ---------- cut-paper animal silhouettes (feet at y = 0, facing right, local units) ----------
function elephant() {
  oval(0, -150, 150, 98, ctx.fillStyle);
  const c = ctx.fillStyle;
  for (const lx of [-112, -62, 42, 92]) ctx.fillRect(lx, -100, 40, 100);
  disc(132, -168, 70, c);
  ctx.save(); ctx.globalAlpha = 0.35; oval(92, -160, 44, 62, '#000', -0.2); ctx.restore(); ctx.fillStyle = c;
  ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(170, -150); ctx.quadraticCurveTo(215, -90, 196, -14); ctx.stroke();
  ctx.strokeStyle = '#EFE3C6'; ctx.globalAlpha *= 0.85; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(168, -128); ctx.quadraticCurveTo(200, -110, 214, -126); ctx.stroke(); ctx.globalAlpha /= 0.85; ctx.strokeStyle = c;
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-145, -170); ctx.quadraticCurveTo(-170, -120, -160, -80); ctx.stroke();
}
function tiger() {
  const c = ctx.fillStyle;
  oval(0, -78, 112, 42, c); disc(118, -96, 36, c);
  poly([[100, -124], [106, -146], [120, -128]], c); poly([[126, -128], [140, -144], [142, -122]], c);
  oval(146, -86, 18, 12, c);
  for (const lx of [-88, -52, 52, 84]) ctx.fillRect(lx, -60, 22, 60);
  ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-104, -88); ctx.quadraticCurveTo(-160, -100, -150, -160); ctx.stroke();
}
function deer(spots) {
  const c = ctx.fillStyle;
  oval(0, -112, 72, 32, c);
  poly([[40, -128], [62, -190], [84, -184], [70, -118]], c);
  oval(84, -192, 30, 16, c, 0.3);
  poly([[64, -204], [58, -224], [74, -208]], c);
  for (const lx of [-54, -36, 38, 54]) ctx.fillRect(lx, -90, 11, 90);
  ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(74, -204); ctx.lineTo(70, -262); ctx.moveTo(71, -236); ctx.lineTo(52, -258); ctx.moveTo(70, -250); ctx.lineTo(88, -272); ctx.stroke();
  oval(-72, -124, 10, 6, c, -0.6);
  if (spots) { for (let i = 0; i < 9; i++) disc(-46 + i * 11 + (i % 2) * 4, -118 + (i % 3) * 9, 4.5, spots); }
}
function boar() {
  const c = ctx.fillStyle;
  oval(0, -52, 74, 40, c);
  poly([[50, -76], [112, -44], [108, -30], [54, -28]], c);
  for (let i = 0; i < 8; i++) poly([[-50 + i * 13, -86], [-44 + i * 13, -104 + (i % 2) * 6], [-38 + i * 13, -86]], c);
  poly([[52, -82], [62, -100], [70, -80]], c);
  for (const lx of [-50, -30, 30, 48]) ctx.fillRect(lx, -24, 14, 24);
  ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-72, -58); ctx.quadraticCurveTo(-86, -60, -84, -40); ctx.stroke();
}
function iguana() {
  const c = ctx.fillStyle;
  oval(0, -18, 52, 14, c); oval(58, -24, 20, 11, c, -0.15);
  poly([[-44, -20], [-160, -6], [-44, -10]], c);
  for (let i = 0; i < 7; i++) poly([[-30 + i * 11, -30], [-25 + i * 11, -42], [-20 + i * 11, -30]], c);
  ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, -10); ctx.lineTo(40, 0); ctx.moveTo(-26, -10); ctx.lineTo(-36, 0); ctx.moveTo(22, -12); ctx.lineTo(14, 0); ctx.moveTo(-20, -12); ctx.lineTo(-10, 0); ctx.stroke();
}
const ANIMALS = [elephant, tiger, deer, boar, iguana];
// light: 0 dark cut paper .. 1 gold
function animal(i, x, y, s, light, lt) {
  const col = P.mix(ANIMAL, '#E9B850', light);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // paper shadow (cut-paper offset)
  ctx.save(); ctx.translate(8, 6); ctx.globalAlpha = 0.28; ctx.fillStyle = '#0B1712'; ANIMALS[i](null); ctx.restore();
  ctx.fillStyle = col; ANIMALS[i](i === 2 ? P.mix('#3D5246', '#FFF0B8', light) : null);
  ctx.restore();
}

// ---------- palm-leaf manuscript (blank: abstract ink strokes only, no letters) ----------
function palmLeaf(x, y, w, h, ink) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 12, -h / 2 + 14, w, h, h / 2); ctx.fill();
  ctx.fillStyle = LEAF; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = '#C4A86F'; ctx.fillRect(-w / 2 + 40, -h / 2 + 8, w - 80, 5); ctx.fillRect(-w / 2 + 40, h / 2 - 13, w - 80, 5);
  disc(-w * 0.3, 0, 11, '#5B4A2E'); disc(w * 0.3, 0, 11, '#5B4A2E');
  // abstract wavy ink strokes drawing on (ink 0..1)
  ctx.strokeStyle = '#3B2E1E'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let r = 0; r < 3; r++) {
    const yy = -h * 0.25 + r * h * 0.25, x0 = -w / 2 + 70, x1 = w / 2 - 70, xe = lerp(x0, x1, clamp(ink * 1.4 - r * 0.2));
    if (xe <= x0) continue;
    ctx.beginPath(); ctx.moveTo(x0, yy);
    for (let xx = x0; xx <= xe; xx += 8) { if (Math.abs(xx + w * 0.3) < 22 || Math.abs(xx - w * 0.3) < 22) { ctx.moveTo(xx + 8, yy); continue; } ctx.lineTo(xx, yy + Math.sin(xx * 0.09 + r) * 5 + Math.sin(xx * 0.23) * 3); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- people (faceless) ----------
function ori(x, y, s, lt, o = {}) {
  // long bow held upright in the left (front) hand, taller than the man
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = ORI; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(70, -420); ctx.quadraticCurveTo(150, -210, 70, 10); ctx.stroke();
  ctx.strokeStyle = STRING; ctx.globalAlpha = 0.85; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(70, -420); ctx.lineTo(70, 10); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  P.person(x, y, s, { col: ORI, flip: o.flip, t: lt });
  // leaf-green wrap edge at the waist
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = WRAP; ctx.fillRect(-46, -158, 92, 12); ctx.restore();
}
function kari(x, y, s, lt, edge = 1) {
  if (edge > 0) { ctx.save(); ctx.globalAlpha = edge; P.person(x - 6 * s, y - 4 * s, s * 1.02, { col: KEDGE, spear: true, t: lt }); ctx.restore(); }
  P.person(x, y, s, { col: KARI, spear: true, t: lt });
  // crimson edge-light along the spear shaft and blade
  if (edge > 0) {
    ctx.save(); ctx.globalAlpha = edge; ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = KEDGE; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(47, -80); ctx.lineTo(55, -356); ctx.lineTo(62, -410); ctx.stroke(); ctx.restore();
  }
}
// the rival's spear alone (rising over a ridge), tip at (x, y), crimson edge-light
function spear(x, y, len, rot = 0.04) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (const [dx, col, wd] of [[-5, KEDGE, 14], [0, KARI, 10]]) {
    ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(dx, 80); ctx.lineTo(dx, len); ctx.stroke();
    poly([[dx, 0], [dx + 22, 50], [dx + 8, 90], [dx - 8, 90], [dx - 22, 50]], col);
  }
  ctx.restore();
}

// ---------- the seven clay lamps (same row as A line 3 and C line 8) ----------
const LAMP_X = [150, 280, 410, 540, 670, 800, 930], LEDGE_Y = 1180;
function ledge(lt) {
  ctx.fillStyle = '#2B2A30'; ctx.fillRect(-300, LEDGE_Y, W + 600, 260);
  ctx.fillStyle = '#3A3940'; ctx.fillRect(-300, LEDGE_Y, W + 600, 14);
  ctx.fillStyle = '#1E1D22'; ctx.fillRect(-300, LEDGE_Y + 140, W + 600, 160);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-40 + i * 150 + rnd(i) * 40, LEDGE_Y + 20, 4, 118); }
}
// lamp at (x, ledge). flame 0..1 (0 = out), bend = gust lean, bright = Ori's extra brightness
function lamp(x, lt, o = {}) {
  const y = LEDGE_Y, fl = o.flame ?? 1, bend = o.bend || 0, br = o.bright || 0;
  if (fl > 0) glow(x, y - 60, 120 + br * 50, '245,198,107', (0.35 + br * 0.2) * fl);
  // bowl: shallow boat shape with a pinched spout to the right
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 52, 9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = CLAY; ctx.beginPath(); ctx.moveTo(x - 46, y - 26); ctx.quadraticCurveTo(x - 40, y + 2, x, y + 2); ctx.quadraticCurveTo(x + 34, y + 2, x + 52, y - 30); ctx.lineTo(x + 30, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7A3E22'; ctx.beginPath(); ctx.ellipse(x - 6, y - 26, 38, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#C46A3C'; ctx.fillRect(x - 40, y - 24, 30, 3);
  // wick
  ctx.fillStyle = '#2A1A10'; ctx.fillRect(x + 36, y - 40, 5, 12);
  if (fl > 0) {
    const fx = x + 38, fy = y - 40, fh = (58 + br * 12) * fl, fw = 14 * fl, flick = Math.sin(lt * 13 + x) * 0.06 + Math.sin(lt * 7.3 + x * 0.3) * 0.04, lean = bend + flick;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean);
    ctx.fillStyle = FLAME; ctx.beginPath(); ctx.moveTo(0, -fh); ctx.quadraticCurveTo(fw * 1.6, -fh * 0.35, 0, 0); ctx.quadraticCurveTo(-fw * 1.6, -fh * 0.35, 0, -fh); ctx.fill();
    ctx.fillStyle = '#FFF2C8'; ctx.beginPath(); ctx.moveTo(0, -fh * 0.55); ctx.quadraticCurveTo(fw * 0.7, -fh * 0.2, 0, 0); ctx.quadraticCurveTo(-fw * 0.7, -fh * 0.2, 0, -fh * 0.55); ctx.fill();
    ctx.restore();
  }
}
function smoke(x, y, lt, a = 1, len = 260) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * 0.7; ctx.strokeStyle = '#B9B4B0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  for (let k = 1; k <= 24; k++) { const f = k / 24; ctx.lineTo(x + Math.sin(f * 6 + lt * 1.6) * 18 * f - f * 20, y - f * len); }
  ctx.stroke(); ctx.restore();
}

export function buildB(add, cue) {
  // ================= b1: palm leaf -> five animals, one gold arrow =================
  const b1 = L(4), tPoem = Wd('poem', 4), tOne = Wd('one', 4), tArrow = Wd('arrow', 4);
  const hits = ['elephant', 'tiger', 'deer', 'boar', 'iguana'].map((w) => Wd(w, 4));
  // receding diagonal: near-left elephant (big) -> far-right iguana (small); body centres lie on the arrow's path
  const AN = [[240, 1370, 0.92, 140], [520, 1160, 0.78, 78], [720, 1020, 0.68, 112], [850, 912, 0.66, 52], [935, 836, 0.62, 18]];
  const PATH = [[-160, 1325], ...AN.map(([x, y, s, c]) => [x, y - c * s]), [1200, 735]];
  const PT = [tArrow + 0.12, ...hits, hits[4] + 0.4];
  const head = (t) => {
    if (t <= PT[0]) return null;
    for (let i = 0; i < PT.length - 1; i++) {
      if (t <= PT[i + 1]) { const f = eio(clamp((t - PT[i]) / (PT[i + 1] - PT[i]))); return { seg: i, f, x: lerp(PATH[i][0], PATH[i + 1][0], f), y: lerp(PATH[i][1], PATH[i + 1][1], f) }; }
    }
    return { seg: PT.length - 2, f: 1, x: PATH[PATH.length - 1][0], y: PATH[PATH.length - 1][1] };
  };
  cue(b1 + 0.05, 'slide', { gain: 0.14 });
  cue(tArrow + 0.1, 'whoosh', { gain: 0.32 });
  hits.forEach((h, i) => cue(h + 0.02, 'thud', { gain: 0.12 + (4 - i) * 0.015 }));
  cue(hits[4] + 0.15, 'sparkle', { gain: 0.16 });
  add({ id: 'b1-poem-five-animals', at: b1, cam: [600, 1050], zoom: 0.035, note: 'a blank palm-leaf manuscript (abstract ink strokes, no letters) lifts away to a wide misty Kolli forest; five flat cut-paper animals recede in a line from near-left elephant to far-right iguana; one gold arrow streak flies through all five and each lights gold at its word (A SANGAM POEM SAYS)', draw: (lt, d, t) => {
    P.bg(lt, { bands: ['#DCE8E0', MIST, '#BFD6C9', '#A9C9B6'], sun: [800, 330, 110], sunCol: '#F6F1DE', horizon: 900 });
    ridge(560, R3, 1.3, 170); mistBand(560, 60, lt, 0.6);
    ridge(680, R2, 4.1, 150);
    // waterfall ribbon on the far ridge
    ctx.fillStyle = FALLS; ctx.globalAlpha = 0.85; ctx.fillRect(180, ridgeY(186, 680, 4.1, 150), 9, 230); ctx.globalAlpha = 1;
    mistBand(700, 50, lt, 0.5);
    ridge(790, R1, 2.2, 110);
    canopy(820, FOREST, 3, 40, lt);
    // forest floor plain receding (lighter far, darker near)
    poly([[-300, 860], [W + 300, 790], [W + 300, H + 300], [-300, H + 300]], '#2A4A38');
    poly([[-300, 1080], [W + 300, 960], [W + 300, H + 300], [-300, H + 300]], '#25402F');
    poly([[-300, 1300], [W + 300, 1130], [W + 300, H + 300], [-300, H + 300]], '#1F3528');
    // near ferns at the edges
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(i < 3 ? 40 + i * 30 : 980 + (i - 3) * 30, 1460); ctx.rotate((i < 3 ? -0.4 : 0.4) + Math.sin(lt + i) * 0.03); oval(0, -90, 18, 100, '#162A20'); ctx.restore(); }
    const h = head(t);
    // animals back (far) to front (near)
    for (let i = 4; i >= 0; i--) {
      const [x, y, s] = AN[i], k = clamp((t - hits[i]) / 0.25);
      if (k > 0) glow(x, y - AN[i][3] * s, 220 * s + 60, '245,198,107', 0.55 * k);
      animal(i, x, y, s, k, lt);
      P.burst(x, y - AN[i][3] * s, t, hits[i], { col: '#F5D27A', r: 170 * s + 40, n: 10 });
    }
    // the gold streak: passed path stays as a glowing thread, bright head + arrow
    if (h) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = PATH.slice(0, h.seg + 1).concat([[h.x, h.y]]);
      for (const [wd, col, a] of [[30, 'rgba(245,198,107,0.25)', 1], [12, '#F5C66B', 0.9], [4, '#FFF4CF', 1]]) {
        ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      }
      ctx.restore();
      if (h.f < 1 || h.seg < PATH.length - 2) {
        const [ax, ay] = PATH[h.seg], [bx, by] = PATH[h.seg + 1], ang = Math.atan2(by - ay, bx - ax);
        glow(h.x, h.y, 90, '255,226,150', 0.9);
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ang);
        poly([[34, 0], [-6, -14], [-6, 14]], '#FFE9A8');
        ctx.fillStyle = '#E8B04A'; ctx.fillRect(-90, -3, 90, 6);
        poly([[-90, 0], [-112, -14], [-100, 0], [-112, 14]], '#F5C66B');
        ctx.restore();
      }
    }
    // the blank palm leaf over a dim forest, lifting away on 'one'
    const off = P.inn(lt, tOne - b1 - 0.05, 0.6);
    if (off < 1) {
      ctx.save(); ctx.globalAlpha = 1 - off; ctx.fillStyle = FOREST; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      ctx.save(); ctx.globalAlpha = 1 - off * off;
      palmLeaf(540, 860 - off * 700, 900, 170, clamp((lt - (tPoem - b1)) / 0.6));
      ctx.restore();
    }
    P.tag('A SANGAM POEM SAYS', 540, 230, lt, 0.2, { bg: '#5B4A2E', size: 54 });
    P.grain(); P.border();
  } });

  // ================= b2: Chera row on the western ridge looking at Kolli =================
  const b2 = L(5), tChera = Wd('Chera', 5), tWant = Wd('wanted', 5);
  cue(b2 + 0.04, 'whoosh', { gain: 0.16 });
  cue(b2 + 0.2, 'swell', { gain: 0.14, dur: 2.0 });
  cue(tWant + 0.05, 'tock', { gain: 0.2 });
  add({ id: 'b2-chera-ridge', at: b2, cam: [420, 900], zoom: 0.035, note: 'crimson-amber sky; a row of tall faceless Chera silhouettes stands on the far western ridge (left) looking across at the blue-green Kolli Hills on the right (waterfall ribbon, pale hairpin road, terraced paddy, mist) (CHERA KINGS / WANTED KOLLI)', draw: (lt, d, t) => {
    P.bg(lt, { bands: ['#7E3B36', '#A84E3A', CHERA_SKY, '#E08A52', '#EFB56E'], sun: [250, 760, 130], sunCol: '#F6D08A', horizon: 1000 });
    // Kolli hills (blue-green layers fading into mist, mostly right)
    ctx.save();
    ridge(820, R3, 0.4, 260, 20); mistBand(830, 60, lt, 0.5, '233,200,170');
    ridge(960, R2, 2.7, 220, 20);
    // waterfall ribbon + hairpin road on the near Kolli face
    ctx.fillStyle = FALLS; ctx.globalAlpha = 0.9; ctx.fillRect(842, ridgeY(846, 960, 2.7, 220) + 10, 8, 300); ctx.globalAlpha = 1;
    ridge(1110, R1, 5.3, 170, 20);
    ctx.strokeStyle = ROAD; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath();
    const rx = [640, 760, 650, 770, 660, 780, 680], ry0 = 1440;
    rx.forEach((x, i) => (i ? ctx.lineTo(x, ry0 - i * 52) : ctx.moveTo(x, ry0))); ctx.stroke();
    // terraced paddy on the plateau shoulder
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? PADDY : '#8DB060'; ctx.fillRect(860 + i * 6, 1080 + i * 22, 220, 18); }
    ctx.restore();
    // crimson-amber light spilling over the Kolli hills as they look (the want)
    ctx.save(); ctx.globalAlpha = 0.16 * P.inn(lt, tWant - b2, 0.8); ctx.fillStyle = CHERA_SKY; ctx.fillRect(-300, 600, W + 600, H); ctx.restore();
    // western ridge (left, dark plum-rust, sloping down to the right) with the Chera row on its crest
    ctx.fillStyle = '#4A2426'; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 760); ctx.lineTo(40, 745); ctx.quadraticCurveTo(260, 730, 400, 800); ctx.quadraticCurveTo(520, 880, 560, 1000); ctx.quadraticCurveTo(600, 1150, 640, H + 300); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 64, y = 745 + (i === 4 ? 8 : 0), s = 0.36 + (i === 2 ? 0.02 : 0);
      const k = P.inn(lt, 0.1 + i * 0.12, 0.5);
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, y + 300); ctx.clip();
      P.person(x, y + (1 - k) * 60, s, { col: '#24141A', t: lt + i, spear: i === 0 || i === 4 });
      ctx.restore();
    }
    // near dark plain at the foot (Namakkal ochre, in shadow)
    poly([[-300, 1330], [W + 300, 1290], [W + 300, H + 300], [-300, H + 300]], '#8E6A3E');
    P.tag('CHERA KINGS', 300, 300, lt, tChera - b2, { bg: '#7A2A22', size: 60 });
    P.tag('WANTED KOLLI', 720, 430, lt, tWant - b2, { bg: R1, size: 54, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ================= b3: a spear rises over the ridge =================
  const b3 = L(6), tLeg = Wd('Legend', 6), tRival = Wd('rival', 6);
  cue(b3 + 0.04, 'whoosh', { gain: 0.16 });
  cue(tRival + 0.02, 'rumble', { gain: 0.16, dur: 1.8 });
  cue(tRival + 0.3, 'zip', { gain: 0.12 });
  add({ id: 'b3-spear-rises', at: b3, cam: [560, 900], zoom: 0.03, note: 'misty Kolli ridges in cooling light; Ori (faceless, long bow, leaf-green wrap) small on a near rock ledge, back to us, facing the far ridge; at "rival" a crimson-edged spear rises over the far ridge crest and the light goes cold (LEGEND SAYS)', draw: (lt, d, t) => {
    const cold = P.inn(lt, tRival - b3, 1.0);
    P.bg(lt, { bands: [P.mix('#B9CFC7', '#5E6A78', cold), P.mix(MIST, '#7D8792', cold), P.mix('#DCE6DC', '#A3A6A8', cold)], sun: null, horizon: 900 });
    ridge(620, P.mix(R3, '#5E7A72', cold), 6.2, 160); mistBand(640, 60, lt, 0.5);
    // far ridge crest where the spear appears
    const crestY = ridgeY(700, 800, 1.1, 180);
    // spear rises from behind the crest
    const up = P.inn(lt, tRival - b3, 0.9);
    if (up > 0) {
      glow(700, crestY - 40, 260, '184,50,58', 0.35 * up);
      spear(700, crestY + 40 - up * 300, crestY + 200, 0.05);
    }
    ridge(800, P.mix(R2, '#3E544E', cold), 1.1, 180);
    mistBand(860, 50, lt, 0.45);
    ridge(1000, P.mix(R1, '#24353A', cold), 3.6, 120);
    canopy(1030, FOREST, 7, 38, lt);
    // near rock ledge, Ori small, back to camera, facing the far ridge
    poly([[-300, 1420], [-300, 1240], [120, 1205], [330, 1222], [420, 1280], [460, 1420]], '#14231C');
    ori(230, 1214, 0.62, lt);
    P.tag('LEGEND SAYS', 540, 250, lt, tLeg - b3 + 0.05, { bg: '#5B4A2E', size: 60 });
    P.grain(); P.border();
  } });

  // ================= b4: Kari on the ridge, Ori's lamp blows out =================
  const b4 = L(7), tKari = Wd('Kari', 7);
  cue(b4 + 0.04, 'whoosh', { gain: 0.14 });
  cue(tKari - 0.05, 'whoosh', { gain: 0.12 });
  cue(tKari + 0.12, 'thud', { gain: 0.18 });
  add({ id: 'b4-kari-lamp-out', at: b4, cam: [540, 1000], zoom: 0.03, note: 'dusk-dark: Kari, a faceless silhouette with a long spear and crimson edge-light, stands on the ridge above; below, the row of seven clay lamps on the dark stone ledge (Ori\'s 4th slightly brighter with a tiny bow shadow); at "Kari" a gust bends Ori\'s flame and it blows OUT, a thin smoke thread rises (KARI). Holds to L(8).', draw: (lt, d, t) => {
    P.bg(lt, { bands: ['#151A2A', '#1E2236', '#2C2438', '#4A2A36'], sun: null, horizon: 1000 });
    for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(246,236,210,${0.25 + 0.25 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 5) * W, rnd(i + 55) * 520 + 80, 3, 3); }
    // crimson glow behind the ridge crest
    glow(560, 760, 460, '184,50,58', 0.32);
    ridge(860, '#1D2A2A', 2.4, 120);
    // Kari on the crest
    const ky = ridgeY(560, 860, 2.4, 120) + 6;
    kari(560, ky, 0.85, lt, 0.95);
    ridge(1000, '#141C1D', 5.1, 70);
    // dark wall behind the ledge
    ctx.fillStyle = '#17161B'; ctx.fillRect(-300, 1060, W + 600, 140);
    ledge(lt);
    // gust: Ori's lamp bends then dies; neighbours waver a little
    const gust = clamp((t - (tKari - 0.15)) / 0.35), out = clamp((t - tKari - 0.1) / 0.25);
    LAMP_X.forEach((x, i) => {
      if (i === 3) {
        // tiny bow-shape shadow behind Ori's lamp
        ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 6, LEDGE_Y - 140); ctx.quadraticCurveTo(x + 40, LEDGE_Y - 80, x - 6, LEDGE_Y - 20); ctx.stroke();
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 6, LEDGE_Y - 140); ctx.lineTo(x - 6, LEDGE_Y - 20); ctx.stroke(); ctx.restore();
        lamp(x, lt, { flame: 1 - eo(out), bend: -0.9 * Math.sin(Math.PI * gust * 0.5), bright: 1 });
        if (out > 0) smoke(x + 38, LEDGE_Y - 44, lt, clamp(out * 2) * (0.6 + 0.4 * Math.sin(lt * 2)), 90 + 110 * clamp((t - tKari) / 1.4));
      } else {
        const w = gust > 0 && gust < 1 ? -0.3 * Math.sin(Math.PI * gust) * (1 - Math.abs(i - 3) * 0.2) : 0;
        lamp(x, lt, { bend: w });
      }
    });
    P.tag('KARI', 540, 230, lt, tKari - b4 + 0.05, { bg: KEDGE, size: 72 });
    P.vignette(0.35); P.grain(); P.border();
  } });
}
