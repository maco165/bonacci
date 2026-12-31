import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { exact, num, round, spread, told, walk } from './lib/moves';

const DAYS = Array.from({ length: 16 }, (_, i) => i + 1);
/** 曲線の形を、1 日ごとの増え方から言葉にする */
const form = (f: (x: number) => number) => {
  const steps = DAYS.map((d) => f(d) - f(d - 1));
  if (steps.every((s) => near(s, steps[0]))) return near(steps[0], 0) ? '高さの変わらない、横にまっすぐな線' : near(f(0), 0) && steps[0] > 0 ? '原点を通る、右上がりの直線' : '?';
  if (!steps.every((s) => s > 0)) return '?';
  return steps.every((s, i) => !i || s < steps[i - 1]) ? '右へ行くほどゆるやかになる曲線' : steps.every((s, i) => !i || s > steps[i - 1]) ? '右へ行くほど急になる曲線' : '?';
};

export default [
  // 個数で割る標準偏差
  ({ ask, fig }) => {
    const days = Number(/^図は、ある資産の日ごとの対数収益率の例です。この (\d) 日のボラティリティ \(個数で割る標準偏差\) は何 %？$/.exec(ask)![1]);
    const list = told(fig);
    must(list.length === days && list.every(([name], i) => name === `${i + 1} 日目`), `${ask} ${fig.label}`);
    return exact(spread(list.map(([, v]) => v)), 0, fig.label);
  },
  // 毎日 ± に動く場合を全部数えて、合わせた動きの標準偏差を出す
  ({ ask }) => {
    const [, sd, days] = /^例として、1 日の揺れ \(標準偏差\) がどの日も ([\d.]+)% で、日ごとの動きに関係が無いとします。(\d+) 日分を合わせた揺れは何 %？$/.exec(ask)!.map(Number);
    return exact(sd * walk(days), 1, ask);
  },
  // 1 日 → 1 年と、1 年 → 1 日。与えられた 15.8 でも、くわしい値でも、同じ答えになるはず
  ({ ask }) => {
    const [, days, days2, given, more, sd, less, sd2] = /^1 年を (\d+) 日、√(\d+) ≒ ([\d.]+) とします。日ごとの動きに関係が無く、(?:(1 日の揺れが ([\d.]+)% なら、1 年の揺れは)|(1 年の揺れが ([\d.]+)% なら、1 日の揺れは))約何 %？ 四捨五入して、小数第 1 位まで答えてください。$/.exec(ask)!;
    const root = walk(Number(days));
    must(days === days2 && round(root, 1) === Number(given) && !more !== !less, ask);
    const [rough, fine] = [Number(given), root].map((k) => round(more ? Number(sd) * k : Number(sd2) / k, 1));
    must(rough === fine, `${ask} 15.8 では ${rough}、くわしい値では ${fine}`);
    return fine;
  },
  // 1 日ごとに、合わせた動きの大きさを出して、図の線とくらべる
  ({ ask, figs }) => {
    const swing = /^1 日の揺れ \(標準偏差\) が (\d+)% で、(日ごとの動きに関係が無い|1 日目と同じ動きが、そのあと毎日続く)とします。横を日数、縦を合わせた揺れ \(%\) にしたグラフは？$/.exec(ask);
    const square = /^1 日の動きの分散が (\d+) で、日ごとの動きに関係が無いとします。横を日数、縦を合わせた動きの分散にしたグラフは？$/.exec(ask);
    const size = swing ? (d: number) => Number(swing[1]) * walk(d, swing[2].startsWith('1 日目と同じ') ? 1 : 1 / 2) : (d: number) => Number(square![1]) * walk(d) ** 2;
    const told = figs.map((f) => {
      const [, shape, at4, at16] = /^(.+)。横の 4 日で高さ ([\d.]+)、16 日で高さ ([\d.]+)$/.exec(f.label)!;
      must(shape === form(f.curves[0].f) && near(f.curves[0].f(4), num(at4)) && near(f.curves[0].f(16), num(at16)), f.label);
      return near(size(4), num(at4)) && near(size(16), num(at16));
    });
    must(only(told) === only(figs.map((f) => DAYS.every((d) => near(f.curves[0].f(d), size(d))))), ask);
    return only(told);
  },
  // 前の日と同じ向きになりやすさを変えて、関係が無いときの √ の計算とくらべる
  ({ ask }) => {
    const [, sd, habit, days, sd2, days2, said] = /^1 日の揺れは (\d+)% で、(.+)とします。(\d+) 日分を合わせた揺れは、(\d+) × √(\d+) で計算した (\d+)% と比べて、どうなる？$/.exec(ask)!;
    const stays = { '上がった次の日は上がりやすく、下がった次の日は下がりやすい': [0.6, 0.75, 0.9], '上がった次の日は下がりやすく、下がった次の日は上がりやすい': [0.1, 0.25, 0.4], '日ごとの動きに関係が無い': [0.5] }[habit]!;
    const plain = Number(sd) * walk(Number(days));
    must(sd === sd2 && days === days2 && near(plain, Number(said)), ask);
    const signs = new Set(stays.map((stay) => { const all = Number(sd) * walk(Number(days), stay); return near(all, plain) ? '同じになる' : all > plain ? '大きくなる' : '小さくなる'; }));
    must(signs.size === 1, ask);
    return [...signs][0];
  },
] satisfies Solve[];
