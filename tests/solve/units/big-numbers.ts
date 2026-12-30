import { numbers, type Solve } from '../check';

/** 「1 億は、1000 万を…」の数を、万や億の付かない数にする */
const values = (s: string) => [...s.matchAll(/(\d+)(?: (億|万))?/g)].map(([, n, unit]) => Number(n) * (unit === '億' ? 100_000_000 : unit === '万' ? 10_000 : 1));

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
  ({ ask }) => {
    const [a, b] = values(ask);
    return ask.includes('小さい') ? a - b : ask.includes('何個') ? a / b : a * b;
  },
  ({ nums: [a, b, c] }) => (a + b > c ? '>' : a + b < c ? '<' : '='),
] satisfies Solve[];
