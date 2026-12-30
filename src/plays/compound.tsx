import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx, type Color } from '../lib/svg';

const [LEFT, FLOOR, TALL, YEARS, WIDE] = [38, 198, 184, 30, 9.6];
const Y = (v: number) => r1(FLOOR - (v / 600) * TALL);
/** 元が 100 のときの、t 年後の複利の額 */
const grown = (t: number, i: number) => 100 * (1 + i / 100) ** t;
/** 文に書く数。小数第 2 位までなので、3 年後からは「約」を付ける。extra は、利息に付いた利息 */
const told = (t: number, i: number) => {
  const all = Math.round(grown(t, i) * 100) / 100;
  return { about: t > 2 ? '約' : '', all: num(all), extra: num(all - 100 - i * t) };
};

export default play({
  sliders: [
    { key: 't', name: '年数', min: 0, max: YEARS, start: 20, unit: '年' },
    { key: 'i', name: '年の利率 (例)', min: 1, max: 6, start: 5, unit: '%' },
  ],
  draw: ({ t, i }) => (
    <Svg h={232} label={`元が 100、年 ${i}% の複利の例。${t} 年後の棒の高さは${told(t, i).about} ${told(t, i).all} で、元に付いた利息 ${i * t} と、利息に付いた利息 ${told(t, i).extra} が、元の 100 の上に積まれている`}>
      {range(0, 600, 200).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
      {range(0, YEARS).map((y) => {
        const x = r1(LEFT + 1 + y * WIDE);
        const part = (from: number, to: number, c: Color) => to > from && <rect x={x} y={Y(to)} width={WIDE - 1.6} height={r1(Y(from) - Y(to))} fill={C[c]} />;
        return <g key={y} opacity={y > t ? 0.2 : 1}>{part(0, 100, 'soft')}{part(100, 100 + i * y, 'blue')}{part(100 + i * y, grown(y, i), 'red')}</g>;
      })}
      <path d={`M${LEFT} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
      {range(0, YEARS, 10).map((y) => <Tx key={y} x={r1(LEFT + 1 + (y + 0.5) * WIDE - 0.8)} y={FLOOR + 17} s={y} size={12.5} />)}
      <Tx x={336} y={FLOOR + 31} s="年数" at="end" size={12.5} />
      {([['red', '利息に付いた利息'], ['blue', '元に付いた利息'], ['soft', '元の 100']] as [Color, string][]).map(([c, s], k) => <g key={c}><rect x={LEFT + 10} y={23 + k * 18} width="12" height="12" fill={C[c]} /><Tx x={LEFT + 28} y={33.5 + k * 18} s={s} at="start" size={13} halo /></g>)}
    </Svg>
  ),
  say: ({ t, i }) => {
    const { about, all, extra } = told(t, i);
    return t === 0 ? 'まだ利息は付いていません。年数のつまみを右へ動かすと、棒が増えます。'
      : `${t} 年後は${about} **${all}** です。元の 100 に、元に付いた利息 ${i * t} と、利息に付いた利息 ${extra} を足した数です。`;
  },
});
