import { Plane } from '../lib/charts';
import { co, expr, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg } from '../lib/shapes';

/** 複素数を書く。z(2, -3) は 2 − 3i */
const z = (a: number, b: number) => (a ? `${n(a)}${term(b, 'i')}` : `${co(b)}i`);
const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 紙で作る箱。[たての半分, 横の半分, 同じ容積になる切り取りの長さ 2 つ] */
const BOXES = [[4, 5, 1, 2], [5, 7, 1, 3], [6, 9, 1, 4], [6, 11, 2, 3], [7, 7, 1, 4], [7, 8, 2, 3], [7, 11, 1, 5], [8, 10, 2, 4], [9, 10, 1, 6], [9, 12, 2, 5]] as const;
const KINDS = ['異なる 2 つの実数解', '重解', '異なる 2 つの虚数解'];

export default [
  // 複素数の計算
  (r) => {
    const [a, b, c, d] = [r.signed(4), r.signed(4), r.int(1, 3), r.signed(3)];
    const [p, q] = [a * c - b * d, a * d + b * c];
    if (r.pick([true, false])) return num(`$(${z(a, b)})(${z(c, d)})$ を $a + bi$ の形にすると、$a$ と $b$ は？`, [p, q], `文字の式のように展開して、$i^2$ を −1 に置きかえます。$${n(a * c)}${term(q, 'i')}${term(b * d, 'i^2')} = ${z(p, q)}$ なので、$a = ${n(p)}$, $b = ${n(q)}$`, { neg: true, parts: [['$a =$'], ['$b =$']] });
    const size = c * c + d * d;
    return num(`$${fr(z(p, q), z(c, d))}$ を $a + bi$ の形にすると、$a$ と $b$ は？`, [a, b], `分母と分子に、符号を変えた $${z(c, -d)}$ を掛けます。分母は $${c}^2 + ${Math.abs(d)}^2 = ${size}$ になります。$${fr(z(a * size, b * size), size)} = ${z(a, b)}$ なので、$a = ${n(a)}$, $b = ${n(b)}$`, { neg: true, parts: [['$a =$'], ['$b =$']] });
  },
  // 判別式と解の種類
  (r) => {
    const kind = r.int(0, 2);
    let [a, b, c] = r.pick([[1, 6, 9], [1, -4, 4], [1, -10, 25], [4, 4, 1], [4, -12, 9], [9, 6, 1], [1, 8, 16]]);
    while (Math.sign(b * b - 4 * a * c) !== 1 - kind) [a, b, c] = [r.int(1, 3), r.signed(7), r.signed(6)];
    const D = b * b - 4 * a * c;
    return pick(`2 次方程式 $${expr([a, b, c])} = 0$ の解の種類は？`, KINDS, `判別式は $D = b^2 − 4ac = ${par(b)}^2 − 4 × ${a} × ${par(c)} = ${n(D)}$ です。解の公式の $√D$ が${D > 0 ? '正の数になるので' : D ? '虚数になるので' : ' 0 になるので'}、${KINDS[kind]}です。`, { keep: kind });
  },
  // 解と係数の関係
  (r) => {
    const [a, s, kind] = [r.pick([1, 1, 2, 3]), r.signed(5), r.int(0, 2)];
    const p = r.signed(6, [(s * s) / 4]);
    const [ask, turn, v] = ([
      ['α^2 + β^2', `(α + β)^2 − 2αβ = ${par(s)}^2 − 2 × ${par(p)}`, s * s - 2 * p],
      ['(α − β)^2', `(α + β)^2 − 4αβ = ${par(s)}^2 − 4 × ${par(p)}`, s * s - 4 * p],
      ['α^2β + αβ^2', `αβ(α + β) = ${par(p)} × ${par(s)}`, p * s],
    ] as const)[kind];
    return num(`$${expr([a, -a * s, a * p])} = 0$ の 2 つの解を $α$, $β$ とします。$${ask}$ の値は？`, v, `解と係数の関係から、$α + β = ${n(s)}$, $αβ = ${n(p)}$ です。$${ask} = ${turn} = ${n(v)}$`, { neg: true });
  },
  // 因数定理と三次方程式。半分は、箱の容積の問題を解く
  (r) => {
    if (r.pick([true, false])) {
      const [p, q, ...both] = r.pick(BOXES);
      const [know, ans] = r.shuffle(both);
      const [w, h, cut, rest] = [2 * q, 2 * p, 0.36 * p, p + q - know - ans]; // 残る 1 つの解は、長すぎて切り取れない
      const v = 4 * know * (p - know) * (q - know);
      return num(`たて ${h} cm、横 ${w} cm の紙の四すみから、1 辺 $x$ cm の正方形を切り取ります。残りを折って、ふたの無い箱を作ります。$x = ${know}$ のとき、容積は ${v} cm³ です。同じ容積になる、もう 1 つの $x$ は？`, ans, `容積の式は $x(${h} − 2x)(${w} − 2x) = ${v}$ です。整理すると、$${expr([1, -(p + q), p * q, -v / 4])} = 0$ になります。$x = ${know}$ が解なので、$(x − ${know})(${expr([1, -(ans + rest), ans * rest])}) = 0$ となります。残る解は ${ans} と ${rest} ですが、$2x < ${h}$ なので、$x = ${ans}$ です。`, {
        fig: <Geo box={[-0.2 * w, -0.1 * h, w, 1.12 * h]} max={230} label={`たて ${h} cm、横 ${w} cm の長方形の紙。四すみに、切り取る 1 辺 x cm の正方形があり、その内がわに、折り目の点線がある`} items={[
          poly([[0, 0], [w, 0], [w, h], [0, h]], { fill: 'blue', c: 'blue' }),
          seg([cut, 0], [cut, h], { c: 'soft', dash: true }), seg([w - cut, 0], [w - cut, h], { c: 'soft', dash: true }), seg([0, cut], [w, cut], { c: 'soft', dash: true }), seg([0, h - cut], [w, h - cut], { c: 'soft', dash: true }),
          ...[[0, 0], [w - cut, 0], [0, h - cut], [w - cut, h - cut]].map(([a, b]) => poly([[a, b], [a + cut, b], [a + cut, b + cut], [a, b + cut]], { fill: 'face', solid: true, c: 'red' })),
          seg([0, h], [cut, h], { c: 'red', name: '$x$', side: -1 }), seg([0, 0], [w, 0], { c: 'blue', name: `${w} cm` }), seg([0, h], [0, 0], { c: 'blue', name: `${h} cm` }),
        ]} />,
      });
    }
    const [root, p] = [r.pick([-2, -1, 1, 2]), r.pick([-1, 0, 1, 2])];
    const q = r.int(1, Math.abs(root - p) > 2 ? 2 : 3);
    const size = p * p + q * q;
    const rest = expr([1, -2 * p, size]);
    const by = `x${term(-root)}`;
    return num(`図は $y = f(x)$ のグラフで、$f(x) = ${expr([1, -(root + 2 * p), size + 2 * p * root, -root * size])}$ です。$f(x) = 0$ の虚数解を $p ± qi$ ($q > 0$) とすると、$p$ と $q$ は？`, [p, q], `グラフから $f(${n(root)}) = 0$ なので、$f(x)$ は $${by}$ で割り切れます (因数定理)。$(${by})(${rest}) = 0$ となります。$${rest} = 0$ を解くと $x = ${p ? `${n(p)} ± ` : '±'}${q === 1 ? '' : q}i$ なので、$p = ${n(p)}$, $q = ${q}$`, {
      neg: true, parts: [['$p =$'], ['$q =$']],
      fig: <Plane x={[-4, 4]} y={[-25, 25]} h={210} num={1} yt={[]} grid={[1, 5]} curves={[{ f: (x) => (x - root) * ((x - p) ** 2 + q * q), c: 'blue' }]} points={[{ at: [root, 0] }]} label={`3 次関数 $y = f(x)$ のグラフ。$x$ 軸とは $x = ${n(root)}$ の 1 点だけで交わる`} />,
    });
  },
  // 共役な解と、剰余の定理
  (r) => {
    if (r.pick([true, false])) {
      const [p, q] = [r.signed(4), r.int(1, 5)];
      const size = p * p + q * q;
      return num(`$a$, $b$ は実数で、$x^2 + ax + b = 0$ の解の 1 つが $${z(p, q)}$ です。$a$ と $b$ は？`, [-2 * p, size], `係数が実数なので、$${z(p, -q)}$ も解です。2 つの和は ${n(2 * p)}、積は $${par(p)}^2 + ${q}^2 = ${size}$ です。$a$ は和の符号を変えた数なので、$a = ${n(-2 * p)}$, $b = ${size}$`, { neg: true, parts: [['$a =$'], ['$b =$']] });
    }
    const [t, b, c] = [r.pick([-2, -1, 1, 2, 3]), r.signed(5), r.signed(6)];
    const v = t ** 3 + b * t + c;
    const by = `x${term(-t)}`;
    return num(`$x^3${term(b, 'x')}${term(c)}$ を $${by}$ で割った余りは？`, v, `商を $Q(x)$、余りを $R$ とすると、もとの式は $(${by})Q(x) + R$ です。$x = ${n(t)}$ を入れると、余りだけが残ります (剰余の定理)。$${par(t)}^3 ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : `${Math.abs(b)} × `}${par(t)}${term(c)} = ${n(v)}$`, { neg: true });
  },
] satisfies Drill;
