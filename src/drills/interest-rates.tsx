import { Plane } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 1 年を分ける長さと、1 年の回数と、1 回の利率 (%) */
const PARTS: [string, number, number][] = [...[1, 2, 3, 4, 5, 6, 8, 10, 20].map((j): [string, number, number] => ['半年', 2, j]), ['4 か月', 3, 10], ['4 か月', 3, 20]];
const ROOTS: [string, number, number][] = [...[1, 1.5, 2, 3, 4, 5].map((j): [string, number, number] => ['3 か月', 4, j]), ...[0.5, 1, 1.5, 2, 3].map((j): [string, number, number] => ['1 か月', 12, j])];
/** 長いほうの期間と、短いほうの期間と、その回数と、短いほうの利率 (%) */
const BACK: [string, string, number, number][] = [
  ...[5, 10, 15, 20, 30, 40].map((j): [string, string, number, number] => ['1 年', '半年', 2, j]),
  ...[2, 3, 4, 5, 10, 20].map((j): [string, string, number, number] => ['2 年', '1 年', 2, j]),
  ...[10, 20].flatMap((j): [string, string, number, number][] => [['3 年', '1 年', 3, j], ['1 年', '4 か月', 3, j]]),
];
/** 年の利率 (%) と年数。掛けると 0.1 から 0.8 までの、小数第 1 位の数になる組 */
const GROW = [2, 3, 4, 5, 6, 7, 8, 10].flatMap((i) => range(2, 20).map((t) => [i, t, tidy((i * t) / 100)])).filter(([, , x]) => x <= 0.8 && Number.isInteger(tidy(x * 10)));

/** 1 回に j% 増えるときの、3 回分・4 回分・12 回分の倍率 */
const Powers = ({ j }: { j: number }) => <Tab head={['', '3 乗', '4 乗', '12 乗']} rows={[[String(tidy(1 + j / 100)), ...[3, 4, 12].map((n) => ((1 + j / 100) ** n).toFixed(4))]]} label={`${tidy(1 + j / 100)} の、3 乗と 4 乗と 12 乗のおよその値`} />;
/** e の from 乗から、0.1 きざみで 3 つ */
const Exps = ({ from }: { from: number }) => { const xs = range(0, 2).map((k) => tidy(from + k / 10)); return <Tab head={['$x$', ...xs]} rows={[['$e^x$', ...xs.map((x) => Math.exp(x).toFixed(4))]]} label="e の x 乗の、およその値" />; };

export default [
  // 半年ごとの利率を、1 年に直す
  (r) => {
    const [span, times, j] = r.pick(PARTS);
    const k = tidy(1 + j / 100);
    const all = tidy(k ** times);
    const up = tidy(all * 100 - 100);
    return num(`${span}ごとに ${j}% の利息が付き、付いた利息にも次の利息が付きます。1 年では、元の額の何 % 増える？`, up, `1 年に ${times} 回、${k} 倍になります。$${k}^${times} = ${all}$ なので、増えるのは ${up}% です。${j}% の ${times} つ分より多いのは、前の利息にも利息が付くからです。`, { unit: '%' });
  },
  // 3 か月ごと・1 か月ごとの利率から、実効年利
  (r) => {
    const [span, times, j] = r.pick(ROOTS);
    const k = tidy(1 + j / 100);
    const all = (k ** times).toFixed(4);
    const up = tidy(+all * 100 - 100);
    return num(`${span}ごとに ${j}% の利息が付き、付いた利息にも次の利息が付きます。1 年で見た本当の率 (実効年利) は何 %？表の値を使い、小数第 2 位まで答えます。`, up, `1 年に ${times} 回付くので、${k} を ${times} 回掛けます。表から $${k}^{${times}} ≒ ${all}$ で、増えるのは ${up}% です。${j}% を ${times} 回足した ${tidy(j * times)}% より、利息に付く利息の分だけ多くなります。`, { unit: '%', fig: <Powers j={j} /> });
  },
  // 分ける回数を増やしたときの、1 年後の額の形
  (r) => {
    const i = r.pick([4, 5, 6, 8, 10, 12, 15, 18, 20, 24, 30]);
    const split = (count: number) => (1 + i / 100 / count) ** count;
    const limit = Math.exp(i / 100);
    // 1 回のときの額を高さ 3、e の i/100 乗倍を高さ 8 にそろえる
    const shapes: [(x: number) => number, string][] = [
      [(x) => 3 + (5 * (split(x) - split(1))) / (limit - split(1)), '点線より下から始まる、右上がりの曲線。だんだん平らになり、点線に下から近づく'],
      [(x) => 3 + 0.75 * (x - 1), '点線より下から始まる、右上がりの直線。途中で点線を越える'],
      [(x) => 3 + 0.33 * (1.4 ** (x - 1) - 1), '点線より下から始まる、右上がりの曲線。だんだん急になり、点線を越える'],
      [() => 3, '点線より下にある、横にまっすぐな線'],
    ];
    return look(`年 ${i}% を $n$ 回に分け、1 回に $${i} ÷ n$ % ずつ、複利で利息を付けます。横を $n$、縦を 1 年後の額にしたグラフは？点線は、元の額の $e^{${i / 100}}$ 倍です。縦の差は、見やすいように大きくかいてあります。`, shapes.map(([f, label]) => <Plane small x={[0, 10]} y={[0, 10]} h={120} num={0} grid={0} names={['', '']} curves={[{ f: () => 8, c: 'red', dash: true }, { f, from: 1, c: 'blue' }]} label={label} />), `回数を増やすと、利息に付く利息が増えて、額は大きくなります。けれども、1 回の率は小さくなります。そのため増え方はだんだんゆるやかになり、元の額の $e^{${i / 100}}$ 倍に近づきます。`);
  },
  // 連続複利
  (r) => {
    const [i, t, x] = r.pick(GROW);
    const k = Math.exp(x).toFixed(4);
    const ans = tidy(+k * 100);
    return num(`年 ${i}% で、利息を付ける回数を限りなく増やすと、$t$ 年後の額は元の $e^{${i / 100}t}$ 倍です。100 万円は、${t} 年後に約何万円？表の値を使い、小数第 2 位まで答えます。`, ans, `$${i / 100} × ${t} = ${x}$ なので、元の $e^{${x}}$ 倍です。表から $e^{${x}}$ は約 ${k} です。$100 × ${k} = ${ans}$ 万円です。`, { unit: '万円', fig: <Exps from={Math.min(Math.max(tidy(x - 0.1), 0.1), 0.6)} /> });
  },
  // 1 年の率から、半年の率へ戻る
  (r) => {
    const [long, short, times, j] = r.pick(BACK);
    const k = tidy(1 + j / 100);
    const all = tidy(k ** times);
    const up = tidy(all * 100 - 100);
    return num(`${long}でちょうど ${up}% 増えるように、${short}ごとに同じ率の利息を付けます。付いた利息にも次の利息が付くとき、${short}の率は何 %？`, j, `${short}で $k$ 倍になるとすると、${long}では $k^${times}$ 倍です。$k^${times} = ${all}$ より $k = ${k}$ なので、${short}の率は ${j}% です。${up}% を ${times} で割った率では、利息に付く利息の分だけ増えすぎます。`, { unit: '%' });
  },
] satisfies Drill;
