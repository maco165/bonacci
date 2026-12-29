import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [SIDE, GAP, LEFT] = [64, 16, 18];
const TENTH = `$${fr(1, 10)}$ の位`;

/** 0.1 の板を n 本ならべる。10 本で、1 の正方形になる。下に、その数を位ごとに書く */
function Strips({ n }: { n: number }) {
  const [ones, rest] = [Math.floor(n / 10), n % 10];
  const thin = SIDE / 10;
  return (
    <Svg h={176} label={`0.1 の板が ${n} 本。10 本ずつで、1 の正方形が ${ones} つと、残りの板が ${rest} 本`}>
      {range(0, 3).map((k) => <rect key={k} x={LEFT + k * (SIDE + GAP)} y="6" width={SIDE} height={SIDE} fill="none" stroke={C.line} stroke-width="1.500" />)}
      {range(0, n - 1).map((i) => {
        const full = i < ones * 10;
        return <rect key={i} x={r1(LEFT + Math.floor(i / 10) * (SIDE + GAP) + (i % 10) * thin)} y="6" width={thin} height={SIDE} fill={full ? C.blue : C.red} fill-opacity={full ? 0.3 : 0.55} stroke={full ? C.blue : C.red} stroke-width="1" />;
      })}
      {[[ones, 'blue', '一の位'], [rest, 'red', TENTH]].map(([v, c, name], i) => (
        <g key={i}>
          <rect x={98 + i * 78} y="92" width="66" height="54" rx="4" fill="none" stroke={C[c as 'blue' | 'red']} stroke-width="2" />
          <Tx x={131 + i * 78} y={130} s={v} size={32} bold c={c as 'blue' | 'red'} />
          <Tx x={131 + i * 78} y={167} s={name as string} size={13} />
        </g>
      ))}
      <circle cx="170" cy="140" r="4.500" fill={C.ink} />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '0.1 の板', min: 0, max: 39, start: 23, unit: '本' }],
  draw: ({ n }) => <Strips n={n} />,
  say: ({ n }) => {
    const [ones, rest] = [Math.floor(n / 10), n % 10];
    if (n < 10) return `0.1 が ${n} 本で、**${n ? `0.${n}` : 0}** です。10 本になるまでは、1 の正方形ができないので、一の位は 0 です。`;
    return rest ? `10 本ごとに、1 の正方形ができます。1 が ${ones} つと、0.1 が ${rest} 本で、**${ones}.${rest}** です。` : `0.1 が ${n} 本で、ちょうど **${ones}** です。10 本集まったので、一の位が 1 つ増え、右の位は 0 に戻りました。`;
  },
});
