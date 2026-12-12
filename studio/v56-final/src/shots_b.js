// Part B: lines 4-8 (L(4) .. L(9)).  AAZHI 38 #24 Dharmapuri (Adhiyaman, the gooseberry and Avvaiyar).
// b1-cleft   bright day: a towering bare grey-brown rock face fills the right of frame; high in a crack a gnarled gooseberry
//            tree clings, one long branch droops down over the small chief on a ledge, one fruit on it glows; slow tilt up
//            (OLD POEMS SAY, RARE GOOSEBERRY).
// b2-long    close, framed from the chest (chief off-centre right, faceless): his open palm forward at left-centre with the
//            glowing fruit, slow rings pulsing outward like ripples over a golden-hour hill sky (LONG LIFE (LEGEND)).
// b3-not     night, lamp-lit timber hall, side view: the chief seated on a low stool, the fruit on a leaf plate on a low
//            table; his hand reaches, stops, pulls back; his big shadow flickers on the wall (HE DID NOT EAT IT).
//            SILENT BEAT 19.75-20.65: no cues, no new tags, lamp flicker only.
// b4-gift    the hall doorway (cool night hills outside): Avvaiyar walks in from the left with her staff and opens her
//            hands; the chief (right) holds the glowing fruit out to her; soft gold burst on 'Avvaiyar' (A POET, AVVAIYAR).
// b5-secret  close two-hand shot: her old hands (left) take the fruit from his (right); a green-gold glow stream rises up her
//            arm and warm light climbs her silhouette; his other hand closes into a fist on 'secret' (PURANANURU 91, KEPT SECRET).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { gooseberry, chief, poet, dharmaLand, chiefHand } from './shots_a.js';

// ---------- episode colour code ----------
const TEAL = '#1F5E63', TEALD = '#164447', GOLD = '#E0B24A', SKIN = '#6B4A36', SKIND = '#51372A', HAIR = '#1E1B1F';
const SAREE = '#EDE6D6', SAREED = '#CFC6B2', SAFF = '#E8892B', GREY = '#B9B4AC', OLDSKIN = '#76533F';
const ROCK = '#9A8777', ROCKD = '#5E5046', ROCKH = '#B3A190', FARH = '#7F8FA6', EARTH = '#B5532F', GRASS = '#D9B45A';
const OLIVE = '#4E5A34', SKYP = '#F2E3C0', LAMP = '#F3C66B', HALL = '#2B2422', PILLAR = '#5A3A28', LEAF = '#3E7A3A';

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
// gold armlet: a flat band across the limb A->B at fraction t (half-length hl, thickness th)
function armlet(A, B, t, hl, th, col = GOLD) {
  const x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  stroke([[x - nx * hl, y - ny * hl], [x + nx * hl, y + ny * hl]], col, th);
  stroke([[x - nx * hl + dx / l * th * 0.9, y - ny * hl + dy / l * th * 0.9], [x + nx * hl + dx / l * th * 0.9, y + ny * hl + dy / l * th * 0.9]], col, th * 0.45);
}
const flick = (lt, s = 0) => 0.62 + 0.22 * Math.sin(lt * 11.3 + s) + 0.16 * Math.sin(lt * 27.1 + 1.7 + s);
// two-bone arm: shoulder S -> hand Hd, segment length a, bend side sgn
function arm(S, Hd, a, sgn, col, w) {
  const dx = Hd[0] - S[0], dy = Hd[1] - S[1], d = Math.min(Math.hypot(dx, dy), 2 * a - 0.5);
  const mx = S[0] + dx / 2, my = S[1] + dy / 2, h = Math.sqrt(Math.max(0, a * a - (d / 2) * (d / 2))), n = Math.hypot(dx, dy) || 1;
  const E = [mx - (dy / n) * h * sgn, my + (dx / n) * h * sgn];
  stroke([S, E, Hd], col, w);
  return E;
}
// flat faceless hand. origin = palm centre, fingers point along +x (after rot). open 1 = flat open palm, 0 = fist.
function hand(x, y, s, rot, open, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, o.mirror ? -s : s);
  const dk = o.dark || 'rgba(0,0,0,0.18)';
  oval(0, 0, 40, 32, col);
  const fl = 12 + 46 * open;
  for (let i = 0; i < 4; i++) {
    const yy = -21 + i * 14, len = fl * (i === 0 || i === 3 ? 0.82 : 1);
    rrect(22, yy - 7, len, 14, 7, col);
  }
  if (open < 0.5) { ctx.fillStyle = dk; for (let i = 0; i < 3; i++) ctx.fillRect(30 + 8 * open, -15 + i * 14, 18, 3); }
  // thumb
  ctx.save(); ctx.translate(10, 22); ctx.rotate(0.9 - 0.7 * open); rrect(0, -8, 38, 16, 8, col); ctx.restore();
  ctx.restore();
}
function motes(lt, n, seed, a, x0, x1, y0, y1, rgb = '243,198,107') {
  for (let i = 0; i < n; i++) {
    const x = x0 + ((rnd(i + seed) * (x1 - x0) + lt * (6 + rnd(i * 3) * 10)) % (x1 - x0)), y = y0 + rnd(i * 2.2 + seed) * (y1 - y0) - ((lt * 12 * rnd(i * 4.4)) % 80);
    ctx.fillStyle = `rgba(${rgb},${a * (0.35 + 0.6 * rnd(i * 5))})`; ctx.fillRect(x, y, 5, 5);
  }
}

