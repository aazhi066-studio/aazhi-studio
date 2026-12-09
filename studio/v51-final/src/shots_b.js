// Part B: lines 6-9 (L(6) .. L(10)).  AAZHI 38 #19 Erode (Dheeran Chinnamalai).
// b1 high aerial over the night palmyra canopy: red-coat lantern dots search in a slowly widening ring; one mauve knoll with a
//    cave mouth (upper left) stays dark, never touched by a beam (1805 / STILL NOT FOUND).
// b2 the hidden camp at night: small hearth with the black clay pot (lower left); the cook silhouette (grey shoulder cloth)
//    walks away from the fire down a pale dark path toward one far red-coat lantern (ACCOUNTS SAY).
// b3 close on the pot: a ladle drops in on 'cook', the fire flares crimson + burst + shake (THE COOK); then the SILENT BEAT
//    (28.69-29.69): scene sinks dark, only the steam curls up. NO cues in that window.
// b4 a red sleeve drops silver coins one by one into the cook's open grey palm; sparkle on 'paid' (ACCOUNTS SAY / PAID?).
// export potScene(lt, o) = the black clay pot on a small hearth with curling steam (object only, no background) for worker C.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const NIGHT = '#141C33', PALMYRA = '#2B3326', HILL = '#8A6E74', LAMP = '#F3D27A';
const RED = '#B0302A', BELT = '#EDE6D6', HAT = '#1C1A22';
const COOK = '#3A3A44', CLOTH = '#9A9AA4', POT = '#2A2422', FIRE = '#E8833A', STEAM = '#D9D4CC';
const COIN = '#D9D6CC', COIN_DK = '#9C988C', CRIMSON = '#C8283A', MUD = '#6B3A28', MUD_DK = '#4A281C';
const SILENT0 = 28.69; // film time the silent beat begins

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function stars(lt, ymax, n = 46, seed = 7) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + seed) * W, y = 60 + rnd(i * 2.3 + seed) * (ymax - 60), a = 0.3 + 0.35 * Math.sin(lt * 2.6 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
// palmyra seen from above: a star of fan leaves, squashed for the aerial perspective
function crownTop(x, y, r, col, rot, sq = 0.6) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sq); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
  const n = 11;
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, rr = i % 2 ? r * 0.42 : r * (0.86 + 0.14 * Math.sin(i * 2.7)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// palmyra side view: straight trunk + round crown of spiky fans (y = foot)
function palmyra(x, y, s = 1, lt = 0, col = PALMYRA, h = 460) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly([[-13, 0], [-8, -h], [8, -h], [13, 0]], col);
  ctx.translate(0, -h - 8); ctx.rotate(Math.sin(lt * 1.1 + x * 0.01) * 0.03);
  disc(0, 0, 26, col);
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 1.08 + (i / 12) * Math.PI * 1.16 + Math.sin(lt * 1.5 + i) * 0.03, len = 120 + (i % 3) * 14;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0);
    for (let k = 0; k <= 6; k++) { const b = -0.2 + (k / 6) * 0.4, rr = k % 2 ? len * 0.84 : len; ctx.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
// faceless red-coat with white cross-belts, a tall dark shako and a lantern in the right hand (y = feet)
function redcoat(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: RED, pose: o.pose || 'stand', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = BELT; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-34, -262); ctx.lineTo(38, -158); ctx.moveTo(34, -262); ctx.lineTo(-38, -158); ctx.stroke();
  ctx.fillStyle = HAT; ctx.fillRect(-30, -402, 60, 66); ctx.fillRect(-42, -344, 84, 12);
  // lantern hanging from the right hand
  const sw = Math.sin(lt * 2.4 + x) * 0.18; ctx.translate(52, -160); ctx.rotate(sw);
  ctx.strokeStyle = HAT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
  ctx.fillStyle = HAT; ctx.fillRect(-18, 20, 36, 8); ctx.fillStyle = LAMP; ctx.fillRect(-14, 28, 28, 34); ctx.fillStyle = HAT; ctx.fillRect(-18, 60, 36, 8);
  ctx.restore();
}
// the cook: faceless grey silhouette with a pale grey cloth over the shoulder (y = feet)
function cook(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: COOK, pose: o.pose || 'march', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  poly([[-46, -274], [0, -292], [44, -274], [40, -246], [-6, -262], [-30, -214], [-50, -150], [-58, -160]], CLOTH);
  ctx.restore();
}

