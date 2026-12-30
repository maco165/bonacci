import type { Shown } from '../asked';
import type { Solve } from '../check';
import { maths, must, numbers, only } from './lib/m3c';

type Grid = number[][];
/** 「[23 26; 7 8]」を、行の並びにする */
const grid = (s: string): Grid => /\[([^\]]+)\]/.exec(s)![1].split('; ').map((row) => row.split(' ').map((v) => numbers(v)[0]));
/** 「点 A、B、C を線でつないだ図。線は AB、BC」を、つながりの表にする */
const net = (fig: Shown) => {
  const [, names, lines] = /^点 (.+) を線でつないだ図。線は (.+)$/.exec(fig.label)!;
  const at = names.split('、');
  const edges = lines.split('、').map((s) => [...s].map((c) => at.indexOf(c)));
  must(at.length === fig.size && edges.every(([p, q]) => p >= 0 && q >= 0 && p !== q) && edges.join(' ') === fig.edges.join(' '), `図と説明が合わない: ${fig.label}`);
  must(new Set(edges.map((e) => [...e].sort().join())).size === edges.length, '同じ線が 2 本ある');
  return { at, table: at.map((_, p) => at.map((__, q): number => (edges.some((e) => e.includes(p) && e.includes(q) && p !== q) ? 1 : 0))) };
};
const product = (a: Grid, b: Grid): Grid => a.map((row) => b[0].map((_, k) => row.reduce((s, v, j) => s + v * b[j][k], 0)));

export default [
  ({ fig }) => net(fig).table.filter((row) => row.reduce((s, v) => s + v, 0) % 2).length,
  ({ fig, rawOpts }) => { const { table } = net(fig); return only(rawOpts.map((o) => JSON.stringify(grid(o)) === JSON.stringify(table))); },
  ({ raw }) => {
    const [a, b] = maths(raw).map(grid);
    const [, shop, item] = /2 か月で、([PQ]) 店の(パン|牛乳)は何個/.exec(raw)!;
    const [r, c] = [shop === 'P' ? 0 : 1, item === 'パン' ? 0 : 1];
    return a[r][c] + b[r][c];
  },
  ({ raw }) => { const [a, b] = maths(raw).map(grid); return product(a, b).flat(); },
  // 途中の点ごとに、行ける道を数える
  ({ raw, fig }) => {
    if (raw.includes('町')) {
      const [px, xq, py, yq] = numbers(fig.label.replace('4 つの町', ''));
      return px * xq + py * yq;
    }
    const { at, table } = net(fig);
    const [, from, to] = /グラフで、([A-E]) から ([A-E]) へ、線をちょうど 2 本/.exec(raw)!;
    return product(table, table)[at.indexOf(from)][at.indexOf(to)];
  },
] satisfies Solve[];
