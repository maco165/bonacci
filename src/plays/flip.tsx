import { rat } from '../lib/drill';
import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [LEFT, W] = [66, 42];
/** 1/b dL のますを n 個。1 ますに、ぬれる面積を書く */
const Row = ({ y, n, c, name, each }: { y: number; n: number; c: 'blue' | 'red'; name: string; each: string }) => (
  <>
    <Tx x={LEFT - 10} y={y + 23} s={name} at="end" size={15} />
    {range(0, n - 1).map((i) => <g key={i}><rect x={LEFT + i * W} y={y} width={W} height="36" fill={C[c]} fill-opacity=".2" stroke={C[c]} stroke-width="2" /><Tx x={LEFT + (i + 0.5) * W} y={y + 23} s={each} size={14} /></g>)}
  </>
);
/** ますの並びの長さを示す線と、その合計 */
const Span = ({ y, n, up, c, s }: { y: number; n: number; up: boolean; c: 'blue' | 'red'; s: string }) => (
  <>
    <path d={`M${LEFT} ${y}v${up ? -7 : 7}h${n * W}v${up ? 7 : -7}`} fill="none" stroke={C[c]} stroke-width="1.800" />
    <Tx x={r1(LEFT + (n * W) / 2)} y={up ? y - 13 : y + 24} s={s} size={15} bold c={c} />
  </>
);

// 割る数の分子で割って 1 ます分にし、分母を掛けて 1 dL 分にする
export default play({
  sliders: [
    { key: 'a', name: '割る数の分子', min: 1, max: 6, start: 4 },
    { key: 'b', name: '割る数の分母', min: 2, max: 6, start: 5 },
  ],
  draw: ({ a, b }) => (
    <Svg h={192} label={`$${fr(a, b)}$ dL を表す ${a} ますで $${fr(2, 3)}$ m²。1 ますは $${rat(2, 3 * a)}$ m²。1 dL は ${b} ますで $${rat(2 * b, 3 * a)}$ m²`}>
      <Span y={36} n={a} up c="blue" s={`合わせて $${fr(2, 3)}$ m²`} />
      <Row y={42} n={a} c="blue" name={`$${fr(a, b)}$ dL`} each={`$${rat(2, 3 * a)}$`} />
      <Row y={112} n={b} c="red" name="1 dL" each={`$${rat(2, 3 * a)}$`} />
      <Span y={154} n={b} up={false} c="red" s={`合わせて $${rat(2 * b, 3 * a)}$ m²`} />
    </Svg>
  ),
  say: ({ a, b }) => `$${fr(a, b)}$ dL のペンキで、$${fr(2, 3)}$ m² ぬれます。1 ますは $÷ ${a}$、1 dL はその ${b} 倍です。続けて計算すると、$${fr(2, 3)} × ${fr(b, a)} = ${rat(2 * b, 3 * a)}$ m²。`,
});
