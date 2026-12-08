// Part B: lines 4-7 (L(4) .. L(8)).  AAZHI 38 #17 Karur (Vanji, the lost Chera capital).
// b1 night newspaper desk: ONE faceless man in a white shirt, in profile, bends over an EMPTY velvet coin tray with a brass
//    magnifier under a desk lamp cone; blank newsprint stacks (abstract grey bars only), palmyra outside the window (KRISHNAMURTHY,
//    NEWSPAPER EDITOR); at 'proof' the empty slot under the lens glints.
// b2 warm morning, low wide view over the pale-gold Amaravathi riverbed: braided teal channels, sand ripples, far granite hillocks +
//    palmyras; small faceless panners in indigo/rust bent over round wooden pans that swirl; one near panner big (AMARAVATHI RIVER, GOLD PANNERS).
// b3 close on a swirling pan in shaded water; a hand lifts a SQUARE copper coin up into a diagonal light shaft, drips falling (1987);
//    at 'bow' the raised bow-and-arrow emblem glows gold (soft thud + sparkle).
// b4 line 7: the gold bow grows off the coin, the arrow fades, and the bow's curve becomes the teal bend of the Amaravathi on a
//    warm ochre/rose plain, wrapping a far dashed-gold walled city outline (CHERA SIGN), hold to L(8).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const OCHRE = '#D9B77A', ROSE = '#C98F72', PALMYRA = '#4F5B3A', GRANITE = '#8A7D70';
const SAND = '#E6CB8E', TEAL = '#4FA3A5', RIPPLE = '#C9A66B';
const INDIGO = '#3D4F7A', RUST = '#A4553A', WOOD = '#7A5230';
const SHIRT = '#F2EEE4', NEWS = '#E9E2D0', LAMP = '#F5C66B', VELVET = '#5A1E2B';
const COPPER = '#B8733A', PATINA = '#5F8F7A', GOLD = '#E8B04A';
const SKIN = '#5E3D28', NIGHTW = ['#121729', '#171D33', '#1C2238', '#22263C'];

// ---------- local helpers ----------
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function path(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); }
const bez = (p0, p1, p2, p3, f) => {
  const a = (1 - f) ** 3, b = 3 * f * (1 - f) ** 2, c = 3 * f * f * (1 - f), d = f ** 3;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
};

// palmyra: straight dark trunk + round fan crown of spiky leaves (not the coconut lean). y = ground
function palmyra(x, y, s, lt, col = PALMYRA) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-6, -300); ctx.lineTo(6, -300); ctx.lineTo(9, 0); ctx.fill();
  const sw = Math.sin(lt * 1.3 + x * 0.01) * 0.04;
  ctx.translate(0, -318); ctx.rotate(sw);
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI * 0.95 + (i / 12) * Math.PI * 1.25, r = 70 + (i % 2) * 14;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.12) * r * 0.6, Math.sin(a - 0.12) * r * 0.6); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + 0.12) * r * 0.6, Math.sin(a + 0.12) * r * 0.6); ctx.closePath(); ctx.fill();
  }
  disc(0, 0, 22, col);
  ctx.restore();
}

// round shallow wooden pan seen at an angle, swirling water + a pale-gold sand spiral. (x,y) centre, rx/ry radii
function pan(x, y, rx, ry, lt, o = {}) {
  const spin = (o.spin ?? 1) * lt * 2.4 + (o.seed || 0), tilt = Math.sin(lt * 2.2 + (o.seed || 0)) * 0.05 * (o.rock ?? 1);
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(rx * 0.08, ry * 0.5, rx * 1.02, ry * 0.9, 0, 0, TAU); ctx.fillStyle = '#1E2A2A'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, ry * 0.18, rx, ry, 0, 0, TAU); ctx.fillStyle = '#5C3D22'; ctx.fill(); // outer side
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fillStyle = WOOD; ctx.fill(); // rim
  ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.88, ry * 0.86, 0, 0, TAU); ctx.fillStyle = '#9C8456'; ctx.fill(); // wet inside
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.88, ry * 0.86, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(79,163,165,0.45)'; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  // sand spiral arms
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    for (let j = 0; j < 4; j++) {
      const rf = 0.22 + j * 0.18, a0 = spin * (1.4 - j * 0.2) + k * (TAU / 3) + j * 0.5;
      ctx.strokeStyle = j % 2 ? RIPPLE : SAND; ctx.lineWidth = Math.max(2, ry * (0.14 - j * 0.02));
      ctx.beginPath(); ctx.ellipse(0, 0, rx * rf, ry * rf, 0, a0, a0 + 1.5); ctx.stroke();
    }
  }
  // gold glints in the sand
  for (let i = 0; i < 7; i++) {
    const a = spin * 1.1 + i * 0.9, r = 0.2 + rnd(i + (o.seed || 0)) * 0.55, tw = 0.5 + 0.5 * Math.sin(lt * 7 + i * 2);
    ctx.globalAlpha = tw; disc(Math.cos(a) * rx * r, Math.sin(a) * ry * r, Math.max(1.5, ry * 0.05), '#FFE08A');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // rim highlight
  ctx.strokeStyle = '#A07448'; ctx.lineWidth = Math.max(2, ry * 0.06); ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.94, ry * 0.93, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
}

