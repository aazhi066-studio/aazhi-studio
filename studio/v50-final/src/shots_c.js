// v50 part C: lines 8-13 (L(8) -> end). AAZHI 38 #18 Namakkal: Valvil Ori and Kari, two of the seven great givers.
// c1-lamps   dark stone ledge, camera pulls back along the SAME row of seven clay lamps from Ori's dead 4th lamp; at 'seven'
//            the 6th lamp (Kari's) gets a crimson edge glow (ANOTHER OF THE SEVEN); 1.0 s silence: the other flames sink,
//            only the crimson-edged flame burns and Ori's dead lamp sends up its last smoke thread (no cues)
// c2-handoff layered Kolli ridges in morning mist; Kari (crimson-edged spear silhouette) on a near rock points at the far
//            row of Chera silhouettes on the western ridge; on 'gave' the hills tint crimson-amber from him to them (POEMS SAY,
//            NOT A DATED RECORD)
// c3-fest    dusk violet-rose over Kolli: a faceless archer statue silhouette on a pedestal, strings of stage lights, terraces
//            of small lamps, a crowd of tiny faceless heads (TODAY: VALVIL ORI FESTIVAL, EVERY AUGUST)
// c4-relit   dusk hills behind the row of seven lamps: Ori's 4th lamp relights, the crimson-edged 6th dims (THE HILLS REMEMBER)
// c5-map     continuity 18 / 38, next stop Erode (no captions)
// c6-ask     night valley: Ori with long bow on the left ridge, Kari with spear on the right ridge, mist between (ORI OR KARI?)
// c7-loop    LOOP: local copy of a1's bowstring close-up (night-indigo sky, long dark bow limb, gold string, arrow nocked);
//            the string draws back and trembles, ending just before the release -> frame 0
// Content rules: faceless silhouettes, no letters on leaves/stones, no deity/flags/religious symbols, no gore. Deterministic.
import * as P from './poster.js';
import { bowScene } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const R1 = '#2E5E4E', R2 = '#3F7A5E', R3 = '#6FA27F', MIST = '#CFE0D6', FOREST = '#1F3B2F';
const ORI = '#16222A', ORI_EDGE = '#4F8A5B', KARI = '#2A1A1E', KARI_EDGE = '#B8323A';
const CHERA_SKY = '#C9673E', CLAY = '#A0522D', CLAY_DK = '#6E3519', FLAME = '#F5C66B', GOLD = '#E8B04A';
const INDIGO = '#18213A', DUSK = '#8E5A7A';
const LEDGE_Y = 1180, LAMP_X = (i) => 150 + i * 130; // seven lamps, x 150..930; Ori = index 3, Kari = index 5

