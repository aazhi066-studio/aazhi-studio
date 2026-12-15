// v64 part A: lines 0-3 (0 .. L(4)). AAZHI 38 #32 Vellore: Sri Vikrama Rajasinha, the last king of Kandy.
// Episode devices: THE PEARL (Muthu Mandapam, "pearl pavilion") + THE EMPTY THRONE.
//
// SHARED EXPORTS (pure functions of time, shared ctx, drawn in the current transform; they never call grain/border):
//   C                                colour code (ART.md): hills[3] mist lake dawn[3] teak[2] glow gold sea[2] moon foam granite
//                                    graniteSh graniteHi moat cell winLight sand[2] dusk[2] pearl pearlSh crimson king sash chief
//                                    chiefCloth redcoat ink cream  + extras: skin (flat faceless head tone) rope clay
//   throne(x, y, s, lt, o={})        plain carved teak-and-gold throne, y = floor line, ~370*s wide, ~560*s tall (arch top at
//                                    y-560*s, seat cushion top at y-262*s). o.crown bool (plain cap-crown on the cushion),
//                                    o.a alpha, o.glow 0..1 (warm shaft of light from above + halo).
//   king(x, y, s, lt, o={})          faceless king (ivory robe, maroon sash, plain gold cap-crown), y = feet, ~525*s tall.
//                                    o.pose 'stand'|'sit'|'walk' ('sit' fits throne() at the same x, y, s), o.flip, o.a,
//                                    o.crown (default true), o.bound (rope loop on the wrists), o.tint [hex,k], o.phase (walk).
//   chief(x, y, s, lt, o={})         faceless white-clad chief, ochre waist cloth, wide flat white cap, y = feet, ~480*s tall.
//                                    o.turn 0..1 (0 front, hands clasped | 1 back turned, darker, cloth knot at the back),
//                                    o.flip, o.a, o.tint.
//   redcoat(x, y, s, lt, o={})       faceless red-coat in side view facing RIGHT (o.flip = left), white cross-belts, black
//                                    shako, plain shouldered musket, y = feet, ~470*s tall. o.walk (march cycle), o.phase, o.a, o.tint.
//   pearl(x, y, r, lt, o={})         one glossy white pearl with highlight + soft glow, o.a, o.glow (multiplier, default 1).
//   velloreFort(lt, o={})            full-frame VELLORE FORT: sky, granite block curtain wall with rounded-merlon parapet and three
//                                    round bastions, wide dark-green moat with reflections. o.night (moonlit), o.pan px,
//                                    o.ripple [x,y,t0] splash rings, o.moatY (default 1180), o.wallTop (bastion tops, default 640),
//                                    o.sky [bands] override. Returns { moatY, wallTop }.
//   memorial(x, y, s, lt, o={})      small pearl-white domed memorial pavilion, y = ground, ~420*s wide, ~440*s tall. o.glow 0..1,
//                                    o.night, o.a. No text, no symbols.
//   a1Pearl(lt)                      the hook (full frame incl. shake; caller adds P.grain(); P.border()). Valid lt in [-2, 1.4]:
//                                    a white pearl falls (already mid-fall at 0) into the moonlit Vellore moat, hits at 0.55.
//   EXTRAS: crownCap(x, y, s, lt, o)  the plain gold cap-crown alone, y = bottom of the band, ~108*s wide, ~86*s tall (o.rot, o.a)
//           hall(lt, o)              full-frame dark teak throne-hall background (pillars, beam, floor, warm glow, two stand
//                                    lamps); o.floorY (1300), o.pan, o.lamps (true), o.lean (-1..1 flame lean), o.dim 0..1.
//           standLamp(x, y, s, lt, o) tall plain brass stand lamp, y = floor, flame ~y-400*s; o.lean, o.lit 0..1
//           oilLamp(x, y, s, lt, o)  small clay oil lamp, y = base, flame tip ~y-70*s; o.lit 0..1 (0 = out), o.a, o.glow
//           glow(x, y, r, hexOrRgb, a) | birds(x, y, lt, n, s, col) | ripples(x, y, lt, t0, o)
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawTNMap } from './tn_map.js';
import { ctx, W, H, clamp, lerp, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';

// ---------- colour code (ART.md) ----------
export const C = {
  hills: ['#2E5B57', '#4F8577', '#8DB59A'], mist: '#DCE8DE', lake: '#3E6E80', dawn: ['#F7D9A8', '#EFAE86', '#C9858E'],
  teak: ['#3A2418', '#5C3A26'], glow: '#F4B860', gold: '#D9A63A',
  sea: ['#0E1A2C', '#1D2F4A'], moon: '#F3EBD0', foam: '#CFE3EA',
  granite: '#8F8578', graniteSh: '#5F574E', graniteHi: '#BDB2A2', moat: '#1F3B36',
  cell: '#2B2C33', winLight: '#F2E2B6', sand: ['#E8D3A8', '#CDB283'], dusk: ['#F2B880', '#B9708A'],
  pearl: '#F5F1E6', pearlSh: '#D8D2C4', crimson: '#C8243A',
  king: '#EFE6D2', sash: '#7A2232', chief: '#F4F1EA', chiefCloth: '#C98F3A', redcoat: '#B8322E',
  ink: '#1C1A22', cream: '#F6ECD2', skin: '#6A4A3A', rope: '#9A7A48', clay: '#9A5434',
};
const mix = P.mix;

// ---------- local primitives ----------
const ell = (x, y, rx, ry, col, rot = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const circ = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
const stroke = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
const rect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const rrect = (x, y, w, h, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const fract = (v) => v - Math.floor(v);
const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const tinter = (o = {}) => { const tn = o.tint || null; return (c) => (tn ? mix(c, tn[0], tn[1]) : c); };
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
const alpha = (a, fn) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };

export function glow(x, y, r, rgb, a) {
  if (a <= 0 || r <= 0) return;
  if (rgb[0] === '#') rgb = hexRgb(rgb);
  const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${rgb},${clamp(a)})`); g.addColorStop(0.45, `rgba(${rgb},${clamp(a) * 0.4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function birds(x, y, lt, n = 5, s = 1, col = '#2A2A30') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 5 * s;
  for (let i = 0; i < n; i++) {
    const bx = x + (rnd(i * 2.1) - 0.5) * 260 * s + lt * 40 * s, by = y + (rnd(i * 4.7) - 0.5) * 140 * s + Math.sin(lt * 1.5 + i) * 10 * s;
    const f = Math.sin(lt * 9 + i * 1.7) * 10 * s, ww = (12 + rnd(i) * 6) * s;
    ctx.beginPath(); ctx.moveTo(bx - ww, by - f); ctx.quadraticCurveTo(bx - ww * 0.4, by - 4 * s, bx, by + 3 * s); ctx.quadraticCurveTo(bx + ww * 0.4, by - 4 * s, bx + ww, by - f); ctx.stroke();
  }
  ctx.restore();
}
// expanding flat ellipse rings on water (t0 = impact time). o.n rings, o.speed px/s, o.col, o.flat (ry/rx), o.life s
export function ripples(x, y, lt, t0, o = {}) {
  const n = o.n ?? 4, sp = o.speed ?? 260, life = o.life ?? 2.2, flat = o.flat ?? 0.22;
  ctx.save(); ctx.strokeStyle = o.col || C.foam; ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const tt = lt - t0 - k * 0.2; if (tt <= 0 || tt > life) continue;
    const r = 20 + tt * sp * (1 - k * 0.08), a = (1 - tt / life) * (o.a ?? 0.8);
    ctx.globalAlpha = a; ctx.lineWidth = Math.max(1.5, 7 - tt * 2.5);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * flat, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// ======================================================================= CROWN (plain gold cap-crown)
export function crownCap(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), gold = tn(C.gold), dk = mix(gold, '#4A2E0C', 0.45), hi = mix(gold, '#FFF4C8', 0.55);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  // dome
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -22, 46, 54, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
  rect(-60, -90, 120, 80, dk); ell(-9, -24, 46, 58, gold); ell(-20, -50, 8, 15, hi, -0.45);
  ctx.restore();
  // knob
  circ(0, -78, 9, gold); circ(-3, -81, 3, hi);
  // band
  rrect(-54, -27, 108, 27, 5, gold); rrect(-54, -9, 108, 9, [0, 0, 5, 5], dk); rect(-46, -23, 72, 4, hi);
  ctx.restore();
}

// ======================================================================= THRONE
export function throne(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), t0 = tn(C.teak[0]), t1 = tn(C.teak[1]), t2 = mix(t1, '#A0704A', 0.35), gold = tn(C.gold), goldDk = mix(gold, '#4A2E0C', 0.4);
  const cush = tn(C.sash), cushHi = mix(cush, '#E08A8A', 0.3), gl = clamp(o.glow ?? 0);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  if (gl > 0) {
    glow(0, -320, 620, C.glow, 0.45 * gl);
    // pool of light on the floor
    alpha(0.35 * gl, () => ell(0, 4, 320, 46, C.glow));
  }
  // floor shadow
  alpha(0.35, () => ell(0, 4, 230, 22, '#120A06'));
  // plinth
  rrect(-190, -48, 380, 48, 4, t0); rect(-190, -48, 380, 8, gold); rect(-176, -16, 352, 4, goldDk);
  // high back: straight sides + arched top (outer teak, gold trim, inner panel)
  const back = (inset) => { ctx.beginPath(); ctx.moveTo(-130 + inset, -236); ctx.lineTo(-130 + inset, -430); ctx.arc(0, -430, 130 - inset, Math.PI, 0); ctx.lineTo(130 - inset, -236); ctx.closePath(); };
  back(0); ctx.fillStyle = t1; ctx.fill();
  back(14); ctx.strokeStyle = gold; ctx.lineWidth = 8; ctx.stroke();
  back(30); ctx.fillStyle = t0; ctx.fill();
  // carved vertical flutes in the inner panel
  ctx.save(); back(30); ctx.clip(); ctx.globalAlpha *= 0.35;
  for (let i = -3; i <= 3; i++) stroke([[i * 26, -250], [i * 26, -560]], t1, 8);
  ctx.restore();
  // arch crest: a plain gold knob at the apex
  circ(0, -562, 14, gold); circ(-4, -566, 5, mix(gold, '#FFF4C8', 0.5));
  // back cushion
  rrect(-84, -440, 168, 190, 36, cush); rrect(-70, -428, 40, 160, 20, cushHi);
  // armrests (posts + rails + plain gold knobs)
  for (const sx of [-1, 1]) {
    rect(sx * 163 - 13, -326, 26, 92, t1); rect(sx * 163 - 13, -326, 26, 6, gold);
    rrect(sx > 0 ? 112 : -186, -340, 74, 22, 8, t1); rect(sx > 0 ? 112 : -186, -322, 74, 4, gold);
    circ(sx * 176, -346, 15, gold);
  }
  // seat block with carved front apron
  rect(-152, -238, 304, 192, t1);
  rect(-152, -238, 304, 10, gold);
  rect(-124, -206, 248, 132, t0); ctx.strokeStyle = gold; ctx.lineWidth = 5; ctx.strokeRect(-118, -200, 236, 120);
  for (const [px, py] of [[-96, -178], [96, -178], [-96, -102], [96, -102]]) circ(px, py, 7, gold);
  rrect(-50, -160, 100, 40, 18, t2);
  // short turned legs at the corners
  for (const sx of [-1, 1]) { rect(sx * 140 - 14, -66, 28, 20, t0); circ(sx * 140, -60, 10, gold); }
  // seat cushion
  rrect(-142, -264, 284, 36, 14, cush); rect(-128, -258, 200, 6, cushHi);
  if (o.crown) crownCap(0, -262, 0.9, lt, { tint: o.tint });
  if (gl > 0) {
    // warm shaft of light from above (additive)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, -1500, 0, 0);
    g.addColorStop(0, `rgba(244,184,96,${0.32 * gl})`); g.addColorStop(1, `rgba(244,184,96,${0.06 * gl})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-120, -1500); ctx.lineTo(120, -1500); ctx.lineTo(270, 10); ctx.lineTo(-270, 10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= KING
export function king(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), robe = tn(C.king), robeSh = tn(mix(C.king, '#9E927A', 0.5)), sash = tn(C.sash), sashDk = tn(mix(C.sash, '#000000', 0.3));
  const skin = tn(C.skin), foot = tn('#3A2A22'), rope = tn(C.rope), pose = o.pose || 'stand';
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const head = (hy) => {
    rect(-14, hy + 26, 28, 30, skin);
    circ(0, hy, 40, skin);
    if (o.crown ?? true) crownCap(0, hy - 22, 0.86, lt, { tint: o.tint });
  };
  const ropeLoop = (hx, hy) => {
    ctx.save(); ctx.strokeStyle = rope; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const dx of [-7, 7]) { ctx.beginPath(); ctx.ellipse(hx + dx, hy, 13, 26, 0.15, 0, TAU); ctx.stroke(); }
    const sw = Math.sin(lt * 1.6) * 10;
    ctx.beginPath(); ctx.moveTo(hx + 10, hy + 22); ctx.quadraticCurveTo(hx + 30 + sw, hy + 80, hx + 22 + sw * 1.5, hy + 140); ctx.stroke();
    ctx.restore();
  };
  if (pose === 'sit') {
    const br = Math.sin(lt * 1.2) * 1.5;
    // feet + lower robe (shins) + lap
    ell(-40, -8, 32, 11, foot); ell(40, -8, 32, 11, foot);
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-84, -262); ctx.lineTo(84, -262); ctx.lineTo(90, -16); ctx.quadraticCurveTo(0, -6, -90, -16); ctx.closePath(); ctx.fill();
    poly([[30, -262], [84, -262], [90, -16], [36, -10]], robeSh);
    stroke([[-2, -250], [-4, -20]], robeSh, 5); stroke([[-46, -236], [-52, -24]], robeSh, 3); stroke([[46, -236], [52, -24]], mix(robeSh, '#000000', 0.08), 3);
    rrect(-92, -300, 88, 58, 26, robe); rrect(4, -300, 88, 58, 26, robeSh);
    ctx.save(); ctx.translate(0, br);
    // torso
    poly([[-64, -412], [64, -412], [58, -282], [-58, -282]], robe);
    poly([[26, -412], [64, -412], [58, -282], [24, -282]], robeSh);
    stroke([[-50, -406], [52, -292]], sash, 26); rect(-60, -300, 120, 18, sash); stroke([[40, -288], [50, -228]], sashDk, 14);
    if (o.bound) {
      stroke([[-60, -398], [-60, -330], [-14, -296]], robe, 32); stroke([[60, -398], [60, -330], [14, -296]], robe, 32);
      circ(-10, -292, 15, skin); circ(10, -292, 15, skin); ropeLoop(0, -292);
    } else {
      stroke([[-62, -398], [-104, -332], [-126, -322]], robe, 32); stroke([[62, -398], [104, -332], [126, -322]], robeSh, 32);
      circ(-132, -322, 15, skin); circ(132, -322, 15, skin);
    }
    head(-458);
    ctx.restore();
  } else {
    const walk = pose === 'walk', ph = (lt * 1.5 + (o.phase ?? 0)) * TAU;
    const st = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 8 : Math.sin(lt * 1.2) * 1.5;
    ell(-28 + st * 26, -8, 30, 10, foot); ell(28 - st * 26, -8, 30, 10, foot);
    ctx.save(); ctx.translate(0, bob);
    const hs = st * 10;
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-62, -380); ctx.lineTo(62, -380); ctx.lineTo(58, -252); ctx.lineTo(100 + hs, -18);
    ctx.quadraticCurveTo(0 + hs, -4, -100 + hs, -18); ctx.lineTo(-58, -252); ctx.closePath(); ctx.fill();
    poly([[22, -380], [62, -380], [58, -252], [100 + hs, -18], [40 + hs, -12], [18, -252]], robeSh);
    stroke([[-30, -240], [-44 + hs, -24]], robeSh, 4); stroke([[0, -240], [hs * 0.5, -16]], robeSh, 4);
    stroke([[-50, -374], [54, -262]], sash, 26); rect(-60, -270, 120, 18, sash); stroke([[42, -258], [52, -170]], sashDk, 14);
    if (o.bound) {
      stroke([[-60, -368], [-56, -300], [-14, -260]], robe, 32); stroke([[60, -368], [56, -300], [14, -260]], robe, 32);
      circ(-10, -256, 15, skin); circ(10, -256, 15, skin); ropeLoop(0, -256);
    } else {
      stroke([[-62, -368], [-78 - st * 8, -300], [-76 - st * 14, -234]], robe, 32); stroke([[62, -368], [78 + st * 8, -300], [76 + st * 14, -234]], robeSh, 32);
      circ(-76 - st * 14, -228, 15, skin); circ(76 + st * 14, -228, 15, skin);
    }
    head(-430);
    ctx.restore();
  }
  ctx.restore();
}

// ======================================================================= CHIEF
export function chief(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), turn = clamp(o.turn ?? 0), back = turn > 0.5;
  const white0 = tn(C.chief), wSh = tn(mix(C.chief, '#8F8A80', 0.38)), white = back ? mix(white0, wSh, 0.3) : white0;
  const cloth = tn(back ? mix(C.chiefCloth, '#5A3A10', 0.12) : C.chiefCloth), clothDk = tn(mix(C.chiefCloth, '#5A3A10', 0.4));
  const skin = tn(back ? mix(C.skin, '#000000', 0.15) : C.skin), foot = tn('#3A2A22');
  const sq = 0.62 + 0.38 * Math.abs(Math.cos(Math.PI * turn)), br = Math.sin(lt * 1.3 + x * 0.01) * 1.5;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * s * sq, s);
  ell(-26, -8, 28, 10, foot); ell(26, -8, 28, 10, foot);
  // waist cloth (ochre)
  poly([[-58, -252], [58, -252], [68, -22], [-68, -22]], cloth);
  stroke([[-20, -240], [-26, -30]], clothDk, 4); stroke([[16, -240], [24, -30]], clothDk, 4);
  if (!back) poly([[-8, -252], [10, -252], [4, -60], [-14, -70]], clothDk);
  ctx.translate(0, br);
  // tunic
  ctx.fillStyle = white; ctx.beginPath(); ctx.moveTo(-50, -364); ctx.quadraticCurveTo(-64, -362, -62, -340); ctx.lineTo(-62, -238);
  ctx.quadraticCurveTo(0, -228, 62, -238); ctx.lineTo(62, -340); ctx.quadraticCurveTo(64, -362, 50, -364); ctx.closePath(); ctx.fill();
  poly([[24, -362], [52, -362], [62, -340], [62, -238], [26, -234]], wSh);
  if (back) {
    // knot of the waist cloth at the back
    ell(0, -250, 22, 14, cloth); poly([[-6, -246], [8, -246], [14, -170], [-2, -176]], clothDk);
    stroke([[-58, -352], [-70, -236]], white, 30); stroke([[58, -352], [70, -236]], wSh, 30);
    circ(-71, -228, 13, skin); circ(71, -228, 13, skin);
  } else {
    stroke([[-58, -352], [-64, -290], [-16, -246]], white, 30); stroke([[58, -352], [64, -290], [16, -246]], wSh, 30);
    circ(-8, -242, 14, skin); circ(9, -238, 14, skin);
  }
  // head + wide flat cap
  rect(-13, -378, 26, 22, skin);
  circ(0, -398, 38, skin);
  ell(0, -432, 44, 24, white); rect(-44, -434, 88, 6, white);
  ell(0, -424, 78, 15, white); ell(0, -419, 76, 8, wSh);
  ctx.restore();
}

// ======================================================================= RED-COAT
export function redcoat(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const tn = tinter(o), red = tn(C.redcoat), redDk = tn(mix(C.redcoat, '#3A0A0A', 0.38)), belt = tn('#F2EEE4');
  const trou = tn('#454856'), trouDk = tn('#2E303A'), boot = tn('#16151A'), skin = tn(C.skin), shako = tn('#141318');
  const wood = tn('#6B4426'), steel = tn('#7E7F88');
  const walk = !!o.walk, ph = (lt * 1.7 + (o.phase ?? 0)) * TAU, sw = walk ? Math.sin(ph) : 0, bob = walk ? -Math.abs(Math.cos(ph)) * 7 : 0;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const hipY = -205 + bob;
  const leg = (th, lift, col) => {
    const kx = Math.sin(th) * 100, ky = hipY + Math.cos(th) * 100;
    const sa = th - lift * 0.7, fx = kx + Math.sin(sa) * 100, fy = Math.min(-6, ky + Math.cos(sa) * 100);
    stroke([[0, hipY], [kx, ky], [fx, fy]], col, 30);
    ell(fx + 12, fy + 2, 24, 9, boot);
  };
  const lf = walk ? Math.max(0, Math.sin(ph + Math.PI / 2)) : 0, lb = walk ? Math.max(0, -Math.sin(ph + Math.PI / 2)) : 0;
  leg(-sw * 0.42, lb, trouDk);
  // back arm swinging
  stroke([[0, -332 + bob], [-sw * 36, -280 + bob], [-sw * 48, -222 + bob]], redDk, 24);
  // musket (shouldered, leaning back): behind the torso
  ctx.save(); ctx.translate(30, -214 + bob); ctx.rotate(-0.16);
  rrect(-10, -20, 20, 70, 6, wood); rect(-6, -300, 12, 290, wood); rect(-3, -326, 7, 40, steel); rect(-5, -120, 11, 8, steel);
  ctx.restore();
  leg(sw * 0.42, lf, trou);
  ctx.translate(0, bob);
  // coat tails + torso
  poly([[-34, -214], [-10, -214], [-24, -150], [-46, -158]], redDk);
  poly([[-32, -206], [38, -206], [40, -348], [-28, -352]], red);
  poly([[14, -206], [38, -206], [40, -348], [16, -350]], redDk);
  stroke([[-22, -344], [34, -214]], belt, 10); stroke([[30, -344], [-24, -214]], belt, 10);
  rect(-32, -216, 72, 10, belt);
  rect(-10, -356, 34, 10, redDk);
  // front arm holding the musket butt
  stroke([[18, -334], [38, -282], [34, -232]], red, 24); circ(34, -226, 12, skin);
  // faceless head + plain black shako
  rect(0, -366, 20, 16, skin);
  circ(10, -382, 30, skin);
  poly([[-18, -398], [38, -398], [42, -468], [-22, -468]], shako); rect(-22, -470, 64, 6, shako);
  poly([[30, -402], [66, -394], [34, -388]], shako);
  ctx.restore();
}

// ======================================================================= PEARL
export function pearl(x, y, r, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  glow(x, y, r * 4.2, C.pearl, 0.4 * (o.glow ?? 1) * (0.85 + 0.15 * Math.sin(lt * 3)));
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, C.pearl); g.addColorStop(0.9, C.pearlSh); g.addColorStop(1, '#B9B2C4');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  alpha(0.35, () => { ctx.strokeStyle = '#E8C9D4'; ctx.lineWidth = Math.max(1, r * 0.1); ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0.2, 1.6); ctx.stroke(); });
  ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, '#FFFFFF', -0.6);
  ctx.restore();
}

// ======================================================================= VELLORE FORT
const DUSK_SKY = ['#8E5A7E', '#B9708A', '#D98E7E', '#F2B880'];
const NIGHT_SKY = ['#0A1322', '#0E1A2C', '#16253D', '#1D2F4A'];
function stars(lt, n = 70, ymax = 900) {
  for (let i = 0; i < n; i++) {
    const x = rnd(i * 1.7) * W, y = 60 + rnd(i * 3.9 + 7) * ymax, a = 0.3 + 0.3 * Math.sin(lt * 2.5 + i), r = 2 + rnd(i) * 2.5;
    ctx.fillStyle = `rgba(243,235,208,${a})`; ctx.fillRect(x, y, r, r);
  }
}
export function velloreFort(lt = 0, o = {}) {
  const night = !!o.night, moatY = o.moatY ?? 1180, wallTop = o.wallTop ?? 640, pan = o.pan || 0;
  const tw = (c) => (night ? mix(c, '#1D2F4A', 0.52) : c);
  const g = tw(C.granite), sh = tw(C.graniteSh), hi = tw(C.graniteHi);
  const sun = night ? [790, Math.max(170, wallTop - 330), 62] : [770, wallTop + 30, 120];
  // sky
  P.bg(lt, { bands: o.sky || (night ? NIGHT_SKY : DUSK_SKY), horizon: moatY, sun: null });
  if (night) { stars(lt, 70, wallTop); glow(sun[0], sun[1], 300, C.moon, 0.25); circ(sun[0], sun[1], sun[2], C.moon); circ(sun[0] - 18, sun[1] - 10, 12, mix(C.moon, '#C9C0A4', 0.5)); }
  else { glow(sun[0], sun[1], 360, '#FBE3A1', 0.45); circ(sun[0], sun[1], sun[2], '#FBE3A1'); }
  // distant hills behind the fort
  P.hills(wallTop + 40, night ? '#15233A' : mix(C.dusk[1], '#5F574E', 0.4), 3.2, 170);
  P.hills(wallTop + 90, night ? '#1A2A42' : mix(C.dusk[1], '#5F574E', 0.62), 1.4, 110);
  ctx.save(); ctx.translate(pan, 0);
  // curtain wall
  const wT = wallTop + 72;
  rect(-500, wT, W + 1000, moatY - wT, g);
  for (let x = -500; x < W + 500; x += 64) { rect(x, wT - 34, 40, 34, g); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + 20, wT - 34, 20, Math.PI, 0); ctx.fill(); }
  rect(-500, wT, W + 1000, 8, hi);
  // block courses
  ctx.save(); ctx.globalAlpha *= 0.5;
  let row = 0;
  for (let yy = wT + 20; yy < moatY; yy += 46, row++) {
    rect(-500, yy, W + 1000, 3, sh);
    let x = -500 + (row % 2) * 60;
    for (let k = 0; x < W + 500; k++) {
      const bw = 90 + rnd(row * 31 + k * 7) * 80, q = rnd(row * 13 + k * 3);
      if (q < 0.22) rect(x + 3, yy + 3, bw - 3, 43, hi); else if (q > 0.82) rect(x + 3, yy + 3, bw - 3, 43, sh);
      rect(x, yy, 3, 46, sh); x += bw;
    }
  }
  ctx.restore();
  alpha(0.55, () => rect(-500, moatY - 70, W + 1000, 70, sh));
  alpha(0.35, () => rect(-500, moatY - 22, W + 1000, 22, night ? '#0E1A18' : '#3C4A3E'));
  // three round bastions
  for (const bx of [130, 590, 1050]) {
    const r = 128, top = wallTop;
    rect(bx - r, top, 2 * r, moatY - top, g);
    rect(bx - r, top, r * 0.5, moatY - top, hi);
    rect(bx + r * 0.32, top, r * 0.68, moatY - top, sh);
    ctx.save(); ctx.globalAlpha *= 0.45; ctx.strokeStyle = sh; ctx.lineWidth = 3;
    for (let yy = top + 34; yy < moatY; yy += 46) { ctx.beginPath(); ctx.ellipse(bx, yy, r, 13, 0, 0, Math.PI); ctx.stroke(); }
    ctx.restore();
    // parapet with rounded merlons following the curve
    for (let j = -3; j <= 3; j++) {
      const ang = (j / 3.6) * (Math.PI / 2), mx = bx + Math.sin(ang) * r * 0.92, mw = 34 * Math.cos(ang) + 6;
      const col = j < -1 ? hi : j > 1 ? sh : g;
      rect(mx - mw / 2, top - 30, mw, 30, col); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(mx, top - 30, mw / 2, 16, 0, Math.PI, 0); ctx.fill();
    }
    ell(bx, top, r, 12, hi);
    rect(bx - 7, top + 70, 14, 36, night ? '#0C1018' : '#2A2622');
    ell(bx, moatY, r + 8, 14, sh);
  }
  ctx.restore();
  // moat
  const moat = night ? mix(C.moat, '#07100E', 0.35) : C.moat;
  rect(-300, moatY, W + 600, H + 600 - moatY, moat);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, moatY, W + 600, H + 600); ctx.clip();
  const refH = (moatY - wallTop) * 0.8;
  rect(-300, moatY, W + 600, refH, mix(moat, g, night ? 0.22 : 0.3));
  for (const bx of [130, 590, 1050]) rect(bx + pan - 128, moatY, 256, refH * 1.06, mix(moat, hi, night ? 0.2 : 0.32));
  const fg = ctx.createLinearGradient(0, moatY, 0, moatY + refH * 1.1);
  fg.addColorStop(0, `rgba(${hexRgb(moat)},0.05)`); fg.addColorStop(1, `rgba(${hexRgb(moat)},1)`);
  ctx.fillStyle = fg; ctx.fillRect(-300, moatY, W + 600, refH * 1.1 + 2);
  // ripple lines that break the reflection
  for (let i = 0; i < 34; i++) {
    const yy = moatY + 6 + i * 7 + i * i * 0.55, w = 4 + i * 0.12;
    ctx.fillStyle = moat; ctx.globalAlpha = 0.6;
    for (let k = 0; k < 7; k++) { const xx = ((rnd(i * 9 + k) * 1500 + lt * (12 + (i % 3) * 6) + Math.sin(lt + i) * 10) % 1500) - 210; ctx.fillRect(xx, yy, 120 + rnd(i + k * 4) * 200, w); }
  }
  ctx.globalAlpha = 1;
  // sun / moon glitter column
  const gc = night ? C.moon : '#FBE3A1';
  for (let i = 0; i < 22; i++) {
    const yy = moatY + 10 + i * 18 + i * i * 0.8, ww = 30 + rnd(i * 5) * 80 + i * 3;
    ctx.globalAlpha = (night ? 0.55 : 0.6) * (1 - i / 24) * (0.6 + 0.4 * Math.sin(lt * 3 + i * 1.7));
    ctx.fillStyle = gc; ctx.fillRect(sun[0] - ww / 2 + Math.sin(lt * 1.3 + i) * 14, yy, ww, 4 + i * 0.25);
  }
  ctx.globalAlpha = 1;
  if (o.ripple) ripples(o.ripple[0], o.ripple[1], lt, o.ripple[2], { col: night ? C.foam : '#F6ECD2', n: 5, speed: 300, life: 2.6 });
  ctx.restore();
  // bank line
  alpha(0.5, () => rect(-300, moatY - 3, W + 600, 5, night ? '#0A1412' : '#2A3A33'));
  return { moatY, wallTop };
}

// ======================================================================= MEMORIAL (pearl pavilion)
export function memorial(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const night = !!o.night, gl = clamp(o.glow ?? 0);
  const tw = (c) => (night ? mix(c, '#7E88A6', 0.35) : c);
  const pw = tw(C.pearl), ps = tw(C.pearlSh), pd = mix(ps, '#6F6A62', 0.35), hole = night ? '#1E2433' : '#5E584F';
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  if (gl > 0) { glow(0, -320, 520, C.pearl, 0.55 * gl); glow(0, -360, 240, '#FFFFFF', 0.4 * gl); }
  alpha(0.3, () => ell(0, 4, 240, 18, '#1A1410'));
  // steps
  rect(-212, -30, 424, 30, ps); rect(-212, -30, 424, 6, pw);
  rect(-186, -58, 372, 28, pw); rect(80, -58, 106, 28, ps);
  // pavilion base with three arches and plain pillars
  rect(-152, -240, 304, 182, pw); rect(70, -240, 82, 182, ps);
  for (const ax of [-92, 0, 92]) {
    ctx.fillStyle = hole; ctx.beginPath(); ctx.moveTo(ax - 28, -58); ctx.lineTo(ax - 28, -150); ctx.arc(ax, -150, 28, Math.PI, 0); ctx.lineTo(ax + 28, -58); ctx.closePath(); ctx.fill();
    if (gl > 0) alpha(0.5 * gl, () => { ctx.fillStyle = '#F4D9A0'; ctx.beginPath(); ctx.moveTo(ax - 28, -58); ctx.lineTo(ax - 28, -150); ctx.arc(ax, -150, 28, Math.PI, 0); ctx.lineTo(ax + 28, -58); ctx.closePath(); ctx.fill(); });
  }
  // cornice + drum
  rect(-174, -266, 348, 28, pw); rect(-174, -242, 348, 6, pd); rect(80, -266, 94, 28, ps);
  rect(-98, -304, 196, 40, pw); rect(40, -304, 58, 40, ps);
  // dome (light left, soft shade crescent right)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -302, 112, 124, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
  rect(-120, -440, 240, 140, ps); ell(-16, -300, 108, 128, pw); ell(-46, -372, 16, 30, '#FFFFFF', -0.4);
  ctx.restore();
  // plain finial knob
  rect(-4, -440, 8, 16, ps); circ(0, -446, 12, pw);
  // small corner posts on the cornice
  for (const sx of [-1, 1]) { rect(sx * 156 - 10, -300, 20, 36, sx > 0 ? ps : pw); circ(sx * 156, -304, 12, sx > 0 ? ps : pw); }
  ctx.restore();
}

// ======================================================================= LAMPS + HALL
export function oilLamp(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const lit = clamp(o.lit ?? 1), clay = o.col || C.clay, dk = mix(clay, '#2A140A', 0.4);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0 && (o.glow ?? 1) > 0) glow(0, -50, 170 * (o.glow ?? 1), C.glow, 0.5 * lit);
  ctx.fillStyle = clay; ctx.beginPath(); ctx.moveTo(-42, -22); ctx.quadraticCurveTo(0, 22, 42, -22); ctx.lineTo(60, -30); ctx.lineTo(38, -30); ctx.closePath(); ctx.fill();
  ell(0, -22, 42, 9, dk);
  if (lit > 0) {
    const f = 1 + Math.sin(lt * 17 + x) * 0.08 + Math.sin(lt * 7.3) * 0.06, h = 44 * lit * f, lean = (o.lean ?? 0) * 10 + Math.sin(lt * 5 + x) * 3;
    ctx.fillStyle = '#F59A3A'; ctx.beginPath(); ctx.moveTo(40, -28); ctx.quadraticCurveTo(28, -40, 46 + lean, -28 - h); ctx.quadraticCurveTo(56, -42, 40, -28); ctx.fill();
    ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.moveTo(42, -30); ctx.quadraticCurveTo(36, -38, 45 + lean * 0.8, -28 - h * 0.6); ctx.quadraticCurveTo(50, -38, 42, -30); ctx.fill();
  }
  ctx.restore();
}
export function standLamp(x, y, s = 1, lt = 0, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return;
  const lit = clamp(o.lit ?? 1), brass = o.col || '#B88A3A', dk = mix(brass, '#3A2410', 0.45), hi = mix(brass, '#FFF0C0', 0.4);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) glow(0, -400, 330, C.glow, 0.55 * lit);
  ell(0, -6, 70, 14, dk); poly([[-60, -6], [60, -6], [26, -40], [-26, -40]], brass);
  rect(-8, -360, 16, 330, brass); rect(-8, -360, 5, 330, hi);
  for (const yy of [-120, -240]) ell(0, yy, 20, 9, dk);
  ctx.fillStyle = brass; ctx.beginPath(); ctx.moveTo(-62, -372); ctx.quadraticCurveTo(0, -330, 62, -372); ctx.closePath(); ctx.fill(); ell(0, -372, 62, 9, dk);
  if (lit > 0) {
    const lean = (o.lean ?? 0) * 18;
    for (const fx of [-34, 0, 34]) {
      const h = (40 + (fx === 0 ? 14 : 0)) * lit * (1 + Math.sin(lt * 15 + fx + x) * 0.1), ln = lean + Math.sin(lt * 4 + fx) * 3;
      ctx.fillStyle = '#F59A3A'; ctx.beginPath(); ctx.moveTo(fx - 9, -376); ctx.quadraticCurveTo(fx - 8, -376 - h * 0.5, fx + ln, -376 - h); ctx.quadraticCurveTo(fx + 9, -376 - h * 0.45, fx + 9, -376); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFE9A8'; ctx.beginPath(); ctx.moveTo(fx - 4, -376); ctx.quadraticCurveTo(fx - 4, -376 - h * 0.35, fx + ln * 0.7, -376 - h * 0.62); ctx.quadraticCurveTo(fx + 4, -376 - h * 0.3, fx + 4, -376); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
export function hall(lt = 0, o = {}) {
  const fy = o.floorY ?? 1300, pan = o.pan || 0, t0 = C.teak[0], t1 = C.teak[1], gold = C.gold;
  rect(-300, -300, W + 600, H + 600, t0);
  glow(540, fy - 380, 1000, '#7A4A2A', 0.6);
  ctx.save(); ctx.translate(pan, 0);
  // beam
  rect(-400, 150, W + 800, 90, t1); rect(-400, 232, W + 800, 6, gold); rect(-400, 150, W + 800, 4, mix(t1, '#000000', 0.3));
  // recessed panels with fine lattice
  for (const [px, pw] of [[-250, 270], [175, 140], [765, 140], [1075, 270]]) {
    rect(px, 290, pw, fy - 360, mix(t0, '#000000', 0.25));
    ctx.save(); ctx.globalAlpha *= 0.25; for (let k = 12; k < pw; k += 22) rect(px + k, 300, 3, fy - 380, t1); ctx.restore();
  }
  // pillars
  for (const px of [100, 330, 750, 980]) {
    rect(px - 36, 238, 72, fy - 238, t1); rect(px + 12, 238, 24, fy - 238, mix(t1, '#000000', 0.25));
    rect(px - 46, 238, 92, 26, t1); rect(px - 46, 262, 92, 5, gold);
    poly([[px - 36, 267], [px + 36, 267], [px + 22, 300], [px - 22, 300]], mix(t1, '#000000', 0.15));
    rect(px - 46, fy - 30, 92, 30, t1); rect(px - 46, fy - 34, 92, 5, gold);
  }
  ctx.restore();
  // floor with converging plank lines
  rect(-300, fy, W + 600, H + 300 - fy, mix(t1, t0, 0.35));
  ctx.save(); ctx.globalAlpha *= 0.4; ctx.strokeStyle = t0; ctx.lineWidth = 3;
  for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 40 + pan * 0.3, fy); ctx.lineTo(540 + k * 260 + pan, H + 200); ctx.stroke(); }
  ctx.restore();
  rect(-300, fy - 4, W + 600, 6, mix(t0, '#000000', 0.3));
  if (o.lamps ?? true) { standLamp(190 + pan, fy + 60, 1, lt, { lean: o.lean ?? 0 }); standLamp(890 + pan, fy + 60, 1, lt + 0.7, { lean: o.lean ?? 0 }); }
  if (o.dim) P.flash(o.dim, '#0C0604');
}

// ======================================================================= THE HOOK: a pearl falls into the Vellore moat
const A1 = { tI: 0.55, x: 540, y: 1250 };
const pearlY = (lt) => { const dt = A1.tI - lt; return A1.y - 1000 * dt - 520 * dt * dt; };
export function a1Pearl(lt) {
  const { tI } = A1, k = lt - tI;
  const [sx, sy] = P.shk(lt, tI, 26, 0.5);
  ctx.save(); ctx.translate(sx, sy);
  velloreFort(lt, { night: true, moatY: 1010, wallTop: 430, ripple: [A1.x, A1.y, tI] });
  if (k < 0) {
    const py = pearlY(lt), px = A1.x + (tI - lt) * 24, spd = 1000 + 1040 * (tI - lt);
    // reflection glint on the water growing as it nears
    alpha(clamp(1 - (A1.y - py) / 900) * 0.7, () => ell(A1.x, A1.y + 10, 30 + (1 - (A1.y - py) / 900) * 30, 7, C.moon));
    // motion streak
    const len = 140 + spd * 0.16, g = ctx.createLinearGradient(px, py - len, px, py);
    g.addColorStop(0, 'rgba(245,241,230,0)'); g.addColorStop(1, 'rgba(245,241,230,0.75)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px - 12, py - len); ctx.lineTo(px + 12, py - len); ctx.lineTo(px + 30, py); ctx.lineTo(px - 30, py); ctx.closePath(); ctx.fill();
    pearl(px, py, 34, lt, { glow: 1.4 });
  } else {
    P.burst(A1.x, A1.y - 30, lt, tI, { col: C.crimson, r: 250, n: 12 });
    // sinking glow under the surface
    alpha(clamp(1 - k / 1.4) * 0.8, () => glow(A1.x, A1.y + 30 + k * 60, 120, C.pearl, 0.7));
    // splash crown
    const kc = clamp(k / 0.7);
    if (kc < 1) {
      const rx = 50 + 170 * eo(kc), hgt = 190 * Math.sin(Math.PI * Math.min(1, kc * 1.15));
      ctx.save(); ctx.globalAlpha *= 0.9 * (1 - kc * 0.6); ctx.fillStyle = C.foam; ctx.beginPath(); ctx.moveTo(A1.x - rx, A1.y);
      const n = 9;
      for (let j = 0; j <= n; j++) {
        const u = j / n, xx = A1.x - rx + u * 2 * rx, peak = hgt * (0.55 + 0.45 * Math.sin(u * Math.PI)) * (0.8 + 0.2 * rnd(j));
        ctx.lineTo(xx - rx / n * 0.5, A1.y - peak * 0.45); ctx.lineTo(xx, A1.y - peak);
      }
      ctx.lineTo(A1.x + rx, A1.y); ctx.quadraticCurveTo(A1.x, A1.y + 26, A1.x - rx, A1.y); ctx.fill(); ctx.restore();
      // central jet
      const jk = seg(k, 0.15, 0.75);
      if (jk > 0 && jk < 1) { const jh = 260 * Math.sin(Math.PI * jk); rrect(A1.x - 14, A1.y - jh, 28, jh, 14, C.foam); circ(A1.x, A1.y - jh - 18, 16 * (1 - jk * 0.5), C.foam); }
    }
    // droplets
    for (let i = 0; i < 16; i++) {
      const tt = k; if (tt > 1.1) break;
      const vx = ((i / 15) - 0.5) * 2 * (220 + rnd(i * 3) * 160), vy = -(520 + rnd(i * 7) * 420);
      const dx = A1.x + vx * tt, dy = A1.y + vy * tt + 1500 * tt * tt;
      if (dy < A1.y + 10) alpha(1 - tt / 1.1, () => ell(dx, dy, 7 + rnd(i) * 6, 9 + rnd(i) * 6, C.foam));
    }
  }
  ctx.restore();
  P.vignette(0.45);
  if (k >= 0) P.flash(0.4 * (1 - eo(clamp(k / 0.3))), C.crimson);
}

// ======================================================================= local scenes
function crimsonEdges(a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 1150);
  g.addColorStop(0, 'rgba(200,36,58,0)'); g.addColorStop(1, `rgba(200,36,58,${clamp(a)})`);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function dust(x, y, w, h, lt, n = 40, col = '#F8DDA0', a = 0.7) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const q = fract(rnd(i * 3.3) + lt * (0.03 + rnd(i * 5.1) * 0.05));
    const dx = x + (rnd(i * 1.9) - 0.5) * w * (0.55 + 0.45 * q) + Math.sin(lt * 0.8 + i) * 14, dy = y + q * h;
    ctx.globalAlpha = a * Math.sin(Math.PI * q) * (0.5 + 0.5 * rnd(i * 2.2)); ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(dx, dy, 2 + rnd(i * 4.4) * 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function mistBand(y, lt, a = 0.5, speed = 14, seed = 1, col = C.mist) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  for (let i = 0; i < 7; i++) {
    const w = 360 + rnd(seed * 9 + i) * 380, x = ((rnd(seed * 3 + i) * 1800 + lt * speed * (0.7 + rnd(i) * 0.6)) % 1800) - 400;
    ctx.beginPath(); ctx.ellipse(x, y + (rnd(seed + i * 5) - 0.5) * 60, w / 2, 26 + rnd(i * 7 + seed) * 22, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function palace(x, y, s = 1) {
  const wh = '#F4F1EA', whS = '#D6D2C6', roof = '#B05A3C', roofDk = '#86412C', win = '#4A3A34';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // low lakeside wall (plain, scalloped coping)
  rect(-330, -20, 620, 20, wh); for (let k = -330; k < 290; k += 26) { ctx.fillStyle = wh; ctx.beginPath(); ctx.arc(k + 13, -20, 13, Math.PI, 0); ctx.fill(); }
  // side wing
  rect(-250, -86, 120, 66, wh); rect(-160, -86, 30, 66, whS);
  poly([[-266, -84], [-114, -84], [-136, -118], [-244, -118]], roof);
  // main two-storey block
  rect(-110, -130, 300, 110, wh); rect(140, -130, 50, 110, whS);
  for (let k = 0; k < 7; k++) rrect(-92 + k * 40, -104, 16, 30, [8, 8, 0, 0], win);
  poly([[-132, -128], [212, -128], [176, -170], [-96, -170]], roof);
  rect(-50, -216, 170, 46, wh); rect(90, -216, 30, 46, whS);
  for (let k = 0; k < 4; k++) rrect(-34 + k * 40, -206, 14, 24, [7, 7, 0, 0], win);
  poly([[-70, -214], [140, -214], [112, -250], [-42, -250]], roof);
  ctx.save(); ctx.globalAlpha *= 0.35; for (const [y0, x0, x1] of [[-140, -120, 200], [-154, -108, 188], [-226, -60, 130], [-238, -50, 120]]) rect(x0, y0, x1 - x0, 3, roofDk); ctx.restore();
  ctx.restore();
}
function tree(x, y, r, col) { circ(x, y - r, r, col); circ(x - r * 0.7, y - r * 0.55, r * 0.7, col); circ(x + r * 0.7, y - r * 0.5, r * 0.75, col); }
function kandyScene(lt) {
  P.bg(lt, { bands: [C.dawn[2], mix(C.dawn[2], C.dawn[1], 0.5), C.dawn[1], C.dawn[0]], horizon: 900, sun: null });
  glow(330, 800, 420, '#FBE8C0', 0.6); circ(330, 800, 110, '#FBEACB');
  // far ridges
  P.hills(760, mix(C.hills[2], C.mist, 0.45), 2.3, 170);
  mistBand(800, lt, 0.55, 10, 2);
  P.hills(880, C.hills[2], 4.1, 150);
  mistBand(900, lt, 0.45, 16, 5);
  P.hills(1000, C.hills[1], 0.7, 120);
  for (let i = 0; i < 9; i++) tree(80 + i * 120 + rnd(i) * 40, 1020 + rnd(i * 3) * 40, 22 + rnd(i * 5) * 12, mix(C.hills[0], C.hills[1], 0.4));
  // the lake
  rect(-300, 1092, W + 600, 210, C.lake);
  rect(-300, 1088, W + 600, 8, mix(C.hills[1], C.mist, 0.3));
  // palace + its reflection
  palace(700, 1092, 0.9);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, 1094, W + 600, 220); ctx.clip();
  ctx.globalAlpha = 0.28; ctx.translate(0, 2 * 1094); ctx.scale(1, -1); palace(700, 1092, 0.9); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let i = 0; i < 16; i++) { const yy = 1104 + i * 12, xx = ((rnd(i * 7) * 1300 + lt * 18) % 1300) - 110; rect(xx, yy, 90 + rnd(i) * 160, 3, mix(C.lake, C.dawn[0], 0.55)); }
  for (let i = 0; i < 10; i++) rect(330 - 40 - rnd(i) * 40 + Math.sin(lt * 2 + i) * 8, 1100 + i * 18, 80 + rnd(i * 3) * 60, 4, '#FBEACB');
  ctx.restore();
  // near hills framing the bottom
  P.hills(1330, C.hills[0], 5.2, 220);
  for (let i = 0; i < 7; i++) tree(-40 + i * 190 + rnd(i * 9) * 60, 1300 + rnd(i * 2) * 120 + Math.abs(i - 3) * 30, 40 + rnd(i * 4) * 20, mix(C.hills[0], '#16302C', 0.4));
  mistBand(1050, lt, 0.3, 22, 9);
  mistBand(1420, lt, 0.3, 30, 13);
  birds(260 + lt * 20, 560, lt, 5, 1.1, '#5A3A44');
}

// inset map card: Madurai -> Kandy (Tamil Nadu from the series map + a painted island)
const LON0 = 78.4, LAT0 = 10.8, KX = Math.cos((LAT0 * Math.PI) / 180);
const U = (lon, lat) => [(lon - LON0) * KX, -(lat - LAT0)];
const LANKA = [[80.0, 9.82], [80.3, 9.8], [80.6, 9.45], [80.9, 8.95], [81.2, 8.55], [81.4, 8.15], [81.7, 7.6], [81.86, 7.15], [81.8, 6.75],
  [81.6, 6.4], [81.2, 6.15], [80.6, 5.94], [80.2, 6.05], [79.98, 6.6], [79.86, 7.2], [79.8, 7.9], [79.85, 8.5], [79.95, 8.9], [79.9, 9.3], [80.05, 9.55], [79.92, 9.72]];
const WEST = [[77.54, 8.08], [77.2, 8.3], [76.95, 8.55], [76.6, 8.9], [76.3, 9.5], [76.2, 10.0], [75.9, 10.8], [75.4, 11.6], [75.2, 12.2], [77.8, 12.2], [77.8, 9.5], [77.55, 8.3]];
function mapCard(lt, k, route) {
  if (k <= 0) return;
  const cx = 540, cw = 640, ch = 470, cy = 120 + ch / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.02); ctx.translate(-cx, -cy);
  const x0 = cx - cw / 2, y0 = cy - ch / 2;
  rrect(x0 + 12, y0 + 14, cw, ch, 16, C.ink);
  rrect(x0, y0, cw, ch, 16, C.cream);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 18, y0 + 18, cw - 36, ch - 36, 10); ctx.clip();
  rect(x0, y0, cw, ch, '#9CC3C4');
  // waves
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 12; i++) rect(x0 + 30 + rnd(i) * (cw - 120), y0 + 40 + rnd(i * 3) * (ch - 80), 40, 4, '#EAF2E4'); ctx.restore();
  // view: lon 76.9..82.2, lat 5.7..10.95
  const [ux0, uy0] = U(76.9, 11.25), [ux1, uy1] = U(82.2, 5.7);
  const sc = Math.min((cw - 36) / (ux1 - ux0), (ch - 36) / (uy1 - uy0));
  const v = { s: sc, ox: cx - ((ux0 + ux1) / 2) * sc, oy: cy - ((uy0 + uy1) / 2) * sc };
  const S = ([lo, la]) => { const [u, w] = U(lo, la); return [u * v.s + v.ox, w * v.s + v.oy]; };
  const land = '#E9D6A6';
  poly(WEST.map(S), land);
  if (TNS.TN) drawTNMap(ctx, TNS.TN, { view: v, done: [], current: 8, paint: 1, t: lt, glow: false, lw: 1.4,
    theme: { empty: land, outline: 'rgba(60,40,20,0.75)', outlineDim: 'rgba(60,40,20,0.18)', accent: C.gold } });
  poly(LANKA.map(S), mix(C.hills[1], land, 0.35));
  ctx.save(); ctx.strokeStyle = 'rgba(60,40,20,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); LANKA.map(S).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke(); ctx.restore();
  // route
  const m = TNS.TN ? [TNS.TN.d[8].label[0] * v.s + v.ox, TNS.TN.d[8].label[1] * v.s + v.oy] : S([78.12, 9.93]);
  const kd = S([80.64, 7.29]), c1 = S([79.4, 9.6]), c2 = S([80.2, 8.4]);
  if (route > 0) {
    const N = 40, pts = [];
    for (let i = 0; i <= N * route; i++) { const u = i / N, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3; pts.push([a * m[0] + b * c1[0] + c * c2[0] + d * kd[0], a * m[1] + b * c1[1] + c * c2[1] + d * kd[1]]); }
    ctx.save(); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -lt * 30; stroke(pts, C.ink, 11); stroke(pts, C.gold, 7); ctx.restore();
  }
  for (const [p, name, dx, dy] of [[m, 'MADURAI', -20, 46], [kd, 'KANDY', 30, 46]]) {
    ctx.font = '900 30px Inter'; const tw = ctx.measureText(name).width + 34;
    rrect(p[0] + dx - tw / 2, p[1] + dy - 22, tw, 44, 8, C.cream);
    P.title(name, p[0] + dx, p[1] + dy, 30, C.ink, { shadow: null, track: 2 });
    circ(p[0], p[1], 13, C.ink); circ(p[0], p[1], 8, C.crimson);
  }
  ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x0 + 18, y0 + 18, cw - 36, ch - 36, 10); ctx.stroke();
  ctx.restore();
}

// ======================================================================= SHOTS
export function buildA(add, cue) {
  const t = { king0: Wd('king', 0), vel0: Wd('Vellore', 0), stop: Wd('Stop', 1), kandy: Wd('Kandy', 2), y1815: Wd('1815', 2),
    sri: Wd('Sri', 3), south: Wd('South', 3), nayak: Wd('Nayak', 3) };
  const a1b = t.king0 - 0.05, a1c = t.vel0 - 0.05, a3 = L(1) - 0.5, a4 = t.stop + 0.3, a5 = L(2), a6 = L(3);

  add({ id: 'a1-pearl', at: 0, cam: [540, 1100], zoom: 0.04, note: 'moonlit Vellore fort wall over the dark moat seen low over the water; a single white pearl already mid-fall at frame 0 (motion streak) hits the moat at 0.55: splash crown, rings, crimson flash, shake', draw: (lt) => {
    a1Pearl(lt); P.grain(); P.border();
  } });
  cue(A1.tI, 'plop', { gain: 0.9 }); cue(A1.tI, 'slam', { gain: 0.35 }); cue(A1.tI + 0.12, 'bubbles', { gain: 0.3 });

  add({ id: 'a1b-throne', at: a1b, cam: [540, 900], zoom: 0.02, note: 'hard cut: dark teak throne hall, the EMPTY throne in a warm shaft of light, dust motes, fast push, crimson edge flash', draw: (lt, d) => {
    const k = 1 + 0.16 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 980); ctx.scale(k, k); ctx.translate(-540, -980);
    hall(lt, { floorY: 1320, lamps: false });
    P.flash(0.45, '#0C0604');
    throne(540, 1330, 1.15, lt, { glow: 1 });
    dust(540, 150, 560, 1150, lt + 3, 46);
    ctx.restore();
    P.vignette(0.6);
    crimsonEdges(0.75 * (1 - eo(clamp(lt / 0.45))));
    P.grain(); P.border();
  } });
  cue(a1b, 'thud', { gain: 0.8 }); cue(a1b + 0.1, 'heartbeat', { gain: 0.3 });

  add({ id: 'a1c-why', at: a1c, cam: [540, 900], zoom: 0.02, note: 'low dusk shot over the moat to the Vellore fort wall (rings still spreading), fast push; WHY HERE? (crimson)', draw: (lt, d) => {
    const k = 1 + 0.14 * eo(clamp(lt / d));
    ctx.save(); ctx.translate(540, 1000); ctx.scale(k, k); ctx.translate(-540, -1000);
    velloreFort(lt + 2, { moatY: 1080, wallTop: 560, ripple: [540, 1300, 0.6] });
    ctx.restore();
    P.tag('WHY HERE?', 540, 330, lt, 0.08, { size: 118, bg: C.crimson, rot: -0.04 });
    P.grain(); P.border();
  } });
  cue(a1c, 'whoosh', { gain: 0.5 });

  add({ id: 'a3-mini', at: a3, cam: [540, 960], zoom: 0.04, note: 'drawMini (Vellore 32 / 38) over a small golden Vellore fort travel poster; STOP 32 / 38 ticket', draw: (lt, d) => {
    velloreFort(lt, { sky: ['#E9A25A', '#F2B880', '#F6CF8E', '#FBE3A1'], moatY: 1240, wallTop: 760, pan: -lt * 12 });
    P.flash(0.28, C.sea[0]);
    drawMini(ctx, TNS.TN, { ep: 32, lt, d: d + 0.3, w: 620, h: 780, y: 720 });
    P.ticket(790, 1300, lt, t.stop - a3 - 0.1, 32);
    P.grain(); P.border();
  } });
  cue(a3, 'slide', { gain: 0.4 }); cue(t.stop - 0.1, 'pop', { gain: 0.6 }); cue(t.stop + 0.2, 'tock', { gain: 0.7 });

  add({ id: 'a4-zoom', at: a4, cam: [540, 900], zoom: 0.02, note: 'drawZoom to Vellore (ep 32)', draw: (lt, d) => {
    drawZoom(ctx, TNS.TN, { ep: 32, lt, d });
  } });
  cue(a4, 'whoosh', { gain: 0.5 });

  add({ id: 'a5-kandy', at: a5, cam: [600, 1000], zoom: 0.04, note: 'misty dawn in the central hills of Sri Lanka: layered blue-green ridges, a calm lake, a plain white tiled-roof hill palace on the shore, drifting mist, birds (KANDY / SRI LANKA, 1815)', draw: (lt) => {
    kandyScene(lt);
    P.tag('KANDY', 540, 270, lt, t.kandy - a5, { size: 120, bg: C.hills[0], rot: -0.03 });
    P.tag('SRI LANKA', 540, 410, lt, t.kandy - a5 + 0.5, { size: 46, bg: C.lake, rot: 0.02 });
    P.tag('1815', 820, 1390, lt, t.y1815 - a5, { size: 80, bg: C.crimson, rot: 0.04 });
    P.grain(); P.border();
  } });
  cue(a5, 'whoosh', { gain: 0.3 }); cue(t.y1815, 'swell', { gain: 0.3 });

  const tS = t.south - a6;
  add({ id: 'a6-king', at: a6, cam: [540, 950], zoom: 0.035, note: 'lamplit teak throne hall: the faceless king sits on the plain throne (SRI VIKRAMA RAJASINHA / LAST KING OF KANDY); at "South" a painted inset map card drops in at the top: gold dashed route Madurai -> Kandy (NAYAK ROOTS, SOUTH INDIA)', draw: (lt) => {
    hall(lt, { floorY: 1250 });
    throne(540, 1262, 0.95, lt, { glow: 0.55 });
    king(540, 1262, 0.95, lt, { pose: 'sit' });
    dust(540, 200, 700, 1000, lt, 26, '#F8DDA0', 0.45);
    P.vignette(0.35);
    mapCard(lt, P.pop(lt, tS, 0.45), eio(seg(lt, tS + 0.35, tS + 1.6)));
    P.tag('NAYAK ROOTS, SOUTH INDIA', 540, 640, lt, t.nayak - a6, { size: 48, bg: C.crimson, rot: -0.03 });
    P.tag('LAST KING OF KANDY', 540, 1335, lt, t.sri - a6 + 0.6, { size: 38, bg: C.teak[1], rot: 0.02 });
    P.tag('SRI VIKRAMA RAJASINHA', 540, 1430, lt, t.sri - a6, { size: 54, bg: C.sash, rot: -0.03 });
    P.grain(); P.border();
  } });
  cue(t.sri, 'bell', { gain: 0.35 }); cue(t.south, 'slide', { gain: 0.45 });
}
