import { type Solve } from '../check';
import { must, near, theOne, total } from '../j1-calc';

type Line = { name?: string; values: number[] };
/** 何回も投げたあとの割合。終わりの 3 つ (600 回から先) の平均 */
const settled = ({ values }: Line) => {
  const late = values.slice(-3);
  must(Math.max(...late) - Math.min(...late) <= 0.05, '終わりのほうで、落ち着いているか');
  return total(late) / 3;
};
/** 表と裏が同じように出るコインを n 回投げて、同じ面が k 回以上出る確率 */
const luck = (n: number, k: number) => {
  let [ways, sum] = [1, 0];
  for (let i = 0; i <= n; i++) { if (i >= k) sum += ways; ways = (ways * (n - i)) / (i + 1); }
  return sum / 2 ** n;
};

export default [
  ({ nums: [times, hits] }) => { must(hits <= times, '投げた回数より多くないか'); return hits / times; },
  ({ opts, fig }) => {
    must(near(fig.x.at(-1), 1000), '最後が 1000 回か');
    const p = settled(fig.series[0]);
    return theOne(opts, (o) => Math.abs(Number(o) - p) < 0.03);
  },
  ({ opts, fig }) => {
    const [a, b] = (fig.series as Line[]).map(settled);
    must(Math.abs(a - b) > 0.05, 'ちがいが読み取れるか');
    return opts.indexOf(a > b ? 'A' : 'B');
  },
  ({ nums: [p, times] }) => { const v = Math.round(p * times * 1e6) / 1e6; must(Number.isInteger(v), '答えが、きりのよい回数か'); return v; },
  ({ ask, nums: [times, hits], opts }) => {
    // 公平なコインでも、どちらかの面がこれくらいかたよることは、20 回に 1 回より多い。だから、出やすいとは決められない
    must(hits > times / 2 && 2 * luck(times, hits) > 0.05, 'かたよりが、偶然で説明できるくらいか');
    const side = /(表|裏)が \d+ 回出ました/.exec(ask)![1];
    return opts.indexOf(`${times} 回だけでは、${side}が出やすいとは決められない`);
  },
] satisfies Solve[];
