import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const ROOT = Math.SQRT2;

export default play({
  sliders: [{ key: 'n', name: '1 を何等分するか', min: 1, max: 20, start: 5, unit: '等分' }],
  draw: ({ n }) => {
    const m = Math.floor(n * ROOT); // √2 のすぐ左の目もりは m/n
    const X = (v: number) => r1(30 + 280 * (v - 1));
    const Z = (v: number) => r1(60 + 220 * (v * n - m)); // m/n から (m + 1)/n までを広げた線
    return (
      <Svg h={196} label={`1 から 2 までを ${n} 等分した数直線と、√2 の近くを広げた数直線。√2 は、${m}/${n} と ${m + 1}/${n} の目もりの間にある`}>
        <path d={`M${X(m / n)} 66L${Z(m / n)} 142H${Z((m + 1) / n)}L${X((m + 1) / n)} 66z`} fill={C.blue} fill-opacity=".12" />
        <path d="M16 56H324" stroke={C.ink} stroke-width="1.6" />
        {range(0, n).map((k) => <path key={k} d={`M${X(1 + k / n)} ${k % n ? 49 : 45}v${k % n ? 14 : 22}`} stroke={C.ink} stroke-width={k % n ? 1.2 : 2} />)}
        <Tx x={X(1)} y={37} s={1} size={15} /><Tx x={X(2)} y={37} s={2} size={15} />
        <path d={`M${X(ROOT)} 34V68`} stroke={C.red} stroke-width="2.4" /><Tx x={X(ROOT)} y={26} s="$√2$" size={16} c="red" />
        <path d={`M${Z(m / n) - 20} 142H${Z((m + 1) / n) + 20}M${Z(m / n)} 131v22M${Z((m + 1) / n)} 131v22`} stroke={C.ink} stroke-width="2" />
        <Tx x={Z(m / n)} y={176} s={`$${fr(m, n)}$`} size={17} bold /><Tx x={Z((m + 1) / n)} y={176} s={`$${fr(m + 1, n)}$`} size={17} bold />
        <path d={`M${Z(ROOT)} 122V160`} stroke={C.red} stroke-width="2.4" /><Tx x={Math.min(Math.max(Z(ROOT), 78), 262)} y={114} s="$√2$" size={16} c="red" halo />
      </Svg>
    );
  },
  say: ({ n }) => {
    const m = Math.floor(n * ROOT);
    return `$√2$ は、目もりの $${fr(m, n)}$ と $${fr(m + 1, n)}$ の間です。2 乗すると $${fr(m * m, n * n)}$ と $${fr((m + 1) ** 2, n * n)}$ で、$2 = ${fr(2 * n * n, n * n)}$ には **なりません**。`;
  },
});
