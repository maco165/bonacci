import { Plane } from '../lib/charts';
import { co, mat, n, term } from '../lib/drill';
import { play } from '../lib/play';

/** 3x + 4y = 11 から、x + 2y = 5 の k 倍を引いた式。k がいくつでも、点 (1, 2) を通る */
const left = (k: number) => [3 - k, 4 - 2 * k, 11 - 5 * k];

export default play({
  sliders: [{ key: 'k', name: '2 行目から、1 行目の何倍を引くか', min: 0, max: 3, step: 0.5, start: 1, unit: '倍' }],
  draw: ({ k }) => {
    const [a, b, c] = left(k);
    const s = Math.hypot(a, b);
    return (
      <Plane x={[-2.4, 5.4]} y={[-0.8, 4.4]} num={1}
        curves={[
          { f: (x) => (11 - 3 * x) / 4, c: 'soft', dash: true },
          { f: (x) => (5 - x) / 2, c: 'blue' },
          { p: (t) => [1 + (b * t) / s, 2 - (a * t) / s], t: [-6, 6], c: 'red' },
        ]}
        points={[{ at: [1, 2], c: 'ink' }]}
        label={`点 $(1, 2)$ で交わる 2 本の直線。青は 1 行目の $x + 2y = 5$、赤は 2 行目の $${a ? co(a) + 'x' + term(b, 'y') : co(b) + 'y'} = ${n(c)}$。点線は、はじめの $3x + 4y = 11$`} />
    );
  },
  say: ({ k }) => {
    const m = `行列は $${mat([[1, 2, 5], left(k)])}$ です。`;
    if (k === 0) return `はじめの${m}青が 1 行目、赤が 2 行目の直線で、交わる点 $(1, 2)$ が解です。`;
    if (k === 2) return `${m}$y$ が消えて、赤は $x = 1$ のたての線になりました。交わる点は、$(1, 2)$ のままです。`;
    if (k === 3) return `${m}$x$ が消えて、赤は $y = 2$ の横の線になりました。交わる点は、$(1, 2)$ のままです。`;
    return `${m}赤い直線の向きは変わりましたが、交わる点は $(1, 2)$ のままです。`;
  },
});
