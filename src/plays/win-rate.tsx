import { play } from '../lib/play';
import { C, num, range, Svg, Tx } from '../lib/svg';

/** 10 回の結果を、勝ちと負けに分けて並べる。1 ますが 1 万円 */
const [LEFT, ZERO, CELL, TIMES] = [44, 64, 26, 10];

export default play({
  sliders: [
    { key: 'w', name: '10 回のうち、勝つ回数', min: 0, max: TIMES, start: 7, unit: '回' },
    { key: 'b', name: '負けたときに減る額 (例)', min: 1, max: 5, start: 3, unit: '万円' },
  ],
  draw: ({ w, b }) => (
    <Svg h={212} label={`10 回の結果を、1 回ごとの列にした図。勝った ${w} 回は、0 の線から上へ青い四角が 1 個ずつで、合わせて ${w} 個。負けた ${TIMES - w} 回は、下へ赤い四角が ${b} 個ずつで、合わせて ${(TIMES - w) * b} 個`}>
      {range(-5, 1).map((v) => <g key={v}><path d={`M${LEFT} ${ZERO - v * CELL}h${TIMES * CELL + 6}`} stroke={C.line} /><Tx x={LEFT - 7} y={ZERO - v * CELL + 4.5} s={v > 0 ? `+${v}` : num(v)} at="end" size={12.5} c="soft" /></g>)}
      {range(0, TIMES - 1).flatMap((i) => (i < w ? [-1] : range(0, b - 1)).map((k) => <rect key={`${i}-${k}`} x={LEFT + 4 + i * CELL} y={ZERO + k * CELL + 1} width={CELL - 2} height={CELL - 2} rx="3" fill={i < w ? C.blue : C.red} />))}
      <path d={`M${LEFT} ${ZERO}h${TIMES * CELL + 6}`} stroke={C.ink} stroke-width="1.5" />
      <Tx x={LEFT - 30} y={14} s="1 回の結果 (万円)" at="start" size={13} />
      {([['blue', '勝ち', 200], ['red', '負け', 262]] as const).map(([c, s, x]) => <g key={c}><rect x={x} y="3" width="12" height="12" rx="2" fill={C[c]} /><Tx x={x + 17} y={13.5} s={s} at="start" size={13} /></g>)}
    </Svg>
  ),
  say: ({ w, b }) => {
    const lost = (TIMES - w) * b;
    const need = Math.floor((TIMES * b) / (1 + b)) + 1;
    return `${w} 回勝って ${w} 万円増え、${TIMES - w} 回負けて ${lost} 万円減り、合計は ${num(w - lost)} 万円です。負けが ${b} 万円なら、合計がプラスになるのは ${need} 回以上勝ったときです。`;
  },
});
