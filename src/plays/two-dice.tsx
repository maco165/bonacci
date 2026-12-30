import { reduce } from '../lib/drill';
import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const FACES = range(1, 6);
/** 和が s になる出方の数 */
const count = (s: number) => FACES.filter((a) => FACES.includes(s - a)).length;

export default play({
  sliders: [{ key: 's', name: '目の和', min: 2, max: 12, start: 7 }],
  draw: ({ s }) => {
    const [cell, left, top] = [29, 40, 44];
    return (
      <Svg h={228} label={`縦に大のさいころ、横に小のさいころの目を並べた表。和が ${s} になるますは、斜めに ${count(s)} つ並ぶ。右は、和ごとのますの数の棒グラフ`}>
        <Tx x={left + cell * 3} y={14} s="小の目" size={13} c="soft" />{[...'大の目'].map((s, i) => <Tx key={s} x={9} y={top + cell * 3 - 10 + i * 15} s={s} size={13} c="soft" />)}
        {FACES.map((v) => <g key={v}><Tx x={left + (v - 0.5) * cell} y={36} s={v} size={14} bold /><Tx x={left - 12} y={top + (v - 0.5) * cell + 5} s={v} size={14} bold /></g>)}
        {FACES.flatMap((a) => FACES.map((b) => {
          const on = a + b === s;
          return <g key={`${a}${b}`}><rect x={left + (b - 1) * cell} y={top + (a - 1) * cell} width={cell} height={cell} fill={on ? C.red : C.blue} fill-opacity={on ? 1 : 0.08} stroke={C.line} /><Tx x={left + (b - 0.5) * cell} y={top + (a - 0.5) * cell + 5} s={a + b} size={14} bold={on} c={on ? 'on' : 'ink'} /></g>;
        }))}
        {range(2, 12).map((v) => {
          const y = 14 + (v - 2) * 18.6;
          return <g key={v}><Tx x={252} y={y + 5} s={v} at="end" size={13} bold={v === s} /><rect x="258" y={y - 6} width={count(v) * 11} height="12" fill={v === s ? C.red : C.blue} fill-opacity={v === s ? 1 : 0.45} /></g>;
        })}
      </Svg>
    );
  },
  say: ({ s }) => {
    const n = count(s);
    const [p, q] = reduce(n, 36);
    return `和が ${s} になる出方は、36 通りのうち **${n} 通り** で、確率は $${p === n ? fr(n, 36) : `${fr(n, 36)} = ${fr(p, q)}`}$ です。${s === 7 ? 'どの行にも、和が 7 のますが 1 つずつあります。' : `${s < 7 ? '大の目が大きい' : '大の目が小さい'}行には、和が ${s} のますがありません。`}`;
  },
});
