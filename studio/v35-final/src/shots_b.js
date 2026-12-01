// Part B: lines 4-7 (L(4) .. L(8)): Yusuf Khan's column arrives, bullocks drag the heavy guns, MAY 1761 cannon line,
// two months of day/night shelling, the fort wall cracks and falls, a blank ruled record sheet tears in half,
// LEGEND: the green figure led away in chains at dusk, he stops, the plain gopuram silhouette rises and he walks into the light.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const GREEN = '#2F6B4F', PLUM = '#3A2238', PLUMDK = '#24152A', LAMP = '#FFC75A';
const GHAT = ['#9FC7BE', '#6E9E92', '#4C7C70'];
const HOT = ['#F6D9A0', '#F1BE78', '#E89A5C'];
const DUSK = ['#5A2E4A', '#8C3F4A', '#D9653F'];
const NIGHTB = ['#0E1628', '#18233D', '#24304D'];

// ---------- local shapes ----------
function shake(fn, dx, dy) { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); }
// palmyra palm: straight thin trunk, round fan crown
function palmyra(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-8, -520); ctx.lineTo(8, -520); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -530); ctx.rotate(Math.sin(lt * 1.2 + x * 0.01) * 0.04);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 0.9 + Math.sin(lt * 1.7 + i) * 0.03;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(120, -26); ctx.lineTo(132, 0); ctx.lineTo(120, 26); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
  ctx.restore();
}
// plain orange pennant on a pole (no emblem), y = foot of pole
function pennant(x, y, s = 1, lt = 0, col = G.orange) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.fillRect(-4, -460, 8, 460);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(4, -456);
  for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(4 + u * 150, -456 + u * 40 + Math.sin(lt * 7 - u * 4) * 10 * u); }
  for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(4 + u * 150, -386 - u * 30 + Math.sin(lt * 7 - u * 4) * 10 * u); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
