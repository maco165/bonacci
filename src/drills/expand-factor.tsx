import type { P2 } from '../lib/charts';
import { expr, n, num, pick, term, type Drill } from '../lib/drill';
import { Geo, poly, seg } from '../lib/shapes';

const box = (l: number, b: number, w: number, h: number): P2[] => [[l, b], [l + w, b], [l + w, b + h], [l, b + h]];
/** (x + a) の形。a が負なら (x − 3) */
const plus = (a: number) => `(x${term(a)})`;

export default [
  // 多項式を、単項式で割る
  (r) => {
    const [k, a, b] = [r.int(2, 6), r.int(2, 6), r.signed(7)];
    return num(`$(${expr([k * a, k * b, 0])}) ÷ ${k}x$ を計算すると？`, [a, b], `かっこの中の項を、それぞれ $${k}x$ で割ります。$${k * a}x^2 ÷ ${k}x = ${a}x$、$${n(k * b)}x ÷ ${k}x = ${n(b)}$ です。`, { neg: true, parts: [['', '$x +$'], ['']] });
  },
  // 面積の図で、展開する
  (r) => {
    const [a, b] = r.some(2, 2, 9);
    const [x, s] = [6, 0.5];
    const [w, h] = [x + a * s, x + b * s];
    return num(`$(x + ${b})(x + ${a})$ を展開する (かっこを外す) と？`, [a + b, a * b], `4 つの長方形の面積は $x^2$、$${a}x$、$${b}x$、${a * b} です。$${a}x$ と $${b}x$ をまとめて、$x^2 + ${a + b}x + ${a * b}$ です。`, {
      parts: [['$x^2 +$', '$x +$'], ['']],
      fig: <Geo box={[-0.6, 0, w, h + 0.5]} max={210} label={`たてが x + ${b}、横が x + ${a} の長方形を、たてと横の線で 4 つに分けた図`} items={[
        poly(box(0, h - x, x, x), { c: 'blue', fill: 'blue' }), poly(box(x, h - x, a * s, x), { c: 'blue', fill: 'red' }), poly(box(0, 0, x, b * s), { c: 'blue', fill: 'red' }), poly(box(x, 0, a * s, b * s), { c: 'blue', fill: 'gold' }),
        seg([x, h], [0, h], { c: 'blue', name: '$x$', gap: 12 }), seg([w, h], [x, h], { c: 'blue', name: `${a}`, gap: 12 }), seg([0, h], [0, h - x], { c: 'blue', name: '$x$', gap: 12 }), seg([0, b * s], [0, 0], { c: 'blue', name: `${b}`, gap: 12 }),
      ]} />,
    });
  },
  // 展開の公式
  (r) => {
    const a = r.int(2, 9);
    const [kind, sign] = [r.pick(['square', 'square', 'pair']), r.pick([1, -1])];
    if (kind === 'pair') return pick(`$(x + ${a})(x − ${a})$ を展開すると？`, [`$x^2 − ${a * a}$`, `$x^2 + ${a * a}$`, `$x^2 − ${2 * a}x − ${a * a}$`, `$x^2 − ${2 * a}x + ${a * a}$`], `$− ${a}x$ と $+ ${a}x$ が打ち消し合います。残るのは $x^2$ と $${a} × (−${a}) = −${a * a}$ なので、$x^2 − ${a * a}$ です。`);
    const s = sign * a;
    return pick(`$${plus(s)}^2$ を展開すると？`, [`$x^2${term(2 * s)}x + ${a * a}$`, `$x^2 + ${a * a}$`, `$x^2${term(s)}x + ${a * a}$`, `$x^2${term(2 * s)}x − ${a * a}$`], `$${plus(s)}${plus(s)}$ のことです。$${n(s)}x$ が 2 つ出るので $${n(2 * s)}x$、最後は $${s < 0 ? `(${n(s)})` : s}^2 = ${a * a}$ です。`);
  },
  // 因数分解。足して、掛けて、合う 2 つの数
  (r) => {
    const p = r.signed(7);
    const [a, b] = [p, r.signed(7, [p, -p])].sort((s, t) => s - t);
    return num(`$${expr([1, a + b, a * b])}$ を $(x + a)(x + b)$ の形に因数分解します。$a$ と $b$ を、小さいほうから答えると？`, [a, b], `足して ${n(a + b)}、掛けて ${n(a * b)} になる 2 つの数は、${n(a)} と ${n(b)} です。$${plus(a)}${plus(b)}$ と書けます。`, { neg: true, parts: [['小さいほう'], ['大きいほう']] });
  },
  // 因数分解を使って、らくに計算する
  (r) => {
    // 足すと 50 か 100、引くとちょうどの数になる組
    const sum = r.pick([50, 100]);
    const diff = r.int(1, sum === 50 ? 4 : 8) * 10;
    const [a, b] = [(sum + diff) / 2, (sum - diff) / 2];
    return num(`1 辺 ${a} cm の正方形から、1 辺 ${b} cm の正方形を切り取ります。残りの面積は何 cm²？`, sum * diff, `$a^2 − b^2 = (a + b)(a − b)$ を使います。$${a}^2 − ${b}^2 = (${a} + ${b})(${a} − ${b}) = ${sum} × ${diff} = ${sum * diff}$`, {
      unit: 'cm²',
      fig: <Geo box={[0, 0, a, a]} max={200} label={`1 辺 ${a} cm の正方形の右上から、1 辺 ${b} cm の正方形を切り取った図`} items={[poly([[0, 0], [a, 0], [a, a - b], [a - b, a - b], [a - b, a], [0, a]], { c: 'blue', fill: 'blue' }), poly(box(a - b, a - b, b, b), { c: 'soft', dash: true }), seg([0, 0], [a, 0], { c: 'blue', name: `${a} cm`, gap: 13 }), seg([a, a], [a - b, a], { c: 'soft', dash: true, name: `${b} cm`, gap: 13 })]} />,
    });
  },
] satisfies Drill;
