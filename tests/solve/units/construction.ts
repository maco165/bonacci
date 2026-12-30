import { numbers, type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

type P = [number, number];
const minus = ([a, b]: P, [c, d]: P): P => [a - c, b - d];
const cross = ([a, b]: P, [c, d]: P) => a * d - b * c;
const dot = ([a, b]: P, [c, d]: P) => a * c + b * d;
/** 「(1, −2)」の並びを点にする */
const spots = (s: string): P[] => [...s.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [m[1], m[2]].map((v) => Number(v.replace('−', '-'))) as P);
/** 図の部品に何もしない紙を渡して、かいた多角形の頂点を取り出す */
const drawn = (items: ((g: object) => { props?: { d?: string } } | null)[]): P[][] => items.flatMap((it) => {
  const d = it?.({ X: (v: number) => v, Y: (v: number) => v, k: 1 })?.props?.d;
  return d && /z$/i.test(d) ? [[...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m): P => [Number(m[1]), Number(m[2])])] : [];
});
const sameSpots = (a: P[], b: P[]) => a.length === b.length && a.every((p) => b.some((q) => near(p[0], q[0]) && near(p[1], q[1])));

export default [
  ({ fig }) => {
    // 弧の中心と、2 回目の弧の交点から、赤い線がどんな線になるかを考える
    const s = fig.label;
    if (/^線分 AB の両端から、同じ半径の弧/.test(s) && s.includes('2 つの交点を通る')) return '線分の垂直二等分線'; // どちらの交点も、A と B から同じ距離
    if (/^角 XOY の頂点 O から弧/.test(s) && s.includes('O とその交点を通る')) return '角の二等分線'; // O と交点が、どちらの辺からも同じ距離
    if (/^直線 ℓ の上に点 P/.test(s) && s.includes('P とその交点を通る')) return '直線上の点を通る垂線';
    if (/^直線 ℓ から離れた所に点 P/.test(s) && s.includes('P と弧の交点を通る')) return '直線上にない点を通る垂線';
    throw new Error(`何の作図か分からない: ${s}`);
  },
  ({ ask, fig }) => {
    const [long, am] = numbers(fig.label);
    must(long > am && am > 0, '直角三角形ができるか');
    // 垂直二等分線の上の点は、A と B から同じ距離。M は AB の真ん中
    if (!ask.includes('弦')) return [long, am * 2];
    // 円の弦。O を (0, 0)、弦を横の線に置くと、OM は縦になる。A から M のほうへ進み、円ともう 1 度交わる所を B として測る
    must(/OA は \d+ cm、AM は \d+ cm/.test(fig.label), 'OA と AM の順に書いてあるか');
    const [A, go]: P[] = [[-am, -Math.sqrt(long ** 2 - am ** 2)], [am, 0]];
    const t = (-2 * dot(go, A)) / dot(go, go);
    const B: P = [A[0] + t * go[0], A[1] + t * go[1]];
    return [Math.hypot(...minus(B, A)), Math.hypot(...B)];
  },
  ({ ask, nums, figs }) => {
    // 頂点を 1 つずつ動かして、赤い三角形の頂点と比べる
    const move: (p: P) => P = ask.includes('平行移動') ? ([x, y]) => [x + (ask.includes('右へ') ? nums[0] : -nums[0]), y + (ask.includes('上へ') ? nums[1] : -nums[1])]
      : ask.includes('対称移動') ? ([x, y]) => (figs[0].label.includes('たてに通る直線が ℓ') ? [-x, y] : [x, -y])
      : nums[0] === 180 ? ([x, y]) => [-x, -y]
      : ask.includes('時計回りに 90°') && !ask.includes('反時計') ? ([x, y]) => [y, -x]
      : ([x, y]) => [-y, x];
    return theOne(figs, (f) => {
      const all = spots(f.label.split('とすると')[1]);
      const [blue, red] = [all.slice(0, 3), all.slice(3)];
      must(red.length === 3 && !near(cross(minus(blue[1], blue[0]), minus(blue[2], blue[0])), 0), '頂点が 3 つずつあり、つぶれていないか');
      const polys = drawn(f.items);
      must(polys.length === 2 && sameSpots(polys[0], blue) && sameSpots(polys[1], red), `かいた三角形が、説明と同じか ${JSON.stringify(polys)}`);
      return sameSpots(blue.map(move), red);
    });
  },
  ({ nums: [r, deg] }) => {
    const part = deg / 360;
    return [2 * r * part, r * r * part];
  },
  ({ nums: [, deg] }) => {
    // 円を O = (0, 0)、半径 1 に置き、P から引いた接線と半径が垂直になることから、∠AOP を測る
    const half = (deg * Math.PI) / 360;
    const op = 1 / Math.sin(half);
    const [p, a]: P[] = [[-op, 0], [-Math.sin(half), Math.cos(half)]];
    must(near(dot(a, minus(p, a)), 0), '接線が半径に垂直か');
    return Math.round(((Math.acos(dot(a, p) / op) * 180) / Math.PI) * 1e9) / 1e9;
  },
] satisfies Solve[];
