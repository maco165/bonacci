import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const BASE: [number, number][] = [[1, 2], [2, 3], [3, 4]];
const [LEFT, WIDE] = [58, 270];

export default play({
  switches: [{ key: 'w', name: 'もとの分数', opts: BASE.map(([a, b]) => `$${fr(a, b)}$`), start: 0 }],
  sliders: [{ key: 'k', name: '1 つの部分を', min: 1, max: 6, start: 2, fmt: (v) => (v === 1 ? '切らない' : `${v} つに切る`) }],
  draw: ({ w, k }) => {
    const [a, b] = BASE[w];
    const x = (part: number) => r1(LEFT + WIDE * part);
    const bar = (y: number, cuts: number) => (
      <>
        <rect x={LEFT} y={y} width={x(a / b) - LEFT} height="44" fill={C.blue} fill-opacity=".45" />
        {range(1, b * cuts - 1).map((i) => <path key={i} d={`M${x(i / (b * cuts))} ${y}v44`} stroke={C.ink} stroke-width={i % cuts ? 1 : 2.4} stroke-dasharray={i % cuts ? '4 3' : undefined} />)}
        <rect x={LEFT} y={y} width={WIDE} height="44" fill="none" stroke={C.ink} stroke-width="2.4" />
      </>
    );
    return (
      <Svg h={148} label={`同じ長さの帯が 2 本。上は ${b} 等分した ${a} 個分、下は ${b * k} 等分した ${a * k} 個分に色が付いていて、色の長さは同じ`}>
        {bar(12, 1)}
        {bar(90, k)}
        <path d={`M${x(a / b)} 58V88`} stroke={C.red} stroke-width="1.800" stroke-dasharray="4 4" />
        <Tx x={LEFT - 9} y={40} s={`$${fr(a, b)}$`} at="end" size={17} bold />
        <Tx x={LEFT - 9} y={118} s={`$${fr(a * k, b * k)}$`} at="end" size={17} bold />
      </Svg>
    );
  },
  say: ({ w, k }) => {
    const [a, b] = BASE[w];
    return k === 1 ? '下の帯は、上の帯と同じ切り方です。つまみを動かすと、1 つの部分をさらに細かく切ります。' : `分母は $${b} × ${k} = ${b * k}$、分子は $${a} × ${k} = ${a * k}$ になりました。色の長さは変わらないので、$${fr(a, b)} = ${fr(a * k, b * k)}$ です。`;
  },
});
