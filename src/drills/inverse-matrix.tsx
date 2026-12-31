import { Plane, type P2 } from '../lib/charts';
import { cells, co, look, mat, n, num, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

/** 行ごとに並べた、2 行 2 列の行列。1 列目が青い矢印、2 列目が赤い矢印の行き先 */
type Mat = [P2, P2];
const detOf = ([[a, b], [c, d]]: Mat) => a * d - b * c;
/** 左上と右下を入れかえ、残りの符号を変えた行列。行列式で割ると、逆行列になる */
const turned = ([[a, b], [c, d]]: Mat): Mat => [[d, -b], [-c, a]];
/** 行列式が 1 か −1 の行列の、逆行列 */
const back = (m: Mat): Mat => turned(m).map((row) => row.map((v) => v * detOf(m))) as Mat;
const apply = ([[a, b], [c, d]]: Mat, [x, y]: P2): P2 => [a * x + b * y, c * x + d * y];
/** 青い矢印の先、赤い矢印の先、平行四辺形の残りの角 */
const tips = ([[a, b], [c, d]]: Mat): [P2, P2, P2] => [[a, c], [b, d], [a + b, c + d]];
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number | string) => (typeof v === 'string' ? v : v < 0 ? `(${n(v)})` : n(v));
const point = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** ななめに掛けて、引く計算 */
const cross = ([[a, b], [c, d]]: (number | string)[][]) => `${typeof a === 'string' ? a : n(a)} × ${by(d)} − ${by(b)} × ${by(c)}`;

/** 正方形の行き先と、2 本の矢印。選ぶ図 (small) では、もとの正方形は描かない */
const moved = (m: Mat, x: P2, y: P2, small?: boolean) => {
  const [p, q, far] = tips(m);
  return (
    <Plane small={small} x={x} y={y} num={small ? 0 : 1}
      polys={[...(small ? [] : [{ at: [[0, 0], [1, 0], [1, 1], [0, 1]] as P2[], c: 'soft' as const }]), { at: [[0, 0], p, far, q], c: 'gold' }]}
      segs={[{ a: [0, 0], b: p, c: 'blue', arrow: true }, { a: [0, 0], b: q, c: 'red', arrow: true }]}
      label={`原点から、青い矢印が $${point(p)}$ へ、赤い矢印が $${point(q)}$ へ伸びる。黄色は、${small ? '' : '灰色の'}正方形の行き先`} />
  );
};
/** 成分が −most から most までの行列のうち、矢印 2 本と正方形の行き先が、図の範囲に入るもの */
const inside = (most: number, x: P2, y: P2): Mat[] => {
  const all = range(-most, most);
  return all.flatMap((a) => all.flatMap((b) => all.flatMap((c) => all.map((d): Mat => [[a, b], [c, d]]))))
    .filter((m) => tips(m).every(([u, v]) => u >= x[0] && u <= x[1] && v >= y[0] && v <= y[1]));
};
/** 2 本の矢印の開きぐあい。0 なら 1 本の直線に並び、1 なら直角 */
const openness = (m: Mat) => { const [p, q] = tips(m); return Math.abs(detOf(m)) / (Math.hypot(...p) * Math.hypot(...q)); };
/** 0 が無く、負の数が多すぎない行列 */
const plainly = (m: Mat, most: number) => m.flat().every((v) => v) && m.flat().filter((v) => v < 0).length <= most;

const [X, Y]: [P2, P2] = [[-3, 5], [-2, 4]];
/** 行列式が 1 か −1 のもの。逆行列が、もとの行列と同じになるものは除く */
const UNITS = inside(5, X, Y).filter((m) => Math.abs(detOf(m)) === 1 && plainly(m, 2) && openness(m) > 0.15 && `${back(m)}` !== `${m}`);
const SMALL = inside(3, X, Y).filter((m) => Math.abs(detOf(m)) === 1 && plainly(m, 2));
/** 選ぶ図。矢印の長さが 0 のものは除く */
const BOX = inside(3, [-3, 3], [-3, 3]).filter((m) => tips(m).slice(0, 2).every(([u, v]) => u || v));
/** つぶれた図。赤が青をかくさないように、反対向きか、青のほうが長いものだけ */
const FLAT = BOX.filter((m) => { const [p, q] = tips(m); return !detOf(m) && p[0] && p[1] && (p[0] * q[0] + p[1] * q[1] < 0 || Math.hypot(...p) > Math.hypot(...q) + 0.9); });
/** くらべる図。広く開いたもの、裏返しのもの、細いけれどつぶれていないもの */
const OTHERS = [BOX.filter((m) => detOf(m) > 0 && openness(m) > 0.45), BOX.filter((m) => detOf(m) < 0 && openness(m) > 0.45), BOX.filter((m) => openness(m) > 0.25 && openness(m) < 0.4)];

