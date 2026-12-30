import { Plane } from '../lib/charts';
import { co, expr, frac, look, n, num, pick, rat, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

/** 引く数。負の数には、かっこを付ける */
const wrap = (v: number) => (v < 0 ? `(${n(v)})` : n(v));

export default [
  // 不定積分
  (r) => {
    const [a, b, c] = [r.int(1, 4), r.signed(4), r.signed(7)];
    const f = expr([3 * a, 2 * b, c]);
    const right = `$${expr([a, b, c, 0])} + C$`;
    return pick(`不定積分 $∫(${f}) dx$ は？ $C$ は積分定数です。`, [right, `$${expr([3 * a, 2 * b, c, 0])} + C$`, `$${expr([6 * a, 2 * b])} + C$`, `$${expr([a, b, 0, c])} + C$`], `微分すると $${f}$ に戻る関数をさがします。$x^2$ は $${fr(1, 3)}x^3$、$x$ は $${fr(1, 2)}x^2$ になり、数だけの項には $x$ が付きます。答えは ${right}`);
  },
  // 定積分
  (r) => {
    const [a, b, c, p] = [r.int(1, 2), r.signed(3), r.signed(5), r.int(-1, 1)];
    const q = r.int(p + 1, a > 1 ? 2 : 3);
    const F = (x: number) => a * x ** 3 + b * x * x + c * x;
    const v = F(q) - F(p);
    return num(`定積分 $∫_{${n(p)}}^{${n(q)}} (${expr([3 * a, 2 * b, c])}) dx$ の値は？`, v, `$[${expr([a, b, c, 0])}]_{${n(p)}}^{${n(q)}}$ を計算します。$x = ${n(q)}$ のとき ${n(F(q))}、$x = ${n(p)}$ のとき ${n(F(p))} なので、$${n(F(q))} − ${wrap(F(p))} = ${n(v)}$`, { neg: true });
  },
  // 曲線の下の面積
  (r) => {
    const [up, p] = [r.pick([1, -1]), r.int(-3, 0)];
    const q = p + 3;
    const c = up > 0 ? r.int(1, 3) : r.int(10, 12);
    const f = (x: number) => up * x * x + c;
    const F = (x: number) => up * x ** 3 + 3 * c * x; // 3 倍した値
    const v = (F(q) - F(p)) / 3;
    const low = rat(F(p), 3);
    const [y, body] = [expr([up, 0, c]), `${up > 0 ? '' : '−'}${fr(1, 3)}x^3${term(c, 'x')}`];
    return num(`放物線 $y = ${y}$ と $x$ 軸、直線 $x = ${n(p)}$, $x = ${n(q)}$ で囲まれた、色の部分の面積は？`, v, `グラフは $x$ 軸より上にあるので、そのまま積分します。$∫_{${n(p)}}^{${n(q)}} (${y}) dx = [${body}]_{${n(p)}}^{${n(q)}} = ${rat(F(q), 3)} − ${F(p) < 0 ? `(${low})` : low} = ${v}$`, {
      fig: <Plane x={[-4, 4]} y={[0, 13]} h={230} xt={[p, q].filter((x) => x).map((x) => [x, n(x)])} yt={[[5, '5'], [10, '10']]} curves={[{ f, c: 'blue' }]} fill={[{ f, from: p, to: q }]} segs={[{ a: [p, 0], b: [p, f(p)], c: 'blue' }, { a: [q, 0], b: [q, f(q)], c: 'blue' }]} label={`$y = ${y}$ のグラフと x 軸のあいだを、x = ${n(p)} から x = ${n(q)} まで塗った図`} />,
    });
  },
  // 放物線と、x 軸か直線で囲まれた面積
  (r) => {
    const line = r.pick([true, false]);
    const [p, q] = r.pick(line ? [[-1, 1], [-1, 2], [-2, 1], [0, 2], [-1, 3], [-3, 1], [0, 3], [-3, 0], [-2, 2]] : [[-3, -1], [-3, 0], [-3, 1], [-2, 1], [-2, 2], [-1, 2], [-1, 3], [0, 2], [0, 3], [1, 3]]);
    const [s, t, w] = [p + q, p * q, q - p];
    const ans: [number, number] = w === 3 ? [9, 2] : [w ** 3 / 2, 3];
    const down = expr([1, -s, t]);
    const [f, g] = [(x: number) => (line ? x * x : (x - p) * (x - q)), (x: number) => (line ? s * x - t : 0)];
    const straight = s ? `${co(s)}x${term(-t)}` : n(-t);
    const last = `${fr(`${w}^3`, 6)} = ${fr(...ans)}`;
    const names = [p, q].filter((x) => x).map((x): [number, string] => [x, n(x)]);
    return frac(line ? `放物線 $y = x^2$ と直線 $y = ${straight}$ で囲まれた部分の面積は？` : `放物線 $y = ${down}$ と $x$ 軸で囲まれた部分の面積は？`, ans, line ? `交点は $x = ${n(p)}, ${n(q)}$。直線が上なので、直線から放物線を引いて積分すると、幅の 3 乗 ÷ 6 になります。$∫_{${n(p)}}^{${n(q)}} (${expr([-1, s, -t])}) dx = ${last}$` : `交点は $x = ${n(p)}, ${n(q)}$。$x$ 軸より下にあるので、符号を変えて積分すると、幅の 3 乗 ÷ 6 になります。$−∫_{${n(p)}}^{${n(q)}} (${down}) dx = ${last}$`, {
      fig: line
        ? <Plane x={[-4, 4]} y={[-1, 10]} h={230} xt={names} yt={[[5, '5']]} curves={[{ f, c: 'blue' }, { f: g, c: 'red' }]} fill={[{ f, g, from: p, to: q }]} segs={[p, q].map((x) => ({ a: [x, 0], b: [x, x * x], dash: true, c: 'soft' }))} points={[p, q].map((x) => ({ at: [x, x * x] }))} label={`放物線 $y = x^2$ と直線 $y = ${straight}$ が、x = ${n(p)} と x = ${n(q)} で交わる図`} />
        : <Plane x={[-4, 4]} y={[-5, 5]} h={230} xt={[]} yt={[[-4, '−4'], [4, '4']]} curves={[{ f, c: 'blue' }]} fill={[{ f, from: p, to: q }]} points={[p, q].map((x, i) => ({ at: [x, 0], name: n(x), d: [i ? -8 : 8, -7] }))} label={`放物線 $y = ${down}$ が、x = ${n(p)} と x = ${n(q)} で x 軸と交わる図。あいだの部分は x 軸より下`} />,
    });
  },
  // f のグラフから、積分した F のグラフを選ぶ
  (r) => {
    const [p, k] = r.pick([[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]]);
    const view = { x: [-4, 4] as [number, number], y: [-4, 4] as [number, number] };
    const draw = (a: number, m: number) => <Plane small {...view} num={0} curves={[{ f: (x) => m * (x * x / 2 - a * x), c: 'blue' }]} label={`原点を通り、x = ${n(a)} が${m > 0 ? '谷' : '山'}になる放物線`} />;
    return look('図は $y = f(x)$ のグラフです。$F′(x) = f(x)$, $F(0) = 0$ となる $F(x)$ のグラフは？', [draw(p, k), draw(p, -k), draw(-p, k), draw(-p, -k)], `$F′(x) = f(x)$ なので、$f(x)$ が負の所で $F(x)$ は減り、正の所で増えます。$F(x)$ は $x = ${n(p)}$ まで${k > 0 ? '減り、そのあと増える' : '増え、そのあと減る'}ので、$x = ${n(p)}$ が${k > 0 ? '谷' : '山'}です。`, { fig: <Plane {...view} h={200} num={0} curves={[{ f: (x) => k * (x - p), c: 'red' }]} points={[{ at: [p, 0], name: n(p), d: [k > 0 ? -8 : 8, -7] }]} label={`$y = f(x)$ のグラフ。x = ${n(p)} で x 軸と交わる、右${k > 0 ? '上' : '下'}がりの直線`} /> });
  },
] satisfies Drill;
