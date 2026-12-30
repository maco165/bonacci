import { NumLine } from '../lib/charts';
import { n, num, pick, term, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';

/** 式の途中の数。負の数は、かっこに入れる */
const inner = (v: number) => (v < 0 ? `(${n(v)})` : n(v));

const GOALS = [
  { ask: '1 日に読むページ数の目標', unit: 'ページ', base: [20, 30, 40] },
  { ask: '1 日に売るパンの目標', unit: '個', base: [50, 60, 80] },
  { ask: '1 日に歩く時間の目標', unit: '分', base: [30, 40, 60] },
];

export default [
  // 数直線を読んで、大小を比べる
  (r) => {
    const low = -r.int(4, 9);
    const high = r.int(low + 2, 4, [0]);
    const [a, b] = r.shuffle([low, high]);
    const big = r.pick([true, false]);
    return num(`数直線の点 A と点 B のうち、${big ? '大きい' : '小さい'}ほうの数は？`, big ? high : low, `数直線では、右にある数ほど大きくなります。A は ${n(a)}、B は ${n(b)} なので、${big ? '大きい' : '小さい'}ほうは ${n(big ? high : low)} です。`, { neg: true, fig: <NumLine from={-10} to={10} step={1} label={5} points={[[a, 'A'], [b, 'B']]} /> });
  },
  // 絶対値は、0 からの距離
  (r) => {
    const less = r.pick([true, false]);
    const m = r.int(3, 7);
    const k = less ? m - 1 : m;
    return num(`絶対値が ${m} ${less ? 'より小さい' : '以下の'}整数は、全部で何個ある？`, 2 * k + 1, `絶対値は、数直線での 0 からの距離です。−${k} から ${k} まで、負の数が ${k} 個、0 が 1 個、正の数が ${k} 個で、$${k} + 1 + ${k} = ${2 * k + 1}$`, { unit: '個', fig: <NumLine from={-8} to={8} step={1} label={4} /> });
  },
  // 負の数を引く計算。3 回に 1 回は、どの数の中で、どの計算がいつもできるか
  (r) => {
    const sets = r.int(0, 5);
    if (sets === 0) return pick('$a$ と $b$ が、どんな自然数 (正の整数) でもよいとします。答えがいつも自然数になる計算は？', [r.pick(['$a + b$', '$a × b$']), '$a − b$', '$a ÷ b$'], '$3 − 5 = −2$ や $3 ÷ 5$ の答えは、自然数ではありません。たし算とかけ算の答えは、いつも自然数です。数を整数まで広げると、ひき算もいつもできます。');
    if (sets === 1) return pick('$a$ と $b$ が、0 でないどんな整数でもよいとします。答えが整数にならないことがある計算は？', ['$a ÷ b$', '$a + b$', '$a − b$', '$a × b$'], '$3 ÷ 5$ の答えは、整数ではありません。たし算・ひき算・かけ算の答えは、いつも整数です。数を分数まで広げると、0 で割るときのほかは、どの計算もできます。');
    const [a, b, c] = [-r.int(2, 9), -r.int(2, 9), r.signed(9)];
    return num(`$${inner(a)} − ${inner(b)} + ${inner(c)}$ を計算すると？`, a - b + c, `負の数を引くのは、正の数を足すのと同じです。かっこを外すと、$${n(a)}${term(-b)}${term(c)} = ${n(a - b + c)}$`, { neg: true });
  },
  // 累乗と、四則の混ざった計算
  (r) => {
    const [a, c] = [r.int(2, 5), r.int(2, 6)];
    const [inside, minus, times] = [r.pick([true, true, false]), r.pick([true, false]), r.pick([true, true, false])];
    const b = r.pick([1, -1]) * (times ? r.int(2, 6) : c * r.int(2, 4));
    const square = inside ? a * a : -a * a;
    const right = times ? b * -c : b / -c;
    const [first, second] = [inside ? `(−${a})^2` : `−${a}^2`, `${inner(b)} ${times ? '×' : '÷'} (−${c})`];
    const ans = minus ? square - right : square + right;
    return num(`$${first} ${minus ? '−' : '+'} ${second}$ を計算すると？`, ans, `累乗 (同じ数をくり返し掛けること)、${times ? 'かけ算' : 'わり算'}、${minus ? 'ひき算' : 'たし算'}の順です。$${first} = ${n(square)}$${inside ? '' : ` ($${a}^2$ に − を付けた数)`}、$${second} = ${n(right)}$ なので、$${n(square)} ${minus ? '−' : '+'} ${inner(right)} = ${n(ans)}$`, { neg: true });
  },
  // 目標との差を、正の数と負の数で表して使う
  (r) => {
    const { ask, unit, base: bases } = r.pick(GOALS);
    const [base, mean] = [r.pick(bases), r.signed(4)];
    const gaps = r.shuffle(r.pick([[-6, 1, 2, 3], [-5, -1, 2, 4], [-4, 0, 1, 3], [-3, -2, 1, 4], [-2, -1, 0, 3]])).map((v) => v + mean);
    return num(`${ask}は、${base} ${unit}です。表は、目標との差です。4 日間の平均は、1 日に何${unit}？`, base + mean, `差の平均は、$(${n(gaps[0])}${gaps.slice(1).map((v) => (v ? term(v) : ' + 0')).join('')}) ÷ 4 = ${n(mean)}$。目標より ${Math.abs(mean)} ${unit}${mean > 0 ? '多い' : '少ない'}ので、$${base}${term(mean)} = ${base + mean}$`, {
      unit,
      fig: <Tab head={['曜日', '月', '火', '水', '木']} rows={[['差', ...gaps.map((v) => (v > 0 ? `+${v}` : n(v)))]]} label={`目標との差の表。単位は${unit}`} />,
    });
  },
] satisfies Drill;
