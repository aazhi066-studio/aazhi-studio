// LONG 2 · smoked paper · chapters split over four files. Each file: export function name(add, cue).
import { guns } from './shots_a.js';
import { bengal } from './shots_b.js';
import { hum } from './shots_c.js';
import { pulse } from './shots_d.js';
export function buildShots() {
  const S = [], C = [];
  const cue = (t, type, o = {}) => C.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  // add(id, at, draw(lt, d, t), { cam:[x,y], zoom:.05, fade:.3, wipe:true })
  const add = (id, at, draw, o = {}) => S.push({ id, at: Math.max(0, at), draw, ...o });
  for (const f of [guns, bengal, hum, pulse]) f(add, cue);
  return { shots: S, cues: C };
}
