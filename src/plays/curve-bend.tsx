import { Plane, type P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';

const f = (x: number) => x ** 3 - 3 * x * x + 2;
const slope = (x: number) => 3 * x * x - 6 * x;

/** 図の中の字だけ (長さ 0 の線に、名前を付ける) */
const text = (at: P2, name: string) => ({ a: at, b: at, name });

export default play({
  sliders: [{ key: 'x', name: '接する点の $x$', min: -1, max: 3, step: 0.1, start: 0.5 }],
  draw: ({ x }) => (
    <Plane x={[-1.5, 3.5]} y={[-3, 3]} h={230} num={1}
      curves={[{ f, to: 1, c: 'red' }, { f, from: 1, c: 'blue' }, { f: (v) => f(x) + slope(x) * (v - x), c: 'ink' }]}
      segs={[text([1, 1.5], '上に凸'), text([2, -2.6], '下に凸')]}
      points={[{ at: [x, f(x)], c: x < 1 ? 'red' : x > 1 ? 'blue' : 'ink' }]}
      label={`曲線 $y = x^3 − 3x^2 + 2$ と、$x = ${n(x)}$ での接線。接線の傾きは ${n(slope(x))}`} />
  ),
  say: ({ x }) => (x === 1
    ? '傾きは **−3**。ここまで減ってきた傾きが、この先は増えていきます。曲がり方が変わる点、変曲点です。'
    : `傾きは **${n(slope(x))}**。右へ進むほど傾きが${x < 1 ? '減る' : '増える'}ので、曲線は接線の${x < 1 ? '下' : '上'}へ曲がります。${x < 1 ? '上' : '下'}に凸です。`),
});
