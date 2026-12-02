// BOT-MODE SHOTS (used only when Claude did not draw the episode's visuals in time).
// No AI-written code runs here: the AI only picks scenes + words in data/auto_plan.json (validated by bot/auto_visuals.py),
// and these tested recipes draw them in the series look (Gouache Travel Poster, src/poster.js) with the map module.
import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawContinuity } from './tn_map.js';
import { ctx, W, clamp, lerp, eo, rnd } from './core/lib.js';
import { L, Le, T } from './core/timing.js';
import { PLAN } from './auto_plan.js';
const { G } = P;

const PAL = {
  sunset: { bands: P.SUNSET, sun: [760, 560, 190], ground: G.hill2, fig: G.ink },
  day: { bands: P.DAY, sun: [800, 420, 150], ground: G.hill1, fig: G.ink },
  blood: { bands: ['#4A1020', '#7E1E26', '#B8362A', '#E0602F'], sun: [540, 700, 230], ground: '#2E2524', fig: '#1C1A22' },
  dusk: { bands: ['#2E1430', '#5E1E36', '#A33530', '#E07436'], sun: [300, 640, 160], ground: '#2A1726', fig: '#141018' },
  dawn: { bands: ['#F7DDA8', '#F3BC82', '#EC9563'], sun: [540, 820, 210], ground: G.laterite, fig: G.ink },
  night: { night: true, ground: '#0E1628', fig: '#05070D' },
};
const sky = (lt, pal) => (pal.night ? P.night(lt) : P.bg(lt, { bands: pal.bands, sun: pal.sun }));
const words = (w) => (w || []).map((s) => String(s).toUpperCase().slice(0, 24));
// biggest size (<= max) at which the text fits in maxW pixels
const fit = (text, max, maxW = 900) => { ctx.save(); ctx.font = `900 ${max}px Inter`; ctx.letterSpacing = '4px'; const w = ctx.measureText(text).width; ctx.restore(); return w > maxW ? Math.floor(max * maxW / w) : max; };
const finish = (lt, d) => { P.vignette(0.35); P.grain(); P.border(); if (lt > d - 0.3) P.brushWipe((lt - (d - 0.3)) / 0.3, G.crimson); };
const sideCol = (c) => G[c] || c || G.ink;

