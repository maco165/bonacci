import { numbers, type Solve } from '../check';

const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export default [
  // a : b = c : d なら、a × d と b × c が等しい
  ({ raw }) => {
    const [a, b, c, d] = /\$(.+?)\$/.exec(raw)![1].split(/ [:=] /);
    return d === 'x' ? (+b * +c) / +a : c === 'x' ? (+a * +d) / +b : NaN;
  },
  ({ nums: [a, b] }) => a / b,
  // 単位をそろえて整数にし、最大公約数で割る
  ({ fig, nums }) => {
    const v = numbers(fig.label);
    if (nums.length && nums.join() !== v.join()) return NaN; // 問題文と図の説明がちがう
    const [p, q] = v.length === 4 ? [v[0] * v[3], v[2] * v[1]] : v.map((x) => Math.round(x * 100));
    return [p / gcd(p, q), q / gcd(p, q)];
  },
  ({ nums: [a, b], opts }) => {
    const hit = opts.filter((o) => { const [c, d] = numbers(o); return a * d === b * c; });
    return hit.length === 1 ? hit[0] : NaN;
  },
  // 1 ます分 = 全体 ÷ ますの数。問題文の比の順番と、帯の説明の両方で確かめる
  ({ ask, fig, nums: [total, p, q] }) => {
    const [, first, second] = /、(\S+?)と(\S+?)[のに]/.exec(ask)!;
    const want = /。(\S+)の分は/.exec(ask)![1];
    const [cells, own] = [/(\d+) ます/.exec(fig.label)![1], new RegExp(`${want}が (\\d+) ます`).exec(fig.label)![1]];
    return both((total / (p + q)) * (want === first ? p : want === second ? q : NaN), (numbers(fig.label)[0] / +cells) * +own);
  },
] satisfies Solve[];
