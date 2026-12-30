import type { Asked, Solve } from '../check';
import { calc, maths, must, theOne, total } from '../j1-calc';

/** 数直線の点 A と B。「A は −10 から右へ 2 目もり」のように、字のある目もりから数えて読む */
const marks = ({ fig: { label, points } }: Asked) => {
  const [, gap, ticks] = /(\d+) ?ごとに数字があって、その間は (\d+) 目もり/.exec(label)!;
  return ['A', 'B'].map((name) => {
    const [, from, right = '0'] = new RegExp(`${name} は (−?\\d+)(?: から右へ (\\d+) 目もり)?`).exec(label)!;
    const v = Number(from.replace('−', '-')) + (Number(right) * Number(gap)) / Number(ticks);
    must((points as [number, string][]).some(([at, s]) => s === name && at === v), `${name} の読み上げと、かいた点が同じか`);
    return v;
  });
};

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
  ({ ask, raw, rawOpts }) => {
    if (!rawOpts.length) return calc(maths(raw)[0]);
    // a と b に、小さい数を全部の組で入れる。答えが、その数の集まりからはみ出すことがあるかを見る
    const [, set] = /どんな(自然数|整数)/.exec(ask)!;
    const inside = (v: number) => Number.isInteger(v) && (set === '整数' || v > 0);
    const tries = Array.from({ length: 13 }, (_, i) => i - 6).filter((v) => inside(v) && (v !== 0 || !ask.includes('0 でない')));
    const always = rawOpts.map((s) => tries.every((a) => tries.every((b) => inside(calc(maths(s)[0], { a, b })))));
    must(ask.includes(`いつも${set}になる`) !== ask.includes(`${set}にならないことがある`), 'いつもなるものか、ならないことがあるものか');
    return theOne(always, (v) => v === ask.includes('いつも'));
  },
  ({ raw }) => { const v = calc(maths(raw)[0]); must(Number.isInteger(v), '答えが整数か'); return v; },
  ({ nums, fig }) => {
    const gaps = (fig.rows[0] as string[]).slice(1).map((s) => { must(/^([+−]\d+|0)$/.test(s), `符号の付いた数か ${s}`); return Number(s.replace('−', '-')); });
    must(gaps.length === 4 && nums[2] === 4, '4 日分あるか');
    return nums[1] + total(gaps) / 4;
  },
] satisfies Solve[];
