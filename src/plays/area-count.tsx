import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 1 cm² のますの大きさと、左上の場所 */
const [S, X, Y] = [30, 56, 10];
const [MOST_A, MOST_B] = [6, 9];

/** たて a 個、横 b 個に並んだ、1 cm² の正方形。1 列目を赤くする */
function Squares({ a, b }: { a: number; b: number }) {
  return (
    <Svg h={Y + MOST_A * S + 30} label={`1 cm² の正方形が、たてに ${a} 個、横に ${b} 個並ぶ長方形`}>
      {range(0, MOST_B - 1).flatMap((x) => range(0, MOST_A - 1).map((y) => {
        const on = x < b && y < a;
        const c = x ? C.blue : C.red;
        return <rect key={`${x}-${y}`} x={X + x * S} y={Y + y * S} width={S} height={S} fill={on ? c : 'none'} fill-opacity=".25" stroke={on ? c : C.line} stroke-width={on ? 1.5 : 0.8} />;
      }))}
      <Tx x={X - 9} y={Y + (a * S) / 2 + 5} s={`${a} cm`} at="end" c="red" bold />
      <Tx x={X + (b * S) / 2} y={Y + a * S + 19} s={`${b} cm`} bold halo />
    </Svg>
  );
}

export default play({
  sliders: [
    { key: 'a', name: 'たて', min: 1, max: MOST_A, start: 3, unit: 'cm' },
    { key: 'b', name: '横', min: 1, max: MOST_B, start: 5, unit: 'cm' },
  ],
  draw: ({ a, b }) => <Squares a={a} b={b} />,
  say: ({ a, b }) => `赤い 1 列に、1 cm² の正方形が ${a} 個。同じ列が ${b} 列あるので、$${a} × ${b} = ${a * b}$ 個です。面積は ${a * b} cm² です。`,
});
