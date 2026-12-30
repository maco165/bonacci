import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, rule } from './lib/calc';

type F = (x: number) => number;
const straight = (f: F) => near(f(1) - f(0), f(0) - f(-1)) && near(f(3) - f(1), 2 * (f(1) - f(0)));
/** 図の説明が、その曲線に合っているか */
const fits = (label: string, f: F) => {
  const start = near(f(0), label.startsWith('原点') ? 0 : 1);
  if (label.endsWith('直線')) return start && straight(f) && f(1) > f(0) === label.includes('右上がり');
  if (label.includes('急に上がる')) return start && f(2) - f(1) > f(1) - f(0) && f(1) > f(0) && (label.startsWith('原点') || f(-4) > 0);
  return start && near(f(60), label.includes('−1') ? -1 : 0) && f(1) < f(0);
};
/** 「x < −2」の範囲に、その x が入るか */
const inside = (s: string, x: number) => { const [, sign, edge] = /^x ([<>]) (.+)$/.exec(s)!; return sign === '<' ? x < calc(edge) : x > calc(edge); };

export default [
  // 指数法則で計算する。累乗根は「m 乗して a になる数」
  ({ ask, raw }) => {
    const root = /^\$\^(\d)√(\d+)\$/.exec(raw);
    if (!root) return calc(maths(raw)[0]);
    const [m, a] = [Number(root[1]), Number(root[2])];
    must(ask.includes(`${m} 乗して ${a} になる`), ask);
    let v = 1;
    while (v ** m < a) v++;
    must(v ** m === a, `${a} は ${m} 乗の数ではない`);
    return v;
  },
  // 底が 1 より大きければ増え、小さければ減る。いつも (0, 1) を通り、x 軸より上
  ({ raw, figs }) => {
    const y = rule(maths(raw)[0]);
    figs.forEach((f) => must(fits(f.label, f.curves[0].f), f.label));
    const said = only(figs.map((f) => f.label === `(0, 1) を通り、いつも x 軸より上で、右へ行くほど${y(1) > y(0) ? '急に上がる' : ' 0 に近づく'}曲線`));
    must(said === only(figs.map((f) => alike(f.curves[0].f, y))), '説明と図がちがう');
    return said;
  },
  // 式に x を入れて、点を出す
  ({ raw }) => rule(maths(raw)[0]),
  // 境目を避けた x を順に入れて、不等式が成り立つ所と、選択肢の範囲をくらべる
  ({ raw, fig, rawOpts }) => {
    const [, left, sign, right] = /^(.+) ([<>]) (.+)$/.exec(maths(raw)[0])!;
    const [f, line] = [rule(left), calc(right)];
    must(alike(fig.curves[0].f, f) && near(fig.curves[1].f(0), line) && fig.label.endsWith(`直線 y = ${line}`), fig.label);
    const xs = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5];
    return only(rawOpts.map((o) => xs.every((x) => inside(maths(o)[0], x) === (sign === '<' ? f(x) < line : f(x) > line))));
  },
  // 半分か 2 倍を何回くり返すかを数える
  ({ ask, raw, nums: [hours] }) => {
    const half = ask.includes('半分');
    const goal = half ? 1 / calc(maths(raw)[0]) : Number(/はじめの (\d+) 倍/.exec(ask)![1]);
    let [times, v] = [0, 1];
    while (v < goal) { v *= 2; times++; }
    must(v === goal, ask);
    return hours * times;
  },
] satisfies Solve[];
