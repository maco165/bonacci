import type { Solve } from '../check';
import { calc, maths, must, near, only, rule } from './lib/calc';

const num = (s: string) => Number(s.replace('−', '-'));
/** 場面の言葉から、1 回あとの量の決め方 */
const SCENES: [RegExp, (v: number, a: number) => number][] = [
  [/時間ごとに半分になる/, (v) => v / 2],
  [/毎年 ([\d.]+) 倍に増える/, (v, a) => v * a],
  [/1 時間ごとに (\d+) 倍に増える/, (v, a) => v * a],
  [/毎年 (\d+)% ずつ値打ちが下がる/, (v, a) => v - (v * a) / 100],
  [/複利で借りたまま、返さずにいる/, (v) => v * 1.1],
  [/(\d+) (?:万円ずつためる|L ずつ水を入れる)/, (v, a) => v + a],
  [/(\d+) (?:L ずつ水を抜く|ページずつ読む本の、残り)/, (v, a) => v - a],
];
/** 同じ間をあけた 3 つの量から、グラフの形 */
const form = ([a, b, c]: number[]) => (near(c - b, b - a) ? `右${b > a ? '上' : '下'}がりの直線` : b > a ? (c - b > b - a ? '右へ行くほど急になる、右上がりの曲線' : '?') : b - c < a - b ? '右へ行くほどゆるやかになる、右下がりの曲線' : '?');

export default [
  // 1 年ずつ、割合を掛けていく
  ({ ask }) => {
    const [rate, start, years] = /^例として、年利 (\d+)% の複利で (\d+) 万円を(?:預けます。引き出さず|借ります。返さず)にいると、(\d+) 年後には何万円になる？$/.exec(ask)!.slice(1).map(Number);
    let v = start;
    for (let i = 0; i < years; i++) v += (v * rate) / 100;
    return v;
  },
  ({ ask, figs }) => {
    const [found] = SCENES.filter(([words]) => words.test(ask));
    const a = Number(found[0].exec(ask)![1]);
    const next = (v: number) => found[1](v, a);
    const v = [100, next(100), next(next(100))];
    figs.forEach((f) => must(form([1, 4, 7].map(f.curves[0].f)) === f.label, f.label));
    return only(figs.map((f) => f.label === form(v)));
  },
  ({ ask, raw, fig }) => {
    const line = rule(maths(raw)[0]);
    must([12, 25].every((x) => near(line(x), fig.line(x))), '図の直線とちがう');
    const x = Number(/(?:標高|広さ) ([\d.]+) (?:km|m²) の|(?<=。)(\d+) 度の日/.exec(ask)!.slice(1).find(Boolean));
    return line(x);
  },
  // 点のある範囲の中か外か。言われた予測の値も、直線から計算し直す
  ({ ask, fig }) => {
    const [, at, said] = /直線の式で計算すると、(\d+) (?:年目|度の日|分後|歳)は (−?\d+)/.exec(ask)!;
    const x = Number(at);
    must(near(fig.line(x), num(said)), `${ask} 直線では ${fig.line(x)}`);
    const xs = fig.points.map((p: number[]) => p[0]);
    const [low, high] = /(\d+) (歳|度|年目|分後)から (\d+) \2まで/.exec(ask)!.filter((_, i) => i % 2).map(Number);
    must(low === Math.min(...xs) && high === Math.max(...xs), `${ask} 点は ${xs.join(', ')}`);
    return x >= low && x <= high ? 'データの範囲の中なので、目安として使える' : 'データの範囲の外なので、このまま信じてはいけない';
  },
  // 1 年ずつ掛けて、初めて線を越える年を数える。与えられた対数の値からも、同じ年になるはず
  ({ ask, raw }) => {
    const down = /値段が毎年 (\d+)% ずつ下がる中古の車があります。初めて元の半分より安くなるのは/.exec(ask);
    const [, rate, goal] = down ? [0, 1 - Number(down[1]) / 100, 1 / 2] : ((g) => [0, 1 + Number(g[1]) / 100, Number(g[2])])(/年利 (\d+)% の複利で借りたまま返さないと、初めて元の (\d) 倍を超えるのは/.exec(ask)!);
    let years = 0;
    for (let v = 1; down ? v >= goal : v <= goal; v *= rate) years++;
    const logs = maths(raw).map((m) => m.split(' = '));
    must(logs.length === 2 && logs.every(([l, v]) => Math.abs(calc(l) - calc(v)) < 0.00005001), raw);
    must(near(10 ** calc(logs[1][0]), rate) && Math.floor(calc(logs[0][1]) / Math.abs(calc(logs[1][1]))) + 1 === years, `${ask} ${years}`);
    return years;
  },
] satisfies Solve[];
