import { numbers, type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

/** √n を k√m にする。[k, m]。m は、2 乗の約数をもう持たない */
const root = (n: number): [number, number] => {
  must(Number.isInteger(n) && n > 0, '正の整数か');
  for (let k = Math.floor(Math.sqrt(n)); ; k--) if (n % (k * k) === 0) return [k, n / (k * k)];
};
const square = (n: number) => root(n)[1] === 1;
/** 数直線の説明から、点の名前と、およその値 */
export const marks = (label: string) => [...label.matchAll(/([A-D]) は (?:約 )?(−?[\d.]+)/g)].map((m) => ({ name: m[1], at: Number(m[2].replace('−', '-')) }));

/** 四捨五入する位の、1 つ上の位の 1 (1000 分の 1 を 1 とした整数) と、結果を書くときの小数のけた数 */
const PLACES: Record<string, [unit: number, digits: number]> = { 一の位: [10000, 0], 小数第一位: [1000, 0], 小数第二位: [100, 1] };
/** 四捨五入する位の数字が 0〜4 なら切り捨て、5〜9 なら切り上げる */
const rounded = (t: number, unit: number) => { const rest = t % unit; return t - rest + (Math.floor(rest / (unit / 10)) >= 5 ? unit : 0); };
/** 四捨五入して v になる数の、いちばん小さい数と、それより大きくて v にならない最初の数。1000 分の 1 ずつ調べる */
const range = (ask: string) => {
  const [, place, value] = /はかり、(\S+?)を四捨五入すると、(\d+(?:\.\d+)?) (?:cm|kg|g) でした/.exec(ask)!;
  const [unit, digits] = PLACES[place];
  must((value.split('.')[1] ?? '').length === digits, `四捨五入した位まで、書いてあるか: ${value}`);
  const v = Math.round(Number(value) * 1000);
  must(v > 0 && v % unit === 0, 'その位を四捨五入した値か');
  let low = v - unit;
  while (rounded(low, unit) !== v) low++;
  let high = low;
  while (rounded(high, unit) === v) high++;
  return [low / 1000, high / 1000];
};
/** 10 で割る回数を数えて、整数の部分を 1 けたにする */
const power = (ask: string) => {
  const [, value, list] = /はかった値の (\d+) m は、有効数字 \(\S+?\) が ([\d、, ]+?) です。/.exec(ask)!;
  const digits = numbers(list);
  must(value.startsWith(digits.join('')) && /^0+$/.test(value.slice(digits.length)), '有効数字のあとが、位を表す 0 だけか');
  must(digits.at(-1) !== 0, '終わりの 0 が、答えの小数から消えないか');
  must(ask.includes('整数の部分は 1 けた'), 'a の大きさが、決まるか');
  let [a, n] = [Number(value), 0];
  while (a >= 10) { a /= 10; n++; }
  must(near(a, digits.reduce((s, d, i) => s + d / 10 ** i, 0)), '有効数字だけで書けるか');
  return [a, n];
};

export default [
  ({ nums: [n] }) => [Math.sqrt(n), -Math.sqrt(n)],
  // 2 乗して n に近いもの。小数第 1 位までの値で見分ける
  ({ nums: [n], fig, opts }) => { const all = marks(fig.label); return opts.indexOf(all[theOne(all, (p) => Math.abs(p.at - Math.sqrt(n)) < 0.06)].name); },
  // 分数・終わりのある小数・2 乗の数の √ は有理数。π と、2 乗の数でない数の √ は無理数
  // はかった値の問いは、四捨五入する前の範囲か、a × 10ⁿ の形
  ({ ask, opts }) => ask.includes('四捨五入') ? range(ask) : ask.includes('有効数字') ? power(ask) : theOne(opts, (o) => {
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
