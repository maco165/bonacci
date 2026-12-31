import { Plane, type P2 } from '../../lib/charts';
import { rand } from '../../lib/drill';
import { fig, h, steps, type Doc } from '../../lib/reading';
import { C, num, r1, range, Svg, Tx } from '../../lib/svg';

/** 揺れ 10%・平均 4% の A と、揺れ 20%・平均 8% の B を、A の割合 w (0 から 1)、相関 rho で混ぜたときの [揺れ, 平均] */
const mix = (w: number, rho: number): P2 => { const [p, q] = [10 * w, 20 * (1 - w)]; return [Math.sqrt(p * p + q * q + 2 * rho * p * q), 4 * w + 8 * (1 - w)]; };

/** 混ぜる 3 つの [揺れ, 平均] (%)。相関はどれも 0 */
const THREE = [[10, 4], [20, 8], [15, 6]];
const of = (ws: number[]): P2 => [Math.hypot(...ws.map((w, i) => w * THREE[i][0])), ws.reduce((s, w, i) => s + w * THREE[i][1], 0)];
/** 割合を変えた 200 通り */
const TRIES = (() => { const r = rand(41); return range(1, 200).map(() => { const [p, q] = [r.int(0, 100), r.int(0, 100)].sort((a, b) => a - b); return of([p / 100, (q - p) / 100, 1 - q / 100]); }); })();
/** 平均を決めたときの、揺れのいちばん小さい混ぜ方。3 つ目の割合を 1% ずつ変えてさがす */
const EDGE = range(4, 8, 0.1).map((m) => range(0, 1, 0.01).map((c) => { const b = (m - 4 - 2 * c) / 4; return [1 - b - c, b, c]; }).filter((ws) => ws.every((w) => w > -1e-9)).map(of).reduce((p, q) => (q[0] < p[0] ? q : p)));
const TIP = EDGE.reduce((best, p, i) => (p[0] < EDGE[best][0] ? i : best), 0);

const Cloud = () => {
  const [X, Y] = [(v: number) => r1(36 + (v - 6) * 18.8), (v: number) => r1(176 - (v - 3) * 28)];
  const line = (ps: P2[]) => `M${ps.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`;
  return (
    <Svg h={200} label={`横は揺れ、縦は収益率の平均。3 つを混ぜた 200 通りの点が、A (10, 4)、B (20, 8)、C (15, 6) の間に広がる。左のふちの曲線は、いちばん左の点 (約 ${num(r1(EDGE[TIP][0]))}, 約 ${num(EDGE[TIP][1])}) より上の側が青`}>
      {range(4, 8).map((v) => <g key={v}><path d={`M36 ${Y(v)}H330`} stroke={C.line} /><Tx x={30} y={Y(v) + 4.5} s={v} at="end" size={13} c="soft" /></g>)}
      {range(8, 20, 2).map((v) => <Tx key={v} x={X(v)} y={192} s={v} size={13} c="soft" />)}
      <path d="M36 8V176H332" fill="none" stroke={C.ink} stroke-width="1.3" />
      <path d={TRIES.map(([x, y]) => `M${X(x)} ${Y(y)}h0`).join('')} stroke={C.soft} stroke-width="3.4" stroke-linecap="round" opacity="0.6" />
      <path d={line(EDGE.slice(0, TIP + 1))} fill="none" stroke={C.soft} stroke-width="2.5" />
      <path d={line(EDGE.slice(TIP))} fill="none" stroke={C.blue} stroke-width="4" stroke-linecap="round" />
      {THREE.map(([x, y], i) => <g key={i}><circle cx={X(x)} cy={Y(y)} r="5" fill={C.ink} stroke={C.face} stroke-width="1.5" /><Tx x={X(x) + 9} y={Y(y) + 13} s={'ABC'[i]} at="start" size={15} bold halo /></g>)}
      <Tx x={42} y={17} s="収益率の平均 (%)" at="start" size={13} c="soft" halo /><Tx x={332} y={169} s="揺れ (%)" at="end" size={13} c="soft" halo />
    </Svg>
  );
};

