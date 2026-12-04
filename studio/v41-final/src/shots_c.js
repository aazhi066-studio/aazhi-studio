// v41 part C: lines 6-10 (L(6) -> end). Mullaperiyar: the cost, the legend, the water turning east, the loop.
// night jungle camp in rain, lamps + covered cots in a long shed (HUNDREDS) -> green-grey mist rolls in, lamps dim one by one,
// mosquito specks (CHOLERA / MALARIA) -> misty slope of plain blank upright stone slabs, rows extend as the camera pulls back
// (THOUSANDS?) -> cool grey England terraces, cream SOLD board swings, khaki figure walks off with a case (LEGEND / SOLD? / ENGLAND)
// -> lamp-lit desk, blank ruled pages flip, empty box file, NO PROOF slams and the pages blow off the desk -> 1895 over the
// finished wall, calm teal lake, sun breaking through -> a teal canal races toward camera through dry ochre fields that turn
// paddy green (TURNED EAST) -> dawn Theni fields, clay pot boiling over, two sugarcane stalks, farmers (PONGAL) -> continuity
// map 9 / 38 -> dusk wall, khaki figure small on top, tilt down to the long line of workers at its base (HERO? / WORKERS?) ->
// LOOP: the hook's low river angle in rain, half-built rubble wall + scaffold, the muddy surge slams it on 'flood'.
// Content rules: no faces, no bodies (cots are blanket humps under a roof), slabs blank (no crosses, no writing), no flags.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const KHAKI = '#D8C79B', BELT = '#5A4630';
const RUST = '#9C5A3C', OCHRE = '#C08A3E';
const JUNGLE = '#24493A', JUNGLE2 = '#2F6250', MIST = '#8FB3A8';
const STONE = '#9B958A', STONE_DK = '#6F6A61', POLE = '#7A5A3A';
const TEAL = '#2E8C93', TEAL_DK = '#1C6475', FOAM = '#EAF2E4', MUD = '#6E7A5E';
const DRY = '#D9A85B', PADDY = '#6FA34A', POT = '#B4532F';
const RAINSKY = ['#5F7A70', '#738E83', '#8AA397', '#A3B8AA'];
const ENG = ['#6E8091', '#8193A2', '#97A6B2', '#ADB8C0'];
const PENNY = { hat: 'cap', sash: BELT, col: KHAKI };

