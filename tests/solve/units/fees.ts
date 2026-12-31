import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { border, round, run } from './lib/money';

/** 1 年ごとに、まず rate % 動かし、年の終わりに残高の fee % を引く。はじめの額から、years 年後の額までを順に並べる */
const kept = (start: number, rate: number, fee: number, years: number) => {
  const all = [start];
  for (let i = 0; i < years; i++) { const grown = run(all[i], rate, 1)[1]; all.push(grown - (grown * fee) / 100); }
  return all;
};
/** 「増え」「減り」の付いた率。どちらでもなければ 0 */
const signed = (rate?: string, way?: string) => (rate ? (way!.startsWith('増') ? 1 : -1) * Number(rate) : 0);
/** はじめの額 start のうち、left だけが残ったとき、少なくなった割合 (%) */
const lost = (start: number, left: number) => ((start - left) / start) * 100;
/** 問いに書いた近い値での答え rough と、くわしい値での答え exact。どちらを四捨五入しても、同じ整数になるはず */
const whole = (rough: number, exact: number, ask: string) => {
  must(round(rough) === round(exact) && [rough, exact].every((v) => Math.abs((v % 1) - 0.5) > 0.05), `四捨五入の境目に近い: ${ask} ${rough} ${exact}`);
  return round(exact);
};
/** 問いに書いた近い値は、小数第 3 位までの概数か */
const about = (said: number, v: number) => Math.abs(said - v) <= 0.0005 + 1e-12;