// ---------- steam ----------
function steam(lt, a = 1, h = 520) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.filter = 'blur(5px)';
  // curling wisps
  for (let i = 0; i < 3; i++) {
    const n = 26, base = (i - 1) * 26;
    let px = base, py = 0;
    for (let k = 1; k <= n; k++) {
      const f = k / n, yy = -f * h * (0.82 + 0.06 * i);
      const xx = base * (1 - f) + Math.sin(k * 0.3 - lt * 2.1 + i * 2.4) * (6 + f * 70) + Math.sin(lt * 0.7 + i * 2) * f * 60 + (i - 1) * f * 50;
      ctx.globalAlpha = a * 0.55 * (1 - f) * clamp(k / 3);
      ctx.strokeStyle = STEAM; ctx.lineWidth = 26 - f * 10;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(xx, yy); ctx.stroke(); px = xx; py = yy;
    }
  }
  // soft puffs rising and curling
  for (let i = 0; i < 7; i++) {
    const p = (lt * 0.32 + i / 7) % 1, r = 14 + p * 56;
    ctx.globalAlpha = a * 0.13 * Math.sin(p * Math.PI);
    disc(Math.sin(p * 7 + i * 2.1) * (20 + p * 70), -p * h * 0.95, r, STEAM);
  }
  ctx.restore();
}
// fire tongues (local, base at 0,0); k = size, flare 0..1 tints crimson
function fire(lt, k = 1, flare = 0) {
  if (k <= 0) return;
  const outer = P.mix(FIRE, CRIMSON, flare), inner = P.mix(LAMP, '#FFE3B0', flare);
  for (const [col, sc] of [[outer, 1], [inner, 0.55]]) {
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 34, hh = (70 + 40 * Math.sin(lt * 11 + i * 2.3) + 26 * Math.sin(lt * 17 + i)) * k * sc * (i === 2 ? 1.3 : 1), w = 26 * sc * (0.7 + 0.3 * k);
      ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.quadraticCurveTo(x - w, -hh * 0.5, x + Math.sin(lt * 9 + i) * 8, -hh); ctx.quadraticCurveTo(x + w, -hh * 0.5, x + w, 0); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
    }
  }
}