function glow(x, y, r, a, rgb = '255,200,110') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- clay lamp (agal) ----------
// x, y = base on the ledge. o: flame 0..1, crimson 0..1 edge glow, smoke 0..1, bow 0..1 tiny bow shadow, seed
function lamp(x, y, lt, o = {}) {
  const s = o.s ?? 1, fl = o.flame ?? 1, cr = o.crimson ?? 0, seed = o.seed ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (fl > 0) glow(10, -60, 170, 0.45 * fl);
  if (cr > 0) glow(0, -30, 150, 0.55 * cr, '184,50,58');
  if ((o.bow ?? 0) > 0) { // a tiny bow-shaped shadow on the wall behind Ori's lamp
    ctx.save(); ctx.globalAlpha *= 0.55 * o.bow; ctx.strokeStyle = '#0A0A0E'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -190); ctx.quadraticCurveTo(-70, -120, -22, -50); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-22, -190); ctx.lineTo(-22, -50); ctx.stroke(); ctx.restore();
  }
  // bowl with a pinched spout pointing right
  ctx.fillStyle = CLAY_DK; ctx.beginPath(); ctx.ellipse(2, 3, 50, 9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = CLAY; ctx.beginPath();
  ctx.moveTo(-46, -26); ctx.quadraticCurveTo(-44, 0, -6, 2); ctx.quadraticCurveTo(28, 2, 40, -16); ctx.lineTo(60, -30);
  ctx.quadraticCurveTo(30, -34, 4, -32); ctx.quadraticCurveTo(-30, -32, -46, -26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CLAY_DK; ctx.beginPath(); ctx.ellipse(-2, -29, 40, 6, 0, 0, TAU); ctx.fill(); // oil well
  if (cr > 0) { // crimson edge light on the bowl rim
    ctx.save(); ctx.globalAlpha *= cr; ctx.strokeStyle = KARI_EDGE; ctx.lineWidth = 5; ctx.beginPath();
    ctx.moveTo(-46, -26); ctx.quadraticCurveTo(-44, 0, -6, 2); ctx.quadraticCurveTo(28, 2, 40, -16); ctx.lineTo(60, -30); ctx.stroke(); ctx.restore();
  }
  // flame at the spout tip
  if (fl > 0) {
    const f = 1 + 0.12 * Math.sin(lt * 13 + seed * 2.1) + 0.06 * Math.sin(lt * 23 + seed), sw = Math.sin(lt * 5 + seed) * 4;
    const h = 62 * fl * f, w = 15 * Math.max(0.35, fl);
    ctx.fillStyle = FLAME; ctx.beginPath(); ctx.moveTo(56 - w, -32); ctx.quadraticCurveTo(56 - w * 1.1, -32 - h * 0.5, 56 + sw, -32 - h);
    ctx.quadraticCurveTo(56 + w * 1.1, -32 - h * 0.5, 56 + w, -32); ctx.quadraticCurveTo(56, -22, 56 - w, -32); ctx.fill();
    ctx.fillStyle = '#FFF2C8'; ctx.beginPath(); ctx.ellipse(56 + sw * 0.3, -32 - h * 0.28, w * 0.42, h * 0.22, 0, 0, TAU); ctx.fill();
  }
  // smoke thread curling up from a dead wick
  const sm = o.smoke ?? 0;
  if (sm > 0) {
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 28; i++) {
      const k = i / 28, k2 = (i + 1) / 28;
      const px = (q) => 56 + Math.sin(q * 7 - lt * 1.8) * 26 * q + q * 30, py = (q) => -34 - q * 420;
      ctx.strokeStyle = `rgba(200,196,190,${0.6 * sm * (1 - k)})`; ctx.lineWidth = 6 + 10 * k;
      ctx.beginPath(); ctx.moveTo(px(k), py(k)); ctx.lineTo(px(k2), py(k2)); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
// dark stone wall + ledge (top face at LEDGE_Y). Plain stone, no inscriptions.
function ledgeScene(lt, o = {}) {
  const wall = o.wall || '#141118';
  ctx.fillStyle = wall; ctx.fillRect(-300, -300, W + 600, H + 600);
  // big soft stone blocks in the wall (flat planes, no marks)
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
    const x = -120 + c * 360 + (r % 2) * 180, y = 300 + r * 150;
    ctx.fillStyle = `rgba(255,240,220,${0.018 + 0.02 * rnd(r * 7 + c)})`; ctx.fillRect(x, y, 350, 142);
  }
  ctx.fillStyle = '#2C2A31'; ctx.fillRect(-300, LEDGE_Y - 14, W + 600, 40);
  ctx.fillStyle = '#1C1A20'; ctx.fillRect(-300, LEDGE_Y + 26, W + 600, 130);
  ctx.fillStyle = '#0E0D12'; ctx.fillRect(-300, LEDGE_Y + 156, W + 600, H);
}
// the seven lamps. st(i) -> lamp options
function lampRow(lt, st) { for (let i = 0; i < 7; i++) lamp(LAMP_X(i), LEDGE_Y, lt, { seed: i * 1.7, ...st(i) }); }

// ---------- people ----------
// Ori: faceless archer silhouette holding a LONG bow, facing right. x,y = feet, height ~ 330*s. draw 0..1 string pulled.
function archer(x, y, s, o = {}) {
  const col = o.col || ORI, edge = o.edge ?? ORI_EDGE, draw = o.draw ?? 0.6, str = o.string ?? GOLD;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const bx = 156, top = -560, bot = 40, nock = lerp(150, 30, draw), midX = 0.5 * (bx - 40) + 0.5 * (bx + 90 + draw * 30);
  const body = (c, dx) => {
    ctx.fillStyle = c; ctx.strokeStyle = c;
    ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(-14 + dx, -140); ctx.lineTo(-44 + dx, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12 + dx, -140); ctx.lineTo(40 + dx, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40 + dx, -150); ctx.lineTo(-34 + dx, -268); ctx.quadraticCurveTo(0 + dx, -286, 36 + dx, -268); ctx.lineTo(42 + dx, -150); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(30 + dx, -256); ctx.lineTo(midX + dx, -250); ctx.stroke(); // bow arm
    ctx.beginPath(); ctx.moveTo(-22 + dx, -258); ctx.lineTo(lerp(30, -60, draw) + dx, -232); ctx.lineTo(nock + dx, -250); ctx.stroke(); // draw arm to the string
    ctx.beginPath(); ctx.arc(4 + dx, -314, 34, 0, TAU); ctx.fill();
  };
  if (edge) body(edge, -7);
  body(col, 0);
  // long bow (taller than the man), string pulled back to the draw hand
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx - 40, top); ctx.quadraticCurveTo(bx + 90 + draw * 30, -250, bx - 40, bot); ctx.stroke();
  ctx.strokeStyle = str; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(bx - 40, top); ctx.lineTo(nock, -250); ctx.lineTo(bx - 40, bot); ctx.stroke();
  if (o.arrow !== false && draw > 0.2) { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(nock, -250); ctx.lineTo(bx + 120, -252); ctx.stroke(); }
  ctx.restore();
}
// Kari: faceless spear silhouette with crimson edge light
function kari(x, y, s, o = {}) {
  const pose = o.pose || 'stand', flip = o.flip ?? false;
  P.person(x - 7 * s * (flip ? -1 : 1), y, s, { col: KARI_EDGE, spear: pose !== 'point', pose: pose === 'point' ? 'point' : 'raise', flip });
  P.person(x, y, s, { col: KARI, spear: pose !== 'point', pose: pose === 'point' ? 'point' : 'raise', flip });
  if (pose === 'point') { // spear held upright in the other hand
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.strokeStyle = KARI; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, 20); ctx.lineTo(-60, -470); ctx.stroke();
    ctx.fillStyle = KARI; ctx.beginPath(); ctx.moveTo(-74, -462); ctx.lineTo(-60, -530); ctx.lineTo(-46, -462); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = KARI_EDGE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-66, 10); ctx.lineTo(-66, -460); ctx.stroke();
    ctx.restore();
  }
}