// small faceless gold panner bent over a pan, standing ankle-deep. y = feet, ~300*s tall standing. flip mirrors.
function panner(x, y, s, lt, o = {}) {
  const col = o.col || INDIGO, dk = P.mix(col, '#101018', 0.35), seed = o.seed || 0;
  const bob = Math.sin(lt * 2.2 + seed) * 4;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.save(); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(30, 4, 120, 18, 0, 0, TAU); ctx.fillStyle = '#1E3A40'; ctx.fill(); ctx.restore();
  ctx.lineCap = 'round';
  // legs (dark skin), wrap to the knee
  ctx.strokeStyle = SKIN; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(-8, -140); ctx.lineTo(-26, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -140); ctx.lineTo(28, 0); ctx.stroke();
  poly([[-40, -160], [42, -160], [50, -70], [-46, -70]], col);
  ctx.save(); ctx.globalAlpha = 0.4; poly([[6, -160], [42, -160], [50, -70], [10, -70]], dk); ctx.restore();
  // bent torso (shirt/wrap) + head with a head cloth, faceless
  ctx.save(); ctx.translate(0, -150 + bob * 0.3); ctx.rotate(0.95 + Math.sin(lt * 2.2 + seed) * 0.04);
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-34, -130, 68, 138, 26); ctx.fill();
  disc(0, -158, 30, SKIN);
  ctx.fillStyle = o.cloth || '#E9E2D0'; ctx.beginPath(); ctx.ellipse(-6, -168, 33, 22, -0.2, 0, TAU); ctx.fill();
  ctx.restore();
  // arms down to the pan
  const sx = 82, sy = -205 + bob * 0.5, px = 150, py = -128 + bob;
  ctx.strokeStyle = SKIN; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(px - 58, py - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 6, sy + 6); ctx.lineTo(px + 50, py - 2); ctx.stroke();
  pan(px, py, 78, 24, lt, { seed, spin: o.flip ? -1 : 1 });
  ctx.restore();
  // ankle-deep water ring
  ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#BFE3DE'; ctx.lineWidth = 3 * s + 1;
  ctx.beginPath(); ctx.ellipse(x, y - 4 * s, (60 + Math.sin(lt * 3 + seed) * 6) * s, 12 * s, 0, 0, TAU); ctx.stroke(); ctx.restore();
}

// the bow-and-arrow emblem in local units (coin half-size ~100). g 0..1 glow to gold. arrowA / stringA for fading.
const BOW = { cx: 36, cy: 0, R: 78, a0: Math.PI * 0.64, a1: Math.PI * 1.36 };
function bowPts(n = 32, B = BOW) { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(B.a0, B.a1, i / n); p.push([B.cx + Math.cos(a) * B.R, B.cy + Math.sin(a) * B.R]); } return p; }
function emblem(g, o = {}) {
  const col = P.mix('#7E4722', GOLD, g), hi = P.mix('#D08D52', '#FFE7A0', g);
  const pts = bowPts(), sA = o.stringA ?? 1, aA = o.arrowA ?? 1;
  const ends = [pts[0], pts[pts.length - 1]];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // string
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA; ctx.strokeStyle = col; ctx.lineWidth = 5; path([ends[0], [ends[0][0] + 4, 0], ends[1]]); ctx.stroke(); ctx.restore(); }
  // arrow: from behind the string, pointing left through the bow
  if (aA > 0) {
    ctx.save(); ctx.globalAlpha *= aA; ctx.strokeStyle = col; ctx.lineWidth = 8;
    path([[30, 0], [-72, 0]]); ctx.stroke();
    poly([[-92, 0], [-64, -15], [-64, 15]], col);
    ctx.lineWidth = 5; path([[30, 0], [40, -10]]); ctx.stroke(); path([[30, 0], [40, 10]]); ctx.stroke();
    ctx.restore();
  }
  // bow limb (raised: dark edge + light top)
  ctx.strokeStyle = col; ctx.lineWidth = 12; path(pts); ctx.stroke();
  ctx.strokeStyle = hi; ctx.lineWidth = 4; path(pts.map(([x, y]) => [x - 2, y - 2])); ctx.stroke();
}
// square copper coin (slightly irregular), patina at the edges, raised rim, the emblem; centred at 0,0, half-size 100
function coin(g, lt) {
  ctx.save(); ctx.globalAlpha *= 0.4; poly([[-96, -92], [100, -98], [104, 96], [-100, 100]].map(([x, y]) => [x + 14, y + 18]), '#1A1410'); ctx.restore();
  poly([[-96, -92], [100, -98], [104, 96], [-100, 100]], COPPER);
  // patina blotches hugging the edges
  ctx.save(); ctx.beginPath(); ctx.moveTo(-96, -92); ctx.lineTo(100, -98); ctx.lineTo(104, 96); ctx.lineTo(-100, 100); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 14; i++) {
    const side = i % 4, f = rnd(i + 3), r = 14 + rnd(i + 9) * 22;
    const [x, y] = side === 0 ? [lerp(-100, 100, f), -100] : side === 1 ? [100, lerp(-100, 100, f)] : side === 2 ? [lerp(-100, 100, f), 100] : [-100, lerp(-100, 100, f)];
    disc(x, y, r, PATINA);
  }
  ctx.globalAlpha = 0.25; disc(-30, -40, 60, '#D89A62'); // worn shine
  ctx.restore();
  ctx.strokeStyle = '#8A5228'; ctx.lineWidth = 5; ctx.strokeRect(-80, -80, 160, 160);
  if (g > 0) glow(0, 0, 150, '255,205,110', 0.35 * g);
  emblem(g);
  // moving glint across the face
  const gx = ((lt * 90) % 400) - 200;
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#FFF1D0'; poly([[gx - 20, -100], [gx + 10, -100], [gx - 40, 100], [gx - 70, 100]], '#FFF1D0'); ctx.restore();
}
// newsprint stack: thin offset sheets; top sheet carries abstract grey bars only (no letters)
function stack(x, y, w, n, sk = 0) {
  for (let i = 0; i < n; i++) {
    const yy = y - i * 7, dx = Math.sin(i * 1.7) * 6;
    poly([[x + dx, yy], [x + w + dx, yy], [x + w + dx + sk, yy - 8], [x + dx + sk, yy - 8]], i % 2 ? '#CFC6B0' : NEWS);
  }
  const ty = y - n * 7;
  poly([[x, ty], [x + w, ty], [x + w + sk * 6, ty - 60], [x + sk * 6, ty - 60]], NEWS);
  ctx.fillStyle = '#A9A397';
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    const f = (r + 0.6) / 6, xx = lerp(x, x + sk * 6, f) + 12 + c * (w - 20) / 3, yy = ty - 60 * f;
    ctx.fillRect(xx, yy - 2, (w - 50) / 3 * (0.7 + 0.3 * rnd(r * 3 + c)), 4);
  }
}