export default [
  // 残高を 100 円ずつの束に分けて、1 束ごとに手数料を取る
  ({ ask }) => {
    const [, had, rate, way, fee] = /^(\d+) 万円が、1 年で(?: (\d+)% (増え|減り)ました|、増えも減りもしませんでした)。年の終わりに、残高の ([\d.]+)% を手数料として引きます。手数料と、引いたあとの額は何万円？$/.exec(ask)!;
    const yen = run(Number(had) * 10000, signed(rate, way), 1)[1];
    const [bundles, each] = [yen / 100, Number(fee)];
    must(Number.isInteger(bundles), ask);
    return [(bundles * each) / 10000, (bundles * (100 - each)) / 10000];
  },
  // 手数料を引く口座と、引かない口座を、1 年ずつ進めてくらべる
  ({ ask, raw }) => {
    const [, rate, way, fee, years] = /^(?:毎年 (\d+)% (増え|減)る|増えも減りもしない)お金から、毎年の終わりに、残高の ([\d.]+)% を手数料として引きます。(\d+) 年後の額は、手数料が無いときより、およそ何 % 少ない？ \S+ ≒ [\d.]+ とし、四捨五入して、整数で答えます。$/.exec(ask)!;
    const [g, n] = [signed(rate, way), Number(years)];
    const [free, paid] = [kept(100, g, 0, n)[n], kept(100, g, Number(fee), n)[n]];
    const [left, said] = maths(raw)[0].split(' ≒ ');
    must(/^0\.\d+\^\{\d+\}$/.test(left) && near(Number(left.split('^')[0]), kept(1, 0, Number(fee), 1)[1]) && Number(/\{(\d+)\}/.exec(left)![1]) === n && about(Number(said), calc(left)), `問いに書いた値がちがう: ${raw}`);
    return whole(lost(1, Number(said)), lost(free, paid), ask);
  },
  // 2 つの口座を 1 年ずつ進めて、差を取る。図の 2 本の線と、読み上げの数にも照らす
  ({ ask, fig, opts }) => {
    const [, start, rate, fee, when] = /^(\d+) 万円が毎年 (\d+)% 増えるときの額のグラフです。点線が手数料なし、実線が、毎年の終わりに残高の (\d+)% を引いたときです。(\d+) 年後の差は、およそ何万円？$/.exec(ask)!.map(Number);
    const said = /^横が年数、縦が額 \(万円\) の、右上がりの曲線が 2 本。どちらも (\d+) から始まる。手数料なしの点線は、(.+)。手数料ありの実線は、(.+)$/.exec(fig.label)!;
    const [dots, line] = fig.curves;
    must(fig.curves.length === 2 && dots.dash === true && !line.dash && Number(said[1]) === start, `点線と実線の組み合わせがちがう: ${fig.label}`);
    const end = dots.to;
    const both = [0, fee].map((f) => kept(start, rate, f, end));
    both.forEach((all, i) => {
      must(all.every((v, y) => near([dots, line][i].f(y), v) && v <= fig.y[1] && (!y || v > all[y - 1])), `線の値がちがう: ${ask} ${i}`);
      const told = said[2 + i].split('、').map((s) => /^(\d+) 年後が約 (\d+)$/.exec(s)!.slice(1).map(Number));
      must(told.length > 2 && told.every(([y, v]) => round(all[y]) === v), `読み上げの数がちがう: ${fig.label}`);
    });
    const gap = both[0][when] - both[1][when];
    const spots = opts.map((o) => Number(/^約 (\d+) 万円$/.exec(o)![1]));
    // いちばん近い選択肢。ほかの選択肢は、図の目もり (1 目 50 万円) で見分けられるだけ、はなれている
    const right = only(spots.map((v) => Math.abs(v - gap) < 4));
    must(spots.every((v, i) => i === right || Math.abs(v - gap) > 18), `見分けにくい選択肢: ${ask} ${opts.join(' / ')} (${gap})`);
    return right;
  },
  // 毎年の終わりの額を並べて、2 本の線が、どの年でも合う図を選ぶ
  ({ ask, figs }) => {
    const [, start, , rate, way, years, fee] = /^(\d+) 万円が(毎年 (\d+)% (増え|減)る|増えも減りもしない)とします。横が (\d+) 年後まで、縦が額で、点線が手数料なし、実線が、毎年の終わりに残高の (\d+)% を引いた額です。正しいグラフは？$/.exec(ask)!;
    const [s, g, n] = [Number(start), signed(rate, way), Number(years)];
    const both = [0, Number(fee)].map((f) => kept(s, g, f, n));
    /** 図の 2 本の線 (点線、実線) が、正しい額から、いちばんはなれる所の長さ。図の高さを 1 とする */
    const off = figs.map(({ curves, x, y }) => {
      const [dots, line] = [curves.find((c: { dash?: boolean }) => c.dash), curves.find((c: { dash?: boolean }) => !c.dash)];
      must(curves.length === 2 && x[0] === 0 && x[1] === n && y[0] === 0, ask);
      return Math.max(...both.flatMap((all, i) => all.map((v, year) => Math.abs([dots, line][i].f(year) - v)))) / y[1];
    });
    const right = only(off.map((v) => v < 1e-9));
    must(off.every((v, i) => i === right || v > 0.08), `見分けにくい図: ${ask} ${off}`);
    const num = (v: number) => `${near(v, round(v)) ? '' : '約 '}${round(v)}`;
    must(figs[right].label === `点線も実線も ${s} から始まる。${n} 年後は、点線が${num(both[0][n]).replace(/^(?=\d)/, ' ')}、実線が${num(both[1][n]).replace(/^(?=\d)/, ' ')}`, `読み上げの数がちがう: ${figs[right].label}`);
    return right;
  },
  // 1 回ずつ手数料を引いて、残りを出す。もどすほうは、残りを何 % 増やすと元の額をこえるかを、さがす
  ({ ask, raw }) => {
    const [, fee, back, times, times2] = /^1 回の売り買いごとに、額の ([\d.]+)% が手数料として引かれ(、(\d+) 回で、額が約 [\d.]+ 倍になりました。元の額にもどるには、およそ何 % 増えればよい|ます。値段が動かないまま (\d+) 回くり返すと、額はおよそ何 % 減る)？ .+? とし、四捨五入して、整数で答えます。$/.exec(ask)!;
    const n = Number(times ?? times2);
    const left = kept(1, 0, Number(fee), n)[n];
    const [top, said] = maths(raw)[0].split(' ≒ ');
    if (back.startsWith('、')) {
      const rest = Number(/額が約 ([\d.]+) 倍/.exec(ask)![1]);
      must(about(rest, left) && top === `1 ÷ ${rest}` && about(Number(said), calc(top)), `問いに書いた値がちがう: ${raw}`);
      return whole((Number(said) - 1) * 100, border((up) => run(left, up, 1)[1] >= 1, 0, 200), ask);
    }
    must(top === `${kept(1, 0, Number(fee), 1)[1]}^{${n}}` && about(Number(said), left), `問いに書いた値がちがう: ${raw}`);
    return whole(lost(1, Number(said)), lost(1, left), ask);
  },
] satisfies Solve[];