// ---------- c2 Kolli ridges ----------
function kolliRidges(lt, warm, o = {}) {
  const sky = [P.mix('#D9E6DE', '#E9B07A', warm), P.mix(MIST, CHERA_SKY, warm), P.mix('#E3D9BC', '#D98A55', warm)];
  P.bg(lt, { bands: sky, sun: [770, 520, 120], sunCol: P.mix('#F4EBD0', '#F6C27A', warm), horizon: 1100 });
  P.hills(820, P.mix('#9DB8AA', '#A8705A', warm), 2.2, 120);
  // the far western ridge (Chera side) on the right
  ctx.fillStyle = P.mix('#7E9C8D', '#8A5246', warm); ctx.beginPath(); ctx.moveTo(300, H); ctx.lineTo(300, 1060);
  ctx.quadraticCurveTo(520, 1000, 640, 905); ctx.quadraticCurveTo(700, 870, 820, 880); ctx.quadraticCurveTo(940, 860, 1400, 900); ctx.lineTo(1400, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(207,224,214,0.55)'; ctx.fillRect(-300, 990, W + 600, 60);
  if (o.mid) o.mid();
  P.hills(1080, R3, 4.1, 110);
  ctx.fillStyle = 'rgba(207,224,214,0.5)'; ctx.fillRect(-300, 1110, W + 600, 50);
  P.hills(1210, R2, 7.3, 120);
  // waterfall ribbon
  ctx.strokeStyle = '#E8F1F2'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(470, 1120); ctx.quadraticCurveTo(476, 1200, 468, 1290); ctx.stroke();
  P.hills(1330, R1, 1.4, 90);
  P.hills(1440, FOREST, 3.3, 70);
}

// ---------- c3 festival ----------
function festival(lt, tLights) {
  P.bg(lt, { bands: ['#4A3558', '#6B4567', DUSK, '#B97D7E'], sun: [300, 860, 90], sunCol: '#F2C9A0', horizon: 1000 });
  P.hills(880, '#5A3E5E', 1.1, 120);
  P.hills(980, '#432F4C', 3.6, 110);
  P.hills(1100, '#2F2238', 5.2, 80);
  // terraces of small lamps on the slopes
  for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
    const x = 40 + i * 66 + (r % 2) * 30, y = 1010 + r * 46 + Math.sin(i * 0.9 + r) * 12;
    const on = clamp((lt - 0.1 - i * 0.04 - r * 0.15) / 0.2);
    if (on <= 0) continue;
    glow(x, y, 24, 0.5 * on); ctx.fillStyle = FLAME; ctx.beginPath(); ctx.arc(x, y, 4 + Math.sin(lt * 9 + i + r) * 0.8, 0, TAU); ctx.fill();
  }
  // stage + pedestal + statue
  ctx.fillStyle = '#1E1624'; ctx.fillRect(250, 1200, 580, 70); ctx.fillStyle = '#2A1F31'; ctx.fillRect(250, 1190, 580, 14);
  ctx.fillStyle = '#3A2D40'; ctx.fillRect(470, 1060, 140, 135); ctx.fillStyle = '#463650'; ctx.fillRect(455, 1050, 170, 18);
  glow(540, 820, 360, 0.25, '255,210,150');
  archer(500, 1050, 1.15, { col: '#140F18', edge: '#7A5A6E', draw: 0.75, string: '#C9A26A' });
  // strings of stage lights in swags across the top, lighting up in sequence
  for (let s = 0; s < 2; s++) {
    const y0 = 330 + s * 120, sag = 90;
    ctx.strokeStyle = 'rgba(20,12,24,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = 60; x <= 1020; x += 20) { const k = ((x - 60) / 480) % 1, y = y0 + sag * Math.sin(k * Math.PI); x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    for (let i = 0; i < 24; i++) {
      const x = 80 + i * 40, k = ((x - 60) / 480) % 1, y = y0 + sag * Math.sin(k * Math.PI) + 8;
      const on = clamp((lt - tLights - i * 0.03 - s * 0.2) / 0.15), tw = 0.75 + 0.25 * Math.sin(lt * 6 + i * 1.3);
      const c = [FLAME, '#F29E6B', '#F6E3B0'][(i + s) % 3];
      if (on > 0) glow(x, y, 30, 0.45 * on * tw);
      ctx.fillStyle = on > 0 ? c : '#3A2A40'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
    }
  }
  // crowd: tiny faceless heads + shoulders, in two rows, gently swaying
  for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) {
    const x = 20 + i * 74 + r * 36, y = 1360 + r * 60 + Math.sin(lt * 2 + i * 1.7) * 4, c = r ? '#0D0A10' : '#17111C';
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y - 52, 22, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 40, y + 60); ctx.quadraticCurveTo(x - 40, y - 26, x, y - 28); ctx.quadraticCurveTo(x + 40, y - 26, x + 40, y + 60); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#0D0A10'; ctx.fillRect(-300, 1460, W + 600, H);
}

