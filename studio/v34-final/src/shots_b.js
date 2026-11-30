// Part B: lines 4-7 (L(4) .. L(8)): Tirunelveli explodes (the ember drops into the crowd), three buildings burn,
// police fire (muzzle bursts + smoke, crowd scatters), four empty pairs of sandals, the hidden cost (extra police,
// the punitive tax stamp with the ember in its ink, coins drain into a navy box), the courtroom: two life terms -> appeal.
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

const SMOKY = ['#3A2A33', '#6B3A2E', '#B4532F'];
const DUSK = [G.sky3, '#9C4636', '#5A2E3A'];
const HOLE = '#2A1C22';

// ---------- local shapes ----------
// THE TRAVELLING EMBER: small glowing disc with a soft pulsing halo
function ember(x, y, lt, s = 1, dim = 1) {
  const pu = 1 + 0.18 * Math.sin(lt * 9);
  ctx.save();
  ctx.globalAlpha = 0.28 * dim; ctx.fillStyle = G.orange; ctx.beginPath(); ctx.arc(x, y, 52 * s * pu, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.6 * dim; ctx.beginPath(); ctx.arc(x, y, 30 * s * pu, 0, TAU); ctx.fill();
  ctx.globalAlpha = dim; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(x, y, 17 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(x - 4 * s, y - 4 * s, 6 * s, 0, TAU); ctx.fill();
  ctx.restore();
}
// flat gouache flame tongues (crimson / orange / sunHot), base centred at (x, y), k 0..1 = size
function flame(x, y, w, h, lt, k = 1, seed = 0) {
  if (k <= 0.01) return;
  [[G.crimson, 1], [G.orange, 0.74], [G.sunHot, 0.44]].forEach(([c, f], li) => {
    const ww = w * f * (0.6 + 0.4 * k), hh = h * f * k, n = 4;
    ctx.beginPath(); ctx.moveTo(x - ww / 2, y);
    for (let i = 1; i < n * 2; i++) {
      const u = i / (n * 2), px = x - ww / 2 + u * ww, env = Math.sin(u * Math.PI), peak = i % 2 === 1;
      const fl = 0.72 + 0.28 * Math.sin(lt * 13 + i * 1.7 + seed * 3 + li);
      const py = peak ? y - hh * (0.4 + 0.6 * env) * fl : y - hh * 0.24 * env;
      ctx.lineTo(px + Math.sin(lt * 6 + seed + i) * ww * (peak ? 0.09 : 0.03), py);
    }
    ctx.lineTo(x + ww / 2, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
}
// ink smoke column rising from (x, y), h tall
function smoke(x, y, h, lt, a = 0.8, w = 60, seed = 0, col = G.ink) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const u = (i / 10 + lt * 0.32 + seed * 0.37) % 1, r = w * (0.5 + u * 1.4);
    const cx = x + Math.sin(u * 5 + seed) * w * 0.5 + u * 80, cy = y - u * h;
    ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU);
  }
  ctx.fill(); ctx.restore();
}
function archHole(cx, by, aw, ah) {
  ctx.beginPath(); ctx.moveTo(cx - aw / 2, by); ctx.lineTo(cx - aw / 2, by - ah + aw / 2);
  ctx.arc(cx, by - ah + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(cx + aw / 2, by); ctx.closePath(); ctx.fill();
}
// flat poster building, (x, y) = ground centre. kind: 'muni' (two storeys, arcade), 'post' (cream, pillars, round window),
// 'police' (squat, parapet, barred windows), 'house'. glow 0..1 = fire inside the openings. Returns the roof top y.
function building(x, y, w, h, o = {}) {
  const kind = o.kind || 'muni', col = o.col || G.laterite, dk = o.dk || G.lateriteDk, lt = o.lt || 0, glow = clamp(o.glow || 0);
  const hole = glow > 0 ? P.mix(HOLE, G.orange, glow * (0.7 + 0.3 * Math.sin(lt * 15 + x))) : HOLE;
  ctx.save(); ctx.translate(x, y);
  let top = -h;
  if (kind === 'police') {
    ctx.fillStyle = dk; ctx.fillRect(-w / 2 - 12, -h - 20, w + 24, 28);
    for (let i = -w / 2; i < w / 2; i += 70) ctx.fillRect(i, -h - 60, 40, 44);
    top = -h - 60;
  } else {
    const rh = h * (kind === 'house' ? 0.38 : 0.24);
    ctx.fillStyle = o.roof || G.crimsonDk; ctx.beginPath(); ctx.moveTo(-w / 2 - 28, -h); ctx.lineTo(w / 2 + 28, -h); ctx.lineTo(w / 2 - 36, -h - rh); ctx.lineTo(-w / 2 + 36, -h - rh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 5;
    for (let i = 1; i < 4; i++) { const f = i / 4, yy = -h - rh * f, ex = w / 2 + 28 - 64 * f; ctx.beginPath(); ctx.moveTo(-ex, yy); ctx.lineTo(ex, yy); ctx.stroke(); }
    top = -h - rh;
  }
  ctx.fillStyle = col; ctx.fillRect(-w / 2, -h, w, h);
  ctx.fillStyle = dk; ctx.fillRect(-w / 2, -24, w, 24); ctx.globalAlpha = 0.35; ctx.fillRect(w / 2 - w * 0.08, -h, w * 0.08, h); ctx.globalAlpha = 1;
  ctx.fillStyle = hole;
  if (kind === 'muni') {
    const n = 5, aw = w / n * 0.56;
    for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + 0.5) * w / n; archHole(cx, -24, aw, h * 0.4); archHole(cx, -h * 0.55, aw * 0.6, h * 0.3); }
    ctx.fillStyle = dk; ctx.fillRect(-w / 2 - 10, -h * 0.5 - 8, w + 20, 18);
  } else if (kind === 'post') {
    const n = 3, aw = w / n * 0.6;
    for (let i = 0; i < n; i++) archHole(-w / 2 + (i + 0.5) * w / n, -24, aw, h * 0.62);
    ctx.beginPath(); ctx.arc(0, -h * 0.8, h * 0.09, 0, TAU); ctx.fill();
    ctx.fillStyle = G.cream; for (let i = 0; i <= n; i++) ctx.fillRect(-w / 2 + i * w / n - 12, -h * 0.72, 24, h * 0.72 - 24);
  } else if (kind === 'police') {
    archHole(0, -24, w * 0.22, h * 0.6);
    for (const sx of [-1, 1]) {
      const cx = sx * w * 0.3; ctx.fillStyle = hole; ctx.fillRect(cx - w * 0.08, -h * 0.72, w * 0.16, h * 0.3);
      ctx.fillStyle = G.ink; for (let k = 1; k < 4; k++) ctx.fillRect(cx - w * 0.08 + k * w * 0.04 - 4, -h * 0.72, 8, h * 0.3);
    }
  } else {
    archHole(0, -24, w * 0.3, h * 0.55);
    ctx.fillRect(-w * 0.38, -h * 0.75, w * 0.14, h * 0.22); ctx.fillRect(w * 0.24, -h * 0.75, w * 0.14, h * 0.22);
  }
  ctx.restore();
  return y + top;
}
// a crimson townsperson carrying a torch (flip = faces left)
function torchMan(x, y, s, lt, i, flip = false) {
  const t = lt + i * 0.37;
  P.person(x, y, s, { col: i % 3 === 1 ? G.crimsonDk : G.crimson, hat: i % 2 ? 'turban' : 'none', pose: 'raise', t, flip });
  const d = flip ? -1 : 1, hx = x + 70 * s * d, hy = y - 380 * s;
  ctx.strokeStyle = G.lateriteDk; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx - 4 * s * d, hy + 30 * s); ctx.lineTo(hx + 8 * s * d, hy - 50 * s); ctx.stroke();
  flame(hx + 8 * s * d, hy - 46 * s, 70 * s, 120 * s, lt, 1, i * 1.3);
}
// a pair of empty sandals on the ground
function sandals(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 30, sx * 6); ctx.rotate(sx * 0.12);
    const sole = (c, o) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(o, -16 + o, 30, 44, 0, 0, TAU); ctx.moveTo(o + 22, 34 + o); ctx.ellipse(o, 34 + o, 22, 32, 0, 0, TAU); ctx.fill(); ctx.fillRect(o - 22, -10 + o, 44, 44); };
    sole(G.ink, 6); sole('#D9B57C', 0);
    ctx.strokeStyle = G.crimsonDk; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 8); ctx.quadraticCurveTo(0, -36, 26, 8); ctx.stroke();
    ctx.fillStyle = G.crimsonDk; ctx.beginPath(); ctx.arc(-8 * sx, -44, 9, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function coin(x, y, s = 1, lt = 0) {
  const sq = Math.abs(Math.cos(lt * 7 + x * 0.05));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.35 + 0.65 * sq), s);
  ctx.fillStyle = '#A87A1E'; ctx.beginPath(); ctx.arc(3, 3, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = G.gold; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(-6, -6, 9, 0, TAU); ctx.fill();
  ctx.restore();
}
// a police rifleman of the rank: navy coat, cap, rifle aimed; fire 0..1 = recoil + muzzle burst. Returns the muzzle point.
function rifleman(x, y, s, lt, fire = -1) {
  P.person(x, y, s, { col: G.navy, hat: 'cap', t: lt });
  const rec = fire >= 0 && fire < 1 ? (1 - fire) * 0.08 : 0, a = -0.28 - rec;
  const ox = x + 20 * s - rec * 80 * s, oy = y - 262 * s;
  ctx.strokeStyle = G.navy; ctx.lineWidth = 24 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 36 * s, y - 258 * s); ctx.lineTo(ox + 106 * s, oy - 30 * s); ctx.stroke();
  ctx.save(); ctx.translate(ox, oy); ctx.rotate(a);
  ctx.fillStyle = G.lateriteDk; ctx.fillRect(-40 * s, -8 * s, 70 * s, 22 * s);
  ctx.fillStyle = G.ink; ctx.fillRect(0, -7 * s, 230 * s, 13 * s); ctx.restore();
  const mx = ox + Math.cos(a) * 232 * s, my = oy + Math.sin(a) * 232 * s;
  if (fire >= 0 && fire < 1) {
    const k = fire; ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = G.sunHot; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU, r = (i % 2 ? 26 : 70) * s * (0.6 + k); ctx.lineTo(mx + 20 * s + Math.cos(an) * r, my + Math.sin(an) * r); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  return [mx, my];
}
// drifting cream gunsmoke puffs from (x, y) after t0
function gunSmoke(x, y, lt, t0, s = 1) {
  const k = lt - t0; if (k < 0) return;
  ctx.save(); ctx.globalAlpha = 0.82 * clamp(1 - k / 2.4); ctx.fillStyle = '#E4D8C0'; ctx.beginPath();
  for (let i = 0; i < 5; i++) { const r = (38 + i * 10 + k * 70) * s, cx = x + (40 + i * 55 + k * 120) * s, cy = y - (i * 18 + k * 50) * s + Math.sin(i * 2) * 16; ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); }
  ctx.fill(); ctx.restore();
}
// heavy ink prison bar, top at y0, bottom at y1
function bar(x, y0, y1, w, rot = 0) {
  ctx.save(); ctx.translate(x, (y0 + y1) / 2); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 12, -(y1 - y0) / 2 + 10, w, y1 - y0);
  ctx.fillStyle = G.ink; ctx.fillRect(-w / 2, -(y1 - y0) / 2, w, y1 - y0);
  ctx.fillStyle = '#3A3644'; ctx.fillRect(-w / 2 + w * 0.15, -(y1 - y0) / 2, w * 0.18, y1 - y0);
  ctx.restore();
}
function streetGround(y, col = G.sandDk, line = G.lateriteDk) {
  ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.fillStyle = line; ctx.globalAlpha = 0.35; for (let i = 0; i < 4; i++) ctx.fillRect(-300, y + 30 + i * i * 40, W + 600, 6 + i * 2); ctx.globalAlpha = 1;
}
function skyline(y, col, lt = 0, seed = 0, dx = 0) {
  ctx.fillStyle = col;
  for (let i = -2; i < 12; i++) {
    const x = i * 120 + dx, w = 90 + rnd(i + seed) * 70, h = 90 + rnd(i * 3 + seed) * 160;
    ctx.fillRect(x, y - h, w, h + 400);
    ctx.beginPath(); ctx.moveTo(x - 14, y - h); ctx.lineTo(x + w / 2, y - h - 50); ctx.lineTo(x + w + 14, y - h); ctx.fill();
  }
}
const shake = (fn, dx, dy) => { ctx.save(); ctx.translate(dx, dy); fn(); ctx.restore(); };
const addShk = (lt, ts, amp, dur) => ts.reduce((a, t) => { const [x, y] = P.shk(lt, t, amp, dur); return [a[0] + x, a[1] + y]; }, [0, 0]);

