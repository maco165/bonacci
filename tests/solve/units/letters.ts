import { numbers, type Solve } from '../check';

/** 式の x に数を入れて計算する */
const at = (s: string, x: number): number => Function('x', `return ${s.replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-')}`)(x);
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const both = (a: number, b: number) => (same(a, b) ? a : NaN);
/** 1、2、3 … と入れて、はじめて合う数 */
const search = (ok: (x: number) => boolean) => { for (let x = 1; x <= 300; x++) if (ok(x)) return x; return NaN; };

export default [
  // x に数を入れて、お話のとおりに計算した答えと、同じ答えになる式をさがす
  ({ ask, nums, opts }) => {
    const x = 36.5;
    const real = ask.includes('同じ数ずつ分けます') ? x / nums[0]
      : ask.includes('ノート') ? x * nums[1] + nums[3]
      : ask.includes('おつり') ? nums[2] - x * nums[1]
      : nums[1] * x; // 1 m の重さが 50 g のはり金が、x m
    const hit = opts.filter((o) => same(at(o, x), real));
    return hit.length === 1 ? hit[0] : NaN;
  },
  // お話のとおりに計算した答えと、式に入れた答え
  ({ nums: [, price, extra, a, b, x] }) => both(price * x + extra, a * x + b),
  // 式に 1 から順に入れた答えと、図の長さから出した答え
  ({ ask, fig }) => {
    const [, left, right] = /(x [×+] \d+) = (\d+)/.exec(ask)!;
    const known = numbers(fig.label);
    const real = fig.label.includes('テープ') ? known[1] - known[0] : fig.label.includes('長方形') ? known[1] / known[0] : Number(right) / 4;
    return both(search((x) => at(left, x) === Number(right)), real);
  },
  // x に数を入れて、まわりの長さ・面積・三角形の面積のどれと同じかを見る
  ({ ask, fig, opts }) => {
    const [x, w] = [7.3, numbers(fig.label)[0]];
    const got = at(/で、(.+) は何を/.exec(ask)![1], x);
    const real: Record<string, number> = { 'まわりの長さ': x + w + x + w, '面積': x * w, '半分に切った三角形の面積': (x * w) / 2 };
    const hit = opts.filter((o) => same(real[o], got));
    return hit.length === 1 ? hit[0] : NaN;
  },
  // 表の 3 つの数も合っているか見てから、1 から順に入れる
  ({ ask, fig, nums }) => {
    const rule = /、(\d+ × x \+ \d+) を/.exec(ask)![1];
    const row = numbers(fig.label).slice(-3);
    return row.every((v, i) => v === at(rule, i + 1)) ? search((x) => at(rule, x) === nums.at(-1)) : NaN;
  },
] satisfies Solve[];
