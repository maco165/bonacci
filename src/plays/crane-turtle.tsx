import { Plane } from '../lib/charts';
import { play } from '../lib/play';

export default play({
  sliders: [{ key: 'x', name: 'つるの数 $x$', min: 1, max: 6, start: 1, unit: '羽' }],
  draw: ({ x }) => (
    <Plane
      x={[0, 11]} y={[0, 8]} h={210} num={0} xt={[2, 4, 6, 8, 10].map((v) => [v, `${v}`])} yt={[2, 4, 6].map((v) => [v, `${v}`])}
      label={`x + y = 7 の直線と、2x + 4y = 20 の直線。印は、1 本目の直線の上の点 (${x}, ${7 - x})`}
      curves={[{ f: (v) => 7 - v, c: 'blue' }, { f: (v) => (20 - 2 * v) / 4, c: 'red' }]}
      points={[{ at: [2.7, 6.3], name: '頭が 7', c: 'face', d: [0, 4] }, { at: [8.3, 2.2], name: '足が 20 本', c: 'face', d: [0, 4] }, { at: [x, 7 - x], c: x === 4 ? 'green' : 'blue' }]}
    />
  ),
  say: ({ x }) => {
    const legs = 2 * x + 4 * (7 - x);
    return `つる ${x} 羽と亀 ${7 - x} 匹で、頭は 7。足は $2 × ${x} + 4 × ${7 - x} = ${legs}$ 本で、${legs === 20 ? '**ぴったり 20 本** です。両方に合うのは、直線の交わるここだけです。' : `20 本より ${Math.abs(legs - 20)} 本${legs > 20 ? '多い' : '少ない'}です。`}`;
  },
});
