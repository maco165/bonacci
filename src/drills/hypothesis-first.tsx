import { Bars } from '../lib/charts';
import { frac, num, pick, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';
import { range } from '../lib/svg';

const comb = (n: number, k: number): number => (k ? (comb(n, k - 1) * (n - k + 1)) / k : 1);
const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
/** 公平なコインを n 回投げて、表が k 回以上出る割合 (%) */
const tail = (n: number, k: number) => (100 * sum(range(k, n).map((i) => comb(n, i)))) / 2 ** n;
/** 公平なコインを 10 回投げる実験を 500 回した、表の回数ごとの度数。5 の倍数で、実際の割合に近い形にする */
const trials = (r: Rand) => {
  for (;;) {
    const end = () => r.pick([[5, 15], [5, 20], [10, 20], [5, 25], [10, 25]]);
    const [[a, b], [d, c]] = [end(), end()];
    const side = () => [r.pick([55, 60, 65]), r.pick([100, 105])];
    const [[p, q], [t, s]] = [side(), side()];
    const mid = 500 - a - b - c - d - p - q - s - t;
    if (mid >= 110 && mid <= 135) return [0, a, b, p, q, mid, s, t, c, d, 0];
  }
};
const graph = (counts: number[]) => <Bars data={counts.map((v, i) => [String(i), v])} max={140} step={20} minor={5} unit="回" />;
const verdict = (p: number) => (p <= 5 ? '5% 以下なので、全部当たったら、あてずっぽうとは考えにくくなります。' : '5% より大きいので、全部当たっても、あてずっぽうではないとは言えません。');
const about = (p: number) => `${Number.isInteger(p) ? '' : '約 '}${+p.toFixed(1)}%`;

export default [
  // 実験の結果のグラフから、割合を読む
  (r) => {
    const c = trials(r);
    const [name, ks] = r.pick([['8 回以上', [8, 9, 10]], ['9 回以上', [9, 10]], ['2 回以下', [0, 1, 2]], ['7 回以上', [7, 8, 9, 10]]] as [string, number[]][]);
    const all = sum(ks.map((k) => c[k]));
    return num(`公平なコインを 10 回投げて、表の回数を数える実験を、500 回しました。グラフの横は表の回数です。表が ${name}だった実験は、全体の何 %？`, all / 5, `グラフから、${ks.map((k) => `${k} 回は ${c[k]}`).join('、')} と読めます。合わせて ${all} なので、$${all} ÷ 500 = ${all / 500}$、つまり ${all / 5}% です。`, { unit: '%', fig: graph(c) });
  },
  // グラフをもとに、判断する
  (r) => {
    const k = r.pick([7, 8, 8, 9]);
    let c = trials(r);
    // ちょうど 5% になる組は使わない
    while (sum(c.slice(k)) === 25) c = trials(r);
    const all = sum(c.slice(k));
    const rare = all < 25;
    const opts = ['公平ではないと判断する', '公平ではないとは言えない', '公平だと証明できた'];
    return pick(`あるコインを 10 回投げたら、表が ${k} 回出ました。グラフは、公平なコインで同じことを 500 回した結果です。「${k} 回以上」の割合が 5% 以下なら、公平ではないと判断します。このコインは？`, rare ? opts : [opts[1], opts[0], opts[2]], `公平なコインで ${k} 回以上出たのは ${all} 回で、$${all} ÷ 500 = ${all / 500}$、${all / 5}% です。${rare ? '5% 以下なので、「公平だ」という仮定を疑い、公平ではないと判断します。' : '5% より大きく、公平なコインでも起こりえます。公平ではないとは言えませんが、公平だと証明できたわけでもありません。'}`, { fig: graph(c) });
  },
  // 最初に立てる仮説
  (r) => {
    const [aim, right, ...wrong] = r.pick([
      ['このコインは、表が出やすいのか', '表と裏の出やすさは同じ', '表のほうが出やすい', '裏のほうが出やすい'],
      ['新しい肥料で、実の数は増えるのか', '肥料を変えても、実の数は変わらない', '新しい肥料で、実の数が増える', '新しい肥料で、実の数が減る'],
      ['この人は、2 種類のお茶を味で区別できるのか', '区別できず、あてずっぽうで答えている', 'いつも正しく区別できる', '半分より多く、正しく区別できる'],
      ['このさいころは、1 の目が出やすいのか', `1 の目が出る確率は $${fr(1, 6)}$`, `1 の目が出る確率は $${fr(1, 6)}$ より大きい`, `1 の目が出る確率は $${fr(1, 6)}$ より小さい`],
      ['新しい表紙のほうが、好まれるのか', 'どちらの表紙も、選ばれやすさは同じ', '新しい表紙のほうが、選ばれやすい', 'もとの表紙のほうが、選ばれやすい'],
    ]);
    return pick(`「${aim}」を、仮説検定の考え方で調べます。はじめに正しいと仮定するのは？`, [right, ...wrong], '「差は無い」「偶然だ」と仮定すると、その結果が起こる割合を計算できます。めったに起きない結果だったときに、この仮定を疑います。');
  },
  // 何回以上なら、仮定を疑うか
  (r) => {
    const n = r.pick([10, 12, 15, 16, 20, 24, 25, 30]);
    const level = r.pick([5, 1]);
    const ks = range(Math.ceil(n / 2), n).filter((k) => tail(n, k) < 20 && tail(n, k) >= 0.05).slice(0, 5);
    const line = ks.find((k) => tail(n, k) <= level) ?? n;
    const show = (k: number) => `${tail(n, k).toFixed(1)}%`;
    return num(`公平なコインを ${n} 回投げるとき、表の回数と、そうなる確率です。確率が ${level}% 以下なら、公平ではないと判断します。そう判断するのは、表が何回以上のとき？`, line, `${line - 1} 回以上の確率は ${show(line - 1)} で、${level}% より大きくなります。${line} 回以上なら ${show(line)} で、初めて ${level}% 以下になります。`, { unit: '回以上', fig: <Tab head={['表の回数', '確率']} rows={ks.map((k) => [`${k} 回以上`, show(k)])} label={`公平なコインを ${n} 回投げたときの、表の回数と確率の表`} /> });
  },
  // あてずっぽうで、全部当たる確率
  (r) => {
    if (r.pick([true, false])) {
      const k = r.int(2, 5);
      const all = comb(2 * k, k);
      return frac(`ミルクを先に入れた紅茶と、後に入れた紅茶が、${k} 杯ずつあります。あてずっぽうで ${k} 杯を選んで、先に入れた ${k} 杯が全部当たる確率は？`, [1, all], `${2 * k} 杯から ${k} 杯を選ぶ選び方は $_${k > 4 ? `{${2 * k}}` : 2 * k}C_${k} = ${all}$ 通りで、全部当たるのは 1 通りです。確率は $${fr(1, all)}$ で、${about(100 / all)} です。${verdict(100 / all)}`);
    }
    const [c, k] = r.pick([[2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2]]);
    return frac(`答えを ${c} つから 1 つ選ぶ問題が、${k} 問あります。あてずっぽうで答えて、全部当たる確率は？`, [1, c ** k], `1 問が当たる確率は $${fr(1, c)}$ です。$(${fr(1, c)})^${k} = ${fr(1, c ** k)}$ で、${about(100 / c ** k)} です。${verdict(100 / c ** k)}`);
  },
] satisfies Drill;
