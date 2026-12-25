// v69 · LAKE PEIGNEUR · structure: ONE LONG FALL DOWN ONE HOLE (risograph cutaway). One author, one world.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as R from './riso.js';
const { I, bg, shp, poly, box, disc, ln, at, txt, label, man, barge, rig, cypress, whirl, bargeTop, cut, view, dots } = R;

export function buildShots() {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const add = (id, a, draw, o = {}) => S.push({ id, at: a, zoom: 0.03, ...o, draw: (lt, d, t) => { draw(lt, d, t); ctx.setTransform(1, 0, 0, 1, 0, 0); R.grain(t); } });
  const spinShot = (t, hole) => { // hook + loop share this exact picture (t = film time from frame 0)
    whirl(540, 760, t + 5, 1, hole);
    for (let i = 0; i < 4; i++) { const u = t * .42 + i * .27 + .05, r = Math.max(0, 760 - 520 * (u % 1.3)), a = -1.1 - i * 1.65 - t * (1.5 + 260 / (r + 160)); if (r > hole * .55) bargeTop(540 + Math.cos(a) * r, 760 + Math.sin(a) * r * .92, clamp(.55 + r / 900, .5, 1.15), a + 1.5, i % 2 ? I.red : I.green); }
  };
  // 0 HOOK: from above, the lake is a drain; then we fall into it
  const fall = Wd('down', 0) - .06;
  add('hook', 0, (lt) => { spinShot(lt, 150 + 40 * lt); label('A WHOLE LAKE', 540, 250, 92, lt, .3, { hot: 1, rot: -.03 }); }, { zoom: .16, cam: [540, 760] });
  cue(0, 'slam'); cue(0, 'rumble', { dur: 2.4 }); cue(fall, 'whoosh');
  add('fall', fall, (lt, d, t) => { const p = eio(seg(lt, 0, d)); view(540, lerp(330, 1950, p), lerp(1.15, 1.35, p), () => cut(t, { hole: 150, lv: .5, flood: .3 + .3 * p, rig: false, men: false })); }, { zoom: 0 });
  cue(fall + .85, 'thud');
  // 1 the calm before: wide lake, small rig
  const s1 = L(1) - .1, s1b = Wd('A', 1) - .08;
  add('calm', s1, (lt, d, t) => { view(540 + 60 * lt, 120, .62, () => cut(t, { pipe: .02 })); label('LOUISIANA', 540, 250, 104, lt, .1); label('20 NOVEMBER 1980', 540, 385, 58, lt, Wd('1980', 1) - s1, { bg: I.navy, col: I.paper }); }, { zoom: .05 });
  cue(s1 + .1, 'pop'); cue(Wd('1980', 1), 'tock');
  add('drill', s1b, (lt, d, t) => { const p = seg(lt, 0, d); view(540, lerp(-60, 330, eio(p)), lerp(1.15, .95, p), () => cut(t, { pipe: .05 + .42 * p })); label('LAKE PEIGNEUR', 540, 235, 84, lt, Wd('Lake', 1) - s1b); }, { zoom: .02 });
  cue(s1b, 'slide', { dur: 1.6 }); cue(Wd('Lake', 1), 'pop');
  // 2 how shallow: a pole and a worker-high comparison
  const s2 = L(2) - .1;
  add('shallow', s2, (lt, d, t) => {
    bg(I.paper, I.yel, 3); const wy = 560, by = 1130;
    shp(() => { ctx.moveTo(-60, by); ctx.lineTo(-60, wy); for (let x = -60; x <= 1140; x += 20) ctx.lineTo(x, wy + 9 * Math.sin(x * .02 + t * 3)); ctx.lineTo(1140, by); ctx.closePath(); }, I.blue, { tone: I.deep });
    shp(box(-60, by, 1200, 900), I.soil, { tone: I.soil2 });
    for (let i = 0; i < 7; i++) { const x = 90 + i * 150, sw = 22 * Math.sin(t * 1.6 + i); ln([[x, by], [x + sw * .5, by - 60], [x + sw, by - 100 - rnd(i) * 40]], I.green, 12); }
    const pole = eo(seg(lt, .1, .6)); ctx.save(); ctx.beginPath(); ctx.rect(0, by - 780 * pole, W, 800); ctx.clip(); for (let i = 0; i < 10; i++) shp(box(285, by - 57 * (i + 1), 46, 57), i % 2 ? I.red : I.paper, { lw: 5, off: 2 }); ln([[308, by - 570], [308, by - 690]], I.navy, 10); ctx.restore();
    // a diver standing on the bed, 5 ft 8 in against the 10 ft pole
    man(640, by, 3.23, { c: I.yel }); for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1; shp(disc(700 + 14 * Math.sin(t * 4 + i), by - 330 - u * 200, 7 + 8 * u), null, { lw: 5, ink: I.foam }); }
    const fx = 1000 - 130 * lt; at(fx, 730, .05 * Math.sin(t * 6), 1, () => { shp(poly([[60, 0], [105, -32], [105, 32]]), I.red, { lw: 6 }); shp(disc(0, 0, 70, 34), I.red, { tone: I.yel, lw: 6 }); shp(disc(-38, -8, 5), I.navy, { lw: 0 }); });
    label('ABOUT 10 FEET', 540, 270, 96, lt, Wd('ten', 2) - s2, { hot: 1 }); label('3 METRES', 540, 395, 52, lt, Wd('feet', 2) - s2, { bg: I.navy, col: I.paper });
  }); cue(s2 + .1, 'slide', { dur: .6 }); cue(Wd('ten', 2), 'pop');
  // 3 jam and tilt
  const s3 = L(3) - .12, jam = Wd('jams', 3), tl = Wd('tilts', 3);
  add('jam', s3, (lt, d, t) => { const j = t > jam && t < jam + .7, k = eio(seg(t, tl - .25, tl + 1.2)); const sh = j ? 9 * Math.sin(t * 77) : 0;
    view(540 + sh, -110, 1.35, () => { cut(t, { pipe: .5, jam: j, tilt: .2 * k, sink: 34 * k, hole: 14 * k }); if (j) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 60 + 170 * seg(t, jam, jam + .35); ln([[540 + Math.cos(a) * r, -40 + Math.sin(a) * r * .6], [540 + Math.cos(a) * (r + 46), -40 + Math.sin(a) * (r + 46) * .6]], I.red, 13); } });
    label('JAMMED', 300, 300, 96, lt, jam - s3, { hot: 1, rot: -.05 }); });
  cue(jam, 'slam', { gain: .8 }); cue(jam + .05, 'rumble', { dur: 1.2, gain: .6 }); cue(tl, 'swell', { gain: .6 });
  // 4 run
  const s4 = L(4) - .1;
  add('run', s4, (lt, d, t) => { bg(I.red, I.yel, 4); shp(disc(780, 480, 250), I.yel, { lw: 0 }); rig(790, 1030 + 40 * lt, 1.35, .24 + .1 * lt);
    shp(() => { ctx.moveTo(-90, 1990); for (let x = -90; x <= 1170; x += 24) ctx.lineTo(x, 1085 + 14 * Math.sin(x * .02 + t * 6)); ctx.lineTo(1170, 1990); ctx.closePath(); }, I.blue, { tone: I.deep });
    shp(poly([[-90, 1040], [760, 1000], [760, 1036], [-90, 1082]]), I.soil, { lw: 8 });
    for (let i = 0; i < 4; i++) man(700 - i * 170 - 230 * lt, 1006 + i * 8 + 10 * lt, 2.2, { run: t + i * .21, flip: 1, c: i % 2 ? I.blue : I.yel }); }, { zoom: .05 });
  for (let i = 0; i < 5; i++) cue(s4 + .12 + i * .23, 'tock', { gain: .8 });
  // 5 the long fall through the ground to the mine
  const s5 = L(5) - .1, dig = Wd('salt', 5), arr = dig + .5;
  add('descend', s5, (lt, d, t) => { const p = eio(seg(t, s5 + .1, arr)), q = seg(t, arr, s5 + d); view(540 + 250 * eio(q), lerp(40, 1950, p), lerp(1.0, 2.15, eio(seg(t, dig, arr + .8))), () => cut(t, { pipe: .9, tilt: .26, sink: 40, hole: 14 }));
    if (p < .995) { const ft = Math.round(1300 * p / 10) * 10; shp(box(690, 250, 330, 110), I.navy, { lw: 0 }); txt(`${ft.toLocaleString('en-US')} FT`, 860, 310, 62, I.yel); } else label('1,300 FEET DOWN', 540, 300, 78, t, arr);
    label('SALT MINE', 540, 435, 100, t, arr + .12, { hot: 1 }); }, { zoom: 0 });
  cue(s5 + .1, 'whoosh', { dur: 1.7 }); cue(arr, 'thud'); cue(Wd('fifty', 5), 'heartbeat');
  // 6 the size of the culprit
  const s6 = L(6) - .1, pz = Wd('large', 6);
  add('pizza', s6, (lt, d, t) => { bg(I.yel, I.red, 2.4);
    at(540, 760, -.5 + t * .5, 1, () => { shp(disc(0, 0, 330), I.navy, { lw: 10, off: 12 }); for (let i = 0; i < 3; i++) at(0, 0, i * TAU / 3, 1, () => { shp(disc(0, -168, 142), I.red, { lw: 10, tone: I.navy, r: 2 }); for (let k = 0; k < 10; k++) at(0, -168, k * TAU / 10 - t * 2, 1, () => shp(poly([[-20, -110], [20, -110], [0, -150]]), I.yel, { lw: 5, off: 2 })); shp(disc(0, -168, 46), I.paper, { lw: 7 }); }); });
    const p = eob(seg(t, pz - .1, pz + .35)); if (t > pz - .1) at(540, 760, .3 * (1 - p), p, () => { shp(disc(0, 0, 335), I.soil, { lw: 12, off: 9 }); shp(disc(0, 0, 286), I.yel, { lw: 6, tone: I.red, r: 2.2 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 60 + 190 * ((i * .37) % 1); shp(disc(Math.cos(a) * r, Math.sin(a) * r, 36), I.red, { lw: 6, off: 3 }); } for (let i = 0; i < 8; i++) { const a = i * 1.7 + .5, r = 90 + 150 * ((i * .61) % 1); at(Math.cos(a) * r, Math.sin(a) * r, a, 1, () => shp(disc(0, 0, 24, 11), I.green, { lw: 4, off: 2 })); } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ln([[-Math.cos(a) * 330, -Math.sin(a) * 330], [Math.cos(a) * 330, Math.sin(a) * 330]], I.navy, 5); } });
    ln([[205, 1165], [875, 1165]], I.navy, 10); ln([[205, 1135], [205, 1195]], I.navy, 10); ln([[875, 1135], [875, 1195]], I.navy, 10);
    label('DRILL BIT', 540, 235, 84, lt, .15, { bg: I.navy, col: I.paper }); label('14 INCHES (36 CM)', 540, 1240, 60, lt, .7, { bg: I.paper }); });
  cue(s6 + .1, 'rumble', { dur: 1.4, gain: .5 }); cue(pz - .1, 'pop'); cue(pz, 'plop');
  // 7 fresh water eats salt: macro block
  const s7 = L(7) - .1, dis = Wd('dissolves', 7);
  add('dissolve', s7, (lt, d, t) => { bg(I.navy, I.deep, 4); const p = eio(seg(t, dis - .5, s7 + d)), wd = lerp(24, 235, p);
    shp(box(90, 520, 900, 740, 26), I.salt, { tone: I.salt2, lw: 10 });
    for (let i = 0; i < 34; i++) { const x = 120 + rnd(i) * 820, y = 560 + rnd(i + 40) * 660, r = 34 + rnd(i + 80) * 50; at(x, y, .3 * rnd(i), 1, () => shp(box(-r / 2, -r / 2, r, r), I.paper, { lw: 4, ink: I.salt2, off: 3 })); }
    const side = (s) => { const o = []; for (let y = 500; y <= 1262; y += 24) o.push([540 + s * wd * (1 + .16 * Math.sin(y * .03 + s) + .06 * Math.sin(y * .09 + t * 3)) * lerp(1.15, .8, (y - 500) / 760), y]); return o; };
    const pts = [...side(-1), ...side(1).reverse()]; shp(poly(pts), I.blue, { tone: I.deep, off: 0, lw: 10 }); shp(box(540 - lerp(24, 120, p), -100, 2 * lerp(24, 120, p), 640), I.blue, { off: 0, lw: 0, tone: I.deep });
    for (let i = 0; i < 26; i++) { const x = 540 + (rnd(i) * 2 - 1) * wd * .7, y = (rnd(i + 3) * 1300 + t * 900) % 1260; ln([[x, y], [x, Math.min(1255, y + 90)]], I.foam, 8); }
    for (let i = 0; i < 22; i++) { const u = (t * .9 + rnd(i)) % 1, s = i % 2 ? 1 : -1; if (t > dis - .3) at(540 + s * (wd * (1 - .6 * u)), 620 + rnd(i + 9) * 520 + u * 150, u * 5, 1 - u, () => shp(box(-15, -15, 30, 30), I.paper, { lw: 4, off: 2 })); }
    label('FRESH WATER', 540, 250, 80, t, Wd('fresh', 7), { bg: I.blue, col: I.paper }); label('EATS SALT', 540, 385, 104, t, dis, { hot: 1 }); });
  cue(s7, 'bubbles', { dur: 1.8 }); cue(dis, 'sizzle', { dur: 1 });
  // 8 REVEAL: the hole grows, the lake falls
  const s8 = L(8) - .08;
  add('drain', s8, (lt, d, t) => { const p = eio(seg(lt, .2, d)); view(540, 880, .52, () => cut(t, { hole: lerp(16, 330, p), lv: .85 * p, flood: .15 + .8 * p, tilt: .26 + .3 * p, sink: 40 + 420 * p * p, pipe: 0, men: false })); label('ITS OWN DRAIN', 540, 235, 92, t, Wd('own', 8), { hot: 1 }); }, { zoom: .05 });
  cue(s8, 'swell'); cue(Wd('own', 8), 'rumble', { dur: 2 });
  // 9 rig, barges, shore over the lip
  const s9 = L(9) - .1, tb = Wd('barges', 9), ts = Wd('shore', 9);
  add('swallow', s9, (lt, d, t) => { bg(I.paper, I.red, 3); shp(disc(230, 420, 130), I.yel, { lw: 0 });
    for (const [y, c, tn] of [[800, I.soil2, I.clay], [960, I.clay, I.navy], [1130, I.navy, I.deep], [1320, '#0A0F28', null]]) shp(() => { ctx.moveTo(200, 2000); for (let x = 200; x <= 1000; x += 40) ctx.lineTo(x, y + 12 * Math.sin(x * .02 + y)); ctx.lineTo(1000, 2000); ctx.closePath(); }, c, { tone: tn, lw: 7, off: 0 });
    shp(() => { ctx.moveTo(-90, 780); ctx.quadraticCurveTo(300, 790, 380, 1000); ctx.lineTo(420, 1990); ctx.lineTo(-90, 1990); ctx.closePath(); }, I.blue, { tone: I.deep });
    const slip = eio(seg(t, ts - .5, ts + .9)); // shore block
    at(960, 800, 0, 1, () => { shp(poly([[60, -20], [300, -20], [300, 1200], [10, 1200], [-10, 500]]), I.soil, { tone: I.soil2 }); });
    at(880 - 130 * slip, 800 + 560 * slip * slip, -.5 * slip, 1, () => { shp(poly([[-110, 0], [150, -10], [150, 330], [20, 420], [-90, 260]]), I.soil, { tone: I.soil2 }); cypress(-30, 0, 1.15); cypress(90, -4, .9); });
    const r = seg(t, s9, s9 + 1.5); rig(560, 860 + 720 * r * r, 1.05, .2 + .9 * r, { legs: false });
    for (let i = 0; i < 3; i++) { const u = seg(t, tb - .35 + i * .3, tb + .95 + i * .3), x = lerp(120 - i * 270, 600, u), y = 730 + (u > .5 ? 1100 * (u - .5) ** 2 * 3 : 0); if (u < 1) barge(x, y, 1, u > .5 ? (u - .5) * 2.4 : .05 * Math.sin(t * 5 + i), i % 2 ? I.green : I.red); }
    for (let i = 0; i < 34; i++) { const u = (t * 1.3 + rnd(i)) % 1, x = 300 + 260 * u + rnd(i + 4) * 60, y = 850 + 1000 * u * u; ln([[x, y], [x + 24 * (1 - u), y + 90 * u + 20]], i % 2 ? I.foam : I.blue, 12); }
    label('65 ACRES OF LAND', 540, 270, 80, t, ts); });
  cue(Wd('rig', 9), 'whoosh'); cue(tb, 'whoosh'); cue(tb + .4, 'thud'); cue(ts, 'rumble', { dur: 1 });
  // 10 the canal turns round (schematic map)
  const s10 = L(10) - .1, bk = Wd('backward', 10), se = Wd('sea', 10);
  add('canal', s10, (lt, d, t) => { bg(I.green, I.navy, 2.4);
    const flip = eio(seg(t, bk - .15, bk + .35)), P = [[540, 500], [500, 680], [600, 840], [520, 1000], [560, 1200]];
    const curve = () => { ctx.moveTo(...P[0]); ctx.bezierCurveTo(430, 640, 690, 760, 590, 880); ctx.bezierCurveTo(500, 990, 540, 1040, 560, 1230); };
    shp(() => { ctx.moveTo(-90, 1180); for (let x = -90; x <= 1170; x += 30) ctx.lineTo(x, 1180 + 26 * Math.sin(x * .013) + 6 * Math.sin(x * .05 + t * 3)); ctx.lineTo(1170, 2000); ctx.lineTo(-90, 2000); ctx.closePath(); }, I.deep, { tone: I.blue, r: 4 });
    ctx.beginPath(); curve(); ctx.lineWidth = 104; ctx.strokeStyle = I.navy; ctx.lineCap = 'butt'; ctx.stroke(); ctx.lineWidth = 86; ctx.strokeStyle = I.blue; ctx.stroke();
    ctx.beginPath(); curve(); ctx.lineWidth = 16; ctx.strokeStyle = t > bk ? I.foam : I.navy; ctx.setLineDash([44, 40]); const v = t < bk ? -(t - s10) * 160 : (t - bk) * 520; ctx.lineDashOffset = v; ctx.stroke(); ctx.setLineDash([]);
    shp(() => { for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 1 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5); ctx[i ? 'lineTo' : 'moveTo'](540 + Math.cos(a) * 270 * r, 460 + Math.sin(a) * 165 * r); } ctx.closePath(); }, I.soil, { tone: I.soil2, lw: 9 });
    shp(disc(560, 440, 86, 62), '#0A0F28', { lw: 8 }); for (let i = 0; i < 5; i++) { const a = -t * 4 + i * 1.26; ln([[560 + Math.cos(a) * 130, 440 + Math.sin(a) * 92], [560 + Math.cos(a - .5) * 100, 440 + Math.sin(a - .5) * 72]], I.blue, 14); }
    const ay = 930, ar = Math.PI * (1 - flip); at(800, ay, ar, 1 + .25 * Math.sin(flip * Math.PI), () => shp(poly([[0, -150], [95, -30], [40, -30], [40, 140], [-40, 140], [-40, -30], [-95, -30]]), t > bk ? I.red : I.yel, { lw: 10, off: 9 }));
    label('EMPTY LAKE', 540, 235, 62, lt, .15, { bg: I.paper }); label('CANAL', 290, 830, 62, t, Wd('canal', 10), { bg: I.paper }); label('SEAWATER', 290, 1130, 72, t, se, { hot: 1 }); });
  cue(s10 + .1, 'slide', { dur: .8 }); cue(bk, 'whoosh'); cue(se, 'swell', { gain: .7 });
  // 11 the miners come up
  const s11 = L(11) - .15, ev = Wd('Every', 11), out = Wd('out', 11);
  add('lift', s11, (lt, d, t) => { const p = eio(seg(t, s11, out + .1)), sy = lerp(0, 1900, p); bg(I.salt, I.salt2, 3);
    ctx.save(); ctx.translate(0, sy);
    ctx.fillStyle = I.yel; ctx.fillRect(-90, -2100, 1260, 1120); shp(disc(540, -1420, 420), I.paper, { lw: 0 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * .2; ln([[540 + Math.cos(a) * 460, -1420 + Math.sin(a) * 460], [540 + Math.cos(a) * 640, -1420 + Math.sin(a) * 640]], I.red, 18); }
    shp(box(-90, -980, 1260, 420), I.soil, { tone: I.soil2 }); shp(box(-90, -560, 1260, 260), I.clay, { tone: I.navy });
    ctx.restore();
    shp(box(300, sy - 980, 480, 4000), I.navy, { lw: 9, off: 0 }); for (let y = -4; y < 30; y++) { const yy = sy - 900 + y * 150; if (yy > sy - 960 && yy < 2000) { ln([[312, yy], [360, yy]], I.yel, 7); ln([[720, yy], [768, yy]], I.yel, 7); } }
    const wl = lerp(1130, 1900, p); shp(() => { ctx.moveTo(305, 2000); for (let x = 305; x <= 775; x += 20) ctx.lineTo(x, wl + 10 * Math.sin(x * .05 + t * 8)); ctx.lineTo(775, 2000); ctx.closePath(); }, I.blue, { tone: I.deep, lw: 6, off: 0 });
    ln([[540, -200], [540, 560]], I.paper, 9); const by = 6 * Math.sin(t * 20) * (1 - p); shp(box(330, 560 + by, 420, 480, 10), I.yel, { lw: 12, tone: I.red, r: 2 }); for (const [x, c, k] of [[405, I.red, 0], [495, I.blue, 1], [590, I.red, 0], [675, I.green, 1]]) man(x, 1030 + by, 2.9, { c, up: t > ev && (k || t > out) }); for (let i = 0; i < 5; i++) ln([[330 + i * 105, 565 + by], [330 + i * 105, 1035 + by]], I.navy, 6); shp(box(318, 1034 + by, 444, 26), I.red, { lw: 8 });
    label('EVERY ONE OUT', 540, 285, 96, t, ev, { hot: 1 }); }, { zoom: .03 });
  cue(s11, 'slide', { dur: 1.6 }); cue(ev, 'pop'); cue(out, 'sparkle');
  // 12 corks
  const s12 = L(12) - .12, pop = Wd('popped', 12);
  add('corks', s12, (lt, d, t) => { bg(I.paper, I.blue, 2.6); shp(disc(300, 470, 120), I.red, { lw: 0 });
    for (const [x, s] of [[70, 1], [200, .8], [900, .9], [1020, 1.1]]) cypress(x, 850, s, .02 * Math.sin(t * 2 + x));
    const T0 = [pop - .75, pop, pop + .3, pop + .62], X = [250, 560, 850, 400], Y = [980, 930, 1010, 1130];
    const wave = (off) => (x) => 860 + off + 10 * Math.sin(x * .018 + t * 3 + off);
    shp(() => { ctx.moveTo(-90, 2000); for (let x = -90; x <= 1170; x += 24) ctx.lineTo(x, wave(0)(x)); ctx.lineTo(1170, 2000); ctx.closePath(); }, I.blue, { tone: I.deep });
    X.forEach((x, i) => { const u = t - T0[i]; if (u < -.5) return; const y0 = Y[i];
      if (u < 0) { for (let k = 0; k < 6; k++) shp(disc(x + 60 * Math.sin(k * 2.4), y0 - 10 + 8 * Math.sin(t * 18 + k), 9 + 12 * (u + .5)), null, { lw: 6, ink: I.foam }); return; }
      const jump = u < .62 ? 330 * Math.sin(u / .62 * Math.PI) : 18 * Math.exp(-(u - .62) * 1.4) * Math.sin((u - .62) * 9); const rot = u < .62 ? (i % 2 ? 1 : -1) * .5 * Math.cos(u / .62 * Math.PI) * (1 - u) : .06 * Math.sin(u * 4) * Math.exp(-u * .6);
      ctx.save(); ctx.beginPath(); ctx.rect(-90, -200, 1300, y0 + 215); ctx.clip(); barge(x, y0 - jump, 1.25, rot, i % 2 ? I.green : I.red); ctx.restore();
      for (let k = 0; k < 12; k++) { const a = -Math.PI * (k + .5) / 12, q = seg(u, 0, .7); if (q < 1) shp(disc(x + Math.cos(a) * 230 * q, y0 + Math.sin(a) * 300 * q + 330 * q * q, 13 * (1 - q) + 3), I.foam, { lw: 4 }); }
      ctx.beginPath(); ctx.ellipse(x, y0 + 22, 175 + 30 * Math.sin(t * 2), 18, 0, 0, TAU); ctx.strokeStyle = I.foam; ctx.lineWidth = 8; ctx.stroke(); });
    label('DAYS LATER', 540, 250, 92, lt, .15); });
  for (const o of [-.75, 0, .3, .62]) { cue(pop + o, 'plop'); cue(pop + o + .6, 'pop', { gain: .5 }); }
  // 13 the file: one dot, two maps
  const s13 = L(13) - .12, inv = Wd('Investigators', 13), np = Wd('not', 13);
  add('file', s13, (lt, d, t) => { bg(I.soil, I.soil2, 3);
    at(540, 790, -.03, 1, () => { shp(box(-420, -430, 840, 860, 8), I.paper, { lw: 9, off: 14 });
      const dx = 95 * Math.sin((t - s13) * 1.9), rooms = (ox, oy, col, al) => { ctx.globalAlpha = al; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { if ((r + c * 2) % 5 === 4) continue; shp(box(-330 + c * 170 + ox, -330 + r * 170 + oy, 118, 118), col, { lw: 5, off: 3 }); } ctx.globalAlpha = 1; };
      ctx.beginPath(); ctx.rect(-414, -424, 828, 848); ctx.clip(); rooms(0, 0, I.salt, 1); ctx.globalCompositeOperation = 'multiply'; rooms(dx, dx * .4, '#9CC6F2', .85); ctx.globalCompositeOperation = 'source-over';
      const q = 1 + .12 * Math.sin(t * 7); shp(disc(-24, 60, 30 * q), I.red, { lw: 9 }); ln([[-24, -20], [-24, 140]], I.navy, 5); ln([[-104, 60], [56, 60]], I.navy, 5); });
    label('WHOSE MISTAKE?', 540, 270, 92, lt, .12, { bg: I.navy, col: I.yel });
    const p = seg(t, np, np + .16); if (p > 0) at(540, 1080, -.12, lerp(2.2, 1, eo(p)), () => { ctx.globalAlpha = p; shp(box(-360, -90, 720, 180, 14), I.paper, { lw: 16, ink: I.red, off: 0 }); txt('NOT PROVEN', 0, 6, 104, I.red); ctx.globalAlpha = 1; }); });
  cue(s13 + .1, 'slide', { dur: .7 }); cue(np + .1, 'thud');
  // 14 choice, then the water starts to turn again (exact pre-roll of frame 0)
  const s14 = L(14) - .12, w1 = Wd('wrong', 14), w2 = Wd('spot', 14) - .23, you = Wd('You', 14);
  add('choice', s14, (lt, d, t) => { bg(I.navy); const a = eo(seg(t, s14, s14 + .35)), b = eo(seg(t, s14 + .1, s14 + .5));
    ctx.save(); ctx.translate(-1100 * (1 - a), 0); shp(poly([[-90, -90], [1170, -90], [1170, 620], [-90, 860]]), I.yel, { tone: I.red, r: 2.4, lw: 12 }); at(540, 380, -.08 + .02 * Math.sin(t * 3), 1, () => { shp(poly([[-250, -120], [-85, -160], [85, -120], [250, -160], [250, 130], [85, 170], [-85, 130], [-250, 170]]), I.paper, { lw: 9, off: 10 }); ln([[-85, -160], [-85, 130]], I.navy, 5); ln([[85, -120], [85, 170]], I.navy, 5); for (const [x, y] of [[-190, -70], [-190, 30], [-40, -50], [-40, 50], [130, -60], [130, 40]]) shp(box(x, y, 66, 60), I.salt, { lw: 5, off: 2 }); }); ctx.restore();
    ctx.save(); ctx.translate(1100 * (1 - b), 0); shp(poly([[-90, 890], [1170, 650], [1170, 2100], [-90, 2100]]), I.red, { tone: I.navy, r: 2, lw: 12 }); if (b > 0) rig(840, 1210, .85, .12 * Math.sin(t * 2)); ctx.restore();
    label('WRONG MAP?', 540, 655, 96, t, s14 + .25, { bg: I.paper, rot: -.1 }); label('WRONG SPOT?', 400, 1040, 88, t, w2 + .15, { bg: I.paper, rot: -.1 }); });
  cue(s14, 'whoosh'); cue(w2 + .15, 'pop');
  const lp = you + .45;
  add('loop', lp, (lt, d, t) => { spinShot(t - T.dur, 150 + 40 * (t - T.dur) * 1.0); const p = 1 - eo(seg(lt, 0, .3)); if (p > 0) { ctx.globalAlpha = p; ctx.fillStyle = I.foam; ctx.fillRect(-100, -100, 1300, 2200); ctx.globalAlpha = 1; } label('YOU DECIDE', 540, 250, 104, lt, .05, { hot: 1 }); }, { zoom: 0, cam: [540, 760] });
  cue(you, 'pop'); cue(lp, 'swell', { dur: 1.2, gain: .7 });
  S.sort((a, b) => a.at - b.at); return { shots: S, cues: CUES };
}
