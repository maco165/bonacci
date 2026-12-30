import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { exact, mixed, num, round, run } from './lib/moves';

const PARTS = Array.from({ length: 101 }, (_, i) => i);
/** 曲線の形を、両端を結ぶ線とくらべて言葉にする */
const form = (f: (x: number) => number) => {
  const inside = PARTS.slice(1, -1);
  const over = inside.map((x) => f(x) - (f(0) + ((f(100) - f(0)) * x) / 100));
  if (over.every((d) => near(d, 0))) return '両端を結ぶ、まっすぐな線';
  if (over.every((d) => d > 0)) return '両端を結ぶ線より、上へふくらむ曲線';
  if (!over.every((d) => d < 0)) return '?';
  // 1 日ぶんずつの傾きが 2 通りだけなら、折れた線
  const slopes = new Set(PARTS.slice(1).map((x) => (f(x) - f(x - 1)).toFixed(6)));
  return Math.min(...Array.from({ length: 10001 }, (_, i) => f(i / 100))) < 0.01 && slopes.size <= 3 ? '途中で 0 まで下がり、折れて上がる線' : slopes.size > 50 ? '両端を結ぶ線より、下へなめらかにへこむ曲線' : '?';
};

export default [
  // 50 ずつ置いて、1 年分だけ動かす
  ({ ask, fig }) => {
    const [, year] = /^図は、A と B の年ごとの収益率の例です。毎年の始めに、額を半分ずつにそろえます。(\d 年目)の全体の収益率は何 %？ 減ったときは、− を付けて答えてください。$/.exec(ask)!;
    const list = fig.label.split('。').at(-1)!.split('、').map((s) => /^(\d 年目) A (−?\d+)・B (−?\d+)$/.exec(s)!);
    must(list.every(([, name, a, b], i) => name === fig.data[i][0] && num(a) === fig.data[i][1] && num(b) === fig.data[i][2] && num(a) % fig.minor === 0 && num(b) % fig.minor === 0), fig.label);
    const [, , a, b] = list[only(list.map((m) => m[1] === year))];
    return exact(run(50, [num(a)]) + run(50, [num(b)]) - 100, 0, ask);
  },
  // 上がる・下がるの 4 通りから、標準偏差を直接出す
  ({ ask }) => {
    const [, a, b, relation] = /^例として、揺れ \(標準偏差\) が (\d+)% の A と、(\d+)% の B を考えます。相関が (0) のとき、半分ずつ混ぜた全体の揺れは何 %？$/.exec(ask)!.map(Number);
    return exact(mixed(a, b, 50, relation), 0, ask);
  },
  ({ ask }) => {
    const [, a, b] = /^例として、揺れ \(標準偏差\) が (\d+)% の A と、(\d+)% の B を、半分ずつ混ぜます。相関が 1 のときと −1 のとき、全体の揺れは何 %？$/.exec(ask)!.map(Number);
    return [1, -1].map((relation) => exact(mixed(a, b, 50, relation), 1, ask));
  },
  // A の割合を 1% ずつ変えて、全体の揺れを出し、図の線とくらべる
  ({ ask, figs }) => {
    const [a, b, relation] = /^揺れ \(標準偏差\) が (\d+)% の A と (\d+)% の B を混ぜます。相関が (−?[01]) のとき、横を A の割合 \(%\)、縦を全体の揺れ \(%\) にしたグラフは？$/.exec(ask)!.slice(1).map(num);
    const said = figs.map((f) => {
      const [, shape, ...high] = /^(.+)。A が 0% で高さ ([\d.]+)、50% で高さ ([\d.]+)、100% で高さ ([\d.]+)$/.exec(f.label)!;
      must(shape === form(f.curves[0].f) && [0, 50, 100].every((x, i) => Math.abs(f.curves[0].f(x) - num(high[i])) < 0.0500001), `${f.label} / ${form(f.curves[0].f)}`);
      return [0, 50, 100].every((x, i) => Math.abs(mixed(a, b, x, relation) - num(high[i])) < 0.0500001);
    });
    must(only(said) === only(figs.map((f) => PARTS.every((x) => Math.abs(f.curves[0].f(x) - mixed(a, b, x, relation)) < 1e-6))), ask);
    return only(said);
  },
  // 割合を 1% ずつ動かして、揺れがいちばん小さい所をさがす。収益率の平均は、割合の分だけ置いて足す
  ({ ask, fig }) => {
    const [ra, rb] = /^図は、A と B を混ぜた全体の揺れの例です \(相関は 0\)。収益率の平均は、A が (−?\d+)%、B が (−?\d+)% とします。揺れがいちばん小さい所の、A の割合と、全体の収益率の平均は？$/.exec(ask)!.slice(1).map(num);
    const [left, right, x, y] = /^横は A の割合、縦は全体の揺れ。左の端 \(A が 0%\) で (\d+)%、右の端 \(A が 100%\) で (\d+)% の、下へへこんだ曲線。いちばん低い点は、横 (\d+)%、縦 約 ([\d.]+)%$/.exec(fig.label)!.slice(1).map(num);
    const all = PARTS.map((w) => mixed(right, left, w, 0));
    const best = only(all.map((v) => near(v, Math.min(...all))));
    must(best === x && round(all[best], 1) === y && fig.points[0].at[0] === x && near(fig.points[0].at[1], all[best]) && PARTS.every((w) => Math.abs(fig.curves[0].f(w) - all[w]) < 1e-6), fig.label);
    return [best, exact(run(best, [ra]) + run(100 - best, [rb]) - 100, 1, ask)];
  },
] satisfies Solve[];
