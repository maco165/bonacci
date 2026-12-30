import { Plane, type P2 } from '../lib/charts';
import { expr, look, n, num, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

/** 0 から 1 へ、傾きを増やしながら上がる。向きを変えると、増減と凹凸の 4 つの形になる */
const rise = (u: number) => 0.2 * u + 0.8 * u * u;
const SHAPES = [
  { up: true, cup: true, f: rise },
  { up: true, cup: false, f: (u: number) => 1 - rise(1 - u) },
  { up: false, cup: true, f: (u: number) => rise(1 - u) },
  { up: false, cup: false, f: (u: number) => 1 - rise(u) },
];
/** x 軸の −5 から 5 の数字を、曲線より上に重ねて描く。曲線が、答えの数字の所を横切るため */
const AXIS = range(-5, 5).filter(Boolean);
const digits = { xt: AXIS.map((v): [number, string] => [v, '']), segs: AXIS.map((v) => ({ a: [v, -0.44] as P2, b: [v, -0.44] as P2, name: n(v) })) };

export default [
  // 接線の式。傾きと切片が整数になる組だけを使う
  (r) => {
    const [root, p, m] = r.pick<[boolean, number, number]>([[true, 1, 1], [true, 1, 2], [true, 1, 3], [true, 2, 1], [false, 1, 1], [false, 1, 2], [false, 1, 3], [false, 1, 4], [false, 2, 1], [false, 2, 2], [false, 2, 3], [false, 3, 1], [false, 3, 2]]);
    const [k, x] = root ? [2 * p * m, p * p] : [p * p * m, p];
    const f = (v: number) => (root ? k * Math.sqrt(v) : k / v);
    const [a, b] = root ? [m, p * p * m] : [-m, 2 * p * m];
    const curve = `$y = ${root ? `${k}√x` : fr(k, 'x')}$`;
    return num(`曲線 ${curve} の、点 P$(${x}, ${f(x)})$ での接線の式は？`, [a, b], `$y′ = ${root ? fr(p * m, '√x') : `−${fr(k, 'x^2')}`}$ に $x = ${x}$ を入れると、傾きは ${n(a)}。点 $(${x}, ${f(x)})$ を通るので、$${f(x)} = ${n(a)} × ${x} + b$ から $b = ${b}$ です。`, { neg: true, parts: [['$y =$', '$x +$'], ['']], fig: <Plane x={[0, 10]} y={[0, 10]} h={210} curves={[{ f, from: root ? 0 : k / 10, c: 'blue' }]} points={[{ at: [x, f(x)], name: 'P', d: [9, root ? 14 : -7] }]} label={`曲線 ${curve} と、その上の点 P(${x}, ${f(x)})`} /> });
  },
  // 増減と極値
  (r) => {
    if (r.pick([true, false])) {
      const [a, p] = r.pick([[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3]]);
      const k = a * p * p;
      return num(`$x > 0$ のとき、関数 $f(x) = ${expr([a, 0])} + ${fr(k, 'x')}$ が最小になる $x$ と、その最小値は？`, [p, 2 * a * p], `$f′(x) = ${a} − ${fr(k, 'x^2')}$ が 0 になるのは、$x = ${p}$ のとき。その前後で $f′(x)$ は負から正に変わるので、ここが最小です。$f(${p}) = ${a * p} + ${a * p} = ${2 * a * p}$`, { parts: [['$x =$'], ['最小値']] });
    }
    // f(x) = (x^2 + bx + c)e^x を微分すると (x − p)(x − q)e^x
    const p = r.int(-4, 1);
    const q = p + r.int(2, 4);
    const by = (v: number) => (v ? `(x${term(-v)})` : 'x');
    return num(`関数 $f(x) = (${expr([1, -p - q - 2, p * q + p + q + 2])})e^x$ が、極大になる $x$ と、極小になる $x$ は？`, [p, q], `積の微分で $f′(x) = ${q ? by(p) + by(q) : by(q) + by(p)}e^x$。$e^x$ はいつも正なので、符号は残りの部分で決まり、正、負、正と変わります。$x = ${n(p)}$ で極大、$x = ${n(q)}$ で極小です。`, { neg: true, parts: [['極大 $x =$'], ['極小 $x =$']] });
  },
  // f′ と f″ の符号から、グラフの形を選ぶ
  (r) => {
    const a = r.int(0, 2);
    const b = a + r.int(3, 4);
    const [right, ...others] = r.shuffle(SHAPES);
    const draw = ({ up, cup, f }: (typeof SHAPES)[number]) => <Plane small x={[-0.5, 6.5]} y={[-0.5, 5]} num={0} xt={[[a, a ? n(a) : ''], [b, n(b)]]} yt={[]} curves={[{ f: (x) => 0.6 + 3.6 * f((x - a) / (b - a)), from: a, to: b, c: 'blue' }]} label={`$x = ${a}$ から $x = ${b}$ まで、${up ? '右上がり' : '右下がり'}で、${cup ? '下' : '上'}に凸の曲線`} />;
    return look(`$${a} < x < ${b}$ で、いつも $f′(x) ${right.up ? '>' : '<'} 0$, $f″(x) ${right.cup ? '>' : '<'} 0$ です。この範囲の $y = f(x)$ のグラフは？`, [right, ...others].map(draw), `$f′(x)$ が${right.up ? '正なので右上がり' : '負なので右下がり'}です。$f″(x)$ が${right.cup ? '正なので、傾きが増えていき、下に凸' : '負なので、傾きが減っていき、上に凸'}になります。`);
  },
  // 点の運動
  (r) => {
    if (r.pick([true, false])) {
      const [b, c, t] = [r.int(-6, -1), r.int(1, 9), r.int(1, 4)];
      const [v, a] = [3 * t * t + 2 * b * t + c, 6 * t + 2 * b];
      return num(`数直線の上を動く点 P の、$t$ 秒後の位置が $x = ${expr([1, b, c, 0], 't')}$ です。$t = ${t}$ のときの速度と加速度は？`, [v, a], `位置を微分すると、速度は $${expr([3, 2 * b, c], 't')}$。もう 1 回微分すると、加速度は $${expr([6, 2 * b], 't')}$。$t = ${t}$ を入れて、${n(v)} と ${n(a)} です。`, { neg: true, parts: [['速度'], ['加速度']] });
    }
    // 速度の 2 つの成分が、直角をはさむ 2 辺になる
    const [a, b, t] = r.pick([[3, 1, 2], [3, 2, 1], [6, 1, 4], [6, 2, 2], [6, 4, 1], [8, 1, 3], [8, 3, 1], [5, 1, 6], [5, 2, 3], [5, 3, 2], [5, 6, 1]]);
    const up = 2 * b * t;
    return num(`平面の上を動く点 P の、$t$ 秒後の座標が $(${expr([a, 0], 't')}, ${expr([b, 0, 0], 't')})$ です。$t = ${t}$ のときの速さは？`, Math.hypot(a, up), `$x$ と $y$ をそれぞれ微分すると、速度は $(${a}, ${2 * b}t)$。$t = ${t}$ では $(${a}, ${up})$ なので、速さは $√{${a}^2 + ${up}^2} = ${Math.hypot(a, up)}$`);
  },
  // f″ のグラフから、変曲点をさがす。0 になるだけの所もある
  (r) => {
    const p = r.int(-3, 3);
    const q = r.pick([-4, -3, -2, 2, 3, 4].map((d) => p + d).filter((v) => Math.abs(v) <= 4));
    const k = (r.pick([1, -1]) * 2.4) / ((4 * Math.abs(q - p) ** 3) / 27);
    return num('図は、$y = f″(x)$ のグラフです。$y = f(x)$ のグラフの、変曲点の $x$ 座標は？', q, `変曲点は、$f″(x)$ の符号が変わる所で、$x = ${n(q)}$ です。$x = ${n(p)}$ では 0 になりますが、前後で符号が同じなので、曲がり方は変わりません。`, { neg: true, fig: <Plane x={[-5, 5]} y={[-4, 4]} h={220} {...digits} yt={[]} curves={[{ f: (x) => k * (x - p) ** 2 * (x - q), c: 'blue', name: '$y = f″(x)$', at: q > p ? 0.95 : 0.05 }]} points={[{ at: [p, 0] }, { at: [q, 0] }]} label={`$y = f″(x)$ のグラフ。$x = ${n(p)}$ で x 軸に接し、$x = ${n(q)}$ で x 軸を横切る曲線`} /> });
  },
] satisfies Drill;
