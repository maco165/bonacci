import { numbers, type Solve } from '../check';
import { fnOf, maths, must, near, only, real } from './lib/m3c';

/** 「−3 ≤ x ≤ 3」「x < −3」と「x > 3」を、x が入るかどうかの関数にする。式が 2 つなら「または」 */
const range = (raw: string) => {
  const gap = 1e-9;
  const holds = (a: number, sign: string, b: number) => (sign === '<' ? a < b - gap : sign === '>' ? a > b + gap : sign === '≤' ? a <= b + gap : a >= b - gap);
  const all = maths(raw).map((s) => { const parts = s.split(/ ([<>≤≥]) /); return { sides: parts.filter((_, k) => k % 2 === 0).map((p) => fnOf(p)), signs: parts.filter((_, k) => k % 2) }; });
  return (x: number) => all.some(({ sides, signs }) => { const v = sides.map((f) => f(x)); return signs.every((sign, k) => holds(v[k], sign, v[k + 1])); });
};
/** 「6 − 3 + {3|2} − …」の、初めの 3 つの項 */
const terms = (s: string) => {
  const all = s.split(/ ([+−]) (?![^({]*[)}])/);
  must(all.at(-1) === '…', `続きの印が無い: ${s}`);
  return [0, 2, 4].map((k) => `${k && all[k - 1] === '−' ? '−' : ''}${all[k]}`);
};

export default [
  // n をとても大きくして、近づく先を見る
  ({ raw }) => { const s = maths(raw)[0]; must(s.startsWith('lim_{n→∞} '), s); const f = fnOf(s.slice(10), 'n'); must(near(f(1e8), f(1e9), 1e-6), `近づく先が無い: ${s}`); return f(1e9); },
  // 点の高さが、r, r², r³, r⁴ になっている図
  ({ raw, figs }) => {
    const r = real(maths(raw)[0].split(' = ')[1]);
    return only(figs.map((g) => {
      const said = numbers(g.label).slice(4);
      must(said.length === 4 && g.points.every((p: { at: [number, number] }, k: number) => p.at[0] === k + 1), g.label);
      must(said.every((v, k) => Math.abs(g.points[k].at[1] - v) <= 0.0051), `図と説明が合わない: ${g.label}`);
      return said.every((v, k) => Math.abs(r ** (k + 1) - v) <= 0.0051);
    }));
  },
  // 初めの項 a と、次の項までの比 r から。グラフの点も、和になっているか見る
  ({ raw, fig }) => {
    const [a, b, c] = terms(maths(raw)[0]).map((t) => real(t));
    const r = b / a;
    must(near(b * r, c) && Math.abs(r) < 1, `等比級数ではない: ${raw}`);
    const said = numbers(fig.label).slice(4);
    must(said.every((v, k) => Math.abs((a * (1 - r ** (k + 1))) / (1 - r) - v) <= 0.0051), `図と説明が合わない: ${fig.label}`);
    must(fig.points.every((p: { at: [number, number] }) => near(p.at[1], (a * (1 - r ** p.at[0])) / (1 - r))), '点の高さが和ではない');
    return a / (1 - r);
  },
  // 比が −1 と 1 の間 (端は入らない) になる x を、細かく調べる
  ({ raw, rawOpts }) => {
    const [a, b, c] = terms(maths(raw)[0]).map((t) => fnOf(t));
    must([0.3, 1.7].every((x) => a(x) === 1 && near(b(x) ** 2, c(x))), `等比級数ではない: ${raw}`);
    const at = Array.from({ length: 60 * 24 + 1 }, (_, k) => k / 60 - 12);
    return only(rawOpts.map((o) => { const ok = range(o); return at.every((x) => ok(x) === Math.abs(b(x)) < 1 - 1e-9); }));
  },
  // くり返す所を見つけて、9・99 で割る
  ({ raw }) => {
    const digits = /0\.(\d+)…/.exec(raw)![1];
    const p = [1, 2, 3].find((k) => [...digits].every((d, j) => d === digits[j % k]))!;
    must(digits.length >= p * 3, `くり返しが見えない: ${raw}`);
    return Number(digits.slice(0, p)) / (10 ** p - 1);
  },
] satisfies Solve[];
