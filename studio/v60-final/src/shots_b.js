// Part B: lines 4-6 + silent beat (L(4)=14.922 .. L(7)=25.809).  AAZHI 38 #28 Cuddalore (siege of Cuddalore, June 1783).
// b1-stuart  violet-rose dusk: faceless Stuart (red coat, gold epaulettes + sash, tricorn) from BEHIND on a foreground dune,
//            brass spyglass raised toward the ochre redoubt + the fort beyond, tiny pale blue-white sentries pacing the walls
//            (JAMES STUART, FRENCH FORT).
// b2-dawn    blood-red dawn, side view: three ranks of red-coats and white-jama sepoys advance left->right across the sand toward
//            the redoubt; its gun ports flash, smoke rolls back over the ranks, shake on each salvo (13 JUNE 1783, DAWN ATTACK).
// b3-cost    grey-gold light after the attack: a perspective field of EMPTY HATS + dropped muskets in long rows before the
//            smoking redoubt; the camera cranes up so the rows multiply toward the horizon; two faceless men carry a covered
//            stretcher away in the distance (900+, KILLED OR WOUNDED). SILENT BEAT 24.81-25.81: no cues/tags, only smoke drift
//            and the foam line of the far sea breathing.
// The NEWS TRACKER stays on top in every shot; its ship creeps 0.35 -> 0.85 across L(4)..L(7).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, seg, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { C, coastBg, redoubt, hat, musket, tracker, smoke } from './shots_a.js';

// ---------- episode colour code (local copies of ART.md hexes) ----------
const RED = '#B23A32', REDD = '#86271F', GOLD = '#E9B23C', FRENCH = '#DDE3EE', NAVY = '#2C3E66', JAMA = '#ECE6D6', JAMAD = '#C9C1AE';
const INK = '#2A2420', BOOT = '#1F1A18', BRASS = '#C99A3C', BRASSHI = '#F1D27A', BREECH = '#E8DCC0';
const SAND = '#E8D3A2', SANDD = '#CDB27C', SEA = '#2F7F95', SEAD = '#1D4F66', FOAM = '#EEF3EA';
const DAWN = ['#E0553A', '#F08A4B', '#F6C27A'];
const DUSK = ['#3B3560', '#6E4A72', '#B86A6E', '#E99A72', '#F3C38A'];
const ASH = ['#B7AE9E', '#CDBF9F', '#DCC9A0', '#E7D6A8'];
const SMOKE1 = '#B9AFA2', SMOKE2 = '#8F877C';

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function oval(x, y, rx, ry, col, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function stroke(pts, col, w) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function wash(col, a, y0 = -300, y1 = H + 300) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, y0, W + 600, y1 - y0); ctx.restore(); }
const smooth = (k) => k * k * (3 - 2 * k);
// the news tracker's ship progress as a pure function of film time (0.35 at L4 -> 0.85 near L7)
const trackP = (t) => lerp(0.35, 0.85, smooth(clamp((t - L(4)) / (L(7) - 0.4 - L(4)))));