// ---------- local shapes ----------
function rain(lt, n = 90, a = 0.45, col = '220,232,226', seed = 1) {
  ctx.save(); ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i + seed) * 1500 + lt * 320) % 1500) - 210, y = ((rnd(i * 2.3 + seed) * 2300 + lt * 2300) % 2300) - 190;
    ctx.moveTo(x, y); ctx.lineTo(x - 16, y + 62);
  }
  ctx.stroke(); ctx.restore();
}
// rubble-stone masonry wall; jag = stepped broken top (0 = finished straight top with a parapet)
function wall(x0, x1, yTop, yBot, o = {}) {
  const jag = o.jag ?? 0, seed = o.seed ?? 3, ch = o.course ?? 44, dark = o.dark ?? 0;
  const sh = (c) => (dark ? P.mix(c, '#1A1420', dark) : c);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x0, yBot);
  if (jag > 0) {
    const bw = o.block ?? 70; let i = 0;
    for (let x = x0; x < x1; x += bw, i++) {
      const h = yTop + Math.floor(rnd(seed + i * 1.7) * jag) * ch;
      ctx.lineTo(x, h); ctx.lineTo(Math.min(x1, x + bw), h);
    }
  } else { ctx.lineTo(x0, yTop); ctx.lineTo(x1, yTop); }
  ctx.lineTo(x1, yBot); ctx.closePath();
  ctx.fillStyle = sh(STONE); ctx.fill(); ctx.clip();
  // stone tint patches
  let k = 0;
  for (let y = yBot; y > yTop - jag * ch - ch; y -= ch, k++) {
    const off = (k % 2) * 40;
    for (let x = x0 - 80 + off; x < x1; x += 80) {
      const r = rnd(x * 0.13 + k * 7.1 + seed);
      if (r > 0.6) { ctx.fillStyle = sh(r > 0.82 ? '#ABA598' : '#8A847A'); ctx.fillRect(x + 4, y - ch + 4, 72, ch - 6); }
    }
  }
  ctx.strokeStyle = sh(STONE_DK); ctx.lineWidth = 4; ctx.beginPath(); k = 0;
  for (let y = yBot; y > yTop - jag * ch - ch; y -= ch, k++) {
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    const off = (k % 2) * 40;
    for (let x = x0 - 80 + off; x < x1; x += 80) { ctx.moveTo(x, y); ctx.lineTo(x + (rnd(x + k) - 0.5) * 10, y - ch); }
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(20,18,24,0.18)'; ctx.fillRect(x1 - 120, yTop - 400, 140, yBot - yTop + 400);
  ctx.restore();
  if (jag <= 0 && o.parapet !== false) { ctx.fillStyle = sh(STONE_DK); ctx.fillRect(x0, yTop - 16, x1 - x0, 16); }
}
// scaffold of lashed wooden poles; tilt rotates the whole rig about its base
function scaffold(x, yBase, h, w, tilt = 0) {
  ctx.save(); ctx.translate(x, yBase); ctx.rotate(tilt); ctx.strokeStyle = POLE; ctx.lineCap = 'round';
  ctx.lineWidth = 12; ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-6, -h); ctx.moveTo(w, 0); ctx.lineTo(w + 6, -h * 0.92);
  ctx.stroke(); ctx.lineWidth = 8; ctx.beginPath();
  for (let y = -h * 0.25; y > -h * 0.95; y -= h * 0.24) { ctx.moveTo(-14, y); ctx.lineTo(w + 16, y + 6); }
  ctx.moveTo(0, -h * 0.2); ctx.lineTo(w, -h * 0.68);
  ctx.stroke(); ctx.restore();
}
// faceless worker with a round basket on the head
function worker(x, y, s, col, lt, o = {}) {
  P.person(x, y, s, { col, pose: o.pose || 'stand', t: lt, flip: o.flip });
  if (o.basket !== false) {
    ctx.fillStyle = o.bcol || '#6B4A2E'; ctx.beginPath(); ctx.ellipse(x, y - 366 * s, 58 * s, 17 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.mix(o.bcol || '#6B4A2E', '#000000', 0.25); ctx.fillRect(x - 52 * s, y - 368 * s, 104 * s, 8 * s);
  }
}
const glow = (x, y, r, a, col = '255,196,110') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.85 * a})`); g.addColorStop(0.25, `rgba(${col},${0.35 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = `rgba(255,236,190,${a})`; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
};
// palm-thatch hut: plain walls + a steep thatched roof
function hut(x, y, s, wallC, roofC) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = wallC; ctx.fillRect(-110, -130, 220, 130);
  ctx.fillStyle = '#120E0C'; ctx.fillRect(-26, -96, 52, 96);
  ctx.fillStyle = roofC; ctx.beginPath(); ctx.moveTo(-160, -110); ctx.lineTo(0, -280); ctx.lineTo(160, -110); ctx.lineTo(140, -96); ctx.lineTo(-140, -96); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.beginPath();
  for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 8, -260); ctx.lineTo(i * 34, -104); }
  ctx.stroke(); ctx.restore();
}
// plain upright blank stone slab (rough flat top, no marks)
function slab(x, y, s, col) {
  ctx.fillStyle = 'rgba(30,40,36,0.25)'; ctx.beginPath(); ctx.ellipse(x + 10 * s, y, 40 * s, 9 * s, 0, 0, TAU); ctx.fill();
  const tl = (rnd(x * 0.37 + y) - 0.5) * 10 * s;   // rough-cut, flat-topped
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 26 * s, y); ctx.lineTo(x - 24 * s, y - 72 * s + tl); ctx.lineTo(x + 26 * s, y - 72 * s - tl); ctx.lineTo(x + 28 * s, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(x + 14 * s, y - 74 * s, 14 * s, 74 * s);
}
// terraced houses (plain): pitched roof line, chimneys, plain dark windows; y = ground
function terrace(y, x0, n, w, h, wallC, roofC, winC, seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w, hh = h + rnd(i + seed) * 30;
    ctx.fillStyle = wallC; ctx.fillRect(x, y - hh, w + 2, hh);
    ctx.fillStyle = roofC; ctx.beginPath(); ctx.moveTo(x - 6, y - hh); ctx.lineTo(x + w / 2, y - hh - w * 0.42); ctx.lineTo(x + w + 6, y - hh); ctx.closePath(); ctx.fill();
    ctx.fillRect(x + w * 0.7, y - hh - w * 0.5, w * 0.13, w * 0.3);
    ctx.fillStyle = winC; ctx.fillRect(x + w * 0.18, y - hh * 0.78, w * 0.24, hh * 0.22); ctx.fillRect(x + w * 0.58, y - hh * 0.78, w * 0.24, hh * 0.22);
    ctx.fillRect(x + w * 0.18, y - hh * 0.4, w * 0.24, hh * 0.4); ctx.fillRect(x + w * 0.58, y - hh * 0.42, w * 0.24, hh * 0.22);
  }
}
// muddy surge front: crest at y (wavy), body down to the bottom; foam on the crest
function surge(y, lt, o = {}) {
  const amp = o.amp ?? 30, col = o.col || MUD;
  const crest = (x) => y + Math.sin(x * 0.011 + lt * 4) * amp + Math.sin(x * 0.027 - lt * 6) * amp * 0.4;
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, crest(x));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, crest(x) + 70 + Math.sin(x * 0.02 + lt * 3) * 16);
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = P.mix(col, TEAL_DK, 0.45); ctx.fill();
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) x === -300 ? ctx.moveTo(x, crest(x)) : ctx.lineTo(x, crest(x));
  ctx.strokeStyle = FOAM; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
  ctx.fillStyle = FOAM; for (let i = 0; i < 26; i++) { const x = -100 + rnd(i + 4) * 1300; ctx.beginPath(); ctx.arc(x, crest(x) - 8 - rnd(i) * 26, 8 + rnd(i * 3) * 16, 0, TAU); ctx.fill(); }
}
// cream spray blobs flying up + out from (x, y)
function spray(x, y, lt, t0, o = {}) {
  const k = (lt - t0) / (o.dur ?? 0.9); if (k < 0 || k > 1) return;
  ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.fillStyle = FOAM;
  for (let i = 0; i < (o.n ?? 44); i++) {
    const a = -Math.PI * (0.08 + rnd(i + 1) * 0.84), v = (300 + rnd(i * 5) * 700) * (o.s ?? 1);
    const px = x + (rnd(i * 7) - 0.5) * (o.w ?? 900) + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 900 * k * k;
    ctx.beginPath(); ctx.arc(px, py, (14 + rnd(i * 3) * 30) * (1 - k * 0.5), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// ---- the HOOK / LOOP scene (frame 0 look, A s1): low river angle in rain in a green Ghats gorge ----
// rain-grey-green bands, far ridge + mist, steep jungle gorge walls L/R, half-built rubble wall across the river
// (x 60-1020, base 1230, jagged top ~900-1030), scaffold poles at x 180 / 760, churning teal river in the foreground.
const HOOK = { x0: 40, x1: 1040, top: 900, base: 1230 };
function hookScene(lt, o = {}) {
  P.bg(lt, { bands: RAINSKY, sun: null, horizon: 1000 });
  P.hills(640, '#4F7B6B', 2.2, 110);
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = MIST; ctx.fillRect(-300, 610 + Math.sin(lt * 0.7) * 8, W + 600, 90); ctx.restore();
  // gorge walls
  ctx.fillStyle = JUNGLE2; ctx.beginPath(); ctx.moveTo(-300, 260); ctx.lineTo(120, 420); ctx.lineTo(260, 760); ctx.lineTo(330, 1000); ctx.lineTo(220, 1300); ctx.lineTo(-300, 1400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = JUNGLE; ctx.beginPath(); ctx.moveTo(W + 300, 200); ctx.lineTo(980, 360); ctx.lineTo(820, 720); ctx.lineTo(760, 1000); ctx.lineTo(880, 1300); ctx.lineTo(W + 300, 1400); ctx.closePath(); ctx.fill();
  ctx.fillStyle = JUNGLE; ctx.beginPath(); ctx.moveTo(-300, 520); ctx.lineTo(60, 640); ctx.lineTo(150, 980); ctx.lineTo(80, 1300); ctx.lineTo(-300, 1350); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = MIST; ctx.fillRect(-300, 860 + Math.sin(lt * 0.9 + 1) * 10, W + 600, 70); ctx.restore();
  // the half-built wall + scaffold
  const [wx, wy] = o.wallShake || [0, 0];
  ctx.save(); ctx.translate(wx, wy);
  wall(HOOK.x0, HOOK.x1, HOOK.top, HOOK.base + 20, { jag: 3, seed: 11, block: 84 });
  scaffold(180, HOOK.base - 10, 470, 90, o.tilt1 || 0);
  scaffold(760, HOOK.base - 10, 430, 90, o.tilt2 || 0);
  ctx.restore();
  // churning river in the foreground (camera low over the water)
  P.sea(1210, lt * 2, { cols: [TEAL, P.mix(TEAL, MUD, 0.4), TEAL_DK], amp: 16, gap: 120 });
  ctx.strokeStyle = 'rgba(234,242,228,0.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 18; i++) { const y = 1240 + rnd(i + 2) * 600, x = ((rnd(i) * 1300 + lt * 220 * (1 + rnd(i * 3))) % 1300) - 110; ctx.moveTo(x, y); ctx.lineTo(x + 70 + rnd(i) * 60, y + 4); }
  ctx.stroke();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 1 ── line 6: night jungle camp in rain; long open shed with covered cots + lamps; mist rolls in, lamps dim ─────────
  const t6 = L(6), tChol = Wd('cholera', 6), tMal = Wd('malaria', 6), tSome = Wd('some', 6) - 0.1;
  S('c_camp', t6, { cam: [540, 900], zoom: 0.04, note: 'night jungle camp in rain: palm-thatch huts, long open shed with blanket-covered cots + warm lamp dots (HUNDREDS); on cholera a green-grey mist rolls through and the lamps dim one by one, mosquito specks (CHOLERA / MALARIA)' }, (lt) => {
    const tc = tChol - t6, tm = tMal - t6;
    P.night(lt);
    P.hills(760, '#1B3A30', 4.1, 140); P.hills(900, '#15302A', 1.3, 90);
    P.palm(90, 1010, 0.9, lt, '#0F2620'); P.palm(980, 980, 0.8, lt + 2, '#0F2620');
    ctx.fillStyle = '#1A2620'; ctx.fillRect(-300, 1000, W + 600, H);
    hut(170, 1010, 0.8, '#3E3A2C', '#4A4630'); hut(900, 1000, 0.7, '#3E3A2C', '#504A32');
    // long open shed: roof on poles, raised cots with blanket humps (resting shapes, no faces)
    const sx0 = 120, sx1 = 960, sy = 1300;
    ctx.fillStyle = '#4A4630'; ctx.beginPath(); ctx.moveTo(sx0 - 60, 1080); ctx.lineTo(540, 960); ctx.lineTo(sx1 + 60, 1080); ctx.lineTo(sx1 + 40, 1110); ctx.lineTo(sx0 - 40, 1110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2C281E'; ctx.fillRect(sx0 - 40, 1108, sx1 - sx0 + 80, 14);
    ctx.fillStyle = '#5A4A34'; for (let x = sx0; x <= sx1; x += 210) ctx.fillRect(x - 8, 1110, 16, sy - 1110 + 40);
    ctx.fillStyle = '#231E18'; ctx.fillRect(sx0 - 40, 1122, sx1 - sx0 + 80, sy - 1122 + 40);
    const lamps = [];
    for (let i = 0; i < 5; i++) {
      const cx = sx0 + 60 + i * 172, cy = sy;
      ctx.fillStyle = '#6A5236'; ctx.fillRect(cx - 70, cy - 16, 140, 14); ctx.fillRect(cx - 66, cy - 2, 10, 30); ctx.fillRect(cx + 56, cy - 2, 10, 30);
      ctx.fillStyle = i % 2 ? '#8C8A7A' : '#7D7E70'; ctx.beginPath(); ctx.moveTo(cx - 70, cy - 16);
      ctx.quadraticCurveTo(cx - 60, cy - 56 - Math.sin(lt * 1.2 + i) * 2, cx - 20, cy - 50); ctx.quadraticCurveTo(cx + 30, cy - 46, cx + 70, cy - 16); ctx.closePath(); ctx.fill();
      lamps.push([cx + 86, cy - 90]);
    }
    lamps.push([170, 930], [900, 930]);
    // lamps: warm glow dots; after cholera they dim one by one
    lamps.forEach(([x, y], i) => {
      const off = clamp((lt - tc - 0.25 - i * 0.28) / 0.5);
      glow(x, y, 120, (1 - off * 0.85) * (0.85 + 0.15 * Math.sin(lt * 9 + i * 2)));
    });
    rain(lt, 70, 0.3, '200,214,220');
    // green-grey mist rolling through left -> right
    const km = clamp((lt - tc + 0.1) / 1.4);
    if (km > 0) {
      ctx.save();
      for (let j = 0; j < 4; j++) {
        const x = lerp(-1300, 200, eo(km)) + j * 260 + Math.sin(lt * 0.8 + j) * 30, y = 900 + j * 140;
        ctx.globalAlpha = 0.32 * km; ctx.fillStyle = j % 2 ? '#8FA88E' : '#9DB09A';
        ctx.beginPath(); ctx.ellipse(x + 600, y, 900, 110, 0, 0, TAU); ctx.fill();
      }
      ctx.restore();
      // mosquito specks drifting
      ctx.fillStyle = 'rgba(20,24,20,0.9)';
      for (let i = 0; i < 40; i++) {
        const a = clamp((lt - tm + 0.6 - rnd(i) * 0.6) / 0.4); if (a <= 0) continue;
        const x = 140 + rnd(i * 3) * 800 + Math.sin(lt * 7 + i) * 26, y = 700 + rnd(i * 5) * 560 + Math.cos(lt * 9 + i * 2) * 18;
        ctx.globalAlpha = a; ctx.fillRect(x, y, 6, 4); ctx.fillRect(x - 5, y - 4, 4, 2); ctx.fillRect(x + 7, y - 4, 4, 2);
      }
      ctx.globalAlpha = 1;
    }
    P.tag('HUNDREDS', 540, 300, lt, 0.1, { size: 84, bg: RUST });
    P.tag('CHOLERA', 330, 520, lt, tc, { size: 60, bg: '#5E6E52', rot: -0.05 });
    P.tag('MALARIA', 740, 650, lt, tm, { size: 60, bg: '#5E6E52', rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t6 + 0.05, 'heartbeat', { gain: 0.55 });

  // 2 ── misty slope of plain blank upright stone slabs; rows extend into the mist as the camera pulls back ───────────
  const tTh = Wd('thousands', 6);
  S('c_slabs', tSome, { cam: [540, 900], zoom: 0.02, note: 'quiet misty green slope, rows of small plain blank upright stone slabs (no crosses, no writing) that keep extending into the mist as the camera pulls back (THOUSANDS?)' }, (lt, d) => {
    const pull = lerp(1.35, 1.0, eio(clamp(lt / d)));
    P.bg(lt, { bands: ['#8FA59A', '#A3B5A8', '#B8C6B8', '#C9D3C4'], sun: [760, 420, 90], sunCol: '#E6E8D8' });
    ctx.save(); ctx.translate(540, 1000); ctx.scale(pull, pull); ctx.translate(-540, -1000);
    P.hills(620, '#7E9A8C', 1.6, 120); P.hills(760, '#5F8070', 3.4, 90);
    // slope rising to the right
    ctx.fillStyle = JUNGLE2; ctx.beginPath(); ctx.moveTo(-400, 1500); ctx.lineTo(-400, 980); ctx.quadraticCurveTo(500, 760, 1500, 700); ctx.lineTo(1500, 2400); ctx.lineTo(-400, 2400); ctx.closePath(); ctx.fill();
    // rows of slabs: far rows small; each row extends outward with time
    const grow = clamp(lt / (d * 0.9));
    for (let r = 9; r >= 0; r--) {
      const y = 860 + r * r * 7 + r * 40, s = 0.35 + r * 0.12, gap = 70 + r * 26;
      const n = Math.floor(6 + r * 1.2 + grow * (14 + r));
      const col = P.mix('#C9C4B4', '#9AA79C', clamp((9 - r) / 9) * 0.7);
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, k = Math.floor((i + 1) / 2);
        const x = 540 + side * k * gap + (r % 2) * gap * 0.5;
        const a = clamp((grow * (14 + r) + 6 + r * 1.2 - i) * 1.5);
        ctx.globalAlpha = a; slab(x, y, s, col);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // mist bands drifting over the far rows
    ctx.save();
    for (let j = 0; j < 3; j++) { ctx.globalAlpha = 0.35 - j * 0.08; ctx.fillStyle = '#D6DED2'; ctx.fillRect(-300, 760 + j * 90 + Math.sin(lt * 0.6 + j) * 14, W + 600, 70); }
    ctx.restore();
    P.tag('THOUSANDS?', 540, 340, lt, tTh - tSome, { size: 86, bg: G.ink, fg: G.cream });
    P.grain(); P.border();
  });
  cue(tTh, 'swell', { gain: 0.35 });

  // 3 ── line 7: cool grey England; cream SOLD board swings, the khaki figure walks away with a case ──────────────────
  const t7 = L(7), tSold = Wd('sold', 7), tEng = Wd('england', 7), tRes = Wd('researchers', 7) - 0.1;
  S('c_england', t7, { cam: [540, 900], zoom: 0.04, note: 'cool grey-blue misty England poster: rain over plain terraced roofs, a plain cream SOLD board swings on a house front, the small khaki figure walks away with a case (LEGEND / SOLD? / ENGLAND)' }, (lt) => {
    P.bg(lt, { bands: ENG, sun: null, horizon: 1100 });
    terrace(820, -60, 9, 150, 160, '#8796A3', '#6D7C89', '#5E6C78', 2);
    ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#C6CED3'; ctx.fillRect(-300, 640 + Math.sin(lt * 0.5) * 6, W + 600, 120); ctx.restore();
    terrace(1220, -100, 5, 270, 330, '#6A7A88', '#4E5C6A', '#3C4752', 7);
    ctx.fillStyle = '#4E5A64'; ctx.fillRect(-300, 1220, W + 600, H);
    ctx.fillStyle = '#5D6973'; ctx.fillRect(-300, 1220, W + 600, 40);
    // SOLD board on a bracket at the second house; swings
    const bx = 470, by = 900, sw = Math.sin(lt * 2.4) * 0.16 * Math.exp(-lt * 0.3) + Math.sin(lt * 1.3) * 0.04;
    ctx.fillStyle = '#3A3530'; ctx.fillRect(bx - 10, by - 10, 150, 14); ctx.fillRect(bx - 10, by - 10, 14, 70);
    ctx.save(); ctx.translate(bx + 110, by); ctx.rotate(sw);
    ctx.strokeStyle = '#3A3530'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-50, 40); ctx.moveTo(50, 0); ctx.lineTo(50, 40); ctx.stroke();
    ctx.fillStyle = G.ink; ctx.fillRect(-86, 46, 180, 96); ctx.fillStyle = G.cream; ctx.fillRect(-90, 40, 180, 96);
    P.title('SOLD', 0, 90, 52, G.crimson, { shadow: null, track: 3 });
    ctx.restore();
    // khaki figure walking right with a case
    const fx = 300 + lt * 70, fy = 1400, s = 0.62;
    P.person(fx, fy, s, { ...PENNY, pose: 'march', t: lt });
    ctx.fillStyle = '#4A3A2A'; ctx.fillRect(fx + 20 * s, fy - 170 * s, 70 * s, 54 * s); ctx.fillRect(fx + 44 * s, fy - 184 * s, 22 * s, 14 * s);
    rain(lt, 110, 0.45, '226,232,238', 5);
    P.tag('LEGEND', 270, 260, lt, 0.1, { size: 58, bg: G.ink, fg: G.gold });
    const k = P.pop(lt, tSold - t7, 0.4);
    if (k > 0) P.title('SOLD?', 560, 440, 170, G.cream, { sc: k, rot: -0.03 });
    P.tag('ENGLAND', 820, 600, lt, tEng - t7, { size: 40, bg: '#4E5C6A', rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t7 + 0.05, 'thud', { gain: 0.45 });

  // 4 ── researchers: lamp-lit desk, blank ruled pages flip, empty box file; NO PROOF slams, pages blow off the desk ─────
  const tNo = Wd('no', 7);
  S('c_desk', tRes, { cam: [540, 900], zoom: 0.04, note: 'researchers: a desk in warm lamp light, a stack of BLANK ruled pages flipping, an empty open box file; NO PROOF slams on "no" and the pages blow off the desk' }, (lt) => {
    const tn = tNo - tRes;
    const [sx, sy] = P.shk(lt, tn, 16, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    P.bg(lt, { bands: ['#2A2230', '#33283A', '#3E3040', '#4A3842'], sun: null, horizon: 1000 });
    glow(760, 560, 700, 0.55, '255,190,110');
    // desk top (perspective)
    ctx.fillStyle = '#6B4A30'; ctx.beginPath(); ctx.moveTo(-100, 1500); ctx.lineTo(180, 900); ctx.lineTo(1000, 900); ctx.lineTo(1250, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4A3220'; ctx.fillRect(-300, 1500, W + 600, H);
    // lamp
    ctx.fillStyle = '#2C2622'; ctx.fillRect(790, 760, 14, 210); ctx.fillRect(740, 960, 110, 18);
    ctx.fillStyle = '#3E6A52'; ctx.beginPath(); ctx.moveTo(720, 790); ctx.lineTo(870, 790); ctx.lineTo(830, 700); ctx.lineTo(760, 700); ctx.closePath(); ctx.fill();
    glow(797, 810, 260, 0.9 + Math.sin(lt * 7) * 0.05);
    // empty box file (open lid, nothing inside)
    ctx.fillStyle = '#5E6E7A'; ctx.fillRect(700, 1080, 260, 200); ctx.fillStyle = '#2A2E34'; ctx.fillRect(716, 1094, 228, 60);
    ctx.fillStyle = '#74838E'; ctx.beginPath(); ctx.moveTo(700, 1080); ctx.lineTo(960, 1080); ctx.lineTo(990, 990); ctx.lineTo(730, 990); ctx.closePath(); ctx.fill();
    // page stack
    const px = 380, py = 1230;
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#E8DDC0' : '#F1E7CC'; ctx.fillRect(px - 190 + i, py - i * 7, 380, 50); }
    const page = (x, y, w, h, rot, sc = 1) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
      ctx.fillStyle = G.cream; ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = 'rgba(110,140,170,0.45)'; ctx.lineWidth = 3; ctx.beginPath();
      for (let yy = -h / 2 + 40; yy < h / 2 - 20; yy += 30) { ctx.moveTo(-w / 2 + 20, yy); ctx.lineTo(w / 2 - 20, yy); }
      ctx.stroke(); ctx.strokeStyle = 'rgba(200,90,80,0.4)'; ctx.beginPath(); ctx.moveTo(-w / 2 + 50, -h / 2); ctx.lineTo(-w / 2 + 50, h / 2); ctx.stroke();
      ctx.restore();
    };
    // top page lying open, then pages flip over (blank every time) until NO
    page(px, py - 140, 360, 220, -0.04);
    for (let i = 0; i < 4; i++) {
      const f = clamp((lt - 0.2 - i * 0.42) / 0.38); if (f <= 0 || f >= 1 || lt > tn) continue;
      page(px + lerp(0, -40, f), py - 140 - Math.sin(f * Math.PI) * 60, 360, 220, -0.04, Math.cos(f * Math.PI));
    }
    // after NO: pages blow off the desk to the right + up
    if (lt > tn) {
      for (let i = 0; i < 9; i++) {
        const k = clamp((lt - tn - i * 0.06) / 1.1); if (k <= 0) continue;
        const x = px + eo(k) * (700 + rnd(i) * 700) - 100 + i * 20, y = py - 140 - eo(k) * (120 + rnd(i * 3) * 360) + Math.sin(k * 8 + i) * 30;
        page(x, y, 300, 190, k * (2 + rnd(i * 5) * 4) * (i % 2 ? 1 : -1), Math.cos(k * 6 + i));
      }
    }
    ctx.restore();
    const k = P.pop(lt, tn, 0.3);
    if (k > 0) { P.flash((1 - clamp((lt - tn) / 0.2)) * 0.4); P.title('NO PROOF', 540, 330, 150, G.cream, { sc: lerp(1.6, 1, clamp((lt - tn) / 0.18)) * (k > 0 ? 1 : 0), rot: -0.04, shadow: G.crimson }); }
    P.grain(); P.border();
  });
  cue(tNo, 'slam', { gain: 0.7 });

  // 5 ── line 8: 1895 over the finished wall, calm teal lake, sun breaking through clouds ─────────────────────────────
  const t8 = L(8), tCanal = Wd('turned', 8) - 0.25, tEast = Wd('east', 8);
  S('c_1895', t8, { cam: [540, 900], zoom: 0.04, note: '1895: the finished grey rubble wall stands across the green gorge, a calm teal lake behind it, clouds part and the sun breaks through' }, (lt) => {
    const kSun = eio(clamp(lt / 1.8));
    P.bg(lt, { bands: [P.mix('#7E968A', '#F4C873', kSun * 0.6), P.mix('#94A99C', '#F2D69A', kSun * 0.6), P.mix('#AABBAE', '#F6E4B4', kSun * 0.5), '#C9D3C0'], sun: [540, 520 - kSun * 60, 120], sunCol: G.sun, horizon: 1000 });
    // clouds parting
    ctx.fillStyle = '#7A8C84';
    for (const [dir, y] of [[-1, 470], [1, 560], [-1, 640]]) {
      const x = 540 + dir * (160 + kSun * 520);
      ctx.beginPath(); ctx.ellipse(x, y, 380, 70, 0, 0, TAU); ctx.ellipse(x + dir * 120, y - 50, 220, 70, 0, 0, TAU); ctx.fill();
    }
    P.hills(760, '#6E9384', 1.2, 120);
    ctx.fillStyle = JUNGLE2; ctx.beginPath(); ctx.moveTo(-300, 620); ctx.lineTo(200, 820); ctx.lineTo(300, 1000); ctx.lineTo(260, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.fillStyle = JUNGLE; ctx.beginPath(); ctx.moveTo(W + 300, 600); ctx.lineTo(880, 820); ctx.lineTo(780, 1000); ctx.lineTo(820, 1500); ctx.lineTo(W + 300, 1500); ctx.closePath(); ctx.fill();
    // calm lake behind the wall
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(200, 840); ctx.lineTo(880, 840); ctx.lineTo(800, 1000); ctx.lineTo(290, 1000); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(234,242,228,0.55)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i < 6; i++) { const y = 870 + i * 22, x = 380 + rnd(i) * 260 + Math.sin(lt + i) * 20; ctx.moveTo(x, y); ctx.lineTo(x + 90, y); }
    ctx.stroke();
    glow(540, 900, 220, 0.4 * kSun, '255,236,170');
    wall(150, 930, 1000, 1420, { jag: 0, seed: 21, course: 40 });
    ctx.fillStyle = TEAL_DK; ctx.fillRect(-300, 1420, W + 600, H);
    P.sea(1430, lt, { cols: [TEAL_DK, '#174F5E'], amp: 6, gap: 80 });
    const k = P.inn(lt, 0.05, 0.6);
    P.title('1895', 540, 300 - (1 - k) * 100, 230, G.cream, { a: k, shadow: TEAL_DK });
    P.grain(); P.border();
  });
  cue(t8 + 0.05, 'swell', { gain: 0.5 });

  // 6 ── canal races toward camera through dry ochre fields; fields turn paddy green behind the front (TURNED EAST) ──────
  const tPon = Wd('theni', 8) - 0.15;
  S('c_canal', tCanal, { cam: [540, 900], zoom: 0.04, note: 'looking west at the far blue Ghats: a teal canal races TOWARD camera through dry cracked ochre fields, the fields turn paddy green on both sides as the water passes (TURNED EAST)' }, (lt) => {
    const te = tEast - tCanal, HZ = 760, VX = 540;
    const f = eio(clamp((lt - te + 0.45) / 1.0));         // water front 0 = horizon, 1 = past camera
    P.bg(lt, { bands: ['#F6E6B4', '#F4D592', '#EFC072', '#E8AE5E'], sun: [820, 380, 120], sunCol: '#FFF4D6', horizon: HZ });
    P.hills(HZ - 10, '#7E98B0', 0.7, 90); P.hills(HZ, '#6B87A0', 2.9, 50);
    ctx.fillStyle = DRY; ctx.fillRect(-300, HZ, W + 600, H);
    // perspective depth: y = HZ + (H+200-HZ) * z^2 (z 0..1)
    const Y = (z) => HZ + (H + 260 - HZ) * z * z, cw = (z) => 14 + z * z * 520;
    const zf = f * 1.05;
    // greened fields behind the front
    if (zf > 0) {
      ctx.fillStyle = PADDY; ctx.beginPath(); ctx.moveTo(VX - 30, HZ); ctx.lineTo(VX + 30, HZ);
      const yF = Y(Math.min(zf, 1.2)); const spread = (yF - HZ) * 2.2;
      ctx.lineTo(VX + 30 + spread, yF); ctx.lineTo(VX - 30 - spread, yF); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5B8C3C'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 1; i < 12; i++) { const z = i / 12; if (z > zf) break; const y = Y(z), s2 = (y - HZ) * 2.2; ctx.moveTo(VX - 30 - s2, y); ctx.lineTo(VX + 30 + s2, y); }
      ctx.stroke();
    }
    // cracks on the dry ground (in front of the green)
    ctx.strokeStyle = '#B98A45'; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i < 40; i++) {
      const z = 0.25 + rnd(i) * 0.75; if (z < zf) continue;
      const y = Y(z), x = VX + (rnd(i * 3) - 0.5) * 1600 * z;
      if (Math.abs(x - VX) < cw(z) + 30) continue;
      ctx.moveTo(x, y); ctx.lineTo(x + 30 * z, y + 14 * z); ctx.lineTo(x + 70 * z, y + 4 * z); ctx.moveTo(x + 30 * z, y + 14 * z); ctx.lineTo(x + 26 * z, y + 40 * z);
    }
    ctx.stroke();
    // canal bed (dry, earthen banks)
    ctx.fillStyle = '#A9783C'; ctx.beginPath(); ctx.moveTo(VX - 14, HZ); ctx.lineTo(VX + 14, HZ); ctx.lineTo(VX + cw(1.2) + 40, Y(1.2)); ctx.lineTo(VX - cw(1.2) - 40, Y(1.2)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8A6030'; ctx.beginPath(); ctx.moveTo(VX - 8, HZ); ctx.lineTo(VX + 8, HZ); ctx.lineTo(VX + cw(1.2), Y(1.2)); ctx.lineTo(VX - cw(1.2), Y(1.2)); ctx.closePath(); ctx.fill();
    // teal water up to the front
    if (zf > 0) {
      const z1 = Math.min(zf, 1.2), y1 = Y(z1);
      ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(VX - 8, HZ); ctx.lineTo(VX + 8, HZ); ctx.lineTo(VX + cw(z1), y1); ctx.lineTo(VX - cw(z1), y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(234,242,228,0.6)'; ctx.lineWidth = 4; ctx.beginPath();
      for (let i = 0; i < 14; i++) { const z = ((rnd(i) + lt * 0.6) % 1) * z1; const y = Y(z), w2 = cw(z) * 0.5; ctx.moveTo(VX - w2 * rnd(i * 3), y); ctx.lineTo(VX + w2 * rnd(i * 5), y); }
      ctx.stroke();
      if (zf < 1.15) { // foaming front
        ctx.fillStyle = FOAM; const w1 = cw(z1);
        for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(VX - w1 + (i / 11) * w1 * 2, y1 - Math.sin(i * 1.7 + lt * 12) * 8 * z1, (6 + rnd(i) * 10) * (0.4 + z1), 0, TAU); ctx.fill(); }
        spray(VX, y1, lt, te - 0.45 + f * 1.0 - 0.3, { n: 14, w: w1 * 1.6, s: 0.3 * z1, dur: 0.5 });
      }
    }
    P.tag('TURNED EAST', 540, 300, lt, te, { size: 80, bg: TEAL_DK });
    P.grain(); P.border();
  });
  cue(tEast - 0.2, 'whoosh', { gain: 0.55 });

  // 7 ── dawn on green Theni fields: plain clay pot boiling over on a small fire, two sugarcane stalks, farmers (PONGAL) ──
  const tPg = Wd('pongal', 8);
  S('c_pongal', tPon, { cam: [540, 1000], zoom: 0.04, note: 'dawn on paddy-green Theni fields, blue Ghats behind, low sun: a plain round clay pot on a small fire boils over with white foam, two sugarcane stalks lean beside it, small faceless farmers stand around (PONGAL)' }, (lt) => {
    const tp = tPg - tPon;
    P.bg(lt, { bands: ['#F2B48A', '#F4C690', '#F6D9A2', '#F8E6BC'], sun: [300, 760, 110], sunCol: '#FFF0C8', horizon: 820 });
    P.hills(800, '#7E98B0', 1.9, 120); P.hills(840, '#6B87A0', 4.2, 60);
    ctx.fillStyle = PADDY; ctx.fillRect(-300, 840, W + 600, H);
    ctx.strokeStyle = '#5B8C3C'; ctx.lineWidth = 4; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const y = 860 + i * i * 6 + i * 20; ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); }
    ctx.stroke();
    ctx.fillStyle = '#4E7E34'; for (let i = 0; i < 60; i++) { const x = rnd(i) * W, y = 880 + rnd(i + 30) * 500; ctx.fillRect(x, y - 16, 4, 16); ctx.fillRect(x + 8, y - 12, 4, 12); }
    // farmers standing around (behind the pot)
    const fc = ['#E8DCC2', '#7C9A5A', '#C9A266', '#E8DCC2', '#8A6A4A'];
    [[170, 1300, 0.58], [330, 1240, 0.5], [770, 1240, 0.5], [920, 1300, 0.58], [560, 1200, 0.42]].forEach(([x, y, s], i) => P.person(x, y, s, { col: fc[i], t: lt + i, flip: x > 540, pose: i === 4 ? 'raise' : 'stand' }));
    // packed earth + three hearth stones + fire
    const cx = 540, cy = 1380;
    ctx.fillStyle = '#B68B55'; ctx.beginPath(); ctx.ellipse(cx, cy, 260, 50, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const fl = 0.7 + 0.3 * Math.sin(lt * 14 + i * 2.1);
      ctx.fillStyle = i % 2 ? G.orange : G.sunHot; ctx.beginPath(); const x = cx - 90 + i * 22;
      ctx.moveTo(x - 18, cy); ctx.quadraticCurveTo(x - 6, cy - 70 * fl, x + 2, cy - 100 * fl); ctx.quadraticCurveTo(x + 10, cy - 50 * fl, x + 18, cy); ctx.fill();
    }
    ctx.fillStyle = '#5E5650'; [[-130, 0], [0, 18], [130, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(cx + dx, cy - 20 + dy, 40, 30, 0, 0, TAU); ctx.fill(); });
    // sugarcane stalks leaning beside
    for (const [x0, lean] of [[760, 0.22], [820, 0.3]]) {
      ctx.save(); ctx.translate(x0, cy + 20); ctx.rotate(-lean + Math.sin(lt * 1.3 + x0) * 0.02);
      ctx.fillStyle = '#4F7A34'; ctx.fillRect(-11, -560, 22, 560);
      ctx.fillStyle = '#3A5C26'; for (let y = -60; y > -560; y -= 70) ctx.fillRect(-13, y, 26, 7);
      ctx.fillStyle = '#6FA34A'; for (let j = 0; j < 4; j++) { ctx.save(); ctx.translate(0, -540); ctx.rotate(-1.2 + j * 0.8); ctx.beginPath(); ctx.ellipse(70, 0, 80, 12, 0.3, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
    // clay pot
    const px = cx, py = cy - 150;
    ctx.fillStyle = POT; ctx.beginPath(); ctx.ellipse(px, py, 150, 130, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.mix(POT, '#000000', 0.25); ctx.beginPath(); ctx.ellipse(px + 40, py + 10, 100, 115, 0, -1.1, 1.6); ctx.fill();
    ctx.fillStyle = POT; ctx.fillRect(px - 80, py - 160, 160, 50); ctx.fillStyle = P.mix(POT, '#000000', 0.35); ctx.beginPath(); ctx.ellipse(px, py - 160, 96, 22, 0, 0, TAU); ctx.fill();
    // foam: bubbling at the mouth, then boils over at 'pongal'
    const kb = clamp((lt - tp + 0.15) / 0.8);
    ctx.fillStyle = FOAM;
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(px - 80 + i * 18, py - 168 - Math.abs(Math.sin(lt * 6 + i)) * 10 - kb * 30, 16 + kb * 10, 0, TAU); ctx.fill(); }
    if (kb > 0) for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(px + s * 70, py - 170); ctx.quadraticCurveTo(px + s * (110 + kb * 40), py - 160, px + s * (100 + kb * 40), py - 120 + kb * 120);
      ctx.lineTo(px + s * (80 + kb * 30), py - 120 + kb * 120); ctx.quadraticCurveTo(px + s * 80, py - 150, px + s * 50, py - 170); ctx.fill();
      ctx.beginPath(); ctx.arc(px + s * (92 + kb * 35), py - 116 + kb * 124, 14, 0, TAU); ctx.fill();
    }
    // steam
    ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 5; i++) { const k = (lt * 0.5 + i * 0.2) % 1; ctx.beginPath(); ctx.arc(px + Math.sin(k * 6 + i) * 30, py - 220 - k * 260, 24 + k * 30, 0, TAU); ctx.globalAlpha = 0.45 * (1 - k); ctx.fill(); }
    ctx.restore();
    P.tag('PONGAL', 540, 330, lt, tp, { size: 92, bg: POT });
    P.grain(); P.border();
  });
  cue(tPg, 'bubbles', { gain: 0.5 });

  // 8 ── line 9: continuity map 9 / 38 (no captions) ───────────────────────────────────────────────────────────────────
  const tMap = L(9) - 0.05;
  S('c_map38', tMap, { nocap: true, zoom: 0.02, note: 'continuity map, Theni paints after the first eight, 9 / 38, next stop Dindigul' }, (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 9, lt, d }));
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 2.0, 'bell', { gain: 0.55 });

  // 9 ── line 10: dusk wall, khaki figure small on top; tilt down the face to the long line of workers at its base ─────
  const t10 = L(10), tLeg = Wd('legend', 10), tWork = Wd('workers', 10), tBelow = Wd('below', 10), tAnd = Wd('and', 10);
  S('c_dusk', t10, { cam: [540, 900], zoom: 0.03, note: 'dusk: the finished wall, the khaki figure stands small on top against the sky (HERO?); on "legend" the camera tilts down the wall face to a long line of small rust/ochre workers with baskets standing at its base (WORKERS?), arrow down to captions' }, (lt) => {
    const tl = tLeg - t10, tw = tWork - t10, tb = tBelow - t10;
    const tilt = eio(clamp((lt - tl) / 1.3)) * 900;
    P.bg(lt, { bands: ['#3A3150', '#5A3E5A', '#8A4E58', '#C46A4E', '#E89A5A'], sun: [800, 760, 100], sunCol: '#FFD8A0', horizon: 1000 });
    ctx.save(); ctx.translate(0, -tilt);
    P.hills(880, '#3A4A50', 2.4, 110);
    ctx.fillStyle = '#26303A'; ctx.fillRect(-300, 940, W + 600, 2000);
    // tall finished wall face, top at 900, base at 2240
    wall(-200, 1280, 900, 2260, { jag: 0, seed: 31, course: 52, dark: 0.35 });
    P.person(540, 900, 0.36, { ...PENNY, t: lt });
    // base: ground + long line of workers
    ctx.fillStyle = '#2A2A2C'; ctx.fillRect(-300, 2240, W + 600, 800);
    for (let i = 0; i < 13; i++) {
      const x = 70 + i * 78 + (i % 2) * 6, y = 2280 + (i % 3) * 8, k = clamp((lt - tl - 0.6 - i * 0.05) / 0.3);
      ctx.globalAlpha = k; worker(x, y, 0.32 + (i % 3) * 0.02, i % 2 ? OCHRE : RUST, lt + i, { basket: i % 3 !== 1 });
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const x = 120 + i * 110 + 30, y = 2400 + (i % 2) * 10; worker(x, y, 0.38, i % 2 ? RUST : OCHRE, lt + i * 2, { basket: i % 2 === 0 }); }
    ctx.restore();
    const kH = P.inn(lt, 0.05, 0.4);
    ctx.save(); ctx.globalAlpha = 1 - clamp((lt - tl - 0.4) / 0.5) * 0.0; P.tag('HERO?', 540, 300, lt, 0.05, { size: 96, bg: KHAKI, fg: G.ink }); ctx.restore();
    P.tag('WORKERS?', 540, 760, lt, tw, { size: 92, bg: RUST, rot: 0.03 });
    P.arrow(540, 1150, 540, 1440, clamp((lt - tb) / 0.35), G.cream, 22);
    void kH;
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'pop', { gain: 0.35 }); cue(tBelow - 0.05, 'zip', { gain: 0.45 });

  // 10 ── LOOP: frame-0 look (A s1): low river angle in rain, half-built wall + scaffold; the surge slams it on 'flood' ───
  const tFlood = Wd('flood', 10);
  S('c_loop', tAnd, { cam: [540, 1000], zoom: 0.05, note: 'LOOP = frame 0 of shots_a s1: low river angle in rain in a green Ghats gorge, half-built grey rubble wall with jagged top + scaffold poles across the river; a muddy teal surge rises from the foreground and SLAMS over it on "flood" (spray burst, flash, shake, poles rock); then a new swell rises again for the rewatch loop' }, (lt, d) => {
    const tf = tFlood - tAnd;
    const kR = eio(clamp(lt / tf));                             // surge rises from the bottom to the wall base
    const after = clamp((lt - tf) / 0.9);
    const k2 = eio(clamp((lt - (d - 0.7)) / 0.7));              // next swell rising at the very end (into frame 0)
    const [sx, sy] = P.shk(lt, tf, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    const rock = lt > tf ? Math.sin((lt - tf) * 9) * 0.12 * Math.exp(-(lt - tf) * 2.2) : 0;
    hookScene(lt + 3, { tilt1: -rock, tilt2: rock * 0.8 });
    // tumbling stones off the wall top after the hit
    if (lt > tf) {
      ctx.fillStyle = STONE;
      for (let i = 0; i < 8; i++) {
        const k = clamp((lt - tf - i * 0.03) / 0.8); if (k >= 1) continue;
        const x = 250 + rnd(i) * 600 + k * (rnd(i * 3) - 0.3) * 200, y = HOOK.top + 60 + rnd(i * 5) * 60 + k * k * 400 - Math.sin(k * Math.PI) * 120;
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * 6 + i); ctx.fillRect(-26, -18, 52, 36); ctx.fillStyle = STONE_DK; ctx.fillRect(-26, 10, 52, 8); ctx.restore(); ctx.fillStyle = STONE;
      }
    }
    // surge: rises, crashes onto the wall, spills back down; then the next swell rises from the bottom
    const yS = lt <= tf ? lerp(2100, HOOK.base - 60, kR) : lerp(HOOK.base - 260, HOOK.base + 120, eo(after));
    surge(yS, lt, { amp: 30 + kR * 20 });
    if (lt > tf && after < 1) { // water sheet slamming over the top of the wall
      ctx.save(); ctx.globalAlpha = 1 - after; ctx.fillStyle = P.mix(MUD, FOAM, 0.3);
      ctx.beginPath(); ctx.moveTo(0, HOOK.base); ctx.lineTo(0, HOOK.top - 120 + after * 300);
      for (let x = 0; x <= W; x += 40) ctx.lineTo(x, HOOK.top - 160 + Math.sin(x * 0.02 + lt * 9) * 40 + after * 320);
      ctx.lineTo(W, HOOK.base); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (k2 > 0) surge(lerp(2200, 1640, k2), lt + 1, { amp: 26 });
    spray(540, HOOK.top + 40, lt, tf, { n: 50, w: 1000, s: 1, dur: 1.0 });
    P.burst(540, HOOK.top + 60, lt, tf, { col: FOAM, r: 420, n: 16 });
    rain(lt, 120, 0.5, '226,236,230', 9);
    ctx.restore();
    P.flash((1 - clamp((lt - tf) / 0.22)) * (lt >= tf ? 0.55 : 0));
    P.tag('FLOODS', 540, 300, lt, tf + 0.05, { size: 92, bg: MUD });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(tAnd + 0.05, 'rumble', { gain: 0.4 }); cue(tFlood, 'slam', { gain: 0.8 });
  void Le;
}
