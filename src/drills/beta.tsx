import { Plane, type P2 } from '../lib/charts';
import { look, n, num, plot, type Drill } from '../lib/drill';
import { tidy } from '../lib/svg';

const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** 式の途中の負の数は、かっこに入れる */
const mid = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const marks = (vs: number[]) => vs.map((v): [number, string] => [v, n(v)]);
/** 8 か月分の、市場の収益率 (%)。和は 0 */
const MARKET = [1, 2, -4, -3, -2, -1, 3, 4];
/** 直線からのずれの組。−2 から 2 の整数で、和も、市場の収益率を掛けた和も 0。先に決めた直線が、そのまま回帰直線になる。後ろの 6 つを決めると、前の 2 つも決まる */
const GAPS = Array.from({ length: 5 ** 6 }, (_, k) => {
  const rest = [1, 5, 25, 125, 625, 3125].map((unit) => (Math.floor(k / unit) % 5) - 2);
  const [s, t] = rest.reduce(([a, b], d, i) => [a + d, b + d * MARKET[i + 2]], [0, 0]);
  return [t - 2 * s, s - t, ...rest];
}).filter((ds) => ds.every((d) => Math.abs(d) <= 2) && ds.reduce((v, d) => v + d * d, 0) >= 10);
/** 4 番の小さい図で、点が目もりの字に重ならない組。横の「0」と「4」は、市場が 1%, 3%, 4% の点。縦の「4」は、−1% の点 */
const CLEAR = GAPS.filter((ds) => [0, 6, 7].every((i) => ds[i] >= 0) && ds[5] <= 1);
/** A と B のベータ、A の割合 (%)、混ぜたもののベータ。混ぜたものの直線が、格子の点をいくつも通る組 */
const MIXES = [0.2, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.4, 1.5, 1.6, 1.8, 2, 2.5, 3].flatMap((a, _, all) => all.flatMap((b) => [20, 30, 40, 50, 60, 70, 80].map((w) => [a, b, w, tidy((w * a + (100 - w) * b) / 100)]))).filter(([a, b, , mix]) => Math.abs(a - b) >= 1 && [0.5, 1, 1.5, 2].includes(mix));

