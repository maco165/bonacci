import { Bars, Plane, type P2 } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range, tidy } from '../lib/svg';

/** 10 枚の札。[数ごとの枚数, 平均は左から何番目か (0 から), 標準偏差は数のきざみの何倍か] */
const CARDS: [number[], number, number][] = [[[4, 3, 2, 1], 1, 1], [[1, 2, 3, 4], 2, 1], [[1, 1, 6, 1, 1], 2, 1], [[2, 5, 0, 0, 0, 3], 2, 2], [[4, 1, 1, 1, 1, 2], 2, 2], [[2, 1, 1, 1, 1, 4], 3, 2], [[3, 0, 0, 0, 5, 2], 3, 2]];
const flat = (m: number) => range(1, m).map(() => 1 / m);
/** 数 1, 2, … の確率 p から、k 回の平均の分布を正確に計算して、階段の形にする。高さは、平均の幅 1 あたりの確率 */
const shape = (p: number[], k: number): P2[] => {
  let out = [1];
  for (let i = 0; i < k; i++) { const next = Array<number>(out.length + p.length - 1).fill(0); out.forEach((a, m) => p.forEach((b, j) => { next[m + j] += a * b; })); out = next; }
  const seen = out.map((v, j) => [j, v * k]).filter(([, v]) => v > 0.004 * k * Math.max(...out)); // 低すぎる所は、軸に重なる線になるので描かない
  const x = (j: number) => (k + j - 0.5) / k;
  return [[x(seen[0][0]), 0], ...seen.flatMap(([j, v]): P2[] => [[x(j), v], [x(j + 1), v]]), [x(seen[seen.length - 1][0] + 1), 0]];
};
const top = (at: P2[]) => Math.max(...at.map((p) => p[1]));
/** 選ぶ図。max は、4 つの図でそろえる高さ */
const Shape = (at: P2[], m: number, max: number, label: string) => <Plane small x={[0.5, m + 0.5]} y={[0, max * 1.12]} h={110} grid={0} names={['', '']} xt={range(1, m).map((v) => [v, String(v)])} yt={[]} polys={[{ at }]} label={label} />;
const LAWS = ['大数の法則', '中心極限定理', 'どちらでもない。説明がまちがい'];
/** [説明, どの法則か, わけ] */
const TALKS: [string, number, string][] = [
  ['さいころを投げる回数を増やすと、目の平均が 3.5 に近づく', 0, '平均が、どの値に近づくかを言っています。'],
  ['コインを投げる回数を増やすと、表の割合が 0.5 に近づく', 0, '割合が、どの値に近づくかを言っています。'],
  ['くじを引いて戻す回数を増やすと、当たりの割合が、当たる確率に近づく', 0, '割合が、どの値に近づくかを言っています。'],
  ['無作為に選ぶ人数を増やすと、身長の平均が、全体の平均に近づく', 0, '平均が、どの値に近づくかを言っています。'],
  ['さいころ 30 個の平均を何度も記録すると、釣り鐘の形に散らばる', 1, '平均の、散らばり方の形を言っています。'],
  ['買い物の額はかたよっていても、無作為な 200 人の平均は、正規分布に近い形で散らばる', 1, '平均の、散らばり方の形を言っています。'],
  ['コインを 100 回投げるのを何度もくり返すと、表の数は、正規分布に近い形で散らばる', 1, '表の数は、100 回分の 0 か 1 の和です。その和の、散らばり方の形を言っています。'],
  ['表が 5 回続いたコインは、次に裏が出やすくなる', 2, `コインは、前の結果を覚えていません。次に裏が出る確率は、変わらず $${fr(1, 2)}$ です。`],
  ['データの数を増やすと、1 つ 1 つの値の分布が、釣り鐘の形に近づく', 2, '釣り鐘の形に近づくのは、平均の分布です。1 つ 1 つの値の分布は、もとの形のままです。'],
  ['コインを投げる回数を増やすと、表と裏の回数の差が、0 に近づく', 2, '0.5 に近づくのは、表の割合です。回数の差は、ふつう広がっていきます。'],
];
const GOOD = ['くじを 1 本引くたびに戻して、100 回分を平均する', 'さいころを 100 回投げて、目を平均する', '国の全体から無作為に 100 人を選んで、身長を平均する'];
const BAD = ['1 人の体重を、100 日続けてはかって平均する', '1 日の気温を、10 分おきに 100 回はかって平均する', '友だちの友だちと順にたどって、100 人の答えを平均する', '1 人の答えを、100 枚に書き写して平均する', '10 本の木から実を 10 個ずつ取って、重さを平均する'];

