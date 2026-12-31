import { n, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';
import { Fractions, listed, Listing, missed } from '../plays/bigger-infinity';

/** 番号から、何番目の数かが式で決まる並び。at は k 番目の数、calc はその計算、max は問う番号の上限 */
const ROWS: { name: string; rule: string; at: (k: number) => number; calc: (k: number) => string; max: number }[] = [
  { name: '正の偶数', rule: '2n', at: (k) => 2 * k, calc: (k) => `2 × ${k}`, max: 70 },
  { name: '正の奇数', rule: '2n − 1', at: (k) => 2 * k - 1, calc: (k) => `2 × ${k} − 1`, max: 70 },
  { name: '3 の倍数', rule: '3n', at: (k) => 3 * k, calc: (k) => `3 × ${k}`, max: 40 },
  { name: '5 の倍数', rule: '5n', at: (k) => 5 * k, calc: (k) => `5 × ${k}`, max: 40 },
  { name: '平方数', rule: 'n^2', at: (k) => k * k, calc: (k) => `${k}^2`, max: 20 },
];
/** 並べられる集まりと、その並べ方 */
const LISTED: [name: string, how: string][] = [
  ['整数の全部', '整数は 0, 1, −1, 2, −2, … の順に'], ['負の整数の全部', '負の整数は −1, −2, −3, … の順に'],
  ['正の分数の全部', '正の分数は分子と分母の和が小さい順に'], ['素数の全部', '素数は小さい順に'], ['平方数の全部', '平方数は小さい順に'],
  ['0 と 1 の間の、途中で終わる小数の全部', '途中で終わる小数はけた数の少ない順に'],
];
/** どう並べても、もれるものが出る集まり */
const NEVER: [name: string, why: string][] = [
  ['0 と 1 の間の小数の全部', 'どう並べても、対角線の数字を変えて、もれる数を作れます'],
  ['0 と 10 の間の小数の全部', '0 と 1 の間の小数を全部ふくみます。その分だけでも、どう並べてももれます'],
  ['数直線の上の数の全部', '0 と 1 の間の小数を全部ふくみます。その分だけでも、どう並べてももれます'],
];

export default [
  // 1, 2, 3, … と組にしたときの相手
  (r) => {
    const { name, rule, at, calc, max } = r.pick(ROWS);
    const k = r.int(11, max);
    return num(`${range(1, 4).map(at).join(', ')}, … と、${name}を小さい順に並べます。${at(k)} は何番目？`, k, `$n$ 番目の数は $${rule}$ です。$${calc(k)} = ${at(k)}$ なので、${k} 番目です。`, { unit: '番目' });
  },
  // 整数を、0 から左右に 1 つずつ並べる
  (r) => {
    const [k, sign, plus] = [r.int(6, 40), r.pick([1, -1]), r.pick([true, false])];
    const pair = (v: number) => (plus ? [v, -v] : [-v, v]).map(n);
    const late = (sign < 0) === plus; // 組の後ろの数か
    const end = 2 * k + 1;
    return num(`整数を、0, ${[...pair(1), ...pair(2)].join(', ')}, … の順に並べます。${n(sign * k)} は何番目？`, late ? end : end - 1, `0 のあとに、${pair(1).join(' と ')}、${pair(2).join(' と ')} のような組が続きます。${k} 組目の終わりは、$1 + 2 × ${k} = ${end}$ 番目です。${n(sign * k)} は${late ? `組の後ろの数なので、${end} 番目です。` : `その 1 つ前なので、${end - 1} 番目です。`}`, { unit: '番目' });
  },
  // 分数を、分子と分母の和の順に並べる
  (r) => {
    const sum = r.int(6, 9);
    const a = r.int(1, sum - 1);
    const before = ((sum - 2) * (sum - 1)) / 2;
    return num(`正の分数を、分子と分母の和が小さい順に並べます。和が同じなら、分子の小さい順です。約分できる分数も飛ばさずに数えると、$${fr(a, sum - a)}$ は何番目？`, before + a, `和が ${sum} の段より前に、$${range(1, sum - 2).join(' + ')} = ${before}$ 個あります。$${fr(a, sum - a)}$ は、和が ${sum} の段の ${a} 番目なので、$${before} + ${a} = ${before + a}$ 番目です。`, { unit: '番目', fig: <Fractions last={5} /> });
  },
  // 対角線から、もれる数を作る
  (r) => {
    // 見る数字には、5 と、5 でない数字の両方を入れる
    const fives = r.int(1, 3);
    const seen = r.shuffle(range(1, 4).map((i) => (i <= fives ? 5 : r.int(0, 9, [5]))));
    const rows = seen.map((d, i) => range(0, 3).map((j) => (i === j ? d : r.int(0, 9))).join(''));
    const made = missed(rows);
    return num('図の 1 番目の数は小数第 1 位を、2 番目の数は小数第 2 位を、と順に見ます。その数字が 5 なら 6 を、5 でなければ 5 を、新しい数の同じ位に書きます。できる数を、小数第 4 位まで書くと？', +`0.${made}`, `見る数字は、順に ${seen.join('、')} です。5 は 6 に、ほかは 5 に変えて、0.${made} です。図のどの数とも、見た位の数字がちがいます。`, { fig: <Listing rows={rows} label={`0 と 1 の間の小数を並べた表。${listed(rows)}`} /> });
  },
  // どう並べてももれる集まり
  (r) => {
    const [name, why] = r.pick(NEVER);
    const rest = r.shuffle(LISTED).slice(0, 3);
    return pick('1 番目、2 番目、3 番目、… と 1 列に並べます。どう並べても、もれるものが出る集まりは？ 小数には、どこまでも続くものも入れます。', [name, ...rest.map(([s]) => s)], `「${name}」は、${why}。${rest.map(([, how]) => how).join('、')}、もれなく並べられます。`);
  },
] satisfies Drill;
