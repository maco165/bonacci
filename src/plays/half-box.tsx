import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 集まり方ごとの、小さいほうから u (0〜1) の所にある値 */
const SHAPES = [(u: number) => u, (u: number) => u ** 2.2, (u: number) => 1 - (1 - u) ** 2.2];
/** n 個を 4 つの組に分ける。組の大きさと、境目に来るデータの番号 */
const split = (n: number) => {
  const half = Math.floor(n / 2);
  const g = Math.floor(half / 2);
  const edges = [...(half % 2 ? [g, n - 1 - g] : []), ...(n % 2 ? [half] : [])];
  return { half, g, edges };
};

export default play({
  switches: [{ key: 's', name: 'データの集まり方', opts: ['均等', '左に集まる', '右に集まる'], start: 1 }],
  sliders: [{ key: 'n', name: 'データの個数', min: 8, max: 20, start: 12, unit: '個' }],
  draw: ({ s, n }) => {
    const { half, g, edges } = split(n);
    const v = Array.from({ length: n }, (_, i) => SHAPES[s]((i + 0.5) / n));
    const [top, X] = [(i: number) => r1(26 + (288 * i) / (n - 1)), (x: number) => r1(20 + 300 * x)];
    const mid = (a: number, b: number) => (v[Math.floor((a + b) / 2)] + v[Math.ceil((a + b) / 2)]) / 2;
    const [q1, m, q3] = [mid(0, half - 1), mid(0, n - 1), mid(n - half, n - 1)];
    const starts = [0, half - g, n - half, n - g]; // それぞれの組の、いちばん左の番号
    const pad = r1(Math.min(9, 144 / (n - 1) - 0.8)); // 組の枠の、点の外側の余白。となりの枠と重ならない幅
    const inBox = (i: number) => v[i] >= q1 - 1e-9 && v[i] <= q3 + 1e-9;
    return (
      <Svg h={206} label={`${n} 個のデータを小さい順に並べ、${g} 個ずつの 4 つの組に分けた図。下の箱ひげ図の箱に入るのは、真ん中の 2 組${edges.length ? `と、境目の ${edges.length} 個` : ''}`}>
        <Tx x={6} y={14} s="小さい順" at="start" size={13} c="soft" />
        {starts.map((a, k) => <rect key={k} x={r1(top(a) - pad)} y="22" width={r1(top(a + g - 1) - top(a) + pad * 2)} height="22" rx={pad} fill={C[k % 3 ? 'red' : 'blue']} fill-opacity=".16" stroke={C[k % 3 ? 'red' : 'blue']} stroke-width="1.6" />)}
        {starts.map((a, k) => <Tx key={k} x={(top(a) + top(a + g - 1)) / 2} y={59} s={`${g} 個`} size={13} bold halo />)}
        {v.map((x, i) => <path key={i} d={`M${top(i)} ${edges.includes(i) ? 40 : 64}L${X(x)} 112`} stroke={C[inBox(i) ? 'red' : 'blue']} stroke-opacity=".45" />)}
        {v.map((x, i) => <g key={i} fill={C[inBox(i) ? 'red' : 'blue']}><circle cx={top(i)} cy="33" r="5.5" /><circle cx={X(x)} cy="117" r="4.6" /></g>)}
        <path d="M12 131H328" stroke={C.ink} stroke-width="1.4" />
        <g fill="none" stroke={C.ink} stroke-width="2.2"><path d={`M${X(v[0])} 165H${X(q1)}M${X(q3)} 165H${X(v[n - 1])}M${X(v[0])} 157v16M${X(v[n - 1])} 157v16`} /><rect x={X(q1)} y="149" width={r1(X(q3) - X(q1))} height="32" fill={C.red} fill-opacity=".16" /><path d={`M${X(m)} 149v32`} stroke-width="3.6" /></g>
        <Tx x={(X(q1) + X(q3)) / 2} y={199} s={`箱の中 ${v.filter((_, i) => inBox(i)).length} 個`} size={14} bold halo />
      </Svg>
    );
  },
  say: ({ n }) => {
    const { g, edges } = split(n);
    const box = 2 * g + edges.length;
    return edges.length ? `${g} 個ずつの 4 組と、境目の ${edges.length} 個に分かれます。箱に入るのは、境目も数えて ${n} 個のうち **${box} 個** です。` : `${g} 個ずつの 4 組に分かれます。箱に入るのは真ん中の 2 組で、${n} 個のうち **${box} 個** です。`;
  },
});
