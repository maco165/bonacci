import { Lines } from '../lib/charts';
import { num, pick, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range } from '../lib/svg';

/** 比例する 2 つの量。pairs は、表の最初の列に書く組 */
const TABLES = [
  { top: ['時間', '分'], low: ['深さ', 'cm'], pairs: [[2, 3], [2, 5], [2, 7], [4, 6], [4, 10], [5, 8], [5, 12]] },
  { top: ['長さ', 'm'], low: ['代金', '円'], pairs: [[2, 150], [2, 180], [3, 240], [3, 360], [4, 500], [5, 600]] },
  { top: ['長さ', 'm'], low: ['重さ', 'g'], pairs: [[2, 15], [2, 25], [3, 45], [4, 30], [5, 60], [5, 70]] },
];
/** 比例しているもの。[組, 片方が 2 倍、3 倍なら、もう片方も 2 倍、3 倍になること] */
const GOOD: ((r: Rand) => [string, string])[] = [
  (r) => [`1 m ${r.int(6, 15) * 10} 円のリボン □ m と、代金 ○ 円`, '長さが 2 倍、3 倍になると、代金も'],
  (r) => [`1 分に ${r.int(2, 9)} L ずつ水を入れる時間 □ 分と、入れた水の量 ○ L`, '時間が 2 倍、3 倍になると、入れた水の量も'],
  () => ['正三角形の 1 辺 □ cm と、まわりの長さ ○ cm', '1 辺が 2 倍、3 倍になると、まわりの長さも'],
  (r) => [`1 時間に ${r.int(6, 12) * 5} km ずつ進む時間 □ 時間と、道のり ○ km`, '時間が 2 倍、3 倍になると、道のりも'],
];
/** いっしょに変わるのに、比例していないもの */
const BAD: ((r: Rand) => string)[] = [
  (r) => `${r.int(8, 20) * 10} ページの本の、読んだ □ ページと、残り ○ ページ`,
  (r) => `${r.int(2, 6)} 才ちがいの姉妹の、妹 □ 才と、姉 ○ 才`,
  () => '正方形の 1 辺 □ cm と、面積 ○ cm²',
  (r) => `面積 ${r.pick([12, 18, 24, 36])} cm² の長方形の、たて □ cm と、横 ○ cm`,
  (r) => `${r.int(2, 5) * 100} g の箱に入れた 50 g の玉 □ 個と、全体の重さ ○ g`,
];
/** □ と ○ の式。[場面, ○ と等しい式 (先頭が正解), わけ] */
const RULES: ((r: Rand) => [string, string[], string])[] = [
  (r) => {
    const [a, b] = [r.int(5, 9) * 10, r.int(10, 20) * 10];
    return [`1 本 ${a} 円のえん筆を □ 本と、${b} 円のノートを 1 さつ買います。代金は ○ 円です。`, [`${a} × □ + ${b}`, `${b} × □ + ${a}`, `(${a} + ${b}) × □`, `${a} + □ + ${b}`], `えん筆の代金は $${a} × □$ 円です。ノートの ${b} 円は、1 回だけ足します。`];
  },
  (r) => {
    const [a, b] = [r.int(2, 6), r.int(6, 12) * 10];
    return [`水が ${b} L 入った水そうから、1 分に ${a} L ずつぬきます。□ 分後に残る水は ○ L です。`, [`${b} − ${a} × □`, `${a} × □ − ${b}`, `(${b} − ${a}) × □`, `${b} + ${a} × □`], `□ 分でぬく水は $${a} × □$ L です。はじめの ${b} L から、それを引きます。`];
  },
  (r) => {
    const a = r.int(3, 12);
    return [`たてが ${a} cm、横が □ cm の長方形があります。まわりの長さは ○ cm です。`, [`(${a} + □) × 2`, `${a} × □`, `${a} + □ × 2`, `${a} × 2 + □`], 'たてと横を足した長さが、まわりに 2 組あります。先に足して、2 倍します。'];
  },
  (r) => {
    const [a, b] = r.some(2, 3, 9);
    return [`色紙を □ 人に ${a} まいずつ配ると、${b} まい余りました。色紙は全部で ○ まいです。`, [`${a} × □ + ${b}`, `${a} × □ − ${b}`, `(${a} + ${b}) × □`, `${b} × □ + ${a}`], `配った色紙は $${a} × □$ まいです。余った ${b} まいを足すと、全部の数です。`];
  },
];
/** 1 分に k cm ずつ深くなるときの、たての目もり [上の端, 字の間隔, 細い線の間隔] */
const AXES: Record<number, [number, number, number]> = { 2: [10, 2, 1], 3: [15, 5, 1], 4: [20, 5, 1], 5: [25, 5, 1], 6: [30, 10, 2], 8: [40, 10, 2] };
/** 数えずに、重さや厚さから求める。[場面, 答えの単位, わけの始め, もとの個数, 量の候補] */
const PILES: [(few: number, part: number, all: number) => string, string, string, number, number[]][] = [
  [(few, part, all) => `同じくぎがたくさんあります。${few} 本の重さは ${part} g、全部の重さは ${all} g です。くぎは何本ある？`, '本', '重さは、本数に比例します。', 10, [25, 28, 32, 35, 45]],
  [(few, part, all) => `同じ紙が積んであります。${few} まいの厚さは ${part} mm、全部の厚さは ${all} mm です。紙は何まいある？`, 'まい', '厚さは、まい数に比例します。', 100, [7, 8, 9, 11, 12]],
  [(few, part, all) => `同じ太さのはり金があります。${few} m の重さは ${part} g、全部の重さは ${all} g です。はり金は何 m ある？`, 'm', '重さは、長さに比例します。', 2, [15, 25, 35, 45, 55]],
];

