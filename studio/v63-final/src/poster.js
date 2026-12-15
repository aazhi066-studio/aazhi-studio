// AAZHI 38 series kit: "GOUACHE TRAVEL POSTER" (series look, kept roughly constant across episodes; rule C, 30 Nov).
// READ THIS HEADER FULLY before writing shots.
// Every scene is a vintage TRAVEL-POSTER painted in flat GOUACHE: big flat colour planes (no outlines on scenery), banded skies,
// a big sun disc, layered hills/sea as stacked silhouettes, chalky paper grain, a cream poster border, bold condensed type.
// Things appear when a PLANE SLIDES in (parallax layer with overshoot) or a SUN/STAR BURST pops. Transition = a GOUACHE BRUSH WIPE.
// Hits = an ORANGE/CRIMSON STAR BURST + frame shake (never gore, never a body). People are FACELESS flat silhouettes (no features).
// All functions use the shared ctx and are pure functions of the times you pass (no Math.random). Only short UPPERCASE text.
// Frame 1080x1920. Keep titles/tags/key art between y 110 and 1450 (captions live at ~1560-1720).
//
// PALETTE  G = { paper, cream, sky1, sky2, sky3, sun, sunHot, sea0 (deep), sea1, sea2, foam, sand, sandDk, laterite, lateriteDk,
//   palm, palmDk, hill1, hill2, ink, night, crimson (TRAVANCORE), crimsonDk, orange (DUTCH), navy (DUTCH coats), gold, pepper }
//   COLOUR CODE: TRAVANCORE king + army = CRIMSON (king has a small crown); DUTCH = ORANGE flags + NAVY coats + tricorn hats;
//   DE LANNOY = a NAVY figure with an ORANGE sash who later TURNS CRIMSON (the colour switch is the episode's visual device:
//   use recolour(...) between his two colours). Pepper = black-green vines with red-black corns.
//
// HELPERS  pop(lt,t0,d=.35) 0..1 overshoot | inn(lt,t0,d=.4) 0..1 ease-out | shk(lt,t0,amp=18,dur=.45)->[dx,dy] | mix(c1,c2,k) hex lerp
//   recolour = mix.
// BACKGROUND (call first in every shot)
//   bg(lt, {bands:[c...]=sunset, sun:[x,y,r]|null, sunCol}) banded flat sky (horizontal stripes top->bottom, gentle drift) + sun disc
//   night(lt) dark banded sky with stars (for night / end)
//   grain(a=1) chalky gouache paper grain + speckle (call LAST in a shot, before border) | border(a=1) cream poster frame
//   vignette(a=.4)
// LANDSCAPE
//   sea(y, lt, {cols:[sea1,sea0], amp=14, n=3}) stacked flat wave bands from y down | foam(y, lt) white wave edge line
//   hills(y, col, seed, amp=60) flat hill silhouette band from y down | beach(y, lt) sand strip with foam edge
//   palm(x, y, s=1, lt=0, col=G.palmDk) leaning coconut palm silhouette swaying | rock(x,y,s,col)
//   fort(x, y, s=1, col=G.laterite) laterite fort wall with two bastions + flag pole (y = ground line)
//   ship(x, y, s=1, lt=0, {sail=G.cream, hull=G.navy, flag=G.orange, rock=1}) flat Dutch sailing ship, bobbing (y = waterline)
//   cannon(x, y, s=1, rot=0, fire=0) black cannon on a wheel; fire 0..1 = muzzle burst + smoke puff
//   pepperVine(x, y, h, lt, s=1) climbing pepper vine with corn clusters
// PEOPLE (faceless)
//   person(x, y, s=1, {col, hat:'none'|'tricorn'|'crown'|'turban'|'cap', pose:'stand'|'march'|'kneel'|'point'|'raise', t=lt, gun=false,
//     sash=null, spear=false, flip=false}) y = feet. Height ~ 300*s.
//   row(x0, y, n, gap, s, opts, lt) a row of persons marching (opts like person; staggered step)
// TYPE + GRAPHICS
//   title(text, x, y, size, col=G.cream, {shadow=G.ink, a=1, track=4, rot=0, sc=1}) bold poster type with an offset shadow
//   tag(text, x, y, lt, t0, {bg=G.crimson, fg=G.cream, size=46, rot=-.04}) ticket-style tag that pops in at t0 (returns nothing)
//   ticket(x, y, lt, t0, n=1) 'STOP N / 38' rail-ticket with a punch hole that punches at t0+.3
//   burst(x, y, lt, t0, {col=G.orange, r=260, n=14}) star burst for hits (grows + fades over ~.5 s)
//   brushWipe(p, col=G.crimson, {dir=1}) gouache brush stroke sweeping across the frame, p 0..1 (use at shot ends or starts)
//   flash(a, col=G.cream) full-frame flat wash | arrow(x0,y0,x1,y1,p,col,w) painted route arrow drawing to progress p
import { ctx, W, H, TAU, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';

export const G = {
  paper: '#EFE3C6', cream: '#F6ECD2', sky1: '#F4C873', sky2: '#EE9A55', sky3: '#D9653F', sun: '#FBE3A1', sunHot: '#FFD15C',
  sea0: '#0F3B4C', sea1: '#1C6475', sea2: '#2E8C93', foam: '#EAF2E4', sand: '#E8C68F', sandDk: '#C99C5E',
  laterite: '#B4532F', lateriteDk: '#7E3420', palm: '#2E6B45', palmDk: '#1D3F2C', hill1: '#5E7F5A', hill2: '#3D5C44',
  ink: '#1C1A22', night: '#141E33', crimson: '#B3202F', crimsonDk: '#7A1620', orange: '#EB7A2B', navy: '#22355E', gold: '#E9B23C',
  pepper: '#2B241E',
};
export const SUNSET = [G.sky1, G.sky2, G.sky3];
export const DAY = ['#BFE0DF', '#9ED0CF', '#F4DDA6'];

// ---------- helpers ----------
export const pop = (lt, t0 = 0, d = 0.35) => (lt < t0 ? 0 : lt > t0 + d ? 1 : eob(clamp((lt - t0) / d)));
export const inn = (lt, t0 = 0, d = 0.4) => eo(clamp((lt - t0) / d));
export function shk(lt, t0, amp = 18, dur = 0.45) {
  const k = clamp((lt - t0) / dur); if (lt < t0 || k >= 1) return [0, 0];
  const a = amp * (1 - k); return [Math.sin(lt * 91) * a, Math.cos(lt * 73) * a];
}
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function mix(c1, c2, k) { const a = hx(c1), b = hx(c2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(k))).toString(16).padStart(2, '0')).join(''); }
export const recolour = mix;

