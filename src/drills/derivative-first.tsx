import { Plane } from '../lib/charts';
import { expr, look, n, num, pick, term, type Drill } from '../lib/drill';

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
  // 極値。半分は、3 次関数のグラフを選ぶ
  (r) => {
    if (r.pick([true, false])) {
      // y = (x − m)³ − 3(x − m) + k は、x = m − 1 で極大、x = m + 1 で極小
      const [m, k] = [r.int(-1, 1), r.int(-1, 1)];
      const draw = (f: (u: number) => number, at: number, label: string) => <Plane small x={[-4, 4]} y={[-4.4, 4.4]} num={0} xt={[[-2, '−2'], [2, '2']]} yt={[[-2, '−2'], [2, '2']]} curves={[{ f: (x) => f(x - at) + k, c: 'blue' }]} label={label} />;
      const [up, side] = [(u: number) => u ** 3 - 3 * u, m ? -m : r.pick([-1, 1])];
      const peaks = (hill: number, dip: number) => `x = ${n(hill)} で高さ ${n(k + 2)} の山、x = ${n(dip)} で高さ ${n(k - 2)} の谷になる曲線`;
      const zeros = m ? `3x(x ${m > 0 ? '−' : '+'} 2)` : '3(x + 1)(x − 1)';
      return look(`$y = ${expr([1, -3 * m, 3 * m * m - 3, 3 * m - m ** 3 + k])}$ のグラフは？`, [
        draw(up, m, peaks(m - 1, m + 1)),
        draw((u) => -up(u), m, peaks(m + 1, m - 1)),
        draw(up, side, peaks(side - 1, side + 1)),
        draw((u) => 0.4 * u ** 3 + 0.6 * u, m, `山も谷も無く、右へ行くほど上がり続ける曲線`),
      ], `$y′ = ${expr([3, -6 * m, 3 * m * m - 3])} = ${zeros}$ なので、$x = ${n(m - 1)}$ と $x = ${n(m + 1)}$ で 0 です。$y′$ の符号は、正、負、正の順に変わります。だから、$x = ${n(m - 1)}$ まで増え、$x = ${n(m + 1)}$ まで減り、そのあと増えるグラフです。`);
    }
    const p = r.int(1, 3);
    const c = r.signed(9);
    const [max, min] = [2 * p ** 3 + c, -2 * p ** 3 + c];
    return num(`$f(x) = ${expr([1, 0, -3 * p * p, c])}$ の極大値と極小値は？`, [max, min], `$f′(x) = 3x^2 − ${3 * p * p} = 3(x + ${p})(x − ${p})$ です。この符号から、$f(x)$ は $x = −${p}$ まで増え、$x = ${p}$ まで減り、そのあと増えます。極大値は $f(−${p}) = ${n(max)}$、極小値は $f(${p}) = ${n(min)}$`, { neg: true, parts: [['極大値'], ['極小値']] });
  },
] satisfies Drill;
