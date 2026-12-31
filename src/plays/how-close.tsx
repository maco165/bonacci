import { Plane, type P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { tidy } from '../lib/svg';

const [A, L, JUMP] = [2, 6, 1.5];
const [WIDE, TALL] = [3.6, 12];
/** 合う δ のうち、いちばん大きいもの。無ければ 0。kind 1 は、x = 2 の右だけ JUMP だけ高い関数 */
const best = (e: number, kind: number) => tidy(Math.max(0, e - (kind ? JUMP : 0)) / 3);
/** 図の中の字だけ */
const word = (at: P2, name: string) => ({ a: at, b: at, name });

export default play({
  sliders: [{ key: 'e', name: '高さのずれ $ε$', min: 0.3, max: 3, step: 0.3, start: 1.5 }, { key: 'd', name: '2 との差 $δ$', min: 0.1, max: 1, step: 0.1, start: 0.8 }],
  switches: [{ key: 'kind', name: '関数', opts: ['$y = 3x$', '段差のある関数'] }],
  draw: ({ e, d, kind }) => {
    const [low, high] = [(x: number) => 3 * x, (x: number) => 3 * x + (kind ? JUMP : 0)];
    // たての帯の中で、横の帯からはみ出す所。左は 2 − ε/3 まで、右は、合う δ の境目から先。g は、はみ出した側の帯の端
    const out = [{ f: low, g: () => L - e, from: A - d, to: A - e / 3 }, { f: high, g: () => L + e, from: A + best(e, kind), to: A + d }].filter(({ from, to }) => to > from + 1e-9).map((v) => ({ ...v, c: 'red' as const }));
    const holes: P2[] = kind ? [[A, low(A)], [A, high(A)]] : [[A, low(A)]];
    return (
      <Plane x={[0, WIDE]} y={[0, TALL]} h={210} grid={0} xt={[[A, n(A)]]} yt={[[L, n(L)]]} points={holes.map((at) => ({ at, open: true, c: 'blue' }))}
        fill={[{ f: () => L + e, g: () => L - e, from: 0, to: WIDE, c: 'green' }, { f: () => TALL, from: A - d, to: A + d, c: 'gold' }, ...out, ...out]}
        curves={[{ f: low, to: A, c: 'blue' }, { f: high, from: A, c: 'blue' }, ...out.map(({ f, from, to, c }) => ({ f, from, to, c }))]} segs={[word([3.25, L], '$6 ± ε$'), word([A, TALL - 0.9], '$2 ± δ$')]}
        label={`${kind ? `$x$ が 2 より小さい所では $y = 3x$、2 より大きい所では $y = 3x + ${JUMP}$ のグラフ` : '直線 $y = 3x$'}。高さ ${n(tidy(L - e))} から ${n(tidy(L + e))} までに横の帯、$x$ が ${n(tidy(A - d))} から ${n(tidy(A + d))} までにたての帯。たての帯の中のグラフは、${out.length ? '赤い所が、横の帯からはみ出している' : '全部、横の帯に入っている'}`} />
    );
  },
  say: ({ e, d, kind }) => {
    const top = best(e, kind);
    if (d <= top + 1e-9) return `$ε = ${n(e)}$ に、$δ = ${n(d)}$ は **合っています**。たての帯の中のグラフは、全部、横の帯に入っています。`;
    if (!top) return `$ε = ${n(e)}$ では、$δ$ をどれだけ小さくしても、2 のすぐ右の赤い所がはみ出します。**合う $δ$ がありません**。`;
    return `$δ = ${n(d)}$ では、赤い所が横の帯からはみ出します。$δ$ を **${n(top)} 以下** にすると、横の帯に入ります。`;
  },
});
