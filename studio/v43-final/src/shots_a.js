// v43 part A: lines 0-2 (0 .. L(3)). AAZHI 38 #11 Pudukkottai, Raja Martanda Bhairava Tondaiman. Episode device: THE GOLD RING
// (a plain gold wedding band, no engraving, no gems).
// HOOK: s1 extreme low close on the dark polished marble floor of an empty palace hall, deep teal dusk light from tall arched
// windows: the ring drops in (already falling at frame 0), bounces with a bright hit at 0.12 s + crimson flash + shake, then
// spins fast on its edge; REFUSED. s2 low angle on the red-ochre/cream palace at dusk: its tall carved double doors swing slowly
// shut, the warm light beam down the steps narrowing to nothing, dry leaves blowing across the steps; HOME?. s3 high wide: an
// empty dusk ocean, a tiny steamer on the horizon turning away, smoke trail bending back, rose sky darkening; EVEN IN DEATH,
// ILLUSTRATION. Mini card over the dark sea. Line 1 (calm): cream poster, 38-district map (1-10 painted, Pudukkottai outline
// with a tiny gold ring waiting), AAZHI 38, pulse S -> N, EVERY DISTRICT, red-earth + palmyra band along the foot. Line 2:
// PUDUKKOTTAI poster (red-ochre arcaded palace across a stepped temple tank, palmyras, red earth, warm gold sky) + STOP 11 / 38;
// a soft gold shimmer wipe left -> right onto the map zoom.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap, labelXY } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// colour code (ART.md)
const OCHRE = '#B5563A', OCHRE_DK = '#8A3E28', OCHRE_LT = '#C86A4B', PCREAM = '#EFE2C6', PCREAM_DK = '#D6C6A2';
const EARTH = '#C8754A', EARTH_DK = '#A65D38', PALMYRA = '#2A2A22';
const TEAL = '#1E4A57', TEAL_DK = '#12313B', TEAL_DKK = '#0B1F26', ROSE = '#D98C7E';
const GOLD = '#D9A94A', GOLD_D = '#7E5A1C', GOLD_M = '#B98A30', GOLD_L = '#F4D98A', GOLD_S = '#FFF6DA';
const CRIMSON = '#8E1A2A', WOOD = '#4A2A1C', WOOD_LT = '#6A3E28', WOOD_DK = '#2E1A12', BRASS = '#C9A04A';
const DUSK = [TEAL_DK, TEAL, '#3D6670', '#7F7B7A', '#B98478', ROSE];
const WARM = ['#F8E2A8', '#F4CF80', '#EDB863', '#E3A055'];
const CREAM = ['#F3E7C9', '#EFE1BF', '#EADAB4'];
const sl = (lt, t0, d, from) => from * (1 - eob(clamp((lt - t0) / d)));

