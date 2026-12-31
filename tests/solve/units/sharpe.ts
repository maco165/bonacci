import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { exact, num, round, spread, walk } from './lib/moves';
import { mean } from './lib/spread';

/** 1 年の収益率の表 (同じ確率で起こる) から、余分に増えた率の平均と、その揺れと、比 */
const record = (rates: number[], free: number): [extra: number, swing: number, ratio: number] => {
  const extra = rates.map((r) => r - free);
  return [mean(extra), spread(extra), mean(extra) / spread(extra)];
};
/** 平均 m、揺れ s になる収益率の表を 2 通り。どちらでも同じ答えになるはず */
const tables = (m: number, s: number) => [[m + s, m - s], [m + 2 * s, m, m, m, m, m, m, m - 2 * s]];
const both = (all: number[][], what: string) => { must(all.every((one) => one.every((v, i) => near(v, all[0][i]))), what); return all[0]; };

const roots = new Map<number, number>();
/** 関係の無い times 回分を足した揺れは、1 回分の何倍か。確率を 1 回ずつ足して出す (√ は使わない) */
const wide = (times: number) => { if (!roots.has(times)) roots.set(times, walk(times)); return roots.get(times)!; };
/** 1 回あたりの比が ratio の成績を、times 回分足したときの、増えた分の平均 ÷ 揺れ。1 回分の揺れを 1 とする */
const grown = (ratio: number, times: number) => Array.from({ length: times }, () => ratio).reduce((s, v) => s + v, 0) / wide(times);

export default [
  ({ ask }) => {
    const [rate, swing, free] = /^1 年の収益率の平均が (−?\d+)%、揺れ \(標準偏差\) が (\d+)% の例です。揺れの無いもので増える率は、年 (\d)% とします。シャープレシオは？$/.exec(ask)!.slice(1).map(num);
    return exact(both(tables(rate, swing).map((t) => record(t, free)), ask)[2], 2, ask);
  },
  // 手もとの 100 を、借りたり置いたりして動かし、1 年後の額から収益率を出す
  ({ ask }) => {
    const [, free, extra, swing, borrow, times, rest] = /^揺れの無いものの率 \(年 (\d)%\) より、平均で (\d+)% 多く増えて、揺れが (\d+)% のものを考えます。(?:足りない額を年 (\d)% で借りて、(\d) 倍の額を動かす|手もとの額の半分だけを動かし、残りを年 (\d)% のものに置く)と、余分に増える率、揺れ、その比は？$/.exec(ask)!;
    const f = Number(free);
    must((borrow ?? rest) === free, ask);
    const used = times ? 100 * Number(times) : 50; // 動かす額
    const year = (rate: number) => used + (used * rate) / 100 + (100 - used) + ((100 - used) * f) / 100 - 100;
    return both(tables(f + Number(extra), Number(swing)).map((t) => record(t.map(year), f)), ask);
  },
  // 原点と点を結ぶ線の傾きを、同じ横の所の高さで比べる
  ({ ask, opts, fig }) => {
    must(ask === '図は、4 つの成績の例です。横が揺れ、縦が余分に増えた率 (揺れの無いものの率を引いた分) です。シャープレシオがいちばん大きいのは？', ask);
    const { label } = fig;
    must(label.startsWith('横が揺れ (%)、縦が余分に増えた率 (%) の平面。点は (横, 縦) で、'), label);
    const spots = [...label.matchAll(/([A-D]) \((\d+), (\d+)\)/g)].map((m) => ({ name: m[1], x: Number(m[2]), y: Number(m[3]) }));
    must(spots.length === 4 && fig.points.length === 4 && spots.every((s) => fig.points.some((p: { at: number[]; name: string }) => p.name === s.name && p.at[0] === s.x && p.at[1] === s.y)) && fig.x[0] === 0 && fig.y[0] === 0, label);
    const high = spots.map(({ x, y }) => (y * 120) / x); // 揺れを 120% にそろえたときの高さ
    const best = Math.max(...high);
    return only(opts.map((o) => near(high[spots.findIndex((s) => s.name === o)], best)));
  },
  // 1 年分ずつ足した成績の、増えた分と揺れを比べる
  ({ ask, fig }) => {
    const [, ratio, ratio2, years] = /^日ごとの成績に関係が無いとき、1 年あたりのシャープレシオが ([\d.]+) なら、T 年分の t の値は ([\d.]+)√T です。図は、そのグラフです。(?:(\d+) 年分の t の値は？|t が 2 になるのは、何年分？)$/.exec(ask)!;
    const r = Number(ratio);
    const said = `横が年数 T、縦が t の値のグラフ。t = ${ratio}√T の曲線で、原点から始まり、右へ行くほどゆるやかになる${years ? '' : '。t が 2 の高さに、赤い点線がある'}`;
    const { f } = fig.curves[0];
    const all = Array.from({ length: fig.x[1] }, (_, i) => i + 1);
    must(ratio === ratio2 && fig.label === said && near(f(0), 0) && [1, 4, 7, 16, all.length].every((t) => near(f(t), grown(r, t))), `${ask} ${fig.label}`);
    must(years ? !fig.segs.length : fig.segs.length === 1 && [fig.segs[0].a, fig.segs[0].b].every((p: number[]) => p[1] === 2), '赤い点線');
    const goal = years ? Number(years) : all[only(all.map((t) => near(grown(r, t), 2)))];
    must(goal <= fig.x[1] && f(goal) <= fig.y[1], '答えの所が、図の外にある');
    return years ? exact(grown(r, goal), 2, ask) : goal;
  },
  // 1 日ずつ、1 か月ずつ足していく。問いに書いた近い値でも、くわしい値でも、同じ答えになるはず
  ({ ask }) => {
    const [day, month, days, months, days2, rootDay, months2, rootMonth] = /^A のシャープレシオは日ごとの成績で ([\d.]+)、B は月ごとで ([\d.]+) です。日や月の間に関係が無いとして、1 年 \((\d+) 日、(\d+) か月\) あたりに直すと？ √(\d+) ≒ ([\d.]+), √(\d+) ≒ ([\d.]+) とし、小数第 3 位を四捨五入してください。$/.exec(ask)!.slice(1).map(Number);
    must(days === days2 && months === months2 && round(wide(days), 1) === rootDay && round(wide(months), 2) === rootMonth, ask);
    return [[day, days, rootDay], [month, months, rootMonth]].map(([one, times, root]) => {
      const [fine, rough] = [round(grown(one, times), 2), round(one * root, 2)];
      must(fine === rough, `${ask} 近い値では ${rough}、くわしい値では ${fine}`);
      return fine;
    });
  },
] satisfies Solve[];
