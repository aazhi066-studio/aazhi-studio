// v43 part C: lines 6-10 (L(6) -> end). Pudukkottai / Martanda Tondaiman: the son, exile, France, refusal, London, the loop.
// palace window: Molly + the son from behind looking out over red earth (SON) -> the ring on a small red cushion on an empty
// dais, a faint crown-band above it dissolves into gold dust (NEVER HEIR) -> ship's deck rail at dusk, palmyra coast sliding
// away, Raja (charcoal suit, emerald turban) + Molly from behind (LEFT INDIA) -> slate-blue Paris mansard roofs, one lit
// window, silver sky going to dusk (FRANCE / 1928 / DIED: window goes dark slowly) -> Molly from behind at a desk writing on a
// blank cream sheet by candle (PUDUKKOTTAI) -> pale ghost of the red-ochre palace, empty path lined with unlit lamps (STATE
// HONOURS?), a plain grey block presses down on the blank sheet, the vision greys out (REFUSED) -> grey London fog, plain
// brick chimneys (no smoke), the ring lies still on a wet windowsill (LONDON) -> continuity 11 / 38 -> dusk cliff, the three
// from behind facing the far east over a dark sea (LOVE? / PUSHED OUT?, arrow down) -> LOOP: A s1's low marble-floor hall,
// teal/rose window light, the ring drops, bounces, crimson flash, spins.
// Content rules: no faces, no body, no coffin, no pyre, no fire except one small candle flame away from everything, no smoke
// from buildings, no flags/emblems, all papers blank, the grey block carries no text.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const COAT = '#F1E9DA', TURBAN = '#1F5E4E', SASH = '#D9A94A', SUIT = '#3A3A44', NAPE = '#6E4A36';
const DRESS = '#E7B7B0', DRESS_DK = '#C99790', HAT = '#F3E6CF', HAIR = '#6A4A36', SON = '#EFE6D2', TRIM = '#3E5F7E';
const OCHRE = '#B5563A', OCHRE_DK = '#8A3E28', PCREAM = '#EFE2C6', EARTH = '#C8754A', EARTH_DK = '#A85E38';
const TEAL = '#1E4A57', ROSE = '#D98C7E';
const DUSK = [TEAL, '#2E5C66', '#5E6E74', '#A67E7C', ROSE];
const GOLDDAY = ['#F4D58C', '#F0C473', '#E9AE5C'];
const RING = '#D9A94A', RING_HI = '#F4D98A', RING_DK = '#7E5A1C';
const SLATE = '#56677E', SLATE_DK = '#3E4C60', SILVER = ['#C9D3DC', '#B7C3CF', '#A6B4C3'];
const PARIS_DUSK = ['#35495E', '#5A6478', '#8E7F8C', '#C49A92'];
const FOG = '#A9AFB4', BRICK = '#7A4C3E', BRICK_DK = '#5C382E';
const PAPER = '#F4EAD2', DESK = '#4A2F22', DESK_DK = '#33201A';

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,206,120') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.35, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// plain gold band. rx/ry = ellipse radii of the ring's centre line, th = metal thickness. a = alpha
function ring(x, y, rx, ry, th, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot || 0);
  rx = Math.max(rx, th * 0.35);
  // band depth (lower edge, darker) then the face, then a highlight arc
  const dep = o.depth ?? th * 0.55;
  ctx.lineWidth = th; ctx.strokeStyle = RING_DK; ctx.beginPath(); ctx.ellipse(0, dep, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = RING; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = th * 0.32; ctx.strokeStyle = RING_HI; ctx.beginPath(); ctx.ellipse(0, -th * 0.12, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
  ctx.restore();
}
// emerald turban on a person head (person() head is at (0,-318) r 36 in local units)
function turbanOn(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = NAPE; ctx.beginPath(); ctx.arc(0, -318, 36, 0, TAU); ctx.fill();
  ctx.fillStyle = TURBAN;
  ctx.beginPath(); ctx.ellipse(0, -338, 44, 30, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -358, 34, 22, -0.15, 0, TAU); ctx.fill();
  ctx.strokeStyle = P.mix(TURBAN, '#000', 0.35); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, -340, 40, 20, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(2, -356, 30, 14, -0.15, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.restore();
}
// THE RAJA from behind: kit person + turban. suit=true -> charcoal Western suit (jacket hem), else cream coat + gold sash
function raja(x, y, s, lt, o = {}) {
  const suit = o.suit ?? true;
  P.person(x, y, s, { col: suit ? SUIT : COAT, sash: suit ? null : SASH, pose: o.pose || 'stand', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (suit) { ctx.fillStyle = P.mix(SUIT, '#000', 0.25); ctx.fillRect(-48, -156, 96, 12); ctx.fillStyle = '#ECE6DA'; ctx.fillRect(-14, -290, 28, 10); }
  if (o.hand === 'right') { ctx.strokeStyle = suit ? SUIT : COAT; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, -258); ctx.lineTo(96, -170); ctx.stroke(); }
  ctx.restore();
  turbanOn(x, y, s);
}
// MOLLY from behind: rose long dress, wide cream hat, hair under it. hand: 'left'|'right'|null reaches out-down
function molly(x, y, s, lt, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const sw = Math.sin(lt * 1.4 + x) * 6;
  // skirt
  ctx.fillStyle = DRESS; ctx.beginPath(); ctx.moveTo(-34, -176); ctx.quadraticCurveTo(-60, -80, -78 + sw * 0.5, 0); ctx.lineTo(78 + sw, 0); ctx.quadraticCurveTo(60, -80, 34, -176); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = DRESS_DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, -160); ctx.quadraticCurveTo(-20, -80, -26 + sw * 0.3, -4); ctx.moveTo(14, -160); ctx.quadraticCurveTo(24, -80, 30 + sw * 0.6, -4); ctx.stroke();
  // bodice
  ctx.fillStyle = DRESS; ctx.beginPath(); ctx.moveTo(-32, -170); ctx.lineTo(-40, -262); ctx.quadraticCurveTo(0, -280, 40, -262); ctx.lineTo(32, -170); ctx.closePath(); ctx.fill();
  ctx.fillStyle = DRESS_DK; ctx.fillRect(-33, -182, 66, 10);
  // arms
  ctx.strokeStyle = DRESS; ctx.lineWidth = 18;
  const L1 = o.hand === 'left' ? [-86, -150] : [-46, -168], R1 = o.hand === 'right' ? [86, -150] : o.hand === 'rail' ? [60, -190] : [46, -168];
  ctx.beginPath(); ctx.moveTo(-36, -254); ctx.lineTo(L1[0], L1[1]); ctx.moveTo(36, -254); ctx.lineTo(R1[0], R1[1]); ctx.stroke();
  // neck + hair + hat
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -300, 28, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -282, 16, 0, TAU); ctx.fill();
  ctx.fillStyle = HAT; ctx.beginPath(); ctx.ellipse(0, -318, 78, 17, 0.04, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -336, 38, 26, 0, Math.PI, 0); ctx.lineTo(38, -322); ctx.lineTo(-38, -322); ctx.fill();
  ctx.fillStyle = DRESS_DK; ctx.fillRect(-38, -330, 76, 9);
  ctx.restore();
}
// THE SON from behind: small, cream sailor outfit with a square sailor collar. hand: 'left'|'right' raised to an adult hand
function son(x, y, s, lt, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const bob = Math.sin(lt * 2.2) * 2;
  ctx.strokeStyle = '#E2D8C2'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-16, 0); ctx.moveTo(14, -120); ctx.lineTo(16, 0); ctx.stroke();
  ctx.fillStyle = '#5A4636'; ctx.fillRect(-30, -8, 26, 10); ctx.fillRect(4, -8, 26, 10);
  ctx.fillStyle = SON; ctx.beginPath(); ctx.moveTo(-50, -110); ctx.lineTo(-40, -250 + bob); ctx.quadraticCurveTo(0, -266 + bob, 40, -250 + bob); ctx.lineTo(50, -110); ctx.closePath(); ctx.fill();
  // sailor collar (square flap on the back) with trim
  ctx.fillStyle = SON; ctx.fillRect(-36, -252 + bob, 72, 66); ctx.strokeStyle = TRIM; ctx.lineWidth = 6; ctx.strokeRect(-30, -246 + bob, 60, 54);
  ctx.strokeStyle = SON; ctx.lineWidth = 22;
  const hl = o.hand === 'left' || o.hand === 'both', hr = o.hand === 'right' || o.hand === 'both';
  const LH = hl ? [-78, -200] : [-52, -150], RH = hr ? [78, -200] : [52, -150];
  ctx.beginPath(); ctx.moveTo(-40, -238 + bob); ctx.lineTo(LH[0], LH[1]); ctx.moveTo(40, -238 + bob); ctx.lineTo(RH[0], RH[1]); ctx.stroke();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, -292 + bob, 38, 0, TAU); ctx.fill();
  ctx.restore();
}
// palmyra palm: straight trunk, round crown of stiff fan leaves
function palmyra(x, y, s, lt, col = '#2A3A2A') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-7, -420); ctx.lineTo(7, -420); ctx.lineTo(11, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -430); ctx.rotate(Math.sin(lt * 1.1 + x * 0.01) * 0.03);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 1.05 + (i / 10) * Math.PI * 1.1;
    ctx.save(); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -96); ctx.quadraticCurveTo(0, -116, 30, -96); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
  ctx.restore();
}
// simplified red-ochre + cream palace with a row of arches (y = ground). k = ghost wash 0..1 toward `wash`
function palace(x, y, s, o = {}) {
  const k = o.ghost ?? 0, wash = o.wash || '#F2E6DA', c = (col) => P.mix(col, wash, k);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = c(OCHRE); ctx.fillRect(-440, -300, 880, 300);
  ctx.fillStyle = c(OCHRE_DK); ctx.fillRect(-460, -320, 920, 26); ctx.fillRect(-460, -150, 920, 14);
  ctx.fillStyle = c(OCHRE); ctx.fillRect(-170, -470, 340, 160);
  ctx.fillStyle = c(OCHRE_DK); ctx.fillRect(-190, -488, 380, 24);
  for (let i = 0; i < 9; i++) { ctx.fillStyle = c(PCREAM); const ax = -400 + i * 100; ctx.beginPath(); ctx.moveTo(ax, -16); ctx.lineTo(ax, -100); ctx.arc(ax + 30, -100, 30, Math.PI, 0); ctx.lineTo(ax + 60, -16); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 9; i++) { ctx.fillStyle = c(PCREAM); const ax = -396 + i * 100; ctx.beginPath(); ctx.moveTo(ax, -176); ctx.lineTo(ax, -240); ctx.arc(ax + 26, -240, 26, Math.PI, 0); ctx.lineTo(ax + 52, -176); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = c(PCREAM); const ax = -140 + i * 76; ctx.beginPath(); ctx.moveTo(ax, -330); ctx.lineTo(ax, -400); ctx.arc(ax + 22, -400, 22, Math.PI, 0); ctx.lineTo(ax + 44, -330); ctx.closePath(); ctx.fill(); }
  // central door (closed, dark)
  ctx.fillStyle = c('#5A2A1C'); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-50, -120); ctx.arc(0, -120, 50, Math.PI, 0); ctx.lineTo(50, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// mansard-roof Paris house block. y = top of the stone facade band; lit = 0..1 for the one window index `li`
function mansard(x, y, w, s, o = {}) {
  const roof = o.roof || SLATE, wall = o.wall || '#D9D2C4', dk = o.dk ?? 0, sh = (c) => P.mix(c, '#1C2230', dk);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = sh(wall); ctx.fillRect(-w / 2, 0, w, 900);
  ctx.fillStyle = sh(roof); ctx.beginPath(); ctx.moveTo(-w / 2 - 10, 0); ctx.lineTo(-w / 2 + 40, -150); ctx.lineTo(w / 2 - 40, -150); ctx.lineTo(w / 2 + 10, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = sh(P.mix(roof, '#000', 0.25)); ctx.fillRect(-w / 2 + 40, -170, w - 80, 20);
  // chimneys (plain, no smoke)
  for (const cx of o.chim || [-w / 3, w / 4]) { ctx.fillStyle = sh(o.chimCol || '#9A7464'); ctx.fillRect(cx - 22, -250, 44, 100); ctx.fillStyle = sh('#5E4A44'); ctx.fillRect(cx - 28, -262, 56, 16); }
  // dormers + facade windows
  const n = Math.max(1, Math.round(w / 140));
  for (let i = 0; i < n; i++) {
    const dx = -w / 2 + (i + 0.5) * (w / n);
    const lit = o.li === i ? (o.lit ?? 0) : 0;
    ctx.fillStyle = sh(wall); ctx.beginPath(); ctx.moveTo(dx - 34, -20); ctx.lineTo(dx - 34, -100); ctx.arc(dx, -100, 34, Math.PI, 0); ctx.lineTo(dx + 34, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit > 0 ? P.mix(sh('#2A3242'), '#FFC66A', lit) : sh('#2A3242'); ctx.fillRect(dx - 22, -96, 44, 70);
    for (let r = 0; r < 4; r++) { ctx.fillStyle = sh('#3A4252'); ctx.fillRect(dx - 24, 60 + r * 200, 48, 110); ctx.fillStyle = sh(P.mix(wall, '#000', 0.2)); ctx.fillRect(dx - 32, 170 + r * 200, 64, 10); }
  }
  ctx.restore();
}
// grey fog band (wide soft ellipses drifting)
function fogBands(lt, y0, n, a, col = '220,224,228', speed = 24) {
  for (let i = 0; i < n; i++) {
    const y = y0 + i * 90, x = ((lt * (speed + i * 8) + i * 330) % 1800) - 700;
    ctx.fillStyle = `rgba(${col},${a})`;
    ctx.beginPath(); ctx.ellipse(x + 300, y, 720, 60, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 1100, y + 30, 720, 60, 0, 0, TAU); ctx.fill();
  }
}
// candle (small flame, kept well away from paper)
function candle(x, y, s, lt, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#6A5034'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#EFE6D2'; ctx.fillRect(-14, -110, 28, 110);
  if (a > 0) {
    glow(0, -140, 160, 0.5 * a);
    ctx.globalAlpha = a; ctx.fillStyle = '#FFD27A'; const f = Math.sin(lt * 9) * 2;
    ctx.beginPath(); ctx.moveTo(0, -152 + f); ctx.quadraticCurveTo(12, -126, 0, -114); ctx.quadraticCurveTo(-12, -126, 0, -152 + f); ctx.fill();
  }
  ctx.restore();
}

// ---------- the marble hall (LOOP): copied from shots_a.js A s1 (hall, ring, ringState) so the loop matches frame 0 exactly ----------
const AG = '#D9A94A', AG_D = '#7E5A1C', AG_M = '#B98A30', AG_L = '#F4D98A', AG_S = '#FFF6DA', A_TEAL_DKK = '#0B1F26', A_CRIMSON = '#8E1A2A';
const HZ = 1060, FY = 1330;
function ringA(x, y, R, phi, roll = 0, a = 1) {
  const c = Math.cos(phi), s = Math.sin(phi), rx = Math.max(R * 0.035, R * Math.abs(c)), bw = R * 0.34, th = R * 0.15;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(roll); ctx.lineCap = 'round';
  const N = 9, dir = s >= 0 ? 1 : -1;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), off = (k - 0.5) * bw * Math.abs(s) * dir;
    ctx.strokeStyle = P.mix(AG_D, AG, eo(k)); ctx.lineWidth = th;
    ctx.beginPath(); ctx.ellipse(off, 0, rx, R, 0, 0, TAU); ctx.stroke();
  }
  const fo = 0.5 * bw * Math.abs(s) * dir;
  ctx.strokeStyle = AG_L; ctx.lineWidth = th * 0.45; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.strokeStyle = AG_S; ctx.lineWidth = th * 0.22; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 1.15, Math.PI * 1.38); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,218,0.6)'; ctx.lineWidth = th * 0.2; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 0.2, Math.PI * 0.32); ctx.stroke();
  ctx.restore();
}
function sparkle(x, y, r, col = AG_S, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, rr = i % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function hall(lt) {
  // dusk wall + tall arched windows glowing teal -> rose
  ctx.fillStyle = A_TEAL_DKK; ctx.fillRect(-300, -300, W + 600, H + 600);
  const WINS = [[120, 140], [540, 210], [960, 140]];
  for (const [wx, ww] of WINS) {
    const top = 120, bot = HZ - 30, r = ww / 2;
    const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#2C6170'); g.addColorStop(0.55, '#6F8A8A'); g.addColorStop(1, ROSE);
    ctx.fillStyle = '#081619'; ctx.beginPath(); ctx.moveTo(wx - r - 16, bot + 12); ctx.lineTo(wx - r - 16, top + r); ctx.arc(wx, top + r, r + 16, Math.PI, 0); ctx.lineTo(wx + r + 16, bot + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx - r, bot); ctx.lineTo(wx - r, top + r); ctx.arc(wx, top + r, r, Math.PI, 0); ctx.lineTo(wx + r, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0D2229'; ctx.fillRect(wx - 5, top + 10, 10, bot - top); ctx.fillRect(wx - r, top + (bot - top) * 0.45, ww, 8);
  }
  // pillars between
  ctx.fillStyle = '#0F2A32';
  for (const px of [330, 750]) { ctx.fillRect(px - 44, 60, 88, HZ - 60); ctx.fillStyle = '#163A44'; ctx.fillRect(px - 44, 60, 18, HZ - 60); ctx.fillStyle = '#0F2A32'; }
  // god-rays from the windows falling onto the floor
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [wx, ww] of WINS) {
    const a = 0.07 + 0.02 * Math.sin(lt * 2 + wx);
    ctx.fillStyle = `rgba(217,140,126,${a})`; ctx.beginPath(); ctx.moveTo(wx - ww / 2, 300); ctx.lineTo(wx + ww / 2, 300); ctx.lineTo(wx + ww * 1.4 + 160, H); ctx.lineTo(wx - ww * 0.2 + 160, H); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // polished dark marble floor
  const fg = ctx.createLinearGradient(0, HZ, 0, H); fg.addColorStop(0, '#16262C'); fg.addColorStop(1, '#0A1215');
  ctx.fillStyle = fg; ctx.fillRect(-300, HZ, W + 600, H);
  // window reflections (vertical streaks), shimmering
  for (const [wx, ww] of WINS) {
    const g = ctx.createLinearGradient(0, HZ, 0, HZ + 700); g.addColorStop(0, 'rgba(217,140,126,0.45)'); g.addColorStop(1, 'rgba(44,97,112,0)');
    ctx.fillStyle = g; ctx.fillRect(wx - ww / 2 + Math.sin(lt * 3 + wx) * 4, HZ, ww, 700);
  }
  // marble tile seams converging to the vanishing point + soft veins
  ctx.strokeStyle = 'rgba(190,210,205,0.16)'; ctx.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 30, HZ); ctx.lineTo(540 + i * 420, H + 200); ctx.stroke(); }
  for (let k = 1; k < 8; k++) { const y = HZ + Math.pow(k / 7, 2.2) * (H - HZ + 300); ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230,236,230,0.07)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const y0 = HZ + 60 + rnd(i + 3) * 700; ctx.beginPath(); ctx.moveTo(-50, y0); ctx.bezierCurveTo(300, y0 - 80 + rnd(i) * 160, 700, y0 + 120 - rnd(i + 5) * 200, W + 50, y0 + 40); ctx.stroke(); }
}
// ring state on its own clock: fall -> hit 0.12 -> bounce -> small bounce -> spin on its edge
const HIT = 0.12, R1 = 150;
function ringState(lt) {
  let y, phi, roll, x = 540 + lt * 26;
  if (lt < HIT) { y = FY - R1 - 4300 * (HIT - lt); phi = 0.9 + lt * 9; roll = -0.5 + lt * 3; }
  else if (lt < 0.52) { const u = (lt - HIT) / 0.4; y = FY - R1 - 280 * 4 * u * (1 - u); phi = 1.98 + (lt - HIT) * 16; roll = 0.2 * Math.sin(u * Math.PI) - 0.14; }
  else if (lt < 0.74) { const u = (lt - 0.52) / 0.22; y = FY - R1 - 60 * 4 * u * (1 - u); phi = 8.4 + (lt - 0.52) * 18; roll = -0.06 + 0.06 * u; }
  else { const u = lt - 0.74; y = FY - R1; phi = 12.36 + 20 * u - 2.2 * u * u; roll = Math.sin(u * 7) * 0.05; }
  return { x, y, phi, roll };
}

