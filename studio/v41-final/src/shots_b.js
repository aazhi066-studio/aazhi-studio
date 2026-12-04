// Part B: lines 3-5 (L(3) .. L(6)).
// b1 1887: a steep jungle-green Ghats gorge in rain and mist, a narrow river at the bottom; the khaki capped figure walks onto a
//    foreground rock ledge and points across (1887 title, BRITISH ENGINEER tag).
// b2 over his shoulder: the gorge narrows to a neck; a dashed cream dam outline draws itself across it (planned, not built);
//    the camera pulls back and up, peaks and mist bands rise around it (JOHN PENNYCUICK title, HILLS tag).
// b3 poster relief map from high: sea on the LEFT (west), green ridge of the Ghats down the middle, dry ochre plains on the RIGHT
//    (east); the Periyar flows LEFT to the sea (PERIYAR, WEST); a dam bar, a lake, and a new teal line pushes RIGHT through a dashed
//    tunnel over the plains (EAST).
// b4 ground level on the cracked dry Theni plain under a hot white sun; dust devils; a small farmer with a hoe looks west to the
//    far blue hills (DRY PLAINS).
// b5 THE FLOOD SURGE, side view in rain: rust/ochre workers with head baskets build the wall in courses, run up the bank, a muddy
//    surge slams it down (AGAIN); time-lapse rebuild (sun/rain flicker), they run again, a second surge (AND AGAIN, SWEPT AWAY).
import * as P from './poster.js';
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
const { G } = P;

// ---------- episode colour code ----------
const KHAKI = '#D8C79B', BELT = '#5A4630', HEADC = '#8C6E52', CAPC = '#6B5A40';
const RUST = '#9C5A3C', OCHRE = '#C08A3E', BASKET = '#B98E52', BASKETDK = '#8E6A38';
const JG1 = '#24493A', JG2 = '#2F6250', MIST = '#8FB3A8';
const STONE = '#9B958A', STONEDK = '#6F6A61', POLE = '#7A5A3A';
const TEAL = '#2E8C93', DEEP = '#1C6475', FOAM = '#EAF2E4', MUD = '#6E7A5E';
const DRY = '#D9A85B', DRYDK = '#B98940', PADDY = '#6FA34A';
const RAIN = ['#A7B8A4', '#94A896', '#819887', '#6F8A7A'];
const HOT = ['#FFF3D0', '#FBDF9E', '#F4C276', '#EBA457'];
const WARM = ['#F6D9A4', '#EFC27E', '#E6A766', '#D98C55'];

