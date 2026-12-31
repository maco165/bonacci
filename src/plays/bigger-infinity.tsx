import { gcd } from '../lib/drill';
import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 1 行が 1 つの小数の、小数点より下の数字。順に 1/2、1/3、√2 − 1、円周率 − 3、1/7、e − 2、(√5 − 1)/2、√3 − 1 を、小数第 8 位で切ったもの */
const NUMS = ['50000000', '33333333', '41421356', '14159265', '14285714', '71828182', '61803398', '73205080'];
/** 同じ 8 つの、別の並べ方 */
const TABLES = [NUMS, [6, 0, 5, 1, 7, 4, 2, 3].map((i) => NUMS[i])];

/** 見た数字と、必ずちがう数字。9 と 0 は使わない (0.4999… と 0.5 のように、同じ数の 2 通りの書き方にしないため) */
export const other = (digit: string) => (digit === '5' ? '6' : '5');
/** n 番目の数の小数第 n 位を見て作る、もれる数の数字 */
export const missed = (rows: string[]) => rows.map((row, i) => other(row[i])).join('');
/** 表を言葉で */
export const listed = (rows: string[]) => rows.map((row, i) => `${i + 1} 番目 0.${row}…`).join('、');

const [COL, ROW] = [22, 22];
/** 小数を上から順に並べた表。upto 行目まで、見る数字に印を付け、下にもれる数を書く。upto が無ければ、表だけ */
export function Listing({ rows, upto, label }: { rows: string[]; upto?: number; label: string }) {
  const size = rows[0].length;
  const x = (j: number) => 97 + j * COL;
  const y = (i: number) => 20 + i * ROW;
  const made = missed(rows);
  const foot = y(rows.length) + 12;
  return (
    <Svg w={upto === undefined ? x(size) + 14 : 340} h={upto === undefined ? y(rows.length) - 8 : foot + 12} label={label}>
      {rows.map((row, i) => (
        <g key={i}>
          {upto !== undefined && i < upto && <rect x={x(i) - 10} y={y(i) - 16} width="20" height="20" rx="4" fill={C.red} fill-opacity="0.18" stroke={C.red} stroke-width={i === upto - 1 ? 2 : 0} />}
          <Tx x={8} y={y(i)} s={`${i + 1} 番目`} at="start" />
          <Tx x={86} y={y(i)} s="0." at="end" size={17} />
          {[...row].map((d, j) => <Tx key={j} x={x(j)} y={y(i)} s={d} size={17} bold={upto !== undefined && i === j && i < upto} c={upto !== undefined && i === j && i < upto ? 'red' : 'ink'} />)}
          <Tx x={x(size) + 2} y={y(i)} s="…" size={17} />
          {upto !== undefined && i < upto && <Tx x={312} y={y(i)} s={`${row[i]} → ${made[i]}`} c="red" bold={i === upto - 1} />}
        </g>
      ))}
      {upto !== undefined && (
        <>
          <path d={`M8 ${foot - 22}H332`} stroke={C.line} stroke-width="1.500" />
          <Tx x={8} y={foot} s="もれる数" at="start" bold c="red" />
          <Tx x={86} y={foot} s="0." at="end" size={17} bold c="red" />
          {range(0, size - 1).map((j) => (j < upto ? <Tx key={j} x={x(j)} y={foot} s={made[j]} size={17} bold c="red" /> : <rect key={j} x={x(j) - 6} y={foot - 12} width="12" height="13" rx="2" fill="none" stroke={C.soft} stroke-width="1" />))}
          <Tx x={x(size) + 2} y={foot} s="…" size={17} c="red" />
        </>
      )}
    </Svg>
  );
}

/** 正の分数を、分子と分母の和が小さい順に、1 段ずつ並べた図。skip なら、前に出た数と同じ分数を、うすい字にする */
export function Fractions({ last, skip }: { last: number; skip?: boolean }) {
  const lines = range(2, last).map((sum) => range(1, sum - 1).map((a) => [a, sum - a]));
  return (
    <Svg w={Math.max(230, 96 + lines.length * 46)} h={lines.length * 27 + 10} label={`正の分数を、分子と分母の和が小さい順に並べた図。${lines.map((line, i) => `和が ${i + 2} の段は ${line.map(([a, b]) => `${a}/${b}`).join('、')}`).join('。')}`}>
      {lines.map((line, i) => (
        <g key={i}>
          <Tx x={8} y={22 + i * 27} s={`和が ${i + 2}`} at="start" size={13} c="soft" />
          {line.map(([a, b], j) => <Tx key={j} x={90 + j * 46} y={22 + i * 27} s={`${a}/${b}`} size={16} bold={!(skip && gcd(a, b) > 1)} c={skip && gcd(a, b) > 1 ? 'soft' : 'ink'} />)}
        </g>
      ))}
    </Svg>
  );
}

export default play({
  switches: [{ key: 'order', name: '並べ方', opts: ['始めの順', '順番を変える'] }],
  sliders: [{ key: 'n', name: '見る数', min: 1, max: 8, start: 6, fmt: (v) => `${v} 番目まで` }],
  draw: ({ order, n }) => {
    const rows = TABLES[order];
    return <Listing rows={rows} upto={n} label={`0 と 1 の間の小数を並べた表。${listed(rows)}。${n} 番目までの、印の数字を変えて作った数は 0.${missed(rows).slice(0, n)}…`} />;
  },
  say: ({ order, n }) => {
    const rows = TABLES[order];
    const [seen, put] = [rows[n - 1][n - 1], missed(rows)[n - 1]];
    return `${n} 番目の数の小数第 ${n} 位は ${seen} なので、${put} にします。作った数は、${n === 1 ? '1 番目の数と、小数第 1 位がちがいます。' : n === 2 ? '1 番目とも 2 番目ともちがいます。' : `1 番目から ${n} 番目までの、**どの数ともちがいます**。`}`;
  },
});
