import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const [S, LEFT, TOP] = [33, 62, 34];

/** たてに 3 つずつ並べた点。横に囲むと 3 人分、たてに囲むと 3 個ずつ */
function Share({ all, each }: { all: number; each: boolean }) {
  const cols = all / 3;
  return (
    <Svg h={142} label={each ? `点が ${all} 個。3 個ずつを 1 人分として囲むと、${cols} 人分` : `点が ${all} 個。3 人分に分けて囲むと、1 人分は ${cols} 個`}>
      {each
        ? range(0, cols - 1).map((k) => <rect key={k} x={LEFT + k * S + 2} y={TOP - 3} width={S - 4} height={S * 3 + 6} rx="13" fill={C.red} fill-opacity=".14" stroke={C.red} stroke-width="1.800" />)
        : range(0, 2).map((k) => <rect key={k} x={LEFT - 3} y={TOP + k * S + 2} width={cols * S + 6} height={S - 4} rx="13" fill={C.blue} fill-opacity=".14" stroke={C.blue} stroke-width="1.800" />)}
      {range(0, all - 1).map((i) => <circle key={i} cx={LEFT + (Math.floor(i / 3) + 0.5) * S} cy={TOP + ((i % 3) + 0.5) * S} r="8.500" fill={each ? C.red : C.blue} />)}
      {each
        ? range(1, cols).map((k) => <Tx key={k} x={LEFT + (k - 0.5) * S} y={TOP - 12} s={k} size={14} bold />)
        : range(1, 3).map((k) => <Tx key={k} x={LEFT - 10} y={TOP + (k - 0.5) * S + 5} s={`${k} 人目`} at="end" size={13} />)}
      {each && <Tx x={LEFT - 10} y={TOP - 12} s="何人目" at="end" size={13} />}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '全部の数', min: 3, max: 24, step: 3, start: 12, unit: '個' }],
  switches: [{ key: 'kind', name: '分け方', opts: ['3 人で分ける', '3 個ずつ配る'], start: 0 }],
  draw: ({ n, kind }) => <Share all={n} each={kind === 1} />,
  say: ({ n, kind }) => (kind ? `${n} 個を 3 個ずつ配ると、**${n / 3} 人**に配れます。$3 × ${n / 3} = ${n}$` : `${n} 個を 3 人で分けると、1 人分は **${n / 3} 個**です。$${n / 3} × 3 = ${n}$`),
});
