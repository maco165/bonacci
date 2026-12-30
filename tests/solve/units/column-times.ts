import { numbers, type Solve } from '../check';

export default [
  ({ fig }) => { const [a, b] = numbers(fig.label); return a * b; },
  // 「80 × 30」か、「1 冊 237 円を 5 冊」
  ({ ask, nums }) => { const [a, b] = ask.includes('円') ? nums.slice(1) : nums; return a * b; },
  // 2 段目は、掛ける数の十の位を掛けたもの
  ({ fig, nums: [, asked] }) => {
    const [a, b, first, second] = numbers(fig.label);
    const [tens, ones] = [Math.floor(b / 10), b % 10];
    if (first !== a * ones || second !== a * tens || second !== asked) throw new Error(`段の数が合わない: ${fig.label}`);
    return a * tens * 10;
  },
  ({ nums: [one, each, count] }) => { if (one !== 1) throw new Error('1 つ分の書き方が変わった'); return each * count; },
  ({ ask, nums: [a, b, c, d, e] }) => {
    if (ask.includes('後ろの 2 つ')) return a * (b * c);
    // 「0 点の所に 6 回」は、1 回分の点 × 回数。式も、その順か
    if (ask.includes('何点')) { if (a !== c || b !== d) throw new Error(`お話と式が合わない: ${ask}`); return a * b; }
    if (a * b !== c || a !== d || Math.abs(b - e) !== 1) throw new Error(`先に書いた式が合わない: ${ask}`);
    return e < b ? c - a : c + a; // 1 つ分だけ、少ないか多い
  },
] satisfies Solve[];
