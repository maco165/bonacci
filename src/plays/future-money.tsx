import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 先にもらう 100 万円。横は、いまから 20 年後まで */
const [LEFT, FLOOR, TALL, YEARS, SLOT] = [38, 190, 140, 20, 14.1];
const X = (year: number) => r1(LEFT + 1 + year * SLOT);
const Y = (v: number) => r1(FLOOR - (v / 100) * TALL);
/** t 年後の 100 万円を、いまの額に直す。小数第 1 位まで */
const now = (i: number, t: number) => Math.round(1000 / (1 + i / 100) ** t) / 10;

export default play({
  sliders: [
    { key: 't', name: 'もらうまでの年数', min: 1, max: YEARS, start: 10, unit: '年' },
    { key: 'i', name: '割り引く率 (例)', min: 0, max: 20, start: 5, unit: '%' },
  ],
  draw: ({ t, i }) => (
    <Svg h={232} label={`${t} 年後の 100 万円を、年 ${i}% で割り引く例。右の棒が ${t} 年後の 100 で、${i ? `1 年もどすごとに ${tidy(1 + i / 100)} で割って低くなり` : 'もどしても高さは変わらず'}、左の端の、いまの額は約 ${num(now(i, t))}`}>
      {range(0, 100, 50).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
      {range(0, t).map((year) => {
        const y = Y(100 / (1 + i / 100) ** (t - year));
        return <rect key={year} x={X(year)} y={y} width={SLOT - 3} height={r1(FLOOR - y)} fill={year === 0 ? C.red : C.blue} opacity={year === 0 || year === t ? 1 : 0.35} />;
      })}
      <path d={`M${LEFT} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
      <Tx x={LEFT} y={FLOOR + 17} s="いま" at="start" size={12.5} />
      {range(5, YEARS, 5).map((year) => <Tx key={year} x={r1(X(year) + (SLOT - 3) / 2)} y={FLOOR + 17} s={year} size={12.5} />)}
      <Tx x={336} y={FLOOR + 32} s="年後" at="end" size={12.5} />
      <Tx x={LEFT - 24} y={13} s="金額 (万円)" at="start" size={13} />
      <path d="M150 27H112l6-4m-6 4l6 4" fill="none" stroke={C.ink} stroke-width="1.5" />
      <Tx x={156} y={31.5} s={`1 年もどすごとに ÷ ${tidy(1 + i / 100)}`} at="start" size={13} />
    </Svg>
  ),
  say: ({ t, i }) => (i === 0 ? `割り引く率が 0% なら、${t} 年後の 100 万円も、いまの 100 万円と同じ値打ちと数えます。`
    : `年 ${i}% で割り引くと、${t} 年後の 100 万円は、いまの約 **${num(now(i, t))} 万円** に当たります。${tidy(1 + i / 100)} で、${t} 回割った額です。`),
});
