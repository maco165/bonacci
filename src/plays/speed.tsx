import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const X = (km: number) => r1(20 + km * 1.25);
/** 0 から to までの長さを示す線 */
const Span = ({ to, y, c }: { to: number; y: number; c: 'red' | 'blue' }) => <path d={`M20 ${y - 5}v10M${X(to)} ${y - 5}v10M20 ${y}H${X(to)}`} stroke={C[c]} stroke-width="1.800" fill="none" />;

export default play({
  sliders: [
    { key: 'd', name: '道のり', min: 60, max: 240, step: 60, start: 180, unit: 'km' },
    { key: 't', name: '時間', min: 1, max: 6, start: 3, unit: '時間' },
  ],
  draw: ({ d, t }) => {
    const one = d / t;
    return (
      <Svg h={168} label={`${d} km の道のりを、${t} 時間分に等しく分けた帯。1 時間分は ${one} km`}>
        {range(0, 240, 60).map((km) => <g key={km}><path d={`M${X(km)} 24v6`} stroke={C.soft} /><Tx x={X(km)} y={18} s={km} size={12.500} c="soft" /></g>)}
        <path d="M20 30H320" stroke={C.soft} />
        {range(0, t - 1).map((i) => <rect key={i} x={X(i * one) + 1} y={36} width={r1(one * 1.25 - 2)} height="36" rx="3" fill={i ? C.blue : C.red} fill-opacity={i ? 0.24 : 0.85} />)}
        <Span to={one} y={86} c="red" />
        <Tx x={20} y={108} s={`1 時間で ${one} km`} at="start" c="red" size={16} bold />
        {t > 1 && <><Span to={d} y={128} c="blue" /><Tx x={20} y={150} s={`${t} 時間で ${d} km`} at="start" c="blue" size={14} bold /></>}
      </Svg>
    );
  },
  say: ({ d, t }) => (t === 1 ? `${d} km を 1 時間で進みます。1 時間あたり ${d} km なので、そのまま時速 ${d} km です。` : `${d} km を ${t} 時間で進むと、$${d} ÷ ${t} = ${d / t}$ です。1 時間あたり ${d / t} km なので、時速 ${d / t} km です。`),
});