// ---------- potScene: black clay pot on a small mud hearth with curling steam ----------
// potScene(lt, { x=540, y=1300 (ground line), s=1, fire=1 (0..1.6 flame size), flare=0 (0..1 crimson), body=true, steam=1 (alpha, 0 = none), steamScale=1 })
// Draws only the object (hearth, fire glow, pot, steam), no background. Height at s=1 ~ 300 px + ~520 px of steam.
export function potScene(lt, o = {}) {
  const x = o.x ?? 540, y = o.y ?? 1300, s = o.s ?? 1, fk = o.fire ?? 1, fl = o.flare ?? 0, st = o.steam ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.body !== false) {
    // warm ground glow
    glow(0, -20, 300 + fk * 80, fl > 0.3 ? '200,60,50' : '232,131,58', 0.28 + 0.22 * Math.min(fk, 1.4) + 0.06 * Math.sin(lt * 9));
    oval(0, 4, 210, 26, 'rgba(0,0,0,0.35)');
    // mud hearth: low rounded block with an arched fire mouth
    ctx.fillStyle = MUD; ctx.beginPath(); ctx.roundRect(-170, -96, 340, 96, [40, 40, 6, 6]); ctx.fill();
    ctx.fillStyle = MUD_DK; ctx.fillRect(-170, -18, 340, 18);
    ctx.fillStyle = '#1A0F0C'; ctx.beginPath(); ctx.moveTo(-74, 0); ctx.lineTo(-74, -46); ctx.arc(0, -46, 74, Math.PI, 0); ctx.lineTo(74, 0); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-74, 0); ctx.lineTo(-74, -46); ctx.arc(0, -46, 74, Math.PI, 0); ctx.lineTo(74, 0); ctx.closePath(); ctx.clip();
    ctx.translate(0, -4); fire(lt, fk, fl); ctx.restore();
    // ember dots
    for (let i = 0; i < 6; i++) disc(-50 + i * 20, -8 - (i % 2) * 6, 6, P.mix('#F7B046', CRIMSON, fl));
    // flames licking up around the pot base
    ctx.save(); ctx.translate(-128, -92); ctx.scale(0.5, 0.5); fire(lt + 1.3, fk * 0.8, fl); ctx.restore();
    ctx.save(); ctx.translate(128, -92); ctx.scale(0.5, 0.5); fire(lt + 2.1, fk * 0.8, fl); ctx.restore();
    // the black clay pot
    const py = -210;
    oval(0, py, 150, 128, POT);
    poly([[-82, py - 92], [-62, py - 140], [62, py - 140], [82, py - 92]], POT);
    oval(0, py - 146, 86, 22, '#3A322F');
    oval(0, py - 146, 68, 14, '#100C0B');
    // fire light on the belly (lower right) + a dull clay sheen (upper left)
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, py, 150, 128, 0, 0, TAU); ctx.clip();
    const fc = fl > 0.3 ? '200,40,58' : '232,131,58', rg = ctx.createRadialGradient(30, py + 150, 0, 30, py + 150, 190);
    rg.addColorStop(0, `rgba(${fc},${0.55 + 0.15 * Math.min(fk, 1.4)})`); rg.addColorStop(1, `rgba(${fc},0)`);
    ctx.fillStyle = rg; ctx.fillRect(-160, py - 140, 320, 280); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#5A4E48'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, py, 118, 98, 0, Math.PI * 1.08, Math.PI * 1.38); ctx.stroke(); ctx.restore();
    // an incised band around the shoulder (plain, no letters)
    ctx.strokeStyle = '#3E3532'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, py - 62, 118, 26, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  if (st > 0) { ctx.save(); ctx.translate(0, -352); const ss = o.steamScale ?? 1; ctx.scale(ss, ss); steam(lt, st); ctx.restore(); }
  ctx.restore();
}

