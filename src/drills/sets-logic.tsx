import { lcm, n, num, pick, type Drill, type Rand } from '../lib/drill';
import { Venn } from '../lib/shapes';

const [X, XY, N] = ['$x$ は実数とします。', '$x$, $y$ は実数とします。', '$n$ は整数とします。'];
/** 条件 p と q。p から q へ、q から p へ成り立つかを why に書く */
type Two = { on: string; p: string; q: string; why: string };
/** p ならば q だけが成り立つ */
const oneWay = (r: Rand): Two => {
  const [a, k, m] = [r.int(2, 9), r.int(2, 6), r.int(2, 4)];
  return r.pick([
    { on: X, p: `$x = ${a}$`, q: `$x^2 = ${a * a}$`, why: `$x = ${a}$ なら $x^2 = ${a * a}$ です。逆は、$x = −${a}$ のときに崩れます。` },
    { on: X, p: `$x > ${a + k}$`, q: `$x > ${a}$`, why: `${a + k} より大きい数は、${a} より大きい数です。逆は、$x = ${a + 1}$ で崩れます。` },
    { on: N, p: `$n$ が ${k * m} の倍数`, q: `$n$ が ${k} の倍数`, why: `${k * m} の倍数は、${k} の倍数です。逆は、$n = ${k}$ で崩れます。` },
  ]);
};
const bothWays = (r: Rand): Two => {
  const a = r.int(2, 9);
  return r.pick([
    { on: X, p: `$${a}x = ${a * 3}$`, q: '$x = 3$', why: `両辺を ${a} で割れば右の式に、${a} を掛ければ左の式に戻ります。どちら向きも成り立ちます。` },
    { on: X, p: `$|x| < ${a}$`, q: `$−${a} < x < ${a}$`, why: `$|x| < ${a}$ は、0 からの距離が ${a} より小さいことです。どちら向きも成り立ちます。` },
    { on: N, p: '$n$ が 2 の倍数で、3 の倍数でもある', q: '$n$ が 6 の倍数', why: '2 でも 3 でも割り切れる整数は、6 で割り切れます。逆も成り立ちます。' },
  ]);
};
const noWay = (r: Rand): Two => {
  const [a, k] = [r.int(1, 5), r.int(3, 6)];
  return r.pick([
    { on: X, p: `$x > ${a}$`, q: `$x < ${a + k}$`, why: `$x = ${a + k + 1}$ は左だけ、$x = ${a - 1}$ は右だけに合います。どちら向きも成り立ちません。` },
    { on: XY, p: '$x + y > 0$', q: '$xy > 0$', why: '$x = 3$, $y = −1$ は左だけ、$x = −1$, $y = −1$ は右だけに合います。どちら向きも成り立ちません。' },
  ]);
};

/** 文の前に置く形と、後ろに置く形 */
type Side = [front: string, back: string];
const same = (s: string): Side => [`${s} `, s];
const times = (k: number, no = false): Side => [`$n$ が ${k} の倍数${no ? 'でない' : ''}`, `$n$ は ${k} の倍数${no ? 'でない' : ''}`];
const claim = (a: Side, b: Side) => `${a[0]}ならば、${b[1]}`;