// ---------- local shapes ----------
// the plain gold band: a ring standing in a vertical plane, turned by phi about the vertical axis, rolled by roll in the image
// plane. Drawn as an extruded band (back edge dark -> front edge bright) + a specular arc.
function ring(x, y, R, phi, roll = 0, a = 1) {
  const c = Math.cos(phi), s = Math.sin(phi), rx = Math.max(R * 0.035, R * Math.abs(c)), bw = R * 0.34, th = R * 0.15;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(roll); ctx.lineCap = 'round';
  const N = 9, dir = s >= 0 ? 1 : -1;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), off = (k - 0.5) * bw * Math.abs(s) * dir;
    ctx.strokeStyle = P.mix(GOLD_D, GOLD, eo(k)); ctx.lineWidth = th;
    ctx.beginPath(); ctx.ellipse(off, 0, rx, R, 0, 0, TAU); ctx.stroke();
  }
  const fo = 0.5 * bw * Math.abs(s) * dir;
  ctx.strokeStyle = GOLD_L; ctx.lineWidth = th * 0.45; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.strokeStyle = GOLD_S; ctx.lineWidth = th * 0.22; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 1.15, Math.PI * 1.38); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,218,0.6)'; ctx.lineWidth = th * 0.2; ctx.beginPath(); ctx.ellipse(fo, 0, rx, R, 0, Math.PI * 0.2, Math.PI * 0.32); ctx.stroke();
  ctx.restore();
}
function sparkle(x, y, r, col = GOLD_S, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, rr = i % 2 ? r * 0.22 : r; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// palmyra palm: straight dark trunk + a round fan crown. y = ground, h ~ 560*s
function palmyra(x, y, s = 1, lt = 0, col = PALMYRA) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  const sw = Math.sin(lt * 1.1 + x * 0.01) * 6;
  ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-11 + sw, -500); ctx.lineTo(11 + sw, -500); ctx.lineTo(17, 0); ctx.closePath(); ctx.fill();
  ctx.translate(sw, -510);
  // dead fronds hanging under the crown
  ctx.fillStyle = P.mix(col, '#6B5A3A', 0.35);
  for (let i = 0; i < 5; i++) { const xx = -40 + i * 20; ctx.beginPath(); ctx.moveTo(xx, -10); ctx.lineTo(xx - 14, 70 + (i % 2) * 20); ctx.lineTo(xx + 14, 66); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = col;
  for (let i = 0; i < 13; i++) {
    const an = -Math.PI * 1.08 + (i / 12) * Math.PI * 1.16 + Math.sin(lt * 1.5 + i) * 0.04, len = 120 + (i % 3) * 18;
    ctx.save(); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(0, 0);
    for (let k = 0; k <= 6; k++) { const aa = -0.32 + k * 0.107, rr = len * (k % 2 ? 0.86 : 1); ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
  ctx.restore();
}
// a cream-trimmed arch opening (x centre, y = base, w, h incl. the round top)
function archOpen(x, y, w, h, fill, trim = PCREAM, tw = 10) {
  const r = w / 2;
  ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(x - r - tw, y); ctx.lineTo(x - r - tw, y - h + r); ctx.arc(x, y - h + r, r + tw, Math.PI, 0); ctx.lineTo(x + r + tw, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - h + r); ctx.arc(x, y - h + r, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath(); ctx.fill();
}
// small domed corner kiosk (plain, no finial symbol)
function kiosk(x, y, s, col = PCREAM, dk = PCREAM_DK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.fillRect(-46, -70, 92, 70);
  ctx.fillStyle = dk; ctx.fillRect(-52, -78, 104, 12); ctx.fillRect(-30, -56, 16, 50); ctx.fillRect(14, -56, 16, 50);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-44, -78); ctx.quadraticCurveTo(-44, -150, 0, -160); ctx.quadraticCurveTo(44, -150, 44, -78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; ctx.fillRect(-3, -176, 6, 18);
  ctx.restore();
}
// long two-storey red-ochre arcaded palace with a raised centre block. x = centre, y = ground, s = scale (w ~ 960*s)
function palace(x, y, s, lt = 0, win = '#5A2A1E') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // wings
  ctx.fillStyle = OCHRE; ctx.fillRect(-480, -300, 960, 300);
  ctx.fillStyle = PCREAM; ctx.fillRect(-490, -312, 980, 22); ctx.fillRect(-490, -160, 980, 14); ctx.fillRect(-490, -10, 980, 10);
  for (let i = 0; i < 18; i++) { const xx = -460 + i * 54; ctx.fillRect(xx, -334, 30, 22); }
  for (let i = 0; i < 12; i++) {
    const xx = -430 + i * 78; if (Math.abs(xx) < 150) continue;
    archOpen(xx, -168, 40, 108, win, PCREAM, 7); archOpen(xx, -14, 44, 120, win, PCREAM, 7);
  }
  // centre block
  ctx.fillStyle = OCHRE_LT; ctx.fillRect(-170, -440, 340, 440);
  ctx.fillStyle = PCREAM; ctx.fillRect(-182, -452, 364, 24); ctx.fillRect(-182, -230, 364, 14);
  for (let i = 0; i < 7; i++) ctx.fillRect(-166 + i * 52, -478, 30, 26);
  ctx.beginPath(); ctx.moveTo(-90, -452); ctx.quadraticCurveTo(0, -530, 90, -452); ctx.closePath(); ctx.fill();
  archOpen(-90, -240, 50, 130, win, PCREAM, 8); archOpen(90, -240, 50, 130, win, PCREAM, 8); archOpen(0, -240, 60, 150, win, PCREAM, 8);
  archOpen(0, -12, 110, 200, win, PCREAM, 12); archOpen(-120, -12, 46, 140, win, PCREAM, 8); archOpen(120, -12, 46, 140, win, PCREAM, 8);
  kiosk(-150, -452, 0.62); kiosk(150, -452, 0.62); kiosk(-470, -312, 0.7); kiosk(470, -312, 0.7);
  ctx.restore();
}
function leaf(x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, -14, 22, 0); ctx.quadraticCurveTo(0, 12, -22, 0); ctx.fill(); ctx.restore();
}

// ---------- s1: the empty palace hall, extreme low on the marble floor ----------
const HZ = 1060, FY = 1330;
function hall(lt) {
  // dusk wall + tall arched windows glowing teal -> rose
  ctx.fillStyle = TEAL_DKK; ctx.fillRect(-300, -300, W + 600, H + 600);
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
const SHZ = 760;
function ocean(lt, d, dark = 0) {
  const k = clamp(lt / Math.max(1, d)) * 0.6 + dark;
  const bands = ['#2B4F5E', '#4C6670', '#86787A', '#B9837A', ROSE, '#E7A88C'].map((c) => P.mix(c, TEAL_DKK, clamp(k * 0.75)));
  const sunY = lerp(690, 770, eio(clamp(lt / Math.max(1, d))));
  P.bg(lt, { bands, sun: [300, sunY, 95], sunCol: P.mix('#F6C79A', ROSE, k), horizon: SHZ });
  // sea from the horizon down: flat dark bands + glitter path under the sun
  P.sea(SHZ, lt, { cols: [P.mix('#3E6370', TEAL_DKK, k * 0.6), P.mix(TEAL, TEAL_DKK, k * 0.6), P.mix(TEAL_DK, TEAL_DKK, k * 0.5), TEAL_DKK], amp: 6, gap: 230 });
  ctx.save(); ctx.globalAlpha = 0.5 * (1 - k * 0.6); ctx.fillStyle = '#F2C6A4';
  for (let i = 0; i < 26; i++) { const u = rnd(i + 30), y = SHZ + 12 + u * u * 900, w = lerp(18, 120, u) * (0.6 + 0.6 * Math.sin(lt * 3 + i)); ctx.fillRect(300 + (rnd(i + 31) - 0.5) * lerp(40, 360, u) - w / 2, y, Math.max(0, w), lerp(3, 10, u)); }
  ctx.restore();
  // long flat swell lines drifting
  ctx.strokeStyle = 'rgba(234,242,228,0.10)'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const y = SHZ + 60 + Math.pow((i + ((lt * 0.15) % 1)) / 9, 1.8) * 1100; ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y + 20); ctx.stroke(); }
}
// tiny far steamer, turning away: turn 0 = side-on (heading right), 1 = stern-on
function steamer(x, y, s, lt, turn) {
  const wid = lerp(1, 0.28, turn);
  // smoke trail first: puffs streaming back from the funnel, bending back (left, then down-wind) as the ship turns
  for (let i = 0; i < 16; i++) {
    const u = (i + ((lt * 2.2) % 1)) / 16, bx = -u * 260 * s * (0.4 + 0.6 * (1 - turn * 0.5)), by = -u * 70 * s + u * u * 50 * s;
    const r = (6 + u * 22) * s;
    ctx.fillStyle = `rgba(48,46,54,${0.7 * (1 - u)})`;
    ctx.beginPath(); ctx.arc(x + bx + Math.sin(u * 6 + lt) * 6 * s - 4 * s, y - 62 * s + by, r, 0, TAU); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.5) * 1.5); ctx.scale(s * wid, s); ctx.fillStyle = '#1A1C22';
  ctx.beginPath(); ctx.moveTo(-70, -16); ctx.lineTo(80, -18); ctx.lineTo(60, 2); ctx.lineTo(-62, 2); ctx.closePath(); ctx.fill();
  ctx.fillRect(-36, -32, 70, 16); ctx.fillRect(-4, -62, 14, 32); ctx.fillRect(-56, -48, 3, 32); ctx.fillRect(48, -50, 3, 34);
  ctx.restore();
  // a faint wake curving behind
  ctx.strokeStyle = 'rgba(234,242,228,0.35)'; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x - 60 * s * wid, y + 3);
  ctx.quadraticCurveTo(x - 140 * s, y + 6 + turn * 14 * s, x - 260 * s, y + 4 + turn * 30 * s); ctx.stroke();
}

