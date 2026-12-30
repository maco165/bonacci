import { numbers, type Solve } from '../check';

/** 筆算の説明「筆算。705、− 417」から、上の数・下の数・ひき算か */
const column = (label: string) => { const [a, b, below] = numbers(label); return { a, b, below, right: label.includes('−') ? a - b : a + b }; };

export default [
  ({ fig }) => { const { a, b } = column(fig.label); return a + b; },
  ({ fig }) => { const { a, b } = column(fig.label); return a - b; },
  ({ nums: [price, paid] }) => paid - price,
  ({ raw, opts, nums: [a, b, c, near] }) => {
    const calc = (p: number, q: number) => (raw.includes('−') ? p - q : p + q);
    if (opts.length) {
      // 本当の答えに、いちばん近い数。何百と見て計算しても、同じ数になるか
      const byGap = opts.map((o) => ({ o, gap: Math.abs(Number(o) - calc(a, b)) })).sort((p, q) => p.gap - q.gap);
      const [about, bout] = [a, b].map((v) => Math.round(v / 100) * 100);
      if (byGap[0].gap === byGap[1].gap || Number(byGap[0].o) !== calc(about, bout)) throw new Error(`1 つに決まらない: ${raw} ${opts}`);
      return byGap[0].o;
    }
    // 「397 を 400 と見る」の数が、式の 2 つ目の数と合い、3 までの差に収まるか
    if (b !== c || near % 100 || Math.abs(near - c) > 3) throw new Error(`見方が合わない: ${raw}`);
    return calc(a, b);
  },
  ({ fig }) => {
    const { right, below } = column(fig.label);
    if (right === below) throw new Error('まちがっていない筆算');
    return right;
  },
] satisfies Solve[];
