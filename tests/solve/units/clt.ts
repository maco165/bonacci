import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { binomial, moments, normal } from './lib/chance';
import { sums } from './lib/spread';

/** 棒グラフの読み上げ「1 の札 4、2 の札 1」から、[書いた数, 枚数か %] */
const cards = (fig: Asked['fig']) => fig.label.split('。').at(-1)!.split('、').map((s) => /^(\d+) の札 (\d+)$/.exec(s)!.slice(1).map(Number));
/** 札の値と割合から、n 回の平均の分布 [平均, 確率] */
const averages = (rows: number[][], n: number) => {
  const total = rows.reduce((s, [, c]) => s + c, 0);
  const one = Array<number>(Math.max(...rows.map((r) => r[0])) + 1).fill(0);
  rows.forEach(([v, c]) => { one[v] += c / total; });
  return sums(one, n).map((p, k) => [k / n, p]);
};
const middle = (all: number[][]) => moments(all.map((v) => v[0]), all.map((v) => v[1]));
/** 図の階段の形から、棒の [真ん中, 高さ, 幅] */
const bars = (f: Asked['fig']) => {
  must(f.polys.length === 1 && f.label !== '', '図の形');
  const at = f.polys[0].at as number[][];
  return at.flatMap((p, i) => (i % 2 && i < at.length - 1 ? [[(p[0] + at[i + 1][0]) / 2, p[1], at[i + 1][0] - p[0]]] : []));
};
/** 計算した分布と、図の棒が合うか。棒の高さは「確率 ÷ 棒の幅」。図は、ごく低い両はしを省いている */
const fits = (f: Asked['fig'], all: number[][], n: number) => {
  const seen = bars(f);
  const left = all.filter(([v, p]) => p > 1e-15 && !seen.some(([x]) => near(x, v)));
  return seen.every(([x, h, w]) => near(w, 1 / n) && all.some(([v, p]) => near(v, x) && near(p * n, h))) && left.reduce((s, [, p]) => s + p, 0) < 0.001;
};
const peak = (f: Asked['fig']) => bars(f).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
/** 読み上げの言い方が、図の形と合っているか */
const said = (f: Asked['fig']) => {
  const all = bars(f);
  const [top, ends] = [peak(f), [all[0], all.at(-1)!]];
  const rising = (list: number[][]) => list.every((b, i) => i === 0 || b[1] > list[i - 1][1] + 1e-12);
  const steps = (list: number[][]) => list.slice(1).map((b, i) => b[1] - list[i][1]);
  const half = [all.filter((b) => b[0] <= top + 1e-9), all.filter((b) => b[0] >= top - 1e-9).reverse()];
  let m = /^([\d.]+) の近く(?:がいちばん|だけが)高い、細い釣り鐘の形$/.exec(f.label);
  if (m) return Math.abs(top - Number(m[1])) < 0.5 && half.every(rising) && all.length > 15;
  m = /^([\d.]+) がいちばん高く、両端へまっすぐ下がる三角の形$/.exec(f.label);
  if (m) return near(top, Number(m[1])) && half.every((h) => { const d = steps(h); return d.every((v) => near(v, d[0])); });
  m = /^1 から (\d) まで、同じ高さの平らな形$/.exec(f.label);
  if (m) return near(all[0][0], 1) && near(all.at(-1)![0], Number(m[1])) && all.every((b) => near(b[1], all[0][1]));
  m = /^両端の 1 と (\d) が高く、([\d.]+) の近くがいちばん低い谷の形$/.exec(f.label);
  if (m) return near(ends[0][0], 1) && near(ends[1][0], Number(m[1])) && near(ends[0][1], ends[1][1]) && all.filter((b) => b[1] < ends[0][1] - 1e-9).length === all.length - 2 && all.filter((b) => near(b[1], Math.min(...all.map((v) => v[1])))).every((b) => Math.abs(b[0] - Number(m![2])) < 1);
  m = /^もとの札と同じ、(左|右)の端の (\d) がいちばん高い形$/.exec(f.label);
  return !!m && near(top, Number(m[2])) && near(ends[m[1] === '左' ? 0 : 1][0], top);
};

/** どの法則の話かを、1 文ずつ自分で決めた表。知らない文が来たら落ちる */
const LAWS: Record<string, string[]> = {
  // 平均や割合が、1 つの値に近づく
  '大数の法則': ['くじを引いて戻す回数を増やすと、当たりの割合が、当たる確率に近づく', '無作為に選ぶ人数を増やすと、身長の平均が、全体の平均に近づく', 'コインを投げる回数を増やすと、表の割合が 0.5 に近づく', 'さいころを投げる回数を増やすと、目の平均が 3.5 に近づく'],
  // たくさん集めた平均や合計が、どんな形に散らばるか
  '中心極限定理': ['コインを 100 回投げるのを何度もくり返すと、表の数は、正規分布に近い形で散らばる', '買い物の額はかたよっていても、無作為な 200 人の平均は、正規分布に近い形で散らばる', 'さいころ 30 個の平均を何度も記録すると、釣り鐘の形に散らばる'],
  // コインは前の結果を覚えていない。0 に近づくのは割合の差で、回数の差は広がる。1 つ 1 つの値の分布は、数を増やしても、もとの形のまま
  'どちらでもない。説明がまちがい': ['表が 5 回続いたコインは、次に裏が出やすくなる', 'コインを投げる回数を増やすと、表と裏の回数の差が、0 に近づく', 'データの数を増やすと、1 つ 1 つの値の分布が、釣り鐘の形に近づく'],
};
/** 1 個ずつが、たがいに関係なく、同じ分布から出るもの */
const FREE = ['くじを 1 本引くたびに戻して、100 回分を平均する', 'さいころを 100 回投げて、目を平均する', '国の全体から無作為に 100 人を選んで、身長を平均する'];
/** 前の値や、同じ木・同じ人・知り合いどうしで、値が似るもの */
const TIED = ['1 日の気温を、10 分おきに 100 回はかって平均する', '1 人の体重を、100 日続けてはかって平均する', '1 人の答えを、100 枚に書き写して平均する', '10 本の木から実を 10 個ずつ取って、重さを平均する', '友だちの友だちと順にたどって、100 人の答えを平均する'];

