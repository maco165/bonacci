import { play } from '../lib/play';
import { C, Svg, Tx } from '../lib/svg';

const PEOPLE = 'ABCDE';
/** s から k 文字を選ぶ組 */
const choose = (s: string, k: number): string[] => (k ? [...s].flatMap((c, i) => choose(s.slice(i + 1), k - 1).map((rest) => c + rest)) : ['']);
/** s の並べ方 */
const orders = (s: string): string[] => (s.length < 2 ? [s] : [...s].flatMap((c) => orders(s.replace(c, '')).map((rest) => c + rest)));

/** 1 行に、同じ顔ぶれの並べ方を全部置く */
export default play({
  sliders: [{ key: 'n', name: '人数', min: 3, max: 5, start: 5, unit: '人' }],
  switches: [{ key: 'k', name: '選ぶ人数', opts: ['2 人', '3 人'], start: 1 }],
  draw: ({ n, k }) => {
    const rows = choose(PEOPLE.slice(0, n), k + 2);
    const wide = k ? 40 : 60;
    const left = k ? 98 : 150;
    return (
      <Svg h={238} label={`${n} 人から ${k + 2} 人を選んで並べた表。顔ぶれは ${rows.length} 組で、どの行にも並べ方が ${orders(rows[0]).length} 通り並ぶ。${rows.map((row) => orders(row).join('、')).join('。')}`}>
        <Tx x={left - 58} y={14} s="顔ぶれ" size={13} c="soft" /><Tx x={left - 20} y={14} s="並べ方" at="start" size={13} c="soft" />
        {rows.map((row, i) => (
          <g key={row}>
            <rect x={left - 24} y={22 + i * 21.5} width={orders(row).length * wide + 8} height="19" rx="4" fill={C.blue} fill-opacity=".14" />
            <rect x={left - 82} y={22 + i * 21.5} width="48" height="19" rx="4" fill={C.red} fill-opacity=".2" />
            <Tx x={left - 58} y={36.5 + i * 21.5} s={row} size={13} bold c="red" />
            {orders(row).map((s, m) => <Tx key={s} x={left + m * wide} y={36.5 + i * 21.5} s={s} size={13} />)}
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ n, k }) => {
    const [line, same] = k ? [`${n} × ${n - 1} × ${n - 2}`, 6] : [`${n} × ${n - 1}`, 2];
    const all = n * (n - 1) * (k ? n - 2 : 1);
    return `並べ方は、$${line} = ${all}$ 通り。同じ顔ぶれが ${same} 回ずつ出るので、選び方は $${all} ÷ ${same} = ${all / same}$ 通りです。`;
  },
});
