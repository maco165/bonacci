import type { Solve } from '../check';
import { must, only } from './lib/calc';
import { along, border, form, run, shown } from './lib/money';

const BORROW = /^(\d+) 万円を借りました。1 年ごとに (\d+)% の利息が付き、年の終わりに (\d+) 万円ずつ返します。/;
/** 年ごとの残りから、その年に元の額が減った分と、減らなかった分 (利息) */
const split = (left: number[], pay: number) => left.slice(1).map((v, i) => ({ own: left[i] - v, cost: pay - (left[i] - v) }));

export default [
  // 1 年後の残りがいくら減ったかを見る。払った額のうち、残りを減らさなかった分が利息
  ({ ask }) => {
    const [, start, rate, pay] = BORROW.exec(ask)!.map(Number);
    must(ask.endsWith(`。1 回目の ${pay} 万円のうち、利息の分と、元の額を返す分は？`), ask);
    const [{ own, cost }] = split(run(start, rate, 1, -pay), pay);
    return [cost, own];
  },
  ({ ask }) => {
    const [, start, rate, pay] = BORROW.exec(ask)!.map(Number);
    must(ask.endsWith('。2 回返したあとの残りは何万円？'), ask);
    return run(start, rate, 2, -pay).at(-1)!;
  },
  // ちょうどその年に返し終わる額を、少しずつ変えてさがし、1 年ずつの内わけを並べる
  ({ ask, figs }) => {
    const [, start, rate, years, what] = /^(\d+) 万円を年 (\d+)% で借り、毎年同じ額を返して、(\d+) 年で返し終わります。横を年数にした、「(.+)」のグラフは？$/.exec(ask)!;
    const plan = (pay: number) => run(Number(start), Number(rate), Number(years), -pay);
    const pay = border((p) => plan(p).at(-1)! <= 0, 0, Number(start) * 2);
    const rows = split(plan(pay), pay);
    const list = { 残っている額: plan(pay), 毎年の利息: rows.map((r) => r.cost), '毎年、元の額を返す分': rows.map((r) => r.own) }[what]!;
    figs.forEach((f) => must(form(along(f.curves[0].f, f.curves[0].from ?? f.x[0], f.curves[0].to ?? f.x[1])) === f.label, `図と説明がちがう: ${f.label}`));
    return only(figs.map((f) => f.label === form(list)));
  },
  // 1 年目の利息が、借りた額の何 % かを使う。出した額から 1 年ずつ計算し直すと、どの棒も同じ高さになるはず
  ({ ask, fig }) => {
    const rate = Number(/^図は、毎年同じ額を返すときの内わけです。残っている額に、1 年ごとに (\d+)% の利息が付きます。はじめに借りたのは何万円？$/.exec(ask)![1]);
    const bars = [...fig.label.matchAll(/(\d) 年目 元の額を返す分 0 から ([\d.]+)・利息 ([\d.]+) から ([\d.]+)/g)].map((m) => m.slice(1).map(Number));
    const [, own, , pay] = bars[0];
    const start = ((pay - own) * 100) / rate;
    const rows = split(run(start, rate, bars.length, -pay), pay);
    must(bars.length === 6 && bars.every(([year, low, from, top], i) => year === i + 1 && low === from && top === pay && shown(low, rows[i].own)), `棒の高さが合わない: ${fig.label}`);
    return start;
  },
  // 10 年先まで計算して、残りの動きを見る
  ({ ask, opts }) => {
    const [, start, rate, pay] = BORROW.exec(ask)!.map(Number);
    must(ask.endsWith('。このまま続けると、残りの額は？'), ask);
    const left = run(start, rate, 10, -pay);
    const end = left.findIndex((v) => v < 0);
    const how = form(end < 0 ? left : left.slice(0, end));
    const words: Record<string, string> = {
      '横にまっすぐな線。ずっと同じ高さ': `${start} 万円のまま、減らない`,
      '右上がりの曲線。はじめはゆっくり増え、だんだん速くなる': 'だんだん増えていく',
      '右下がりの曲線。はじめはゆっくり減り、だんだん速くなる': '減っていく。はじめはゆっくりで、だんだん速くなる',
      '右下がりの直線。いつも同じ速さで減る': `毎年 ${pay} 万円ずつ減っていく`,
    };
    must(Object.values(words).sort().join() === [...opts].sort().join(), opts.join(' / '));
    return words[how];
  },
] satisfies Solve[];
