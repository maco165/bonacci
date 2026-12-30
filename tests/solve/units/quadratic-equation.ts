import { type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';
import { terms } from './expand-factor';
import { marks } from './square-root';

/** 左 − 右 を ax² + bx + c にする */
const poly = (s: string) => { const [l, , r] = sides(s); const [a, b, c] = terms(l); const [d, e, f] = terms(r); return [a - d, b - e, c - f]; };
/** ax² + bx + c = 0 の 2 つの解。小さいほうから。入れて 0 になるかも見る */
const roots = ([a, b, c]: number[]) => {
  const d = b * b - 4 * a * c;
  must(d > 0, '解が 2 つか');
  const all = [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)].sort((p, q) => p - q);
  must(all.every((x) => near(a * x * x + b * x + c, 0)), '解を入れると 0 か');
  return all;
};

export default [
  ({ raw }) => { const all = roots(poly(maths(raw)[0])); must(all.every((x) => near(x, Math.round(x))), '解が整数か'); return all; },
  ({ ask, raw, fig, opts }) => {
    const [small, big] = roots(poly(maths(raw)[0]));
    must(/小さいほうを表す|大きいほうを表す/.test(ask), 'どちらの解か');
    const x = ask.includes('小さいほうを表す') ? small : big;
    const all = marks(fig.label);
    return opts.indexOf(all[theOne(all, (p) => Math.abs(p.at - x) < 0.06)].name);
  },
  // x の係数の半分の 2 乗を、両辺に足す
  ({ raw }) => {
    const [, b, c] = poly(maths(raw)[0]);
    const [p, q] = [b / 2, (b / 2) ** 2 - c];
    must(q > 0, '解があるか');
    return [p, q];
  },
  ({ raw }) => {
    const [eq, shown] = maths(raw);
    const [a, b, c] = poly(eq);
    must(shown === `x = {${-b < 0 ? '−' : ''}${Math.abs(b)} ± √□|${2 * a}}`, '書いてある −b と 2a が合うか');
    const d = b * b - 4 * a * c;
    must(d > 0, '√ の中が正か');
    return d;
  },
  // 横を x とすると、x(x + 差) = 面積。長さなので、正の解だけ
  ({ raw, nums: [more, area], fig }) => {
    must(raw.startsWith('たてが横より') && maths(fig.label).length === 0 && fig.label.includes(`x + ${more} cm`), '図が、問いと同じか');
    const [minus, plus] = roots([1, more, -area]);
    must(minus < 0 && calc('x(x + d)', { x: plus, d: more }) === area, '正の解が 1 つか');
    return plus;
  },
] satisfies Solve[];
