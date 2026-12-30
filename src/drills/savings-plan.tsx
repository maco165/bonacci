import { Bars, Plane } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 毎年の終わりに 1 ずつ積み、1 年ごとに i% 増えるときの、n 回目を積んだ直後の合計 */
const total = (i: number, n: number) => ((1 + i / 100) ** n - 1) / (i / 100);
/** 毎年積む額 (万円) と、1 年に増える割合 (%) と、3 回分の合計。小数第 2 位までに収まる組 */
const THREE = [2, 4, 5, 10, 20].flatMap((i) => [10, 20, 30, 40, 50, 100].map((c) => [c, i, tidy(c * total(i, 3))])).filter(([, , sum]) => Number.isInteger(tidy(sum * 100)));
/** 1 年に増える割合 (%) と、5 年おきに見て、増えた分が積んだ額を初めて超える年 */
const TURN = [[4, 35], [5, 30], [6, 25], [8, 20], [10, 15], [12, 15]];
/** 増える割合 (%)、年数、倍率の近い値、毎年積む額。近い値で計算しても、くわしい値で計算しても、一の位までの答えが同じ組 */
const LONG = [2, 4, 5, 8, 10].flatMap((i) => [10, 15, 20, 25, 30].flatMap((n) => [10, 20, 30, 40, 50].map((c) => { const k = +((1 + i / 100) ** n).toFixed(3); return [i, n, k, c, tidy((c * (k - 1)) / (i / 100))]; })))
  .filter(([i, n, , c, sum]) => Math.round(sum) === Math.round(c * total(i, n)) && Math.abs((sum % 1) - 0.5) > 0.02);
/** 1 か月に増える割合 (%)、年数、毎月 1 万円のときの合計、目標の額、毎月の額。毎月の額は、近い値でもくわしい値でも同じになる組 */
const GOALS = [0.1, 0.2, 0.3, 0.4, 0.5].flatMap((m) => [10, 15, 20].flatMap((years) => [300, 500, 800, 1000, 2000].map((goal) => {
  const exact = total(m, years * 12);
  const near = Math.round(exact * 10) / 10;
  return { m, years, near, goal, rough: (goal / near).toFixed(2), each: Math.round((goal / near) * 10) / 10, same: (goal / near).toFixed(1) === (goal / exact).toFixed(1) && (+(goal / near).toFixed(2)).toFixed(1) === (goal / near).toFixed(1) };
}))).filter(({ each, same, rough }) => same && each >= 1.2 && each <= 9 && !Number.isInteger(each) && !rough.endsWith('5') && !rough.endsWith('0'));

