import { Plane } from '../lib/charts';
import { mat, n } from '../lib/drill';
import { play } from '../lib/play';

/** [1 t; t 1] で動かしたます目。t = 1 で、青と赤の矢印の先が重なる */
export default play({
  sliders: [{ key: 't', name: '右上と左下の数 $t$', min: 0, max: 1, step: 0.1, start: 0.5 }],
  draw: ({ t }) => (
    <Plane x={[-3.4, 3.4]} y={[-1.8, 2.4]} num={1} warp={[[1, t], [t, 1]]}
      polys={[{ at: [[0, 0], [1, 0], [1, 1], [0, 1]], c: 'soft' }, { at: [[0, 0], [1, t], [1 + t, 1 + t], [t, 1]], c: 'gold' }]}
      segs={[{ a: [0, 0], b: [1, t], c: 'blue', arrow: true }, { a: [0, 0], b: [t, 1], c: 'red', arrow: true }]}
      label={`行列 $${mat([[1, t], [t, 1]])}$ で動かしたます目。原点から、青い矢印が $(1, ${n(t)})$ へ、赤い矢印が $(${n(t)}, 1)$ へ伸びる。黄色は、1 辺が 1 の灰色の正方形の行き先`} />
  ),
  say: ({ t }) => {
    const det = `$A = ${mat([[1, t], [t, 1]])}$ の行列式は $1 × 1 − ${n(t)} × ${n(t)} = ${n(1 - t * t)}$ です。`;
    if (t === 0) return `${det}どの点も動きません。`;
    if (t === 1) return `${det}$(1, 0)$ と $(0, 1)$ が、同じ点 $(1, 1)$ に重なりました。どちらに戻すかを決められないので、元に戻せません。`;
    return `${det}ます目は細くなりましたが、ちがう点は、ちがう点へ動いています。だから、元に戻せます。`;
  },
});
