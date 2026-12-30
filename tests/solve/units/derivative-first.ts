import type { Asked, Solve } from '../check';
import { alike, calc, maths, must, near, only, quadratic, rule, slope } from './lib/calc';

const int = (s: string) => Number(s.replace('−', '-'));
/** 「x < −1, x > 3」のように並ぶ範囲のどれかに、その x が入るか */
const inside = (o: string, x: number) => maths(o).some((one) => {
  const m = one.split(/ ([<>]) /);
  return m.every((sign, i) => i % 2 === 0 || (sign === '<' ? calc(m[i - 1], { x }) < calc(m[i + 1], { x }) : calc(m[i - 1], { x }) > calc(m[i + 1], { x })));
});

type F = (x: number) => number;
const STEP = 1 / 32; // 整数の x を、ちょうど通る刻み
/** 3 次関数の [山の x, 山の高さ, 谷の x, 谷の高さ]。山は両どなりより高い所、谷は低い所。上がり続けるときは空 */
const bumps = (f: F) => {
  const xs = Array.from({ length: 319 }, (_, i) => (i - 159) * STEP); // −5 < x < 5
  const [tops, lows] = [1, -1].map((way) => xs.filter((x) => way * (f(x) - f(x - STEP)) > 0 && way * (f(x) - f(x + STEP)) > 0).map((x) => [x, f(x)]));
  must(tops.length === lows.length && tops.length < 2 && (tops.length === 1 || xs.every((x) => f(x + STEP) > f(x))), '山と谷が 1 つずつでも、上がり続けるのでもない');
  return [...tops, ...lows].flat();
};
const fits = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => near(v, b[i]));
/** 問いの式の山と谷をさがして、同じ所に山と谷がある図を選ぶ */
const graph = ({ raw, figs }: Asked) => {
  must(/^\$y = .+\$ のグラフは？ 1 目もりは 1 です。$/.test(raw), raw);
  const y = rule(maths(raw)[0]);
  const mine = bumps(y);
  must(new Set(figs.map((g) => g.label)).size === figs.length, '同じ図が 2 つある');
  return only(figs.map((g) => {
    // 選ばない図も、読み上げが曲線のとおりで、山と谷が図の中に見えているかを確かめる
    const [{ f, from, to }, ...more] = g.curves as { f: F; from?: number; to?: number }[];
    const own = bumps(f);
    const said = /^x = (−?\d+) で高さ (−?\d+) の山、x = (−?\d+) で高さ (−?\d+) の谷になる曲線$/.exec(g.label);
    must(said ? fits(own, said.slice(1).map(int)) : g.label === '山も谷も無く、右へ行くほど上がり続ける曲線' && !own.length, `図と読み上げが合わない: ${g.label} / ${own}`);
    must(!more.length && from === undefined && to === undefined && (g.grid ?? 1) === 1 && own.every((v, i) => { const [low, high] = i % 2 ? g.y : g.x; return low < v && v < high; }), `山か谷が、図からはみ出す: ${g.label}`);
    must(fits(own, mine) === alike(f, y), `山と谷は同じなのに、式とちがう曲線: ${g.label}`);
    return fits(own, mine);
  }));
};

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
  (q) => {
    const { raw, figs } = q;
    if (figs.length) return graph(q);
    const f = rule(maths(raw)[0]);
    const [a, b, c] = quadratic(slope(f));
    const root = Math.sqrt(b * b - 4 * a * c);
    const at = [(-b - root) / (2 * a), (-b + root) / (2 * a)];
    const top = only(at.map((x) => slope(f)(x - 0.1) > 0 && slope(f)(x + 0.1) < 0));
    return [f(at[top]), f(at[1 - top])];
  },
] satisfies Solve[];
