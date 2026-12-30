import { numbers, type Solve } from '../check';

/** 筆算の説明「筆算。705、− 417」から、上の数・下の数・ひき算か */
const column = (label: string) => { const [a, b, below] = numbers(label); return { a, b, below, right: label.includes('−') ? a - b : a + b }; };

export default [
  ({ fig }) => { const { a, b } = column(fig.label); return a + b; },
  ({ fig }) => { const { a, b } = column(fig.label); return a - b; },
  ({ nums: [price, paid] }) => paid - price,
  ({ raw, nums: [a, b, c, near] }) => {
    // 「397 を 400 と見る」の数が、式の 2 つ目の数と合い、3 までの差に収まるか
    if (b !== c || near % 100 || Math.abs(near - c) > 3) throw new Error(`見方が合わない: ${raw}`);
    return raw.includes('−') ? a - b : a + b;
  },
  ({ fig }) => {
    const { right, below } = column(fig.label);
    if (right === below) throw new Error('まちがっていない筆算');
    return right;
  },
] satisfies Solve[];
