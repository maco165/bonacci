import { type Solve } from '../check';

/** 時計の説明から、0 時からの分を読む。「短い針は 8 と 9 の間、長い針は 10 から 3 目もり進んだ所」は 8 時 53 分 */
const clocks = (label: string) => [...label.matchAll(/短い針は (\d+)(?: と (\d+) の間)?、長い針は (\d+)(?: から (\d) 目もり進んだ所)?/g)].map(([, h, next, long, more = 0]) => {
  const m = (Number(long) % 12) * 5 + Number(more);
  if (m === 0 ? next : Number(next) !== (Number(h) % 12) + 1) throw new Error(`2 本の針が合わない: ${label}`);
  return Number(h) * 60 + m;
});
/** 何時何分。12 時を過ぎて 1 時か 13 時か決まらない問いは、出てはいけない */
const time = (t: number) => { if (t < 60 || t >= 13 * 60) throw new Error(`${t} 分は、時刻の言い方が 1 つに決まらない`); return [Math.floor(t / 60), t % 60]; };

export default [
  ({ ask, nums }) => (ask.includes('何分何秒') ? [Math.floor(nums[0] / 60), nums[0] % 60] : nums[0] * 60 + nums[1]),
  ({ nums: [later], fig }) => { const [at, ...rest] = clocks(fig.label); if (rest.length) throw new Error(fig.label); return time(at + later); },
  ({ fig }) => { const [from, to, ...rest] = clocks(fig.label); if (rest.length || to <= from) throw new Error(fig.label); return to - from; },
  ({ nums }) => { if (nums.length !== 2) throw new Error('時間が 2 つではない'); const all = nums[0] + nums[1]; return [Math.floor(all / 60), all % 60]; },
  // 着く時刻から、かかる時間だけ戻る
  ({ nums: [takes, h, m] }) => time(h * 60 + m - takes),
] satisfies Solve[];