export default [
  // 散布図の回帰直線から、傾きを読む
  (r) => {
    const [beta, right] = r.pick([[0.5, 2], [0.6, 5], [0.8, 5], [1, 1], [1.2, 5], [1.4, 5], [1.5, 2]]);
    for (;;) {
      const [a, d] = [r.int(-2, 2), r.pick(GAPS)];
      const f = (x: number) => tidy(a + beta * x);
      const ps = MARKET.map((x, i): P2 => [x, tidy(f(x) + d[i])]);
      // 「市場 (%)」の字に点と線が、横の軸の目もりの字に点が、重ならないようにする
      if (ps.some(([x, y]) => Math.abs(y) > 7.5 || (x > 2 && y > -0.5 && y < 2.5) || (x % 2 === 0 && y > -2 && y < 0)) || (f(5) > 0 && f(3) < 2.3)) continue;
      const up = tidy(beta * right);
      return num('図は、市場と A 社の株の、月ごとの収益率 (%) の例です。青い線は回帰直線で、この傾きをベータといいます。A 社の株のベータは？', beta, `直線は、右へ ${right} 進むと ${up} 上がるので、$${up} ÷ ${right} = ${beta}$ です。市場の収益率が 1% 高い月は、A 社の株も、平均で ${beta}% 高くなります。1 回ごとには、直線から外れます。`, {
        fig: <Plane zero x={[-5, 5]} y={[-8, 8]} h={210} xt={marks([-4, -2, 2, 4])} yt={marks([-6, -4, -2, 2, 4, 6])} names={['市場 (%)', 'A 社の株 (%)']} curves={[{ f, c: 'blue' }]} points={ps.map((p) => ({ at: p, c: 'ink' as const }))} label={`横は市場、縦は A 社の株の収益率。回帰直線は ${at([0, a])} と ${at([right, a + up])} を通る。点は ${ps.map(at).join(', ')}`} />,
      });
    }
  },
  // 共分散と分散からベータを出し、市場が動いたときの見込みを出す
  (r) => {
    const [beta, v] = r.pick([0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 1.6, 2, 2.5].flatMap((b) => [4, 5, 10, 16, 20, 25].filter((v) => Number.isInteger(tidy(b * v))).map((v) => [b, v])));
    const [k, a] = [r.signed(5), r.pick([0, 0, 1, 2, -1])];
    const [cov, y] = [tidy(beta * v), tidy(a + beta * k)];
    return num(`市場と A 社の株の、月ごとの収益率 (%) の例です。市場の分散は ${v}、2 つの共分散は ${cov} です。市場が 0% の月、株は平均 ${n(a)}% です。株のベータは？ 市場が ${n(k)}% の月、株は平均で何 % の見込み？`, [beta, y],
      `ベータは、共分散を市場の分散で割って、$${cov} ÷ ${v} = ${beta}$ です。市場が ${n(k)}% の月の見込みは、${a ? `$${n(a)} + ${beta} × ${mid(k)} = ${n(y)}$` : `$${beta} × ${mid(k)} = ${n(y)}$`} で、平均 ${n(y)}% です。1 回ごとには、これより上にも下にも外れます。`,
      { neg: true, parts: [['ベータは'], ['見込みは', '%']] });
  },
  // 混ぜたもののベータは、割合で重みを付けた平均
  (r) => {
    const goal = r.pick([0.5, 1, 1.5, 2]);
    const [a, b, w] = r.pick(MIXES.filter((m) => m[3] === goal));
    const c = r.int(-2, 2);
    const line = (beta: number) => (x: number) => tidy(c + beta * x);
    const right = Number.isInteger(goal) ? 1 : 2;
    return plot(`A のベータは ${a}、B のベータは ${b} で、市場が 0% の月の平均は、どちらも ${n(c)}% です。毎月、A を ${w}%、B を ${100 - w}% で混ぜます。横を市場、縦を混ぜたものの収益率 (%) にした回帰直線が通る点を、2 つ打ってください。`, { x: [-5, 5], y: [-5, 5], need: 2, on: (x, y) => y === line(goal)(x), show: [{ f: line(goal) }, { f: line(a), c: 'soft', dash: true }, { f: line(b), c: 'soft', dash: true }] },
      `混ぜたもののベータは、割合で重みを付けた平均で、$${w / 100} × ${a} + ${tidy(1 - w / 100)} × ${b} = ${goal}$ です。市場が 0% の月の平均は ${n(c)}% のままなので、$${at([0, c])}$ と、右へ ${right}、上へ ${goal * right} 進んだ $${at([right, c + goal * right])}$ を通ります。答えの図の点線は、A と B の直線です。`);
  },
  // ベータと、直線からのずれの大きさは、別のこと
  (r) => {
    const [low, high] = r.pick([[0.5, 1.5], [1, 2], [0.5, 2]]);
    const [steep, wide, d] = [r.pick([true, false]), r.pick([true, false]), r.pick(CLEAR)];
    const beta = (s: boolean) => (s ? high : low);
    const draw = ([s, w]: boolean[]) => {
      const far = d.map((v) => tidy(v * (w ? 1.5 : 0.3)));
      const f = (x: number) => tidy(beta(s) * x);
      return <Plane small zero x={[-5, 5]} y={[-11, 11]} h={140} grid={2} xt={marks([4])} yt={marks([4, 8])} names={['', '']} curves={[{ f, c: 'blue' }]} points={MARKET.map((x, i) => ({ at: [x, tidy(f(x) + far[i])] as P2, c: 'ink' as const }))} label={`直線は ${at([-4, f(-4)])} と ${at([4, f(4)])} を通る。点の、直線からのたてのずれは、いちばん大きいもので ${Math.max(...far.map(Math.abs))}`} />;
    };
    return look(`横を市場、縦を株の収益率 (%) にした、4 つの株の例です。青い線は回帰直線です。ベータが ${beta(steep)} で、直線からのずれが${wide ? '大きい' : '小さい'}のは？`, [[steep, wide], [steep, !wide], [!steep, wide], [!steep, !wide]].map(draw),
      `ベータは直線の傾きなので、右へ 4 進むと ${4 * beta(steep)} 上がる図です。2 つあるうち、点が直線${wide ? 'から大きく外れている' : 'の近くにある'}ほうです。ずれは、市場の動きでは表せない、その株だけの分です。ベータが同じでも、ずれの大きさは株ごとにちがいます。`);
  },
  // CAPM の式に数を入れる、逆に戻る
  (r) => {
    const [free, gap] = [r.pick([1, 2, 3]), r.pick([4, 5, 6])];
    const market = free + gap;
    const [one, two] = r.shuffle([0.5, 0.8, 1.2, 1.5, 2]).slice(0, 2);
    const [fair, goal] = [one, two].map((b) => tidy(free + b * gap));
    return num(`CAPM というモデルは、株に見合う収益率 (%) を $r + β(m − r)$ とします。$β$ はベータです。揺れの無い率 $r$ が ${free}、市場の平均 $m$ が ${market} のとき、ベータが ${one} なら何 %？ ${goal}% になるベータは？`, [fair, two],
      `$${free} + ${one} × (${market} − ${free}) = ${fair}$ で、${fair}% です。${goal}% は、揺れの無い率より ${tidy(goal - free)} 高いので、$${tidy(goal - free)} ÷ (${market} − ${free}) = ${two}$ がベータです。モデルの中での数で、実際の収益率の約束ではありません。`,
      { parts: [[`ベータが ${one} なら`, '%'], [`${goal}% になるベータは`]] });
  },
] satisfies Drill;
