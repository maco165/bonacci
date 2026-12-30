import { type Solve } from '../check';

/** 説明「右のけたから順に、五玉 1 と一玉 2、…」から、右のけたを先頭にした数字の並び */
const digits = (label: string) => [...label.matchAll(/五玉 (\d) と一玉 (\d)/g)].map((m) => Number(m[1]) * 5 + Number(m[2]));
const read = (label: string) => digits(label).reduce((sum, d, i) => sum + d * 10 ** i, 0);

/** 玉の動かし方のとおりに、一の位を動かす。無い玉を動かすなら null */
const move = (n: number, how: string) => {
  let [five, one] = [n >= 5 ? 1 : 0, n % 5];
  for (const step of how.split('、')) {
    const k = Number(/一玉を (\d) つ/.exec(step)?.[1] ?? 0);
    const sign = step.includes('入れ') ? 1 : -1;
    if (k) one += sign * k; else if (step.includes('五玉')) five += sign; else return null;
    if (five < 0 || five > 1 || one < 0 || one > 4) return null;
  }
  return five * 5 + one;
};

export default [
  ({ ask, fig }) => { if (!ask.includes('いちばん右のけたが一の位')) throw new Error(ask); return read(fig.label); },
  ({ ask, fig }) => read(fig.label) / (ask.includes('右から 2 番目のけたが一の位') ? 10 : 1),
  ({ nums: [n], figs }) => {
    const hits = figs.flatMap((f, i) => (read(f.label) === n ? [i] : []));
    if (hits.length !== 1) throw new Error(`${n} のそろばんが ${hits.length} 個`);
    return hits[0];
  },
  ({ ask, nums: [n, k], fig, opts }) => {
    if (read(fig.label) !== n) throw new Error('図の数が、問いと合わない');
    const want = ask.includes('引く') ? n - k : n + k;
    const hits = opts.filter((o) => move(n, o) === want);
    if (hits.length !== 1) throw new Error(`${ask}: 合う動かし方が ${hits.length} 個 (${opts})`);
    return hits[0];
  },
  ({ ask, nums: [n, k], fig }) => {
    if (read(fig.label) !== n) throw new Error('図の数が、問いと合わない');
    const [ones, rest] = [n % 10, 10 - k];
    // たし算は、十の位に 1 を入れると 10 − k だけ多い。ひき算は、十の位の 1 を取ると 10 − k だけ足りない
    if (ask.includes('足します')) { if (ones + k < 10 || rest > ones) throw new Error(`くり上がらない: ${ask}`); return rest; }
    if (ones >= k || ones + rest > 9) throw new Error(`くり下がらない: ${ask}`);
    return rest;
  },
] satisfies Solve[];
