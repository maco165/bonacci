import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 毎年の終わりに 10 万円ずつ積む例。棒は 1 回ごとの分で、横は 30 年目に積む分まで */
const [LEFT, FLOOR, TALL, YEARS, SLOT] = [38, 190, 162, 30, 9.8];
const X = (year: number) => r1(LEFT + 2 + (year - 1) * SLOT);
const Y = (v: number) => r1(FLOOR - (v / 60) * TALL);
/** n 回目を積んだ直後の合計 (万円)。小数第 1 位まで */
const total = (n: number, i: number) => Math.round(range(1, n).reduce((s, year) => s + 10 * (1 + i / 100) ** (n - year), 0) * 10) / 10;

export default play({
  sliders: [
    { key: 'n', name: '積んだ年数', min: 1, max: YEARS, start: 20, unit: '年' },
    { key: 'i', name: '1 年に増える割合 (例)', min: 0, max: 6, start: 5, unit: '%' },
  ],
  draw: ({ n, i }) => (
    <Svg h={232} label={`毎年の終わりに 10 万円ずつ積み、1 年ごとに ${i}% 増える例。${n} 年目に積んだ直後の、1 回ごとの分を棒で並べた図。${i && n > 1 ? `1 年目に積んだ分がいちばん高く、約 ${num(r1(10 * (1 + i / 100) ** (n - 1)))} 万円。後に積んだ分ほど低くなり、いちばん後の分は 10 万円` : `どの棒も 10 万円`}`}>
      {range(0, 60, 20).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
      {range(1, n).map((year) => {
        const y = Y(10 * (1 + i / 100) ** (n - year));
        return (
          <g key={year}>
            <rect x={X(year)} y={Y(10)} width={SLOT - 1.8} height={r1(FLOOR - Y(10))} fill={C.blue} />
            {y < Y(10) && <rect x={X(year)} y={y} width={SLOT - 1.8} height={r1(Y(10) - y)} fill={C.red} />}
          </g>
        );
      })}
      <path d={`M${LEFT} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
      {[1, 10, 20, 30].map((year) => <Tx key={year} x={r1(X(year) + SLOT / 2 - 1)} y={FLOOR + 17} s={year} size={12.5} />)}
      <Tx x={336} y={FLOOR + 32} s="何年目に積んだ分か" at="end" size={12.5} />
      <Tx x={LEFT - 24} y={13} s="1 回ごとの、いまの額 (万円)" at="start" size={13} />
      {([['red', '増えた分'], ['blue', '積んだ 10 万円']] as const).map(([c, s], k) => <g key={c}><rect x={228} y={34 + k * 19} width="12" height="12" rx="2" fill={C[c]} /><Tx x={245} y={44.5 + k * 19} s={s} at="start" size={13} halo /></g>)}
    </Svg>
  ),
  say: ({ n, i }) => {
    const sum = total(n, i);
    if (!i) return `増える割合が 0% なら、合計は、積んだ ${10 * n} 万円のままです。`;
    if (n === 1) return `積んだばかりの 10 万円です。次の 2 年目に付く分は、${i}% で ${num(i / 10)} 万円です。`;
    return `${n} 年目の合計は約 ${num(sum)} 万円です。積んだ ${10 * n} 万円に、約 ${num(r1(sum - 10 * n))} 万円が付いています。次の ${n + 1} 年目に付く分は、合計の ${i}% で約 ${num(r1((sum * i) / 100))} 万円です。`;
  },
});
