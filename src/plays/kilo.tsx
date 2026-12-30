import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const UNITS = [['g', 'kg'], ['m', 'km'], ['L', 'kL']];
const [LEFT, WIDE, MAX] = [24, 292, 5]; // 左の端、全体の幅、1000 がいくつ分まで

/** 同じ大きさを、上は小さい単位、下は k の付いた単位の目もりで読む */
function Scales({ v, kind }: { v: number; kind: number }) {
  const [small, big] = UNITS[kind];
  const one = WIDE / MAX;
  const x = (n: number) => r1(LEFT + (n / 1000) * one);
  return (
    <Svg h={148} label={`${num(v)} ${small} の帯。上の目もりは 0 から 5000 ${small}、下の目もりは 0 から 5 ${big}。1000 ${small} と 1 ${big} が同じ所にある`}>
      {range(0, MAX - 1).map((k) => {
        const part = Math.min(Math.max(v - k * 1000, 0), 1000);
        return <g key={k}><rect x={x(k * 1000)} y="50" width={one} height="40" fill="none" stroke={C.line} stroke-width="1.500" />{part > 0 && <rect x={x(k * 1000)} y="50" width={r1((part / 1000) * one)} height="40" fill={part === 1000 ? C.blue : C.red} fill-opacity=".4" stroke={part === 1000 ? C.blue : C.red} stroke-width="1.500" />}</g>;
      })}
      {range(0, MAX * 10).map((k) => <path key={k} d={`M${x(k * 100)} 50v${k % 10 ? -5 : -11}`} stroke={C.ink} stroke-width={k % 10 ? 0.8 : 1.6} />)}
      {range(0, MAX).map((k) => (
        <g key={k}>
          <path d={`M${x(k * 1000)} 90v11`} stroke={C.ink} stroke-width="1.600" />
          <Tx x={x(k * 1000)} y={33} s={k * 1000} size={13} />
          <Tx x={x(k * 1000)} y={117} s={k} size={15} bold />
        </g>
      ))}
      <Tx x={4} y={14} s={`${small} で読む`} at="start" size={12.5} c="soft" />
      <Tx x={4} y={140} s={`${big} で読む`} at="start" size={12.5} c="soft" />
      <path d={`M${x(v)} 42V98`} stroke={C.ink} stroke-width="3" />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'v', name: '大きさ', min: 100, max: 5000, step: 100, start: 2300 }],
  switches: [{ key: 'kind', name: '単位', opts: ['g と kg', 'm と km', 'L と kL'], start: 0 }],
  draw: ({ v, kind }) => <Scales v={v} kind={kind} />,
  say: ({ v, kind }) => {
    const [small, big] = UNITS[kind];
    const [k, rest] = [Math.floor(v / 1000), v % 1000];
    if (!k) return `${v} ${small} は、1000 ${small} に足りません。まだ 1 ${big} にならず、**${num(v / 1000)} ${big}** です。`;
    return rest ? `${v} ${small} は、1000 ${small} が ${k} つと ${rest} ${small} です。${k} ${big} ${rest} ${small} で、**${num(v / 1000)} ${big}** とも書けます。` : `${v} ${small} は、1000 ${small} がちょうど ${k} つなので、**${k} ${big}** です。`;
  },
});