// ---------- Pudukkottai poster (line 2) ----------
function tank(cx, top, bot, lt) {
  // stepped tank in perspective: cream/ochre steps closing in to a teal water plate reflecting the palace
  const N = 7;
  for (let i = 0; i < N; i++) {
    const k = i / N, y0 = lerp(top, bot, k * 0.45), y1 = lerp(bot, top, k * 0.25), hw0 = lerp(560, 300, k), hw1 = lerp(620, 420, k);
    ctx.fillStyle = i % 2 ? PCREAM_DK : PCREAM;
    ctx.beginPath(); ctx.moveTo(cx - hw0, y0); ctx.lineTo(cx + hw0, y0); ctx.lineTo(cx + hw1, y1); ctx.lineTo(cx - hw1, y1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(126,52,32,0.25)'; ctx.fillRect(cx - hw0, y0, hw0 * 2, 6);
  }
  const wy0 = lerp(top, bot, 0.45), wy1 = lerp(bot, top, 0.25), hw = 300, hwb = 420;
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - hw, wy0); ctx.lineTo(cx + hw, wy0); ctx.lineTo(cx + hwb, wy1); ctx.lineTo(cx - hwb, wy1); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#2F6E72'; ctx.fillRect(cx - 700, wy0, 1400, wy1 - wy0);
  // reflection of the palace: ochre blocks, wobbling
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 14; i++) { const y = wy0 + i * 9; ctx.fillStyle = i < 7 ? OCHRE : '#3E7C7C'; ctx.fillRect(cx - 360 + Math.sin(lt * 3 + i) * 10, y, 720, 6); }
  ctx.globalAlpha = 0.5; ctx.fillStyle = GOLD_L; for (let i = 0; i < 8; i++) ctx.fillRect(cx - 220 + rnd(i + 4) * 440 + Math.sin(lt * 2 + i) * 8, wy0 + 20 + rnd(i + 7) * (wy1 - wy0 - 30), 40, 4);
  ctx.restore();
}
function pudukPoster(lt) {
  P.bg(lt, { bands: WARM, sun: [800, 620, 120], sunCol: '#FFF4D2', horizon: 1000 });
  // far red-earth plain band
  const ey = sl(lt, 0, 0.6, 80);
  ctx.save(); ctx.translate(0, ey); ctx.fillStyle = EARTH; ctx.fillRect(-300, 960, W + 600, H); ctx.fillStyle = EARTH_DK; ctx.fillRect(-300, 1010, W + 600, 12); ctx.restore();
  // far palmyras
  ctx.save(); ctx.translate(-lt * 8, ey);
  [[60, 0.55], [150, 0.42], [900, 0.5], [1010, 0.62], [820, 0.38]].forEach(([x, s], i) => palmyra(x, 990, s, lt + i, '#5A3A2A'));
  ctx.restore();
  // the palace slides up from behind the tank
  const py = sl(lt, 0.05, 0.6, 180);
  palace(540 + lt * 5, 1000 + py, 0.98, lt);
  // tank in front
  const ty = sl(lt, 0.12, 0.6, 260);
  ctx.save(); ctx.translate(0, ty); tank(540, 1020, 1470, lt); ctx.restore();
  // near palmyras framing
  ctx.save(); ctx.translate(lt * 14, 0); palmyra(-10, 1500, 1.25, lt, PALMYRA); palmyra(1080, 1520, 1.12, lt + 2, PALMYRA); ctx.restore();
  const k = P.pop(lt, 0.15, 0.45);
  if (k > 0) P.title('PUDUKKOTTAI', 540, 245, 122, G.cream, { sc: k, track: 4, shadow: OCHRE_DK });
}

