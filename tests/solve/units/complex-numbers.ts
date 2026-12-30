import type { Solve } from '../check';
import { calc, maths, must, near, quadratic, rule } from './lib/calc';

const left = (s: string) => s.split(' = ')[0];
/** a + bi の a と b */
const parts = (s: string) => { const a = calc(s, { i: 0 }); return [a, calc(s, { i: 1 }) - a]; };

export default [
  ({ raw }) => {
    const s = maths(raw)[0];
    const over = /^\{(.+)\|(.+)\}$/.exec(s);
    if (over) { // 分母の共役を掛ける
      const [[a, b], [c, d]] = [parts(over[1]), parts(over[2])];
      const [p, q] = [(a * c + b * d) / (c * c + d * d), (b * c - a * d) / (c * c + d * d)];
      must(near(p * c - q * d, a) && near(p * d + q * c, b), raw);
      return [p, q];
    }
    const [two, one, zero] = quadratic(rule(s, 'i')); // i の 2 次式とみて展開し、i^2 を −1 にする
    return [zero - two, one];
  },
  ({ raw }) => {
    const [a, b, c] = quadratic(rule(left(maths(raw)[0])));
    const d = b * b - 4 * a * c;
    return d > 0 ? '異なる 2 つの実数解' : d === 0 ? '重解' : '異なる 2 つの虚数解';
  },
  // 2 つの解を実際に求めて、式に入れる。虚数解のときは u ± vi
  ({ raw }) => {
    const m = maths(raw);
    const [a, b, c] = quadratic(rule(left(m[0])));
    const [u, d] = [-b / (2 * a), (b * b - 4 * a * c) / (4 * a * a)];
    if (d >= 0) return calc(m[3], { α: u - Math.sqrt(d), β: u + Math.sqrt(d) });
    const known: Record<string, number> = { 'α^2 + β^2': 2 * (u * u + d), '(α − β)^2': 4 * d, 'α^2β + αβ^2': (u * u - d) * 2 * u };
    must(m[3] in known, m[3]);
    return known[m[3]];
  },
  // グラフから実数解 r を読み、x − r で割って、残りの 2 次方程式を解く
  ({ raw, fig }) => {
    const f = rule(maths(raw)[1]);
    const r = Number(/x 軸とは x = (−?\d+) の 1 点だけ/.exec(fig.label)![1].replace('−', '-'));
    must(near(f(r), 0) && fig.points[0].at[0] === r && [-3, 0, 2].every((x) => near(fig.curves[0].f(x), f(x))), `図と式が合わない: ${raw}`);
    const b = (f(1) + f(-1)) / 2 - f(0) + r;
    const c = (f(1) - f(-1)) / 2 - 1 + r * b;
    must([1.5, 4, -5].every((x) => near(f(x), (x - r) * (x * x + b * x + c))) && b * b < 4 * c, raw);
    return [-b / 2, Math.sqrt(4 * c - b * b) / 2];
  },
  ({ raw }) => {
    const m = maths(raw);
    if (raw.includes('余り')) return rule(m[0])(-rule(m[1])(0)); // x − r で割った余りは、x = r の値
    const [p, q] = parts(m[3]); // もう 1 つの解は p − qi。和が −a、積が b
    must(m[2] === 'x^2 + ax + b = 0' && q !== 0, raw);
    return [-2 * p, p * p + q * q];
  },
] satisfies Solve[];
