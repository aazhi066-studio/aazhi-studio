// v66 part C: lines 7-13 (L(7)=24.555 -> end 48.272). AAZHI 38 #34 Tirupathur: the Battle of Ambur (3 August 1749).
// c1-break   battle sky, high wide: the white-coat line (right, facing left) fires on 'break'; the smoke curtain rolls left
//            over the dark-green army mass (it buckles); the far small Nawab (white turban) on a granite knoll is swallowed
//            by smoke + crimson burst on 'Nawab' (THE LINE BREAKS, THE OLD NAWAB, small KILLED, SHOT IN MOST ACCOUNTS)
// c1-still   SILENT BEAT 27.20-28.10: the big kettle drum alone in drifting smoke, sticks lying on the ground, skin still
// c2-arcot   golden afternoon: plain ochre city wall + arched gate (no bastions, no flags); the rival on a dark horse rides
//            out of the gate toward camera, small French soldiers walking behind (CHANDA SAHIB, INTO ARCOT)
// c3-winners evening: the gate dim in the background with the rival small inside; foreground: the drill drum on the ground
//            (sticks resting on its head), a stack of three muskets and a black tricorn, warm low light; their long shadow
//            climbs huge across the wall (THE REAL WINNERS?, NOT ON THE THRONE)
// c4-two     wide valley at dusk: white coats from the left, red coats from the right march toward each other; the small
//            drill drum keeps time in the near corner; muzzle flashes + smoke along both lines on 'fought'
//            (FRENCH, BRITISH, FOUGHT FOR THIS LAND, small 2ND CARNATIC WAR)
// c5-lesson  night, close: the drill drum in a pool of moonlight, sticks strike slowly; on 'make' the sticks freeze mid-air
//            and their shadows on the ground become a simple crown outline (shadow only) (THE LESSON, DRILLED SOLDIERS,
//            COULD MAKE KINGS); silent beat 40.94-41.84: the shadow crown holds, moonlight only
// c6-map     drawContinuity ep 34 (nocap), 34 / 38, next stop Kancheepuram
// c7-ask     dawn smoke over the empty valley: kettle drum (still, sticks on the ground) left, drill drum (sticks raised) right;
//            slow push onto the drill drum on 'Or' (WHO HIRED WHOM?, THE KINGS?, THE FRENCH?)
// c8-loop    a1Hook preroll (lt - d -> 0) ends exactly on frame 0's state
// Rules: faceless figures, no flags/emblems/religious symbols, no elephants, no blood. Deterministic (rnd only).
import * as P from './poster.js';
import { C, kettleDrum, drillDrum, nawab, rival, frenchLine, smokeCurtain, valley, a1Hook, armyMass, puff, glow, granite, town } from './shots_a.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';

const INK = C.ink, CREAM = C.cream, CRIMSON = C.crimson;
const fract = (v) => v - Math.floor(v);

