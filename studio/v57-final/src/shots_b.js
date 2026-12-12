// Part B: lines 5-9 (L(5)=14.793 .. L(10)=29.182).  AAZHI 38 #25 Salem (Vijayaraghavachariar, 1882-1884).
// b1-riots     dusk from a high roof over Salem: a big near red-tile roof slope frames the bottom, smoke columns + orange
//              glow behind the far roofs, tiny far running silhouettes with torches cross the road, an overturned cart with
//              one wheel up in the street; embers drift (1882, RIOTS).
// b2-charged   dim magistrate's office side view: tall shuttered window shaft, swinging cloth punkah; scarlet magistrate
//              behind a high teak desk (right) points left at the small lawyer in the bright doorway (far left); a khaki
//              official between them; a blank charge sheet slides onto the desk and lands on 'charged' (CHARGED).
// b3-convicted cold blue courtroom from high above: empty benches, the lawyer alone inside the railed dock (left), the
//              empty council chair apart in a pool of window light (right); crimson burst + shake on 'convicted'; through
//              the far arched window a dark convict ship glides onto a grey horizon on 'shipped' (CONVICTED, SENTENCED TO
//              TRANSPORTATION).
// b4-freed     bright High Court, frontal: white columns, three faceless black-robed judges seated behind a raised teak
//              bench; the dock gate (lower left) swings open and the lawyer walks right into a blazing white doorway (ON
//              APPEAL, ACQUITTED).
// b5-thrown    the council hall from inside looking at the arched doorway: long teak table at left, a khaki official
//              (right) points at the door, the chair is yanked away from the table on 'threw' (slam), the small lawyer stands
//              outside in the bright doorway looking in; SILENT BEAT 28.25-29.10 = only dust drifting in the light shaft
//              (REMOVED FROM THE COUNCIL).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { chair, lawyer, official, salemTown } from './shots_a.js';

