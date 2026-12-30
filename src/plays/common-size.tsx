import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [LEFT, WIDE] = [62, 268];
const x = (part: number) => r1(LEFT + WIDE * part);
const [HALF, THIRD] = [`$${fr(1, 2)}$`, `$${fr(1, 3)}$`];

export default play({
  sliders: [{ key: 'n', name: '帯の目もり', min: 2, max: 12, start: 4, unit: '等分' }],
  draw: ({ n }) => {
    const bar = (y: number, name: string, parts: ['blue' | 'red', number, number][]) => (
      <>
        {parts.map(([c, a, b]) => <rect key={c} x={x(a)} y={y} width={r1(WIDE * (b - a))} height="36" fill={C[c]} fill-opacity=".4" />)}
        {range(1, n - 1).map((i) => <path key={i} d={`M${x(i / n)} ${y}v36`} stroke={C.ink} stroke-width="1.200" />)}
        <rect x={LEFT} y={y} width={WIDE} height="36" fill="none" stroke={C.ink} stroke-width="2" />
        {parts.map(([c, , b]) => <path key={c} d={`M${x(b)} ${y - 5}v46`} stroke={C[c]} stroke-width="3" />)}
        <Tx x={LEFT - 9} y={y + 24} s={name} at="end" size={name === '合わせる' ? 13 : 15} bold />
      </>
    );
    return (
      <Svg h={176} label={`${n} 等分の目もりが付いた帯が 3 本。上は 2 分の 1、真ん中は 3 分の 1、下は、その 2 つをつないだ長さに色が付いている`}>
        {bar(12, HALF, [['blue', 0, 1 / 2]])}
        {bar(68, THIRD, [['red', 0, 1 / 3]])}
        {bar(124, '合わせる', [['blue', 0, 1 / 2], ['red', 1 / 2, 5 / 6]])}
      </Svg>
    );
  },
  say: ({ n }) => {
    const [a, b] = [n % 2 === 0, n % 3 === 0];
    if (a && b) return `${HALF} は ${n / 2} 目もり、${THIRD} は ${n / 3} 目もりで、どちらもぴったりです。合わせて ${(n * 5) / 6} 目もりなので、$${fr((n * 5) / 6, n)}$ です。`;
    if (a) return `${HALF} は、ちょうど ${n / 2} 目もりです。${THIRD} の端は、目もりと目もりの間に来るので、個数で数えられません。`;
    if (b) return `${THIRD} は、ちょうど ${n / 3} 目もりです。${HALF} の端は、目もりと目もりの間に来るので、個数で数えられません。`;
    return `${HALF} も ${THIRD} も、端が目もりに合いません。1 目もりがいくつ分か、個数で数えられません。`;
  },
});
