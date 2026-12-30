import { numbers, type Asked, type Solve } from '../check';

type P = [number, number];
/** 図の多角形の頂点。描く部品に、目もりのままの紙を渡して取り出す */
const corners = (fig: Asked['fig']): P[] => {
  const d: string = fig.items[0]({ X: (v: number) => v, Y: (v: number) => v, k: 1 }).props.d;
  const all = [...d.matchAll(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)].map(Number);
  return all.flatMap((v, i): P[] => (i % 2 ? [] : [[v, all[i + 1]]]));
};
/** 頂点 i を to(i) に移しても、頂点どうしの距離が全部変わらないか */
const keeps = (ps: P[], to: (i: number) => number) => {
  const far = (i: number, j: number) => Math.hypot(ps[i][0] - ps[j][0], ps[i][1] - ps[j][1]);
  return ps.every((_, i) => ps.every((_, j) => Math.abs(far(i, j) - far(to(i), to(j))) < 1e-6));
};
/** 対称の軸の数。頂点の並びを裏返して、ぴったり重なる重ね方を数える */
const axes = (ps: P[]) => ps.filter((_, s) => keeps(ps, (i) => (s - i + ps.length) % ps.length)).length;
/** 180 度回して重なるか。向かい合う頂点が入れかわる */
const turns = (ps: P[]) => ps.length % 2 === 0 && keeps(ps, (i) => (i + ps.length / 2) % ps.length);

const regular = (n: number) => Array.from({ length: n }, (_, i): P => [Math.cos((i * 2 * Math.PI) / n), Math.sin((i * 2 * Math.PI) / n)]);
/** 名前から思いうかべる、ふつうの形 (特別な形にならない長さにする)。円は、正二十四角形で代える */
const SHAPES: Record<string, P[]> = {
  '円': regular(24), '正三角形': regular(3), '正方形': regular(4), '正五角形': regular(5), '正六角形': regular(6), '正八角形': regular(8),
  '長方形': [[0, 0], [5, 0], [5, 3], [0, 3]], 'ひし形': [[4, 0], [0, 2], [-4, 0], [0, -2]], '平行四辺形': [[0, 0], [5, 0], [7, 3], [2, 3]], '二等辺三角形': [[0, 0], [4, 0], [2, 5]],
};
const KINDS = new Map(Object.entries(SHAPES).map(([name, ps]) => [name, { line: axes(ps), point: turns(ps) }]));
const one = (hit: number[]) => (hit.length === 1 ? hit[0] : NaN);

export default [
  ({ ask, figs }) => one(figs.flatMap((f, i) => ((ask.startsWith('線対称') ? axes(corners(f)) > 0 : turns(corners(f))) ? [i] : []))),
  // 対応する点は、軸から同じ距離で、軸と垂直
  ({ fig }) => [numbers(fig.label)[0] * 2, 90],
  // 図の頂点で数えた本数と、名前から思いうかべた形の本数
  ({ fig }) => { const n = axes(corners(fig)); return n === KINDS.get(fig.label)?.line ? n : NaN; },
  // 左の線の点を 1 つずつ移して、同じ点を通る図をさがす
  ({ ask, fig, figs }) => {
    const all = numbers(fig.label);
    const [xs, ys] = [all.slice(0, 8).filter((_, i) => i % 2 === 0), all.slice(0, 8).filter((_, i) => i % 2)];
    const turn = ask.includes('点対称');
    const want = xs.map((x, i) => `${2 * all[8] - x},${turn ? 2 * all[9] - ys[i] : ys[i]}`);
    if (turn) want.reverse(); // 回すと、上から始まる線は下から始まる
    return one(figs.flatMap((f, k) => { const p = numbers(f.label); return [0, 1, 2, 3].every((i) => `${p[2 * i]},${p[2 * i + 1]}` === want[i]) ? [k] : []; }));
  },
  ({ ask, opts }) => {
    const ok = (name: string) => {
      const { line, point } = KINDS.get(name)!;
      return ask.startsWith('線対称でも') ? line > 0 && point : ask.startsWith('線対称だが') ? line > 0 && !point : line === 0 && point;
    };
    return one(opts.flatMap((o, i) => (ok(o) ? [i] : [])));
  },
] satisfies Solve[];
