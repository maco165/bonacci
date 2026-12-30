import { numbers, type Solve } from '../check';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** 数えたままの分子と分母。約分は小学 5 年なので、約分しないと打てない答えになっていないかも見る */
const count = (a: number, b: number) => {
  if (a >= b || gcd(a, b) !== 1) throw new Error(`${a}/${b} は、数えたままでは答えにならない`);
  return a / b;
};
const value = (s: string) => { const [a, b = 1] = s.split('/').map(Number); return a / b; };

export default [
  // 「1 m: 全体を 7 等分した 6 個分」
  ({ fig }) => { const [whole, parts, colored] = numbers(fig.label); if (whole !== 1) throw new Error('1 m ではない'); return count(colored, parts); },
  // 「0 から右へ 7 目もり。0 から 1 までは 8 目もり」
  ({ fig }) => {
    const at = fig.points[0][0];
    const [from, ticks, zero, one, all] = numbers(fig.fmt(at));
    if (from !== 0 || zero !== 0 || one !== 1 || Math.abs(ticks / all - at) > 1e-9 || Math.abs(fig.step * all - 1) > 1e-9) throw new Error('説明と、点の場所が合わない');
    return count(ticks, all);
  },
  ({ ask, nums }) => {
    if (!ask.includes('何個')) { const [one, parts, k] = nums; if (one !== 1) throw new Error('1 つ分ではない'); return count(k, parts); }
    if (nums.length === 3) return nums[2]; // 1 は、1/6 を 6 個
    const [a, b, one, parts] = nums;
    if (b !== parts || one !== 1) throw new Error(`分母がちがう: ${ask}`);
    return a;
  },
  ({ ask, nums }) => {
    if (ask.startsWith('1 −')) { const [, a, b] = nums; return count(b - a, b); }
    const [a, b, c, d] = nums;
    if (b !== d) throw new Error(`分母がちがう: ${ask}`);
    return count(ask.includes('−') ? a - c : a + c, b);
  },
  ({ ask, opts }) => {
    const all = opts.map(value);
    const want = ask.includes('大きい') ? Math.max(...all) : Math.min(...all);
    if (all.filter((v) => v === want).length !== 1) throw new Error(`1 つに決まらない: ${opts}`);
    return all.indexOf(want);
  },
] satisfies Solve[];
