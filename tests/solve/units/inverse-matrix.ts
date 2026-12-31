import type { Shown } from '../asked';
import type { Solve } from '../check';
import { arrows, grids, moved, points, polygon, product, type Grid } from './lib/arrows';
import { crossings, maths, must, near, only, real } from './lib/m3c';

type P = number[];
const same = (p: P, q: P) => p.length === q.length && p.every((v, i) => near(v, q[i]));
const alike = (a: Grid, b: Grid) => a.length === b.length && a.every((row, i) => same(row, b[i]));
const INTS = (n: number) => Array.from({ length: 2 * n + 1 }, (_, k) => k - n);
/** −20 から 20 までの整数の組を全部。何度も使うので、1 度だけ作る */
const PAIRS = INTS(20).flatMap((u) => INTS(20).map((v) => [u, v]));
const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** 面積 1 の正方形を動かした形の、符号付きの面積 */
const area = ([[a, b], [c, d]]: Grid) => polygon(SQUARE.map(([x, y]) => [a * x + b * y, c * x + d * y]));
/** a で動いた (1, 0) と (0, 1) を、元の点の times 倍へ戻す行列。1 行ずつ、整数の組を総当たりして探す。左から掛けても右から掛けても、単位行列の times 倍になるかも見る */
const back = (a: Grid, times = 1): Grid => {
  const [p, q] = [moved(a, [1, 0]), moved(a, [0, 1])];
  const found = [[times, 0], [0, times]].map(([one, two]) => {
    const rows = PAIRS.filter(([u, v]) => u * p[0] + v * p[1] === one && u * q[0] + v * q[1] === two);
    must(rows.length === 1, `元へ戻す行が ${rows.length} つある: ${JSON.stringify(a)}`);
    return rows[0];
  });
  const whole = [[times, 0], [0, times]];
  must(alike(product(found, a), whole) && alike(product(a, found), whole), `掛けても単位行列の ${times} 倍にならない: ${JSON.stringify(a)}`);
  return found;
};
/** 図の説明にある、青と赤の矢印の先。渡した矢印と、塗った形が、説明と同じかも見る */
const tips = (fig: Shown, gray: boolean): [P, P] => {
  const said = /^原点から、青い矢印が (\(.+?\)) へ、赤い矢印が (\(.+?\)) へ伸びる。黄色は、(灰色の)?正方形の行き先$/.exec(fig.label);
  must(!!said && !!said[3] === gray, `読めない説明: ${fig.label}`);
  const [blue, red] = points(`${said![1]} ${said![2]}`);
  const drawn = arrows(fig);
  must(drawn.length === 2 && drawn.every(({ a }) => same(a, [0, 0])) && drawn.map(({ c }) => c).join() === 'blue,red' && same(drawn[0].b, blue) && same(drawn[1].b, red), `矢印と説明が合わない: ${fig.label}`);
  const filled: { at: P[]; c: string }[] = fig.polys;
  const shapes = [...(gray ? [['soft', SQUARE] as const] : []), ['gold', SQUARE.map(([x, y]) => [x * blue[0] + y * red[0], x * blue[1] + y * red[1]])] as const];
  must(filled.length === shapes.length && shapes.every(([c, at], i) => filled[i].c === c && filled[i].at.length === 4 && filled[i].at.every((p, k) => same(p, at[k]))), `塗った形と説明が合わない: ${fig.label}`);
  return [blue, red];
};
/** ちがう 2 つの格子点が、同じ点へ動くか。(1, 0) と (0, 1) の行き先を、−3 回から 3 回までたどって比べる */
const meets = (blue: P, red: P) => {
  const to = INTS(3).flatMap((x) => INTS(3).map((y) => [x * blue[0] + y * red[0], x * blue[1] + y * red[1]].join()));
  return new Set(to).size < to.length;
};
/** 「−3x + 2y = −1」の [x の係数, y の係数, 右辺]。(1, 0)、(0, 1)、(0, 0) を入れた値から取り出す */
const row = (eq: string): P => {
  const [left, right, more] = eq.split(' = ');
  must(!!right && more === undefined, `式ではない: ${eq}`);
  const f = (x: number, y: number) => real(left, { x, y }) - real(right);
  const c = -f(0, 0);
  return [f(1, 0) + c, f(0, 1) + c, c];
};

