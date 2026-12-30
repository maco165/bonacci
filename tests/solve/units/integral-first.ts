import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, quadratic, rule, slope } from './lib/calc';

type F = (x: number) => number;
const int = (s: string) => Number(s.replace('−', '-'));
/** a から b までの定積分。3 次までの整式なら、両はしと真ん中の 3 つの値で正しく出る */
const integral = (f: F, a: number, b: number) => ((b - a) / 6) * (f(a) + 4 * f((a + b) / 2) + f(b));

export default [
  // 微分すると、もとの式に戻る。C はどんな数でもよい
  ({ raw, rawOpts }) => {
    const f = rule(/^∫\((.+)\) dx$/.exec(maths(raw)[0])![1]);
    return only(rawOpts.map((o) => [0, 7].every((C) => alike(slope((x) => calc(maths(o)[0], { x, C })), f))));
  },
  ({ raw }) => {
    const [, a, b, f] = /^∫_\{(.+?)\}\^\{(.+?)\} \((.+)\) dx$/.exec(maths(raw)[0])!;
    return integral(rule(f), int(a), int(b));
  },
  // ずっと x 軸より上なので、定積分がそのまま面積
  ({ raw, fig }) => {
    const [curve, , from, to] = maths(raw);
    const f = rule(curve);
    const [a, b] = [from.split(' = ')[1], to].map((s) => int(s.replace('x = ', '')));
    const [, said, p, q] = /^(.+) のグラフと x 軸のあいだを、x = (−?\d) から x = (−?\d) まで塗った図$/.exec(fig.label)!;
    must(alike(rule(said.replaceAll('²', '^2')), f) && int(p) === a && int(q) === b, fig.label);
    must(alike(fig.curves[0].f, f) && alike(fig.fill[0].f, f) && fig.fill[0].from === a && fig.fill[0].to === b && f(a) > 0 && f(b) > 0 && f(0) > 0, '図とちがう');
    return integral(f, a, b);
  },
  // 交わる 2 点のあいだで、上の線と下の線の差を足し合わせる
  ({ raw, fig }) => {
    const [curve, other] = maths(raw);
    const [f, g] = [rule(curve), other === 'x' ? () => 0 : rule(other)];
    const [a, b, c] = quadratic((x) => f(x) - g(x));
    const root = Math.sqrt(b * b - 4 * a * c);
    const [p, q] = [(-b - root) / (2 * a), (-b + root) / (2 * a)];
    const said = /x = (−?\d) と x = (−?\d) で/.exec(fig.label)!;
    must(near(int(said[1]), p) && near(int(said[2]), q) && fig.label.startsWith(`放物線 ${curve.replaceAll('^2', '²')} `), fig.label);
    must(alike(fig.curves[0].f, f) && alike(fig.fill[0].f, f) && alike(fig.fill[0].g ?? (() => 0), g) && near(fig.fill[0].from, p) && near(fig.fill[0].to, q), '図とちがう');
    return Math.abs(integral((x) => f(x) - g(x), p, q));
  },
  // F(x) は、0 から x までの f(x) の定積分
  ({ fig, figs }) => {
    const f = fig.curves[0].f as F;
    const [, zero, way] = /^y = f\(x\) のグラフ。x = (−?\d) で x 軸と交わる、右(上|下)がりの直線$/.exec(fig.label)!;
    must(near(f(int(zero)), 0) && f(1) > f(0) === (way === '上') && near(f(3) - f(2), f(1) - f(0)), fig.label);
    const F = (x: number) => integral(f, 0, x);
    figs.forEach((g) => {
      const [, at, shape] = /^原点を通り、x = (−?\d) が(山|谷)になる放物線$/.exec(g.label)!;
      const h = g.curves[0].f as F;
      must(near(h(0), 0) && near(slope(h)(int(at)), 0) && quadratic(h)[0] < 0 === (shape === '山'), g.label);
    });
    return only(figs.map((g) => alike(g.curves[0].f, F)));
  },
] satisfies Solve[];
