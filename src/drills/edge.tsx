import { Bars } from '../lib/charts';
import { co, n, num, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 勝つ確率 (%) と、勝ったときに増える額と、負けたときに減る額と、期待値 (万円) */
const GAMES = [20, 30, 40, 60, 70, 80, 90].flatMap((p) => range(1, 9).flatMap((a) => range(1, 9).map((b) => [p, a, b, tidy((p * a - (100 - p) * b) / 100)]))).filter(([, , , e]) => e !== 0 && Math.abs(e) <= 3);
/** 勝つほうが多いのに減る組と、負けるほうが多いのに増える組 */
const TWIST = GAMES.filter(([p, , , e]) => (p > 50 && e < 0) || (p < 50 && e > 0));
/** 期待値が 0 になる勝率が、小数第 1 位までに収まる、増える額と減る額の組 */
const EVEN = range(1, 9).flatMap((a) => range(1, 9).map((b) => [a, b])).filter(([a, b]) => a !== b && [4, 5, 8, 10].includes(a + b));
/** 勝率 (%) と、期待値が 0 になる損益比 */
const RATIOS = [[10, 9], [12.5, 7], [20, 4], [25, 3], [40, 1.5], [50, 1], [62.5, 0.6], [80, 0.25]];
/** 費用を引く前は期待値がプラスの組と、1 回の費用 (万円) */
const COSTS = GAMES.filter(([, a, b, e]) => e > 0 && e <= 1.2 && a <= 5 && b <= 5).flatMap(([p, a, b, e]) => [0.1, 0.2, 0.3, 0.5].filter((c) => c !== e).map((c) => [p, a, b, e, c, tidy(e - c)]));

export default [
  // 勝率と 1 回の大きさから、期待値
  (r) => {
    const [p, a, b, e] = r.pick(r.pick([TWIST, TWIST, GAMES]));
    const tail = p > 50 && e < 0 ? '勝つほうが多くても、1 回の負けが大きいので、平均では減ります。' : p < 50 && e > 0 ? '負けるほうが多くても、1 回の勝ちが大きいので、平均では増えます。' : `1 回につき、平均で ${Math.abs(e)} 万円ずつ${e > 0 ? '増えます' : '減ります'}。`;
    return num(`1 回ごとに、${p}% の確率で ${a} 万円増え、${100 - p}% の確率で ${b} 万円減ります。1 回あたりの期待値は何万円？`, e, `確率と額を掛けて足します。減る額は引くので、$${p / 100} × ${a} − ${tidy(1 - p / 100)} × ${b} = ${n(e)}$ 万円です。${tail}`, { unit: '万円', neg: true });
  },
  // 結果の棒から、合計を読む
  (r) => {
    const wins = range(1, r.pick([5, 6])).map(() => r.pick([1, 2, 2, 3]));
    const losses = range(1, 8 - wins.length).map(() => r.int(wins.length > 5 ? 4 : 2, 8));
    const [up, down] = [wins, losses].map((list) => list.reduce((s, v) => s + v, 0));
    const all = r.shuffle([...wins, ...losses.map((v) => -v)]);
    return num(`図は、8 回の結果です。上は増えた額、下は減った額を表します。8 回の合計は何万円？`, up - down, `増えた ${wins.length} 回は、合わせて ${up} 万円です。減った ${losses.length} 回は、合わせて ${down} 万円です。$${up} − ${down} = ${n(up - down)}$ 万円です。${up < down ? '増えた回のほうが多くても、合計では減っています。' : ''}`, {
      unit: '万円', neg: true, fig: <Bars data={all.map((v, i): [string, number] => ['①②③④⑤⑥⑦⑧'[i], v])} min={-8} max={4} step={4} minor={1} unit="万円" />,
    });
  },
  // 損も得もしない勝率
  (r) => {
    const [a, b] = r.pick(EVEN);
    const p = tidy((100 * b) / (a + b));
    return num(`勝つと ${a} 万円増え、負けると ${b} 万円減ります。期待値がちょうど 0 になる勝率は何 %？`, p, `勝率を $p$ とすると、$${co(a)}p = ${b === 1 ? '1 − p' : `${b}(1 − p)`}$ です。$${a + b}p = ${b}$ より $p = ${p / 100}$ なので、${p}% です。勝率がこれより低いと、平均では減ります。`, { unit: '%' });
  },
  // 勝率から、必要な損益比。負けの額が分かっているときは、勝ちの額
  (r) => {
    const [p, ratio] = r.pick(RATIOS);
    const q = tidy(1 - p / 100);
    if (r.pick([true, false])) return num(`勝率は ${p}% です。期待値がちょうど 0 になるのは、損益比 (平均の利益 ÷ 平均の損失) がいくつのとき？`, ratio, `平均の損失を 1、平均の利益を $r$ とすると、$${p / 100}r = ${q}$ です。$r = ${q} ÷ ${p / 100} = ${ratio}$ です。損益比がこれより小さいと、平均では減ります。`);
    const lose = r.pick([2, 3, 4, 5, 6, 8, 10]);
    const [down, win] = [tidy(q * lose), tidy(ratio * lose)];
    return num(`勝率は ${p}% で、負けたときの損失は、平均 ${lose} 万円です。期待値がちょうど 0 になるのは、勝ったときの利益が、平均で何万円のとき？`, win, `平均の利益を $x$ 万円とすると、$${p / 100}x = ${q} × ${lose}$ です。$x = ${down} ÷ ${p / 100} = ${win}$ 万円です。損益比でいうと ${ratio} です。`, { unit: '万円' });
  },
  // 1 回ごとの費用を引く
  (r) => {
    const [p, a, b, e, cost, left] = r.pick(COSTS);
    return num(`1 回ごとに、${p}% の確率で ${a} 万円増え、${100 - p}% の確率で ${b} 万円減ります。ほかに、毎回 ${cost} 万円の費用がかかります。1 回あたりの期待値は何万円？`, left, `費用の前の期待値は、$${p / 100} × ${a} − ${tidy(1 - p / 100)} × ${b} = ${e}$ 万円です。費用は、勝っても負けてもかかります。$${e} − ${cost} = ${n(left)}$ 万円です。${left < 0 ? '費用を入れると、平均では減ります。' : ''}`, { unit: '万円', neg: true });
  },
] satisfies Drill;
