import { Bars } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';
import { num as show, range, tidy } from '../lib/svg';

/** 有意水準 5% の線。自由度 1 から順に */
const LINES = [3.84, 5.99, 7.81, 9.49, 11.07, 12.59];
const Cuts = ({ of }: { of: number[] }) => <Tab head={['自由度', ...of]} rows={[['5% の線', ...of.map((k) => LINES[k - 1])]]} label={`有意水準 5% の線の表。${of.map((k) => `自由度 ${k} は ${LINES[k - 1]}`).join('、')}`} />;
/** 2 乗して足す式。負のずれは、かっこに入れる */
const squares = (ds: number[]) => ds.map((d) => `${d < 0 ? `(${show(d)})` : d}^2`).join(' + ');

/** さいころの、目安からのずれ。合計は 0 */
const DICE = [[-6, -2, -1, 1, 2, 6], [-4, -3, -1, 1, 2, 5], [-5, -2, -1, 1, 3, 4], [-4, -2, -1, 1, 2, 4], [-3, -2, -1, 0, 2, 4], [-5, -3, 0, 1, 3, 4]];
/** [振る回数, 1 目もり, 数字の間隔, 目もりの上限]。ずれは、1 目もりの何倍か */
const ROLLS = [[30, 1, 5, 10], [60, 1, 5, 20], [120, 2, 10, 40], [300, 5, 10, 80]];
/** 目安が 0 回より多く残る組だけにする */
const THROWS = ROLLS.flatMap(([n, unit, step, max]) => DICE.filter((ds) => n / 6 + Math.min(...ds) * unit > 0).map((ds) => ({ n, unit, step, max, ds })));

/** 数えたもの。ずれの組は、合計が 0 */
const KINDS = [
  { tell: (n: number) => `じゃんけんの手を、${n} 回分数えました。`, names: ['グー', 'チョキ', 'パー'], devs: [[-3, 1, 2], [-4, 1, 3], [-5, 2, 3], [-2, -2, 4]] },
  { tell: (n: number) => `4 色の玉のくじを、${n} 回引きました。`, names: ['赤', '青', '白', '黄'], devs: [[-4, -1, 2, 3], [-3, -2, 1, 4], [-3, -1, 1, 3], [-4, -2, 1, 5]] },
  { tell: (n: number) => `平日の忘れ物を、${n} 個分数えました。`, names: ['月', '火', '水', '木', '金'], devs: [[-4, -2, 0, 1, 5], [-3, -2, 0, 1, 4], [-4, -1, 0, 2, 3], [-2, -2, 0, 1, 3]] },
];
/** [目安, 1 目もり, 数字の間隔, 目もりの上限] */
const SIZES = [[10, 1, 5, 20], [20, 2, 10, 40], [50, 5, 10, 80]];

/** [分けたもの, 種類の数, 値の候補]。自由度を 1 つまちがえると、判断が逆になる値も混ぜる */
const JUDGED: [string, number, number[]][] = [
  ['コインの表と裏', 2, [2.6, 3.2, 4.5, 5.2]],
  ['じゃんけんの 3 つの手', 3, [4.6, 5.1, 6.4, 7.2]],
  ['4 色のくじ', 4, [6.3, 7.1, 8.3, 9.1]],
  ['平日の 5 つの曜日', 5, [8.2, 9.1, 9.9, 10.8]],
  ['さいころの 6 つの目', 6, [9.9, 10.6, 11.6, 12.3]],
];
const [BENT, UNSURE, FAIR] = ['かたよっていると判断する', 'かたよっているとは言えない', 'かたよりは無いと証明できた'];

/** 2 つの分け方。rows と cols は、行と列の名前 */
const CROSS = [
  { what: '通学のしかたと、かさの有無', rows: ['バス', '自転車'], cols: ['かさあり', 'かさなし'] },
  { what: '朝食と、遅刻の有無', rows: ['朝食あり', '朝食なし'], cols: ['遅刻あり', '遅刻なし'] },
  { what: '学年と、運動部かどうか', rows: ['1 年生', '2 年生'], cols: ['運動部', 'ほか'] },
  { what: '薬の種類と、治ったかどうか', rows: ['薬 A', '薬 B'], cols: ['治った', '治らない'] },
];
/** 行と列の合計が付いた、2 行 2 列の表 */
const Cross = ({ topic, cells: [a, b, c, d] }: { topic: number; cells: number[] }) => {
  const { what, rows, cols } = CROSS[topic];
  return <Tab head={['', ...cols, '合計']} rows={[[rows[0], a, b, a + b], [rows[1], c, d, c + d], ['合計', a + c, b + d, a + b + c + d]]} label={`${what}の表。${rows[0]}は ${cols[0]} ${a} 人、${cols[1]} ${b} 人。${rows[1]}は ${cols[0]} ${c} 人、${cols[1]} ${d} 人`} />;
};
/** [1 行目の合計, 1 列目の合計, 全体]。どのますの目安も整数で、5 人より多い */
const SUMS = [50, 100, 200].flatMap((n) => range(n * 0.2, n * 0.8, n / 10).flatMap((r) => range(n * 0.2, n * 0.8, n / 10).map((c) => [r, c, n]))).filter(([r, c, n]) => [r * c, r * (n - c), (n - r) * c, (n - r) * (n - c)].every((v) => v % n === 0 && v / n >= 8));

