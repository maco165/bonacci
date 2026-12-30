import { type Solve } from '../check';

/** 時計の説明から、0 時からの分を読む。「短い針は 8 を過ぎた所、長い針は 11」は 8 時 55 分 */
const clocks = (label: string) => [...label.matchAll(/短い針は (\d+) (を過ぎた所|ちょうど)、長い針は (\d+)( 番目の目もり)?/g)].map(([, h, how, long, tick]) => {
  const m = tick ? Number(long) : (Number(long) % 12) * 5;
  if ((how === 'ちょうど') !== (m === 0)) throw new Error(`2 本の針が合わない: ${label}`);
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
