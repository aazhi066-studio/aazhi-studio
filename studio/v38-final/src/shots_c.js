// v38 part C: lines 6-9 (L(6) -> end). 1795 storm over the Ramnad plain, Company coats on the horizon ->
// ARRESTED: brick-red coats close in on the gold figure from both sides -> Fort St George by a deep blue sea (flagpole, NO flag),
// a boat brings him to the sea gate, the gate closes behind him -> dusk, the shut sea gate, a guard's shadow passes, the light
// under the gate dims (PRISONER) -> two plain ruled ledger pages, 1801? / 1809?, they tilt apart (RECORDS DISAGREE) ->
// continuity map 6 / 38 -> top/bottom poster: REBEL? on a bastion vs IN THE WAY? pushed aside by a looming row of coats ->
// inside the teak gate, light outside, it slowly swings shut and lands on 'gate' (loops to frame 0, where the gate slams).
// Content rules: faceless flat silhouettes only, no flags (bare flagpole), no writing (ruled lines only), no death scene.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code ----------
const GOLD = '#D9A23A', GOLD_DK = '#9E7020';
const COAT = '#A8442E', CAP = '#22355E';
const TEAK = '#5A3520', TEAK_LT = '#6E4329', TEAK_DK = '#3A2214', IRON = '#1F1C1E';
const STONE = '#DCD8CF', STONE_SH = '#B6B2AA', STONE_DK = '#8E8B85';
const BLEACH = '#D3BF98', BLEACH_SH = '#B39E77';
const STORM = ['#3B4350', '#4D5663', '#646D78', '#808890', '#9EA2A2'];
const DUSK = ['#272A45', '#3E3D5C', '#66506A', '#9A6468', '#C98466'];
const FIERY = ['#4A1019', '#7A1E22', '#A8322A', '#D4552E', '#EE8A3A'];
const PALE = ['#C9C6BC', '#D6D1C4', '#E2DCCC', '#ECE4D1'];
const HOTSKY = ['#FFF6DE', '#FCEBC0', '#F7DB9E', '#F2C982'];
const TEAL = '#2E8C93';

