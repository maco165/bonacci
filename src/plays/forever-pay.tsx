import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 毎年 5 万円を年 5% で割り引いて、1 年後の分から n 年分まで足した合計 (万円)。いつまでも足すと 100 に近づく */
const upTo = (n: number) => 100 * (1 - 1.05 ** -n);
const [LEFT, FLOOR, WIDE, TALL] = [44, 192, 2.8, 140];
const X = (n: number) => r1(LEFT + n * WIDE);
const Y = (v: number) => r1(FLOOR - (v / 100) * TALL);
/** a 年目から b 年目までの、合計の階段の、上の道 */
const stairs = (a: number, b: number) => range(a, b).map((t) => `V${Y(upTo(t))}H${X(t)}`).join('');
/** ある年に足した分の額 (万円)。小さい数も 0 と読まれないように、小数第 2 位まで */
const added = (n: number) => num(Math.round((5 / 1.05 ** n) * 100) / 100);

export default play({
  sliders: [{ key: 'n', name: '足す年数', min: 1, max: 100, start: 30, unit: '年分' }],
  draw: ({ n }) => {
    const sum = r1(upTo(n));
    return (
      <Svg h={232} label={`毎年 5 万円を年 5% で割り引き、1 年後の分から順に足した合計の図。横が年数、縦が合計。${n} 年分の合計は約 ${num(sum)} 万円。高さ 100 万円の点線まで、残りは約 ${num(r1(100 - sum))} 万円。先の年ほど、足した分を表す濃い所がうすくなり、階段は点線に近づくが、超えない`}>
        <Tx x={14} y={15} s={`${n} 年分の合計 約 ${num(sum)} 万円`} at="start" size={15} c="blue" bold />
        <Tx x={334} y={15} s={`残り 約 ${num(r1(100 - sum))}`} at="end" size={15} c="red" bold />
        {n < 100 && <path d={`M${X(n)} ${Y(upTo(n))}${stairs(n + 1, 100)}`} fill="none" stroke={C.soft} stroke-width="1.5" />}
        <path d={`M${LEFT} ${FLOOR}${stairs(1, n)}V${FLOOR}z`} fill={C.blue} opacity="0.22" />
        <path d={range(1, n).map((t) => `M${X(t - 1)} ${Y(upTo(t - 1))}V${Y(upTo(t))}h${WIDE}V${Y(upTo(t - 1))}z`).join('')} fill={C.blue} />
        <path d={`M${LEFT} ${Y(100)}H334`} stroke={C.red} stroke-width="1.5" stroke-dasharray="5 4" />
        <path d={`M${X(n) + 5} ${Y(upTo(n))}V${Y(100)}m-3.5 0h7M${X(n) + 1.5} ${Y(upTo(n))}h7`} fill="none" stroke={C.red} stroke-width="2.5" />
        <path d={`M${LEFT} ${Y(100) - 8}V${FLOOR}H334`} fill="none" stroke={C.ink} stroke-width="1.5" />
        {[0, 50, 100].map((v) => <g key={v}><path d={`M${LEFT - 4} ${Y(v)}h4`} stroke={C.ink} /><Tx x={LEFT - 8} y={Y(v) + 4.5} s={v} at="end" size={13} /></g>)}
        <Tx x={14} y={37} s="合計 (万円)" at="start" size={13} />
        {range(20, 100, 20).map((t) => <g key={t}><path d={`M${X(t)} ${FLOOR}v4`} stroke={C.ink} /><Tx x={X(t)} y={FLOOR + 18} s={t} size={13} /></g>)}
        <Tx x={334} y={FLOOR + 35} s="足した年数" at="end" size={13} />
        <Tx x={330} y={FLOOR - 10} s="濃い所は、その年に足した分" at="end" size={13} />
      </Svg>
    );
  },
  say: ({ n }) => {
    const sum = r1(upTo(n));
    return `${n} 年後の 5 万円は、いまの額では約 ${added(n)} 万円です。${n === 1 ? 'この先の分' : `ここまでの合計は約 **${num(sum)} 万円** で、この先の分`}をいつまで足しても、残りの約 ${num(r1(100 - sum))} 万円を超えません。`;
  },
});
