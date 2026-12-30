import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const X = (v: number) => 170 + v * 16.5;
const AXIS = 112;
/** (−3) に掛ける数。左の端から順に 3, 2, 1, 0, −1, −2, −3 */
const TIMES = [3, 2, 1, 0, -1, -2, -3];

export default play({
  sliders: [{ key: 'b', name: '掛ける数', min: -3, max: 3, start: 0 }],
  draw: ({ b }) => (
    <Svg h={160} label={`数直線。−3 に 3 を掛けた答え −9 から始めて、掛ける数を 1 減らすごとに、答えが 3 ずつ右へ進む。いまは、−3 に ${n(b)} を掛けた ${n(-3 * b + 0)} の所`}>
      <Tx x={6} y={15} s="掛ける数" at="start" size={12.5} c="soft" />
      {TIMES.map((t) => <Tx key={t} x={X(-3 * t)} y={36} s={n(t)} size={16} bold={t === b} c={t === b ? 'red' : t > b ? 'blue' : 'soft'} />)}
      {TIMES.filter((t) => t > b).map((t) => (
        <g key={t}>
          <path d={`M${X(-3 * t)} ${AXIS - 9}Q${X(-3 * t + 1.5)} ${AXIS - 62} ${X(-3 * t + 3) - 2} ${AXIS - 12}m-9-6l9 6 2-10.500`} fill="none" stroke={C.red} stroke-width="1.800" stroke-linejoin="round" />
          <Tx x={X(-3 * t + 1.5)} y={AXIS - 42} s="+3" size={13} c="red" halo />
        </g>
      ))}
      <path d={`M${X(-10)} ${AXIS}H${X(10)}`} stroke={C.ink} stroke-width="1.500" />
      {range(-9, 9).map((v) => <path key={v} d={`M${X(v)} ${AXIS - (v % 3 ? 3 : 5)}v${v % 3 ? 6 : 10}`} stroke={C.ink} />)}
      {range(-9, 9, 3).map((v) => <Tx key={v} x={X(v)} y={AXIS + 24} s={n(v)} size={15} bold={v === -3 * b} c={v === -3 * b ? 'red' : v < -3 * b ? 'blue' : 'soft'} />)}
      <Tx x={6} y={AXIS + 43} s="−3 に掛けた答え" at="start" size={12.5} c="soft" />
      {TIMES.filter((t) => t >= b).map((t) => <circle key={t} cx={X(-3 * t)} cy={AXIS} r={t === b ? 6.5 : 5} fill={t === b ? C.red : C.blue} />)}
    </Svg>
  ),
  say: ({ b }) => {
    const eq = `$(−3) × ${b < 0 ? `(${n(b)})` : b} = ${n(-3 * b + 0)}$。`;
    if (b < 0) return `${eq}0 で止めずに、同じ 3 の幅で進むと、答えは **プラス** になります。`;
    if (b === 0) return `${eq}ここまでは、掛ける数が 1 減るたびに、答えが 3 ずつ増えました。その先は、どうなるでしょう。`;
    return b === 3 ? `${eq}−3 が 3 つ分です。掛ける数を減らすと、答えはどちらへ動くでしょう。` : `${eq}掛ける数を 1 減らすと、−3 が 1 つ減ります。だから、答えは 3 増えます。`;
  },
});