// ---------- recipes: draw(lt, d, s) where s = one plan entry ----------
const R = {
  hook(lt, d, s) {
    const pal = PAL[s.palette] || PAL.blood, [dx, dy] = P.shk(lt, 0.0, 26, 0.6);
    ctx.save(); ctx.translate(dx, dy); sky(lt, pal); P.hills(1250, pal.ground, s.seed, 90);
    prop(s.prop, lt, s, 1250);
    const w = words(s.words); const k = P.pop(lt, 0.05, 0.3);
    if (w[0]) P.title(w[0], 540, 470, fit(w[0], 150), G.cream, { sc: k, rot: -0.04 });
    if (w[1]) P.tag(w[1], 540, 640, lt, 0.35, { bg: G.crimson, size: 54 });
    ctx.restore();
    P.burst(540, 470, lt, 0.0, { col: G.orange, r: 420 }); P.flash(1 - clamp(lt / 0.18), G.cream); finish(lt, d);
  },
  figure(lt, d, s) {
    const pal = PAL[s.palette] || PAL.sunset; sky(lt, pal); P.hills(1180, pal.ground, s.seed, 70);
    const n = clamp(s.count || 1, 1, 5), x0 = 540 - (n - 1) * 110;
    for (let i = 0; i < n; i++) P.person(x0 + i * 220 + P.shk(lt, 0, 0)[0], 1300 + (i % 2) * 30, i === 0 ? 1.25 : 1.0,
      { col: i === 0 ? sideCol(s.col) : pal.fig, hat: i === 0 ? s.hat : 'none', pose: s.pose || 'stand', t: lt, sash: s.sash ? G.gold : null });
    tags(lt, s);
    finish(lt, d);
  },
  march(lt, d, s) {
    const pal = PAL[s.palette] || PAL.day; sky(lt, pal); P.hills(1150, pal.ground, s.seed, 60);
    const off = lerp(-260, 120, eo(clamp(lt / d)));
    P.row(-120 + off, 1320, 7, 170, 0.9, { col: sideCol(s.col), hat: s.hat || 'none', pose: 'march', spear: !!s.spear, gun: !!s.gun }, lt);
    P.arrow(140, 900, 940, 820, clamp(lt / (d * 0.7)), G.crimson, 16);
    tags(lt, s); finish(lt, d);
  },
  sea(lt, d, s) {
    const pal = PAL[s.palette] || PAL.sunset; sky(lt, pal); P.sea(1050, lt);
    const n = clamp(s.count || 2, 1, 4);
    for (let i = 0; i < n; i++) P.ship(lerp(-200, 1300, ((lt * 0.04 + i / n + rnd(s.seed + i) * 0.2) % 1)), 1080 + i * 40, 0.7 + 0.15 * (i % 2), lt, { flag: sideCol(s.col) });
    P.palm(120, 1500, 1.1, lt); tags(lt, s); finish(lt, d);
  },
  fort(lt, d, s) {
    const pal = PAL[s.palette] || PAL.dusk; sky(lt, pal); P.hills(1240, pal.ground, s.seed, 50);
    P.fort(540, 1240, 1.15, G.laterite);
    const fire = ((lt * 0.9) % 1.6) / 1.6; P.cannon(150, 1420, 0.9, -0.25, fire);
    P.burst(560 + Math.sin(Math.floor(lt * 0.9)) * 200, 900, lt % 1.6, 0.2, { col: G.orange, r: 160 });
    tags(lt, s); finish(lt, d);
  },
  year(lt, d, s) {
    const pal = PAL[s.palette] || PAL.dawn; sky(lt, pal); P.hills(1300, pal.ground, s.seed, 60);
    const w = words(s.words), k = P.pop(lt, 0.1, 0.4);
    P.title(w[0] || '', 540, 720, fit(w[0] || '', 260), G.cream, { sc: k });
    if (w[1]) P.tag(w[1], 540, 960, lt, 0.5, { bg: G.ink, size: 50 });
    P.burst(540, 720, lt, 0.1, { col: G.gold, r: 360 }); finish(lt, d);
  },
  crowd(lt, d, s) {
    const pal = PAL[s.palette] || PAL.dusk; sky(lt, pal);
    for (let r = 0; r < 3; r++) P.row(-40 + r * 60, 1150 + r * 150, 8, 150, 0.55 + r * 0.18, { col: r === 2 ? pal.fig : sideCol(s.col), pose: s.pose === 'kneel' ? 'kneel' : 'stand' }, lt + r);
    tags(lt, s); finish(lt, d);
  },
  question(lt, d, s) {
    const pal = PAL[s.palette] || PAL.night; sky(lt, pal); P.hills(1300, pal.ground, s.seed, 40);
    const k = P.pop(lt, 0.05, 0.4), w = words(s.words);
    P.title('?', 540, 760, 520, G.crimson, { sc: k, rot: Math.sin(lt * 1.5) * 0.05 });
    if (w[0]) P.tag(w[0], 300, 1150, lt, 0.4, { bg: G.navy, size: 46, rot: -0.08 });
    if (w[1]) P.tag(w[1], 780, 1240, lt, 0.8, { bg: G.crimson, size: 46, rot: 0.06 });
    finish(lt, d);
  },
  place(lt, d, s) {
    const pal = PAL[s.palette] || PAL.day; sky(lt, pal); P.hills(1100, G.hill1, s.seed, 80); P.hills(1250, pal.ground, s.seed + 3, 60);
    prop(s.prop, lt, s, 1260); tags(lt, s); finish(lt, d);
  },
  end(lt, d, s) {
    P.night(lt); P.hills(1320, '#0E1628', s.seed, 40);
    const w = words(s.words); P.title(w[0] || 'TELL ME BELOW', 540, 640, fit(w[0] || 'TELL ME BELOW', 92), G.cream, { sc: P.pop(lt, 0.1) });
    if (w[1]) P.tag(w[1], 540, 860, lt, 0.5, { bg: G.crimson, size: 50 });
    P.vignette(0.35); P.grain(); P.border();
  },
};
function tags(lt, s) {
  const w = words(s.words);
  if (w[0]) P.tag(w[0], 540, 420, lt, 0.15, { bg: G.crimson, size: Math.min(58, fit(w[0], 58, 820)) });
  if (w[1]) P.tag(w[1], 600, 560, lt, 0.55, { bg: G.ink, size: Math.min(46, fit(w[1], 46, 760)), rot: 0.05 });
}
function prop(name, lt, s, gy) {
  if (name === 'fort') P.fort(540, gy, 1.0);
  else if (name === 'ship') { P.sea(gy - 60, lt); P.ship(540, gy - 40, 0.9, lt, { flag: sideCol(s.col) }); }
  else if (name === 'cannon') P.cannon(380, gy, 1.2, -0.2, (lt % 1.2) / 1.2);
  else if (name === 'palm') { P.palm(300, gy, 1.2, lt); P.palm(820, gy + 30, 1.0, lt); }
  else if (name === 'crowd') P.row(80, gy + 60, 6, 180, 0.8, { col: G.ink, pose: 'stand' }, lt);
  else P.person(540, gy + 40, 1.4, { col: sideCol(s.col), hat: s.hat || 'none', pose: s.pose || 'stand', t: lt });
}

// ---------- timeline from the plan ----------
export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const ep = PLAN.ep; TNS.EP = ep;
  const nL = T.lines.length, contLine = nL - 2;
  PLAN.lines.forEach((ln, i) => {
    const a = L(i), b = i + 1 < nL ? L(i + 1) : T.dur;
    if (i === 1) { // right after the hook: mini map card, then the zoom into the district
      const mid = a + Math.min(1.6, (b - a) * 0.55);
      add({ id: 'mini', at: a, zoom: 0.02, note: 'mini map', draw: (lt, d) => drawMini(ctx, TNS.TN, { ep, lt, d, y: 700, h: 640 }) });
      add({ id: 'zoom', at: mid, zoom: 0.02, note: 'zoom to district', draw: (lt, d) => drawZoom(ctx, TNS.TN, { ep, lt, d }) });
      cue(a, 'whoosh'); cue(mid, 'slide'); return;
    }
    if (i === contLine) {
      add({ id: 'map38', at: a, nocap: true, zoom: 0.02, note: 'continuity map', draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep, lt, d }) });
      cue(a, 'whoosh'); return;
    }
    const shots = ln.shots.slice(0, (b - a) > 4.2 ? 2 : 1);
    shots.forEach((s, k) => {
      const at = a + (k ? (b - a) * 0.5 : 0), sc = { seed: 7 + i * 13 + k, ...s };
      add({ id: `l${i}${'ab'[k]}`, at, zoom: 0.05, note: `${sc.scene}: ${words(sc.words).join(' / ')}`, draw: (lt, d) => (R[sc.scene] || R.place)(lt, d, sc) });
      cue(at, i === 0 && k === 0 ? 'slam' : k ? 'slide' : 'whoosh', i === 0 ? { gain: 1.2 } : {});
      if (sc.scene === 'fort') cue(at + 0.25, 'thud');
    });
  });
  S.sort((x, y) => x.at - y.at);
  return { shots: S, cues: CUES };
}
