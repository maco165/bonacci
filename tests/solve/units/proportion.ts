import { numbers, type Solve } from '../check';

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const both = (a: number, b: number) => (same(a, b) ? a : NaN);

export default [
  // 「？」の無い列から 1 あたりの量を出し、ほかの列も同じかを見てから使う
  ({ fig }) => {
    const [xs, ys] = (fig.rows as (string | number)[][]).map((row) => row.slice(1));
    const full = xs.flatMap((x, i) => (typeof x === 'number' && typeof ys[i] === 'number' ? [(ys[i] as number) / x] : []));
    const at = ys.indexOf('？');
    return full.length > 1 && full.every((k) => same(k, full[0])) ? full[0] * (xs[at] as number) : NaN;
  },
  // 説明にある点から 1 あたりの量を出し、描かれた線の高さとも比べる
  ({ ask, fig }) => {
    const [zero, x, y] = numbers(fig.label);
    const line: (x: number) => number = fig.curves[0].f;
    const [, across] = /横は(\S+)/.exec(fig.label)!;
    const [, name, given] = /。(\S+?)が ([\d.]+) \S+ ?のとき/.exec(ask)!;
    if (zero !== 0 || !same(line(0), 0) || !same(line(x), y)) return NaN;
    if (+given === (name === across ? x : y)) return NaN; // 説明の点が、そのまま答えになっている
    return name === across ? both((y / x) * +given, line(+given)) : both(+given / (y / x), +given / line(1));
  },
  ({ ask }) => { const k = Number(/y = ([\d.]+) × x/.exec(ask)![1]); return (x) => k * x; },
  // 横 × 縦が、いつも問いの数になるグラフ
  ({ nums: [all], figs }) => {
    const hit = figs.flatMap((f, i) => ([1.5, 2, 3, 4, 6, 8, 10].every((x) => same(x * f.curves[0].f(x), all)) ? [i] : []));
    return hit.length === 1 ? hit[0] : NaN;
  },
  // 重さは個数に比例。日数と時間は、全体の量を先に出して割る
  ({ ask, nums }) => (ask.includes('重さ') ? nums[2] / (nums[1] / nums[0]) : (nums[1] * nums[2]) / nums[4]),
] satisfies Solve[];
