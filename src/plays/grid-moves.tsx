import { Plane, type P2 } from '../lib/charts';
import { mat, n } from '../lib/drill';
import { play } from '../lib/play';

const point = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;

/** 1 列目は (2, 0) のまま。つまみで、2 列目を動かす */
export default play({
  sliders: [
    { key: 'p', name: '2 列目の、上の数', min: -2, max: 2, step: 0.5, start: 1 },
    { key: 'q', name: '2 列目の、下の数', min: -2, max: 2, step: 0.5, start: 1 },
  ],
  draw: ({ p, q }) => {
    const square: P2[] = [[0, 0], [2, 0], [2 + p, q], [p, q]];
    return (
      <Plane x={[-4.4, 4.4]} y={[-2.4, 2.4]} num={1} warp={[[2, p], [0, q]]}
        polys={[{ at: [[0, 0], [1, 0], [1, 1], [0, 1]], c: 'soft' }, { at: square, c: 'gold' }]}
        segs={[{ a: [0, 0], b: [2, 0], c: 'blue', arrow: true }, { a: [0, 0], b: [p, q], c: 'red', arrow: true }]}
        label={`行列 $${mat([[2, p], [0, q]])}$ で動かしたます目。原点から、青い矢印が $(2, 0)$ へ、赤い矢印が $${point([p, q])}$ へ伸びる。1 辺が 1 の正方形の角は、${square.map((v) => `$${point(v)}$`).join('、')} へ動く`} />
    );
  },
  say: ({ p, q }) => `$A = ${mat([[2, p], [0, q]])}$ です。$(0, 1)$ は、2 列目の $${point([p, q])}$ へ動きます。${q === 0 ? '正方形はつぶれ、ます目の線は 1 本に重なります。' : `灰色の正方形は、${p === 0 ? (Math.abs(q) === 2 ? '1 辺が 2 倍の正方形' : '長方形') : '平行四辺形'}になります。${q < 0 ? '赤い矢印が下を向くので、裏返しです。' : ''}`}`,
});
