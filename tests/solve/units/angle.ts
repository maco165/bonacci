import { numbers, type Solve } from '../check';

export default [
  // 1 目もりは、数字の間を目もりの数で割った大きさ。もう 1 つの辺は、数字のある目もりから数えて進む
  ({ fig }) => {
    const hit = /数字は (\d+) 度ごとで、その間は (\d+) 目もり。角の 1 つの辺は (\d+)、もう 1 つの辺は (\d+)(?: から (\d+) 目もり進んだ所)?$/.exec(fig.label);
    if (!hit) throw new Error(`分度器の説明が読めない: ${fig.label}`);
    const [every, ticks, from, near, more] = hit.slice(1).map((v) => Number(v ?? 0));
    return near + more * (every / ticks) - from;
  },
  // となりの角と合わせると一直線 (180°)。向かい側は、そのとなりの、またとなり
  ({ fig }) => {
    const one = Number(/1 つは (\d+) 度/.exec(fig.label)![1]);
    if (!/あ はそのとなり、い は \d+ 度の向かい側/.test(fig.label)) throw new Error(fig.label);
    const next = 180 - one;
    return [next, 180 - next];
  },
  ({ fig }) => {
    const over = /反対向きの点線を (\d+) 度こえた所まで/.exec(fig.label);
    if (over) return 180 + Number(over[1]);
    return 360 - Number(/小さいほうの角は (\d+) 度、あ は残りの大きいほうの角/.exec(fig.label)![1]);
  },
  // 1 組の三角じょうぎは、45°・45°・90° と 30°・60°・90°。角は、1 枚ずつから取る
  ({ fig }) => {
    const [a, b] = numbers(fig.label.split('あ は、')[1]);
    const [wide, slim] = [[45, 90], [30, 60, 90]];
    if (!(wide.includes(a) && slim.includes(b)) && !(wide.includes(b) && slim.includes(a))) throw new Error(`1 組の三角じょうぎに無い組: ${fig.label}`);
    return a + b;
  },
  // 1 周は 360°。短い針は 12 時間、長い針は 60 分で 1 周する
  ({ ask, nums: [from, to, hours] }) => {
    if (ask.includes('短い針')) {
      if (((to - from + 12) % 12 || 12) !== hours) throw new Error(`時間が合わない: ${ask}`);
      return (360 / 12) * hours;
    }
    return (360 / 60) * to;
  },
] satisfies Solve[];
