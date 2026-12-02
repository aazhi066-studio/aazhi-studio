// v37 part C: lines 6-9 (L(6) -> end). Hidden cost: small hands at the match bench -> blank report sheets with one red match,
// a child's shadow falls across them -> 1996 dusk, a plain domed court rises -> balance scale swings, RS 20,000 PER CHILD ->
// one small cream hand placed on the lighter pan, the scale tips (match flame lights it) -> continuity map 5 / 38 ->
// WHO PAYS? over an empty child-size stool + one blank matchbox, arrow to captions -> the row of hands counted 1..8 ->
// push in: a small hand strikes the single match and it flares toward camera (loops to frame 0).
// Content rules: small faceless silhouettes / flat hand shapes only, never hurt; sheets carry ruled lines only; court has no emblem.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- palette (this part) ----------
const SKIN = ['#E6C9A0', '#A9744B', '#D3A672', '#8C5E3C']; // flat hand tones, cream to brown
const WOOD = '#6E4128', WOOD_LT = '#8A5636', WOOD_DK = '#4A2A1A';
const SPLINT = '#F1E3C2', HEAD = '#C2302A';
const BOX = '#D9B47A', BOX_DK = '#B48C55', LABEL = '#F4E8CC', STRIKE = '#5A3A2A';
const HOT = ['#FBF2DC', '#F7E4B8', '#F1CF8E'];
const DUSK = ['#1E2442', '#3B3558', '#7A4A5E', '#C9735A', '#EFA866'];
const NAVY = G.navy, NAVY_DK = '#18264A';
const CHILD = '#2A2230';
const RULE = 'rgba(70,96,130,0.38)';

