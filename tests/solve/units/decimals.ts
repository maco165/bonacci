import { numbers, type Solve } from '../check';

/** 0.8 か 4/10 を、数にする */
const value = (s: string) => { const [a, b = 1] = s.split('/').map(Number); return a / b; };

export default [
  // 「1 L のますに 0.8 L」が並ぶ。1 目もりの大きさは、足さない
  ({ fig }) => {
    const [, each, waters] = /^1 L のます。1 つは (\d+) 目もり。(.+)$/.exec(fig.label)!;
    return waters.split('、').reduce((sum, water) => sum + (water === 'いっぱい' ? Number(each) : Number(/^下から (\d) 目もり$/.exec(water)![1])), 0) / Number(each);
  },
  // 数直線の説明は「4 から右へ 16 目もり」
  ({ fig }) => {
    const at = fig.points[0][0];
    const [start, ticks] = numbers(fig.fmt(at));
    const v = start + ticks * fig.step;
    if (Math.abs(v - at) > 1e-9 || start !== fig.from || v > fig.to) throw new Error(`説明 ${v} と、点の場所 ${at} が合わない`);
    return v;
  },
  ({ ask, nums: [a, b] }) => (ask.includes('何個') ? a / b : a * b),
  ({ ask, nums: [a, b] }) => {
    if (!ask.includes('残り')) return a + b;
    if (b > a) throw new Error(`引けない: ${ask}`);
    return a - b;
  },
  ({ opts }) => {
    const most = Math.max(...opts.map(value));
    if (opts.filter((o) => value(o) === most).length !== 1) throw new Error(`いちばん大きい数が 1 つに決まらない: ${opts}`);
    return opts.findIndex((o) => value(o) === most);
  },
] satisfies Solve[];
