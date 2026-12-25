// v70 · THE EMPTY WALL (Mona Lisa, 1911) · device: ONE GOLD RECTANGLE that is never the painting; it changes job in every shot (gap, glass, trunk light, file card, cell window, train window, headline).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as M from './wood.js';
const { K, P, G, G2, R0, at, rough, rect, oval, gouge, cuts, bg, clip, gold, rays, head, fig, label, thumb, hooks } = M;
const [RX, RY, RW, RH] = R0, HN = ['bowler', 'lady', 'top', 'boater', 'cap', 'lady', 'bowler', 'top', 'boater'];

export function buildShots() {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const add = (id, a, draw, o = {}) => S.push({ id, at: a, zoom: .03, cam: [540, 720], ...o, draw: (lt, d, t) => { M.boil(t); draw(lt, d, t); } });
  const wall = (t) => { bg(K); rays(540, 720, 400, 1250, 84, t, P, 17, .05); gold(RX, RY, RW, RH, t, { frame: 0 }); hooks(RX, RY, RW, RH); };
  const crowd = (t, rise) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const k = r * 6 + i, x = -70 + i * 235 + (r % 2) * 118 + 16 * Math.sin(t * 2.2 + k), y = 1130 + r * 210 - rise * (120 - r * 10) + 26 * Math.sin(t * 5.2 + k * 1.9); head(x, y, 1.12 + r * .13, HN[(k * 5 + r) % 9], { r: .07 * Math.sin(t * 3 + k) }); } };
  const hook = (t) => { wall(t); crowd(t, .5 + .5 * Math.sin(t * .9)); };
  // 0 hook
  const h2 = Wd('see', 0) - .06, h3 = Wd('empty', 0) - .08;
  add('hook', 0, (lt, d, t) => { hook(t); label('AN EMPTY WALL?', 540, 270, 92, t, .25, { hot: 1 }); }, { zoom: .14 });
  cue(0, 'slam'); cue(0, 'rumble', { dur: 1.6, gain: .6 });
  add('stare', h2, (lt, d, t) => { bg(K); cuts(-60, 150, 1200, 1500, .02, 30, 120, 8, P, .5); // the wall looks back at the crowd
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const k = r * 4 + i, z = 1 + .16 * eo(seg(lt, 0, d)) * (r + 1) * .5; head(540 + (-390 + i * 290 + (r % 2) * 90) * z, 420 + r * 235 * z + 14 * Math.sin(t * 6 + k), (1 + r * .18) * z, HN[(k * 4 + 1) % 9], { face: 1, r: .1 * Math.sin(t * 2.5 + k * 2) }); }
    for (const [x, y, w, h] of [[-90, -90, 170, 2100], [1000, -90, 170, 2100], [-90, -90, 1260, 250], [-90, 1700, 1260, 300]]) rough(rect(x, y, w, h), G, 6, true, K, 12); }, { zoom: .05 });
  cue(h2, 'whoosh');
  add('gap', h3, (lt, d, t) => { at(540, 720, 0, lerp(1.35, 1.6, eio(seg(lt, 0, d))), () => { ctx.translate(-540, -720); wall(t); }); }, { zoom: 0 }); cue(h3 + .08, 'thud');
  // 1 Paris: roofs, one lit window. Then the gallery and the man in the smock
  const s1 = L(1) - .15, s1b = Wd('Mona', 1) - .3, s1c = Wd('stolen', 1) - .1;
  add('paris', s1, (lt, d, t) => { bg(P); for (let i = 0; i < 26; i++) gouge(-80 + rnd(i) * 1100, 250 + i * 32, 180 + 200 * rnd(i + 5), .02, 9, K);
    rough([[760, 1130], [806, 860], [826, 560], [838, 330], [850, 560], [872, 860], [920, 1130], [880, 1130], [838, 1010], [800, 1130]], K, 3); for (const y of [560, 760, 900]) rough(rect(838 - (y - 300) * .13, y, (y - 300) * .26, 16), K, 3);
    for (let j = 0; j < 3; j++) for (let i = -1; i < 7; i++) { const x = i * 190 + j * 70 - 14 * lt * (j + 1), y = 1040 + j * 190 + 60 * rnd(i + j * 9); rough([[x, 2100], [x, y], [x + 34, y - 74], [x + 160, y - 74], [x + 194, y], [x + 194, 2100]], K, 5, true, P, 6); for (let c = 0; c < 3; c++) rough(rect(x + 28 + c * 40, y - 126, 22, 56), K, 3, true, P, 4); for (let c = 0; c < 2; c++) rough(rect(x + 40 + c * 70, y + 46, 38, 62), P, 3); cuts(x + 14, y + 130, 160, 60, 0, 22, 50, 6); }
    gold(330, 1086, 40, 62, t); label('PARIS, 1911', 540, 270, 112, lt, .1); }, { zoom: .08 });
  cue(s1 + .1, 'pop');
  const gallery = (t, o = {}) => { bg(K); const V = [540, 720]; // one point perspective, end wall holds the rectangle
    rough([[-90, 2010], [340, 1010], [740, 1010], [1170, 2010]], P, 4); for (let i = 0; i < 12; i++) { const a = -90 + i * 114.5, b = 340 + i * 36.4; rough([[a, 2010], [b, 1010]], null, 3, false, K, 7); } for (let i = 0; i < 6; i++) { const y = 1010 + 1000 * Math.pow(i / 6, 1.8); rough([[-90, y], [1170, y]], null, 3, false, K, 6); }
    rough(rect(330, 430, 420, 582), '#2A231D', 3, true, P, 6); for (let i = 0; i < 9; i++) gouge(540, 420 - i * 60, 900, i % 2 ? -.35 - i * .05 : Math.PI + .35 + i * .05, 9);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = [.62, 1, 1.65, 2.8][i], x0 = 540 + s * 230 * k, x1 = 540 + s * 330 * k * 1.02, a = 130 * k, b = 150 * k; rough([[x0, 700 - a], [x1, 700 - a * 1.35], [x1, 700 + b * 1.25], [x0, 700 + b]], P, 4, true, P, 6); rough([[x0 + s * 9 * k, 700 - a + 14 * k], [x1 - s * 9 * k, 700 - a * 1.35 + 18 * k], [x1 - s * 9 * k, 700 + b * 1.25 - 18 * k], [x0 + s * 9 * k, 700 + b - 14 * k]], K, 3); }
    if (o.her) gold(460, 560, 160, 232, t, { frame: 12, fc: P, fe: K }); else { rough(rect(460, 560, 160, 232), P, 4); hooks(460, 560, 160, 232); } };
  add('gallery', s1b, (lt, d, t) => { at(540, 676, 0, 1 + .5 * eio(seg(lt, 0, d)), () => { ctx.translate(-540, -676); gallery(t, { her: 1 }); }); label('THE LOUVRE', 540, 270, 96, t, s1b + .15); }, { zoom: 0 }); cue(s1b, 'whoosh');
  add('smock', s1c, (lt, d, t) => { gallery(t); const u = seg(lt, 0, d), y = lerp(1130, 1460, u), s = lerp(1.1, 2.05, u); fig(540 + 40 * u, y, s, { smock: 1, hat: 'cap', walk: t }); at(540 + 40 * u, y, 0, s, () => { rough(rect(-46, -300, 92, 134), G, 4, true, K, 4); for (let i = 0; i < 5; i++) gouge(-44 + i * 22, -304, 146, 1.57, 5, P); }); label('STOLEN', 540, 270, 120, t, s1c + .1, { hot: 1 }); }, { zoom: 0 });
  cue(s1c + .1, 'slam', { gain: .8 }); for (let i = 0; i < 4; i++) cue(s1c + .25 + i * .32, 'tock');
  // 2 a whole day: the wall, the light crosses, the guard passes three times
  const s2 = L(2) - .15, nob = Wd('nobody', 2);
  add('day', s2, (lt, d, t) => { bg(P); cuts(-60, 160, 1240, 1000, 0, 34, 130, 7, K, .55); const u = seg(lt, 0, d);
    const sx = lerp(-500, 1150, u); clip([[sx, 150], [sx + 330, 150], [sx + 80, 1160], [sx - 250, 1160]], () => { bg(P); }); 
    for (const x of [40, 800]) { rough(rect(x, 520, 240, 380), K, 5); cuts(x + 24, 545, 190, 330, .5, 26, 90, 8, P, .7, x); }
    rough(rect(RX, RY, RW, RH), '#DCCFB2', 6); clip(rect(RX, RY, RW, RH), () => cuts(RX, RY, RW, RH, .9, 24, 70, 5, K, .35)); hooks(RX, RY, RW, RH);
    rough(rect(-90, 1160, 1260, 900), K, 5); cuts(-60, 1190, 1240, 700, 0, 40, 170, 9, P, .6);
    for (const [o, f] of [[0, 0], [1.05, 1]]) { const q = (lt - o) / 1.35, x = f ? lerp(1300, -220, q) : lerp(-220, 1300, q); if (q > 0 && q < 1) fig(x, 1300, 1.75, { hat: 'kepi', walk: t, flip: f }); }
    at(540, 300, 0, 1, () => { rough(oval(0, 0, 118), P, 4, true, K, 16); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; gouge(Math.cos(a) * 78, Math.sin(a) * 78, 24, a, 9, K); } const a = u * TAU * 2 - 1.57; gouge(0, 0, 84, a, 14, K); gouge(0, 0, 56, a / 12 - 2.2, 18, K); });
    label('21 AUGUST 1911', 540, 1180, 88, t, nob, { hot: 1 }); }, { zoom: .04 });
  for (let i = 0; i < 7; i++) cue(s2 + .1 + i * .3, 'tock', { gain: .7 }); cue(nob, 'pop');
  // 3 the glass
  const s3 = L(3) - .15, th = Wd('thumbprint', 3) - .1;
  add('clue', s3, (lt, d, t) => { bg(K); cuts(-60, 140, 1240, 1750, .7, 46, 150, 9, P, .35); const lx = 540 + 800 * Math.pow(2 * seg(lt, 0, d) - 1, 3); // torch sweeps the empty case
    clip(oval(lx, 740, 300, 420), () => { bg(P); cuts(-60, 140, 1240, 1300, .7, 36, 120, 8, K, .5); });
    rough([[290, 385], [790, 385], [790, 1055], [290, 1055]], null, 4, true, P, 26); rough([[290, 385], [790, 385], [790, 1055], [290, 1055]], null, 4, true, K, 8); for (let i = 0; i < 4; i++) gouge(330 + i * 60, 980 - i * 100, 330, -.95, 10, P); label('ONE CLUE', 540, 270, 104, t, Wd('one', 3) - .05); }, { zoom: .04 });
  cue(s3 + .1, 'slide', { dur: 1.1 });
  add('print', th, (lt, d, t) => { bg(K); rays(540, 720, 430, 1200, 60, t, P, 12, -.04); rough(rect(250, 380, 580, 690), G, 6, true, P, 12); const k = eob(seg(lt, .05, .35)); thumb(540, 725, 1.45 * k, 1, K, t); 
    for (let i = 0; i < 3; i++) gouge(280 + i * 34, 1040, 260, -1.05, 9, G2); label('A THUMBPRINT', 540, 270, 100, t, th + .1, { hot: 1 }); }, { zoom: .12 }); cue(th + .05, 'thud'); cue(th + .1, 'heartbeat');
  // 4 the worker who built the case
  const s4 = L(4) - .15, s4b = Wd('helped', 4) - .2;
  add('question', s4, (lt, d, t) => { bg(P); cuts(-60, 150, 1240, 900, 1.2, 40, 120, 8, K, .45); rough([[-90, 1260], [1170, 1210], [1170, 2100], [-90, 2100]], K, 5); cuts(-60, 1290, 1240, 700, -.03, 44, 160, 9, P, .5);
    rough([[210, 420], [870, 420], [980, 1240], [100, 1240]], '#FBF5E4', 5); fig(250, 1300, 2.0, { hat: 'kepi', arm: [96, -262] }); at(250 + 192, 1300 - 524, -.12 + .05 * Math.sin(t * 14), 1, () => { rough(rect(-10, -46, 78, 92), P, 3, true, K, 7); for (let i = 0; i < 4; i++) gouge(4, -28 + i * 18, 50, 0, 6, K); });
    fig(820, 1300, 2.0, { hat: 'cap', flip: 1 }); label('QUESTIONED', 540, 270, 104, t, s4 + .2); }, { zoom: .06 }); cue(s4 + .2, 'pop');
  add('case', s4b, (lt, d, t) => { bg(K); cuts(-60, 140, 1240, 1750, 0, 50, 180, 9, P, .4); gold(RX, RY, RW, RH, t); // four bars slam together around her
    const B = [[RX - 70, RY - 70, RW + 140, 62, 0, -1], [RX + RW + 8, RY - 70, 62, RH + 140, 1, 0], [RX - 70, RY + RH + 8, RW + 140, 62, 0, 1], [RX - 70, RY - 70, 62, RH + 140, -1, 0]];
    B.forEach(([x, y, w, h, ax, ay], i) => { const q = 1 - eo(seg(lt, .12 + i * .24, .42 + i * .24)); rough(rect(x + ax * 900 * q, y + ay * 1000 * q, w, h), P, 5, true, K, 9); if (w > h) cuts(x + 10 + ax * 900 * q, y + 14 + ay * 1000 * q, w - 60, 40, 0, 16, 80, 5, K, .7); else cuts(x + 14 + ax * 900 * q, y + 20 + ay * 1000 * q, 30, h - 60, 1.57, 60, 40, 6, K, .8); });
    const gl = seg(lt, 1.15, 1.75); if (gl > 0) clip(rect(RX, RY, RW, RH), () => { for (let i = 0; i < 3; i++) gouge(RX - 300 + gl * 720 + i * 44, RY + RH + 40, 720, -1.1, 26 - i * 6, P); });
    for (const s of [-1, 1]) { const q = eo(seg(lt, .1, .7)), hx = 540 + s * lerp(700, 345, q), hy = 1010 + 6 * Math.sin(t * 9); rough([[hx + s * 500, hy + 330], [hx + s * 90, hy + 60], [hx + s * 40, hy - 20], [hx - s * 50, hy - 46], [hx - s * 66, hy - 12], [hx - s * 10, hy + 16], [hx - s * 74, hy + 22], [hx - s * 70, hy + 54], [hx - s * 20, hy + 60], [hx - s * 50, hy + 92], [hx + s * 40, hy + 120], [hx + s * 400, hy + 480]], P, 5, true, K, 9); for (let i = 0; i < 5; i++) gouge(hx + s * (110 + i * 50), hy + 100 + i * 34, 90, .75 * s + (s < 0 ? Math.PI : 0), 7, K); }
    label('HER GLASS CASE', 540, 270, 92, t, Wd('glass', 4), { hot: 1 }); }, { zoom: .03 }); for (let i = 0; i < 4; i++) cue(s4b + .4 + i * .24, 'tock', { gain: 1.1 });
  // 5 the room: trunk stands in plain sight
  const s5 = L(5) - .15, al = Wd('alibi', 5), bv = Wd('believe', 5), s6 = L(6) - .45;
  const room = (t, o = {}) => { bg(K); rough([[-90, 150], [1170, 150], [1170, 1180], [-90, 1180]], K, 2); cuts(-700, 160, 2200, 980, 1.57, 74, 64, 8, P, .55); // wallpaper
    rough(rect(660, 400, 250, 360), P, 5, true, P, 10); rough(rect(680, 420, 210, 320), K, 4); for (let i = 0; i < 26; i++) { const y = (rnd(i) * 320 + t * 60 * (o.fast || 1)) % 320; if (o.snow) rough(oval(690 + rnd(i + 4) * 190, 424 + y, 6, 6, 6), P, 2); } rough(oval(810, 510, 40), P, 3); rough(rect(778, 420, 14, 320), P, 3); rough(rect(680, 570, 210, 14), P, 3);
    rough([[-900, 1180], [1900, 1180], [1900, 2100], [-900, 2100]], P, 5); for (let i = -4; i < 13; i++) rough([[540 + (i - 4) * 120, 1180], [540 + (i - 4) * 330, 2100]], null, 4, false, K, 8); };
  const trunk = (x, y, s, open, t) => at(x, y, 0, s, () => { // front face 420x250, lid hinge at top
    if (open > 0) { for (let i = 0; i < 15; i++) { const a = -Math.PI * (i + .5) / 15; gouge(Math.cos(a) * 60, -230, (420 + 60 * Math.sin(t * 7 + i * 2)) * open, a, 46, i % 2 ? G : G2); } rough([[-180, -240], [180, -240], [150, -240 - 190 * open], [-150, -240 - 190 * open]], G, 5, true, K, 5); }
    const ly = -240 - 150 * open; if (open > 0) rough([[-215, -236], [215, -236], [240, ly - 170 * open], [-240, ly - 170 * open]].map(([a, b]) => [a, b]), null, 5, true, K, 26); else rough([[-215, -240], [-205, -300], [205, -300], [215, -240]], K, 5, true, P, 7);
    rough(rect(-210, -240, 420, 240), K, 5, true, P, 8); for (const q of [-130, 100]) rough(rect(q, -240, 32, 240), P, 4); cuts(-195, -210, 380, 200, 0, 30, 90, 6, P, .5); rough(rect(-24, -240, 48, 56), P, 3, true, K, 6); });
  add('room', s5, (lt, d, t) => { room(t); trunk(215, 1210, .95, 0, t); fig(490, 1240, 1.75, { hat: 'kepi', arm: [92, -250] }); fig(860, 1240, 1.75, { hat: 'cap', flip: 1, arm: [70, -210] }); label('VINCENZO PERUGGIA', 540, 270, 84, t, s5 + .15); if (t > al - .05) label('ALIBI', 860, 440, 72, t, al, { inv: 1, r: .06 }); }, { zoom: .09, cam: [640, 800] });
  cue(s5 + .15, 'pop'); cue(al, 'tock');
  add('believe', bv - .15, (lt, d, t) => { room(t); trunk(215, 1210, .95, 0, t); const q = eio(seg(lt, .25, d + .5)); fig(490 + 900 * q, 1240, 1.75, { hat: 'kepi', walk: t }); fig(860, 1240, 1.75, { hat: 'cap', flip: 1 }); label('THEY LEAVE', 540, 270, 100, t, bv); }, { zoom: .1, cam: [300, 900] });
  for (let i = 0; i < 3; i++) cue(bv + .3 + i * .25, 'tock', { gain: .8 });
  // 6 REVEAL: slow push to the shut trunk in silence, then the lid
  const op = Wd('trunk', 6) - .12;
  add('trunk', s6, (lt, d, t) => { const q = eio(seg(t, s6, op)), z = lerp(1.25, 2.0, q); at(540, 860, 0, z, () => { ctx.translate(-215, -1090); room(t); for (let i = 0; i < 5; i++) gouge(215 - 200 + i * 80, 966, 90, 0, 9 * q * (1 + .3 * Math.sin(t * 9 + i)), G); trunk(215, 1210, .95, eob(seg(t, op, op + .3)) * .8, t); }); label('IN HIS ROOM', 540, 270, 104, t, Wd('his', 6)); }, { zoom: 0 });
  cue(Wd('his', 6), 'heartbeat'); cue(op, 'slam'); cue(op + .05, 'swell', { dur: 1.6 });
  // 7 the files
  const s7 = L(7) - .15, fl = Wd('file', 7) - .15;
  add('files', s7, (lt, d, t) => { bg(K); const q = eio(seg(lt, 0, fl - s7 + .1)), oy = -900 * (1 - q); for (let r = -5; r < 9; r++) for (let c = 0; c < 4; c++) { const x = 40 + c * 255, y = 175 + r * 185 - oy * .9 - 0; if (y < -180 || y > 1950) continue; if (r === 3 && c === 2) continue; rough(rect(x, y, 236, 166), P, 4); rough(rect(x + 70, y + 34, 96, 42), K, 3); rough(oval(x + 118, y + 118, 15), K, 3); cuts(x + 10, y + 90, 200, 60, 0, 18, 60, 4, K, .3, r * c); }
    const k = eob(seg(t, fl, fl + .32)); if (t > fl) { const u = k; at(lerp(668, 540, u), lerp(812, 720, u), .5 * (1 - u) - .03, lerp(.4, 1.25, u), () => { rough(rect(-190, -275, 380, 550), G, 6, true, K, 12); for (let i = 0; i < 4; i++) gouge(-150, -220 + i * 34, 220 + 60 * rnd(i), 0, 11, K); thumb(0, 90, .72, -1, K, t); }); } label('ALREADY ON FILE', 540, 270, 92, t, fl + .1, { hot: 1 }); }, { zoom: .04 });
  cue(s7, 'slide', { dur: 1.2 }); cue(fl + .1, 'thud');
  // 8 right against left
  const s8 = L(8) - .15, rt = Wd('right', 8), lf = Wd('This', 8) - .05, lw = Wd('left', 8);
  add('right', s8, (lt, d, t) => { bg(P); cuts(-60, 150, 1240, 1700, 0, 40, 150, 8, K, .4); rough(rect(200, 380, 680, 720), P, 6, true, K, 18); thumb(540, 740, 1.55, -1, K, t); label('POLICE FILE', 540, 270, 92, t, s8 + .1); label('RIGHT', 540, 1120, 104, t, rt); }, { zoom: .07 }); cue(rt, 'pop');
  add('left', lf, (lt, d, t) => { bg(P); const a = eo(seg(lt, 0, .3)); rough(rect(-90, -90, 630, 2200), P, 0); rough(rect(540, -90, 700, 2200), K, 6); cuts(560, 150, 560, 1700, 0, 40, 130, 8, P, .4); cuts(-60, 150, 560, 1700, 0, 40, 130, 8, K, .35);
    rough(rect(40, 430, 440, 600), P, 5, true, K, 12); thumb(260, 730, 1.12, -1, K, t); at(1100 * (1 - a), 0, 0, 1, () => { rough(rect(600, 430, 440, 600), G, 5, true, P, 12); thumb(820, 730, 1.12, 1, K, t); });
    label('RIGHT', 260, 1060, 80, t, lf); label('LEFT', 820, 1060, 96, t, lw, { hot: 1 }); if (t > lw + .1) { const p = eo(seg(t, lw + .1, lw + .3)); at(540, 730, 0, 1, () => { rough(rect(-70, -56, 140, 32), P, 4, true, K, 7); rough(rect(-70, 20, 140, 32), P, 4, true, K, 7); at(0, -2, -.95, 1, () => rough(rect(-120 * p, -15, 240 * p, 30), G, 4, true, K, 7)); }); } label('NO MATCH', 540, 270, 112, t, lw + .15); }, { zoom: .04 });
  cue(lf, 'whoosh'); cue(lw, 'thud'); cue(lw + .15, 'pop');
  // 9 two years, the sale, the cell
  const s9 = L(9) - .15, s9b = Wd('he', 9) - .1, s9c = Wd('got', 9) - .1;
  add('years', s9, (lt, d, t) => { at(540, 800, 0, 1.15, () => { ctx.translate(-560, -850); room(t, { snow: 1, fast: 5 }); trunk(420, 1230, 1.1, 0, t); for (let i = 0; i < 5; i++) gouge(200 + i * 90, 966, 90, 0, 9 * (1 + .4 * Math.sin(t * 9 + i)), G); }); const y = t < s9 + .55 * d ? '1912' : '1913'; label(y, 540, 280, 150, t, y === '1912' ? s9 + .1 : s9 + .55 * d); }, { zoom: .06 });
  cue(s9 + .1, 'tock'); cue(s9 + .7, 'tock');
  add('sell', s9b, (lt, d, t) => { bg(K); rays(540, 760, 330, 1100, 50, t, P, 12, .03); fig(180, 1290, 2.05, { hat: 'cap', arm: [120, -250] }); fig(900, 1290, 2.05, { hat: 'top', flip: 1, arm: [120, -250] }); rough([[300, 1010], [780, 1010], [860, 1100], [220, 1100]], P, 5, true, K, 8); rough(rect(330, 1100, 36, 230), P, 4, true, K, 6); rough(rect(714, 1100, 36, 230), P, 4, true, K, 6);
    const q = eob(seg(lt, .05, .4)); at(540, 1000, .03 * Math.sin(t * 5), 1, () => gold(-155 * q, -450 * q, 310 * q, 450 * q, t)); label('FLORENCE, 1913', 540, 270, 92, t, s9b + .1); }, { zoom: .05 }); cue(s9b + .05, 'pop');
  add('cell', s9c, (lt, d, t) => { bg(K); for (let r = 0; r < 12; r++) for (let c = 0; c < 6; c++) rough(rect(-90 + c * 225 + (r % 2) * 110, 170 + r * 122, 212, 110), null, 4, true, P, 4); clip([[RX, RY + RH], [RX + RW, RY + RH], [1010, 1900], [70, 1900]], () => { bg(P); cuts(0, 990, 1080, 900, 1.57, 60, 50, 7, K, .4); }); gold(RX, RY, RW, RH, t, { frame: 16, fc: P });
    for (let i = 0; i < 5; i++) { const q = eo(seg(lt, .06 + i * .05, .3 + i * .05)); rough(rect(RX + 24 + i * 76, RY - 20 - 900 * (1 - q), 28, RH + 40), K, 4, true, P, 4); } fig(540, 1420, 1.7, { hat: 'cap' }); label('CAUGHT', 540, 270, 120, t, s9c + .3, { hot: 1 }); }, { zoom: .05 }); cue(s9c + .3, 'slam', { gain: .8 });
  // 10 his version: a night train through the Alps with one lit window
  const s10 = L(10) - .15;
  add('train', s10, (lt, d, t) => { bg(K); rough(oval(800, 430, 105), P, 4); for (let j = 0; j < 3; j++) { const pts = [[-90, 2100]]; for (let i = 0; i <= 12; i++) { const n = i + j * 20; pts.push([-90 + i * 115 - ((t * 24 * (j + 1)) % 115) * 0 - 30 * lt * j, 700 + j * 50 - (i % 2 ? 330 - j * 80 : 40) * (.6 + .6 * rnd(n))]); } pts.push([1300, 2100]); rough(pts, j % 2 ? P : K, 6, true, j % 2 ? K : P, 7); for (let i = 1; i < pts.length - 1; i++) for (let c = 0; c < 4; c++) gouge(pts[i][0] + 8 + c * 12, pts[i][1] + 26 + c * 26, 130 - c * 14, 1.15, 9, j % 2 ? K : P); }
    rough(rect(-90, 1215, 1260, 900), K, 4, true, P, 7); for (let i = 0; i < 16; i++) gouge(1200 - ((t * (700 + i * 60) + rnd(i) * 1700) % 1900), 1320 + i * 40, 330, 0, 13); const mv = (t * 900) % 170; for (let i = -1; i < 8; i++) rough(rect(i * 170 - mv, 1246, 96, 26), P, 4);
    const b = 4 * Math.sin(t * 24); rough([[-90, 720 + b], [1170, 720 + b], [1170, 1190 + b], [-90, 1190 + b]], K, 4, true, P, 9); gouge(-60, 760 + b, 1230, 0, 12); gouge(-60, 1130 + b, 1230, 0, 12);
    for (let i = 0; i < 4; i++) { const x = 30 + i * 275; if (i === 1) { gold(x, 800 + b, 210, 290, t); head(x + 60, 985 + b, .82, 'cap', { e: K }); } else { rough(rect(x, 800 + b, 210, 290), P, 4); cuts(x + 10, 815 + b, 190, 260, -.5, 30, 80, 7, K, .8, i); } }
    for (let i = 0; i < 6; i++) { const x = 90 + i * 190; rough(oval(x, 1205, 48), K, 3, true, P, 8); at(x, 1205, t * 12 + i, 1, () => { rough(rect(-40, -4, 80, 8), P, 1); rough(rect(-4, -40, 8, 80), P, 1); }); }
    for (let i = 0; i < 10; i++) { const u = (t * .8 + i / 10) % 1; rough(oval(1100 - u * 1300, 660 - u * 130 + 20 * Math.sin(i * 3), 24 + 74 * u, 18 + 48 * u, 14), P, 7, true, K, 6); }
    label('HOME TO ITALY', 540, 260, 100, t, Wd('home', 10)); label('HIS VERSION', 540, 390, 62, t, Wd('home', 10) + .35, { inv: 1 }); }, { zoom: .05 });
  cue(s10, 'rumble', { dur: 2.2, gain: .5 }); for (let i = 0; i < 6; i++) cue(s10 + .15 + i * .36, 'tock', { gain: .6 });
  // 11 before / after
  const s11 = L(11) - .15, s11b = Wd('After', 11) - .1, ww = Wd('whole', 11);
  add('before', s11, (lt, d, t) => { bg(P); cuts(-60, 160, 1240, 980, 0, 44, 150, 7, K, .4); rough(rect(-90, 1190, 1260, 900), K, 5); cuts(-60, 1220, 1240, 700, 0, 44, 170, 9, P, .5); gold(445, 560, 190, 275, t, { frame: 20, fe: K }); fig(190, 1260, 1.45, { hat: 'top' }); fig(860, 1270, 1.45, { hat: 'lady', flip: 1 }); fig(1010, 1290, 1.4, { hat: 'boater', flip: 1 }); label('BEFORE', 540, 270, 112, t, s11 + .1); }, { zoom: .05 }); cue(s11 + .1, 'pop');
  const paper = (x, y, r, s, t, k) => at(x, y, r, s, () => { rough(rect(-230, -310, 460, 620), P, 6, true, K, 8); rough(rect(-200, -280, 400, 64), K, 4); gouge(-170, -248, 340, 0, 14, P); gold(-72, -180, 144, 208, t); for (let i = 0; i < 8; i++) { gouge(-200, -170 + i * 28, 105, 0, 9, K); gouge(95, -170 + i * 28, 105, 0, 9, K); } for (let i = 0; i < 9; i++) gouge(-200, 58 + i * 26, 380 * (.8 + .2 * rnd(i + k)), 0, 9, K); });
  add('after', s11b, (lt, d, t) => { bg(K); rays(540, 760, 100, 1500, 90, t, P, 15, .12); for (let i = 0; i < 17; i++) { const t0 = i * .13, q = seg(lt, t0, t0 + .45); if (q <= 0) continue; const tx = i === 16 ? 540 : 100 + (i * 397) % 900, ty = i === 16 ? 760 : 420 + (i * 283) % 1250, e = eo(q); paper(lerp(540, tx, e), lerp(760, ty, e), (rnd(i) - .5) * .8 * e + (1 - e) * 4, lerp(.1, i === 16 ? 1.25 : .92, e), t, i); } label('AFTER', 540, 270, 130, t, s11b + .1, { hot: 1 }); }, { zoom: .07 });
  for (let i = 0; i < 9; i++) cue(s11b + i * .24, i % 2 ? 'slide' : 'pop', { gain: .5, ...(i % 2 ? { dur: .3 } : {}) }); cue(ww, 'thud');
  // 12 two shadows on one wall, then back to the crowd
  const s12 = L(12) - .3, le = Wd('Leonardo', 12), tf = Wd('thief', 12);
  add('who', s12, (lt, d, t) => { bg(K); rays(540, 720, 380, 1150, 64, t, P, 14, .02); gold(RX, RY, RW, RH, t, { frame: 0 }); hooks(RX, RY, RW, RH);
    const a = eo(seg(t, le - .15, le + .2)), b = eo(seg(t, tf - .4, tf - .05)); fig(lerp(-260, 165, a), 1330, 2.2, { hat: 'beret', arm: [100, -270] }); if (a > 0) at(lerp(-260, 165, a) + 220, 1330 - 594, -.7 + .12 * Math.sin(t * 8), 1, () => { rough(rect(-20, -7, 130, 14), P, 2, true, K, 5); rough([[110, -14], [165, 0], [110, 14]], G, 3, true, K, 5); });
    fig(lerp(1340, 915, b), 1330, 2.2, { hat: 'cap', flip: 1, arm: [96, -290] }); label('WHO MADE HER FAMOUS?', 540, 270, 72, t, s12 + .2, { inv: 1 }); label('LEONARDO', 240, 1130, 74, t, le); label('THE THIEF', 840, 1130, 74, t, tf, { hot: 1 }); }, { zoom: .03 });
  cue(s12 + .2, 'pop'); cue(le, 'tock'); cue(tf, 'thud');
  const lp = Le(12) + .1; add('loop', lp, (lt, d, t) => { const u = t - T.dur; hook(u); }, { zoom: 0 }); cue(lp, 'swell', { dur: 1, gain: .7 });
  S.sort((a, b) => a.at - b.at); return { shots: S, cues: CUES };
}
