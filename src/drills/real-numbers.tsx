import { NumLine } from '../lib/charts';
import { expr, frac, gcd, n, num, pick, rat, reduce, surd, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

/** かけ算の中に置く数 */
const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** c(√a + s√b) ÷ e を、約分した形で書く */
const over = (c: number, e: number, a: number, b: number, s: 1 | -1) => {
  const g = gcd(c, e);
  const [k, m, sum] = [c / g, e / g, `√${a} ${s > 0 ? '+' : '−'} √${b}`];
  const top = k === 1 ? sum : `${k}(${sum})`;
  return `$${m === 1 ? top : fr(top, m)}$`;
};

export default [
  // 数直線で、無理数の場所をさがす
  (r) => {
    // となり合う整数の間から、1 つずつ選ぶ
    const at = [r.pick([2, 3]), r.pick([5, 6, 7, 8]), r.pick([10, 11, 12, 13, 14, 15]), r.pick([17, 18, 19, 20, 21, 22, 23, 24])];
    const i = r.int(0, 3);
    const v = at[i];
    const [s, t] = [i + 1, i + 2];
    const names = ['A', 'B', 'C', 'D'];
    return pick(`$${surd(v)}$ を表す点は、A、B、C、D のどれ？`, names, `${surd(v) === `√${v}` ? '' : `$${surd(v)} = √${v}$ です。`}$${s}^2 = ${s * s}$, $${t}^2 = ${t * t}$ で、${v} はその間の数です。だから $√${v}$ は ${s} と ${t} の間にある、点 ${names[i]} です。`, { keep: i, fig: <NumLine from={0} to={5} step={1} points={at.map((w, k) => [Math.sqrt(w), names[k]])} fmt={(w) => (Number.isInteger(w) ? n(w) : `約 ${n(Math.round(w * 10) / 10)}`)} /> });
  },
  // 分母の有理化
  (r) => {
    const [a, b] = r.pick([[5, 3], [6, 2], [7, 3], [7, 5], [6, 3], [7, 2], [10, 6], [10, 7], [11, 7], [11, 6], [13, 10], [10, 2]]);
    const s = r.pick([1, -1] as const);
    const c = r.pick([1, a - b, 2 * (a - b)]);
    const back = s > 0 ? -1 : 1;
    const right = over(c, a - b, a, b, back);
    return pick(`$${fr(c, `√${a} ${s > 0 ? '+' : '−'} √${b}`)}$ の分母を有理化すると？`, [right, over(c, a - b, a, b, s), over(c, a + b, a, b, back), `$${rat(c, a - b)}$`], `和と差の積が使えるように、分母と分子に $√${a} ${s > 0 ? '−' : '+'} √${b}$ を掛けます。分母は $${a} − ${b} = ${a - b}$ になり、答えは ${right} です。`);
  },
  // 二次の乗法公式
  (r) => {
    const [a, c] = r.pick([[2, 1], [3, 1], [2, 3], [3, 2], [4, 1], [5, 1]]);
    const b = r.signed(5);
    const d = r.signed(5, [-(b * c) / a]);
    return num(`$(${expr([a, b])})(${expr([c, d])})$ を展開すると？`, [a * c, a * d + b * c, b * d], `$x^2$ は $${a} × ${c} = ${a * c}$。$x$ は、外側どうしと内側どうしの積を足して $${a} × ${par(d)} + ${par(b)} × ${c} = ${n(a * d + b * c)}$。数は $${par(b)} × ${par(d)} = ${n(b * d)}$ です。`, { neg: true, parts: [['', '$x^2 +$'], ['', '$x +$'], ['']] });
  },
  // たすき掛けの因数分解
  (r) => {
    const a = r.pick([2, 3, 5]);
    const b = r.signed(4, [a, -a, 2 * a, -2 * a]); // a とは約分できない数
    const d = r.signed(4, [b, -b, -b / a]);
    const two = (p: number, q: number) => `$(${expr([a, p])})(x${term(q)})$`;
    return pick(`$${expr([a, a * d + b, b * d])}$ を因数分解すると？`, [two(b, d), two(d, b), two(-b, -d), two(b, -d)], `掛けて ${n(b * d)} になる 2 つの数を、たすき掛けで試します。$${a} × ${par(d)} + 1 × ${par(b)} = ${n(a * d + b)}$ が $x$ の係数と合うので、${two(b, d)} です。`);
  },
  // 循環小数を分数に戻す。式の形を見て、値を求める
  (r) => {
    if (r.pick([true, false])) {
      const block = r.pick(['12', '15', '18', '21', '24', '27', '36', '39', '42', '45', '48', '54', '57', '63', '72', '75', '81', '84']);
      const [p, q] = reduce(+block, 99);
      return frac(`$0.${block.repeat(3)}…$ のように、${block} をどこまでもくり返す小数 (循環小数) を、分数で表すと？`, [p, q], `この数を $x$ とすると、$100x = ${block}.${block.repeat(2)}…$ です。$x$ を引くと、くり返しの所が消えて $99x = ${+block}$。だから $x = ${fr(+block, 99)} = ${fr(p, q)}$ です。`);
    }
    const [b, a] = r.shuffle([2, 3, 5, 6, 7, 10, 11]).slice(0, 2).sort((p, q) => p - q);
    return num(`$x = √${a} + √${b}$, $y = √${a} − √${b}$ のとき、$x^2 + y^2$ の値は？`, 2 * (a + b), `$x + y$ と $xy$ を使います。$x + y = 2√${a}$, $xy = ${a} − ${b} = ${a - b}$ なので、$(x + y)^2 − 2xy = ${4 * a} − ${2 * (a - b)} = ${2 * (a + b)}$ です。`);
  },
] satisfies Drill;
