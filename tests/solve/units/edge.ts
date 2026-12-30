import type { Solve } from '../check';
import { must } from './lib/calc';
import { border } from './lib/money';

/** 1000 回のうち、確率のとおりの回数だけ勝ったときの合計を、1 回ずつ足して出し、1000 で割る */
const average = (rate: number, win: number, lose: number, cost = 0) => {
  const wins = Math.round(rate * 10);
  must(Math.abs(wins - rate * 10) < 1e-6, `1000 回では数えられない: ${rate}%`);
  let all = 0;
  for (let i = 0; i < 1000; i++) all += (i < wins ? win : -lose) - cost;
  return all / 1000;
};
const zero = (v: number) => Math.abs(v) < 1e-9;

export default [
  ({ ask }) => {
    const [, p, win, q, lose] = /^1 回ごとに、(\d+)% の確率で ([\d.]+) 万円増え、(\d+)% の確率で ([\d.]+) 万円減ります。1 回あたりの期待値は何万円？$/.exec(ask)!.map(Number);
    must(p + q === 100, ask);
    return average(p, win, lose);
  },
  // 棒の高さを、符号ごと足す
  ({ ask, fig }) => {
    const times = Number(/^図は、(\d) 回の結果です。上は増えた額、下は減った額を表します。\1 回の合計は何万円？$/.exec(ask)![1]);
    const bars = [...fig.label.split('。').at(-1)!.matchAll(/([①-⑳]) (−?)(\d+)/g)].map((m) => [m[1], Number(m[3]) * (m[2] ? -1 : 1)] as const);
    must(bars.map(([no]) => no).join('') === '①②③④⑤⑥⑦⑧⑨⑩'.slice(0, times), fig.label);
    return bars.reduce((s, [, v]) => s + v, 0);
  },
  // 勝率を少しずつ上げて、勝った分の合計が、負けた分の合計に届く所をさがす
  ({ ask }) => {
    const [, win, lose] = /^勝つと (\d+) 万円増え、負けると (\d+) 万円減ります。期待値がちょうど 0 になる勝率は何 %？$/.exec(ask)!.map(Number);
    const rate = border((p) => p * win >= (100 - p) * lose, 0, 100);
    must(zero(average(rate, win, lose)), `${ask} ${rate}% で 0 にならない`);
    return rate;
  },
  // 勝ちの平均を少しずつ上げて、合計が 0 に届く所をさがす。負けの平均が書いていなければ、1 とする (損益比)
  ({ ask }) => {
    const [, rate, , lose] = /^勝率は ([\d.]+)% (です。期待値がちょうど 0 になるのは、損益比 \(平均の利益 ÷ 平均の損失\) がいくつのとき？|で、負けたときの損失は、平均 (\d+) 万円です。期待値がちょうど 0 になるのは、勝ったときの利益が、平均で何万円のとき？)$/.exec(ask)!.map((s) => Number(s ?? 1));
    const win = border((v) => rate * v >= (100 - rate) * lose, 0, 1000);
    must(zero(average(rate, win, lose)), `${ask} ${win} で 0 にならない`);
    return win;
  },
  // 費用は、勝った回にも負けた回にもかかる
  ({ ask }) => {
    const [, p, win, q, lose, cost] = /^1 回ごとに、(\d+)% の確率で ([\d.]+) 万円増え、(\d+)% の確率で ([\d.]+) 万円減ります。ほかに、毎回 ([\d.]+) 万円の費用がかかります。1 回あたりの期待値は何万円？$/.exec(ask)!.map(Number);
    must(p + q === 100, ask);
    return average(p, win, lose, cost);
  },
] satisfies Solve[];
