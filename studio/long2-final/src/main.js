// Boot, transitions, shared overlay (chapter title, THE BLINK), captions. draw(t) is a pure function of film time.
import { W, H, setCtx, ctx, clamp, seg, eio, eo } from './core/lib.js';
import { T, L, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';
import { K, loadLand, finish, setNow, scr, label, glow } from './soot.js';
const cv = document.getElementById('cv'); setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const snap = new OffscreenCanvas(W, H), sx = snap.getContext('2d');
const reset = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; ctx.globalCompositeOperation = 'source-over'; ctx.setLineDash([]); };
export const B0 = 17.556, BP = 26;                      // THE BLINK: 0.5 s, every 26 s, through every shot
export const blink = (t) => { const k = Math.floor((t - B0) / BP), d = t - B0 - k * BP; return k >= 0 && d < .5 ? Math.sin(Math.PI * d / .5) : 0; };
function one(i, t) {
  const S = OP._shots, sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  reset(); ctx.fillStyle = K.deep; ctx.fillRect(0, 0, W, H);
  const z = 1 + (sh.zoom ?? 0.05) * clamp(lt / d), [cx, cy] = sh.cam || [960, 500];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); sh.draw(lt, d, t); ctx.restore(); reset();
}
function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4); setNow(t);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const wipe = S[i].wipe, X = wipe ? .7 : S[i].fade ?? .3, k = (t - S[i].at) / X;
  if (i > 0 && k < 1) {
    one(i - 1, t); sx.globalAlpha = 1; sx.drawImage(cv, 0, 0); one(i, t);
    if (wipe) { const x = (W + 80) * eio(k) - 40; if (x < W) ctx.drawImage(snap, Math.max(0, x), 0, W - Math.max(0, x), H, Math.max(0, x), 0, W - Math.max(0, x), H); scr([[x, -20], [x + 6, 300], [x - 5, 700], [x, 1100]], { w: 9 }); }   // the needle drags the next picture in
    else { ctx.globalAlpha = 1 - k * k * (3 - 2 * k); ctx.drawImage(snap, 0, 0); } reset();
  } else one(i, t);
  finish(); reset();
  for (const c of OP.script.chapters.slice(1)) { const a = L(c.line) + .5, p = Math.min(seg(t, a, a + .5), 1 - seg(t, a + 3.4, a + 3.9)); if (p > 0) { label(c.title, 1850, 74, { sz: 44, al: 'right', a: p }); scr([[1850, 118], [1850 - 360, 119]], { w: 3, p: seg(t, a, a + .9), a: p }); } } reset();
  const b = blink(t); if (b > 0) { glow(74, 74, 92, K.pulse, .8 * b); ctx.globalAlpha = b; ctx.fillStyle = '#FFE3AE'; ctx.beginPath(); ctx.arc(74, 74, 11, 0, 7); ctx.fill(); reset(); }
  drawCaption(t); reset();
}
(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('700 100px Caladea');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming(); await loadLand(); buildCaptions(script); OP.script = script;
    const { shots, cues } = buildShots(); shots.sort((a, b) => a.at - b.at); OP._shots = shots;
    OP.duration = () => T.dur; OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search); if (q.has('t')) draw(+q.get('t'));
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
