import { numbers, type Solve } from '../check';
import { alike, fnOf, maths, must, near, only, real, slope } from './lib/m3c';

/** 選択肢のうち、どの x でも接線の傾きと同じになるもの */
const derivative: Solve = ({ raw, rawOpts }) => { const f = fnOf(maths(raw)[0]); return only(rawOpts.map((o) => alike(fnOf(maths(o)[0]), (x) => slope(f, x)))); };

export default [
  derivative,
  derivative,
  ({ raw }) => { const [f, at] = maths(raw); return slope(fnOf(f), real(/^f′\((.+)\)$/.exec(at)![1])); },
  // その高さになる点で、傾きを求める
  ({ raw, fig }) => {
    const f = fnOf(maths(raw)[0]);
    const high = numbers(fig.label).at(-1)!;
    must(raw.includes(`高さが ${high} の点 P`), `図と問いの高さがちがう: ${raw} ${fig.label}`);
    const [x, y] = fig.points[0].at;
    must(near(y, high) && near(f(x), high) && [-1, 0.5].every((v) => near(fig.curves[0].f(v), f(v))), `図が、式のグラフではない: ${raw}`);
    return slope(f, x);
  },
  // f′(x) は a の 1 次式になる。a = 0 と a = 1 のときの値から、合う a を出す
  ({ raw }) => {
    const [f, want] = maths(raw);
    const [, at, v] = /^f′\((.+)\) = (.+)$/.exec(want)!;
    const [x, goal] = [real(at), real(v)];
    const of = (a: number) => slope((u) => real(f.split(' = ')[1], { x: u, a }), x);
    return (goal - of(0)) / (of(1) - of(0));
  },
] satisfies Solve[];
