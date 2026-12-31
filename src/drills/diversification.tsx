import { Bars, Plane } from '../lib/charts';
import { look, n, num, term, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** A を x% 混ぜたときの、全体の揺れ (%)。a と b は A と B の揺れ、rho は相関 */
const risk = (x: number, a: number, b: number, rho: number) => {
  const [p, q] = [(x / 100) * a, (1 - x / 100) * b];
  return Math.sqrt(Math.max(0, p * p + q * q + 2 * rho * p * q));
};
const RATES = range(-40, 60, 10).filter(Boolean);
/** 半分ずつで、相関が 0 のときの全体の揺れが、整数になる組 */
const HALVES = [[30, 40], [60, 80], [10, 24], [16, 12], [32, 24], [48, 14], [40, 42], [20, 48], [18, 24], [36, 48], [16, 30]].flatMap(([a, b]) => [[a, b], [b, a]]);
/** A と B の揺れと、相関が 0 のとき全体の揺れがいちばん小さくなる A の割合 (%)。割合は b² ÷ (a² + b²) */
const LOWS = [[20, 20], [20, 10], [10, 20], [30, 10], [10, 30]].map(([a, b]) => ({ a, b, x: (100 * b * b) / (a * a + b * b) }));

export default [
  // 半分ずつ混ぜると、全体の収益率は 2 つの平均。向きが逆の年は、打ち消し合う
  (r) => {
    const years = Array.from({ length: 4 }, () => { const a = r.pick(RATES); return [a, r.pick(RATES.filter((v) => v !== a))]; });
    const k = r.int(0, 3);
    const [a, b] = years[k];
    const ans = (a + b) / 2;
    return num(`図は、A と B の年ごとの収益率の例です。毎年の始めに、額を半分ずつにそろえます。${k + 1} 年目の全体の収益率は何 %？ 減ったときは、− を付けて答えてください。`, ans, `半分ずつなので、全体の収益率は 2 つの平均です。$(${n(a)}${term(b)}) ÷ 2 = ${n(ans)}$ なので、${n(ans)}% です。${a * b < 0 ? '上げと下げが、打ち消し合っています。' : '同じ向きに動いた年は、打ち消し合いません。'}`, { unit: '%', neg: true, fig: <Bars min={-40} max={60} step={20} minor={10} unit="%" names={['A', 'B']} data={years.map(([p, q], i): [string, number, number] => [`${i + 1} 年目`, p, q])} /> });
  },
  // 相関が 0 なら、足せるのは分散
  (r) => {
    const [a, b] = r.pick(HALVES);
    const ans = risk(50, a, b, 0);
    return num(`例として、揺れ (標準偏差) が ${a}% の A と、${b}% の B を考えます。相関が 0 のとき、半分ずつ混ぜた全体の揺れは何 %？`, ans, `半分ずつなので、揺れは ${a / 2}% と ${b / 2}% になります。相関が 0 なら足せるのは分散で、$√{${a / 2}^2 + ${b / 2}^2} = √{${ans * ans}} = ${ans}$ です。${ans}% は、2 つの揺れの平均の ${(a + b) / 2}% より小さい値です。`, { unit: '%' });
  },
  // 相関が 1 のときと −1 のとき
  (r) => {
    const [a, b] = r.pick([true, false, false]) ? Array(2).fill(r.int(1, 6) * 10) : r.some(2, 1, 6).map((v) => v * 10);
    const [p, q] = [a / 2, b / 2];
    return num(`例として、揺れ (標準偏差) が ${a}% の A と、${b}% の B を、半分ずつ混ぜます。相関が 1 のときと −1 のとき、全体の揺れは何 %？`, [p + q, Math.abs(p - q)], `半分ずつなので、揺れは ${p}% と ${q}% です。相関が 1 なら、平均からいつも同じ向きにずれるので、足して ${p + q}% です。−1 なら、いつも逆向きにずれて打ち消し合うので、$${Math.max(p, q)} − ${Math.min(p, q)} = ${Math.abs(p - q)}$ で ${Math.abs(p - q)}% です。`, { parts: [['相関が 1 なら', '%'], ['相関が −1 なら', '%']] });
  },
  // 相関と、混ぜる割合のグラフ
  (r) => {
    const [a, b] = r.pick([[20, 20], [30, 20], [20, 30], [30, 10], [10, 30], [40, 10], [10, 40]]);
    const [top, half] = [Math.max(a, b), (a + b) / 2];
    const curves: [(x: number) => number, string][] = [
      [(x) => risk(x, a, b, 1), '両端を結ぶ、まっすぐな線'],
      [(x) => risk(x, a, b, 0), '両端を結ぶ線より、下へなめらかにへこむ曲線'],
      [(x) => risk(x, a, b, -1), '途中で 0 まで下がり、折れて上がる線'],
      [(x) => risk(x, a, b, 1) + top * 0.00012 * x * (100 - x), '両端を結ぶ線より、上へふくらむ曲線'],
    ];
    const right = r.int(0, 2);
    const zero = (100 * b) / (a + b); // 相関が −1 のとき、揺れが 0 になる A の割合
    const draw = ([f, shape]: [(x: number) => number, string]) => <Plane small zero x={[0, 100]} y={[0, top * 1.35]} h={120} grid={[25, 10]} xt={[[50, '50'], [100, '100']]} yt={[...new Set([a, b])].map((v): [number, string] => [v, `${v}`])} names={['', '']} curves={[{ f, c: 'blue' }]} label={`${shape}。A が 0% で高さ ${b}、50% で高さ ${tidy(Math.round(f(50) * 10) / 10)}、100% で高さ ${a}`} />;
    const why = [
      `相関が 1 なら、平均からいつも同じ向きにずれるので、打ち消し合いません。揺れは割合どおりの平均で、半分ずつなら ${half}% です。グラフは、両端を結ぶまっすぐな線になります。`,
      `相関が 0 なら、半分ずつの揺れは $√{${a / 2}^2 + ${b / 2}^2} ≒ ${tidy(Math.round(risk(50, a, b, 0) * 10) / 10)}$ で、平均の ${half}% より小さくなります。両端を結ぶ線より、下へへこみます。`,
      `相関が −1 なら、平均からいつも逆向きにずれて打ち消し合います。A が ${zero}% のとき、$${zero / 100} × ${a} = ${tidy(1 - zero / 100)} × ${b}$ と同じ大きさになり、全体の揺れは 0 です。`,
    ][right];
    return look(`揺れ (標準偏差) が ${a}% の A と ${b}% の B を混ぜます。相関が ${n(1 - right)} のとき、横を A の割合 (%)、縦を全体の揺れ (%) にしたグラフは？`, [curves[right], ...curves.filter((_, i) => i !== right)].map(draw), why);
  },
  // 揺れのいちばん小さい割合と、収益率の平均
  (r) => {
    const { a, b, x } = r.pick(LOWS);
    const [w, rest] = [x / 100, tidy(1 - x / 100)];
    const all = (p: number, q: number) => tidy(w * p + rest * q);
    const [p, q] = r.pick(range(1, 12).flatMap((p) => range(-8, 16).filter((q) => q && Math.abs(p - q) > 1 && all(p, q) >= 1 && Number.isInteger(all(p, q))).map((q) => [p, q])));
    const low = tidy(Math.round(risk(x, a, b, 0) * 10) / 10);
    return num(`図は、A と B を混ぜた全体の揺れの例です (相関は 0)。収益率の平均は、A が ${p}%、B が ${n(q)}% とします。揺れがいちばん小さい所の、A の割合と、全体の収益率の平均は？`, [x, all(p, q)], `いちばん低い点の、横の目もりは ${x}% です。収益率の平均は、揺れとちがって、割合で重みを付けた平均になります。$${w} × ${p} ${q < 0 ? '−' : '+'} ${rest} × ${Math.abs(q)} = ${all(p, q)}$ なので、${all(p, q)}% です。`, { parts: [['A の割合', '%'], ['収益率の平均', '%']], fig: <Plane zero x={[0, 100]} y={[0, 35]} h={170} grid={[10, 10]} xt={range(20, 100, 20).map((v): [number, string] => [v, `${v}`])} yt={[10, 20, 30].map((v): [number, string] => [v, `${v}`])} names={['A の割合 (%)', '全体の揺れ (%)']} curves={[{ f: (v) => risk(v, a, b, 0), c: 'blue' }]} points={[{ at: [x, risk(x, a, b, 0)] }]} label={`横は A の割合、縦は全体の揺れ。左の端 (A が 0%) で ${b}%、右の端 (A が 100%) で ${a}% の、下へへこんだ曲線。いちばん低い点は、横 ${x}%、縦 約 ${low}%`} /> });
  },
] satisfies Drill;
