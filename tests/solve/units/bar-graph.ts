import { numbers, type Asked, type Solve } from '../check';

/** 棒の説明を、名前と値に分ける。「バイク 25」は [25]、「もも 1 組 16・2 組 18」は [16, 18] */
const bars = (text: string) => new Map(text.split('、').map((bar) => {
  const parts = bar.split('・').map((s) => { const at = s.lastIndexOf(' '); return [s.slice(0, at), Number(s.slice(at + 1))] as const; });
  // 2 本ずつのときは、先頭の「もも 1 組」から、棒の名前だけを取る
  return [parts.length > 1 ? parts[0][0].split(' ')[0] : parts[0][0], parts.map((p) => p[1])] as const;
}));
/** 「棒グラフ。縦の目もりは 0 から 50 台、1 目もり 5 台。バイク 25、トラック 30」を、目もりと棒に分ける */
const graph = (label: string) => {
  const [, scale, rest] = label.split('。');
  const [from, to, one, tick] = numbers(scale);
  const all = bars(rest);
  if (one !== 1 || [...all.values()].flat().some((v) => v > to || (v - from) % tick)) throw new Error(`棒の先が、目もりの線に無い: ${label}`);
  return { from, tick, all };
};
const read = ({ fig }: Asked, name: string) => {
  const { from, all } = graph(fig.label);
  if (from !== 0 || all.get(name)?.length !== 1) throw new Error(`${name} が読めない: ${fig.label}`);
  return all.get(name)![0];
};

export default [
  (q) => read(q, /。(.+?)は何/.exec(q.ask)![1]),
  // 「0 から 200 台、100 台ごとに数字があって、その間は 5 目もり」。数字の間を、目もりの数で割る
  ({ fig }) => {
    const [, scale, rest] = fig.label.split('。');
    const [from, to, big, lines] = numbers(scale);
    const tick = big / lines;
    if (/1 目もり \d/.test(scale)) throw new Error(`説明が、答えを言っている: ${fig.label}`);
    if (from !== 0 || to % big || [...bars(rest).values()].flat().some((v) => v > to || v % tick)) throw new Error(`棒の先が、目もりの線に無い: ${fig.label}`);
    return tick;
  },
  (q) => {
    const two = /^(.+)は、(.+)より何/.exec(q.ask);
    if (two) {
      const rest = read(q, two[1]) - read(q, two[2]);
      if (rest <= 0) throw new Error(`多くない: ${q.ask}`);
      return rest;
    }
    // 2 本ずつのグラフ。名前ごとに 2 本の差を出し、いちばん大きいものをさがす
    const gaps = [...graph(q.fig.label).all].map(([name, [a, b]]) => ({ name, gap: Math.abs(a - b) })).sort((a, b) => b.gap - a.gap);
    if (gaps.some((g) => Number.isNaN(g.gap)) || gaps[0].gap === gaps[1].gap) throw new Error(`1 つに決まらない: ${q.fig.label}`);
    if (gaps.length !== q.opts.length || gaps.some((g) => !q.opts.includes(g.name))) throw new Error(`選択肢と、グラフの名前がちがう: ${q.opts}`);
    return gaps[0].name;
  },
  // 表の、聞かれた行を、左から順に
  ({ ask, fig }) => {
    const name = /表です。(.+)の数を、棒グラフに/.exec(ask)![1];
    const rows = (fig.rows as (string | number)[][]).filter((row) => row[0] === name);
    if (rows.length !== 1 || rows[0].length !== fig.head.length) throw new Error(`表に「${name}」の行が、1 つだけ無い: ${JSON.stringify(fig.rows)}`);
    return rows[0].slice(1) as number[];
  },
  // 棒の高さは 2 倍に見える。数も 2 倍かは、目もりの始まりで決まる
  ({ ask, fig, opts }) => {
    const { from, all } = graph(fig.label);
    const [, more, less] = /^(.+)の棒は、(.+)の棒の 2 倍の高さ/.exec(ask)!;
    const [[big], [small]] = [all.get(more)!, all.get(less)!];
    if (big - from !== 2 * (small - from)) throw new Error(`棒の高さが 2 倍ではない: ${fig.label}`);
    const hits = opts.filter((o) => o.startsWith(big === 2 * small ? 'いえる' : 'いえない'));
    if (hits.length !== 1 || (from !== 0) !== hits[0].includes('0 から始まっていない')) throw new Error(`わけが合わない: ${opts}`);
    return hits[0];
  },
] satisfies Solve[];