// ---------- local shapes ----------
// the king: one faceless gold figure, cream turban with a tiny plain gold band
function king(x, y, s, o = {}) {
  P.person(x, y, s, { col: GOLD, hat: 'turban', hatCol: G.cream, ...o });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = GOLD_DK; ctx.beginPath(); ctx.roundRect(-38, -356, 76, 9, 4); ctx.fill();
  ctx.restore();
}
// East India Company soldier: brick-red coat, cream cross-belts, navy cap, musket (no flags, no badges)
function coat(x, y, s, o = {}) {
  P.person(x, y, s, { col: COAT, gun: true, ...o });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = G.cream; ctx.lineWidth = 9; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(-32, -264); ctx.lineTo(36, -156); ctx.moveTo(32, -264); ctx.lineTo(-36, -156); ctx.stroke();
  ctx.fillStyle = CAP; ctx.beginPath(); ctx.roundRect(-36, -380, 72, 34, 8); ctx.fill(); ctx.fillRect(-46, -352, 92, 9);
  ctx.restore();
}
// palmyra: straight trunk + round fan crown
function palmyra(x, y, s, lt = 0, col = '#3B3A2A') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-8, -400); ctx.lineTo(8, -400); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
  ctx.translate(0, -410); ctx.rotate(Math.sin(lt * 1.1 + x) * 0.04);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.1, l = 95 + (i % 2) * 20;
    ctx.beginPath(); ctx.moveTo(Math.cos(a + 0.18) * 14, Math.sin(a + 0.18) * 14);
    ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l * 0.8); ctx.lineTo(Math.cos(a - 0.18) * 14, Math.sin(a - 0.18) * 14); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
  ctx.restore();
}
// flat cloud bank
function cloud(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath();
  ctx.ellipse(0, 0, 220, 60, 0, 0, TAU); ctx.ellipse(-90, -40, 110, 70, 0, 0, TAU); ctx.ellipse(70, -55, 130, 85, 0, 0, TAU); ctx.ellipse(190, -10, 90, 50, 0, 0, TAU);
  ctx.fill(); ctx.restore();
}
// dust puffs spreading from (x, y) after t0
function dust(x, y, lt, t0, o = {}) {
  const k = clamp((lt - t0) / (o.dur || 0.9)); if (lt < t0 || k >= 1) return;
  const n = o.n || 7, spread = o.spread || 220;
  ctx.save(); ctx.globalAlpha = 0.75 * (1 - k); ctx.fillStyle = o.col || '#E6D7B8';
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, dx = side * eo(k) * spread * (0.4 + rnd(i + 3) * 0.8), dy = -eo(k) * 60 * rnd(i + 7);
    ctx.beginPath(); ctx.arc(x + dx, y + dy, (o.r || 40) * (0.5 + eo(k)) * (0.6 + rnd(i) * 0.6), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// heavy double teak gate with iron studs, in perspective. (cx, by) = bottom centre of the opening, w x h opening size.
// open 0 = shut, 1 = fully open; toward +1 doors swing toward camera, -1 away from camera.
function gate(cx, by, w, h, open, o = {}) {
  const dir = o.toward ?? -1, f = o.f ?? 1700, vx = o.vx ?? cx, vy = o.vy ?? by - h * 0.45, a = clamp(open) * (o.maxA ?? 1.3);
  const proj = (x, y, z) => { const k = f / (f - z); return [vx + (x - vx) * k, vy + (y - vy) * k, k]; };
  const stud = o.stud ?? w * 0.014;
  for (const side of [-1, 1]) {
    const hx = cx + side * w / 2, fx = hx - side * (w / 2) * Math.cos(a), fz = dir * (w / 2) * Math.sin(a);
    const pt = (u, v) => proj(lerp(hx, fx, u), by - h + h * v, fz * u);
    const quad = (u0, v0, u1, v1, col) => {
      const q = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)];
      ctx.beginPath(); q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    quad(0, 0, 1, 1, side < 0 ? TEAK : P.mix(TEAK, TEAK_DK, 0.25 + 0.4 * Math.sin(a)));
    // planks
    for (let i = 1; i < 5; i++) quad(i / 5 - 0.008, 0, i / 5 + 0.008, 1, TEAK_DK);
    quad(0.92, 0, 1, 1, P.mix(TEAK_LT, TEAK_DK, 0.3 * Math.sin(a)));
    // iron straps
    quad(0, 0.13, 1, 0.19, IRON); quad(0, 0.81, 1, 0.87, IRON); quad(0, 0.47, 1, 0.52, IRON);
    // studs
    ctx.fillStyle = IRON;
    for (let u = 0; u < 5; u++) for (let v = 0; v < 6; v++) {
      if (v === 0 || v === 5) continue;
      const [x, y, k] = pt(0.1 + u * 0.19, 0.06 + v * 0.155 + 0.02);
      ctx.beginPath(); ctx.arc(x, y, stud * k, 0, TAU); ctx.fill();
    }
  }
}
// stone frame around a gate opening
function gateFrame(cx, by, w, h, col, sh) {
  ctx.fillStyle = sh; ctx.fillRect(cx - w / 2 - w * 0.12, by - h - h * 0.12, w * 1.24, h * 1.12 + 6);
  ctx.fillStyle = col; ctx.fillRect(cx - w / 2 - w * 0.1, by - h - h * 0.1, w * 1.2, h * 0.08);
}
// one ruled ledger page (no writing), centred at (x, y)
function page(x, y, rot, w = 400, h = 540) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(10,6,4,0.45)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  ctx.fillStyle = '#F3E6C8'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#E6D5AE'; ctx.fillRect(-w / 2, -h / 2, w, 18);
  ctx.fillStyle = 'rgba(70,96,130,0.35)'; for (let yy = -h / 2 + 70; yy < h / 2 - 20; yy += 34) ctx.fillRect(-w / 2 + 20, yy, w - 40, 3);
  ctx.fillStyle = 'rgba(168,68,46,0.45)'; ctx.fillRect(-w / 2 + 64, -h / 2 + 30, 3, h - 50);
  ctx.restore();
}
// shadow of a guard with a musket, one single path (no overlap darkening)
function guardShadow(x, y, s, lt, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 0.9, s * 1.25); ctx.fillStyle = col; ctx.beginPath();
  const st = Math.sin(lt * 6) * 22;
  ctx.moveTo(-46, -150); ctx.lineTo(-38, -270); ctx.quadraticCurveTo(0, -290, 38, -270); ctx.lineTo(46, -150); ctx.closePath();
  ctx.rect(-26 + st * 0.5, -150, 24, 150); ctx.rect(4 - st * 0.5, -150, 24, 150);
  ctx.moveTo(36, -318); ctx.arc(0, -318, 36, 0, TAU);
  ctx.rect(-38, -384, 76, 36); ctx.rect(-48, -356, 96, 10);
  ctx.rect(44, -420, 10, 300);
  ctx.fill('nonzero'); ctx.restore();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t6 = L(6), tArr = Wd('arrested', 6), tFort = Wd('fort', 6), tMad = Wd('madras', 6);
  const t7 = L(7), tPris = Wd('prisoner', 7), t1801 = Wd('1801', 7), t1809 = Wd('1809', 7), tRec = Wd('records', 7);
  const tMap = L(8) - 0.05;
  const t9 = L(9), tWay = Wd('way', 9), tBelow = Wd('below', 9), tWatch = Wd('watch', 9), tGate = Wd('gate', 9);

  // 1 ── 1795: storm-grey sky over the Ramnad plain, a small row of Company coats marches in on the horizon ──────────
  S('c_1795', t6, { cam: [540, 800], zoom: 0.04, note: '1795 title over a storm-grey banded sky, clouds drifting, rain; low sun-bleached fort far right, palmyras; a small row of brick-red coats marches in along the horizon' }, (lt, d) => {
    P.bg(lt, { bands: STORM, sun: null, horizon: 1120 });
    cloud(lerp(160, 260, lt / 3), 330, 1.3, '#363D49'); cloud(lerp(900, 800, lt / 3), 460, 1.0, '#424A56'); cloud(lerp(420, 500, lt / 3), 700, 0.8, '#59626D');
    ctx.fillStyle = TEAL; ctx.fillRect(-300, 1096, W + 600, 14);
    P.fort(800, 1120, 0.42, BLEACH_SH);
    ctx.fillStyle = '#9A8A68'; ctx.fillRect(-300, 1110, W + 600, H);
    ctx.fillStyle = '#86765A'; ctx.fillRect(-300, 1260, W + 600, H);
    // the coats march in from the right along the horizon
    const mx = lerp(1180, 640, eo(clamp(lt / d)));
    for (let i = 0; i < 6; i++) coat(mx + i * 70, 1205, 0.3, { flip: true, pose: 'march', t: lt + i * 0.13 });
    palmyra(110, 1380, 1.05, lt); palmyra(250, 1330, 0.8, lt); palmyra(980, 1400, 0.95, lt);
    // rain
    ctx.save(); ctx.strokeStyle = 'rgba(220,226,230,0.28)'; ctx.lineWidth = 3;
    for (let i = 0; i < 70; i++) { const x = (rnd(i) * (W + 300) + lt * 260) % (W + 300) - 150, y = (rnd(i + 40) * 1500 + lt * 900) % 1500; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 30, y + 80); ctx.stroke(); }
    ctx.restore();
    const k = P.pop(lt, 0.1, 0.5);
    P.title('1795', 540, lerp(420, 520, k), 290, G.cream, { a: clamp(k * 1.5), sc: lerp(1.2, 1, k) });
    P.flash(0.3 * (1 - clamp((lt - 0.05) / 0.25)) * (lt > 0.05 ? 1 : 0), '#E8ECEE');
    P.grain(); P.border();
  });
  cue(t6, 'rumble', { gain: 0.45 });

  // 2 ── ARRESTED: brick-red coats close around the gold figure from both sides ─────────────────────────────────
  S('c_arrest', tArr, { cam: [540, 1000], zoom: 0.05, note: 'storm-grey plain, the gold figure (full size) centre; four brick-red coats slide in from both sides and close around him, star burst + shake on the slam, ARRESTED tag' }, (lt, d) => {
    const [sx, sy] = P.shk(lt, 0.42, 20, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: STORM, sun: null, horizon: 1200 });
    cloud(lerp(200, 290, lt / 3), 300, 1.4, '#363D49'); cloud(lerp(880, 790, lt / 3), 520, 1.1, '#454D59');
    ctx.fillStyle = TEAL; ctx.fillRect(-300, 1150, W + 600, 12);
    ctx.fillStyle = '#9A8A68'; ctx.fillRect(-300, 1160, W + 600, H);
    palmyra(140, 1180, 0.55, lt, '#4A4A3A'); palmyra(930, 1175, 0.6, lt, '#4A4A3A');
    ctx.fillStyle = '#86765A'; ctx.fillRect(-300, 1330, W + 600, H);
    P.burst(540, 1000, lt, 0.42, { col: G.orange, r: 420 });
    const close = (i) => eob(clamp((lt - i * 0.08) / 0.45)), creep = eio(clamp(lt / d)) * 18;
    king(540, 1320, 1.25, { pose: 'stand' });
    // left coats face right, right coats face left (flip)
    coat(lerp(-260, 150 + creep, close(1)), 1330, 1.35, {});
    coat(lerp(-120, 330 + creep, close(0)), 1330, 1.35, {});
    coat(lerp(1340, 930 - creep, close(1)), 1330, 1.35, { flip: true });
    coat(lerp(1200, 750 - creep, close(0)), 1330, 1.35, { flip: true });
    dust(330, 1330, lt, 0.4, { spread: 160 }); dust(750, 1330, lt, 0.4, { spread: 160 });
    ctx.restore();
    P.tag('ARRESTED', 540, 300, lt, 0.5, { size: 72, bg: COAT });
    P.grain(); P.border();
  });
  cue(tArr + 0.42, 'slam', { gain: 0.65 });

  // 3 ── FORT ST GEORGE: pale bastioned fort by a deep blue sea, bare flagpole; a boat brings him to the sea gate ─
  const SG = { x: 430, by: 1052, w: 140, h: 150 };
  S('c_fsg', tFort, { cam: [430, 1060], zoom: 0.14, note: 'Fort St George poster: pale grey-white bastioned fort by a deep blue sea, white colonnaded buildings inside, tall flagpole with NO flag; a boat brings the gold figure between two coats to the sea gate, he walks in, the gate closes; FORT ST GEORGE + MADRAS tags' }, (lt, d) => {
    P.bg(lt, { bands: ['#A9C0CC', '#BFD0D6', '#D6DAD2', '#E8E2CF'], sun: [850, 330, 105], sunCol: '#F7F1DE', horizon: 1000 });
    // inside buildings + bare flagpole (behind the wall)
    const bld = (x, w, h, cols) => {
      ctx.fillStyle = STONE; ctx.fillRect(x, 870 - h, w, h);
      ctx.fillStyle = STONE_SH; for (let i = 0; i < cols; i++) ctx.fillRect(x + 18 + i * ((w - 36) / cols), 870 - h + 40, (w - 36) / cols * 0.45, h - 40);
      ctx.fillStyle = '#EDEAE3'; ctx.fillRect(x - 10, 870 - h - 14, w + 20, 20);
    };
    bld(230, 230, 150, 6); bld(560, 300, 190, 8);
    ctx.fillStyle = '#EDEAE3'; ctx.beginPath(); ctx.moveTo(550, 666); ctx.lineTo(710, 610); ctx.lineTo(870, 666); ctx.closePath(); ctx.fill();
    ctx.fillStyle = STONE_DK; ctx.fillRect(762, 380, 9, 300); ctx.beginPath(); ctx.arc(766, 376, 10, 0, TAU); ctx.fill();
    ctx.fillRect(745, 430, 42, 5);
    ctx.strokeStyle = 'rgba(120,118,112,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(766, 390); ctx.lineTo(700, 680); ctx.moveTo(766, 390); ctx.lineTo(832, 680); ctx.stroke();
    // curtain wall
    ctx.fillStyle = STONE; ctx.fillRect(100, 860, 880, 195);
    ctx.fillStyle = STONE_SH; ctx.fillRect(100, 860, 880, 16); ctx.fillRect(100, 1020, 880, 35);
    ctx.fillStyle = STONE_DK; for (let i = 0; i < 14; i++) ctx.fillRect(120 + i * 62, 846, 34, 16);
    // arrowhead bastions (two faces, light + shade)
    for (const bx of [110, 970]) {
      ctx.fillStyle = STONE; ctx.beginPath(); ctx.moveTo(bx - 150, 1056); ctx.lineTo(bx - 120, 830); ctx.lineTo(bx, 800); ctx.lineTo(bx, 1056); ctx.closePath(); ctx.fill();
      ctx.fillStyle = STONE_SH; ctx.beginPath(); ctx.moveTo(bx, 1056); ctx.lineTo(bx, 800); ctx.lineTo(bx + 120, 830); ctx.lineTo(bx + 150, 1056); ctx.closePath(); ctx.fill();
      ctx.fillStyle = STONE_DK; ctx.fillRect(bx - 125, 816, 250, 12);
    }
    // sea gate: dark opening, the figure walks in, doors close away from camera
    gateFrame(SG.x, SG.by, SG.w, SG.h, STONE, STONE_DK);
    ctx.fillStyle = '#17141A'; ctx.fillRect(SG.x - SG.w / 2, SG.by - SG.h, SG.w, SG.h);
    const arrive = eo(clamp(lt / 1.3)), walk = clamp((lt - 1.25) / 0.7);
    // landing
    ctx.fillStyle = STONE_SH; ctx.fillRect(SG.x - 110, SG.by, 220, 26);
    if (walk > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(SG.x - 200, SG.by - 400, 400, 400 + 40); ctx.clip();
      king(lerp(392, SG.x, walk), lerp(SG.by + 30, SG.by - 4, walk), lerp(0.36, 0.3, walk), { pose: 'march', t: lt });
      ctx.restore();
    }
    const shut = eio(clamp((lt - 1.85) / 0.6));
    gate(SG.x, SG.by, SG.w, SG.h, 1 - shut, { toward: -1, stud: 2.2 });
    // deep blue sea
    P.sea(1060, lt, { cols: ['#1F4E8C', '#173E73', '#0F2C57'], amp: 9, gap: 120 });
    P.foam(1062, lt);
    // the boat (masula boat), bobbing
    const bx = lerp(-160, 330, arrive), by = 1150 + Math.sin(lt * 2.2) * 6;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(lt * 1.7) * 0.03);
    coat(-70, -6, 0.36, {}); if (walk <= 0) king(0, -6, 0.36, {}); coat(80, -6, 0.36, { flip: true });
    ctx.fillStyle = '#4A3424'; ctx.beginPath(); ctx.moveTo(-170, -40); ctx.quadraticCurveTo(0, -10, 170, -44); ctx.quadraticCurveTo(140, 30, 0, 34); ctx.quadraticCurveTo(-140, 30, -170, -40); ctx.fill();
    ctx.fillStyle = '#6A4A30'; ctx.fillRect(-150, -34, 300, 8);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = G.foam; ctx.fillRect(bx - 200 - arrive * 30, 1186, 90, 6); ctx.restore();
    P.tag('FORT ST GEORGE', 540, 330, lt, 0.25, { size: 58, bg: G.navy });
    P.tag('MADRAS', 540, 450, lt, tMad - tFort, { size: 52, bg: COAT, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tFort, 'whoosh', { gain: 0.35 }); cue(tFort + 2.45, 'thud', { gain: 0.55 });

  // 4 ── PRISONER: the shut sea gate at dusk, a guard's shadow passes, the thin light under it dims ────────────────
  S('c_prisoner', t7, { cam: [540, 960], zoom: 0.04, note: 'close on the shut teak sea gate in the pale fort wall at dusk, sea in front; a long guard shadow slides across the wall; the thin warm light under the gate dims; PRISONER tag' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [820, 300, 70], sunCol: '#E9C9A0', horizon: 600 });
    // wall with stone courses
    ctx.fillStyle = '#A9A6AA'; ctx.fillRect(-300, 420, W + 600, 960);
    ctx.fillStyle = '#97949A'; for (let r = 0; r < 12; r++) { const y = 420 + r * 80; ctx.fillRect(-300, y, W + 600, 5); for (let i = 0; i < 9; i++) ctx.fillRect(((i * 160 + (r % 2) * 80) % 1300) - 100, y, 5, 80); }
    ctx.fillStyle = '#7E7B83'; for (let i = 0; i < 10; i++) ctx.fillRect(-40 + i * 120, 384, 70, 40);
    const gw = 500, gh = 640, gby = 1290;
    gateFrame(540, gby, gw, gh, '#BDBABD', '#6F6C74');
    gate(540, gby, gw, gh, 0, { stud: 7 });
    // light under the gate, dimming
    const dim = lerp(1, 0.12, eio(seg(lt, 0.3, d)));
    ctx.save(); ctx.globalAlpha = dim; ctx.fillStyle = '#FFD98A'; ctx.fillRect(540 - gw / 2 + 10, gby - 10, gw - 20, 10);
    ctx.globalAlpha = dim * 0.5; for (let i = 0; i < 5; i++) ctx.fillRect(540 - 150 + Math.sin(lt * 2 + i) * 20 + i * 10, gby + 60 + i * 34, 300 - i * 50, 5);
    ctx.restore();
    // guard shadow sliding across the wall
    guardShadow(lerp(-180, 1260, lt / d), 1300, 1.55, lt, 'rgba(24,20,40,0.42)');
    P.sea(1300, lt, { cols: ['#2A3560', '#1D2850', '#141D3C'], amp: 8, gap: 110 });
    ctx.save(); ctx.globalAlpha = dim * 0.6; ctx.fillStyle = '#FFD98A'; for (let i = 0; i < 4; i++) ctx.fillRect(540 - 120 + Math.sin(lt * 2.4 + i) * 18 + i * 12, 1330 + i * 40, 240 - i * 40, 5); ctx.restore();
    P.tag('PRISONER', 540, 250, lt, tPris - t7, { size: 70, bg: '#3B3F5C' });
    P.grain(); P.border();
  });
  cue(t7, 'heartbeat', { gain: 0.35 });

  // 5 ── RECORDS: two plain ruled ledger pages, 1801? and 1809?, then they tilt apart ─────────────────────────
  const r09 = t1809 - t1801, rRec = tRec - t1801;
  S('c_records', t1801, { cam: [540, 820], zoom: 0.04, note: 'dark teak desk, two plain cream ledger pages (ruled lines only) slide in from both sides; 1801? on the left page, 1809? on the right; on "records" the pages tilt apart, RECORDS DISAGREE tag' }, (lt, d) => {
    P.bg(lt, { bands: ['#2A1E18', '#30231C', '#372820'], sun: null });
    ctx.fillStyle = '#3E2C21'; ctx.fillRect(-300, 360, W + 600, H);
    ctx.fillStyle = '#2E2019'; for (let i = 0; i < 10; i++) ctx.fillRect(-300, 380 + i * 130, W + 600, 5);
    // soft pool of light drifting
    const g = ctx.createRadialGradient(540 + Math.sin(lt * 0.5) * 30, 780, 50, 540, 780, 640);
    g.addColorStop(0, 'rgba(255,214,150,0.22)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(-300, 0, W + 600, H);
    const apart = eio(seg(lt, rRec, rRec + 0.7));
    const li = eob(clamp(lt / 0.5)), ri = eob(clamp((lt - 0.12) / 0.5)), fl = Math.sin(lt * 1.3) * 6;
    const pages = [
      { x: lerp(-320, 300, li) - apart * 55, y: 790 + fl + apart * 30, rot: lerp(-0.03, -0.2, apart), yr: '1801?', t: 0.2, col: G.crimson },
      { x: lerp(1400, 780, ri) + apart * 55, y: 790 - fl + apart * 30, rot: lerp(0.03, 0.2, apart), yr: '1809?', t: r09, col: G.navy },
    ];
    for (const p of pages) {
      page(p.x, p.y, p.rot);
      const k = P.pop(lt, p.t, 0.4);
      if (k > 0) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); P.title(p.yr, 10, -40, 104, p.col, { shadow: null, sc: lerp(1.5, 1, k), a: clamp(k * 1.4), rot: -0.08 }); ctx.restore(); }
    }
    // dust motes
    ctx.fillStyle = 'rgba(255,230,180,0.35)'; for (let i = 0; i < 24; i++) { const x = rnd(i) * W, y = (rnd(i + 9) * 1200 + 200 - lt * 30 * (0.5 + rnd(i + 2))); ctx.fillRect(x, y, 4, 4); }
    P.tag('RECORDS DISAGREE', 540, 1250, lt, rRec + 0.15, { size: 56, bg: COAT });
    P.grain(); P.border();
  });
  cue(t1801, 'tock', { gain: 0.45 }); cue(t1809, 'tock', { gain: 0.45, pan: 0.3 }); cue(tRec, 'tock', { gain: 0.4, pan: -0.2 });

  // 6 ── continuity map: Ramanathapuram paints, 6 / 38, next stop Sivaganga ──────────────────────────────────
  S('c_map38', tMap, { nocap: true, zoom: 0.02, note: 'continuity map, Ramanathapuram paints after the first five, 6 / 38, next stop Sivaganga' }, (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 6, lt, d }));
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 2.0, 'bell', { gain: 0.55 });

  // 7 ── REBEL? / IN THE WAY?: top panel bastion against a fiery sky, bottom panel pushed aside by looming coats ──
  const rWay = tWay - t9, rBelow = tBelow - t9;
  S('c_question', t9, { cam: [540, 800], zoom: 0.04, note: 'stacked poster: top = the gold figure on a sun-bleached bastion against a fiery sky, fist raised (REBEL?); bottom slides in = a small gold silhouette alone, then a looming row of brick-red coats slides in and pushes him aside (IN THE WAY?); arrow down to captions on "below"' }, (lt, d) => {
    ctx.fillStyle = G.paper; ctx.fillRect(-300, -300, W + 600, H + 600);
    // top panel
    const tin = eo(clamp(lt / 0.5)), ox = lerp(-500, 0, tin);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, 770); ctx.lineTo(-300, 840); ctx.closePath(); ctx.clip();
    ctx.translate(ox, 0);
    P.bg(lt, { bands: FIERY, sun: [800, lerp(560, 600, lt / d), 120], sunCol: G.sunHot, horizon: 840 });
    ctx.fillStyle = BLEACH_SH; ctx.beginPath(); ctx.moveTo(190, 900); ctx.lineTo(240, 640); ctx.lineTo(540, 640); ctx.lineTo(540, 900); ctx.fill();
    ctx.fillStyle = BLEACH; ctx.beginPath(); ctx.moveTo(540, 900); ctx.lineTo(540, 640); ctx.lineTo(840, 640); ctx.lineTo(890, 900); ctx.fill();
    ctx.fillStyle = BLEACH_SH; for (let i = 0; i < 7; i++) ctx.fillRect(236 + i * 90, 604, 50, 40);
    king(540, 644, 0.95, { pose: 'raise' });
    ctx.restore();
    // bottom panel
    const bin = eo(clamp((lt - 0.15) / 0.5)), bx = lerp(W + 200, 0, bin), cin = eo(clamp((lt - (rWay - 0.45)) / 0.55));
    if (bin > 0) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-300, 840); ctx.lineTo(W + 300, 770); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.clip();
      ctx.translate(bx, 0);
      P.bg(lt, { bands: PALE, sun: null, horizon: 1460 });
      ctx.fillStyle = '#B8A98A'; ctx.fillRect(-300, 1400, W + 600, H);
      const push = eio(clamp((lt - rWay + 0.1) / 1.2)), adv = push * 70;
      for (let i = 3; i >= 0; i--) coat(600 + i * 170 - adv + (1 - cin) * 760, 1440, 1.6, { flip: true });
      ctx.save(); ctx.translate(lerp(330, 220, push), 1440); ctx.rotate(lerp(0, -0.2, push)); king(0, 0, 0.55, { pose: 'stand' }); ctx.restore();
      ctx.restore();
    }
    // seam
    ctx.strokeStyle = G.ink; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-300, 846); ctx.lineTo(W + 300, 776); ctx.stroke();
    ctx.strokeStyle = G.cream; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-300, 840); ctx.lineTo(W + 300, 770); ctx.stroke();
    P.tag('REBEL?', 540, 200, lt, 0.15, { size: 76, bg: G.crimson });
    P.tag('IN THE WAY?', 310, 990, lt, rWay, { size: 58, bg: COAT, rot: 0.04 });
    P.arrow(430, 1250, 430, 1410, eo(clamp((lt - rBelow) / 0.4)), G.cream, 16);
    P.grain(); P.border();
  });
  cue(t9, 'slide', { gain: 0.4 }); cue(tWay - 0.3, 'whoosh', { gain: 0.3 }); cue(tBelow - 0.05, 'zip', { gain: 0.45 });

  // 8 ── WATCH THE GATE: from inside, light outside, the teak gate slowly swings shut and lands on 'gate' ─────────
  const rGate = tGate - tWatch;
  S('c_gate_end', tWatch, { cam: [540, 900], zoom: 0.05, note: 'inside the fort, dark stone, the teak double gate open onto a bright hot plain (palmyras, thin teal sea); it slowly swings shut toward camera and lands on "gate" with dust + shake; thin light under it (loops to frame 0)' }, (lt, d) => {
    const [sx, sy] = P.shk(lt, rGate, 16, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    const gw = 600, gh = 820, gby = 1300, gx = 540;
    // outside, seen through the opening
    ctx.save(); ctx.beginPath(); ctx.rect(gx - gw / 2, gby - gh, gw, gh); ctx.clip();
    P.bg(lt, { bands: HOTSKY, sun: [640, 720, 90], sunCol: '#FFFBEF', horizon: 1100 });
    ctx.fillStyle = TEAL; ctx.fillRect(-300, 1080, W + 600, 12);
    ctx.fillStyle = '#E8CF98'; ctx.fillRect(-300, 1090, W + 600, H);
    palmyra(330, 1170, 0.45, lt, '#8C7A55'); palmyra(720, 1150, 0.35, lt, '#9C8A62');
    ctx.restore();
    // interior walls
    ctx.fillStyle = '#2E2723';
    ctx.fillRect(-300, -300, gx - gw / 2 + 300, H + 600); ctx.fillRect(gx + gw / 2, -300, W, H + 600); ctx.fillRect(-300, -300, W + 600, gby - gh + 300);
    ctx.fillStyle = '#25201C'; for (let r = 0; r < 18; r++) { const y = 0 + r * 90; ctx.fillRect(-300, y, gx - gw / 2 + 300, 5); ctx.fillRect(gx + gw / 2, y, W, 5); }
    ctx.fillStyle = '#3A322B'; ctx.fillRect(gx - gw / 2 - 40, gby - gh - 60, gw + 80, 60); ctx.fillRect(gx - gw / 2 - 40, gby - gh, 40, gh); ctx.fillRect(gx + gw / 2, gby - gh, 40, gh);
    // floor
    ctx.fillStyle = '#231E1A'; ctx.fillRect(-300, gby, W + 600, H);
    // doors close toward camera, accelerating, land on 'gate'
    const k = clamp(lt / rGate), open = 1 - k * k;
    const gap = open > 0.001 ? Math.max(0, gw * (1 - Math.cos(open * 1.25))) : 0;
    if (gap > 2) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#FBE6B4';
      ctx.beginPath(); ctx.moveTo(gx - gap / 2, gby); ctx.lineTo(gx + gap / 2, gby); ctx.lineTo(gx + gap * 1.1, H); ctx.lineTo(gx - gap * 1.1, H); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    gate(gx, gby, gw, gh, open, { toward: 1, maxA: 1.25, stud: 8, vy: 900 });
    // light under the shut gate
    if (lt >= rGate) {
      const a = 0.9 + 0.1 * Math.sin(lt * 3);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFE7AE'; ctx.fillRect(gx - gw / 2 + 8, gby - 6, gw - 16, 8);
      ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(gx - gw / 2, gby); ctx.lineTo(gx + gw / 2, gby); ctx.lineTo(gx + gw / 2 + 120, gby + 140); ctx.lineTo(gx - gw / 2 - 120, gby + 140); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    dust(gx, gby, lt, rGate, { spread: 380, n: 10, col: '#8C7B66', r: 46 });
    ctx.restore();
    P.grain(); P.border();
  });
  cue(tWatch, 'slide', { gain: 0.25 }); cue(tGate, 'thud', { gain: 0.7 });
}
