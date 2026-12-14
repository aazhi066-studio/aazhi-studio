// v62 part C: lines 8-13 (L(8)=29.461 -> end 49.895). AAZHI 38 #30 Villupuram: the king who would not pay.
// c1-desfalls  battle dusk: Desingu alone on the dark bay, grey-violet riders closing in from both sides; on 'falls' an
//              orange star burst + shake, the saffron rider is gone in dust, his turban rolls, the bay runs on riderless;
//              on 'How' a dark brush wipe opens TWO arched panels (left: a plain sword drops into the dust; right: a
//              ring of spear tips around a small kneeling faceless shape) (HOW? / ACCOUNTS DISAGREE)
// c2-queen     night plain: a trail of rose petals runs from a foreground stone (rose veil with gold edge + two gold
//              bangles left on it) to a tiny far pyre glow on the horizon, flames + sparks (HIS YOUNG QUEEN / IT IS SAID)
// c3-enemy     dawn-grey: the Nawab's big maroon silhouette alone on a ridge, sash streaming in the wind, the army as a
//              grey band of spear tips behind; SILENT BEAT 39.25-40.15 (wind + dust only) (THE ENEMY? / TRADITION SAYS)
// c4-ranipet   dawn: plain whitewashed houses slide up beside the pale Palar, rose petals drift down onto the roofs
//              (RANIPET / THE QUEEN'S TOWN)
// c5-map       continuity 30 / 38, next stop Tiruvannamalai (nocap)
// c6-ask       dusk ridge: the two horses, riderless, stand side by side against the setting sun (PRIDE, OR HONOUR?)
// c7-loop      a1Charge preroll (lt -d -> 0) -> ends exactly on frame 0 (rewatch loop)
// Rules: faceless, no flags/symbols, no blood/bodies, the queen never in or near the fire, deterministic (rnd only).
import * as P from './poster.js';
import { C, horse, plainBg, a1Charge } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';

// ---------- local colours (ART.md colour code) ----------
const INK = '#1C1A22', CREAM = '#F6ECD2', GOLD = '#E9B23C';
const DUSK = ['#3A2638', '#7E3B3F', '#D2603C', '#F29A4F'];
const NIGHT = '#16182E', MOON = '#F3EBD0';
const FIRE = ['#FFD15C', '#F59A3A', '#E0553A'];
const DAWN = ['#B9C9D8', '#EDB9A0', '#F7E2C2'];
const PALAR = '#8DB6C6';
const ROSE = '#C24A63', ROSE_LT = '#E07A8E', ROSE_DK = '#8E2F47';
const DES = '#E58A2E', TURB = '#F3E6C8', BAY = '#5A3A2A', SADDLE = '#B8322E', WHITE = '#DCD6CC';
const NAWAB = '#7A2E3A', ARMY = '#5B5470', ARMY_DK = '#3E3850';
const EARTH = '#C77A45', DUST = '#E2B27E';
const col = (k, d) => (C && C[k]) || d;