// ---------- episode colour code ----------
const HAZE = '#A9A6C4', SHEV = '#6F6F9A', TILE = '#B4543A', TILED = '#8A3A28', WASH = '#EFE6D2', ROAD = '#C89A5A';
const NEEM = '#3F5E3A', SKYC = '#F2E2BE', CRIM = '#C8462B', NIGHT = '#1F2233', SCAR = '#A7322B', KHAKI = '#C8B48A';
const WALL = '#E9DFC8', TEAK = '#6B4428', TEAKD = '#4A2E1B', SHUT = '#4F7A5E', PUNKAH = '#D8CBA8', GOLD = '#D9A441';
const PAPER = '#F1E8D2', TAPE = '#B23A2E';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function rrect(x, y, w, h, r, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a) { ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
// arch path (rect with a round top), x = left, y = top of the arch's spring line minus radius
function archPath(x, y, w, h) { const r = w / 2; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
function arch(x, y, w, h, col) { archPath(x, y, w, h); ctx.fillStyle = col; ctx.fill(); }
// dust motes drifting in a shaft (clipped by the caller if needed)
function motes(lt, n, seed, a, x0, x1, y0, y1, rgb = '255,240,205') {
  for (let i = 0; i < n; i++) {
    const sp = 8 + rnd(i * 3 + seed) * 14;
    const x = x0 + ((rnd(i + seed) * (x1 - x0) + lt * sp) % (x1 - x0));
    const y = y0 + ((rnd(i * 2.2 + seed) * (y1 - y0) + lt * (10 + 12 * rnd(i * 4.4))) % (y1 - y0));
    const tw = 0.5 + 0.5 * Math.sin(lt * 2 + i);
    ctx.fillStyle = `rgba(${rgb},${a * (0.3 + 0.6 * rnd(i * 5)) * (0.6 + 0.4 * tw)})`;
    ctx.beginPath(); ctx.arc(x, y, 2.5 + 3 * rnd(i * 7), 0, TAU); ctx.fill();
  }
}
// a light shaft: quad from a window edge to a floor patch, soft
function shaft(pts, rgb, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = `rgb(${rgb})`; ctx.filter = 'blur(10px)';
  poly(pts, `rgb(${rgb})`); ctx.restore();
}
// two-line ticket tag in the kit's tag style (for long labels that must fit inside 1000 px)
function tag2(l1, l2, x, y, lt, t0, o = {}) {
  const k = P.pop(lt, t0); if (k <= 0) return;
  const s1 = o.s1 || 40, s2 = o.s2 || 64;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.035); ctx.scale(k, k);
  ctx.letterSpacing = '3px';
  ctx.font = `900 ${s1}px Inter`; const w1 = ctx.measureText(l1).width;
  ctx.font = `900 ${s2}px Inter`; const w2 = ctx.measureText(l2).width;
  const w = Math.max(w1, w2) + 80, h = s1 * 1.25 + s2 * 1.2 + 34;
  ctx.fillStyle = P.G.ink; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = o.bg || P.G.crimson; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill();
  ctx.fillStyle = P.G.cream; ctx.beginPath(); ctx.arc(-w / 2, 0, 12, 0, TAU); ctx.arc(w / 2, 0, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = o.fg || P.G.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${s1}px Inter`; ctx.globalAlpha *= 0.85; ctx.fillText(l1, 0, -h / 2 + 17 + s1 * 0.62); ctx.globalAlpha /= 0.85;
  ctx.font = `900 ${s2}px Inter`; ctx.fillText(l2, 0, h / 2 - 15 - s2 * 0.6);
  ctx.letterSpacing = '0px'; ctx.restore();
}

// ---------- b1 pieces ----------
// small far running silhouette (faceless), leaning forward, legs scissoring; optional torch held up
function runner(x, y, s, lt, ph, col, torch = false, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const k = Math.sin(lt * 13 + ph), bob = Math.abs(Math.cos(lt * 13 + ph)) * 6;
  ctx.translate(0, -bob);
  stroke([[0, -92], [-26 * k, -46], [-30 * k - 10, 0]], col, 15);
  stroke([[0, -92], [26 * k, -46], [30 * k + 12, -4]], col, 15);
  poly([[-14, -96], [16, -96], [30, -170], [4, -178], [-6, -168]], col);
  disc(24, -196, 17, col);
  stroke([[18, -164], [-14 * k + 10, -128], [-20 * k + 22, -110]], col, 11);
  if (torch) {
    stroke([[16, -164], [36, -205], [44, -250]], col, 11);
    stroke([[44, -246], [48, -282]], '#3A2A20', 7);
    const f = 0.8 + 0.2 * Math.sin(lt * 19 + ph * 3);
    ctx.restore();
    // flame + glow in screen space (unscaled for glow size)
    const fx = x + 48 * s * dir, fy = y - (282 + bob) * s;
    glow(fx, fy, 70 * s * 3, '255,150,60', 0.55 * f);
    ctx.save(); ctx.translate(fx, fy); ctx.scale(s, s);
    const sw = Math.sin(lt * 9 + ph) * 6;
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.quadraticCurveTo(14 + sw, -20, sw - 10, -54 * f); ctx.quadraticCurveTo(-24, -22, -12, 4); ctx.fillStyle = '#F7A23B'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(6 + sw, -12, sw * 0.6 - 6, -30 * f); ctx.quadraticCurveTo(-14, -12, -6, 2); ctx.fillStyle = '#FFE3A0'; ctx.fill();
  }
  ctx.restore();
}
// an overturned two-wheel bullock cart, flat silhouette with one wheel up (y = ground)
function cartOver(x, y, s, lt, col, rim) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // tilted bed on its side
  ctx.save(); ctx.rotate(-0.42);
  rrect(-150, -110, 260, 70, 6, col);
  for (let i = 0; i < 5; i++) ctx.fillRect(-140 + i * 58, -150, 12, 42);
  ctx.restore();
  // the pole sticking up
  stroke([[40, -60], [230, -210]], col, 14);
  // wheel on the ground (half hidden) + wheel up in the air, slowly turning
  const spin = lt * 0.9;
  for (const [wx, wy, r] of [[-120, -30, 70], [70, -190, 74]]) {
    ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = spin * (wy < -100 ? 1 : 0) + i * TAU / 6; stroke([[wx, wy], [wx + Math.cos(a) * r, wy + Math.sin(a) * r]], col, 7); }
    disc(wx, wy, 14, col);
  }
  // warm rim light from the glow
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(70, -190, 74, -2.4, -1.2); ctx.strokeStyle = rim; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}

// ---------- b3: convict ship (drawn locally; dark silhouette, no flag) ----------
function convictShip(x, y, s, lt, col) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.4) * 2 * s); ctx.rotate(Math.sin(lt * 1.1) * 0.015); ctx.scale(s, s);
  poly([[-210, -40], [200, -52], [170, 6], [-180, 6]], col);
  poly([[150, -50], [200, -52], [215, -80], [160, -66]], col);
  for (const [mx, h] of [[-110, 230], [10, 290], [120, 220]]) {
    ctx.fillStyle = col; ctx.fillRect(mx - 4, -40 - h, 8, h);
    for (let j = 0; j < 3; j++) { const yy = -40 - h + 30 + j * (h / 3.4), ww = 70 - j * 4 + (mx === 10 ? 14 : 0); ctx.fillRect(mx - ww, yy, ww * 2, 6); }
    poly([[mx - 60, -40 - h * 0.66], [mx + 60, -40 - h * 0.66], [mx + 66, -40 - h * 0.36], [mx - 66, -40 - h * 0.36]], col);
  }
  stroke([[-110, -270], [-210, -42]], col, 3); stroke([[120, -260], [212, -70]], col, 3); stroke([[10, -330], [-110, -270]], col, 3); stroke([[10, -330], [120, -260]], col, 3);
  ctx.restore();
}

export function buildB(add, cue) {
  const b1 = L(5), b2 = L(6), b3 = L(7), b4 = L(8), b5 = L(9);

  // ================= b1: riots shook the town =================
  const tYear = Wd('year', 5) - b1 - 0.1, tRiot = Wd('riots', 5) - b1;
  cue(b1 + 0.05, 'whoosh', { gain: 0.08 });
  cue(b1 + tRiot - 0.05, 'rumble', { gain: 0.16, dur: 1.6 });
  add({ id: 'b1-riots', at: b1, cam: [560, 980], zoom: 0.035, note: 'dusk from a high roof over Salem: near red-tile roof slope frames the bottom, smoke columns + orange glow behind the far roofs, tiny far running silhouettes with torches, an overturned cart with one wheel up in the street, embers (1882, RIOTS)', draw: (lt, d) => {
    const fl = 0.75 + 0.15 * Math.sin(lt * 7.3) + 0.1 * Math.sin(lt * 17.1);
    salemTown(lt, { sky: ['#3A3552', '#5B4660', '#8A5257', '#B8664A'], y: 1060, smoke: 1, sun: null, dusk: 0.55 });
    // extra glow + smoke behind the town (riot shown only as smoke and fire glow)
    glow(320, 1000, 380, '235,110,45', 0.35 * fl); glow(820, 1030, 320, '235,110,45', 0.3 * fl);
    // dusk dim over everything
    wash('#2A2238', 0.18);
    // the street (mid-ground)
    poly([[-300, 1240], [1380, 1180], [1380, 1330], [-300, 1400]], '#6A4E3E');
    poly([[-300, 1240], [1380, 1180], [1380, 1196], [-300, 1258]], '#8A6448');
    glow(560, 1230, 420, '240,140,60', 0.25 * fl);
    // far running silhouettes + torches crossing the street
    const sil = '#231C2B';
    for (let i = 0; i < 5; i++) {
      const x = ((rnd(i * 3) * 1300 + lt * (150 + rnd(i) * 80)) % 1400) - 160;
      runner(x, 1236 - x * 0.035 + rnd(i + 4) * 20, 0.42 + rnd(i + 1) * 0.08, lt, i * 1.7, sil, i % 2 === 0, 1);
    }
    // the overturned cart in the street
    cartOver(660, 1290, 0.6, lt, '#2B2230', '#F7A23B');
    // embers rising
    for (let i = 0; i < 26; i++) {
      const u = (lt * (0.18 + rnd(i) * 0.15) + rnd(i * 9)) % 1, x = 120 + rnd(i * 5) * 860 + Math.sin(u * 6 + i) * 30, y = 1150 - u * 800;
      ctx.fillStyle = `rgba(255,${150 + Math.round(rnd(i) * 80)},70,${0.8 * (1 - u)})`; ctx.fillRect(x, y, 5, 5);
    }
    // near roof slope (we look down from a high roof): big red-tile plane with tile ribs, ridge in silhouette
    poly([[-300, 1420], [1380, 1330], [1380, 2200], [-300, 2200]], TILED);
    poly([[-300, 1440], [1380, 1350], [1380, 2200], [-300, 2200]], TILE);
    for (let i = 0; i < 16; i++) { const x = -60 + i * 80; stroke([[x, 1440 - (x + 300) * 0.054], [x - 120, 2000]], 'rgba(90,30,20,0.35)', 7); }
    stroke([[-300, 1424], [1380, 1334]], '#5A2618', 14);
    glow(540, 1380, 500, '240,140,60', 0.18 * fl);
    P.tag('1882', 250, 250, lt, tYear, { bg: SHEV, size: 66 });
    P.tag('RIOTS', 640, 390, lt, tRiot, { bg: CRIM, size: 92, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b2: charged =================
  const tCh = Wd('charged', 6) - b2;
  cue(b2 + 0.05, 'slide', { gain: 0.1 });
  cue(b2 + tCh, 'tock', { gain: 0.24 });
  add({ id: 'b2-charged', at: b2, cam: [620, 980], zoom: 0.035, note: 'dim magistrate office side view: shuttered window shaft, swinging punkah; scarlet magistrate behind a high teak desk points left at the small lawyer in the bright doorway; khaki official between; a blank charge sheet slides onto the desk and lands on charged (CHARGED)', draw: (lt, d) => {
    // room
    ctx.fillStyle = '#7F7462'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#8B806C'; ctx.fillRect(-300, 140, W + 600, 1120);
    ctx.fillStyle = '#5E4B38'; ctx.fillRect(-300, 1060, W + 600, 30); // dado rail
    ctx.fillStyle = '#6E604E'; ctx.fillRect(-300, 1090, W + 600, 170);
    // floor
    ctx.fillStyle = '#4A3828'; ctx.fillRect(-300, 1260, W + 600, H);
    for (let i = 0; i < 7; i++) stroke([[-300, 1290 + i * 40 + i * i * 6], [1380, 1290 + i * 40 + i * i * 6]], 'rgba(0,0,0,0.18)', 3);
    // doorway far left: bright outside, the lawyer small in it
    arch(60, 650, 230, 610, '#3B2E24');
    arch(80, 670, 190, 590, '#F6E8C4');
    glow(175, 1000, 360, '246,232,196', 0.35);
    poly([[80, 1260], [270, 1260], [520, 1420], [-60, 1420]], 'rgba(246,232,196,0.22)');
    lawyer(178, 1240, 0.95, lt, { pose: 'papers' });
    // tall shuttered window (middle-back) with a dusty shaft
    rrect(430, 300, 220, 560, 6, '#3B2E24');
    rrect(446, 316, 188, 528, 4, '#F3E3B8');
    for (let i = 0; i < 2; i++) { const sx = 446 + i * 94; rrect(sx, 316, 92, 528, 3, SHUT); ctx.fillStyle = '#3E6550'; for (let j = 0; j < 16; j++) ctx.fillRect(sx + 8, 332 + j * 32, 76, 6); }
    // shutters half open: a lit gap
    rrect(528, 316, 26, 528, 0, '#FBEFCB');
    shaft([[528, 330], [556, 330], [760, 1270], [600, 1270]], '255,236,190', 0.22);
    ctx.save(); ctx.beginPath(); ctx.moveTo(528, 330); ctx.lineTo(556, 330); ctx.lineTo(780, 1270); ctx.lineTo(580, 1270); ctx.closePath(); ctx.clip();
    motes(lt, 26, 3, 0.8, 500, 800, 330, 1270); ctx.restore();
    // punkah: cloth fan on ropes, swinging
    const sw = Math.sin(lt * 2.2) * 0.12;
    ctx.save(); ctx.translate(250, 110); ctx.rotate(sw);
    stroke([[-110, 0], [-110, 150]], '#3B2E24', 4); stroke([[110, 0], [110, 150]], '#3B2E24', 4);
    rrect(-170, 146, 340, 20, 4, TEAK); rrect(-162, 164, 324, 80, 3, PUNKAH);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-162, 230, 324, 14);
    ctx.restore();
    // high teak desk (right): magistrate behind it
    official(830, 1200, 1.3, lt, { kind: 'scarlet', pose: 'point', flip: true });
    poly([[560, 930], [1110, 930], [1110, 960], [560, 960]], TEAKD);
    rrect(580, 958, 540, 330, 4, TEAK);
    for (let i = 0; i < 3; i++) rrect(612 + i * 170, 992, 140, 250, 4, '#5C3A22');
    rrect(548, 918, 580, 26, 4, '#7E5332');
    // charge sheet slides from the khaki official onto the desk, lands on 'charged'
    const sp = eio(clamp((lt - (tCh - 0.5)) / 0.5));
    const px = lerp(520, 720, sp), py = lerp(880, 916, sp) - Math.sin(sp * Math.PI) * 60, rot = lerp(-0.5, -0.06, sp);
    // khaki official at the desk's near end, facing right
    official(420, 1330, 1.25, lt, { kind: 'khaki', pose: 'stand' });
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.transform(1, 0, -0.5, 0.42, 0, 0);
    rrect(-95, -120, 190, 240, 4, 'rgba(0,0,0,0.25)');
    rrect(-100, -128, 190, 240, 4, PAPER);
    ctx.fillStyle = 'rgba(120,110,95,0.35)'; for (let j = 0; j < 6; j++) ctx.fillRect(-80, -100 + j * 34, j === 5 ? 80 : 150, 9);
    ctx.restore();
    if (lt > tCh) { const k = clamp((lt - tCh) / 0.5); ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); for (let i = 0; i < 6; i++) disc(720 + (i - 2.5) * 50 * (0.6 + k), 918 - k * 30 - rnd(i) * 20, 18 + k * 18, '#E8DCC0'); ctx.restore(); }
    // dim room vignette
    P.vignette(0.6);
    P.tag('CHARGED', 640, 300, lt, tCh, { bg: SCAR, size: 92, rot: -0.04 });
    P.grain(); P.border();
  } });

  // ================= b3: convicted, sentenced to transportation =================
  const tCon = Wd('convicted', 7) - b3, tShip = Wd('shipped', 7) - b3;
  cue(b3 + tCon, 'slam', { gain: 0.3 });
  cue(b3 + tShip - 0.1, 'rumble', { gain: 0.14, dur: 1.4 });
  add({ id: 'b3-convicted', at: b3, cam: [540, 860], zoom: 0.035, note: 'cold blue courtroom from high above: empty benches, the lawyer alone in the railed dock (left), the empty chair apart in a pool of window light (right); crimson burst + shake on convicted; through the far arched window a dark convict ship glides onto a grey horizon on shipped (CONVICTED, SENTENCED TO TRANSPORTATION)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tCon, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    // far wall + tall arched window
    ctx.fillStyle = '#2E3A58'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#3C4B6E'; ctx.fillRect(-300, 80, W + 600, 520);
    arch(360, 150, 360, 430, '#1E2740');
    arch(378, 168, 324, 412, '#B7BECB');
    ctx.save(); archPath(378, 168, 324, 412); ctx.clip();
    ctx.fillStyle = '#C9CED6'; ctx.fillRect(378, 168, 324, 180);
    ctx.fillStyle = '#7C8697'; ctx.fillRect(378, 472, 324, 140);
    ctx.fillStyle = '#9AA3B1'; ctx.fillRect(378, 466, 324, 8);
    const sk = eo(clamp((lt - tShip + 0.2) / 0.9));
    if (lt > tShip - 0.2) convictShip(lerp(820, 628, sk), 478, 0.3, lt, '#1C2130');
    ctx.restore();
    stroke([[540, 168], [540, 580]], '#1E2740', 12); stroke([[378, 300], [702, 300]], '#1E2740', 10);
    // floor seen from above (cold planks converging up to the wall)
    poly([[-300, 600], [1380, 600], [1380, 2200], [-300, 2200]], '#334262');
    for (let i = -8; i <= 16; i++) { const bx = -300 + i * 120; stroke([[540 + (bx - 540) * 0.35, 600], [bx, 1920]], 'rgba(20,28,48,0.35)', 4); }
    stroke([[-300, 600], [1380, 600]], '#1E2740', 10);
    // the window's light: a shaft from the window down to a pool around the empty chair (right)
    shaft([[400, 590], [690, 590], [1060, 1330], [640, 1330]], '200,214,234', 0.2);
    oval(840, 1250, 220, 90, 'rgba(214,225,240,0.5)');
    // empty benches (rows of dark slabs, seen from above)
    for (let r = 0; r < 3; r++) {
      const y = 680 + r * 95, inset = 120 - r * 30;
      rrect(inset - 40, y, 430 - inset, 46, 6, '#1F2944'); rrect(inset - 40, y, 430 - inset, 14, 6, '#4A5A80');
      rrect(650, y, 470 - inset, 46, 6, '#1F2944'); rrect(650, y, 470 - inset, 14, 6, '#4A5A80');
    }
    // the dock (left): railed box seen from above, the lawyer alone inside
    const dx0 = 150, dx1 = 560, dyTop = 1000, dyFront = 1170;
    poly([[dx0 + 30, dyTop], [dx1 - 30, dyTop], [dx1, dyFront], [dx0, dyFront]], '#26304C');
    stroke([[dx0 + 30, dyTop], [dx1 - 30, dyTop]], TEAK, 16);
    stroke([[dx0 + 30, dyTop], [dx0, dyFront]], TEAK, 14); stroke([[dx1 - 30, dyTop], [dx1, dyFront]], TEAK, 14);
    glow(355, 1150, 260, '160,180,220', 0.25);
    lawyer(355, 1210, 0.9, lt, { pose: 'stand' });
    // front panel + rail of the dock (hides his legs)
    rrect(dx0 - 10, dyFront, dx1 - dx0 + 20, 120, 4, '#3E2A1C');
    for (let i = 0; i < 9; i++) stroke([[dx0 + 20 + i * 47, dyFront - 4], [dx0 + 20 + i * 47, dyFront - 120]], TEAKD, 9);
    stroke([[dx0 - 10, dyFront - 118], [dx1 + 10, dyFront - 118]], TEAK, 16);
    rrect(dx0 - 10, dyFront, dx1 - dx0 + 20, 16, 4, TEAK);
    // the empty council chair apart, in its pool of light
    chair(840, 1270, 0.85, lt, { empty: true });
    // convicted: crimson burst + brief crimson wash
    P.burst(355, 960, lt, tCon, { col: CRIM, r: 380, n: 16 });
    wash(CRIM, 0.3 * clamp(1 - (lt - tCon) / 0.35) * (lt >= tCon ? 1 : 0));
    // the window glows cold-white when the ship appears
    glow(540, 420, 360, '225,232,242', 0.25 * sk);
    ctx.restore();
    P.vignette(0.55);
    P.tag('CONVICTED', 540, 650, lt, tCon, { bg: CRIM, size: 88, rot: -0.04 });
    tag2('SENTENCED TO', 'TRANSPORTATION', 560, 1400, lt, tShip, { bg: '#2B2F45', s1: 42, s2: 70, rot: 0.025 });
    P.grain(); P.border();
  } });

  // ================= b4: on appeal, freed =================
  const tApp = Wd('appeal', 8) - b4, tFree = Wd('freed', 8) - b4;
  cue(b4 + tFree - 0.25, 'swell', { gain: 0.16, dur: 1.4 });
  add({ id: 'b4-freed', at: b4, cam: [540, 940], zoom: 0.035, note: 'bright High Court frontal: white columns, three faceless black-robed judges seated behind a raised teak bench; the dock gate swings open and the lawyer walks right into a blazing white doorway (ON APPEAL, ACQUITTED)', draw: (lt, d) => {
    // bright hall
    ctx.fillStyle = '#F3EEE2'; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#E6DDCB'; ctx.fillRect(-300, 80, W + 600, 70);
    // tall arched windows behind the bench, cool bright
    for (const x of [150, 470, 790]) { arch(x, 170, 140, 470, '#D8CDB6'); arch(x + 14, 184, 112, 456, '#FFFBEF'); stroke([[x + 70, 184], [x + 70, 640]], '#D8CDB6', 6); }
    // columns
    for (const x of [90, 410, 730, 1010]) { rrect(x - 36, 120, 72, 1180, 4, '#FBF8F0'); rrect(x + 8, 120, 28, 1180, 0, '#DCD3C0'); rrect(x - 50, 112, 100, 30, 4, '#E1D7C2'); }
    // floor
    poly([[-300, 1230], [1380, 1230], [1380, 2200], [-300, 2200]], '#D9CBB0');
    for (let i = -6; i <= 14; i++) { const bx = -300 + i * 110; stroke([[540 + (bx - 540) * 0.5, 1230], [bx, 1920]], 'rgba(140,110,70,0.18)', 3); }
    // judges seated behind the raised bench
    for (const [x, ph] of [[300, 0], [540, 1], [780, 2]]) official(x, 900, 1.05, lt + ph * 0.3, { kind: 'judge', pose: 'seated' });
    rrect(110, 730, 860, 34, 4, '#7E5332');
    rrect(130, 760, 820, 240, 4, TEAK);
    for (let i = 0; i < 4; i++) rrect(160 + i * 200, 790, 170, 180, 4, '#5C3A22');
    rrect(110, 996, 860, 24, 4, TEAKD);
    // white doorway at the right: blazing light
    const fk = clamp((lt - tFree + 0.3) / 0.8);
    arch(780, 820, 260, 470, '#CFC3A8');
    arch(796, 836, 228, 454, '#FFFFFF');
    glow(910, 1100, 520, '255,252,238', 0.5 + 0.4 * fk);
    poly([[796, 1290], [1024, 1290], [1300, 1600], [560, 1600]], `rgba(255,252,236,${0.35 + 0.3 * fk})`);
    // the dock (lower left) with a swinging gate on its right side
    const DX0 = 90, DX1 = 470, DTOP = 1120, DBOT = 1330;
    rrect(DX0, DTOP, DX1 - DX0, 22, 4, TEAK);
    const walk = eio(clamp((lt - tFree - 0.1) / 1.05));
    const lx = lerp(280, 820, walk), ly = lerp(1340, 1300, walk), ls = lerp(0.95, 0.82, walk);
    if (walk < 0.35) lawyer(lx, ly, ls, lt, { pose: walk > 0.01 ? 'walk' : 'stand' });
    rrect(DX0, DBOT - 130, DX1 - DX0, 130, 4, '#5C3A22');
    for (let i = 0; i < 7; i++) stroke([[DX0 + 20 + i * 52, DTOP + 20], [DX0 + 20 + i * 52, DBOT - 130]], TEAKD, 9);
    stroke([[DX0, DTOP + 10], [DX0, DBOT]], TEAK, 16);
    // gate: hinged at DX1, swings open toward camera (foreshortened)
    const ga = eo(clamp((lt - tFree + 0.25) / 0.5)), gw = 150 * Math.cos(ga * 1.35), gd = 70 * Math.sin(ga * 1.35);
    poly([[DX1, DTOP + 10], [DX1 + gw, DTOP + 10 + gd], [DX1 + gw, DBOT + gd], [DX1, DBOT]], '#7E5332');
    for (let i = 1; i < 4; i++) { const u = i / 4; stroke([[DX1 + gw * u, DTOP + 20 + gd * u], [DX1 + gw * u, DBOT - 130 + gd * u]], TEAKD, 8); }
    poly([[DX1, DBOT - 130], [DX1 + gw, DBOT - 130 + gd], [DX1 + gw, DBOT + gd], [DX1, DBOT]], '#5C3A22');
    stroke([[DX1, DTOP + 10], [DX1, DBOT]], TEAK, 16);
    stroke([[DX1 + gw, DTOP + 10 + gd], [DX1 + gw, DBOT + gd]], TEAKD, 10);
    if (walk >= 0.35) lawyer(lx, ly, ls, lt, { pose: 'walk' });
    // he walks into the light
    wash('#FFFDF4', 0.25 * clamp(1 - Math.abs(lt - tFree - 0.1) / 0.45));
    glow(lx, ly - 200, 260, '255,250,230', 0.35 * walk);
    P.tag('ON APPEAL', 330, 230, lt, tApp, { bg: '#2B2F45', size: 60 });
    P.tag('ACQUITTED', 640, 400, lt, tFree, { bg: GOLD, fg: P.G.ink, size: 80, rot: 0.03 });
    P.vignette(0.2); P.grain(); P.border();
  } });

  // ================= b5: thrown off the council (+ silent beat) =================
  const tThrew = Wd('threw', 9) - b5;
  cue(b5 + 0.05, 'slide', { gain: 0.08 });
  cue(b5 + tThrew, 'slam', { gain: 0.3 });
  // (nothing after 28.25: silent beat)
  const SH5 = [[104, 300], [236, 250], [600, 1520], [200, 1540]];
  add({ id: 'b5-thrown', at: b5, cam: [540, 960], zoom: 0.03, note: 'council hall from inside facing the bright arched doorway: long teak table left, khaki official right points at the door, the chair is yanked away from the table on threw, the small lawyer outside in the doorway looking in; silent beat 28.25-29.10 = dust drifting in the light shaft (REMOVED FROM THE COUNCIL)', draw: (lt, d) => {
    const [sx, sy] = P.shk(lt, tThrew, 14, 0.4);
    ctx.save(); ctx.translate(sx, sy);
    // hall walls
    ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#DDD1B6'; ctx.fillRect(-300, 1060, W + 600, 160);
    ctx.fillStyle = TEAKD; ctx.fillRect(-300, 1050, W + 600, 14);
    // arched doorway centre: golden outside with the town's hills
    arch(380, 470, 320, 760, '#8C6A48');
    arch(400, 490, 280, 740, SKYC);
    ctx.save(); archPath(400, 490, 280, 740); ctx.clip();
    ctx.fillStyle = '#F4D79A'; ctx.fillRect(400, 490, 280, 360);
    P.hills(980, HAZE, 3, 60); P.hills(1060, SHEV, 5, 50);
    ctx.fillStyle = ROAD; ctx.fillRect(380, 1120, 320, 120);
    ctx.restore();
    glow(540, 980, 420, '246,226,176', 0.3);
    // lawyer outside on the step, looking in
    lawyer(500, 1200, 0.85, lt, { pose: 'stand' });
    // floor + threshold light spill
    poly([[-300, 1220], [1380, 1220], [1380, 2200], [-300, 2200]], '#B79E7C');
    for (let i = 0; i < 8; i++) stroke([[-300, 1250 + i * 34 + i * i * 7], [1380, 1250 + i * 34 + i * i * 7]], 'rgba(90,60,30,0.15)', 3);
    poly([[400, 1220], [680, 1220], [820, 1500], [260, 1500]], 'rgba(250,236,200,0.45)');
    // high arched window (upper left, above the table) and its dusty shaft falling on the chair's old place
    arch(90, 180, 160, 380, '#8C6A48'); arch(104, 194, 132, 362, '#FFF4D6');
    rrect(62, 190, 30, 370, 2, SHUT); rrect(248, 190, 30, 370, 2, SHUT);
    shaft(SH5, '255,240,200', 0.26);
    // punkah still, high over the room
    rrect(420, 120, 380, 20, 4, TEAK); rrect(428, 138, 364, 64, 3, PUNKAH);
    stroke([[480, 60], [480, 122]], '#3B2E24', 4); stroke([[740, 60], [740, 122]], '#3B2E24', 4);
    // long teak table at the left, receding toward the back wall
    poly([[-300, 1340], [300, 1210], [330, 1130], [-300, 1180]], '#7E5332');
    poly([[-300, 1340], [300, 1210], [300, 1240], [-300, 1390]], TEAKD);
    stroke([[260, 1225], [262, 1420]], TEAKD, 18); stroke([[20, 1290], [26, 1560]], TEAKD, 22);
    // the chair: at the table end, yanked away on 'threw' toward the right, wobbling
    const yk = eo(clamp((lt - tThrew) / 0.4));
    const cx = lerp(250, 700, yk), cy = lerp(1500, 1440, yk), rot = (lt > tThrew ? Math.sin((lt - tThrew) * 14) * 0.18 * Math.exp(-(lt - tThrew) * 3.2) : 0) + 0.05 * yk;
    oval(cx, cy + 6, 120, 18, 'rgba(60,40,20,0.25)');
    chair(cx, cy, 1.15, lt, { rot, empty: true });
    // scrape dust
    if (lt > tThrew) { const k = clamp((lt - tThrew) / 0.9); ctx.save(); ctx.filter = 'blur(8px)'; ctx.globalAlpha = 0.4 * (1 - k); for (let i = 0; i < 8; i++) disc(lerp(300, cx, i / 7) + rnd(i) * 40, cy - 14 - k * 60 * rnd(i + 2), 22 + k * 34 + rnd(i * 3) * 14, '#E8DCC0'); ctx.restore(); }
    // khaki official at right, pointing at the door
    official(930, 1520, 1.6, lt, { kind: 'khaki', pose: 'point', flip: true });
    ctx.restore();
    // silent beat: the room dims slowly, the window shaft stays lit and dust drifts in it
    const dim = clamp((lt - 1.9) / 0.9);
    wash('#3A2A1A', 0.24 * eio(dim));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; shaft(SH5, '120,100,60', 0.12 + 0.12 * dim); ctx.restore();
    ctx.save(); ctx.beginPath(); SH5.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip();
    motes(lt, 50, 11, 1, 90, 600, 260, 1540, '255,248,225'); ctx.restore();
    P.vignette(0.35);
    tag2('REMOVED FROM', 'THE COUNCIL', 690, 300, lt, tThrew, { bg: SCAR, s1: 44, s2: 74, rot: -0.04 });
    P.grain(); P.border();
  } });
}
