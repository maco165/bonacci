import { Plane, type P2 } from '../lib/charts';
import { look, mat, n, num, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

/** 行ごとに並べた、2 行 2 列の行列。1 列目が青い矢印、2 列目が赤い矢印の行き先 */
type Mat = [P2, P2];
const detOf = ([[a, b], [c, d]]: Mat) => a * d - b * c;
/** 青い矢印の先、赤い矢印の先、平行四辺形の残りの角 */
const tips = ([[a, b], [c, d]]: Mat): [P2, P2, P2] => [[a, c], [b, d], [a + b, c + d]];
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number | string) => (typeof v === 'string' ? v : v < 0 ? `(${n(v)})` : n(v));
const point = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** ななめに掛けて、引く計算 */
const cross = ([[a, b], [c, d]]: (number | string)[][]) => `${typeof a === 'string' ? a : n(a)} × ${by(d)} − ${by(b)} × ${by(c)}`;

/** 原点から出る 2 本の矢印と、それを 2 辺とする平行四辺形 */
const arrows = (m: Mat, x: P2, y: P2, small?: boolean) => {
  const [p, q, far] = tips(m);
  return (
    <Plane small={small} x={x} y={y} num={small ? 0 : 1} polys={[{ at: [[0, 0], p, far, q], c: 'gold' }]}
      segs={[{ a: [0, 0], b: p, c: 'blue', arrow: true }, { a: [0, 0], b: q, c: 'red', arrow: true }]}
      label={`原点から、青い矢印が $${point(p)}$ へ、赤い矢印が $${point(q)}$ へ伸びる。この 2 本を 2 辺とする平行四辺形が塗ってある`} />
  );
};
/** 成分が −most から most までの行列のうち、矢印 2 本と平行四辺形が、図の範囲に入るもの */
const inside = (most: number, x: P2, y: P2): Mat[] => {
  const all = range(-most, most);
  return all.flatMap((a) => all.flatMap((b) => all.flatMap((c) => all.map((d): Mat => [[a, b], [c, d]]))))
    .filter((m) => tips(m).every(([u, v]) => u >= x[0] && u <= x[1] && v >= y[0] && v <= y[1]));
};
/** 2 本の矢印の間の角が、細すぎないか */
const open = (m: Mat) => { const [p, q] = tips(m); return Math.abs(detOf(m)) > 0.45 * Math.hypot(...p) * Math.hypot(...q); };

const [X, Y]: [P2, P2] = [[-3, 5], [-2, 4]];
/** 面積を求める図。軸に乗る矢印は、1 本まで */
const TILTED = inside(5, X, Y).filter((m) => open(m) && Math.abs(detOf(m)) > 2 && Math.abs(detOf(m)) < 15 && m.flat().filter((v) => v === 0).length < 2);
/** 選ぶ図。1 本だけが軸に乗る形にすると、底辺と高さを数えられる */
const SIMPLE = inside(3, [-3, 3], [-3, 3]).filter((m) => open(m) && m.flat().filter((v) => v === 0).length === 1);

export default [
  // 行列式の計算
  (r) => {
    for (;;) {
      const m: Mat = [[r.signed(5), r.signed(5)], [r.signed(5), r.signed(5)]];
      const det = detOf(m);
      if (!det || Math.abs(det) > 30 || m.flat().filter((v) => v < 0).length > 2) continue;
      const size = Math.abs(det);
      const grown = size === 1 ? ['変わりません', '変わらず'] : [` ${size} 倍になります`, ` ${size} 倍になり`];
      return num(`$A = ${mat(m)}$ の行列式 $det A$ は？`, det, `左上と右下の積から、右上と左下の積を引きます。$${cross(m)} = ${n(det)}$ です。$A$ を掛けると、面積は${det > 0 ? grown[0] : `${grown[1]}、図形は裏返ります`}。`, { neg: true });
    }
  },
  // 図の 2 本の矢印から、平行四辺形の面積
  (r) => {
    const m = r.pick(TILTED);
    const [p, q] = tips(m);
    const det = detOf(m);
    return num('図の平行四辺形の面積は？ 2 つの辺は、原点から出る青い矢印と赤い矢印です。1 目もりは 1 です。', Math.abs(det), `矢印の先の $${point(p)}$ と $${point(q)}$ を、1 列目と 2 列目に並べます。行列式は $${cross(m)} = ${n(det)}$ です。面積は${det < 0 ? `、その絶対値の ${-det}` : ` ${det}`} です。`, { fig: arrows(m, X, Y) });
  },
  // 行列式の符号と大きさに合う図
  (r) => {
    const [size, other] = r.shuffle([2, 3, 4, 6]);
    const flipped = (area: number) => r.pick(SIMPLE.filter((m) => detOf(m) === -area));
    const swap = ([[a, b], [c, d]]: Mat): Mat => [[b, a], [d, c]];
    const [m, w] = [flipped(size), flipped(other)];
    const [p, q] = tips(m);
    // 青と赤を入れかえると、面積は同じで、裏返しでなくなる
    return look(`面積 1 の正方形に、行列式が $−${size}$ の行列を掛けました。合う図は？ 青は $(1, 0)$、赤は $(0, 1)$ の行き先です。1 目もりは 1 です。`, [m, swap(m), w, swap(w)].map((v) => arrows(v, [-3, 3], [-3, 3], true)), `行列式が負なら裏返しで、青から赤へ近いほうに回ると、右まわりです。面積は ${size} です。青が $${point(p)}$、赤が $${point(q)}$ の図なら、$${cross(m)} = −${size}$ で合います。`);
  },
  // 面積が 0 につぶれる行列
  (r) => {
    const [u, v] = [r.int(1, 3), r.signed(3)];
    const s = r.signed(4);
    const t = r.signed(4, [s]);
    const m = [[u * s, u * t], [v * s, v * t]];
    const [i, j] = [r.int(0, 1), r.int(0, 1)];
    const k = m[i][j];
    const asked = m.map((row, a) => row.map((c, b) => (a === i && b === j ? 'k' : c)));
    return num(`$${mat(asked)}$ を掛けると、どの図形も、面積が 0 につぶれます。$k$ の値は？`, [k], `面積の倍率は、行列式の絶対値です。$${cross(asked)} = 0$ から、$k = ${n(k)}$ です。このとき、$(1, 0)$ と $(0, 1)$ の行き先は、原点を通る 1 本の直線に並びます。`, { parts: [['$k =$']], neg: true });
  },
  // 続けて掛けたときの行列式と、面積
  (r) => {
    const [a, b] = r.pick([[-1, 1], [1, -1], [-1, -1]]).map((sign) => sign * r.int(2, 5));
    const area = r.int(2, 6);
    const all = a * b;
    return num(`行列式は、$det A = ${n(a)}$、$det B = ${n(b)}$ です。面積 ${area} の図形に、先に $B$、あとに $A$ を掛けます。$det AB$ と、動いたあとの面積は？`, [all, area * Math.abs(all)], `倍率は、続けて掛かります。$det AB = ${n(a)} × ${by(b)} = ${n(all)}$ です。${all < 0 ? '裏返しは 1 回なので、負の数です' : '裏返しが 2 回で、元の向きに戻るので、正の数です'}。面積には絶対値を掛けて、$${area} × ${Math.abs(all)} = ${area * Math.abs(all)}$ です。`, { parts: [['$det AB =$'], ['面積は']], neg: true });
  },
] satisfies Drill;
