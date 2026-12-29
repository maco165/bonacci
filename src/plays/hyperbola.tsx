import { Plane } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';

/** −10 の字は、曲線に重なるので付けない */
const ticks: [number, string][] = [[-5, '−5'], [5, '5'], [10, '10']];
const f = (v: number) => 12 / v;

export default play({
  switches: [{ key: 'left', name: '見る側', opts: ['$x$ が正の数', '$x$ が負の数'] }],
  sliders: [{ key: 'k', name: '長方形の横の長さ', min: 1, max: 12, start: 4 }],
  draw: ({ k, left }) => {
    const [x, y] = left ? [-k, -12 / k] : [k, 12 / k];
    return (
      <Plane x={[-14, 14]} y={[-14, 14]} grid={0} h={236} xt={ticks} yt={ticks} label={`$y = 12 ÷ x$ のグラフ。右上と左下に 1 本ずつ曲線がある。原点と、横の座標が ${n(x)} の点を向かい合うかどにした長方形`}
        curves={[{ f, from: 12 / 13, to: 13, c: 'blue' }, { f, from: -13, to: -12 / 13, c: 'blue' }]} polys={[{ at: [[0, 0], [x, 0], [x, y], [0, y]], c: 'red' }]} points={[{ at: [x, y], c: 'red' }]} />
    );
  },
  say: ({ k, left }) => {
    const [x, y] = left ? [-k, -12 / k] : [k, 12 / k];
    const exact = Number.isInteger(y * 10);
    return `$x = ${n(x)}$ のとき、${exact ? `$y = ${n(y)}$` : `$y$ は約 ${n(Math.round(y * 100) / 100)}`} です。赤い長方形の面積は、どこでも **12** です。${k >= 8 ? '細くなっても、高さは 0 になりません。' : k <= 2 ? '細くなっても、横の長さは 0 になりません。' : ''}`;
  },
});
