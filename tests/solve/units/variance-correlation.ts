import { numbers, type Solve } from '../check';

const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / list.length;
/** 分散は、2 乗の平均 − 平均の 2 乗 でも出せる */
const variance = (list: number[]) => mean(list.map((v) => v * v)) - mean(list) ** 2;
const relation = (points: [number, number][]) => {
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  return (mean(points.map(([x, y]) => x * y)) - mean(xs) * mean(ys)) / Math.sqrt(variance(xs) * variance(ys));
};

export default [
  // 「3点 が 2 個」を、3, 3 に戻す
  ({ fig, nums: [people] }) => {
    const all = [...fig.label.matchAll(/(\d+)点 が (\d+) 個/g)].flatMap((m) => Array<number>(Number(m[2])).fill(Number(m[1])));
    if (all.length !== people) throw new Error(`人数が合わない: ${fig.label}`);
    return variance(all);
  },
  ({ nums }) => Math.sqrt(variance(nums)),
  // 点の座標から計算して、いちばん近い選択肢
  ({ fig, opts }) => {
    const r = relation(fig.points);
    const off = opts.map((o) => Math.abs(numbers(o)[0] - r));
    return off.indexOf(Math.min(...off));
  },
  ({ ask, fig }) => {
    const [, q1, , q3, max] = fig.rows[0].five as number[];
    const edge = q3 + 1.5 * (q3 - q1);
    return ask.includes('いくつより') ? edge : max > edge ? '外れ値' : '外れ値ではない';
  },
  // 相関だけからは、どちらが原因かは決まらない
  ({ ask, nums: [sx, sy, both] }) => (ask.includes('共分散') ? both / (sx * sy) : '2 つは、いっしょに増える傾向がある'),
] satisfies Solve[];