// ---------- local shapes ----------
// slow drifting smoke puffs across a band of the frame
function drift(lt, n, y0, y1, a = 0.6, sp = 18, rMin = 90, rMax = 200, seed = 1) {
  for (let i = 0; i < n; i++) {
    const x = fract(rnd(i * 2.3 + seed) + lt * sp / 1500 * (0.6 + rnd(i + seed * 5))) * 1500 - 210;
    const y = y0 + rnd(i * 5.1 + seed) * (y1 - y0) + Math.sin(lt * 0.5 + i) * 10;
    puff(x, y, rMin + rnd(i * 1.9 + seed) * (rMax - rMin), lt, i % 2 ? C.smoke[0] : C.smoke[1], a);
  }
}
// plain ochre city wall with an arched gate (no bastions, no flags, no emblems). y = base, gate centred on gx.
function cityWall(y, top, gx, gw, gh, col, lt, o = {}) {
  const dk = P.mix(col, '#3A2410', 0.4), hi = P.mix(col, '#FFF1D0', 0.25);
  ctx.fillStyle = col; ctx.fillRect(-300, top, W + 600, y - top);
  // plain coping band + simple merlons
  ctx.fillStyle = hi; ctx.fillRect(-300, top, W + 600, 18);
  ctx.fillStyle = col; for (let x = -300; x < W + 300; x += 70) ctx.fillRect(x, top - 34, 40, 36);
  // faint stone courses
  ctx.fillStyle = P.mix(col, '#3A2410', 0.12);
  for (let r = 0; r < 6; r++) { const yy = top + 60 + r * ((y - top - 60) / 6); ctx.fillRect(-300, yy, W + 600, 4); }
  // gate frame (slightly proud) + dark arched opening
  const fr = 30;
  ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(gx - gw / 2 - fr, y); ctx.lineTo(gx - gw / 2 - fr, y - gh + gw / 2);
  ctx.arc(gx, y - gh + gw / 2, gw / 2 + fr, Math.PI, 0); ctx.lineTo(gx + gw / 2 + fr, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.inside || dk; ctx.beginPath(); ctx.moveTo(gx - gw / 2, y); ctx.lineTo(gx - gw / 2, y - gh + gw / 2);
  ctx.arc(gx, y - gh + gw / 2, gw / 2, Math.PI, 0); ctx.lineTo(gx + gw / 2, y); ctx.closePath(); ctx.fill();
}
const gatePath = (y, gx, gw, gh) => { ctx.beginPath(); ctx.moveTo(gx - gw / 2, y); ctx.lineTo(gx - gw / 2, y - gh + gw / 2); ctx.arc(gx, y - gh + gw / 2, gw / 2, Math.PI, 0); ctx.lineTo(gx + gw / 2, y); ctx.closePath(); };
// three muskets leaning together (tripod). (x, y) = ground centre.
function musketStack(x, y, s, col = '#5A3A24') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const [bx, tx] of [[-90, 8], [90, -8], [10, 0]]) {
    ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(tx, -330); ctx.stroke();
    ctx.strokeStyle = '#2A2A2E'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(lerp(bx, tx, 0.55), -330 * 0.55); ctx.lineTo(tx + (tx - bx) * 0.12, -370); ctx.stroke();
    const ang = Math.atan2(-330, tx - bx); ctx.save(); ctx.translate(bx, 0); ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-9, -110); ctx.lineTo(9, -110); ctx.lineTo(20, 0); ctx.lineTo(-16, 4); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
