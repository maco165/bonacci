import type { Shown } from '../asked';
import type { Solve } from '../check';
import { arrows, grids, moved, points, polygon, product, type Grid } from './lib/arrows';
import { crossings, must, near, only } from './lib/m3c';

type P = number[];
const same = (p: P, q: P) => p.length === q.length && p.every((v, i) => near(v, q[i]));
const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** 面積 1 の正方形の角を、1 つずつ動かしてできた形の、符号付きの面積。左まわりのままなら正、右まわりに変われば負 */
const area = ([[a, b], [c, d]]: Grid) => polygon(SQUARE.map(([x, y]) => [a * x + b * y, c * x + d * y]));
/** 図の説明にある 2 本の矢印から作った、平行四辺形の符号付きの面積。渡した矢印と、塗った形が、説明と同じかも見る */
const drawn = (fig: Shown) => {
  const said = /^原点から、青い矢印が (\(.+?\)) へ、赤い矢印が (\(.+?\)) へ伸びる。この 2 本を 2 辺とする平行四辺形が塗ってある$/.exec(fig.label);
  must(!!said, `読めない説明: ${fig.label}`);
  const [blue, red] = points(`${said![1]} ${said![2]}`);
  const lines = arrows(fig);
  must(lines.length === 2 && lines.every(({ a }) => same(a, [0, 0])) && lines.map(({ c }) => c).join() === 'blue,red' && same(lines[0].b, blue) && same(lines[1].b, red), `矢印と説明が合わない: ${fig.label}`);
  const corners = [[0, 0], blue, [blue[0] + red[0], blue[1] + red[1]], red];
  const filled: { at: P[] }[] = fig.polys;
  must(filled.length === 1 && filled[0].at.length === 4 && filled[0].at.every((p, i) => same(p, corners[i])) && near(polygon(filled[0].at), polygon(corners)), `塗った形と説明が合わない: ${fig.label}`);
  return polygon(corners);
};
/** 面積の倍率が det になる行列を、作り方を変えて 2 つ。伸ばしたあと、ななめにずらす */
const made = (det: number): Grid[] => [product([[1, 2], [0, 1]], [[det, 0], [1, 1]]), product([[1, 0], [-3, 1]], [[1, 1], [0, det]])];

export default [
  ({ raw }) => {
    must(/^\$A = \[[^\]]+\]\$ の行列式 \$det A\$ は？$/.test(raw), raw);
    return area(grids(raw)[0]);
  },
  ({ raw, fig }) => {
    must(raw === '図の平行四辺形の面積は？ 2 つの辺は、原点から出る青い矢印と赤い矢印です。1 目もりは 1 です。', raw);
    return Math.abs(drawn(fig));
  },
  ({ raw, figs }) => {
    const [, det] = /^面積 1 の正方形に、行列式が \$(−?\d+)\$ の行列を掛けました。合う図は？ 青は \$\(1, 0\)\$、赤は \$\(0, 1\)\$ の行き先です。1 目もりは 1 です。$/.exec(raw)!;
    must(figs.length === 4, raw);
    return only(figs.map((g) => near(drawn(g), Number(det.replace('−', '-')))));
  },
  // k を細かく動かして、動かした正方形の面積の符号が変わる所を探す
  ({ raw }) => {
    must(/^\$\[[^\]]*k[^\]]*\]\$ を掛けると、どの図形も、面積が 0 につぶれます。\$k\$ の値は？$/.test(raw), raw);
    // 式を読むのは 3 回だけにする (k を動かすたびに読むと遅い)。ほかの k の行列は、k が 1 増えたときの変わり方から作る
    const [zero, one, two] = [0, 1, 2].map((k) => grids(raw, { k })[0]);
    const at = (k: number) => zero.map((r, i) => r.map((v, j) => v + k * (one[i][j] - v)));
    must(at(2).every((r, i) => same(r, two[i])), `${raw} k の 1 次式ではない`);
    const found = crossings((k) => area(at(k)), -40.37, 40.41, 160);
    must(found.length === 1, `${raw} 合う k が ${found.length} つある`);
    return found[0];
  },
  // 行列は書いていないので、その行列式になる行列を 2 通り作り、図形の角を B、A の順に動かして、面積を測る
  ({ raw }) => {
    const [, a, b, size] = /^行列式は、\$det A = (−?\d+)\$、\$det B = (−?\d+)\$ です。面積 (\d+) の図形に、先に \$B\$、あとに \$A\$ を掛けます。\$det AB\$ と、動いたあとの面積は？$/.exec(raw)!.map((s) => Number(s.replace('−', '-')));
    const house = [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]];
    const start = house.map((p) => p.map((v) => v * Math.sqrt(size / polygon(house))));
    must(near(polygon(start), size), raw);
    const tried = made(a).flatMap((one) => made(b).map((two) => {
      must(near(area(one), a) && near(area(two), b), `${raw} 作った行列の倍率`);
      return [area(product(one, two)), Math.abs(polygon(start.map((p) => moved(one, moved(two, p)))))];
    }));
    must(tried.every((v) => same(v, tried[0])), `${raw} 行列の作り方で、答えが変わる: ${JSON.stringify(tried)}`);
    return tried[0];
  },
] satisfies Solve[];