export function buildB(add, cue) {
  // ===== b1: night newspaper desk, the faceless editor in profile over an empty velvet coin tray =====
  const b1 = L(4), b2 = L(5) - 0.15, tNews = Wd('newspaper', 4), tProof = Wd('proof', 4), tMetal = Wd('metal', 4);
  cue(b1 + 0.03, 'whoosh', { gain: 0.2 });
  cue(tNews + 0.05, 'tock', { gain: 0.25 });
  cue(tProof + 0.08, 'sparkle', { gain: 0.18 });
  add({ id: 'b1-editor-desk', at: b1, cam: [560, 1100], zoom: 0.035, note: 'night newspaper office: ONE faceless man in a white shirt in profile bends over an EMPTY velvet coin tray with a brass magnifier under a desk lamp cone; blank newsprint stacks (grey bars only), palmyra in the night window; at "proof" the empty slot under the lens glints (KRISHNAMURTHY, NEWSPAPER EDITOR)', draw: (lt, d) => {
    P.bg(lt, { bands: NIGHTW, sun: null, horizon: 1040 });
    // window with a night sky + palmyra outside
    const wx = 110, wy = 430, ww = 330, wh = 420;
    ctx.fillStyle = '#0E1222'; ctx.fillRect(wx - 16, wy - 16, ww + 32, wh + 32);
    ctx.fillStyle = '#25305A'; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#2E3A66'; ctx.fillRect(wx, wy + wh * 0.55, ww, wh * 0.45);
    ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    disc(wx + 240, wy + 90, 34, '#E9E1C8'); disc(wx + 254, wy + 82, 30, '#25305A');
    for (let i = 0; i < 10; i++) { ctx.fillStyle = `rgba(246,236,210,${0.4 + 0.3 * Math.sin(lt * 3 + i)})`; ctx.fillRect(wx + rnd(i + 5) * ww, wy + rnd(i + 15) * wh * 0.5, 4, 4); }
    palmyra(wx + 110, wy + wh + 20, 0.95, lt, '#111626');
    ctx.restore();
    ctx.fillStyle = '#0E1222'; ctx.fillRect(wx + ww / 2 - 7, wy, 14, wh); ctx.fillRect(wx, wy + wh / 2 - 6, ww, 12);
    // back stacks of newsprint on a side shelf
    stack(640, 1010, 200, 12, 2); stack(860, 1000, 150, 8, 2);
    // the desk top (perspective) + front edge
    poly([[-60, 1040], [1140, 1040], [1300, 1560], [-220, 1560]], '#5A3A24');
    ctx.fillStyle = '#3E2717'; ctx.fillRect(-300, 1560, W + 600, 80); ctx.fillStyle = '#21150D'; ctx.fillRect(-300, 1640, W + 600, 600);
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#3E2717'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const y = 1080 + i * 80; ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1200, y + 6); ctx.stroke(); } ctx.restore();
    // the man (behind the desk, in profile facing right, bent over the tray). faceless.
    const lean = Math.sin(lt * 0.9) * 0.02;
    ctx.save(); ctx.translate(300, 1050); ctx.rotate(lean);
    // chair back
    poly([[-150, 10], [-120, -430], [-80, -430], [-100, 10]], '#2A1B12');
    // torso (white shirt), bent forward
    ctx.fillStyle = SHIRT; ctx.beginPath(); ctx.moveTo(-110, 10); ctx.quadraticCurveTo(-140, -220, -60, -330); ctx.quadraticCurveTo(20, -390, 110, -330); ctx.quadraticCurveTo(140, -200, 120, 10); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#5A5A70'; ctx.beginPath(); ctx.moveTo(-110, 10); ctx.quadraticCurveTo(-140, -220, -60, -330); ctx.quadraticCurveTo(-60, -150, -30, 10); ctx.closePath(); ctx.fill(); ctx.restore();
    // collar line
    ctx.strokeStyle = '#CFC9BB'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, -360); ctx.lineTo(70, -320); ctx.stroke();
    // neck + head bent down, blank (no features), dark hair cap at the back
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(30, -350); ctx.lineTo(80, -380); ctx.lineTo(100, -340); ctx.lineTo(60, -320); ctx.fill();
    disc(108, -400, 64, SKIN);
    ctx.fillStyle = '#1A1412'; ctx.beginPath(); ctx.arc(108, -400, 66, Math.PI * 0.85, Math.PI * 1.75); ctx.closePath(); ctx.fill();
    // lamp warm rim on the head + shoulder
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = LAMP; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(108, -400, 62, -Math.PI * 0.3, Math.PI * 0.25); ctx.stroke(); ctx.restore();
    ctx.restore();
    // lamp: base + arm + shade, warm cone onto the tray
    const lx = 880, sx = 700, sy = 640;
    const cone = ctx.createLinearGradient(sx, sy, 600, 1260); cone.addColorStop(0, 'rgba(245,198,107,0.55)'); cone.addColorStop(1, 'rgba(245,198,107,0.12)');
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(sx - 60, sy + 40); ctx.lineTo(sx + 50, sy + 60); ctx.lineTo(880, 1330); ctx.lineTo(330, 1300); ctx.closePath(); ctx.fill();
    glow(610, 1260, 380, '245,198,107', 0.35);
    // empty velvet coin tray (perspective) with empty slots
    const tx = 610, ty = 1270;
    const T = (u, v) => [tx + u * 230 + v * 40, ty + v * 110];
    ctx.save(); ctx.globalAlpha = 0.4; poly([T(-1, -1), T(1, -1), T(1, 1), T(-1, 1)].map(([x, y]) => [x + 12, y + 18]), '#140C08'); ctx.restore();
    poly([T(-1.06, -1.1), T(1.06, -1.1), T(1.06, 1.12), T(-1.06, 1.12)], '#8A6A3A');
    poly([T(-1, -1), T(1, -1), T(1, 1), T(-1, 1)], VELVET);
    const lensK = eio(seg(lt, 0.2, d - 0.3));
    const mx = lerp(460, 700, lensK), my = 1250 + Math.sin(lt * 1.4) * 10;
    const slotGlint = P.inn(lt, tProof - b1 + 0.05, 0.5) * (0.75 + 0.25 * Math.sin(lt * 6));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const [x, y] = T(-0.72 + c * 0.48, -0.45 + r * 0.9);
      ctx.beginPath(); ctx.ellipse(x, y, 40, 22, 0, 0, TAU); ctx.fillStyle = '#3A121C'; ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#7A3242'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 3, 40, 22, 0, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
    }
    // the man's arm reaching to the magnifier
    ctx.strokeStyle = SHIRT; ctx.lineWidth = 48; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(390, 760); ctx.quadraticCurveTo(450, 1000, mx - 70, my + 40); ctx.stroke();
    disc(mx - 74, my + 44, 22, SKIN);
    // brass magnifier: handle + ring + glass; slot under the lens glints at 'proof'
    ctx.strokeStyle = '#7A5A20'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(mx - 90, my + 54); ctx.lineTo(mx - 52, my + 34); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(mx, my, 70, 52, -0.15, 0, TAU); ctx.fillStyle = 'rgba(255,240,200,0.22)'; ctx.fill(); ctx.restore();
    if (slotGlint > 0) {
      glow(mx + 6, my + 4, 90, '255,215,120', 0.7 * slotGlint);
      ctx.save(); ctx.globalAlpha = slotGlint; ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -lt * 30;
      ctx.beginPath(); ctx.ellipse(mx + 4, my + 4, 46, 26, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    ctx.strokeStyle = '#C9993A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(mx, my, 70, 52, -0.15, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#F2D27A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(mx, my, 70, 52, -0.15, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(mx - 10, my - 8, 42, 28, -0.15, Math.PI * 1.15, Math.PI * 1.5); ctx.stroke(); ctx.restore();
    // a loose sheet of blank newsprint on the desk (grey bars only)
    ctx.save(); ctx.translate(150, 1360); ctx.rotate(-0.08);
    ctx.fillStyle = NEWS; ctx.fillRect(-120, -70, 240, 150);
    ctx.fillStyle = '#A9A397'; ctx.fillRect(-100, -54, 200, 14);
    for (let i = 0; i < 6; i++) { ctx.fillRect(-100, -26 + i * 15, 92, 5); ctx.fillRect(8, -26 + i * 15, 92 * (0.6 + 0.4 * rnd(i)), 5); }
    ctx.restore();
    // lamp body (drawn over the cone)
    ctx.fillStyle = '#2E2A22'; ctx.beginPath(); ctx.ellipse(lx, 1110, 90, 26, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3A342A'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(lx, 1100); ctx.lineTo(lx + 30, 820); ctx.lineTo(sx + 40, sy - 10); ctx.stroke();
    poly([[sx - 80, sy + 40], [sx + 60, sy + 70], [sx + 60, sy - 40], [sx + 10, sy - 60]], '#3A2E1E');
    ctx.fillStyle = '#FFE6A8'; ctx.beginPath(); ctx.ellipse(sx - 10, sy + 56, 72, 14, 0.2, 0, TAU); ctx.fill();
    glow(sx - 10, sy + 60, 120, '255,220,140', 0.5);
    P.tag('KRISHNAMURTHY', 560, 220, lt, 0.25, { bg: VELVET, size: 60 });
    P.tag('NEWSPAPER EDITOR', 610, 340, lt, tNews - b1 + 0.05, { bg: '#4A4E66', size: 46, rot: 0.03 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ===== b2: wide Amaravathi riverbed, braided teal channels, panners bent over swirling pans =====
  const b3 = L(6) - 0.15, tAm = Wd('Amaravathi', 5), tGold = Wd('gold', 5);
  cue(b2 + 0.05, 'whoosh', { gain: 0.28 });
  cue(tGold + 0.1, 'bubbles', { gain: 0.12, dur: 1.6 });
  cue(Wd('sifted', 5) + 0.05, 'slide', { gain: 0.15 });
  add({ id: 'b2-riverbed-panners', at: b2, cam: [540, 1000], zoom: 0.035, note: 'warm morning, low wide view over the very wide pale-gold Amaravathi riverbed: braided teal channels catching the sky, sand ripples, far granite hillocks, palmyras and ochre/rose fields on the far bank; small faceless panners in indigo and rust bent over round wooden pans that swirl, one big near panner (AMARAVATHI RIVER, GOLD PANNERS)', draw: (lt, d) => {
    const HZ = 700, pan_x = lerp(30, -30, eio(clamp(lt / d)));
    P.bg(lt, { bands: ['#F7E6BC', '#F3D59E', '#EFC487', '#E9B37A'], sun: [300, 560, 110], sunCol: '#FBE7B0', horizon: HZ });
    ctx.save(); ctx.translate(pan_x, 0);
    P.hills(HZ - 40, '#A29484', 4, 40); P.hills(HZ - 10, GRANITE, 8, 34);
    // far bank fields + palmyras
    ctx.fillStyle = OCHRE; ctx.fillRect(-300, HZ, W + 600, 40); ctx.fillStyle = ROSE; ctx.fillRect(-300, HZ + 16, 520, 24); ctx.fillRect(700, HZ + 10, 700, 20);
    for (let i = 0; i < 9; i++) palmyra(-120 + i * 160 + rnd(i) * 60, HZ + 30, 0.28 + rnd(i + 3) * 0.12, lt);
    // the riverbed
    ctx.fillStyle = SAND; ctx.fillRect(-300, HZ + 38, W + 600, H);
    // sand ripple arcs
    ctx.save(); ctx.strokeStyle = RIPPLE; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const u = rnd(i + 50), y = HZ + 60 + u * u * 1000, x = rnd(i + 70) * 1400 - 160, w = 30 + u * 120; ctx.globalAlpha = 0.6; ctx.lineWidth = 2 + u * 5; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - 8 - u * 10, x + w, y); ctx.stroke(); }
    ctx.restore();
    // braided teal channels: near-parallel threads inside one wide corridor that drift, split and rejoin, widening toward camera
    const Y = (u) => HZ + 44 + u * u * 1250, MID = (u) => 470 + Math.sin(u * 2.1 + 0.6) * 160 * u, SPR = (u) => 110 + u * 260;
    const chX = (k, u) => MID(u) + ((k - 1.5) * 0.62 + Math.sin(u * 5.5 + k * 1.9) * 0.42) * SPR(u);
    const chW = (k, u) => (3 + u * 46) * (0.7 + 0.3 * Math.sin(u * 7 + k * 2.3)) * (k === 1 ? 1.5 : 1);
    // wet darker sand under the braid
    { const A = [], B = []; for (let i = 0; i <= 40; i++) { const u = i / 40; A.push([MID(u) - SPR(u) * 1.25, Y(u)]); B.push([MID(u) + SPR(u) * 1.25, Y(u)]); }
      ctx.save(); ctx.globalAlpha = 0.35; poly(A.concat(B.reverse()), RIPPLE); ctx.restore(); }
    for (let k = 0; k < 4; k++) {
      const A = [], B = [];
      for (let i = 0; i <= 48; i++) { const u = i / 48 * 1.05, x = chX(k, u), w = chW(k, u); A.push([x - w, Y(u)]); B.push([x + w, Y(u)]); }
      poly(A.concat(B.reverse()), TEAL);
      ctx.save(); ctx.strokeStyle = '#BFE3DE'; ctx.lineCap = 'round';
      for (let j = 0; j < 5; j++) {
        const u = (j / 5 + lt * 0.05 + k * 0.13) % 1, x = chX(k, u), y = Y(u), w = chW(k, u);
        ctx.globalAlpha = 0.7; ctx.lineWidth = 2 + u * 4; ctx.beginPath(); ctx.moveTo(x - w * 0.6, y); ctx.lineTo(x + w * 0.5, y + 1); ctx.stroke();
      }
      ctx.restore();
    }
    // panners: far to near
    const ps = [[180, 830, 0.24, INDIGO, 0, 1], [720, 850, 0.26, RUST, 1, 0], [930, 900, 0.3, INDIGO, 2, 1], [380, 960, 0.36, RUST, 3, 0], [120, 1110, 0.5, INDIGO, 4, 0], [590, 1080, 0.46, RUST, 5, 1]];
    for (const [x, y, s, col, seed, flip] of ps) panner(x, y, s, lt, { col, seed, flip, cloth: col === RUST ? '#E9E2D0' : '#C98F72' });
    ctx.restore();
    // near big panner, right foreground, bent over a swirling pan
    panner(720 + pan_x * 1.6, 1500, 1.05, lt, { col: RUST, seed: 7, flip: 1, cloth: '#E9E2D0' });
    P.tag('AMARAVATHI RIVER', 540, 220, lt, tAm - b2 + 0.05, { bg: '#2F7F82', size: 58 });
    P.tag('GOLD PANNERS', 560, 345, lt, tGold - b2 + 0.05, { bg: RUST, size: 52, rot: 0.03 });
    P.vignette(0.25); P.grain(); P.border();
  } });

  // ===== b3: a square copper coin lifted from the pan into a light shaft; the bow emblem glows gold at 'bow' =====
  const b4 = L(7) - 0.12, t1987 = Wd('1987', 6), tBow = Wd('bow', 6);
  cue(b3 + 0.05, 'whoosh', { gain: 0.22 });
  cue(b3 + 0.45, 'plop', { gain: 0.2 });
  cue(tBow + 0.02, 'thud', { gain: 0.22 });
  cue(tBow + 0.06, 'sparkle', { gain: 0.3 });
  add({ id: 'b3-coin-lift', at: b3, cam: [540, 900], zoom: 0.03, note: 'close on a swirling wooden pan in shaded teal water; a faceless hand (rust sleeve) lifts a small SQUARE copper coin with patina edges up into a diagonal light shaft, drips falling, dust motes; at "bow" the raised bow-and-arrow emblem glows gold (1987)', draw: (lt, d) => {
    // shaded water background with ripple rings
    P.bg(lt, { bands: ['#1F4446', '#24504F', '#2A5C5A', '#2E6662'], sun: null, horizon: 1900 });
    ctx.save(); ctx.strokeStyle = '#4FA3A5'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) { const k = (lt * 0.35 + i / 5) % 1; ctx.globalAlpha = 0.35 * (1 - k); ctx.beginPath(); ctx.ellipse(540, 1420, 480 + k * 420, 170 + k * 150, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#8FC9C4'; for (let i = 0; i < 14; i++) { const x = ((rnd(i) * 1300 + lt * 14) % 1300) - 110, y = 180 + rnd(i + 20) * 900; ctx.fillRect(x, y, 50 + rnd(i + 5) * 80, 4); } ctx.restore();
    // the pan, big, at the bottom
    pan(540, 1440, 470, 175, lt, { seed: 11, rock: 0.4 });
    // light shaft from upper right
    ctx.save();
    const sh = ctx.createLinearGradient(900, 0, 420, 1300); sh.addColorStop(0, 'rgba(255,236,180,0.5)'); sh.addColorStop(1, 'rgba(255,236,180,0.06)');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(720, -200); ctx.lineTo(1160, -200); ctx.lineTo(760, 1500); ctx.lineTo(300, 1500); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 22; i++) { const f = (rnd(i) + lt * 0.05) % 1, x = lerp(940, 530, f) + (rnd(i + 30) - 0.5) * 300, y = lerp(-100, 1400, f); ctx.globalAlpha = 0.5 * Math.sin(f * Math.PI); disc(x, y, 3 + rnd(i + 7) * 3, '#FFF1C8'); }
    ctx.restore();
    // coin rises from the pan into the shaft
    const lift = eio(seg(lt, 0.35, 2.0)), cx = lerp(560, 560, lift), cy = lerp(1400, 820, lift);
    const sc = lerp(0.6, 1.6, lift) + 0.3 * eio(seg(lt, 2.0, d));
    const g = eo(seg(lt, tBow - b3, tBow - b3 + 0.45));
    // drips off the coin while rising
    for (let i = 0; i < 8; i++) {
      const ph = (lt * 1.3 + rnd(i)) % 1, age = lt - 0.5; if (age < 0 || age > 3.2) continue;
      ctx.save(); ctx.globalAlpha = 0.75 * (1 - ph) * clamp(3.2 - age); disc(cx + (rnd(i + 3) - 0.5) * 160 * sc, cy + 100 * sc + ph * 420, 6, '#BFE3DE'); ctx.restore();
    }
    glow(cx, cy, 340 * sc, '255,215,130', 0.25 + 0.5 * g);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(-0.08 + Math.sin(lt * 0.9) * 0.04);
    coin(g, lt);
    ctx.restore();
    // the hand: rust sleeve from the lower right, thumb + finger pinching the coin's lower right corner
    const hx = cx + 92 * sc, hy = cy + 96 * sc;
    ctx.lineCap = 'round';
    ctx.strokeStyle = RUST; ctx.lineWidth = 120; ctx.beginPath(); ctx.moveTo(1240, 2000); ctx.quadraticCurveTo(1060, hy + 320, hx + 150, hy + 110); ctx.stroke();
    ctx.strokeStyle = SKIN; ctx.lineWidth = 78; ctx.beginPath(); ctx.moveTo(hx + 170, hy + 120); ctx.lineTo(hx + 60, hy + 40); ctx.stroke();
    ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(hx + 60, hy + 40); ctx.lineTo(hx - 10, hy - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 70, hy + 20); ctx.lineTo(hx + 20, hy - 50); ctx.stroke();
    if (g > 0) P.burst(cx, cy, lt, tBow - b3, { col: GOLD, r: 330, n: 12 });
    P.tag('1987', 300, 260, lt, t1987 - b3 + 0.05, { bg: COPPER, size: 92 });
    P.vignette(0.45); P.grain(); P.border();
  } });

  // ===== b4: the gold bow grows; its curve becomes the bend of the Amaravathi round a far dashed-gold city =====
  const tChera = Wd('Chera', 7), tSign = Wd('sign', 7);
  cue(b4 + 0.04, 'whoosh', { gain: 0.25 });
  cue(b4 + 0.3, 'swell', { gain: 0.16, dur: 2.0 });
  cue(tChera + 0.05, 'sparkle', { gain: 0.25 });
  add({ id: 'b4-bow-river-bend', at: b4, cam: [540, 1000], zoom: 0.03, note: 'the glowing gold bow emblem grows off the fading copper coin, the arrow + string fade, and the bow curve morphs into the teal bend of the Amaravathi on a warm ochre/rose Kongu plain with palmyras and granite hillocks, wrapping a far dashed glowing gold walled-city outline with low towers (CHERA SIGN), hold to L(8)', draw: (lt, d) => {
    const mk = eio(seg(lt, 0.15, 1.05)), land = eio(seg(lt, 0.1, 0.75)), coinA = 1 - eo(seg(lt, 0.0, 0.45));
    // landscape (fades in under the morph)
    const HZ = 640;
    P.bg(lt, { bands: ['#F4DCA8', '#F0C98E', '#EAB57A', '#E2A06E'], sun: [820, 470, 90], sunCol: '#FBE7B0', horizon: HZ });
    P.hills(HZ - 20, '#A29484', 3, 36); P.hills(HZ, GRANITE, 6, 26);
    ctx.fillStyle = OCHRE; ctx.fillRect(-300, HZ + 20, W + 600, H);
    for (let i = 0; i < 12; i++) { const y0 = HZ + 20 + Math.pow(i / 12, 1.8) * 1300, y1 = HZ + 20 + Math.pow((i + 0.5) / 12, 1.8) * 1300; ctx.fillStyle = i % 2 ? ROSE : '#D2AE70'; ctx.globalAlpha = 0.85; ctx.fillRect(-300, y0, W + 600, y1 - y0); }
    ctx.globalAlpha = 1;
    // the river path (bottom -> left bend -> back to the horizon)
    const RP = []; for (let i = 0; i <= 32; i++) RP.push(bez([430, 1780], [-40, 1320], [120, 820], [760, 690], i / 32));
    const BP = bowPts(32).map(([x, y]) => [560 + x * 4.6, 980 + y * 4.6]);
    const pts0 = BP.map(([x, y], i) => [lerp(x, RP[i][0], mk), lerp(y, RP[i][1], mk)]);
    // extend both ends once it is a river: off the bottom of the frame, and on toward the horizon at the right
    const pts = [[lerp(pts0[0][0], 540, mk), lerp(pts0[0][1], 2080, mk)], ...pts0];
    for (let i = 1; i <= 8; i++) { const f = i / 8, e = bez([760, 690], [900, 670], [1060, 660], [1220, 658], f); pts.push([lerp(pts0[32][0], e[0], mk), lerp(pts0[32][1], e[1], mk)]); }
    // city outline inside the bend (far, dashed glowing gold) — drawn before the river so the banks overlap its foot
    const cityK = eo(seg(lt, 0.6, 1.4));
    const palms = [[90, 760, 0.3], [960, 820, 0.36], [1000, 1180, 0.6], [880, 1500, 0.8], [140, 1560, 0.75], [700, 760, 0.26]];
    // dark cover that the landscape fades in through
    ctx.save(); ctx.globalAlpha = 1 - land; ctx.fillStyle = '#1F3A3C'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
    if (land > 0) for (const [x, y, s] of palms) { ctx.save(); ctx.globalAlpha = land; palmyra(x, y, s, lt); ctx.restore(); }
    // fading coin under the emblem
    if (coinA > 0) { ctx.save(); ctx.globalAlpha = coinA; ctx.translate(560, 980); ctx.scale(4.6, 4.6); ctx.rotate(-0.06); coin(1, lt); ctx.restore(); }
    // river: sand bank under, teal water over, width growing with depth; colour gold -> teal through the morph
    const wAt = (y, base) => lerp(base, base * (0.3 + 0.9 * clamp((y - HZ) / 1100)), mk);
    ctx.lineCap = 'round';
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], ym = (y0 + y1) / 2;
      ctx.save(); ctx.globalAlpha = mk; ctx.strokeStyle = SAND; ctx.lineWidth = wAt(ym, 220); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
    }
    glow(pts0[16][0], pts0[16][1], 300, '255,210,120', 0.5 * (1 - mk));
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], ym = (y0 + y1) / 2;
      ctx.strokeStyle = P.mix(GOLD, TEAL, mk); ctx.lineWidth = lerp(55, wAt(ym, 120), mk); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // braided glints on the water once it is a river
    if (mk > 0.6) {
      ctx.save(); ctx.globalAlpha = (mk - 0.6) * 2; ctx.strokeStyle = '#BFE3DE'; ctx.lineWidth = 4;
      for (let j = 0; j < 9; j++) { const f = (j / 9 + lt * 0.08) % 1, i = Math.floor(f * (pts.length - 2)) + 1, [x, y] = pts[i], w = 10 + (y - HZ) * 0.05; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y + 2); ctx.stroke(); }
      ctx.restore();
    }
    // the arrow + string fade off the emblem (drawn at emblem scale)
    const fadeA = 1 - eo(seg(lt, 0.05, 0.6));
    if (fadeA > 0) {
      ctx.save(); ctx.translate(560, 980); ctx.scale(4.6, 4.6); ctx.globalAlpha = fadeA;
      ctx.strokeStyle = GOLD; ctx.lineCap = 'round'; ctx.lineWidth = 5;
      const e = bowPts(32); path([e[0], [e[0][0] + 4, 0], e[32]]); ctx.stroke();
      ctx.lineWidth = 6; path([[30, 0], [-72, 0]]); ctx.stroke(); poly([[-88, 0], [-66, -12], [-66, 12]], GOLD);
      ctx.restore();
    }
    // the far city (dashed glowing outline, low towers), inside the bend
    if (cityK > 0) {
      const cx = 520, cy = 1090, s = 1.05;
      const wall = [[-230, 0], [-230, -70], [-180, -70], [-180, -120], [-130, -120], [-130, -70], [-40, -70], [-40, -150], [40, -150], [40, -70], [130, -70], [130, -120], [180, -120], [180, -70], [230, -70], [230, 0]];
      const ptsC = wall.map(([x, y]) => [cx + x * s, cy + y * s]);
      let len = 0; for (let i = 1; i < ptsC.length; i++) len += Math.hypot(ptsC[i][0] - ptsC[i - 1][0], ptsC[i][1] - ptsC[i - 1][1]);
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      glow(cx, cy - 70, 320, '255,240,200', 0.45 * cityK);
      const partial = () => { ctx.beginPath(); ctx.moveTo(ptsC[0][0], ptsC[0][1]); let acc = 0; const lim = len * cityK;
        for (let i = 1; i < ptsC.length; i++) { const sl = Math.hypot(ptsC[i][0] - ptsC[i - 1][0], ptsC[i][1] - ptsC[i - 1][1]); if (acc + sl <= lim) ctx.lineTo(ptsC[i][0], ptsC[i][1]); else { const f = (lim - acc) / sl; ctx.lineTo(lerp(ptsC[i - 1][0], ptsC[i][0], f), lerp(ptsC[i - 1][1], ptsC[i][1], f)); break; } acc += sl; } };
      ctx.globalAlpha = 0.45 * cityK; ctx.strokeStyle = '#FFF0C0'; ctx.lineWidth = 26; partial(); ctx.stroke();
      ctx.setLineDash([26, 16]); ctx.lineDashOffset = -lt * 30;
      ctx.globalAlpha = 0.6 * cityK; ctx.strokeStyle = '#5A3A14'; ctx.lineWidth = 16; partial(); ctx.stroke();
      ctx.globalAlpha = cityK; ctx.strokeStyle = GOLD; ctx.lineWidth = 10; partial(); ctx.stroke(); ctx.setLineDash([]);
      // dashed base line
      ctx.globalAlpha = 0.6 * cityK; ctx.lineWidth = 5; ctx.setLineDash([14, 14]); path([[cx - 260, cy + 6], [cx + 260, cy + 6]]); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    P.tag('CHERA SIGN', 540, 240, lt, tChera - b4 + 0.05, { bg: '#8A5A1C', size: 64 });
    void tSign;
    P.vignette(0.3); P.grain(); P.border();
  } });
}
