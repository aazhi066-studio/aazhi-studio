// v42 part C: lines 6-10 (L(6) -> end). Dindigul / Gopala Nayak of Virupachi: capture, the late rider, forgotten, the loop.
// 1801 over red-coat line marching up the boulder slope, push into the open empty arched gate + bare pole (took) ->
// old figure from behind, staff on the ground, two red-coat silhouettes standing either side, arms at their sides (CAPTURED) ->
// lamp-lit office desk: blank cream page, empty ink pot, quill unused (HISTORIAN K. RAJAYYAN) -> dusk: Virupachi small on its
// hill, blood-orange sky, one crow flies off the rampart (EXECUTED), the camera pans right along the long empty road to the
// tiny rider, letter flapping (BEFORE) -> close: the blank letter flutters at the belt while the sun drops behind the hills
// (NOT CONFIRMED) -> the desk again: the blank page crumples by itself into a ball and rolls off (IRREGULAR) -> wall calendar of
// blank pages fluttering away into the dark (DATE? / UNCLEAR) -> old figure walks up a misty dusk path and fades, only the staff
// marks left (73 / FORGOTTEN) -> continuity map 10 / 38 -> dusk rampart, shawl lifting (REBEL? DIPLOMAT? FEARED?, arrow down)
// -> LOOP: A s1's low dusty road at dusk, rider galloping toward camera, dust burst on 'rider'.
// Content rules: no faces, no execution imagery (no rope, noose, gallows, chains, nothing hanging), no weapon aimed at anyone,
// no flags (the pole is bare), all papers blank.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawContinuity } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- colour code (ART.md) ----------
const CLOTH = '#EDE6D6', SHAWL = '#7A2E2E', STAFF = '#6B4A2E', NAPE = '#6E4A36', HAIR = '#F2EEE4';
const RED = '#B23A2E', HORSE = '#6A4430', HORSE_DK = '#4A2E20', LETTER = '#F1E6CC';
const HILL_A = '#5C5A8C', HILL_B = '#7C79A8', SCRUB = '#A8876A', STONE = '#A8876A', STONE_DK = '#7D6450';
const DUSK = ['#5A3550', '#7E4257', '#B2585A', '#E08A5A'];
const BLOOD = ['#4A2440', '#7E2E3A', '#C2482E', '#E8763E'];
const DAYGOLD = ['#F2D59A', '#EEC77E', '#E9B866'];
const ROAD = '#B98C5E', ROAD_DK = '#9A7048', DUST = '#E4C79A';
const OFFICE = '#1E1A26', DESK = '#5A3A26', DESK_DK = '#3E2618';

