import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 針の説明から、時刻を読む。長い針は、数字 1 つ分が 5 分、目もり 1 つ分が 1 分 */
const read = (label: string): [number, number] => {
  const hit = /短い針は (\d+) (ちょうど|を過ぎた所)、長い針は (\d+)( 番目の目もり)?$/.exec(label);
  if (!hit) throw new Error(`針の説明が読めない: ${label}`);
  const minute = hit[4] ? Number(hit[3]) : (Number(hit[3]) % 12) * 5;
  if ((hit[2] === 'ちょうど') !== (minute === 0)) throw new Error(`短い針と長い針が合わない: ${label}`);
  return [Number(hit[1]), minute];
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