export function buildB(add, cue) {
  const t4 = L(4), t5 = L(5), t6 = L(6), t7 = L(7);

  // B1 ---- TIRUNELVELI giant title; the ember falls into the crowd; EXPLODED: title cracks, burst, skyline flames
  const tEx = Wd('exploded', 4), b2 = Wd('reports', 4) - 0.05;
  add({ id: 'b1-exploded', at: t4, cam: [540, 900], zoom: 0.1, note: 'TIRUNELVELI title, ember drops into the crowd, title cracks: EXPLODED', draw: (lt, d) => {
    const te = tEx - t4, ex = clamp((lt - te) / 0.5), [dx, dy] = P.shk(lt, te, 26, 0.55);
    P.bg(lt, { bands: SMOKY, sun: [540, 760, 170 + 90 * eo(ex)], sunCol: P.mix(G.orange, G.sunHot, ex) });
    shake(() => {
      skyline(1180, '#4A2A2A', lt, 3);
      for (let i = 0; i < 5; i++) {
        const k = clamp((lt - te - i * 0.06) / 0.4);
        smoke(120 + i * 210, 1000, 600, lt, 0.7 * k, 50, i);
        flame(120 + i * 210, 1040 - rnd(i) * 60, 190, 340, lt, eob(k), i);
      }
      ctx.fillStyle = '#2A1A22'; ctx.fillRect(-300, 1180, W + 600, H);
      // the crowd mass, arms rising on 'exploded'
      for (let i = 0; i < 11; i++) {
        const x = -40 + i * 110 + Math.sin(lt * 3 + i) * 10, up = lt > te + i * 0.02;
        P.person(x, 1500 + (i % 2) * 40 - (up ? 20 : 0), 0.85, { col: i % 2 ? G.crimsonDk : G.crimson, hat: i % 3 ? 'turban' : 'none', hatCol: '#E6D3B0', pose: up ? 'raise' : 'stand', t: lt + i, flip: i % 2 === 0 });
      }
      // ember falls from the sky into the crowd
      if (lt < te + 0.05) { const k = eio(clamp(lt / te)); ember(lerp(560, 540, k), lerp(130, 1180, k), lt, 1.3); }
      P.burst(540, 1200, lt, te, { col: G.sunHot, r: 720, n: 16 });
      P.burst(540, 1200, lt, te + 0.08, { col: G.crimson, r: 520, n: 12 });
      // title, intact then cracked into two halves
      const ti = P.inn(lt, 0, 0.3), ty = lerp(-120, 440, eob(clamp(lt / 0.35)));
      const sep = eo(ex) * 1;
      const crack = [[566, 300], [520, 380], [568, 430], [512, 500], [552, 590]];
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 34 * sep, -side * 10 * sep + 18 * sep); ctx.translate(540, 440); ctx.rotate(side * 0.07 * sep); ctx.translate(-540, -440);
        ctx.beginPath(); ctx.moveTo(side < 0 ? -300 : W + 300, -300);
        ctx.lineTo(crack[0][0], -300); crack.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(crack[4][0], H + 300); ctx.lineTo(side < 0 ? -300 : W + 300, H + 300); ctx.closePath(); ctx.clip();
        P.title('TIRUNELVELI', 540, ty, 128, P.mix(G.cream, G.sunHot, ex), { a: ti, track: 2 });
        ctx.restore();
      }
    }, dx, dy);
    P.flash(0.65 * (1 - clamp((lt - te) / 0.2)) * (lt >= te ? 1 : 0), G.sunHot);
    P.tag('EXPLODED', 540, 700, lt, te + 0.08, { size: 80, rot: 0.05 });
    P.grain(); P.border();
  } });
  cue(t4, 'rumble', { gain: 0.6, dur: 1.4 }); cue(t4 + 0.05, 'whoosh', { gain: 0.7 }); cue(t4 + 0.15, 'sparkle', { gain: 0.6 });
  cue(tEx, 'slam', { gain: 1 }); cue(tEx + 0.02, 'sizzle', { gain: 0.8, dur: 1 }); cue(tEx + 0.1, 'pop');

  // B2 ---- REPORTS SAY: crimson crowd with torches surges through the street (three parallax rows)
  const tMun = Wd('municipal', 4), b3 = tMun - 0.2;
  add({ id: 'b2-crowd', at: b2, cam: [540, 1050], zoom: 0.12, note: 'REPORTS SAY; crimson torch crowd surges through the street, parallax rows', draw: (lt, d) => {
    P.bg(lt, { bands: SMOKY, sun: [820, 560, 120], sunCol: G.orange });
    smoke(300, 900, 700, lt, 0.75, 70, 1); smoke(860, 860, 650, lt, 0.6, 60, 4);
    skyline(1000, '#3E2626', lt, 7, -lt * 40);
    ctx.save(); ctx.translate(-lt * 90, 0);
    building(150, 1120, 300, 300, { kind: 'house', col: G.laterite, roof: G.crimsonDk, lt });
    building(560, 1120, 380, 340, { kind: 'house', col: '#C9874A', roof: G.lateriteDk, lt });
    building(980, 1120, 320, 280, { kind: 'house', col: G.laterite, roof: G.crimsonDk, lt });
    building(1360, 1120, 320, 320, { kind: 'house', col: '#C9874A', roof: G.lateriteDk, lt });
    ctx.restore();
    streetGround(1120, '#7A4A35');
    const surge = (spd, off) => ((lt * spd + off) % 1400) - 250;
    for (let i = 0; i < 9; i++) torchMan(surge(260, i * 160), 1250, 0.46, lt, i);
    for (let i = 0; i < 6; i++) torchMan(surge(420, i * 240 + 60), 1360, 0.66, lt, i + 3);
    for (let i = 0; i < 4; i++) torchMan(surge(640, i * 360 + 120), 1500, 0.95, lt, i + 7);
    P.tag('REPORTS SAY', 540, 330, lt, 0.05, { size: 60, bg: G.ink });
    P.grain(); P.border();
  } });
  cue(b2, 'drum', { gain: 0.9, dur: 1.4 }); cue(b2 + 0.05, 'pop'); cue(b2 + 0.1, 'rumble', { gain: 0.5, dur: 1.2 });

  // B3 ---- MUNICIPAL OFFICE: two-storey arcade building slides up and catches fire
  const tPost = Wd('post', 4), b4 = tPost - 0.15;
  add({ id: 'b3-municipal', at: b3, cam: [540, 950], zoom: 0.1, note: 'municipal office card slides up, windows glow, roof flames; MUNICIPAL OFFICE', draw: (lt, d) => {
    const tm = tMun - b3, k = clamp((lt - tm) / 0.45);
    P.bg(lt, { bands: SMOKY, sun: [200, 520, 110], sunCol: G.orange });
    skyline(1000, '#4A2A2A', lt, 11, lt * 30);
    const y = 1220 + (1 - eob(clamp(lt / 0.35))) * 500;
    smoke(400, 720, 600, lt, 0.8 * k, 70, 2); smoke(720, 700, 560, lt, 0.7 * k, 60, 5);
    const top = building(540, y, 820, 520, { kind: 'muni', col: '#D29A55', dk: G.lateriteDk, roof: G.crimsonDk, glow: k, lt });
    for (let i = 0; i < 4; i++) flame(260 + i * 186, top + 30, 220, 300, lt, eob(clamp((lt - tm - i * 0.07) / 0.4)), i + 2);
    streetGround(1220, '#6A3E30');
    for (let i = 0; i < 6; i++) torchMan(80 + i * 190 + Math.sin(lt * 2 + i) * 14, 1520 + (i % 2) * 30, 0.72, lt, i, i > 2);
    P.tag('MUNICIPAL OFFICE', 540, 300, lt, tm, { size: 60 });
    P.grain(); P.border();
  } });
  cue(b3, 'whoosh', { gain: 0.6 }); cue(tMun, 'sizzle', { gain: 0.8, dur: 0.9 }); cue(tMun, 'thud', { gain: 0.6 }); cue(tMun + 0.02, 'pop');

  // B4 ---- POST OFFICE: cream pillared building slides in from the right, burns; blank letters fly out
  const tPol = Wd('police', 4), b5 = tPol - 0.15;
  add({ id: 'b4-post', at: b4, cam: [540, 950], zoom: 0.1, note: 'post office card slides in, burns, blank paper letters whirl out; POST OFFICE', draw: (lt, d) => {
    const tp = tPost - b4, k = clamp((lt - tp) / 0.4);
    P.bg(lt, { bands: SMOKY, sun: [860, 480, 120], sunCol: G.orange });
    skyline(1020, '#43272A', lt, 17, -lt * 30);
    const x = 540 + (1 - eob(clamp(lt / 0.35))) * 900;
    smoke(x - 160, 700, 600, lt, 0.8 * k, 70, 3); smoke(x + 220, 680, 560, lt, 0.7 * k, 60, 7);
    const top = building(x, 1220, 760, 460, { kind: 'post', col: G.cream, dk: G.sandDk, roof: G.laterite, glow: k, lt });
    for (let i = 0; i < 3; i++) flame(x - 240 + i * 240, top + 30, 240, 320, lt, eob(clamp((lt - tp - i * 0.08) / 0.4)), i + 5);
    // blank letters whirling out of the windows
    for (let i = 0; i < 9; i++) {
      const u = lt - tp - i * 0.06; if (u < 0) continue;
      const px = x - 250 + (i % 3) * 250 + u * (120 + rnd(i) * 220) * (i % 2 ? 1 : -1), py = 1000 - u * (260 + rnd(i + 4) * 200) + u * u * 60;
      ctx.save(); ctx.translate(px, py); ctx.rotate(u * (3 + i)); ctx.fillStyle = G.paper; ctx.fillRect(-34, -22, 68, 44);
      ctx.strokeStyle = G.sandDk; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(0, 4); ctx.lineTo(34, -22); ctx.stroke(); ctx.restore();
    }
    streetGround(1220, '#6A3E30');
    for (let i = 0; i < 5; i++) torchMan(140 + i * 210 + lt * 60, 1520 + (i % 2) * 30, 0.7, lt, i + 2);
    P.tag('POST OFFICE', 540, 300, lt, tp, { size: 64 });
    P.grain(); P.border();
  } });
  cue(b4, 'slide', { gain: 0.6 }); cue(tPost, 'sizzle', { gain: 0.8, dur: 0.8 }); cue(tPost, 'thud', { gain: 0.6 }); cue(tPost + 0.02, 'pop');

  // B5 ---- wide street: municipal + post office already burning, the POLICE STATION lights up last
  add({ id: 'b5-police', at: b5, cam: [760, 1000], zoom: 0.08, note: 'wide: three buildings in a row, the police station ignites last; POLICE STATION', draw: (lt, d) => {
    const tq = tPol - b5, k = clamp((lt - tq) / 0.45), [dx, dy] = P.shk(lt, tq, 16, 0.4);
    P.bg(lt, { bands: SMOKY, sun: [540, 520, 140], sunCol: G.orange });
    shake(() => {
      const pan = -lt * 40;
      skyline(980, '#3E2426', lt, 21, pan * 0.5);
      ctx.save(); ctx.translate(pan, 0);
      smoke(150, 760, 650, lt, 0.75, 60, 1); smoke(520, 760, 650, lt, 0.75, 60, 3); smoke(880, 720, 650, lt, 0.8 * k, 70, 6);
      let top = building(170, 1180, 300, 300, { kind: 'muni', col: '#D29A55', glow: 1, lt });
      flame(120, top + 20, 150, 230, lt, 1, 1); flame(230, top + 20, 150, 200, lt, 1, 2);
      top = building(520, 1180, 280, 250, { kind: 'post', col: G.cream, dk: G.sandDk, roof: G.laterite, glow: 1, lt });
      flame(470, top + 20, 150, 220, lt, 1, 3); flame(580, top + 20, 130, 190, lt, 1, 4);
      top = building(880, 1180, 340, 330, { kind: 'police', col: '#C9A06A', dk: '#6E4A30', glow: k, lt });
      for (let i = 0; i < 3; i++) flame(780 + i * 100, top + 30, 170, 320, lt, eob(clamp((lt - tq - i * 0.06) / 0.4)), i + 7);
      ctx.restore();
      P.burst(880 + pan, 1000, lt, tq, { col: G.sunHot, r: 360 });
      streetGround(1180, '#5E3A2E');
      for (let i = 0; i < 7; i++) torchMan(60 + i * 160 + Math.sin(lt * 2 + i) * 16, 1470 + (i % 2) * 40, 0.62, lt, i + 1, i % 2 === 0);
    }, dx, dy);
    P.tag('POLICE STATION', 540, 300, lt, tq, { size: 64, bg: G.navy });
    P.brushWipe(clamp((lt - (d - 0.3)) / 0.3) * 0.62, G.ink);
    P.grain(); P.border();
  } });
  cue(b5, 'tock'); cue(tPol, 'sizzle', { gain: 0.9, dur: 1 }); cue(tPol, 'rumble', { gain: 0.7, dur: 1.2 }); cue(tPol + 0.02, 'pop'); cue(t5 - 0.3, 'zip', { gain: 0.6 });

  // B6 ---- POLICE FIRED: navy rank, muzzle bursts + gunsmoke (two volleys), the crowd scatters away in the distance
  const tFired = Wd('fired', 5), b7 = Wd('records', 5) - 0.05, vol = [tFired - t5, tFired - t5 + 0.3];
  add({ id: 'b6-fired', at: t5, cam: [540, 1100], zoom: 0.1, note: 'navy police rank, two volleys of muzzle bursts + smoke, distant crowd scatters; POLICE FIRED', draw: (lt, d) => {
    const [dx, dy] = addShk(lt, vol, 18, 0.35);
    P.bg(lt, { bands: SMOKY, sun: [880, 560, 120], sunCol: G.orange });
    shake(() => {
      ctx.save(); ctx.translate(lt * 30, 0);
      skyline(1060, '#3E2426', lt, 25);
      smoke(820, 880, 600, lt, 0.7, 60, 2); flame(820, 1010, 200, 260, lt, 1, 2);
      ctx.restore();
      streetGround(1060, '#5E3A2E');
      // the crowd, far away on the right: faces the rank, then turns and runs off-frame
      for (let i = 0; i < 9; i++) {
        const run = clamp((lt - vol[0] - 0.05 - rnd(i) * 0.15) / 0.8), x = 700 + i * 52 + (i % 3) * 20 + eio(run) * (500 + rnd(i + 2) * 300);
        P.person(x, 1160 + (i % 3) * 26, 0.48, { col: i % 2 ? G.crimsonDk : G.crimson, hat: i % 2 ? 'turban' : 'none', pose: run > 0 ? 'march' : 'stand', t: lt * 2 + i, flip: run <= 0 });
      }
      for (let r = 0; r < 4; r++) {
        const x = 130 + r * 140, y = 1450 - (r % 2) * 36, s = 0.9 - r * 0.05;
        let f = -1; for (const v of vol) if (lt >= v + r * 0.03 && lt < v + r * 0.03 + 0.5) f = (lt - v - r * 0.03) / 0.5;
        const [mx, my] = rifleman(x, y, s, lt, f);
        for (const v of vol) gunSmoke(mx, my, lt, v + r * 0.03, 1);
      }
    }, dx, dy);
    P.tag('POLICE FIRED', 540, 320, lt, vol[0], { size: 70, bg: G.navy });
    P.grain(); P.border();
  } });
  cue(t5, 'drum', { gain: 0.5, dur: 0.4 }); for (const v of vol) { cue(t5 + v, 'slam', { gain: 0.95 }); cue(t5 + v + 0.03, 'thud', { gain: 0.6 }); } cue(tFired + 0.05, 'pop'); cue(tFired + 0.35, 'whoosh', { gain: 0.4 });

  // B7 ---- the empty street at dusk: four pairs of empty sandals, four small flames go out one by one; RECORDS / FOUR DEAD
  const tFour = Wd('four', 5);
  add({ id: 'b7-sandals', at: b7, cam: [540, 1200], zoom: 0.1, note: 'empty dusk street, four empty pairs of sandals, four small flames go out one by one; RECORDS + FOUR DEAD', draw: (lt, d) => {
    const tf = tFour - b7;
    P.bg(lt, { bands: DUSK, sun: [540, 860, 150], sunCol: '#E9A060' });
    const pan = -lt * 30;
    ctx.save(); ctx.translate(pan * 0.5, 0);
    skyline(1020, '#3A2228', lt, 31);
    for (let i = 0; i < 3; i++) smoke(200 + i * 340, 940, 560, lt, 0.45, 40, i * 2, '#2A1C22');
    ctx.restore();
    streetGround(1020, '#7A5040', '#4A2A22');
    ctx.save(); ctx.translate(pan, 0);
    const xs = [200, 440, 680, 920];
    xs.forEach((x, i) => {
      const y = 1260 + (i % 2) * 70, out = clamp((lt - tf - i * 0.26) / 0.3);
      ctx.fillStyle = 'rgba(30,18,22,0.35)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 40, 110, 26, 0, 0, TAU); ctx.fill();
      sandals(x, y, 0.95, -0.2 + rnd(i) * 0.4);
      flame(x + 100, y + 40, 60, 110, lt, 1 - eio(out), i * 2.3);
      if (out > 0) smoke(x + 100, y + 20, 260, lt, 0.4 * clamp(out * 2) * clamp(2 - out * 1.5), 14, i, '#3A2E34');
    });
    ctx.restore();
    P.tag('RECORDS', 280, 260, lt, 0.05, { size: 44, bg: G.ink, rot: -0.06 });
    P.tag('FOUR DEAD', 560, 430, lt, tf, { size: 82, bg: G.ink });
    P.grain(); P.border();
  } });
  cue(b7, 'tock', { gain: 0.7 }); cue(b7 + 0.05, 'pop', { gain: 0.5 }); cue(tFour, 'pop'); cue(tFour - 0.05, 'heartbeat', { gain: 0.5, dur: 1 });
  for (let i = 0; i < 4; i++) cue(tFour + i * 0.26 + 0.2, 'tock', { gain: 0.45 });

  // B8 ---- HIDDEN COST title; navy police columns begin marching in down the street; 300+ EXTRA POLICE
  const tHid = Wd('hidden', 6), tThree = Wd('three', 6), b9 = Wd('extra', 6) - 0.1;
  const DULL = ['#4E3E4A', '#7E5E52', '#B98E68'];
  add({ id: 'b8-hidden', at: t6, cam: [540, 900], zoom: 0.1, note: 'HIDDEN COST title slides in; navy police columns march into the town; 300+ EXTRA POLICE', draw: (lt, d) => {
    const th = tHid - t6, tt = tThree - t6;
    P.bg(lt, { bands: DULL, sun: [820, 700, 110], sunCol: '#E6C79A' });
    skyline(1150, '#5A3A34', lt, 41, -lt * 20);
    building(250, 1180, 340, 260, { kind: 'house', col: '#C08A5A', roof: G.lateriteDk, lt });
    building(830, 1180, 360, 280, { kind: 'house', col: '#B5703F', roof: G.crimsonDk, lt });
    streetGround(1180, '#8A6548', '#5A3A2E');
    const m = lt * 230;
    P.row(-600 + m, 1290, 8, 120, 0.42, { col: G.navy, hat: 'cap', gun: true, pose: 'march' }, lt);
    P.row(-900 + m * 1.3, 1440, 7, 165, 0.6, { col: G.navy, hat: 'cap', gun: true, pose: 'march' }, lt + 0.2);
    const k1 = P.inn(lt, th - 0.05, 0.35), k2 = P.inn(lt, th + 0.12, 0.35);
    P.title('HIDDEN', lerp(-500, 540, k1), 340, 170, G.cream);
    P.title('COST', lerp(1600, 540, k2), 520, 210, G.gold);
    P.tag('300+ EXTRA POLICE', 540, 780, lt, tt, { size: 62, bg: G.navy });
    P.grain(); P.border();
  } });
  cue(t6, 'whoosh', { gain: 0.6 }); cue(tHid + 0.1, 'thud', { gain: 0.7 }); cue(tThree, 'pop'); cue(tThree - 0.1, 'drum', { gain: 0.7, dur: 0.8 });

  // B9 ---- the street fills: rows of navy police march toward camera, conveyor of rows between the houses
  const tPun = Wd('punitive', 6), b10 = tPun - 0.25;
  add({ id: 'b9-rows', at: b9, cam: [540, 1100], zoom: 0.1, note: 'rows of navy police march toward camera and fill the street', draw: (lt, d) => {
    P.bg(lt, { bands: DULL, sun: [540, 760, 90], sunCol: '#E6C79A' });
    skyline(880, '#5A3A34', lt, 47);
    streetGround(880, '#8A6548', '#5A3A2E');
    // side house planes (perspective)
    for (const sd of [-1, 1]) {
      const ox = sd < 0 ? -300 : W + 300, ix = 540 + sd * 250;
      ctx.fillStyle = sd < 0 ? '#B5703F' : '#C08A5A';
      ctx.beginPath(); ctx.moveTo(ox, 200); ctx.lineTo(ix, 640); ctx.lineTo(ix, 900); ctx.lineTo(ox, 1750); ctx.closePath(); ctx.fill();
      ctx.fillStyle = G.crimsonDk; ctx.beginPath(); ctx.moveTo(ox, 120); ctx.lineTo(ix, 610); ctx.lineTo(ix, 640); ctx.lineTo(ox, 200); ctx.closePath(); ctx.fill();
      ctx.fillStyle = HOLE;
      for (let k = 0; k < 4; k++) { const f = 0.3 + k * 0.17, x = lerp(ox, ix, f), w = lerp(120, 10, f) * 0.9, top = lerp(380, 690, f), bot = lerp(1500, 900, f); archHole(x, bot, w, (bot - top) * 0.7); }
    }
    const fl = (lt * 1.25) % 1;
    for (let r = 0; r < 6; r++) {
      const p = (r + fl) / 6, s = lerp(0.16, 0.85, p * p), y = lerp(900, 1560, p * p), n = 7, gap = s * 150;
      ctx.save(); ctx.globalAlpha = clamp(p * 6);
      P.row(540 - (n - 1) * gap / 2, y, n, gap, s, { col: G.navy, hat: 'cap', gun: true, pose: 'march' }, lt + r * 0.3);
      ctx.restore();
    }
    P.tag('300+ EXTRA POLICE', 540, 330, lt, -1, { size: 62, bg: G.navy });
    P.grain(); P.border();
  } });
  for (let k = 0; k < 4; k++) cue(b9 + 0.05 + k * 0.3, 'drum', { gain: 0.55, dur: 0.25 });

  // B10 ---- a cream paper sheet is laid over the town; a giant rubber stamp slams PUNITIVE TAX; the ember glows in the ink
  const tTax = Wd('tax', 6), b11 = tTax + 0.25;
  add({ id: 'b10-stamp', at: b10, cam: [540, 850], zoom: 0.1, note: 'paper sheet over the town, giant rubber stamp slams PUNITIVE TAX, ember glows in the ink', draw: (lt, d) => {
    const ts = tPun - b10, [dx, dy] = P.shk(lt, ts, 24, 0.45), hit = clamp((lt - ts) / 0.25);
    P.bg(lt, { bands: DULL, sun: null });
    skyline(1380, '#5A3A34', lt, 53);
    shake(() => {
      // paper slides in from the top
      const py = lerp(-700, 820, eob(clamp(lt / 0.28)));
      ctx.save(); ctx.translate(540, py); ctx.rotate(-0.035);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-370 + 14, -450 + 16, 740, 900);
      ctx.fillStyle = G.paper; ctx.fillRect(-370, -450, 740, 900);
      ctx.strokeStyle = G.sandDk; ctx.lineWidth = 4; ctx.strokeRect(-340, -420, 680, 840);
      // imprint
      if (lt >= ts) {
        const ks = 1 + 0.12 * (1 - eo(hit)), ink = P.mix(G.crimson, G.orange, 0.25 + 0.2 * Math.sin(lt * 8));
        ctx.save(); ctx.scale(ks, ks); ctx.strokeStyle = ink; ctx.lineWidth = 22;
        ctx.beginPath(); ctx.arc(0, -20, 250, 0, TAU); ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -20, 208, 0, TAU); ctx.stroke();
        P.title('PUNITIVE', 0, -60, 82, ink, { shadow: null, track: 2 }); P.title('TAX', 0, 50, 120, ink, { shadow: null });
        ctx.restore();
        ember(0, -250, lt, 1.1);
      }
      ctx.restore();
      // the stamp: drops, slams, lifts away
      const down = eio(clamp(lt / ts)), up = eio(clamp((lt - ts - 0.2) / 0.4)), sy = lt < ts ? lerp(-500, 790, down) : lerp(790, 330, up);
      ctx.save(); ctx.translate(540, sy);
      ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-280, -60, 560, 60, 12); ctx.fill();
      ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.roundRect(-250, -190, 500, 134, 16); ctx.fill();
      ctx.fillStyle = G.laterite; ctx.fillRect(-60, -360, 120, 175);
      ctx.beginPath(); ctx.arc(0, -400, 92, 0, TAU); ctx.fill();
      ctx.fillStyle = G.sky1; ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(-26, -424, 30, 0, TAU); ctx.fill();
      ctx.restore();
      P.burst(540, 790, lt, ts, { col: G.orange, r: 560, n: 16 });
    }, dx, dy);
    P.grain(); P.border();
  } });
  cue(b10, 'zip', { gain: 0.6 }); cue(tPun, 'slam', { gain: 1 }); cue(tPun + 0.05, 'thud', { gain: 0.7 }); cue(tPun + 0.1, 'sparkle', { gain: 0.6 });

  // B11 ---- coins drain out of the houses along arcs into an open navy box; houses fade
  add({ id: 'b11-coins', at: b11, cam: [540, 1000], zoom: 0.08, note: 'gold coins drain from a row of houses into an open navy strongbox; PUNITIVE TAX', draw: (lt, d) => {
    P.bg(lt, { bands: DULL, sun: [880, 400, 100], sunCol: '#E6C79A' });
    const fade = clamp(lt / d) * 0.6, hx = [140, 340, 540, 740, 940];
    skyline(640, '#5A3A34', lt, 61, -lt * 25);
    streetGround(820, '#8A6548', '#5A3A2E');
    hx.forEach((x, i) => building(x, 830, 170, 170, { kind: 'house', col: P.mix(i % 2 ? '#C08A5A' : G.laterite, '#6E6266', fade), roof: P.mix(G.crimsonDk, '#4A4048', fade), lt }));
    const bx = 540, by = 1290;
    // lid (open, behind)
    ctx.fillStyle = '#1A2848'; ctx.beginPath(); ctx.moveTo(bx - 200, by - 120); ctx.lineTo(bx + 200, by - 120); ctx.lineTo(bx + 230, by - 300); ctx.lineTo(bx - 170, by - 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HOLE; ctx.fillRect(bx - 200, by - 140, 400, 40);
    hx.forEach((x, i) => {
      for (let j = 0; j < 4; j++) {
        const raw = lt * 1.2 - i * 0.12 - j * 0.25; if (raw < 0) continue; const p = raw % 1;
        const cx = (1 - p) * (1 - p) * x + 2 * p * (1 - p) * lerp(x, bx, 0.4) + p * p * (bx + (i - 2) * 40), cy = (1 - p) * (1 - p) * 800 + 2 * p * (1 - p) * 700 + p * p * (by - 120);
        coin(cx, cy, 1 - p * 0.3, lt + i + j);
      }
    });
    // box front
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(bx - 200 + 14, by - 120 + 14, 400, 240);
    ctx.fillStyle = G.navy; ctx.fillRect(bx - 200, by - 120, 400, 240);
    ctx.fillStyle = G.cream; ctx.fillRect(bx - 200, by - 60, 400, 18); ctx.fillRect(bx - 200, by + 50, 400, 18);
    ctx.fillStyle = G.gold; ctx.beginPath(); ctx.roundRect(bx - 34, by - 40, 68, 80, 10); ctx.fill(); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(bx, by - 8, 10, 0, TAU); ctx.fill(); ctx.fillRect(bx - 4, by - 8, 8, 30);
    P.tag('PUNITIVE TAX', 540, 300, lt, 0.05, { size: 62 });
    P.grain(); P.border();
  } });
  for (let k = 0; k < 6; k++) cue(b11 + 0.25 + k * 0.17, k % 2 ? 'tock' : 'plop', { gain: 0.45, pan: (k % 3 - 1) * 0.4 }); cue(b11 + 0.05, 'pop', { gain: 0.6 });

  // B12 ---- courtroom poster: high arched window, navy judge behind a tall bench, small gold figure; two bars slam: TWO LIFE TERMS
  const tTwo = Wd('two', 7), tLife = Wd('life', 7), tApp = Wd('appeal', 7), b13 = tApp - 0.15;
  const COURT = ['#2A2433', '#3A2E3C', '#4A3640'];
  const court = (lt, beam = 0.14) => {
    P.bg(lt, { bands: COURT, sun: null });
    for (const x of [150, 930]) { ctx.fillStyle = '#5A3A34'; ctx.fillRect(x - 70, 120, 140, 1100); ctx.fillStyle = '#6E4A3E'; ctx.fillRect(x - 90, 120, 180, 50); }
    ctx.fillStyle = G.sun; archHole(540, 820, 330, 640);
    ctx.fillStyle = '#E6C27A'; ctx.globalAlpha = 0.5; archHole(540, 820, 330, 300); ctx.globalAlpha = 1;
    ctx.fillStyle = G.ink; ctx.fillRect(532, 180, 16, 640); ctx.fillRect(375, 420, 330, 14); ctx.fillRect(375, 620, 330, 14);
    ctx.save(); ctx.globalAlpha = beam + 0.04 * Math.sin(lt * 2); ctx.fillStyle = G.sun;
    ctx.beginPath(); ctx.moveTo(375, 300); ctx.lineTo(705, 300); ctx.lineTo(860, 1500); ctx.lineTo(260, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  add({ id: 'b12-court', at: t7, cam: [540, 1150], zoom: 0.1, note: 'courtroom: arched window, navy judge, small gold figure; two bars slam: TWO LIFE TERMS', draw: (lt, d) => {
    const tb = [tTwo - t7, tLife - t7], [dx, dy] = addShk(lt, tb, 20, 0.4);
    court(lt);
    shake(() => {
      const jy = 1060 - eo(clamp(lt / 0.5)) * 40;
      P.person(540, jy, 1.0, { col: G.navy, hat: 'cap', pose: lt > tb[0] - 0.2 ? 'point' : 'stand', t: lt, flip: true });
      ctx.fillStyle = G.lateriteDk; ctx.fillRect(140, 900, 800, 280);
      ctx.fillStyle = '#5A2A1E'; ctx.fillRect(140, 900, 800, 30); ctx.strokeStyle = G.sandDk; ctx.lineWidth = 5; for (const x of [220, 420, 620, 820]) ctx.strokeRect(x, 960, 160, 180);
      ctx.fillStyle = '#4A2E2A'; ctx.fillRect(-300, 1180, W + 600, H);
      P.person(190, 1330, 0.5, { col: G.navy, hat: 'cap', t: lt }); P.person(890, 1330, 0.5, { col: G.navy, hat: 'cap', t: lt, flip: true });
      P.person(540, 1450, 0.6, { col: G.gold, hat: 'turban', sash: G.cream, t: lt });
      tb.forEach((tbar, i) => {
        const k = clamp((lt - tbar + 0.15) / 0.15), x = i ? 618 : 462;
        if (k > 0) { const off = (1 - k) * -1300; bar(x, 990 + off, 1480 + off, 52); }
        P.burst(x, 1470, lt, tbar, { col: G.cream, r: 160, n: 10 });
      });
    }, dx, dy);
    P.tag('TWO LIFE TERMS', 540, 260, lt, tb[0], { size: 66, bg: G.ink });
    P.grain(); P.border();
  } });
  cue(t7, 'tock', { gain: 0.7 }); cue(t7 + 0.1, 'swell', { gain: 0.4, dur: 0.8 }); cue(tTwo, 'slam', { gain: 1 }); cue(tLife, 'slam', { gain: 0.9 }); cue(tTwo + 0.02, 'pop');

  // B13 ---- APPEAL: closer on the gold figure behind the two bars; one bar lifts away, light floods in; 6 YEARS
  const tSix = Wd('six', 7);
  add({ id: 'b13-appeal', at: b13, cam: [540, 1100], zoom: 0.08, note: 'APPEAL: one of the two bars lifts away, more light; 6 YEARS', draw: (lt, d) => {
    const ta = tApp - b13, tl = ta + 0.4, lift = eio(clamp((lt - tl) / 0.6)), t6y = tSix - b13;
    court(lt, 0.14 + 0.16 * lift);
    ctx.save(); ctx.translate(540, 1440); ctx.scale(1.0 + lt * 0.02, 1.0 + lt * 0.02); ctx.translate(-540, -1440);
    ctx.fillStyle = '#4A2E2A'; ctx.fillRect(-300, 1180, W + 600, H);
    ctx.fillStyle = G.lateriteDk; ctx.fillRect(-300, 1060, 380, 120); ctx.fillRect(1000, 1060, 400, 120);
    P.person(540, 1450, 1.05, { col: G.gold, hat: 'turban', sash: G.cream, t: lt, pose: lift > 0.6 ? 'raise' : 'stand' });
    bar(720, 300, 1490, 74);
    bar(360 - lift * 120, 300 - lift * 1700, 1490 - lift * 1700, 74, -lift * 0.35);
    ctx.restore();
    for (let i = 0; i < 6; i++) { const u = lt - tl - 0.3 - i * 0.07; if (u > 0 && u < 0.8) { ctx.save(); ctx.globalAlpha = 1 - u / 0.8; ctx.fillStyle = G.sunHot; ctx.beginPath(); ctx.arc(360 + Math.cos(i * 1.1) * 120 * u * 3, 900 + Math.sin(i * 1.7) * 160 * u * 2, 10, 0, TAU); ctx.fill(); ctx.restore(); } }
    P.tag('APPEAL', 540, 250, lt, ta, { size: 70, bg: G.navy });
    P.tag('6 YEARS', 540, 440, lt, t6y, { size: 96, bg: G.gold, fg: G.ink, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(tApp, 'pop'); cue(tApp + 0.4, 'whoosh', { gain: 0.8 }); cue(tApp + 0.45, 'chisel', { gain: 0.4 }); cue(tSix, 'bell', { gain: 0.7 }); cue(tSix + 0.02, 'pop');

}