export default [
  // 表の横を見る。何倍になったか
  (r) => {
    const { top, low, pairs } = r.pick(TABLES);
    const [b, v] = r.pick(pairs);
    const [k, m] = [r.pick([2, 3]), r.int(4, 9)];
    const [xs, ys] = [[b, b * k, b * m], [v, v * k]];
    const unit = top[1] === 'm' ? 'm ' : top[1]; // 半角の字のあとは、空ける
    return num(`${low[0]}は、${top[0]}に比例しています。□ に当てはまる数は？`, v * m, `${top[0]}が ${b} ${unit}から ${b * m} ${unit}へ、${m} 倍になっています。${low[0]}も ${m} 倍です。$${v} × ${m} = ${v * m}$`, {
      fig: <Tab rows={[[`${top[0]} (${top[1]})`, ...xs], [`${low[0]} (${low[1]})`, ...ys, '□']]} label={xs.map((x, i) => `${top[0]} ${x} ${unit}のとき、${low[0]} ${ys[i] ?? '□'} ${low[1]}`).join('。')} />,
    });
  },
  // 比例しているものを選ぶ
  (r) => {
    const [good, because] = r.pick(GOOD)(r);
    return pick('○ が □ に比例しているのは、どれ？', [good, ...r.shuffle(BAD).slice(0, 3).map((f) => f(r))], `${because} 2 倍、3 倍になります。ほかの 3 つは、□ を 2 倍にしても、○ が 2 倍になりません。`);
  },
  // 2 つの量の関係を、□ と ○ の式にする
  (r) => {
    const [ask, forms, why] = r.pick(RULES)(r);
    const sums = forms.map((s) => `$${s} =$ ○`); // ○ は、文の字で大きく書く
    return pick(`${ask}式は、どれ？`, sums, `${why}${sums[0]}`);
  },
  // グラフの続き
  (r) => {
    const k = r.pick(Object.keys(AXES).map(Number));
    const t = r.int(7, 15);
    const [max, step, minor] = AXES[k];
    const fig = <Lines x={range(0, 5).map((v) => `${v} 分`)} series={[{ values: range(0, 5).map((v) => v * k) }]} max={max} step={step} minor={minor} unit="cm" />;
    const start = `空の水そうに水を入れたときの、時間と深さのグラフです。`;
    const why = `1 分後の深さは ${k} cm で、深さは時間に比例します。`;
    return r.int(0, 1)
      ? num(`${start}このまま続けると、${t} 分後の深さは何 cm になる？`, k * t, `${why}${t} 分後は、1 分後の ${t} 倍です。$${k} × ${t} = ${k * t}$`, { unit: 'cm', fig })
      : num(`${start}このまま続けると、深さが ${k * t} cm になるのは何分後？`, t, `${why}深さが $${k * t} ÷ ${k} = ${t}$ 倍なので、時間も ${t} 倍で、${t} 分後です。`, { unit: '分後', fig });
  },
  // 比例を使って、数えずに求める
  (r) => {
    const [ask, unit, first, few, parts] = r.pick(PILES);
    const [part, m] = [r.pick(parts), r.int(4, 15)];
    return num(ask(few, part, part * m), few * m, `${first}全部は、はじめの $${part * m} ÷ ${part} = ${m}$ 倍です。$${few} × ${m} = ${few * m}$`, { unit });
  },
] satisfies Drill;
