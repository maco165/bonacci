import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const add = (n: number, times: number) => Array.from({ length: times }, () => n).reduce((a, b) => a + b, 0);

export default [
  ({ ask, nums: [each, rows], fig }) => {
    const [down, across] = numbers(fig.label);
    if (down !== rows || across !== each) throw new Error(`問いと図の並び方がちがう: ${ask} ${fig.label}`);
    return add(each, rows);
  },
  // 1 皿の数を、皿の数だけ足す
  ({ ask, nums: [, each, plates, a, b], opts }) => {
    if (a !== each || b !== plates) throw new Error(`式が、1 つ分の数 × いくつ分 になっていない: ${ask}`);
    return only(ask, opts.map((o) => { const terms = o.split(' + ').map(Number); return terms.length === plates && terms.every((t) => t === each); }));
  },
  ({ ask, nums: [a, b, c, d] }) => {
    if (ask.includes('より、いくつ大きい')) return add(a, b) - add(c, d);
    if (!/(= \d+ × □ です|と \d+ × □ は、答えが同じです)/.test(ask) || add(a, b) % c) throw new Error(ask);
    return add(a, b) / c;
  },
  ({ ask, nums: [a, b, ab, c, d] }) => {
    if (add(a, b) !== ab) throw new Error(`問いの式がまちがっている: ${ask}`);
    return add(c, d);
  },
  ({ fig }) => {
    const [r1, w1, r2, w2] = numbers(fig.label);
    const sum = add(w1, r1) + add(w2, r2);
    if (sum !== fig.at.length) throw new Error(`説明と図の数がちがう: ${fig.label}`);
    return sum;
  },
] satisfies Solve[];
