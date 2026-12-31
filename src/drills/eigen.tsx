import { Plane, type P2 } from '../lib/charts';
import { cells, co, col, expr, gcd, look, mat, n, num, plot, rat, term, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

/** 行ごとに並べた、2 行 2 列の行列 */
type Mat = [P2, P2];
const apply = ([[a, b], [c, d]]: Mat, [x, y]: P2): P2 => [a * x + b * y, c * x + d * y];
const point = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 行と列を掛けて足す計算。答えまで書く */
const row = ([a, b]: P2, [x, y]: P2) => `$${n(a)} × ${by(x)} + ${by(b)} × ${by(y)} = ${n(a * x + b * y)}$`;
const big = (v: P2) => Math.max(...v.map(Math.abs));

/** 行列と、その固有値の 1 つと、固有ベクトル (第 1 成分は正) */
type Eig = { m: Mat; k: number; v: P2 };
const NS = range(-3, 5);
/** 固有値が 2 つとも整数で、ちがう数になる行列。1 つの行列に、固有値の小さい順で 2 つ */
const ALL: [Eig, Eig][] = NS.flatMap((a) => NS.flatMap((b) => NS.flatMap((c) => NS.flatMap((d) => {
  const root = Math.sqrt((a - d) ** 2 + 4 * b * c);
  if (!b || !c || !(root > 0) || !Number.isInteger(root)) return [];
  const [p, q] = [-1, 1].map((s): Eig => {
    const k = (a + d + s * root) / 2;
    const g = gcd(b, k - a) * Math.sign(b);
    return { m: [[a, b], [c, d]], k, v: [b / g, (k - a) / g] };
  });
  // 固有ベクトルの成分も、固有値も、小さい数だけにする
  return big(p.v) <= 3 && big(q.v) <= 3 && p.k >= -3 && q.k <= 7 ? [[p, q] as [Eig, Eig]] : [];
}))));
/** 0 倍と 1 倍を除いた、固有値と固有ベクトルの組 */
const PAIRS = ALL.flat().filter(({ k }) => k !== 0 && k !== 1);

/** 図の範囲。原点から左右と上下へ、この数まで */
const EDGE = 4;
const turned = (v: P2, w: P2) => Math.abs((Math.atan2(v[0] * w[1] - v[1] * w[0], v[0] * w[0] + v[1] * w[1]) * 180) / Math.PI);
/** 図から選ぶ問題。掛けた先まで図に入る固有ベクトルと、掛けると向きが 25° から 155° 変わる矢印 */
const SEEN = PAIRS.filter(({ m, k, v }) => big(m.flat() as P2) <= 3 && big(v) * Math.abs(k) <= EDGE).map((e) => ({
  ...e,
  others: range(1, 3).flatMap((x) => range(-3, 3).map((y): P2 => [x, y])).concat([[0, 1]]).filter((u) => {
    const w = apply(e.m, u);
    return gcd(...u) === 1 && big(w) <= EDGE && big(w) > 0 && turned(u, w) >= 25 && turned(u, w) <= 155;
  }),
})).filter(({ others }) => others.length >= 4);
/** 掛ける前の青い矢印と、掛けたあとの赤い矢印。短い青を上に描く */
const arrows = (v: P2, w: P2) => (
  <Plane small x={[-EDGE, EDGE]} y={[-EDGE, EDGE]} num={0} segs={[{ a: [0, 0], b: w, c: 'red', arrow: true }, { a: [0, 0], b: v, c: 'blue', arrow: true }]}
    label={`原点から、青い矢印が $${point(v)}$ へ、赤い矢印が $${point(w)}$ へ伸びる`} />
);

/** 向きのちがう 2 本の固有ベクトル */
const TWO: [P2, P2][] = [[[1, 1], [1, -1]], [[1, 1], [1, 0]], [[1, 2], [1, 0]], [[1, 1], [0, 1]], [[2, 1], [-1, 1]], [[2, 1], [1, 1]], [[1, 2], [1, 1]], [[1, 2], [-1, 1]], [[2, 1], [1, -1]], [[3, 1], [1, 1]]];

export default [
  // 掛けて、何倍になったかを読む
  (r) => {
    const { m, k, v } = r.pick(PAIRS);
    return num(`$${col(...v)}$ は、$A = ${mat(m)}$ の固有ベクトルです。固有値 (掛けると何倍になるか) は？`, k, `1 行目は ${row(m[0], v)}、2 行目は ${row(m[1], v)} です。$A${col(...v)} = ${co(k)}${col(...v)}$ なので、固有値は ${n(k)} です。${k < 0 ? '負の数なので、矢印は反対を向きます。' : ''}`, { neg: true });
  },
  // 掛ける前とあとの図から、固有ベクトルを選ぶ
  (r) => {
    const { m, k, v, others } = r.pick(SEEN);
    return look(`$A = ${mat(m)}$ を青い矢印に掛けると、赤い矢印になります。掛けても同じ直線の上に残る、$A$ の固有ベクトルは？`, [v, ...r.shuffle(others).slice(0, 3)].map((u) => arrows(u, apply(m, u))), `青い $${point(v)}$ は、赤い $${point(apply(m, v))}$ になります。ちょうど $${n(k)}$ 倍で、${k < 0 ? '反対を向きますが、' : ''}同じ直線の上です。ほかの 3 つは、向きがずれています。`);
  },
  // 行列式が 0 になる条件から、固有値を求める
  (r) => {
    const [{ m, k: p }, { k: q }] = r.pick(ALL);
    const [[a, b], [c, d]] = m;
    const minus = (v: number) => (v ? `(${n(v)} − λ)` : '(−λ)');
    const from = (v: number) => (v ? `(λ${term(-v)})` : 'λ');
    return num(`$A = ${mat(m)}$ の固有値は、2 つあります。小さいほうと大きいほうは？`, [p, q], `$A − λE$ の行列式が 0 になる $λ$ です。$${minus(a)}${minus(d)} − ${by(b)} × ${by(c)} = 0$ を整理すると、$${expr([1, -p - q, p * q], 'λ')} = 0$ です。$${p && !q ? `${from(q)}${from(p)}` : `${from(p)}${from(q)}`} = 0$ から、$λ = ${n(p)}, ${n(q)}$ です。`, { neg: true, parts: [['小さいほう'], ['大きいほう']] });
  },
  // 固有ベクトルが並ぶ直線を引く
  (r) => {
    const { m, k, v: [x, y] } = r.pick(PAIRS);
    const [[a, b]] = m;
    return plot(`$A = ${mat(m)}$ の、固有値 ${n(k)} の固有ベクトルは、原点を通る 1 本の直線の上に並びます。その直線が通る点を、2 つ打ってください。`, { x: [-5, 5], y: [-5, 5], need: 2, on: (s, t) => t * x === s * y, show: [{ f: (s) => (s * y) / x }] },
      `$A[x; y] = ${co(k)}[x; y]$ の 1 行目は、$${a ? `${co(a)}x${term(b, 'y')}` : `${co(b)}y`} = ${co(k)}x$ です。まとめると $y = ${y % x ? rat(y, x) : co(y / x)}x$ になります。第 1 成分を ${x} にすると、固有ベクトルは $${col(x, y)}$ です。`);
  },
  // 固有ベクトルに分けて、続けて掛ける
  (r) => {
    const [v, w] = r.pick(TWO);
    const k = r.pick([2, 3, 3, 4]);
    // 何倍になるかの大きさは、2 本でちがう数にする
    const [p, ...rest] = r.shuffle([-2, -1, 1, 2, 3, 4].filter((s) => Math.abs(s) ** k <= 32));
    const q = rest.find((s) => Math.abs(s) !== Math.abs(p)) as number;
    const [s, t] = [r.pick([1, 1, 2]), r.pick([1, -1])];
    const [pp, qq] = [p ** k, q ** k];
    const to = [0, 1].map((i) => s * pp * v[i] + t * qq * w[i]);
    return cells(`$~v = ${col(...v)}$ は固有値 ${n(p)}、$~w = ${col(...w)}$ は固有値 ${n(q)} の、$A$ の固有ベクトルです。$${co(s)}~v${term(t, '~w')}$ に $A$ を ${k} 回掛けると？`, [[to[0]], [to[1]]], `$A$ を ${k} 回掛けると、$~v$ は $${by(p)}^${k} = ${n(pp)}$ 倍、$~w$ は $${by(q)}^${k} = ${n(qq)}$ 倍になります。だから、$${co(s * pp)}${col(...v)}${term(t * qq, col(...w))} = ${col(...to)}$ です。`);
  },
] satisfies Drill;
