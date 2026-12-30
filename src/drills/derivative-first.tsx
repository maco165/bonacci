import { Plane } from '../lib/charts';
import { expr, n, num, pick, term, type Drill } from '../lib/drill';

export default [
  // 平均の変化の割合
  (r) => {
    const [a, b, p, d] = [r.int(1, 3), r.signed(5), r.int(0, 3), r.int(1, 3)];
    const f = (x: number) => a * x * x + b * x;
    const q = p + d;
    return num(`関数 $f(x) = ${expr([a, b, 0])}$ で、$x$ が ${p} から ${q} まで変わるときの平均変化率は？`, (f(q) - f(p)) / d, `$f(${q}) = ${n(f(q))}$、$f(${p}) = ${n(f(p))}$ なので、$(${n(f(q))} ${f(p) < 0 ? '+' : '−'} ${Math.abs(f(p))}) ÷ ${d} = ${n((f(q) - f(p)) / d)}$`, { neg: true });
  },
  // 導関数
  (r) => {
    const [a, b, c, d] = [r.int(1, 4), r.signed(5), r.signed(6), r.signed(9)];
    return pick(`$f(x) = ${expr([a, b, c, d])}$ を微分すると？`, [`$${expr([3 * a, 2 * b, c])}$`, `$${expr([3 * a, 2 * b, c, d])}$`, `$${expr([a, b, c])}$`, `$${expr([3 * a, 2 * b, 0])}$`], `$x^3$ は $3x^2$、$x^2$ は $2x$、$x$ は 1 になります。数だけの項 ${n(d)} は変わらないので、微分すると 0 です。`);
  },
  // 接線の傾き
  (r) => {
    const [a, b, p] = [r.pick([1, 2, 3]), r.signed(6), r.signed(3)];
    const m = 2 * a * p + b;
    return num(`放物線 $y = ${expr([a, b, 0])}$ の、$x = ${n(p)}$ の点での接線の傾きは？`, m, `$y′ = ${expr([2 * a, b])}$ に $x = ${n(p)}$ を入れます。$${2 * a} × ${p < 0 ? `(${n(p)})` : p}${term(b)} = ${n(m)}$`, { neg: true });
  },
  // f′ のグラフから、f の増え方を読む
  (r) => {
    const p = r.int(-3, 0);
    const q = p + r.int(2, 4);
    const up = r.pick([1, -1]);
    const f = (x: number) => up * 0.6 * (x - p) * (x - q);
    const [mid, out] = [`$${n(p)} < x < ${n(q)}$`, `$x < ${n(p)}$, $x > ${n(q)}$`];
    return pick('図は、$y = f′(x)$ のグラフです。$f(x)$ が増えるのは、$x$ がどの範囲のとき？', [up > 0 ? out : mid, up > 0 ? mid : out, `$x > ${n((p + q) / 2)}$`, `$x < ${n((p + q) / 2)}$`], `$f′(x) > 0$ の所、つまりグラフが $x$ 軸より上にある所で、$f(x)$ は増えます。`, { fig: <Plane x={[-5, 5]} y={[-4, 4]} curves={[{ f, c: 'blue', name: '$y = f′(x)$', at: p ? 0.1 : 0.9 }]} points={[{ at: [p, 0] }, { at: [q, 0] }]} label={`x = ${n(p)} と x = ${n(q)} で x 軸と交わる、${up > 0 ? '下' : '上'}に凸の放物線`} /> });
  },
  // 極値
  (r) => {
    const p = r.int(1, 3);
    const c = r.signed(9);
    const [max, min] = [2 * p ** 3 + c, -2 * p ** 3 + c];
    return num(`$f(x) = ${expr([1, 0, -3 * p * p, c])}$ の極大値と極小値は？`, [max, min], `$f′(x) = 3x^2 − ${3 * p * p} = 3(x + ${p})(x − ${p})$ の符号を見ると、$f(x)$ は $x = −${p}$ まで増え、$x = ${p}$ まで減り、そのあと増えます。だから、$x = −${p}$ で極大、$x = ${p}$ で極小です。$f(−${p}) = ${n(max)}$, $f(${p}) = ${n(min)}$`, { neg: true, parts: [['極大値'], ['極小値']] });
  },
] satisfies Drill;
