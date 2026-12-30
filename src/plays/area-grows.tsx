import { Plane } from '../lib/charts';
import { play } from '../lib/play';
import { num, tidy } from '../lib/svg';

const f = (t: number) => 3 * t * t;

export default play({
  sliders: [
    { key: 'x', name: '右の端 $x$', min: 1, max: 2, step: 0.5, start: 2 },
    { key: 'h', name: '広げる幅 $h$', min: 0, max: 1, step: 0.1, start: 0.5 },
  ],
  draw: ({ x, h }) => (
    <Plane x={[0, 3]} y={[0, 28]} h={230} grid={[1, 5]} xt={[[1, '1'], [2, '2'], [3, '3']]} yt={[[10, '10'], [20, '20']]} label={`$y = 3x^2$ のグラフ。0 から ${num(x)} までの面積が青、そこから ${num(h)} だけ広げた分が赤`} curves={[{ f, c: 'blue' }]} fill={[{ f, from: 0, to: x }, { f, from: x, to: x + h, c: 'red' }]} segs={[{ a: [x, 0], b: [x, f(x)], c: 'red' }, { a: [x, f(x)], b: [x + h, f(x)], c: 'red', dash: true }]} points={[{ at: [x, f(x)], name: `高さ ${num(f(x))}`, d: [-8, -6] }]} />
  ),
  say: ({ x, h }) => (h ? `増えた赤い面積は ${num((x + h) ** 3 - x ** 3)}。幅 ${num(h)} で割ると **${num(tidy(((x + h) ** 3 - x ** 3) / h))}** です。$h$ を縮めると、帯の左の端の高さ ${num(f(x))} に近づきます。` : `幅を 0 に近づけると、面積の増え方は **${num(f(x))}** になります。その場所の高さ $3 × ${num(x)}^2$ と同じです。`),
});
