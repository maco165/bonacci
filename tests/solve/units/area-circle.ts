import { numbers, type Solve } from '../check';

const PI = 3.14;
const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);
const disk = (r: number) => r * r * PI;

export default [
  ({ fig }) => { const [v] = numbers(fig.label); return disk(fig.label.startsWith('直径') ? v / 2 : v); },
  // 長方形の横は、円周の半分
  ({ fig, nums: [r] }) => both((r * 2 * PI) / 2, numbers(fig.label)[1] * PI),
  ({ fig, nums: [, r, a, b] }) => { const [s, all, some] = numbers(fig.label); return both((disk(r) * a) / b, (disk(s) / all) * some); },
  // 大きい形 − 切り取った形
  ({ fig }) => {
    const v = numbers(fig.label);
    if (fig.label.includes('同じ中心')) return disk(v[0]) - disk(v[1]);
    const [, side, r] = v;
    if (fig.label.includes('ぴったり入る')) return side === r * 2 ? side * side - disk(r) : NaN;
    return fig.label.includes('4 分の 1') && side === r ? side * side - disk(r) / 4 : NaN;
  },
  // 円周 ÷ 3.14 で直径。その半分が半径
  ({ nums: [, around] }) => disk(around / PI / 2),
] satisfies Solve[];
