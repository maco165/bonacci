import { numbers, type Solve } from '../check';

const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);
/** 描かれた底面の、頂点の位置から出した面積 */
const area = (at: [number, number][]) => Math.abs(at.reduce((sum, [x, y], i) => { const [p, q] = at[(i + 1) % at.length]; return sum + x * q - p * y; }, 0)) / 2;

export default [
  ({ fig, nums: [base, high] }) => { const [s, h] = numbers(fig.label); return both(base * high, s * h); },
  // 底面積を公式で出し、描かれた図の面積とも比べる
  ({ ask, fig, nums: [high] }) => {
    const [a, b, c] = numbers(fig.label);
    const kind = /底面が(.+?)で/.exec(ask)![1];
    if (!fig.label.startsWith(`底面の${kind}`) || fig.h !== high) return NaN;
    return both(kind === '台形' ? ((a + b) * c) / 2 : kind === '平行四辺形' ? a * b : kind.endsWith('三角形') ? (a * b) / 2 : NaN, area(fig.at)) * high;
  },
  ({ ask, fig, nums: [, v, high] }) => {
    const r = ask.includes('直径') ? v / 2 : v;
    const [w, h] = numbers(fig.label);
    return both(r * r * 3.14 * high, (fig.label.includes('直径') ? w / 2 : w) ** 2 * 3.14 * h);
  },
  // 左の細長い長方形と、右上の長方形に分ける
  ({ fig, nums: [high] }) => { const [tall, wide, left, right] = numbers(fig.label); return fig.h === high ? both(left * tall + (wide - left) * right, area(fig.at)) * high : NaN; },
  // 1 L は 1000 cm³。深さ = 体積 ÷ 底面積
  ({ nums: [base, litre] }) => (litre * 1000) / base,
] satisfies Solve[];