export function buildA(add, cue) {
  const t = {
    refused: Wd('refused', 0), tamil: Wd('tamil', 0), home: Wd('home', 0), even: Wd('even', 0), death: Wd('death', 0),
    aazhi: Wd('aazhi', 1), every: Wd('every', 1),
    stop: Wd('stop', 2), pud: Wd('pudukottai', 2),
  };
  const a2 = t.tamil - 0.1, a3 = t.even - 0.1;
  const aMini = Math.min(Le(0) + 0.05, L(1) - 0.3);
  const a4 = L(1), a5 = L(2), zoomAt = t.pud + 0.2;

  // A1 · 0.0 HOOK: the gold ring drops onto the dark marble floor of an empty hall, bounces (hit 0.12 s), spins on its edge
  add({ id: 'a1-ring-drop', at: 0, cam: [540, 1200], zoom: 0.1, note: 'extreme low close on the dark polished marble floor of an empty palace hall, teal dusk light from tall arched windows: the plain gold ring drops in, bounces (bright hit, crimson flash + shake at 0.12 s), then spins fast on its edge; REFUSED', draw: (lt) => {
    const u = lt - HIT;
    const [sx, sy] = P.shk(lt, HIT, 30, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    hall(lt);
    const r = ringState(lt);
    // floor shadow (tighter + darker the nearer the ring is to the floor)
    const lift = clamp((FY - R1 - r.y) / 500);
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - lift * 0.8); ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(r.x + 20, FY + 6, R1 * (0.5 + 0.6 * Math.abs(Math.cos(r.phi))) * (1 + lift), 20 * (1 + lift), 0, 0, TAU); ctx.fill(); ctx.restore();
    // mirror reflection in the polished floor
    ctx.save(); ctx.beginPath(); ctx.rect(-300, FY, W + 600, H); ctx.clip();
    ctx.translate(0, 2 * FY); ctx.scale(1, -1); ring(r.x, r.y, R1, r.phi, r.roll, 0.28 * (1 - clamp(lift * 2.2))); ctx.restore();
    // motion streaks while falling (frame 0 already moving)
    if (lt < HIT + 0.05) {
      ctx.save(); ctx.globalAlpha = 0.5 * clamp((HIT + 0.05 - lt) / 0.1); ctx.strokeStyle = GOLD_L; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(r.x + i * 46, r.y - R1 - 40 - Math.abs(i) * 20); ctx.lineTo(r.x + i * 46, r.y - R1 - 340 + Math.abs(i) * 60); ctx.stroke(); }
      ctx.restore();
    }
    ring(r.x, r.y, R1, r.phi, r.roll);
    // the hit: crimson star burst + a bright gold glint + sparks skittering along the floor
    P.burst(r.x, FY, lt, HIT, { col: CRIMSON, r: 620, n: 16 });
    P.burst(r.x, FY, lt, HIT + 0.03, { col: GOLD_L, r: 260, n: 10 });
    if (u > 0 && u < 0.6) {
      const e = eo(clamp(u / 0.5));
      for (let i = 0; i < 14; i++) { const dir = i % 2 ? 1 : -1, sp = 200 + 520 * rnd(i + 20); sparkle(r.x + dir * sp * e, FY - 10 - rnd(i + 21) * 120 * Math.sin(e * Math.PI), 10 + 16 * rnd(i + 22), GOLD_S, 1 - clamp(u / 0.6)); }
    }
    // second small tick at 0.52 and a steady glint on the spinning band
    sparkle(r.x - R1 * 0.5 * Math.abs(Math.cos(r.phi)), r.y - R1 * 0.7, 26 + 14 * Math.sin(lt * 18), GOLD_S, lt > 0.74 ? 0.8 : clamp((lt - 0.52) / 0.1) * 0.6);
    P.tag('REFUSED', 540, 330, lt, t.refused, { size: 128, bg: CRIMSON, fg: G.cream, rot: -0.05 });
    ctx.restore();
    P.flash(0.55 * (u < 0 ? 0 : 1 - clamp(u / 0.3)), CRIMSON);
    P.vignette(0.5); P.grain(); P.border();
  } });
  cue(0, 'thud', { gain: 1 }); cue(0.01, 'bell', { gain: 0.9 });

  // A2 · low angle on the red-ochre/cream palace at dusk: the tall carved double doors swing slowly shut, the light beam narrows
  add({ id: 'a2-doors-shut', at: a2, cam: [540, 1000], zoom: 0.06, note: 'low angle on the red-ochre/cream Pudukkottai palace at dusk: its tall carved arched double doors swing slowly shut on their own, the warm light beam down the steps narrowing to nothing; dry leaves blow across the steps; HOME?', draw: (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: null, horizon: 700 });
    // facade (slightly tapering upward = low angle)
    const DX = 540, DB = 1180, DW = 330, DH = 760;
    ctx.fillStyle = OCHRE; ctx.beginPath(); ctx.moveTo(-200, 1240); ctx.lineTo(-120, 120); ctx.lineTo(W + 120, 120); ctx.lineTo(W + 200, 1240); ctx.closePath(); ctx.fill();
    ctx.fillStyle = OCHRE_DK; ctx.fillRect(-300, 120, W + 600, 30);
    ctx.fillStyle = PCREAM; ctx.fillRect(-300, 150, W + 600, 26);
    // pilasters + side arches
    for (const px of [140, 940]) { archOpen(px, 1160, 120, 420, '#3A1A14', PCREAM, 14); ctx.fillStyle = 'rgba(217,140,126,0.25)'; ctx.fillRect(px - 60, 900, 120, 260); }
    for (const px of [290, 790]) { ctx.fillStyle = PCREAM_DK; ctx.fillRect(px - 26, 176, 52, 1010); ctx.fillStyle = PCREAM; ctx.fillRect(px - 26, 176, 18, 1010); }
    // the big doorway arch
    const r = DW / 2, top = DB - DH;
    ctx.fillStyle = PCREAM; ctx.beginPath(); ctx.moveTo(DX - r - 34, DB); ctx.lineTo(DX - r - 34, top + r); ctx.arc(DX, top + r, r + 34, Math.PI, 0); ctx.lineTo(DX + r + 34, DB); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PCREAM_DK; ctx.beginPath(); ctx.moveTo(DX - r - 12, DB); ctx.lineTo(DX - r - 12, top + r); ctx.arc(DX, top + r, r + 12, Math.PI, 0); ctx.lineTo(DX + r + 12, DB); ctx.closePath(); ctx.fill();
    const arch = () => { ctx.beginPath(); ctx.moveTo(DX - r, DB); ctx.lineTo(DX - r, top + r); ctx.arc(DX, top + r, r, Math.PI, 0); ctx.lineTo(DX + r, DB); ctx.closePath(); };
    // warm interior light
    ctx.save(); arch(); ctx.clip();
    const ig = ctx.createLinearGradient(0, top, 0, DB); ig.addColorStop(0, '#F3C27A'); ig.addColorStop(1, '#FBE3A8');
    ctx.fillStyle = ig; ctx.fillRect(DX - r, top, DW, DH);
    // closing: leaf angle from ~70 deg open to 0, heavy ease-in
    const close = clamp(lt / (d * 0.86)), ang = lerp(1.22, 0, close * close * (3 - 2 * close) * 0.35 + close * close * 0.65);
    const gap = Math.sin(ang);
    for (const side of [-1, 1]) {
      const hx = DX + side * r, lw = r, fx = hx - side * lw * Math.cos(ang), shrink = 1 - 0.1 * gap;
      const yT = (x) => top + r - Math.sqrt(Math.max(0, r * r - (x - DX) ** 2)) * 1;   // arch top following
      ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(hx, DB);
      const N = 12; for (let i = 0; i <= N; i++) { const xx = lerp(hx, fx, i / N); const yy = lerp(yT(hx + (DX - hx) * (i / N)), top + r * 0.15, 0) ; ctx.lineTo(xx, top + (yy - top) * (1 - (1 - shrink) * (i / N)) + (1 - shrink) * 40 * (i / N)); }
      ctx.lineTo(fx, DB - (1 - shrink) * 30); ctx.closePath(); ctx.fill();
      // carved panels (foreshortened with the leaf)
      const cw = Math.abs(fx - hx);
      if (cw > 8) {
        ctx.fillStyle = WOOD_DK;
        for (let k = 0; k < 4; k++) { const y0 = top + r * 0.9 + k * 140; const x0 = Math.min(hx, fx) + cw * 0.16, ww = cw * 0.68; ctx.fillRect(x0, y0, ww, 110); ctx.fillStyle = WOOD_LT; ctx.fillRect(x0 + ww * 0.15, y0 + 16, ww * 0.7, 78); ctx.fillStyle = WOOD_DK; }
        ctx.fillStyle = BRASS; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(Math.min(hx, fx) + cw * (0.2 + j * 0.3), top + r * 0.82 + k * 112, Math.max(2, 6 * cw / lw), 0, TAU); ctx.fill(); }
      }
    }
    // closed: a dark seam + a brass ring-pull pair
    if (gap < 0.05) { ctx.fillStyle = WOOD_DK; ctx.fillRect(DX - 4, top, 8, DH); ctx.strokeStyle = BRASS; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(DX - 26, DB - 380, 16, 0, TAU); ctx.arc(DX + 26, DB - 380, 16, 0, TAU); ctx.stroke(); }
    ctx.restore();
    // steps
    const STEPS = 6;
    for (let i = 0; i < STEPS; i++) { const y = DB + i * 72, ex = 120 + i * 40; ctx.fillStyle = i % 2 ? PCREAM_DK : PCREAM; ctx.fillRect(-300 - ex, y, W + 600 + ex * 2, 72); ctx.fillStyle = 'rgba(80,40,24,0.35)'; ctx.fillRect(-300, y + 62, W + 600, 10); }
    ctx.fillStyle = EARTH_DK; ctx.fillRect(-300, DB + STEPS * 72, W + 600, H);
    // the light beam spilling down the steps, narrowing with the gap
    const bw = Math.sin(ang) * r * 2 * 0.9;
    if (bw > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * clamp(bw / 80);
      const bg = ctx.createLinearGradient(0, DB, 0, H); bg.addColorStop(0, '#FBE3A8'); bg.addColorStop(1, 'rgba(251,227,168,0)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(DX - bw / 2, DB); ctx.lineTo(DX + bw / 2, DB); ctx.lineTo(DX + bw * 1.4, H); ctx.lineTo(DX - bw * 1.4, H); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // dry leaves blowing across the steps left -> right
    for (let i = 0; i < 18; i++) {
      const ph = (rnd(i + 50) + lt * (0.5 + 0.4 * rnd(i + 51))) % 1, x = lerp(-80, W + 80, ph), y = DB + 40 + rnd(i + 52) * 520 - Math.abs(Math.sin(ph * 9 + i)) * 60;
      leaf(x, y, 0.8 + rnd(i + 53) * 0.9, lt * 8 + i, i % 3 ? '#9A6A38' : '#C08A48');
    }
    P.tag('HOME?', 540, 330, lt, t.home - a2, { size: 120, bg: CRIMSON, rot: 0.04 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a2, 'whoosh', { gain: 0.8 }); cue(a2 + 0.85, 'thud', { gain: 0.5 });

  // A3 · high wide: an empty dusk ocean, a tiny steamer on the horizon turning away, smoke bending back, sky going dark
  add({ id: 'a3-steamer-away', at: a3, cam: [620, 820], zoom: 0.06, note: 'high wide view: empty ocean at dusk, a tiny far steamer on the horizon turning away, its smoke trail bending back, the rose sky going dark; EVEN IN DEATH title, ILLUSTRATION', draw: (lt, d) => {
    ocean(lt, d);
    const turn = eio(clamp(lt / (d * 0.9)));
    steamer(lerp(640, 700, turn), SHZ + 4, lerp(1.3, 0.85, turn), lt, turn);
    const k = P.pop(lt, t.death - a3 - 0.05, 0.45);
    if (k > 0) { P.title('EVEN IN', 540, 300, 120, G.cream, { sc: k, track: 6, shadow: TEAL_DKK }); P.title('DEATH', 540, 440, 200, ROSE, { sc: k, track: 8, shadow: TEAL_DKK }); }
    P.tag('ILLUSTRATION', 820, 1400, lt, 0.1, { size: 30, bg: TEAL_DK, rot: 0 });
    P.vignette(0.45); P.grain(); P.border();
  } });
  cue(a3, 'swell', { gain: 0.7, dur: 1.2 });

  // A3b · mini series card over the darkening sea
  add({ id: 'a3b-mini', at: aMini, cam: [540, 900], zoom: 0.03, note: 'drawMini series card (Pudukkottai 11 / 38) over the darkening dusk sea', draw: (lt, d) => {
    ocean(lt + (aMini - a3), (aMini - a3) + d, 0.25);
    P.flash(0.35, TEAL_DKK);
    drawMini(ctx, TNS.TN, { ep: 11, lt: lt + 0.25, d: d + 0.35, w: 660, h: 840, y: 820 });
    P.grain(); P.border();
  } });
  cue(aMini + 0.05, 'sparkle', { gain: 0.5 });

  // A4 · line 1, series concept (calm): cream poster, 38-district map (1-10 painted, Pudukkottai outline + gold ring), pulse S -> N
  let ORDER = null;
  const DONE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  add({ id: 'a4-series', at: a4, cam: [540, 860], zoom: 0.03, note: 'cream poster: Tamil Nadu 38-district map (1-10 painted, Pudukkottai an outline with a tiny gold ring waiting), AAZHI 38 / THE TAMIL NADU JOURNEY, outlines pulse south->north, painted 10 glow, EVERY DISTRICT, red-earth band with palmyras along the foot', draw: (lt) => {
    P.bg(lt, { bands: CREAM, sun: [540, 880, 470], sunCol: '#F7EDD2', horizon: 1900 });
    const TN = TNS.TN;
    if (!ORDER) ORDER = Array.from({ length: 38 }, (_, i) => i + 1).sort((a, b) => TN.d[b].label[1] - TN.d[a].label[1]);
    // red-earth band with small palmyras sliding up along the foot
    const hy = sl(lt, 0.2, 1.0, 260);
    ctx.save(); ctx.translate(0, hy);
    ctx.fillStyle = EARTH; ctx.fillRect(-300, 1470, W + 600, H); ctx.fillStyle = EARTH_DK; ctx.fillRect(-300, 1470, W + 600, 10);
    ctx.save(); ctx.translate(-lt * 10, 0); [[80, 0.32], [170, 0.24], [930, 0.3], [1020, 0.36], [860, 0.22]].forEach(([x, s], i) => palmyra(x, 1478, s, lt + i, '#6A3A26')); ctx.restore();
    ctx.restore();
    const rise = eo(clamp(lt / 0.8)), ev = t.every - a4;
    const th = { outline: 'rgba(28,26,34,0.9)', outlineDim: 'rgba(28,26,34,0.42)', empty: 'rgba(120,90,50,0.10)', accent: OCHRE };
    ctx.save(); ctx.globalAlpha = rise;
    const v = drawTNMap(ctx, TN, { box: { x: 110, y: 410 + (1 - rise) * 60, w: 860, h: 920 }, done: DONE, current: null, t: lt, lw: 2.6, theme: th });
    ctx.save(); ctx.translate(v.ox, v.oy); ctx.scale(v.s, v.s); ctx.lineJoin = 'round';
    ORDER.forEach((ep, k) => {
      const u = (lt - ev - k * 0.03) / 0.45; if (u < 0 || u > 1) return;
      const a = Math.sin(u * Math.PI);
      ctx.globalAlpha = rise * a * 0.45; ctx.fillStyle = GOLD_L; ctx.fill(TN.d[ep].path);
      ctx.globalAlpha = rise * a; ctx.strokeStyle = OCHRE_DK; ctx.lineWidth = 5 / v.s; ctx.stroke(TN.d[ep].path);
    });
    const gl = 0.5 + 0.5 * Math.sin(lt * 4), boost = clamp((lt - ev - 1.0) / 0.4);
    ctx.globalAlpha = rise; ctx.shadowColor = GOLD; ctx.shadowBlur = 14 + 18 * gl + 10 * boost; ctx.strokeStyle = GOLD; ctx.lineWidth = (3 + 2 * gl) / v.s;
    for (const ep of DONE) ctx.stroke(TN.d[ep].path);
    // Pudukkottai (11): still an outline, an ochre dashed edge flowing (next stop)
    const s11 = clamp((lt - 0.9) / 0.4);
    if (s11 > 0) {
      ctx.shadowBlur = 0; ctx.globalAlpha = rise * s11;
      ctx.strokeStyle = OCHRE; ctx.lineWidth = 6 / v.s; ctx.setLineDash([8 / v.s, 6 / v.s]); ctx.lineDashOffset = -lt * 20 / v.s; ctx.stroke(TN.d[11].path); ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.restore();
    // a tiny gold ring waits (bobbing, slowly turning) on Pudukkottai
    const [gx, gy] = labelXY(TN, v, 11), ga = clamp((lt - 0.9) / 0.4);
    if (ga > 0) {
      const s = eob(ga), by = gy - 44 - Math.abs(Math.sin(lt * 2.2)) * 10;
      ctx.save(); ctx.globalAlpha = 0.25 * s; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(gx, gy, 18 * s, 5 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
      ring(gx, by, 24 * s, 0.5 + lt * 1.4, 0.08 * Math.sin(lt * 1.7));
      sparkle(gx - 10, by - 18, 10 + 4 * Math.sin(lt * 5), GOLD_S, 0.9 * s);
    }
    const k = P.pop(lt, t.aazhi - a4 - 0.1, 0.45);
    if (k > 0) P.title('AAZHI 38', 540, 215 + sl(lt, t.aazhi - a4 - 0.1, 0.45, -80), 150, TEAL, { sc: k, track: 8 });
    P.title('THE TAMIL NADU JOURNEY', 540, 335, 50, G.ink, { shadow: null, a: clamp((lt - (t.aazhi - a4) - 0.3) / 0.4), track: 8 });
    P.tag('EVERY DISTRICT', 540, 1390, lt, ev, { size: 52, bg: OCHRE, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(a4, 'swell', { gain: 0.4, dur: 1.2 }); cue(t.aazhi, 'bell', { gain: 0.6 }); cue(t.every, 'sparkle', { gain: 0.7 });

  // A5 · line 2: PUDUKKOTTAI poster + STOP 11 / 38; a soft gold shimmer wipes left -> right onto the map zoom
  add({ id: 'a5-stop-zoom', at: a5, cam: [540, 960], zoom: 0.03, note: 'PUDUKKOTTAI poster (red-ochre and cream arcaded palace with small domed kiosks across a stepped temple tank, palmyras, red earth, warm gold sky), STOP 11/38 ticket; a soft gold shimmer wipe left->right onto drawZoom', draw: (lt, d) => {
    const zt = zoomAt - a5;
    const poster = (pt) => {
      pudukPoster(pt);
      ctx.save(); ctx.translate(540, 480); ctx.scale(1.15, 1.15); P.ticket(0, 0, pt, t.stop - a5 + 0.1, 11); ctx.restore();
      P.grain(); P.border();
    };
    if (lt <= zt) { poster(lt); return; }
    const z = lt - zt;
    drawZoom(ctx, TNS.TN, { ep: 11, lt: z, d: Math.max(0.9, d - zt) });
    const p = eio(clamp(z / 0.6)); if (p >= 1) return;
    const X = lerp(-300, W + 400, p), fx = (y) => X + Math.sin(y * 0.004 + z * 3) * 40 - (y - 960) * 0.12;
    // poster survives right of the shimmer front
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx(-200), -200);
    for (let y = -200; y <= H + 200; y += 40) ctx.lineTo(fx(y), y);
    ctx.lineTo(W + 600, H + 200); ctx.lineTo(W + 600, -200); ctx.closePath(); ctx.clip();
    poster(zt + z * 0.3);
    ctx.restore();
    // the soft gold shimmer band riding the front
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) {
      const wdt = 260 - j * 70, g = ctx.createLinearGradient(X - wdt, 0, X + wdt * 0.4, 0);
      g.addColorStop(0, 'rgba(217,169,74,0)'); g.addColorStop(0.75, `rgba(244,217,138,${0.35 + j * 0.15})`); g.addColorStop(1, 'rgba(255,246,218,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx(-200) - wdt, -200);
      for (let y = -200; y <= H + 200; y += 40) ctx.lineTo(fx(y) - wdt + j * 30, y);
      for (let y = H + 200; y >= -200; y -= 40) ctx.lineTo(fx(y) + wdt * 0.4, y);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (let i = 0; i < 30; i++) { const y = rnd(i + 90) * H, x = fx(y) - rnd(i + 91) * 220; sparkle(x, y, 10 + 22 * rnd(i + 92) * (0.6 + 0.4 * Math.sin(z * 14 + i)), GOLD_S, 0.9 * (1 - p * 0.5)); }
  } });
  cue(a5, 'slide', { gain: 0.4 }); cue(t.stop + 0.4, 'tock', { gain: 0.7 }); cue(zoomAt, 'sparkle', { gain: 0.7 }); cue(t.pud + 1.0, 'bell', { gain: 0.5 });
}
