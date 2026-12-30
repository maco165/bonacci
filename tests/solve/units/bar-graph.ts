import { numbers, type Asked, type Solve } from '../check';

/** 「棒グラフ。縦の目もりは 0 から 50台、1 目もり 5台。バイク 25、トラック 30」を、目もりと棒に分ける */
const graph = (label: string) => {
  const [, scale, bars] = label.split('。');
  const [from, to, one, tick] = numbers(scale);
  const all = new Map(bars.split('、').map((s) => { const at = s.lastIndexOf(' '); return [s.slice(0, at), Number(s.slice(at + 1))] as const; }));
  if (one !== 1 || [...all.values()].some((v) => v > to || (v - from) % tick)) throw new Error(`棒の先が、目もりの線に無い: ${label}`);
  return { from, tick, all };
};
const read = ({ fig }: Asked, name: string) => {
  const { from, all } = graph(fig.label);
  if (from !== 0 || !all.has(name)) throw new Error(`${name} が読めない: ${fig.label}`);
  return all.get(name)!;
};

export default [
  (q) => read(q, /。(.+?)は何/.exec(q.ask)![1]),
  // 字の付いた目もりのあいだを、線の数で割る
  ({ fig }) => {
    const lines = fig.step / fig.minor;
    if (!Number.isInteger(lines) || fig.step / lines !== graph(fig.label).tick) throw new Error(`線の間が等しくない: ${fig.label}`);
    return fig.step / lines;
  },
  (q) => {
    const [, more, less] = /^(.+)は、(.+)より何/.exec(q.ask)!;
    const rest = read(q, more) - read(q, less);
    if (rest <= 0) throw new Error(`多くない: ${q.ask}`);
    return rest;
  },
  // 「バイク 10 台、トラック 12 台、…」を、書いてある順に
  ({ nums }) => nums,
  // 棒の高さは 2 倍に見える。数も 2 倍かは、目もりの始まりで決まる
  ({ ask, fig, opts }) => {
    const { from, all } = graph(fig.label);
    const [, more, less] = /^(.+)の棒は、(.+)の棒の 2 倍の高さ/.exec(ask)!;
    const [big, small] = [all.get(more)!, all.get(less)!];
    if (big - from !== 2 * (small - from)) throw new Error(`棒の高さが 2 倍ではない: ${fig.label}`);
    const hits = opts.filter((o) => o.startsWith(big === 2 * small ? 'いえる' : 'いえない'));
    if (hits.length !== 1 || (from !== 0) !== hits[0].includes('0 から始まっていない')) throw new Error(`わけが合わない: ${opts}`);
    return hits[0];
  },
] satisfies Solve[];
