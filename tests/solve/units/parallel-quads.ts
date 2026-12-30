import { numbers, type Solve } from '../check';

type P2 = [number, number];
const cross = ([a, b]: P2, [c, d]: P2) => a * d - b * c;
const dot = ([a, b]: P2, [c, d]: P2) => a * c + b * d;
const only = <T,>(list: T[], ok: (v: T, i: number) => boolean, about: string) => {
  const right = list.flatMap((v, i) => (ok(v, i) ? [i] : []));
  if (right.length !== 1) throw new Error(`あてはまるものが ${right.length} 個: ${about}`);
  return right[0];
};

export default [
  ({ ask, fig, opts }) => {
    const lines = new Map([...fig.label.matchAll(/([アイウエ]) は、(右|左)へ (\d+)、上へ (\d+) に進む/g)].map((m) => [m[1], [(m[2] === '右' ? 1 : -1) * Number(m[3]), Number(m[4])] as P2]));
    if (lines.size !== 4) throw new Error(fig.label);
    const base = lines.get('ア')!;
    return only(opts, (o) => (ask.includes('垂直') ? dot : cross)(base, lines.get(o)!) === 0, fig.label);
  },
  // 平行な直線は、ほかの直線と等しい角度で交わる
  ({ fig }) => {
    const low = Number(/下の直線とは (\d+) 度で交わる/.exec(fig.label)![1]);
    if (!/あ は、上の直線の同じ場所の角。い は、そのとなりの角/.test(fig.label)) throw new Error(fig.label);
    return [low, 180 - low];
  },
  // 平行四辺形は、向かい合う辺の長さも、向かい合う角の大きさも等しい
  ({ fig }) => {
    const [, left, corner] = numbers(fig.label);
    if (!/左下の角は \d+ 度。あ は右の辺、い は右上の角/.test(fig.label)) throw new Error(fig.label);
    return [left, corner];
  },
  // 頂点の位置から、平行な辺の組の数と、辺の長さを調べる。広い意味で見ても、あてはまる図が 1 つだけか確かめる
  ({ ask, figs }) => only(figs, (f) => {
    const all = numbers(f.label.split('下から数えたますで、')[1]);
    const at = [0, 2, 4, 6].map((i) => [all[i], all[i + 1]] as P2);
    const sides = at.map(([x, y], i) => [at[(i + 1) % 4][0] - x, at[(i + 1) % 4][1] - y] as P2);
    const pairs = [0, 1].filter((i) => cross(sides[i], sides[i + 2]) === 0).length;
    if (sides.some((s, i) => cross(s, sides[(i + 1) % 4]) === 0)) throw new Error(`四角形になっていない: ${f.label}`);
    if (ask === '台形は？') return pairs >= 1;
    if (ask === '平行四辺形は？') return pairs === 2;
    if (ask === 'ひし形は？') return new Set(sides.map((s) => dot(s, s))).size === 1;
    throw new Error(ask);
  }, `${ask} ${figs.map((f) => f.label).join(' / ')}`),
  // 対角線が真ん中で交われば平行四辺形。長さが等しければ長方形、垂直ならひし形、両方なら正方形
  ({ fig, opts }) => {
    const [p, q, , deg] = numbers(fig.label);
    if (!/どちらも真ん中で/.test(fig.label)) throw new Error(fig.label);
    const name = p === q ? (deg === 90 ? '正方形' : '長方形') : deg === 90 ? 'ひし形' : '平行四辺形';
    if (!opts.includes(name)) throw new Error(`選択肢に無い: ${name}`);
    return name;
  },
] satisfies Solve[];
