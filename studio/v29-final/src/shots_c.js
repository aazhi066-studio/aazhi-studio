// v29 worker C: script lines 8-10 (Wilks: only a brick / Chanda Sahib beheaded 1752 / broken oath or enemies' tale + "watch the bundle").
// Rosewood Marquetry & Brass Inlay.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { T, L, Wd, lineWords } from './core/timing.js';
import { rgba } from './art.js';
import * as M from './inlay.js';
const P = M.PAL;

// ---------- local helpers ----------
const tagIn = (text, x, y, lt, t0, size = 46, o = {}) => { if (lt < t0) return; M.tag(text, x, y, size, { ...o, s: M.pop(lt, t0, 0.3) }); };
function clipRect(x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); }
// a recessed inlay frame: dark lacquer field + brass string border drawing in
function frame(x, y, w, h, p, fill = 'rgba(11,6,5,0.45)') {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(p * 2); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.restore();
  M.brass(M.rectPts(x, y, w, h), p, { w: 5 });
}
// floating sawdust motes (keeps calm shots alive)
function motes(lt, n, seed = 1, col = P.brassHi) {
  for (let i = 0; i < n; i++) { const u = (rnd(i * 7 + seed) + lt * (0.05 + rnd(i * 3 + seed) * 0.08)) % 1;
    const x = 90 + rnd(i * 5 + seed) * 900 + Math.sin(lt * 1.3 + i) * 14, y = 1420 - u * 1280, a = Math.sin(u * Math.PI) * 0.5;
    M.glow(x, y, 14, col, a); }
}
// a whisper: three growing brass arcs from (x,y) pointing in dir
function whisper(x, y, dir, lt, seed = 0) {
  for (let k = 0; k < 3; k++) { const u = ((lt * 0.9 + k / 3 + seed) % 1), r = 20 + u * 70, a0 = dir > 0 ? -0.7 : Math.PI - 0.7;
    ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; ctx.strokeStyle = P.brassHi; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, r, a0, a0 + 1.4); ctx.stroke(); ctx.restore(); }
}

