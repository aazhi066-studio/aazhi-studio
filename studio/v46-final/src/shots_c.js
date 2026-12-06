// v46 part C: lines 7-13 (L(7) -> end). AAZHI 38 #14 Nagapattinam: the brick tower ('China pagoda') pulled down in 1867,
// the copper plates (Leiden) and their 2026 return.
// c_college  overcast 1867: plain cream arcaded college, a grey-coat official carries a blank paper across a dusty yard toward the far tower
// c_shadow   slow push on the tower while the long (rope-free) shadow of the arcaded building creeps over it (PULL IT DOWN)
// c_seal     a hand presses the plain red wax blob onto the blank cream order (YES)
// c_fall     the tower comes down course by course in near silence, dust rolls, nobody near; holds the empty rise through the pause
// c_leiden   cool blue-grey canal, tall narrow gabled houses, one lit window, the plates on their ring in a plain glass case (LEIDEN)
// c_home     flat map poster: the ring of plates travels on a glowing arc from the Netherlands to the Tamil coast (2026, HOME)
// c_rise     brick-dust dusk: the empty sandy rise, the copper ring of plates standing alone on it (BUILT TO LAST, THE RECEIPT)
// c_map      continuity 14 / 38, next stop Mayiladuthurai (no captions)
// c_dusk     dusk split by the shoreline: ghost dashed tower on the empty rise (KEEP?) vs a new cream arcaded building (BUILD NEW?)
// c_loop     LOOP: local copy of A s1's low angle up the whole brick tower; the top course breaks, bricks tumble toward camera
// Content rules: faceless figures, no text on papers or plates (grooves are soft blurred lines), no cross / religious symbol,
// no flags, no seal design, nobody near the falling tower, no rope.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const BRICK = '#A4472E', BRICK_DK = '#7A3322', MORTAR = '#D8B48E', SLIT = '#3A1812';
const COPPER = '#C0703A', COPPER_HI = '#E8A066', COPPER_DK = '#8A4A24';
const WAX = '#B3202F', PAPER = '#F4EAD2';
const STORM = '#16343C', DUST = '#D9733A';
const OVERCAST = ['#AEB8A6', '#BCC4B0', '#CCD0BA', '#D8D6C0'];
const LEIDEN = ['#6E8496', '#8A9CAA', '#A9B6BE'];
const DUSK = ['#1E3A40', '#3E4448', '#8A4E36', DUST, '#EDA066'];
const COAT = '#6E737C', COAT_DK = '#4E525A', CREAM_B = '#EADFC4', CREAM_SH = '#CBBE9E';

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,206,120') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.35, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
function puff(x, y, r, a, col = '216,190,150') {
  if (a <= 0.01 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = `rgb(${col})`;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x - r * 0.7, y + r * 0.25, r * 0.7, 0, TAU); ctx.arc(x + r * 0.75, y + r * 0.2, r * 0.65, 0, TAU); ctx.fill(); ctx.restore();
}

