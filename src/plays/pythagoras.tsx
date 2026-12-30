import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { Geo, poly, seg, txt } from '../lib/shapes';

const S = 8; // 図の中での、大きな正方形の 1 辺

export default play({
  switches: [{ key: 's', name: '同じ三角形 4 つの、並べ方', opts: ['並べ方 1', '並べ方 2'] }],
  sliders: [
    { key: 'a', name: '$a$', min: 2, max: 5, start: 3 },
    { key: 'b', name: '$b$', min: 2, max: 5, start: 4 },
  ],
  draw: ({ s, a, b }) => {
    const p = (S * a) / (a + b); // a の長さ。残りが b
    const q = S - p;
    const [O, R, T]: P2[] = [[0, 0], [S, 0], [S, S]];
    const L: P2 = [0, S];
    // 並べ方 1 は、4 つの角に置く。並べ方 2 は、2 つずつ合わせて長方形にする
    const tris: P2[][] = s ? [[O, [p, 0], [0, q]], [[p, q], [p, 0], [0, q]], [T, [p, S], [S, q]], [[p, q], [p, S], [S, q]]] : [[O, [p, 0], [0, q]], [R, [S, p], [p, 0]], [T, [q, S], [S, p]], [L, [0, q], [q, S]]];
    const name = (at: P2, v: string) => txt(at, v, { bold: true, size: 17 });
    return (
      <Geo box={[-0.7, -0.4, S, S]} max={236} label={s ? '1 辺 a + b の正方形の中に、合同な直角三角形 4 つを、2 つずつ合わせて長方形にして置いた図。残りは、1 辺 a の正方形と 1 辺 b の正方形' : '1 辺 a + b の正方形の 4 つの角に、合同な直角三角形を 1 つずつ置いた図。残りは、真ん中のななめの正方形で、1 辺は斜辺 c'} items={[
        ...(s ? [poly([[0, q], [p, q], [p, S], L], { c: 'red', fill: 'red' }), poly([[p, 0], R, [S, q], [p, q]], { c: 'red', fill: 'red' })] : [poly([[p, 0], [S, p], [q, S], [0, q]], { c: 'red', fill: 'red' })]),
        ...tris.map((t) => poly(t, { c: 'blue', fill: 'blue' })),
        ...(s ? [name([p / 2, q + p / 2], '$a^2$'), name([p + q / 2, q / 2], '$b^2$')] : [name([S / 2, S / 2], '$c^2$')]),
        seg(O, [p, 0], { c: 'blue', name: '$a$', gap: 11 }), seg([p, 0], R, { c: 'blue', name: '$b$', gap: 11 }), seg([0, q], O, { c: 'blue', name: '$b$', gap: 9 }), seg(L, [0, q], { c: 'blue', name: '$a$', gap: 9 }),
      ]} />
    );
  },
  say: ({ s, a, b }) => {
    const c = a * a + b * b;
    return s ? `同じ三角形 4 つを動かしました。残りは $a^2 + b^2 = ${a * a} + ${b * b}$ で、やはり **${c}** です。` : `大きな正方形の面積 ${(a + b) ** 2} から、三角形 4 つ分の ${2 * a * b} を除きます。残る $c^2$ は **${c}** です。`;
  },
});
