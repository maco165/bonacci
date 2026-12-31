import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { border, run, shown } from './lib/money';
import { forever } from './lib/prices';

/** 毎年 each を受け取り、年 rate% で割り引いて、1 年後の分から順に足していく。years 年分までの合計を、1 年分から並べる */
const heap = (each: number, rate: number, years: number) => {
  const all: number[] = [];
  let [sum, now] = [0, each];
  for (let k = 0; k < years; k++) { now /= 1 + rate / 100; sum += now; all.push(sum); }
  return all;
};
/** 1 年後に first、そのあと毎年 growth % ずつ変わる額の、いまの額が、いつまでも小さくならないか。小さくならなければ、足した和は、どんな額も超える */
const keeps = (first: number, rate: number, growth: number) => {
  let now = first / (1 + rate / 100);
  const start = now;
  for (let k = 0; k < 500; k++) now = (now * (1 + growth / 100)) / (1 + rate / 100);
  return now >= start * (1 - 1e-9);
};

export default [
  // 利息が付いたあとに引き出すことを 60 年くり返し、残りが元の額を下回り始める所を、はさんで探す
  ({ ask }) => {
    const m = /^(\d+) 万円を、いつまでも年 (\d+)% で預けられるとします。元の (\d+) 万円を減らさずに、毎年引き出せるのは何万円まで？$/.exec(ask)!.slice(1).map(Number);
    must(m[0] === m[2], ask);
    return border((out) => run(m[0], m[1], 60, -out).some((left, k) => k > 0 && left < m[0] * (1 - 1e-12)), 0, m[0]);
  },
  ({ ask }) => {
    const [, each, a, b] = /^毎年 (\d+) 万円を、1 年後からいつまでも受け取る約束があります。どの年の分も同じ率で割り引くとき、いまの値段は、年 (\d+)% と年 (\d+)% で、それぞれ何万円？$/.exec(ask)!.map(Number);
    must(a !== b, ask);
    return [a, b].map((r) => forever(each, r));
  },
  // 点の高さを 1 年ずつ足して作り直し、図と説明の両方に照らしてから、はじめて超える点をさがす
  ({ ask, fig }) => {
    const [, each, rate, whole, goal] = /^毎年 (\d+) 万円を年 (\d+)% で割り引き、1 年後の分から順に足しました。点は、10 年ごとの合計です。いつまでも足すと (\d+) 万円に近づきます。合計がはじめて (\d+) 万円を超えるのは、何年分の点？$/.exec(ask)!.map(Number);
    must(Math.abs(forever(each, rate) - whole) < 1e-6 && goal < whole, `近づく額がちがう: ${ask}`);
    const { label } = fig;
    const [, list, line] = /^横が足した年数、縦が合計のグラフ。点は、(.+)。(\d+) の高さに、横の点線$/.exec(label)!;
    const said = list.split('、').map((s) => /^(\d+) 年分で約 ([\d.]+)$/.exec(s)!.slice(1).map(Number));
    const all = heap(each, rate, Math.max(...said.map(([n]) => n)));
    must(said.length === 8 && said.every(([n, v], i) => n === 10 * (i + 1) && shown(v, all[n - 1])), `説明の数がちがう: ${label}`);
    must(fig.points.length === 8 && said.every(([n], i) => fig.points[i].at[0] === n && Math.abs(fig.points[i].at[1] - all[n - 1]) < 1e-6), `点がちがう: ${label}`);
    const [{ a, b, dash }] = fig.segs;
    must(fig.segs.length === 1 && dash && Number(line) === whole && a[1] === whole && b[1] === whole && a[0] === fig.x[0] && b[0] === fig.x[1] && fig.y[1] > whole && fig.x[1] > 80, `点線がちがう: ${label}`);
    // どの点も、きかれた高さから、図の高さの 2% より大きくはなれていて、目で見分けられる。目もりの線も、その高さにある
    must(said.every(([n]) => Math.abs(all[n - 1] - goal) > 0.02 * (fig.y[1] - fig.y[0])), `きかれた高さに近すぎる点がある: ${ask}`);
    must(fig.yt.some(([v]: [number, string]) => v === goal) && near(goal % fig.grid[1], 0), `きかれた高さに目もりが無い: ${ask}`);
    return said.find(([n]) => all[n - 1] > goal)![0];
  },
  ({ ask }) => {
    const m = /^配当は、会社がもうけの一部を、株を持つ人に分けるお金です。1 年後に (\d+) 円、そのあとは毎年 (\d+)% ずつ、いつまでも(増える|減る)とします。年 (\d+)% で割り引くと、配当から見積もった値段は何円？$/.exec(ask)!;
    return forever(Number(m[1]), Number(m[4]), m[3] === '増える' ? Number(m[2]) : -Number(m[2]));
  },
  // 1 年ごとのいまの額が小さくなるかどうかと、実際に足した和とで、選択肢を 1 つずつ決める
  ({ ask, opts }) => {
    const [, first, growth, rate] = /^1 年後に (\d+) 万円を受け取り、そのあとは、額が毎年 (\d+)% ずつ増えていきます。年 (\d+)% で割り引いて、1 年後の分から順に、いつまでも足していくと、合計は？$/.exec(ask)!.map(Number);
    const sum = forever(first, rate, growth);
    const over = keeps(first, rate, growth);
    must(over === (sum === Infinity), `足した和と、1 年ごとの額の動きが合わない: ${ask}`);
    return only(opts.map((o) => {
      if (o === '限りなく大きくなる') return over;
      const to = Number(/^(\d+) 万円に近づく$/.exec(o)![1]);
      return !over && Math.abs(sum - to) < 1e-6;
    }));
  },
] satisfies Solve[];
