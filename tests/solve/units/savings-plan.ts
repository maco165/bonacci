import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { along, form, round, run, shown } from './lib/money';

/** 毎回の終わりに each ずつ、times 回積んだ直後の合計。はじめは 0 で、1 回ごとに、増えてからその回の分を足す */
const saved = (each: number, rate: number, times: number) => run(0, rate, times, each).at(-1)!;

export default [
  ({ ask }) => {
    const [, each, rate, times] = /^毎年の終わりに (\d+) 万円ずつ積みます。積んだ分は、1 年ごとに (\d+)% 増えるとします。(\d) 回目を積んだ直後の合計は何万円？$/.exec(ask)!.map(Number);
    return saved(each, rate, times);
  },
  // 棒の高さを 1 年ずつの計算と照らし、増えた分が初めて上回る棒をさがす。境目の前とあとの棒が、どちらも図にあること
  ({ ask, fig }) => {
    const [, each, rate, gap] = /^図は、毎年の終わりに (\d+) 万円ずつ積み、1 年ごとに (\d+)% 増えるとしたときの合計です。増えた分が、積んだ額より大きくなるのは、(\d) 年おきの棒のうち、何年目から？$/.exec(ask)!.map(Number);
    const bars = [...fig.label.matchAll(/(\d+) 年目 積んだ額 0 から ([\d.]+)・増えた分 ([\d.]+) から ([\d.]+)/g)].map((m) => m.slice(1).map(Number));
    must(bars.every(([year, paid, from, top], i) => paid === each * year && from === paid && shown(top, saved(each, rate, year)) && (!i || year - bars[i - 1][0] === gap)), `棒の高さがちがう: ${fig.label}`);
    const first = bars.findIndex(([, paid, , top]) => top - paid > paid);
    must(first > 0 && bars.every(([year, paid], i) => saved(each, rate, year) - paid > paid === i >= first), `境目が、図の中に無い: ${fig.label}`);
    return bars[first][0];
  },
  // 1 年ずつ積んだ額と、書いてある近い値から出した額が、同じ概数になるはず
  ({ ask, raw }) => {
    const [, each, years, rate] = /^毎年の終わりに (\d+) 万円ずつ、(\d+) 年積みます。1 年ごとに (\d+)% 増えるとすると、合計は約何万円？/.exec(ask)!.map(Number);
    const [power, given] = maths(raw)[0].split(' ≒ ').map((s) => calc(s));
    must(near(power, run(1, rate, years).at(-1)!) && near(round(power, 3), given) && ask.endsWith('とし、一の位までの概数で答えます。'), `問いに書いた値がちがう: ${ask}`);
    // もう 1 年増やして each を足した額は、はじめの each が years 年で増えた額だけ、いまの合計より多い。だから、合計 × 率 + each = each × 近い値
    const [rough, exact] = [((each * given - each) / rate) * 100, saved(each, rate, years)];
    must(round(rough) === round(exact), `近い値だと ${rough}、くわしい値だと ${exact}: ${ask}`);
    return round(exact);
  },
  // 合計は、毎月の額に比例する。1 万円ずつのときの何倍かを見る
  ({ ask }) => {
    const [, rate, years, all, goal] = /^毎月の終わりに 1 万円ずつ積みます。1 か月ごとに ([\d.]+)% 増えるとすると、(\d+) 年の合計は約 ([\d.]+) 万円です。同じ条件で (\d+) 万円にするには、毎月約何万円？四捨五入して、小数第 1 位まで答えます。$/.exec(ask)!.map(Number);
    const one = saved(1, rate, years * 12);
    must(shown(all, one), `1 万円ずつの合計は ${one}: ${ask}`);
    const each = goal / one;
    must(near(saved(each, rate, years * 12), goal) && round(each, 1) === round(goal / all, 1), `近い値だと答えが変わる: ${ask}`);
    return round(each, 1);
  },
  // 1 年ずつ、増やしてから取りくずす。0 になる年より前だけを見る
  ({ ask, figs }) => {
    const [, start, rate, take] = /^いま (\d+) 万円あります。残りは 1 年ごとに (\d+)% 増えるとし、年の終わりに ([\d.]+) 万円ずつ取りくずします。横を年数、縦を残りの額にしたグラフは？$/.exec(ask)!.map(Number);
    const left = run(start, rate, 40, -take);
    const end = left.findIndex((v) => v < 0);
    figs.forEach((f) => must(form(along(f.curves[0].f, f.curves[0].from ?? f.x[0], f.curves[0].to ?? f.x[1])) === f.label, `図と説明がちがう: ${f.label}`));
    return only(figs.map((f) => f.label === form(end < 0 ? left : left.slice(0, end))));
  },
] satisfies Solve[];
