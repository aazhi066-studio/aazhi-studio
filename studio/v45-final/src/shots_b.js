// Part B: lines 2-7 (L(2) .. L(8)).  AAZHI 38 #13 Tiruvarur, the bell of justice (LEGEND).
// b1 warm saffron day: the flat terracotta-and-cream Chola palace gateway; the faceless king (tiger-orange veshti, gold band
//    crown) from behind; two workers on teak stands lift the plain bronze bell onto the teak beam, the jute rope unfurls
//    (LEGEND SAYS small tag, BELL OF JUSTICE title, soft bell).
// b2 wide gate with the bell hung: a slow line of small faceless ordinary people (farmer with a hoe, old woman with a stick,
//    potter with a pot) pass and the farmer lifts a hand to the rope (ANYONE WRONGED); a cream cow wanders into the line and
//    stops under the bell looking up (EVEN AN ANIMAL).
// b3 one take down the wide temple street: the prince (turquoise, gold sash) races his small teak chariot behind a dark horse
//    away up the road, palms rushing past, dust (THE PRINCE, drum); the dust thins: the chariot is far away and the cow stands
//    ALONE mid-street, head low (A CALF; the calf is never shown); the light turns to dusk and she walks slowly toward the
//    far palace gate (THE MOTHER).
// b4 dusk close at the gate: the cow's horned head pulls the jute rope down, the bell swings hard, burst + gouache sound rings
//    across the frame (bell); dissolve to night: the king from behind on a dark teal terrace, faint rings still passing, he
//    lowers his head (JUSTICE tag, heartbeat).
// b5 night courtyard: slow push toward the prince's EMPTY teak chariot parked, unhitched, pole on the ground, dust settling in
//    a pool of lamplight (HIS OWN SON); calm hold through the pause.
// b6 extreme low on the temple street in deep teal shadow: the SAME big spoked wheel starts to roll toward camera, slow and
//    heavy (THE SAME WHEELS, low rumble); far up the street the king in a shaft of light turns his back; then near-black teal
//    with one big gouache sound ring (low thud) until L(8). Nothing else.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const KING = '#C8642A', CROWN = '#D9A94A', SKIN = '#6B3A24';
const PRINCE = '#4FA3A0';
const COW = '#EDE4D3', COW_SH = '#D3C6AE', COW_DK = '#B8A98E', HORN = '#8C7A5E';
const BELL = '#B9822E', BELL_DK = '#87591C', BELL_HI = '#E2B566';
const TEAK = '#5A3A22', TEAK_DK = '#3C2614', IRON = '#2A292D';
const JUTE = '#C9A86A', JUTE_DK = '#9C7E48';
const TERRA = '#B85A34', TERRA_DK = '#843D20', GCREAM = '#F0E0BF', WALL = '#DDBB88';
const HORSE = '#3A2A20';
const NIGHT_T = '#14303A', DUSK_O = '#E07A3A';
const DAY_S = ['#F8DF98', '#F4C96C', '#EFB04E', '#E99A40'];
const DUSK_S = ['#2C4A52', '#7A5A4C', '#C8703A', '#E07A3A'];
const NIGHT_S = ['#0B1C23', '#122932', '#173640', '#1F4450'];
const SHADOW_S = ['#0C1D24', '#122A33', '#18343C', '#1F3D44'];

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
const bandsMix = (a, b, k) => a.map((c, i) => P.mix(c, b[i], k));
// one wobbly gouache sound ring
function ring(x, y, r, a, col = '#F3C27A', w = 22) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 90; i++) {
    const an = (i / 90) * TAU, rr = r + Math.sin(an * 5 + r * 0.013) * w * 0.3 + Math.sin(an * 11) * w * 0.12;
    const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  ctx.globalAlpha *= 0.4; ctx.lineWidth = w * 0.35; ctx.beginPath(); ctx.arc(x, y, r + w * 1.3, 0, TAU); ctx.stroke();
  ctx.restore();
}
// rings pulsing out from t0
function rings(x, y, lt, t0, o = {}) {
  const n = o.n ?? 3, gap = o.gap ?? 0.3, life = o.life ?? 1.4, R = o.R ?? 1100, r0 = o.r0 ?? 60;
  for (let i = 0; i < n; i++) {
    const k = (lt - t0 - i * gap) / life; if (k < 0 || k > 1) continue;
    ring(x, y, r0 + R * eo(k), (1 - k) * (o.a ?? 1), o.col, (o.w ?? 24) * (1 - k * 0.5));
  }
}