// ---------- s3: the empty dusk ocean from high above ----------

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 6a ── line 6: Molly + the son from behind at a tall palace window over red earth (SON) ───────────────────────────
  const t6 = L(6), tNever = Wd('never', 6);
  S('c_window', t6, { cam: [540, 950], zoom: 0.04, note: 'tall arched palace window, warm gold light, red-earth plain + palmyras outside; Molly (rose dress, cream hat) + the small son (cream sailor outfit) from behind, hand in hand, looking out (SON)' }, (lt) => {
    P.bg(lt, { bands: GOLDDAY, sun: [700, 560, 120], sunCol: '#FBE7B0', horizon: 900 });
    // outside view: red earth plain + palmyras (slight parallax)
    ctx.save(); ctx.translate(-lt * 8, 0);
    P.hills(860, '#C98A5E', 2.2, 40);
    ctx.fillStyle = EARTH; ctx.fillRect(-300, 900, W + 600, 600);
    ctx.fillStyle = EARTH_DK; for (let i = 0; i < 8; i++) ctx.fillRect(rnd(i + 3) * 1000, 960 + rnd(i + 7) * 260, 120, 8);
    for (let i = 0; i < 6; i++) palmyra(180 + i * 150 + rnd(i) * 40, 910 + rnd(i + 2) * 40, 0.42 + rnd(i + 5) * 0.2, lt, '#5A3E2C');
    ctx.restore();
    // the palace wall around the window (red-ochre) with a cream arch frame
    ctx.fillStyle = OCHRE; ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600);
    ctx.moveTo(250, 1320); ctx.lineTo(250, 520); ctx.arc(540, 520, 290, Math.PI, 0, false); ctx.lineTo(830, 1320); ctx.closePath(); ctx.fill('evenodd');
    ctx.strokeStyle = PCREAM; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(250, 1320); ctx.lineTo(250, 520); ctx.arc(540, 520, 290, Math.PI, 0); ctx.lineTo(830, 1320); ctx.stroke();
    ctx.strokeStyle = OCHRE_DK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 230); ctx.lineTo(540, 1320); ctx.stroke();
    // sill + floor inside
    ctx.fillStyle = PCREAM; ctx.fillRect(200, 1300, 680, 40);
    ctx.fillStyle = OCHRE_DK; ctx.fillRect(-300, 1340, W + 600, H);
    ctx.fillStyle = 'rgba(255,214,140,0.22)'; ctx.beginPath(); ctx.moveTo(250, 1340); ctx.lineTo(830, 1340); ctx.lineTo(980, 1900); ctx.lineTo(120, 1900); ctx.closePath(); ctx.fill();
    // the two from behind, silhouetted against the window
    const sway = Math.sin(lt * 0.9) * 4;
    molly(440 + sway, 1440, 1.55, lt, { hand: 'right' });
    son(640 + sway, 1440, 1.0, lt, { hand: 'left' });
    P.tag('SON', 760, 360, lt, Wd('son', 6) - t6 + 0.1, { size: 80, bg: TRIM });
    P.grain(); P.border();
  });
  cue(Wd('son', 6), 'pop', { gain: 0.35 });

  // 6b ── the ring on a small red cushion on an empty dais; a faint crown-band fades into gold dust (NEVER HEIR) ──────
  S('c_cushion', tNever, { cam: [540, 1000], zoom: 0.05, note: 'empty dais in a dim palace hall, the plain gold ring on a small red cushion; a faint crown-band hovering above dissolves into drifting gold dust (NEVER HEIR)' }, (lt, d) => {
    P.bg(lt, { bands: ['#3A1E1A', '#4E2A22', '#6A3A2A'], sun: null, horizon: 1100 });
    // dim arches behind
    for (let i = 0; i < 4; i++) { const ax = 90 + i * 260; ctx.fillStyle = '#2A1612'; ctx.beginPath(); ctx.moveTo(ax, 1060); ctx.lineTo(ax, 520); ctx.arc(ax + 100, 520, 100, Math.PI, 0); ctx.lineTo(ax + 200, 1060); ctx.closePath(); ctx.fill(); }
    glow(540, 820, 620, 0.55, '233,178,90');
    // stepped cream dais
    ctx.fillStyle = '#8A5A40'; ctx.fillRect(-300, 1060, W + 600, H);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = P.mix(PCREAM, '#6A3A2A', 0.15 + i * 0.12); ctx.fillRect(170 - i * 90, 1000 + i * 70, 740 + i * 180, 70); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(170 - i * 90, 1062 + i * 70, 740 + i * 180, 8); }
    // red cushion with gold tassels
    ctx.fillStyle = '#7A1A22'; ctx.beginPath(); ctx.ellipse(540, 1004, 200, 40, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#A8242E'; ctx.beginPath(); ctx.moveTo(350, 985); ctx.quadraticCurveTo(540, 900, 730, 985); ctx.quadraticCurveTo(540, 1030, 350, 985); ctx.fill();
    ctx.fillStyle = SASH; for (const tx of [340, 740]) { ctx.beginPath(); ctx.arc(tx, 990, 12, 0, TAU); ctx.fill(); ctx.fillRect(tx - 4, 990, 8, 30); }
    // the ring resting on it
    glow(540, 950, 160, 0.5 + 0.1 * Math.sin(lt * 3));
    ring(540, 952, 70, 22, 15);
    // crown-band: faint, then dissolving into gold dust
    const k = clamp((lt - 0.35) / 1.3);
    const cy = 700 - lt * 10;
    if (k < 1) {
      ctx.save(); ctx.globalAlpha = 0.6 * (1 - k);
      ctx.fillStyle = G.gold; ctx.beginPath(); ctx.moveTo(400, cy + 40);
      for (let i = 0; i <= 6; i++) ctx.lineTo(400 + i * 280 / 6, cy + (i % 2 ? -10 : -60));
      ctx.lineTo(680, cy + 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#B98A2C'; ctx.fillRect(400, cy + 20, 280, 20);
      ctx.restore();
    }
    for (let i = 0; i < 70; i++) {
      const sx = 400 + rnd(i) * 280, sy = cy - 40 + rnd(i + 30) * 80;
      const kk = clamp((lt - 0.35 - rnd(i + 9) * 0.6) / 1.4); if (kk <= 0) continue;
      const x = sx + (rnd(i + 50) - 0.5) * 300 * kk + Math.sin(lt * 2 + i) * 10, y = sy - 260 * kk * (0.5 + rnd(i + 70));
      ctx.fillStyle = `rgba(250,214,120,${0.9 * (1 - kk)})`; ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i + 11) * 5, 0, TAU); ctx.fill();
    }
    P.tag('NEVER HEIR', 540, 330, lt, 0.2, { size: 84, bg: G.crimsonDk });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(tNever, 'rumble', { gain: 0.5 });

  // 7a ── ship's deck rail at dusk, palmyra coast sliding away, Raja (suit) + Molly from behind (LEFT INDIA) ───────────
  const t7 = L(7), tFr = Wd('france', 7);
  S('c_deck', t7, { cam: [540, 950], zoom: 0.04, note: "ship's empty deck rail at teal-rose dusk, the Indian coast with palmyras sliding away to the left; the Raja (charcoal suit, emerald turban) and Molly from behind at the rail (LEFT INDIA)" }, (lt) => {
    P.bg(lt, { bands: DUSK, sun: [260, 760, 90], sunCol: '#F3C3A0', horizon: 860 });
    // coast receding to the left
    const cx = 180 - lt * 55;
    ctx.fillStyle = '#4A3A3E'; ctx.beginPath(); ctx.moveTo(-300, 870); ctx.lineTo(cx + 380, 870); ctx.quadraticCurveTo(cx + 440, 830, cx + 300, 820); ctx.lineTo(-300, 816); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) palmyra(cx - 220 + i * 80 + rnd(i) * 30, 830, 0.22 + rnd(i + 1) * 0.08, lt, '#3A2E34');
    P.sea(870, lt, { cols: ['#3E6670', '#2A4E5A', '#1C3A46'], amp: 8, gap: 120 });
    // wake streaks
    ctx.strokeStyle = 'rgba(234,242,228,0.35)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = 940 + i * 60, x = ((lt * 80 + i * 170) % 900) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120 + i * 20, y); ctx.stroke(); }
    // deck + rail
    ctx.fillStyle = '#5A3E2E'; ctx.fillRect(-300, 1330, W + 600, H);
    ctx.strokeStyle = '#47301F'; ctx.lineWidth = 4; for (let i = -6; i < 12; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 50, 1330); ctx.lineTo(540 + i * 160, H); ctx.stroke(); }
    const rollY = Math.sin(lt * 1.2) * 6;
    ctx.save(); ctx.translate(0, rollY);
    raja(420, 1420, 1.5, lt, { suit: true, hand: 'right' });
    molly(640, 1420, 1.45, lt, { hand: 'rail' });
    ctx.fillStyle = '#3A2618'; for (let i = -1; i < 9; i++) ctx.fillRect(i * 140 + 30, 1150, 16, 200);
    ctx.fillStyle = '#6B4A32'; ctx.fillRect(-300, 1130, W + 600, 30); ctx.fillStyle = '#3A2618'; ctx.fillRect(-300, 1158, W + 600, 8); ctx.fillRect(-300, 1250, W + 600, 10);
    ctx.restore();
    P.tag('LEFT INDIA', 540, 340, lt, Wd('left', 7) - t7 + 0.05, { size: 82, bg: TEAL });
    P.grain(); P.border();
  });
  cue(Wd('left', 7), 'whoosh', { gain: 0.4 });

  // 7b ── Paris roofs: silver sky -> dusk; FRANCE, 1928, the lit window goes dark slowly (DIED) ─────────────────────────
  const t1928 = Wd('1928', 7), tDied = Wd('died', 7);
  S('c_paris', tFr, { cam: [540, 820], zoom: 0.05, note: 'slate-blue Paris mansard roofs and plain chimneys under a pale silver sky, one warm lit dormer window (FRANCE); the sky sinks to dusk under a big 1928; the lit window dims slowly to dark (DIED, small, quiet)' }, (lt) => {
    const o = (t) => t - tFr, kd = eio(clamp((lt - o(t1928) + 0.2) / 1.0));
    const bands = SILVER.map((c, i) => P.mix(c, PARIS_DUSK[i], kd)).concat([P.mix('#98A8B8', PARIS_DUSK[3], kd)]);
    P.bg(lt, { bands, sun: [760, 520, 80], sunCol: P.mix('#EEF0F0', '#E9C4A8', kd), horizon: 1000 });
    const dk = 0.15 + kd * 0.4;
    ctx.save(); ctx.translate(-lt * 10, 0);
    mansard(160, 1000, 420, 0.8, { dk: dk + 0.15, roof: '#6C7D92' }); mansard(820, 960, 480, 0.8, { dk: dk + 0.15, roof: '#6C7D92' });
    mansard(-40, 1180, 520, 1, { dk }); mansard(1100, 1150, 520, 1, { dk });
    ctx.restore();
    const lit = 1 - eio(clamp((lt - o(tDied) - 0.15) / 1.2));
    ctx.save(); ctx.translate(-lt * 4, 0);
    mansard(560, 1280, 560, 1.05, { dk: dk * 0.8, li: 1, lit, chim: [-170, 200] });
    ctx.restore();
    glow(486 - lt * 4, 1216, 190, 0.7 * lit * (0.4 + kd));
    // birds drifting
    ctx.strokeStyle = 'rgba(40,46,60,0.6)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { const bx = 200 + i * 90 + lt * 40, by = 640 + i * 30 + Math.sin(lt * 3 + i) * 6; ctx.beginPath(); ctx.moveTo(bx - 16, by); ctx.quadraticCurveTo(bx - 8, by - 8, bx, by); ctx.quadraticCurveTo(bx + 8, by - 8, bx + 16, by); ctx.stroke(); }
    const frA = 1 - clamp((lt - o(t1928)) / 0.3);
    if (frA > 0) { ctx.save(); ctx.globalAlpha = frA; P.tag('FRANCE', 540, 380, lt, 0.15, { size: 84, bg: SLATE_DK }); ctx.restore(); }
    const k28 = P.pop(lt, o(t1928), 0.45);
    if (k28 > 0) P.title('1928', 540, 470, 230, G.cream, { sc: k28, a: clamp(k28) });
    P.tag('DIED', 540, 680, lt, o(tDied) + 0.05, { size: 54, bg: '#4A4A56', rot: 0 });
    P.grain(); P.border();
  });
  cue(tFr, 'whoosh', { gain: 0.3 });
  cue(tDied + 0.05, 'swell', { gain: 0.3 });

  // 8a ── Molly from behind writing at a desk by a window, blank paper, a candle (PUDUKKOTTAI) ────────────────────────
  const t8 = L(8), tState = Wd('state', 8), tPerm = Wd('permission', 8), tHe = Wd('he', 8);
  S('c_desk', t8, { cam: [540, 1000], zoom: 0.04, note: 'evening room: Molly from behind seated at a dark desk under a tall window of dusk roofs, writing on a blank cream sheet; a small candle on the far right (PUDUKKOTTAI small tag)' }, (lt) => {
    P.bg(lt, { bands: ['#2A2230', '#33283A', '#3E3040'], sun: null, horizon: 1000 });
    // window with dusk roofs
    ctx.fillStyle = '#1C1620'; ctx.fillRect(260, 220, 560, 760);
    ctx.save(); ctx.beginPath(); ctx.rect(290, 250, 500, 700); ctx.clip();
    PARIS_DUSK.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(280, 250 + i * 150, 520, 160); });
    ctx.fillStyle = '#3A4458'; for (let i = 0; i < 5; i++) { const bx = 280 + i * 110; ctx.beginPath(); ctx.moveTo(bx, 950); ctx.lineTo(bx + 20, 760 + rnd(i) * 60); ctx.lineTo(bx + 90, 760 + rnd(i) * 60); ctx.lineTo(bx + 110, 950); ctx.fill(); ctx.fillRect(bx + 30, 700 + rnd(i) * 60, 22, 70); }
    ctx.restore();
    ctx.fillStyle = '#1C1620'; ctx.fillRect(536, 250, 8, 700); ctx.fillRect(290, 590, 500, 8);
    // desk
    ctx.fillStyle = DESK; ctx.fillRect(-300, 1040, W + 600, 70); ctx.fillStyle = DESK_DK; ctx.fillRect(-300, 1110, W + 600, H);
    ctx.fillStyle = '#241812'; ctx.fillRect(-300, 1100, W + 600, 14);
    // blank paper (no writing) + candle away from it
    ctx.save(); ctx.translate(640, 1066); ctx.rotate(-0.05); ctx.fillStyle = PAPER; ctx.beginPath(); ctx.moveTo(-110, -16); ctx.lineTo(110, -22); ctx.lineTo(130, 24); ctx.lineTo(-124, 30); ctx.closePath(); ctx.fill(); ctx.restore();
    candle(930, 1060, 0.9, lt);
    // Molly seated from behind: chair back in front of her
    const wr = Math.sin(lt * 5) * 6;
    molly(470, 1300, 1.55, lt, { hand: 'right' });
    ctx.strokeStyle = DRESS; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(470 + 56, 1300 - 393); ctx.lineTo(600 + wr, 1050); ctx.stroke();
    ctx.fillStyle = '#2E1E16'; ctx.beginPath(); ctx.moveTo(360, 1480); ctx.lineTo(370, 1060); ctx.quadraticCurveTo(470, 1020, 570, 1060); ctx.lineTo(580, 1480); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4A3024'; ctx.fillRect(400, 1100, 140, 16); ctx.fillRect(400, 1180, 140, 12);
    glow(930, 920, 420, 0.25);
    P.tag('PUDUKKOTTAI', 540, 1380, lt, Wd('pudukottai', 8) - t8 + 0.05, { size: 50, bg: OCHRE });
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(t8 + 0.1, 'slide', { gain: 0.3 });

  // 8b ── ghost of the red-ochre palace, empty path with unlit lamps (STATE HONOURS?), grey block on the sheet (REFUSED) ─
  S('c_honours', tState, { cam: [540, 900], zoom: 0.04, note: 'a pale ghostly vision of the red-ochre palace with an empty ceremonial path lined by unlit stone lamps (STATE HONOURS?); in front the blank sheet on the desk edge: a plain grey block with no text presses down on it, shake, the vision greys out (REFUSED)' }, (lt) => {
    const tp = tPerm - tState, gk = eio(clamp((lt - tp - 0.05) / 0.7));
    const [sx, sy] = P.shk(lt, tp + 0.18, 16, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#EADBD0', '#E5CFC2', '#DCC0B0'].map((c) => P.mix(c, '#5E626A', gk)), sun: [540, 520, 150], sunCol: P.mix('#F6E6D6', '#6E7278', gk), horizon: 900 });
    ctx.save(); ctx.globalAlpha = 1 - gk * 0.85;
    palace(540, 860, 0.95, { ghost: 0.45 });
    // ceremonial path in perspective + unlit lamps
    ctx.fillStyle = P.mix('#E8D8C4', '#F2E6DA', 0.3); ctx.fillRect(-300, 860, W + 600, 700);
    ctx.fillStyle = '#F4EADC'; ctx.beginPath(); ctx.moveTo(490, 860); ctx.lineTo(590, 860); ctx.lineTo(900, 1500); ctx.lineTo(180, 1500); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const k = i / 4, y = lerp(900, 1420, Math.pow(k, 1.4)), s = lerp(0.25, 1, Math.pow(k, 1.4));
      for (const sd of [-1, 1]) {
        const x = 540 + sd * lerp(70, 400, Math.pow(k, 1.4));
        ctx.fillStyle = P.mix('#B8A48E', '#F2E6DA', 0.3); ctx.fillRect(x - 10 * s, y - 180 * s, 20 * s, 180 * s);
        ctx.beginPath(); ctx.ellipse(x, y - 186 * s, 34 * s, 12 * s, 0, 0, Math.PI); ctx.fill();
        ctx.fillRect(x - 26 * s, y - 6 * s, 52 * s, 10 * s);
      }
    }
    fogBands(lt, 820, 4, 0.25, '246,236,226', 20);
    ctx.restore();
    // desk edge + blank sheet
    ctx.fillStyle = DESK; ctx.fillRect(-300, 1250, W + 600, H); ctx.fillStyle = DESK_DK; ctx.fillRect(-300, 1250, W + 600, 16);
    ctx.save(); ctx.translate(540, 1350); ctx.rotate(-0.03); ctx.fillStyle = PAPER; ctx.fillRect(-190, -70, 380, 150); ctx.restore();
    // the plain grey block (no text) drops onto the sheet
    const dropK = clamp((lt - tp) / 0.18), lift = clamp((lt - tp - 1.3) / 0.5);
    if (lt > tp) {
      const by = lerp(-200, 1310, eo(dropK)) - eio(lift) * 60;
      ctx.fillStyle = 'rgba(20,16,20,0.35)'; ctx.fillRect(540 - 150 + 12, by - 70 + 14, 300, 150);
      ctx.fillStyle = '#6E7076'; ctx.fillRect(540 - 150, by - 70, 300, 150);
      ctx.fillStyle = '#585A60'; ctx.fillRect(540 - 150, by + 60, 300, 20);
      ctx.fillStyle = '#84868C'; ctx.fillRect(540 - 150, by - 70, 300, 14);
    }
    ctx.restore();
    const shA = 1 - clamp((lt - tp) / 0.25);
    if (shA > 0) { ctx.save(); ctx.globalAlpha = shA; P.tag('STATE HONOURS?', 540, 300, lt, 0.1, { size: 74, bg: OCHRE }); ctx.restore(); }
    P.tag('REFUSED', 540, 360, lt, Wd('refused', 8) - tState - 0.1, { size: 104, bg: G.crimson });
    P.grain(); P.border();
  });
  cue(tPerm + 0.18, 'thud', { gain: 0.65 });

  // 8c ── grey London fog, plain brick chimneys (no smoke), the ring still on a wet windowsill (LONDON) ───────────────
  S('c_london', tHe, { cam: [540, 1150], zoom: 0.05, note: 'soft grey London fog over plain brick chimney stacks (no smoke), close on a wet stone windowsill: the gold ring lies still, a faint reflection, fog drifting across (LONDON)' }, (lt) => {
    P.bg(lt, { bands: ['#8E969C', '#9EA5AA', '#AEB3B6'], sun: [700, 520, 70], sunCol: '#D2D4D2', horizon: 1100 });
    // far roofs + chimney stacks, fading into fog
    for (let r = 0; r < 2; r++) {
      const base = 820 + r * 160, col = P.mix(r ? BRICK_DK : '#8A7A78', FOG, r ? 0.35 : 0.6);
      ctx.fillStyle = col; ctx.save(); ctx.translate(-lt * (6 + r * 6), 0);
      for (let i = -1; i < 7; i++) {
        const bx = i * 200 + r * 90; ctx.fillRect(bx, base, 180, 600); ctx.beginPath(); ctx.moveTo(bx - 10, base); ctx.lineTo(bx + 90, base - 70); ctx.lineTo(bx + 190, base); ctx.fill();
        ctx.fillRect(bx + 120, base - 150, 40, 120); for (let p = 0; p < 2; p++) ctx.fillRect(bx + 122 + p * 20, base - 172, 14, 24);
      }
      ctx.restore();
      fogBands(lt + r * 3, base - 120, 3, 0.28, '214,218,220', 18 + r * 6);
    }
    // window frame + wet stone sill (foreground)
    ctx.fillStyle = '#4A4E54'; ctx.fillRect(-300, -300, 400, H + 600); ctx.fillRect(W - 100, -300, 400, H + 600);
    ctx.fillStyle = '#9A9C9E'; ctx.fillRect(-300, 1240, W + 600, 70);
    ctx.fillStyle = '#7C7E82'; ctx.fillRect(-300, 1310, W + 600, 40);
    ctx.fillStyle = '#3C3E44'; ctx.fillRect(-300, 1350, W + 600, H);
    // wet sheen + drops sliding
    ctx.fillStyle = 'rgba(230,236,240,0.25)'; ctx.fillRect(-300, 1244, W + 600, 6);
    for (let i = 0; i < 9; i++) { const dx = 80 + rnd(i) * 920, dy = 1250 + ((lt * 30 + rnd(i + 3) * 60) % 60); ctx.fillStyle = 'rgba(235,240,244,0.55)'; ctx.beginPath(); ctx.ellipse(dx, dy, 5, 7, 0, 0, TAU); ctx.fill(); }
    // the ring lying flat, still, with reflection
    ctx.save(); ctx.globalAlpha = 0.3; ring(560, 1300, 74, 16, 14, { depth: -8 }); ctx.restore();
    glow(560, 1270, 140, 0.3);
    ring(560, 1270, 74, 18, 15, { depth: 7 });
    fogBands(lt, 1000, 3, 0.18, '226,230,232', 34);
    P.tag('LONDON', 540, 420, lt, Wd('london', 8) - tHe + 0.05, { size: 90, bg: '#55606E' });
    P.grain(); P.border();
  });
  cue(tHe + 0.1, 'whoosh', { gain: 0.3 });

  // 9 ── continuity map 11 / 38, next stop Thanjavur (no captions) ───────────────────────────────────────────────────
  S('c_map', L(9) - 0.05, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Pudukkottai paints in, 11 / 38, next stop Thanjavur (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 11, lt, d });
  });
  cue(L(9) + 0.4, 'sparkle', { gain: 0.45 });

  // 10 ── dusk cliff: Raja, son, Molly from behind facing the far east over a dark sea (LOVE? / PUSHED OUT?), arrow ───
  const t10 = L(10), tAnd = Wd('and', 10), tRing = Wd('ring', 10);
  S('c_cliff', t10, { cam: [540, 1000], zoom: 0.04, note: 'teal-rose dusk, a cliff over a dark sea: the Raja (charcoal suit, emerald turban), the son and Molly from behind, hand in hand, facing the far east (LOVE? / PUSHED OUT?), arrow down to the captions on below' }, (lt) => {
    const o = (w) => Wd(w, 10) - t10;
    P.bg(lt, { bands: DUSK, sun: [740, 830, 70], sunCol: '#F2C9B0', horizon: 900 });
    P.sea(900, lt, { cols: ['#24424E', '#1A3440', '#122833'], amp: 7, gap: 110 });
    // glint path on the water
    for (let i = 0; i < 8; i++) { const y = 920 + i * 34, w = 30 + i * 18; ctx.fillStyle = `rgba(242,201,176,${0.45 - i * 0.04})`; ctx.fillRect(740 - w / 2 + Math.sin(lt * 2 + i) * 10, y, w, 5); }
    // cliff top foreground
    ctx.fillStyle = '#2C2A30'; ctx.beginPath(); ctx.moveTo(-300, H); ctx.lineTo(-300, 1250); ctx.lineTo(240, 1230); ctx.quadraticCurveTo(700, 1200, 1000, 1300); ctx.lineTo(1380, 1380); ctx.lineTo(1380, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3E3A40'; ctx.beginPath(); ctx.moveTo(-300, 1290); ctx.lineTo(300, 1270); ctx.quadraticCurveTo(700, 1250, 1100, 1350); ctx.lineTo(1100, 1380); ctx.quadraticCurveTo(700, 1290, -300, 1330); ctx.closePath(); ctx.fill();
    // grass tufts in the wind
    ctx.strokeStyle = '#4A5048'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const gx = rnd(i) * 1080, gy = 1250 + rnd(i + 2) * 60 + (gx > 700 ? (gx - 700) * 0.25 : 0), b = Math.sin(lt * 2 + i) * 8; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 10 + b, gy - 34); ctx.stroke(); }
    const sw = Math.sin(lt * 0.8) * 3;
    raja(330 + sw, 1240, 1.4, lt, { suit: true, hand: 'right' });
    molly(720 + sw, 1236, 1.35, lt, { hand: 'left' });
    son(520 + sw, 1238, 0.95, lt, { hand: 'both' });
    const fadeT = 1 - clamp((lt - o('below') + 0.2) / 0.3) * 0.5;
    ctx.save(); ctx.globalAlpha = fadeT;
    P.tag('LOVE?', 320, 330, lt, o('love'), { size: 92, bg: '#B5566A' });
    P.tag('PUSHED OUT?', 640, 520, lt, o('pushed'), { size: 78, bg: '#3C4A5E', rot: 0.04 });
    ctx.restore();
    const ap = eo(clamp((lt - o('below')) / 0.4));
    if (ap > 0) P.arrow(900, 1070, 900, 1430, ap, G.cream, 20);
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'swell', { gain: 0.3 });

  // 11 ── LOOP: A s1's low marble-floor hall; the ring drops, bounces on 'ring', crimson flash, spins on its edge ──────
  S('c_loop', tAnd, { cam: [540, 1200], zoom: 0.08, note: "LOOP (same hall/ring/light code as A s1): extreme low camera on the dark polished marble floor of the empty palace hall, teal dusk light from tall arched windows with rose sky; the plain gold ring falls in, bounces on 'ring' (bright hit), crimson flash + shake, spins fast on its edge -> back to frame 0" }, (lt) => {
    const off = tRing - tAnd - HIT, la = lt - off, u = la - HIT;   // la = A s1's clock (hit at HIT)
    const [sx, sy] = P.shk(la, HIT, 30, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    hall(lt);
    const r = ringState(la);
    if (r.y > -400) {
      const lift = clamp((FY - R1 - r.y) / 500);
      ctx.save(); ctx.globalAlpha = 0.55 * (1 - lift * 0.8); ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(r.x + 20, FY + 6, R1 * (0.5 + 0.6 * Math.abs(Math.cos(r.phi))) * (1 + lift), 20 * (1 + lift), 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-300, FY, W + 600, H); ctx.clip();
      ctx.translate(0, 2 * FY); ctx.scale(1, -1); ringA(r.x, r.y, R1, r.phi, r.roll, 0.28 * (1 - clamp(lift * 2.2))); ctx.restore();
      if (la < HIT + 0.05) {
        ctx.save(); ctx.globalAlpha = 0.5 * clamp((HIT + 0.05 - la) / 0.1) * clamp((la - HIT + 0.3) / 0.1); ctx.strokeStyle = AG_L; ctx.lineWidth = 6; ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(r.x + i * 46, r.y - R1 - 40 - Math.abs(i) * 20); ctx.lineTo(r.x + i * 46, r.y - R1 - 340 + Math.abs(i) * 60); ctx.stroke(); }
        ctx.restore();
      }
      ringA(r.x, r.y, R1, r.phi, r.roll);
    }
    P.burst(r.x, FY, la, HIT, { col: A_CRIMSON, r: 620, n: 16 });
    P.burst(r.x, FY, la, HIT + 0.03, { col: AG_L, r: 260, n: 10 });
    if (u > 0 && u < 0.6) {
      const e = eo(clamp(u / 0.5));
      for (let i = 0; i < 14; i++) { const dir = i % 2 ? 1 : -1, sp = 200 + 520 * rnd(i + 20); sparkle(r.x + dir * sp * e, FY - 10 - rnd(i + 21) * 120 * Math.sin(e * Math.PI), 10 + 16 * rnd(i + 22), AG_S, 1 - clamp(u / 0.6)); }
    }
    sparkle(r.x - R1 * 0.5 * Math.abs(Math.cos(r.phi)), r.y - R1 * 0.7, 26 + 14 * Math.sin(lt * 18), AG_S, la > 0.74 ? 0.8 : clamp((la - 0.52) / 0.1) * 0.6);
    ctx.restore();
    P.flash(0.55 * (u < 0 ? 0 : 1 - clamp(u / 0.3)), A_CRIMSON);
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(tAnd + 0.05, 'whoosh', { gain: 0.3 });
  cue(tRing, 'thud', { gain: 0.8 });
  cue(tRing + 0.01, 'bell', { gain: 0.7 });
}
