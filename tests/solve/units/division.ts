import { type Solve } from '../check';

/** お話が、わり算で答えの出るものか。同じ数ずつ分ける・同じ数ずつ入れる */
const isShare = (s: string) => /で同じ数ずつ分ける|ずつ.+に入れる/.test(s);

export default [
  // 「56 本を 8 人で分ける」か、「24 枚を 1 人に 6 枚ずつ配る」。1 人の 1 は、計算に使わない
  ({ nums }) => { const [all, by] = nums.filter((v) => v !== 1); return all / by; },
  ({ opts, nums: [a, b] }) => {
    const hits = opts.filter(isShare);
    if (hits.length !== 1) throw new Error(`わり算のお話が ${hits.length} 個`);
    const [x, y] = [...hits[0].matchAll(/\d+/g)].map(Number);
    if (x !== a || y !== b) throw new Error('お話の数が、式と合わない');
    return hits[0];
  },
  // 10 の棒と 1 の粒を、別々に分ける
  ({ fig, nums: [a, b] }) => {
    const [tens, ones] = [Math.floor(fig.n / 10), fig.n % 10];
    if (fig.n !== a || tens % b || ones % b) throw new Error('棒と粒が、別々には分けられない');
    return (tens / b) * 10 + ones / b;
  },
  ({ nums: [a, b] }) => { let left = a; let n = 0; while (left >= b) { left -= b; n++; } return [n, left]; },
  ({ ask, nums }) => {
    if (ask.includes('ある数')) {
      const [by, n, rest] = nums;
      if (rest >= by) throw new Error('あまりが、割る数より大きい');
      return by * n + rest;
    }
    const [all, each] = nums.filter((v) => v !== 1);
    const [n, rest] = [Math.floor(all / each), all % each];
    return ask.includes('全員が座る') && rest ? n + 1 : n; // あまった人にも、長いすが 1 つ要る
  },
] satisfies Solve[];
