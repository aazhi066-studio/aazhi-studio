import * as S from './strings.js';
const P = S.PAL;
export function buildA(add, cue) {
  add({ id: 'demo1', at: 0, draw: (lt) => { S.board(lt); const { bx, by } = S.tree(300, 1450, 1, { lt }); S.rope(bx, by, bx, by + 300, { lt, sway: 10, noose: true });
    S.figure(760, 1400, 1.1, { kind: 'chief' }); S.figure(560, 1400, 0.8, { kind: 'redcoat' }); S.figure(950, 1400, 0.7, { kind: 'pudu' }); S.figure(150, 900, 0.6, { kind: 'rival' });
    S.tag('ILLUSTRATION', 540, 200, { s: 0.7 }); S.stamp('HANGED', 700, 600); } });
  add({ id: 'demo2', at: 2, draw: (lt) => { S.board(lt, { tone: 'night' }); S.fort(540, 1100, 1, { lt, breach: 0.7 }); S.cannon(300, 1350, 0.9, { fire: 0.1 }); S.title('1799', 540, 400); S.coins(850, 1400, 6, 1, lt); S.thread([[100,600],[300,500],[500,650]], 0.6); } });
  add({ id: 'demo3', at: 4, draw: (lt) => { S.board(lt, { tone: 'dark' }); S.map(lt, 1, { pins: [[560, 1250, 'PANCHALANKURICHI'], [700, 900, 'PUDUKOTTAI', P.ochre]], route: [[560,1250],[700,900]], rp: 0.7 }); S.jungle(lt, 1, { y: 1500 }); S.qmark(800, 400, 1.2, 1, P.grey); S.sweep(0.5); } });
}
