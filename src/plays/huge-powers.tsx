import { play } from '../lib/play';
import { polar } from '../lib/shapes';
import { range } from '../lib/svg';
import { Web, type Dot, type Link } from '../lib/web';

/** a を k 回掛けた数を、m で割った余り */
export const power = (a: number, k: number, m: number) => {
  let v = 1 % m;
  for (let i = 0; i < k; i++) v = (v * a) % m;
  return v;
};
/** 1 から p − 1 までの数を、上から右まわりに並べた輪 */
export const ring = (p: number): Dot[] => range(1, p - 1).map((v) => ({ name: `${v}`, at: polar([0, 0], 1, 90 - ((v - 1) * 360) / (p - 1)) }));
/** それぞれの数から、a を掛けて p で割った余りへ向かう矢印 */
export const turns = (a: number, p: number): Link[] => range(1, p - 1).map((v) => ({ a: v - 1, b: ((v * a) % p) - 1 }));

export default play({
  sliders: [
    { key: 'a', name: '掛ける数', min: 2, max: 6, start: 3 },
    { key: 'n', name: '掛ける回数', min: 1, max: 100, start: 100, unit: '回' },
  ],
  draw: ({ a, n }) => {
    const here = power(a, n, 7);
    // 1 から出て、n 回までに通った矢印
    const passed = range(0, Math.min(n, 6) - 1).map((k) => power(a, k, 7));
    return (
      <Web
        arrow
        dots={ring(7).map((d, i) => ({ ...d, sub: i ? undefined : '始め', c: i + 1 === here ? 'red' : undefined }))}
        links={turns(a, 7).map((l) => (passed.includes(l.a + 1) ? { ...l, c: 'blue' } : l))}
        label={`1 から 6 までの数を輪に並べ、${a} を掛けて 7 で割った余りへ、矢印を引いた図。1 から出て、矢印を ${n} 回進んだ所は ${here}`}
      />
    );
  },
  say: ({ a, n }) => {
    const [round, rest, here] = [Math.floor(n / 6), n % 6, power(a, n, 7)];
    if (!round) return `1 から出て、${a} を掛けるたびに、7 で割った余りへ矢印を 1 つ進みます。${n} 回進んだ所は **${here}** です。`;
    if (n === 6) return `7 で割った余りは、6 回進むと **1** に戻ります。ここから先は、同じ道をくり返します。`;
    if (!rest) return `7 で割った余りは、6 回進むたびに 1 に戻ります。$${n} = 6 × ${round}$ なので、${n} 回進んだ所も **1** です。`;
    return `7 で割った余りは、6 回進むたびに 1 に戻ります。$${n} = 6 × ${round} + ${rest}$ なので、${n} 回進んだ所は、${rest} 回目と同じ **${here}** です。`;
  },
});