// THE TOWER (side view): three stepped tapering storeys of brick courses, plain flat top, dark window slits, no finial.
// rows built once (units at s=1, y measured upward from the ground)
const ROW_H = 20;
const STOREYS = [{ h: 380, w0: 330, w1: 286 }, { h: 300, w0: 240, w1: 212 }, { h: 240, w0: 176, w1: 156 }];
const ROWS = (() => {
  const out = []; let y = 0;
  STOREYS.forEach((st, si) => {
    const n = Math.round(st.h / ROW_H);
    for (let i = 0; i < n; i++) {
      const f = i / n, w = lerp(st.w0, st.w1, f);
      const slits = (f > 0.38 && f < 0.62) ? (si === 0 ? [-80, 0, 80] : si === 1 ? [-50, 50] : [0]) : [];
      out.push({ y, h: ROW_H, w, dark: (out.length % 5) === 2, slits, si });
      y += ROW_H;
    }
    if (si < 2) { out.push({ y, h: 16, w: st.w1 + 26, dark: true, ledge: true, slits: [], si }); y += 16; }
  });
  out.push({ y, h: 18, w: STOREYS[2].w1 + 18, dark: true, ledge: true, slits: [], si: 2 }); // plain flat cap
  return out;
})();
const TOWER_H = ROWS.reduce((a, r) => a + r.h, 0);
function towerRow(r, idx) {
  const x0 = -r.w / 2, y0 = -r.y - r.h;
  ctx.fillStyle = r.dark ? BRICK_DK : BRICK; ctx.fillRect(x0, y0, r.w, r.h);
  ctx.fillStyle = MORTAR; ctx.globalAlpha = 0.75; ctx.fillRect(x0, y0, r.w, 2.5); ctx.globalAlpha = 0.4;
  if (!r.ledge) for (let x = x0 + ((idx % 2) ? 22 : 0) + 30; x < x0 + r.w - 6; x += 44) ctx.fillRect(x, y0, 2.5, r.h);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(40,12,8,0.28)'; ctx.fillRect(r.w / 2 - r.w * 0.24, y0, r.w * 0.24, r.h);   // shaded right face
  ctx.fillStyle = SLIT; for (const sx of r.slits) ctx.fillRect(sx - 8, y0, 16, r.h + 0.5);
}
// rowsVisible: how many rows (bottom-up) still stand
function tower(x, gy, s, rowsVisible = ROWS.length) {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
  const n = Math.min(ROWS.length, Math.floor(rowsVisible));
  for (let i = 0; i < n; i++) towerRow(ROWS[i], i);
  ctx.restore();
}
// dashed ghost outline of the tower
function towerGhost(x, gy, s, a, col = '#F6ECD2') {
  ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 5 / s; ctx.setLineDash([18 / s, 14 / s]);
  ctx.beginPath(); ctx.moveTo(-ROWS[0].w / 2, 0);
  for (const r of ROWS) { ctx.lineTo(-r.w / 2, -r.y); ctx.lineTo(-r.w / 2, -r.y - r.h); }
  const last = ROWS[ROWS.length - 1]; ctx.lineTo(last.w / 2, -last.y - last.h);
  for (let i = ROWS.length - 1; i >= 0; i--) { const r = ROWS[i]; ctx.lineTo(r.w / 2, -r.y - r.h); ctx.lineTo(r.w / 2, -r.y); }
  ctx.closePath(); ctx.stroke(); ctx.restore();
}
// low sandy rise (mound) centred at x, top at y
function rise(x, y, w, col = G.sand, dk = G.sandDk) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y + 260); ctx.bezierCurveTo(x - w * 0.6, y + 30, x - w * 0.3, y, x, y); ctx.bezierCurveTo(x + w * 0.3, y, x + w * 0.6, y + 30, x + w, y + 260);
  ctx.lineTo(x + w + 600, H + 300); ctx.lineTo(x - w - 600, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dk; ctx.globalAlpha = 0.5; for (let i = 0; i < 9; i++) ctx.fillRect(x - w * 0.8 + rnd(i + 31) * w * 1.6, y + 60 + rnd(i + 7) * 200, 70, 5); ctx.globalAlpha = 1;
}
// plain cream arcaded 19th-century building (no cross, no sign). (x = centre, y = ground)
function college(x, y, s, col = CREAM_B, sh = CREAM_SH, arch = '#5E5446') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(40,40,30,0.18)'; ctx.fillRect(-470, -10, 960, 24);
  ctx.fillStyle = col; ctx.fillRect(-460, -440, 920, 440);
  ctx.fillStyle = sh; ctx.fillRect(-480, -460, 960, 26); ctx.fillRect(-480, -236, 960, 18); ctx.fillRect(-470, -20, 940, 20);
  ctx.fillStyle = col; ctx.fillRect(-500, -490, 1000, 32);                                     // plain parapet
  ctx.fillStyle = sh; for (let i = -480; i < 480; i += 60) ctx.fillRect(i, -490, 30, 10);
  ctx.fillStyle = arch;
  for (let k = 0; k < 8; k++) {
    const ax = -400 + k * 114;
    ctx.beginPath(); ctx.moveTo(ax - 36, -20); ctx.lineTo(ax - 36, -150); ctx.arc(ax, -150, 36, Math.PI, 0); ctx.lineTo(ax + 36, -20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ax - 30, -262); ctx.lineTo(ax - 30, -370); ctx.arc(ax, -370, 30, Math.PI, 0); ctx.lineTo(ax + 30, -262); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// faceless official in a grey coat; carry = blank cream paper in front
function official(x, y, s, lt, o = {}) {
  P.person(x, y, s, { col: o.col || COAT, pose: o.pose || 'march', t: lt, hat: 'cap', flip: o.flip });
  if (o.carry) {
    ctx.save(); ctx.translate(x + (o.flip ? -1 : 1) * 62 * s, y - 210 * s); ctx.rotate(-0.12 + Math.sin(lt * 8) * 0.03);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-30 * s + 4, -40 * s + 4, 60 * s, 80 * s);
    ctx.fillStyle = PAPER; ctx.fillRect(-30 * s, -40 * s, 60 * s, 80 * s); ctx.restore();
  }
}
// THE COPPER PLATES: thick rectangular plates hanging from one big plain copper ring (plain round knob, no seal design);
// grooves are soft blurred lines, never letters. (x,y) = ring centre. glint 0..1 sweeps a highlight.
function plates(x, y, s, lt, o = {}) {
  const n = o.n || 6, sway = Math.sin(lt * 1.4) * 0.03, gl = o.glint ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = n - 1; i >= 0; i--) {
    const a = (i - (n - 1) / 2) * 0.07 + sway, dx = (i - (n - 1) / 2) * 10;
    ctx.save(); ctx.translate(dx, 60); ctx.rotate(a);
    ctx.fillStyle = 'rgba(30,14,6,0.35)'; ctx.fillRect(-150 + 8, 6 + 10, 300, 170);
    ctx.fillStyle = i % 2 ? COPPER : P.mix(COPPER, COPPER_DK, 0.25); ctx.beginPath(); ctx.roundRect(-150, 6, 300, 170, 10); ctx.fill();
    ctx.fillStyle = COPPER_DK; ctx.fillRect(-150, 160, 300, 16);
    ctx.fillStyle = COPPER_HI; ctx.globalAlpha = 0.55; ctx.fillRect(-150, 6, 300, 8); ctx.globalAlpha = 1;
    ctx.fillStyle = '#2A140A'; ctx.beginPath(); ctx.arc(0, 0 + 18, 14, 0, TAU); ctx.fill();          // ring hole
    if (i === 0) {   // soft unreadable grooves (blurred lines only)
      ctx.save(); ctx.filter = 'blur(2.5px)'; ctx.strokeStyle = 'rgba(90,40,16,0.55)'; ctx.lineWidth = 5;
      for (let r = 0; r < 5; r++) { const yy = 56 + r * 22; ctx.beginPath(); ctx.moveTo(-124, yy); for (let xx = -124; xx <= 124; xx += 16) ctx.lineTo(xx, yy + Math.sin(xx * 0.09 + r * 2) * 2); ctx.stroke(); }
      ctx.restore();
      if (gl > 0) {   // glint streak
        ctx.save(); ctx.beginPath(); ctx.roundRect(-150, 6, 300, 170, 10); ctx.clip();
        const gx = lerp(-260, 260, gl); ctx.globalAlpha = 0.55 * Math.sin(gl * Math.PI); ctx.fillStyle = '#FFF2D6';
        ctx.beginPath(); ctx.moveTo(gx - 30, 6); ctx.lineTo(gx + 20, 6); ctx.lineTo(gx - 40, 176); ctx.lineTo(gx - 90, 176); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
    ctx.restore();
  }
  // the big plain ring + plain round knob
  ctx.strokeStyle = COPPER_DK; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, 78, 0, TAU); ctx.stroke();
  ctx.strokeStyle = COPPER; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 78, 0, TAU); ctx.stroke();
  ctx.strokeStyle = COPPER_HI; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 78, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  ctx.fillStyle = COPPER_DK; ctx.beginPath(); ctx.arc(0, -84, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = COPPER; ctx.beginPath(); ctx.arc(-3, -87, 28, 0, TAU); ctx.fill();
  ctx.fillStyle = COPPER_HI; ctx.beginPath(); ctx.arc(-11, -96, 9, 0, TAU); ctx.fill();
  ctx.restore();
}
function sparkle(x, y, r, a) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#FFF4DA'; ctx.translate(x, y);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU, rr = i % 2 ? r * 0.18 : r; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
}
// tall narrow Dutch gabled house (step gable). x = left, y = ground
function gableHouse(x, y, w, h, col, lit = 0, lt = 0) {
  ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h);
  const steps = 4, sw = w / (steps * 2);
  ctx.beginPath(); ctx.moveTo(x, y - h);
  for (let i = 0; i < steps; i++) { ctx.lineTo(x + i * sw, y - h - (i + 1) * 34); ctx.lineTo(x + (i + 1) * sw, y - h - (i + 1) * 34); }
  ctx.lineTo(x + w - steps * sw, y - h - steps * 34 - 30); ctx.lineTo(x + steps * sw, y - h - steps * 34 - 30);
  for (let i = steps; i > 0; i--) { ctx.lineTo(x + w - i * sw, y - h - i * 34); ctx.lineTo(x + w - (i - 1) * sw, y - h - i * 34); }
  ctx.lineTo(x + w, y - h); ctx.closePath(); ctx.fill();
  const rowsN = Math.floor(h / 120);
  for (let r = 0; r < rowsN; r++) for (let c = 0; c < 2; c++) {
    const wx = x + w * 0.2 + c * w * 0.38, wy = y - h + 40 + r * 120, isLit = lit && r === 1 && c === 1;
    ctx.fillStyle = isLit ? '#FFD27A' : 'rgba(30,40,52,0.55)'; ctx.fillRect(wx, wy, w * 0.22, 70);
    if (isLit) glow(wx + w * 0.11, wy + 35, 160, 0.6 + 0.1 * Math.sin(lt * 3));
    ctx.fillStyle = 'rgba(240,240,232,0.6)'; ctx.fillRect(wx + w * 0.105, wy, 3, 70);
  }
}
// flat map shapes (rough, simplified)
const EUROPE = [[90, 210], [170, 160], [260, 190], [330, 150], [420, 170], [520, 140], [610, 200], [600, 300], [520, 340], [470, 420], [400, 400], [330, 450], [260, 420], [210, 470], [140, 450], [110, 380], [150, 320], [100, 280]];
const AFRICA = [[150, 560], [260, 520], [380, 540], [470, 560], [520, 640], [580, 760], [560, 900], [500, 1060], [440, 1230], [380, 1320], [320, 1250], [290, 1100], [250, 960], [170, 880], [110, 760], [100, 640]];
const ARABIA = [[520, 520], [610, 480], [700, 520], [740, 600], [700, 700], [640, 760], [580, 700], [540, 620]];
const ASIA = [[620, 300], [760, 260], [920, 280], [1040, 320], [1040, 640], [960, 660], [900, 700], [840, 640], [780, 600], [720, 520], [640, 470], [600, 400]];
const INDIA = [[760, 600], [860, 620], [960, 660], [930, 760], [880, 860], [840, 1000], [810, 1090], [780, 1010], [750, 880], [720, 760], [700, 680]];
const LANKA = [[842, 1110], [866, 1120], [872, 1160], [852, 1182], [836, 1158]];
function blob(pts, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
const NL = [300, 250], TNC = [820, 1060];
const arcPt = (u) => { const c = [700, 120]; return [lerp(lerp(NL[0], c[0], u), lerp(c[0], TNC[0], u), u), lerp(lerp(NL[1], c[1], u), lerp(c[1], TNC[1], u), u)]; };

// ---------- A s1's low-angle tower look (local copy for the LOOP, per ART.md) ----------
// low angle straight up the tower, storm-teal sky to brick-dust orange, the three storeys converging upward.
const LA_TOP = 250, LA_BOT = 2000, LA_N = 46;
const laY = (u) => LA_TOP + (LA_BOT - LA_TOP) * Math.pow(u, 1.55);     // u 0 top .. 1 bottom (courses grow toward camera)
const laW = (u) => (u < 0.24 ? lerp(250, 330, u / 0.24) : u < 0.54 ? lerp(410, 540, (u - 0.24) / 0.3) : lerp(650, 1060, (u - 0.54) / 0.46));
function lowTowerSky(lt) {
  P.bg(lt, { bands: ['#0B2228', STORM, '#24444A', '#5A4A40', '#A8583A', DUST], sun: [540, 1040, 300], sunCol: '#F0A06A', horizon: 1700 });
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#0B1E24';
  for (let i = 0; i < 5; i++) { const cx = ((i * 260 + lt * 40) % 1500) - 200, cy = 160 + i * 70; ctx.beginPath(); ctx.ellipse(cx, cy, 260, 50, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  P.palm(-60, 1950, 1.5, lt, '#0E2226'); P.palm(1150, 1950, -1.4, lt + 1, '#0E2226');
}
// broken = number of top courses already detached
function lowTower(lt, broken = 0) {
  const lean = 0;
  for (let i = Math.max(0, Math.floor(broken)); i < LA_N; i++) {
    const u0 = i / LA_N, u1 = (i + 1) / LA_N, y0 = laY(u0), y1 = laY(u1), w0 = laW(u0), w1 = laW(u1);
    const stepEdge = Math.abs(u0 - 0.24) < 0.5 / LA_N || Math.abs(u0 - 0.54) < 0.5 / LA_N;
    ctx.fillStyle = (i % 5 === 2 || stepEdge) ? BRICK_DK : BRICK;
    ctx.beginPath(); ctx.moveTo(540 - w0 / 2 + lean, y0); ctx.lineTo(540 + w0 / 2 + lean, y0); ctx.lineTo(540 + w1 / 2, y1 + 1); ctx.lineTo(540 - w1 / 2, y1 + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = MORTAR; ctx.globalAlpha = 0.7; ctx.fillRect(540 - w0 / 2, y0, w0, Math.max(2, (y1 - y0) * 0.1)); ctx.globalAlpha = 0.35;
    const bw = 34 + (y1 - y0) * 2.2;
    for (let x = 540 - w0 / 2 + ((i % 2) ? bw / 2 : 0) + bw; x < 540 + w0 / 2 - 4; x += bw) ctx.fillRect(x, y0, 3, y1 - y0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(20,6,4,0.32)'; ctx.beginPath(); ctx.moveTo(540 + w0 * 0.24, y0); ctx.lineTo(540 + w0 / 2, y0); ctx.lineTo(540 + w1 / 2, y1 + 1); ctx.lineTo(540 + w1 * 0.24, y1 + 1); ctx.closePath(); ctx.fill();
    // window slits mid-storey
    const sl = (u0 > 0.09 && u0 < 0.15) ? [0] : (u0 > 0.36 && u0 < 0.44) ? [-0.22, 0.22] : (u0 > 0.72 && u0 < 0.84) ? [-0.3, 0, 0.3] : [];
    ctx.fillStyle = SLIT; for (const f of sl) { const sw = 12 + (y1 - y0) * 0.7; ctx.fillRect(540 + f * w0 - sw / 2, y0, sw, y1 - y0 + 1); }
  }
  // plain flat top edge
  if (broken < 0.5) { ctx.fillStyle = BRICK_DK; ctx.fillRect(540 - laW(0) / 2 - 14, LA_TOP - 16, laW(0) + 28, 18); }
}
// bricks peeling off the top course and tumbling toward the camera (k = seconds since the break)
function tumble(k, n = 9) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const tk = k - rnd(i + 3) * 0.25; if (tk <= 0) continue;
    const x0 = 540 + (rnd(i + 11) - 0.5) * laW(0), y0 = LA_TOP + rnd(i + 5) * 40;
    const vx = (x0 - 540) * 2.2 + (rnd(i + 17) - 0.5) * 500, vy = -260 + rnd(i + 23) * 200;
    const x = x0 + vx * tk, y = y0 + vy * tk + 0.5 * 2600 * tk * tk, sc = 1 + 3.6 * tk * tk + tk, rot = (rnd(i + 29) - 0.5) * 10 * tk;
    if (y > 2400) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(20,6,4,0.4)'; ctx.fillRect(-28 + 4, -12 + 5, 56, 24);
    ctx.fillStyle = i % 3 ? BRICK : BRICK_DK; ctx.fillRect(-28, -12, 56, 24);
    ctx.fillStyle = MORTAR; ctx.globalAlpha = 0.6; ctx.fillRect(-28, -12, 56, 4); ctx.restore();
    puff(x0 + (x - x0) * 0.3, y0 + 10 + tk * 60, 30 + tk * 140, 0.55 * (1 - clamp(tk / 1.1)), '226,170,120');
  }
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 7a ── overcast 1867: plain cream arcaded college, an official carries a blank paper across a dusty yard toward the far tower
  const t7 = L(7), t1867 = Wd('1867', 7), tPull = Wd('pull', 7) - 0.2;
  S('c_college', t7, { cam: [560, 900], zoom: 0.035, note: "overcast pale grey-green 1867: the plain cream arcaded college building (no symbol, no sign) on the left, a faceless grey-coat official carries a blank cream paper across a dusty yard toward the brick tower small in the distance by the sea (1867 tag)" }, (lt) => {
    P.bg(lt, { bands: OVERCAST, sun: [820, 420, 90], sunCol: '#E6E6D4', horizon: 1000 });
    P.sea(930, lt, { cols: ['#8EA6A0', '#7C9690'], amp: 5, gap: 40 });
    ctx.fillStyle = '#D6C8A2'; ctx.beginPath(); ctx.moveTo(-300, 1010); ctx.lineTo(W + 300, 990); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.fill();
    rise(860, 960, 230, '#CDB98E', '#B4A07A');
    tower(860, 990, 0.4);
    P.palm(990, 1000, 0.35, lt, '#5E6E5A'); P.palm(700, 1000, 0.3, lt + 1, '#5E6E5A');
    ctx.fillStyle = '#C8B48C'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i + 2) * W - 100, 1120 + rnd(i + 9) * 300, 120, 5);
    college(250, 1130, 0.78);
    // dust drifting across the yard
    for (let i = 0; i < 5; i++) puff(((i * 290 + lt * 60) % 1400) - 150, 1290 + rnd(i) * 60, 40 + rnd(i + 3) * 30, 0.25, '214,200,170');
    official(lerp(420, 640, lt / 3.2), 1340, 0.82, lt, { carry: true });
    P.tag('1867', 760, 360, lt, t1867 - t7, { size: 110, bg: '#4E525A', rot: -0.05 });
    P.grain(); P.border();
  });
  cue(t7 + 0.05, 'whoosh', { gain: 0.3 });

  // 7b ── slow push on the tower; the long shadow of the arcaded building creeps over it (PULL IT DOWN)
  S('c_shadow', tPull, { cam: [540, 760], zoom: 0.04, note: "slow push on the brick tower on its sandy rise under an overcast sky; the long rope-free shadow of the arcaded college building (parapet and arches in silhouette) creeps across the sand and up over the tower (PULL IT DOWN)" }, (lt, d) => {
    P.bg(lt, { bands: OVERCAST, sun: null, horizon: 1100 });
    P.sea(1060, lt, { cols: ['#8EA6A0', '#7C9690', '#6C8680'], amp: 6, gap: 50 });
    rise(540, 1180, 520, '#D2BE92', '#B8A27A');
    P.palm(130, 1260, 0.6, lt, '#4E5E4A'); P.palm(980, 1250, -0.55, lt + 1, '#4E5E4A');
    tower(540, 1220, 1.0);
    // creeping shadow: band from the left with an arcaded top edge
    const edge = lerp(-200, 1150, eio(clamp(lt / (d + 0.4))));
    ctx.save(); ctx.fillStyle = 'rgba(30,38,44,0.42)'; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 140);
    for (let x = -300; x + 120 < edge; x += 120) { ctx.lineTo(x, 150); ctx.lineTo(x + 60, 150); ctx.lineTo(x + 60, 170); ctx.lineTo(x + 120, 170); ctx.lineTo(x + 120, 150); }
    ctx.lineTo(edge, 150); ctx.lineTo(edge + 160, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(30,38,44,0.18)';
    for (let x = -240; x < edge - 60; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1500); ctx.lineTo(x, 1000); ctx.arc(x + 50, 1000, 50, Math.PI, 0); ctx.lineTo(x + 100, 1500); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    P.tag('PULL IT DOWN', 540, 1380, lt, 0.2, { size: 96, bg: '#4E525A', rot: -0.03 });
    P.grain(); P.border();
  });

  // 8a ── a hand presses the plain red wax blob onto the blank order (YES)
  const t8 = L(8), tYes = Wd('yes', 8), tFall = tYes + 0.25;
  S('c_seal', t8, { cam: [560, 860], zoom: 0.04, note: "a shaft of grey light on a dark wooden desk: a blank cream order paper (no writing), a grey-coat sleeve and hand press down on the plain red wax blob, it squashes flat (YES tag on 'yes')" }, (lt) => {
    const y0 = tYes - t8 - 0.06, press = lt < y0 ? eio(clamp(lt / y0)) : 1, sq = clamp((lt - y0) / 0.12);
    P.bg(lt, { bands: ['#2A1E16', '#34261C', '#3E2E22'], sun: null });
    ctx.fillStyle = '#4A3424'; for (let i = 0; i < 12; i++) ctx.fillRect(-300, 220 + i * 120, W + 600, 4);
    ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#D8DCD0'; ctx.beginPath(); ctx.moveTo(300, -100); ctx.lineTo(760, -100); ctx.lineTo(1000, 1500); ctx.lineTo(200, 1500); ctx.closePath(); ctx.fill(); ctx.restore();
    // blank paper
    ctx.save(); ctx.translate(540, 860); ctx.rotate(-0.05);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-300 + 14, -400 + 18, 600, 800);
    ctx.fillStyle = PAPER; ctx.fillRect(-300, -400, 600, 800); ctx.fillStyle = '#E2D4B4'; ctx.fillRect(-300, 380, 600, 20);
    // plain red wax blob (no seal design)
    const bx = 140, by = 260, r = 62 + sq * 18, ry = 1 - sq * 0.25;
    ctx.fillStyle = '#7A1620'; ctx.beginPath(); ctx.ellipse(bx + 4, by + 6, r * 1.06, r * ry * 1.02, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = WAX; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, rr = r * (1 + 0.08 * Math.sin(i * 2.7)); ctx.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr * ry); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#D84A50'; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(bx - 18, by - 16, r * 0.3, r * 0.18 * ry, -0.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.restore();
    // grey sleeve + hand pressing from the upper right
    const hx = lerp(860, 676, press), hy = lerp(380, 1080, press) - (lt > y0 ? Math.sin(clamp((lt - y0) / 0.4) * Math.PI) * -8 : 0);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.55);
    ctx.fillStyle = COAT_DK; ctx.fillRect(-70, -900, 140, 760); ctx.fillStyle = COAT; ctx.fillRect(-70, -900, 100, 760);
    ctx.fillStyle = '#E8E2D0'; ctx.fillRect(-74, -160, 148, 34);
    ctx.fillStyle = '#B9805C'; ctx.beginPath(); ctx.roundRect(-62, -128, 124, 120, 34); ctx.fill();
    ctx.fillStyle = '#A06A4A'; ctx.beginPath(); ctx.roundRect(-36, -30, 72, 46, 20); ctx.fill();
    ctx.restore();
    P.burst(676, 1110, lt, y0 + 0.02, { col: WAX, r: 220, n: 12 });
    P.tag('YES', 300, 420, lt, tYes - t8, { size: 150, bg: WAX, rot: -0.06 });
    P.grain(); P.border();
  });
  cue(tYes - 0.04, 'thud', { gain: 0.65 });

  // 8b ── the tower comes down course by course in near silence; dust rolls; nobody near. Holds the empty rise until L(9)
  S('c_fall', tFall, { cam: [540, 900], zoom: 0.03, note: "near silence, overcast: the brick tower on its sandy rise by the grey-green sea comes down course by course from the top, bricks dropping beside it, dust rolling out over the empty sand (no people anywhere), then the empty sandy rise with drifting dust holds through the pause" }, (lt) => {
    const gy = 1240, s = 1.0, NT = ROWS.length, dt = 0.016, t0 = 0.05;
    const vis = NT - clamp((lt - t0) / dt, 0, NT);
    P.bg(lt, { bands: OVERCAST, sun: null, horizon: 1100 });
    P.sea(1060, lt, { cols: ['#8EA6A0', '#7C9690', '#6C8680'], amp: 6, gap: 50 });
    rise(540, 1200, 520, '#D2BE92', '#B8A27A');
    P.palm(130, 1280, 0.6, lt, '#4E5E4A'); P.palm(980, 1270, -0.55, lt + 1, '#4E5E4A');
    tower(540, gy, s, vis);
    // detached courses fall as bricks
    for (let j = NT - 1; j >= 0; j--) {
      const td = t0 + (NT - 1 - j) * dt, k = lt - td; if (k <= 0) continue;
      const r = ROWS[j], hgt = (r.y + r.h / 2) * s, drop = 0.5 * 3600 * k * k;
      if (drop > hgt) { // landed: dust puff
        const tl = Math.sqrt((2 * hgt) / 3600), kk = k - tl;
        if (j % 3 === 0) puff(540 + (rnd(j) - 0.5) * 420, gy - 10, 40 + kk * 160, 0.6 * (1 - clamp(kk / 1.4)), '214,196,164');
        continue;
      }
      for (let b = 0; b < 4; b++) {
        const bx = 540 + (b - 1.5) * (r.w * s / 4) + (b - 1.5) * k * 90, by = gy - hgt + drop;
        ctx.save(); ctx.translate(bx, by); ctx.rotate((rnd(j * 4 + b) - 0.5) * k * 6); ctx.fillStyle = (j + b) % 3 ? BRICK : BRICK_DK; ctx.fillRect(-26 * s, -9 * s, 52 * s, 18 * s); ctx.restore();
      }
    }
    // rolling dust clouds that linger
    const dk = clamp((lt - 0.25) / 0.6);
    for (let i = 0; i < 9; i++) {
      const sx = (rnd(i + 41) - 0.5), x = 540 + sx * 300 + sx * lt * 260, y = gy - 30 - rnd(i + 43) * 160 * dk - lt * 20;
      puff(x, y, (70 + rnd(i + 45) * 80) * (0.4 + dk), 0.55 * dk * (1 - clamp((lt - 1.0) / 1.4)), '210,196,170');
    }
    P.tag('YES', 300, 420, lt, -1, { size: 150, bg: WAX, rot: -0.06 });
    P.grain(); P.border();
  });
  cue(tFall + 0.05, 'rumble', { gain: 0.3, dur: 1.4 });

  // 9 ── cool blue-grey Leiden: tall narrow gabled houses along a canal, one lit window; the plates in a plain glass case
  const t9 = L(9), tDutch = Wd('dutch', 9);
  S('c_leiden', t9, { cam: [540, 980], zoom: 0.04, note: "cool blue-grey Leiden: a row of tall narrow step-gabled houses along a grey-blue canal, one lit window, reflections; in front, the copper plates on their big plain ring inside a plain glass case on a dark plinth, glinting (LEIDEN tag on 'dutch')" }, (lt) => {
    P.bg(lt, { bands: LEIDEN, sun: [200, 360, 70], sunCol: '#DDE2E0', horizon: 900 });
    const hs = [['#5E6A78', 150, 560], ['#7A5A50', 130, 620], ['#4E5A68', 160, 520], ['#6A6058', 140, 660], ['#56606E', 150, 580], ['#7A6A5E', 130, 540], ['#5A5450', 150, 600]];
    let x = -40; hs.forEach(([c, w, h], i) => { gableHouse(x, 900, w, h, c, i === 3, lt); x += w + 4; });
    ctx.fillStyle = '#4E5E6A'; ctx.fillRect(-300, 900, W + 600, 40);
    ctx.fillStyle = '#6E8494'; ctx.fillRect(-300, 940, W + 600, 300);
    ctx.save(); ctx.globalAlpha = 0.28; ctx.translate(0, 1880); ctx.scale(1, -1); x = -40; hs.forEach(([c, w, h], i) => { gableHouse(x, 940, w, h * 0.5, c, 0, lt); x += w + 4; }); ctx.restore();
    ctx.fillStyle = 'rgba(230,236,236,0.45)'; for (let i = 0; i < 8; i++) { const xx = ((rnd(i) * 1300 + lt * 26) % 1300) - 100; ctx.fillRect(xx, 960 + rnd(i + 3) * 260, 80, 4); }
    glow(706, 1060, 140, 0.4 + 0.1 * Math.sin(lt * 3));
    ctx.fillStyle = '#3A4650'; ctx.fillRect(-300, 1240, W + 600, H);
    // plinth + plain glass case
    ctx.fillStyle = '#2A2E34'; ctx.fillRect(330, 1330, 420, 140); ctx.fillStyle = '#3E444C'; ctx.fillRect(310, 1310, 460, 30);
    plates(540, 1000, 0.95, lt, { glint: clamp(((lt - 0.4) % 1.8) / 0.8) });
    ctx.fillStyle = 'rgba(210,228,236,0.16)'; ctx.fillRect(320, 820, 440, 490);
    ctx.strokeStyle = 'rgba(230,240,244,0.7)'; ctx.lineWidth = 6; ctx.strokeRect(320, 820, 440, 490);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(360, 820); ctx.lineTo(420, 820); ctx.lineTo(340, 1100); ctx.lineTo(320, 1100); ctx.lineTo(320, 960); ctx.closePath(); ctx.fill();
    sparkle(470, 1040, 46, 0.5 + 0.5 * Math.sin(lt * 4));
    P.tag('LEIDEN', 540, 300, lt, tDutch - t9, { size: 110, bg: '#3E5A6E', rot: -0.04 });
    P.grain(); P.border();
  });
  cue(t9 + 0.1, 'whoosh', { gain: 0.25 });
  cue(tDutch, 'sparkle', { gain: 0.3 });

  // 10 ── flat map: the ring of plates travels on a glowing arc from the Netherlands to the Tamil coast and lands in saffron light
  const t10 = L(10), tTw = Wd('twenty', 10), tHome = Wd('home', 10);
  S('c_home', t10, { cam: [600, 760], zoom: 0.035, note: "flat gouache map poster (sand land shapes on a cool teal sea): a glowing dashed arc path draws from the Netherlands to the Tamil coast and the ring of copper plates rides along it (2026 tag), landing in a warm saffron burst of light (HOME tag); no people, no flags" }, (lt) => {
    const land = tHome - t10, u = eio(clamp((lt - 0.3) / (land - 0.3))), warm = clamp((lt - land + 0.1) / 0.6);
    P.bg(lt, { bands: [P.mix('#2E5F6E', '#C8763A', warm * 0.6), P.mix('#346A78', '#D98A42', warm * 0.6)], sun: null });
    const lc = P.mix('#D8C49A', '#F0C878', warm * 0.5);
    blob(EUROPE, lc); blob(AFRICA, lc); blob(ARABIA, lc); blob(ASIA, P.mix(lc, '#B8A47A', 0.3)); blob(INDIA, P.mix('#E6B46A', '#F2B04A', warm)); blob(LANKA, lc);
    // arc trail
    ctx.save(); ctx.strokeStyle = '#FFE2A0'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([26, 18]);
    ctx.shadowColor = 'rgba(255,210,120,0.9)'; ctx.shadowBlur = 24;
    ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [px, py] = arcPt((i / 60) * u); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#F6ECD2'; ctx.beginPath(); ctx.arc(NL[0], NL[1], 14, 0, TAU); ctx.fill();
    // landing light
    glow(TNC[0], TNC[1], 520 * eo(warm), warm, '255,190,90');
    P.burst(TNC[0], TNC[1], lt, land, { col: '#FFC85A', r: 300, n: 14 });
    const [rx, ry] = arcPt(u);
    glow(rx, ry, 160, 0.6);
    plates(rx, ry - 30 + Math.sin(lt * 3) * 6, 0.32, lt, { n: 4, glint: clamp(((lt) % 1.2) / 0.6) });
    sparkle(rx + 30, ry - 70, 36, 0.4 + 0.6 * Math.abs(Math.sin(lt * 5)));
    P.tag('2026', 300, 760, lt, tTw - t10, { size: 120, bg: '#2E5F6E', rot: -0.05 });
    P.tag('HOME', 640, 1330, lt, land, { size: 120, bg: '#C8602A', rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tHome, 'sparkle', { gain: 0.5 });

  // 11 ── brick-dust dusk: the empty sandy rise, the copper ring of plates standing alone where the tower stood (BUILT TO LAST, THE RECEIPT)
  const t11 = L(11), tLast = Wd('last', 11), tRec = Wd('receipt', 11);
  S('c_rise', t11, { cam: [540, 980], zoom: 0.04, note: "brick-dust dusk by the sea: the empty sandy rise where the tower stood (a few loose bricks half buried), the copper ring of plates standing alone on top, glinting (BUILT TO LAST, then THE RECEIPT)" }, (lt) => {
    P.bg(lt, { bands: DUSK, sun: [540, 980, 150], sunCol: '#F6C890', horizon: 1060 });
    P.sea(1000, lt, { cols: ['#3E4C50', '#2E3E44', '#22323A'], amp: 7, gap: 46 });
    rise(540, 1150, 560, '#C8946A', '#A87650');
    P.palm(90, 1250, 0.7, lt, '#2A1E1E'); P.palm(1000, 1230, -0.62, lt + 1, '#2A1E1E');
    ctx.fillStyle = BRICK_DK; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(300 + rnd(i + 61) * 480, 1210 + rnd(i + 63) * 120); ctx.rotate((rnd(i + 65) - 0.5) * 0.8); ctx.fillRect(-26, -9, 52, 18); ctx.restore(); }
    ctx.fillStyle = 'rgba(40,20,16,0.35)'; ctx.beginPath(); ctx.ellipse(560, 1170, 190, 20, 0, 0, TAU); ctx.fill();
    glow(540, 980, 360, 0.5 + 0.15 * Math.sin(lt * 2), '255,180,110');
    plates(540, 880, 0.9, lt, { glint: clamp(((lt - 0.3) % 1.6) / 0.7) });
    sparkle(460, 790, 50, Math.abs(Math.sin(lt * 2.4)));
    P.tag('BUILT TO LAST', 540, 330, lt, tLast - t11, { size: 92, bg: BRICK_DK, rot: -0.04 });
    P.tag('THE RECEIPT', 560, 1380, lt, tRec - t11, { size: 96, bg: COPPER_DK, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(tRec, 'bell', { gain: 0.4 });

  // 12 ── continuity map 14 / 38, next stop Mayiladuthurai (no captions)
  const tMap = Le(11) + 0.25;
  S('c_map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Nagapattinam paints in, 14 / 38, next stop Mayiladuthurai (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 14, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.45 });

  // 13a ── dusk split by the shoreline: empty rise with ghost dashed tower (KEEP?) | new plain cream arcaded building (BUILD NEW?)
  const t13 = L(13), tLoop = Wd('tell', 13) - 0.6;
  S('c_dusk', t13, { cam: [540, 920], zoom: 0.04, note: "brick-dust dusk split by a winding shoreline inlet: left, the empty sandy rise with a faint ghost dashed outline of the tower (KEEP?); right, a new plain cream arcaded building (BUILD NEW?)" }, (lt) => {
    const o = (w) => Wd(w, 13) - t13;
    P.bg(lt, { bands: DUSK, sun: [540, 900, 110], sunCol: '#F6C890', horizon: 980 });
    P.sea(930, lt, { cols: ['#3E4C50', '#2E3E44'], amp: 6, gap: 40 });
    ctx.fillStyle = '#B88660'; ctx.fillRect(-300, 1000, W + 600, H);
    rise(260, 1090, 330, '#C8946A', '#A87650');
    // inlet of water from the horizon down the middle
    ctx.fillStyle = '#2E3E44'; ctx.beginPath(); ctx.moveTo(500, 990); ctx.bezierCurveTo(470, 1150, 600, 1300, 520, H + 300); ctx.lineTo(700, H + 300); ctx.bezierCurveTo(760, 1300, 600, 1150, 560, 990); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(246,236,210,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(500, 990); ctx.bezierCurveTo(470, 1150, 600, 1300, 520, 1700); ctx.stroke();
    towerGhost(260, 1100, 0.72, 0.55 + 0.25 * Math.sin(lt * 2.5));
    college(880, 1150, 0.5, '#EFE4CA', '#D2C4A2', '#7A5A44');
    P.palm(-40, 1300, 0.6, lt, '#2A1E1E'); P.palm(1110, 1320, -0.6, lt + 1, '#2A1E1E');
    P.tag('KEEP?', 270, 420, lt, o('keep'), { size: 104, bg: BRICK_DK, rot: -0.05 });
    P.tag('BUILD NEW?', 780, 600, lt, o('build'), { size: 92, bg: '#8A7A5A', rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t13 + 0.05, 'swell', { gain: 0.3 });

  // 13b ── LOOP: the SAME low angle up the whole brick tower as A s1; at the end the top course breaks, bricks tumble toward camera
  S('c_loop', tLoop, { cam: [540, 700], zoom: 0.05, note: "LOOP (local copy of A s1's look): low angle straight up the whole three-storey brick tower against a storm-teal to brick-dust orange sky, palms bending; near the end the top course breaks and 9 bricks tumble toward camera with dust puffs, brick-dust flash + shake -> frame 0" }, (lt, d) => {
    const br = d - 0.75, k = lt - br;
    const [sx, sy] = P.shk(k, 0, 26, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    lowTowerSky(lt);
    lowTower(lt, k > 0 ? 1 + clamp(k / 0.2) : 0);
    tumble(k, 9);
    ctx.restore();
    P.flash(k > 0 ? 0.5 * (1 - clamp(k / 0.3)) : 0, DUST);
    P.vignette(0.45); P.grain(); P.border();
  });
  const tBreak = T.dur - 0.75;
  cue(tBreak, 'slam', { gain: 0.7 });
  cue(tBreak + 0.02, 'rumble', { gain: 0.5, dur: 1.0 });
}