export default [
  // 図の矢印の先を、(1, 0) と (0, 1) へ戻す行列を探す
  ({ raw, fig }) => {
    must(/^\$A = \[[^\]]+\]\$ を掛けると、灰色の正方形が、黄色の平行四辺形に動きました。元に戻す逆行列 \$A\^\{−1\}\$ は？$/.test(raw), raw);
    const [a] = grids(raw);
    const [blue, red] = tips(fig, true);
    must(same(moved(a, [1, 0]), blue) && same(moved(a, [0, 1]), red), `行列と図が合わない: ${raw} ${fig.label}`);
    return back(a).flat();
  },
  // 整数の組を全部代入して、2 つの式に合うものを探す。問いに書いてある逆行列が、本当に逆行列かも見る
  ({ raw }) => {
    must(/^連立方程式 \$[^$]+\$、\$[^$]+\$ の係数の行列は、逆行列が \$\[[^\]]+\]\$ です。\$x\$ と \$y\$ は？$/.test(raw), raw);
    const rows = maths(raw).slice(0, 2).map(row);
    must(alike(back(rows.map(([a, b]) => [a, b])), grids(raw)[0]), `${raw} 書いてある逆行列がちがう`);
    const all = PAIRS.filter(([x, y]) => rows.every(([a, b, c]) => a * x + b * y === c));
    must(all.length === 1, `${raw} 合う整数の組が ${all.length} つある`);
    return all[0];
  },
  // A に掛けると単位行列の (行列式) 倍になる行列を探す。行列式は、動かした正方形の面積で測る
  ({ raw }) => {
    const [, det, by] = /^\$A = \[[^\]]+\]\$ の行列式は (−?\d+) です。逆行列 \$A\^\{−1\}\$ は、ある行列 \$B\$ の \$([^$]+)\$ 倍です。\$B\$ は？$/.exec(raw)!;
    const [a] = grids(raw);
    const times = area(a);
    must(near(times, real(det)) && near(real(by) * times, 1), `${raw} 行列式がちがう`);
    return back(a, times).flat();
  },
  // 逆行列が無いのは、ちがう点が同じ点に重なって、どちらから来たか分からないとき。面積が 0 かでも判断する
  ({ raw, figs }) => {
    must(raw === 'いろいろな行列で、1 辺が 1 の正方形を動かしました。逆行列が無い行列の図は？ 青は $(1, 0)$、赤は $(0, 1)$ の行き先です。' && figs.length === 4, raw);
    return only(figs.map((g) => {
      const [blue, red] = tips(g, false);
      const flat = near(polygon(g.polys[0].at), 0);
      must(meets(blue, red) === flat, `重なる点と面積が合わない: ${g.label}`);
      return flat;
    }));
  },
  // k を細かく動かして、動かした正方形の面積の符号が変わる所を、小さい順に探す
  ({ raw }) => {
    must(/^\$\[[^\]]*k[^\]]*\]\$ に逆行列が無いのは、\$k\$ が 2 つの値のときです。その 2 つの値は？$/.test(raw), raw);
    // 式を読むのは 3 回だけにする (k を動かすたびに読むと遅い)。ほかの k の行列は、k が 1 増えたときの変わり方から作る
    const [zero, one, two] = [0, 1, 2].map((k) => grids(raw, { k })[0]);
    const at = (k: number) => zero.map((r, i) => r.map((v, j) => v + k * (one[i][j] - v)));
    must(alike(at(2), two), `${raw} k の 1 次式ではない`);
    const found = crossings((k) => area(at(k)), -40.37, 40.41, 160);
    must(found.length === 2, `${raw} 合う k が ${found.length} つある`);
    return found.sort((p, q) => p - q);
  },
] satisfies Solve[];
