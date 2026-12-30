import type { Solve } from '../check';
import { alike, maths, must, near, only, quadratic, rule } from './lib/calc';

export default [
  // 3 次式の値を 3 か所で調べて、係数を決める
  ({ raw }) => {
    const f = rule(maths(raw)[0]);
    const [c, b] = [f(0), (f(1) + f(-1)) / 2 - f(0)];
    const a = (f(1) - f(-1)) / 2 - 1;
    must([2, 3, -4].every((x) => near(f(x), x ** 3 + b * x * x + a * x + c)), raw);
    return [b, a, c];
  },
  // 図のいちばん下の段から、次の段を作る。a^{n−k}b^k の係数は、次の段の k 番目 (0 から数える)
  ({ raw, fig }) => {
    const [upto, target, wanted] = maths(raw);
    const rows = fig.label.split('。')[1].split('、').map((s) => s.split(' ').map(Number));
    // 図の段が、本当に (1 + x) の 0 乗からの係数か。x = 1000 なら、値から係数が 1 通りに決まる
    must(upto === `(a + b)^${rows.length - 1}` && rows.every((row, m) => row.reduce((s, v, k) => s + v * 1000 ** k, 0) === 1001 ** m), fig.label);
    const last = rows.at(-1)!;
    const next = [1, ...last.slice(1).map((v, i) => v + last[i]), 1];
    const [, second, n] = /^\([ax] \+ (b|\d+)\)\^(\d)$/.exec(target)!;
    must(next.length === Number(n) + 1, `図の段と、問いの指数が合わない: ${raw}`);
    const first = Number(/^[ax](?:\^(\d))?/.exec(wanted)![1] ?? 1);
    const k = Number(n) - first;
    return next[k] * (second === 'b' ? 1 : Number(second) ** k);
  },
  // 1 次式 x − r で割る。商の定数は b + ar、余りは x = r の値
  ({ raw }) => {
    const [, up, down] = /^\((.+)\) ÷ \((.+)\)$/.exec(maths(raw)[0])!;
    const f = rule(up);
    const [a, b] = quadratic(f);
    const r = -rule(down)(0);
    const [q, rest] = [b + a * r, f(r)];
    must([1, 4, -3].every((x) => near(f(x), (a * x + q) * (x - r) + rest)), raw);
    return [q, rest];
  },
  // 値がいつも同じ式は、1 つだけ
  ({ raw, rawOpts }) => only(rawOpts.map((o) => alike(rule(maths(raw)[0]), rule(maths(o)[0])))),
  // 相加平均と相乗平均: x + y ≥ 2√(xy)
  ({ ask, nums: [s], fig }) => {
    must(fig.label.endsWith(`面積 ${s} の長方形`), fig.label);
    const root = Math.sqrt(s);
    must([0.3, 0.9, 1.1, 4].every((k) => k * root + s / (k * root) > 2 * root), 'もっと短くできる');
    return ask.includes('まわりの長さ') ? 4 * root : 2 * root;
  },
] satisfies Solve[];
