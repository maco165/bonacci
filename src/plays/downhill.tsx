import { Plane, type P2 } from '../lib/charts';
import { play } from '../lib/play';
import { num, range, tidy } from '../lib/svg';

/** 谷が 2 つある、なめらかな曲線。谷底 p と q、あいだの山の頂上 m を通る。[横の位置, 高さ] で渡す */
export const twin = (p: P2, m: P2, q: P2) => (x: number) => {
  if (x < p[0]) return p[1] + 0.7 * (p[0] - x) ** 2;
  if (x > q[0]) return q[1] + 0.7 * (x - q[0]) ** 2;
  const [a, b] = x < m[0] ? [p, m] : [m, q];
  return (a[1] + b[1]) / 2 + ((a[1] - b[1]) / 2) * Math.cos((Math.PI * (x - a[0])) / (b[0] - a[0]));
};

const [FROM, EDGE, TOP] = [5, 8, 64];
/** 割合 rate で k 歩進んだあとの x。傾きが 2x なので、1 歩で 1 − 2 × rate 倍になる */
const spot = (rate: number, k: number) => tidy(FROM * tidy(1 - 2 * rate) ** k);
/** 小数第 2 位まで。はしたがあれば「約」を付ける */
const about = (v: number) => { const s = Math.round(v * 100) / 100; return `${tidy(s - v) ? '約' : ''} **${num(s)}**`; };

export default play({
  sliders: [
    { key: 'rate', name: '割合', min: 0.1, max: 1.1, step: 0.1, start: 0.1 },
    { key: 'k', name: '進んだ回数', min: 0, max: 6, start: 3, unit: ' 回' },
  ],
  draw: ({ rate, k }) => {
    const path = range(0, k).map((i): P2 => { const x = spot(rate, i); return [x, x * x]; });
    const seen = path.filter(([, y]) => y <= TOP);
    // 1 歩は、横の矢印と、曲線までのたての点線。行き先が図の外なら、端で止める
    const legs = path.slice(1, seen.length + 1).flatMap(([x, y], i) => {
      const [u, v] = path[i];
      const to = Math.min(Math.max(x, -EDGE), EDGE);
      return [{ a: [u, v] as P2, b: [to, v] as P2, c: 'red' as const, arrow: Math.abs(to - u) > 0.7 }, ...(to === x ? [{ a: [x, v] as P2, b: [x, y] as P2, c: 'red' as const, dash: true }] : [])];
    });
    return (
      <Plane x={[-EDGE, EDGE]} y={[0, TOP]} h={230} grid={[1, 10]} xt={[[-5, '−5'], [5, '5']]} yt={[[20, '20'], [40, '40'], [60, '60']]} names={['$x$', '高さ $x^2$']} curves={[{ f: (x) => x * x, c: 'blue' }]}
        segs={legs}
        points={seen.map((at, i) => ({ at, c: i === seen.length - 1 && i === k ? 'red' : 'ink', name: i ? '' : '始め', d: [9, 8] }))}
        label={`高さが x の 2 乗のグラフ。割合 ${num(rate)} で進み、通った x は順に、およそ ${path.map(([x]) => num(Math.round(x * 100) / 100)).join(', ')}`} />
    );
  },
  say: ({ rate, k }) => {
    const x = spot(rate, k);
    if (k === 0) return `$x = 5$ から始めます。ここの傾きは 10 なので、1 歩目は、傾きの ${num(rate)} 倍の **${num(tidy(10 * rate))}** だけ左へ進みます。`;
    const so = rate < 0.5 ? '谷底に近いほど傾きが小さく、1 歩の幅も小さくなります。'
      : rate === 0.5 ? '1 歩でちょうど谷底に着きました。傾きが 0 なので、もう動きません。'
      : rate < 1 ? '谷底をとびこえながら、少しずつ近づきます。'
      : rate === 1 ? '5 と −5 を行き来するだけで、谷底に近づきません。'
      : `1 歩ごとに谷底をとびこえ、前より高い所へ出ます。${x * x > TOP ? 'もう図の外です。' : ''}`;
    return `${k} 歩進んで、$x$ は${about(x)} です。${so}`;
  },
});