// ---------- timing anchors ----------
export function buildC(add, cue) {
  const l8 = L(8), l9 = L(9), l10 = L(10), end = T.dur;
  const tWilks = Wd('wilks', 8), tBundle8 = Wd('bundle', 8), tBrick = Wd('brick', 8);
  const tBeh = Wd('beheaded', 9), tTale = Wd('tale', 10), tEnem = Wd('enemies', 10), tTell = Wd('tell', 10);
  const w10 = lineWords(10).filter((w) => w.w.toLowerCase().startsWith('watch'));
  const tWatch = Wd('watch', 10), tWatch2 = w10.length > 1 ? w10[1].s : tWatch + 0.9, tBundle10 = Wd('bundle', 10);

  // c1 — the oath: the closed bundle slides in big, cord glints
  const a1 = l8 - 0.05;
  add({ id: 'c1_oath', at: a1, cam: [540, 820], zoom: 0.1, note: 'closed indigo bundle slides in big on rosewood, cord glints, tag OATH?',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'dark' }); motes(lt, 14, 3);
      frame(110, 380, 860, 880, seg(lt, 0, 0.6));
      const bob = Math.sin(lt * 2.2) * 8;
      const k = seg(lt, 0, 0.4); ctx.save(); ctx.globalAlpha *= clamp(k * 3); ctx.translate(0, (1 - eob(k)) * -700);
      M.bundle(540, 820 + bob, 2.4, { glow: 0.6 + 0.4 * Math.sin(lt * 3) }); ctx.restore();
      // a travelling glint along the cord
      const g = seg(lt, 0.9, 1.8); if (g > 0 && g < 1) M.glow(lerp(540 - 360, 540 + 360, g), 820 + bob, 70, P.brassHi, 0.9 * Math.sin(g * Math.PI));
      tagIn('OATH?', 540, 250, lt, 0.5, 58);
      M.vignette(0.5);
    } });
  cue(a1, 'whoosh', { gain: 0.45 }); cue(a1 + 0.35, 'tock', { gain: 0.55 }); cue(a1 + 0.5, 'pop', { gain: 0.35 }); cue(a1 + 0.95, 'sparkle', { gain: 0.25 });

  // c2 — Wilks wrote: an abstract record slab, brass lines hammered in
  const a2 = tWilks - 0.1;
  add({ id: 'c2_wilks', at: a2, cam: [540, 820], zoom: 0.08, note: 'satinwood record slab slides in, abstract brass lines draw in, tag WILKS WROTE, bundle small in corner',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'rose' });
      const k = eob(seg(lt, 0, 0.4)); ctx.save(); ctx.translate((1 - k) * 700, 0); ctx.rotate(-0.03 + Math.sin(lt * 1.5) * 0.01);
      M.record(540, 760, 660, 760, seg(lt, 0.25, 1.1));
      // a brass pin row along the top edge
      M.pins([[250, 420], [830, 420]], 6, seg(lt, 0.3, 0.9));
      ctx.restore();
      // a quill-like brass stroke sweeping (the historian's hand), abstract
      const q = seg(lt, 0.35, 1.1); if (q > 0 && q < 1) M.glow(lerp(300, 780, q), lerp(560, 1000, q), 60, P.brassHi, 0.8);
      M.bundle(860, 1290, 0.55, { p: seg(lt, 0.4, 0.8), glow: 0.5 });
      tagIn('WILKS WROTE', 540, 230, lt, 0.15, 54);
      M.vignette(0.45);
    } });
  cue(a2, 'slide', { gain: 0.5 }); cue(a2 + 0.15, 'pop', { gain: 0.4 }); cue(a2 + 0.3, 'zip', { gain: 0.3, dur: 0.8 }); cue(a2 + 0.45, 'chisel', { gain: 0.25 });

  // c3 — "the bundle held only a…": tight on the bundle, it trembles, cord strains
  const a3 = tBundle8 - 0.05;
  add({ id: 'c3_strain', at: a3, cam: [540, 820], zoom: 0.18, note: 'tight on the bundle; it trembles, cord strains, heartbeat build before the reveal',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'dark' });
      const u = lt / d, sh = [Math.sin(lt * 70) * 10 * u * u, Math.cos(lt * 53) * 8 * u * u];
      ctx.save(); M.shake(sh);
      M.glow(540, 820, 600, P.brassHi, 0.12 + 0.2 * u);
      M.bundle(540, 820, 2.3, { glow: 0.6 + u });
      // strain cracks spreading from the knot
      ctx.save(); ctx.translate(540, 820); M.crack(-60, -40, 120, 160, seg(lt, d * 0.4, d), 11, P.lacquer, 4); ctx.restore();
      ctx.restore();
      M.vignette(0.55 + 0.25 * u);
    } });
  cue(a3, 'heartbeat', { gain: 0.5 }); cue(a3 + 0.55, 'heartbeat', { gain: 0.6 }); cue(tBrick - 0.35, 'inhale', { gain: 0.35 });

  // c4 — ONLY A BRICK? cord snaps, bundle falls open, the brick (the payoff hit)
  const a4 = tBrick;
  add({ id: 'c4_brick', at: a4, cam: [540, 780], zoom: 0.1, note: 'HIT: cord snaps, bundle falls open revealing plain brick; flash, shake, chips, title ONLY A BRICK?',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'rose' });
      ctx.save(); M.shake(M.shk(lt, 0.06, 26, 0.6));
      // impact ring on the panel
      const r = seg(lt, 0.05, 0.6); if (r > 0 && r < 1) { ctx.save(); ctx.globalAlpha = 1 - r; ctx.strokeStyle = P.brassHi; ctx.lineWidth = 10 * (1 - r) + 2; ctx.beginPath(); ctx.ellipse(540, 800, 200 + r * 500, 120 + r * 300, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
      M.crack(160, 1000, 760, 180, seg(lt, 0.05, 0.5), 21, P.lacquer, 5);
      const open = eo(seg(lt, 0.08, 0.5));
      const drop = (1 - eob(seg(lt, 0, 0.18))) * -60;
      // the cloth lies spread open around the brick
      if (open > 0) { ctx.save(); ctx.translate(540, 760 + drop); ctx.scale(2.4, 2.4);
        const fl = [[[-150, -80], [150, -80], [0, -80 - 100 * open]], [[150, -80], [150, 80], [150 + 60 * open, 0]], [[150, 80], [-150, 80], [0, 80 + 100 * open]], [[-150, 80], [-150, -80], [-150 - 60 * open, 0]]];
        fl.forEach((f, i) => M.veneer(f, i % 2 ? P.indigo : P.indigoHi, { grainAng: 0.4 * (i - 1.5) }));
        M.veneer(M.rectPts(-150, -80, 300, 160), P.indigo); ctx.restore(); }
      M.bundle(540, 760 + drop, 2.4, { snap: seg(lt, 0, 0.12), open, glow: 0.4 + 0.8 * (1 - seg(lt, 0, 0.8)) });
      // brick dust glow and chips
      M.chips(540, 760, lt - 0.06, 26, 4, P.brick); M.chips(540, 760, lt - 0.1, 18, 9, P.satin);
      ctx.restore();
      M.title('ONLY A BRICK?', 540, 1290, 104, { p: seg(lt, 0.3, 0.75), s: 1 + 0.03 * Math.sin(lt * 4) });
      tagIn('WILKS WROTE', 540, 220, lt, 0.5, 40);
      M.flash(1 - seg(lt, 0, 0.22)); M.flash(0.25 * (1 - seg(lt, 0.22, 0.5)), P.brassHi);
      M.vignette(0.4);
    } });
  cue(a4, 'slam', { gain: 0.7 }); cue(a4 + 0.04, 'thud', { gain: 0.65 }); cue(a4 + 0.1, 'rumble', { gain: 0.35, dur: 0.8 }); cue(a4 + 0.35, 'sparkle', { gain: 0.35 });

  // c5 — 1752: Chanda Sahib (padauk) slides in, sword raised
  const a5 = l9 + 0.3;
  add({ id: 'c5_1752', at: a5, cam: [540, 900], zoom: 0.08, note: 'tag 1752; padauk Chanda Sahib figure with turban and sword slides in piece by piece, open brick small on the floor',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'rose' }); motes(lt, 10, 7, P.padaukHi);
      frame(150, 330, 780, 1060, seg(lt, 0, 0.5));
      M.bundle(830, 1300, 0.5, { open: 1, glow: 0.3 });
      const sway = Math.sin(lt * 1.8) * 6;
      M.figure(520 + sway, 1350, 2.5, { col: P.padauk, turban: true, turbanCol: P.satin, sword: true, p: seg(lt, 0, 0.7), arm: 0.3 + 0.4 * eo(seg(lt, 0.6, 1.2)) });
      tagIn('1752', 540, 210, lt, 0.1, 62);
      tagIn('CHANDA SAHIB', 540, 1430, lt, 0.5, 40, { col: P.padaukHi });
      M.vignette(0.5);
    } });
  cue(a5, 'whoosh', { gain: 0.45 }); cue(a5 + 0.1, 'pop', { gain: 0.4 }); cue(a5 + 0.3, 'tock', { gain: 0.45 }); cue(a5 + 0.5, 'tock', { gain: 0.4 }); cue(a5 + 0.4, 'drum', { gain: 0.4 });

  // c6 — beheaded: turban piece drops off, the figure's veneer lifts and falls away (no head shown)
  const a6 = tBeh - 0.5;
  add({ id: 'c6_beheaded', at: a6, cam: [540, 880], zoom: 0.07, note: 'blood-tone panel; on beheaded the turban piece drops off, cracked padauk figure topples and sinks (no head shown), tag BEHEADED',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'blood' });
      const th = 0.5; // the word
      frame(150, 320, 780, 1080, seg(lt, 0, 0.4), 'rgba(11,6,5,0.6)');
      ctx.save(); M.shake(M.shk(lt, th, 16, 0.5));
      M.crack(150, 300, 780, 1100, seg(lt, th, th + 0.6), 33, P.lacquer, 6);
      const drop = seg(lt, th, th + 0.55), fall = seg(lt, th + 0.45, th + 1.4);
      // the whole cracked figure topples and sinks as one veneer unit (no separate head piece ever falls)
      ctx.save(); ctx.beginPath(); ctx.rect(150, 120, 780, 1280); ctx.clip(); ctx.translate(540, 1350); ctx.rotate(0.55 * eio(fall)); ctx.translate(-540, -1350 + 260 * fall * fall); ctx.globalAlpha *= 1 - 0.75 * fall;
      M.figure(540, 1350, 2.5, { col: P.padauk, turban: true, turbanCol: P.satin, sword: true, arm: 0.7 * (1 - drop), crack: seg(lt, th + 0.1, th + 0.5), dropHat: drop });
      ctx.restore();
      M.chips(540, 600, lt - th, 16, 13, P.padaukHi);
      ctx.restore();
      tagIn('BEHEADED', 540, 230, lt, th + 0.05, 62, { col: P.bloodHi });
      tagIn('1752', 860, 360, lt, 0, 36);
      M.flash(0.5 * (1 - seg(lt, th, th + 0.25)), P.bloodHi);
      M.vignette(0.6);
    } });
  cue(a6, 'heartbeat', { gain: 0.45 }); cue(tBeh, 'slam', { gain: 0.6 }); cue(tBeh + 0.5, 'thud', { gain: 0.5 }); cue(tBeh + 0.6, 'rumble', { gain: 0.3, dur: 1 });

  // split panel geometry
  const LX = 70, RX = 560, PY = 320, PW = 450, PH = 1040;
  const leftPanel = (lt, t0, brk) => {
    frame(LX, PY, PW, PH, seg(lt, t0, t0 + 0.5));
    clipRect(LX, PY, PW, PH, () => {
      M.bundle(LX + PW / 2, PY + 330, 1.15, { cord: 1, glow: 0.5 });
      // the oath line: one brass inlay line that breaks in two
      const y = PY + 680, gap = eo(brk) * 70, drop = eo(brk) * 30;
      M.brass([[LX + 40, y], [LX + PW / 2 - 10 - gap, y + drop * 0.3]], seg(lt, t0 + 0.1, t0 + 0.5), { w: 12 });
      if (brk > 0) { ctx.save(); ctx.translate(LX + PW / 2, y); ctx.rotate(0.12 * eo(brk)); ctx.translate(-(LX + PW / 2), -y);
        M.brass([[LX + PW / 2 + 10 + gap, y + drop], [LX + PW - 40, y + drop]], 1, { w: 12 }); ctx.restore(); }
      else M.brass([[LX + PW / 2 - 10, y], [LX + PW - 40, y]], seg(lt, t0 + 0.4, t0 + 0.6), { w: 12 });
      M.crack(LX + PW / 2 - 40, y - 10, 80, 260, brk, 41, P.lacquer, 4);
    });
  };
  const rightPanel = (lt, t0) => {
    frame(RX, PY, PW, PH, seg(lt, t0, t0 + 0.5));
    clipRect(RX, PY, PW, PH, () => {
      // two abstract records slide in, tilted
      ctx.save(); ctx.translate(0, (1 - eob(seg(lt, t0 + 0.1, t0 + 0.5))) * -500); ctx.translate(RX + 150, PY + 260); ctx.rotate(-0.1); ctx.translate(-(RX + 150), -(PY + 260));
      M.record(RX + 150, PY + 260, 220, 280, seg(lt, t0 + 0.3, t0 + 1)); ctx.restore();
      ctx.save(); ctx.translate(0, (1 - eob(seg(lt, t0 + 0.25, t0 + 0.65))) * -500); ctx.translate(RX + 320, PY + 330); ctx.rotate(0.12); ctx.translate(-(RX + 320), -(PY + 330));
      M.record(RX + 320, PY + 330, 200, 260, seg(lt, t0 + 0.45, t0 + 1.1), { col: P.satinDk }); ctx.restore();
      // the whispering army
      M.army(RX + 60, RX + PW - 60, PY + 900, 5, lt, { s: 0.55, p: seg(lt, t0 + 0.2, t0 + 0.8) });
      if (lt > t0 + 0.6) { whisper(RX + 120, PY + 700, 1, lt, 0); whisper(RX + 330, PY + 700, -1, lt, 0.4); }
    });
  };

  // c7 — a broken oath? left: the bundle above a brass oath line that snaps
  const a7 = l10 - 0.05;
  add({ id: 'c7_broken', at: a7, cam: [295, 840], zoom: 0.1, note: 'split panel left half: bundle over a brass oath line that snaps in two, tag BROKEN OATH?',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'rose' });
      const tb = Wd('broken', 10) - a7;
      ctx.save(); M.shake(M.shk(lt, tb + 0.15, 10, 0.4));
      leftPanel(lt, 0, seg(lt, tb + 0.1, tb + 0.4));
      M.chips(LX + PW / 2, PY + 680, lt - tb - 0.12, 14, 17, P.brass);
      ctx.restore();
      frame(RX, PY, PW, PH, seg(lt, 0.3, 0.9), 'rgba(11,6,5,0.25)');
      tagIn('BROKEN OATH?', 295, 220, lt, tb + 0.2, 44);
      M.vignette(0.45);
    } });
  cue(a7, 'slide', { gain: 0.45 }); cue(a7 + 0.15, 'zip', { gain: 0.3 }); cue(Wd('broken', 10) + 0.12, 'chisel', { gain: 0.5 }); cue(Wd('broken', 10) + 0.15, 'thud', { gain: 0.45 });

  // c8 — or a tale by his enemies? right: padauk army whispering, records; then LEGEND OR RECORD?
  const a8 = tTale - 0.1;
  add({ id: 'c8_enemies', at: a8, cam: [540, 840], zoom: 0.07, note: 'full split panel: broken oath left, padauk army whispering over abstract records right; A TALE BY ENEMIES? then LEGEND OR RECORD?',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'rose' });
      leftPanel(lt, -2, 1);
      rightPanel(lt, 0);
      // brass divider pins down the middle
      M.pins([[540, PY + 20], [540, PY + PH - 20]], 9, seg(lt, 0.1, 0.8));
      tagIn('BROKEN OATH?', 295, 220, lt, 0, 36);
      tagIn('A TALE BY ENEMIES?', 785, 220, lt, tEnem - a8, 34, { col: P.padaukHi });
      tagIn('LEGEND OR RECORD?', 540, 1440, lt, d - 0.75, 50);
      M.vignette(0.45);
    } });
  cue(a8, 'whoosh', { gain: 0.4 }); cue(a8 + 0.3, 'drum', { gain: 0.35 }); cue(a8 + 0.45, 'zip', { gain: 0.25 }); cue(tEnem, 'pop', { gain: 0.45 }); cue(tTell - 0.8, 'pop', { gain: 0.45 }); cue(tEnem + 0.1, 'rumble', { gain: 0.25, dur: 0.8 });

  // c9 — TELL ME BELOW: brass title with an inlaid arrow pointing down at the comments
  const a9 = tTell - 0.05;
  add({ id: 'c9_tell', at: a9, cam: [540, 820], zoom: 0.08, note: 'brass inlay title TELL ME BELOW with a brass arrow drawing downward, tiny broken line and army either side',
    draw: (lt, d) => {
      M.panel(lt, { tone: 'dark' }); motes(lt, 12, 21);
      M.title('TELL ME', 540, 560, 130, { p: seg(lt, 0.05, 0.4) });
      M.title('BELOW', 540, 720, 150, { p: seg(lt, 0.25, 0.6), s: 1 + 0.04 * Math.sin(lt * 5) });
      const ay = Math.sin(lt * 6) * 14;
      M.brass([[540, 880 + ay], [540, 1260 + ay]], seg(lt, 0.3, 0.7), { w: 14 });
      M.brass([[440, 1160 + ay], [540, 1260 + ay], [640, 1160 + ay]], seg(lt, 0.6, 0.9), { w: 14 });
      M.brass([[130, 1060], [300, 1060]], seg(lt, 0.2, 0.5), { w: 8 }); M.brass([[320, 1075], [420, 1085]], seg(lt, 0.3, 0.6), { w: 8 });
      M.army(700, 960, 1130, 3, lt, { s: 0.36, p: seg(lt, 0.2, 0.6) });
      M.vignette(0.5);
    } });
  cue(a9, 'bell', { gain: 0.4 }); cue(a9 + 0.1, 'sparkle', { gain: 0.3 }); cue(a9 + 0.35, 'zip', { gain: 0.3 });

  // c10 — WATCH AGAIN: bundle closed again, cord re-tied, slow push in, brass glint, soft sheen; ends on the bundle
  const a10 = tWatch - 0.05;
  add({ id: 'c10_watch', at: a10, cam: [540, 800], zoom: 0.15, note: 'end: bundle closed again, brass cord re-ties itself, glint and sheen sweep, slow push-in, tag WATCH AGAIN',
    draw: (lt, d, t) => {
      M.panel(lt, { tone: 'dark' }); motes(lt, 18, 31);
      frame(130, 400, 820, 800, seg(lt, 0, 0.7), 'rgba(11,6,5,0.35)');
      const bob = Math.sin(lt * 1.6) * 6;
      M.bundle(540, 800 + bob, 2.3, { p: seg(lt, 0, 0.45), cord: seg(lt, 0.4, 1.3), glow: 0.5 + 0.3 * Math.sin(lt * 2.5) });
      // a glint on the knot at the second "watch" and on "bundle"
      for (const tw of [tWatch2, tBundle10]) { const g = seg(t, tw, tw + 0.6); if (g > 0 && g < 1) { M.glow(540, 800 + bob, 160, P.brassHi, 0.9 * Math.sin(g * Math.PI)); } }
      M.sheen(seg(t, tWatch2 - 0.2, tWatch2 + 1.2) * 1.2 - 0.1, 0.16);
      tagIn('WATCH AGAIN', 540, 260, lt, 0.2, 56);
      M.vignette(0.55 + 0.2 * seg(lt, 0, d));
    } });
  cue(a10, 'swell', { gain: 0.4, dur: 2.5 }); cue(a10 + 0.3, 'tock', { gain: 0.45 }); cue(a10 + 0.5, 'zip', { gain: 0.3, dur: 0.9 });
  cue(tWatch2, 'sparkle', { gain: 0.35 }); cue(tBundle10, 'bell', { gain: 0.35 }); cue(end - 0.9, 'heartbeat', { gain: 0.3 });
}
