import { frac, gcd, lcm, pick, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Fracs } from '../lib/shapes';
import { range } from '../lib/svg';

type F = [number, number];
const show = ([a, b]: F) => `$${fr(a, b)}$`;
/** 約分できない真分数。分母は 12 まで */
const PROPER = [2, 3, 4, 5, 6, 8, 9, 10, 12].flatMap((b) => range(1, b - 1).filter((a) => gcd(a, b) === 1).map((a): F => [a, b]));
/** 分母のちがう 2 つの分数。all は、そろえた分母。p と q は、通分したあとの分子 */
const PAIRS = PROPER.flatMap((x) => PROPER.filter((y) => x[1] !== y[1] && lcm(x[1], y[1]) <= 30).map((y) => {
  const all = lcm(x[1], y[1]);
  return { x, y, all, p: (x[0] * all) / x[1], q: (y[0] * all) / y[1] };
}));
const done = (top: number, all: number) => gcd(top, all) === 1; // 約分が要らない
/** 足しても 1 をこえない組と、引ける組。約分が要るものは分けておく */
const SUMS = PAIRS.filter(({ p, q, all }) => p + q < all);
const GAPS = PAIRS.filter(({ p, q }) => p > q);
const [ADD, TAKE] = [SUMS.filter(({ p, q, all }) => done(p + q, all) && all <= 24), GAPS.filter(({ p, q, all }) => done(p - q, all) && all <= 24)];
const [ADD2, TAKE2] = [SUMS.filter(({ p, q, all }) => !done(p + q, all)), GAPS.filter(({ p, q, all }) => !done(p - q, all))];
/** 帯分数のひき算で、答えが 1 より小さくなる組。2 と x から、1 と y を引く (x は y より小さい) */
const MIXED = PAIRS.filter(({ p, q, all }) => p < q && all <= 12 && done(all + p - q, all));

export default [
  // 図を見て、分母をそろえて足す
  (r) => {
    const { x, y, all, p, q } = r.pick(ADD);
    return frac(`$${fr(...x)} + ${fr(...y)}$ は？`, [p + q, all], `分母を、${x[1]} と ${y[1]} の最小公倍数 ${all} にそろえます。$${fr(p, all)} + ${fr(q, all)} = ${fr(p + q, all)}$`, {
      fig: <Fracs rows={[[...x, show(x)], [...y, show(y)]]} label={`同じ長さの帯が 2 本。上は ${x[1]} 等分した ${x[0]} 個分、下は ${y[1]} 等分した ${y[0]} 個分に色が付いている`} />,
    });
  },
  (r) => {
    const { x, y, all, p, q } = r.pick(TAKE);
    const [thing, unit, used] = r.pick([['牛乳', 'L', '飲みました'], ['リボン', 'm', '使いました'], ['さとう', 'kg', '使いました']]);
    return frac(`${thing}が ${show(x)} ${unit} あります。${show(y)} ${unit} ${used}。残りは何 ${unit}？`, [p - q, all], `分母を ${all} にそろえて、分子どうしを引きます。$${fr(...x)} − ${fr(...y)} = ${fr(p, all)} − ${fr(q, all)} = ${fr(p - q, all)}$`);
  },
  // 答えが約分できる
  (r) => {
    const add = r.int(0, 1) === 1;
    const { x, y, all, p, q } = r.pick(add ? ADD2 : TAKE2);
    const [sign, top] = add ? ['+', p + q] : ['−', p - q];
    const [a, b] = reduce(top, all);
    return frac(`$${fr(...x)} ${sign} ${fr(...y)}$ は？ 約分して答えます。`, [a, b], `通分すると、$${fr(p, all)} ${sign} ${fr(q, all)} = ${fr(top, all)}$ です。分母と分子を ${all / b} で割って、$${fr(a, b)}$ です。`);
  },
  // 帯分数は、仮分数に直すと引ける
  (r) => {
    const { x, y, all, p, q } = r.pick(MIXED);
    const big = r.int(2, 4);
    const [up, down] = [big * all + p, (big - 1) * all + q];
    return frac(`$${big}${fr(...x)} − ${big - 1}${fr(...y)}$ は？`, [up - down, all], `仮分数に直して、分母をそろえます。$${fr(big * x[1] + x[0], x[1])} − ${fr((big - 1) * y[1] + y[0], y[1])} = ${fr(up, all)} − ${fr(down, all)} = ${fr(up - down, all)}$`);
  },
  // 分母どうし・分子どうしを足すまちがいに、答えの大きさで気付く
  (r) => {
    const b = r.int(2, 6);
    const d = r.int(b + 1, 9);
    const all = lcm(b, d);
    return pick(`$${fr(1, b)} + ${fr(1, d)} = ${fr(2, b + d)}$ と計算した人がいます。答えがおかしいと分かるのは、なぜ？`, [`足す前の $${fr(1, b)}$ より、小さくなっているから`, '答えが 1 より小さいから', '分子が 2 になっているから'], `$${fr(1, b)}$ は $${fr(2, 2 * b)}$ なので、$${fr(2, b + d)}$ より大きい数です。足したのに減っています。分母を ${all} にそろえると、$${fr(all / b, all)} + ${fr(all / d, all)} = ${fr(all / b + all / d, all)}$ です。`);
  },
] satisfies Drill;
