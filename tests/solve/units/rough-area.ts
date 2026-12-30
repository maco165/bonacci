import { numbers, type Asked, type Solve } from '../check';

const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);
/** 図の i 番目の部品が描く線の、囲む面積 */
const inside = (fig: Asked['fig'], i: number) => {
  const d: string = fig.items[i]({ X: (v: number) => v, Y: (v: number) => v, k: 1 }).props.d;
  const p = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map(Number);
  let twice = 0;
  for (let j = 0; j < p.length; j += 2) { const [x, y] = [p[(j + 2) % p.length], p[(j + 3) % p.length]]; twice += p[j] * y - x * p[j + 1]; }
  return Math.abs(twice) / 2;
};

export default [
  ({ fig }) => { const [whole, part] = numbers(fig.label); return whole + part / 2; },
  // 1 ますの面積 × ますの数
  ({ nums: [, , side, whole, half] }) => side * side * (whole + half / 2),
  ({ ask, fig }) => {
    const v = numbers(fig.label);
    const kind = /点線の(.+?)と見ます/.exec(ask)![1];
    if (!fig.label.includes(`点線の${kind}`)) return NaN;
    return kind === '円' ? v[0] * v[0] * 3.14 : kind === '三角形' ? (v[0] * v[1]) / 2 : kind === '平行四辺形' ? v[0] * v[1] : kind === '台形' ? ((v[0] + v[1]) * v[2]) / 2 : NaN;
  },
  // 湖の輪かくと点線の形の面積を図から計算して、差がいちばん小さいものを選ぶ
  ({ figs }) => {
    const gap = figs.map((f) => Math.abs(inside(f, 1) - inside(f, 0)));
    return gap.indexOf(Math.min(...gap));
  },
  // 1 L は 1000 cm³
  ({ fig, nums: [a, b, c] }) => { const [p, q, r] = numbers(fig.label); return both((a * b * c) / 1000, (p * q * r) / 1000); },
] satisfies Solve[];
