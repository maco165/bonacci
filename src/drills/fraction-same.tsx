import { frac, gcd, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Fracs } from '../lib/shapes';

/** 大きさの等しい分数 [分子, 分母, 何つに分け直すか] */
const EQUAL = [[1, 2, 2], [1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 2], [2, 3, 2], [1, 3, 3], [2, 3, 3], [1, 3, 4], [2, 3, 4], [1, 4, 2], [3, 4, 2], [1, 4, 3], [3, 4, 3], [2, 5, 2], [3, 5, 2], [4, 5, 2]];

export default [
  // 真分数どうしを足して、1 をこえる
  (r) => {
    const b = r.pick([5, 7, 9]);
    let [a, c] = [r.int(2, b - 1), r.int(2, b - 1)];
    while (a + c <= b || gcd(a, b) > 1 || gcd(c, b) > 1 || gcd(a + c, b) > 1) [a, c] = [r.int(2, b - 1), r.int(2, b - 1)];
    return frac(`$${fr(a, b)} + ${fr(c, b)}$ は？ 仮分数 (分子が分母以上の分数) で書いてください。`, [a + c, b], `$${fr(1, b)}$ が ${a} 個と ${c} 個で、合わせて ${a + c} 個。だから $${fr(a + c, b)}$ です。分母は「1 を何個に分けたか」なので、足しても変わりません。`, { fig: <Fracs rows={[[a, b], [c, b]]} /> });
  },
  // 仮分数を、帯分数に直す
  (r) => {
    const b = r.int(3, 6);
    const whole = r.int(1, 3);
    let rest = r.int(1, b - 1);
    while (gcd(rest, b) > 1) rest = r.int(1, b - 1); // 約分できると、2 と 2/4、2 と 1/2 のように、答えが 2 通りになる
    const a = whole * b + rest;
    return num(`仮分数 $${fr(a, b)}$ を、帯分数に直します。整数の部分と、分子はいくつ？`, [whole, rest], `$${fr(b, b)}$ で 1 になります。${a} ÷ ${b} は ${whole} 余り ${rest} なので、1 が ${whole} つと、$${fr(1, b)}$ が ${rest} 個。帯分数は、整数と真分数 (1 より小さい分数) を合わせた形で、$${whole}${fr(rest, b)}$ です。`, { parts: [['整数の部分は'], ['分子は']], fig: <Fracs rows={[[a, b]]} /> });
  },
  // 大きさの等しい分数
  (r) => {
    const [a, b, k] = r.pick(EQUAL);
    return num(`下の帯を、上の帯と同じ長さまで塗ります。$${fr(a, b)}$ と等しい、分母が ${b * k} の分数の分子は？`, a * k, `上の 1 ますは、下の ${k} ます分です。上は ${a} ますなので、下は $${k} × ${a} = ${a * k}$ ます。$${fr(a, b)}$ と $${fr(a * k, b * k)}$ は、同じ大きさです。`, { fig: <Fracs rows={[[a, b], [0, b * k]]} label={`上の帯は、全体を ${b} 等分した ${a} つ分。下の帯は、全体を ${b * k} 等分して、まだ塗っていない`} /> });
  },
  // 帯分数からのひき算。1 をくずす
  (r) => {
    const b = r.pick([5, 7, 9]);
    const w = r.int(1, 3);
    let [a, c] = [r.int(1, b - 2), r.int(2, b - 1)];
    while (a >= c || gcd(a, b) > 1 || gcd(c, b) > 1 || gcd(b + a - c, b) > 1) [a, c] = [r.int(1, b - 2), r.int(2, b - 1)];
    const [from, take] = [w * b + a, (w - 1) * b + c];
    const second = `${w > 1 ? w - 1 : ''}${fr(c, b)}`;
    return frac(`$${w}${fr(a, b)} − ${second}$ は？`, [from - take, b], `$${fr(1, b)}$ が何個かで考えます。$${w}${fr(a, b)}$ は ${from} 個${w > 1 ? `、$${second}$ は ${take} 個` : ''}。$${from} − ${take} = ${from - take}$ なので、答えは $${fr(from - take, b)}$ です。`);
  },
  // 分母も足してしまったまちがい
  (r) => {
    const b = r.pick([5, 7, 8, 9, 10]);
    let [a, c] = [r.int(1, b - 2), r.int(1, b - 2)];
    while (a === c || a + c >= b) [a, c] = [r.int(1, b - 2), r.int(1, b - 2)];
    const most = Math.max(a, c);
    return pick(`$${fr(a, b)} + ${fr(c, b)}$ の答えを、$${fr(a + c, 2 * b)}$ としました。大きさを考えると、まちがいだと分かります。その理由は？`, [
      `足したのに、$${fr(most, b)}$ より小さい`,
      '答えが、1 より小さい',
      '分子が、足す前より大きい',
      '分子どうしを、掛けていない',
    ], `$${fr(most, b)} = ${fr(2 * most, 2 * b)}$ なので、$${fr(a + c, 2 * b)}$ のほうが小さい数です。足して減ることはありません。$${fr(1, b)}$ が ${a} 個と ${c} 個で、正しい答えは $${fr(a + c, b)}$ です。`);
  },
] satisfies Drill;
