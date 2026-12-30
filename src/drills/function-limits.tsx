import { Plane, type P2 } from '../lib/charts';
import { expr, frac, gcd, look, n, num, pick, plot, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const view = { x: [-5, 5] as P2, y: [-5, 5] as P2 };
/** 整数の点を通る、右上がりの曲線。[式, 整数の点の x] */
const RISING: [(x: number, c: number) => number, number[], number[]][] = [
  [(x, c) => x * x + c, [0, 1, 2, 3], [0, 1, 2]],
  [(x, c) => 2 ** x + c, [0, 1, 2, 3], [-1, 0, 1, 2]],
  [(x, c) => Math.sqrt(x) + c, [0, 1, 4, 9], [0, 1, 2, 4]],
];

export default [
  // 分数関数のグラフ
  (r) => {
    const [p, q, k] = [r.signed(3, [1, -1]), r.signed(3, [1, -1]), r.pick([1, 2, 3, -1, -2, -3])];
    const formula = (a: number, b: number, c: number) => `$y = ${c < 0 ? '−' : ''}${fr(Math.abs(c), `x${term(-a)}`)}${term(b)}$`;
    // 漸近線の数字は、曲線の枝が無い側の、点線のすぐ横に置く
    const mark = (v: number, x: number, y: number) => ({ a: [x, y] as P2, b: [x, y] as P2, name: n(v) });
    const draw = (a: number, b: number, c: number) => <Plane small {...view} xt={[]} yt={[]} curves={[{ f: (x) => c / (x - a) + b, c: 'blue' }]} segs={[{ a: [a, -5], b: [a, 5], dash: true, c: 'red' }, { a: [-5, b], b: [5, b], dash: true, c: 'red' }, mark(a, a + Math.sign(b * c) * 0.9, 0.7), mark(b, a > 0 && b > 0 ? -0.8 : 0.8, b + Math.sign(a * c) * 0.7)]} label={`漸近線が $x = ${n(a)}$ と $y = ${n(b)}$ で、${c > 0 ? '右上と左下' : '左上と右下'}に枝のある曲線`} />;
    return look(`${formula(p, q, k)} のグラフは？ 点線は漸近線です。`, [draw(p, q, k), draw(-p, q, k), draw(p, -q, k), draw(p, q, -k)], `分母が 0 になる $x = ${n(p)}$ と、$y = ${n(q)}$ が漸近線です。分子が${k > 0 ? '正なので、枝は右上と左下' : '負なので、枝は左上と右下'}にあります。`);
  },
  // 無理関数のグラフが通る点を打つ
  (r) => {
    const [a, b, s, way] = [r.int(-1, 4), r.int(-2, 2), r.pick([1, 1, -1]), r.pick([1, 1, -1])];
    const inside = (x: number) => way * x + a;
    const f = (x: number) => s * Math.sqrt(inside(x)) + b;
    const xs = [0, 1, 4].map((v) => way * (v - a));
    return plot(`$y = ${s < 0 ? '−' : ''}√{${way > 0 ? `x${term(a)}` : a ? `${n(a)} − x` : '−x'}}${term(b)}$ のグラフが通る点を、3 つ打ってください。`, { ...view, need: 3, on: (x, y) => inside(x) >= 0 && Math.abs(f(x) - y) < 1e-9, show: [way > 0 ? { f, from: -a } : { f, to: a }] }, `根号の中が 0、1、4 になる $x$ を選ぶと、$y$ も整数になります。$x$ が ${xs.map(n).join('、')} のとき、$y$ は ${xs.map((x) => n(f(x))).join('、')} です。`);
  },
  // 逆関数と合成関数を、グラフから読む。3 回に 1 回は、式を求める
  (r) => {
    const [want, p, q] = [r.pick(['inverse', 'compose', 'read', 'read', 'read', 'read']), r.int(2, 5), r.signed(4)];
    if (want === 'inverse') {
      const [f, back] = [expr([p, p * q]), (v: number) => `$${fr('x', p)}${term(v)}$`];
      return pick(`$f(x) = ${f}$ の逆関数 $f^{−1}(x)$ の式は？`, [back(-q), back(q), `$${fr(1, f)}$`, `$${expr([-p, -p * q])}$`], `$y = ${f}$ を $x$ について解くと、$x = ${fr('y', p)}${term(-q)}$ です。$x$ と $y$ を入れかえて、逆関数の式は ${back(-q)}`);
    }
    if (want === 'compose') {
      const [f, first] = [expr([p, q]), r.pick([true, false])];
      const [square, plain] = [`$${expr([p * p, 2 * p * q, q * q])}$`, `$${expr([p, 0, q])}$`]; // g(f(x)) と f(g(x))
      return pick(`$f(x) = ${f}$, $g(x) = x^2$ のとき、$${first ? 'g(f(x))' : 'f(g(x))'}$ の式は？`, [...(first ? [square, plain] : [plain, square]), `$${expr([p, q, 0, 0])}$`, `$${expr([1, p, q])}$`], first ? `内側の $f(x)$ を、先に計算します。$g(${f}) = (${f})^2$ なので、展開して ${square}` : `内側の $g(x)$ を、先に計算します。$f(x^2) = ${p} × x^2${term(q)}$ なので、${plain}`);
    }
    const [rule, xs, shifts] = r.pick(RISING);
    const c = r.pick(shifts);
    const f = (x: number) => rule(x, c);
    const dots = xs.map((x): P2 => [x, f(x)]).filter((p) => p[1] <= 10);
    const fig = <Plane x={[0, 10]} y={[0, 10]} h={230} num={1} curves={[{ f, from: 0, c: 'blue' }]} points={dots.map((at) => ({ at, c: 'blue' }))} label={`右上がりの曲線 $y = f(x)$ のグラフ。点 ${dots.map(([x, y]) => `(${x}, ${n(y)})`).join('、')} を通る`} />;
    // f(a) も点の x になっていれば、合成関数 f(f(a)) を読める
    const twice = dots.filter(([x, y]) => x !== y && dots.some((p) => p[0] === y));
    if (twice.length && r.pick([true, false])) {
      const [x, y] = r.pick(twice);
      return num(`図は、$y = f(x)$ のグラフです。$f(f(${x}))$ の値は？`, f(y), `内側から順に求めます。$f(${x}) = ${y}$ なので、$f(f(${x})) = f(${y}) = ${n(f(y))}$`, { fig });
    }
    const [x, y] = r.pick(dots.slice(1));
    return num(`図は、$y = f(x)$ のグラフです。逆関数の値 $f^{−1}(${n(y)})$ は？`, x, `$f^{−1}(${n(y)})$ は、$f(x) = ${n(y)}$ になる $x$ のことです。グラフの高さが ${n(y)} になるのは、$x = ${x}$ の所です。`, { fig });
  },
  // sin x / x の極限を使う
  (r) => {
    const b = r.int(2, 9);
    const a = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => gcd(v, b) === 1));
    const ax = `${a === 1 ? '' : a}x`;
    const right = (v: string) => fr(`sin ${v}`, v);
    if (r.pick([true, false])) return frac(`極限 $lim_{x→0} ${fr(`sin ${ax}`, `${b}x`)}$ の値は？`, [a, b], `${a === 1 ? '' : `分母を $${ax}$ にそろえ、`}$${fr(a, b)} × ${right(ax)}$ と直します。$x → 0$ のとき右の分数は 1 に近づくので、答えは $${fr(a, b)}$ です。`);
    return frac(`極限 $lim_{x→0} ${fr(`sin ${ax}`, `sin ${b}x`)}$ の値は？`, [a, b], `$${fr(a, b)} × ${right(ax)} × ${fr(`${b}x`, `sin ${b}x`)}$ と直します。$x → 0$ のとき、右の 2 つの分数は 1 に近づくので、答えは $${fr(a, b)}$ です。`);
  },
  // 0 ÷ 0 の形を、有理化で直す
  (r) => {
    const [p, c] = [r.int(2, 5), r.int(0, 5)];
    const a = p * p - c;
    const root = `√${c ? `{x + ${c}}` : 'x'}`;
    return num(`極限 $lim_{x→${n(a)}} ${fr(`x${term(-a)}`, `${root} − ${p}`)}$ の値は？`, 2 * p, `そのまま入れると 0 ÷ 0 です。分母と分子に $${root} + ${p}$ を掛けると、分母は $x${term(-a)}$ になり、約分できます。残りの $${root} + ${p}$ は、$${p} + ${p} = ${2 * p}$ に近づきます。`);
  },
] satisfies Drill;
