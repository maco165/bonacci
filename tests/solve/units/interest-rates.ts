import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { along, border, round, run } from './lib/money';

/** years 年のあいだに、利息が何回付くか */
const times = (span: string, years = 1) => (years * 12) / (span === '半年' ? 6 : span === '1 年' ? 12 : Number(/^(\d+) か月$/.exec(span)![1]));
/** 100 が、n 回あとにいくら増えているか。これが、増えた割合 (%) になる */
const gain = (rate: number, n: number) => run(100, rate, n).at(-1)! - 100;
/** 点線とくらべた、並んだ値の動き。図の説明と同じ言葉にする */
const beside = (v: number[], line: number) => {
  const step = v.slice(1).map((x, i) => x - v[i]);
  const more = step.slice(1).map((s, i) => s - step[i]);
  const over = v.at(-1)! > line;
  must(v[0] < line, '点線より上から始まる');
  if (step.every((s) => near(s, 0))) return '点線より下にある、横にまっすぐな線';
  must(step.every((s) => s > 0), '下がる所がある');
  if (more.every((m) => Math.abs(m) < 1e-9)) return `点線より下から始まる、右上がりの直線。${over ? '途中で点線を越える' : '点線には届かない'}`;
  must(more.every((m) => m > 0 === more[0] > 0) && over === more[0] > 0, '曲がり方が途中で変わる');
  return `点線より下から始まる、右上がりの曲線。だんだん${over ? '急になり、点線を越える' : '平らになり、点線に下から近づく'}`;
};

export default [
  // 100 から始めて、利息を 1 回ずつ足す
  ({ ask }) => {
    const [, span, rate] = /^(半年|\d+ か月)ごとに ([\d.]+)% の利息が付き、付いた利息にも次の利息が付きます。1 年では、元の額の何 % 増える？$/.exec(ask)!;
    return gain(Number(rate), times(span));
  },
  // 表は小数第 4 位まで。表の値からでも、1 回ずつ足したくわしい値からでも、同じ答えになるはず
  ({ ask, fig }) => {
    const [, span, rate] = /^(\d+ か月)ごとに ([\d.]+)% の利息が付き、付いた利息にも次の利息が付きます。1 年で見た本当の率 \(実効年利\) は何 %？表の値を使い、小数第 2 位まで答えます。$/.exec(ask)!;
    const n = times(span);
    must(near(Number(fig.label.split(' の、')[0]), 1 + Number(rate) / 100) && fig.label.includes(` ${n} 乗`), `表に、要る値が無い: ${ask} ${fig.label}`);
    const exact = gain(Number(rate), n);
    must(near((round(1 + exact / 100, 4) - 1) * 100, round(exact, 2)), `表の値だと答えが変わる: ${ask}`);
    return round(exact, 2);
  },
  // 1 回に付ける形から、10 回に分ける形まで、本当に計算して並べる。点線は、2 万回に分けた額のすぐ上
  ({ ask, raw, figs }) => {
    const rate = Number(/^年 (\d+)% を n 回に分け、1 回に \1 ÷ n % ずつ、複利で利息を付けます。横を n、縦を 1 年後の額にしたグラフは？点線は、元の額の e/.exec(ask)![1]);
    const v = Array.from({ length: 10 }, (_, i) => run(100, rate / (i + 1), i + 1).at(-1)!);
    const [far, line] = [run(100, rate / 20000, 20000).at(-1)!, 100 * calc(maths(raw).at(-1)!, { e: Math.E })];
    must(far < line && line - far < 1e-3, `点線の高さが、限りなく分けた額とちがう: ${raw}`);
    figs.forEach((f) => { const [dash, curve] = f.curves; must(dash.dash && beside(along(curve.f, curve.from, f.x[1]), dash.f(0)) === f.label, `図と説明がちがう: ${f.label}`); });
    return only(figs.map((f) => f.label === beside(v, line)));
  },
  // 1 年を 1000 回に分けて、本当に 1 回ずつ足した額にも近いか見る
  ({ ask, raw, fig }) => {
    const [, rate, years] = /^年 (\d+)% で、利息を付ける回数を限りなく増やすと、t 年後の額は元の e\^\([\d.]+t\) 倍です。100 万円は、(\d+) 年後に約何万円？表の値を使い、小数第 2 位まで答えます。$/.exec(ask)!.map(Number);
    const exact = 100 * calc(maths(raw)[1], { e: Math.E, t: years });
    const many = run(100, rate / 1000, 1000 * years).at(-1)!;
    must(many < exact && exact - many < 0.02, `${ask} 1000 回に分けると ${many}、式では ${exact}`);
    must([0, 1, 2].some((k) => near(fig.from + k / 10, (rate * years) / 100)), `表に、要る値が無い: ${ask}`);
    must(near(round(exact / 100, 4) * 100, round(exact, 2)), `表の値だと答えが変わる: ${ask}`);
    return round(exact, 2);
  },
  // 率を少しずつ変えて、ちょうどその割合だけ増える所をさがす
  ({ ask }) => {
    const [, years, all, span, last] = /^(\d) 年でちょうど ([\d.]+)% 増えるように、(半年|\d+ か月|1 年)ごとに同じ率の利息を付けます。付いた利息にも次の利息が付くとき、(.+)の率は何 %？$/.exec(ask)!;
    must(span === last, ask);
    return border((r) => gain(r, times(span, Number(years))) >= Number(all), 0, 100);
  },
] satisfies Solve[];
