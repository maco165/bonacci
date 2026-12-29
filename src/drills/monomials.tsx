import { co, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { circ, Geo, poly, seg, txt } from '../lib/shapes';

const pair = (a: number, b: number) => `${co(a)}x${term(b, 'y')}`;

export default [
  // かっこを外して、同類項をまとめる
  (r) => {
    const [p, q] = [r.signed(7, [1, -1]), r.signed(7, [1, -1])];
    const [c, d] = [r.signed(5, [-p]), r.signed(5, [-q])];
    const [a, b] = [p + c, q + d];
    return num(`$(${pair(a, b)}) − (${pair(c, d)})$ を計算すると？`, [p, q], `符号を変えてかっこを外し、同類項 (文字が同じ項) をまとめます。$x$ は $${n(a)}${term(-c)} = ${n(p)}$、$y$ は $${n(b)}${term(-d)} = ${n(q)}$ です。`, { neg: true, parts: [['', '$x +$'], ['', '$y$']] });
  },
  // 単項式を、単項式で割る
  (r) => {
    const [k, m] = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 4], [3, 5], [4, 2], [4, 3], [5, 2], [5, 3]]);
    const [a, b] = r.pick([['a', 'b'], ['x', 'y'], ['m', 'n']]);
    const area = `${k * m}${a}^2${b}`;
    return pick(`面積が $${area}$ cm²、たてが $${k}${a}${b}$ cm の長方形があります。横の長さは？`, [`$${m}${a}$ cm`, `$${m}${a}${b}$ cm`, `$${m}${b}$ cm`, `$${k * m - k}${a}$ cm`], `横は、面積 ÷ たて です。$${area} ÷ ${k}${a}${b} = ${fr(`${k * m} × ${a} × ${a} × ${b}`, `${k} × ${a} × ${b}`)} = ${m}${a}$`, {
      fig: <Geo box={[-1.500, 0, 7, 3.500]} max={180} label={`面積 ${k * m}${a}²${b} cm²、たて ${k}${a}${b} cm の長方形。横の長さが分からない`} items={[poly([[0, 0], [7, 0], [7, 3.500], [0, 3.500]], { c: 'blue', fill: 'blue' }), seg([0, 3.500], [0, 0], { c: 'blue', name: `$${k}${a}${b}$ cm`, gap: 10 }), seg([0, 0], [7, 0], { c: 'blue', name: '？ cm' }), txt([3.500, 1.750], `$${area}$ cm²`, { bold: true })]} />,
    });
  },
  // 文字を使って、いつも成り立つことを説明する
  (r) => {
    const k = r.int(2, 9);
    const a = r.int(1, k - 1);
    const b = k - a;
    return pick(`$m$, $n$ は整数です。$${k}m + ${a}$ と $${k}n + ${b}$ の和が、${k} の倍数だと分かる形は？`, [`$${k}(m + n + 1)$`, `$${k}(m + n) + 1$`, `$${k}(m + n + ${k})$`, `$${k}mn + ${k}$`], `$(${k}m + ${a}) + (${k}n + ${b}) = ${k}m + ${k}n + ${k} = ${k}(m + n + 1)$。${k} × 整数 の形なので、${k} の倍数です。`);
  },
  // 等式の変形
  (r) => {
    const [b, p, q] = [r.int(2, 5), r.signed(4, [1, -1]), r.signed(6)];
    const [a, c] = [-p * b, q * b];
    return num(`$${pair(a, b)} = ${n(c)}$ を、$y$ について解くと？`, [p, q], `$y =$ の形に直します。移項して $${b}y = ${n(-a)}x${term(c)}$。両辺を ${b} で割ると、$${n(-a)} ÷ ${b} = ${n(p)}$、$${n(c)} ÷ ${b} = ${n(q)}$ です。`, { neg: true, parts: [['$y =$', '$x +$'], ['']] });
  },
  // 円の大きさに関係なく、差が同じになる
  (r) => {
    const d = r.int(1, 12);
    const what = r.pick(['池', '花だん', '広場']);
    return num(`半径 $r$ m の円の形をした${what}があります。${d} m 外側を 1 周する道は、${what}のまわりより何 m 長い？`, 2 * d, `道の半径は $(r + ${d})$ m です。$2π(r + ${d}) − 2πr = ${2 * d}π$。$r$ が消えるので、${what}の大きさに関係なく同じ長さです。`, {
      parts: [['', 'π m']],
      fig: <Geo box={[-4.200, -4.200, 6, 4.200]} max={200} label={`半径 r m の円と、その ${d} m 外側の円`} items={[circ([0, 0], 3, { c: 'blue', fill: 'blue' }), circ([0, 0], 4, { c: 'red', dash: true }), seg([0, 0], [3, 0], { c: 'blue', name: '$r$ m' }), seg([3, 0], [4, 0], { c: 'red', w: 3 }), txt([5.200, 0], `${d} m`, { c: 'red' })]} />,
    });
  },
] satisfies Drill;