export default [
  // 3 回分の合計
  (r) => {
    const [c, i, sum] = r.pick(THREE);
    const k = tidy(1 + i / 100);
    const [first, second] = [tidy(c * k * k), tidy(c * k)];
    return num(`毎年の終わりに ${c} 万円ずつ積みます。積んだ分は、1 年ごとに ${i}% 増えるとします。3 回目を積んだ直後の合計は何万円？`, sum, `1 回目の分は 2 年増えて、$${c} × ${k}^2 = ${first}$ 万円です。2 回目は 1 年増えて $${c} × ${k} = ${second}$ 万円、3 回目は ${c} 万円のままです。合わせて $${first} + ${second} + ${c} = ${sum}$ 万円です。`, { unit: '万円' });
  },
  // 積んだ額と増えた分を、棒から読む
  (r) => {
    const [[i, turn], c] = [r.pick(TURN), r.pick([10, 20, 30])];
    const years = range(Math.max(turn - 15, 5), turn + 5, 5);
    const more = (n: number) => +(c * total(i, n) - c * n).toFixed(1);
    const [top, step] = [Math.ceil((c * turn + 5 * c + more(turn + 5)) / (c * 20)) * c * 20, c * 20];
    return num(`図は、毎年の終わりに ${c} 万円ずつ積み、1 年ごとに ${i}% 増えるとしたときの合計です。増えた分が、積んだ額より大きくなるのは、5 年おきの棒のうち、何年目から？`, turn, `棒の青と赤を比べます。${turn - 5} 年目は、積んだ ${c * (turn - 5)} 万円より、増えた分のほうが小さくなっています。${turn} 年目は、積んだ ${c * turn} 万円に対して、増えた分は約 ${Math.round(more(turn))} 万円で、初めて大きくなります。`, {
      unit: '年目', fig: <Bars stack data={years.map((n): [string, number, number] => [`${n} 年目`, c * n, more(n)])} names={['積んだ額', '増えた分']} max={top} step={step} minor={step / 4} unit="万円" />,
    });
  },
  // 等比数列の和で、長い年数の合計
  (r) => {
    const [i, n, k, c, sum] = r.pick(LONG);
    return num(`毎年の終わりに ${c} 万円ずつ、${n} 年積みます。1 年ごとに ${i}% 増えるとすると、合計は約何万円？ $${tidy(1 + i / 100)}^{${n}} ≒ ${k}$ とし、一の位までの概数で答えます。`, Math.round(sum), `合計は、初項 ${c}、公比 ${tidy(1 + i / 100)}、項数 ${n} の等比数列の和です。$${c} × (${k} − 1) ÷ ${i / 100} = ${sum}$ なので、約 ${Math.round(sum)} 万円です。`, { unit: '万円' });
  },
  // 目標から、毎月の額へ戻る
  (r) => {
    const { m, years, near, goal, rough, each } = r.pick(GOALS);
    return num(`毎月の終わりに 1 万円ずつ積みます。1 か月ごとに ${m}% 増えるとすると、${years} 年の合計は約 ${near} 万円です。同じ条件で ${goal} 万円にするには、毎月約何万円？四捨五入して、小数第 1 位まで答えます。`, each, `毎月の額を 2 倍にすると、どの回の分も 2 倍になります。だから、合計は毎月の額に比例します。$${goal} ÷ ${near} ≒ ${rough}$ なので、毎月約 ${each} 万円です。`, { unit: '万円' });
  },
  // 取りくずしの、残りの形
  (r) => {
    const [L, i] = [r.pick([500, 1000, 2000, 3000]), r.pick([2, 3, 4, 5, 6, 8])];
    const up = tidy((L * i) / 100);
    const kind = r.pick([0, 1, 2]);
    const take = [r.pick([1.2, 1.4, 1.5]), 1, r.pick([0.4, 0.5, 0.6])][kind] * up;
    const grown = (x: number, years: number) => (1 + i / 100) ** ((years * x) / 10);
    const years = Math.log(3) / Math.log(1 + i / 100); // 3 倍に増えるまでの長さで切ると、曲がり方がどの利率でも同じに見える
    const slow = { f: (x: number) => 9 - 4.5 * (grown(x, years) - 1), label: '右下がりの曲線。はじめはゆっくり減り、だんだん速くなる' };
    const fast = { f: (x: number) => 4.5 * (grown(10 - x, years) - 1), label: '右下がりの曲線。はじめに速く減り、だんだんゆっくりになる' };
    const line = { f: (x: number) => 9 - 0.9 * x, label: '右下がりの直線。いつも同じ速さで減る' };
    const flat = { f: () => 5, label: '横にまっすぐな線。ずっと同じ高さ' };
    const rise = { f: (x: number) => 2 + 3.5 * (grown(x, years) - 1), label: '右上がりの曲線。はじめはゆっくり増え、だんだん速くなる' };
    const shapes = [[slow, line, fast, rise], [flat, line, slow, rise], [rise, flat, line, slow]][kind];
    const why = [
      `取りくずす ${tidy(take)} 万円のほうが多いので、残りは減ります。残りが減ると、次に増える分も減ります。だから、減り方はだんだん速くなります。`,
      '取りくずす額とちょうど同じです。残りが変わらないので、次の年も同じことが続きます。',
      `取りくずす ${tidy(take)} 万円より多いので、残りは増えます。残りが増えると、次に増える分も多くなります。だから、増え方はだんだん速くなります。`,
    ][kind];
    return look(`いま ${L} 万円あります。残りは 1 年ごとに ${i}% 増えるとし、年の終わりに ${tidy(take)} 万円ずつ取りくずします。横を年数、縦を残りの額にしたグラフは？`, shapes.map(({ f, label }) => <Plane small x={[0, 10]} y={[0, 10]} h={120} num={0} grid={0} names={['', '']} curves={[{ f, c: 'blue' }]} label={label} />), `1 年目に増えるのは $${L} × ${i / 100} = ${up}$ 万円です。${why}`);
  },
] satisfies Drill;
