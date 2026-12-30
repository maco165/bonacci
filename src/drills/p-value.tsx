import { Bars } from '../lib/charts';
import { frac, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 公平なコインを投げたときの、表の回数ごとの場合の数 */
const WAYS: Record<number, number[]> = { 5: [1, 5, 10, 10, 5, 1], 6: [1, 6, 15, 20, 15, 6, 1], 7: [1, 7, 21, 35, 35, 21, 7, 1] };
/** [投げる回数, 端から何番目か]。両側の端が重ならない組だけ */
const TAILS: [number, number][] = [[5, 0], [5, 1], [6, 0], [6, 1], [6, 2], [7, 0], [7, 1], [7, 2]];
/** [調べること, 仮説, その逆] */
const STUDIES: [string, string, string][] = [
  ['肥料でトマトの重さが変わるか', '肥料に効き目が無い', '肥料に効き目がある'],
  ['昼寝で計算の速さが変わるか', '昼寝に効き目が無い', '昼寝に効き目がある'],
  ['音楽で覚えられる単語の数が変わるか', '音楽に効き目が無い', '音楽に効き目がある'],
  ['2 台の機械で部品の重さがちがうか', '2 台の機械に差が無い', '2 台の機械に差がある'],
  ['コインの表と裏の出やすさがちがうか', 'コインが公平である', 'コインがかたよっている'],
];
/** [調べる物, 本当は無い, 本当は有る, 「有る」という判断, 「有るとは言えない」という判断] */
const TESTS: [string, string, string, string, string][] = [
  ['薬の効き目', '効き目はありません', '効き目があります', '効き目がある', '効き目があるとは言えない'],
  ['コインのかたより', '公平なコインです', 'かたよったコインです', 'かたよっている', 'かたよっているとは言えない'],
  ['機械のずれ', '機械はずれていません', '機械はずれています', 'ずれている', 'ずれているとは言えない'],
  ['2 つの畑の収穫の差', '差はありません', '差があります', '差がある', '差があるとは言えない'],
  ['新しい教え方の効き目', '前の教え方と同じです', '前の教え方よりよく覚えられます', '効き目がある', '効き目があるとは言えない'],
];
const ERRORS = ['無いのに「有る」と言うまちがい', '有るのに見のがすまちがい', 'まちがいではない'];

export default [
  // 場合の数の棒グラフから、両側の p 値
  (r) => {
    const [flips, far] = r.pick(TAILS);
    const ways = WAYS[flips];
    const [k, total] = [r.pick([far, flips - far]), 2 ** flips];
    const all = [...range(0, far), ...range(flips - far, flips)];
    const hit = all.reduce((s, v) => s + ways[v], 0);
    return frac(`図は、公平なコインを ${flips} 回投げたときの、表の回数ごとの場合の数です。表が ${k} 回出たときの、両側の $p$ 値は？`, reduce(hit, total), `出方は全部で $2^${flips} = ${total}$ 通りです。${k} 回と同じか、それよりかたよった結果は、${far ? `${far} 回以下と ${flips - far} 回以上` : `0 回と ${flips} 回`}です。$${all.map((v) => ways[v]).join(' + ')} = ${hit}$ 通りなので、$p = {${hit}|${total}} = ${rat(hit, total)}$ です。`, {
      fig: <Bars data={ways.map((v, i) => [`${i} 回`, v])} {...(flips === 5 ? { max: 10, step: 2 } : { max: flips === 6 ? 20 : 35, step: 5 })} minor={1} unit="通り" />,
    });
  },
  // 正しい意味を選ぶ
  (r) => {
    const [what, none, some] = r.pick(STUDIES);
    const p = r.int(1, 4);
    const wrong = [`${none}確率が ${p}%`, `${some}確率が ${100 - p}%`, `いまの結果が、偶然だけで出た確率が ${p}%`, `もう一度調べても、${100 - p}% の確率で同じ結果になる`];
    return pick(`${what}を調べて、両側の $p$ 値は 0.0${p} でした。この意味は？`, [`${none}としたとき、いまの結果か、それよりかたよった結果が出る確率が ${p}%`, ...r.shuffle(wrong).slice(0, 3)], `$p$ 値は、「${none}」と仮定したうえでの確率です。その仮定が正しい確率や、偶然だけで出た確率は、$p$ 値だけからは分かりません。`);
  },
  // どのまちがいか
  (r) => {
    const [what, none, some, yes, no] = r.pick(TESTS);
    const [real, say] = [r.pick([true, false]), r.pick([true, false])];
    const kind = real === say ? 2 : say ? 0 : 1;
    return pick(`${what}を、検定で調べました。本当は、${real ? some : none}。検定では「${say ? yes : no}」と判断しました。これは？`, ERRORS, [
      '第 1 種の誤りと呼びます。線を 5% にすると、本当は無いときにこのまちがいをする確率は、5% までに抑えられます。',
      '第 2 種の誤りと呼びます。データの数が少ないときや、差が小さいときに、起こりやすくなります。',
      '本当のことと、判断が合っています。実際の検定では、本当のことが分からないので、合っているかどうかも分かりません。',
    ][kind], { keep: kind });
  },
  // かたよったコインを、どれだけ見のがすか
  (r) => {
    const heads = r.pick([7, 8, 9]);
    let got: number[];
    do got = range(1, 50).map(() => range(1, 10).filter(() => r.int(1, 10) <= heads).length); while (Math.min(...got) < 3 || range(3, 10).some((v) => got.filter((g) => g === v).length > 25));
    const data = range(Math.min(...got), 10).map((v): [number, number] => [v, got.filter((g) => g === v).length]);
    const missed = data.filter(([v, c]) => v < 9 && c);
    const sum = missed.reduce((s, [, c]) => s + c, 0);
    return num(`表が ${heads * 10}% で出るコインを、50 人が 10 回ずつ投げました。図は、表の回数ごとの人数です。9 回以上か 1 回以下なら「かたよっている」と判断します。見のがした人は何 %？`, sum * 2, `見のがしたのは、表が 8 回以下だった人です。${missed.length > 1 ? `$${missed.map(([, c]) => c).join(' + ')} = ${sum}$ 人` : `${sum} 人`}で、$${sum} ÷ 50 = ${tidy(sum / 50)}$、つまり ${sum * 2}% です。本当はかたよっているので、どれも第 2 種の誤りです。`, {
      unit: '%', fig: <Bars data={data.map(([v, c]) => [`${v} 回`, c])} max={25} step={5} minor={1} unit="人" />,
    });
  },
  // 片側と両側 / 線やデータの数を変えると
  (r) => {
    const kind = r.int(0, 2);
    if (kind === 0) {
      const one = r.int(1, 12) / 200;
      const both = tidy(one * 2);
      return r.pick([true, false])
        ? num(`公平なコインかどうかを調べて、片側の $p$ 値は ${one} でした。同じ結果を両側で調べると、$p$ 値は？`, both, `公平なコインの分布は、左右対称です。反対側の端にも、同じだけの確率があります。$${one} × 2 = ${both}$ です。`)
        : num(`コインを何回も投げると表のほうが多く、両側の $p$ 値は ${both} でした。表が多い側だけを調べる、片側の $p$ 値は？`, one, `公平なコインの分布は、左右対称です。両側の半分が、表の多い側の確率です。$${both} ÷ 2 = ${one}$ です。`);
    }
    if (kind === 1) {
      const [from, to] = r.pick([[5, 1], [1, 5], [10, 5], [5, 10], [10, 1], [1, 10]]);
      const less = '無いのに「有る」と言うのは減り、見のがしは増える';
      const more = '無いのに「有る」と言うのは増え、見のがしは減る';
      return pick(`データの数は変えずに、有意水準の線を ${from}% から ${to}% に変えます。2 種類のまちがいの確率は？`, [to < from ? less : more, to < from ? more : less, '両方とも減る', '両方とも増える'], to < from ? '線をきびしくすると、「有る」と言いにくくなります。まちがって言うことは減りますが、本当に有るものも見のがしやすくなります。' : '線をゆるめると、「有る」と言いやすくなります。見のがしは減りますが、無いのに「有る」と言うことが増えます。');
    }
    const times = r.int(2, 9);
    return pick(`線は 5% のまま、データの数を ${times} 倍にします。2 種類のまちがいの確率は？`, ['見のがしは減り、無いのに「有る」と言うのは 5% までのまま', '見のがしは変わらず、無いのに「有る」と言うのは減る', `両方とも、${times} 分の 1 になる`, '見のがしも、無いのに「有る」と言うのも増える'], '無いのに「有る」と言う確率の上限は、線の 5% で決まるので、データの数では変わりません。数を増やすと、差が偶然のばらつきに埋もれにくくなり、見のがしが減ります。');
  },
] satisfies Drill;