// black tricorn hat lying on the ground (x, y = ground)
function tricorn(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-60, -60, 0, -70); ctx.quadraticCurveTo(60, -60, 90, 0); ctx.quadraticCurveTo(0, -20, -90, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -2, 96, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3A3236'; ctx.beginPath(); ctx.ellipse(-10, -46, 40, 12, -0.1, 0, TAU); ctx.fill();
  ctx.restore();
}
// drill drum resting on the ground: the shared drum clipped to its body (no strap, no raised sticks) + two sticks lying on top
function drumOnGround(x, y, s, lt, o = {}) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - 150 * s, y - 135 * s, 300 * s, 270 * s); ctx.clip();
  drillDrum(x, y, s, lt, { freeze: -10, hands: false, ...o });
  ctx.restore();
  // ground contact shadow
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#1A0E08'; ctx.beginPath(); ctx.ellipse(x, y + 126 * s, 150 * s, 22 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
  // two straight sticks resting crossed on the head
  ctx.save(); ctx.translate(x, y - 84 * s); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const [a, dx] of [[0.25, -10], [-0.32, 14]]) { ctx.save(); ctx.translate(dx, 0); ctx.rotate(a); ctx.strokeStyle = '#4A2E1E'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(120, 0); ctx.stroke(); ctx.fillStyle = '#6A4630'; ctx.beginPath(); ctx.arc(120, 0, 10, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// crown outline made of stick-like shadow strokes on the ground (perspective-squashed). k 0..1 = form
function shadowCrown(cx, cy, w, h, k, a) {
  if (a <= 0) return;
  const pts = [[-0.5, 0.0], [-0.5, -1], [-0.25, -0.45], [0, -1.15], [0.25, -0.45], [0.5, -1], [0.5, 0]];
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#05070F'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 22;
  ctx.beginPath();
  pts.forEach(([u, v], i) => { const x = cx + u * w * lerp(0.4, 1, k), y = cy + v * h * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
  ctx.closePath(); ctx.stroke();
  // the band
  ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx - w * 0.5 * lerp(0.4, 1, k), cy - h * 0.18 * k); ctx.lineTo(cx + w * 0.5 * lerp(0.4, 1, k), cy - h * 0.18 * k); ctx.stroke();
  ctx.restore();
}
function stars(lt, n = 40, yMax = 800) {
  for (let i = 0; i < n; i++) {
    const x = 70 + rnd(i * 3.1) * 940, y = 120 + rnd(i * 7.7) * (yMax - 120), a = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(lt * 2 + i));
    ctx.fillStyle = `rgba(243,235,208,${a.toFixed(3)})`; ctx.fillRect(x, y, 4, 4);
  }
}

// ================= shots =================
export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // ── c1 the break (line 7)
  const t1 = L(7), tBr = Wd('break', 7) - t1, tOld = Wd('old', 7) - t1, tNaw = Wd('Nawab', 7) - t1, tKil = Wd('killed', 7) - t1;
  S('c1-break', t1, { cam: [540, 950], zoom: 0.035, note: 'battle sky, high wide: white-coat line fires (break), smoke curtain rolls left over the green army mass which buckles; far small Nawab swallowed by smoke + crimson burst (THE LINE BREAKS, THE OLD NAWAB, KILLED, SHOT IN MOST ACCOUNTS)' }, (lt, d) => {
    const [sx, sy] = P.shk(lt, tBr + 0.05, 16, 0.5), [nx, ny] = P.shk(lt, tNaw, 10, 0.4);
    ctx.save(); ctx.translate(sx + nx, sy + ny);
    valley(lt, { sky: 'battle', smoke: 0.55, horizon: 860, river: false });
    // granite knoll + the far small old Nawab on it
    granite(250, 990, 360, 90, '#8E8A84', '#A3A0AA');
    const nA = 1 - clamp((lt - tNaw - 0.1) / 0.35);
    nawab(250, 912, 0.3, lt, { pose: 'look', a: nA });
    // the green army mass across the middle ground (buckles as the smoke arrives)
    const buck = clamp((lt - tBr - 0.4) / 1.4);
    armyMass(380, 1210, 900, 230, lt, { n: 300, buckle: buck, seed: 3 });
    // the white line, right foreground, facing left: volley on 'break'
    // the smoke curtain rolls out from the right across the army
    const g = clamp((lt - tBr - 0.05) / 2.1);
    smokeCurtain(-260, 1290, 1120, 560, lt, { grow: g, dir: -1, flashes: [tBr + 0.05, tBr + 0.5, tBr + 1.0] });
    frenchLine(660, 1430, 4, 112, 0.72, lt, { flip: true, fire: tBr, aim: true, stagger: 0.03 });
    // the Nawab swallowed: crimson burst over the knoll
    glow(250, 820, 320, CRIMSON, 0.55 * clamp((lt - tNaw) / 0.15) * (1 - clamp((lt - tNaw - 0.6) / 0.9)));
    P.burst(250, 830, lt, tNaw, { col: CRIMSON, r: 190, n: 12 });
    P.burst(250, 830, lt, tNaw + 0.06, { col: C.flash, r: 100, n: 9 });
    drift(lt, 6, 820, 1150, 0.45 * g, 30, 100, 180, 2);
    ctx.restore();
    P.vignette(0.35);
    P.tag('THE LINE BREAKS', 540, 210, lt, tBr, { bg: CRIMSON, size: 64 });
    P.tag('THE OLD NAWAB', 540, 335, lt, tOld, { bg: INK, fg: CREAM, size: 56, rot: 0.03 });
    P.tag('KILLED, SHOT IN MOST ACCOUNTS', 540, 440, lt, tKil, { bg: CREAM, fg: INK, size: 32, rot: -0.02 });
    P.grain(); P.border();
  });
  cue(t1 + tBr + 0.03, 'slam', { gain: 0.7 });
  cue(t1 + tBr + 0.06, 'thud', { gain: 0.6 });
  cue(t1 + tBr + 0.1, 'rumble', { gain: 0.35, dur: 1.8 });
  cue(t1 + tNaw, 'heartbeat', { gain: 0.5 });

  // ── c1 silent beat 27.20-28.10: the kettle drum alone, sticks on the ground (no cues, no tags)
  const t1s = Le(7);
  S('c1-still', t1s, { cam: [540, 1100], zoom: 0.03, note: 'SILENT BEAT: the big kettle drum alone in drifting smoke, sticks lying on the ground, skin still; no tags, no cues' }, (lt, d) => {
    P.bg(lt, { bands: ['#7E7A76', C.battle[1], '#ADA182', '#C2AE7A'], sun: [760, 600, 100], sunCol: '#EFE0B0', horizon: 1150 });
    glow(760, 600, 300, '#EFE0B0', 0.3);
    granite(160, 1150, 560, 200, '#9A9696'); granite(920, 1150, 600, 260, '#8F8B90');
    drift(lt, 7, 880, 1120, 0.75, 14, 120, 220, 7);
    ctx.fillStyle = P.mix(C.field[0], C.smoke[1], 0.55); ctx.fillRect(-300, 1150, W + 600, 900);
    ctx.fillStyle = P.mix(C.field[1], C.smoke[1], 0.5); ctx.fillRect(-300, 1150, W + 600, 20);
    kettleDrum(540, 1380, 1.5, lt, { still: true });
    drift(lt, 3, 1180, 1300, 0.4, 22, 90, 150, 11);
    P.vignette(0.5);
    P.grain(); P.border();
  });

  // ── c2 into Arcot (line 8)
  const t2 = L(8), tCh = Wd('Chanda', 8) - t2, tAr = Wd('Arcot', 8) - t2;
  S('c2-arcot', t2, { cam: [540, 1000], zoom: 0.035, note: 'golden afternoon: plain ochre wall + arched gate (no bastions/flags); the rival on a dark horse rides out toward camera, small French soldiers behind (CHANDA SAHIB, INTO ARCOT)' }, (lt, d) => {
    P.bg(lt, { bands: ['#F6DCA0', '#F2C27A', '#EBA668', '#E28E58'], sun: [880, 300, 110], sunCol: '#FFE4A6', horizon: 700 });
    const gy = 1180, gx = 540, gw = 440, gh = 640;
    // the inside of the gate: a bright street beyond, deep shade on the sides
    cityWall(gy, 520, gx, gw, gh, '#C99A55', lt, { inside: '#E9C27E' });
    ctx.save(); gatePath(gy, gx, gw, gh); ctx.clip();
    ctx.fillStyle = '#F4D79A'; ctx.fillRect(gx - gw, gy - gh, gw * 2, gh);
    town(gx, gy - 140, 600, 160, '#D9AE6A');
    ctx.fillStyle = '#E2C690'; ctx.fillRect(gx - gw, gy - 140, gw * 2, 160);
    ctx.fillStyle = 'rgba(80,40,20,0.35)'; ctx.fillRect(gx - gw / 2, gy - gh, 70, gh); ctx.fillRect(gx + gw / 2 - 50, gy - gh, 50, gh);
    // small French soldiers walking behind, inside the gate
    frenchLine(gx - 205 + lt * 14, gy - 20, 3, 62, 0.3, lt, { march: true });
    ctx.restore();
    // ground: sandy road widening toward camera between monsoon-green verges
    ctx.fillStyle = C.field[0]; ctx.fillRect(-300, gy, W + 600, 900);
    ctx.fillStyle = C.field[1]; ctx.fillRect(-300, gy, W + 600, 26);
    ctx.fillStyle = C.sand; ctx.beginPath(); ctx.moveTo(gx - gw / 2, gy); ctx.lineTo(gx + gw / 2, gy); ctx.lineTo(gx + 620, H + 100); ctx.lineTo(gx - 620, H + 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.mix(C.sand, '#A07040', 0.25); for (let i = 0; i < 7; i++) { const yy = gy + 40 + i * i * 9; ctx.fillRect(gx - 60 - i * 30, yy, 120 + i * 60, 5); }
    // the rival rides out toward camera (grows)
    const k = eio(clamp(lt / d));
    const s = lerp(0.62, 0.95, k), ry = lerp(gy + 50, gy + 280, k);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#5A3418'; ctx.beginPath(); ctx.ellipse(gx + 40, ry + 6, 300 * s, 26 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
    rival(gx + 20, ry, s, lt, { pose: 'ride' });
    // warm dust at the hooves
    for (let i = 0; i < 4; i++) puff(gx - 180 * s + i * 120 * s, ry - 10, (40 + 10 * Math.sin(lt * 3 + i)) * s, lt, '#EAD3A2', 0.5);
    glow(880, 300, 600, '#FFD9A0', 0.18);
    P.vignette(0.3);
    P.tag('CHANDA SAHIB', 540, 210, lt, Math.max(tCh, 0.1), { bg: C.rival, size: 64 });
    P.tag('INTO ARCOT', 540, 335, lt, tAr, { bg: CREAM, fg: INK, size: 56, rot: 0.03 });
    P.grain(); P.border();
  });
  for (let i = 0; i < 4; i++) cue(t2 + 0.25 + i * 0.68, 'drum', { gain: 0.18 });
  cue(t2 + tAr, 'swell', { gain: 0.25, dur: 2.2 });

  // ── c3 the real winners (line 9)
  const t3 = L(9), tReal = Wd('real', 9) - t3, tNot = Wd('not', 9) - t3;
  S('c3-winners', t3, { cam: [540, 1100], zoom: 0.035, note: 'evening: gate dim behind with the rival small inside; foreground drill drum on the ground + stack of three muskets + tricorn, warm light, their long shadow huge across the wall (THE REAL WINNERS?, NOT ON THE THRONE)' }, (lt, d) => {
    P.bg(lt, { bands: [C.dusk[1], '#93455A', '#BC5E50', C.dusk[0]], sun: null, horizon: 600 });
    const gy = 1080, gx = 300, gw = 260, gh = 400;
    cityWall(gy, 360, gx, gw, gh, '#B88850', lt, { inside: '#3A2418' });
    // the rival small and dim inside the gate (standing)
    ctx.save(); gatePath(gy, gx, gw, gh); ctx.clip();
    glow(gx, gy - 120, 200, '#E0A060', 0.35);
    rival(gx, gy - 6, 0.46, lt, { tint: ['#2A1A20', 0.45] });
    ctx.restore();
    // ground
    ctx.fillStyle = '#7E6A48'; ctx.fillRect(-300, gy, W + 600, 900);
    ctx.fillStyle = '#9A8258'; ctx.fillRect(-300, gy, W + 600, 18);
    // warm low light from the lower left
    glow(-60, 1500, 1100, '#FFB060', 0.35);
    // the long shadow of drum + muskets climbing the wall (clipped to the wall)
    const sk = eo(clamp((lt + 0.4) / 2.4));
    ctx.save(); ctx.beginPath(); ctx.rect(-300, 330, W + 600, gy - 330); ctx.clip();
    ctx.globalAlpha = 0.5; ctx.fillStyle = '#2A1218';
    const sx0 = 640, sW = lerp(330, 560, sk), sH = lerp(300, 600, sk), ey = sW * 0.16;
    // drum shadow: a stretched barrel (flat top + bottom ellipses) with the two crossed sticks poking out
    ctx.beginPath(); ctx.ellipse(sx0, gy - sH, sW / 2, ey, 0, 0, TAU); ctx.fill();
    ctx.fillRect(sx0 - sW / 2, gy - sH, sW, sH);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#2A1218'; ctx.lineWidth = 26 * (0.8 + 0.5 * sk);
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx0 - sg * sW * 0.7, gy - sH - ey * 2.6); ctx.lineTo(sx0 + sg * sW * 0.5, gy - sH + ey * 1.4); ctx.stroke(); }
    // musket-stack shadow: a tall tripod of three converging bars
    ctx.lineWidth = 22;
    const mx = 930, mTop = lerp(gy - 330, gy - 720, sk);
    for (const dx of [-130, 130, 0]) { ctx.beginPath(); ctx.moveTo(mx + dx * (0.8 + 0.6 * sk), gy); ctx.lineTo(mx + 10, mTop); ctx.lineTo(mx + 10 - dx * 0.12, mTop - 80 * sk); ctx.stroke(); }
    ctx.restore();
    // foreground objects
    musketStack(890, 1400, 1.0);
    drumOnGround(600, 1300, 1.05, lt);
    tricorn(330, 1420, 0.95);
    glow(600, 1260, 380, '#FFC070', 0.18);
    P.vignette(0.45);
    P.tag('THE REAL WINNERS?', 540, 200, lt, tReal, { bg: CRIMSON, size: 62 });
    P.tag('NOT ON THE THRONE', 540, 320, lt, tNot, { bg: CREAM, fg: INK, size: 52, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t3 + tReal, 'swell', { gain: 0.25, dur: 2.4 });

  // ── c4 French and British (line 10)
  const t4 = L(10), tFr = Wd('French', 10) - t4, tBrit = Wd('British', 10) - t4, tFou = Wd('fought', 10) - t4;
  const beats4 = [0.2, 0.8, 1.4, 2.0, 2.6, 3.2];
  S('c4-two', t4, { cam: [540, 1100], zoom: 0.035, note: 'wide valley at dusk: white coats from the left, red coats from the right march toward each other, drill drum keeps time near corner; flashes + smoke on both lines at fought (FRENCH, BRITISH, FOUGHT FOR THIS LAND, 2ND CARNATIC WAR)' }, (lt, d) => {
    valley(lt, { sky: 'dusk', horizon: 940, smoke: 0.15 * clamp((lt - tFou) / 1) });
    const k = eio(clamp(lt / tFou));
    const marching = lt < tFou - 0.6;
    frenchLine(lerp(-240, 80, k), 1270, 5, 74, 0.58, lt, { march: marching, fire: tFou });
    frenchLine(lerp(1020, 700, k), 1270, 5, 74, 0.58, lt, { march: marching, fire: tFou + 0.08, red: true, flip: true });
    // the drill drum keeping time in the near lower-left corner
    drillDrum(130, 1430, 0.5, lt, { beat: beats4, hands: false });
    P.vignette(0.35);
    P.tag('FRENCH', 260, 720, lt, tFr, { bg: C.frBlue, size: 50, rot: -0.03 });
    P.tag('BRITISH', 820, 720, lt, tBrit, { bg: C.brRed, size: 50, rot: 0.03 });
    P.tag('FOUGHT FOR THIS LAND', 540, 230, lt, tFou, { bg: CRIMSON, size: 58 });
    P.tag('2ND CARNATIC WAR', 540, 345, lt, tFou + 0.3, { bg: INK, fg: CREAM, size: 34, rot: 0.02 });
    P.grain(); P.border();
  });
  for (const b of beats4) { cue(t4 + b, 'tock', { gain: 0.35 }); cue(t4 + b + 0.12, 'tock', { gain: 0.3 }); }
  cue(t4 + tFou + 0.03, 'slam', { gain: 0.45 });
  cue(t4 + tFou + 0.08, 'thud', { gain: 0.4 });

  // ── c5 the lesson (line 11 + silent beat 40.94-41.84)
  const t5 = L(11), t6 = L(12) - 0.6;
  const tLes = Wd('lesson', 11) - t5, tDri = Wd('drilled', 11) - t5, tMake = Wd('make', 11) - t5;
  const beats5 = [0.35, 1.35, 2.05];
  S('c5-lesson', t5, { cam: [540, 1150], zoom: 0.035, note: 'night, close: drill drum in a pool of moonlight, sticks strike slowly; on make the sticks freeze and their shadows become a crown outline on the ground (THE LESSON, DRILLED SOLDIERS, COULD MAKE KINGS); silent beat: crown shadow holds' }, (lt, d) => {
    P.bg(lt, { bands: [C.night[0], '#1C2540', C.night[1]], sun: [850, 600, 60], sunCol: C.moon, horizon: 980 });
    stars(lt, 36, 820);
    glow(850, 600, 240, '#F3EBD0', 0.25);
    granite(200, 980, 620, 160, '#2A3048'); granite(860, 980, 520, 120, '#262B42');
    ctx.fillStyle = '#18213A'; ctx.fillRect(-300, 980, W + 600, 1000);
    // the moonlight pool
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#3E4A6C'; ctx.beginPath(); ctx.ellipse(540, 1330, 470, 170, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.45; ctx.fillStyle = '#56628A'; ctx.beginPath(); ctx.ellipse(540, 1330, 340, 120, 0, 0, TAU); ctx.fill(); ctx.restore();
    // shadows on the ground (cast down-left from the moon): drum shadow + stick shadows -> crown outline
    const ck = eo(clamp((lt - tMake) / 0.6));
    ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#05070F'; ctx.beginPath(); ctx.ellipse(470, 1300, 170, 40, -0.1, 0, TAU); ctx.fill(); ctx.restore();
    if (ck < 1) {
      // two stick shadows following the strikes (approximate)
      const bob = (lt < tMake) ? Math.abs(Math.sin(lt * Math.PI)) : 0.5;
      ctx.save(); ctx.globalAlpha = 0.55 * (1 - ck); ctx.strokeStyle = '#05070F'; ctx.lineCap = 'round'; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(330, 1400); ctx.lineTo(450, 1340 - bob * 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(680, 1410); ctx.lineTo(560, 1345 - bob * 40); ctx.stroke(); ctx.restore();
    }
    shadowCrown(520, 1440, 420, 150, ck, 0.72 * ck);
    // the drum itself
    drillDrum(560, 1150, 1.0, lt, { beat: beats5, freeze: tMake + 0.15, tint: ['#3A4670', 0.35], hands: false });
    // moonlit rim
    glow(600, 1040, 320, '#F3EBD0', 0.12);
    P.vignette(0.55);
    P.tag('THE LESSON', 540, 200, lt, tLes, { bg: CREAM, fg: INK, size: 56 });
    P.tag('DRILLED SOLDIERS', 540, 320, lt, tDri, { bg: C.frBlue, size: 56, rot: 0.03 });
    P.tag('COULD MAKE KINGS', 540, 445, lt, tMake, { bg: CRIMSON, size: 64, rot: -0.03 });
    P.grain(); P.border();
  });
  for (const b of beats5) { cue(t5 + b, 'tock', { gain: 0.25 }); cue(t5 + b + 0.12, 'tock', { gain: 0.2 }); }
  cue(t5 + tMake, 'swell', { gain: 0.35, dur: 0.85 });

  // ── c6 continuity map (captions off); starts inside silent beat 3, its cue waits until after 41.84
  const t7 = L(13) - 0.3;
  S('c6-map', t6, { nocap: true, zoom: 0, note: 'continuity: TN map, Tirupathur paints in, 34 / 38, NEXT STOP: KANCHEEPURAM (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 34, lt: lt * 1.3, d: d * 1.3 });
  });
  cue(Math.max(t6 + 0.4, 41.95), 'sparkle', { gain: 0.3 });

  // ── c7 the ask (line 13)
  const t8 = Wd('them', 13) + 0.5, tThey = Wd('they', 13) - t7, tOr = Wd('Or', 13) - t7;
  S('c7-ask', t7, { cam: [540, 1000], zoom: 0.03, note: 'dawn smoke over the empty valley: kettle drum still (sticks on the ground) left, drill drum with sticks raised right; slow push onto the drill drum on Or (WHO HIRED WHOM?, THE KINGS?, THE FRENCH?)' }, (lt, d) => {
    const pk = eio(clamp((lt - tOr) / 1.5));
    const fx = 780, fy = 1150;
    ctx.save(); ctx.translate(660, fy); ctx.scale(1 + 0.14 * pk, 1 + 0.14 * pk); ctx.translate(-660, -fy);
    valley(lt, { sky: 'dawn', horizon: 960, smoke: 0.7 });
    drift(lt, 7, 900, 1150, 0.6, 16, 110, 200, 21);
    kettleDrum(290, 1330, 0.78, lt, { still: true });
    drillDrum(fx, fy, 0.9, lt, { hands: false });
    drift(lt, 5, 1300, 1480, 0.45, 20, 80, 150, 31);
    ctx.restore();
    P.vignette(0.35);
    P.tag('WHO HIRED WHOM?', 540, 220, lt, tThey, { bg: CRIMSON, size: 66 });
    P.tag('THE KINGS?', 290, 760, lt, tThey + 0.25, { bg: C.nawab, size: 40, rot: -0.03 });
    P.tag('THE FRENCH?', 780, 760, lt, tOr, { bg: C.frBlue, size: 40, rot: 0.03 });
    P.grain(); P.border();
  });
  cue(t7 + tThey, 'heartbeat', { gain: 0.3 });
  cue(t7 + tOr, 'heartbeat', { gain: 0.3 });

  // ── c8 loop: a1Hook preroll (lt - d -> 0; zoom 0.06 about [540,900] ends at the same 1.06 scale as a1-hook frame 0 punch-in)
  S('c8-loop', t8, { cam: [540, 900], zoom: 0.06, note: "LOOP: a1Hook preroll (lt from -d to 0), ends exactly on frame 0's state -> rewatch loop" }, (lt, d) => {
    a1Hook(lt - d); P.grain(); P.border();
  });
}
