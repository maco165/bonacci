import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [CX, CY, R] = [170, 118, 84];
/** 12 時の向きから右まわりに turn 周した所の、中心から d の点 */
const at = (turn: number, d: number): [number, number] => [r1(CX + d * Math.sin(turn * Math.PI * 2)), r1(CY - d * Math.cos(turn * Math.PI * 2))];

/** 長い針が通った目もりを赤くし、外側に 5 とびの数を付けた時計 */
const Face = ({ h, m }: { h: number; m: number }) => (
  <Svg h={234} label={`時計。${m === 60 ? `短い針は ${h + 1}、長い針は 1 周して 12` : `短い針は ${h}${m ? ` と ${h + 1} の間` : ''}、長い針は 12 から ${m} 目もり`}。外側に、5 とびの数が付く`}>
    <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.ink} stroke-width="3" />
    {range(1, 60).map((i) => <path key={i} d={`M${at(i / 60, i % 5 ? R - 6 : R - 11)}L${at(i / 60, R - 1.500)}`} stroke={i <= m ? C.red : C.ink} stroke-width={i <= m ? 3 : i % 5 ? 1 : 2} />)}
    <path d={`M${CX} ${CY}L${at(h / 12 + m / 720, 38)}`} stroke={C.red} stroke-width="7" stroke-linecap="round" />
    <path d={`M${CX} ${CY}L${at(m / 60, R - 13)}`} stroke={C.blue} stroke-width="4.500" stroke-linecap="round" />
    <circle cx={CX} cy={CY} r="5" fill={C.ink} />
    {/* 数字は、針の上に重ねて読めるようにする */}
    {range(1, 12).map((i) => { const [x, y] = at(i / 12, R - 24); return <Tx key={i} x={x} y={y + 5} s={i} size={15} bold halo />; })}
    {range(5, 60, 5).map((v) => { const [x, y] = at(v / 60, R + 15); return v <= m && <Tx key={v} x={x} y={y + 5} s={v} size={14} c="red" bold />; })}
  </Svg>
);

export default play({
  sliders: [{ key: 'm', name: '長い針を進める', min: 0, max: 60, start: 30, unit: '分' }],
  draw: ({ m }) => <Face h={2} m={m} />,
  say: ({ m }) => {
    if (m === 0) return '長い針は 12 を指しています。ちょうど 2 時です。';
    if (m === 60) return '長い針が 1 周して、60 分たちました。短い針は 3 に届き、ちょうど 3 時です。';
    const [to, more] = [Math.floor(m / 5), m % 5];
    return `長い針は ${to || 12} ${more ? `から ${more} 目もり進んで、` : 'を指し、5 とびで数えると '}**${m} 分** です。短い針は 2 と 3 の間なので、2 時 ${m} 分です。`;
  },
});
