import { Plane } from '../lib/charts';
import { co, n, term } from '../lib/drill';
import { play } from '../lib/play';

export default play({
  sliders: [
    { key: 'a', name: '傾き $a$', min: -3, max: 3, start: 2 },
    { key: 'b', name: '切片 $b$', min: -3, max: 3, start: 1 },
  ],
  draw: ({ a, b }) => {
    const x = Math.abs(a + b) > 5 ? -2 : 0; // 段差を測る所。切片の所で測ると枠からはみ出すときは、左で測る。直線なので、段差は同じ
    const y = a * x + b;
    return <Plane x={[-5, 5]} y={[-5, 5]} label={`傾き ${n(a)}、切片 ${n(b)} の直線`} curves={[{ f: (x) => a * x + b, c: 'blue' }]} segs={[{ a: [x, y], b: [x + 1, y], c: 'red' }, { a: [x + 1, y], b: [x + 1, y + a], c: 'red' }]} points={[{ at: [0, b] }]} />;
  },
  say: ({ a, b }) => `**$y = ${a ? `${co(a)}x${term(b)}` : n(b)}$**　右へ 1 進むと、${a === 0 ? '高さは変わりません。水平な直線です。' : `${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動きます。`}$y$ 軸の ${n(b)} を通ります。`,
});
