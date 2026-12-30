import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, range, Svg, tidy, Tx } from '../lib/svg';

/** どちらの組も、平均は 5 */
const DATA = [[2, 4, 9], [4, 5, 6]];
const [LEFT, UNIT, BASE] = [10, 32, 202];
const X = (v: number) => LEFT + UNIT * v;

/** 中心との差を 1 辺にした正方形。左が負の差、右が正の差 */
export default play({
  sliders: [{ key: 'c', name: '中心', min: 3, max: 7, step: 0.5, start: 5 }],
  switches: [{ key: 'k', name: 'データ', opts: ['2, 4, 9', '4, 5, 6'], start: 0 }],
  draw: ({ c, k }) => (
    <Svg h={230} label={`数直線の上の ${DATA[k].join('、')} と、中心 ${n(c)} との差を 1 辺にした正方形。面積は ${DATA[k].map((v) => n((v - c) ** 2)).join('、')}`}>
      {DATA[k].filter((v) => v !== c).map((v) => {
        const side = Math.abs(v - c);
        const top = BASE - UNIT * side;
        const color = v < c ? 'red' : 'blue';
        return (
          <g key={v}>
            <rect x={X(Math.min(v, c))} y={top} width={UNIT * side} height={UNIT * side} fill={C[color]} fill-opacity=".2" stroke={C[color]} stroke-width="2" />
            {side >= 1 && <Tx x={X(v) + (v < c ? 6 : -6)} y={top + 17} s={n((v - c) ** 2)} at={v < c ? 'start' : 'end'} size={14} c={color} bold />}
          </g>
        );
      })}
      <path d={`M2 ${BASE}H338`} stroke={C.ink} stroke-width="1.5" />
      {range(0, 10).map((v) => <g key={v}><path d={`M${X(v)} ${BASE - 4}v8`} stroke={C.ink} /><Tx x={X(v)} y={BASE + 23} s={v} size={13} c={DATA[k].includes(v) ? 'ink' : 'soft'} bold={DATA[k].includes(v)} /></g>)}
      <path d={`M${X(c)} 4V${BASE + 6}`} stroke={C.purple} stroke-width="2" stroke-dasharray="5 4" />
      <Tx x={X(c) - 6} y={14} s={`中心 ${n(c)}`} at="end" size={13} c="purple" bold />
      {DATA[k].map((v) => <circle key={v} cx={X(v)} cy={BASE} r="5.5" fill={C.ink} stroke={C.face} stroke-width="1.5" />)}
    </Svg>
  ),
  say: ({ c, k }) => {
    const ds = DATA[k].map((v) => v - c);
    const sum = (vs: number[]) => tidy(vs.reduce((s, v) => s + v, 0));
    const sq = ds.map((d) => d * d);
    return `差は ${ds.map(n).join(', ')} で、合計は ${n(sum(ds))}。2 乗の合計は $${sq.join(' + ')} = ${sum(sq)}$ です。${c === 5 ? '中心が平均の 5 なので、いちばん小さくなっています。' : '中心を平均の 5 に合わせると、もっと小さくなります。'}`;
  },
});
