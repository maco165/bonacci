import { Plane } from '../lib/charts';
import { play } from '../lib/play';
import { num } from '../lib/svg';

const sq = (v: number) => (v < 0 ? `(${num(v)})^2` : `${num(v)}^2`);

export default play({
  sliders: [
    { key: 'x', name: '点 $P$ の $x$', min: -6, max: 6, start: 3 },
    { key: 'y', name: '点 $P$ の $y$', min: -5, max: 5, start: 4 },
  ],
  draw: ({ x, y }) => (
    <Plane x={[-8, 8]} y={[-6, 6]} num={0} label={`円 $x^2 + y^2 = 25$ と、点 $P(${num(x)}, ${num(y)})$。${x && y ? '中心から $P$ までを斜辺とする直角三角形' : '中心と $P$ を結ぶ線'}`}
      curves={[{ p: (t) => [5 * Math.cos(t), 5 * Math.sin(t)], t: [0, Math.PI * 2], c: 'blue' }]}
      segs={[...(x && y ? [{ a: [0, 0] as [number, number], b: [x, 0] as [number, number], c: 'gold' as const }, { a: [x, 0] as [number, number], b: [x, y] as [number, number], c: 'green' as const }] : []), { a: [0, 0], b: [x, y], c: 'red' }]}
      points={[{ at: [5, 0], name: '5', c: 'blue', d: [8, 6] }, { at: [x, y], name: '$P$', d: [x < 0 ? -8 : 8, y < 0 ? 6 : -6] }]} />
  ),
  say: ({ x, y }) => {
    const v = x * x + y * y;
    return `$${sq(x)} + ${sq(y)} = ${v}$ です。${v === 25 ? '半径 5 の 2 乗とちょうど同じなので、$P$ は円の上にあります。' : v < 25 ? '25 より小さいので、$P$ は円の中にあります。' : '25 より大きいので、$P$ は円の外にあります。'}`;
  },
});