// a faceless side-view soldier facing right (feet at y, ~300*s tall). kind: 'brit' | 'sepoy' | 'french'
function soldier(x, y, s, o = {}) {
  const kind = o.kind || 'brit', t = o.t || 0, march = o.pose === 'march', st = march ? Math.sin(t * 7.5) : 0;
  const coat = kind === 'brit' ? RED : kind === 'french' ? FRENCH : JAMA;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.translate(0, march ? -Math.abs(Math.cos(t * 7.5)) * 6 : 0);
  // legs (back leg first)
  ctx.strokeStyle = kind === 'sepoy' ? JAMAD : INK; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(-6, -130); ctx.lineTo(-6 - st * 34, 0); ctx.stroke();
  ctx.strokeStyle = kind === 'sepoy' ? JAMA : INK;
  ctx.beginPath(); ctx.moveTo(6, -130); ctx.lineTo(6 + st * 34, 0); ctx.stroke();
  // body: coat with tails / long jama
  if (kind === 'sepoy') poly([[-34, -262], [30, -262], [48, -92], [-50, -92]], coat);
  else {
    poly([[-36, -264], [30, -264], [36, -150], [-40, -150]], coat);
    poly([[-40, -156], [-14, -156], [-30, -98], [-58, -104]], kind === 'brit' ? REDD : '#C3CBDA'); // coat tail
  }
  if (kind === 'brit') { stroke([[-30, -258], [28, -160]], FOAM, 9); stroke([[24, -258], [-34, -160]], FOAM, 9); }
  if (kind === 'sepoy') { ctx.fillStyle = JAMAD; ctx.fillRect(-38, -168, 74, 12); }
  // arms holding the musket at the port, bayonet forward-up
  const ang = o.aim ? -0.08 : -0.85;
  ctx.save(); ctx.translate(14, -196); ctx.rotate(ang);
  ctx.fillStyle = '#4A3226'; ctx.fillRect(-60, -6, 150, 12); ctx.fillStyle = INK; ctx.fillRect(40, -4, 120, 8);
  ctx.strokeStyle = '#9A9A94'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(160, 0); ctx.lineTo(205, 0); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = coat; ctx.lineWidth = 22; stroke([[-10, -250], [22, -200], [60, -230]], coat, 22);
  if (kind === 'french') { disc(60, -230, 12, NAVY); }
  // head (faceless) + hat
  disc(4, -296, 32, INK);
  if (kind === 'sepoy') { oval(2, -322, 38, 20, JAMA); oval(2, -330, 30, 14, JAMAD); }
  else { poly([[-50, -318], [-20, -352], [26, -350], [56, -318], [8, -326]], BOOT); }
  ctx.restore();
}

// Stuart from BEHIND, a little turned to the left, spyglass raised (feet at y, ~300*s tall)
function stuart(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fl = Math.sin(lt * 2.1) * 4;
  // boots + breeches
  ctx.fillStyle = BOOT; ctx.fillRect(-36, -112, 28, 112); ctx.fillRect(10, -112, 28, 112);
  ctx.fillStyle = BREECH; ctx.fillRect(-36, -150, 28, 40); ctx.fillRect(10, -150, 28, 40);
  // coat: back panel + tails with a centre vent, wind flutter
  poly([[-52, -272], [52, -272], [64 + fl, -92], [4, -100], [-4, -100], [-66 + fl, -92]], RED);
  poly([[-4, -190], [4, -190], [4, -100], [-4, -100]], REDD);
  poly([[50, -272], [64 + fl, -92], [40 + fl, -96], [38, -250]], REDD);
  // gold sash across the back + waist band
  stroke([[-44, -262], [42, -176]], GOLD, 13);
  ctx.fillStyle = GOLD; ctx.fillRect(-54, -184, 108, 10);
  // left arm (screen right) folded behind the back
  stroke([[48, -258], [58, -196], [16, -176]], RED, 26); disc(16, -176, 11, BREECH);
  // right arm (screen left) raised to the eye with the spyglass
  stroke([[-48, -258], [-80, -236], [-66, -298]], RED, 26);
  disc(-66, -300, 11, BREECH);
  // head from behind (dark hair, tied queue), collar
  ctx.fillStyle = REDD; ctx.fillRect(-26, -282, 52, 14);
  disc(-4, -312, 33, INK);
  stroke([[-2, -296], [2, -268]], BOOT, 9);
  // spyglass: from the eye forward-left, telescoping, glinting lens
  stroke([[-34, -312], [-118, -296]], BRASS, 18);
  stroke([[-116, -296], [-190, -282]], BRASS, 13);
  stroke([[-40, -311], [-114, -297]], BRASSHI, 4);
  ctx.fillStyle = '#8E6A26'; ctx.save(); ctx.translate(-116, -296); ctx.rotate(-0.19); ctx.fillRect(-3, -11, 6, 22); ctx.restore();
  disc(-190, -282, 7, BRASSHI);
  // tricorn from behind with gold lace edge
  poly([[-70, -330], [-30, -366], [22, -368], [64, -334], [-4, -342]], BOOT);
  stroke([[-70, -330], [-4, -342], [64, -334]], GOLD, 4);
  // epaulettes with fringe
  for (const sx of [-1, 1]) {
    oval(sx * 50, -270, 24, 10, GOLD);
    for (let i = -2; i <= 2; i++) stroke([[sx * 50 + i * 8, -264], [sx * 50 + i * 8, -250]], GOLD, 3);
  }
  ctx.restore();
}

