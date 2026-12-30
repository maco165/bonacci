import { numbers, type Solve } from '../check';

/** 分数か小数か整数。「3/4」は 3 ÷ 4 */
const value = (s: string) => { const [a, b = 1] = numbers(s); return a / b; };
/** 「2/3 × 0.5 ÷ 4」のような式を、左から順に計算する */
const run = (s: string) => {
  const [first, ...rest] = s.split(/ ([×÷]) /);
  let v = value(first);
  for (let i = 0; i < rest.length; i += 2) v = rest[i] === '×' ? v * value(rest[i + 1]) : v / value(rest[i + 1]);
  return v;
};
/** 問題文から出した答えと、図の説明から出した答えが合うか */
const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);

export default [
  // たて × 横。図の説明は「1 辺 1 m …たて 4 分の 3 m」のように、分母が先
  ({ fig, nums: [a, b, c, d] }) => { const [, , q, p, s, r] = numbers(fig.label); return both((a / b) * (c / d), (p / q) * (r / s)); },
  // 掛けて 1 になる数
  ({ ask }) => 1 / value(ask),
  // 1 dL あたり = 面積 ÷ ペンキの量
  ({ fig, nums: [a, b, c, d] }) => { const [, q, p, s, r] = numbers(fig.label); return both((c / d) / (a / b), (r / s) / (p / q)); },
  ({ ask }) => run(ask.split(' を計算')[0]),
  // 本当に計算して、大きさを比べる
  ({ ask, opts }) => {
    const base = value(ask);
    const hit = opts.filter((o) => (ask.includes('小さくなる') ? run(o) < base - 1e-9 : run(o) > base + 1e-9));
    return hit.length === 1 ? hit[0] : NaN;
  },
] satisfies Solve[];