// ---------- local shapes ----------
// The bell of justice: large plain bronze bell (no writing, no symbol). Pivot (x,y) = top hanger. Height ~290*s.
function bell(x, y, s, ang = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.strokeStyle = IRON; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 12, 16, 0, TAU); ctx.stroke();
  const ca = o.clap ?? -ang * 0.6;
  ctx.save(); ctx.translate(0, 70); ctx.rotate(ca); ctx.strokeStyle = IRON; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 205); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-44, 28); ctx.quadraticCurveTo(-78, 32, -80, 120); ctx.quadraticCurveTo(-82, 200, -124, 250); ctx.lineTo(-128, 268);
  ctx.lineTo(128, 268); ctx.lineTo(124, 250); ctx.quadraticCurveTo(82, 200, 80, 120); ctx.quadraticCurveTo(78, 32, 44, 28); ctx.closePath();
  ctx.fillStyle = BELL; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.globalAlpha = 0.55; ctx.fillStyle = BELL_HI; ctx.fillRect(-66, 20, 26, 260); ctx.fillRect(-30, 20, 9, 260);
  ctx.globalAlpha = 0.5; ctx.fillStyle = BELL_DK; ctx.fillRect(48, 20, 90, 260);
  ctx.globalAlpha = 1; ctx.fillStyle = BELL_DK; ctx.fillRect(-140, 78, 280, 9); ctx.fillRect(-140, 222, 280, 11);
  ctx.restore();
  ctx.fillStyle = BELL_DK; ctx.fillRect(-128, 252, 256, 16);
  ctx.beginPath(); ctx.ellipse(0, 29, 45, 9, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(0, 70); ctx.rotate(ca); disc(0, 212, 19, IRON); ctx.restore();
  ctx.restore();
}
// world position of the clapper ball (where the bell-rope ties on)
function bellTip(x, y, s, ang) { const ca = -ang * 0.6, a2 = ang + ca; return [x - Math.sin(ang) * 70 * s - Math.sin(a2) * 212 * s, y + Math.cos(ang) * 70 * s + Math.cos(a2) * 212 * s]; }
// plain jute bell-rope from (x0,y0) to (x1,y1) with a sag/sway; ends in a short frayed tassel
function rope(x0, y0, x1, y1, sway = 0, w = 12, tassel = true) {
  const mx = (x0 + x1) / 2 + sway, my = (y0 + y1) / 2;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = JUTE; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = JUTE_DK; ctx.lineWidth = w * 0.35; ctx.setLineDash([w * 0.9, w * 0.9]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); ctx.setLineDash([]);
  if (tassel) {
    const a = Math.atan2(y1 - my, x1 - mx);
    ctx.strokeStyle = JUTE; ctx.lineWidth = w * 0.4;
    for (let i = -2; i <= 2; i++) { const aa = a + i * 0.13; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.cos(aa) * w * 3, y1 + Math.sin(aa) * w * 3); ctx.stroke(); }
    ctx.fillStyle = JUTE_DK; ctx.beginPath(); ctx.arc(x1, y1, w * 0.75, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// flat terracotta-and-cream Chola palace gateway, teak beam across the opening. y = ground. Returns the bell hook point.
function gate(x, y, s, o = {}) {
  const tint = o.tint || null, k = o.k ?? 0, c = (col) => (tint ? P.mix(col, tint, k) : col);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = c(WALL); ctx.fillRect(-1100, -380, 2200, 380);
  ctx.fillStyle = c(TERRA); ctx.fillRect(-1100, -404, 2200, 28);
  for (let i = 0; i < 26; i++) { const cx = -1100 + i * 90; if (Math.abs(cx + 25) < 400) continue; ctx.fillRect(cx, -440, 50, 40); }
  ctx.fillStyle = c(TERRA_DK); ctx.fillRect(-1100, -40, 2200, 40);
  ctx.fillStyle = o.door || c('#4A2618'); ctx.fillRect(-190, -560, 380, 560);
  [-1, 1].forEach((sd) => {
    const px = sd * 270; ctx.fillStyle = c(GCREAM); ctx.fillRect(px - 80, -700, 160, 700);
    ctx.fillStyle = c(TERRA); for (let q = 0; q < 5; q++) ctx.fillRect(px - 88, -150 - q * 125, 176, 16);
    ctx.fillStyle = c(TERRA_DK); ctx.fillRect(px - 80, -24, 160, 24); ctx.fillRect(px + sd * 50 - 8, -690, 16, 650);
  });
  ctx.fillStyle = c(TERRA); ctx.fillRect(-370, -780, 740, 90); ctx.fillStyle = c(TERRA_DK); ctx.fillRect(-370, -702, 740, 14);
  ctx.fillStyle = c(GCREAM); ctx.fillRect(-330, -860, 660, 80);
  ctx.fillStyle = c(TERRA); ctx.fillRect(-290, -900, 580, 40); ctx.fillRect(-190, -940, 380, 40); ctx.fillRect(-90, -975, 180, 35);
  ctx.fillStyle = c(TEAK_DK); ctx.fillRect(-310, -592, 620, 44); ctx.fillStyle = c(TEAK); ctx.fillRect(-310, -600, 620, 38);
  ctx.fillStyle = IRON; ctx.fillRect(-7, -564, 14, 28);
  ctx.restore();
  return [x, y - 534 * s];
}
// the faceless king: tiger-orange silk veshti with a gold border, bare dark-bronze shoulders, plain gold band crown.
// y = feet, height ~380*s. bow 0..1 lowers the head; turn 1..-1 squeezes through 0 (turning round).
function king(x, y, s, o = {}) {
  const bow = o.bow || 0, turn = o.turn ?? 1, sk = o.skin || SKIN, ve = o.col || KING, cr = o.crown || CROWN;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (Math.abs(turn) < 0.04 ? 0.04 : turn), s);
  ctx.fillStyle = sk; ctx.fillRect(-42, -14, 30, 14); ctx.fillRect(12, -14, 30, 14);
  poly([[-54, -212], [54, -212], [64, -12], [-64, -12]], ve);
  ctx.fillStyle = cr; ctx.fillRect(-64, -38, 128, 12);
  ctx.strokeStyle = P.mix(ve, '#000000', 0.25); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(10, -200); ctx.lineTo(16, -40); ctx.stroke();
  poly([[-48, -205], [48, -205], [60, -288], [-60, -288]], sk);
  disc(-56, -280, 17, sk); disc(56, -280, 17, sk);
  ctx.strokeStyle = sk; ctx.lineCap = 'round'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.moveTo(-62, -278); ctx.lineTo(-70, -168); ctx.stroke(); ctx.beginPath(); ctx.moveTo(62, -278); ctx.lineTo(70, -168); ctx.stroke();
  poly([[-66, -292], [-32, -292], [42, -205], [8, -205]], ve);
  ctx.fillStyle = cr; ctx.fillRect(-54, -218, 108, 13);
  const hx = bow * 8, hy = -334 + bow * 26;
  ctx.fillStyle = sk; ctx.fillRect(-14, -310, 28, 26); disc(hx, hy, 36, sk);
  ctx.fillStyle = cr; ctx.fillRect(hx - 37, hy - 42, 74, 20); disc(hx - 22, hy - 44, 7, cr); disc(hx, hy - 47, 8, cr); disc(hx + 22, hy - 44, 7, cr);
  ctx.restore();
}
// spoked wooden chariot wheel with an iron rim. sx < 1 = seen at an angle.
function wheel(x, y, r, rot = 0, o = {}) {
  const wood = o.wood || TEAK, dk = o.dark || TEAK_DK, rim = o.rim || IRON;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.sx ?? 1, 1); ctx.rotate(rot);
  ctx.lineWidth = r * 0.06; ctx.strokeStyle = wood; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); ctx.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); ctx.stroke(); }
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = wood; ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, TAU); ctx.stroke();
  ctx.lineWidth = r * 0.03; ctx.strokeStyle = dk; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.stroke();
  ctx.lineWidth = r * 0.07; ctx.strokeStyle = rim; ctx.beginPath(); ctx.arc(0, 0, r * 0.97, 0, TAU); ctx.stroke();
  if (o.rimLight) { ctx.globalAlpha = o.rimLight; ctx.strokeStyle = '#E8A35A'; ctx.lineWidth = r * 0.02; ctx.beginPath(); ctx.arc(0, 0, r * 1.0, -2.6 - rot, -1.2 - rot); ctx.stroke(); ctx.globalAlpha = 1; }
  disc(0, 0, r * 0.2, dk); disc(0, 0, r * 0.1, rim);
  ctx.restore();
}
// flat dark horse silhouette galloping right. y = ground.
function horse(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = HORSE; ctx.strokeStyle = HORSE; ctx.lineCap = 'round';
  const bob = Math.sin(lt * 14) * 6;
  ctx.translate(0, bob);
  ctx.lineWidth = 16;
  [[-80, 0], [-55, 1.6], [70, 0.8], [95, 2.4]].forEach(([lx, ph]) => {
    const a = Math.sin(lt * 14 + ph) * 0.6; ctx.beginPath(); ctx.moveTo(lx, -170); const kx = lx + Math.sin(a) * 60, ky = -95; ctx.lineTo(kx, ky); ctx.lineTo(kx + Math.sin(a * 1.4) * 40, -16 - bob); ctx.stroke();
  });
  ctx.beginPath(); ctx.ellipse(0, -190, 125, 52, 0, 0, TAU); ctx.fill();
  poly([[80, -220], [120, -205], [175, -305], [140, -320]], HORSE);
  poly([[140, -322], [225, -282], [215, -258], [150, -278]], HORSE);
  poly([[130, -318], [145, -345], [155, -318]], HORSE);
  ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-120, -205); ctx.quadraticCurveTo(-175, -190 + Math.sin(lt * 9) * 15, -190, -130); ctx.stroke();
  ctx.restore();
}
// small Chola war chariot (dark teak, two big spoked wheels), side view facing right, with the prince standing in it.
function chariot(x, y, s, lt, spin, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  wheel(-30, -130, 128, spin * 0.9, { sx: 1, wood: TEAK_DK, dark: '#24170C' });
  ctx.strokeStyle = o.wood || TEAK; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, -150);
  if (o.parked) { ctx.quadraticCurveTo(220, -110, 340, -10); } else ctx.quadraticCurveTo(220, -170, 330, -215);
  ctx.stroke();
  if (!o.empty) P.person(-20, -150, 0.66, { col: PRINCE, sash: CROWN, pose: 'stand' });
  poly([[-150, -140], [110, -140], [128, -215], [86, -262], [-40, -250], [-150, -225]], o.wood || TEAK);
  ctx.fillStyle = o.dark || TEAK_DK; ctx.fillRect(-150, -160, 262, 18);
  ctx.fillStyle = o.gold || CROWN; ctx.fillRect(-60, -238, 150, 8);
  wheel(-10, -130, 130, spin, o.wood ? { wood: o.wood, dark: o.dark } : {});
  ctx.restore();
}
// flat cream Indian cow with a hump and short horns, side view facing right (flip = facing left). y = ground. Faceless.
// head 0 = level, 1 = low. walk = walking phase speed (0 = standing). Returns the world muzzle point.
function cow(x, y, s, o = {}) {
  const hl = o.head ?? 0, t = o.t || 0, wk = o.walk || 0, f = o.flip ? -1 : 1, col = o.col || COW, sh = o.shade || COW_SH;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  ctx.strokeStyle = sh; ctx.lineCap = 'round'; ctx.lineWidth = 26;
  [[-95, 0.0, sh], [80, 1.6, sh], [-70, 3.1, col], [105, 4.7, col]].forEach(([lx, ph, c]) => {
    const a = wk ? Math.sin(t * 5.5 + ph) * 0.28 : 0; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(lx, -120); ctx.lineTo(lx + Math.sin(a) * 60, -8); ctx.stroke();
    ctx.fillStyle = COW_DK; ctx.fillRect(lx + Math.sin(a) * 60 - 14, -14, 28, 14);
  });
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-140, -225, 270, 120, 55); ctx.fill();
  ctx.beginPath(); ctx.ellipse(70, -222, 46, 34, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(-30, -112, 90, 14, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-136, -205); ctx.quadraticCurveTo(-160 + Math.sin(t * 2) * 8, -150, -150, -80); ctx.stroke();
  ctx.fillStyle = COW_DK; ctx.beginPath(); ctx.ellipse(-150, -72, 9, 18, 0, 0, TAU); ctx.fill();
  const hx = 190, hy = lerp(-210, -95, hl), ha = lerp(0.35, 1.15, hl);
  poly([[100, -215], [128, -128], [hx - 10, hy + 28], [hx + 4, hy - 30]], col);
  poly([[96, -150], [140, -110], [hx - 20, hy + 40], [118, -140]], sh);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha);
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(28, 0, 60, 32, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(74, 2, 22, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-8, -30, 24, 10, -0.9, 0, TAU); ctx.fill();
  ctx.strokeStyle = HORN; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(4, -24); ctx.quadraticCurveTo(-4, -52, 14, -64); ctx.stroke();
  ctx.restore();
  ctx.restore();
  const mx = hx + Math.cos(ha) * 90, my = hy + Math.sin(ha) * 90;
  return [x + mx * s * f, y + my * s];
}
// far soft gopuram silhouette only (no deity, no flag)
function gopuram(x, y, s, col, a = 0.5) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = col;
  ctx.fillRect(-170, -120, 340, 120);
  for (let i = 0; i < 9; i++) { const w = 150 - i * 11; ctx.fillRect(-w, -120 - (i + 1) * 40, w * 2, 42); }
  ctx.beginPath(); ctx.roundRect(-70, -520, 140, 50, 24); ctx.fill();
  ctx.restore();
}
// flat temple-street house front
function house(x, y, w, h, col, roof, dk) {
  ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = roof; ctx.fillRect(x - 10, y - h - 22, w + 20, 26);
  ctx.fillStyle = dk; ctx.fillRect(x + w * 0.38, y - h * 0.55, w * 0.24, h * 0.55);
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 8 + i * (w - 24) / 3, y - h + 30, 8, h - 30);
}
// people in the gate line
function commoner(x, y, s, kind, lt, o = {}) {
  const walk = o.walk ?? true, flip = !!o.flip, pose = o.pose || (walk ? 'march' : 'stand');
  const col = { farmer: '#6F5E3E', old: '#7E4656', potter: '#45627A' }[kind];
  const sy = kind === 'old' ? 0.92 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy);
  P.person(0, 0, s, { col, pose, t: lt, hat: kind === 'farmer' ? 'turban' : 'none', hatCol: '#E9DDBF', flip });
  ctx.scale(flip ? -s : s, s); ctx.lineCap = 'round';
  if (kind === 'farmer') {
    ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-50, -330); ctx.lineTo(-30, -150); ctx.stroke();
    poly([[-58, -340], [-90, -350], [-90, -322], [-56, -322]], '#4A4A4E');
  }
  if (kind === 'old') {
    ctx.fillStyle = '#A8697A'; ctx.beginPath(); ctx.ellipse(0, -326, 46, 44, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    poly([[-46, -330], [-56, -200], [-40, -200], [-30, -320]], '#A8697A');
    ctx.strokeStyle = '#6A4A2A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, -170); ctx.lineTo(80, 0); ctx.stroke();
  }
  if (kind === 'potter') {
    ctx.fillStyle = TERRA; ctx.beginPath(); ctx.ellipse(0, -390, 48, 40, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = TERRA_DK; ctx.fillRect(-20, -434, 40, 12);
  }
  ctx.restore();
}
function dust(x, y, r, a, col = '#E9CFA0') { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); disc(x, y, r, col); disc(x + r * 0.7, y + r * 0.2, r * 0.7, col); disc(x - r * 0.6, y + r * 0.3, r * 0.6, col); ctx.restore(); }
function shaft(x0, w0, x1, w1, y1, a, rgb = '255,224,160') {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`);
  ctx.fillStyle = g; poly([[x0 - w0, -100], [x0 + w0, -100], [x1 + w1, y1], [x1 - w1, y1]], g);
}

export function buildB(add, cue) {
  // ---- shot starts (all on the narration clock) ----
  const b1 = L(2) - 0.05;
  const b2 = L(3) - 0.1;
  const b3 = L(4) - 0.25;
  const b4 = Wd('pulled', 5) - 0.15;
  const b5 = Wd('guilty', 6) - 0.1;
  const b6 = L(7) - 0.1;

  // ---- b1: palace gate, workers raise the bell, king from behind ----
  const tHung = Wd('hung', 2) - b1, tBell = Wd('bell', 2) - b1;
  cue(Wd('bell', 2), 'bell', { gain: 0.3 });
  add({ id: 'b1-bell-raised', at: b1, cam: [540, 900], zoom: 0.035, note: 'warm saffron day: flat terracotta-and-cream Chola palace gateway, teak beam across its dark opening; the faceless king (tiger-orange veshti, gold band crown, bare bronze shoulders) from behind in the foreground; two faceless workers on teak stands lift the big plain bronze bell onto the beam hook, it settles and the long jute rope unfurls (LEGEND SAYS small tag, BELL OF JUSTICE title)', draw: (lt, d) => {
    const pan = lt * 8;
    P.bg(lt, { bands: DAY_S, sun: [880, 330, 100], sunCol: '#FCE6A8', horizon: 1200 });
    ctx.save(); ctx.translate(-pan * 0.3, 0); for (let i = 0; i < 6; i++) P.palm(-80 + i * 260, 1240, 0.5 + rnd(i) * 0.15, lt + i, '#8C8A44'); ctx.restore();
    ctx.fillStyle = '#D9A56A'; ctx.fillRect(-300, 1560, W + 600, H);
    ctx.save(); ctx.translate(-pan * 0.5, 0);
    const [hx, hy] = gate(540, 1580, 1.3);
    const up = eo(seg(lt, tHung - 0.6, tHung + 0.45)), settled = lt > tHung + 0.45;
    const by = hy + (1 - up) * 230;
    const sw = settled ? 0.07 * Math.sin((lt - tHung - 0.45) * 3.2) * Math.exp(-(lt - tHung - 0.45) * 0.5) + 0.015 * Math.sin(lt * 1.7) : 0;
    [-1, 1].forEach((sd) => {
      const sx = 540 + sd * 170;
      ctx.fillStyle = TEAK_DK; ctx.fillRect(sx - 60, 1300, 120, 300); ctx.fillStyle = TEAK; ctx.fillRect(sx - 66, 1290, 132, 22);
      const lift = lt < tHung + 0.8;
      P.person(sx, 1292, 0.72, { col: sd < 0 ? '#5E4A36' : '#4E5A48', pose: lift ? 'raise' : 'stand', flip: sd > 0, hat: 'turban', hatCol: '#E9DDBF', t: lt });
    });
    const rl = eo(seg(lt, tHung + 0.45, tHung + 1.1));
    const [tx, ty] = bellTip(hx, by, 0.9, sw);
    if (rl > 0) rope(tx, ty, tx + Math.sin(lt * 1.6) * 14 * rl, ty + 420 * rl, Math.sin(lt * 1.3) * 18, 13, rl > 0.95);
    bell(hx, by, 0.9, sw);
    if (lt > tHung + 0.4 && lt < tHung + 1.0) rings(hx, hy + 140, lt, tHung + 0.45, { n: 1, life: 0.6, R: 260, a: 0.5, w: 12 });
    ctx.restore();
    ctx.save(); ctx.translate(pan * 0.3, 0); king(190, 1500, 0.95, {}); ctx.restore();
    P.tag('LEGEND SAYS', 540, 380, lt, 0.2, { bg: TERRA_DK, size: 38 });
    const k = P.pop(lt, tBell - 0.05, 0.5);
    if (k > 0) P.title('BELL OF JUSTICE', 540, 210, 92, G.cream, { sc: k, a: clamp(k * 1.5), shadow: TERRA_DK, track: 3 });
    P.grain(); P.border();
  } });

  // ---- b2: ordinary people pass and look up; a cow joins them ----
  const tAny = Wd('anyone', 3) - b2, tEven = Wd('even', 3) - b2;
  cue(Wd('even', 3), 'plop', { gain: 0.2 });
  add({ id: 'b2-anyone-animal', at: b2, cam: [540, 1000], zoom: 0.035, note: 'wide palace gateway with the bronze bell hung on the beam, long jute rope to the ground; a slow line of small faceless ordinary people (farmer with a hoe, old woman with a stick, potter with a clay pot) pass; the farmer lifts a hand to the rope (ANYONE WRONGED); a cream cow wanders into the line and stops under the bell, head raised toward the rope (EVEN AN ANIMAL)', draw: (lt, d) => {
    P.bg(lt, { bands: DAY_S, sun: [180, 420, 110], sunCol: '#FCE6A8', horizon: 1180 });
    ctx.save(); ctx.translate(-lt * 6, 0); for (let i = 0; i < 6; i++) P.palm(-60 + i * 250, 1170, 0.5 + rnd(i + 4) * 0.15, lt + i, '#8C8A44'); ctx.restore();
    ctx.fillStyle = '#D9A56A'; ctx.fillRect(-300, 1310, W + 600, H);
    ctx.fillStyle = '#C8925A'; for (let i = 0; i < 16; i++) ctx.fillRect(rnd(i + 11) * W, 1350 + rnd(i + 2) * 240, 70, 6);
    const [hx, hy] = gate(540, 1320, 0.9);
    // farmer reaches the rope, then steps on; the cow arrives under the rope
    const fx = lt < 1.6 ? lerp(140, 470, eio(seg(lt, 0, 1.2))) : lerp(470, 760, eio(seg(lt, 1.6, d)));
    const reach = lt > 1.0 && lt < 1.6;
    const cw = eio(seg(lt, tEven - 0.9, tEven + 0.3));
    const sw = 0.02 * Math.sin(lt * 1.5) + (lt > 1.0 ? 0.03 * Math.sin((lt - 1.0) * 3) * Math.exp(-(lt - 1.0) * 0.8) : 0);
    const [tx, ty] = bellTip(hx, hy, 0.6, sw);
    rope(tx, ty, tx + Math.sin(lt * 1.4) * 10, 1330, Math.sin(lt * 1.2) * 16, 10);
    bell(hx, hy, 0.6, sw);
    commoner(lerp(-60, 300, lt / d), 1440, 0.6, 'old', lt * 0.7, {});
    commoner(lerp(1080, 820, lt / d), 1440, 0.62, 'potter', lt + 0.4, { flip: true });
    if (cw > 0) cow(lerp(-260, 400, cw), 1450, 0.62, { head: lerp(0.1, -0.45, seg(lt, tEven, tEven + 0.5)), t: lt, walk: cw < 1 ? 1 : 0 });
    commoner(fx, 1440, 0.64, 'farmer', lt, { walk: !reach, pose: reach ? 'raise' : undefined });
    P.tag('ANYONE WRONGED', 540, 230, lt, tAny + 0.05, { bg: TERRA_DK, size: 48 });
    if (lt > tEven - 0.05) P.tag('EVEN AN ANIMAL', 540, 380, lt, tEven + 0.05, { bg: '#7A6A52', size: 48, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- b3: one take down the street: chariot races away, cow left alone, walks to the gate at dusk ----
  const tSon = Wd('son', 4) - b3, tCalf = Wd('calf', 4) - b3, tMom = Wd('mother', 5) - b3, tL5 = L(5) - b3;
  cue(b3 + 0.05, 'drum', { gain: 0.5 });
  add({ id: 'b3-chariot-cow-alone', at: b3, cam: [540, 1050], zoom: 0.035, note: 'one take down the wide temple street (saffron day, palm rows in perspective, far gopuram silhouette, the palace gate small at the far end): the faceless prince (turquoise, gold sash) races his small dark-teak chariot behind a dark horse away up the road in dust (THE PRINCE); the dust thins: the chariot is a speck far away and the cream cow stands ALONE mid-street, head low (A CALF; calf never shown); the light turns to dusk and she lifts her head and walks slowly toward the far gate (THE MOTHER)', draw: (lt, d) => {
    const dk = eio(seg(lt, tL5 - 0.3, tL5 + 0.9));
    P.bg(lt, { bands: bandsMix(DAY_S, DUSK_S, dk), sun: [760, lerp(560, 760, dk), 110], sunCol: P.mix('#FCE6A8', '#F6A15E', dk), horizon: 900 });
    const vx = 540, vy = 880;
    gopuram(820, 880, 0.55, P.mix('#C98A55', '#6A4A44', dk), 0.45);
    ctx.fillStyle = P.mix('#8FA058', '#4E5A3E', dk); ctx.fillRect(-300, vy, W + 600, H);
    poly([[vx - 40, vy], [vx + 40, vy], [W + 500, H + 100], [-500, H + 100]], P.mix('#D6A065', '#9E6A48', dk));
    gate(vx, vy + 4, 0.14, { tint: '#6A4038', k: dk * 0.6 });
    const fly = (lt * 0.5) % 0.16;
    for (let i = 7; i >= 0; i--) {
      const f = 0.12 + i * 0.16 + (lt < tCalf ? fly : 0), y = vy + 620 * f, sp = 70 + 820 * f;
      P.palm(vx - sp - 40 * f, y, 0.9 * f + 0.1, lt + i, P.mix('#3E6A40', '#24382C', dk));
      P.palm(vx + sp, y, 0.9 * f + 0.1, lt + i + 2, P.mix('#3E6A40', '#24382C', dk));
    }
    // chariot racing away: big in the foreground, shrinking up the road toward the vanishing point
    const ck = eio(clamp(lt / (tCalf + 0.4)));
    const cs = lerp(0.95, 0.05, ck), cxp = lerp(300, vx, ck), cyp = lerp(1430, vy + 24, ck);
    for (let i = 0; i < 6; i++) { const k = (lt * 1.4 + i / 6) % 1; dust(cxp - 120 * cs - k * 300 * cs, cyp - 30 * cs + k * 40, (40 + k * 90) * cs + 8, (1 - k) * 0.5 * (1 - seg(lt, tCalf, tCalf + 1.2))); }
    horse(cxp + 430 * cs, cyp, 0.85 * cs, lt);
    chariot(cxp, cyp, cs, lt, lt * 9);
    // a big dust veil between, thinning to reveal the cow
    const veil = 1 - seg(lt, tCalf - 0.5, tCalf + 0.2);
    for (let i = 0; i < 7; i++) dust(120 + i * 150 + Math.sin(lt + i) * 20, 1280 + (i % 2) * 60, 90, 0.55 * veil * seg(lt, 0.5, 1.0));
    if (lt > tCalf - 0.6) {
      const wk = seg(lt, tMom, d), s2 = lerp(1.05, 0.86, eio(wk));
      cow(lerp(470, 570, eio(wk)), lerp(1380, 1290, eio(wk)), s2, { head: lerp(0.95, 0.35, eo(seg(lt, tMom - 0.2, tMom + 0.4))), t: lt, walk: wk > 0 ? 1 : 0, col: P.mix(COW, '#F2C79A', dk * 0.6), shade: P.mix(COW_SH, '#C8946A', dk * 0.6) });
    }
    for (let i = 0; i < 4; i++) dust(200 + i * 220 - lt * 30, 1240 + (i % 2) * 40, 60, 0.15 * veil);
    if (lt < tCalf - 0.1) P.tag('THE PRINCE', 540, 240, lt, tSon, { bg: PRINCE, size: 52 });
    else if (lt < tL5 - 0.1) P.tag('A CALF', 540, 240, lt, tCalf, { bg: '#7A6A52', size: 52 });
    else P.tag('THE MOTHER', 540, 240, lt, tL5, { bg: DUSK_O, size: 52, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ---- b4: the cow pulls the bell; rings carry into the night to the king (JUSTICE) ----
  const tPull = Wd('pulled', 5) - b4, tL6 = L(6) - b4, tJus = Wd('justice', 6) - b4;
  cue(Wd('pulled', 5), 'bell', { gain: 0.8 });
  cue(L(6) + 0.1, 'heartbeat', { gain: 0.4 });
  add({ id: 'b4-pull-justice', at: b4, cam: [540, 760], zoom: 0.035, note: 'dusk close at the gate: the cream cow\'s horned head (faceless) takes the jute bell-rope and pulls it down; the big bronze bell swings hard on its teak beam, burnt-orange burst and shake, gouache sound rings pulse across the whole frame; dissolve to night: the faceless king from behind on a dark teal terrace, faint rings still passing from the far gate, he slowly lowers his head (JUSTICE tag)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tPull + 0.12, 14, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: DUSK_S, sun: null, horizon: 600 });
    ctx.fillStyle = P.mix(GCREAM, DUSK_O, 0.45); ctx.fillRect(-300, 300, 360, H); ctx.fillRect(W - 60, 300, 400, H);
    ctx.fillStyle = P.mix(TERRA, '#5A2A1A', 0.3); for (let q = 0; q < 6; q++) { ctx.fillRect(-300, 420 + q * 190, 360, 16); ctx.fillRect(W - 60, 420 + q * 190, 400, 16); }
    ctx.fillStyle = '#3A1E14'; ctx.fillRect(60, 300, W - 120, 1200);
    glow(540, 700, 520, '224,122,58', 0.25);
    ctx.fillStyle = '#5A3016'; ctx.fillRect(-300, 1450, W + 600, H);
    ctx.fillStyle = TEAK_DK; ctx.fillRect(-300, 262, W + 600, 70); ctx.fillStyle = TEAK; ctx.fillRect(-300, 250, W + 600, 62);
    ctx.fillStyle = IRON; ctx.fillRect(532, 310, 16, 34);
    const pull = lt < tPull ? 0 : lt < tPull + 0.25 ? eo((lt - tPull) / 0.25) : 1 - 0.7 * eio(seg(lt, tPull + 0.25, tPull + 1.4));
    const st = lt - tPull - 0.12;
    const ang = st < 0 ? 0.03 * Math.sin(lt * 1.5) : 0.42 * Math.sin(st * 6.2) * Math.exp(-st * 0.7);
    const bx = 540, by = 340, bs = 1.45;
    const [mx, my] = cow(1180, 1640, 2.3, { head: lerp(0.15, 0.75, pull), t: lt, flip: true, col: P.mix(COW, '#F4C090', 0.4), shade: P.mix(COW_SH, '#C08860', 0.4) });
    const [tx, ty] = bellTip(bx, by, bs, ang);
    rope(tx, ty, mx, my, (1 - pull) * 30 + Math.sin(lt * 1.5) * 8, 16, false);
    bell(bx, by, bs, ang);
    P.burst(bx, by + 330, lt, tPull + 0.12, { col: DUSK_O, r: 300, n: 16 });
    rings(bx, by + 300, lt, tPull + 0.12, { n: 4, gap: 0.28, life: 1.3, R: 1150, col: '#F6C27A', w: 26 });
    P.flash(0.35 * (1 - seg(lt, tPull + 0.12, tPull + 0.4)) * (lt > tPull + 0.12 ? 1 : 0), '#FBE3B0');
    ctx.restore();
    const nk = eio(seg(lt, tL6 - 0.35, tL6 + 0.15));
    if (nk > 0) {
      ctx.save(); ctx.globalAlpha = nk;
      P.bg(lt, { bands: NIGHT_S, sun: [820, 380, 60], sunCol: '#DDE3CF', horizon: 1000 });
      for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 40) * W, rnd(i + 70) * 700 + 120, 4, 4); }
      ctx.fillStyle = '#0E2329'; ctx.fillRect(-300, 1000, W + 600, 400);
      for (let i = 0; i < 7; i++) ctx.fillRect(-60 + i * 180, 930 - (i % 3) * 30, 140, 120);
      gate(200, 1010, 0.16, { tint: '#0E2329', k: 0.75, door: '#C9823E' });
      rings(200, 925, lt, tL6 - 0.45, { n: 4, gap: 0.5, life: 1.9, R: 1000, col: '#C9A06A', w: 14, a: 0.45 });
      ctx.fillStyle = '#0A1A1F'; ctx.fillRect(-300, 1250, W + 600, H);
      ctx.fillStyle = '#122A31'; ctx.fillRect(-300, 1180, W + 600, 30);
      for (let i = 0; i < 14; i++) ctx.fillRect(-20 + i * 85, 1205, 30, 60);
      ctx.fillRect(-300, 1260, W + 600, 20);
      const bow = eio(seg(lt, tJus + 0.2, tJus + 1.0));
      king(600, 1450, 1.55, { bow, col: P.mix(KING, NIGHT_T, 0.45), skin: P.mix(SKIN, NIGHT_T, 0.4), crown: P.mix(CROWN, NIGHT_T, 0.35) });
      ctx.restore();
      P.tag('JUSTICE', 540, 240, lt, tJus, { bg: KING, size: 58 });
    }
    P.grain(); P.border();
  } });

  // ---- b5: the prince's empty chariot parked in the courtyard ----
  const tOwn = Wd('own', 6) - b5;
  cue(b5 + 0.1, 'swell', { gain: 0.2 });
  add({ id: 'b5-empty-chariot', at: b5, cam: [520, 1180], zoom: 0.04, note: 'night palace courtyard, teal-dark with one warm pool of lamplight on the paving: slow push toward the prince\'s EMPTY dark-teak two-wheeled chariot parked, unhitched, its pole resting on the ground, last dust settling around the wheels; nobody in it (HIS OWN SON tag); calm hold through the pause', draw: (lt, d) => {
    P.bg(lt, { bands: NIGHT_S, sun: null, horizon: 900 });
    for (let i = 0; i < 24; i++) { ctx.fillStyle = `rgba(246,236,210,${0.25 + 0.25 * Math.sin(lt * 2 + i)})`; ctx.fillRect(rnd(i + 5) * W, rnd(i + 17) * 500 + 120, 4, 4); }
    // courtyard walls with a dark arcade
    ctx.fillStyle = '#1A3038'; ctx.fillRect(-300, 640, W + 600, 420);
    ctx.fillStyle = '#21404A'; ctx.fillRect(-300, 610, W + 600, 34);
    ctx.fillStyle = '#0D1E24'; for (let i = 0; i < 7; i++) { const ax = -40 + i * 180; ctx.fillRect(ax, 760, 110, 300); ctx.beginPath(); ctx.arc(ax + 55, 760, 55, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#16282E'; ctx.fillRect(-300, 1060, W + 600, H);
    ctx.fillStyle = '#1C3238'; for (let r = 0; r < 6; r++) ctx.fillRect(-300, 1100 + r * r * 14 + r * 20, W + 600, 4);
    glow(560, 1330, 520, '233,170,100', 0.35 + 0.03 * Math.sin(lt * 3));
    chariot(500, 1400, 1.25, lt, 0.4, { empty: true, parked: true, wood: '#4A3020', dark: '#2A1A10', gold: '#9A7A40' });
    for (let i = 0; i < 6; i++) { const k = clamp(lt / d); dust(300 + i * 90, 1395 - k * 20 - (i % 2) * 14, 30 + i * 4, 0.2 * (1 - k * 0.8), '#C9A074'); }
    if (lt > tOwn - 0.05) P.tag('HIS OWN SON', 540, 260, lt, tOwn, { bg: KING, size: 56 });
    P.grain(); P.border();
  } });

  // ---- b6: the same wheel starts to roll; the king turns his back; near-black, one ring ----
  const tSame = Wd('same', 7) - b6, tTurn = Le(7) - 0.2 - b6, tCut = Le(7) + 0.15 - b6;
  cue(b6 + 0.05, 'rumble', { gain: 0.45 });
  cue(Le(7) + 0.15, 'thud', { gain: 0.6 });
  add({ id: 'b6-same-wheels', at: b6, cam: [540, 900], zoom: 0.035, note: 'extreme low on the empty temple street in deep teal shadow: the SAME big spoked chariot wheel (iron rim catching a thin orange rim light) starts to roll toward camera, slow and heavy (THE SAME WHEELS tag); far up the street the faceless king stands in a single shaft of light at the palace gate and turns his back; then near-black teal with one big gouache sound ring until L(8). Nothing else shown.', draw: (lt, d) => {
    if (lt >= tCut) {
      P.bg(lt, { bands: ['#081419', '#0A181E', '#0C1C22'], sun: null });
      const k = seg(lt, tCut, d);
      ring(540, 800, lerp(70, 560, eo(k)), 0.9 * (1 - k * 0.6), '#C9923E', 30 * (1 - k * 0.4));
      P.grain(); P.border();
      return;
    }
    P.bg(lt, { bands: SHADOW_S, sun: null, horizon: 860 });
    const vx = 540, vy = 860;
    ctx.fillStyle = '#10262D'; ctx.fillRect(-300, vy, W + 600, H);
    poly([[vx - 30, vy], [vx + 30, vy], [W + 500, H + 100], [-500, H + 100]], '#1A343A');
    for (let i = 5; i >= 0; i--) {
      const f = 0.15 + i * 0.2, y = vy + 600 * f, sp = 60 + 700 * f, h = 380 * f;
      ctx.fillStyle = '#0D2026'; ctx.fillRect(vx - sp - 260 * f, y - h, 220 * f, h); ctx.fillRect(vx + sp + 40 * f, y - h, 220 * f, h);
    }
    const gx = vx, gy = vy + 10;
    gate(gx, gy, 0.2, { tint: '#0D2026', k: 0.8, door: '#D99A52' });
    shaft(gx + 40, 40, gx, 70, gy, 0.35);
    glow(gx, gy - 40, 140, '240,190,120', 0.35);
    const tk = eio(seg(lt, tTurn, tTurn + 0.35));
    king(gx, gy + 2, 0.22, { turn: Math.cos(Math.PI * tk), col: '#5A3424', skin: '#2A1E1C', crown: '#8A6A3A' });
    const roll = eio(seg(lt, 0.15, tCut + 0.3));
    const wr = lerp(430, 490, roll), wx = lerp(800, 745, roll), wy = lerp(1080, 1105, roll);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#081418'; ctx.beginPath(); ctx.ellipse(wx - 40, wy + wr * 0.98, wr * 0.42, 34, 0, 0, TAU); ctx.fill(); ctx.restore();
    poly([[W + 300, wy - wr * 0.5], [wx + 30, wy - wr * 0.45], [wx + 60, wy - wr * 0.25], [W + 300, wy - wr * 0.2]], '#20150E');
    wheel(wx, wy, wr, -roll * 1.4, { sx: 0.55, wood: '#3A2A1E', dark: '#1E140C', rim: '#121416', rimLight: 0.8 });
    for (let i = 0; i < 4; i++) dust(wx - wr * 0.3 - i * 40, wy + wr * 0.9 - i * 6, 26 + i * 8, 0.12 * roll, '#3E5A5E');
    P.tag('THE SAME WHEELS', 540, 230, lt, tSame, { bg: '#2F5A62', size: 50 });
    P.grain(); P.border();
  } });
}
