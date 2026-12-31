import { Plane } from '../lib/charts';
import { expr, frac, look, n, num, pick, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const round = (v: number, d = 3) => +v.toFixed(d);
/** 小数第 3 位までで書ききれない値には、「約」を付ける */
const about = (v: number) => `${Math.abs(v - round(v)) > 1e-9 ? '約' : ''} ${round(v)}`;
/** 平方根を求める組 [始めの値, √ の中の数]。1 回進めた値が、小数第 3 位までで書ける */
const ROOTS: [number, number[]][] = [[2, [2, 3, 5, 6, 7]], [4, [12, 13, 14, 15, 17, 18, 19, 20]], [5, [22, 23, 24, 26, 27, 28]], [8, [60, 62, 66, 68]], [10, [97, 98, 99, 101, 102, 103]]];
/** 接線の図 [触れる点の x, その高さ, 接線の傾き]。接線が x 軸を切る所は、ます目の線の上 */
const TOUCH: [number, number, number][] = [
  [5, 6, 2], [4, 4, 2], [4, 3, 1], [5, 4, 2], [6, 6, 2], [5, 3, 1], [6, 4, 1], [4, 6, 2], [6, 2, 1], [3, 4, 2], [3, 6, 3], [1, 4, -2], [1, 6, -2], [2, 3, -1], [1, 3, -1], [2, 4, -2], [1, 6, -3], [2, 6, -3],
  [1, -4, 2], [2, -3, 1], [1, -3, 1], [2, -4, 2], [5, -4, -2], [5, -3, -1], [6, -4, -2], [6, -6, -2],
];
/** 1 回進めると分数になる方程式。[係数 (次数の高い順), 始めの値] */
const OTHERS: [number[], number][] = [
  ...[5, 6, 7, 9, 10, 11, 12].map((a): [number[], number] => [[1, 0, 0, -a], 2]), [[1, 0, 0, -2], 1], [[1, 0, 0, -3], 1],
  [[1, -1, -1], 2], [[1, 1, -1], 1], [[1, 2, -5], 1], [[1, 3, -5], 1], [[1, 0, 1, -1], 1], [[1, 0, 1, -3], 1], [[1, 0, -1, -1], 1], [[1, 0, 2, -5], 1],
];
const at = (cs: number[], x: number) => cs.reduce((s, c) => s * x + c, 0);
const slope = (cs: number[]) => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));