// ---------- night hall kit ----------
function pillar(x, w, top, bot) {
  rrect(x - w / 2, top, w, bot - top, 4, PILLAR);
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + w * 0.12, top, w * 0.38, bot - top);
  rrect(x - w / 2 - 18, top + 40, w + 36, 34, 4, '#4A2F20'); rrect(x - w / 2 - 14, bot - 50, w + 28, 50, 4, '#4A2F20');
}
// hanging clay lamp with a flame; x,y = flame base
function hangLamp(x, y, lt, s = 1) {
  const f = flick(lt, x * 0.01);
  glow(x, y - 20 * s, 520 * s * (0.86 + 0.2 * f), '243,198,107', 0.42);
  glow(x, y - 20 * s, 160 * s, '255,220,150', 0.5 * f);
  stroke([[x, -40], [x, y - 70 * s]], '#3A2A20', 5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  stroke([[-40, -4], [0, -70], [40, -4]], '#3A2A20', 3);
  ctx.beginPath(); ctx.moveTo(-46, -6); ctx.quadraticCurveTo(0, 34, 46, -6); ctx.closePath(); ctx.fillStyle = '#8A4A2C'; ctx.fill();
  oval(0, -6, 46, 8, '#5E301C');
  const fh = 36 + 12 * f, sw = Math.sin(lt * 6.7) * 4;
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.quadraticCurveTo(12 + sw, -8 - fh * 0.5, sw * 1.5, -8 - fh); ctx.quadraticCurveTo(-16 + sw, -8 - fh * 0.5, -8, -8); ctx.fillStyle = '#F7A23B'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(6 + sw, -10 - fh * 0.35, sw, -10 - fh * 0.66); ctx.quadraticCurveTo(-10 + sw, -10 - fh * 0.35, -4, -10); ctx.fillStyle = '#FFE9A8'; ctx.fill();
  ctx.restore();
}
function hallBase(lt, floorY = 1330) {
  ctx.fillStyle = HALL; ctx.fillRect(-300, -300, W + 600, H + 600);
  // back wall planks (flat, slightly lighter) + a beam
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#332A27' : '#2F2724'; ctx.fillRect(-100 + i * 150, 180, 150, floorY - 180); }
  rrect(-100, 150, W + 200, 60, 0, '#3E2A1E');
  // floor
  ctx.fillStyle = '#3A2B22'; ctx.fillRect(-300, floorY, W + 600, H);
  ctx.fillStyle = '#45332A'; ctx.fillRect(-300, floorY, W + 600, 18);
}
// seated chief, side view facing right. origin = seat (hips). reach 0..1 moves the front hand toward `target` (local).
function seatedChief(x, y, s, lt, reach, target, o = {}) {
  const mono = o.mono, c = (k) => mono || k;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = Math.sin(lt * 2.1) * 2;
  // stool
  if (!mono) { rrect(-80, 0, 150, 22, 6, '#6B4A2E'); rrect(-70, 20, 18, 74, 4, '#4E3522'); rrect(42, 20, 18, 74, 4, '#4E3522'); }
  // back leg + front leg (dhoti teal)
  stroke([[0, -14], [100, -20], [116, 84]], c(TEALD), 44);
  stroke([[10, -6], [118, -10], [132, 86]], c(TEAL), 48);
  oval(146, 90, 28, 10, c(SKIND));
  // spear resting upright against the shoulder (never pointed)
  if (!mono) { stroke([[-70, 94], [-58, -470]], '#3A2A1E', 9); poly([[-66, -466], [-58, -540], [-48, -466]], '#C9C2B0'); }
  else stroke([[-70, 94], [-58, -500]], mono, 9);
  // back arm resting on thigh
  stroke([[-6, -210 + br], [48, -120], [96, -46]], c(SKIND), 34);
  // torso: bare skin + teal upper cloth across chest
  poly([[-48, -6], [54, -6], [48, -200 + br], [30, -232 + br], [-30, -236 + br], [-50, -200 + br]], c(SKIN));
  if (!mono) {
    poly([[-50, -200 + br], [-30, -236 + br], [-6, -236 + br], [54, -40], [54, -6], [10, -6]], TEAL);
    poly([[-48, -50], [54, -50], [54, -6], [-48, -6]], TEALD);
    stroke([[-16, -232 + br], [10, -196 + br], [36, -226 + br]], GOLD, 7);
  }
  // head (faceless) + top knot
  rrect(-12, -262 + br, 30, 34, 8, c(SKIN));
  oval(6, -298 + br, 40, 46, c(SKIN));
  if (!mono) { ctx.save(); ctx.beginPath(); ctx.ellipse(6, -298 + br, 40, 46, 0, 0, TAU); ctx.clip(); oval(-14, -320 + br, 44, 40, HAIR); ctx.restore(); }
  disc(-10, -350 + br, 22, c(HAIR));
  // front arm (reaching)
  const S = [26, -214 + br], rest = [100, -70], Hd = [lerp(rest[0], target[0], reach), lerp(rest[1], target[1], reach)];
  const E = arm(S, Hd, 128, 1, c(SKIN), 32);
  if (!mono) armlet(S, E, 0.45, 17, 9);
  hand(Hd[0], Hd[1], 0.62, Math.atan2(Hd[1] - E[1], Hd[0] - E[0]), 0.55 + 0.4 * reach, c(SKIN));
  ctx.restore();
}

// ---------- b1: rock face with the gooseberry tree ----------
function rockFace(lt) {
  poly([[1200, -400], [560, -400], [520, 40], [470, 330], [440, 560], [420, 760], [380, 1000], [330, 1250], [300, 1500], [1200, 1500]], ROCK);
  // facets (flat planes)
  poly([[760, -400], [880, -400], [820, 300], [760, 820], [700, 1400], [610, 1400], [680, 820], [740, 280]], ROCKD);
  poly([[980, -400], [1200, -400], [1200, 1500], [1040, 1500], [990, 900], [1010, 300]], '#857262');
  poly([[560, -400], [640, -400], [600, 200], [540, 600], [470, 760], [500, 520], [530, 160]], ROCKH);
  // horizontal strata cracks
  for (let i = 0; i < 9; i++) { const y = -300 + i * 190 + rnd(i) * 60; stroke([[520 - i * 10, y], [720, y + 24 * rnd(i + 3)], [900, y - 10], [1200, y + 18]], 'rgba(60,48,40,0.35)', 5); }
  // the dark crack where the tree grows
  poly([[612, 380], [650, 330], [700, 420], [682, 520], [640, 560], [602, 500]], '#2E2622');
  // ledge the chief stands on
  poly([[200, 1170], [610, 1150], [700, 1200], [660, 1260], [180, 1260]], '#7E6C5E');
  poly([[200, 1170], [610, 1150], [640, 1172], [190, 1190]], ROCKH);
}
function gooseTree(lt, glowK) {
  const sw = Math.sin(lt * 1.3) * 6;
  // gnarled trunk out of the crack, curving left then a long branch drooping down
  stroke([[650, 470], [600, 440], [540, 470], [500, 430], [440, 450]], '#3C2C22', 26);
  stroke([[540, 470], [520, 560], [480, 660], [458 + sw * 0.5, 760], [452 + sw, 900]], '#3C2C22', 14);
  stroke([[500, 430], [470, 350], [420, 320]], '#3C2C22', 14);
  stroke([[600, 440], [610, 360], [580, 300]], '#3C2C22', 12);
  // feathery pinnate leaves (small olive leaflets in rows)
  const twig = (x0, y0, ang, len, k) => {
    for (let j = 0; j < 9; j++) {
      const u = j / 8, x = x0 + Math.cos(ang) * len * u, y = y0 + Math.sin(ang) * len * u + Math.sin(lt * 1.5 + k + j * 0.3) * 3;
      oval(x - Math.sin(ang) * 10, y + Math.cos(ang) * 10, 9, 4, OLIVE, ang + 1.2);
      oval(x + Math.sin(ang) * 10, y - Math.cos(ang) * 10, 9, 4, '#66733F', ang - 1.2);
    }
  };
  [[440, 450, 3.4, 120], [420, 320, 3.6, 110], [420, 320, -2.2, 100], [580, 300, -1.9, 110], [580, 300, -1.1, 90], [500, 430, -2.6, 100],
    [520, 560, 2.9, 110], [480, 660, 3.1, 100], [480, 660, 0.4, 80], [458 + sw * 0.5, 760, 2.7, 90], [600, 440, -0.5, 80]].forEach(([x, y, a, l], k) => twig(x, y, a, l, k));
  // dull unripe fruits
  [[430, 470], [400, 340], [560, 330], [500, 600], [470, 690]].forEach(([x, y], i) => { disc(x, y + Math.sin(lt * 1.5 + i) * 2, 13, '#8FA455'); disc(x - 4, y - 4, 4, '#B9CC7A'); });
  // the one glowing fruit at the drooping tip
  gooseberry(452 + sw, 932, 30, lt, { glow: glowK, spin: Math.sin(lt * 1.2) * 0.2 });
}

// ---------- b2: chest-up chief with the fruit in his palm ----------
function chiefChest(lt, palm) {
  const br = Math.sin(lt * 1.8) * 4;
  ctx.save(); ctx.translate(0, br);
  // body
  poly([[380, 2000], [420, 900], [470, 760], [600, 700], [900, 700], [1020, 760], [1090, 900], [1120, 2000]], SKIN);
  // teal upper cloth across the chest + teal waist cloth
  poly([[470, 760], [600, 700], [680, 700], [1090, 1250], [1120, 1500], [1000, 1500]], TEAL);
  poly([[600, 700], [660, 700], [1000, 1180], [960, 1200]], TEALD);
  poly([[380, 1500], [1120, 1450], [1120, 2000], [380, 2000]], TEAL);
  // gold necklace (two plain arcs)
  ctx.beginPath(); ctx.ellipse(760, 700, 130, 110, 0, 0.15, Math.PI - 0.15); ctx.strokeStyle = GOLD; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(760, 700, 160, 150, 0, 0.25, Math.PI - 0.25); ctx.lineWidth = 8; ctx.stroke();
  // neck + faceless head + top knot
  rrect(700, 560, 120, 170, 30, SKIN);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(700, 640, 120, 40);
  oval(760, 470, 118, 140, SKIN);
  ctx.save(); ctx.beginPath(); ctx.ellipse(760, 470, 118, 140, 0, 0, TAU); ctx.clip(); oval(790, 360, 150, 110, HAIR); oval(860, 500, 40, 180, SKIND); ctx.restore();
  disc(800, 318, 58, HAIR); oval(800, 290, 34, 22, '#2A2422');
  // arm forward: shoulder -> elbow (down) -> palm at left centre
  stroke([[530, 800], [500, 1060], [palm[0] + 60, palm[1] + 40]], SKIN, 92);
  armlet([530, 800], [500, 1060], 0.5, 48, 18);
  ctx.restore();
  // open palm, fingers toward camera-left, slightly cupped
  ctx.save(); ctx.translate(palm[0], palm[1] + br);
  oval(0, 20, 120, 52, SKIND);
  oval(0, 8, 112, 46, SKIN);
  for (let i = 0; i < 4; i++) rrect(-160 + i * 6, -14 + i * 14 - 20, 90, 24, 12, i % 2 ? SKIN : '#654332');
  rrect(40, -60, 34, 70, 16, SKIN); // thumb up
  ctx.restore();
}

// ---------- b4: doorway hall ----------
function doorwayHall(lt) {
  hallBase(lt, 1340);
  // doorway opening on the left shows cool night hills
  const dx0 = 90, dx1 = 470, dy0 = 380, dy1 = 1340;
  ctx.save(); ctx.beginPath(); ctx.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.clip();
  ctx.fillStyle = '#1E2A44'; ctx.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
  ctx.fillStyle = '#2A3A5A'; ctx.fillRect(dx0, dy0 + 260, dx1 - dx0, 400);
  disc(360, 560, 56, '#E9E1C8'); glow(360, 560, 170, '233,225,200', 0.25);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(246,236,210,${0.4 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(dx0 + rnd(i * 3.3) * 380, dy0 + 20 + rnd(i * 5.1) * 300, 4, 4); }
  poly([[dx0, 1000], [180, 900], [280, 960], [400, 880], [dx1, 940], [dx1, dy1], [dx0, dy1]], '#46506A');
  poly([[dx0, 1120], [220, 1060], [360, 1100], [dx1, 1060], [dx1, dy1], [dx0, dy1]], '#5E5046');
  ctx.restore();
  // moonlight spill on the floor
  ctx.fillStyle = 'rgba(150,170,210,0.16)'; poly([[dx0, dy1], [dx1, dy1], [dx1 + 260, 1560], [dx0 + 120, 1560]], 'rgba(150,170,210,0.16)');
  // timber door frame + lintel
  rrect(dx0 - 40, dy0 - 50, dx1 - dx0 + 80, 56, 4, PILLAR);
  rrect(dx0 - 40, dy0 - 10, 44, dy1 - dy0 + 10, 4, PILLAR); rrect(dx1 - 4, dy0 - 10, 44, dy1 - dy0 + 10, 4, PILLAR);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(dx1 + 12, dy0 - 10, 28, dy1 - dy0 + 10);
  pillar(1010, 90, 150, 1340);
}

export function buildB(add, cue) {
  const b1 = L(4), b2 = L(5), b3 = L(6), b4 = L(7), b5 = L(8);

  // ================= b1: the gooseberry tree in the rock crack =================
  const tOld = Wd('Old', 4) - b1 + 0.05, tGoose = Wd('gooseberry', 4) - b1;
  cue(b1 + 0.05, 'slide', { gain: 0.14 });
  cue(b1 + tGoose, 'sparkle', { gain: 0.16 });
  add({ id: 'b1-cleft', at: b1, cam: [520, 900], zoom: 0.035, note: 'bright day: a towering bare grey-brown rock face fills the right; high in a dark crack a gnarled gooseberry tree clings, one long branch droops down over the small faceless chief on a rock ledge; one fruit on it glows; slow tilt up (OLD POEMS SAY, RARE GOOSEBERRY)', draw: (lt, d) => {
    const tilt = lerp(-110, 40, eio(clamp(lt / d)));
    dharmaLand(lt, { sky: ['#F7ECCF', SKYP, '#EBD6A8'], y: 1200 });
    ctx.save(); ctx.translate(0, tilt);
    rockFace(lt);
    const gk = 0.55 + 0.45 * eo(clamp((lt - tGoose + 0.3) / 0.6));
    gooseTree(lt, gk);
    glow(452, 932, 160, '184,224,90', 0.15 * gk);
    chief(370, 1180, 0.68, lt, { pose: 'hold', spear: false });
    ctx.restore();
    P.tag('OLD POEMS SAY', 380, 240, lt, tOld, { bg: ROCKD, size: 56 });
    P.tag('RARE GOOSEBERRY', 500, 1385, lt, tGoose, { bg: OLIVE, size: 60, rot: 0.03 });
    P.grain(); P.border();
  } });

  // ================= b2: long life, the fruit in his palm =================
  const tLong = Wd('live', 5) - b2;
  cue(b2 + 0.1, 'swell', { gain: 0.12, dur: 1.4 });
  add({ id: 'b2-long', at: b2, cam: [420, 1000], zoom: 0.035, note: 'close, framed from the chest: faceless chief (teal cloth, gold necklace + armlet, top knot) off-centre right, his open palm forward at left-centre holding the glowing gooseberry; slow glowing rings pulse outward like ripples over a golden-hour hill sky (LONG LIFE (LEGEND))', draw: (lt, d) => {
    dharmaLand(lt, { sky: ['#F4C873', '#EEB066', '#E9A15C', SKYP], y: 1180 });
    ctx.fillStyle = 'rgba(42,34,54,0.12)'; ctx.fillRect(-300, -300, W + 600, H + 600);
    const palm = [380, 1070], fx = 360, fy = 1010;
    chiefChest(lt, palm);
    // ripples
    for (let i = 0; i < 4; i++) {
      const u = ((lt * 0.55 + i / 4) % 1), r = 70 + u * 520;
      ctx.beginPath(); ctx.arc(fx, fy, r, 0, TAU); ctx.strokeStyle = `rgba(230,255,158,${0.55 * (1 - u) * clamp(lt / 0.4)})`; ctx.lineWidth = 10 * (1 - u) + 2; ctx.stroke();
    }
    glow(fx, fy, 260, '184,224,90', 0.3 + 0.1 * Math.sin(lt * 3));
    gooseberry(fx, fy, 62, lt, { glow: 1, spin: lt * 0.3 });
    P.tag('LONG LIFE (LEGEND)', 400, 260, lt, tLong, { bg: TEAL, size: 60 });
    P.vignette(0.3); P.grain(); P.border();
  } });

  // ================= b3: he did not eat it (night hall) =================
  const tNot = Wd('not', 6) - b3;
  cue(b3 + 0.05, 'tock', { gain: 0.12 });
  cue(b3 + tNot, 'pop', { gain: 0.1 });
  // (silent beat 19.75-20.65: deliberately no cues here)
  add({ id: 'b3-not', at: b3, cam: [600, 1000], zoom: 0.03, note: 'night, lamp-lit timber hall, side view: the faceless chief seated on a low stool, spear resting upright on his shoulder; the glowing fruit on a green leaf plate on a low table; his hand reaches toward it, stops, pulls back; his big shadow flickers on the wall; silent beat = lamp flicker only (HE DID NOT EAT IT)', draw: (lt, d) => {
    hallBase(lt, 1330);
    pillar(60, 90, 150, 1330);
    const f = flick(lt, 0.4);
    // reach: in 0..0.5, hold, pull back 0.75..1.3
    const reach = eio(clamp(lt / 0.5)) * (1 - eio(clamp((lt - 0.75) / 0.55))) * 0.92;
    const cx = 420, cy = 1185, s = 1.6, target = [(770 - 40 - cx) / s, (1080 - cy) / s];
    // wall shadow (flickers with the lamp)
    ctx.save(); ctx.globalAlpha = 0.35 + 0.12 * f; ctx.translate(-60 + 10 * Math.sin(lt * 9), -70);
    seatedChief(cx - 80, cy, s * 1.12, lt, reach, target, { mono: '#1A1513' });
    ctx.restore();
    hangLamp(860, 560, lt, 1.1);
    // low table + leaf plate + fruit
    rrect(600, 1120, 340, 30, 6, '#6B4A2E'); rrect(620, 1148, 22, 182, 4, '#4E3522'); rrect(898, 1148, 22, 182, 4, '#4E3522');
    oval(770, 1116, 120, 22, LEAF); oval(770, 1112, 104, 16, '#4E9146'); stroke([[668, 1112], [872, 1112]], '#2E5C2B', 3);
    glow(770, 1080, 200, '184,224,90', 0.22);
    gooseberry(770, 1080, 38, lt, { glow: 0.85 });
    seatedChief(cx, cy, s, lt, reach, target);
    // warm lamp wash
    glow(860, 560, 900, '243,198,107', 0.08 * f);
    P.tag('HE DID NOT EAT IT', 540, 260, lt, tNot, { bg: '#7A1620', size: 64 });
    P.vignette(0.5); P.grain(); P.border();
  } });

  // ================= b4: the gift at the doorway =================
  const tPoet = Wd('poet', 7) - b4, tAvv = Wd('Avvaiyar', 7) - b4;
  cue(b4 + 0.02, 'swell', { gain: 0.16, dur: 1.4 });
  cue(b4 + tAvv, 'bell', { gain: 0.16 });
  add({ id: 'b4-gift', at: b4, cam: [560, 1000], zoom: 0.035, note: 'the hall doorway, cool moonlit hills outside: small faceless Avvaiyar (off-white saree, saffron border, grey bun, staff, palm-leaf bundle) walks in from the left and opens her hands; the faceless chief (right) holds the glowing fruit out to her; soft gold burst on Avvaiyar (A POET, AVVAIYAR)', draw: (lt, d) => {
    doorwayHall(lt);
    hangLamp(760, 470, lt, 0.95);
    const wk = eio(clamp(lt / 1.1));
    const px = lerp(150, 395, wk), recv = lt > 1.0;
    const [fx, fy] = chiefHand(880, 1340, 1.75, { pose: 'offer', flip: true });
    P.burst(fx + 20, fy - 10, lt, tAvv, { col: GOLD, r: 210, n: 16 });
    glow(fx, fy, 300, '243,198,107', 0.35 * clamp(1 - Math.abs(lt - tAvv - 0.2) / 0.8));
    poet(px, 1340, 1.7, lt, { pose: recv ? 'receive' : 'walk', leaves: true });
    chief(880, 1340, 1.75, lt, { pose: 'offer', flip: true, spear: false });
    glow(fx, fy, 180, '184,224,90', 0.3);
    gooseberry(fx, fy, 36, lt, { glow: 1 });
    P.tag('A POET', 300, 220, lt, tPoet, { bg: SAFF, size: 58 });
    P.tag('AVVAIYAR', 640, 330, lt, tAvv, { bg: TEAL, size: 76, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ================= b5: kept secret, the hand-over =================
  const tPur = Wd('poem', 8) - b5, tSec = Wd('secret', 8) - b5;
  cue(b5 + 0.05, 'slide', { gain: 0.1 });
  cue(b5 + tSec, 'tock', { gain: 0.22 });
  add({ id: 'b5-secret', at: b5, cam: [540, 950], zoom: 0.035, note: 'close two-hand shot in the lamp-lit hall: her old hands (left, faceless Avvaiyar silhouette, off-white saree with saffron border, grey bun) take the glowing fruit from his (right, gold armlet); a green-gold glow stream rises up her arm and warm light climbs her silhouette; his other hand closes into a fist on secret (PURANANURU 91, KEPT SECRET)', draw: (lt, d) => {
    hallBase(lt, 1500);
    hangLamp(820, 380, lt, 0.9);
    const k = eio(clamp((lt - 0.25) / 1.1));           // fruit moves from his fingers to her hands
    const fl = clamp((lt - 1.1) / 2.0);               // glow flowing into her
    const lift = Math.sin(lt * 1.4) * 4;
    // her silhouette (left)
    const body = () => { ctx.beginPath(); ctx.moveTo(-60, 2000); ctx.lineTo(-60, 720); ctx.quadraticCurveTo(60, 610, 210, 610); ctx.quadraticCurveTo(350, 620, 400, 720); ctx.lineTo(470, 1000); ctx.lineTo(500, 2000); ctx.closePath(); };
    body(); ctx.fillStyle = SAREE; ctx.fill();
    ctx.save(); body(); ctx.clip();
    poly([[-60, 760], [120, 640], [60, 2000], [-60, 2000]], SAREED);
    const ly = lerp(1700, 560, eo(fl));
    const g = ctx.createLinearGradient(0, ly - 200, 0, ly + 300); g.addColorStop(0, 'rgba(243,198,107,0)'); g.addColorStop(0.5, 'rgba(243,198,107,0.45)'); g.addColorStop(1, 'rgba(230,255,158,0.25)');
    ctx.fillStyle = g; ctx.fillRect(-100, ly - 200, 700, 2000);
    ctx.restore();
    stroke([[240, 612], [150, 900], [60, 1300], [20, 1700]], SAFF, 14);  // pallu border
    // head: grey hair, faceless, bun at back
    rrect(170, 540, 80, 90, 20, OLDSKIN);
    oval(215, 470, 82, 96, OLDSKIN);
    ctx.save(); ctx.beginPath(); ctx.ellipse(215, 470, 82, 96, 0, 0, TAU); ctx.clip(); oval(185, 410, 110, 80, GREY); oval(120, 470, 50, 120, GREY); ctx.restore();
    disc(130, 450, 46, GREY); disc(122, 442, 22, '#CFCAC2');
    glow(215, 470, 180, '243,198,107', 0.35 * fl);
    // her arm + cupped hands
    const hx = 520, hy = 990 + lift;
    stroke([[350, 700], [420, 900], [hx - 40, hy + 10]], SAREED, 80);
    stroke([[350, 700], [420, 900], [hx - 40, hy + 10]], SAREE, 66);
    stroke([[392, 840], [452, 960]], SAFF, 10);
    hand(hx, hy + 14, 1.15, -0.15, 0.75, OLDSKIN);
    hand(hx - 6, hy - 4, 1.1, -0.35, 0.7, '#86664F');
    // his arm from the right
    const mx = lerp(690, 760, k), my = 930;
    stroke([[1180, 1120], [940, 1010], [mx + 40, my + 20]], SKIN, 84);
    armlet([1180, 1120], [940, 1010], 0.72, 44, 18);
    hand(mx, my, 1.2, Math.PI + 0.1, 0.9, SKIN, { mirror: true });
    // fruit travels his fingers -> her hands
    const fx = lerp(620, 548, k), fy = lerp(905, 952, k) + lift * k;
    // glow stream up her arm toward her heart/head
    if (fl > 0) for (let i = 0; i < 22; i++) {
      const u = ((lt * 0.45 + i / 22) % 1), a = Math.sin(u * Math.PI) * fl;
      const x = (1 - u) * (1 - u) * fx + 2 * (1 - u) * u * 430 + u * u * 230, y = (1 - u) * (1 - u) * fy + 2 * (1 - u) * u * 760 + u * u * 640;
      glow(x, y, 26, '230,255,158', 0.5 * a); disc(x, y, 5, `rgba(240,255,190,${a})`);
    }
    glow(fx, fy, 220, '184,224,90', 0.3);
    gooseberry(fx, fy, 44, lt, { glow: 1 - 0.35 * fl });
    // his other hand (lower right): open, closes into a fist on 'secret'
    const cl = eo(clamp((lt - tSec + 0.1) / 0.35));
    stroke([[1180, 1460], [1000, 1360], [880, 1320]], SKIN, 76);
    armlet([1180, 1460], [1000, 1360], 0.62, 40, 16);
    hand(840, 1300, 1.25, Math.PI - 0.35, 1 - cl, SKIN, { mirror: true });
    P.tag('PURANANURU 91', 600, 230, lt, tPur, { bg: PILLAR, size: 56 });
    P.tag('KEPT SECRET', 700, 380, lt, tSec, { bg: '#7A1620', size: 72, rot: 0.03 });
    P.vignette(0.4); P.grain(); P.border();
  } });
}