// ---------- small local shapes ----------
function glow(x, y, r, a = 0.6, rgb = '255,190,90') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// teardrop gouache flame, base at (x, y)
function flame(x, y, s, lt, seed = 0) {
  if (s <= 0) return;
  const f = 0.86 + 0.09 * Math.sin(lt * 17 + seed) + 0.06 * Math.sin(lt * 29 + seed * 3), sw = Math.sin(lt * 7 + seed) * 0.1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw); ctx.scale(s, s * f);
  const tear = (r, h, c) => {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(r * 1.05, -h * 0.35, r, 0);
    ctx.arc(0, 0, r, 0, Math.PI); ctx.quadraticCurveTo(-r * 1.05, -h * 0.35, 0, -h); ctx.closePath(); ctx.fill();
  };
  tear(26, 92, G.orange); tear(17, 62, G.sunHot); tear(9, 30, G.cream);
  ctx.restore();
}
// one match: base at (x, y), pointing along rot (0 = up). lit 0..1 = flame size
function match(x, y, len, rot, lit = 0, lt = 0, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-2, -len + 6, 12, len);
  ctx.fillStyle = SPLINT; ctx.fillRect(-6, -len, 12, len);
  ctx.fillStyle = HEAD; ctx.beginPath(); ctx.ellipse(0, -len, 11, 17, 0, 0, TAU); ctx.fill();
  if (lit > 0) { ctx.translate(0, -len); ctx.scale(1 / s, 1 / s); ctx.rotate(-rot); glow(0, -30 * lit, 160 * lit, 0.45 * lit); flame(0, 6, lit * s, lt, x * 0.01); }
  ctx.restore();
}
// flat small hand silhouette: wrist at (x, y), fingers toward rot (0 = up). curl 0..1 closes the fingers
function hand(x, y, s, rot, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  if (o.arm) { ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, o.arm); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-30, -64, 60, 70, 22); ctx.fill();
  const curl = o.curl || 0; ctx.lineWidth = 15;
  [[-21, 38], [-7, 46], [7, 44], [21, 34]].forEach(([fx, len]) => {
    const l = len * (1 - curl * 0.6); ctx.beginPath(); ctx.moveTo(fx, -56); ctx.lineTo(fx * 1.08, -56 - l); ctx.stroke();
  });
  ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-24, -22); ctx.lineTo(-50 + curl * 16, -50 + curl * 12); ctx.stroke();
  ctx.restore();
}
// open matchbox tray (seen from above, slightly tilted), blank label on the sleeve; fill 0..1 = splints inside
function tray(x, y, w, h, fill, seed = 0) {
  ctx.fillStyle = 'rgba(30,18,10,0.25)'; ctx.fillRect(x - w / 2 + 8, y - h / 2 + 10, w, h);
  ctx.fillStyle = BOX_DK; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = BOX; ctx.fillRect(x - w / 2 + 8, y - h / 2 + 8, w - 16, h - 16);
  const n = Math.floor(clamp(fill) * 9);
  for (let i = 0; i < n; i++) {
    const yy = y - h / 2 + 14 + i * ((h - 28) / 9) + rnd(i + seed) * 3;
    ctx.fillStyle = SPLINT; ctx.fillRect(x - w / 2 + 14, yy, w - 36, 5);
    ctx.fillStyle = HEAD; ctx.fillRect(x + w / 2 - 24, yy - 1, 10, 7);
  }
}
function sleeve(x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(30,18,10,0.25)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = BOX; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = LABEL; ctx.fillRect(-w / 2 + 12, -h / 2 + 10, w - 24, h - 20); // blank label, no writing
  ctx.restore();
}
// small seated child from behind: faceless head + shoulders silhouette, feet/base at (x, y)
function childBack(x, y, s, col = CHILD) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-78, 0); ctx.quadraticCurveTo(-82, -150, -46, -176); ctx.quadraticCurveTo(0, -192, 46, -176);
  ctx.quadraticCurveTo(82, -150, 78, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-16, -206, 32, 40);
  ctx.beginPath(); ctx.arc(0, -236, 50, 0, TAU); ctx.fill();
  ctx.restore();
}
// plain domed + columned building silhouette (no emblem, no flag, no writing); y = ground line
function court(x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = NAVY_DK; ctx.fillRect(-470, -210, 940, 210); // side wings
  for (let i = 0; i < 6; i++) { ctx.fillStyle = G.cream; ctx.fillRect(-450 + i * 26, -180, 12, 150); ctx.fillRect(330 + i * 26, -180, 12, 150); }
  ctx.fillStyle = NAVY; ctx.fillRect(-400, -40, 800, 40); ctx.fillRect(-360, -70, 720, 32); ctx.fillRect(-330, -104, 660, 36);
  ctx.fillStyle = NAVY_DK; ctx.fillRect(-300, -370, 600, 270);
  ctx.fillStyle = G.cream; for (let i = 0; i < 8; i++) ctx.fillRect(-286 + i * 80, -360, 36, 258);
  ctx.fillStyle = NAVY; ctx.fillRect(-330, -410, 660, 46);
  ctx.beginPath(); ctx.moveTo(-330, -410); ctx.lineTo(0, -500); ctx.lineTo(330, -410); ctx.closePath(); ctx.fill();
  ctx.fillStyle = NAVY_DK; ctx.fillRect(-140, -560, 280, 80);
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.arc(0, -560, 140, Math.PI, 0); ctx.fill();
  ctx.fillStyle = G.cream; for (let i = 0; i < 5; i++) ctx.fillRect(-110 + i * 50, -548, 14, 56);
  ctx.fillStyle = NAVY; ctx.fillRect(-8, -740, 16, 50); ctx.beginPath(); ctx.arc(0, -742, 14, 0, TAU); ctx.fill();
  ctx.restore();
}
// balance scale: pivot (x, y), beam half-length bl, angle ang (+ = right side down). pans hang vertically.
// cb(side, px, py) draws contents in each pan (py = pan rim).
function scale(x, y, s, ang, cb, col = NAVY, lit = G.cream) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.fillRect(-16, 0, 32, 560); ctx.fillRect(-150, 540, 300, 36); ctx.fillRect(-100, 510, 200, 36);
  const bl = 300, ends = [[-Math.cos(ang) * bl, -Math.sin(ang) * bl], [Math.cos(ang) * bl, Math.sin(ang) * bl]];
  ends.forEach(([ex, ey], side) => {
    const py = ey + 250;
    ctx.strokeStyle = lit; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 110, py); ctx.moveTo(ex, ey); ctx.lineTo(ex + 110, py); ctx.stroke();
    if (cb) cb(side, ex, py);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ex - 130, py); ctx.lineTo(ex + 130, py); ctx.quadraticCurveTo(ex + 110, py + 70, ex, py + 72); ctx.quadraticCurveTo(ex - 110, py + 70, ex - 130, py); ctx.fill();
    ctx.fillStyle = lit; ctx.fillRect(ex - 130, py - 4, 260, 8);
  });
  ctx.save(); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-bl - 10, -14, bl * 2 + 20, 28, 14); ctx.fill();
  ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(-bl, 0, 14, 0, TAU); ctx.arc(bl, 0, 14, 0, TAU); ctx.fill(); ctx.restore();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-34, 24); ctx.lineTo(0, -60); ctx.lineTo(34, 24); ctx.fill();
  ctx.fillStyle = lit; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill();
  ctx.restore();
}
// plain cream discs (the fund: no symbols, no writing)
function coins(x, y, n) {
  for (let i = 0; i < n; i++) {
    const cx = x + ((i % 3) - 1) * 66, cy = y - 16 - Math.floor(i / 3) * 22;
    ctx.fillStyle = '#B99A55'; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 34, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = G.gold; ctx.beginPath(); ctx.ellipse(cx, cy, 34, 12, 0, 0, TAU); ctx.fill();
  }
}
function stars(lt, a = 1, n = 40, yMax = 800) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i + 3) * W, y = 80 + rnd(i + 51) * yMax, k = a * (0.35 + 0.35 * Math.sin(lt * 2.6 + i));
    ctx.fillStyle = `rgba(246,236,210,${clamp(k)})`; ctx.fillRect(x, y, 5, 5);
  }
}
function motes(lt, x, y, w, h, a = 0.4) {
  ctx.save(); ctx.fillStyle = G.cream;
  for (let i = 0; i < 26; i++) {
    const px = x + ((rnd(i) * w + lt * (10 + rnd(i + 7) * 18)) % w), py = y + ((rnd(i + 20) * h - lt * (8 + rnd(i + 4) * 10) + h * 4) % h);
    ctx.globalAlpha = a * (0.4 + 0.6 * Math.sin(lt * 1.7 + i) ** 2); ctx.fillRect(px, py, 6, 6);
  }
  ctx.restore();
}
// long work bench with open trays and small hands at work; ph = per-hand cycle speed (0 = still), dots = count dots 0..8
function bench(lt, o = {}) {
  const n = o.n ?? 8, gap = o.gap ?? 132, x0 = 540 - ((n - 1) * gap) / 2, by = o.y ?? 960, sp = o.speed ?? 6.5;
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-300, by - 130, W + 600, 14);
  ctx.fillStyle = WOOD_LT; ctx.fillRect(-300, by - 116, W + 600, 250);
  ctx.fillStyle = WOOD; for (let i = 0; i < 4; i++) ctx.fillRect(-300, by - 100 + i * 62, W + 600, 4);
  ctx.fillStyle = WOOD_DK; ctx.fillRect(-300, by + 134, W + 600, 36);
  // splint pile at the back of the bench
  for (let i = 0; i < 70; i++) { const px = -120 + rnd(i + 9) * (W + 240), py = by - 112 + rnd(i + 31) * 18; ctx.fillStyle = SPLINT; ctx.fillRect(px, py, 90, 5); ctx.fillStyle = HEAD; ctx.fillRect(px + 86, py - 1, 9, 7); }
  const hands = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap, ph = lt * sp + i * 0.9, dip = Math.abs(Math.sin(ph));
    const fill = o.fill != null ? o.fill : ((lt * 0.9 + rnd(i) * 0.8) % 1);
    tray(x, by - 10, 112, 120, fill, i * 7);
    const hx = x + 12 + Math.sin(ph * 0.5) * 14, hy = by - 6 - dip * (o.lift ?? 56);
    hands.push([x, hx, hy, i]);
  }
  // arms from the children (seated in front of us, seen from behind)
  for (const [x, hx, hy, i] of hands) {
    const col = SKIN[i % 4], sy = by + 215;
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(x + 34, sy); ctx.lineTo(hx, hy + 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 34, sy); ctx.lineTo(x - 46, by + 80); ctx.stroke();
    hand(x - 46, by + 80, 0.72, -0.15, col, { curl: 0.5 });
    hand(hx, hy + 60, 0.82, 0.05, col, { curl: 0.55 });
    // a small bundle of splints in the working hand
    ctx.fillStyle = SPLINT; ctx.fillRect(hx - 36, hy + 8, 66, 12); ctx.fillStyle = HEAD; ctx.fillRect(hx + 28, hy + 6, 12, 16);
    if (o.dots) {
      const k = P.pop(lt, o.dots[i], 0.25);
      if (k > 0) {
        ctx.save(); ctx.translate(x, by - 230); ctx.scale(k, k);
        ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(4, 6, 34, 0, TAU); ctx.fill();
        ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
        ctx.restore();
        P.title(String(i + 1), x, by - 228, 40, G.ink, { shadow: null, track: 0, sc: k });
      }
    }
  }
  ctx.fillStyle = o.floor || '#B07A4E'; ctx.fillRect(-300, by + 170, W + 600, H);
  for (let i = 0; i < n; i++) childBack(x0 + i * gap, by + 400, 0.95, o.childCol || CHILD);
}