// ---------- small local shapes ----------
function glow(x, y, r, a, rgb) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function stars(n, ymax, lt, seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 3.3 + seed) * W, y = 70 + rnd(i * 5.1 + seed * 7) * (ymax - 70), a = 0.35 + 0.3 * Math.sin(lt * 2.4 + i * 1.7);
    ctx.fillStyle = `rgba(243,235,208,${a.toFixed(3)})`; ctx.fillRect(x, y, 3 + (i % 3), 3 + (i % 3));
  }
}
function ell(x, y, rx, ry, c, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
function petal(x, y, s, rot, c = ROSE) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(13, -6, 0, 14); ctx.quadraticCurveTo(-13, -6, 0, -14); ctx.fillStyle = c; ctx.fill();
  ctx.restore();
}
// cream turban with a small plain gold band (rolling in the dust)
function turban(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(0, 0, 40, 26, TURB); ctx.strokeStyle = '#D8C8A4'; ctx.lineWidth = 5;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, i * 8, 34, 6, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
  ctx.fillStyle = GOLD; ctx.fillRect(-38, 6, 76, 7);
  ctx.restore();
}
function dustPuff(x, y, r, a, c = DUST) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  ell(x, y, r, r * 0.62, c); ell(x - r * 0.7, y + r * 0.15, r * 0.7, r * 0.45, c); ell(x + r * 0.75, y + r * 0.1, r * 0.65, r * 0.42, c);
  ctx.restore();
}
// spear: shaft + leaf tip, from (x0,y0) pointing to (x1,y1) (tip at x1,y1)
function spear(x0, y0, x1, y1, c = INK, w = 7) {
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(x1, y1); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-6, -11); ctx.lineTo(-14, 0); ctx.lineTo(-6, 11); ctx.closePath(); ctx.fillStyle = '#C9C2B5'; ctx.fill();
  ctx.restore();
}
// plain curved sword (no inscription), hilt at origin, blade along -y
function sword(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-4, -120, 36, -230); ctx.quadraticCurveTo(14, -120, 9, 0); ctx.closePath(); ctx.fillStyle = '#D9D4C8'; ctx.fill();
  ctx.fillStyle = GOLD; ctx.fillRect(-26, -2, 52, 10); ctx.fillStyle = '#4A3428'; ctx.fillRect(-6, 8, 12, 46); ell(0, 58, 10, 9, GOLD);
  ctx.restore();
}
// arched panel path (Gingee-window style)
function archPath(x, y, w, h) {
  const r = w / 2; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
}
// small far rider token (army silhouette on the horizon)
function farRider(x, y, s, lt, i) {
  const b = Math.sin(lt * 9 + i) * 3 * s;
  ctx.fillStyle = ARMY_DK;
  ell(x, y - 46 * s + b, 34 * s, 16 * s, ARMY_DK);
  ctx.fillRect(x - 26 * s, y - 40 * s + b, 7 * s, 40 * s); ctx.fillRect(x + 18 * s, y - 40 * s + b, 7 * s, 40 * s);
  ctx.beginPath(); ctx.moveTo(x + 26 * s, y - 56 * s + b); ctx.lineTo(x + 46 * s, y - 84 * s + b); ctx.lineTo(x + 34 * s, y - 50 * s + b); ctx.fill();
  ctx.fillStyle = ARMY; ctx.fillRect(x - 8 * s, y - 96 * s + b, 16 * s, 40 * s); ell(x, y - 104 * s + b, 9 * s, 9 * s, ARMY);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 70 * s + b); ctx.lineTo(x + 14 * s, y - 150 * s + b); ctx.stroke();
}
// pyre glow: tiny far fire (flames + sparks), no figure ever
function pyre(x, y, s, lt, flare = 0) {
  glow(x, y - 30 * s, 340 * s * (1 + flare * 0.3), 0.55 + flare * 0.2, '245,154,58');
  glow(x, y - 20 * s, 120 * s, 0.7, '255,209,92');
  ctx.fillStyle = '#2A1A20'; ctx.fillRect(x - 60 * s, y - 14 * s, 120 * s, 16 * s); // the stacked logs, plain block
  for (let i = 0; i < 7; i++) {
    const fx = x + (i - 3) * 15 * s, h = (70 + 50 * Math.sin(i * 2.1 + 1) + 22 * Math.sin(lt * 7 + i * 1.9)) * s * (1 + flare * 0.35);
    const c = FIRE[i % 3 === 1 ? 0 : i % 3 === 0 ? 1 : 2];
    ctx.beginPath(); ctx.moveTo(fx - 16 * s, y - 12 * s); ctx.quadraticCurveTo(fx - 10 * s + Math.sin(lt * 9 + i) * 6 * s, y - h * 0.6, fx + Math.sin(lt * 6 + i) * 8 * s, y - h);
    ctx.quadraticCurveTo(fx + 12 * s, y - h * 0.5, fx + 16 * s, y - 12 * s); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const ph = (lt * (0.35 + rnd(i) * 0.3) + rnd(i + 40)) % 1, sx = x + (rnd(i + 7) - 0.5) * 80 * s + Math.sin(lt * 2 + i) * 18 * s * ph;
    const sy = y - 60 * s - ph * (380 + flare * 120) * s;
    ctx.globalAlpha = (1 - ph) * 0.9; ctx.fillStyle = i % 2 ? FIRE[0] : FIRE[1]; ctx.fillRect(sx, sy, 4, 4);
  }
  ctx.globalAlpha = 1;
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── 8: c1 Desingu falls, then two versions
  const t8 = L(8), t9 = L(9);
  const tF = Wd('falls', 8) - t8, tHow = Wd('How', 8) - t8, tDis = Wd('disagree', 8) - t8;
  S('c1-desfalls', t8, { cam: [540, 1050], zoom: 0.035, note: 'battle dusk: Desingu alone on the dark bay, grey-violet riders close in from both sides; on falls an orange burst + shake, the rider gone in dust, his turban rolls, the bay runs on riderless; on How a dark brush wipe opens two arched panels: a plain sword drops into the dust / a ring of spear tips around a small kneeling faceless shape (HOW? / ACCOUNTS DISAGREE)' }, (lt, d) => {
    if (lt < tHow + 0.25) {
      const [sx, sy] = P.shk(lt, tF, 22, 0.55);
      ctx.save(); ctx.translate(sx, sy);
      plainBg(lt, { y: 1000, sun: [540, 760, 230], dust: 0.6 });
      // far wall of riders on the horizon
      for (let i = 0; i < 16; i++) farRider(-20 + i * 72 + (i % 2) * 20, 1006 + (i % 2) * 8, 0.55, lt, i);
      const close = eio(clamp(lt / (tF + 0.4)));
      // the ring closing in (side riders, mid-ground)
      for (let j = 0; j < 3; j++) {
        const yy = 1150 + j * 34, s = 0.5 + j * 0.04, gap = 360 - j * 50;
        horse(lerp(-260, 540 - gap - 70, close) - j * 30, yy, s, lt + j * 0.17, { col: j % 2 ? ARMY_DK : ARMY, gait: 'gallop', rider: 'army', saddle: null, dust: true });
        horse(lerp(W + 260, 540 + gap + 70, close) + j * 30, yy, s, lt + j * 0.23 + 0.4, { col: j % 2 ? ARMY : ARMY_DK, gait: 'gallop', rider: 'army', saddle: null, dust: true, flip: true });
      }
      // Desingu / the riderless bay
      const fell = lt >= tF, run = Math.max(0, lt - tF);
      const hx = 540 + run * run * 260 + run * 360;
      horse(hx, 1330, 0.78, lt, { col: col('bay', BAY), gait: 'gallop', saddle: col('saddle', SADDLE), rider: fell ? null : 'desingu', sword: true, dust: true });
      if (fell) {
        // dust swallowing the spot, turban rolling away
        for (let i = 0; i < 5; i++) dustPuff(500 + (i - 2) * 70 + run * 40 * (i - 2), 1150 - i * 18 - run * 60, 70 + run * 90, clamp(0.75 - run * 0.35), i % 2 ? DUST : '#D9A06C');
        turban(470 - run * 170, 1345 - Math.abs(Math.sin(run * 7)) * 24 * Math.exp(-run * 2), 1.0, -run * 7);
      }
      P.burst(520, 1140, lt, tF, { col: '#F29A4F', r: 340, n: 14 });
      P.burst(520, 1140, lt, tF + 0.06, { col: '#FFD15C', r: 180, n: 10 });
      ctx.restore();
    }
    if (lt >= tHow - 0.05) {
      const k = clamp((lt - tHow + 0.05) / 0.3);
      if (lt >= tHow + 0.25) {
        ctx.fillStyle = DUSK[0]; ctx.fillRect(-300, -300, W + 600, H + 600);
        for (let i = 0; i < 4; i++) { ctx.fillStyle = P.mix(DUSK[0], DUSK[1], i * 0.18); ctx.fillRect(-300, 1400 + i * 60, W + 600, 70); }
        const kl = eo(clamp((lt - tHow - 0.1) / 0.4)), kr = eo(clamp((lt - tHow - 0.2) / 0.4));
        // LEFT: sword drops into the dust
        const lx = lerp(-520, 70, kl), py = 380, pw = 450, ph = 960;
        ctx.save(); ctx.fillStyle = INK; archPath(lx + 12, py + 14, pw, ph); ctx.fill();
        archPath(lx, py, pw, ph); ctx.clip();
        P.bg(lt, { bands: DUSK, sun: [lx + pw * 0.5, py + 560, 150], sunCol: '#E8683A', horizon: py + 700 });
        ctx.fillStyle = EARTH; ctx.fillRect(lx - 10, py + 700, pw + 20, 300);
        ctx.fillStyle = '#A9643A'; for (let i = 0; i < 6; i++) ctx.fillRect(lx + rnd(i + 3) * pw, py + 730 + i * 38, 60 + rnd(i) * 50, 6);
        const ls = lt - tHow - 0.4, land = 0.55, u = clamp(ls / land);
        const swY = lerp(py + 40, py + 640, u * u), swR = lerp(-2.2, 0.35, eo(u));
        if (ls > 0) sword(lx + pw * 0.5, swY, 1.15, swR + Math.PI);
        if (ls > land) for (let i = 0; i < 3; i++) dustPuff(lx + pw * 0.5 + (i - 1) * 60, py + 900 - (ls - land) * 40, 40 + (ls - land) * 60, clamp(0.8 - (ls - land) * 0.6));
        ctx.restore();
        // RIGHT: ring of spears around a kneeling faceless shape
        const rx = lerp(W + 520, 560, kr);
        ctx.save(); ctx.fillStyle = INK; archPath(rx + 12, py + 14, pw, ph); ctx.fill();
        archPath(rx, py, pw, ph); ctx.clip();
        P.bg(lt, { bands: DUSK, sun: null, horizon: py + 700 });
        ctx.fillStyle = EARTH; ctx.fillRect(rx - 10, py + 700, pw + 20, 300);
        const cx = rx + pw * 0.5, cy = py + 820;
        ell(cx, cy + 6, 120, 18, 'rgba(58,38,56,0.35)');
        P.person(cx - 10, cy, 0.78, { col: DES, hat: 'turban', hatCol: TURB, pose: 'kneel' });
        const sp = eo(clamp((lt - tHow - 0.5) / 0.6));
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (1.05 + i * 0.112), r0 = 520, r1 = lerp(330, 200, sp);
          const ox = cx + Math.cos(a) * r0, oy = cy - 120 + Math.sin(a) * r0 * 0.9, tx = cx + Math.cos(a) * r1, ty = cy - 120 + Math.sin(a) * r1 * 0.9;
          spear(ox, oy, tx, ty, ARMY_DK, 9);
        }
        ctx.restore();
        // seam
        ctx.save(); ctx.globalAlpha = kr * kl; ctx.fillStyle = CREAM; ctx.fillRect(540 - 4, py + 160, 8, ph - 200); ctx.restore();
        P.tag('HOW?', 540, 250, lt, tHow + 0.1, { bg: CREAM, fg: INK, size: 70 });
        P.tag('ACCOUNTS DISAGREE', 540, 1398, lt, tDis, { bg: '#D2603C', fg: CREAM, size: 50, rot: 0.03 });
      }
      if (k < 1) P.brushWipe(k * 1.25, DUSK[0]);
    }
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(t8 + 0.05, 'drum', { gain: 0.25 });
  cue(t8 + tF - 0.22, 'slam', { gain: 0.4 });
  cue(t8 + tF, 'thud', { gain: 0.6 });
  cue(t8 + tHow - 0.05, 'whoosh', { gain: 0.25 });
  cue(t8 + tDis, 'tock', { gain: 0.4 });
  cue(t8 + tDis + 0.24, 'tock', { gain: 0.35 });

  // ── 9: c2 the queen: petals to a far glow (she is never shown near the fire)
  const t10 = L(10), tQueen = Wd('queen', 9) - t9, tSaid = Wd('said', 9) - t9, tFire = Wd('fire', 9) - t9;
  const PX = 360, PY = 905; // far pyre on the horizon
  const trail = (u) => { // bezier from the foreground stone to the pyre (u 0..1)
    const x0 = 330, y0 = 1330, x1 = 980, y1 = 1150, x2 = 120, y2 = 990, x3 = PX + 20, y3 = PY + 4;
    const m = 1 - u; return [m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3, m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3];
  };
  S('c2-queen', t9, { cam: [520, 1000], zoom: 0.035, note: 'night plain: rose petal trail from a foreground stone (rose veil with gold edge + two gold bangles left on it) winding to a tiny far pyre glow on the horizon, flames + sparks; no person anywhere near the fire (HIS YOUNG QUEEN / IT IS SAID)' }, (lt, d) => {
    const fl = clamp((lt - tFire) / 0.4) * clamp(1 - (lt - tFire - 0.8) / 0.8);
    P.bg(lt, { bands: ['#0E0F22', NIGHT, '#1D1F3E', '#272849'], sun: [840, 330, 58], sunCol: MOON, horizon: PY });
    stars(55, 820, lt, 9);
    glow(840, 330, 200, 0.16, '243,235,208');
    // dark plain bands
    const pl = ['#241A2A', '#2A1E2C', '#30212C', '#36242C'];
    pl.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, PY + (i ? 40 + i * i * 70 : 0), W + 600, H); });
    // far low hills (Gingee, tiny) left + right of the glow
    ctx.fillStyle = '#1A1630'; ctx.beginPath(); ctx.moveTo(620, PY + 2); ctx.quadraticCurveTo(700, PY - 70, 780, PY - 30); ctx.quadraticCurveTo(840, PY - 90, 930, PY - 20); ctx.lineTo(1100, PY + 2); ctx.closePath(); ctx.fill();
    pyre(PX, PY + 4, 0.55, lt, fl);
    // warm light on the ground under the glow
    ctx.save(); ctx.globalAlpha = 0.35 + fl * 0.15; ell(PX, PY + 30, 300, 26, '#7E3B3F'); ctx.restore();
    // petal trail (appears from the stone outwards)
    const rev = eo(clamp(lt / 2.6));
    for (let i = 0; i < 46; i++) {
      const u = (i + 0.5) / 46; if (u > rev) break;
      const [x, y] = trail(u), s = lerp(1.25, 0.3, Math.pow(u, 0.7)), k = clamp((rev - u) * 8);
      petal(x + (rnd(i) - 0.5) * 40 * s, y + (rnd(i + 3) - 0.5) * 16 * s + Math.sin(lt * 2 + i) * 2, s * (0.6 + 0.4 * k), rnd(i + 9) * 6 + Math.sin(lt * 1.5 + i) * 0.2, i % 3 ? ROSE : ROSE_LT);
    }
    // a few petals lifting in the wind toward the glow
    for (let i = 0; i < 6; i++) { const ph = (lt * 0.22 + rnd(i + 21)) % 1, [x, y] = trail(0.15 + ph * 0.6); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9; petal(x + 30, y - 60 - ph * 80, 0.9 - ph * 0.5, lt * 3 + i, ROSE_LT); }
    ctx.globalAlpha = 1;
    // foreground stone with the veil + bangles (nobody here)
    const sx = 250, sy = 1400;
    ell(sx + 20, sy + 6, 260, 30, 'rgba(10,8,16,0.5)');
    ctx.beginPath(); ctx.moveTo(sx - 240, sy); ctx.quadraticCurveTo(sx - 230, sy - 150, sx - 80, sy - 190); ctx.quadraticCurveTo(sx + 120, sy - 210, sx + 210, sy - 110); ctx.quadraticCurveTo(sx + 250, sy - 40, sx + 240, sy); ctx.closePath(); ctx.fillStyle = '#4A4253'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx - 80, sy - 190); ctx.quadraticCurveTo(sx + 120, sy - 210, sx + 210, sy - 110); ctx.quadraticCurveTo(sx + 60, sy - 150, sx - 80, sy - 190); ctx.fillStyle = '#6A6074'; ctx.fill();
    // the veil draped over the stone, hem moving
    const wv = Math.sin(lt * 1.8) * 10, wv2 = Math.sin(lt * 2.3 + 1) * 8;
    ctx.beginPath(); ctx.moveTo(sx - 150, sy - 170); ctx.quadraticCurveTo(sx - 20, sy - 215, sx + 90, sy - 180);
    ctx.quadraticCurveTo(sx + 120 + wv, sy - 110, sx + 150 + wv2, sy - 30); ctx.quadraticCurveTo(sx + 60, sy - 60 + wv * 0.5, sx - 20, sy - 40);
    ctx.quadraticCurveTo(sx - 110, sy - 60, sx - 190 + wv2 * 0.5, sy - 30); ctx.quadraticCurveTo(sx - 180, sy - 110, sx - 150, sy - 170); ctx.closePath();
    ctx.fillStyle = ROSE; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(sx + 150 + wv2, sy - 30); ctx.quadraticCurveTo(sx + 60, sy - 60 + wv * 0.5, sx - 20, sy - 40); ctx.quadraticCurveTo(sx - 110, sy - 60, sx - 190 + wv2 * 0.5, sy - 30); ctx.stroke();
    ctx.fillStyle = ROSE_DK; ctx.beginPath(); ctx.moveTo(sx - 60, sy - 190); ctx.quadraticCurveTo(sx - 30, sy - 120, sx - 50, sy - 48); ctx.lineTo(sx - 30, sy - 46); ctx.quadraticCurveTo(sx - 10, sy - 120, sx - 40, sy - 194); ctx.fill();
    // two gold bangles on the stone top
    ctx.strokeStyle = GOLD; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(sx + 130, sy - 168, 34, 13, -0.25, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx + 168, sy - 150, 34, 13, 0.2, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,236,170,0.85)'; ctx.fillRect(sx + 108, sy - 180, 10, 4); ctx.fillRect(sx + 150, sy - 162, 10, 4);
    glow(sx + 140, sy - 160, 90, 0.12 + 0.06 * Math.sin(lt * 3), '255,209,92');
    P.vignette(0.5);
    P.tag('HIS YOUNG QUEEN', 540, 250, lt, tQueen, { bg: ROSE, fg: CREAM, size: 56 });
    P.tag('IT IS SAID', 700, 380, lt, tSaid, { bg: CREAM, fg: INK, size: 38, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t9 + tQueen, 'swell', { gain: 0.3 });
  cue(t9 + tFire, 'sizzle', { gain: 0.25 });

  // ── 10: c3 the enemy who won (through SILENT BEAT 2 39.25-40.15: no cues, no new tags)
  const tEnemyShot = t10, t11 = L(11), t4 = t11 + 0.9;
  const tEnemy = Wd('enemy', 10) - t10, tTrad = Math.max(Wd('Tradition', 11), 40.2) - t10 + 0.05;
  S('c3-enemy', tEnemyShot, { cam: [540, 980], zoom: 0.03, note: 'dawn-grey: the Nawab big maroon faceless silhouette alone on a ridge from behind, gold sash streaming in the wind, the army as a grey band of spear tips behind on the plain, dust streaks; silent beat holds on wind only (THE ENEMY? then TRADITION SAYS)' }, (lt, d) => {
    const lift = eio(clamp(lt / d));
    P.bg(lt, { bands: [P.mix('#4C4A5E', '#6A6070', lift), P.mix('#6E6A7E', '#8C8090', lift), P.mix('#9A92A0', '#BBA8A6', lift), P.mix('#C8B6AE', '#E0C6B2', lift), P.mix('#DCCABC', '#F0D8C0', lift)], sun: [760, 1010, 90], sunCol: P.mix('#E8D8C4', '#F7E2C2', lift), horizon: 1040 });
    // army band on the plain (grey, endless, spear tips)
    ctx.fillStyle = '#8A8296'; ctx.fillRect(-300, 1030, W + 600, 300);
    ctx.fillStyle = ARMY; ctx.beginPath(); ctx.moveTo(-300, 1078);
    for (let x = -300; x <= W + 300; x += 24) ctx.lineTo(x, 1060 + Math.sin(x * 0.11) * 5 + (rnd(x) * 8));
    ctx.lineTo(W + 300, 1200); ctx.lineTo(-300, 1200); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) farRider(-30 + i * 52 + (i % 2) * 14, 1086 + (i % 2) * 6, 0.42, lt * 0.15, i);
    ctx.strokeStyle = ARMY_DK; ctx.lineWidth = 3; ctx.fillStyle = '#C9C2B5';
    for (let i = 0; i < 70; i++) {
      const x = -40 + i * 17 + rnd(i) * 8, y = 1064 + Math.sin(x * 0.11) * 5, h = 46 + rnd(i + 5) * 24, sw = Math.sin(lt * 1.2 + i * 0.4) * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sw, y - h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + sw - 4, y - h); ctx.lineTo(x + sw, y - h - 13); ctx.lineTo(x + sw + 4, y - h); ctx.fill();
    }
    // the ridge (foreground)
    ctx.fillStyle = '#3B3446'; ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.lineTo(-300, 1260); ctx.quadraticCurveTo(250, 1130, 520, 1150); ctx.quadraticCurveTo(760, 1160, 1380, 1300); ctx.lineTo(1380, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2C2636'; ctx.fillRect(-300, 1400, W + 600, H);
    ctx.beginPath(); ctx.moveTo(-300, 1420); ctx.quadraticCurveTo(400, 1300, 1380, 1420); ctx.lineTo(1380, 1500); ctx.lineTo(-300, 1500); ctx.fill();
    // dry grass blades on the ridge leaning in the wind
    ctx.strokeStyle = '#4C4456'; ctx.lineWidth = 4;
    for (let i = 0; i < 26; i++) { const x = 60 + i * 38, y = 1150 + Math.pow((x - 520) / 520, 2) * 90, w = Math.sin(lt * 2.6 + i * 0.7) * 8; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.quadraticCurveTo(x + 6, y - 14, x + 16 + w, y - 26); ctx.stroke(); }
    // the Nawab: big maroon faceless figure from behind, plain gold turban jewel, sash streaming
    const nx = 520, ny = 1152, s = 1.22, wind = Math.sin(lt * 2.1) * 0.5 + Math.sin(lt * 3.7) * 0.3;
    ctx.save(); ctx.globalAlpha = 0.35; ell(nx + 140, ny + 4, 170, 16, '#1E1A26'); ctx.restore();
    // sash behind the body
    ctx.fillStyle = GOLD; ctx.beginPath(); const sy0 = ny - 175 * s;
    ctx.moveTo(nx + 30 * s, sy0); ctx.quadraticCurveTo(nx + 140 + wind * 20, sy0 - 30 + wind * 16, nx + 250 + wind * 26, sy0 + 10 + wind * 30);
    ctx.lineTo(nx + 246 + wind * 26, sy0 + 44 + wind * 30); ctx.quadraticCurveTo(nx + 140 + wind * 16, sy0 + 20 + wind * 10, nx + 30 * s, sy0 + 34); ctx.closePath(); ctx.fill();
    // wide robe skirt
    ctx.fillStyle = NAWAB; ctx.beginPath(); ctx.moveTo(nx - 62 * s, ny - 170 * s); ctx.lineTo(nx - 86 * s - wind * 4, ny); ctx.lineTo(nx + 90 * s + wind * 10, ny); ctx.lineTo(nx + 62 * s, ny - 170 * s); ctx.closePath(); ctx.fill();
    P.person(nx, ny, s * 1.08, { col: NAWAB, hat: 'turban', hatCol: '#5E2230' });
    { const S2 = s * 1.08; ell(nx, ny - 348 * S2, 48 * S2, 22 * S2, '#5E2230'); ell(nx, ny - 364 * S2, 38 * S2, 18 * S2, '#6A2836');
      ell(nx - 42 * S2, ny - 352 * S2, 8, 10, GOLD); } // wrapped turban + plain gold jewel (side)
    // dust streaks blowing across (wind)
    for (let i = 0; i < 14; i++) {
      const ph = (lt * (0.18 + rnd(i) * 0.12) + rnd(i + 30)) % 1, x = lerp(-200, W + 200, ph), y = 880 + rnd(i + 11) * 520;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.35; ctx.fillStyle = '#E8D6C4'; ctx.fillRect(x, y, 90 + rnd(i) * 120, 4);
    }
    ctx.globalAlpha = 1;
    P.vignette(0.35);
    // THE ENEMY? stays; TRADITION SAYS only after the silent beat
    P.tag('THE ENEMY?', 540, 260, lt, tEnemy, { bg: NAWAB, fg: CREAM, size: 64 });
    P.tag('TRADITION SAYS', 700, 400, lt, tTrad, { bg: CREAM, fg: INK, size: 40, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t10 + tEnemy, 'drum', { gain: 0.35 });
  cue(t10 + 0.6, 'rumble', { gain: 0.12, dur: 0.6 });

  // ── 11: c4 Ranipet at dawn, petals on the roofs
  const t12m = L(12) - 0.6, tRani = Wd('Ranipet', 11) - t4;
  const HOUSES = [ // x, w, h, roof: 0 flat / 1 tiled, depth row
    [150, 120, 90, 1, 0], [270, 150, 80, 0, 0], [420, 110, 110, 1, 0], [560, 170, 86, 0, 0], [720, 120, 100, 1, 0], [860, 150, 84, 0, 0],
    [90, 140, 120, 0, 1], [240, 110, 130, 1, 1], [370, 160, 110, 0, 1], [540, 120, 140, 1, 1], [680, 150, 116, 0, 1], [840, 120, 128, 1, 1], [970, 140, 110, 0, 1],
  ];
  S('c4-ranipet', t4, { cam: [540, 1050], zoom: 0.035, note: "dawn: plain whitewashed houses slide up beside the pale Palar river, low far blue hills, rose petals drift down and land on the roofs (RANIPET / THE QUEEN'S TOWN)" }, (lt, d) => {
    P.bg(lt, { bands: [DAWN[0], '#CFC9CE', '#E4C3B4', DAWN[1], DAWN[2]], sun: [700, 860, 110], sunCol: '#FBEBD0', horizon: 960 });
    glow(700, 860, 300, 0.35, '251,235,208');
    // far low hills
    ctx.fillStyle = '#9FB0C2'; ctx.beginPath(); ctx.moveTo(-300, 960); ctx.quadraticCurveTo(100, 860, 300, 920); ctx.quadraticCurveTo(480, 960, 600, 930); ctx.quadraticCurveTo(820, 870, 1380, 950); ctx.lineTo(1380, 980); ctx.lineTo(-300, 980); ctx.fill();
    // land
    ctx.fillStyle = '#E3C8A4'; ctx.fillRect(-300, 960, W + 600, 300);
    ctx.fillStyle = '#9DAE7C'; ctx.fillRect(-300, 960, W + 600, 30);
    // houses (two rows; back row first), each slides up
    for (let r = 1; r >= 0; r--) {
      const base = r ? 1060 : 1150;
      HOUSES.forEach(([x, w, h, roof, row], i) => {
        if (row !== r) return;
        const k = P.pop(lt, 0.05 + i * 0.07, 0.45), hh = h * (r ? 0.8 : 1), ww = w * (r ? 0.8 : 1);
        if (k <= 0) return;
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, base + 300); ctx.clip();
        ctx.translate(0, (1 - k) * (hh + 60));
        const xx = r ? x - 10 : x;
        ctx.fillStyle = '#F4EFE6'; ctx.fillRect(xx, base - hh, ww, hh);
        ctx.fillStyle = '#D8CFC4'; ctx.fillRect(xx + ww, base - hh + 8, 24 * (r ? 0.8 : 1), hh - 8);
        if (roof) { ctx.fillStyle = '#B8604A'; ctx.beginPath(); ctx.moveTo(xx - 12, base - hh); ctx.lineTo(xx + ww * 0.5, base - hh - 46); ctx.lineTo(xx + ww + 12, base - hh); ctx.closePath(); ctx.fill(); }
        else { ctx.fillStyle = '#E6DDD0'; ctx.fillRect(xx - 6, base - hh - 10, ww + 12, 12); }
        ctx.fillStyle = '#6E7C8C'; ctx.fillRect(xx + ww * 0.42, base - hh * 0.52, ww * 0.16, hh * 0.52); // door
        ctx.restore();
        // petals settled on the roof
        for (let j = 0; j < 3; j++) { const pt = 0.9 + rnd(i * 7 + j) * 1.4; if (lt > pt) petal(xx + 14 + rnd(i * 3 + j) * (ww - 28), base - hh - (roof ? 18 : 12) - rnd(j + i) * 6, 0.7, rnd(i + j * 5) * 3, ROSE); }
      });
    }
    // neem clumps
    [[60, 1100], [1010, 1080], [470, 1040]].forEach(([x, y], i) => { const k = P.pop(lt, 0.3 + i * 0.1); if (k > 0) { ell(x, y - 50 * k, 60 * k, 50 * k, '#5F7A4A'); ell(x + 30, y - 30 * k, 44 * k, 36 * k, '#4E6A3E'); } });
    // the Palar: pale river with sandy bank in front
    ctx.fillStyle = '#E8D2B0'; ctx.fillRect(-300, 1150, W + 600, 40);
    ctx.fillStyle = PALAR; ctx.beginPath(); ctx.moveTo(-300, 1190); ctx.quadraticCurveTo(540, 1170, 1380, 1200); ctx.lineTo(1380, 1340); ctx.quadraticCurveTo(540, 1310, -300, 1350); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B4D0DA'; for (let i = 0; i < 8; i++) { const x = ((rnd(i) * W + lt * 30) % (W + 200)) - 100; ctx.fillRect(x, 1210 + i * 15, 90 + rnd(i + 2) * 80, 5); }
    ctx.fillStyle = '#D9BE96'; ctx.beginPath(); ctx.moveTo(-300, 1340); ctx.quadraticCurveTo(540, 1310, 1380, 1336); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    // petals drifting down
    for (let i = 0; i < 26; i++) {
      const sp = 0.16 + rnd(i) * 0.12, ph = (lt * sp + rnd(i + 50)) % 1, x = rnd(i + 70) * W + Math.sin(lt * 1.4 + i) * 40, y = lerp(80, 1180, ph);
      ctx.globalAlpha = clamp(ph * 6) * clamp((1 - ph) * 6); petal(x, y, 1.1, lt * 2 + i, i % 2 ? ROSE : ROSE_LT);
    }
    ctx.globalAlpha = 1;
    // TRADITION SAYS carried over from c3, fades as RANIPET arrives
    const ta = clamp(1 - (lt - tRani + 0.1) / 0.3);
    if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; P.tag('TRADITION SAYS', 700, 400, 1, 0, { bg: CREAM, fg: INK, size: 40, rot: 0.03 }); ctx.restore(); }
    P.tag('RANIPET', 540, 270, lt, tRani, { bg: ROSE, fg: CREAM, size: 92 });
    P.tag("THE QUEEN'S TOWN", 620, 420, lt, tRani + 0.35, { bg: CREAM, fg: INK, size: 40, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t4 + 0.1, 'sparkle', { gain: 0.25 });
  cue(t4 + tRani, 'swell', { gain: 0.45 });

  // ── 12: c5 continuity map
  const tMap = t12m, tAsk = L(13) - 0.3;
  S('c5-map', tMap, { nocap: true, zoom: 0.0, note: 'continuity: TN district map, Villupuram paints in, 30 / 38, next stop Tiruvannamalai (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 30, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.3 });

  // ── 13: c6 the two horses, riderless, on the dusk ridge
  const tLoop = Wd('honour', 13) + 0.5;
  S('c6-ask', tAsk, { cam: [540, 1050], zoom: 0.035, note: 'battle-dusk ridge: the dark bay and the white-grey horse stand side by side, saddles empty, manes in the wind, blood-orange sun setting behind them, long shadows toward camera (PRIDE, OR HONOUR?)' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [560, 1000, 230], sunCol: '#E8683A', horizon: 1100 });
    glow(560, 1000, 520, 0.25, '242,154,79');
    // far plain + low far hills
    ctx.fillStyle = '#7E3B3F'; ctx.beginPath(); ctx.moveTo(-300, 1110); ctx.quadraticCurveTo(200, 1040, 380, 1080); ctx.quadraticCurveTo(700, 1050, 1380, 1100); ctx.lineTo(1380, 1200); ctx.lineTo(-300, 1200); ctx.fill();
    // ridge
    ctx.fillStyle = '#2A1C28'; ctx.beginPath(); ctx.moveTo(-300, 1200); ctx.quadraticCurveTo(540, 1130, 1380, 1210); ctx.lineTo(1380, 2300); ctx.lineTo(-300, 2300); ctx.fill();
    // long shadows toward camera
    ctx.fillStyle = 'rgba(16,10,18,0.28)';
    ctx.beginPath(); ctx.moveTo(380, 1168); ctx.lineTo(560, 1168); ctx.lineTo(640, 1480); ctx.lineTo(260, 1480); ctx.fill();
    ctx.beginPath(); ctx.moveTo(620, 1156); ctx.lineTo(820, 1156); ctx.lineTo(960, 1460); ctx.lineTo(620, 1460); ctx.fill();
    // the two horses side by side (white behind, bay in front)
    horse(700, 1156, 0.66, lt, { col: col('white', WHITE), gait: 'stand', saddle: '#9C8E80', rider: null });
    horse(470, 1172, 0.72, lt + 0.7, { col: col('bay', BAY), gait: 'stand', saddle: col('saddle', SADDLE), rider: null });
    // grass on the ridge edge
    ctx.strokeStyle = '#3C2A36'; ctx.lineWidth = 4;
    for (let i = 0; i < 24; i++) { const x = 20 + i * 45, y = 1186 - Math.sin(i * 0.5) * 4 + Math.abs(x - 540) * 0.04, w = Math.sin(lt * 2.4 + i * 0.8) * 8; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.quadraticCurveTo(x + 4, y - 12, x + 12 + w, y - 26); ctx.stroke(); }
    P.vignette(0.45);
    P.tag('PRIDE, OR HONOUR?', 540, 330, lt, 0.2, { bg: CREAM, fg: INK, size: 64 });
    P.grain(); P.border();
  });
  cue(tAsk + 0.2, 'pop', { gain: 0.25 });

  // ── c7: loop back into the hook (lt - d runs from about -1.08 to 0 = frame 0's state)
  S('c7-loop', tLoop, { cam: [540, 1150], zoom: 0.06, note: "LOOP: a1Charge preroll (lt from -d to 0), ends on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Charge(lt - d); P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'drum', { gain: 0.18 });
}