// ---------- local shapes ----------
// Pennycuick: ONE faceless khaki figure, dark belt-sash, plain cap (no features)
function pk(x, y, s, o = {}) {
  P.person(x, y, s, { ...o, hat: 'none', col: KHAKI, sash: BELT });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = HEADC; ctx.beginPath(); ctx.arc(0, -318, 35, 0, TAU); ctx.fill();
  ctx.fillStyle = CAPC; ctx.beginPath(); ctx.arc(0, -334, 36, Math.PI, 0); ctx.fill(); ctx.fillRect(-6, -340, 56, 11);
  ctx.restore();
}
// worker: faceless rust/ochre figure; basket = flat round basket held on the head
function worker(x, y, s, o = {}) {
  const basket = o.basket !== false;
  P.person(x, y, s, { ...o, hat: 'none', pose: o.pose || (basket ? 'raise' : 'march') });
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  ctx.fillStyle = '#4A3022'; ctx.beginPath(); ctx.arc(0, -318, 34, 0, TAU); ctx.fill();
  if (basket) {
    ctx.fillStyle = BASKET; ctx.beginPath(); ctx.ellipse(10, -368, 62, 20, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = BASKETDK; ctx.fillRect(-50, -372, 120, 6);
    if (o.load) { ctx.fillStyle = STONE; ctx.beginPath(); ctx.ellipse(10, -384, 40, 16, 0, Math.PI, 0); ctx.fill(); }
  }
  ctx.restore();
}
// steep stacked jagged peaks
function peaks(y, col, seed, amp, w = 150) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let i = 0, x = -300; x <= W + 300; i++, x += w / 2) {
    const yy = i % 2 === 0 ? y - amp * (0.55 + 0.45 * rnd(seed + i)) : y - amp * 0.18 * rnd(seed + i * 3);
    ctx.lineTo(x + (rnd(seed + i * 7) - 0.5) * w * 0.3, yy);
  }
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function mistBand(y, lt, a = 0.5, h = 70, sp = 18) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = MIST;
  ctx.beginPath(); ctx.moveTo(-300, y + h);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.006 + lt * 0.5 + y) * 18 - h * 0.3);
  ctx.lineTo(W + 300, y + h); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = a * 0.6; ctx.fillRect(-300, y + h - 2, W + 600, 30 + Math.sin(lt + y) * 6);
  ctx.restore();
}
function rain(lt, n = 110, a = 0.4, len = 60, sp = 1400) {
  ctx.save(); ctx.strokeStyle = `rgba(232,240,230,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i) * (W + 300) - lt * 260 + 4000) % (W + 300)) - 100, y = ((rnd(i + 31) * (H + 200) + lt * sp * (0.8 + rnd(i + 7) * 0.4)) % (H + 200)) - 100;
    ctx.moveTo(x, y); ctx.lineTo(x - len * 0.25, y + len);
  }
  ctx.stroke(); ctx.restore();
}
function poly(pts, col) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
// polyline drawn to progress p (0..1) of its length
function partial(pts, p) {
  const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let rem = tot * clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const k = Math.min(1, rem / segs[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); rem -= segs[i - 1];
  }
}
function smooth(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const e = pts[pts.length - 1]; ctx.lineTo(e[0], e[1]); }
// tiny jungle tree blobs along a cliff edge
function trees(pts, col, seed, s = 1) {
  ctx.fillStyle = col;
  pts.forEach(([x, y], i) => { const r = (14 + rnd(seed + i) * 14) * s; ctx.beginPath(); ctx.arc(x, y - r * 0.6, r, 0, TAU); ctx.arc(x + r * 0.8, y - r * 0.2, r * 0.8, 0, TAU); ctx.fill(); });
}
// rubble-stone wall courses (x = left, gy = base, w width, h = courses (fractional -> jagged top), ch = course height)
function wall(x, gy, w, h, ch, seed = 1) {
  const n = Math.floor(h), fr = h - n;
  for (let c = 0; c <= n; c++) {
    const full = c < n; if (!full && fr < 0.05) break;
    const y0 = gy - (c + 1) * ch, off = (c % 2) * 30;
    for (let sx = -off, k = 0; sx < w; k++) {
      const sw = 54 + rnd(seed + c * 17 + k) * 34, x0 = Math.max(0, sx), x1 = Math.min(w, sx + sw);
      let top = y0; if (!full) top = gy - c * ch - ch * fr * (0.3 + 0.9 * rnd(seed + c * 5 + k * 3));
      if (x1 > x0) {
        ctx.fillStyle = rnd(seed + k * 3 + c) > 0.5 ? STONE : '#A7A196'; ctx.beginPath(); ctx.roundRect(x + x0 + 2, top + 2, x1 - x0 - 4, gy - c * ch - top - 4, 8); ctx.fill();
        ctx.fillStyle = STONEDK; ctx.fillRect(x + x0 + 2, gy - c * ch - 9, x1 - x0 - 4, 5);
      }
      sx += sw;
    }
    ctx.fillStyle = STONEDK; ctx.fillRect(x, gy - c * ch - 3, w, 4);
  }
}

export function buildB(add, cue) {
  const t3 = L(3), t4 = L(4), t5 = L(5), t6 = L(6);
  const b2 = Wd('pennycuick', 3) - 0.15, b4 = Wd('dry', 4) - 0.1;

  // ---- b1: 1887, the gorge; the khaki figure walks onto the ledge and points ----
  const y87 = Wd('1887', 3) - t3, yBr = Wd('british', 3) - t3;
  cue(t3 + 0.05, 'swell', { gain: 0.55, dur: 1.6 });
  add({ id: 'b1-gorge-1887', at: t3, cam: [560, 1000], zoom: 0.04, note: 'grey-green rain sky; a steep jungle-green Western Ghats gorge (stacked jagged peaks, cliffs closing in a V), mist bands, a narrow teal river at the bottom; rain; big 1887 title; at BRITISH the faceless khaki capped figure walks onto a dark rock ledge in the left foreground and points across the gorge; BRITISH ENGINEER tag', draw: (lt, d) => {
    const px = lt * 6;
    P.bg(lt, { bands: RAIN, sun: null, horizon: 1100 });
    peaks(820, mixA(MIST, RAIN[0], 0.3), 3, 380, 170);
    mistBand(700, lt, 0.45);
    peaks(980, '#4F7F6C', 9, 330, 150);
    mistBand(900, lt, 0.4);
    ctx.save(); ctx.translate(-px, 0);
    poly([[-300, 330], [120, 400], [230, 650], [310, 930], [400, 1200], [470, 1420], [-300, 1420]], JG1);
    poly([[120, 400], [230, 650], [310, 930], [400, 1200], [470, 1420], [380, 1420], [250, 1000], [170, 640]], JG2);
    trees([[60, 395], [150, 430], [210, 560], [270, 780], [330, 980]], JG2, 4, 1);
    ctx.restore();
    ctx.save(); ctx.translate(px, 0);
    poly([[1380, 300], [960, 370], [880, 620], [810, 930], [730, 1220], [690, 1420], [1380, 1420]], JG1);
    poly([[960, 370], [880, 620], [810, 930], [730, 1220], [690, 1420], [790, 1420], [880, 1000], [960, 600]], JG2);
    trees([[1000, 370], [930, 470], [890, 640], [840, 840], [780, 1080]], JG2, 8, 1);
    ctx.restore();
    // river at the bottom of the V
    poly([[430, 1300], [770, 1300], [800, 1460], [400, 1460]], TEAL);
    ctx.strokeStyle = FOAM; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const yy = 1310 + ((i * 24 + lt * 40) % 150), xx = 470 + rnd(i) * 230; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 50, yy + 4); ctx.stroke(); }
    mistBand(1150, lt * 1.3, 0.35, 60);
    // foreground ledge
    poly([[-300, 1455], [80, 1440], [300, 1452], [470, 1470], [560, 1530], [700, 1650], [760, 1950], [-300, 1950]], '#1B3A2E');
    poly([[1380, 1560], [980, 1540], [860, 1640], [820, 1950], [1380, 1950]], '#1B3A2E');
    // the figure walks in and points
    const wk = eio(seg(lt, yBr, yBr + 0.9)), fx = lerp(-140, 240, wk);
    if (lt > yBr - 0.05) pk(fx, 1452, 0.95, { pose: wk < 1 ? 'march' : 'point', t: lt });
    rain(lt, 120, 0.35);
    const k87 = P.pop(lt, y87, 0.45);
    if (k87 > 0) P.title('1887', 540, 300, 250, G.cream, { sc: k87, a: clamp(k87) });
    P.tag('BRITISH ENGINEER', 560, 540, lt, yBr + 0.15, { bg: BELT, size: 54 });
    P.grain(); P.border();
  } });

  // ---- b2: over his shoulder: a dashed dam outline draws across the gorge neck; pull back, high in the hills ----
  const yDam = Wd('dam', 3) - b2, yHill = Wd('hills', 3) - b2;
  cue(b2 + yDam, 'zip', { gain: 0.4 });
  add({ id: 'b2-dam-outline', at: b2, cam: [600, 900], zoom: 0.03, note: 'over the khaki figure\'s shoulder (big, lower left, pointing): the gorge narrows to a neck with the river coming out of it; at DAM a dashed cream outline of a dam wall draws itself across the neck (planned, not built); the camera pulls back and rises: steep peaks rise on both sides, mist bands fill the valley below it; JOHN PENNYCUICK title, small HILLS tag', draw: (lt, d) => {
    const pull = eio(seg(lt, yDam + 0.6, d)), sc = lerp(1.0, 0.8, pull), dy = lerp(0, 120, pull);
    P.bg(lt, { bands: RAIN, sun: null, horizon: 1000 });
    ctx.save(); ctx.translate(650, 860); ctx.scale(sc, sc); ctx.translate(-650, -860 + dy);
    peaks(640, mixA(MIST, RAIN[0], 0.25), 21, 420, 180);
    mistBand(560, lt, 0.4);
    peaks(780, '#4F7F6C', 27, 300, 140);
    // gorge walls converging to a neck at ~x 520..780, y 860
    poly([[-500, 250], [200, 330], [380, 560], [500, 820], [520, 1000], [470, 1400], [-500, 1700]], JG1);
    poly([[200, 330], [380, 560], [500, 820], [520, 1000], [440, 1000], [400, 700]], JG2);
    poly([[1600, 250], [1000, 320], [880, 560], [790, 820], [770, 1000], [880, 1400], [1600, 1700]], JG1);
    poly([[1000, 320], [880, 560], [790, 820], [770, 1000], [850, 1000], [900, 680]], JG2);
    trees([[230, 340], [330, 450], [420, 640], [960, 350], [900, 480], [840, 680]], JG2, 13, 1.1);
    // river leaving the neck, toward camera
    poly([[560, 1000], [740, 1000], [900, 1460], [400, 1460]], TEAL);
    poly([[600, 1000], [700, 1000], [760, 1460], [540, 1460]], DEEP);
    ctx.strokeStyle = FOAM; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const k = ((i / 8) + lt * 0.25) % 1, yy = lerp(1010, 1440, k), hw = lerp(80, 230, k), xx = 650 + (rnd(i) - 0.5) * hw * 1.6; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 30 + k * 30, yy + 3); ctx.stroke(); }
    // dashed planned dam wall across the neck
    const pd = eo(seg(lt, yDam, yDam + 1.0));
    if (pd > 0) {
      const pts = [[470, 1030], [490, 820], [810, 820], [830, 1030], [470, 1030]];
      ctx.save(); ctx.strokeStyle = G.cream; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([30, 22]); ctx.lineDashOffset = -lt * 30;
      partial(pts, pd); ctx.stroke();
      ctx.lineWidth = 5; ctx.setLineDash([10, 18]); ctx.globalAlpha = 0.7 * clamp((pd - 0.6) / 0.4);
      for (let c = 1; c < 4; c++) { const yy = 1030 - c * 52; ctx.beginPath(); ctx.moveTo(478 + c * 4, yy); ctx.lineTo(822 - c * 4, yy); ctx.stroke(); }
      ctx.restore();
    }
    // mist sea rising below the neck as we rise
    mistBand(lerp(1500, 1110, pull), lt, 0.55 * pull + 0.1, 90);
    mistBand(lerp(1650, 1260, pull), lt * 1.2, 0.7 * pull, 120);
    ctx.restore();
    // foreground figure (parallax: slides down and out as the camera rises)
    const fy = 1450 + lerp(0, 260, pull);
    poly([[-300, fy], [120, fy - 8], [420, fy + 10], [520, fy + 120], [560, 1950], [-300, 1950]], '#183428');
    pk(170, fy, 1.45, { pose: 'point', t: lt });
    rain(lt, 120, 0.35);
    const kn = P.inn(lt, 0.12, 0.5);
    if (kn > 0) { P.title('JOHN', 540, 220 - (1 - kn) * 40, 88, G.cream, { a: kn }); P.title('PENNYCUICK', 540, 320 - (1 - kn) * 40, 122, G.cream, { a: kn }); }
    P.tag('HILLS', 820, 470, lt, yHill, { bg: JG2, size: 44 });
    P.grain(); P.border();
  } });

  // ---- b3: poster relief map: sea WEST (left), Ghats ridge middle, dry plains EAST (right) ----
  const yPer = Wd('periyar', 4) - t4, yEast = Wd('east', 4) - t4;
  cue(t4 + yEast, 'whoosh', { gain: 0.6 });
  add({ id: 'b3-relief-map', at: t4, cam: [560, 760], zoom: 0.04, note: 'poster relief map seen from high: Arabian Sea on the LEFT (west), a ridge of green Ghats peaks down the middle, dry ochre cracked plains on the RIGHT (east); the teal Periyar flows LEFT to the sea (PERIYAR tag, small WEST arrow); at EAST a stone dam bar pops on the river, a lake fills behind it and a new teal line pushes RIGHT through the ridge (dashed tunnel) out over the ochre plains (EAST arrow + tag)', draw: (lt, d) => {
    ctx.fillStyle = DRY; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.strokeStyle = DRYDK; ctx.lineWidth = 4;
    for (let i = 0; i < 26; i++) { const x = 720 + rnd(i) * 420, y = 120 + rnd(i + 9) * 1400; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 18); ctx.lineTo(x + 26, y + 46); ctx.moveTo(x + 30, y + 18); ctx.lineTo(x + 60, y + 10); ctx.stroke(); }
    // green western slope
    ctx.beginPath(); ctx.moveTo(-300, -300); for (let y = -300; y <= H + 300; y += 40) ctx.lineTo(600 + Math.sin(y * 0.01) * 30, y); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = '#6E9A5A'; ctx.fill();
    // sea
    const cx = (y) => 220 + Math.sin(y * 0.008) * 26;
    ctx.beginPath(); ctx.moveTo(-300, -300); for (let y = -300; y <= H + 300; y += 30) ctx.lineTo(cx(y), y); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = '#2F6E8C'; ctx.fill();
    ctx.strokeStyle = 'rgba(234,242,228,0.55)'; ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) { const y = 140 + i * 100 + rnd(i) * 30, x = 40 + rnd(i + 3) * 120 + Math.sin(lt * 1.5 + i) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 18, y - 10, x + 36, y); ctx.stroke(); }
    ctx.strokeStyle = FOAM; ctx.lineWidth = 6; ctx.beginPath(); for (let y = -300; y <= H + 300; y += 30) ctx.lineTo(cx(y) + 4, y); ctx.stroke();
    // ridge of peaks (top-down relief triangles)
    for (let r = 0; r < 26; r++) for (let c = 0; c < 4; c++) {
      const y = 120 + r * 56 + (c % 2) * 28, x = 480 + c * 58 + (rnd(r * 4 + c) - 0.5) * 30 + Math.sin(y * 0.01) * 30, s = 34 + rnd(r * 9 + c) * 18;
      poly([[x - s, y + s * 0.5], [x, y - s * 0.8], [x + s, y + s * 0.5]], JG2);
      poly([[x, y - s * 0.8], [x + s, y + s * 0.5], [x + s * 0.1, y + s * 0.5]], JG1);
    }
    // Periyar: source in the ridge, flows LEFT (west) to the sea
    const per = [[640, 560], [590, 620], [540, 690], [470, 740], [390, 780], [310, 840], [222, 880]];
    const dammed = P.inn(lt, yEast, 0.5);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = DEEP; ctx.lineWidth = lerp(22, 12, dammed); smooth(per); ctx.stroke();
    ctx.strokeStyle = TEAL; ctx.lineWidth = lerp(16, 8, dammed); smooth(per); ctx.stroke();
    ctx.strokeStyle = FOAM; ctx.lineWidth = 4; ctx.setLineDash([14, 40]); ctx.lineDashOffset = lt * 70; smooth(per); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // lake + dam bar
    const kl = P.inn(lt, yEast + 0.05, 0.6);
    if (kl > 0) { ctx.fillStyle = TEAL; ctx.beginPath(); ctx.ellipse(610, 600, 78 * kl, 48 * kl, -0.6, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(234,242,228,0.5)'; ctx.beginPath(); ctx.ellipse(600, 590, 40 * kl, 10 * kl, -0.6, 0, TAU); ctx.fill(); }
    const kb = P.pop(lt, yEast - 0.05, 0.35);
    if (kb > 0) { ctx.save(); ctx.translate(560, 665); ctx.rotate(-0.85); ctx.scale(kb, kb); ctx.fillStyle = G.ink; ctx.fillRect(-46, -10, 100, 28); ctx.fillStyle = STONE; ctx.fillRect(-50, -14, 100, 26); ctx.fillStyle = STONEDK; ctx.fillRect(-50, 6, 100, 6); ctx.restore(); }
    // new line EAST: dashed tunnel through the ridge, then out over the plains
    const pe = eo(seg(lt, yEast + 0.15, yEast + 0.75));
    if (pe > 0) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const tun = [[660, 580], [705, 590], [745, 600]], out = [[745, 600], [800, 640], [860, 630], [920, 690], [990, 700], [1060, 760]];
      const pt = clamp(pe / 0.35), po = clamp((pe - 0.35) / 0.65);
      ctx.strokeStyle = TEAL; ctx.lineWidth = 9; ctx.setLineDash([16, 12]); partial(tun, pt); ctx.stroke(); ctx.setLineDash([]);
      if (po > 0) {
        ctx.strokeStyle = 'rgba(111,163,74,0.55)'; ctx.lineWidth = 46; partial(out, po); ctx.stroke();
        ctx.strokeStyle = DEEP; ctx.lineWidth = 22; partial(out, po); ctx.stroke();
        ctx.strokeStyle = TEAL; ctx.lineWidth = 15; partial(out, po); ctx.stroke();
      }
      ctx.restore();
    }
    P.tag('PERIYAR', 330, 640, lt, yPer, { bg: DEEP, size: 46 });
    if (lt > yPer + 0.25) { const kw = eo(seg(lt, yPer + 0.25, yPer + 0.75)); P.arrow(330, 1000, 90, 1000, kw, G.cream, 14); P.title('WEST', 200, 930, 46, G.cream, { a: kw }); }
    P.arrow(760, 860, 1000, 860, eo(seg(lt, yEast + 0.1, yEast + 0.7)), G.ink, 16);
    P.tag('EAST', 880, 960, lt, yEast + 0.05, { bg: TEAL, size: 64 });
    P.grain(); P.border();
  } });

  // ---- b4: ground level, the dry cracked plains of Theni; a farmer looks west to the far blue hills ----
  cue(b4 + 0.1, 'sizzle', { gain: 0.3 });
  add({ id: 'b4-dry-plains', at: b4, cam: [540, 1050], zoom: 0.04, note: 'ground level on the dry cracked ochre plain of Theni under a hot white-gold sun (east, right); far blue Ghats low on the west (left) horizon; heat shimmer, two dust devils drifting; a small faceless farmer with a hoe on his shoulder stands looking west to the hills; DRY PLAINS tag', draw: (lt, d) => {
    const hz = 1000;
    P.bg(lt, { bands: HOT, sun: [790, 470, 150], sunCol: '#FFF6DC', horizon: hz });
    // far blue Ghats on the west (left) horizon, falling away east
    ctx.beginPath(); ctx.moveTo(-300, hz + 10);
    for (let x = -300; x <= W + 300; x += 40) { const fall = clamp((x - 100) / 700); ctx.lineTo(x, hz - lerp(230, 10, fall) * (0.7 + 0.3 * Math.sin(x * 0.02 + 2))); }
    ctx.lineTo(W + 300, hz + 10); ctx.closePath(); ctx.fillStyle = '#9DB7C2'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-300, hz + 10);
    for (let x = -300; x <= W + 300; x += 40) { const fall = clamp((x + 100) / 600); ctx.lineTo(x, hz - lerp(150, 0, fall) * (0.7 + 0.3 * Math.sin(x * 0.03))); }
    ctx.lineTo(W + 300, hz + 10); ctx.closePath(); ctx.fillStyle = '#7FA0AF'; ctx.fill();
    ctx.fillStyle = DRY; ctx.fillRect(-300, hz, W + 600, H);
    ctx.fillStyle = '#E4B86C'; ctx.fillRect(-300, hz, W + 600, 30);
    // perspective cracks
    ctx.strokeStyle = DRYDK; ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const depth = rnd(i + 5), y = hz + 40 + depth * depth * 820, x = rnd(i) * 1300 - 110 - lt * 6 * (0.3 + depth), s = 0.3 + depth * 1.4;
      ctx.lineWidth = 2 + depth * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50 * s, y + 6 * s); ctx.lineTo(x + 80 * s, y - 4 * s); ctx.moveTo(x + 50 * s, y + 6 * s); ctx.lineTo(x + 60 * s, y + 22 * s); ctx.stroke();
    }
    // heat shimmer
    ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 4;
    for (let r = 0; r < 4; r++) { const y = hz + 8 + r * 16; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.05 + lt * 4 + r) * 4); ctx.stroke(); }
    ctx.restore();
    // dust devils
    for (const [x0, y0, s, sp] of [[230, 1240, 1.0, 22], [880, 1080, 0.6, -16]]) {
      const x = x0 + lt * sp; ctx.save(); ctx.translate(x, y0); ctx.scale(s, s);
      for (let k = 0; k < 7; k++) { const yy = -k * 50, rr = 18 + k * 14, wob = Math.sin(lt * 5 + k) * 10; ctx.globalAlpha = 0.18; ctx.fillStyle = '#F3D9A8'; ctx.beginPath(); ctx.ellipse(wob, yy, rr, rr * 0.35, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    // farmer facing west (left), hoe on shoulder
    const fx = 700 - lt * 8, fy = 1400;
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#5A3E22'; ctx.beginPath(); ctx.ellipse(fx - 40, fy, 120, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#5E4128'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx + 90, fy - 250 * 0.95 + 120); ctx.lineTo(fx - 60, fy - 350 * 0.95 + 30); ctx.stroke();
    ctx.fillStyle = '#4A4A46'; ctx.beginPath(); ctx.moveTo(fx + 80, fy - 120); ctx.lineTo(fx + 120, fy - 110); ctx.lineTo(fx + 96, fy - 60); ctx.closePath(); ctx.fill(); ctx.restore();
    P.person(fx, fy, 0.95, { col: '#7A5236', pose: 'stand', flip: true });
    ctx.save(); ctx.translate(fx, fy); ctx.scale(-0.95, 0.95); ctx.fillStyle = '#4A3022'; ctx.beginPath(); ctx.arc(0, -318, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = '#EDE4CC'; ctx.beginPath(); ctx.ellipse(0, -342, 42, 18, 0, 0, TAU); ctx.fill(); ctx.fillRect(-46, -160, 92, 40); ctx.restore();
    P.tag('DRY PLAINS', 540, 300, lt, 0.2, { bg: '#B4532F', size: 66 });
    P.grain(); P.border();
  } });

  // ---- b5: THE FLOOD SURGE, again and again ----
  const yFl = Wd('floods', 5) - t5, yWa = Wd('walls', 5) - t5;
  cue(t5 + 0.05, 'chisel', { gain: 0.45 });
  cue(t5 + yFl, 'slam', { gain: 0.9 });
  cue(t5 + yWa, 'rumble', { gain: 0.8, dur: 1.4 });
  const WX = 330, WW = 320, GY = 1250, CH = 64, WL = 1185; // wall left x, width, base y, course height, river level behind
  const bankY = (x) => (x < 700 ? GY : GY - (x - 700) * 0.78);
  add({ id: 'b5-surge-again', at: t5, cam: [540, 1050], zoom: 0.03, note: 'side view in heavy rain, Ghats peaks behind: the river on the left behind a grey rubble-stone wall with scaffold poles; rust/ochre faceless workers with round baskets of stones on their heads build it up course by course; they run up the right bank, then a brown-teal surge rises from the left and slams the wall down (cream spray burst, shake, stones and poles fly) AGAIN; time-lapse rebuild with sun/rain flicker, they come back and run again, a second surge knocks it down at WALLS (AND AGAIN, SWEPT AWAY); no person is ever touched by water', draw: (lt, d) => {
    // wall height (courses)
    let h;
    if (lt < yFl) h = lerp(2.3, 6.4, eio(seg(lt, 0, yFl - 0.1)));
    else if (lt < yWa) h = lt < yFl + 0.42 ? 1.3 : lerp(1.3, 6.2, eio(seg(lt, yFl + 0.42, yWa - 0.2)));
    else h = 0.7;
    // sky: rain, flickering to sun during the time-lapse rebuild
    const flick = lt > yFl + 0.4 && lt < yWa - 0.2 ? 0.5 + 0.5 * Math.sin((lt - yFl - 0.4) * 14 - Math.PI / 2) : 0;
    P.bg(lt, { bands: RAIN.map((c, i) => P.mix(c, WARM[i], flick)), sun: flick > 0.3 ? [820, 380, 110] : null, sunCol: '#FFF0C8', horizon: 1100 });
    const [sx, sy] = [P.shk(lt, yFl, 22, 0.5), P.shk(lt, yWa, 22, 0.5)].reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
    ctx.save(); ctx.translate(sx, sy);
    peaks(900, P.mix(MIST, RAIN[1], 0.2), 41, 360, 170);
    mistBand(820, lt, 0.4);
    peaks(1060, '#3F6F5C', 47, 280, 140);
    // ground + right bank
    poly([[WX + WW - 20, GY + 2], [700, GY + 2], [1380, GY - 680 * 0.78], [1380, GY + 2]], '#4F6B3E');
    poly([[700, GY], [1380, GY - 530], [1380, GY - 500], [720, GY + 20]], '#3E5A31');
    ctx.fillStyle = '#5B4A36'; ctx.fillRect(-300, GY, W + 600, H);
    ctx.fillStyle = '#4A3B2B'; for (let i = 0; i < 9; i++) ctx.fillRect(rnd(i + 70) * W, GY + 60 + rnd(i + 80) * 200, 80 + rnd(i) * 60, 8);
    // river behind (left of) the wall
    ctx.fillStyle = DEEP; ctx.fillRect(-300, WL, WX + 300, GY - WL);
    ctx.fillStyle = TEAL; ctx.beginPath(); ctx.moveTo(-300, WL + 60); for (let x = -300; x <= WX; x += 20) ctx.lineTo(x, WL + Math.sin(x * 0.03 + lt * 4) * 6); ctx.lineTo(WX, WL + 60); ctx.closePath(); ctx.fill();
    // the wall
    wall(WX, GY, WW, h, CH, lt < yFl ? 3 : lt < yWa ? 11 : 19);
    // scaffold poles (topple on each hit)
    const top = GY - h * CH;
    for (const [hit, on] of [[yFl, lt >= yFl && lt < yWa], [yWa, lt >= yWa]]) {
      if (!on) continue;
      const k = eo(seg(lt, hit, hit + 0.7));
      ctx.save(); ctx.strokeStyle = POLE; ctx.lineWidth = 14; ctx.lineCap = 'round';
      for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(690 + j * 50 + k * (120 + j * 60), GY - 40 - k * 20); ctx.rotate(k * (1.2 + j * 0.3)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -380); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    }
    if (lt < yFl || (lt >= yFl + 0.42 && lt < yWa)) {
      const ph = Math.max(150, GY - top + 90);
      ctx.save(); ctx.strokeStyle = POLE; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (const x of [690, 750]) { ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x, GY - ph); ctx.stroke(); }
      for (let y = GY - 110; y > GY - ph + 20; y -= 120) { ctx.beginPath(); ctx.moveTo(670, y); ctx.lineTo(770, y); ctx.stroke(); }
      ctx.restore();
    }
    // workers: at the wall carrying stones, run up the bank before each surge, return during the rebuild
    for (let i = 0; i < 5; i++) {
      const home = 760 + i * 62 + Math.sin(lt * 3 + i) * 12, safe = 960 + i * 60;
      const away = Math.max(seg(lt, yFl - 0.5 + i * 0.03, yFl - 0.15) * (1 - seg(lt, yFl + 0.7, yFl + 0.95)), seg(lt, yWa - 0.5 + i * 0.03, yWa - 0.15));
      const x = lerp(home, safe, eio(away)), y = bankY(x);
      const running = away > 0.02 && away < 0.98;
      worker(x, y, 0.55, { col: i % 2 ? OCHRE : RUST, t: lt * 1.4 + i, pose: running ? 'march' : (i === 2 ? 'stand' : 'raise'), basket: i !== 2 || running, load: !running && away < 0.5, flip: false });
      if (i === 2 && !running && away < 0.5) { // swinging tool beside the wall
        const sw = Math.sin(lt * 9) * 0.5; ctx.save(); ctx.translate(x - 20, y - 130); ctx.rotate(-0.8 + sw); ctx.strokeStyle = POLE; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -60); ctx.stroke(); ctx.fillStyle = '#4A4A46'; ctx.fillRect(-84, -74, 26, 14); ctx.restore();
      }
    }
    // the surges
    for (const hit of [yFl, yWa]) {
      const k0 = seg(lt, hit - 0.5, hit), k1 = seg(lt, hit, hit + (hit === yWa ? 1.6 : 0.85));
      if (k0 <= 0 || k1 >= 1) continue;
      if (k1 <= 0) { // rising wave rushing from the left
        const e = eio(k0), fx = lerp(-200, WX + 10, e), hh = lerp(90, 560, e), y0 = WL;
        ctx.beginPath(); ctx.moveTo(-300, GY + 40); ctx.lineTo(-300, y0 - hh * 0.45);
        ctx.quadraticCurveTo(fx - 220, y0 - hh * 0.6, fx - 70, y0 - hh); ctx.quadraticCurveTo(fx + 60, y0 - hh * 1.02, fx + 40, y0 - hh * 0.7);
        ctx.quadraticCurveTo(fx, y0 - hh * 0.5, fx + 10, GY + 40); ctx.closePath(); ctx.fillStyle = MUD; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-300, GY + 40); ctx.lineTo(-300, y0 - hh * 0.2); ctx.quadraticCurveTo(fx - 200, y0 - hh * 0.35, fx - 60, y0 - hh * 0.4); ctx.lineTo(fx - 20, GY + 40); ctx.closePath(); ctx.fillStyle = TEAL; ctx.globalAlpha = 0.45; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = FOAM; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - 200, y0 - hh * 0.78); ctx.quadraticCurveTo(fx - 70, y0 - hh * 1.04, fx + 40, y0 - hh * 0.72); ctx.stroke();
      } else { // spill over the broken wall, draining away; stays left of the bank (workers are up the slope)
        const e = eo(k1), lvl = lerp(GY - 430, WL - 10, e), reach = lerp(WX + WW + 20, 690, e), a = 1 - seg(k1, 0.55, 1);
        ctx.save(); ctx.globalAlpha = a;
        ctx.beginPath(); ctx.moveTo(-300, GY + 60); ctx.lineTo(-300, lvl);
        ctx.quadraticCurveTo(WX + 80, lvl - 30, WX + WW, lerp(lvl + 120, GY - 30, e)); ctx.quadraticCurveTo(reach - 40, GY - 50, reach, GY + 10); ctx.lineTo(reach, GY + 60); ctx.closePath(); ctx.fillStyle = MUD; ctx.fill();
        ctx.strokeStyle = FOAM; ctx.lineWidth = 10; ctx.setLineDash([40, 30]); ctx.lineDashOffset = -lt * 300; ctx.beginPath(); ctx.moveTo(-300, lvl + 10); ctx.quadraticCurveTo(WX + 80, lvl - 20, WX + WW, lerp(lvl + 130, GY - 20, e)); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        // flying stones
        for (let j = 0; j < 14; j++) {
          const tt = (lt - hit) * 1.0, vx = -260 + rnd(j + hit * 10) * 380, vy = -500 - rnd(j + 4) * 500, x = WX + 40 + rnd(j + 2) * (WW - 60) + vx * tt, y = GY - 5 * CH + rnd(j + 6) * 120 + vy * tt + 1600 * tt * tt;
          if (y > GY + 20 || tt > 0.9) continue;
          ctx.save(); ctx.translate(x, y); ctx.rotate(tt * (6 + j)); ctx.fillStyle = j % 2 ? STONE : '#A7A196'; ctx.beginPath(); ctx.roundRect(-24, -16, 48, 32, 8); ctx.fill(); ctx.restore();
        }
      }
    }
    P.burst(WX + WW * 0.4, GY - 330, lt, yFl, { col: FOAM, r: 360, n: 16 });
    P.burst(WX + WW * 0.4, GY - 330, lt, yWa, { col: FOAM, r: 360, n: 16 });
    ctx.restore();
    P.flash(0.5 * (1 - seg(lt, yFl, yFl + 0.15)) * (lt >= yFl ? 1 : 0), FOAM);
    P.flash(0.5 * (1 - seg(lt, yWa, yWa + 0.15)) * (lt >= yWa ? 1 : 0), FOAM);
    rain(lt, 150, 0.4 * (1 - flick * 0.8), 70, 1600);
    if (lt < yWa) P.tag('AGAIN', 330, 360, lt, yFl + 0.05, { bg: '#B4532F', size: 84 });
    else {
      P.tag('AND AGAIN', 540, 330, lt, yWa + 0.05, { bg: '#B4532F', size: 84 });
      P.tag('SWEPT AWAY', 600, 520, lt, yWa + 0.75, { bg: MUD, size: 58, rot: 0.03 });
    }
    P.grain(); P.border();
  } });
}

function mixA(a, b, k) { return P.mix(a, b, k); }
