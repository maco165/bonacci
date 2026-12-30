import type { Asked, Solve } from '../check';
import { calc, maths, must, total } from '../j1-calc';

/** 数直線の点。NumLine の label は目もりの字の間隔なので、読み上げの説明は fig.label から取れない */
const marks = ({ fig }: Asked) => { const at = Object.fromEntries((fig.points as [number, string][]).map(([v, name]) => [name, v])); return [at.A, at.B]; };

export default [
  (q) => {
    const { ask, fig } = q;
    const [a, b] = marks(q);
    must(a !== b && [a, b].every((v) => Number.isInteger(v) && v >= fig.from && v <= fig.to), '点が 2 つ、目もりの上にあるか');
    return ask.includes('大きい') ? Math.max(a, b) : Math.min(a, b);
  },
  ({ ask, nums: [limit], fig }) => {
    // −30 から 30 まで、1 つずつ確かめて数える
    const hits = Array.from({ length: 61 }, (_, i) => i - 30).filter((v) => (ask.includes('以下') ? Math.abs(v) <= limit : Math.abs(v) < limit));
    must(ask.includes('以下') !== ask.includes('より小さい') && hits.every((v) => v >= fig.from && v <= fig.to), '数直線の中で数えられるか');
    return hits.length;
  },
  ({ raw }) => calc(maths(raw)[0]),
  ({ raw }) => { const v = calc(maths(raw)[0]); must(Number.isInteger(v), '答えが整数か'); return v; },
  ({ nums, fig }) => {
    const gaps = (fig.rows[0] as string[]).slice(1).map((s) => { must(/^([+−]\d+|0)$/.test(s), `符号の付いた数か ${s}`); return Number(s.replace('−', '-')); });
    must(gaps.length === 4 && nums[2] === 4, '4 日分あるか');
    return nums[1] + total(gaps) / 4;
  },
] satisfies Solve[];
