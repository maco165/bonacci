import { numbers, type Solve } from '../check';

/** 1 cm³ の立方体の、何個分か */
const CUBES: Record<string, number> = { 'cm³': 1, L: 10 * 10 * 10, 'm³': 100 * 100 * 100 };
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

export default [
  // 1 段の数を数えて、段の数だけ足す
  ({ fig }) => {
    const [edge, one, wide, deep, high] = numbers(fig.label);
    if (edge !== 1 || one !== 1 || fig.size.join() !== [wide, deep, high].join()) throw new Error(`図と説明がちがう: ${fig.label}`);
    return upTo(high).reduce((sum) => sum + wide * deep, 0);
  },
  ({ ask, fig }) => {
    const unit = /体積は何 (c?m)³/.exec(ask)![1];
    const box = /^たて (\d+) (c?m)、横 (\d+) (c?m)、高さ (\d+) (c?m) の直方体$/.exec(fig.label);
    const cube = /^1 辺が (\d+) (c?m) の立方体$/.exec(fig.label);
    if (box && !ask.includes('立方体') && [box[2], box[4], box[6]].every((u) => u === unit)) return Number(box[1]) * Number(box[3]) * Number(box[5]);
    if (cube && ask.startsWith(cube[0]) && cube[2] === unit) return Number(cube[1]) ** 3;
    throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
  },
  ({ ask, nums: [n] }) => { const [, from, to] = /^[\d.]+ (\S+) は何 (\S+)？$/.exec(ask)!; return Math.round(n * CUBES[from]) / CUBES[to]; },
  // 前の面を 1 cm² ずつ見て、L 字の中にあるものを数え、奥行きの分だけ重ねる
  ({ fig }) => {
    const [, deep, bottom, left, top, right] = [0, ...numbers(fig.label)];
    if (!(top < bottom && right < left)) throw new Error(`L 字になっていない: ${fig.label}`);
    return upTo(bottom).reduce((sum, x) => sum + upTo(left).filter((y) => x < top || y < right).length, 0) * deep;
  },
  // 1 cm の深さに入る水の量で、入れた水の量を割る
  ({ nums: [d, w, water] }) => Math.round(water * CUBES.L) / (d * w),
] satisfies Solve[];
