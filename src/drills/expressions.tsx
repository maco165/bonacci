import type { P2 } from '../lib/charts';
import { expr, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg, txt, type Item } from '../lib/shapes';
import { C, r1, range } from '../lib/svg';

/** ×、÷ のある式と、決まりどおりに書いた式。後ろの 2 つは、まちがい */
const FORMS: ((p: string, q: string, k: number, m: number) => [string, string[]])[] = [
  (p, q, k) => [`${p} × ${k} × ${q}`, [`${k}${p}${q}`, `${p}${q}${k}`, `${k}${p} + ${q}`]],
  (p, _, k) => [`${p} × ${p} × (−${k})`, [`−${k}${p}^2`, `${p}^2 − ${k}`, `−${2 * k}${p}`]],
  (p, q, k) => [`(${p} + ${q}) ÷ ${k}`, [fr(`${p} + ${q}`, k), `${k}(${p} + ${q})`, `${p} + ${fr(q, k)}`]],
  (p, q, k, m) => [`${p} × ${k} + ${q} ÷ ${m}`, [`${k}${p} + ${fr(q, m)}`, `${k}${p} + ${m}${q}`, fr(`${k}${p} + ${q}`, m)]],
];

/** 残りの長さの言い方。[言葉, 式の記号, 向きが逆の記号, 等号の有無がちがう記号, わけ] */
const LIMITS = [
  ['より短く', '<', '>', '≤', '「より短い」は、その長さを含まない'],
  ['より長く', '>', '<', '≥', '「より長い」は、その長さを含まない'],
  ['以上に', '≥', '≤', '>', '「以上」は、その長さも含む'],
  ['以下に', '≤', '≥', '<', '「以下」は、その長さも含む'],
];
/** ひもから、同じ長さを k 本切り取った図 */
const Rope = ({ k, a, whole, label }: { k: number; a: string; whole: number; label: string }) => {
  const w = 7.4 / k;
  return (
    <Geo box={[0, 0, 10, 1.7]} label={label} items={[
      ...range(0, k - 1).flatMap((i) => [poly([[i * w, 0], [(i + 1) * w, 0], [(i + 1) * w, 0.9], [i * w, 0.9]], { c: 'blue', fill: 'blue' }), txt([(i + 0.5) * w, 0.42], `$${a}$ m`)]),
      poly([[7.4, 0], [10, 0], [10, 0.9], [7.4, 0.9]], { c: 'red', fill: 'red' }), txt([8.7, 0.42], '残り'),
      seg([0, 1.4], [10, 1.4], { w: 1.5 }), seg([0, 1.2], [0, 1.6], { w: 1.5 }), seg([10, 1.2], [10, 1.6], { w: 1.5 }), txt([5, 1.85], `${whole} m`),
    ]} />
  );
};

const H = Math.sqrt(3) / 2;
type Line = [P2, P2];
/** マッチ棒でつなぐ形。add は 1 つ増えるごとに足す本数、first は左の端の本数 */
const ROWS: { name: string; by: string; add: number; first: number; at: (k: number) => Line[] }[] = [
  { name: '正三角形', by: '個', add: 2, first: 1, at: (k) => { const v = range(0, k + 1).map((i): P2 => [i / 2, i % 2 ? H : 0]); return [...range(0, k).map((i): Line => [v[i], v[i + 1]]), ...range(0, k - 1).map((i): Line => [v[i], v[i + 2]])]; } },
  { name: '正方形', by: '個', add: 3, first: 1, at: (k) => [...range(0, k).map((i): Line => [[i, 0], [i, 1]]), ...range(0, k - 1).flatMap((i): Line[] => [[[i, 0], [i + 1, 0]], [[i, 1], [i + 1, 1]]])] },
  { name: '正六角形', by: '個', add: 5, first: 1, at: (k) => [...range(0, k).map((i): Line => [[i * 2 * H, 0], [i * 2 * H, 1]]), ...range(0, k - 1).flatMap((i) => [[1, 1.5], [0, -0.5]].flatMap(([y, tip]): Line[] => [[[i * 2 * H, y], [(i * 2 + 1) * H, tip]], [[(i * 2 + 1) * H, tip], [(i + 1) * 2 * H, y]]]))] },
  { name: '2 段に積んだ正方形', by: '列', add: 5, first: 2, at: (k) => [...range(0, k).flatMap((i): Line[] => [[[i, 0], [i, 1]], [[i, 1], [i, 2]]]), ...range(0, k - 1).flatMap((i) => [0, 1, 2].map((y): Line => [[i, y], [i + 1, y]]))] },
];
const stick = ([a, b]: Line): Item => ({ X, Y }) => {
  const at = (t: number) => [r1(X(a[0]) + (X(b[0]) - X(a[0])) * t), r1(Y(a[1]) + (Y(b[1]) - Y(a[1])) * t)];
  const [p, q] = [at(0.1), at(0.9)];
  return <><path d={`M${p}L${q}`} stroke={C.gold} stroke-width="4.500" stroke-linecap="round" /><circle cx={q[0]} cy={q[1]} r="4.200" fill={C.red} /></>;
};
const Sticks = ({ lines, label }: { lines: Line[]; label: string }) => {
  const [xs, ys] = [0, 1].map((i) => lines.flat().map((p) => p[i]));
  return <Geo box={[Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]} max={150} label={label} items={lines.map(stick)} />;
};