/** 60 回振ったときの値と、割合を変えずに増やす倍率 */
const VALUES = [1.2, 2.4, 3.6, 4.8, 8.2];

export default [
  // 1 つの目の分
  (r) => {
    const { n, unit, step, max, ds } = r.pick(THROWS);
    const m = n / 6;
    const counts = r.shuffle(ds).map((d) => m + d * unit);
    const f = r.pick(range(0, 5).filter((i) => counts[i] !== m));
    const d = counts[f] - m;
    return num(`さいころを ${n} 回振った結果です。公平だとすると、${f + 1} の目の $${fr('(回数 − 目安)^2', '目安')}$ は？`, tidy((d * d) / m), `目安は $${n} ÷ 6 = ${m}$ 回です。${f + 1} の目は ${counts[f]} 回なので、ずれは $${show(d)}$ 回です。$${fr(squares([d]), m)} = ${tidy((d * d) / m)}$`, {
      fig: <Bars data={counts.map((c, i) => [`${i + 1} の目`, c])} hi={f} max={max} step={step} minor={unit} unit="回" />,
    });
  },
  // 全部足した値と、自由度
  (r) => {
    const { tell, names, devs } = r.pick(KINDS);
    const [m, unit, step, max] = r.pick(SIZES);
    const ds = r.shuffle(r.pick(devs)).map((d) => d * unit);
    const [k, n] = [names.length, names.length * m];
    const value = tidy(ds.reduce((s, d) => s + d * d, 0) / m);
    return num(`${tell(n)}どれも同じ割合で出るとすると、カイ二乗の値と自由度は？`, [value, k - 1], `目安は $${n} ÷ ${k} = ${m}$ です。$${fr(squares(ds), m)} = ${value}$ です。合計が決まっていて、自由に動けるのは ${k - 1} つなので、自由度は $${k} − 1 = ${k - 1}$ です。`, {
      parts: [['カイ二乗の値は'], ['自由度は']], fig: <Bars data={ds.map((d, i) => [names[i], m + d])} max={max} step={step} minor={unit} />,
    });
  },
  // 線と比べて判断する
  (r) => {
    const [what, k, values] = r.pick(JUDGED);
    const v = r.pick(values);
    const line = LINES[k - 2];
    const over = v > line;
    return pick(`${what}の回数から出した、カイ二乗の値は ${v} でした。有意水準 5% で、どう判断する？ 線は表から選びます。`, over ? [BENT, UNSURE, FAIR] : [UNSURE, BENT, FAIR], `自由度は $${k} − 1 = ${k - 1}$ で、線は ${line} です。${v} は線より${over ? '大きいので、かたよっていると判断します。かたよりが無くても、約 5% は線を超えます。' : '小さいので、かたよっているとは言えません。かたよりが無いことの証明にもなりません。'}`, { fig: <Cuts of={range(Math.max(1, k - 3), Math.max(4, k))} /> });
  },
  // 2 行 2 列の表の、目安の人数
  (r) => {
    const topic = r.int(0, CROSS.length - 1);
    const { what, rows, cols } = CROSS[topic];
    const [R, K, n] = r.pick(SUMS);
    const shift = r.pick([-6, -5, -4, -3, 3, 4, 5, 6]);
    const a = (R * K) / n + shift;
    const [i, j] = [r.int(0, 1), r.int(0, 1)];
    const [row, col] = [i ? n - R : R, j ? n - K : K];
    return num(`${n} 人を調べた表です。${what}に関係が無いとすると、「${rows[i]}・${cols[j]}」の目安は何人？`, (row * col) / n, `「${cols[j]}」は、全体の $${fr(col, n)}$ です。関係が無いなら、「${rows[i]}」の ${row} 人の中でも、同じ割合になるはずです。$${row} × ${fr(col, n)} = ${(row * col) / n}$ 人`, {
      unit: '人', fig: <Cross topic={topic} cells={[a, R - a, K - a, n - R - K + a]} />,
    });
  },
  // 割合を変えずに、回数を増やす
  (r) => {
    const v = r.pick(VALUES);
    if (r.pick([true, false])) {
      const k = Math.floor(LINES[4] / v) + 1;
      return num(`さいころを 60 回振って、カイ二乗の値は ${v} でした。目の割合を変えずに、回数を 2 倍、3 倍と増やすと、値がはじめて 11.07 を超えるのは何倍のとき？`, k, `回数を $k$ 倍にすると、ずれも目安も $k$ 倍で、値は $k^2 ÷ k = k$ 倍です。$${v} × ${k - 1} = ${tidy(v * (k - 1))}$、$${v} × ${k} = ${tidy(v * k)}$ なので、${k} 倍です。`, { unit: '倍' });
    }
    const k = r.pick([2, 3, 4, 5, 10]);
    return num(`さいころを 60 回振って、カイ二乗の値は ${v} でした。${60 * k} 回振って、どの目の割合も同じだったら、値は？`, tidy(v * k), `回数が ${k} 倍なので、ずれも目安も ${k} 倍です。1 つの目の分は $${k}^2 ÷ ${k} = ${k}$ 倍になり、合計も ${k} 倍です。$${v} × ${k} = ${tidy(v * k)}$`);
  },
] satisfies Drill;
