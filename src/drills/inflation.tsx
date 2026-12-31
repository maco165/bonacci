import { Lines, Plane } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { r1, range, tidy } from '../lib/svg';

/** 1 年の倍率。年 4% なら 1.04、年 2% ずつ下がるなら 0.98 */
const up = (p: number) => tidy(1 + p / 100);
const whole = (...v: number[]) => v.every(Number.isInteger);

/** 前の貯金 (円) */
const HAD = 10000;
/** 値段が p0 円から p1 円へ、貯金が m 円へ変わるとき、買える数 now と、その変わり方 change (%) が割り切れる組 */
const SHOPS = [50, 100, 200, 250].flatMap((p0) => [0.5, 0.75, 0.8, 0.9, 1.2, 1.25, 1.5, 1.6, 1.75, 2].map((q) => tidy(p0 * q)).flatMap((p1) => (
  [HAD, 10500, 11000, 12000, 13500, 14000, 15000].map((m) => ({ p0, p1, m, now: tidy(m / p1), change: tidy(((m / p1) * p0) / 100 - 100) }))
))).filter(({ p1, now, change }) => whole(p1, now, change) && change && Math.abs(change) <= 50);
/** 額が同じまま減る組、額は増えたのに減る組、買える数が増える組 */
const SAME = SHOPS.filter(({ m, change }) => m === HAD && change < 0);
const LESS = SHOPS.filter(({ m, change }) => m > HAD && change < 0);
const MORE = SHOPS.filter(({ change }) => change > 0);

/** 額が年 a% で増え、値段が年 b% で動く組。g は問いに書く倍率。g で計算しても、くわしい値で計算しても、小数第 1 位までが同じで、ひき算とはちがう答えになる組だけ */
const REAL = range(0, 7).flatMap((a) => [-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8].map((b) => {
  const g = +((100 + a) / (100 + b)).toFixed(4);
  return { a, b, g, ans: r1((g - 1) * 100), both: [(g - 1) * 100, ((100 + a) / (100 + b) - 1) * 100] };
})).filter(({ a, b, ans, both }) => ans !== a - b && both.every((v) => r1(v) === ans && Math.abs(((Math.abs(v) * 10) % 1) - 0.5) >= 0.06));
/** 物価が上がって買える量が減る組、上がっても買える量が増える組、物価が下がる組 */
const [LOST, WON, FALL] = [REAL.filter(({ b, ans }) => b > 0 && ans < 0), REAL.filter(({ b, ans }) => b > 0 && ans > 0), REAL.filter(({ b }) => b < 0)];

/** 毎年 p% ずつ値段が上がるとき、同じ額で買える量。いまを 100 とする */
const worth = (p: number, t: number) => 100 / (1 + p / 100) ** t;
/** グラフの右の端 (年後) */
const END = 36;
const fade = (p: number, told: number[]) => (
  <Plane zero x={[0, END]} y={[0, 108]} h={205} grid={[5, 10]} xt={range(10, 30, 10).map((v) => [v, `${v} 年後`])} yt={range(20, 100, 20).map((v) => [v, `${v}`])} names={['', '買える量']} curves={[{ f: (t) => worth(p, t), c: 'blue' }]}
    label={`横が年数、縦が同じ額で買える量の、右下がりの曲線。下がり方は、だんだんゆるやかになる。いまは 100 で、${told.map((t) => `${t} 年後は約 ${Math.round(worth(p, t))}`).join('、')}`} />
);
/** 半分になるまでの年数。[率, 正しい年数, まちがいの年数]。まちがいの 1 つ目は、50 ÷ 率 */
const HALF: [number, number, number[]][] = [[3, 23, [17, 33, 10]], [4, 18, [12, 25, 35]], [5, 14, [10, 19, 27]], [6, 12, [8, 17, 25]]];
/** 残る割合。[率, 年数, 正しい割合, まちがいの割合]。まちがいの 1 つ目は、毎年同じ数だけ減ると考えた値に近い */
const LATER: [number, number, number, number[]][] = [[2, 30, 55, [40, 70, 25]], [3, 20, 55, [40, 70, 25]], [3, 30, 41, [12, 26, 58]], [4, 20, 46, [20, 33, 62]], [4, 30, 31, [10, 48, 65]], [5, 20, 38, [10, 22, 55]], [5, 30, 23, [8, 38, 56]]];

/** 借りた 100 万円を m 万円で返すあいだに、値段が q% になる組。買える量の変わり方 change (%) が割り切れるもの */
const DEBTS = [100, 105, 110, 120, 135, 140, 150].flatMap((m) => [75, 80, 90, 120, 125, 150, 160, 200].map((q) => ({ m, q, change: tidy((m * 100) / q - 100) }))).filter(({ change }) => whole(change) && change && Math.abs(change) <= 50);