export default [
  // 集合の図から、要素の個数を読む
  (r) => {
    const nums = r.some(4, 2, 12);
    const [a, ab, b, out] = nums;
    const [what, ans, why] = r.pick([
      ['A ∪ B', a + ab + b, `$A ∪ B$ は、$A$ と $B$ の少なくとも一方に入る要素の集まりです。$${a} + ${ab} + ${b} = ${a + ab + b}$`],
      ['A ∩ B', ab, `$A ∩ B$ は、$A$ と $B$ の両方に入る要素の集まりです。2 つの輪が重なった所なので、${ab} 個です。`],
      ['¯A', b + out, `$¯A$ は、$A$ に入らない要素の集まりです。$A$ の輪の外を足して $${b} + ${out} = ${b + out}$`],
      ['¯{A ∪ B}', out, `$¯{A ∪ B}$ は、$A$ にも $B$ にも入らない要素の集まりです。2 つの輪の外なので、${out} 個です。`],
      ['B', ab + b, `$B$ の輪の中を、全部足します。$A$ と重なる所も入れて $${ab} + ${b} = ${ab + b}$`],
    ] as [string, number, string][]);
    return num(`図の数字は、その部分に入る要素の個数です。$${what}$ の要素は何個？`, ans, why, { unit: '個', fig: <Venn names={['$A$', '$B$']} nums={nums} label={`2 つの集合 A と B の図。A だけが ${a} 個、A と B の両方が ${ab} 個、B だけが ${b} 個、どちらでもないのが ${out} 個`} /> });
  },
  // 和集合の個数
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6]]);
      const top = r.pick([30, 40, 50, 60, 100]);
      const l = lcm(a, b);
      const [x, y, z] = [a, b, l].map((v) => Math.floor(top / v));
      return num(`1 から ${top} までの整数のうち、${a} の倍数か ${b} の倍数である数は何個？`, x + y - z, `${a} の倍数は ${x} 個、${b} の倍数は ${y} 個。両方に入る ${l} の倍数 ${z} 個を 2 回数えたので、1 回分を引きます。$${x} + ${y} − ${z} = ${x + y - z}$`, { unit: '個' });
    }
    const [z, a, b, out] = [r.int(3, 9), r.int(4, 14), r.int(4, 14), r.int(2, 9)];
    const [p, q, verb] = r.pick([['犬', 'ねこ', 'を飼う'], ['バス', '電車', 'を使う'], ['国語', '数学', 'が好きな']]);
    const all = a + b + z + out;
    return num(`${all} 人に聞くと、${p}${verb}人が ${a + z} 人、${q}${verb}人が ${b + z} 人、両方が ${z} 人でした。どちらでもない人は何人？`, out, `少なくとも一方の人は $${a + z} + ${b + z} − ${z} = ${a + b + z}$ 人です。全体から引いて $${all} − ${a + b + z} = ${out}$`, { unit: '人', fig: <Venn names={[p, q]} nums={[undefined, z]} label={`${p}の集まりと${q}の集まりが重なる図。重なりは ${z} 人`} /> });
  },
  // 必要条件と十分条件
  (r) => {
    const kind = r.int(0, 3);
    const { on, p, q, why } = (kind === 3 ? noWay : kind === 2 ? bothWays : oneWay)(r);
    const [left, right] = kind === 1 ? [q, p] : [p, q];
    return pick(`${on}「${left}」は、「${right}」であるための何条件？`, ['十分条件だが、必要条件ではない', '必要条件だが、十分条件ではない', '必要十分条件である', '必要条件でも十分条件でもない'], `${why}${kind < 2 ? `だから「${left}」は、${kind ? '必要' : '十分'}条件です。` : ''}`, { keep: kind });
  },
  // 逆・裏・対偶
  (r) => {
    const [k, m, c, d] = [r.int(2, 5), r.int(2, 4), r.int(1, 6), r.int(1, 4)];
    const [a, b, notA, notB] = r.pick([
      [times(k * m), times(k), times(k * m, true), times(k, true)],
      [same(`$x > ${c + d}$`), same(`$x > ${c}$`), same(`$x ≤ ${c + d}$`), same(`$x ≤ ${c}$`)],
      [same(`$x = ${c}$`), same(`$x^2 = ${c * c}$`), same(`$x ≠ ${c}$`), same(`$x^2 ≠ ${c * c}$`)],
    ]);
    const forms: [string, string, string][] = [
      ['対偶', claim(notB, notA), '「ならば」の前と後ろを入れかえて、両方を否定した文です。もとの文と、正しいかどうかが必ず一致します。'],
      ['逆', claim(b, a), '「ならば」の前と後ろを入れかえた文です。もとの文が正しくても、逆が正しいとは限りません。'],
      ['裏', claim(notA, notB), '前と後ろを入れかえずに、両方を否定した文です。もとの文が正しくても、裏が正しいとは限りません。'],
    ];
    const [[name, right, how], ...rest] = r.shuffle(forms);
    return pick(`「${claim(a, b)}」の${name}は？`, [right, ...rest.map((f) => f[1]), claim(a, notB)], `${name}は、${how}`);
  },
  // 反例をさがす
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = r.pick([[4, 6], [6, 9], [6, 8], [4, 10], [6, 10], [9, 12], [8, 12], [10, 15], [6, 15]]);
      const l = lcm(a, b);
      return num(`「$n$ が ${a} の倍数で ${b} の倍数でもあるならば、$n$ は ${a * b} の倍数」は、正しくありません。反例になる、いちばん小さい正の整数は？`, l, `${a} でも ${b} でも割り切れる、いちばん小さい正の整数は、最小公倍数の ${l} です。${l} は ${a * b} の倍数ではないので、反例になります。`, { neg: true });
    }
    const a = r.int(2, 9);
    return num(`「$x^2 > ${a * a}$ ならば、$x > ${a}$」は、正しくありません。反例になる整数のうち、いちばん大きいものは？`, -a - 1, `負の数でも、2 乗すると正の数です。$(−${a + 1})^2 = ${(a + 1) ** 2}$ は ${a * a} より大きいのに、${n(-a - 1)} は ${a} より小さい数です。`, { neg: true });
  },
] satisfies Drill;
