import type { Asked, Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { along, form, round, run } from './lib/money';

/** 持っているお金で、1 個ずつ、買えなくなるまで買う。割り切れない組なら、残ったお金がある */
const bought = (money: number, price: number) => {
  let [left, n] = [money, 0];
  while (left >= price) { left -= price; n++; }
  must(left === 0, `${money} 円では、${price} 円の物がちょうど買えない`);
  return n;
};
/** 前の個数を 100 として、何 % 変わったか */
const change = (before: number, after: number) => ((after - before) / before) * 100;
/** 額と物の値段が、毎年決まった率で変わるときの、買える量。はじめを 100 として、1 年ずつ進める */
const amounts = (money: number, price: number, years: number) => {
  const [m, p] = [run(100, money, years), run(100, price, years)];
  return m.map((v, i) => (v / p[i]) * 100);
};
/** 「上がる」「下がる」の付いた率 */
const signed = (rate: string, way: string) => (way === '上が' ? 1 : -1) * Number(rate);

/** 折れ線グラフの読み上げを、名前ごとの値の並びにする。図に渡した値と同じかも見る */
const lines = ({ label, x, series, min, max }: Asked['fig']) => {
  const all = [...label.matchAll(/([^。:]+): ((?:\d 年目 \d+(?:、|$|(?=。)))+)/g)].map(([, name, list]) => ({ name: name.trim(), values: list.split('、').map((s, i) => { const [, year, v] = /^(\d) 年目 (\d+)$/.exec(s)!.map(Number); must(year === i + 1 && x[i] === `${year} 年目`, label); return v; }) }));
  must(all.length === series.length && all.every(({ name, values }, i) => name === series[i].name && values.join() === series[i].values.join() && values.length === x.length && values.every((v) => v >= min && v <= max)), `図と読み上げがちがう: ${label} ${JSON.stringify(series)}`);
  return Object.fromEntries(all.map(({ name, values }) => [name, values])) as Record<string, number[]>;
};

export default [
  // 上がる前と上がったあとで、1 個ずつ買って数える
  ({ ask }) => {
    const [, was, now, way, had, , grown, kept] = /^1 個 (\d+) 円の物が (\d+) 円に(上が|下が)り、貯金は (\d+) 円(から (\d+) 円に増えました|(のままです))。貯金で買えるのは、いま何個？ その数は、前より何 % 変わった？ 減ったら負の数で答えます。$/.exec(ask)!;
    must(Number(now) > Number(was) === (way === '上が') && (!!kept || Number(grown) > Number(had)), ask);
    const [before, after] = [bought(Number(had), Number(was)), bought(Number(kept ? had : grown), Number(now))];
    return [after, change(before, after)];
  },
  // 額と物の値段を 1 年だけ進めて、買える量をくらべる。問いに書いた近い値でも、くわしい値でも、同じ概数になるはず
  ({ ask, raw }) => {
    const m = /^(貯金が年 (\d+)% で増え|貯金の額は同じままで)、物の値段が年 (\d+)% で(上が|下が)るとします。実質の利回り \(買える量の、1 年の増え方\) は何 %？ (.+?) を使い、四捨五入して、小数第 1 位まで。減るときは負の数で答えます。$/.exec(ask)!;
    const [money, price] = [Number(m[2] ?? 0), signed(m[3], m[4])];
    const exact = amounts(money, price, 1)[1] - 100;
    const [left, given] = maths(raw)[0].split(' ≒ ');
    const [top, bottom] = left.split(' ÷ ').map(Number);
    must(near(top, run(1, money, 1)[1]) && near(bottom, run(1, price, 1)[1]) && Math.abs(calc(left) - Number(given)) <= 0.00005 + 1e-12, `問いに書いた値がちがう: ${ask}`);
    const rough = (Number(given) - 1) * 100;
    // 四捨五入の境目からはなれていて、切り捨てでも切り上げでもなく、いちばん近い数になる
    must(round(rough, 1) === round(exact, 1) && [rough, exact].every((v) => Math.abs(Math.abs((v * 10) % 1) - 0.5) > 0.02), `四捨五入の境目に近い: ${ask} ${rough} ${exact}`);
    return round(exact, 1);
  },
  // 物の値段を 1 年ずつ上げて、買える量を数える。図の曲線と、読み上げの数にも照らす
  ({ ask, fig, opts }) => {
    const [, rate, when] = /^物の値段が毎年 (\d+)% ずつ上がるとき、同じ額で買える量のグラフです \(いまを 100 とします\)。(?:(\d+) 年後に買える量は、いまのおよそ何 %|買える量が半分になるのは、およそ何年後)？$/.exec(ask)!;
    const [, list] = /^横が年数、縦が同じ額で買える量の、右下がりの曲線。下がり方は、だんだんゆるやかになる。いまは 100 で、(.+)$/.exec(fig.label)!;
    const years = fig.x[1];
    const all = amounts(0, Number(rate), years);
    const told = list.split('、').map((s) => /^(\d+) 年後は約 (\d+)$/.exec(s)!.slice(1).map(Number));
    must(told.every(([y, v]) => round(all[y]) === v) && all.every((v, y) => near(fig.curves[0].f(y), v)) && form(along(fig.curves[0].f, 0, years)) === '右下がりの曲線。はじめに速く減り、だんだんゆっくりになる', `図の値がちがう: ${ask} ${fig.label}`);
    const spots = opts.map((o) => Number((when ? /^約 (\d+)%$/ : /^約 (\d+) 年後$/).exec(o)![1]));
    // 半分を切る年と、その前の年のあいだは、まっすぐに減るとみなす
    const under = all.findIndex((v) => v <= 50);
    const want = when ? all[Number(when)] : under - 1 + (all[under - 1] - 50) / (all[under - 1] - all[under]);
    must(!!when || (under > 0 && under < years), `半分になる年が、図の中に無い: ${ask}`);
    // 正しい選択肢は 0.6 より近く、ほかは、目で見分けられるだけはなれている
    const right = only(spots.map((v) => Math.abs(v - want) < 0.6));
    must(spots.every((v, i) => i === right || Math.abs(v - want) > (when ? 12 : 3.5)), `見分けにくい選択肢: ${ask} ${opts.join(' / ')} (${want})`);
    // 読み上げの数だけでも決まる。わかっている年のあいだの曲線は、両はしを結ぶ線より下にある
    const known = [[0, 100], ...told];
    const fits = spots.map((v) => {
      const [x, y] = when ? [Number(when), v] : [v, 50];
      const i = known.findIndex(([at]) => at > x);
      must(i > 0, `読み上げの範囲の外: ${opts.join(' / ')}`);
      const [[a, p], [b, q]] = [known[i - 1], known[i]];
      return y < p && y > q && y < p + ((q - p) * (x - a)) / (b - a) + 0.5;
    });
    must(fits[right], `読み上げと合わない: ${ask} ${fig.label}`);
    return right;
  },
  // 年ごとに、給料で買える量を数える
  ({ ask, fig }) => {
    const [, money, amount] = /^A さんの給料と、物価 \(物の値段をまとめた数\) を、1 年目を 100 として表したグラフです。給料の額は 1 年目より(多い|少ない)のに、買える量は 1 年目より(多い|少ない)のは、何年目？$/.exec(ask)!;
    const { 給料: pay, 物価: price } = lines(fig);
    must(pay[0] === 100 && price[0] === 100 && money !== amount, ask);
    // 給料が 1 年目より多いか少ないか、給料の線が物価の線より上か下かが、目もりの 4 分の 3 より大きくちがう
    must(pay.every((v, i) => !i || (Math.abs(v - 100) >= 0.75 * fig.minor && Math.abs(v - price[i]) >= 0.75 * fig.minor)), `図で見分けにくい: ${fig.label}`);
    const buys = pay.map((v, i) => v / price[i]);
    const fits = buys.map((v, i) => i > 0 && pay[i] > pay[0] === (money === '多い') && v > buys[0] === (amount === '多い'));
    return only(fits) + 1;
  },
  // 1 個 100 円の物で数える。借りたときと、返すときの個数
  ({ ask }) => {
    const [, borrowed, , , back, , rate, way] = /^(\d+) 万円を借り、(\d) 年後に、(同じ )?(\d+) 万円を返します。そのあいだに、物の値段は (2 倍になりました|(\d+)% (上が|下が)りました)。返す額で買える量は、借りた額で買えた量より、何 % 変わった？ 減ったら負の数で答えます。$/.exec(ask)!;
    const price = rate ? run(100, signed(rate, way), 1)[1] : 100 + 100;
    must(ask.includes('同じ') === (borrowed === back), ask);
    return change(bought(Number(borrowed) * 10000, 100), bought(Number(back) * 10000, price));
  },
] satisfies Solve[];
