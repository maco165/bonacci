import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { border, run } from './lib/money';

/** いまの 1 が、years 年後にいくらに当たるか */
const later = (rate: number, years: number) => run(1, rate, years).at(-1)!;

export default [
  // いまの 1 万円が、その年にいくらに当たるかを先に出し、その何倍かを見る
  ({ ask }) => {
    const [, one, rate, years, goal] = /^いまの 1 万円が、1 年後の ([\d.]+) 万円と同じ値打ちだとします \(年 (\d+)% で割り引く\)。(\d) 年後の ([\d.]+) 万円は、いまの何万円に当たる？$/.exec(ask)!.map(Number);
    must(near(one, later(rate, 1)), ask);
    return goal / later(rate, years);
  },
  // 割り引かずに、いまの額のほうを増やして、同じ年の額どうしで比べる
  ({ ask, raw }) => {
    const [, now, years, then, rate] = /^いまの (\d+) 万円と、(\d) 年後の ([\d.]+) 万円を比べます。年 (\d+)% で割り引くと、いまの額が大きいのは？/.exec(ask)!.map(Number);
    const [power, value] = maths(raw)[0].split(' = ').map((s) => calc(s));
    must(near(power, value) && near(power, later(rate, years)), `問いに書いた値がちがう: ${ask}`);
    const grown = now * later(rate, years);
    return near(grown, then) ? 'どちらも同じ' : grown > then ? `いまの ${now} 万円` : `${years} 年後の ${then} 万円`;
  },
  // うしろの年から 1 年ずつ戻す。出した額を増やしながら払っていくと、最後にちょうど 0 になる
  ({ ask }) => {
    const [, list, pay, rate] = /^(1 年後と 2 年後|1 年後、2 年後、3 年後)に、([\d.]+) 万円ずつもらう約束があります。年 (\d+)% で割り引くと、いまの額は合わせて何万円？$/.exec(ask)!;
    const [times, each, r] = [list.includes('3 年後') ? 3 : 2, Number(pay), Number(rate)];
    let v = 0;
    for (let k = 0; k < times; k++) v = (v + each) / (1 + r / 100);
    must(Math.abs(run(v, r, times, -each).at(-1)!) < 1e-9, `${ask} ${v}`);
    return v;
  },
  // 率を 0% から 20% まで変えて、2 つのいまの額を比べる。境目のすぐそばは、グラフでは見分けられないので除く
  ({ ask, fig, opts }) => {
    const [, ya, va, yb, vb, who] = /^図は、A「(\d+) 年後の ([\d.]+) 万円」と B「(\d+) 年後の ([\d.]+) 万円」の、いまの額です。(A|B) のほうが大きいのは、割り引く率がどんなとき？$/.exec(ask)!;
    const now = { A: (r: number) => Number(va) / later(r, Number(ya)), B: (r: number) => Number(vb) / later(r, Number(yb)) };
    (['A', 'B'] as const).forEach((name, i) => {
      const said = [...fig.label.split('。').find((s) => s.startsWith(`${name} は `))!.matchAll(/(\d+)% で約 (\d+)/g)].map((m) => m.slice(1).map(Number));
      must(said.length === 3 && said.every(([r, v]) => Math.round(now[name](r)) === v), `説明の数がちがう: ${fig.label}`);
      must([0, 3, 7, 11, 20].every((r) => near(fig.curves[i].f(r), now[name](r))), `${name} の曲線がちがう`);
    });
    const cross = border((r) => now.A(r) >= now.B(r), 0, 20);
    const rates = Array.from({ length: 81 }, (_, i) => i / 4).filter((r) => Math.abs(r - cross) > 0.1);
    const big = (r: number) => now.A(r) > now.B(r) === (who === 'A');
    return only(opts.map((o) => {
      const at = /^(\d+)% より(高い|低い)とき$/.exec(o);
      must(!!at || ['どんな率でも大きい', 'どんな率でも大きくならない'].includes(o), o);
      return rates.every((r) => big(r) === (!at ? o === 'どんな率でも大きい' : at[2] === '高い' ? r > Number(at[1]) : r < Number(at[1])));
    }));
  },
  // 率を少しずつ変えて、いまの額を増やした額が、先の額に届く所をさがす
  ({ ask }) => {
    const [, now, years, then] = /^いまの (\d+) 万円と、(\d) 年後の ([\d.]+) 万円があります。年何 % で割り引くと、同じ値打ちになる？$/.exec(ask)!.map(Number);
    return border((r) => now * later(r, years) >= then, 0, 100);
  },
] satisfies Solve[];
