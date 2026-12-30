import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const [LEFT, RIGHT] = [16, 320];
const NINE = LEFT + (RIGHT - LEFT) * 0.9; // どの線でも、9 を 1 個増やした数は 10 分の 9 の所
const high = (k: number) => 28 + k * 50;
const nines = (k: number) => (k ? `0.${'9'.repeat(k)}` : '0');

export default play({
  sliders: [{ key: 'n', name: '9 の個数', min: 1, max: 5, start: 3, unit: '個' }],
  draw: ({ n }) => (
    <Svg h={242} label={`0 から 1 までの数直線と、その右の端の 10 分の 1 を、くり返し拡大した線。いちばん下の線で、${nines(n)} と 1 の間が残る`}>
      {range(0, n - 1).map((k) => (
        <g key={k}>
          {k < n - 1 && <path d={`M${NINE} ${high(k)}L${LEFT} ${high(k + 1)}H${RIGHT}V${high(k)}z`} fill={C.blue} opacity="0.14" />}
          <path d={`M${LEFT} ${high(k)}H${RIGHT}${range(0, 10).map((i) => `M${r1(LEFT + ((RIGHT - LEFT) * i) / 10)} ${high(k) - 4}v8`).join('')}`} stroke={C.ink} stroke-width="1.500" />
          <circle cx={NINE} cy={high(k)} r="4.500" fill={C.red} />
          <Tx x={LEFT} y={high(k) - 9} s={nines(k)} at="start" size={13} halo />
          <Tx x={NINE + 6} y={high(k) - 9} s={nines(k + 1)} at="end" size={14} c="red" bold halo />
          <Tx x={RIGHT} y={high(k) - 9} s="1" size={14} bold halo />
        </g>
      ))}
    </Svg>
  ),
  say: ({ n }) => `9 が ${n} 個なら、1 との差は **${num(10 ** -n)}** です。9 を 1 個増やすたびに、差は 10 分の 1 になります。どこまで拡大しても、右の端は 1 のままです。`,
});
