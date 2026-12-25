// LONG 1 · five missing volcanoes · chapters split over four files
import { cold } from './shots_a.js';
import { south } from './shots_b.js';
import { north } from './shots_c.js';
import { answer } from './shots_d.js';
export function buildShots() {
  const S = [], C = [];
  const cue = (t, type, o = {}) => C.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const add = (id, at, draw, o = {}) => S.push({ id, at: Math.max(0, at), draw, ...o });
  for (const f of [cold, south, north, answer]) f(add, cue);
  return { shots: S, cues: C };
}
