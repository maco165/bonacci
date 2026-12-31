import { Plane, type P2 } from '../lib/charts';
import { cells, col, look, mat, n, num, pick, type Drill, type Rand } from '../lib/drill';

/** 行ごとに並べた、2 行 2 列の行列 */
type Mat = [P2, P2];
const apply = ([[a, b], [c, d]]: Mat, [x, y]: P2): P2 => [a * x + b * y, c * x + d * y];
const times = (a: Mat, b: Mat): Mat => {
  const [p, q] = [0, 1].map((k) => apply(a, [b[0][k], b[1][k]]));
  return [[p[0], q[0]], [p[1], q[1]]];
};
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const point = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** 行と列を掛けて足す計算。答えまで書く */
const row = ([a, b]: P2, [x, y]: P2) => `$${n(a)} × ${by(x)} + ${by(b)} × ${by(y)} = ${n(a * x + b * y)}$`;

/** 2 つの矢印の行き先。同じ点や、1 本の線に並ぶ組は使わない */
const pair = (r: Rand, x: number, y: number): Mat => {
  for (;;) {
    const m: Mat = [[r.int(-x, x), r.int(-x, x)], [r.int(-y, y), r.int(-y, y)]];
    const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    // 列を入れかえた行列や、行と列を取りちがえた行列とは、ちがう形にする
    if (det && m[0][1] !== m[1][0] && !(m[0][0] === 1 && m[1][0] === 0)) return m;
  }
};
/** 行列で動かした、ます目と 2 つの矢印。選ぶ図 (small) では、正方形の行き先も塗る */
const moved = (m: Mat, x: number, y: number, small?: boolean) => {
  const [p, q] = [apply(m, [1, 0]), apply(m, [0, 1])];
  return (
    <Plane small={small} x={[-x, x]} y={[-y, y]} num={small ? 0 : 1} warp={m}
      polys={small ? [{ at: [[0, 0], p, apply(m, [1, 1]), q], c: 'gold' }] : []}
      segs={[{ a: [0, 0], b: p, c: 'blue', arrow: true }, { a: [0, 0], b: q, c: 'red', arrow: true }]}
      label={`動かしたあとのます目。原点から、青い矢印が $${point(p)}$ へ、赤い矢印が $${point(q)}$ へ伸びる${small ? '。2 つの矢印を 2 辺とする平行四辺形が塗ってある' : ''}`} />
  );
};

const MOVES: [string, Mat][] = [
  ['原点を中心に、左まわりに 90° 回す', [[0, -1], [1, 0]]],
  ['原点を中心に、右まわりに 90° 回す', [[0, 1], [-1, 0]]],
  ['原点を中心に、180° 回す', [[-1, 0], [0, -1]]],
  ['$x$ 軸を折り目にして折り返す', [[1, 0], [0, -1]]],
  ['$y$ 軸を折り目にして折り返す', [[-1, 0], [0, 1]]],
  ['直線 $y = x$ を折り目にして折り返す', [[0, 1], [1, 0]]],
];

export default [
  // 行列とベクトルの積
  (r) => {
    const m = pair(r, 4, 4);
    const v: P2 = [r.signed(4), r.signed(4)];
    const to = apply(m, v);
    return cells(`$${mat(m)}${col(...v)}$ を計算すると？`, [[to[0]], [to[1]]], `行と列を、順に掛けて足します。1 行目は ${row(m[0], v)}、2 行目は ${row(m[1], v)} です。点 $${point(v)}$ は、点 $${point(to)}$ へ動きます。`);
  },
  // 図から、行列を読む
  (r) => {
    const m = pair(r, 3, 2);
    const [p, q] = [apply(m, [1, 0]), apply(m, [0, 1])];
    return cells('ある行列を掛けると、$(1, 0)$ は青い矢印の先へ、$(0, 1)$ は赤い矢印の先へ動きました。この行列は？', m, `青い矢印の先 $${point(p)}$ が 1 列目、赤い矢印の先 $${point(q)}$ が 2 列目です。並べると $${mat(m)}$ です。`, { fig: moved(m, 4, 3) });
  },
  // 行列から、動いた図を選ぶ
  (r) => {
    // 正しい行列、行と列の取りちがえ、列の入れかえ、符号のまちがい
    const four = ([[a, b], [c, d]]: Mat): Mat[] => [[[a, b], [c, d]], [[a, c], [b, d]], [[b, a], [d, c]], [[-a, b], [c, -d]]];
    let m = pair(r, 2, 2);
    while (four(m).some((v) => apply(v, [1, 1]).some((at) => Math.abs(at) > 3))) m = pair(r, 2, 2); // 正方形の角が、どの図にも入る組にする
    const kinds = four(m).filter((v, i, all) => all.findIndex((w) => `${w}` === `${v}`) === i);
    return look(`$${mat(m)}$ を掛けて、ます目と正方形を動かしました。合う図は？ 青は $(1, 0)$、赤は $(0, 1)$ の行き先です。`, kinds.map((v) => moved(v, 3, 3, true)), `1 列目が $(1, 0)$ の行き先、2 列目が $(0, 1)$ の行き先です。青が $${point(apply(m, [1, 0]))}$、赤が $${point(apply(m, [0, 1]))}$ へ伸びる図を選びます。`);
  },
  // 行列どうしの積
  (r) => {
    const [a, b] = [pair(r, 3, 3), pair(r, 2, 2)];
    const ab = times(a, b);
    const at = (i: number, k: number) => row(a[i], [b[0][k], b[1][k]]);
    return cells(`$A = ${mat(a)}$、$B = ${mat(b)}$ とします。先に $B$、あとに $A$ を掛ける動きを、1 つにまとめた行列 $AB$ は？`, ab, `$B$ の列を、$A$ で動かします。1 列目は、上から ${at(0, 0)}、${at(1, 0)} です。2 列目は、上から ${at(0, 1)}、${at(1, 1)} です。`);
  },
  // 2 つの矢印の行き先から、ほかの点の行き先を決める。言葉で言った動きを、行列にする
  (r) => {
    if (r.pick([true, false])) {
      const m = pair(r, 4, 4);
      const v: P2 = [r.int(2, 4), r.int(2, 4)];
      const [p, q, to] = [apply(m, [1, 0]), apply(m, [0, 1]), apply(m, v)];
      return num(`行列を掛けると、$(1, 0)$ は $${point(p)}$ へ、$(0, 1)$ は $${point(q)}$ へ動きます。同じ行列で、点 $${point(v)}$ はどこへ動く？`, to, `$${point(v)}$ は、$(1, 0)$ の ${v[0]} 倍と $(0, 1)$ の ${v[1]} 倍の和です。行き先も同じで、$x$ は $${v[0]} × ${by(p[0])} + ${v[1]} × ${by(q[0])} = ${n(to[0])}$、$y$ は $${v[0]} × ${by(p[1])} + ${v[1]} × ${by(q[1])} = ${n(to[1])}$`, { parts: [['$x =$'], ['$y =$']], neg: true });
    }
    const [right, ...rest] = r.shuffle(MOVES);
    const [name, m] = right;
    return pick(`図形を、${name}行列は？`, [m, ...rest.slice(0, 3).map(([, v]) => v)].map((v) => `$${mat(v)}$`), `この動きで、$(1, 0)$ は $${point(apply(m, [1, 0]))}$ へ、$(0, 1)$ は $${point(apply(m, [0, 1]))}$ へ動きます。この 2 つを、1 列目と 2 列目に並べます。`);
  },
] satisfies Drill;
