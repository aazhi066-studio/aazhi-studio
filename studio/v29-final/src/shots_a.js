import * as M from './inlay.js';
import { L, Wd } from './core/timing.js';
export function buildA(add, cue) {
  if ('a' !== 'a') return;
  add({ id: 'test', at: 0, draw: (lt) => { M.panel(lt); M.bundle(540, 700, 1, { open: (lt % 3) / 3 }); M.fort(540, 1400, 0.8, { flag: M.PAL.padauk, gate: 0.5 }); M.figure(300, 1100, 1, { crown: true, crack: 0.5 }); M.figure(800, 1100, 1, { col: M.PAL.padauk, turban: true, sword: true, arm: 0.8 }); M.army(100, 1000, 1450, 8, lt); M.coins(200,500,800,900,10,(lt%2)/2); M.cup(540,1000,1,{}); M.record(540,400,400,250,1); M.tag('ILLUSTRATION', 540, 200, 40); M.title('ONLY A BRICK?', 540, 300, 90, { p: 1 }); M.panelWipe((lt*0.5)%2) } });
}
