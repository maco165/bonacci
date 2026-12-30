import { play } from '../lib/play';
import { C, range, Svg, Tx, type Color } from '../lib/svg';

/** a の長さの棒を、left 本目から count 本並べる */
const Row = ({ y, left = 0, count, c }: { y: number; left?: number; count: number; c: Color }) => (
  <>{range(left, left + count - 1).map((i) => <g key={i}><rect x={62 + i * 29} y={y} width="27" height="26" rx="3" fill={C[c]} fill-opacity=".2" stroke={C[c]} stroke-width="2" /><Tx x={75.5 + i * 29} y={y + 19} s="$a$" size={17} /></g>)}</>
);

export default play({
  sliders: [
    { key: 'p', name: '上の段の $a$', min: 1, max: 5, start: 3, unit: '個' },
    { key: 'q', name: '下の段の $a$', min: 1, max: 4, start: 2, unit: '個' },
  ],
  draw: ({ p, q }) => (
    <Svg h={146} label={`a の長さの棒が、上の段に ${p} 個、下の段に ${q} 個。合わせると ${p + q} 個`}>
      <Tx x={48} y={24} s={`$${p === 1 ? '' : p}a$`} at="end" size={19} c="blue" bold /><Row y={5} count={p} c="blue" />
      <Tx x={48} y={62} s={`$${q === 1 ? '' : q}a$`} at="end" size={19} c="red" bold /><Row y={43} count={q} c="red" />
      <path d="M10 88H330" stroke={C.ink} stroke-width="1.500" />
      <Tx x={48} y={124} s={`$${p + q}a$`} at="end" size={19} bold /><Row y={105} count={p} c="blue" /><Row y={105} left={p} count={q} c="red" />
    </Svg>
  ),
  say: ({ p, q }) => `$${p} × a + ${q} × a$ は、$${p === 1 ? '' : p}a + ${q === 1 ? '' : q}a = ${p + q}a$ と書けます。$a$ が ${p} 個と ${q} 個で、合わせて **${p + q} 個** です。`,
});