// two faceless bearers carrying a covered stretcher, walking left (y = feet, ~300*s tall)
function stretcher(x, y, s, lt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = Math.sin(lt * 5);
  for (const bx of [-150, 150]) {
    const ss = bx < 0 ? st : -st;
    ctx.save(); ctx.translate(bx, -Math.abs(Math.cos(lt * 5)) * 5);
    stroke([[-6, -130], [-6 + ss * 28, 0]], INK, 26); stroke([[6, -130], [6 - ss * 28, 0]], INK, 26);
    poly([[-34, -262], [34, -262], [38, -150], [-38, -150]], RED);
    poly([[14, -156], [38, -156], [56, -104], [30, -98]], REDD);
    stroke([[0, -250], [bx < 0 ? 40 : -40, -175]], RED, 22);
    disc(0, -296, 32, INK); poly([[-56, -318], [-26, -352], [20, -350], [50, -318], [-8, -326]], BOOT);
    ctx.restore();
  }
  // poles + covered figure (cream blanket, rounded head shape, no features)
  stroke([[-210, -170], [210, -170]], '#5A3E2A', 10);
  poly([[-120, -176], [120, -176], [110, -206], [-80, -214]], JAMA);
  oval(-104, -200, 26, 20, JAMAD);
  ctx.restore();
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6);

  // ================= b1: Stuart surveys the French fort at dusk =================
  const tJames = Wd('James', 4) - b1, tFort = Wd('fort', 4) - b1;
  cue(b1 + tJames - 0.05, 'drum', { gain: 0.12 });
  add({ id: 'b1-stuart', at: b1, cam: [420, 980], zoom: 0.035, note: 'violet-rose dusk: faceless Stuart (red coat, gold epaulettes + sash, tricorn) from behind on a foreground dune raises a brass spyglass toward the ochre redoubt and the fort beyond, tiny pale blue-white sentries pace the walls (JAMES STUART, FRENCH FORT)', draw: (lt, d, t) => {
    coastBg(lt, { sky: DUSK, sun: [170, 880, 78], y: 940, shore: 1000, palms: true, pan: lt * 6 });
    // the fort beyond (hazy) and the nearer redoubt
    redoubt(250, 1048, 0.42, lt, { tint: ['#8A6A80', 0.38], smoke: 0.15 });
    redoubt(470, 1130, 0.62, lt, { tint: ['#B86A6E', 0.18] });
    // sentries pacing the wall tops
    for (let i = 0; i < 3; i++) {
      const bx = 160 + i * 90 + Math.sin(lt * 0.7 + i * 2) * 18;
      soldier(bx, 1048 - 300 * 0.42 + 6, 0.075, { kind: 'french', flip: Math.cos(lt * 0.7 + i * 2) < 0 });
    }
    for (let i = 0; i < 3; i++) {
      const bx = 330 + i * 130 + Math.sin(lt * 0.6 + i * 1.3) * 26;
      soldier(bx, 1130 - 300 * 0.62 + 8, 0.11, { kind: 'french', flip: Math.cos(lt * 0.6 + i * 1.3) < 0 });
    }
    // foreground dune Stuart stands on
    poly([[-300, 1330], [200, 1360], [520, 1330], [760, 1302], [1000, 1318], [W + 300, 1340], [W + 300, H + 300], [-300, H + 300]], '#B99766');
    poly([[-300, 1410], [300, 1420], [700, 1396], [W + 300, 1412], [W + 300, H + 300], [-300, H + 300]], '#A6835A');
    for (let i = 0; i < 9; i++) { const gx = 40 + i * 120 + rnd(i) * 50, gy = 1330 + rnd(i + 3) * 30; stroke([[gx, gy], [gx - 10 + Math.sin(lt * 1.6 + i) * 4, gy - 34]], '#3E5A3C', 5); stroke([[gx + 8, gy], [gx + 18 + Math.sin(lt * 1.6 + i) * 4, gy - 26]], '#3E5A3C', 5); }
    stuart(800, 1350, 1.8, lt);
    // a small glint on the spyglass lens
    glow(800 - 190 * 1.8, 1350 - 282 * 1.8, 34 + Math.sin(lt * 3) * 6, '246,214,140', 0.55);
    P.tag('JAMES STUART', 700, 330, lt, tJames, { bg: RED, size: 66 });
    P.tag('FRENCH FORT', 300, 760, lt, tFort, { bg: NAVY, size: 58, rot: 0.03 });
    tracker(lt, trackP(t));
    P.vignette(0.32); P.grain(); P.border();
  } });

  // ================= b2: the dawn attack, 13 June 1783 =================
  const t13 = Wd('13', 5) - b2, tDawn = Wd('dawn', 5) - b2;
  const VOLLEY = [0.45, 1.45, 2.35];
  cue(b2 + VOLLEY[0], 'slam', { gain: 0.22 });
  cue(b2 + VOLLEY[0] + 0.1, 'rumble', { gain: 0.16 });
  cue(b2 + VOLLEY[1], 'slam', { gain: 0.13 });
  cue(b2 + tDawn + 0.05, 'heartbeat', { gain: 0.12 });
  add({ id: 'b2-dawn', at: b2, cam: [560, 1060], zoom: 0.035, note: 'blood-red dawn, side view: three ranks of red-coats and white-jama sepoys advance left->right across the sand toward the redoubt, gun-port flashes on each salvo, smoke rolls back over the ranks, shake (13 JUNE 1783, DAWN ATTACK)', draw: (lt, d, t) => {
    const fire = Math.max(0, ...VOLLEY.map((v) => (lt >= v && lt < v + 0.4 ? 1 - (lt - v) / 0.4 : 0)));
    let sx = 0, sy = 0; VOLLEY.forEach((v, i) => { const [a, b] = P.shk(lt, v, i === 1 ? 8 : 14, 0.4); sx += a; sy += b; });
    ctx.save(); ctx.translate(sx, sy);
    coastBg(lt, { sky: DAWN, sun: [900, 900, 150], y: 980, shore: 1040, palms: false, pan: lt * 4 });
    redoubt(830, 1110, 0.72, lt, { fire, smoke: lerp(0.15, 0.45, lt / d) });
    VOLLEY.forEach((v) => P.burst(700, 1010, lt, v, { col: '#F6C27A', r: 120, n: 10 }));
    // three ranks, far to near, with smoke rolling back between them
    const RK = [
      { y: 1170, s: 0.27, n: 8, gap: 92, v: 22, x0: -120 },
      { y: 1290, s: 0.4, n: 6, gap: 150, v: 32, x0: -260 },
      { y: 1440, s: 0.6, n: 4, gap: 250, v: 46, x0: -380 },
    ];
    RK.forEach((r, ri) => {
      for (let i = 0; i < r.n; i++) {
        const kind = (i + ri) % 3 === 1 ? 'sepoy' : 'brit';
        soldier(r.x0 + i * r.gap + r.v * lt, r.y + (i % 2) * 6, r.s, { kind, pose: 'march', t: lt + i * 0.37 + ri });
      }
      // smoke rolling back from the redoubt over this rank
      if (ri < 2) for (let k = 0; k < 3; k++) {
        const x = 800 - lt * (55 + ri * 15) - k * 230 - ri * 80, y = r.y - 150 - ri * 20 - k * 10;
        smoke(x, y, 60 + ri * 20 + lt * 14, lt, { a: 0.32 - ri * 0.1, drift: -20 });
      }
    });
    ctx.restore();
    P.tag('13 JUNE 1783', 400, 340, lt, t13, { bg: RED, size: 66 });
    P.tag('DAWN ATTACK', 640, 480, lt, tDawn, { bg: '#3A2A20', size: 66, rot: 0.03 });
    tracker(lt, trackP(t));
    P.vignette(0.34); P.grain(); P.border();
  } });

  // ================= b3: the cost (then the silent beat) =================
  const t900 = Wd('900', 6) - b3, tWound = Wd('wounded', 6) - b3;
  cue(b3 + 0.05, 'rumble', { gain: 0.09 });
  cue(b3 + t900 - 0.05, 'heartbeat', { gain: 0.16 });
  cue(b3 + tWound - 0.05, 'heartbeat', { gain: 0.12 });
  add({ id: 'b3-cost', at: b3, cam: [540, 1000], zoom: 0.03, note: 'grey-gold light after the attack: perspective field of empty tricorn hats + dropped muskets in long rows before the smoking redoubt, camera cranes up so the rows multiply to the horizon, two faceless men carry a covered stretcher away in the distance (900+, KILLED OR WOUNDED); silent beat 24.81-25.81 only smoke drift + the far sea breathing', draw: (lt, d, t) => {
    const e = eio(clamp(lt / (d - 0.6)));
    const hz = lerp(990, 800, e), hc = lerp(1.0, 1.55, e), F = 560;
    const py = (z) => hz + F * hc / z, px = (X, z) => 540 + F * X / z;
    P.bg(lt, { bands: ASH, horizon: hz, sun: [720, hz - 230, 120], sunCol: '#F3E4B8' });
    // far sea strip at the horizon, foam line breathing slowly
    ctx.fillStyle = SEAD; ctx.fillRect(-300, hz - 46, W + 600, 46);
    ctx.fillStyle = SEA; ctx.fillRect(-300, hz - 24, W + 600, 24);
    const br = Math.sin(t * 1.25);
    ctx.fillStyle = SAND; ctx.fillRect(-300, hz, W + 600, H + 300 - hz);
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = FOAM; ctx.fillRect(-300, hz - 3 + br * 3, W + 600, 5 + Math.max(0, br) * 3); ctx.restore();
    // sand banding (darker toward camera)
    for (let i = 1; i < 8; i++) { const z = 16 / i; ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = SANDD; ctx.fillRect(-300, py(z), W + 600, py(z) * 0.0 + 6 + i * 2); ctx.restore(); }
    // the redoubt at the far end of the field, still smoking
    const zR = 15; redoubt(px(1.2, zR), py(zR), 7.5 / zR, lt, { smoke: lerp(0.7, 0.35, e), tint: ['#B7AE9E', 0.3] });
    // the field: far rows first
    const ROWS = 15;
    for (let r = ROWS - 1; r >= 0; r--) {
      const z = 1.35 * Math.pow(1.17, r); if (z > 13.5) continue;
      const y = py(z); if (y > 1470) continue;
      const span = (620 * z) / F + 0.5, n = Math.ceil(span / 0.62);
      for (let c = -n; c <= n; c++) {
        const id = r * 131 + c * 7.3;
        const X = c * 0.62 + (r % 2) * 0.31 + (rnd(id) - 0.5) * 0.26, zz = z * (1 + (rnd(id + 4) - 0.5) * 0.06);
        if (Math.abs(X - 1.2) < 0.5 && z > 11) continue; // keep the redoubt's foot clear
        const x = px(X, zz), yy = py(zz), s = 1.25 / zz;
        if (x < -80 || x > W + 80) continue;
        if (rnd(id + 9) > 0.72) musket(x + (rnd(id + 2) - 0.5) * 60 * s, yy + 14 * s, s * 0.85, { rot: (rnd(id + 5) - 0.5) * 0.6 });
        hat(x, yy, s, lt, { rot: (rnd(id + 1) - 0.5) * 1.0 });
      }
    }
    // stretcher bearers walking away left in the distance
    // smoke clearing: low drifting banks over the field (keep drifting through the silent beat)
    const sa = lerp(0.42, 0.2, e);
    for (let k = 0; k < 7; k++) {
      const x = -120 + k * 200 + lt * (18 + k * 3) + Math.sin(lt * 0.4 + k) * 20, y = hz + 30 + (k % 3) * 70 + Math.sin(k * 2.1) * 20;
      smoke(x, y, 110 + (k % 2) * 50 + lt * 6, lt, { a: sa });
    }
    const zS = 5.2, XS = lerp(-0.3, -1.5, clamp(lt / d));
    stretcher(px(XS, zS), py(zS) + 4, 1.25 / zS * 0.8, lt);
    P.tag('900+', 540, 360, lt, t900, { bg: RED, size: 120, rot: -0.03 });
    P.tag('KILLED OR WOUNDED', 540, 540, lt, tWound, { bg: '#3A2A20', size: 58, rot: 0.02 });
    tracker(lt, trackP(t));
    P.vignette(0.36); P.grain(); P.border();
  } });
}