// ================================================================================================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });
  const t6 = L(6), tTiny = Wd('tiny', 6), tRepS = Wd('reports', 6) - 0.1, tKids = Wd('children', 6);
  const t7 = L(7), t1996 = Wd('1996', 7), tSup = Wd('supreme', 7), tOrdS = Wd('ordered', 7) - 0.1, tTwenty = Wd('twenty', 7), tChild = Wd('child', 7);
  const tHandS = tChild - 0.3, tMap = L(8) - 0.05;
  const t9 = L(9), tBelow = Wd('below', 9), tWatchS = Wd('watch', 9) - 0.1, tCount = Wd('count', 9), tStrike = Wd('hands', 9) - 0.2;

  // 1 ── SMALL HANDS at the long bench, fast repeated filling, camera slowly pulls back to reveal the row ──────────
  S('c_hands', t6, { cam: [540, 950], zoom: 0, note: 'close on small flat hands filling blank matchbox trays on a long bench, fast repeated motion; slow pull back reveals a row of small seated silhouettes from behind; TINY + FAST' }, (lt, d) => {
    const k = eio(clamp(lt / d)), sc = lerp(1.6, 1.0, k);
    P.bg(lt, { bands: HOT, sun: [800, 330, 150], sunCol: '#FFF8E6', horizon: 760 });
    ctx.save(); ctx.translate(540, 980); ctx.scale(sc, sc); ctx.translate(-540, -980);
    ctx.fillStyle = '#C98A5A'; ctx.fillRect(-300, 640, W + 600, 220); // shed wall
    ctx.fillStyle = '#A9643E'; for (let i = 0; i < 16; i++) ctx.fillRect(-300 + i * 110, 640, 8, 220);
    ctx.fillStyle = '#8E4A30'; ctx.beginPath(); ctx.moveTo(-300, 650); ctx.lineTo(W + 300, 650); ctx.lineTo(W + 300, 560); ctx.lineTo(-300, 600); ctx.fill();
    bench(lt, { y: 980, speed: 7 });
    ctx.restore();
    P.tag('TINY + FAST', 540, 250, lt, tTiny - t6, { size: 62, bg: G.crimson });
    P.grain(); P.border();
  });
  cue(t6, 'chisel', { gain: 0.28 }); cue(tTiny, 'tock', { gain: 0.4 }); cue(tTiny + 0.3, 'tock', { gain: 0.3, pan: 0.3 });

  // 2 ── REPORTS: blank ruled sheets slide in, one red match laid across, then a child's shadow falls over them ──────
  S('c_reports', tRepS, { cam: [540, 860], zoom: 0.04, note: 'dark desk, a stack of blank cream report sheets (ruled lines only) slides in, one red match is laid across; on "children" the shadow of a small child silhouette falls across the sheets' }, (lt, d) => {
    P.bg(lt, { bands: ['#2B2836', '#332F40', '#3B3548'], sun: null });
    ctx.fillStyle = '#3A2A24'; ctx.fillRect(-300, 300, W + 600, H);
    ctx.fillStyle = '#2E211C'; for (let i = 0; i < 9; i++) ctx.fillRect(-300, 340 + i * 140, W + 600, 5);
    // warm window light across the desk, drifting
    ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = G.sun; const lx = Math.sin(lt * 0.4) * 30;
    ctx.beginPath(); ctx.moveTo(80 + lx, 200); ctx.lineTo(760 + lx, 200); ctx.lineTo(1100 + lx, 1500); ctx.lineTo(380 + lx, 1500); ctx.fill(); ctx.restore();
    const sl = eob(clamp(lt / 0.6)), sx = lerp(900, 0, sl);
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.translate(540 + sx * (1 + i * 0.12) + (i - 2) * 6, 860 + (i - 2) * 5); ctx.rotate(-0.05 + i * 0.022 + (i === 4 ? Math.sin(lt * 1.3) * 0.01 : 0));
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-300 + 12, -400 + 14, 600, 800);
      ctx.fillStyle = i === 4 ? G.cream : '#E6D8B8'; ctx.fillRect(-300, -400, 600, 800);
      if (i === 4) {
        ctx.fillStyle = RULE; for (let y = -320; y < 380; y += 46) ctx.fillRect(-260, y, 520, 3);
        ctx.fillStyle = 'rgba(179,32,47,0.4)'; ctx.fillRect(-210, -390, 3, 780);
        ctx.fillStyle = '#D8C9A6'; for (let h = 0; h < 3; h++) { ctx.beginPath(); ctx.arc(-270, -250 + h * 250, 12, 0, TAU); ctx.fill(); }
      }
      ctx.restore();
    }
    // the single match drops onto the stack
    const mk = eo(clamp((lt - 0.55) / 0.4));
    if (lt > 0.55) { ctx.save(); ctx.globalAlpha = mk; match(300 + (1 - mk) * 40, 1140 - (1 - mk) * 120, 420, 0.72 + (1 - mk) * 0.3, 0, lt, 1.5); ctx.restore(); }
    // the shadow of a small child falls across the sheets (head + shoulders), drifting gently
    const tk = tKids - tRepS, sk = eo(clamp((lt - tk + 0.1) / 0.9));
    if (sk > 0) {
      ctx.save(); ctx.globalAlpha = 0.42 * sk; ctx.translate(380 + Math.sin(lt * 0.8) * 10, lerp(-300, 560, sk)); ctx.rotate(0.12); ctx.scale(1.7, 1.7);
      ctx.fillStyle = '#120C14'; ctx.beginPath(); ctx.arc(0, -150, 64, 0, TAU); ctx.fill();
      ctx.fillRect(-20, -100, 40, 40);
      ctx.beginPath(); ctx.moveTo(-110, 300); ctx.quadraticCurveTo(-116, -20, -60, -62); ctx.quadraticCurveTo(0, -80, 60, -62); ctx.quadraticCurveTo(116, -20, 110, 300); ctx.fill();
      ctx.restore();
    }
    P.tag('REPORTS', 300, 260, lt, 0.15, { size: 60, bg: NAVY });
    P.tag('CHILDREN', 740, 1360, lt, tk + 0.1, { size: 64, bg: G.crimson, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tRepS, 'slide', { gain: 0.45 }); cue(tKids, 'heartbeat', { gain: 0.35 });

  // 3 ── 1996: dusk sky, big year; a plain domed, columned court silhouette rises ────────────────────────────────
  S('c_1996', t7, { cam: [540, 900], zoom: 0.04, note: 'dusk banded sky, 1996 title, stars appear; on "supreme" a plain navy + cream domed/columned court silhouette rises (no emblem, no flag), SUPREME COURT' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [540, 1080, 230], sunCol: '#F7C98A', horizon: 1260 });
    stars(lt, clamp(lt / 2), 40, 520);
    const ty = t1996 - t7, rk = eob(clamp((lt - (tSup - t7) + 0.15) / 0.8));
    P.hills(1220, '#3A2E4A', 2, 40);
    ctx.fillStyle = '#231B30'; ctx.fillRect(-300, 1260, W + 600, H);
    court(540, 1290 + (1 - rk) * 820, 0.95);
    ctx.fillStyle = '#1A1424'; ctx.fillRect(-300, 1290, W + 600, H);
    const yk = P.pop(lt, ty - 0.05, 0.4);
    if (yk > 0) P.title('1996', 540, 330 - lt * 6, 200, G.cream, { sc: yk, shadow: G.crimsonDk, track: 10 });
    P.tag('SUPREME COURT', 540, 1380, lt, tSup - t7 + 0.4, { size: 58, bg: NAVY });
    P.grain(); P.border();
  });
  cue(t1996, 'drum', { gain: 0.5 }); cue(tSup, 'rumble', { gain: 0.4 });

  // 4 ── THE SCALE swings; RS 20,000 slams, PER CHILD under it ───────────────────────────────────────────────────
  S('c_scale', tOrdS, { cam: [540, 800], zoom: 0.04, note: 'cream poster, the court faint behind, a big navy balance scale swings (coins on one pan); RS 20,000 slams with PER CHILD under it' }, (lt, d) => {
    P.bg(lt, { bands: ['#F3E3C0', '#EBCF9C', '#E2B880'], sun: [540, 760, 330], sunCol: '#F7E8C4', horizon: 1300 });
    court(540, 1300, 1.05, 0.14);
    ctx.fillStyle = '#C9A06A'; ctx.fillRect(-300, 1300, W + 600, H);
    const sw = lt < 0.1 ? 0 : 0.32 * Math.exp(-(lt - 0.1) * 0.9) * Math.sin((lt - 0.1) * 4.2);
    const tw = tTwenty - tOrdS, [kx, ky] = P.shk(lt, tw, 16, 0.4);
    ctx.save(); ctx.translate(kx, ky);
    scale(540, 760, 0.95, sw + 0.12, (side, px, py) => { if (side === 1) coins(px, py, 6); });
    P.burst(540, 330, lt, tw, { col: G.orange, r: 440, n: 14 });
    if (lt >= tw) P.title('RS 20,000', 540, 330, 150, G.cream, { sc: 1 + 1.2 * (1 - eo(clamp((lt - tw) / 0.2))), shadow: G.crimson, rot: -0.03 });
    const pk = P.pop(lt, tw + 0.4, 0.35);
    if (pk > 0) P.title('PER CHILD', 540, 470, 78, G.crimson, { sc: pk, shadow: G.ink, rot: -0.03 });
    ctx.restore();
    P.grain(); P.border();
  });
  cue(tOrdS + 0.1, 'whoosh', { gain: 0.35 }); cue(tTwenty, 'slam', { gain: 0.65 });

  // 5 ── ONE SMALL HAND on the lighter pan: the scale tips; a lit match lights it from below ───────────────────────
  S('c_tip', tHandS, { cam: [540, 860], zoom: 0.05, note: 'dusk navy close on the scale lit by one red match flame at its foot; a small cream hand silhouette is lowered onto the light (high) pan and the scale tips its way' }, (lt, d) => {
    P.bg(lt, { bands: ['#141B33', '#1E2644', '#2A2F52'], sun: null });
    stars(lt, 0.6, 30, 400);
    ctx.fillStyle = '#16111E'; ctx.fillRect(-300, 1330, W + 600, H);
    glow(330, 1180, 620, 0.32 + 0.05 * Math.sin(lt * 11), '255,170,80');
    const land = 0.5, hk = eo(clamp(lt / land)), tip = eob(clamp((lt - land) / 0.7));
    const ang = lerp(0.2, -0.24, tip) + Math.sin(lt * 1.6) * 0.012;
    scale(560, 560, 1.05, ang, (side, px, py) => {
      if (side === 1) coins(px, py, 6);
      else hand(px - 4, lerp(py - 700, py - 6, hk), 1.15, -1.45, SKIN[0], { curl: 0.15 });
    }, NAVY, '#F2D9A8');
    match(300, 1330, 230, -0.05, 1.3, lt, 1);
    P.burst(560 - 300 * Math.cos(ang), 560 + 250 * 1.05, lt, land, { col: G.sunHot, r: 200, n: 10 });
    P.tag('PER CHILD', 540, 230, lt, 0.1, { size: 56, bg: G.crimson });
    P.grain(); P.border();
  });
  cue(tHandS + 0.5, 'bell', { gain: 0.6 });

  // 6 ── CONTINUITY MAP: Virudhunagar paints, 5 / 38, next stop Ramanathapuram ───────────────────────────────────────
  add({ id: 'c_map38', at: tMap, nocap: true, zoom: 0.02, note: 'continuity map, Virudhunagar paints after Kanyakumari, Tirunelveli, Tenkasi, Thoothukudi, 5 / 38, next stop Ramanathapuram', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 5, lt, d }) });
  cue(tMap, 'whoosh', { gain: 0.4 }); cue(tMap + 0.6, 'sparkle', { gain: 0.5 }); cue(tMap + 2.0, 'bell', { gain: 0.55 });

  // 7 ── WHO PAYS?: dusk bench, an empty child-size stool, one blank matchbox; arrow down to the captions ──────────
  S('c_who', t9, { cam: [540, 900], zoom: 0.04, note: 'dusk, a long empty work bench with an empty child-size stool and a single blank matchbox, sun sinking, motes drift; WHO PAYS? title; cream arrow down to the captions on "below"' }, (lt, d) => {
    P.bg(lt, { bands: DUSK, sun: [760, 1000 + lt * 18, 200], sunCol: '#F7C98A', horizon: 1180 });
    ctx.fillStyle = '#2C2030'; ctx.fillRect(-300, 1180, W + 600, H);
    const px = Math.sin(lt * 0.5) * 16 - lt * 8;
    ctx.save(); ctx.translate(px, 0);
    // bench
    ctx.fillStyle = WOOD_DK; ctx.fillRect(-200, 1040, 1300, 36); ctx.fillRect(-120, 1076, 26, 260); ctx.fillRect(980, 1076, 26, 260); ctx.fillRect(420, 1076, 26, 260);
    ctx.fillStyle = WOOD; ctx.fillRect(-200, 1032, 1300, 12);
    sleeve(320, 1012, 96, 52, -0.06);
    glow(320, 1000, 180, 0.18);
    // empty child-size stool
    glow(640, 1280, 240, 0.22);
    ctx.fillStyle = '#9A6A44'; ctx.fillRect(530, 1236, 210, 30); ctx.fillRect(546, 1266, 22, 120); ctx.fillRect(702, 1266, 22, 120);
    ctx.fillStyle = '#C08A5A'; ctx.fillRect(530, 1230, 210, 10);
    ctx.restore();
    motes(lt, 100, 800, 900, 500, 0.3);
    const wk = P.pop(lt, 0.1, 0.4);
    if (wk > 0) P.title('WHO PAYS?', 540, 380, 150, G.cream, { sc: wk, shadow: G.crimson, rot: -0.03 });
    const tb = tBelow - t9 - 0.1, p = clamp((lt - tb) / 0.35), bob = lt > tb + 0.35 ? Math.sin((lt - tb) * 8) * 14 : 0;
    P.arrow(880, 560, 880, 1440 + bob, p, G.cream, 22);
    P.grain(); P.border();
  });
  cue(t9, 'slide', { gain: 0.4 }); cue(tBelow - 0.1, 'zip', { gain: 0.5 });

  // 8 ── COUNT THE HANDS -> STRIKE: the row of small hands again, dots 1..8; push in, one hand strikes the match ──
  S('c_loop', tWatchS, { cam: [540, 900], zoom: 0.03, note: 'the bench of small hands again at dusk, cream number dots pop 1..8 on "count"; on "hands" push in: a small hand drags the single match across a blank box\'s strip and it flares toward camera (loops to frame 0)' }, (lt, d) => {
    const ts = tStrike - tWatchS, pk = eio(clamp((lt - ts) / 0.3));
    if (pk < 1) {
      ctx.save(); ctx.translate(540, 950); ctx.scale(lerp(1, 3.2, pk), lerp(1, 3.2, pk)); ctx.translate(-540, -950);
      P.bg(lt, { bands: DUSK, sun: [800, 560, 170], sunCol: '#F7C98A', horizon: 800 });
      ctx.fillStyle = '#6A3E3A'; ctx.fillRect(-300, 680, W + 600, 200);
      const tc = tCount - tWatchS - 0.05;
      bench(lt, { y: 980, speed: 3, lift: 30, dots: Array.from({ length: 8 }, (_, i) => tc + i * 0.045), childCol: '#1C1622' });
      ctx.restore();
    }
    if (pk > 0) {
      ctx.save(); ctx.globalAlpha = clamp((lt - ts - 0.05) / 0.12);
      const sl = lt - ts - 0.15, drag = eio(clamp(sl / 0.4)), tf = ts + 0.5, fk = clamp((lt - tf) / Math.max(0.2, d - tf));
      const [kx, ky] = P.shk(lt, tf, 22, 0.5);
      ctx.translate(kx, ky);
      P.bg(lt, { bands: ['#2A1A1E', '#3A2228', '#4A2A2C'], sun: null });
      glow(540, 900, 700, lt > tf ? 0.35 + 0.3 * fk : 0.08, '255,160,70');
      // big blank matchbox side with its brown striking strip, held by a small hand on the left
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(160 + 16, 940 + 18, 760, 300);
      ctx.fillStyle = BOX; ctx.fillRect(160, 940, 760, 300);
      ctx.fillStyle = STRIKE; ctx.fillRect(160, 940, 760, 70);
      ctx.fillStyle = LABEL; ctx.fillRect(200, 1040, 680, 170);
      hand(160, 1290, 1.4, 0.35, SKIN[1], { curl: 0.7, arm: 300 });
      // the striking hand drags the match right -> left across the strip
      const mx = lerp(1180, 840, drag), my = 975 - drag * 10;
      const lit = lt > tf ? lerp(1.2, 5.5, eo(fk)) : 0;
      match(mx + 50, my + 136, 300, -1.2, lit, lt, 1.25);
      hand(mx + 90, my + 190, 1.3, -1.0, SKIN[0], { curl: 0.75, arm: 400 });
      // sparks along the strip as the head scrapes
      if (sl > 0.15 && lt < tf + 0.2) for (let i = 0; i < 10; i++) { const a = rnd(i + Math.floor(lt * 30)) * TAU, r = 30 + rnd(i * 3 + Math.floor(lt * 30)) * 80; ctx.fillStyle = i % 2 ? G.sunHot : G.cream; ctx.fillRect(mx - 300 + Math.cos(a) * r, my - 20 + Math.sin(a) * r, 8, 8); }
      P.burst(mx - 300, my - 40, lt, tf, { col: G.orange, r: 520, n: 16 });
      P.flash(lt > tf ? 0.55 * (1 - clamp((lt - tf) / 0.3)) : 0, G.cream);
      ctx.restore();
    }
    P.grain(); P.border();
  });
  cue(tWatchS, 'whoosh', { gain: 0.3 });
  for (let i = 0; i < 8; i++) cue(tCount - 0.05 + i * 0.045, 'tock', { gain: 0.24, pan: -0.6 + i * 0.17 });
  cue(tStrike + 0.15, 'sizzle', { gain: 0.5, dur: 0.6 }); cue(tStrike + 0.5, 'pop', { gain: 0.6 });
}
