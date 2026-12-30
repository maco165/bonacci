import { co, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { C, range, Svg, Tx } from '../lib/svg';

const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 帰納法で示す式。next は k + 1 番目の項、goal は n = k + 1 のときの右辺。notNext と notGoal は、まちがいの例 */
const SUMS: { left: string; right: string; next: string; goal: string; notNext: string[]; notGoal: string[] }[] = [
  { left: '1 + 2 + 3 + … + n', right: fr('n(n + 1)', 2), next: 'k + 1', goal: fr('(k + 1)(k + 2)', 2), notNext: ['k', '1', fr('k(k + 1)', 2)], notGoal: [fr('k(k + 1)', 2), `${fr('k(k + 1)', 2)} + 1`, fr('(k + 1)^2', 2)] },
  { left: '1 + 3 + 5 + … + (2n − 1)', right: 'n^2', next: '2k + 1', goal: '(k + 1)^2', notNext: ['2k − 1', '2k', 'k + 1'], notGoal: ['k^2 + 1', 'k^2 + 2k', '(2k + 1)^2'] },
  { left: '2 + 4 + 6 + … + 2n', right: 'n(n + 1)', next: '2(k + 1)', goal: '(k + 1)(k + 2)', notNext: ['2k', '2k + 1', 'k + 1'], notGoal: ['k(k + 1) + 2', 'k(k + 2)', '(k + 1)^2'] },
  { left: '1 + 2 + 4 + … + 2^{n−1}', right: '2^n − 1', next: '2^k', goal: '2^{k+1} − 1', notNext: ['2^{k−1}', '2^{k+1}', '2k'], notGoal: ['2^k', '2^{k+1}', '2^k + 1'] },
  { left: '1^2 + 2^2 + 3^2 + … + n^2', right: fr('n(n + 1)(2n + 1)', 6), next: '(k + 1)^2', goal: fr('(k + 1)(k + 2)(2k + 3)', 6), notNext: ['k^2', 'k^2 + 1', '2k + 1'], notGoal: [fr('(k + 1)(k + 2)(2k + 1)', 6), fr('(k + 1)(k + 2)(2k + 2)', 6), fr('k(k + 1)(2k + 1)', 6)] },
  { left: '1 × 2 + 2 × 3 + … + n(n + 1)', right: fr('n(n + 1)(n + 2)', 3), next: '(k + 1)(k + 2)', goal: fr('(k + 1)(k + 2)(k + 3)', 3), notNext: ['k(k + 1)', 'k(k + 2)', '(k + 1)^2'], notGoal: [fr('k(k + 1)(k + 2)', 3), fr('(k + 1)^2 (k + 2)', 3), fr('(k + 1)(k + 3)', 3)] },
];
/** from から step おきの番号 */
const jump = (from: number, step: number) => `$${range(0, 3).map((i) => from + step * i).join(', ')}, …$`;
const x = (i: number) => 14 + 27 * (i - 1);
/** 番号つきのドミノ。s 番から、d つ先へ矢印を引く */
const Row = ({ s, d }: { s: number; d: number }) => (
  <Svg h={110} label={`1 番から 12 番までのドミノ。${s} 番に色があり、そこから ${s + d} 番へ矢印がある`}>
    {range(1, 12).map((i) => <g key={i}><rect x={x(i)} y="36" width="9" height="50" rx="1.500" fill={i === s ? C.red : C.blue} fill-opacity={i === s ? 1 : 0.35} /><Tx x={x(i) + 4.500} y={104} s={i} size={13} /></g>)}
    <path d={`M${x(s) + 4.500} 32Q${(x(s) + x(s + d)) / 2 + 4.500} ${d > 1 ? 2 : 12} ${x(s + d) + 4.500} 32m-9-3l9 3 1-9`} fill="none" stroke={C.red} stroke-width="2" stroke-linejoin="round" />
  </Svg>
);

export default [
  // 漸化式から、項を順に出す
  (r) => {
    const [a, p, q, times] = [r.int(1, 4), r.pick([2, 3, -2]), r.signed(5), r.pick([true, true, false])];
    // times なら前の項に p を掛ける形、そうでなければ番号の p 倍を足す形
    const next = (v: number, k: number) => (times ? p * v + q : v + p * k + q);
    const say = (v: number, k: number) => (times ? `${n(p)} × ${par(v)}${term(q)}` : `${n(v)} ${p < 0 ? '−' : '+'} ${Math.abs(p)} × ${k}${term(q)}`);
    const a2 = next(a, 1);
    const a3 = next(a2, 2);
    const a4 = next(a3, 3);
    return num(`$a_1 = ${a}$, $a_{n+1} = ${times ? `${co(p)}a_n` : `a_n${term(p, 'n')}`}${term(q)}$ のとき、$a_4$ の値は？`, a4, `前の項から、順に決めていきます。$a_2 = ${say(a, 1)} = ${n(a2)}$、$a_3 = ${say(a2, 2)} = ${n(a3)}$ です。だから、$a_4 = ${say(a3, 3)} = ${n(a4)}$`, { neg: true });
  },
  // 一般項を選ぶ
  (r) => {
    const p = r.pick([2, 3, 4]);
    const k = r.int(1, 5, [p]);
    const c = r.int(1 - k, 4, [0]);
    const [a, q] = [k + c, c - p * c];
    const form = (m: number, e: string, v: number) => `$a_n = ${m === 1 ? '' : `${m} × `}${p}^${e}${term(v)}$`;
    return pick(`$a_1 = ${a}$, $a_{n+1} = ${p}a_n${term(q)}$ で決まる数列の一般項は？`, [form(k, '{n−1}', c), form(k, 'n', c), form(a, '{n−1}', 0), form(a, '{n−1}', q)], `$a_{n+1}$ も $a_n$ も $x$ と置いた $x = ${p}x${term(q)}$ を解くと、$x = ${n(c)}$ です。もとの式の両辺から ${n(c)} を引くと、$a_{n+1}${term(-c)} = ${p}(a_n${term(-c)})$ です。$a_n${term(-c)}$ は初項 ${k}、公比 ${p} の等比数列なので、${form(k, '{n−1}', c)}`);
  },
  // 場面を、漸化式にする
  (r) => {
    const parts: [string, string?][] = [['$a_{n+1} =$', '$a_n +$'], ['']];
    const kind = r.int(0, 2);
    if (kind === 0) {
      const [p, q] = [r.pick([2, 3]), r.pick([20, 30, 40, 50, 60])];
      return num(`池の魚は、1 年で ${p} 倍にふえます。ふえたあとに、毎年 ${q} 匹をとります。$n$ 年目の終わりの数を $a_n$ とすると、$a_{n+1}$ は？`, [p, -q], `$a_n$ 匹が ${p} 倍になり、そこから ${q} 匹減るので、$a_{n+1} = ${p}a_n − ${q}$ です。$a_n$ の係数は ${p}、足す数は −${q}`, { neg: true, parts });
    }
    if (kind === 1) {
      const [p, q] = [r.pick([20, 30, 40, 50, 60]), r.pick([50, 100, 200, 300])];
      return num(`体に入った薬は、1 日たつと ${p}% だけ残ります。毎日 1 回、${q} mg を飲みます。$n$ 回目に飲んだすぐあとの量を $a_n$ mg とすると、$a_{n+1}$ は？`, [p / 100, q], `次の日には、$a_n$ の ${p}% の $${p / 100}a_n$ が残っています。そこへ ${q} mg を飲むので、$a_{n+1} = ${p / 100}a_n + ${q}$`, { neg: true, parts });
    }
    const [[out, p], q] = [r.pick([[10, 0.9], [20, 0.8], [25, 0.75], [50, 0.5]]), r.pick([5, 8, 12, 15])];
    return num(`水そうの水を、毎日 ${out}% 捨ててから、${q} L 入れます。$n$ 日目に入れたすぐあとの量を $a_n$ L とすると、$a_{n+1}$ は？`, [p, q], `${out}% を捨てると、残りは $${p}a_n$ です。そこへ ${q} L を入れるので、$a_{n+1} = ${p}a_n + ${q}$`, { neg: true, parts });
  },
  // 数学的帰納法の段階
  (r) => {
    const s = r.pick(SUMS);
    const math = (v: string) => `$${v}$`;
    if (r.pick([true, false])) return pick(`$${s.left} = ${s.right}$ を、数学的帰納法で示します。$n = k$ の式の両辺に、何を足すと $n = k + 1$ の左辺になる？`, [s.next, ...s.notNext].map(math), `$n = k$ の左辺は、$k$ 番目の項までの和です。$n = k + 1$ の左辺にするには、$k + 1$ 番目の項の $${s.next}$ を足します。`);
    return pick(`$${s.left} = ${s.right}$ を、数学的帰納法で示します。$n = k + 1$ のときの右辺は？`, [s.goal, ...s.notGoal].map(math), `右辺の $n$ を、全部 $k + 1$ に置きかえます。$n = k + 1$ のときの右辺は $${s.goal}$ です。左辺がこれと等しくなることを示します。`);
  },
  // 2 つの条件から、どの番号まで言えるか
  (r) => {
    const [s, d] = [r.int(1, 4), r.int(1, 3)];
    return pick(`「$P(${s})$ は正しい」と「$P(k)$ が正しければ $P(k + ${d})$ も正しい」を示しました。正しいと言えるのは、どの番号？`, [jump(s, d), `${s} だけ`, jump(s + d, d), jump(s, d > 1 ? 1 : 2)], `$P(${s})$ から始めて、$P(${s + d})$、$P(${s + 2 * d})$ と、${d} つずつ先へ順に正しいと言えます。${s === 1 && d === 1 ? 'どの自然数にも、いつか届きます。' : 'ほかの番号が正しいかは、これだけでは分かりません。'}`, { fig: <Row s={s} d={d} /> });
  },
] satisfies Drill;
