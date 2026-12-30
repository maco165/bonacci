import type { Solve } from '../check';

const total = (v: number[]) => v.reduce((a, b) => a + b, 0);
/** 小さい順に並べた真ん中。偶数個なら、真ん中の 2 つの平均 */
const middle = (v: number[]) => { const s = [...v].sort((a, b) => a - b); const h = s.length / 2; return s.length % 2 ? s[Math.floor(h)] : (s[h - 1] + s[h]) / 2; };

export default [
  ({ nums: [n, ...v] }) => (v.length === n ? [total(v) / n, middle(v)] : NaN),
  // いちばん多い値。同じ数の値が 2 つあれば、答えは決まらない
  ({ fig }) => {
    const v: number[] = fig.values;
    const often = (x: number) => v.filter((w) => w === x).length;
    const most = Math.max(...v.map(often));
    const hit = [...new Set(v)].filter((x) => often(x) === most);
    return hit.length === 1 ? hit[0] : NaN;
  },
  // 「3点 が 2 個」を、3 と 3 に戻して並べる
  ({ fig, nums: [n] }) => { const v = [...fig.label.matchAll(/([\d.]+)\D* が (\d+) 個/g)].flatMap(([, x, k]) => Array<number>(+k).fill(+x)); return v.length === n ? middle(v) : NaN; },
  ({ ask, fig, nums }) => {
    const rows = [...fig.label.matchAll(/([\d.]+) 以上 ([\d.]+)\D* 未満 (\d+)/g)].map(([, a, b, k]) => [+a, +b, +k]);
    const edge = nums.at(-1)!;
    if (!rows.some(([a]) => a === edge)) return NaN; // 区切りの途中では、数えられない
    return (total(rows.filter(([a, b]) => (ask.includes('未満の人') ? b <= edge : a >= edge)).map((r) => r[2])) / total(rows.map((r) => r[2]))) * 100;
  },
  // 5 ごとの区切りに、1 つずつ入れて数える
  ({ nums }) => {
    const v = nums.slice(1, 1 + nums[0]);
    const width = nums[1 + nums[0]];
    const first = Math.floor(Math.min(...v) / width);
    const out = Array<number>(Math.floor(Math.max(...v) / width) - first + 1).fill(0);
    for (const x of v) out[Math.floor(x / width) - first]++;
    return out;
  },
] satisfies Solve[];