export default [
  // 行列式が 1 か −1 の逆行列
  (r) => {
    const m = r.pick(UNITS);
    const same = detOf(m) === 1;
    return cells(`$A = ${mat(m)}$ を掛けると、灰色の正方形が、黄色の平行四辺形に動きました。元に戻す逆行列 $A^{−1}$ は？`, back(m), `左上と右下を入れかえ、残りの 2 つの符号を変えると、$${mat(turned(m))}$ です。行列式は $${cross(m)} = ${n(detOf(m))}$ なので、${same ? 'これがそのまま $A^{−1}$ です' : `−1 で割って、$A^{−1} = ${mat(back(m))}$ です`}。`, { fig: moved(m, X, Y) });
  },
  // 逆行列で、連立方程式を解く
  (r) => {
    for (;;) {
      const m = r.pick(SMALL);
      const [x, y] = [r.signed(5), r.signed(5)];
      const [u, v] = apply(m, [x, y]);
      if (!u || !v || Math.max(Math.abs(u), Math.abs(v)) > 12) continue;
      const inv = back(m);
      const eq = ([a, b]: P2, c: number) => `${co(a)}x${term(b, 'y')} = ${n(c)}`;
      const row = ([a, b]: P2, to: number) => `$${n(a)} × ${by(u)} + ${by(b)} × ${by(v)} = ${n(to)}$`;
      return num(`連立方程式 $${eq(m[0], u)}$、$${eq(m[1], v)}$ の係数の行列は、逆行列が $${mat(inv)}$ です。$x$ と $y$ は？`, [x, y], `$[x; y] = ${mat(inv)}${mat([[u], [v]])}$ です。$x$ は ${row(inv[0], x)}、$y$ は ${row(inv[1], y)} です。`, { parts: [['$x =$'], ['$y =$']], neg: true });
    }
  },
  // 行列式で割るまえの行列
  (r) => {
    for (;;) {
      const m: Mat = [[r.int(1, 6), r.int(1, 6)], [r.int(1, 6), r.int(1, 6)]];
      if (r.int(0, 2) === 0) m[r.int(0, 1)][r.int(0, 1)] *= -1;
      const det = detOf(m);
      if (det < 2 || det > 5) continue;
      const b = turned(m);
      return cells(`$A = ${mat(m)}$ の行列式は ${det} です。逆行列 $A^{−1}$ は、ある行列 $B$ の $${fr(1, det)}$ 倍です。$B$ は？`, b, `左上と右下を入れかえ、残りの 2 つの符号を変えて、$B = ${mat(b)}$ です。$${mat(m)}${mat(b)} = ${mat([[det, 0], [0, det]])}$ となるので、${det} で割ると、単位行列 $[1 0; 0 1]$ になります。`);
    }
  },
  // 逆行列の無い行列の図
  (r) => {
    const m = r.pick(FLAT);
    const [p, q] = tips(m);
    return look('いろいろな行列で、1 辺が 1 の正方形を動かしました。逆行列が無い行列の図は？ 青は $(1, 0)$、赤は $(0, 1)$ の行き先です。', [m, ...OTHERS.map((set) => r.pick(set))].map((v) => moved(v, [-3, 3], [-3, 3], true)), `青が $${point(p)}$、赤が $${point(q)}$ の図です。行列式は $${cross(m)} = 0$ で、正方形が線につぶれています。ちがう点が同じ点に重なるので、元に戻せません。細い平行四辺形でも、面積が 0 でなければ戻せます。`);
  },
  // 逆行列が無くなる k
  (r) => {
    const [b, c] = r.pick([[1, 4], [1, 9], [2, 8], [4, 9], [3, 12], [2, 18], [5, 5], [3, 3]]);
    const sign = r.pick([1, 1, -1]);
    const [p, q] = r.shuffle([b * sign, c * sign]);
    const k = Math.sqrt(b * c);
    const m = r.pick([true, false]) ? [['k', p], [q, 'k']] : [[p, 'k'], ['k', q]];
    return num(`$${mat(m)}$ に逆行列が無いのは、$k$ が 2 つの値のときです。その 2 つの値は？`, [-k, k], `行列式が 0 のとき、逆行列はありません。$${cross(m)} = 0$ から、$k^2 = ${b * c}$ です。2 乗して ${b * c} になる数は、−${k} と ${k} の 2 つあります。`, { parts: [['小さいほうは'], ['大きいほうは']], neg: true });
  },
] satisfies Drill;
