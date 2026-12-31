import { Plane } from '../lib/charts';
import { look, n, num, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

const fact = (k: number): number => (k < 2 ? 1 : k * fact(k - 1));
/** f に近づける式。t は k 番目 (0 から) の項の値、s は式に書く項 */
type Near = { name: string; f: (x: number) => number; t: (x: number, k: number) => number; s: string[] };
const SIN: Near = { name: 'sin x', f: Math.sin, t: (x, k) => ((-1) ** k * x ** (2 * k + 1)) / fact(2 * k + 1), s: ['x', '− {x^3|6}', '+ {x^5|120}', '− {x^7|5040}'] };
const COS: Near = { name: 'cos x', f: Math.cos, t: (x, k) => ((-1) ** k * x ** (2 * k)) / fact(2 * k), s: ['1', '− {x^2|2}', '+ {x^4|24}', '− {x^6|720}'] };
const EXP: Near = { name: 'e^x', f: Math.exp, t: (x, k) => x ** k / fact(k), s: ['1', '+ x', '+ {x^2|2}', '+ {x^3|6}'] };
/** はじめの m 項の和 */
const sum = (w: Near, m: number) => (x: number) => range(0, m - 1).reduce((s, k) => s + w.t(x, k), 0);
const round = (v: number, d = 3) => +v.toFixed(d);
/** 文の途中に置く数。小数第 4 位までで書ききれない値には、「約」を付ける */
const about = (v: number) => `${Math.abs(v - round(v, 4)) > 1e-9 ? '約' : ''} ${n(round(v, 4))}`;

/** x² の項までの和が、本当の値と、書いた位まで合うもの。求める数ごとに [求める数, 計算, 答え, 本当の値] */
type At = [string, string, number, number];
/** [関数, 0 での値・微分した値・もう 1 回微分した値, x² の係数, 式, 求める数] */
const AT: [string, [string, string, string], string, string, At[]][] = [
  ['cos x', ['1', '0', '−1'], '−{1|2}', '1 − {x^2|2}', [0.1, 0.2, 0.3, 0.4].map((x): At => [`cos ${x}`, `1 − ${n((x * x) / 2)}`, 1 - (x * x) / 2, Math.cos(x)])],
  ['e^x', ['1', '1', '1'], '{1|2}', '1 + x + {x^2|2}', [0.1, 0.2, -0.1, -0.2].map((x): At => [`e^{${n(x)}}`, `1 ${x < 0 ? '−' : '+'} ${Math.abs(x)} + ${n((x * x) / 2)}`, 1 + x + (x * x) / 2, Math.exp(x)])],
  ['√{1 + x}', ['1', '{1|2}', '−{1|4}'], '−{1|8}', '1 + {x|2} − {x^2|8}', [0.2, 0.4].map((x): At => [`√${1 + x}`, `1 + ${x / 2} − ${n((x * x) / 8)}`, 1 + x / 2 - (x * x) / 8, Math.sqrt(1 + x)])],
  ['{1|1 − x}', ['1', '1', '2'], '1', '1 + x + x^2', [0.1, -0.1].map((x): At => [`{1|${n(1 - x)}}`, `1 ${x < 0 ? '−' : '+'} ${Math.abs(x)} + ${n(x * x)}`, 1 + x + x * x, 1 / (1 - x)])],
];
/** 途中で止めた式と、その項の数 */
const CUTS: [Near, number][] = [[SIN, 1], [SIN, 2], [SIN, 3], [SIN, 4], [COS, 2], [COS, 3], [COS, 4], [EXP, 2], [EXP, 3], [EXP, 4]];
/** 項を 1 つずつ足した値を見る組。点が横の軸から離れ、ずれが 0.1 のすぐ近くにならないもの */
const SUMS: [Near, number][] = [[SIN, 1], [SIN, 1.5], [SIN, 1.8], [SIN, 2], [SIN, 2.2], [COS, 0.8], [COS, 1], [EXP, 0.5], [EXP, 0.6], [EXP, 1], [EXP, 1.3], [EXP, 1.4]];

export default [
  // 値と、何回か微分した値を合わせて、係数を決める
  (r) => {
    const [a, b, c, d] = [r.signed(6), r.signed(6), r.signed(5), r.signed(3)];
    if (r.pick([true, true, false])) return num(`$f(0) = ${n(a)}$、$f′(0) = ${n(b)}$、$f″(0) = ${n(2 * c)}$ です。$a + bx + cx^2$ も、0 で同じ 3 つの値になるようにします。$a$、$b$、$c$ は？`, [a, b, c], `$a + bx + cx^2$ の 0 での値は $a$、微分した値は $b$、2 回微分した値は $2c$ です。だから、$a = ${n(a)}$、$b = ${n(b)}$、$c = ${n(2 * c)} ÷ 2 = ${n(c)}$ です。`, { neg: true, parts: [['$a =$'], ['$b =$'], ['$c =$']] });
    return num(`$f(x)$ を 2 回微分すると 0 での値は ${n(2 * c)}、3 回微分すると ${n(6 * d)} です。$a + bx + cx^2 + dx^3$ も同じ値になるようにします。$c$ と $d$ は？`, [c, d], `$cx^2$ を 2 回微分すると $2c$、$dx^3$ を 3 回微分すると $6d$ です。だから、$c = ${n(2 * c)} ÷ 2 = ${n(c)}$、$d = ${n(6 * d)} ÷ 6 = ${n(d)}$ です。`, { neg: true, parts: [['$c =$'], ['$d =$']] });
  },
  // x² の項まで使って、近い値を出す
  (r) => {
    const [name, [v0, v1, v2], half, line, at] = r.pick(AT);
    const [target, work, value, real] = r.pick(at);
    const ans = round(value);
    return num(`$${name}$ の 0 での値は $${v0}$、微分した値は $${v1}$、もう 1 回微分した値は $${v2}$ です。テイラー展開を $x^2$ の項まで使うと、$${target}$ は約いくつ？ 小数第 ${String(ans).split('.')[1].length} 位まで答えます。`, ans, `$x^2$ の係数は、$${v2}$ を 2 で割った $${half}$ です。だから、0 の近くでは $${name} ≒ ${line}$ で、答えは $${work} = ${n(ans)}$ です。本当の値は、約 ${n(round(real, 4))} です。`);
  },
  // 途中で止めた式の、グラフを選ぶ
  (r) => {
    const [w, m] = r.pick(CUTS);
    const at = w === EXP ? 2 : 3; // 4 つの選択肢の高さが、どれもちがう所
    const draw = (k: number) => {
      const flat = w === EXP && k === 1; // y = 1 だけは接線ではなく、0 で点線と交わる。右の端は、軸の字 x の手前で止める
      return <Plane small x={w === EXP ? [-3.2, 2.4] : [-4.2, 4.2]} y={w === EXP ? [-2.4, 7.4] : w === SIN ? [-3.2, 3.2] : [-3.8, 2.2]} h={124} grid={0} xt={[[at, n(at)]]} yt={[[1, '1']]}
        curves={[{ f: w.f, c: 'soft', dash: true }, { f: sum(w, k), to: flat ? 2.1 : undefined, c: 'blue' }]} label={`点線は $${w.name}$。実線は、${flat ? '$x = 0$ で点線と交わり' : '0 の近くで点線に重なり'}、高さは $x = ${n(-at)}$ で${about(sum(w, k)(-at))}、$x = ${at}$ で${about(sum(w, k)(at))}`} />;
    };
    const last = w.s[m - 1].replace('+ ', '').replace('− ', '−');
    const goes = m === 1 ? '$y = x$ は直線で、0 での接線です。' : `いちばん高い次数の項は $${last}$ です。0 から離れるとこの項が効いて、${w === EXP ? '左' : '右'}の端では${w.t(w === EXP ? -at : at, m - 1) > 0 ? '上' : '下'}へ離れます。`;
    return look(`$${w.name}$ を、$y = ${w.s.slice(0, m).join(' ')}$ でまねます。このグラフは？ 点線は $${w.name}$ です。`, [m, ...[1, 2, 3, 4].filter((k) => k !== m)].map(draw), `${goes}$x = ${n(at)}$ を入れると、高さは${about(sum(w, m)(at))} です。`);
  },
  // 項を増やすと、ずれが減る
  (r) => {
    const [w, x] = r.pick(SUMS);
    const real = round(w.f(x));
    const all = range(1, 5).map((m) => round(sum(w, m)(x)));
    const off = all.map((v) => round(Math.abs(v - real)));
    const from = off.findIndex((_, i) => off.slice(i).every((v) => v < 0.1)) + 1;
    const top = Math.max(real, ...all);
    const target = w !== EXP ? `${w.name.slice(0, 3)} ${n(x)}` : x === 1 ? 'e' : `e^{${n(x)}}`;
    return num(`図の点は、$${w.s.slice(0, 3).join(' ')} ${w === EXP ? '+' : '−'} …$ の $x$ に ${n(x)} を入れて、項を 1 つずつ足した値です。点線は $${target}$ です。ずれが 0.1 より小さくなるのは、項がいくつから？`, from, `項 ${from - 1} つの値 ${n(all[from - 2])} は、$${target}$ の約 ${n(real)} と、${n(off[from - 2])} ちがいます。項 ${from} つなら ${n(all[from - 1])} で、ずれは ${n(off[from - 1])} です。項を増やすほど、ずれは 0 に近づきます。`, {
      unit: 'つ', fig: <Plane x={[0, 6.2]} y={[0, top * 1.18]} h={170} grid={0} xt={range(1, 5).map((k) => [k, n(k)])} yt={[[real, n(real)]]} names={['項の数', '']} segs={[{ a: [0, real], b: [5.6, real], dash: true, c: 'soft' }]}
        points={all.map((v, i) => ({ at: [i + 1, v], name: n(v), c: 'blue', d: [0, v < real ? 10 : -10] }))} label={`横は項の数、たては足した値。項 1 つから順に ${all.map((v) => n(v)).join('、')}。点線は $${target}$ の高さ、約 ${n(real)}`} />,
    });
  },
  // 度は、ラジアンに直してから入れる
  (r) => {
    const deg = r.int(1, 7); // 3.14 でも、くわしい円周率でも、本当の sin でも、四捨五入した値が同じ
    const v = round((3.14 * deg) / 180);
    return num(`$x$ が 0 に近いとき、$sin x ≒ x$ です。これを使うと、$sin ${deg}°$ は約いくつ？ $π ≒ 3.14$ とし、小数第 3 位まで答えます。`, v, `$sin x ≒ x$ の $x$ は、ラジアンで測った角です。$${deg}°$ は $${deg === 1 ? '' : `${deg} × `}{π|180}$ ラジアンなので、$3.14 × ${deg} ÷ 180 ≒ ${v.toFixed(3)}$ です。度の数を、そのまま入れてはいけません。`);
  },
] satisfies Drill;
