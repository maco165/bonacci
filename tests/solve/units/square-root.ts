import { type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

/** √n を k√m にする。[k, m]。m は、2 乗の約数をもう持たない */
const root = (n: number): [number, number] => {
  must(Number.isInteger(n) && n > 0, '正の整数か');
  for (let k = Math.floor(Math.sqrt(n)); ; k--) if (n % (k * k) === 0) return [k, n / (k * k)];
};
const square = (n: number) => root(n)[1] === 1;
/** 数直線の説明から、点の名前と、およその値 */
export const marks = (label: string) => [...label.matchAll(/([A-D]) は (?:約 )?(−?[\d.]+)/g)].map((m) => ({ name: m[1], at: Number(m[2].replace('−', '-')) }));

export default [
  ({ nums: [n] }) => [Math.sqrt(n), -Math.sqrt(n)],
  // 2 乗して n に近いもの。小数第 1 位までの値で見分ける
  ({ nums: [n], fig, opts }) => { const all = marks(fig.label); return opts.indexOf(all[theOne(all, (p) => Math.abs(p.at - Math.sqrt(n)) < 0.06)].name); },
  // 分数・終わりのある小数・2 乗の数の √ は有理数。π と、2 乗の数でない数の √ は無理数
  ({ opts }) => theOne(opts, (o) => {
    if (o === 'π') return true;
    const m = /^−?\d*√(\d+)$/.exec(o);
    if (m) return !square(Number(m[1]));
    must(/^−?(\d+(\.\d+)?|\d+\/\d+)$/.test(o), `読めない選択肢: ${o}`);
    return false;
  }),
  // √a × √b = √(ab)。a/√b は、分母と分子に √b を掛けて a√b/b
  ({ ask, nums: [a, b] }) => {
    if (ask.includes('×')) return root(a * b)[0];
    const [k, m] = root(b);
    must(near((a * k) / b, Math.round((a * k) / b)) && m > 1, '整数 × √ の形になるか');
    return (a * k) / b;
  },
  // 1 辺は √面積
  ({ nums: [a, b] }) => { const [[k, m], [l, n]] = [root(a), root(b)]; must(m === n && m > 1, '√ の中が同じになるか'); return k + l; },
] satisfies Solve[];
