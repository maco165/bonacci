import { Plane } from '../lib/charts';
import { co, look, n, num, pick, plot, term, type Drill } from '../lib/drill';

const LINE = (a: number, b: number) => `$y = ${co(a)}x${term(b)}$`;
/** 図の説明。傾きと切片は書かず、目で読み取れる 2 点を書く */
const through = (a: number, b: number) => `点 (0, ${n(b)}) と点 (1, ${n(a + b)}) を通る直線`;
const view = { x: [-5, 5] as [number, number], y: [-5, 5] as [number, number] };

export default [
  // グラフから、式を読む
  (r) => {
    const [a, b] = [r.signed(3), r.signed(3)];
    return pick('このグラフの式は？', [LINE(a, b), LINE(-a, b), LINE(a, -b), LINE(b === a ? 2 * a : b, a)], `$y$ 軸と交わる所が ${n(b)} なので、切片は ${n(b)}。右へ 1 進むと${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動くので、傾きは ${n(a)} です。`, { fig: <Plane {...view} curves={[{ f: (x) => a * x + b, c: 'blue' }]} label={through(a, b)} /> });
  },
  // 式から、グラフを選ぶ
  (r) => {
    const [a, b] = [r.pick([-2, -1, 1, 2]), r.signed(3)];
    const draw = (p: number, q: number) => <Plane small {...view} num={0} curves={[{ f: (x) => p * x + q, c: 'blue' }]} label={through(p, q)} />;
    return look(`${LINE(a, b)} のグラフは？ 1 目もりは 1 です。`, [draw(a, b), draw(-a, b), draw(a, -b), draw(-a, -b)], `切片が ${n(b)} なので、$y$ 軸の ${n(b)} を通ります。傾きが ${n(a)} なので、右へ 1 進むと${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動きます。`);
  },
  // グラフをかく
  (r) => {
    const a = r.pick([-3, -2, -1, 1, 2, 3]);
    const b = r.int(-3, 3);
    return plot(`${LINE(a, b)} のグラフが通る点を、2 つ打ってください。`, { ...view, need: 2, on: (x, y) => y === a * x + b, show: [{ f: (x) => a * x + b }] }, `まず、切片の点 $(0, ${n(b)})$。そこから右へ 1、${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 進んだ $(1, ${n(a + b)})$ も通ります。`);
  },
  // 変化の割合
  (r) => {
    const [a, b, d] = [r.signed(5, [1, -1]), r.signed(9), r.int(2, 6)];
    return num(`一次関数 ${LINE(a, b)} で、$x$ が ${d} 増えると、$y$ はいくつ増える？ 減るときは、負の数で答えます。`, a * d, `$x$ が 1 増えるごとに、$y$ は ${n(a)} ずつ変わります。これを変化の割合といい、傾きと同じ数です。$${a < 0 ? `(${n(a)})` : a} × ${d} = ${n(a * d)}$`, { neg: true });
  },
  // 2 点から、式を求める
  (r) => {
    const [a, b, p] = [r.signed(4), r.signed(6), r.int(1, 3)];
    const q = p + r.int(1, 3);
    return num(`2 点 $(${p}, ${n(a * p + b)})$ と $(${q}, ${n(a * q + b)})$ を通る直線の式は？`, [a, b], `傾きは、$y$ の増えた量 ÷ $x$ の増えた量で ${n(a)}。$y = ${co(a)}x + b$ に $(${p}, ${n(a * p + b)})$ を入れると、$b = ${n(b)}$ です。`, { neg: true, parts: [['$y =$', '$x +$'], ['']] });
  },
] satisfies Drill;
