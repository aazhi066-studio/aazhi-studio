import * as P from './poster.js';
import { TNS } from './tnstate.js';
import { drawMini, drawZoom, drawContinuity } from './tn_map.js';
import { ctx } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
const { G } = P;
export function buildA(add, cue) {
  if ('a' !== 'a') return;
  add({ id: 'test', at: 0, draw: (lt) => { P.bg(lt); P.sea(1150, lt); P.beach(1350, lt); P.ship(700, 1170, 0.8, lt); P.palm(160, 1500, 1, lt); P.fort(500, 1600, 0.6); P.person(300, 1500, 1, { col: G.crimson, hat: 'crown', pose: 'point', t: lt }); P.person(820, 1500, 1, { col: G.navy, hat: 'tricorn', sash: G.orange, gun: true, t: lt }); P.cannon(500, 1300, 0.8, -0.2, (lt%1)); P.pepperVine(950, 1400, 500, lt); P.tag('ILLUSTRATION', 540, 300, lt, 0.1); P.ticket(540, 600, lt, 0.2); P.title('KANYAKUMARI', 540, 900, 110); P.grain(); P.border(); } });
  add({ id: 'map', at: 20, nocap: true, draw: (lt, d) => drawContinuity(ctx, TNS.TN, { ep: 1, lt, d }) });
}
