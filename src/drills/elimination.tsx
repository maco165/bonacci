import { Plane, type Curve } from '../lib/charts';
import { cells, co, look, mat, n, num, pick, term, type Drill } from '../lib/drill';
import type { Color } from '../lib/svg';

/** x の係数、y の係数、右辺の数 */
type Row = [number, number, number];
/** 行を式に戻す。係数が 0 の項は書かない */
const eq = ([a, b, c]: Row) => `${a ? `${co(a)}x${term(b, 'y')}` : `${co(b)}y`} = ${n(c)}`;
/** y の項から書いた式 */
const turned = ([a, b, c]: Row) => `${co(b)}y${term(a, 'x')} = ${n(c)}`;
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** a − k × v の計算 */
const less = (a: number, k: number, v: number) => `${n(a)} − ${n(k)} × ${by(v)} = ${n(a - k * v)}`;

/** 式の直線。原点からいちばん近い点から、両側へ伸ばす。y の項が無い、たての直線も引ける */
const line = ([a, b, c]: Row, color: Color): Curve => {
  const s = a * a + b * b;
  return { p: (t) => [(a * c + b * t) / s, (b * c - a * t) / s], t: [-9 * Math.sqrt(s), 9 * Math.sqrt(s)], c: color };
};
const two = (blue: Row, red: Row) => <Plane small x={[-1, 5]} y={[-1, 5]} num={0} curves={[line(blue, 'blue'), line(red, 'red')]} label={`青い直線 $${eq(blue)}$ と、赤い直線 $${eq(red)}$`} />;

export default [
  // 式から、行列を作る
  (r) => {
    for (;;) {
      const [x, y] = [r.signed(4), r.signed(4)];
      const [p, q] = [[r.pick([1, 1, -1]), r.signed(5, [1, -1])], [r.signed(5, [1, -1]), r.signed(5, [1, -1])]].map(([a, b]): Row => [a, b, a * x + b * y]);
      if (p[0] * q[1] === p[1] * q[0] || [p[2], q[2]].some((c) => Math.abs(c) > 20)) continue;
      const rows = r.shuffle([p, q]);
      // 少なくとも 1 つは、y の項から書く
      const styles = r.pick([[eq, turned], [turned, eq], [turned, turned]]);
      const [s, t] = rows.map((row, i) => styles[i](row));
      return cells(`$${s}$ と $${t}$ を、式の順に 1 行ずつ、行列に並べます。列は左から、$x$ の係数、$y$ の係数、右辺の数です。どんな行列？`, rows, `$x$ の項を先に書くと、$${eq(rows[0])}$ と $${eq(rows[1])}$ です。${p[0] < 0 ? '$−x$ の係数は −1' : '数の付いていない $x$ の係数は 1'} です。並べると、$${mat(rows)}$ になります。`);
    }
  },
  // 1 行の掃き出し
  (r) => {
    for (;;) {
      const [a, k, b] = [r.pick([1, 1, 2]), r.int(2, 4), r.signed(4)];
      const [x, y, d] = [r.signed(4), r.signed(4), r.signed(6)];
      const p: Row = [a, b, a * x + b * y];
      const q: Row = [a * k, b * k + d, p[2] * k + d * y];
      if (!q[1] || Math.abs(p[2]) > 9 || Math.abs(q[2]) > 20) continue;
      return cells(`$${mat([p, q])}$ の 2 行目から、1 行目の何倍かを引いて、左下の数を 0 にします。新しい 2 行目は？`, [[0, d, d * y]], `左下の ${q[0]} は、1 行目の先頭の ${a} の ${k} 倍です。1 行目の ${k} 倍を引くと、$${less(q[0], k, a)}$、$${less(q[1], k, b)}$、$${less(q[2], k, p[2])}$ となり、$x$ が消えます。`);
    }
  },
  // 階段の形から、文字 3 つを下から順に
  (r) => {
    for (;;) {
      const [x, y, z] = [r.signed(5), r.signed(5), r.signed(5)];
      const [b, c, d, e] = [r.signed(3), r.signed(3), r.signed(3), r.int(2, 5)];
      const [u, v, w] = [x + b * y + c * z, y + d * z, e * z];
      if (Math.abs(u) > 20) continue;
      const sub = (k: number, s: number) => ` ${k < 0 ? '+' : '−'} ${Math.abs(k)} × ${by(s)}`;
      return num(`連立方程式の行列を掃き出すと、$${mat([[1, b, c, u], [0, 1, d, v], [0, 0, e, w]])}$ になりました。左から $x$、$y$、$z$ の係数と、右辺の数です。$x$、$y$、$z$ は？`, [x, y, z], `いちばん下の行は $${e}z = ${n(w)}$ なので、$z = ${n(z)}$ です。上の行へ順に入れて、$y = ${n(v)}${sub(d, z)} = ${n(y)}$、$x = ${n(u)}${sub(b, y)}${sub(c, z)} = ${n(x)}$ です。`, { parts: [['$x =$'], ['$y =$'], ['$z =$']], neg: true });
    }
  },
  // 掃き出しても、交わる点は動かない
  (r) => {
    for (;;) {
      const [x, y] = [r.int(1, 3), r.int(1, 3)];
      const [b, k, d] = [r.pick([1, 2, -1, -2]), r.pick([2, 3]), r.signed(4)];
      const blue: Row = [1, b, x + b * y];
      const red: Row = [k, b * k + d, k * x + (b * k + d) * y];
      if (!red[1] || x === y) continue;
      const flat = (v: number): Row => [0, 1, v];
      // 交わる点が動いた図、たての線にした図、青のほうを変えた図と比べる
      const wrong = [two(blue, flat(y === 1 ? 2 : y + r.pick([1, -1]))), two(blue, [1, 0, x]), two(flat(y), red)];
      return look(`$${eq(blue)}$ (青) と $${eq(red)}$ (赤) の直線は、点 $(${x}, ${y})$ で交わります。赤の式から、青の式の ${k} 倍を引くと、2 本の直線はどうなる？ 1 目もりは 1 です。`, [two(blue, flat(y)), ...wrong], `$x$ が消えて、赤の式は $${eq([0, d, d * y])}$${d === 1 ? '' : `、つまり $y = ${y}$`} です。$x$ 軸に平行な直線になります。青の式は変わらず、交わる点も $(${x}, ${y})$ のままです。`);
    }
  },
  // 最後の行から、解がいくつあるかを読む
  (r) => {
    const kind = r.int(0, 2);
    const [b, c] = [r.signed(4), r.signed(9)];
    const [d, y] = [kind ? 0 : r.signed(5, [1]), r.int(-3, 3)];
    const e = kind === 1 ? r.signed(9) : d * y;
    const why = [
      `2 行目は $${co(d)}y = ${n(e)}$ なので、$y = ${n(y)}$ です。1 行目に入れると、$x$ も 1 つに決まります。文字の数と同じ、2 つの行が残っています。`,
      `2 行目は $0x + 0y = ${n(e)}$ という式です。$x$ と $y$ がどんな数でも、左辺は 0 なので、合う組はありません。`,
      `2 行目は $0x + 0y = 0$ なので、いつでも成り立ちます。残る条件は $${eq([1, b, c])}$ の 1 つだけなので、合う組はいくつもあります。`,
    ][kind];
    return pick(`文字が $x$ と $y$ の連立方程式で、行列を掃き出すと、$${mat([[1, b, c], [0, d, e]])}$ になりました。解はいくつある？`, ['1 つに決まる', '1 つも無い', 'いくつもある'], why, { keep: kind });
  },
] satisfies Drill;