export default [
  // 式の書き方
  (r) => {
    const [p, q] = r.pick([['a', 'b'], ['x', 'y'], ['m', 'n']]);
    const [k, m] = r.some(2, 2, 9);
    const [ask, opts] = r.pick(FORMS)(p, q, k, m);
    return pick(`$${ask}$ を、× と ÷ を使わずに書くと？`, opts.map((s) => `$${s}$`), '× は省き、数を文字の前に書きます。同じ文字の積は累乗の形に、÷ は分数の形にします。');
  },
  // 負の数を代入する
  (r) => {
    const [a, b, x] = [r.int(1, 3), r.signed(6), -r.int(2, 4)];
    const [p, q] = [a * x * x, b * x];
    const put = `(${n(x)})`;
    return num(`$x = ${n(x)}$ のとき、$${expr([a, b, 0])}$ の値は？`, p + q, `文字を数に置きかえることを、代入といいます。負の数は、かっこに入れます。$${a > 1 ? `${a} × ` : ''}${put}^2 ${b < 0 ? '−' : '+'} ${Math.abs(b) > 1 ? `${Math.abs(b)} × ` : ''}${put} = ${p}${term(q)} = ${n(p + q)}$`, { neg: true });
  },
  // 数とのかけ算と、ひき算
  (r) => {
    const [k, a, b] = [r.int(2, 4), r.int(2, 4), r.signed(5)];
    const [c, d] = [r.int(1, 5, [k * a - 1, k * a, k * a + 1]), r.signed(9, [k * b])];
    const [p, q] = [k * a - c, k * b - d];
    return num(`$${k}(${expr([a, b])}) − (${expr([c, d])})$ を計算すると？`, [p, q], `かっこを外すと、$${expr([k * a, k * b])}${term(-c, 'x')}${term(-d)}$。文字の項は $${k * a}x${term(-c, 'x')} = ${p}x$、数の項は $${n(k * b)}${term(-d)} = ${n(q)}$ です。`, { neg: true, parts: [['', '$x +$'], ['']] });
  },
  // 大小の関係を、不等号で表す
  (r) => {
    const [whole, k, rest, a] = [r.pick([8, 10, 12, 15, 20]), r.int(2, 4), r.int(1, 3), r.pick(['a', 'x'])];
    const [word, sign, flip, near, why] = r.pick(LIMITS);
    const left = `${whole} − ${k}${a}`;
    return pick(`長さ ${whole} m のひもから、$${a}$ m のひもを ${k} 本切り取ると、残りは ${rest} m ${word}なりました。この関係を表す式は？`, [`$${left} ${sign} ${rest}$`, `$${left} ${flip} ${rest}$`, `$${left} ${near} ${rest}$`, `$${k}${a} ${sign} ${rest}$`], `残りは、全体から $${a}$ m の ${k} 本分を引いた長さで、$${left}$ (m) です。${why}ので、$${sign}$ を使います。大小の関係を表すこの式を、不等式といいます。`, {
      fig: <Rope k={k} a={a} whole={whole} label={`長さ ${whole} m のひもを、${a} m ずつの ${k} 本と、残りに分けた図`} />,
    });
  },
  // 増え方から、n の式を作る
  (r) => {
    const [{ name, by, add, first, at }, k] = [r.pick(ROWS), r.pick([3, 4])];
    return num(`マッチ棒で、${name}を横につなげます。図は ${k} ${by}の場合です。$n$ ${by}つなぐときの本数を、$n$ の式で表すと？`, [add, first], `左の端の ${first} 本に、1 ${by}増えるごとに ${add} 本ずつ足していきます。$${first} + ${add} × n = ${add}n + ${first}$`, {
      parts: [['', '$n +$'], ['']],
      fig: <Sticks lines={at(k)} label={`マッチ棒で、${name}を横に ${k} ${by}つなげた図。となりどうしは、マッチ棒を共有する。本数は、${[1, 2, k].map((m) => `${m} ${by}で ${first + add * m} 本`).join('、')}`} />,
    });
  },
] satisfies Drill;
