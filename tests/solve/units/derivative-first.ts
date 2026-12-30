import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, quadratic, rule, slope } from './lib/calc';

const int = (s: string) => Number(s.replace('−', '-'));
/** 「x < −1, x > 3」のように並ぶ範囲のどれかに、その x が入るか */
const inside = (o: string, x: number) => maths(o).some((one) => {
  const m = one.split(/ ([<>]) /);
  return m.every((sign, i) => i % 2 === 0 || (sign === '<' ? calc(m[i - 1], { x }) < calc(m[i + 1], { x }) : calc(m[i - 1], { x }) > calc(m[i + 1], { x })));
});

export default [
  // y の増えた量 ÷ x の増えた量
  ({ raw }) => {
    const f = rule(maths(raw)[0]);
    const [a, b] = /が (−?\d+) から (−?\d+) まで変わる/.exec(raw)!.slice(1).map(int);
    return (f(b) - f(a)) / (b - a);
  },
  // 前後の値から出した傾きと、どこでも同じ値になる式
  ({ raw, rawOpts }) => {
    const f = slope(rule(maths(raw)[0]));
    return only(rawOpts.map((o) => alike(rule(maths(o)[0]), f)));
  },
  ({ raw }) => {
    const [curve, at] = maths(raw);
    return slope(rule(curve))(int(at.split(' = ')[1]));
  },
  // f′(x) が正の所で、f(x) は増える
  ({ fig, rawOpts }) => {
    const f = fig.curves[0].f as (x: number) => number;
    const [, p, q, way] = /^x = (−?\d) と x = (−?\d) で x 軸と交わる、(上|下)に凸の放物線$/.exec(fig.label)!;
    must(near(f(int(p)), 0) && near(f(int(q)), 0) && quadratic(f)[0] > 0 === (way === '下') && fig.points.every((d: { at: number[] }, i: number) => d.at[1] === 0 && d.at[0] === int([p, q][i])), fig.label);
    const xs = Array.from({ length: 80 }, (_, i) => -5 + i * 0.127);
    return only(rawOpts.map((o) => xs.every((x) => inside(o, x) === f(x) > 0)));
  },
  // f′(x) = 0 の 2 つの x のうち、増えるから減るに変わるほうが極大
  ({ raw }) => {
    const f = rule(maths(raw)[0]);
    const [a, b, c] = quadratic(slope(f));
    const root = Math.sqrt(b * b - 4 * a * c);
    const at = [(-b - root) / (2 * a), (-b + root) / (2 * a)];
    const top = only(at.map((x) => slope(f)(x - 0.1) > 0 && slope(f)(x + 0.1) < 0));
    return [f(at[top]), f(at[1 - top])];
  },
] satisfies Solve[];
