import { Plane } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { range, tidy } from '../lib/svg';

const fact = (k: number): number => (k < 2 ? 1 : k * fact(k - 1));
const TERMS = ['x', '− {x^3|6}', '+ {x^5|120}', '− {x^7|5040}', '+ {x^9|362880}'];
/** はじめの m 項の和 */
const sum = (m: number) => (x: number) => range(0, m - 1).reduce((s, k) => s + ((-1) ** k * x ** (2 * k + 1)) / fact(2 * k + 1), 0);
/** sin x とのずれが 0.1 より小さい幅。0.1 きざみで調べる */
const reach = (m: number) => {
  let x = 0;
  while (Math.abs(sum(m)(x + 0.1) - Math.sin(x + 0.1)) < 0.1) x = tidy(x + 0.1);
  return x;
};
const WIDE = TERMS.map((_, i) => reach(i + 1));
const TOP = 2.5;

export default play({
  sliders: [{ key: 'm', name: '項の数', min: 1, max: TERMS.length, start: 2, unit: 'つ' }],
  draw: ({ m }) => (
    <Plane x={[-7, 7]} y={[-TOP, TOP]} h={200} grid={0} xt={[-4, -2, 2, 4].map((v) => [v, n(v)])} yt={[[1, '1']]}
      fill={[{ f: () => TOP, g: () => -TOP, from: -WIDE[m - 1], to: WIDE[m - 1], c: 'green' }]} curves={[{ f: Math.sin, c: 'ink', dash: true }, { f: sum(m), c: 'blue' }]}
      label={`点線は $sin x$ のグラフ。実線は、項を ${m} つまで足した式のグラフ。$x$ が ${n(-WIDE[m - 1])} から ${n(WIDE[m - 1])} までの緑の帯の中では、2 つのずれが 0.1 より小さい`} />
  ),
  say: ({ m }) => `実線は $y = ${TERMS.slice(0, m).join(' ')}$ です。${m === 1 ? '0 での接線です。' : ''}**${n(-WIDE[m - 1])} から ${n(WIDE[m - 1])}** までの緑の帯では、点線の $sin x$ とのずれが 0.1 より小さくなります。`,
});