// bullock silhouette walking left, y = hooves
function bullock(x, y, s = 1, lt = 0, col = '#4A3A34') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const st = Math.sin(lt * 7);
  ctx.lineWidth = 22;
  for (const [lx, ph] of [[-90, 1], [-60, -1], [90, -1], [120, 1]]) { ctx.beginPath(); ctx.moveTo(lx, -120); ctx.lineTo(lx + st * ph * 22, 0); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(10, -160, 150, 70, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-80, -230, 46, 34, -0.3, 0, TAU); ctx.fill(); // hump
  ctx.beginPath(); ctx.moveTo(-120, -200); ctx.quadraticCurveTo(-190, -210, -215, -150); ctx.lineTo(-180, -120); ctx.quadraticCurveTo(-150, -150, -110, -140); ctx.closePath(); ctx.fill(); // neck + head
  ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-190, -195); ctx.quadraticCurveTo(-200, -250, -170, -270); ctx.stroke(); // horn
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(158, -170); ctx.quadraticCurveTo(178 + Math.sin(lt * 5) * 10, -100, 170, -70); ctx.stroke(); // tail
  ctx.restore();
}
// THE CHAIN: dark iron links along a sagging curve, gold link in the middle. broken 0..1 opens the middle.
function chain(x0, y0, x1, y1, lt, o = {}) {
  const n = o.n || 13, sag = o.sag ?? 60, mid = Math.floor(n / 2), br = clamp(o.broken || 0);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag;
  const len = Math.hypot(x1 - x0, y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    let x = a * x0 + b * cx + c * x1, y = a * y0 + b * cy + c * y1;
    const tx = 2 * (1 - u) * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * (1 - u) * (cy - y0) + 2 * u * (y1 - cy);
    let ang = Math.atan2(ty, tx);
    if (br > 0) { const side = i < mid ? -1 : i > mid ? 1 : 0; x += side * br * 60 * (1 + Math.abs(i - mid) * 0.1); y += br * 40 * Math.abs(i - mid) * 0.05; ang += side * br * 0.5; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const gold = i === mid, rx = len * 0.62, ry = len * 0.34, lw = Math.max(4, len * 0.2);
    if (i % 2 === 0 || gold) {
      ctx.lineWidth = lw; ctx.strokeStyle = gold ? G.gold : G.ink;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, gold && br > 0 ? 0.6 : 0, gold && br > 0 ? TAU - 0.6 : TAU); ctx.stroke();
      ctx.lineWidth = lw * 0.3; ctx.strokeStyle = gold ? '#FFF1C2' : G.cream; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.ellipse(0, -ry * 0.12, rx * 0.8, ry * 0.7, 0, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke(); ctx.globalAlpha = 1;
      if (gold) { const g = 0.5 + 0.5 * Math.sin(lt * 6); ctx.globalAlpha = 0.35 * g; ctx.fillStyle = '#FFF1C2'; ctx.beginPath(); ctx.arc(-rx * 0.4, -ry * 0.6, lw * 1.4 * (0.6 + g), 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    } else {
      ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-rx, -lw * 0.6, rx * 2, lw * 1.2, lw * 0.6); ctx.fill();
      ctx.fillStyle = G.cream; ctx.globalAlpha = 0.5; ctx.fillRect(-rx * 0.7, -lw * 0.5, rx * 1.4, lw * 0.25); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}
// shackle cuff (flat iron band) at x,y
function cuff(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-34, -22, 68, 44, 10); ctx.fill();
  ctx.fillStyle = G.cream; ctx.globalAlpha = 0.55; ctx.fillRect(-28, -18, 56, 5); ctx.globalAlpha = 1; ctx.restore();
}
// soft flat smoke puff cluster
function puff(x, y, r, a = 0.8, col = G.cream, seed = 0) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 5; i++) { const ang = i * 1.3 + seed, rr = r * (0.55 + rnd(seed + i) * 0.4); const px = x + Math.cos(ang) * r * 0.55, py = y + Math.sin(ang) * r * 0.35; ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU); }
  ctx.fill(); ctx.restore();
}
// laterite fort on a slope, round bastions (y = ground line of wall)
function hillFort(x, y, s = 1, col = G.laterite, dk = G.lateriteDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-520, 120); ctx.quadraticCurveTo(-200, -10, 0, -10); ctx.quadraticCurveTo(260, -10, 560, 160); ctx.lineTo(560, 260); ctx.lineTo(-520, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(-300, -170, 600, 170);
  for (let i = -300; i < 300; i += 50) ctx.fillRect(i, -198, 30, 30);
  for (const bx of [-300, 300]) { ctx.beginPath(); ctx.ellipse(bx, -100, 90, 120, 0, Math.PI, 0); ctx.lineTo(bx + 90, 0); ctx.lineTo(bx - 90, 0); ctx.closePath(); ctx.fill(); for (let k = -80; k < 80; k += 40) ctx.fillRect(bx + k, -244, 24, 30); }
  ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-46, -90); ctx.arc(0, -90, 46, Math.PI, 0); ctx.lineTo(46, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// plain stepped gopuram SILHOUETTE (no figures, no carvings, no writing); y = ground, door glows
function gopuram(x, y, s = 1, lt = 0, glow = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const tiers = 7; let w = 560, yy = -300;
  ctx.fillStyle = PLUMDK; ctx.fillRect(-w / 2 - 40, -300, w + 80, 300); // base
  ctx.fillStyle = PLUM; ctx.fillRect(-w / 2 - 40, -300, w + 80, 26);
  for (let i = 0; i < tiers; i++) {
    const th = 120 - i * 6, w2 = w - 64;
    ctx.fillStyle = i % 2 ? PLUM : PLUMDK; ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(-w2 / 2, yy - th); ctx.lineTo(w2 / 2, yy - th); ctx.lineTo(w / 2, yy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PLUM; ctx.fillRect(-w / 2 - 8, yy - 12, w + 16, 12);
    w = w2; yy -= th;
  }
  // barrel roof + plain knobs
  ctx.fillStyle = PLUMDK; ctx.beginPath(); ctx.ellipse(0, yy - 30, w / 2 + 30, 60, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-w / 2 - 30, yy - 32, w + 60, 34);
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(k * (w / 5), yy - 84 + Math.abs(k) * 12, 13, 0, TAU); ctx.fill(); ctx.fillRect(k * (w / 5) - 4, yy - 84 + Math.abs(k) * 12, 8, 30); }
  // doorway glow
  const fl = 0.85 + 0.15 * Math.sin(lt * 11) * Math.sin(lt * 4.3);
  ctx.save(); ctx.globalAlpha = 0.35 * glow * fl; ctx.fillStyle = LAMP; ctx.beginPath(); ctx.ellipse(0, -110, 210, 190, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.fillStyle = P.mix(PLUMDK, LAMP, glow * fl); ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-80, -170); ctx.lineTo(0, -230); ctx.lineTo(80, -170); ctx.lineTo(80, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.mix(PLUMDK, '#FFF1C2', glow * fl * 0.8); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-40, -140); ctx.lineTo(0, -175); ctx.lineTo(40, -140); ctx.lineTo(40, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// the chained prisoner: P.person in deep green + cuffs and a short chain between the hands
function prisoner(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: GREEN, hat: 'turban', hatCol: '#E6D3B0', sash: G.gold, pose: o.pose || 'march', t: lt, flip: o.flip });
  const hy = y - 160 * s, hx = 46 * s; // hands hang at about (+-52, -160)
  const f = o.flip ? -1 : 1, st = (o.pose || 'march') === 'march' ? Math.sin(lt * 8 + x * 0.01) : 0;
  const lx = x - f * (52 - st * 20) * s, rx = x + f * (52 - st * 20) * s;
  cuff(lx, hy, s * 0.7); cuff(rx, hy, s * 0.7);
  chain(Math.min(lx, rx) + 10 * s, hy, Math.max(lx, rx) - 10 * s, hy, lt, { n: 5, sag: 34 * s + Math.sin(lt * 6) * 6 * s });
  return [x, hy];
}
const yusuf = (x, y, s, lt, pose = 'march', flip = false) => P.person(x, y, s, { col: G.navy, hat: 'turban', hatCol: '#E6D3B0', sash: G.crimson, pose, t: lt, flip });
const sepoy = (x, y, s, lt, flip = false, pose = 'march') => P.person(x, y, s, { col: G.navy, hat: 'cap', gun: true, pose, t: lt, flip });
function dusk(lt, o = {}) { P.bg(lt, { bands: DUSK, sun: o.sun ?? [540, 1040, 150], sunCol: o.sunCol || '#F4B262', horizon: o.horizon }); }
function mist(y, lt, a = 0.35, col = '#E8D6C8', sp = 40) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < 3; i++) {
    const off = ((lt * sp * (1 + i * 0.4) + i * 300) % 600);
    ctx.beginPath(); ctx.moveTo(-300, y + 120 + i * 50);
    for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + i * 50 + Math.sin((x + off) * 0.01 + i) * 18);
    ctx.lineTo(W + 300, y + 120 + i * 50); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function buildB(add, cue) {
  const t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7), t8 = L(8);

  // B1 ---- Yusuf Khan at the head of a long navy column under plain orange pennants, Ghats behind (pan right->left)
  const tY = Wd('yusuf', 4), b2 = Wd('heavy', 4) - 0.12;
  add({ id: 'b1-column', at: t4, cam: [540, 1000], zoom: 0.08, note: 'Ghats + palmyras; Yusuf Khan (navy, crimson sash) leads a long navy sepoy column with orange pennants; YUSUF KHAN', draw: (lt, d) => {
    P.bg(lt, { bands: HOT, sun: [820, 420, 150] });
    const pan = lerp(0, 1, eio(clamp(lt / d)));
    ctx.save(); ctx.translate(-pan * 60, 0); P.hills(760, GHAT[0], 2, 140); P.hills(860, GHAT[1], 5, 120); P.hills(960, GHAT[2], 8, 90); ctx.restore();
    ctx.save(); ctx.translate(-pan * 140, 0);
    for (let i = 0; i < 6; i++) palmyra(80 + i * 260 + rnd(i) * 60, 1040, 0.5 + rnd(i + 3) * 0.15, lt, '#2F4F3A');
    ctx.restore();
    ctx.fillStyle = '#C9A15E'; ctx.fillRect(-300, 1040, W + 600, H); ctx.fillStyle = '#B88A4C'; ctx.fillRect(-300, 1180, W + 600, 30);
    // far column (small), marching left
    const far = -lt * 70;
    for (let i = 0; i < 14; i++) { const x = 260 + i * 70 + far; sepoy(x, 1150, 0.32, lt + i * 0.13, true); if (i % 4 === 1) pennant(x + 10, 1150, 0.4, lt + i); }
    // near column: enters from right
    const head = lerp(1250, 330, eo(clamp(lt / 1.2))) - lt * 30;
    for (let i = 8; i >= 1; i--) { const x = head + i * 150; sepoy(x, 1440, 0.78, lt + i * 0.13, true); if (i % 3 === 2) pennant(x + 50, 1440, 0.85, lt + i * 0.3); }
    for (let i = 0; i < 6; i++) puff(head + i * 180 + 60, 1440, 40 + (lt * 30 + i * 10) % 30, 0.35, '#E6C98F', i);
    yusuf(head, 1440, 0.95, lt, 'point', true);
    P.tag('YUSUF KHAN', 600, 360, lt, tY - t4, { bg: G.navy, size: 64, rot: -0.05 });
    P.tag('EAST INDIA COMPANY', 540, 220, lt, 0.15, { bg: G.orange, fg: G.ink, size: 40, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(t4, 'drum', { gain: 0.8, dur: 1.4 }); cue(t4 + 0.05, 'whoosh', { gain: 0.6 }); cue(t4 + 0.15, 'pop', { gain: 0.5 });
  cue(tY, 'pop'); cue(tY + 0.02, 'tock', { gain: 0.6 });
  for (let k = 0; k < 4; k++) cue(t4 + 0.5 + k * 0.4, 'drum', { gain: 0.4, dur: 0.25 });

  // B2 ---- HEAVY GUNS: bullocks strain on ropes, huge cannon rolls in, sepoys push; low ground view
  const tG = Wd('guns', 4);
  add({ id: 'b2-guns', at: b2, cam: [540, 1100], zoom: 0.1, note: 'bullocks drag a huge cannon on ropes, sepoys push, second gun behind; HEAVY GUNS', draw: (lt, d) => {
    P.bg(lt, { bands: HOT, sun: [220, 360, 120] });
    P.hills(900, GHAT[1], 3, 110); P.hills(1000, GHAT[2], 6, 80);
    ctx.fillStyle = '#C9A15E'; ctx.fillRect(-300, 1060, W + 600, H);
    // scrolling ground ruts
    ctx.fillStyle = '#B88A4C'; for (let i = 0; i < 10; i++) { const x = ((i * 200 + lt * 160) % 2000) - 400; ctx.fillRect(x, 1300 + (i % 3) * 50, 120, 10); }
    const [dx, dy] = P.shk(lt, Math.floor(lt / 0.5) * 0.5, 6, 0.2);
    shake(() => {
      // far gun pulled by smaller team
      const fx = lerp(1300, 760, eo(clamp(lt / d)));
      P.cannon(fx, 1070, 0.55, Math.PI); bullock(fx - 260, 1100, 0.45, lt + 0.5); bullock(fx - 420, 1100, 0.45, lt + 0.8);
      ctx.strokeStyle = '#5A4430'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx - 100, 1060); ctx.lineTo(fx - 330, 1040); ctx.stroke();
      // near gun
      const gx = lerp(1250, 860, eo(clamp(lt / 0.9))) - lt * 30, strain = Math.sin(lt * 7) * 4;
      const b1x = gx - 370, b2x = gx - 640;
      ctx.strokeStyle = '#5A4430'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(gx - 150, 1330); ctx.lineTo(b1x + 110, 1320 + strain); ctx.moveTo(b1x - 150, 1320 + strain); ctx.lineTo(b2x + 110, 1320 + strain); ctx.stroke();
      bullock(b2x, 1460, 0.82, lt); bullock(b1x, 1460, 0.82, lt + 0.4);
      ctx.save(); ctx.translate(gx, 1380); ctx.scale(-1, 1); P.cannon(0, 0, 1.55, 0.06 + strain * 0.003); ctx.restore();
      sepoy(gx + 150, 1460, 0.8, lt, true, 'point'); sepoy(gx + 40, 1250, 0.5, lt + 0.3, true, 'march');
      for (let i = 0; i < 4; i++) puff(b2x + i * 240, 1460, 50 + (lt * 40 + i * 20) % 40, 0.4, '#E6C98F', i + 2);
    }, dx, dy);
    P.tag('HEAVY GUNS', 540, 420, lt, tG - b2, { bg: G.ink, fg: G.gold, size: 84, rot: -0.04 });
    P.grain(); P.border();
  } });
  cue(b2, 'slide', { gain: 0.7 }); cue(b2 + 0.05, 'rumble', { gain: 0.6, dur: 1.3 });
  for (let k = 0; k < 3; k++) cue(b2 + 0.1 + k * 0.5, 'thud', { gain: 0.5 });
  cue(tG, 'slam', { gain: 0.8 }); cue(tG + 0.02, 'pop');

  // B3 ---- MAY 1761: cannon line in foreground fires in a ripple at the hill fort; title drops
  const b4 = Wd('two', 5) - 0.12, tShell = Wd('shelling', 5);
  const shots3 = [0.35, 0.65, 0.95, 1.3, 1.6];
  add({ id: 'b3-may1761', at: t5, cam: [540, 950], zoom: 0.1, note: 'MAY 1761 title; foreground cannon line fires a ripple at the laterite hill fort; impact bursts on the walls', draw: (lt, d) => {
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [240, 520, 160] });
    P.hills(820, GHAT[1], 4, 120);
    const fs = lerp(0.62, 0.68, lt / d);
    hillFort(720, 980, fs);
    shots3.forEach((s, i) => { if (lt > s + 0.15) { P.burst(560 + i * 70, 880 - (i % 2) * 40, lt, s + 0.15, { col: G.sunHot, r: 120, n: 10 }); puff(560 + i * 70, 870, 50 + (lt - s) * 50, 0.7 - (lt - s) * 0.3, '#D9C2A0', i); } });
    P.hills(1080, G.palmDk, 9, 60);
    ctx.fillStyle = '#3B2E26'; ctx.fillRect(-300, 1260, W + 600, H);
    const [dx, dy] = P.shk(lt, shots3.find((s) => lt >= s && lt < s + 0.3) ?? -9, 10, 0.3);
    shake(() => {
      for (let i = 0; i < 5; i++) {
        const s = shots3[i], f = clamp((lt - s) / 0.6);
        const x = 60 + i * 200 + lerp(-40, 0, eo(clamp(lt / 0.5)));
        P.cannon(x, 1340 - (i % 2) * 30, 0.75, -0.28, lt >= s ? f : 0);
        if (lt > s) puff(x + 200 + (lt - s) * 120, 1200 - (lt - s) * 120, 70 + (lt - s) * 60, 0.6 - (lt - s) * 0.25, G.cream, i * 3);
      }
    }, dx, dy);
    const ty = lerp(-100, 300, eob(clamp((lt - 0.05) / 0.4)));
    P.title('MAY 1761', 540, ty, 150, G.cream, { track: 6 });
    P.grain(); P.border();
  } });
  cue(t5, 'whoosh', { gain: 0.7 }); cue(t5 + 0.3, 'thud', { gain: 0.7 });
  shots3.forEach((s) => { cue(t5 + s, 'slam', { gain: 0.75 }); cue(t5 + s + 0.15, 'thud', { gain: 0.4 }); });

  // B4 ---- 2 MONTHS: day/night bands cycle fast, sun and moon race, guns keep firing, tally strokes pile up
  const b5 = Wd('his', 5) - 0.1, tTwo = Wd('two', 5);
  add({ id: 'b4-months', at: b4, cam: [540, 900], zoom: 0.08, note: 'day/night bands cycling fast, sun/moon racing, cannon flashes keep coming, tally strokes; 2 MONTHS', draw: (lt, d) => {
    const ph = lt * 2.4, dk = 0.5 - 0.5 * Math.cos(ph * TAU);
    const bands = HOT.map((c, i) => P.mix(c, NIGHTB[i], dk));
    P.bg(lt, { bands, sun: null });
    const ang = (ph % 1) * Math.PI, sx = lerp(980, 100, ph % 1), sy = 760 - Math.sin(ang) * 520;
    ctx.fillStyle = dk < 0.5 ? G.sun : '#E9E1C8'; ctx.beginPath(); ctx.arc(sx, sy, dk < 0.5 ? 110 : 70, 0, TAU); ctx.fill();
    P.hills(880, P.mix(GHAT[1], '#1C2A3A', dk), 4, 120);
    hillFort(640, 1020, 0.55, P.mix(G.laterite, '#4A2A2A', dk), P.mix(G.lateriteDk, '#2A1A1E', dk));
    ctx.fillStyle = P.mix('#6B5240', '#4A3A44', dk); ctx.fillRect(-300, 1240, W + 600, H);
    // repeated firing: every 0.28s a gun flashes
    for (let k = 0; k < 6; k++) {
      const st = k * 0.24 + 0.05, f = clamp((lt - st) / 0.5), x = 120 + (k % 3) * 320;
      P.cannon(x, 1330 - (k % 2) * 40, 0.6, -0.3, lt >= st ? f : 0);
      if (lt > st) { P.burst(520 + (k % 3) * 120, 900, lt, st + 0.18, { col: G.orange, r: 90, n: 9 }); puff(520 + (k % 3) * 120 + (lt - st) * 40, 880 - (lt - st) * 60, 40 + (lt - st) * 40, 0.6 - (lt - st) * 0.35, '#D9C2A0', k); }
    }
    // tally strokes counting days
    const n = Math.floor(clamp(lt / d) * 30);
    for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5; ctx.fillStyle = G.cream; if (j < 4) ctx.fillRect(140 + g * 140 + j * 24, 520, 10, 80); else { ctx.save(); ctx.translate(140 + g * 140 + 36, 560); ctx.rotate(-0.55); ctx.fillRect(-56, -5, 112, 10); ctx.restore(); } }
    P.tag('2 MONTHS', 540, 380, lt, tTwo - b4, { bg: G.crimson, size: 90, rot: 0.04 });
    P.tag('SHELLING', 760, 700, lt, tShell - b4, { bg: G.ink, fg: G.sunHot, size: 44, rot: -0.05 });
    P.grain(); P.border();
  } });
  for (let k = 0; k < 6; k++) cue(b4 + k * 0.24 + 0.05, k % 2 ? 'thud' : 'slam', { gain: 0.55 });
  cue(tTwo, 'pop'); cue(tTwo + 0.02, 'tock', { gain: 0.6 }); cue(b4, 'rumble', { gain: 0.5, dur: 1.3 }); cue(tShell, 'pop', { gain: 0.5 });

  // B5 ---- FORTS FELL: close on the bastion wall, a last hit, cracks race, wall drops into flat rubble planes + dust
  const tFell = Wd('fell', 5);
  add({ id: 'b5-fell', at: b5, cam: [540, 1000], zoom: 0.1, note: 'close on laterite wall + round bastion; impact, cracks spread, wall slabs drop into rubble + dust; FORTS FELL', draw: (lt, d) => {
    const tf = tFell - b5, hit = tf - 0.35, col = clamp((lt - tf) / 0.7);
    P.bg(lt, { bands: [G.sky1, G.sky2, G.sky3], sun: [800, 380, 120] });
    P.hills(760, GHAT[1], 6, 100);
    const [dx, dy] = P.shk(lt, lt >= tf ? tf : hit, lt >= tf ? 30 : 12, 0.6);
    shake(() => {
      ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1250, W + 600, H);
      // wall slabs (6 columns x 3 rows), each drops after tf
      const x0 = 120, y0 = 640, cw = 140, rh = 200;
      for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) {
        const delay = (2 - r) * 0.05 + rnd(c * 7 + r) * 0.15, k = eio(clamp((lt - tf - delay) / 0.5));
        const fx = (c - 2.5) * 30 * k, fy = k * (1250 - (y0 + r * rh) - rh * 0.5 + 40 * r - 120 * (2 - r) * 0.3), rot = (rnd(c + r * 11) - 0.5) * 1.6 * k;
        ctx.save(); ctx.translate(x0 + c * cw + cw / 2 + fx, y0 + r * rh + rh / 2 + fy); ctx.rotate(rot); ctx.scale(1, lerp(1, 0.45, k));
        ctx.fillStyle = (c + r) % 2 ? G.laterite : P.mix(G.laterite, G.lateriteDk, 0.25); ctx.fillRect(-cw / 2, -rh / 2, cw + 1, rh + 1);
        if (r === 0) { ctx.fillStyle = G.laterite; ctx.fillRect(-cw / 2 + 20, -rh / 2 - 44, 56, 46); }
        ctx.restore();
      }
      // bastion on the right (round), leans then drops
      const bk = eio(clamp((lt - tf - 0.15) / 0.6));
      ctx.save(); ctx.translate(960, 1250); ctx.rotate(bk * 0.5); ctx.translate(0, bk * 260); ctx.scale(1, 1 - bk * 0.5);
      ctx.fillStyle = G.laterite; ctx.beginPath(); ctx.ellipse(0, -460, 150, 200, 0, Math.PI, 0); ctx.lineTo(150, 0); ctx.lineTo(-150, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = G.lateriteDk; ctx.fillRect(-40, -380, 30, 60); ctx.restore();
      // cracks before collapse
      const ck = clamp((lt - hit) / (tf - hit));
      if (lt > hit && lt < tf + 0.1) {
        ctx.strokeStyle = G.ink; ctx.lineWidth = 9; ctx.lineJoin = 'round';
        const cr = [[540, 860], [500, 760], [560, 680], [470, 620]], cr2 = [[540, 860], [620, 960], [580, 1080], [690, 1200]], cr3 = [[540, 860], [380, 900], [300, 1020]];
        for (const path of [cr, cr2, cr3]) { const m = Math.max(2, Math.ceil(path.length * ck)); ctx.beginPath(); ctx.moveTo(...path[0]); for (let i = 1; i < m; i++) ctx.lineTo(...path[i]); ctx.stroke(); }
        P.burst(540, 860, lt, hit, { col: G.sunHot, r: 200, n: 12 });
      }
      // rubble pile + dust
      if (lt > tf) {
        for (let i = 0; i < 7; i++) puff(80 + i * 160, 1240 - col * 160, 90 + col * 120, 0.8 * (1 - col * 0.6), '#D9B38A', i * 5);
      }
    }, dx, dy);
    P.flash(lt >= tf ? 0.5 * (1 - clamp((lt - tf) / 0.2)) : 0, G.cream);
    P.tag('FORTS FELL', 540, 380, lt, tf + 0.1, { bg: G.crimson, size: 92, rot: -0.05 });
    P.grain(); P.border();
  } });
  cue(b5 + Wd('fell', 5) - b5 - 0.35, 'slam', { gain: 0.8 }); cue(tFell - 0.3, 'chisel', { gain: 0.5 });
  cue(tFell, 'slam', { gain: 1 }); cue(tFell + 0.03, 'rumble', { gain: 0.9, dur: 1.5 }); cue(tFell + 0.12, 'pop');

  // B6 ---- RECORD BREAKS: blank ruled cream sheet slides up over dark ink, tears in half on 'breaks'
  const tBr = Wd('breaks', 6), tRec = Wd('record', 6);
  add({ id: 'b6-tear', at: t6, cam: [540, 860], zoom: 0.08, note: 'blank ruled cream record sheet (no text) slides up on dark ink, tears in two on BREAKS; RECORD BREAKS', draw: (lt, d) => {
    const tb = tBr - t6, k = eo(clamp((lt - tb) / 0.6));
    P.bg(lt, { bands: ['#1C1A22', '#241E2C', '#2C2232'], sun: null });
    // dust motes drifting
    for (let i = 0; i < 24; i++) { ctx.fillStyle = 'rgba(246,236,210,0.25)'; ctx.fillRect((rnd(i) * W + lt * 20 * (1 + rnd(i + 4))) % W, (rnd(i + 9) * 1500 - lt * 30 + 1500) % 1500, 5, 5); }
    const sy = lerp(1500, 820, eob(clamp(lt / 0.45))), rot = Math.sin(lt * 1.5) * 0.02;
    const tear = [[0, -560], [-30, -420], [25, -300], [-20, -170], [30, -40], [-25, 90], [20, 220], [-30, 360], [15, 480], [0, 600]];
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(540 + side * k * 260, sy + k * 120 * (side < 0 ? 0.6 : 1)); ctx.rotate(rot + side * k * 0.32);
      ctx.beginPath(); ctx.moveTo(side * 500, -620); tear.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(side * 500, 660); ctx.closePath(); ctx.clip();
      ctx.fillStyle = G.ink; ctx.fillRect(-370 + 14, -560 + 18, 740, 1120);
      ctx.fillStyle = G.cream; ctx.fillRect(-370, -560, 740, 1120);
      ctx.fillStyle = '#9FB7C9'; for (let y = -440; y < 540; y += 60) ctx.fillRect(-330, y, 660, 4);
      ctx.fillStyle = G.crimson; ctx.fillRect(-250, -560, 4, 1120);
      ctx.fillStyle = '#D9C9A6'; ctx.globalAlpha = 0.5; ctx.fillRect(-370, -560, 740, 30); ctx.globalAlpha = 1;
      ctx.restore();
    }
    if (lt > tb) { for (let i = 0; i < 8; i++) { const fk = clamp((lt - tb) / 0.9); ctx.fillStyle = G.cream; ctx.save(); ctx.translate(540 + (rnd(i) - 0.5) * 200 * fk * 3, sy - 400 + i * 110 + fk * 200); ctx.rotate(lt * 4 + i); ctx.fillRect(-12, -8, 24, 16); ctx.restore(); } }
    P.tag('RECORD BREAKS', 540, 820, lt, tb + 0.08, { bg: G.crimson, size: 84, rot: -0.06 });
    P.grain(); P.border();
  } });
  cue(t6, 'slide', { gain: 0.6 }); cue(tRec, 'tock', { gain: 0.5 }); cue(tBr - 0.05, 'zip', { gain: 0.9 }); cue(tBr + 0.05, 'slam', { gain: 0.8 }); cue(tBr + 0.12, 'pop');

  // B7 ---- LEGEND: dusk road into misty hills, three tiny figures far away; gold-on-ink LEGEND tag
  const tLeg = Wd('legend', 7), b8 = Wd('led', 7) - 0.12;
  add({ id: 'b7-legend', at: t7, cam: [540, 1000], zoom: 0.12, note: 'dusk road into misty hills, three tiny figures on the far road; LEGEND tag gold on ink', draw: (lt, d) => {
    dusk(lt, { sun: [540, 960, 130] });
    P.hills(950, '#4A3550', 3, 110); mist(940, lt, 0.3);
    P.hills(1050, '#36263E', 7, 70);
    ctx.fillStyle = '#2A1E30'; ctx.fillRect(-300, 1080, W + 600, H);
    ctx.fillStyle = '#B07A5C'; ctx.beginPath(); ctx.moveTo(520, 1080); ctx.lineTo(560, 1080); ctx.lineTo(900, 1900); ctx.lineTo(180, 1900); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 3; i++) palmyra(i < 2 ? 150 + i * 120 : 900, 1180 + i * 40, 0.6 + i * 0.1, lt, '#1E1426');
    const fx = 540, fy = 1110 + lt * 6;
    P.person(fx - 22, fy, 0.11, { col: G.navy, pose: 'march', t: lt, hat: 'cap' }); P.person(fx, fy, 0.11, { col: GREEN, pose: 'march', t: lt + 0.2, hat: 'turban', hatCol: '#E6D3B0' }); P.person(fx + 22, fy, 0.11, { col: G.navy, pose: 'march', t: lt + 0.4, hat: 'cap' });
    mist(1200, lt, 0.22, '#E8D6C8', 70);
    P.tag('LEGEND', 540, 460, lt, tLeg - t7 + 0.03, { bg: G.ink, fg: G.gold, size: 110, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(t7, 'swell', { gain: 0.6, dur: 1.2 }); cue(tLeg + 0.03, 'bell', { gain: 0.5 }); cue(tLeg + 0.05, 'pop', { gain: 0.6 });

  // B8 ---- LED AWAY: side view at dusk, green chained prisoner between two navy guards; palms + hills slide by
  const tChains = Wd('chains', 7), b9 = Wd('asked', 7) - 0.08;
  add({ id: 'b8-led', at: b8, cam: [540, 1100], zoom: 0.1, note: 'dusk side view: green prisoner, wrists chained (gold link), led on a lead chain between two navy guards; parallax palms', draw: (lt, d) => {
    dusk(lt, { sun: [780, 900, 170] });
    ctx.save(); ctx.translate(lt * 30, 0); P.hills(930, '#6A4058', 2, 120); ctx.restore();
    ctx.save(); ctx.translate(lt * 60, 0); P.hills(1040, '#4A2E44', 5, 80); ctx.restore();
    mist(1010, lt, 0.25);
    for (let i = 0; i < 7; i++) { const x = ((i * 300 + lt * 260) % 2100) - 400; palmyra(x, 1220, 0.75, lt, '#24162C'); }
    ctx.fillStyle = '#3A2434'; ctx.fillRect(-300, 1200, W + 600, H);
    ctx.fillStyle = '#9A6650'; ctx.fillRect(-300, 1320, W + 600, 140);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = '#7E5040'; ctx.fillRect(((i * 170 + lt * 420) % 1700) - 300, 1380 + (i % 3) * 22, 60, 8); }
    const bob = Math.sin(lt * 8) * 4;
    sepoy(250, 1440 + bob, 0.85, lt + 0.3, true);
    const [hx, hy] = prisoner(560, 1440, 0.9, lt, { flip: true });
    sepoy(860, 1440 - bob, 0.85, lt + 0.6, true);
    // lead chain from the wrists to the front guard's hand
    chain(250 + 47, 1440 - 144 + bob, hx - 20, hy, lt, { n: 11, sag: 50 + Math.sin(lt * 4) * 10 });
    P.tag('LEGEND', 230, 300, lt, -1, { bg: G.ink, fg: G.gold, size: 44, rot: -0.03 });
    P.tag('IN CHAINS', 640, 440, lt, tChains - b8, { bg: G.ink, fg: G.cream, size: 62, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(b8, 'whoosh', { gain: 0.5 }); for (let k = 0; k < 5; k++) cue(b8 + 0.15 + k * 0.38, 'chisel', { gain: 0.3 });
  cue(tChains, 'tock', { gain: 0.7 }); cue(tChains + 0.02, 'sparkle', { gain: 0.5 });

  // B9 ---- PRAY: close on the chained wrists in front of his sash; far down the road the temple glow; on 'pray' the walk stops, chain swings to rest
  const tPray = Wd('pray', 7), b10 = Wd('sankarankovil', 7) - 0.12;
  add({ id: 'b9-stop', at: b9, cam: [540, 900], zoom: 0.1, note: 'close: green wrists in iron cuffs, chain with gold link swings; far road ends at a small glowing gopuram; walk halts on PRAY', draw: (lt, d) => {
    const tp = tPray - b9, walk = 1 - eo(clamp((lt - tp) / 0.35));
    dusk(lt, { sun: [540, 760, 110] });
    P.hills(820, '#5A3550', 4, 90);
    ctx.save(); ctx.translate(540, 840); ctx.scale(0.16, 0.16); gopuram(0, 0, 1, lt, 1); ctx.restore();
    ctx.fillStyle = '#2E1E30'; ctx.fillRect(-300, 840, W + 600, H);
    ctx.fillStyle = '#9A6650'; ctx.beginPath(); ctx.moveTo(530, 840); ctx.lineTo(550, 840); ctx.lineTo(1100, 1900); ctx.lineTo(-20, 1900); ctx.closePath(); ctx.fill();
    mist(860, lt, 0.25);
    const bob = Math.sin(lt * 8) * 18 * walk, sway = Math.sin(lt * 4) * (0.25 * walk + 0.08 * (1 - walk) * Math.exp(-(lt - tp) * 2));
    // torso from the chest down (no head in frame)
    ctx.save(); ctx.translate(0, bob);
    ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(150, 160); ctx.quadraticCurveTo(540, 40, 930, 160); ctx.lineTo(800, 1000); ctx.lineTo(280, 1000); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E6D3B0'; ctx.beginPath(); ctx.moveTo(280, 990); ctx.lineTo(800, 990); ctx.lineTo(860, 1960); ctx.lineTo(220, 1960); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#CDB78E'; for (let i = 0; i < 4; i++) ctx.fillRect(380 + i * 110, 1040, 14, 900);
    ctx.save(); ctx.beginPath(); ctx.moveTo(150, 160); ctx.quadraticCurveTo(540, 40, 930, 160); ctx.lineTo(800, 1000); ctx.lineTo(280, 1000); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = G.gold; ctx.lineWidth = 80; ctx.beginPath(); ctx.moveTo(240, 120); ctx.lineTo(820, 1000); ctx.stroke(); ctx.restore();
    ctx.fillStyle = G.gold; ctx.fillRect(270, 960, 540, 50);
    ctx.restore();
    // forearms meeting in front
    ctx.strokeStyle = '#24543E'; ctx.lineCap = 'round'; ctx.lineWidth = 110;
    const ly = 1080 + bob - walk * 0 + (1 - walk) * -40;
    ctx.beginPath(); ctx.moveTo(170, 230 + bob); ctx.lineTo(150, 700 + bob); ctx.lineTo(380, ly); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(910, 230 + bob); ctx.lineTo(930, 700 + bob); ctx.lineTo(700, ly); ctx.stroke();
    cuff(390, ly, 2.0, 0.9); cuff(690, ly, 2.0, -0.9);
    ctx.save(); ctx.translate(540, ly); ctx.rotate(sway); chain(-130, 0, 130, 0, lt, { n: 7, sag: 140 }); ctx.restore();
    if (lt > tp) P.burst(540, ly + 140, lt, tp, { col: G.gold, r: 120, n: 8 });
    P.tag('PRAY', 540, 1380, lt, tp + 0.05, { bg: G.ink, fg: G.gold, size: 64, rot: 0.03 });
    P.grain(); P.border();
  } });
  cue(b9, 'tock', { gain: 0.5 }); cue(b9 + 0.25, 'chisel', { gain: 0.35 }); cue(tPray, 'thud', { gain: 0.6 }); cue(tPray + 0.04, 'sparkle', { gain: 0.6 }); cue(tPray + 0.3, 'heartbeat', { gain: 0.4, dur: 0.8 });

  // B10 ---- SANKARANKOVIL: plain gopuram silhouette slides up against the dusk sky, door glows; guards stop, he walks into the light
  const tTemple = Wd('temple', 7);
  add({ id: 'b10-gopuram', at: b10, cam: [540, 1150], zoom: 0.12, note: 'plain plum gopuram silhouette slides up, warm lamp doorway; guards stop at the sides, green figure walks into the light; SANKARANKOVIL', draw: (lt, d) => {
    dusk(lt, { sun: [880, 760, 110], sunCol: '#F4B262' });
    for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(246,236,210,${0.2 + 0.2 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 40) * W, rnd(i + 70) * 400 + 80, 4, 4); }
    P.hills(1000, '#4A2E44', 6, 80);
    const gy = lerp(1900, 1260, eob(clamp(lt / 0.55)));
    gopuram(540, gy, 1.12, lt, clamp(lt / 0.4));
    ctx.fillStyle = '#2A1A2C'; ctx.fillRect(-300, 1260, W + 600, H);
    // light spill onto the ground
    const fl = 0.85 + 0.15 * Math.sin(lt * 11);
    ctx.save(); ctx.globalAlpha = 0.55 * fl * clamp(lt / 0.5); ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(450, 1260); ctx.lineTo(630, 1260); ctx.lineTo(900, 1900); ctx.lineTo(180, 1900); ctx.closePath(); ctx.fill(); ctx.restore();
    mist(1240, lt, 0.2, '#E8D6C8', 50);
    // guards halt left and right, prisoner continues into the door (shrinks + fades)
    const D = t8 - b10, w = clamp((lt - 0.3) / (D - 0.65)), ps = lerp(0.62, 0.18, eio(w)), py = lerp(1560, 1262, eio(w));
    const gs = 0.62, gk = clamp((lt - 0.4) / 0.6);
    sepoy(lerp(380, 300, gk), 1560, gs, lt, false, gk < 1 ? 'march' : 'stand'); sepoy(lerp(700, 780, gk), 1560, gs, lt + 0.3, true, gk < 1 ? 'march' : 'stand');
    ctx.save(); ctx.globalAlpha = 1 - clamp((w - 0.75) / 0.25); prisoner(540, py, ps, lt); ctx.restore();
    P.flash(0.25 * clamp((w - 0.7) / 0.3), LAMP);
    P.tag('SANKARANKOVIL', 540, 230, lt, 0.12, { bg: PLUM, fg: G.gold, size: 66, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(b10, 'swell', { gain: 0.7, dur: 1.6 }); cue(b10 + 0.1, 'whoosh', { gain: 0.6 }); cue(b10 + 0.15, 'pop', { gain: 0.6 });
  cue(b10 + 0.45, 'bell', { gain: 0.5 }); cue(tTemple, 'tock', { gain: 0.4 }); cue(t8 - 0.5, 'inhale', { gain: 0.4, dur: 0.5 });
}
