import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { area } from './lib/m3c';
import { exact, num, spread, told } from './lib/moves';
import { crossing, zTail } from './lib/trials';

type Fn = (x: number) => number;
/** 平均 0、標準偏差 sd の正規分布の高さ */
const bell = (x: number, sd: number) => Math.exp(-(x * x) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
/** 0 から右の、端の確率と、2 乗の平均 (左右対称の分布の半分)。12 個分より先は、とても小さい */
const half = (f: Fn, power: 0 | 2, from = 0) => area((x) => x ** power * f(x), from, 12);

const models = new Map<number, Fn[]>();
/** 1 日の損が x % を超える確率。line を超える確率が ちょうど chance になる動きを、正規分布と、静かな日と荒れた日の混ざった分布の 2 通りで作る */
const losses = (chance: number, line: number): Fn[] => {
  const shapes: Fn[] = [zTail, (x) => 0.8 * zTail(x / 0.5) + 0.2 * zTail(x / 2)];
  if (!models.has(chance)) models.set(chance, shapes.map((tail) => { const at = crossing(tail, chance, 0, 10); return (x: number) => tail(x * at); }));
  return models.get(chance)!.map((tail) => (x) => tail(x / line));
};
const means = new Map<string, number>();
let dots = 0;

const SPOTS = Array.from({ length: 161 }, (_, i) => (i - 80) / 20);
/** 青い線の形を、点線とくらべて言葉にする */
const form = (blue: Fn, dash: Fn) => {
  const alike = (f: Fn, g: Fn) => SPOTS.every((x) => Math.abs(f(x) - g(x)) < 1e-9);
  const tops = SPOTS.slice(1, -1).filter((x) => blue(x) > blue(x - 0.05) + 1e-12 && blue(x) > blue(x + 0.05) + 1e-12);
  if (tops.length === 1 && tops[0] > 0 && alike(blue, (x) => dash(x - tops[0]))) return '点線と同じ形で、右へずれている';
  if (tops.length === 2 && near(tops[0], -tops[1]) && blue(0) < 0.7 * blue(tops[0])) return '山が 2 つあり、真ん中がへこむ';
  must(alike(blue, (x) => blue(-x)), '左右対称ではない');
  // 真ん中から端までの、点線より上 (+) か下 (−) かの移り変わり
  const turns = SPOTS.filter((x) => x >= 0).map((x) => (blue(x) > dash(x) ? '+' : '−')).filter((s, i, all) => s !== all[i - 1]).join('');
  if (tops.length === 1 && tops[0] === 0 && turns === '+−+') return '山は 1 つで、真ん中は点線より高くとがる。その両わきは点線より低く、両端は点線より高い';
  if (turns === '−+−' && blue(0.5) > 0.95 * blue(0) && dash(0.5) < 0.9 * dash(0)) return '真ん中は点線より低く、平らな台の形。両端は点線より低い';
  return '?';
};
/** 横の目もり。図では、全体の揺れを 1 としている */
const scaled = (xt: [number, string][], sd: number) => xt.length > 1 && xt.every(([at, s]) => near(at * sd, num(s.replace('%', ''))));

export default [
  // 線を超える確率から動きを作って、選択肢の 1 つ 1 つを計算で確かめる
  ({ ask, opts }) => {
    const [level, line] = /^ある資産の 1 日の動きで、([\d.]+)% の VaR が ([\d.]+)% だとします。この数が表しているのは？$/.exec(ask)!.slice(1).map(Number);
    const chance = Math.round((100 - level) * 10) / 1000;
    const all = losses(chance, line).map((tail, k) => {
      const key = `${chance}/${k}`;
      // 損をした日の損の平均。線の長さを 1 としたときの値を覚えておく
      if (!means.has(key)) means.set(key, area((x) => tail(x * line), 0, 20) / tail(0));
      const mean = means.get(key)! * line;
      return opts.map((o) => {
        const over = /^([\d.]+)% を超える損は、(\d+) 日に 1 日くらい$/.exec(o);
        if (over) return Math.abs(tail(Number(over[1])) * Number(over[2]) - 1) < 1e-6;
        const most = /^1 日の損は、いちばん大きくても ([\d.]+)%$/.exec(o);
        if (most) return tail(Number(most[1])) < 1e-6;
        const average = /^1 日の損の平均は、([\d.]+)%$/.exec(o);
        if (average) return Math.abs(mean / Number(average[1]) - 1) < 0.1;
        return Math.abs(tail(0) * Number(/^損をする日は、(\d+) 日に 1 日くらい$/.exec(o)![1]) - 1) < 0.1;
      });
    });
    must(all.every((truth) => truth.join() === all[0].join()), `動きの形で、答えが変わる: ${opts.join(' / ')}`);
    return only(all[0]);
  },
  // 損の日を並べ、それより大きい損の日を数える
  ({ ask, fig }) => {
    const [days, level, days2, over] = /^図は、(\d+) 日分の 1 日の動きの例で、マイナスが損です。(\d+)% の VaR を、これを超える損が (\d+) 日のうち (\d) 日だけになる値とします。データの中の損から選ぶと、何 %？$/.exec(ask)!.slice(1).map(Number);
    const all = [...(fig.values as number[])].sort((a, b) => a - b);
    // 点の図の読み上げは、描くのに時間がかかる。はじめの 60 問で、図に渡した値と同じか見る
    if (dots++ < 60) must(all.join() === fig.label.split('。').at(-1)!.split('、').flatMap((s) => { const [, v, c] = /^(−?\d+)% が (\d+) 個$/.exec(s)!; return Array<number>(Number(c)).fill(num(v)); }).join(), `読み上げと図がちがう: ${all}`);
    must(days === days2 && all.length === days && all.every((v) => v >= fig.from && v <= fig.to) && near(((100 - level) / 100) * days, over), `${ask} ${all}`);
    const lost = all.filter((v) => v < 0).map((v) => -v);
    const lines = [...new Set(lost)].filter((line) => lost.filter((v) => v > line).length === over);
    must(lines.length === 1, `合う損が ${lines.length} つある: ${all}`);
    return lines[0];
  },
  ({ ask }) => {
    // 荒れた日を 1 日ずつ数えて、確率を足す
    const count = /^(\d+) 日に 1 日が、荒れた日だとします。\d% を超える損は、荒れた日には (\d+)% の確率で起き、静かな日には起きません。(\d+) 日では、平均して何回起きる？$/.exec(ask)?.slice(1).map(Number);
    if (count) return exact(Array.from({ length: count[2] }, (_, i) => ((i + 1) % count[0] ? 0 : count[1] / 100)).reduce((s, p) => s + p, 0), 0, ask);
    // 日ごとの動きを並べて、標準偏差を出す。動きの形を変えても同じになる
    const [whole, calm, quiet, storm, rough] = /^(\d+) 日のうち (\d) 日は揺れ \(標準偏差\) ([\d.]+)% の静かな日、(\d) 日は揺れ ([\d.]+)% の荒れた日とします。どちらの日も、動きの平均は 0 です。全部の日をまとめた揺れは何 %？$/.exec(ask)!.slice(1).map(Number);
    must(calm + storm === whole && quiet < rough, ask);
    const sd = [[1, -1], [Math.sqrt(1.5), 0, -Math.sqrt(1.5)]].map((shape) => spread([...Array.from({ length: calm }, () => quiet), ...Array.from({ length: storm }, () => rough)].flatMap((size) => shape.map((v) => v * size))));
    must(near(sd[0], sd[1]), ask);
    return exact(sd[0], 1, ask);
  },
  ({ ask, fig }) => {
    const [level, every, year, years, years2] = /^(\d+)% の VaR を超える損は、(\d+) 日に 1 日が目安です。図は、超えた日の数を、1 年を (\d+) 日として (\d) 年分並べた例です。(\d) 年の合計は、目安の何倍？$/.exec(ask)!.slice(1).map(Number);
    const bars = told(fig);
    must(years === years2 && bars.length === years && near((100 - level) / 100, 1 / every) && bars.every(([name], i) => name === `${i + 1} 年目`), ask);
    // 目安の回数は、1 日ずつ確率を足して出す
    const usual = Array.from({ length: year * years }, () => 1 / every).reduce((s, p) => s + p, 0);
    return exact(bars.reduce((s, [, v]) => s + v, 0) / usual, 1, ask);
  },
  ({ ask, figs }) => {
    const mixed = /^(\d+) 日のうち (\d) 日は揺れ ([\d.]+)%、(\d) 日は揺れ ([\d.]+)% で、どちらも平均 0 の正規分布とします。全部の日をまとめた分布 \(青\) は？ 点線は、まとめた揺れと同じ、揺れ ([\d.]+)% の正規分布です。$/.exec(ask)?.slice(1).map(Number);
    if (mixed) {
      const [whole, calm, quiet, storm, rough, said] = mixed;
      // 2 つの分布を、日数の割合で足す。全体の揺れは、2 乗の平均から出す
      const all: Fn = (x) => (calm * bell(x, quiet) + storm * bell(x, rough)) / whole;
      const sd = Math.sqrt(2 * (area((x) => x * x * all(x), 0, 4 * quiet) + area((x) => x * x * all(x), 4 * quiet, 12 * rough)));
      must(calm + storm === whole && Math.abs(sd - said) < 1e-6, `${ask} まとめた揺れは ${sd}`);
      return only(figs.map((f) => {
        const [dash, blue] = [f.curves[0].f, f.curves[1].f];
        must(f.curves[0].dash && scaled(f.xt, sd) && SPOTS.every((x) => near(dash(x), sd * bell(sd * x, sd))), '点線と目もり');
        must(f.label === form(blue, dash), `${f.label} / ${form(blue, dash)}`);
        return SPOTS.every((x) => Math.abs(blue(x) - sd * all(sd * x)) < 1e-9);
      }));
    }
    const [sd, line] = /^どれも 1 日の揺れが ([\d.]+)% の分布 \(青\) で、損が ([\d.]+)% を超える、端の所だけを拡大しました。点線は、揺れが同じ正規分布です。正規分布より裾 \(端の、低くのびた所\) が太いのは？$/.exec(ask)!.slice(1).map(Number);
    return only(figs.map((f) => {
      const [dash, blue] = [f.curves[0].f, f.curves[1].f];
      const [from, to] = f.x;
      must(f.curves[0].dash && scaled(f.xt, sd) && near(from * sd, line) && SPOTS.every((x) => near(dash(x), bell(x, 1))), '点線と目もり');
      // どれも同じ揺れか。左右対称とみて、右の半分から出す
      must(Math.abs(2 * half(blue, 0) - 1) < 0.005 && Math.abs(2 * half(blue, 2) - 1) < 0.005, `揺れがちがう: ${f.label}`);
      const seen = Array.from({ length: 26 }, (_, i) => from + ((to - from) * i) / 25).map((x) => blue(x) / dash(x));
      const said = seen.every((r) => r > 1.05) ? 'どこでも点線より上' : seen.every((r) => r < 0.95) ? 'どこでも点線より下' : seen.every((r) => near(r, 1)) ? '点線に重なる' : '?';
      must(f.label === `損が ${line}% より大きい所。青い線は、${said}`, `${f.label} / ${said}`);
      // 線より外に出る確率
      return half(blue, 0, from) > 1.05 * half(dash, 0, from);
    }));
  },
] satisfies Solve[];
