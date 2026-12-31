import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 1 時間を分ける数。どれも、1 区切りがちょうど何分かになる */
const CUTS = [3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
/** 1 時間に、平均 2 件。帯に描くのは、2 件来た 1 つの例 (始まりからの分) */
const MEAN = 2;
const CALLS = [14, 43];
/** グラフに描く件数は、7 件まで */
const MOST = 7;
const [LEFT, WIDE, FLOOR, TALL, SLOT] = [10, 320, 204, 262, 40];
const X = (k: number) => LEFT + SLOT * (k + 0.5);
const Y = (p: number) => r1(FLOOR - p * TALL);
/** 0 件の確率から始めて、次の件数への倍率を順に掛ける */
const chain = (none: number, times: (k: number) => number) => range(1, MOST).reduce((all, k) => [...all, all[k - 1] * times(k)], [none]);
/** n 個の区切りのうち、k 個に電話が入る確率 (二項分布) */
const cut = (n: number) => chain((1 - MEAN / n) ** n, (k) => (k > n ? 0 : ((n - k + 1) / k) * (MEAN / (n - MEAN))));
/** 限りなく細かく区切ったときの確率 (ポアソン分布) */
const LIMIT = chain(Math.exp(-MEAN), (k) => MEAN / k);
const list = (ps: number[]) => ps.map((p) => p.toFixed(3)).join('、');

export default play({
  sliders: [{ key: 'i', name: '1 時間を分ける数', min: 0, max: CUTS.length - 1, start: 3, fmt: (i) => `${CUTS[i]} 等分` }],
  draw: ({ i }) => {
    const n = CUTS[i];
    const bars = cut(n);
    const wide = WIDE / n;
    const gap = n > 20 ? 0.8 : 1.6;
    return (
      <Svg h={228} label={`上は、1 時間を ${n} 等分した帯。平均は 2 件で、この例では 2 つの区切りに電話が来ている。下は、1 時間に来る件数ごとの確率のグラフ。青い棒は、区切って数えた確率で、0 件から順に ${list(bars)}。赤い点はポアソン分布で、0 件から順に ${list(LIMIT)}`}>
        <Tx x={LEFT} y={16} s={`1 時間を ${n} 等分 (${60 / n} 分ずつ)`} at="start" size={14} bold />
        <Tx x={LEFT + WIDE} y={16} s="赤は、電話が来た例" at="end" size={12} c="soft" />
        {range(0, n - 1).map((k) => {
          const hit = CALLS.some((t) => Math.floor((t * n) / 60) === k);
          return <rect key={k} x={r1(LEFT + k * wide + gap / 2)} y="24" width={r1(wide - gap)} height="20" fill={hit ? C.red : C.blue} fill-opacity={hit ? 1 : 0.28} />;
        })}
        <rect x="148" y="57" width="12" height="12" rx="2" fill={C.blue} /><Tx x={165} y={67.5} s="区切って数えた確率" at="start" size={12.5} />
        <circle cx="154" cy="82" r="5" fill={C.red} /><Tx x={165} y={86.5} s="ポアソン分布" at="start" size={12.5} />
        {bars.map((p, k) => p > 0.0005 && <rect key={k} x={X(k) - 13} y={Y(p)} width="26" height={r1(FLOOR - Y(p))} fill={C.blue} />)}
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {LIMIT.map((p, k) => <circle key={k} cx={X(k)} cy={Y(p)} r="5.5" fill={C.red} stroke={C.face} stroke-width="1.5" />)}
        {bars.map((_, k) => <Tx key={k} x={X(k)} y={FLOOR + 17} s={`${k} 件`} size={12.5} />)}
      </Svg>
    );
  },
  say: ({ i }) => {
    const n = CUTS[i];
    const none = `1 件も来ない確率は、約 ${cut(n)[0].toFixed(3)} です。`;
    if (n === 60) return `1 分ずつに分けると、${none}ポアソン分布の 0.135 に近く、ほかの棒も赤い点とほぼ重なります。`;
    return `1 区切りで来る確率を $${fr(MEAN, n)}$ とすると、${none}${n > 6 ? 'ポアソン分布の 0.135 に近づいてきました。' : '区切りが粗いと、1 区切りに 2 件来る場合を数えられず、赤い点と合いません。'}`;
  },
});