export default [
  // 10 枚の札から n 回引いた平均の分布を全部作り、その平均と標準偏差を測る
  ({ ask, fig }) => {
    const [, sheets, sd, n] = /^図は、箱の中の (\d+) 枚の札です。書いた数の標準偏差は (\d+) です。1 枚引いて戻すのを (\d+) 回くり返した標本平均の、平均と標準偏差は？$/.exec(ask)!.map(Number);
    const rows = cards(fig);
    must(rows.reduce((s, r) => s + r[1], 0) === sheets && near(Math.sqrt(middle(averages(rows, 1))[1]), sd), fig.label);
    const [mean, variance] = middle(averages(rows, n));
    return [mean, Math.sqrt(variance)];
  },
  ({ ask, fig, figs }) => {
    figs.forEach((f) => must(said(f), `図と説明が合わない: ${f.label}`));
    const box = /^図の割合で札が入った箱から、1 枚引いて戻すのを (\d+) 回くり返して、数を平均します。平均の分布の形は？$/.exec(ask);
    const wheel = /^1 から (\d) までの数が、同じ確率で出るルーレットがあります。(\d+) 回(?:まわした平均の、|だけ回したときの、数の)分布の形は？$/.exec(ask);
    const n = Number(box ? box[1] : wheel![2]);
    const rows = box ? cards(fig) : Array.from({ length: Number(wheel![1]) }, (_, i) => [i + 1, 1]);
    if (box) must(rows.reduce((s, r) => s + r[1], 0) === 100, fig.label);
    const all = averages(rows, n);
    const right = only(figs.map((f) => fits(f, all, n)));
    // 説明だけを聞いて選ぶ人は、本当の平均にいちばん近い山を選ぶ
    if (n >= 10) must(only(figs.map((f) => { const m = /^([\d.]+) の近く.*釣り鐘/.exec(f.label); return !!m && Math.abs(middle(all)[0] - Number(m[1])) < 0.5; })) === right, `${ask} 平均は ${middle(all)[0]}`);
    return right;
  },
  // 1 回増やすごとに、平均の分散 (合計の分散 ÷ 回数の 2 乗) を出し直して、はじめて届く回数
  ({ ask }) => {
    const [, one, goal] = /^1 回はかるごとに、標準偏差 ([\d.]+) g の揺れが出るはかりがあります。何回はかって平均すると、平均の標準偏差が ([\d.]+) g になる？ 揺れは、たがいに関係が無いとします。$/.exec(ask)!.map(Number);
    let [n, total] = [0, 0];
    do { n++; total += one * one; } while (Math.sqrt(total) / n > goal + 1e-9);
    must(near(Math.sqrt(total) / n, goal), ask);
    return n;
  },
  ({ ask }) => {
    const text = /^「(.+)」。この説明は、どの法則のこと？$/.exec(ask)![1];
    const [law] = Object.keys(LAWS).filter((k) => LAWS[k].includes(text));
    must(!!law, `まだ考えていない文: ${text}`);
    // 表と裏の回数の差は、0 に近づかずに広がり、割合の差だけが 0 に近づくことを、確率から確かめる
    if (text.includes('回数の差')) { const gap = [10, 100, 1000].map((n) => binomial(n, 0.5).reduce((s, p, k) => s + p * Math.abs(2 * k - n), 0)); must(gap[0] < gap[1] && gap[1] < gap[2] && gap[0] / 10 > gap[1] / 100 && gap[1] / 100 > gap[2] / 1000, text); }
    return law;
  },
  ({ ask, opts }) => {
    if (opts.length) {
      must(ask === '100 個の平均の標準偏差を、「1 個の標準偏差 ÷ 10」と計算します。この計算が合う集め方は？', ask);
      must(opts.every((o) => FREE.includes(o) !== TIED.includes(o)), `まだ考えていない集め方: ${opts.join(' / ')}`);
      return only(opts.map((o) => FREE.includes(o)));
    }
    const [, mid, sd, n] = /は、平均 (\d+) \S+、標準偏差 (\d+) \S+ ?です。無作為に選んだ (\d+) \S+の平均は、約 95% の確率で、どの範囲に入る？ 標準偏差 2 つ分とします。$/.exec(ask)!.map(Number);
    must(Math.round(normal(-2, 2) * 100) === 95, '標準偏差 2 つ分の中は、約 95%');
    const wide = 2 * Math.sqrt((n * sd * sd) / n ** 2);
    return [mid - wide, mid + wide];
  },
] satisfies Solve[];
