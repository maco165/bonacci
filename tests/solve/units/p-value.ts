import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { binomial } from './lib/chance';

/** 棒グラフの読み上げ「0 回 1、1 回 7」から、[表の回数, 数] */
const bars = (label: string) => label.split('。').at(-1)!.split('、').map((s) => /^(\d+) 回 (\d+)$/.exec(s)!.slice(1).map(Number));
/** n 回投げた表裏の並びを全部書き出し、表の回数を数える */
const throws = (n: number) => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => (k >> i) & 1).reduce((s, v) => s + v, 0));
/** 公平なコインを n 回投げる両側の検定で、表が p の割合で出るコインを「かたよっている」と判断する確率。line は有意水準 */
const caught = (n: number, p: number, line: number) => {
  const fair = binomial(n, 0.5);
  const value = (k: number) => fair.reduce((s, q, j) => s + (Math.abs(j - n / 2) >= Math.abs(k - n / 2) ? q : 0), 0);
  return binomial(n, p).reduce((s, q, k) => s + (value(k) <= line ? q : 0), 0);
};
/** 調べたことから、「差や効き目が無い」という仮定の言い方 */
const NONE: Record<string, string> = {
  '2 台の機械で部品の重さがちがうか': '2 台の機械に差が無い',
  '昼寝で計算の速さが変わるか': '昼寝に効き目が無い',
  '肥料でトマトの重さが変わるか': '肥料に効き目が無い',
  'コインの表と裏の出やすさがちがうか': 'コインが公平である',
  '音楽で覚えられる単語の数が変わるか': '音楽に効き目が無い',
};

export default [
  // 並びを全部数えて、真ん中からの離れ方が、出た結果と同じかそれより大きいものを集める
  ({ ask, fig }) => {
    const [, n, heads] = /^図は、公平なコインを (\d+) 回投げたときの、表の回数ごとの場合の数です。表が (\d+) 回出たときの、両側の p 値は？$/.exec(ask)!.map(Number);
    const all = throws(n);
    must(bars(fig.label).length === n + 1 && bars(fig.label).every(([k, c], i) => k === i && c === all.filter((h) => h === k).length), fig.label);
    const far = all.filter((h) => Math.abs(h - n / 2) >= Math.abs(heads - n / 2)).length;
    // 左右対称なので、片側の 2 倍でも同じになる。1 になる組は、分数で答えられない
    must(far === 2 * all.filter((h) => (heads > n / 2 ? h >= heads : h <= heads)).length && far < all.length, ask);
    return far / all.length;
  },
  // 仮定は「差が無い」。その仮定のもとで、いまの結果か、もっと離れた結果が出る割合が p 値
  ({ ask, opts }) => {
    const [, what, p] = /^(.+)を調べて、両側の p 値は ([\d.]+) でした。この意味は？$/.exec(ask)!;
    const right = `${NONE[what]}としたとき、いまの結果か、それよりかたよった結果が出る確率が ${Math.round(Number(p) * 100)}%`;
    must(opts.filter((o) => /としたとき/.test(o)).length === 1, `仮定を書いた選択肢が 1 つか: ${opts.join(' / ')}`);
    return only(opts.map((o) => o === right));
  },
  // 本当のことと、判断を、別々に読む
  ({ ask }) => {
    const [, truth, said] = /検定で調べました。本当は、(.+?)。検定では「(.+?)」と判断しました。これは？$/.exec(ask)!;
    const real = ['差があります', '効き目があります', 'かたよったコインです', '機械はずれています', '前の教え方よりよく覚えられます'].includes(truth);
    must(real !== ['差はありません', '効き目はありません', '公平なコインです', '機械はずれていません', '前の教え方と同じです'].includes(truth), `まだ考えていない文: ${truth}`);
    const yes = !said.endsWith('とは言えない');
    return real === yes ? 'まちがいではない' : yes ? '無いのに「有る」と言うまちがい' : '有るのに見のがすまちがい';
  },
  // 「かたよっている」と判断しなかった人を数える
  ({ ask, fig }) => {
    const [, , people, times, high, low] = /^表が (\d+)% で出るコインを、(\d+) 人が (\d+) 回ずつ投げました。図は、表の回数ごとの人数です。(\d+) 回以上か (\d+) 回以下なら「かたよっている」と判断します。見のがした人は何 %？$/.exec(ask)!.map(Number);
    const rows = bars(fig.label);
    must(rows.reduce((s, r) => s + r[1], 0) === people && rows.every(([k]) => k <= times) && high + low === times, fig.label);
    return (rows.filter(([k]) => k < high && k > low).reduce((s, r) => s + r[1], 0) / people) * 100;
  },
  ({ ask, opts }) => {
    // 数を増やす前と後、線を動かす前と後で、2 種類のまちがいの確率を、分布から出して比べる
    const more = /^線は 5% のまま、データの数を (\d) 倍にします。2 種類のまちがいの確率は？$/.exec(ask);
    const move = /^データの数は変えずに、有意水準の線を (\d+)% から (\d+)% に変えます。2 種類のまちがいの確率は？$/.exec(ask);
    if (more || move) {
      const [n0, n1] = [30, more ? 30 * Number(more[1]) : 30];
      const [a, b] = move ? move.slice(1).map((v) => Number(v) / 100) : [0.05, 0.05];
      const wrong = [caught(n0, 0.5, a), caught(n1, 0.5, b)];
      const missed = [1 - caught(n0, 0.7, a), 1 - caught(n1, 0.7, b)];
      must(wrong[0] <= a && wrong[1] <= b, '無いのに「有る」と言う確率は、線まで');
      const [w, m] = [Math.sign(wrong[1] - wrong[0]), Math.sign(missed[1] - missed[0])];
      const TRUE: Record<string, boolean> = move
        ? { '無いのに「有る」と言うのは増え、見のがしは減る': w > 0 && m < 0, '無いのに「有る」と言うのは減り、見のがしは増える': w < 0 && m > 0, '両方とも減る': w < 0 && m < 0, '両方とも増える': w > 0 && m > 0 }
        : { '見のがしは減り、無いのに「有る」と言うのは 5% までのまま': m < 0, '見のがしも、無いのに「有る」と言うのも増える': m > 0, '見のがしは変わらず、無いのに「有る」と言うのは減る': m === 0, [`両方とも、${more![1]} 分の 1 になる`]: near(missed[1] * Number(more![1]), missed[0]) };
      return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
    }
    // 公平なコインの分布は左右対称なので、片側は両側の半分
    const half = /^コインを何回も投げると表のほうが多く、両側の p 値は ([\d.]+) でした。表が多い側だけを調べる、片側の p 値は？$/.exec(ask);
    return half ? Number(half[1]) / 2 : 2 * Number(/^公平なコインかどうかを調べて、片側の p 値は ([\d.]+) でした。同じ結果を両側で調べると、p 値は？$/.exec(ask)![1]);
  },
] satisfies Solve[];
