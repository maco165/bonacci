import { Plane } from '../lib/charts';
import { play } from '../lib/play';
import { num, tidy } from '../lib/svg';

const f = (x: number) => 0.5 * x * x;

export default play({
  sliders: [{ key: 'h', name: '時間の幅 $h$', min: 0, max: 3, step: 0.1, start: 2, unit: '秒' }],
  draw: ({ h }) => {
    const m = h ? (f(1 + h) - f(1)) / h : 1;
    return <Plane x={[0, 5]} y={[0, 9]} h={240} grid={1} num={5} names={['秒', 'm']} xt={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} label={`時間と、進んだ道のりの曲線。1 秒の点${h ? `と、${num(tidy(1 + h))} 秒の点を結ぶ直線` : 'での接線'}の傾きは ${num(tidy(m))}`} curves={[{ f, c: 'blue' }, { f: (x) => f(1) + m * (x - 1), c: 'red' }]} points={[{ at: [1, f(1)] }, { at: [1 + h, f(1 + h)] }]} />;
  },
  say: ({ h }) => (h ? `1 秒から ${num(tidy(1 + h))} 秒までの平均の速さは、秒速 **${num(tidy((f(1 + h) - f(1)) / h))} m**。幅 $h$ を縮めると、どんな値に近づくでしょう。` : '幅を 0 に近づけた先が、1 秒の瞬間の速さ、秒速 **1 m** です。赤い線は、曲線にそう接線になりました。'),
});
