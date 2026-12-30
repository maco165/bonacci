import { Plane, type P2 } from '../lib/charts';
import { play } from '../lib/play';
import { num, range } from '../lib/svg';

const [A, B]: P2[] = [[0, 0], [4, 2]];
/** A からも B からも、距離が r の 2 点。真ん中 (2, 1) から、AB に垂直な向きへ進む */
const meet = (r: number): P2[] => { const t = Math.sqrt(r * r - 5) / Math.sqrt(5); return [[2 - t, 1 + 2 * t], [2 + t, 1 - 2 * t]]; };
const ring = ([a, b]: P2, r: number) => ({ p: (t: number): P2 => [a + r * Math.cos(t), b + r * Math.sin(t)], t: [0, Math.PI * 2] as P2 });

export default play({
  sliders: [{ key: 'r', name: '2 つの円の半径', min: 2.500, max: 5, step: 0.500, start: 3.500 }],
  draw: ({ r }) => (
    <Plane x={[-5.500, 9.500]} y={[-4.500, 6.500]} num={0} label={`$A(0, 0)$ と $B(4, 2)$ を中心とする、半径 ${num(r)} の円。交わる 2 点は、$AB$ の真ん中を通る垂直な直線の上にある`}
      curves={[{ ...ring(A, r), c: 'blue' }, { ...ring(B, r), c: 'green' }, { f: (x) => -2 * x + 5, c: 'red', dash: true }]}
      segs={[{ a: A, b: B, c: 'soft' }]}
      points={[...range(2.500, r, 0.500).slice(0, -1).flatMap((v) => meet(v)).map((at) => ({ at, open: true })), ...meet(r).map((at) => ({ at })), { at: A, name: '$A$', c: 'blue', d: [-7, -7] }, { at: B, name: '$B$', c: 'green', d: [8, -4] }]} />
  ),
  say: ({ r }) => `赤い点は、$A$ からも $B$ からも **${num(r)}** の距離にあります。${r > 4.500 ? '半径を変えてできた点は、どれも 1 本の直線の上に並びました。' : '半径を広げると、同じ距離の点が次々に見つかります。'}`,
});