export default {
  lead: '揺れ (標準偏差) を横、収益率の平均を縦に取ると、揺れが同じ点のうち、いちばん上に来る混ぜ方です。そういう点をつないだ線を、効率的フロンティアといいます。1 つだけのときと同じ揺れのまま、平均が高くなることもあります。',
  body: [
    h('揺れが同じでも、平均はちがう'),
    '例として、A の 1 年の収益率は、揺れが 10%、平均が 4% とします。B は、揺れが 20%、平均が 8% です。計算のために作った数で、[[variance-correlation|相関]]は 0 です。毎年の始めに、A を 60%、B を 40% にそろえて混ぜます。',
    steps(
      ['$√{6^2 + 8^2} = 10$', '揺れ (%)。A の分は $0.6 × 10 = 6$、B の分は $0.4 × 20 = 8$'],
      ['$0.6 × 4 + 0.4 × 8 = 5.6$', '収益率の平均 (%)。割合で重みを付けた平均'],
    ),
    'この数なら、揺れは A だけと同じ 10% のまま、平均は 4% から 5.6% に上がります。',
    h('打ち消し合う分だけ、左へふくらむ'),
    '割合を少しずつ変えて点を打つと、曲線になります。[[diversification|揺れは打ち消し合う]]ので、点は、A と B を結ぶ直線より左に来ます。平均は割合だけで決まるので、上や下には動きません。',
    fig(
      <Plane x={[5, 21.6]} y={[3, 8.6]} h={180} grid={[2, 1]} xt={[10, 20].map((v) => [v, `${v}`])} yt={[4, 6, 8].map((v) => [v, `${v}`])} names={['揺れ (%)', '平均 (%)']} curves={[1, 0.5, -0.5, 0].map((rho) => ({ p: (t: number) => mix(t, rho), t: [0, 1] as P2, c: rho ? 'soft' as const : 'blue' as const, dash: rho === 1 }))} points={[{ at: [10, 4], name: 'A', c: 'ink', d: [8, 6] }, { at: [20, 8], name: 'B', c: 'ink', d: [8, 4] }, ...[1, 0.5, -0.5, 0].map((rho) => ({ at: mix(0.6, rho), c: rho ? 'ink' as const : 'blue' as const }))]} label="横が揺れ、縦が収益率の平均。A (10, 4) と B (20, 8) を結ぶ 4 本の線。A が 60% の点の高さは、どれも 5.6%。揺れは、相関 1 の直線で 14%、相関 0.5 で約 12.2%、相関 0 で 10%、相関 −0.5 で約 7.2%" />,
      '相関は、左の線から −0.5、0 (青)、0.5、1 (点線)。真ん中の 4 つの点は、どれも A が 60%、B が 40% です。',
    ),
    '揺れが、A だけより小さくなる混ぜ方もあります。相関が $10 ÷ 20 = 0.5$ (小さいほうの揺れ ÷ 大きいほうの揺れ) より小さいときです。図の相関 0.5 の線は、A より左へは出ません。',
    h('いちばん左より下は、選ばれない'),
    '相関が 0 なら、いちばん左は B が 20% の点で、揺れは約 8.9% です。いちばん上の動く図で、B をこれより減らすと、真上に、揺れが同じで平均の高い点が出ます。平均の高いほうを選ぶなら、下の側は選ばれません。残る上の側を、**効率的フロンティア** といいます。',
    '3 つ以上を混ぜるときは、平均を決めて、分散 (揺れの 2 乗) がいちばん小さい割合をさがします。[[r:best-share|条件のある最小の問題]]です。平均を少しずつ変えると、左のふちが 1 点ずつ決まります。',
    fig(<Cloud />, '相関がどれも 0 の、3 つを混ぜた例です。細かい点は、割合を 0% から 100% の間で、乱数で決めた 200 通り。青い線が、効率的フロンティアです。'),
    '上の側では、平均を上げるほど、揺れも大きくなります。平均より揺れの分だけ低い年の収益率は、A 60%、B 40% なら $5.6 − 10 = −4.4$ (%) です。B だけなら $8 − 20 = −12$ (%) で、もっと減ります。どこにするかは、揺れをどこまで受け入れるかで変わり、計算だけでは決まりません。',
    h('数が変われば、答えも変わる'),
    '実際の平均や揺れや相関は、過ぎた期間から見積もる数です。これからも同じとは限りません。',
    '相関が 0 ではなく 0.5 だったなら、$√{6^2 + 8^2 + 2 × 0.5 × 6 × 8} ≒ 12.2$ です。同じ A 60%、B 40% でも、揺れは A だけより大きくなります。見積もりがずれると、いちばん上に来る混ぜ方も変わります。計算で分かるのは、「この数なら」という答えまでです。',
  ],
} satisfies Doc;
