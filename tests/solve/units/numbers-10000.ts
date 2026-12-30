import { type Solve } from '../check';

export default [
  // 100 の板、10 の棒、1 の粒
  ({ fig }) => [...fig.label.matchAll(/(\d+) の(?:板|棒|粒) (\d+) (?:枚|本|個)/g)].reduce((sum, m) => sum + Number(m[1]) * Number(m[2]), 0),
  ({ nums: [a, n, b, m] }) => a * n + b * m,
  // 左の端の数から、目もりを 1 つずつ数えて進む
  ({ fig }) => {
    let [at, ticks] = [fig.from, 0];
    while (at < fig.points[0][0]) { at += fig.step; ticks++; }
    if (at !== fig.points[0][0] || at >= fig.to) throw new Error('ア が、目もりの上に無い');
    return fig.from + fig.step * ticks;
  },
  ({ ask, nums: [a, b] }) => {
    if (/を \d+ 個集めた数は？$/.test(ask)) return a * b;
    if (/を何個集めた数？$/.test(ask) && a % b === 0) return a / b;
    throw new Error(ask);
  },
  // 0 から 9 まで、順に入れてみる
  ({ ask }) => {
    const [, head, tail, right] = /^(\d)□(\d+) > (\d+) です/.exec(ask)!;
    const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => Number(`${head}${k}${tail}`) > Number(right));
    if (d === undefined) throw new Error(`入る数字が無い: ${ask}`);
    return d;
  },
] satisfies Solve[];
