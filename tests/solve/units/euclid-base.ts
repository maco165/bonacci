import { numbers, type Solve } from '../check';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const divisors = (n: number) => upTo(n).filter((d) => n % d === 0);
/** 両方の約数を全部書き出して、いちばん大きいもの */
const common = (a: number, b: number) => Math.max(...divisors(a).filter((d) => b % d === 0));
/** 大きい方の倍数を順に見て、はじめて小さい方で割り切れるもの */
const multiple = (a: number, b: number) => { let v = Math.max(a, b); while (v % a || v % b) v += Math.max(a, b); return v; };

export default [
  // 右のけたから 1、2、4、8、… の重み
  ({ nums: [bits] }) => [...String(bits)].reverse().reduce((s, d, i) => { if (d !== '0' && d !== '1') throw new Error(`2 進法でない: ${bits}`); return s + Number(d) * 2 ** i; }, 0),
  ({ ask, nums }) => {
    if (ask.includes('最小公倍数')) {
      // 積と最大公約数が合う 2 数を全部さがす。最小公倍数は、どの組でも同じになる
      const all = divisors(nums[1]).map((a) => [a, nums[1] / a]).filter(([a, b]) => common(a, b) === nums[2]).map(([a, b]) => multiple(a, b));
      if (new Set(all).size !== 1) throw new Error(`最小公倍数が 1 つに決まらない: ${ask}`);
      return all[0];
    }
    if (ask.includes('余り')) { const [n, r, , s] = nums; return ((n * 7 + r) * (n * 4 + s)) % n; }
    if (ask.includes('約数')) return divisors(nums[0]).length;
    const [, left, right, n] = /けたの数 (\d*)□(\d*) は、(\d+) の倍数/.exec(ask)!;
    const fits = [0, ...upTo(9)].filter((d) => Number(`${left}${d}${right}`) % Number(n) === 0 && (left || d));
    if (fits.length !== 1) throw new Error(`入る数字が ${fits.length} 個: ${ask}`);
    return fits[0];
  },
  ({ nums: [a, b] }) => common(a, b),
  // 2 の重みを、大きい方から引いていく
  ({ nums: [n] }) => { let rest = n; let s = ''; for (let w = 1024; w >= 1; w /= 2) { if (rest >= w) { rest -= w; s += '1'; } else if (s) s += '0'; } return Number(s); },
  ({ ask, fig }) => { const [a, b] = numbers(fig.label); return ask.includes('しきつめ') ? common(a, b) : multiple(a, b); },
] satisfies Solve[];
