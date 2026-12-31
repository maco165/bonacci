import type { Shown } from '../asked';
import type { Solve } from '../check';
import { arrows, grids, moved, points, polygon, type Grid } from './lib/arrows';
import { must, near, only } from './lib/m3c';

type P = number[];
const same = (p: P, q: P) => p.length === q.length && p.every((v, i) => near(v, q[i]));
/** (1, 0) の行き先 u を x 回、(0, 1) の行き先 v を y 回たどった先 */
const steps = (u: P, v: P, [x, y]: P): P => [x * u[0] + y * v[0], x * u[1] + y * v[1]];
/** 点を 1 つ動かす。(1, 0) と (0, 1) の行き先は、行列の 1 列目と 2 列目。行と列を掛けて足した値とも同じか見る */
const go = (m: Grid, p: P): P => { const to = steps([m[0][0], m[1][0]], [m[0][1], m[1][1]], p); must(same(to, moved(m, p)), `${JSON.stringify(m)} で (${p}) を動かした先`); return to; };
const INTS = Array.from({ length: 61 }, (_, k) => k - 30);
/** −30 から 30 までの整数の組を全部。何度も使うので、1 度だけ作る */
const PAIRS = INTS.flatMap((p) => INTS.map((q) => [p, q]));
/** 点と行き先の組から、行列を組み直す。1 行ずつ、整数の組を総当たりして、全部の行き先に合うものを探す */
const rebuild = (...pairs: [P, P][]): Grid => [0, 1].map((i) => {
  const rows = PAIRS.filter(([p, q]) => pairs.every(([[x, y], to]) => p * x + q * y === to[i]));
  must(rows.length === 1, `行き先に合う行が ${rows.length} つある: ${JSON.stringify(pairs)}`);
  return rows[0];
});
/** 図の説明にある、青と赤の矢印の先。渡した矢印と、ます目と、塗った四角形が、説明と同じかも見る */
const tips = (fig: Shown): [P, P] => {
  const said = /^動かしたあとのます目。原点から、青い矢印が (\(.+?\)) へ、赤い矢印が (\(.+?\)) へ伸びる(。2 つの矢印を 2 辺とする平行四辺形が塗ってある)?$/.exec(fig.label);
  must(!!said, `読めない説明: ${fig.label}`);
  const [blue, red] = points(`${said![1]} ${said![2]}`);
  const drawn = arrows(fig);
  must(drawn.length === 2 && drawn.every(({ a }) => same(a, [0, 0])) && drawn.map(({ c }) => c).join() === 'blue,red' && same(drawn[0].b, blue) && same(drawn[1].b, red), `矢印と説明が合わない: ${fig.label}`);
  must(same(moved(fig.warp, [1, 0]), blue) && same(moved(fig.warp, [0, 1]), red), `ます目と説明が合わない: ${fig.label}`);
  // 正方形の角 (0, 0)、(1, 0)、(1, 1)、(0, 1) の行き先
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map((p) => steps(blue, red, p));
  const filled: { at: P[] }[] = fig.polys;
  must(said![3] ? filled.length === 1 && filled[0].at.length === 4 && filled[0].at.every((p, i) => same(p, corners[i])) : filled.length === 0, `塗った形と説明が合わない: ${fig.label}`);
  must(Math.abs(polygon(corners)) > 0.5, `2 つの矢印が重なって、読み取れない: ${fig.label}`);
  return [blue, red];
};
/** 原点を中心に、左まわりに回す。原点からの距離と、向きの角で考える */
const turn = (deg: number) => ([x, y]: P): P => { const [r, t] = [Math.hypot(x, y), Math.atan2(y, x) + (deg * Math.PI) / 180]; return [r * Math.cos(t), r * Math.sin(t)]; };
/** 原点を通る向き u の線を折り目にして、折り返す。線までまっすぐ進み、同じだけ先へ進む */
const fold = (u: P) => ([x, y]: P): P => { const k = (x * u[0] + y * u[1]) / (u[0] ** 2 + u[1] ** 2); const foot = [k * u[0], k * u[1]]; return [foot[0] + (foot[0] - x), foot[1] + (foot[1] - y)]; };
const WORDS: Record<string, (p: P) => P> = {
  '$x$ 軸を折り目にして折り返す': fold([1, 0]),
  '$y$ 軸を折り目にして折り返す': fold([0, 1]),
  '直線 $y = x$ を折り目にして折り返す': fold([1, 1]),
  '原点を中心に、左まわりに 90° 回す': turn(90),
  '原点を中心に、右まわりに 90° 回す': turn(-90),
  '原点を中心に、180° 回す': turn(180),
};

export default [
  // 点を、(1, 0) の行き先と (0, 1) の行き先の、何回分かで考える
  ({ raw }) => {
    must(/^\$\[[^\]]+\]\[[^\]]+\]\$ を計算すると？$/.test(raw), raw);
    const [m, p] = grids(raw);
    return go(m, p.flat());
  },
  ({ raw, fig }) => {
    must(raw === 'ある行列を掛けると、$(1, 0)$ は青い矢印の先へ、$(0, 1)$ は赤い矢印の先へ動きました。この行列は？', raw);
    const [blue, red] = tips(fig);
    return rebuild([[1, 0], blue], [[0, 1], red]).flat();
  },
  // 図のそれぞれから行列を組み直して、問いの行列と比べる。左上と右下が 0 の行列では、符号をまちがえた図が正解と同じになって除かれ、図は 3 つになる
  ({ raw, figs }) => {
    must(/^\$\[[^\]]+\]\$ を掛けて、ます目と正方形を動かしました。合う図は？ 青は \$\(1, 0\)\$、赤は \$\(0, 1\)\$ の行き先です。$/.test(raw) && figs.length >= 3, raw);
    const [m] = grids(raw);
    return only(figs.map((g) => { const [blue, red] = tips(g); return same(rebuild([[1, 0], blue], [[0, 1], red]).flat(), m.flat()); }));
  },
  // 先に B、あとに A で、点を 1 つずつ動かして、行き先から行列を組み直す
  ({ raw }) => {
    must(/^\$A = \[[^\]]+\]\$、\$B = \[[^\]]+\]\$ とします。先に \$B\$、あとに \$A\$ を掛ける動きを、1 つにまとめた行列 \$AB\$ は？$/.test(raw), raw);
    const [a, b] = grids(raw);
    const to = (p: P) => go(a, go(b, p));
    const m = rebuild([[1, 0], to([1, 0])], [[0, 1], to([0, 1])]);
    must([[2, 1], [-3, 4]].every((p) => same(go(m, p), to(p))), raw);
    return m.flat();
  },
  ({ raw, rawOpts }) => {
    const [, words] = /^図形を、(.+)行列は？$/.exec(raw) ?? [];
    // 言葉のとおりに点を動かし、どの点の行き先も合う行列を探す
    if (words) {
      must(words in WORDS && rawOpts.length === 4, raw);
      return only(rawOpts.map((o) => [[1, 0], [0, 1], [2, 1], [-1, 3]].every((p) => same(go(grids(o)[0], p), WORDS[words](p)))));
    }
    must(/^行列を掛けると、\$\(1, 0\)\$ は \$\([^)]+\)\$ へ、\$\(0, 1\)\$ は \$\([^)]+\)\$ へ動きます。同じ行列で、点 \$\([^)]+\)\$ はどこへ動く？$/.test(raw), raw);
    const [one, u, two, v, p] = points(raw);
    return go(rebuild([one, u], [two, v]), p);
  },
] satisfies Solve[];