// ---------- c7 bowstring close-up (local copy of the a1 look) ----------
// pull 0..1 = string drawn back; tension adds a fine tremble
function bowClose(lt, pull, tension = 0) {
  P.bg(lt, { bands: ['#141C33', INDIGO, '#26345A'], sun: [250, 430, 80], sunCol: '#E9E1C8', horizon: 1400 });
  for (let i = 0; i < 50; i++) { const x = rnd(i + 5) * W, y = rnd(i + 77) * 1300, a = 0.3 + 0.3 * Math.sin(lt * 3 + i); ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4); }
  P.hills(1500, '#141B2E', 2.0, 80);
  const tr = tension * (Math.sin(lt * 70) * 2.5);
  // the long bow limb: a big dark curve through the frame on the right, grip at ~ (760, 900)
  const tipT = [600, -120], tipB = [600, 1920], grip = [800 + pull * 12, 880];
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#4A5680'; ctx.lineWidth = 66; ctx.beginPath(); ctx.moveTo(tipT[0] + 6, tipT[1]); ctx.quadraticCurveTo(grip[0] + 236, grip[1], tipB[0] + 6, tipB[1]); ctx.stroke(); // rim light
  ctx.strokeStyle = '#080B14'; ctx.lineWidth = 56; ctx.beginPath(); ctx.moveTo(...tipT); ctx.quadraticCurveTo(grip[0] + 230, grip[1], tipB[0], tipB[1]); ctx.stroke();
  // grip wrap on the limb (leaf-green edge), at the curve's midpoint
  const gx = 0.5 * tipT[0] + 0.5 * (grip[0] + 230);
  ctx.strokeStyle = ORI_EDGE; ctx.lineWidth = 80; ctx.beginPath(); ctx.moveTo(gx, grip[1] - 80); ctx.lineTo(gx, grip[1] + 80); ctx.stroke();
  ctx.strokeStyle = ORI; ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(gx - 2, grip[1] - 76); ctx.lineTo(gx - 2, grip[1] + 76); ctx.stroke();
  ctx.strokeStyle = 'rgba(79,138,91,0.6)'; ctx.lineWidth = 4; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(gx - 34, grip[1] + i * 30 - 8); ctx.lineTo(gx + 34, grip[1] + i * 30 + 8); ctx.stroke(); }
  // string: from the two tips to the nock point, pulled left
  const nx = lerp(560, 250, eio(pull)) + tr, ny = 880;
  glow(nx, ny, 220, 0.18 + 0.25 * tension, '232,176,74');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(...tipT); ctx.lineTo(nx, ny); ctx.lineTo(...tipB); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tipT[0] + 3, tipT[1]); ctx.lineTo(nx + 2, ny - 2); ctx.lineTo(tipB[0] + 3, tipB[1]); ctx.stroke();
  // the arrow, nocked, pointing camera-right past the grip
  ctx.strokeStyle = '#3A2A1C'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 900, ny - 6); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(nx + 960, ny - 6); ctx.lineTo(nx + 890, ny - 30); ctx.lineTo(nx + 890, ny + 18); ctx.closePath(); ctx.fill();
  // fletching
  ctx.fillStyle = '#D8C08A'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(nx + 14, ny); ctx.lineTo(nx + 30, ny + sg * 40); ctx.lineTo(nx + 120, ny + sg * 34); ctx.lineTo(nx + 110, ny); ctx.closePath(); ctx.fill(); }
  // the drawing hand: a dark faceless silhouette of fingers around the nock
  ctx.fillStyle = ORI; ctx.beginPath(); ctx.ellipse(nx - 46, ny + 10, 70, 56, -0.2, 0, TAU); ctx.fill();
  ctx.fillRect(nx - 1400, ny - 30, 1360, 100);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(nx + 6, ny - 26 + i * 30, 26, 14, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = ORI_EDGE; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(nx - 1400, ny - 26); ctx.lineTo(nx - 80, ny - 40); ctx.stroke();
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 8 ── c1: pull back along the seven lamps, the 6th lamp turns crimson-edged; then the 1.0 s silence
  const t8 = L(8), tSeven = Wd('seven', 8), tQ = Le(8), t9 = L(9) - 0.05;
  S('c1-lamps', t8, { cam: [600, 1100], zoom: 0.03, note: 'dark stone ledge: camera pulls back from Ori\'s dead 4th lamp (smoke) along the SAME row of seven clay lamps; at "seven" the 6th lamp gets a crimson edge glow (ANOTHER OF THE SEVEN); 1.0 s silence: the other flames sink, only the crimson-edged flame burns while Ori\'s dead lamp sends up its last smoke thread' }, (lt) => {
    const sk = tSeven - t8, qk = tQ - t8;
    const pb = eio(clamp(lt / (sk + 0.4)));
    const sc = lerp(2.1, 1.0, pb), fx = lerp(LAMP_X(3), 540, pb), fy = lerp(LEDGE_Y - 60, 1000, pb);
    ctx.save(); ctx.translate(540, 900); ctx.scale(sc, sc); ctx.translate(-fx, -fy);
    ledgeScene(lt);
    const sink = eio(clamp((lt - qk + 0.1) / 0.6)), cr = P.pop(lt, sk + 0.05, 0.4);
    lampRow(lt, (i) => i === 3 ? { flame: 0, smoke: 0.8 + 0.2 * sink, bow: 1 }
      : i === 5 ? { flame: 1, crimson: cr }
      : { flame: lerp(1, 0.0, sink) });
    P.burst(LAMP_X(5) + 56, LEDGE_Y - 70, lt, sk + 0.05, { col: KARI_EDGE, r: 170, n: 12 });
    ctx.restore();
    P.tag('ANOTHER OF THE SEVEN', 540, 520, lt, sk + 0.25, { bg: KARI_EDGE, size: 50 });
    P.vignette(0.55 + 0.2 * eio(clamp((lt - qk) / 0.5))); P.grain(); P.border();
  });
  cue(t8 + 0.05, 'slide', { gain: 0.16, dur: 0.9 });
  cue(tSeven + 0.05, 'sparkle', { gain: 0.3, dur: 0.9 }); // ends before Le(8): nothing in the silence

  // 9 ── c2: the hills hand-off from Kari to the far Chera row
  const tGave = Wd('gave', 9), tPoems = Wd('poems', 9), t10 = L(10) - 0.1;
  S('c2-handoff', t9, { cam: [600, 1000], zoom: 0.035, note: 'layered blue-green Kolli ridges in morning mist, waterfall ribbon; Kari (faceless crimson-edged silhouette, spear upright) on a near rock points across to a far row of tall faceless Chera silhouettes on the western ridge; on "gave" the ridges tint crimson-amber sweeping from him to them (POEMS SAY, NOT A DATED RECORD)' }, (lt) => {
    const gk = tGave - t9, warm = eio(clamp((lt - gk) / 1.4));
    kolliRidges(lt, warm, {
      mid: () => { // the Chera row on the far ridge, lit as the hills pass to them
        for (let i = 0; i < 5; i++) {
          const x = 700 + i * 62, y = 900 + Math.abs(i - 2) * 6;
          P.person(x, y, 0.36, { col: P.mix('#3A3036', '#2A1416', warm) });
        }
        glow(820, 820, 260, 0.35 * warm, '201,103,62');
      },
    });
    // crimson-amber sweep over the near ridges, left to right
    if (warm > 0) { // soft-edged sweep, left to right
      const fx = lerp(-300, W + 600, warm), g = ctx.createLinearGradient(fx - 500, 0, fx, 0);
      g.addColorStop(0, 'rgba(201,103,62,0.3)'); g.addColorStop(1, 'rgba(201,103,62,0)');
      ctx.save(); ctx.globalAlpha = warm; ctx.fillStyle = g; ctx.fillRect(-300, 1000, W + 900, 600); ctx.restore();
    }
    // near rock + Kari
    ctx.fillStyle = '#16211C'; ctx.beginPath(); ctx.moveTo(-100, 1500); ctx.lineTo(60, 1280); ctx.lineTo(300, 1250); ctx.lineTo(430, 1330); ctx.lineTo(520, 1500); ctx.closePath(); ctx.fill();
    kari(240, 1272, 1.0, { pose: lt > gk - 0.1 ? 'point' : 'stand' });
    P.tag('POEMS SAY', 760, 420, lt, gk + 0.2, { bg: '#A4553A', size: 52 });
    P.tag('NOT A DATED RECORD', 540, 1400, lt, tPoems - t9, { bg: G.ink, size: 42, rot: 0.03 });
    P.vignette(0.35); P.grain(); P.border();
  });
  cue(L(9) + 0.02, 'whoosh', { gain: 0.14 });
  cue(tGave + 0.05, 'swell', { gain: 0.25, dur: 2.2 });

  // 10 ── c3: the festival at dusk
  const tToday = Wd('Today', 10), tFest = Wd('festival', 10), t11 = L(11) - 0.1;
  S('c3-fest', t10, { cam: [540, 1000], zoom: 0.035, note: 'dusk violet-rose over the Kolli Hills: a dark faceless archer statue silhouette drawing a long bow on a pedestal, strings of stage lights lighting up in swags, terraces of tiny lamps on the slopes, a crowd of tiny faceless heads (TODAY: VALVIL ORI FESTIVAL, EVERY AUGUST)' }, (lt) => {
    festival(lt, tFest - t10 - 0.3);
    P.tag('TODAY: VALVIL ORI FESTIVAL', 540, 210, lt, tToday - t10 + 0.15, { bg: '#5B7F4A', size: 42 });
    P.tag('EVERY AUGUST', 540, 1450, lt, tFest - t10 + 0.2, { bg: G.ink, size: 44, rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  });
  cue(L(10) + 0.02, 'slide', { gain: 0.18 });
  cue(tFest - 0.25, 'sparkle', { gain: 0.32 });

  // 11 ── c4: Ori's lamp relit at dusk, the crimson one dims
  const tRem = Wd('remember', 11), tWin = Wd('winner', 11), tMap = Le(11) + 0.4;
  S('c4-relit', t11, { cam: [540, 1100], zoom: 0.04, note: 'dusk violet-rose Kolli ridges behind the same row of seven lamps on the ledge: on "remember" Ori\'s 4th lamp relights with a gold burst (THE HILLS REMEMBER); on "winner" the crimson-edged 6th lamp dims' }, (lt) => {
    const rk = tRem - t11, wk = tWin - t11;
    P.bg(lt, { bands: ['#3E2E52', '#6A4766', DUSK, '#C08A86'], sun: [760, 820, 110], sunCol: '#F3C8A6', horizon: 1000 });
    P.hills(860, '#6E4A6C', 2.7, 130); P.hills(960, '#523A5C', 5.1, 120);
    ctx.fillStyle = 'rgba(230,200,210,0.25)'; ctx.fillRect(-300, 960, W + 600, 50);
    P.hills(1080, '#3A2A45', 0.6, 90);
    // ledge in the foreground
    ctx.fillStyle = '#2C2A31'; ctx.fillRect(-300, LEDGE_Y - 14, W + 600, 40);
    ctx.fillStyle = '#1C1A20'; ctx.fillRect(-300, LEDGE_Y + 26, W + 600, 130); ctx.fillStyle = '#0E0D12'; ctx.fillRect(-300, LEDGE_Y + 156, W + 600, H);
    const relit = P.pop(lt, rk, 0.45), dim = eio(clamp((lt - wk) / 0.6));
    lampRow(lt, (i) => i === 3 ? { flame: relit, smoke: 0.6 * (1 - clamp(lt / 0.6)), bow: 1 }
      : i === 5 ? { flame: lerp(1, 0.25, dim), crimson: lerp(0.9, 0.15, dim) }
      : { flame: 1 });
    glow(LAMP_X(3) + 56, LEDGE_Y - 70, 260, 0.35 * relit);
    P.burst(LAMP_X(3) + 56, LEDGE_Y - 70, lt, rk, { col: GOLD, r: 200, n: 14 });
    P.tag('THE HILLS REMEMBER', 540, 520, lt, rk + 0.2, { bg: '#5B7F4A', size: 52 });
    P.vignette(0.45); P.grain(); P.border();
  });
  cue(t11 + 0.12, 'whoosh', { gain: 0.12 });
  cue(tRem + 0.02, 'sparkle', { gain: 0.35 });
  cue(tWin + 0.05, 'plop', { gain: 0.18 });

  // 12 ── c5: continuity 18 / 38, next stop Erode (no captions). Ends a little before line 13 so c6 can hold ~1 s.
  const t13 = L(13) - 0.5;
  S('c5-map', tMap, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Namakkal paints in, 18 / 38, next stop Erode (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 18, lt, d });
  });
  cue(tMap + 0.4, 'sparkle', { gain: 0.4 });

  // 13 ── c6: the last question, bow vs spear across a valley
  const tLoop = Wd('Tell', 13) - 0.5;
  S('c6-ask', t13, { cam: [540, 980], zoom: 0.03, note: 'night-indigo valley with mist: Ori (faceless, long bow, gold string) on the left ridge facing right, Kari (faceless, crimson edge, spear) on the right ridge facing left (ORI OR KARI?)' }, (lt) => {
    P.bg(lt, { bands: ['#121A2E', INDIGO, '#2A3456', '#4A3E5E'], sun: [540, 520, 70], sunCol: '#E9E1C8', horizon: 1150 });
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(246,236,210,${0.3 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(rnd(i + 3) * W, rnd(i + 51) * 800, 4, 4); }
    P.hills(1080, '#2A3350', 3.0, 80);
    ctx.fillStyle = 'rgba(207,224,214,0.22)'; ctx.fillRect(-300, 1120, W + 600, 90);
    // two ridges with a valley between
    ctx.fillStyle = '#121826';
    ctx.beginPath(); ctx.moveTo(-300, H); ctx.lineTo(-300, 1080); ctx.lineTo(120, 1090); ctx.quadraticCurveTo(330, 1100, 470, 1500); ctx.lineTo(470, H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1380, H); ctx.lineTo(1380, 1080); ctx.lineTo(960, 1090); ctx.quadraticCurveTo(750, 1100, 610, 1500); ctx.lineTo(610, H); ctx.closePath(); ctx.fill();
    archer(170, 1092, 0.95, { draw: 0.35 });
    kari(920, 1092, 0.95, { flip: true });
    P.tag('ORI OR KARI?', 540, 420, lt, 0.05, { bg: G.ink, size: 60 });
    P.vignette(0.5); P.grain(); P.border();
  });
  cue(t13 + 0.05, 'whoosh', { gain: 0.15 });

  // 13b ── c7 LOOP: the a1 bowstring close-up, string drawn back, ending just before release -> frame 0
  S('c7-loop', tLoop, { cam: [620, 820], zoom: 0.04, note: "LOOP: local copy of a1's extreme close-up: night-indigo sky, long dark bow limb, gold string with an arrow nocked; the string draws back and trembles with tension, ending just before the release (a1 opens on the release)" }, (lt, d) => {
    const pull = eio(clamp(lt / (d - 0.25))), tension = clamp((lt - d + 0.9) / 0.9);
    const tr = Math.sin(lt * 70) * 3 * tension;
    ctx.save(); ctx.translate(0, tr * 0.3);
    bowScene(lt, { pull: 0.3 + 0.7 * pull, release: -1, moonY: 660 + 30 * (1 - lt / d) });
    ctx.restore();
    P.vignette(0.5 + 0.15 * tension); P.grain(); P.border();
  });
  cue(tLoop + 0.05, 'slide', { gain: 0.2, dur: 1.6 });
  cue(T.dur - 0.45, 'tock', { gain: 0.25 });
}