// ---------- coin ----------
function coin(x, y, r, spin, glint = 0) {
  const ry = Math.max(3, r * Math.abs(Math.cos(spin)));
  oval(x, y + 4, r, ry, COIN_DK); oval(x, y, r, ry, COIN);
  if (ry > 8) oval(x, y, r * 0.72, ry * 0.72, '#E8E5DC');
  if (glint > 0) {
    ctx.save(); ctx.globalAlpha = clamp(glint); ctx.fillStyle = '#FFFFFF'; ctx.translate(x - r * 0.35, y - ry * 0.4);
    const g = 26 * glint; ctx.beginPath(); ctx.moveTo(0, -g); ctx.lineTo(4, -4); ctx.lineTo(g, 0); ctx.lineTo(4, 4); ctx.lineTo(0, g); ctx.lineTo(-4, 4); ctx.lineTo(-g, 0); ctx.lineTo(-4, -4); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}

export function buildB(add, cue) {
  // ================= b1: aerial over the palmyra canopy, widening lantern ring, one dark cave =================
  const b1 = L(6), t1805 = Wd('1805', 6) - b1, tStill = Wd('still', 6) - b1, tFind = Wd('find', 6) - b1;
  cue(b1 + 0.03, 'whoosh', { gain: 0.16 });
  cue(b1 + t1805 + 0.02, 'drum', { gain: 0.2 });
  cue(b1 + tStill + 0.02, 'heartbeat', { gain: 0.16 });
  cue(b1 + tFind + 0.05, 'heartbeat', { gain: 0.12 });
  add({ id: 'b1-1805-ring', at: b1, cam: [540, 960], zoom: 0.035, note: 'night, high aerial over the palmyra canopy; red-coat lantern dots search in a slowly widening ring, pale amber beams sweeping outward; one mauve knoll with a black cave mouth (upper left) stays dark (1805 / STILL NOT FOUND)', draw: (lt, d) => {
    ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600);
    // sky strip at the top
    P.bg(lt, { bands: ['#0E1628', '#18233D', '#24304D'], sun: [860, 250, 46], sunCol: '#E9E1C8', horizon: 470 });
    stars(lt, 400);
    // far hills on the horizon (Kongu mauve, night-dimmed)
    P.hills(470, P.mix(HILL, NIGHT, 0.62), 2.4, 70);
    // forest floor plane (lighter far, darker near)
    const g = ctx.createLinearGradient(0, 440, 0, H); g.addColorStop(0, '#26304A'); g.addColorStop(1, '#10162A');
    ctx.fillStyle = g; ctx.fillRect(-300, 450, W + 600, H + 300);
    // ring geometry
    const cx = 580, cy = 1010, r = lerp(150, 430, eo(clamp(lt / (d + 0.4)))), sq = 0.5;
    // ground light pools under the ring (behind the canopy)
    const NL = 12;
    for (let i = 0; i < NL; i++) {
      const a = (i / NL) * TAU + lt * 0.16, lx = cx + Math.cos(a) * r, ly = cy + Math.sin(a) * r * sq;
      glow(lx + Math.cos(a) * 40, ly + Math.sin(a) * 20, 120, '243,210,122', 0.22);
    }
    // canopy rows, far to near; the cave knoll sits among the far rows
    const KX = 210, KY = 690;
    let knoll = false;
    for (let j = 0; j < 13; j++) {
      const f = j / 12, y = 500 + Math.pow(f, 1.35) * 1000, sc = 0.32 + f * 0.95;
      if (!knoll && y > KY - 20) {
        knoll = true;
        // the knoll with the dark cave: never lit
        ctx.save(); ctx.translate(KX, KY);
        ctx.beginPath(); ctx.moveTo(-210, 30); ctx.bezierCurveTo(-170, -150, 150, -170, 210, 30); ctx.closePath(); ctx.fillStyle = P.mix(HILL, NIGHT, 0.45); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-210, 30); ctx.bezierCurveTo(-180, -100, -40, -150, 20, -118); ctx.bezierCurveTo(-60, -80, -120, -20, -150, 30); ctx.closePath(); ctx.fillStyle = P.mix(HILL, '#C9B8C8', 0.12); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = '#05060C'; ctx.beginPath(); ctx.moveTo(-46, 20); ctx.lineTo(-46, -22); ctx.arc(0, -22, 46, Math.PI, 0); ctx.lineTo(46, 20); ctx.closePath(); ctx.fill();
        ctx.restore();
        // a fringe of crowns hiding the knoll's foot
        for (let k = 0; k < 6; k++) { const fx = KX - 200 + k * 80, fy = KY + 24 + (k % 2) * 10, fr = 34 + (k % 3) * 6; crownTop(fx + 3, fy + 5, fr, '#0A0E1A', k * 1.3, 0.6); crownTop(fx, fy, fr, P.mix(PALMYRA, NIGHT, 0.2), k * 1.3, 0.6); }
      }
      const n = 8 + Math.round((1 - f) * 4), gap = (W + 260) / n;
      for (let i = 0; i < n; i++) {
        const x = -130 + (i + 0.5) * gap + (rnd(i + j * 17) - 0.5) * gap * 0.6 + (j % 2) * gap * 0.3, yy = y + (rnd(i * 3 + j) - 0.5) * 40;
        if (yy < KY + 10 && Math.hypot(x - KX, (yy - KY) * 1.6) < 230) continue; // keep the knoll clear
        const rr = 70 * sc * (0.8 + rnd(i * 7 + j) * 0.4), rot = rnd(i + j * 5) * 3 + Math.sin(lt * 0.9 + i + j) * 0.04;
        crownTop(x + 6 * sc, yy + 10 * sc, rr, '#0A0E1A', rot, 0.6);
        crownTop(x, yy, rr, P.mix(PALMYRA, NIGHT, 0.35 * (1 - f)), rot, 0.6);
        crownTop(x - 4 * sc, yy - 4 * sc, rr * 0.5, P.mix(PALMYRA, '#6E7A88', 0.28), rot + 0.3, 0.6);
      }
    }
    // lantern beams + dots
    for (let i = 0; i < NL; i++) {
      const a = (i / NL) * TAU + lt * 0.16, bob = Math.sin(lt * 3 + i) * 4;
      const lx = cx + Math.cos(a) * r, ly = cy + Math.sin(a) * r * sq + bob;
      const sweep = a + Math.sin(lt * 1.3 + i * 1.7) * 0.5;
      ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(sweep - 0.22) * 190, ly + Math.sin(sweep - 0.22) * 190 * sq); ctx.lineTo(lx + Math.cos(sweep + 0.22) * 190, ly + Math.sin(sweep + 0.22) * 190 * sq); ctx.closePath(); ctx.fill(); ctx.restore();
      glow(lx, ly, 46, '243,210,122', 0.75);
      disc(lx, ly, 9, '#FFF0C0');
      disc(lx, ly + 12, 5, RED);
    }
    P.title('1805', 540, 300, 170, LAMP, { sc: P.pop(lt, t1805 - 0.05), shadow: G.ink });
    P.tag('STILL NOT FOUND', 540, 1380, lt, tStill, { bg: RED, size: 52 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b2: camp at night, the cook walks away toward a far lantern =================
  const b2 = L(7), tAcc = Wd('accounts', 7) - b2, tSome = Wd('someone', 7) - b2, tWhere = Wd('where', 7) - b2;
  cue(b2 + 0.03, 'slide', { gain: 0.14 });
  cue(b2 + tSome + 0.02, 'heartbeat', { gain: 0.16 });
  cue(b2 + tWhere + 0.05, 'tock', { gain: 0.2 });
  // path from the fire to the far lantern (quadratic bezier)
  const PA = [430, 1330], PB = [980, 1080], PC = [760, 880];
  const onPath = (u) => [lerp(lerp(PA[0], PB[0], u), lerp(PB[0], PC[0], u), u), lerp(lerp(PA[1], PB[1], u), lerp(PB[1], PC[1], u), u)];
  add({ id: 'b2-camp-cook-walks', at: b2, cam: [560, 1000], zoom: 0.03, note: 'hidden camp at night: small mud hearth with the black clay pot lower left, palmyras around; the faceless cook (grey, pale grey shoulder cloth) walks slowly away from the fire down a dark winding path toward one far red-coat lantern (ACCOUNTS SAY)', draw: (lt, d) => {
    P.bg(lt, { bands: ['#0E1628', '#18233D', '#24304D'], sun: [250, 360, 58], sunCol: '#E9E1C8', horizon: 840 });
    stars(lt, 760, 50, 3);
    P.hills(860, P.mix(HILL, NIGHT, 0.55), 1.2, 110);
    P.hills(900, P.mix(HILL, NIGHT, 0.75), 4.0, 60);
    ctx.fillStyle = '#121828'; ctx.fillRect(-300, 880, W + 600, H + 300);
    // the path (pale-dark ribbon, wider near)
    ctx.save(); ctx.lineCap = 'round';
    for (let k = 0; k < 24; k++) {
      const u0 = k / 24, u1 = (k + 1) / 24, [x0, y0] = onPath(u0), [x1, y1] = onPath(u1);
      ctx.strokeStyle = '#273049'; ctx.lineWidth = lerp(130, 18, u0); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
    // far palmyras on the horizon
    for (let i = 0; i < 7; i++) palmyra(80 + i * 150 + rnd(i) * 40, 905, 0.32 + rnd(i + 4) * 0.1, lt, P.mix(PALMYRA, NIGHT, 0.4));
    // the far red-coat with a lantern at the end of the path
    const lk = 0.7 + 0.3 * Math.sin(lt * 2.2);
    glow(PC[0] + 14, PC[1] - 40, 150, '243,210,122', 0.45 * lk);
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(PC[0] - 8, PC[1] - 34); ctx.lineTo(PC[0] - 40, PC[1] + 170); ctx.lineTo(PC[0] + 60, PC[1] + 160); ctx.closePath(); ctx.fill(); ctx.restore();
    redcoat(PC[0] + 4, PC[1], 0.26, lt, { flip: true });
    // mid palmyras
    palmyra(600, 1000, 0.6, lt); palmyra(930, 960, 0.5, lt);
    // the camp: hearth + pot
    potScene(lt, { x: 270, y: 1360, s: 0.72, fire: 0.9, steam: 0.85 });
    // the cook walking away (shrinks with distance)
    const wk = clamp((lt - 0.15) / (d - 0.2)), u = 0.72 * lerp(wk, eio(wk), 0.35), [cx, cy] = onPath(u), s = lerp(0.82, 0.3, u);
    ctx.save(); ctx.globalAlpha = 0.35 * (1 - u); ctx.fillStyle = '#05070E'; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 60 * s, 12 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    cook(cx, cy, s, lt * 0.7);
    // near foreground palmyras framing
    palmyra(-20, 1500, 1.1, lt, '#0F130F'); palmyra(1080, 1520, 1.2, lt, '#0F130F');
    P.tag('ACCOUNTS SAY', 540, 230, lt, tAcc, { bg: '#5A4A5A', size: 54 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b3: close on the pot, ladle drops in on 'cook'; then the SILENT BEAT =================
  const b3 = L(8), tCook = Wd('cook', 8) - b3, tSil = SILENT0 - b3;
  cue(b3 + 0.02, 'sizzle', { gain: 0.08, dur: 0.6 });
  cue(b3 + tCook - 0.26, 'whoosh', { gain: 0.14 });
  cue(b3 + tCook, 'slam', { gain: 0.34 });
  cue(b3 + tCook + 0.01, 'thud', { gain: 0.2 });
  // (no cues from 28.69 to 29.69)
  add({ id: 'b3-pot-cook', at: b3, cam: [540, 1050], zoom: 0.04, note: 'close on the black clay pot on its mud hearth; a wooden ladle drops in on "cook", fire flares crimson, burst + shake (THE COOK); then the SILENT BEAT: the scene sinks dark, only the steam keeps curling up (no cues)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tCook, 20, 0.45); ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#0D1120'; ctx.fillRect(-300, -300, W + 600, H + 600);
    // back wall of a thatched hut corner: two flat planes
    poly([[-300, -300], [W + 300, -300], [W + 300, 1020], [-300, 1060]], '#161B2E');
    ctx.fillStyle = '#1B2036'; for (let i = 0; i < 9; i++) ctx.fillRect(-40 + i * 140, -300, 14, 1340);
    poly([[-300, 1060], [W + 300, 1020], [W + 300, H + 300], [-300, H + 300]], '#1A1418');
    const fl = clamp(1 - (lt - tCook - 0.25) / 0.7) * (lt >= tCook ? 1 : 0);
    const dim = clamp((lt - tSil) / 0.45);
    const fk = lerp(lt >= tCook ? 1 + 0.6 * fl : 1, 0.35, dim);
    potScene(lt, { x: 540, y: 1380, s: 1.95, fire: fk, flare: fl, steam: 0 });
    // the ladle: falls from above, lands in the pot mouth at 'cook', rests tilted
    const mouthY = 1380 + (-210 - 146) * 1.95;
    const fall = eio(clamp((lt - (tCook - 0.3)) / 0.3));
    if (lt > tCook - 0.3) {
      const ly = lerp(-200, mouthY, fall), rot = lerp(-0.9, -0.35, fall);
      ctx.save(); ctx.translate(560, ly); ctx.rotate(rot);
      ctx.fillStyle = '#5A3A28'; ctx.beginPath(); ctx.roundRect(-11, -420, 22, 420, 10); ctx.fill();
      ctx.fillStyle = '#6E4A33'; ctx.fillRect(-11, -420, 8, 420);
      ctx.restore();
      // pot rim drawn again over the handle foot so it sits inside
      if (fall >= 1) { oval(540, mouthY + 18, 168, 30, POT); oval(540, mouthY + 4, 132, 22, '#100C0B'); }
    }
    P.burst(540, mouthY, lt, tCook, { col: CRIMSON, r: 420, n: 16 });
    P.burst(540, mouthY, lt, tCook + 0.06, { col: FIRE, r: 250, n: 12 });
    P.flash(0.35 * clamp(1 - (lt - tCook) / 0.3) * (lt >= tCook ? 1 : 0), CRIMSON);
    // the silent beat: everything sinks dark ...
    if (dim > 0) { ctx.save(); ctx.globalAlpha = 0.62 * dim; ctx.fillStyle = '#05070E'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
    // ... only the steam keeps curling up (brighter in the dark)
    potScene(lt, { x: 540, y: 1380, s: 1.95, steamScale: 0.62, body: false, steam: 0.75 + 0.35 * dim });
    ctx.restore();
    P.tag('THE COOK', 540, 230, lt, tCook, { bg: CRIMSON, size: 60 });
    P.vignette(0.45 + 0.25 * dim); P.grain(); P.border();
  } });

  // ================= b4: a red sleeve drops silver coins into the cook's open grey palm =================
  const b4 = L(9), tPaid = Wd('paid', 9) - b4;
  const LAND = [0.34, 0.66, tPaid, tPaid + 0.32, tPaid + 0.62];
  cue(Math.max(b4 + 0.06, 29.75), 'whoosh', { gain: 0.1 });
  LAND.forEach((tl, i) => cue(b4 + tl, 'tock', { gain: 0.16 + (i === 2 ? 0.06 : 0) }));
  cue(b4 + tPaid + 0.03, 'sparkle', { gain: 0.2 });
  const PALM = [430, 1150], HAND = [700, 640];
  add({ id: 'b4-coins-paid', at: b4, cam: [540, 950], zoom: 0.035, note: 'dark night close-up lit by a lantern: a red-coat sleeve (white cuff) reaches in from top right and drops silver coins one by one into the cook\'s open grey palm (pale grey cloth on the arm); coins stack and glint, sparkle on "paid" (ACCOUNTS SAY / PAID?)', draw: (lt, d) => {
    ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, W + 600, H + 600);
    glow(880, 420, 640, '243,210,122', 0.22);
    // the lantern, hanging top left (plain, no letters)
    ctx.save(); ctx.translate(210, 470); ctx.rotate(Math.sin(lt * 1.6) * 0.05);
    ctx.strokeStyle = HAT; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -420); ctx.lineTo(0, -60); ctx.stroke();
    glow(0, 0, 170, '243,210,122', 0.6);
    ctx.fillStyle = HAT; ctx.fillRect(-46, -70, 92, 18); ctx.fillRect(-46, 52, 92, 18); ctx.fillStyle = LAMP; ctx.fillRect(-36, -52, 72, 104);
    ctx.fillStyle = HAT; ctx.fillRect(-4, -52, 8, 104);
    ctx.restore();
    // the cook's forearm + open cupped palm (lower left), faceless flat grey
    const hk = P.inn(lt, 0, 0.5), ax = lerp(-120, 0, hk);
    ctx.save(); ctx.translate(PALM[0] + ax, PALM[1]); ctx.scale(1.25, 1.25);
    ctx.lineCap = 'round'; ctx.strokeStyle = COOK; ctx.lineWidth = 130; ctx.beginPath(); ctx.moveTo(-560, 520); ctx.lineTo(-150, 40); ctx.stroke();
    poly([[-470, 250], [-330, 120], [-250, 230], [-420, 420]], CLOTH); // pale grey cloth draped over the forearm
    poly([[-330, 120], [-290, 80], [-200, 170], [-250, 230]], P.mix(CLOTH, '#000', 0.15));
    ctx.fillStyle = COOK; ctx.beginPath(); ctx.moveTo(-190, -30); ctx.quadraticCurveTo(-40, 130, 200, 30); ctx.quadraticCurveTo(250, 10, 236, -24);
    ctx.quadraticCurveTo(60, 40, -150, -70); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) disc(150 + i * 26, 22 - i * 14, 22, COOK); // finger tips curling up
    ctx.fillStyle = '#4A4A56'; ctx.beginPath(); ctx.ellipse(-120, -78, 74, 26, -0.75, 0, TAU); ctx.fill(); // thumb (near side)
    ctx.restore();
    // coins already landed: a growing stack in the palm (drawn before the bowl's front lip)
    const landed = LAND.filter((tl) => lt >= tl).length;
    for (let i = 0; i < landed; i++) {
      const tl = LAND[i], b = P.pop(lt, tl, 0.22);
      coin(PALM[0] + ax + 20 + (i % 2) * 18, PALM[1] + 20 - i * 14 - (1 - b) * 10, 54, 1.25, i === landed - 1 ? clamp(1 - (lt - tl) / 0.5) : 0);
    }
    // falling coins
    LAND.forEach((tl, i) => {
      const t0 = tl - 0.3; if (lt < t0 || lt >= tl) return;
      const k = (lt - t0) / 0.3, x = lerp(HAND[0] - 40, PALM[0] + 20 + (i % 2) * 18, k * k), y = lerp(HAND[1] + 30, PALM[1] + 14 - i * 14, k * k);
      coin(x, y, 50, lt * 14 + i, 0.4);
    });
    // red sleeve from the top right, tipping as each coin drops
    const sk = P.inn(lt, 0, 0.45), tip = LAND.reduce((s, tl) => s + Math.max(0, 1 - Math.abs(lt - (tl - 0.3)) / 0.18), 0) * 0.12;
    ctx.save(); ctx.translate(lerp(260, 0, sk), lerp(-200, 0, sk));
    ctx.translate(HAND[0], HAND[1]); ctx.rotate(-tip); ctx.translate(-HAND[0], -HAND[1]);
    ctx.lineCap = 'butt'; ctx.strokeStyle = RED; ctx.lineWidth = 130; ctx.beginPath(); ctx.moveTo(1300, 120); ctx.quadraticCurveTo(960, 380, HAND[0] + 110, HAND[1] - 40); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.strokeStyle = BELT; ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(HAND[0] + 58, HAND[1] - 82); ctx.lineTo(HAND[0] + 170, HAND[1] - 6); ctx.stroke(); // white cuff
    // dark faceless hand, fingers pointing down, pinching the coin pile
    ctx.fillStyle = '#2E2224'; ctx.beginPath(); ctx.ellipse(HAND[0] + 30, HAND[1] + 6, 80, 58, 0.5, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(HAND[0] - 40 + i * 30, HAND[1] + 20, 30, 70 - i * 8, 14); ctx.fill(); }
    // coins still held
    const left = LAND.filter((tl) => lt < tl - 0.3).length;
    for (let i = 0; i < left; i++) coin(HAND[0] - 10 + (i % 2) * 10, HAND[1] - 30 - i * 8, 40, 1.2);
    ctx.restore();
    // sparkle on 'paid'
    P.burst(PALM[0] + ax, PALM[1] - 30, lt, tPaid, { col: COIN, r: 230, n: 12 });
    glow(PALM[0] + ax, PALM[1] - 30, 200, '236,232,220', 0.5 * clamp(1 - (lt - tPaid) / 0.6) * (lt >= tPaid ? 1 : 0));
    P.tag('ACCOUNTS SAY', 540, 230, lt, 0.15, { bg: '#5A4A5A', size: 54 });
    P.tag('PAID?', 790, 1010, lt, tPaid, { bg: RED, size: 70, rot: 0.05 });
    P.vignette(0.45); P.grain(); P.border();
  } });
}
