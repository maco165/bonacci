import { Plane } from '../lib/charts';
import { co, expr, look, n, num, pick, plot, term, type Drill } from '../lib/drill';

/** a(x − p)^2 + q */
const top = (a: number, p: number, q: number) => `${co(a)}${p ? `(x${term(-p)})` : 'x'}^2${term(q)}`;
const say = (a: number, p: number, q: number) => `頂点が点 (${n(p)}, ${n(q)}) で、${a > 0 ? '上' : '下'}に開いた放物線。頂点から横へ 1 進むと、${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動く`;
const view = { x: [-5, 5] as [number, number], y: [-5, 5] as [number, number] };

export default [
  // 式から、グラフを選ぶ
  (r) => {
    const [a, p, q] = [r.pick([1, -1]), r.signed(3), r.signed(3)];
    const draw = (b: number, s: number, t: number) => <Plane small {...view} num={0} curves={[{ f: (x) => b * (x - s) ** 2 + t, c: 'blue' }]} label={say(b, s, t)} />;
    return look(`$y = ${top(a, p, q)}$ のグラフは？`, [draw(a, p, q), draw(a, -p, q), draw(a, p, -q), draw(-a, p, q)], `$x = ${n(p)}$ のとき 2 乗の部分が 0 になるので、頂点は $(${n(p)}, ${n(q)})$ です。2 乗の前の符号が${a > 0 ? '正なので、上' : '負なので、下'}に開きます。`);
  },
  // グラフから、式を読む
  (r) => {
    const [a, p, q] = [r.pick([1, -1, 2, -2]), r.signed(3), r.signed(2)];
    const other = Math.abs(a) === 2 ? a / 2 : a * 2;
    return pick('この放物線の式は？', [`$y = ${top(a, p, q)}$`, `$y = ${top(a, -p, q)}$`, `$y = ${top(other, p, q)}$`, `$y = ${top(-a, p, q)}$`], `頂点は $(${n(p)}, ${n(q)})$ です。そこから右へ 1 進むと${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動くので、2 乗の前の数は ${n(a)} です。`, { fig: <Plane {...view} curves={[{ f: (x) => a * (x - p) ** 2 + q, c: 'blue' }]} label={say(a, p, q)} /> });
  },
  // 平方完成
  (r) => {
    const [a, p, q] = [r.pick([1, 1, -1, 2]), r.signed(4), r.signed(9)];
    const y = `$y = ${expr([a, -2 * a * p, a * p * p + q])}$`;
    const how = `$x^2${term(-2 * p, 'x')} = (x${term(-p)})^2 − ${p * p}$ を使うと、$y = ${top(a, p, q)}$ になります。`;
    if (r.pick([true, false])) return num(`${y} のグラフの頂点の座標は？`, [p, q], `${how}頂点は $(${n(p)}, ${n(q)})$ です。`, { neg: true, parts: [['$x =$'], ['$y =$']] });
    const name = a > 0 ? '最小値' : '最大値';
    return num(`二次関数 ${y} の${name}と、そのときの $x$ の値は？`, [q, p], `${how}$x = ${n(p)}$ のとき、${name} ${n(q)} です。`, { neg: true, parts: [[name], ['$x =$']] });
  },
  // グラフをかく
  (r) => {
    const a = r.pick([1, -1, 2, -2]);
    const [p, q] = [r.int(-3, 3), r.int(-3, 3)];
    const f = (x: number) => a * (x - p) ** 2 + q;
    return plot(`$y = ${top(a, p, q)}$ のグラフの頂点と、頂点から左右へ 1 ずつ進んだ所の点、合わせて 3 つを打ってください。`, { ...view, need: 3, on: (x, y) => Math.abs(x - p) <= 1 && y === f(x), show: [{ f }] }, `頂点は $(${n(p)}, ${n(q)})$。左右へ 1 進むと 2 乗の部分は 1 なので、${a > 0 ? '上' : '下'}へ ${Math.abs(a)} 動いた $(${n(p - 1)}, ${n(f(p - 1))})$ と $(${n(p + 1)}, ${n(f(p + 1))})$ を通ります。`);
  },
  // 範囲があるときの、最大と最小
  (r) => {
    const a = r.pick([1, -1]);
    const [left, right] = r.pick([[-2, 1], [-1, 2], [0, 3], [1, 3], [2, 3], [-3, 1], [-1, 3], [-2, -1], [-3, -1]]); // 頂点から見た、両端の位置
    const p = r.int(Math.max(-1, -3 - left), Math.min(2, 4 - right));
    const q = a * r.int(-5, Math.max(-left, right) === 3 ? -4 : -2);
    const f = (x: number) => a * (x - p) ** 2 + q;
    const [s, t] = [p + left, p + right];
    const [max, min] = [Math.max(f(s), f(t), ...(left < 0 && right > 0 ? [q] : [])), Math.min(f(s), f(t), ...(left < 0 && right > 0 ? [q] : []))];
    const [high, low] = ['最大値', '最小値'];
    const far = Math.abs(left) > right ? s : t;
    const why = left < 0 && right > 0
      ? `頂点 $x = ${n(p)}$ は範囲の中なので、${a > 0 ? low : high}は ${n(q)}。頂点から遠い方の端 $x = ${n(far)}$ で、${a > 0 ? high : low} ${n(f(far))} です。`
      : `${left === 0 || right === 0 ? '頂点は、範囲の端です' : '頂点は、範囲の外です'}。範囲の中では${f(t) > f(s) ? '増え' : '減り'}続けるので、$x = ${n(s)}$ で${f(t) > f(s) ? low : high} ${n(f(s))}、$x = ${n(t)}$ で${f(t) > f(s) ? high : low} ${n(f(t))} です。`;
    return num(`図の実線は、$y = ${expr([a, -2 * a * p, a * p * p + q])}$ ($${n(s)} ≤ x ≤ ${n(t)}$) のグラフです。最大値と最小値は？`, [max, min], why, {
      neg: true, parts: [[high], [low]],
      fig: <Plane x={[-4, 5]} y={[-6, 6]} h={230} curves={[{ f, c: 'soft', dash: true }, { f, from: s, to: t, c: 'blue' }]} points={[{ at: [s, f(s)], c: 'blue' }, { at: [t, f(t)], c: 'blue' }]} label={`${say(a, p, q)}。x が ${n(s)} から ${n(t)} までの所が、実線`} />,
    });
  },
] satisfies Drill;
