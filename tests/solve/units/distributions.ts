import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { binomial, moments, normal } from './lib/chance';

const num = (s: string) => Number(s.replace('−', '-'));
/** 文から、くり返す回数と、1 回で起きる確率 */
const trials = (ask: string): [number, number] => {
  const rate = /^(\d+) 回に (\d+) 回の割合で当たるくじを (\d+) 回引いて/.exec(ask) ?? /^(\d+) 本に (\d+) 本入る人が、シュートを (\d+) 本打って/.exec(ask);
  if (rate) return [Number(rate[3]), Number(rate[2]) / Number(rate[1])];
  const [, thing, n] = /^(コイン|さいころ)を (\d+) 回投げて、(?:表|1 の目)が出る回数/.exec(ask)!;
  return [Number(n), thing === 'コイン' ? 1 / 2 : 1 / 6];
};
/** 与えられた P(0 ≤ Z ≤ z) の値を使う、0 から z までの面積。左がわは負。表の値は、小数第 4 位まで正しいことも確かめる */
const table = (ask: string) => {
  const rows = new Map([...ask.matchAll(/P\(0 ≤ Z ≤ ([\d.]+)\) = ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]));
  for (const [z, p] of rows) must(Math.abs(normal(0, z) - p) < 0.00005001, `P(0 ≤ Z ≤ ${z}) = ${p}`);
  return (z: number) => { if (Math.abs(z) === Infinity) return Math.sign(z) / 2; must(rows.has(Math.abs(z)), `${z} の値が無い: ${ask}`); return Math.sign(z) * rows.get(Math.abs(z))!; };
};

export default [
  // 棒の値から、定義のとおりに足す
  ({ ask, fig }) => {
    const bars = fig.label.split('。')[2].split('、').map((s) => s.split(' ').map(num));
    must(fig.data.every(([name, v]: [string, number], i: number) => num(name) === bars[i][0] && v === bars[i][1]) && near(bars.reduce((s, b) => s + b[1], 0), 1), fig.label);
    const [mean, variance] = moments(bars.map((b) => b[0]), bars.map((b) => b[1]));
    return ask.includes('分散は？') ? variance : mean;
  },
  ({ ask, raw }) => {
    const given = /の平均が (\d+)、標準偏差が (\d+) のとき/.exec(ask);
    if (given) {
      const [m, s] = given.slice(1).map(Number);
      const y = (x: number) => calc(maths(raw)[1].replace('X', 'x'), { x });
      return [y(m), Math.abs(y(m + s) - y(m))];
    }
    const chance = binomial(...trials(ask));
    const [mean, variance] = moments(chance.map((_, k) => k), chance);
    return [mean, Math.sqrt(variance)];
  },
  // いちばん起きやすい回数の所が、山の頂上。図の棒の高さも、確率と同じか見る
  ({ ask, figs }) => {
    const chance = binomial(...trials(ask));
    const top = chance.indexOf(Math.max(...chance));
    must(only(figs.map((f) => f.polys.length === chance.length && f.polys.every((p: { at: number[][] }, k: number) => Math.abs(p.at[1][1] - chance[k]) < 1e-9 && near(p.at[0][0] + p.at[2][0], 2 * k)))) === only(figs.map((f) => f.label === `${top} のあたりがいちばん高い、山の形`)), ask);
    return only(figs.map((f) => f.label === `${top} のあたりがいちばん高い、山の形`));
  },
  // 右はしまでの面積から、左はしまでの面積を引く
  ({ ask, fig }) => {
    const area = table(ask);
    const where = /青い所の確率 P\((.+?)\) は？/.exec(ask)![1];
    const [low, high] = where.startsWith('Z ≥ ') ? [num(where.slice(4)), Infinity] : where.startsWith('Z ≤ ') ? [-Infinity, num(where.slice(4))] : where.split(' ≤ Z ≤ ').map(num);
    must(fig.label === `標準正規分布の曲線。${where} の所に色がある` && fig.fill[0].from === Math.max(low, -4) && fig.fill[0].to === Math.min(high, 4), fig.label);
    const p = area(high) - area(low);
    must(Math.abs(p - normal(Math.max(low, -9), Math.min(high, 9))) < 0.0002, `${ask} ${p}`);
    return p;
  },
  // 平均からのへだたりが、標準偏差いくつ分かを出して、面積にする
  ({ ask }) => {
    const area = table(ask);
    const coin = /^コインを (\d+) 回投げて、表が (\d+) 回(以上|以下)になる確率は、正規分布で見積もると/.exec(ask);
    const [m, s, line, side] = coin
      ? [Number(coin[1]) / 2, Math.sqrt(Number(coin[1])) / 2, Number(coin[2]), coin[3]]
      : ((g) => [Number(g[1]), Number(g[3]), Number(g[4]), g[5]] as const)(/平均 (\d+) (\S+)、標準偏差 (\d+) \2 ?の正規分布に従います。(\d+) \2 ?(以上|以下)の割合は？/.exec(ask)!);
    const z = (line - m) / s;
    return side === '以上' ? 0.5 - area(z) : area(z) + 0.5;
  },
] satisfies Solve[];
