import * as R from './riso.js';
const { INK } = R;
export function buildA(add, cue) {
  add({ id: 'kit', at: 0, draw: (lt) => {
    R.paper(lt);
    R.hills(lt, { y: 700 });
    R.tree(300, 1100, 0.8, { lt, p: 1 });
    R.tree(800, 1100, 0.5, { lt, cut: 0.6 });
    R.stream(lt, { y: 1150, h: 300 });
    R.mango(540, 1250, 1, { rot: lt });
    R.figure(150, 1450, 0.6, { kind: 'chief', arm: 0.6, sword: true });
    R.figure(320, 1450, 0.6, { kind: 'girl', walk: lt });
    R.figure(480, 1450, 0.6, { kind: 'poet' });
    R.figure(620, 1450, 0.6, { kind: 'warrior', spear: true });
    R.elephant(850, 1450, 0.6, { lt, walk: 1 });
    R.doll(950, 900, 0.6, { lt });
    R.verse(100, 200, 500, 4, 1);
    R.splat(800, 300, 100, lt);
    R.title('NANNAN', 540, 520, { size: 140 });
    R.tag('POEM SAYS', 300, 620); R.stamp('REFUSED', 800, 640); R.qmark(900, 1000, 0.4);
  } });
  cue(0, 'thud');
}
