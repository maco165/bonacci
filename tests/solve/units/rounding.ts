import { numbers, type Solve } from '../check';

const PLACE: Record<string, number> = { 十: 10, 百: 100, 千: 1000, 一万: 10000 };
const placeOf = (ask: string) => PLACE[/して、?(十|百|千|一万)の位まで/.exec(ask)![1]];
/** 1 つ下の位の数字だけを見て、4 以下なら切り捨て、5 以上なら切り上げる */
const round = (n: number, unit: number) => (Math.floor(n / unit) + (Math.floor(n / (unit / 10)) % 10 >= 5 ? 1 : 0)) * unit;
/** 上から 1 けたのがい数 */
const top = (n: number) => round(n, 10 ** (String(n).length - 1));

/** だいたいの大きさが分かればよい場面 (○) と、ちょうどの数が要る場面 (×) */
const ROUGH: [RegExp, boolean][] = [
  [/雨の量を、棒グラフ|地球から月まで|花火大会に来た人の数|森に生えている木の数|県の人口の大きさ/, true],
  [/電話番号|給食を、用意|走の記録で、順位|出る時刻|レジで、お金をはらう|薬を飲む量/, false],
];

export default [
  ({ ask, nums: [n] }) => round(n, placeOf(ask)),
  // 切り上げて 800 になる小さいほうの端から、切り捨てて 800 になる大きいほうの端まで。図の線も、その範囲か確かめる
  ({ ask, fig }) => {
    const [unit, about] = [placeOf(ask), Number(/すると (\d+) になる/.exec(ask)![1])];
    const all = Array.from({ length: unit * 4 }, (_, i) => about - unit * 2 + i).filter((n) => n >= 0 && round(n, unit) === about);
    const range = [all[0], all[all.length - 1] + 1];
    if (JSON.stringify(fig.spans) !== JSON.stringify([[...range, false, true]])) throw new Error(`図の線がちがう: ${ask} ${JSON.stringify(fig.spans)}`);
    return range;
  },
  ({ opts }) => {
    const right = opts.filter((o) => {
      const kind = ROUGH.find(([word]) => word.test(o));
      if (!kind) throw new Error(`知らない場面: ${o}`);
      return kind[1];
    });
    if (right.length !== 1) throw new Error(`正しい選択肢が ${right.length} 個: ${opts.join(' / ')}`);
    return right[0];
  },
  ({ nums: [, price, count] }) => top(price) * top(count),
  // 3 つとも、本当の値段以上の数で足していれば、合計も本当の代金以上。それが 1000 以下なら必ず買える
  ({ fig, opts, nums }) => {
    const prices = (fig.rows as [string, string][]).map(([, s]) => numbers(s)[0]);
    const right = opts.filter((o) => {
      const used = numbers(o);
      const by = o.startsWith('切り上げ') ? Math.ceil : o.startsWith('切り捨て') ? Math.floor : Math.round;
      if (used.some((v, i) => v !== by(prices[i] / 100) * 100)) throw new Error(`${o}: 言葉と数が合わない (${prices.join(', ')})`);
      return used.every((v, i) => v >= prices[i]);
    });
    if (right.length !== 1) throw new Error(`正しい選択肢が ${right.length} 個: ${prices.join(', ')} ${opts.join(' / ')}`);
    if (prices.length !== 3 || nums[0] !== 1000) throw new Error('品物は 3 つ、持っているのは 1000 円');
    return right[0];
  },
] satisfies Solve[];
