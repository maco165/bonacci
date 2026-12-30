import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 針の説明から、時刻を読む。長い針は、数字 1 つ分が 5 分、目もり 1 つ分が 1 分 */
const read = (label: string): [number, number] => {
  const hit = /短い針は (\d+)(?: と (\d+) の間)?、長い針は (\d+)(?: から (\d) 目もり進んだ所)?$/.exec(label);
  if (!hit) throw new Error(`針の説明が読めない: ${label}`);
  const [, h, next, long, more = 0] = hit;
  const minute = (Number(long) % 12) * 5 + Number(more);
  if (minute === 0 ? next : Number(next) !== (Number(h) % 12) + 1) throw new Error(`短い針と長い針が合わない: ${label}`);
  return [Number(h), minute];
};

export default [
  ({ ask, fig }) => {
    const [h, m] = read(fig.label);
    if (m !== 0) throw new Error(`ちょうどの時刻ではない: ${ask}`);
    return h;
  },
  ({ ask, nums, fig }) => {
    if (read(fig.label)[1] !== nums[0] * 5) throw new Error(`問いと図の長い針がちがう: ${ask}`);
    return nums[0] * 5;
  },
  ({ ask, nums, figs }) => only(ask, figs.map((f) => { const [h, m] = read(f.label); return h === nums[0] && m === nums[1]; })),
  ({ fig }) => read(fig.label),
  // 集まる時刻との差。12 時をまたぐときは、近いほうで考える
  ({ ask, nums, fig, opts }) => {
    const [h, m] = read(fig.label);
    const gap = ((((h - nums[0]) * 60 + m + 360) % 720) + 720) % 720 - 360;
    return only(ask, opts.map((o) => {
      const [oh, om = 0] = numbers(o);
      const now = oh === h && om === m;
      if (o.startsWith('間に合う。まだ')) return now && gap < 0;
      if (o.startsWith('遅れた。もう')) return now && gap > 0;
      if (o.startsWith('ちょうど')) return now && gap === 0;
      throw new Error(`知らない選択肢: ${o}`);
    }));
  },
] satisfies Solve[];
