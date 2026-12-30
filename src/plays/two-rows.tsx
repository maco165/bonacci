import { play } from '../lib/play';
import { C, range, Svg, Tx, type Color } from '../lib/svg';

const [A, S, LEFT, CUT] = [23, 8.4, 8, 90]; // 掛けられる数、1 ますの大きさ、左の端、10 列との切れ目

/** 23 × b の長方形を、10 列と残りに切る。右に、色をそろえた筆算を置く */
function Rows({ b }: { b: number }) {
  const o = b - 10;
  const digits = (n: number | string, y: number, c: Color, shift = 0) => [...String(n)].reverse().map((d, i) => <Tx key={`${y}-${i}`} x={318 - (i + shift) * 22} y={y} s={d} size={22} c={c} bold={c !== 'ink'} />);
  const line = (y: number) => <path d={`M244 ${y}H332`} stroke={C.ink} stroke-width="1.800" />;
  return (
    <Svg h={184} label={`${A} が ${b} 列の長方形を、${o} 列と 10 列に切った図。筆算の 1 段目は ${A * o}、2 段目は 1 つ左にずれた ${A}、答えは ${A * b}`}>
      {([[CUT - o * S, o, 'red'], [CUT, 10, 'blue']] as [number, number, 'red' | 'blue'][]).map(([y, k, c]) => (
        <g key={c}>
          <rect x={LEFT} y={y} width={A * S} height={k * S} fill={C[c]} fill-opacity=".22" stroke={C[c]} stroke-width="1.800" />
          <path d={[...range(1, A - 1).map((i) => `M${LEFT + i * S} ${y}v${k * S}`), ...range(1, k - 1).map((i) => `M${LEFT} ${y + i * S}h${A * S}`)].join('')} stroke={C[c]} stroke-width=".4" />
        </g>
      ))}
      {o > 1 && <Tx x={LEFT + (A * S) / 2} y={CUT - (o * S) / 2 + 5} s={`${A} × ${o}`} size={15} bold halo c="red" />}
      <Tx x={LEFT + (A * S) / 2} y={CUT + 5 * S + 5} s={`${A} × 10`} size={15} bold halo c="blue" />
      {digits(A, 26, 'ink')}
      <Tx x={254} y={52} s="×" size={20} />
      {digits(b, 52, 'ink')}
      {line(61)}
      {digits(A * o, 86, 'red')}
      {digits(A, 114, 'blue', 1)}
      {line(123)}
      {digits(A * b, 148, 'ink')}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'b', name: '掛ける数', min: 11, max: 19, start: 14 }],
  draw: ({ b }) => <Rows b={b} />,
  say: ({ b }) => `${b} を ${b - 10} と 10 に分けます。1 段目は $${A} × ${b - 10} = ${A * (b - 10)}$、2 段目は $${A} × 10 = ${A * 10}$ で、合わせて **${A * b}** です。`,
});