export default [
  // √ を、1 回だけ進める
  (r) => {
    const [x, all] = r.pick(ROOTS);
    const a = r.pick(all);
    const [high, step] = [x * x - a, Math.abs(x * x - a) / (2 * x)];
    const ans = round(x - high / (2 * x));
    const root = `√${a > 9 ? `{${a}}` : a}`;
    return num(`$${root}$ を、${x} から始めて求めます。$f(x) = x^2 − ${a}$ の $x = ${x}$ での接線が、x 軸を切る所を次の値にします。次の値は？`, ans, `$x = ${x}$ での高さは $${x}^2 − ${a} = ${n(high)}$、接線の傾きは $2 × ${x} = ${2 * x}$ です。${high > 0 ? '左' : '右'}へ $${Math.abs(high)} ÷ ${2 * x} = ${step}$ 動くと高さが 0 になるので、$${x} ${high > 0 ? '−' : '+'} ${step} = ${ans}$ です。$${root}$ は約 ${round(Math.sqrt(a), 4)} なので、近づきました。`);
  },
  // 接線の図から、次の値を読む
  (r) => {
    const [p, q, m] = r.pick(TOUCH);
    const [next, bend] = [p - q / m, (0.75 * m * m) / (4 * q)]; // 曲線が x 軸を切るのは、接線が切る所の少し先
    const f = (x: number) => q + m * (x - p) + bend * (x - p) ** 2;
    return num(`青い曲線は $y = f(x)$、赤い直線は $x = ${p}$ での接線です。${p} から、ニュートン法で 1 回進めます。次の値は？`, next, `次の値は、赤い接線が x 軸を切る所です。計算でも、$f(${p}) = ${n(q)}$、$f′(${p}) = ${n(m)}$ から、$${p} − ${fr(n(q), n(m))} = ${next}$ です。青い曲線が x 軸を切る所に、近づきました。`, {
      fig: <Plane x={[-1, 7]} y={q > 0 ? [-2, 7] : [-7, 2]} h={190} num={1} curves={[{ f, c: 'blue' }, { f: (x) => q + m * (x - p), c: 'red' }]} segs={[{ a: [p, 0], b: [p, q], dash: true, c: 'soft' }]} points={[{ at: [p, q], c: 'blue' }]}
        label={`青い曲線と、その上の点 (${p}, ${n(q)}) での赤い接線。接線の傾きは ${n(m)}。青い曲線が $x$ 軸を切るのは、$x$ が約 ${n(round(p - (4 * q) / (3 * m), 1))} の所`} />,
    });
  },
  // √ のほかの方程式でも、やり方は同じ
  (r) => {
    const [cs, x] = r.pick(OTHERS);
    const [high, tilt] = [at(cs, x), at(slope(cs), x)];
    const ans = reduce(x * tilt - high, tilt);
    let root = x;
    for (let i = 0; i < 40; i++) root -= at(cs, root) / at(slope(cs), root);
    return frac(`$f(x) = ${expr(cs)}$ とします。$f(x) = 0$ の解に近づくように、${x} からニュートン法で 1 回進めます。次の値は？`, ans, `$f′(x) = ${expr(slope(cs))}$ なので、$f(${x}) = ${n(high)}$、$f′(${x}) = ${tilt}$ です。次の値は、$${x} − ${fr(n(high), tilt)} = ${fr(...ans)}$ です。小数では${about(ans[0] / ans[1])} で、本当の解は約 ${round(root)} です。`);
  },
  // ずれは 2 乗で小さくなり、合うけたが倍々に増える
  (r) => {
    if (r.pick([true, false])) {
      const [d, k] = [r.int(2, 6), r.int(1, 3)];
      const all = Array.from({ length: k + 1 }, (_, i) => d * 2 ** i);
      return num(`ニュートン法で $√2$ に近づけていて、いま ${d} けた合っています。合うけたの数が 1 回ごとに 2 倍になるとすると、あと ${k} 回で何けた合う？`, all[k], `合うけたの数は、${all.join('、')} と増えます。次のずれは、いまのずれの 2 乗くらいです。0.01 の次が 0.0001 くらいになるように、並ぶ 0 の数が約 2 倍になります。`, { unit: 'けた' });
    }
    const [a, off] = [r.pick([2, 3, 5, 7, 10]), r.pick([0.01, 0.001])];
    const root = `√${a > 9 ? `{${a}}` : a}`;
    const small = (v: number) => (+v.toPrecision(2)).toFixed(9).replace(/0+$/, '');
    const right = small((off * off) / (2 * Math.sqrt(a)));
    return pick(`ニュートン法で $${root}$ に近づけています。いまの値のずれは ${off} です。次の値のずれは、約いくつ？`, [right, small(off / (2 * Math.sqrt(a))), small(off / 2), small(off ** 3)], `次のずれは、いまのずれの 2 乗を、いまの値 $x$ の 2 倍で割った数です。$x$ は約 ${round(Math.sqrt(a), 2)} なので、$${off}^2 ÷ (2 × ${round(Math.sqrt(a), 2)}) ≒ ${right}$ です。半分や 10 分の 1 より、ずっと小さくなります。`);
  },
  // 接線が水平だと、次の値が決まらない
  (r) => {
    const [mid, lift, up, flat] = [r.pick([-1, 0, 1]), r.pick([-1, -0.5, 0.5, 1]), r.pick([1, -1]), r.pick([1, -1])];
    const f = (x: number) => up * ((x - mid) ** 3 - 3 * (x - mid)) + lift;
    const [top, low] = [mid - up, mid + up]; // 山と谷の x
    const draw = (u: number) => (
      <Plane small x={[-3.6, 3.6]} y={[-4.6, 4.6]} h={150} grid={0} num={0} curves={[{ f, c: 'blue' }]} points={[{ at: [mid + u, f(mid + u)] }]}
        label={`曲線は、$x = ${n(top)}$ で山のてっぺん、$x = ${n(low)}$ で谷の底。赤い点は、曲線の上の $(${n(mid + u)}, ${n(f(mid + u))})$`} />
    );
    return look('曲線が x 軸を切る所を、ニュートン法でさがします。赤い点の所から始めると、次の値が決まらないのはどれ？', [flat, -2, 0, 2].map(draw), `${flat === -up ? '山のてっぺん' : '谷の底'}では、接線が水平です。x 軸と交わらないので、次の値が決まりません。式でも、$x − {f(x)|f′(x)}$ の分母 $f′(x)$ が 0 になってしまいます。`);
  },
] satisfies Drill;
