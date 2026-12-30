import { Plane } from '../lib/charts';
import { expr, n } from '../lib/drill';
import { play } from '../lib/play';

/** x 軸と交わる所の、軸 x = 1 からの幅 */
const half = (k: number) => Math.sqrt(-k);

export default play({
  sliders: [
    { key: 'x', name: '点の場所 $x$', min: -2, max: 4, step: 0.5, start: 1 },
    { key: 'k', name: 'グラフの底の高さ', min: -4, max: 1, start: -4 },
  ],
  draw: ({ x, k }) => {
    const f = (v: number) => (v - 1) ** 2 + k;
    const w = k < 0 ? half(k) : 0;
    return (
      <Plane x={[-3, 5]} y={[-5, 10]} h={235} num={1} yt={[[5, '5'], [-5, '−5']]}
        label={`頂点が点 (1, ${n(k)}) で、上に開いた放物線。${k < 0 ? 'x 軸より下の部分と、その真上の x 軸が赤い' : k ? 'x 軸より上にあり、x 軸と出会わない' : 'x 軸と 1 で接する'}`}
        curves={[{ f, c: 'blue' }, ...(w ? [{ f, from: 1 - w, to: 1 + w, c: 'red' as const }, { f: () => 0, from: 1 - w, to: 1 + w, c: 'red' as const }] : [])]}
        segs={[{ a: [x, 0], b: [x, f(x)], dash: true, c: f(x) < 0 ? 'red' : 'blue' }]}
        points={[{ at: [x, f(x)], c: f(x) < 0 ? 'red' : 'blue' }]} />
    );
  },
  say: ({ x, k }) => {
    const y = (x - 1) ** 2 + k;
    const here = y === 0 ? 'グラフは、ちょうど $x$ 軸と出会っています。' : `グラフは $x$ 軸より${y < 0 ? '下' : '上'}です。`;
    const [a, b] = [1 - half(Math.min(k, 0)), 1 + half(Math.min(k, 0))].map((v) => `${Number.isInteger(v) ? '' : '約 '}${n(Math.round(v * 10) / 10)}`);
    return `**$y = ${expr([1, -2, 1 + k])}$**　$x = ${n(x)}$ で $y = ${n(y)}$。${here}${k < 0 ? `$y < 0$ になるのは、${a} から ${b} までの間です。` : '$y < 0$ になる所は、どこにもありません。'}`;
  },
});
