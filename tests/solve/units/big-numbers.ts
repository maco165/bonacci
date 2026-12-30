import { numbers, type Solve } from '../check';

export default [
  // カードの説明は「10000 のカードが 5 枚、…」。書いた数 × 枚数を、全部足す
  ({ fig }) => {
    const n = numbers(fig.label);
    let sum = 0;
    for (let i = 0; i < n.length; i += 2) sum += n[i] * n[i + 1];
    return sum;
  },
  // 数直線の説明は「600000 から右へ 1 目もり」。数直線の label は字の間隔なので、fig の値から読む
  ({ fig }) => {
    const at = fig.points[0][0];
    const [start, ticks] = numbers(fig.fmt(at));
    const v = start + ticks * fig.step;
    if (v !== at || start !== fig.from || v > fig.to) throw new Error(`説明 ${v} と、点の場所 ${at} が合わない`);
    return v;
  },
  ({ ask, nums: [a, k] }) => (ask.includes('倍') ? a * k : a / k),
  ({ ask, nums: [a, b] }) => (ask.includes('何個') ? a / b : a * b),
  ({ nums: [a, b, c] }) => (a + b > c ? '>' : a + b < c ? '<' : '='),
] satisfies Solve[];
