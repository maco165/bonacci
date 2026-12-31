import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

const DATA = [8, 10, 12, 15, 25];
const MOST = 100;
const mean = (vs: number[]) => tidy(vs.reduce((s, v) => s + v, 0) / vs.length);
/** 5 個から、戻しながら 5 個を引くのを 100 回。種は、平均の標準偏差が 50 回でも 100 回でも約 2.7 になり、全部の引き方で計算した 2.67 に近いもの */
const DRAWS = (() => { const r = rand(10927); return range(1, MOST).map(() => DATA.map(() => r.pick(DATA)).sort((a, b) => a - b)); })();
const MEANS = DRAWS.map(mean);
const spread = (n: number) => { const vs = MEANS.slice(0, n); const m = mean(vs); return r1(Math.sqrt(mean(vs.map((v) => (v - m) ** 2)))); };

/** 平均 1 つが、れんが 1 つ。横は 8 から 25 まで、1 ごとに積む */
const [LEFT, WIDE, FLOOR, TALL] = [14, 18.4, 212, 8];
const X = (v: number) => r1(LEFT + (v - 8) * WIDE);
const column = (v: number) => Math.min(Math.floor(v), 24);

/** 5 個の値と、その平均 */
const Row = ({ y, name, vs, now }: { y: number; name: string; vs: number[]; now?: boolean }) => (
  <>
    <Tx x={LEFT} y={y + 17} s={name} at="start" size={13} />
    {vs.map((v, i) => (
      <g key={i}>
        <rect x={110 + i * 31} y={y} width="28" height="24" rx="4" fill={now ? C.blue : 'none'} stroke={now ? C.blue : C.soft} stroke-width="1.5" />
        <Tx x={124 + i * 31} y={y + 17} s={v} size={14} bold c={now ? 'on' : 'ink'} />
      </g>
    ))}
    <Tx x={334} y={y + 17} s={`平均 ${num(mean(vs))}`} at="end" size={14} bold c={now ? 'red' : 'ink'} />
  </>
);

export default play({
  sliders: [{ key: 'n', name: '引き直した回数', min: 1, max: MOST, start: 50, unit: '回' }],
  draw: ({ n }) => {
    const seen = MEANS.slice(0, n);
    const now = column(MEANS[n - 1]);
    return (
      <Svg h={236} label={`もとの 5 個 ${DATA.join('、')} から、戻しながら 5 個を引く。${n} 回目に引いたのは ${DRAWS[n - 1].join('、')} で、平均は ${num(MEANS[n - 1])}。下は、${n} 回分の平均を、横の数の所に 1 つずつ積んだ図。赤いのが ${n} 回目で、点線はもとの平均の 14${n > 1 ? `。平均の標準偏差は約 ${num(spread(n))}` : ''}`}>
        <Row y={4} name="もとの 5 個" vs={DATA} />
        <Row y={34} name={`${n} 回目の 5 個`} vs={DRAWS[n - 1]} now />
        <path d={`M${X(14)} 72V${FLOOR}`} stroke={C.ink} stroke-width="1.3" stroke-dasharray="4 4" />
        {range(8, 24).map((k) => {
          const count = seen.filter((v) => column(v) === k).length;
          return range(1, count).map((i) => <rect key={`${k}-${i}`} x={r1(X(k) + 0.8)} y={r1(FLOOR - i * TALL)} width={r1(WIDE - 1.6)} height={r1(TALL - 1.2)} fill={k === now && i === count ? C.red : C.blue} />);
        })}
        <path d={`M8 ${FLOOR}H334`} stroke={C.ink} stroke-width="1.5" />
        {range(8, 24, 2).map((v) => <g key={v}><path d={`M${X(v)} ${FLOOR}v4`} stroke={C.ink} /><Tx x={X(v)} y={FLOOR + 18} s={v} size={13} /></g>)}
        <Tx x={334} y={94} s={`${n} 回分の平均の`} at="end" size={13} />
        <Tx x={334} y={113} s={n > 1 ? `標準偏差 約 ${num(spread(n))}` : '標準偏差は、まだ 0'} at="end" size={14} bold />
      </Svg>
    );
  },
  say: ({ n }) => {
    const now = `コンピューターで引いた 1 つの例です。${n} 回目の平均は ${num(MEANS[n - 1])} です。`;
    if (n === 1) return `${now}もとの平均の 14 と、ちがう値になりました。回数を増やすと、平均が積もっていきます。`;
    return `${now}${n} 回分の平均の標準偏差は、約 ${num(spread(n))} です。${n < 30 ? '回数が少ないうちは、この数も動きます。' : 'これが、平均 14 の誤差の見積もりです。'}`;
  },
});
