import { play } from '../lib/play';
import { C, Svg, Tx, type Color } from '../lib/svg';

/** 1 列に、上と下の 2 個。上が null の列は、相手のいない 1 個 */
export type Col = 'gap' | [top: Color | null, low: Color];
export const cols = (n: number, c: Color): Col[] => Array.from({ length: n }, () => [c, c]);

/** 点を 2 個ずつの組にして、枠で囲む。names は、何列目から何列目までの下に付ける字か */
export function Pairs({ at, names, label }: { at: Col[]; names: [from: number, to: number, text: string][]; label: string }) {
  const wide = (c: Col) => (c === 'gap' ? 36 : 30);
  const total = at.reduce((s, c) => s + wide(c), 0);
  const x = at.map((_, i) => (340 - total) / 2 + at.slice(0, i).reduce((s, c) => s + wide(c), 0));
  return (
    <Svg h={106} label={label}>
      {at.map((c, i) => c !== 'gap' && (
        <g key={i}>
          {c[0] && <rect x={x[i] + 2} y="5" width="26" height="62" rx="13" fill={C[c[0] === c[1] ? c[0] : 'gold']} fill-opacity=".18" stroke={C[c[0] === c[1] ? c[0] : 'gold']} stroke-width={c[0] === c[1] ? 1.500 : 2.500} />}
          {c.map((dot, k) => <circle key={k} cx={x[i] + 15} cy={21 + k * 30} r="9.500" fill={dot ? C[dot] : 'none'} stroke={dot ? 'none' : C.soft} stroke-width="1.500" stroke-dasharray={dot ? undefined : '3 3'} />)}
        </g>
      ))}
      {names.map(([a, b, s]) => <Tx key={a} x={(x[a] + x[b] + 30) / 2} y={92} s={s} size={15} />)}
    </Svg>
  );
}

export default play({
  switches: [{ key: 'join', name: '見せ方', opts: ['別々に見る', '合わせる'], start: 1 }],
  sliders: [
    { key: 'm', name: '偶数の、組の数 $m$', min: 1, max: 5, start: 3 },
    { key: 'n', name: '奇数の、組の数 $n$', min: 0, max: 4, start: 2 },
  ],
  draw: ({ join, m, n }) => {
    const odd: Col[] = [...cols(n, 'red'), [null, 'red']];
    return join
      ? <Pairs at={[...cols(m, 'blue'), ...odd]} names={[[0, m + n, `組が ${m + n} つと、余り 1 個`]]} label={`偶数 ${2 * m} 個と奇数 ${2 * n + 1} 個を合わせた点。2 個の組が ${m + n} つと、相手のいない点が 1 個`} />
      : <Pairs at={[...cols(m, 'blue'), 'gap', ...odd]} names={[[0, m - 1, `偶数 ${2 * m}`], [m + 1, m + 1 + n, `奇数 ${2 * n + 1}`]]} label={`偶数 ${2 * m} 個は、2 個の組が ${m} つ。奇数 ${2 * n + 1} 個は、組が ${n} つと、相手のいない点が 1 個`} />;
  },
  say: ({ join, m, n }) => (join ? `組は $${m} + ${n} = ${m + n}$ つに増えても、余りは **1 個** のままです。だから $${2 * m} + ${2 * n + 1} = ${2 * (m + n) + 1}$ は奇数です。` : `偶数の ${2 * m} は、2 個の組だけでできています。奇数の ${2 * n + 1} は、2 個の組を作ると 1 個余ります。`),
});
