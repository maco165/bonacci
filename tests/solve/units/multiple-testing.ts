import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { binomial, moments } from './lib/chance';

/** たがいに関係の無い検定を n 個したとき、まちがえる数の平均。0 個から n 個までの確率を全部出して平均する */
const average = (n: number, line: number) => { const p = binomial(n, line); return moments(p.map((_, k) => k), p)[0]; };
/** 1 つもまちがえない確率。1 個ずつ掛けていく */
const clean = (n: number, line: number) => { let p = 1; for (let i = 0; i < n; i++) p *= 1 - line; return p; };

export default [
  ({ ask }) => {
    const back = /、(\d+)% の線で調べます。「.+?」と出る数の平均が (\d+) (\S+)になるのは、何\3調べたとき？$/.exec(ask);
    // 1 つずつ増やして、平均が問いの数に届くまで
    if (back) { const [line, goal] = [Number(back[1]) / 100, Number(back[2])]; let n = 0; for (let sum = 0; sum < goal - 1e-9; n++) sum += line; must(near(average(n, line), goal), ask); return n; }
    const [, n, line] = /^本当はどれも.+?を (\d+) \S+、(\d+)% の線で調べます。「.+?」と出る数の平均は？$/.exec(ask)!.map(Number);
    return average(n, line / 100);
  },
  // 問いの近い値で引いても、1 個ずつ掛けた値で引いても、同じ % になる
  ({ ask, raw }) => {
    const [, n, line] = /^本当はどれも差が無い検定を (\d+) 個、(\d+)% の線で行います。結果は、たがいに関係がありません。1 つ以上「差がある」と出る確率は、約何 %？/.exec(ask)!.map(Number);
    const [, base, power, value] = /\$([\d.]+)\^\{?(\d+)\}? ≒ ([\d.]+)\$ です。$/.exec(raw)!;
    must(near(Number(base), 1 - line / 100) && Number(power) === n, raw);
    must(clean(n, line / 100).toFixed(value.split('.')[1].length) === value, `${raw} くわしくは ${clean(n, line / 100)}`);
    const [near1, exact] = [100 - 100 * Number(value), 100 - 100 * clean(n, line / 100)];
    must(Math.round(near1) === Math.round(exact) && near(near1, Math.round(near1)), `${ask} ${near1} と ${exact}`);
    return Math.round(exact);
  },
  // グラフの線を、いくつかの個数で、1 個ずつ計算した値と比べる
  ({ ask, figs }) => {
    const line = Number(/を、(\d+)% の線で行います。検定の数と、/.exec(ask)![1]) / 100;
    const [value, unit] = /「差がある」と出る数の平均のグラフは？$/.test(ask) ? [(n: number) => average(n, line), '個']
      : [/1 つ以上まちがえる確率のグラフは？$/.test(ask) ? (n: number) => 100 - 100 * clean(n, line) : (n: number) => 100 * clean(n, line), '%'];
    must(unit === '個' || (/たがいに関係の無い検定/.test(ask) && /1 つ(以上まちがえる|もまちがえない)確率のグラフは？$/.test(ask)), ask);
    const right = only(figs.map((f) => { const g = f.curves[0]; const end = g.to as number; return f.curves.length === 1 && [1, 2, Math.round(end / 4), end / 2, end].every((n) => Math.abs(g.f(n) - value(n)) < 1e-6); }));
    // 説明だけを聞いて選んでも、同じものになるか
    const [a, b, c] = [0, 0.5, 1].map((t) => value(Math.round(figs[0].curves[0].to * t)));
    const form = near(c - b, b - a) ? /^0 からまっすぐ増えて/ : b > a ? /^0% から、はじめに速く、あとはゆるやかに増えて、100% に近づく曲線$/ : /^100% から、はじめに速く、あとはゆるやかに減って、0% に近づく曲線$/;
    must(only(figs.map((f) => form.test(f.label))) === right, `${ask} ${figs[right].label}`);
    must(unit === '%' || figs[right].label === `0 からまっすぐ増えて、${figs[0].curves[0].to} 個で ${Math.round(c)} 個になる線`, figs[right].label);
    return right;
  },
  // 1 つ 1 つを「5% ÷ 検定の数」と比べる
  ({ ask, fig }) => {
    const n = Number(/^(\d+) 個の検定の p 値を、小さい順に並べました。ボンフェローニの方法で、全体のまちがいを 5% までに抑えます。有意なのは何個？$/.exec(ask)![1]);
    const rows = fig.rows as [string, string][];
    const p = rows.slice(0, 4).map((r) => Number(r[1]));
    must(rows.slice(0, 4).every((r, i) => r[0] === `${i + 1} 番目` && (i === 0 || p[i] > p[i - 1])) && rows.length === 5 && rows[4][0] === (n > 5 ? `5 番目から ${n} 番目` : '5 番目') && rows[4][1] === '0.1 より大きい', JSON.stringify(rows));
    must(p.every((v) => !near(v * n, 0.05)), `線とちょうど同じ p 値がある: ${p.join()}`);
    return p.filter((v) => v * n < 0.05).length;
  },
  ({ ask, opts }) => {
    // 1 つずつの決まりが、2 回とも線の内に入る割合を掛けて、個数の分だけ足す
    const twice = /^本当はどれも役に立たない決まりを (\d+) 個試します。(\d+)% の線で有意だった物だけを、別のデータを使い、同じ (\d+)% の線でもう一度検定します。2 回とも有意になる数の平均は？$/.exec(ask);
    if (twice) { const [n, a, b] = twice.slice(1).map(Number); return average(n, (a / 100) * (b / 100)); }
    // 100 × 100 のます目のうち、両方の線の内にあるますの割合
    const both = /^本当は役に立たない決まりを、たがいに関係の無い 2 つのデータで検定します。線は、1 つ目が (\d+)%、2 つ目が (\d+)% です。両方で「役に立つ」と出る確率は何 %？$/.exec(ask);
    if (both) { let hit = 0; for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) if (i < Number(both[1]) && j < Number(both[2])) hit++; return hit / 100; }
    const mean = /^本当はどれも差が無く、たがいに関係の無い検定を (\d+) 個、(\d+)% の線で行います。まちがえる数について、正しいのは？$/.exec(ask);
    if (mean) {
      const [n, line] = [Number(mean[1]), Number(mean[2]) / 100];
      const [zero, k] = [clean(n, line), Math.round(average(n, line))];
      must(near(average(n, line), k) && zero > 0.01 && zero < 0.99 && binomial(n, line)[k] < 0.99, ask);
      const FALSE = [`ちょうど ${k} 個まちがえる`, `少なくとも ${k} 個は、確実にまちがえる`, `線が ${mean[2]}% なので、1 つもまちがえない`];
      return only(opts.map((o) => { must(FALSE.includes(o) !== (o === `平均は ${k} 個だが、1 つもまちがえないこともある`), `まだ考えていない選択肢: ${o}`); return !FALSE.includes(o); }));
    }
    // 試した数を書かないと、まぐれかどうかを読む人が判断できない。残りの物は有意ではなく、1 − p は本物の確率ではない
    const [, tried] = /を (\d+) 個、.+?で試すと、1 個だけ p < 0.05 でした。正しい書き方は？$/.exec(ask)!.map(Number);
    must(1 - clean(tried, 0.05) > 0.5, `${ask} まぐれで 1 つ以上出る確率は ${1 - clean(tried, 0.05)}`);
    return `${tried} 個を試して 1 個が有意だった。別のデータで確かめる`;
  },
] satisfies Solve[];