export default [
  // 買える数で数える
  (r) => {
    const { p0, p1, m, now, change } = r.pick(r.pick([SAME, LESS, LESS, MORE]));
    const before = HAD / p0;
    const save = m === HAD ? `${HAD} 円のままです` : `${HAD} 円から ${m} 円に増えました`;
    const end = change < 0 ? `額は${m === HAD ? '同じでも' : '増えても'}、買える数は減りました。` : p1 < p0 ? '値段が下がった分、買える数は増えました。' : '額のほうが大きく増えたので、買える数も増えました。';
    return num(`1 個 ${p0} 円の物が ${p1} 円に${p1 > p0 ? '上がり' : '下がり'}、貯金は ${save}。貯金で買えるのは、いま何個？ その数は、前より何 % 変わった？ 減ったら負の数で答えます。`, [now, change],
      `前は $${HAD} ÷ ${p0} = ${before}$ 個、いまは $${m} ÷ ${p1} = ${now}$ 個です。$${now} ÷ ${before} = ${tidy(now / before)}$ は、1 より ${tidy(Math.abs(change) / 100)} ${change < 0 ? '小さい' : '大きい'}ので、変化は ${n(change)}% です。${end}`,
      { neg: true, parts: [['いま', '個'], ['変化', '%']] });
  },
  // 実質の利回り
  (r) => {
    const { a, b, g, ans } = r.pick(r.pick([LOST, LOST, WON, FALL]));
    const save = a ? `貯金が年 ${a}% で増え` : '貯金の額は同じままで';
    return num(`${save}、物の値段が年 ${Math.abs(b)}% で${b > 0 ? '上がる' : '下がる'}とします。実質の利回り (買える量の、1 年の増え方) は何 %？ $${up(a)} ÷ ${up(b)} ≒ ${g}$ を使い、四捨五入して、小数第 1 位まで。減るときは負の数で答えます。`, ans,
      `買える量の倍率は、額の倍率 ÷ 値段の倍率です。$${g} − 1 = ${n(tidy(g - 1))}$ なので、約 ${n(ans)}% です。ひき算の $${a} − ${b < 0 ? `(${n(b)})` : b} = ${n(a - b)}$ は、近い値です。`, { neg: true, unit: '%' });
  },
  // 買える量のグラフから読む
  (r) => {
    const ask = (p: number) => `物の値段が毎年 ${p}% ずつ上がるとき、同じ額で買える量のグラフです (いまを 100 とします)。`;
    if (r.pick([true, false])) {
      const [p, years, wrong] = r.pick(HALF);
      const flat = tidy(50 / p);
      return pick(`${ask(p)}買える量が半分になるのは、およそ何年後？`, [years, ...wrong].map((v) => `約 ${v} 年後`),
        `高さが 50 になる所を読むと、約 ${years} 年後です。減り方はだんだんゆるやかになるので、毎年 ${p} ずつ減ると考えた $50 ÷ ${p} ${flat * 10 % 1 ? '≒' : '='} ${r1(flat)}$ 年より、長くかかります。`, { fig: fade(p, [10, 20, 30, END]) });
    }
    const [p, t, rest, wrong] = r.pick(LATER);
    const flat = 100 - p * t;
    return pick(`${ask(p)}${t} 年後に買える量は、いまのおよそ何 %？`, [rest, ...wrong].map((v) => `約 ${v}%`),
      `横が ${t} 年後の所の高さを読むと、約 ${rest} です。減り方はだんだんゆるやかになるので、${flat > 0 ? `毎年 ${p} ずつ減ると考えた $100 − ${p} × ${t} = ${flat}$ より、多く残ります。` : '0 にはなりません。'}`, { fig: fade(p, [10, 20, 30, END].filter((v) => v !== t)) });
  },
  // 給料と物価の折れ線から、額と買える量の向きがちがう年を読む
  (r) => {
    const rise = r.pick([true, false]); // 額は増え、買える量は減った年を聞くか、その逆か
    const kinds = r.shuffle([[true, true], [true, false], [false, true], [false, false]]); // 2 年目から 5 年目までの [給料が 100 より上か, 買える量が 1 年目より多いか]
    const years = kinds.map(([high, more]) => { const pay = r.pick(high ? [104, 106, 108, 110] : [90, 92, 94, 96]); return [pay, pay + (more ? -1 : 1) * r.pick([4, 6, 8])]; });
    const at = kinds.findIndex(([high, more]) => high === rise && more === !rise);
    const [pay, price] = years[at];
    return num(`A さんの給料と、物価 (物の値段をまとめた数) を、1 年目を 100 として表したグラフです。給料の額は 1 年目より${rise ? '多い' : '少ない'}のに、買える量は 1 年目より${rise ? '少ない' : '多い'}のは、何年目？`, at + 2,
      `買える量は、給料 ÷ 物価で決まります。給料が 100 より${rise ? '上' : '下'}で、物価が給料より${rise ? '高い' : '低い'}のは、${at + 2} 年目だけです。給料が ${pay}、物価が ${price} なので、$${pay} ÷ ${price}$ は 1 より${rise ? '小さく' : '大きく'}なります。`, {
        unit: '年目',
        fig: <Lines x={range(1, 5).map((v) => `${v} 年目`)} series={[{ name: '給料', values: [100, ...years.map((v) => v[0])] }, { name: '物価', values: [100, ...years.map((v) => v[1])] }]} min={80} max={120} step={10} minor={5} />,
      });
  },
  // 借りた側から見る
  (r) => {
    const { m, q, change } = r.pick(DEBTS);
    const move = q === 200 ? '2 倍になりました' : `${Math.abs(q - 100)}% ${q > 100 ? '上がり' : '下がり'}ました`;
    return num(`100 万円を借り、5 年後に、${m === 100 ? '同じ ' : ''}${m} 万円を返します。そのあいだに、物の値段は ${move}。返す額で買える量は、借りた額で買えた量より、何 % 変わった？ 減ったら負の数で答えます。`, change,
      `額は ${m / 100} 倍、値段は ${q / 100} 倍なので、$${m / 100} ÷ ${q / 100} = ${tidy(m / q)}$ より、${n(change)}% です。買える量で数えると、借りた側が返す分も、貸した側が受け取る分も、借りたときより${change < 0 ? '少なく' : '多く'}なりました。`, { neg: true, unit: '%' });
  },
] satisfies Drill;
