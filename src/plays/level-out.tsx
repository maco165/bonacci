import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 積み木の列と、1 個ずつ移す順 [どの列から, どの列へ]。high は 1 個の高さ、at は列の真ん中 */
const SETS = [
  { towers: [7, 4, 10], moves: [[2, 1], [2, 1], [2, 1]], high: 18, at: (i: number) => 60 + i * 84 },
  { towers: [3, 0, 5, 4], moves: [[2, 1], [3, 1], [2, 1]], high: 32, at: (i: number) => 44 + i * 66 },
];
const [WIDE, FLOOR] = [46, 200];

export default play({
  sliders: [{ key: 'k', name: '移す', min: 0, max: 3, start: 1, unit: '個' }],
  switches: [{ key: 'set', name: '積み木', opts: ['7, 4, 10', '3, 0, 5, 4'], start: 0 }],
  draw: ({ k, set }) => {
    const { towers, moves, high, at } = SETS[set];
    const now = moves.slice(0, k).reduce((all, [from, to]) => all.map((v, i) => v - +(i === from) + +(i === to)), towers);
    const mean = towers.reduce((s, v) => s + v, 0) / towers.length;
    const line = FLOOR - mean * high;
    return (
      <Svg h={226} label={`積み木の列。はじめは ${towers.map((v) => `${v} 個`).join('、')}。${k ? `高い列から低い列へ ${k} 個移して、いまは ${now.map((v) => `${v} 個`).join('、')}` : 'まだ動かしていない'}。平均の ${mean} 個の高さに、点線がある`}>
        {towers.map((first, i) => (
          <g key={i}>
            {range(0, Math.max(first, now[i]) - 1).map((j) => {
              const [x, y] = [at(i) - WIDE / 2, FLOOR - (j + 1) * high];
              return j < now[i]
                ? <rect key={j} x={x + 1} y={y + 1} width={WIDE - 2} height={high - 2} rx="3" fill={j < first ? C.blue : C.red} fill-opacity={j < first ? 0.75 : 0.9} />
                : <rect key={j} x={x + 2} y={y + 2} width={WIDE - 4} height={high - 4} rx="3" fill="none" stroke={C.red} stroke-width="1.400" stroke-dasharray="4 3" />;
            })}
            <Tx x={at(i)} y={FLOOR + 20} s={`${now[i]} 個`} size={14} bold />
          </g>
        ))}
        <path d={`M12 ${FLOOR}H276`} stroke={C.ink} stroke-width="1.500" />
        <path d={`M12 ${line}H284`} stroke={C.ink} stroke-width="1.800" stroke-dasharray="6 4" />
        <Tx x={290} y={line + 5} s={`平均 ${mean}`} at="start" size={14} bold />
      </Svg>
    );
  },
  say: ({ k, set }) => {
    const { towers, moves } = SETS[set];
    const now = moves.slice(0, k).reduce((all, [from, to]) => all.map((v, i) => v - +(i === from) + +(i === to)), towers);
    const all = towers.reduce((s, v) => s + v, 0);
    return k === 0 ? `積み木は、全部で $${towers.join(' + ')} = ${all}$ 個です。高い列から低い列へ、1 個ずつ移します。`
      : k < moves.length ? `${k} 個移しました。合計は $${now.join(' + ')} = ${all}$ 個で、変わりません。`
      : `どの列も ${now[0]} 個にそろいました。${all} 個を ${towers.length} 列に等しく分けた数なので、$${all} ÷ ${towers.length} = ${now[0]}$ でも出せます。`;
  },
});