// ---------- local shapes ----------
const glow = (x, y, r, a, col = '255,196,110') => {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${0.8 * a})`); g.addColorStop(0.3, `rgba(${col},${0.3 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
// dusty boulder slope: a band of rounded boulders along a line
function boulders(x0, y0, x1, y1, n, s, col, dk, seed = 1) {
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), x = lerp(x0, x1, k) + (rnd(i + seed) - 0.5) * 60, y = lerp(y0, y1, k) + (rnd(i * 3 + seed) - 0.5) * 40;
    const r = (30 + rnd(i * 7 + seed) * 50) * s;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.1, r * 1.2, r * 0.85, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.8, 0, 0, TAU); ctx.fill();
  }
}
// scrub tufts
function scrub(x, y, s, col = '#6E6A3E') {
  ctx.fillStyle = col; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x + (i - 1.5) * 16 * s, y - 10 * s - (i % 2) * 8 * s, 18 * s, 12 * s, 0, 0, TAU); ctx.fill(); }
}
// Virupachi: small rough-stone hill fort, arched gate (open), low ramparts stepping up a boulder slope; y = gate ground line
function virupachi(x, y, s, o = {}) {
  const dark = o.dark ?? 0, sh = (c) => (dark ? P.mix(c, '#1A1220', dark) : c);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // boulder mound under the fort
  ctx.fillStyle = sh(STONE_DK); ctx.beginPath(); ctx.moveTo(-420, 120); ctx.quadraticCurveTo(-200, -10, 0, 10); ctx.quadraticCurveTo(250, -60, 460, 120); ctx.closePath(); ctx.fill();
  // lower wall + higher rampart stepping right
  const wallPart = (x0, x1, top, bot) => {
    ctx.fillStyle = sh(STONE); ctx.fillRect(x0, top, x1 - x0, bot - top);
    for (let i = x0; i < x1 - 10; i += 44) ctx.fillRect(i, top - 26, 26, 28);
    ctx.strokeStyle = sh(STONE_DK); ctx.lineWidth = 5; ctx.beginPath();
    for (let yy = top + 30, k = 0; yy < bot; yy += 30, k++) { ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); for (let xx = x0 + (k % 2) * 30; xx < x1; xx += 60) { ctx.moveTo(xx, yy); ctx.lineTo(xx + 3, yy + 30); } }
    ctx.stroke();
  };
  wallPart(120, 400, -300, 40);           // upper rampart (behind, higher)
  wallPart(-330, 170, -170, 20);          // gate wall
  ctx.fillStyle = sh(STONE_DK); ctx.fillRect(120, -300, 14, 140);
  // arched gate: dark opening + open doors folded inward
  ctx.fillStyle = sh('#2A1E1A'); ctx.beginPath(); ctx.moveTo(-58, 20); ctx.lineTo(-58, -90); ctx.arc(0, -90, 58, Math.PI, 0); ctx.lineTo(58, 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = sh('#5A3E2A');
  ctx.beginPath(); ctx.moveTo(-58, 20); ctx.lineTo(-58, -100); ctx.lineTo(-30, -112); ctx.lineTo(-30, 14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(58, 20); ctx.lineTo(58, -100); ctx.lineTo(30, -112); ctx.lineTo(30, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = sh(STONE_DK); ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -90, 64, Math.PI, 0); ctx.stroke();
  // bare pole on the upper rampart (no flag)
  if (o.pole !== false) { ctx.fillStyle = sh('#4A3A2E'); ctx.fillRect(300, -520, 9, 200); ctx.beginPath(); ctx.arc(304, -522, 9, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// red-coat soldier (faceless): kit person + white cross-belts; musket carried upright on the shoulder (never aimed)
function redcoat(x, y, s, lt, o = {}) {
  const col = o.col || RED;
  P.person(x, y, s, { col, hat: 'tricorn', pose: o.pose || 'stand', t: lt, gun: o.gun ?? false, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.strokeStyle = o.belt || '#F1EBDD'; ctx.lineWidth = 9; ctx.beginPath();
  ctx.moveTo(-34, -266); ctx.lineTo(36, -158); ctx.moveTo(34, -266); ctx.lineTo(-36, -158); ctx.stroke();
  ctx.fillStyle = o.leg || '#E8E0CC'; ctx.globalAlpha = o.legA ?? 0; ctx.fillRect(-30, -150, 60, 10); ctx.restore();
}
// THE OLD MAN (Gopala Nayak), seen from behind: white veshti + upper cloth, maroon shawl over one shoulder, white hair knot,
// staff ('hand' | 'ground' | false). y = feet. wind 0..1 lifts the shawl end.
function oldMan(x, y, s, lt, o = {}) {
  const wind = o.wind ?? 0.5, stoop = o.stoop ?? 0.07, staff = o.staff ?? 'hand', a = o.a ?? 1;
  ctx.save(); ctx.globalAlpha *= a;
  if (staff === 'ground') { ctx.strokeStyle = STAFF; ctx.lineWidth = 11 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 70 * s, y + 6 * s); ctx.lineTo(x + 300 * s, y - 14 * s); ctx.stroke(); }
  ctx.translate(x, y); ctx.rotate(-stoop * 0.3); ctx.translate(-x, -y);
  // shawl tail behind (drawn first so it sits behind the body when it blows out)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = Math.sin(lt * 3.1) * 0.5 + Math.sin(lt * 5.3) * 0.25;
  ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-40, -270);
  ctx.quadraticCurveTo(-90 - wind * 60, -230 + fl * 20, -110 - wind * 130, -200 - wind * 50 + fl * 30);
  ctx.lineTo(-96 - wind * 110, -160 - wind * 30 + fl * 24); ctx.quadraticCurveTo(-60, -170, -44, -150); ctx.closePath(); ctx.fill();
  ctx.restore();
  P.person(x, y, s, { col: CLOTH, pose: o.pose || 'stand', t: lt, flip: o.flip });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // stooped head forward/down: nape + white hair + knot at the back (we see the back of the head only)
  ctx.fillStyle = NAPE; ctx.fillRect(-16, -296, 32, 26);
  ctx.fillStyle = '#D6CFC2'; ctx.beginPath(); ctx.arc(0, -320, 37, 0, TAU); ctx.fill();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(-6, -356, 18, 14, -0.3, 0, TAU); ctx.fill();
  // shawl across the back from the left shoulder
  ctx.fillStyle = SHAWL; ctx.beginPath(); ctx.moveTo(-42, -276); ctx.quadraticCurveTo(0, -288, 24, -272); ctx.lineTo(44, -196); ctx.lineTo(10, -176); ctx.lineTo(-46, -150); ctx.closePath(); ctx.fill();
  // veshti fold line
  ctx.strokeStyle = 'rgba(120,100,80,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -150); ctx.lineTo(-10, -10); ctx.stroke();
  if (staff === 'hand') { ctx.strokeStyle = STAFF; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(74, -330); ctx.lineTo(84, 4); ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = CLOTH; ctx.beginPath(); ctx.moveTo(42, -258); ctx.lineTo(76, -200); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
// galloping horse + rider, FRONT view (coming at the camera). y = hooves; height ~ 560*s
function riderFront(x, y, s, lt) {
  const g = lt * 13, bob = Math.abs(Math.sin(g)) * 16 * s;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40,20,30,0.35)'; ctx.beginPath(); ctx.ellipse(0, 6 * s, 120 * s, 22 * s, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -bob); ctx.scale(s, s); ctx.lineCap = 'round';
  // hind legs (behind, darker)
  ctx.strokeStyle = HORSE_DK; ctx.lineWidth = 22;
  for (const sd of [-1, 1]) { const lift = Math.max(0, Math.sin(g + (sd > 0 ? 2.2 : 3.6))) * 50; ctx.beginPath(); ctx.moveTo(sd * 58, -230); ctx.lineTo(sd * 66, -110); ctx.lineTo(sd * 62, -lift - 20); ctx.stroke(); }
  // barrel / chest
  ctx.fillStyle = HORSE_DK; ctx.beginPath(); ctx.ellipse(0, -250, 96, 92, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -238, 86, 96, 0, 0, TAU); ctx.fill();
  // rider: red coat torso, white cross belts, faceless head + tricorn, arms to the reins
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-58, -300); ctx.lineTo(-50, -450); ctx.quadraticCurveTo(0, -474, 50, -450); ctx.lineTo(58, -300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#F1EBDD'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-44, -446); ctx.lineTo(46, -316); ctx.moveTo(44, -446); ctx.lineTo(-46, -316); ctx.stroke();
  ctx.fillStyle = '#2A2230'; ctx.fillRect(-58, -318, 116, 16);
  // the plain cream folded letter tucked in the belt, flapping
  ctx.save(); ctx.translate(46, -312); ctx.rotate(-0.3 + Math.sin(lt * 17) * 0.25);
  ctx.fillStyle = LETTER; ctx.fillRect(0, -26, 62, 40); ctx.strokeStyle = 'rgba(120,100,70,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(62, -6); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = RED; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-48, -436); ctx.lineTo(-40, -330); ctx.moveTo(48, -436); ctx.lineTo(40, -330); ctx.stroke();
  ctx.fillStyle = '#5A3A2C'; ctx.beginPath(); ctx.arc(0, -510, 38, 0, TAU); ctx.fill();
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(-70, -528); ctx.lineTo(0, -582); ctx.lineTo(70, -528); ctx.lineTo(0, -546); ctx.closePath(); ctx.fill();
  // forelegs (pumping)
  ctx.strokeStyle = HORSE; ctx.lineWidth = 24;
  for (const sd of [-1, 1]) {
    const ph = Math.sin(g + (sd > 0 ? 0 : Math.PI)), lift = Math.max(0, ph);
    ctx.beginPath(); ctx.moveTo(sd * 40, -200); ctx.lineTo(sd * 46, -110 - lift * 40); ctx.lineTo(sd * (40 - lift * 6), -lift * 120); ctx.stroke();
    ctx.fillStyle = G.ink; ctx.beginPath(); ctx.ellipse(sd * (40 - lift * 6), -lift * 120, 16, 9, 0, 0, TAU); ctx.fill();
  }
  // neck + head pointing at us (foreshortened), mane, ears, reins
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -300, 40, 96, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A3826'; ctx.beginPath(); ctx.ellipse(0, -232, 30, 30, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = HORSE_DK; ctx.fillRect(-10, -400, 20, 40);
  ctx.fillStyle = '#E8DCC4'; ctx.beginPath(); ctx.moveTo(-8, -360); ctx.lineTo(8, -360); ctx.lineTo(12, -250); ctx.lineTo(-12, -250); ctx.closePath(); ctx.fill();
  ctx.fillStyle = HORSE; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 18, -380); ctx.lineTo(sd * 34, -428); ctx.lineTo(sd * 36, -372); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = G.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -330); ctx.lineTo(-30, -250); ctx.moveTo(40, -330); ctx.lineTo(30, -250); ctx.stroke();
  ctx.restore();
}
// galloping horse + rider, SIDE view (moving right). y = hooves; length ~ 300*s
function riderSide(x, y, s, lt) {
  const g = lt * 14, bob = Math.abs(Math.sin(g)) * 10 * s;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = HORSE; ctx.lineWidth = 16;
  const leg = (bx, ph) => { const a = Math.sin(g + ph) * 0.7; ctx.beginPath(); ctx.moveTo(bx, -110); ctx.lineTo(bx + Math.sin(a) * 60, -110 + Math.cos(a) * 55); ctx.lineTo(bx + Math.sin(a * 1.4) * 90, -110 + Math.cos(a) * 105); ctx.stroke(); };
  ctx.strokeStyle = HORSE_DK; leg(-80, 0.9); leg(70, 2.8); ctx.strokeStyle = HORSE; leg(-60, 0); leg(90, 2);
  ctx.fillStyle = HORSE; ctx.beginPath(); ctx.ellipse(0, -140, 120, 50, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(80, -170); ctx.lineTo(150, -250); ctx.lineTo(200, -230); ctx.lineTo(140, -130); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(186, -232, 40, 20, 0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = HORSE_DK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-118, -150); ctx.quadraticCurveTo(-170, -150 + Math.sin(g) * 20, -190, -110); ctx.stroke();
  // rider
  ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-30, -180); ctx.lineTo(10, -300); ctx.lineTo(50, -290); ctx.lineTo(30, -180); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(30, -280); ctx.lineTo(100, -230); ctx.stroke();
  ctx.strokeStyle = '#2A2230'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, -180); ctx.lineTo(30, -120); ctx.stroke();
  ctx.fillStyle = '#5A3A2C'; ctx.beginPath(); ctx.arc(40, -326, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(4, -340); ctx.lineTo(40, -372); ctx.lineTo(80, -342); ctx.closePath(); ctx.fill();
  // flapping letter trailing from the belt
  ctx.save(); ctx.translate(-26, -196); ctx.rotate(-2.6 + Math.sin(lt * 19) * 0.35); ctx.fillStyle = LETTER; ctx.fillRect(0, -16, 50, 32); ctx.restore();
  ctx.restore();
}
// dust puffs trailing from (x, y) toward direction (dx, dy)
function dustTrail(x, y, lt, dx, dy, n, s, col = DUST, a = 0.7) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const k = ((i / n) + lt * 1.6) % 1, r = (20 + k * 70 + rnd(i) * 30) * s;
    ctx.globalAlpha = a * (1 - k);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + dx * k + (rnd(i * 3) - 0.5) * 80 * s, y + dy * k - k * 40 * s, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// big dust burst filling the lower frame
function dustBurst(lt, t0, cx = 540, cy = 1380) {
  const k = (lt - t0) / 1.1; if (k < 0 || k > 1) return;
  ctx.save(); ctx.globalAlpha = (1 - k) * 0.95;
  for (let i = 0; i < 30; i++) {
    const a = -Math.PI * (rnd(i + 2)), v = 200 + rnd(i * 5) * 700;
    const px = cx + Math.cos(a) * v * eo(k) * 1.2, py = cy + Math.sin(a) * v * eo(k) * 0.55 + 40;
    ctx.fillStyle = i % 3 ? DUST : '#CFA676'; ctx.beginPath(); ctx.arc(px, py, (80 + rnd(i * 3) * 140) * (0.5 + eo(k)), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// THE LOW DUSTY ROAD AT DUSK (A s1 framing): rose/plum sky, blue-violet hills, road converging to the horizon
const HZ = 1010;
function lowRoad(lt) {
  P.bg(lt, { bands: DUSK, sun: [540, HZ - 120, 150], sunCol: '#F6B26B', horizon: HZ });
  P.hills(HZ - 70, HILL_B, 2.2, 150); P.hills(HZ - 10, HILL_A, 5.1, 90);
  ctx.fillStyle = SCRUB; ctx.fillRect(-300, HZ, W + 600, H);
  ctx.fillStyle = P.mix(SCRUB, '#5A3550', 0.25); ctx.fillRect(-300, HZ, W + 600, 30);
  ctx.fillStyle = ROAD; ctx.beginPath(); ctx.moveTo(500, HZ); ctx.lineTo(580, HZ); ctx.lineTo(1300, H + 100); ctx.lineTo(-220, H + 100); ctx.closePath(); ctx.fill();
  // ruts streaming toward camera (motion)
  ctx.strokeStyle = ROAD_DK; ctx.lineWidth = 6;
  for (let i = 0; i < 14; i++) {
    const k = ((i / 14) + lt * 0.9) % 1, kk = k * k, yy = HZ + kk * (H - HZ), len = 10 + kk * 160;
    for (const sd of [-1, 1]) { const xx = 540 + sd * (14 + kk * 330); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + sd * len * 0.45, yy + len); ctx.stroke(); }
  }
  for (let i = 0; i < 12; i++) {
    const sd = i % 2 ? 1 : -1, k = ((rnd(i) + lt * 0.5) % 1), kk = k * k;
    scrub(540 + sd * (80 + kk * 700 + rnd(i * 3) * 60), HZ + 6 + kk * (H - HZ), 0.4 + kk * 3, '#6E5A3E');
  }
}

export function buildC(add, cue) {
  const S = (id, at, o, draw) => add({ id, at, ...o, draw });

  // 1 ── line 6: 1801 · red-coat line marches up the boulder slope; push into the open empty gate + bare pole (took) ──
  const t6 = L(6), tTook = Wd('took', 6), tCap = Wd('and', 6) - 0.1;
  S('c_1801', t6, { cam: [540, 900], zoom: 0.03, note: '1801 title; red-coat line (muskets upright) marches up a dusty boulder slope toward the small stone Virupachi fort in dry daylight; on took the camera pushes into the open, empty arched gate, dust drifting out, bare pole on the rampart (no flag)' }, (lt) => {
    const tk = tTook - t6;
    const z = eio(clamp((lt - tk + 0.35) / 0.8));
    P.bg(lt, { bands: DAYGOLD, sun: [200, 360, 120], horizon: 900 });
    ctx.save();
    const gx = 700, gy = 820;    // gate in world coords
    ctx.translate(lerp(gx, 560, z), lerp(gy, 980, z)); ctx.scale(1 + z * 1.4, 1 + z * 1.4); ctx.translate(-gx, -gy);
    P.hills(760, HILL_B, 1.4, 120); P.hills(840, HILL_A, 3.3, 80);
    // the slope: diagonal from lower-left to the fort (upper right)
    ctx.fillStyle = SCRUB; ctx.beginPath(); ctx.moveTo(-300, 1500); ctx.lineTo(380, 980); ctx.lineTo(700, 860); ctx.lineTo(1400, 800); ctx.lineTo(1400, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.mix(SCRUB, '#5A4030', 0.35); ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, 1620); ctx.lineTo(400, 1110); ctx.lineTo(700, 900); ctx.lineTo(1400, 980); ctx.lineTo(1400, H + 300); ctx.closePath(); ctx.fill();
    virupachi(gx, gy, 0.75);
    boulders(-100, 1560, 600, 1000, 9, 1, '#BE9A78', STONE_DK, 3);
    boulders(780, 1150, 1200, 1300, 5, 1.2, '#BE9A78', STONE_DK, 9);
    // the path the troops climb
    ctx.strokeStyle = 'rgba(232,206,160,0.6)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-120, 1640); ctx.quadraticCurveTo(300, 1280, gx, gy + 14); ctx.stroke();
    // marching line along the path (those that reach the gate have gone in)
    for (let i = 0; i < 6; i++) {
      const k = 0.35 + lt * 0.6 - i * 0.08; if (k < 0 || k > 0.96) continue;
      const u = 1 - k, px = u * u * -120 + 2 * u * k * 300 + k * k * gx, py = u * u * 1640 + 2 * u * k * 1280 + k * k * (gy + 14);
      const sc = lerp(0.62, 0.22, k);
      redcoat(px, py, sc, lt + i * 0.13, { pose: 'march', gun: true, flip: false });
    }
    dustTrail(250, 1390, lt, -300, 140, 10, 1.4, DUST, 0.45);
    // dust drifting out of the empty gate after it is taken
    if (z > 0) { ctx.save(); ctx.globalAlpha = z; dustTrail(gx, gy - 10, lt, -160, 30, 8, 0.6, DUST, 0.5); ctx.restore(); }
    ctx.restore();
    P.title('1801', 540, 300, 230, G.cream, { a: 1 - z * 0.25, sc: lerp(0.9, 1, P.inn(lt, 0, 0.5)) });
    P.grain(); P.border();
  });
  cue(t6 + 0.05, 'drum', { gain: 0.5 });

  // 2 ── line 6: captured · old figure from behind, staff on the ground, two red-coats standing either side ──────────
  S('c_captured', tCap, { cam: [540, 980], zoom: 0.04, note: 'the old faceless figure from behind (white veshti, maroon shawl, white hair knot), his staff lying on the dust beside him; two red-coat silhouettes stand on either side, arms at their sides, no weapons pointed, no ropes or chains (CAPTURED)' }, (lt) => {
    const tc = Wd('captured', 6) - tCap;
    P.bg(lt, { bands: ['#EDC27A', '#E3A65E', '#D88A4E'], sun: [540, 520, 170], horizon: 1000 });
    P.hills(880, HILL_B, 4.2, 110); P.hills(960, HILL_A, 0.7, 70);
    ctx.fillStyle = '#B4906C'; ctx.fillRect(-300, 1000, W + 600, H);
    // stone courtyard wall behind
    ctx.fillStyle = STONE; ctx.fillRect(-300, 900, W + 600, 140);
    ctx.strokeStyle = STONE_DK; ctx.lineWidth = 5; ctx.beginPath(); for (let yy = 930; yy < 1040; yy += 34) { ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); } ctx.stroke();
    for (let i = -300; i < W + 300; i += 60) { ctx.fillStyle = STONE; ctx.fillRect(i, 870, 34, 32); }
    ctx.fillStyle = 'rgba(40,24,20,0.25)'; ctx.beginPath(); ctx.ellipse(540, 1400, 420, 60, 0, 0, TAU); ctx.fill();
    const sx = Math.sin(lt * 0.4) * 10;
    redcoat(230 + sx, 1390, 1.05, lt, { col: P.mix(RED, '#3A1E24', 0.45), belt: '#C9BFAE' });
    redcoat(850 - sx, 1390, 1.05, lt, { col: P.mix(RED, '#3A1E24', 0.45), belt: '#C9BFAE', flip: true });
    oldMan(540, 1420, 1.25, lt, { staff: 'ground', wind: 0.05 + 0.05 * Math.sin(lt), stoop: 0.14 });
    dustTrail(-50, 1440, lt, 500, -20, 8, 1.2, DUST, 0.35);
    P.tag('CAPTURED', 540, 300, lt, tc, { size: 72, bg: RED });
    P.grain(); P.border();
  });
  cue(Wd('captured', 6), 'thud', { gain: 0.6 });

  // 3 ── line 7: lamp-lit colonial office desk: blank cream page, empty ink pot, quill unused ────────────────────────
  const t7 = L(7), tExec = Wd('executed', 7) - 0.45, tConf = Wd('confirmed', 7) - 0.1, tIrr = Wd('trial', 7) - 0.15;
  const desk = (lt, page) => {
    ctx.fillStyle = OFFICE; ctx.fillRect(-300, -300, W + 600, H + 600);
    // shuttered window with dusk light slats
    ctx.fillStyle = '#2C2636'; ctx.fillRect(150, 260, 380, 560);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(224,138,90,${0.18 + 0.05 * Math.sin(lt + i)})`; ctx.fillRect(170, 280 + i * 60, 340, 26); }
    const fl = 0.85 + 0.15 * Math.sin(lt * 9) * Math.sin(lt * 5.3);
    glow(800, 840, 760, fl, '255,190,110');
    // desk top (perspective slab)
    ctx.fillStyle = DESK; ctx.beginPath(); ctx.moveTo(-300, 1060); ctx.lineTo(W + 300, 1060); ctx.lineTo(W + 300, 1480); ctx.lineTo(-300, 1480); ctx.closePath(); ctx.fill();
    ctx.fillStyle = DESK_DK; ctx.fillRect(-300, 1480, W + 600, 120);
    ctx.fillStyle = '#120E14'; ctx.fillRect(-300, 1600, W + 600, H);
    // oil lamp (plain glass chimney)
    ctx.fillStyle = '#3A2A1E'; ctx.beginPath(); ctx.ellipse(820, 1120, 70, 20, 0, 0, TAU); ctx.fill(); ctx.fillRect(800, 960, 40, 160);
    ctx.fillStyle = 'rgba(255,230,180,0.35)'; ctx.beginPath(); ctx.ellipse(820, 900, 46, 90, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFD98A'; ctx.beginPath(); ctx.ellipse(820, 910 - fl * 6, 12, 26 * fl, 0, 0, TAU); ctx.fill();
    // empty ink pot + resting quill
    ctx.fillStyle = '#1C1A22'; ctx.beginPath(); ctx.roundRect(610, 1100, 90, 80, 14); ctx.fill(); ctx.fillStyle = '#3A3644'; ctx.fillRect(630, 1088, 50, 16);
    ctx.save(); ctx.translate(560, 1240); ctx.rotate(-0.35);
    ctx.fillStyle = '#EDE3CC'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(120, -40, 260, -20); ctx.quadraticCurveTo(130, 10, 0, 0); ctx.fill();
    ctx.strokeStyle = '#8A7A60'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, 6); ctx.lineTo(250, -18); ctx.stroke(); ctx.restore();
    if (page) page();
  };
  const blankPage = (x, y, rot = -0.06) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-170 + 12, -110 + 14, 340, 230);
    ctx.fillStyle = LETTER; ctx.beginPath(); ctx.moveTo(-170, -110); ctx.lineTo(170, -110); ctx.lineTo(176, 118); ctx.lineTo(-166, 120); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  S('c_desk', t7, { cam: [420, 1150], zoom: 0.05, note: 'lamp-lit colonial office desk at dusk: a blank cream page, an empty ink pot, a quill resting unused, lamp flicker, slow push (HISTORIAN K. RAJAYYAN small tag)' }, (lt) => {
    desk(lt, () => blankPage(300, 1260));
    // drifting dust motes in the lamp light
    for (let i = 0; i < 18; i++) { const x = 500 + rnd(i) * 520 + Math.sin(lt * 0.7 + i) * 30, y = 600 + ((rnd(i * 3) * 600 + lt * 30) % 600); ctx.fillStyle = 'rgba(255,220,170,0.45)'; ctx.fillRect(x, y, 4, 4); }
    P.tag('HISTORIAN K. RAJAYYAN', 540, 300, lt, Wd('rajayyan', 7) - t7, { size: 44, bg: SHAWL });
    P.grain(); P.border();
  });
  cue(Wd('rajayyan', 7), 'tock', { gain: 0.4 });

  // 4 ── line 7: executed · dusk, Virupachi small on its hill, crow leaves the rampart; pan right to the tiny rider (BEFORE)
  const tBef = Wd('before', 7);
  S('c_dusk_road', tExec, { cam: [540, 900], zoom: 0.03, note: 'dusk, blood-orange sky: Virupachi small on its hill, one crow flies off the rampart (EXECUTED, quiet); on before the camera pans right along a long empty dusty road to the rider, tiny, still far from the hills, cream letter flapping (BEFORE)' }, (lt) => {
    const te = Wd('executed', 7) - tExec, tb = tBef - tExec;
    const pan = eio(clamp((lt - tb + 0.35) / 0.9)) * 980;
    P.bg(lt, { bands: BLOOD, sun: [700 - pan * 0.15, 900, 160], sunCol: '#F4A35A', horizon: 1000 });
    ctx.save(); ctx.translate(-pan * 0.14, 0); P.hills(900, P.mix(HILL_B, '#7E2E3A', 0.35), 1.7, 140); ctx.restore();
    ctx.save(); ctx.translate(-pan * 0.26, 0); P.hills(980, P.mix(HILL_A, '#3A1E30', 0.4), 4.4, 90); ctx.restore();
    ctx.save(); ctx.translate(-pan, 0);
    // the fort's hill (left), plain below, long road running right
    ctx.fillStyle = '#5E3A3A'; ctx.beginPath(); ctx.moveTo(-200, 1100); ctx.quadraticCurveTo(140, 760, 520, 1100); ctx.closePath(); ctx.fill();
    virupachi(300, 880, 0.42, { dark: 0.45 });
    ctx.fillStyle = '#8A5A44'; ctx.fillRect(-300, 1060, 2600, 900);
    ctx.fillStyle = '#A26E4E'; ctx.beginPath(); ctx.moveTo(380, 1110); ctx.lineTo(2400, 1180); ctx.lineTo(2400, 1260); ctx.lineTo(380, 1130); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 14; i++) scrub(rnd(i) * 2200, 1200 + rnd(i * 3) * 300, 1 + rnd(i * 5), '#5A3A30');
    // crow: flies off the rampart after 'executed'
    const ck = clamp((lt - te) / 2.2);
    if (lt > te - 0.4) {
      const bx = 410 + ck * 560, by = 670 - ck * 380 - Math.sin(ck * 3) * 40, fl = Math.sin(lt * 16) * (ck > 0 ? 1 : 0.15);
      ctx.fillStyle = '#16101A'; ctx.beginPath(); ctx.ellipse(bx, by, 22, 10, -0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 40, by - 30 * fl - 6); ctx.lineTo(bx + 4, by - 4); ctx.lineTo(bx + 40, by - 30 * fl - 6); ctx.lineTo(bx + 10, by + 2); ctx.closePath(); ctx.fill();
    }
    // the rider, tiny, far along the road, moving right
    const rx = 1500 + lt * 40, ry = 1150 + (rx - 380) * 0.035 + 30;
    dustTrail(rx - 30, ry - 10, lt, -260, -20, 10, 0.35, DUST, 0.7);
    riderSide(rx, ry, 0.28, lt);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - clamp((lt - tb + 0.4) / 0.4); P.tag('EXECUTED', 540, 300, lt, te, { size: 70, bg: '#3A1E24' }); ctx.restore();
    P.tag('BEFORE', 540, 300, lt, tb, { size: 80, bg: RED });
    P.grain(); P.border();
  });
  cue(Wd('executed', 7), 'rumble', { gain: 0.45 });
  cue(tBef, 'drum', { gain: 0.45 });

  // 5 ── line 7: confirmed · the blank letter flutters at the belt; the sun drops below the hills (NOT CONFIRMED) ─────
  S('c_letter', tConf, { cam: [540, 950], zoom: 0.04, note: 'close: the plain cream folded letter (blank, no seal) fluttering at the red coat belt as the rider gallops, dust streaming; behind, the dusk sun drops below the blue-violet hills (NOT CONFIRMED)' }, (lt, d) => {
    const sy = lerp(760, 1060, eio(clamp(lt / (d * 0.95))));
    P.bg(lt, { bands: [P.mix(BLOOD[0], '#2A1A34', lt / d), P.mix(BLOOD[1], '#4A2440', lt / d), BLOOD[2], BLOOD[3]], sun: [760, sy, 150], sunCol: '#F4A35A', horizon: 1000 });
    P.hills(960, HILL_B, 2.9, 110); P.hills(1010, HILL_A, 6.1, 70);
    ctx.fillStyle = '#7A4A3C'; ctx.fillRect(-300, 1040, W + 600, H);
    // ground streaking past
    ctx.strokeStyle = '#94604A'; ctx.lineWidth = 8;
    for (let i = 0; i < 16; i++) { const x = W + 200 - ((rnd(i) * 1600 + lt * 1500) % 1600), y = 1080 + rnd(i * 3) * 500; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y); ctx.stroke(); }
    const bob = Math.abs(Math.sin(lt * 13)) * 14;
    ctx.save(); ctx.translate(0, -bob);
    // red coat flank + belt filling the lower-left (no face)
    ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(-300, 900); ctx.quadraticCurveTo(200, 860, 420, 980); ctx.lineTo(470, 1500); ctx.lineTo(-300, 1500); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#F1EBDD'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-100, 880); ctx.lineTo(420, 1250); ctx.stroke();
    ctx.fillStyle = HORSE; ctx.beginPath(); ctx.moveTo(-300, 1250); ctx.quadraticCurveTo(300, 1230, 620, 1330); ctx.lineTo(700, 1600); ctx.lineTo(-300, 1600); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = HORSE_DK; ctx.lineWidth = 12; ctx.beginPath(); for (let i = 0; i < 6; i++) { const mx = 380 + i * 40; ctx.moveTo(mx, 1290 + i * 10); ctx.quadraticCurveTo(mx - 60, 1250 + Math.sin(lt * 14 + i) * 16, mx - 130, 1270 + i * 8); } ctx.stroke();
    ctx.fillStyle = '#2A2230'; ctx.fillRect(-300, 1180, 790, 80);
    ctx.fillStyle = '#C9A24A'; ctx.fillRect(330, 1186, 64, 68); ctx.fillStyle = '#2A2230'; ctx.fillRect(346, 1200, 32, 40);
    // the letter tucked in the belt, fluttering hard (blank)
    ctx.save(); ctx.translate(260, 1220); ctx.rotate(-0.5 + Math.sin(lt * 15) * 0.12 + Math.sin(lt * 23) * 0.06);
    const fl = Math.sin(lt * 21) * 24;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(14, -160, 300, 190);
    ctx.fillStyle = LETTER; ctx.beginPath(); ctx.moveTo(0, -170); ctx.lineTo(300, -170 + fl); ctx.lineTo(300, 10 + fl * 0.6); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,110,70,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(300, -76 + fl * 0.8); ctx.stroke();
    ctx.restore(); ctx.restore();
    dustTrail(900, 1440, lt, 300, -60, 10, 1.2, DUST, 0.4);
    P.tag('NOT CONFIRMED', 540, 300, lt, Wd('confirmed', 7) - tConf + 0.1, { size: 66, bg: SHAWL });
    P.grain(); P.border();
  });
  cue(Wd('confirmed', 7), 'whoosh', { gain: 0.45 });

  // 6 ── line 7: irregular · back on the desk: the blank page crumples by itself into a ball and rolls off ───────────
  S('c_crumple', tIrr, { cam: [420, 1150], zoom: 0.04, note: 'the same lamp-lit desk: the blank cream page crumples slowly into a ball by itself and rolls off the edge of the desk (IRREGULAR)' }, (lt, d) => {
    const ti = Wd('irregular', 7) - tIrr;
    const c = eio(clamp((lt - 0.15) / 0.9)), roll = eo(clamp((lt - 1.05) / 0.8)), fall = clamp((lt - 1.65) / 0.4);
    desk(lt, () => {
      if (c < 0.98) {
        // page shrinking + wrinkling toward a ball
        ctx.save(); ctx.translate(lerp(300, 330, c), lerp(1260, 1250, c)); ctx.rotate(-0.06 + c * 0.6);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(10, 20, lerp(180, 60, c), lerp(120, 40, c), 0, 0, TAU); ctx.fill();
        ctx.fillStyle = P.mix(LETTER, '#D8C8A4', c); ctx.beginPath();
        const n = 22; for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU, sq = Math.abs(Math.cos(a)) > 0.7 ? 1 : 1;
          const bx = Math.cos(a), by = Math.sin(a), rect = 1 / Math.max(Math.abs(bx) / 170, Math.abs(by) / 115);
          const r = lerp(rect, 64, c) * (1 + (rnd(i * 3.3) - 0.5) * 0.45 * c) * sq;
          ctx.lineTo(bx * r, by * r);
        } ctx.closePath(); ctx.fill();
        if (c > 0.1) { ctx.strokeStyle = `rgba(140,110,70,${0.5 * c})`; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = rnd(i) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * lerp(150, 50, c), Math.sin(a) * lerp(100, 50, c)); } ctx.stroke(); }
        ctx.restore();
      } else {
        // the ball rolls left off the desk edge
        const bx = lerp(330, -40, roll) - fall * 40, by = 1250 - (roll > 0 ? Math.abs(Math.sin(roll * 9)) * 10 : 0) + fall * fall * 500;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(-roll * 9);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(8, 50, 60, 14, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#D8C8A4'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = 64 * (1 + (rnd(i * 3.3) - 0.5) * 0.4); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(140,110,70,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = rnd(i) * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); } ctx.stroke();
        ctx.restore();
      }
    });
    P.tag('IRREGULAR', 540, 300, lt, ti, { size: 78, bg: RED });
    P.grain(); P.border();
  });
  cue(Wd('irregular', 7), 'thud', { gain: 0.55 });

  // 7 ── line 8: a wall calendar of blank pages flutters, pages blow away into the dark (DATE? / UNCLEAR) ───────────
  const t8 = L(8), tSev = Wd('seventy', 8) - 0.1;
  S('c_calendar', t8, { cam: [540, 860], zoom: 0.04, note: 'dark plaster wall, a plain wall calendar of blank cream pages on a nail: the pages lift, flutter and blow away one by one into the dark (DATE? / UNCLEAR)' }, (lt) => {
    P.night(lt);
    ctx.fillStyle = '#2A2434'; ctx.fillRect(-300, -300, W + 600, H + 600);
    glow(540, 760, 700, 0.55, '224,160,110');
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 10; i++) ctx.fillRect(rnd(i) * W, rnd(i * 3) * H, 200, 3);
    const cx = 540, cy = 520;
    // nail + backing board
    ctx.fillStyle = '#4A3A2E'; ctx.fillRect(cx - 230, cy, 460, 40); ctx.fillStyle = '#1C1A22'; ctx.beginPath(); ctx.arc(cx, cy + 20, 10, 0, TAU); ctx.fill();
    const pageAt = (k, idx) => {   // k = flight progress 0..1 (0 = still on the calendar)
      ctx.save();
      const wob = Math.sin(lt * 7 + idx) * 0.04 * (1 - k);
      const px = cx + k * (500 + rnd(idx) * 300) * (idx % 2 ? 1 : -0.6) + Math.sin(k * 6 + idx) * 80 * k, py = cy + 40 + k * (-200 + rnd(idx * 2) * 600);
      ctx.translate(px, py); ctx.rotate(wob + k * (idx % 2 ? 2.4 : -2) ); ctx.scale(1 - k * 0.5, (1 - k * 0.5) * Math.cos(k * 5 + idx * 0.3) * 0.9 + 0.1 * (1 - k));
      ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-210 + 10, 12, 420, 560);
      ctx.fillStyle = idx % 2 ? LETTER : '#E9DCBE'; ctx.fillRect(-210, 0, 420, 560);
      ctx.fillStyle = '#9C5A3C'; ctx.fillRect(-210, 0, 420, 70);
      ctx.restore();
    };
    // the base page stays; 6 pages above it blow off in turn
    pageAt(0, 0);
    for (let i = 6; i >= 1; i--) { const t0 = 0.15 + (6 - i) * 0.28; const k = clamp((lt - t0) / 1.3); pageAt(eio(k), i); }
    P.tag('DATE?', 300, 1250, lt, Wd('date', 8) - t8, { size: 80, bg: SHAWL });
    P.tag('UNCLEAR', 720, 1370, lt, Wd('unclear', 8) - t8, { size: 64, bg: '#55606E', rot: 0.04 });
    P.grain(); P.border();
  });
  cue(t8 + 0.1, 'whoosh', { gain: 0.45 });

  // 8 ── line 8: seventy three · old figure walks away up a misty dusk path, fades; only the staff marks stay ───────
  S('c_mist', tSev, { cam: [540, 900], zoom: 0.04, note: 'dusk misty hill path winding up between blue-violet ridges: the old figure walks away from camera with his staff, smaller and smaller, and fades into the mist; only the little staff marks in the dust remain (73 / FORGOTTEN)' }, (lt, d) => {
    const tf = Wd('forgotten', 8) - tSev;
    P.bg(lt, { bands: ['#5A4560', '#7A5E78', '#A07E8C', '#C29C98'], sun: [720, 640, 110], sunCol: '#F0C8A0', horizon: 1000 });
    P.hills(760, '#8A86AE', 3.1, 150); P.hills(880, HILL_B, 1.3, 120); P.hills(1000, HILL_A, 5.2, 90);
    ctx.fillStyle = '#8C7468'; ctx.fillRect(-300, 1080, W + 600, H);
    // path winding up from the bottom to the ridge
    const path = (k) => [540 + Math.sin(k * 5.2) * lerp(260, 30, k), lerp(1700, 980, Math.pow(k, 0.7))];
    ctx.strokeStyle = '#B49A80'; ctx.lineCap = 'round';
    for (let i = 0; i < 40; i++) { const k0 = i / 40, k1 = (i + 1) / 40, a = path(k0), b = path(k1); ctx.lineWidth = lerp(150, 14, k0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    boulders(80, 1400, 260, 1150, 4, 1, '#A08070', '#6E5650', 5); boulders(820, 1450, 1000, 1180, 4, 1, '#A08070', '#6E5650', 8);
    // walker progress up the path
    const k = lerp(0.12, 0.62, eio(clamp(lt / (d * 0.95))));
    // staff marks left behind
    ctx.fillStyle = '#5E4A3E';
    for (let i = 0; i < 30; i++) { const kk = 0.02 + i * 0.02; if (kk > k - 0.01) break; const [mx, my] = path(kk); const s2 = lerp(1, 0.2, kk); ctx.beginPath(); ctx.ellipse(mx + 30 * s2, my, 7 * s2, 4 * s2, 0, 0, TAU); ctx.fill(); }
    const [wx, wy] = path(k), ws = lerp(0.9, 0.12, Math.pow(k, 0.6));
    const fade = 1 - clamp((lt - tf + 0.6) / 1.3);
    oldMan(wx, wy, ws, lt, { pose: 'march', staff: 'hand', wind: 0.4, a: fade });
    // mist bands drifting across
    for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(232,220,224,${0.2 + 0.06 * i})`; const y = 820 + i * 60, x = ((lt * (30 + i * 10) + i * 300) % 1600) - 600; ctx.beginPath(); ctx.ellipse(x + 400, y, 700, 50, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 900, y + 20, 700, 50, 0, 0, TAU); ctx.fill(); }
    P.title('73', 540, 330, 220, G.cream, { a: P.inn(lt, 0.05, 0.4) * (1 - clamp((lt - tf + 0.3) / 0.4) * 0.6) });
    P.tag('FORGOTTEN', 540, 560, lt, tf, { size: 72, bg: '#55606E' });
    P.grain(); P.border();
  });
  cue(Wd('forgotten', 8), 'swell', { gain: 0.5 });

  // 9 ── line 9: continuity map 10 / 38, next stop Pudukkottai (no captions) ────────────────────────────────────────
  S('c_map', L(9) - 0.05, { nocap: true, zoom: 0.02, note: 'continuity: TN district map, Dindigul paints in, 10 / 38, next stop Pudukkottai (captions off)' }, (lt, d) => {
    drawContinuity(ctx, TNS.TN, { ep: 10, lt, d });
  });
  cue(L(9) + 0.4, 'sparkle', { gain: 0.45 });

  // 10 ── line 10: dusk on the rampart: old figure with his staff, shawl lifting (REBEL? DIPLOMAT? FEARED?), arrow down ──
  const t10 = L(10), tAnd = Wd('and', 10);
  S('c_rampart', t10, { cam: [540, 1000], zoom: 0.04, note: 'dusk on the Virupachi rampart: the old figure from behind with his staff looks out over the blue-violet hills, maroon shawl lifting in the wind (REBEL? / DIPLOMAT? / FEARED?), arrow down to the captions on below' }, (lt) => {
    const o = (w) => Wd(w, 10) - t10;
    P.bg(lt, { bands: DUSK, sun: [300, 900, 140], sunCol: '#F6B26B', horizon: 1000 });
    ctx.save(); ctx.translate(Math.sin(lt * 0.3) * 20, 0);
    P.hills(880, HILL_B, 2.6, 140); P.hills(980, HILL_A, 4.8, 100); P.hills(1080, P.mix(HILL_A, '#2A1E34', 0.35), 0.9, 70);
    ctx.restore();
    // rampart top (stone, crenellated) in the foreground
    ctx.fillStyle = STONE; ctx.fillRect(-300, 1240, W + 600, H);
    for (let i = -300; i < W + 300; i += 120) ctx.fillRect(i, 1180, 70, 70);
    ctx.strokeStyle = STONE_DK; ctx.lineWidth = 6; ctx.beginPath();
    for (let yy = 1290, k = 0; yy < 1700; yy += 50, k++) { ctx.moveTo(-300, yy); ctx.lineTo(W + 300, yy); for (let xx = -300 + (k % 2) * 50; xx < W + 300; xx += 100) { ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 50); } }
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,53,80,0.35)'; ctx.fillRect(-300, 1240, W + 600, 30);
    oldMan(560, 1250, 1.45, lt, { staff: 'hand', wind: 0.6 + 0.4 * Math.sin(lt * 1.3), stoop: 0.09 });
    // drifting dust in the wind
    for (let i = 0; i < 16; i++) { const x = ((rnd(i) * 1300 + lt * 160) % 1300) - 110, y = 700 + rnd(i * 3) * 600; ctx.fillStyle = 'rgba(240,210,170,0.45)'; ctx.beginPath(); ctx.arc(x, y, 4 + rnd(i) * 5, 0, TAU); ctx.fill(); }
    const fadeT = 1 - clamp((lt - o('below') + 0.2) / 0.3) * 0.55;
    ctx.save(); ctx.globalAlpha = fadeT;
    P.tag('REBEL?', 270, 280, lt, o('rebel'), { size: 68, bg: SHAWL });
    P.tag('DIPLOMAT?', 760, 420, lt, o('diplomat'), { size: 64, bg: '#55606E', rot: 0.04 });
    P.tag('FEARED?', 330, 580, lt, o('feared'), { size: 64, bg: RED });
    ctx.restore();
    const ap = eo(clamp((lt - o('below')) / 0.4));
    if (ap > 0) P.arrow(880, 1060, 880, 1430, ap, G.cream, 20);
    P.grain(); P.border();
  });
  cue(t10 + 0.05, 'whoosh', { gain: 0.35 });

  // 11 ── LOOP: same low dusty road at dusk as A s1; rider gallops toward camera; dust burst on 'rider' ────────────
  const tRider = Wd('rider', 10);
  S('c_loop', tAnd, { cam: [540, 1100], zoom: 0.06, note: 'LOOP: A s1 framing: low camera on the dusty hill road at dusk (rose/plum sky, blue-violet hills), the rider gallops toward camera with the cream letter at his belt, dust burst + red flash + shake on rider -> back to frame 0' }, (lt) => {
    const tr = tRider - tAnd;
    const [sx, sy] = P.shk(lt, tr, 22, 0.5);
    ctx.save(); ctx.translate(sx, sy);
    lowRoad(lt);
    // rider approaching: tiny at the horizon -> large at the burst, keeps coming
    const k = clamp(lt / (tr + 1.6)), kk = Math.pow(k, 1.6);
    const ry = lerp(HZ + 30, 1560, kk), rs = lerp(0.12, 1.25, kk);
    dustTrail(540, ry - 40 * rs, lt, 0, -220 * rs, 12, rs * 1.3, DUST, 0.55);
    riderFront(540 + Math.sin(lt * 1.7) * 20 * rs, ry, rs, lt);
    dustBurst(lt, tr, 540, Math.min(1500, ry));
    ctx.restore();
    // blood-red flash on the burst
    P.flash(0.5 * (1 - clamp((lt - tr) / 0.3)) * (lt >= tr ? 1 : 0), '#9A1E22');
    P.grain(); P.border();
  });
  cue(tAnd + 0.05, 'drum', { gain: 0.5 });
  cue(tRider, 'thud', { gain: 0.8 });
}
