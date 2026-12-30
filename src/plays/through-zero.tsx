import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** はじめの水の深さ (cm)。どちらも、1 分に 2 cm ずつ深くなる */
const FIRST = [0, 4];
const X = (t: number) => 40 + t * 30;
const Y = (d: number) => r1(206 - d * 7.5);
const deep = (first: number, t: number) => first + t * 2;

export default play({
  sliders: [{ key: 't', name: '時間', min: 1, max: 4, start: 3, unit: '分' }],
  switches: [{ key: 'first', name: 'はじめの水', opts: ['0 cm', '4 cm'], start: 0 }],
  draw: ({ t, first }) => {
    const b = FIRST[first];
    const [one, two] = [deep(b, t), deep(b, t * 2)];
    const Bar = ({ at, from, red }: { at: number; from: number; red?: boolean }) => <path d={`M${X(at) - 9} ${Y(from)}V${Y(from + one)}h18V${Y(from)}z`} fill={red ? C.red : C.blue} fill-opacity=".28" stroke={red ? C.red : C.blue} stroke-width="1.500" stroke-linejoin="round" />;
    return (
      <Svg h={236} label={`横が時間、たてが深さのグラフ。はじめの深さは ${b} cm で、まっすぐ上がる。${t} 分の深さは ${one} cm。それを 2 つ積むと ${one * 2} cm、${t * 2} 分の深さは ${two} cm`}>
        {range(0, 24, 4).map((d) => <g key={d}><path d={`M40 ${Y(d)}H292`} stroke={C.line} /><Tx x={34} y={Y(d) + 4.500} s={d} at="end" size={12.500} c="soft" /></g>)}
        {range(0, 8).map((v) => <g key={v}><path d={`M${X(v)} ${Y(0)}v4`} stroke={C.ink} /><Tx x={X(v)} y={224} s={v} size={v === t || v === t * 2 ? 15 : 12.500} bold={v === t || v === t * 2} c={v === t ? 'blue' : v === t * 2 ? 'red' : 'soft'} /></g>)}
        <Tx x={34} y={13} s="(cm)" at="end" size={12} c="soft" />
        <Tx x={318} y={224} s="(分)" at="end" size={12} c="soft" />
        <path d={`M40 20V${Y(0)}H292`} stroke={C.ink} stroke-width="1.500" fill="none" />
        <Bar at={t} from={0} />
        <Bar at={t * 2} from={0} red />
        <Bar at={t * 2} from={one} red />
        <path d={`M40 ${Y(b)}L${X(8)} ${Y(deep(b, 8))}`} stroke={C.ink} stroke-width="2.200" stroke-linecap="round" />
        {[0, t, t * 2].map((v) => <circle key={v} cx={X(v)} cy={Y(deep(b, v))} r="4.500" fill={C.ink} stroke={C.face} stroke-width="1.500" />)}
        <Tx x={X(t) - 8} y={Y(one) - 10} s={`${one} cm`} c="blue" size={14} bold halo />
        <Tx x={X(t * 2) + 13} y={Y(two) + 17} s={`${two} cm`} at="start" size={14} bold halo />
        {b > 0 && <Tx x={X(t * 2)} y={Y(one * 2) - 6} s={`${one * 2} cm`} c="red" size={14} bold halo />}
      </Svg>
    );
  },
  say: ({ t, first }) => {
    const b = FIRST[first];
    const [one, two] = [deep(b, t), deep(b, t * 2)];
    return b
      ? `${t} 分で ${one} cm、2 倍の ${t * 2} 分では ${two} cm です。2 つ分の ${one * 2} cm には、4 cm 足りません。`
      : `${t} 分で ${one} cm、2 倍の ${t * 2} 分で ${two} cm です。深さも、ちょうど 2 つ分になります。`;
  },
});
