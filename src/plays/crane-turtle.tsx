import { Plane } from '../lib/charts';
import { play } from '../lib/play';

export default play({
  sliders: [{ key: 'x', name: 'つるの数 $x$', min: 0, max: 6, start: 1, unit: '羽' }],
  draw: ({ x }) => (
    <Plane
      x={[0, 9]} y={[0, 7]} h={210} num={0} xt={[2, 4, 6, 8].map((v) => [v, `${v}`])} yt={[2, 4, 6].map((v) => [v, `${v}`])}
      label={`x + y = 6 の直線と、2x + 4y = 16 の直線。印は、1 本目の直線の上の点 (${x}, ${6 - x})`}
      curves={[{ f: (v) => 6 - v, c: 'blue' }, { f: (v) => (16 - 2 * v) / 4, c: 'red' }]}
      points={[{ at: [2.3, 5.4], name: '頭が 6', c: 'face', d: [0, 4] }, { at: [6.7, 1.9], name: '足が 16 本', c: 'face', d: [0, 4] }, { at: [x, 6 - x], c: x === 4 ? 'green' : 'blue' }]}
    />
  ),
  say: ({ x }) => {
    const legs = 2 * x + 4 * (6 - x);
    return `つる ${x} 羽と亀 ${6 - x} 匹で、頭は 6。足は $2 × ${x} + 4 × ${6 - x} = ${legs}$ 本で、${legs === 16 ? '**ぴったり 16 本** です。両方に合うのは、直線の交わるここだけです。' : `16 本より ${Math.abs(legs - 16)} 本${legs > 16 ? '多い' : '少ない'}です。`}`;
  },
});
