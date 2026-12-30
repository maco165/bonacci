import { numbers, type Asked, type Solve } from '../check';
import { must, near, theOne, total } from '../j1-calc';

/** 階級: [以上, 未満, 度数] */
type Class = [from: number, to: number, count: number];
/** ヒストグラムの説明から、階級を並べる。となりとすき間なく続き、幅がそろっているかを見る */
const classes = (label: string): Class[] => {
  const all = [...label.matchAll(/([\d.]+) 以上 ([\d.]+)[^\d]* 未満 (\d+)/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])] as Class);
  must(all.length >= 3 && all.every(([a, b], i) => near(b - a, all[0][1] - all[0][0]) && (i === 0 || a === all[i - 1][1])), '階級が続いているか');
  return all;
};
/** 「15〜20」を、以上と未満にする */
const span = (s: string) => numbers(s.replace('〜', ' から '));
/** limit 未満の階級だけを足す。limit は、階級の境目でなければならない */
const below = (all: Class[], limit: number) => { must(all.some(([, to]) => to === limit), `${limit} が階級の境目か`); return total(all.filter(([, to]) => to <= limit).map((c) => c[2])); };
const limitOf = ({ ask }: Asked) => Number(/([\d.]+) \S+? ?(未満|以上)の(人|累積)/.exec(ask)![1]);

export default [
  ({ ask, fig }) => {
    const all = classes(fig.label);
    const [from, to] = numbers(/階級の幅と、(.+)の階級/.exec(ask)![1]);
    const hit = all[theOne(all, (c) => c[0] === from && c[1] === to)];
    return [hit[1] - hit[0], hit[2]];
  },
  ({ ask, nums, fig }) => {
    if (ask.includes('範囲')) {
      // ドットプロットの点を 1 人ずつに戻し、どの 2 人の差がいちばん大きいかを見る
      const people = [...fig.label.matchAll(/(\d+) ?点 ?が (\d+) 個/g)].flatMap((m) => Array<number>(Number(m[2])).fill(Number(m[1])));
      must(people.length === nums[0], '点の数が、人数と同じか');
      return Math.max(...people.flatMap((a) => people.map((b) => a - b)));
    }
    const all = classes(fig.label);
    const most = Math.max(...all.map((c) => c[2]));
    const [from, to] = all[theOne(all, (c) => c[2] === most)];
    return (from + to) / 2; // 階級値は、階級の真ん中の値
  },
  (q) => below(classes(q.fig.label), limitOf(q)),
  (q) => {
    const rows = q.fig.rows as [string, number, string][];
    const body = rows.slice(0, -1).map(([name, count, share]) => ({ all: [...span(name), count] as Class, share }));
    const sum = total(body.map((b) => b.all[2]));
    must(rows.at(-1)![0] === '計' && rows.at(-1)![1] === sum && Number(rows.at(-1)![2]) === 1, '計が、度数の和か');
    const blank = theOne(body, (b) => b.share === 'ア');
    // 書いてある相対度数が、度数 ÷ 計 と、ぴったり同じか (丸めていれば、累積の答えが 2 通りになる)
    must(body.every((b, i) => i === blank || near(Number(b.share), b.all[2] / sum)), '相対度数が、割り切れているか');
    const [share, upTo] = [body[blank].all[2] / sum, below(body.map((b) => b.all), limitOf(q)) / sum];
    must([share, upTo].every((v) => near(v * 100, Math.round(v * 100))), '答えが、小数第 2 位までか');
    return [share, upTo];
  },
  (q) => {
    const { nums, opts, fig } = q;
    const limit = limitOf(q);
    const from = (fig.x as string[]).map((s) => span(s)[0]);
    must(from.includes(limit), '階級の境目か');
    const heads = nums.slice(0, 4); // 1 組、人数、2 組、人数
    const share = (fig.series as { name: string; values: number[] }[]).map((s, i) => {
      must(s.name === `${i + 1} 組` && near(total(s.values), 1), '相対度数の合計が 1 か');
      must(s.values.every((v) => near(v * heads[i * 2 + 1], Math.round(v * heads[i * 2 + 1]))), '人数が整数になるか');
      return total(s.values.filter((_, k) => from[k] >= limit));
    });
    must(!near(share[0], share[1]), '割合がちがうか');
    return opts.indexOf(share[0] > share[1] ? '1 組' : '2 組');
  },
] satisfies Solve[];
