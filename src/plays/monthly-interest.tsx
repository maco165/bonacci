import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 元の 100 に付く利息の高さを UNIT にそろえる。利率を変えても、青い棒の高さは同じ */
const [LEFT, FLOOR, UNIT, SLOT] = [38, 198, 92, 24.7];
const X = (month: number) => r1(LEFT + 1 + (month - 1) * SLOT);
/** m か月たったときの、元を 100 とした利息の合計。小数第 2 位まで。extra は、前の利息に付いた分 */
const sums = (i: number, m: number) => {
  const all = Math.round(((1 + i / 100) ** m - 1) * 10000) / 100;
  return { all, extra: tidy(all - i * m) };
};
/** 文の途中に入れる、小数第 2 位までの数。3 か月目からは丸めているので「約」を付ける */
const told = (v: number, m: number) => `${m > 2 ? '約' : ''} ${num(v)}`;

export default play({
  sliders: [
    { key: 'i', name: '1 か月の利率 (例)', min: 1, max: 5, start: 1, unit: '%' },
    { key: 'm', name: '見る月', min: 1, max: 12, start: 12, unit: 'か月目' },
  ],
  draw: ({ i, m }) => {
    const [half, top] = [FLOOR - UNIT, (month: number) => r1(FLOOR - UNIT * (1 + i / 100) ** (month - 1))];
    return (
      <Svg h={232} label={`元が 100 で、1 か月に ${i}% の利息が付く例。横が月、棒の高さがその月の利息。元の 100 に付く分は、どの月も ${i}。前の利息に付く分がその上に乗り、1 か月目は 0 で、後の月ほど大きい。${m} か月目までの利息の合計は${told(sums(i, m).all, m)}`}>
        {[[FLOOR, 0], [half, i]].map(([y, v]) => <g key={v}><path d={`M${LEFT} ${y}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={y + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {range(1, 12).map((month) => (
          <g key={month} opacity={month > m ? 0.2 : 1}>
            <rect x={X(month)} y={half} width={SLOT - 4} height={UNIT} fill={C.blue} />
            {month > 1 && <rect x={X(month)} y={top(month)} width={SLOT - 4} height={r1(half - top(month))} fill={C.red} />}
            <Tx x={r1(X(month) + SLOT / 2 - 2)} y={FLOOR + 17} s={month} size={12.5} />
          </g>
        ))}
        <path d={`M${LEFT} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        <Tx x={336} y={FLOOR + 31} s="か月目" at="end" size={12.5} />
        <Tx x={LEFT - 24} y={13} s="その月に付く利息 (元は 100)" at="start" size={13} />
        {([['red', '前の利息に付く分'], ['blue', '元の 100 に付く分']] as const).map(([c, s], k) => <g key={c}><rect x={LEFT + 6} y={23 + k * 18} width="12" height="12" rx="2" fill={C[c]} /><Tx x={LEFT + 23} y={33.5 + k * 18} s={s} at="start" size={13} halo /></g>)}
      </Svg>
    );
  },
  say: ({ i, m }) => {
    const { all, extra } = sums(i, m);
    return m === 1 ? `1 か月目の利息は、元の 100 に付く ${i} だけです。前の利息は、まだありません。`
      : `${m} か月目は、前の月までの利息も入れた${told(tidy(100 + sums(i, m - 1).all), m)} に ${i}% が付きます。${m} か月の利息は、青が ${i * m}、赤が${told(extra, m)} で、合わせて${told(all, m)} です。`;
  },
});
