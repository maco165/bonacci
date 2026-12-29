import { Plane } from '../lib/charts';
import { co, n, term } from '../lib/drill';
import { play } from '../lib/play';

export default play({
  sliders: [
    { key: 'a', name: '傾き $a$', min: -3, max: 3, start: 2 },
    { key: 'b', name: '切片 $b$', min: -3, max: 3, start: 1 },
  ],
  draw: ({ a, b }) => <Plane x={[-5, 5]} y={[-5, 5]} label={`傾き ${n(a)}、切片 ${n(b)} の直線`} curves={[{ f: (x) => a * x + b, c: 'blue' }]} segs={[{ a: [0, b], b: [1, b], c: 'red' }, { a: [1, b], b: [1, a + b], c: 'red' }]} points={[{ at: [0, b] }]} />,
  say: ({ a, b }) => `**$y = ${a ? `${co(a)}x${term(b)}` : n(b)}$**　右へ 1 進むと、${a === 0 ? '高さは変わりません。水平な直線です。' : `${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動きます。`}$y$ 軸の ${n(b)} を通ります。`,
});
