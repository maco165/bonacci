import { DotPlot, Hist } from '../lib/charts';
import { n, num, rods, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

const list = (xs: number[]) => xs.map((x) => n(x)).join('、');
const up = (xs: number[]) => [...xs].sort((p, q) => p - q);
const sum = (xs: number[]) => xs.reduce((p, q) => p + q, 0);
/** 数と単位。cm のような英字の単位は、後ろの字との間を空ける */
const of = (v: number, u: string) => `${n(v)} ${u}${/[a-z]/i.test(u) ? ' ' : ''}`;
const what = (u: string) => `何${/[a-z]/i.test(u) ? ' ' : ''}${u}`;

/** 柱状グラフの記録。[名前, 単位, 始まり, 区切りの幅] */
const RECORDS: [string, string, number, number][] = [
  ['ソフトボール投げの記録', 'm', 10, 5],
  ['通学にかかる時間', '分', 0, 5],
  ['1 日に本を読んだ時間', '分', 0, 10],
  ['立ちはばとびの記録', 'cm', 120, 10],
];
/** 柱 5 本の人数。合計は 20 か 25 で、割合が整数の % になる */
const COUNTS = [[2, 5, 7, 4, 2], [1, 4, 6, 6, 3], [3, 6, 5, 4, 2], [2, 3, 8, 5, 2], [4, 5, 6, 3, 2], [3, 6, 8, 5, 3], [2, 7, 9, 4, 3], [4, 5, 7, 6, 3], [2, 4, 8, 7, 4]];

export default [
  // 平均値と中央値。1 人だけ飛び抜けた記録がある
  (r) => {
    const [name, u] = r.pick([['ソフトボール投げの記録', 'm'], ['通学にかかる時間', '分'], ['先月に読んだ本の数', 'さつ'], ['拾った空きかんの数', '個']]);
    const four = r.some(4, 5, 15);
    const far = r.pick(range(31, 45).filter((v) => (sum(four) + v) % 5 === 0)); // 31 からなら、平均値はいつも中央値より大きい
    const xs = r.shuffle([...four, far]);
    const [mean, middle] = [sum(xs) / 5, up(xs)[2]];
    return num(`${name}を 5 人に聞くと、${list(xs)} ${u}${u === 'm' ? ' ' : ''}でした。平均値と中央値は？`,[mean, middle],`平均値は $${sum(xs)} ÷ 5 = ${mean}$ です。小さい順に並べると ${list(up(xs))} で、真ん中の ${middle} が中央値です。${far} だけが飛び抜けて大きいので、平均値は中央値より大きくなります。`, {
      parts: [['平均値', u], ['中央値', u]],
    });
  },
  // 最頻値を、ドットプロットから読む
  (r) => {
    const [name, u, from, to, step] = r.pick<[string, string, number, number, number]>([['先週売れたくつのサイズ', 'cm', 21, 25, 0.5], ['小テストの点', '点', 2, 10, 1], ['先月に読んだ本の数', 'さつ', 0, 8, 1], ['けん玉が続いた回数', '回', 1, 9, 1]]);
    const at = range(from, to, step);
    const top = r.int(2, 6);
    const most = r.int(4, 6);
    const values = at.flatMap((v, i) => Array<number>(i === top ? most : r.int(0, Math.abs(i - top) > 2 ? 2 : most - 1)).fill(v));
    return num(`${name}のドットプロットです。最頻値は${what(u)}？`, at[top], `最頻値は、いちばん多く出た値です。丸が ${most} 個で、いちばん高く積まれた ${of(at[top], u)}です。`, {
      unit: u, fig: <DotPlot values={values} from={from} to={to} step={step} label={1} unit={u} />,
    });
  },
  // 人数が偶数のときの中央値
  (r) => {
    const [name, u] = r.pick([['小テストの点', '点'], ['輪投げで入った数', '個'], ['けん玉が続いた回数', '回']]);
    const half = r.int(4, 6);
    const low = r.int(4, 5);
    const high = low + r.int(1, 2);
    const values = [low, high, ...Array.from({ length: half - 1 }, () => low - r.int(0, 3)), ...Array.from({ length: half - 1 }, () => high + r.int(0, 3))];
    return num(`${name}を、${half * 2} 人分まとめたドットプロットです。中央値は何${u}？`,tidy((low + high) / 2), `${half * 2} 人なので、真ん中は小さい方から ${half} 番目と ${half + 1} 番目です。${low} ${u}と ${high} ${u}の平均を取ります。$(${low} + ${high}) ÷ 2 = ${n((low + high) / 2)}$`, {
      unit: u, fig: <DotPlot values={values} from={1} to={10} step={1} unit={u} />,
    });
  },
  // 柱状グラフから、ある値以上 (未満) の割合を読む
  (r) => {
    const [name, u, from, width] = r.pick(RECORDS);
    const counts = r.pick([true, false]) ? r.pick(COUNTS) : [...r.pick(COUNTS)].reverse();
    const [cut, above] = [r.int(2, 3), r.pick([true, false])];
    const part = above ? counts.slice(cut) : counts.slice(0, cut);
    const [some, all] = [sum(part), sum(counts)];
    const side = `${of(from + cut * width, u)}${above ? '以上' : '未満'}`;
    return num(`${name}を、${of(width, u)}ごとに区切った柱状グラフです。${side}の人は、全体の何 %？`, (some * 100) / all, `${side}は、${above ? '右' : '左'}の ${part.length} 本の柱で、$${part.join(' + ')} = ${some}$ 人です。全部の柱を足すと ${all} 人なので、$${some} ÷ ${all} = ${n(some / all)}$ で、${(some * 100) / all}% です。`, {
      unit: '%', fig: <Hist from={from} width={width} counts={counts} xunit={u} max={10} step={2} minor={1} unit="人" h={150} />,
    });
  },
  // 記録を区切りごとに数えて、グラフにする
  (r) => {
    const [name, u] = r.pick([['ソフトボール投げの記録', 'm'], ['通学にかかる時間', '分'], ['漢字テストの点', '点']]);
    const from = r.pick([5, 10]);
    const counts = r.shuffle(r.pick([[1, 2, 3, 4], [2, 2, 3, 3], [1, 2, 2, 5], [1, 3, 3, 3], [2, 2, 2, 4]]));
    const edge = r.int(1, 3); // 区切りちょうどの記録を、かならず 1 つ入れる
    const start = (i: number) => from + i * 5;
    const xs = r.shuffle(counts.flatMap((c, i) => Array.from({ length: c }, (_, k) => start(i) + (i === edge && k === 0 ? 0 : r.int(1, 4)))));
    const b = start(edge);
    return rods(`10 人の${name}です。${list(xs)} ${u}。${of(5, u)}ごとに区切って、人数を棒の高さで表してください。「${b}〜」は、${of(b, u)}以上 ${of(b + 5, u)}未満です。`, { names: counts.map((_, i) => `${start(i)}〜`), ans: counts, max: 6, step: 1, unit: '人' }, `${of(5, u)}ごとに分けた 1 つ 1 つの区切りを、階級といいます。${of(b, u)}ちょうどの人は、「${b}〜」の階級に入ります。以上はその数をふくみ、未満はふくまないからです。左から ${counts.join('、')} 人で、合計は 10 人です。`);
  },
] satisfies Drill;