// ---------- background ----------
export function bg(lt = 0, o = {}) {
  const bands = o.bands || SUNSET, n = bands.length, top = -120, bot = o.horizon ?? 1250, hh = (bot - top) / n;
  ctx.fillStyle = bands[n - 1]; ctx.fillRect(-300, -300, W + 600, H + 600);
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, top + i * hh + Math.sin(lt * 0.6 + i) * 4, W + 600, hh + 8); });
  if (o.sun !== null) {
    const [sx, sy, sr] = o.sun || [760, 560, 190];
    ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = o.sunCol || G.sun; ctx.beginPath(); ctx.arc(sx, sy, sr * 1.35 + Math.sin(lt * 2) * 6, 0, TAU); ctx.fill(); ctx.restore();
    ctx.fillStyle = o.sunCol || G.sun; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
  }
}
export function night(lt = 0) {
  bg(lt, { bands: ['#0E1628', '#18233D', '#24304D'], sun: [800, 420, 70], sunCol: '#E9E1C8' });
  for (let i = 0; i < 60; i++) {
    const x = rnd(i) * W, y = rnd(i + 99) * 900, a = 0.35 + 0.35 * Math.sin(lt * 3 + i);
    ctx.fillStyle = `rgba(246,236,210,${a})`; ctx.fillRect(x, y, 4, 4);
  }
}
export function grain(a = 1) {
  ctx.save(); ctx.globalAlpha = 0.09 * a;
  for (let i = 0; i < 900; i++) { const x = rnd(i * 3.1) * W, y = rnd(i * 7.7 + 1) * H, s = 2 + rnd(i) * 4; ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(x, y, s, s); }
  ctx.globalAlpha = 0.05 * a; ctx.fillStyle = '#3a2a10';
  for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);
  ctx.restore();
}
export function border(a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = G.cream;
  ctx.fillRect(-300, -300, W + 600, 330); ctx.fillRect(-300, H - 34, W + 600, 340); ctx.fillRect(-300, -300, 334, H + 600); ctx.fillRect(W - 34, -300, 340, H + 600);
  ctx.strokeStyle = G.ink; ctx.lineWidth = 3; ctx.strokeRect(46, 46, W - 92, H - 92); ctx.restore();
}
export function vignette(a = 0.4) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,8,14,${a})`);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}

// ---------- landscape ----------
export function sea(y, lt = 0, o = {}) {
  const cols = o.cols || [G.sea2, G.sea1, G.sea0], amp = o.amp ?? 14;
  cols.forEach((c, i) => {
    const yy = y + i * (o.gap ?? 90); ctx.beginPath(); ctx.moveTo(-300, H + 300);
    for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, yy + Math.sin(x * 0.012 + lt * (1.4 + i * 0.3) + i * 2) * amp);
    ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
}
export function foam(y, lt = 0) {
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 16) { const yy = y + Math.sin(x * 0.02 + lt * 2.2) * 8; x === -300 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.strokeStyle = G.foam; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
}
export function hills(y, col, seed = 1, amp = 60) {
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x * 0.006 + seed) * Math.cos(x * 0.0023 + seed * 2)));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
export function beach(y, lt = 0) {
  ctx.fillStyle = G.sand; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.fillStyle = G.sandDk; for (let i = 0; i < 14; i++) ctx.fillRect(rnd(i + 5) * W, y + 40 + rnd(i + 9) * 260, 60, 6);
  foam(y, lt);
}
export function palm(x, y, s = 1, lt = 0, col = G.palmDk) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(lt * 1.3 + x) * 0.05;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(30, -220, 70, -430); ctx.lineTo(84, -428); ctx.quadraticCurveTo(46, -220, 14, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.translate(77, -430); ctx.rotate(sw);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI + Math.sin(lt * 1.6 + i) * 0.05;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(110, -60, 220, 40); ctx.quadraticCurveTo(110, -20, 0, 14); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
export function rock(x, y, s = 1, col = G.hill2) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-80, -90); ctx.lineTo(10, -130); ctx.lineTo(100, -70); ctx.lineTo(130, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
export function fort(x, y, s = 1, col = G.laterite) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.fillRect(-260, -170, 520, 170);
  for (let i = -260; i < 260; i += 52) ctx.fillRect(i, -200, 30, 32);
  for (const bx of [-300, 300]) { ctx.beginPath(); ctx.moveTo(bx - 70, 0); ctx.lineTo(bx - 56, -250); ctx.lineTo(bx + 56, -250); ctx.lineTo(bx + 70, 0); ctx.closePath(); ctx.fill(); for (let i = -56; i < 56; i += 38) ctx.fillRect(bx + i, -280, 24, 32); }
  ctx.fillStyle = G.lateriteDk; ctx.fillRect(-50, -120, 100, 120); ctx.beginPath(); ctx.arc(0, -120, 50, Math.PI, 0); ctx.fill();
  ctx.fillRect(-2, -380, 6, 180);
  ctx.restore();
}
export function ship(x, y, s = 1, lt = 0, o = {}) {
  ctx.save(); ctx.translate(x, y + Math.sin(lt * 1.8 + x) * 8); ctx.rotate(Math.sin(lt * 1.3 + x) * 0.03 * (o.rock ?? 1)); ctx.scale(s, s);
  ctx.fillStyle = o.hull || G.navy; ctx.beginPath(); ctx.moveTo(-230, -70); ctx.lineTo(230, -90); ctx.lineTo(180, 10); ctx.lineTo(-180, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.ink; ctx.fillRect(-4, -460, 8, 400); ctx.fillRect(-124, -380, 6, 320); ctx.fillRect(116, -360, 6, 290);
  ctx.fillStyle = o.sail || G.cream;
  for (const [mx, top, w, h] of [[0, -440, 170, 150], [0, -270, 200, 170], [-121, -360, 120, 120], [119, -340, 110, 120]]) {
    ctx.beginPath(); ctx.moveTo(mx - w / 2, top); ctx.quadraticCurveTo(mx, top + 20, mx + w / 2, top); ctx.lineTo(mx + w / 2 + 8, top + h); ctx.quadraticCurveTo(mx, top + h + 30, mx - w / 2 - 8, top + h); ctx.closePath(); ctx.fill();
  }
  const f = o.flag || G.orange; ctx.fillStyle = f; ctx.fillRect(4, -470, 60, 14); ctx.fillStyle = G.cream; ctx.fillRect(4, -456, 60, 12); ctx.fillStyle = G.navy; ctx.fillRect(4, -444, 60, 12);
  ctx.restore();
}
export function cannon(x, y, s = 1, rot = 0, fire = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.rotate(rot - Math.min(fire, 0.2) * 0.4); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-40, -34, 220, 58, 26); ctx.fill(); ctx.fillRect(160, -40, 26, 70);
  if (fire > 0 && fire < 1) {
    const k = fire; ctx.globalAlpha = 1 - k; ctx.fillStyle = G.sunHot; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, r = (i % 2 ? 60 : 130) * (0.5 + k); ctx.lineTo(240 + Math.cos(a) * r, -5 + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = G.cream; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(260 + k * 200 + i * 60, -40 - k * 80 - i * 20, 50 + k * 60, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  ctx.fillStyle = G.lateriteDk; ctx.beginPath(); ctx.arc(0, 30, 52, 0, TAU); ctx.fill(); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(0, 30, 14, 0, TAU); ctx.fill();
  ctx.restore();
}
export function pepperVine(x, y, h, lt = 0, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); for (let i = 0; i <= 20; i++) { const yy = -i * h / 20, xx = Math.sin(i * 0.8 + lt) * 18; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.strokeStyle = G.palmDk; ctx.lineWidth = 10; ctx.stroke();
  for (let i = 1; i < 10; i++) {
    const yy = -i * h / 10, xx = Math.sin(i * 1.6 + lt) * 18, side = i % 2 ? 1 : -1;
    ctx.fillStyle = G.palm; ctx.beginPath(); ctx.ellipse(xx + side * 50, yy, 54, 26, side * 0.5, 0, TAU); ctx.fill();
    for (let k = 0; k < 7; k++) { ctx.fillStyle = k % 3 ? G.pepper : G.crimsonDk; ctx.beginPath(); ctx.arc(xx - side * 20 + Math.sin(k) * 6, yy + 16 + k * 12, 9, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- people ----------
export function person(x, y, s = 1, o = {}) {
  const col = o.col || G.ink, t = o.t || 0, pose = o.pose || 'stand';
  ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const step = pose === 'march' ? Math.sin(t * 8 + x * 0.01) : 0, kneel = pose === 'kneel';
  // legs
  ctx.lineWidth = 34;
  if (kneel) { ctx.beginPath(); ctx.moveTo(-10, -120); ctx.lineTo(-40, -40); ctx.lineTo(40, -20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -120); ctx.lineTo(60, -60); ctx.lineTo(60, 0); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-12, -140); ctx.lineTo(-16 + step * 30, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12, -140); ctx.lineTo(16 - step * 30, 0); ctx.stroke(); }
  const by = kneel ? 80 : 0;
  // body
  ctx.beginPath(); ctx.moveTo(-46, -150 + by); ctx.lineTo(-38, -270 + by); ctx.quadraticCurveTo(0, -290 + by, 38, -270 + by); ctx.lineTo(46, -150 + by); ctx.closePath(); ctx.fill();
  if (o.sash) { ctx.strokeStyle = o.sash; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-34, -266 + by); ctx.lineTo(40, -160 + by); ctx.stroke(); ctx.strokeStyle = col; }
  // arms
  ctx.lineWidth = 24;
  const armR = pose === 'point' ? [[40, -260], [150, -270]] : pose === 'raise' ? [[40, -260], [70, -380]] : [[40, -260], [52 - step * 20, -160]];
  ctx.beginPath(); ctx.moveTo(armR[0][0], armR[0][1] + by); ctx.lineTo(armR[1][0], armR[1][1] + by); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -260 + by); ctx.lineTo(-52 + step * 20, -160 + by); ctx.stroke();
  if (o.gun) { ctx.lineWidth = 10; ctx.strokeStyle = G.ink; ctx.beginPath(); ctx.moveTo(armR[1][0] - 10, armR[1][1] + 40 + by); ctx.lineTo(armR[1][0] + 10, armR[1][1] - 150 + by); ctx.stroke(); ctx.strokeStyle = col; }
  if (o.spear) { ctx.lineWidth = 8; ctx.strokeStyle = G.ink; ctx.beginPath(); ctx.moveTo(armR[1][0], armR[1][1] + 80 + by); ctx.lineTo(armR[1][0] + 8, armR[1][1] - 200 + by); ctx.stroke(); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(armR[1][0] - 6, armR[1][1] - 196 + by); ctx.lineTo(armR[1][0] + 10, armR[1][1] - 250 + by); ctx.lineTo(armR[1][0] + 24, armR[1][1] - 190 + by); ctx.fill(); ctx.fillStyle = col; ctx.strokeStyle = col; }
  // head (faceless)
  ctx.beginPath(); ctx.arc(0, -318 + by, 36, 0, TAU); ctx.fill();
  const hat = o.hat || 'none';
  if (hat === 'tricorn') { ctx.fillStyle = G.ink; ctx.beginPath(); ctx.moveTo(-62, -334 + by); ctx.lineTo(0, -380 + by); ctx.lineTo(62, -334 + by); ctx.lineTo(0, -348 + by); ctx.closePath(); ctx.fill(); }
  if (hat === 'crown') { ctx.fillStyle = G.gold; ctx.beginPath(); ctx.moveTo(-34, -344 + by); for (let i = 0; i <= 4; i++) { ctx.lineTo(-34 + i * 17, i % 2 ? -360 + by : -392 + by); } ctx.lineTo(34, -344 + by); ctx.closePath(); ctx.fill(); }
  if (hat === 'turban') { ctx.fillStyle = o.hatCol || G.cream; ctx.beginPath(); ctx.ellipse(0, -346 + by, 42, 24, 0, 0, TAU); ctx.fill(); }
  if (hat === 'cap') { ctx.fillStyle = G.ink; ctx.fillRect(-36, -360 + by, 72, 18); }
  ctx.restore();
}
export function row(x0, y, n, gap, s, opts = {}, lt = 0) { for (let i = 0; i < n; i++) person(x0 + i * gap, y, s, { ...opts, t: lt + i * 0.13 }); }

// ---------- type + graphics ----------
export function title(text, x, y, size, col = G.cream, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.sc ?? 1, o.sc ?? 1);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = `${o.track ?? 4}px`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.shadow !== null) { ctx.fillStyle = o.shadow || G.ink; ctx.fillText(text, size * 0.06, size * 0.07); }
  ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.letterSpacing = '0px'; ctx.restore();
}
export function tag(text, x, y, lt, t0 = 0, o = {}) {
  const k = pop(lt, t0); if (k <= 0) return;
  const size = o.size || 46; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.04); ctx.scale(k, k);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '3px'; const w = ctx.measureText(text).width + 70, h = size * 1.7;
  ctx.fillStyle = G.ink; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = o.bg || G.crimson; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill();
  ctx.fillStyle = G.cream; ctx.beginPath(); ctx.arc(-w / 2, 0, 12, 0, TAU); ctx.arc(w / 2, 0, 12, 0, TAU); ctx.fill();
  ctx.fillStyle = o.fg || G.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 3); ctx.letterSpacing = '0px'; ctx.restore();
}
export function ticket(x, y, lt, t0 = 0, n = 1) {
  const k = pop(lt, t0); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); ctx.scale(k, k);
  ctx.fillStyle = G.ink; ctx.fillRect(-190 + 10, -100 + 12, 380, 200);
  ctx.fillStyle = G.cream; ctx.fillRect(-190, -100, 380, 200); ctx.strokeStyle = G.crimson; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.strokeRect(-170, -80, 340, 160); ctx.setLineDash([]);
  title('STOP', -40, -34, 44, G.crimson, { shadow: null }); title(`${n} / 38`, -40, 30, 64, G.ink, { shadow: null });
  const p = clamp((lt - t0 - 0.3) / 0.15); ctx.fillStyle = G.ink; ctx.beginPath(); ctx.arc(120, 0, 30 * p, 0, TAU); ctx.fill();
  ctx.restore();
}
export function burst(x, y, lt, t0, o = {}) {
  const k = clamp((lt - t0) / 0.55); if (lt < t0 || k >= 1) return;
  const r = (o.r || 260) * eo(k), n = o.n || 14; ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.fillStyle = o.col || G.orange; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU + t0, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
export function brushWipe(p, col = G.crimson, o = {}) {
  if (p <= 0 || p >= 1.6) return; const dir = o.dir ?? 1, k = clamp(p);
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < 6; i++) {
    const y0 = -200 + i * 400, x1 = lerp(-400, W + 400, eio(clamp(k * 1.3 - i * 0.05))), x0 = lerp(-400, W + 400, eio(clamp((p - 0.6) * 1.6 - i * 0.04)));
    const a = dir > 0 ? [x0, x1] : [W - x1, W - x0];
    ctx.beginPath(); ctx.moveTo(a[0], y0); ctx.lineTo(a[1], y0 + 20); ctx.lineTo(a[1] - 30, y0 + 440); ctx.lineTo(a[0], y0 + 430); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function flash(a, col = G.cream) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
export function arrow(x0, y0, x1, y1, p, col = G.crimson, w = 18) {
  if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash([w * 2, w * 1.3]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(w * 2.4, 0); ctx.lineTo(-w, -w * 1.8); ctx.lineTo(-w, w * 1.8); ctx.closePath(); ctx.fill(); ctx.restore();
}