export default [
  // 棒グラフの分布から、標本平均の平均と標準偏差
  (r) => {
    const [counts, at, times] = r.pick(CARDS);
    const step = counts.length > 5 ? 1 : r.pick([1, 2, 5, 10]);
    const first = counts.length > 5 ? 1 : step * r.int(0, 2);
    const values = counts.map((_, i) => first + step * i);
    const [mean, sd, root] = [values[at], step * times, r.pick([2, 4, 5, 10])];
    const ans = tidy(sd / root);
    return num(`図は、箱の中の 10 枚の札です。書いた数の標準偏差は ${sd} です。1 枚引いて戻すのを ${root ** 2} 回くり返した標本平均の、平均と標準偏差は？`, [mean, ans], `平均は、10 枚に書いた数の平均と同じです。$(${values.flatMap((v, i) => (counts[i] ? [`${v} × ${counts[i]}`] : [])).join(' + ')}) ÷ 10 = ${mean}$ です。標準偏差は、回数の平方根で割って、$${sd} ÷ √{${root ** 2}} = ${ans}$ です。`, {
      parts: [['平均は'], ['標準偏差は']],
      fig: <Bars data={values.map((v, i) => [`${v} の札`, counts[i]])} max={6} step={2} minor={1} unit="枚" h={120} />,
    });
  },
  // 平均の分布の形を選ぶ
  (r) => {
    if (r.pick([true, false])) {
      const [m, k] = [r.pick([4, 5, 6, 8]), r.pick([1, 2, 10])];
      const [one, two, ten] = [1, 2, 10].map((v) => shape(flat(m), v));
      const mid = (m + 1) / 2;
      const draw = (at: P2[], label: string) => Shape(at, m, top(ten), label);
      const all = { 1: draw(one, `1 から ${m} まで、同じ高さの平らな形`), 2: draw(two, `${mid} がいちばん高く、両端へまっすぐ下がる三角の形`), 10: draw(ten, `${mid} の近くだけが高い、細い釣り鐘の形`) };
      const ends = range(1, m).map((v) => 0.4 * Math.abs(v - mid) + 0.1);
      const valley = draw(shape(ends.map((v) => v / ends.reduce((s, w) => s + w, 0)), 1), `両端の 1 と ${m} が高く、${mid} の近くがいちばん低い谷の形`);
      return look(`1 から ${m} までの数が、同じ確率で出るルーレットがあります。${k === 1 ? '1 回だけ回したときの、数の分布の形は？' : `${k} 回まわした平均の、分布の形は？`}`, [all[k as 1 | 2 | 10], ...[1, 2, 10].filter((v) => v !== k).map((v) => all[v as 1 | 2 | 10]), valley],
        k === 1 ? `1 回だけなら、どの数も同じ確率 $${fr(1, m)}$ なので、平らな形です。` : k === 2 ? `平均が ${mid} になる組は ${m} 通りで、いちばん多くなります。1 になる組は、1 と 1 の 1 通りだけです。端へ行くほど組が減るので、三角の形です。` : `平均が ${mid} の近くになる組は、端の値になる組よりずっと多くなります。標準偏差も、1 回のときの $${fr(1, '√{10}')}$ になるので、細い釣り鐘の形に近づきます。`);
    }
    const base = r.pick([[10, 4, 2, 2, 1, 1], [12, 3, 2, 1, 1, 1], [10, 5, 3, 2], [12, 4, 2, 2]]).map((v) => v / 20);
    const left = r.pick([true, false]);
    const p = left ? base : [...base].reverse();
    const [m, k] = [p.length, r.pick([10, 20])];
    const [right, other] = [shape(p, k), shape([...p].reverse(), k)];
    const [low, high] = [2, m - 1];
    const side = (v: number) => `${v} の近くがいちばん高い、細い釣り鐘の形`;
    const draw = (at: P2[], label: string) => Shape(at, m, top(right), label);
    return look(`図の割合で札が入った箱から、1 枚引いて戻すのを ${k} 回くり返して、数を平均します。平均の分布の形は？`, [
      draw(right, side(left ? low : high)), draw(shape(p, 1), `もとの札と同じ、${left ? '左の端の 1' : `右の端の ${m}`} がいちばん高い形`), draw(other, side(left ? high : low)), draw(shape(flat(m), 2), `${(m + 1) / 2} がいちばん高く、両端へまっすぐ下がる三角の形`),
    ], `もとの分布がかたよっていても、平均の分布は、釣り鐘の形に近づきます。真ん中は、もとの平均 ${tidy(p.reduce((s, v, i) => s + v * (i + 1), 0))} です。幅は、回数の平方根で割るので、細くなります。`, {
      fig: <Bars data={p.map((v, i) => [`${i + 1} の札`, tidy(v * 100)])} max={60} step={20} minor={10} unit="%" h={100} />,
    });
  },
  // 揺れを決まった大きさにする回数
  (r) => {
    const [root, goal] = [r.int(2, 10), r.pick([0.5, 1, 2, 3, 4, 5])];
    const s = tidy(root * goal);
    return num(`1 回はかるごとに、標準偏差 ${s} g の揺れが出るはかりがあります。何回はかって平均すると、平均の標準偏差が ${goal} g になる？ 揺れは、たがいに関係が無いとします。`, root ** 2, `$n$ 回の平均の標準偏差は、$${s} ÷ √n$ です。$√n$ が $${s} ÷ ${goal} = ${root}$ になればよいので、$${root}^2 = ${root ** 2}$ 回です。`, { unit: '回' });
  },
  // 2 つの法則の言い分け
  (r) => {
    const [talk, law, why] = r.pick(TALKS);
    return pick(`「${talk}」。この説明は、どの法則のこと？`, LAWS, `${why}${law === 2 ? '' : `だから、${LAWS[law]}です。`}`, { keep: law });
  },
  // 平均の入る範囲 / 式が使える集め方
  (r) => {
    if (r.pick([true, false])) {
      const [what, unit, count, m, sds] = r.pick<[string, string, string, number, number[]]>([['卵 1 個の重さ', 'g ', '個', 60, [3, 6]], ['電車が遅れる時間', '分', '本', 5, [3, 4]], ['りんご 1 個の重さ', 'g ', '個', 300, [20, 30, 40]], ['1 人の身長', 'cm ', '人', 165, [6, 9]], ['1 人が払う額', '円', '人', 800, [200, 400]]]);
      const [s, root] = [r.pick(sds), r.pick([5, 10, 20])];
      const se = tidy(s / root);
      const e = tidy(2 * se);
      return num(`${what}は、平均 ${m} ${unit.trim()}、標準偏差 ${s} ${unit}です。無作為に選んだ ${root ** 2} ${count}の平均は、約 95% の確率で、どの範囲に入る？ 標準偏差 2 つ分とします。`, [tidy(m - e), tidy(m + e)], `平均の標準偏差は、$${s} ÷ √{${root ** 2}} = ${se}$ です。平均の分布は正規分布に近いので、約 95% が、真ん中から $2 × ${se} = ${e}$ までの所に入ります。${m} から引いて ${tidy(m - e)}、足して ${tidy(m + e)} です。`, { parts: [['', '以上'], ['', '以下']] });
    }
    return pick('100 個の平均の標準偏差を、「1 個の標準偏差 ÷ 10」と計算します。この計算が合う集め方は？', [r.pick(GOOD), ...r.shuffle(BAD).slice(0, 3)], 'この計算は、たがいに関係なく取った値で使えます。続けてはかった値や、近い所から集めた値は、似た値になりがちです。打ち消し合いが少ないので、平均の揺れは、この計算より大きくなります。');
  },
] satisfies Drill;
