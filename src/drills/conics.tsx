import { Plane, type Curve, type P2 } from '../lib/charts';
import { look, n, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

type Ink = Partial<Pick<Curve, 'c' | 'dash'>>;
const ellipse = (a: number, b: number, o: Ink = {}): Curve => ({ p: (t: number): P2 => [a * Math.cos(t), b * Math.sin(t)], t: [0, 2 * Math.PI], c: 'blue', ...o });
/** 双曲線の 2 本の枝。side が true なら左右に、false なら上下に開く */
const hyper = (a: number, b: number, side: boolean, o: Ink = {}): Curve[] => [1, -1].map((s) => ({ p: (t: number): P2 => (side ? [s * a * Math.cosh(t), b * Math.sinh(t)] : [a * Math.sinh(t), s * b * Math.cosh(t)]), t: [-3, 3], c: 'blue', ...o }));
/** y^2 = 4px か、x^2 = 4py */
const para = (p: number, side: boolean): Curve => ({ p: (t: number): P2 => (side ? [(t * t) / (4 * p), t] : [t, (t * t) / (4 * p)]), t: [-7, 7], c: 'blue' });
/** 分数の形の項。x^2 の下が m */
const over = (x: string, m: number) => fr(`${x}^2`, m);
/** 軸の目もりの数字を、曲線より上に重ねて描く。曲線が数字を横切っても読める。unit は、図の 1 目もりの大きさ */
const marks = (xs: number[], ys: number[], unit: number) => {
  const at = (v: number, x: number, y: number) => ({ a: [x, y] as P2, b: [x, y] as P2, name: n(v) });
  return {
    xt: xs.map((v): [number, string] => [v, '']),
    yt: ys.map((v): [number, string] => [v, '']),
    segs: [...xs.map((v) => at(v, v, -12 / unit)), ...ys.map((v) => at(v, -(6 + 4.2 * n(v).length) / unit, v))],
  };
};
/** 大きい図の、軸の目もり。x は ±6、y は ±4 まで */
const wide = marks([...range(-6, -1), ...range(1, 6)], [...range(-4, -1), ...range(1, 4)], 26);

export default [
  // 式から、グラフを選ぶ
  (r) => {
    const box = { small: true, x: [-6, 6] as P2, y: [-6, 6] as P2 };
    if (r.pick([true, true, false])) {
      const [a, b] = r.pick([[4, 2], [2, 4], [5, 3], [3, 5], [4, 3], [3, 4], [5, 2], [2, 5]]);
      const both = marks([a, b], [a, b], 14.5);
      const [oval, turned, side, up] = [
        <Plane {...box} {...both} curves={[ellipse(a, b)]} label={`x 軸と ±${a}、y 軸と ±${b} で交わる、閉じた曲線`} />,
        <Plane {...box} {...both} curves={[ellipse(b, a)]} label={`x 軸と ±${b}、y 軸と ±${a} で交わる、閉じた曲線`} />,
        <Plane {...box} {...both} curves={hyper(a, b, true)} label={`x 軸と ±${a} で交わり、左右に開く 2 本の曲線`} />,
        <Plane {...box} {...both} curves={hyper(a, b, false)} label={`y 軸と ±${b} で交わり、上下に開く 2 本の曲線`} />,
      ];
      const [sign, right, one] = r.pick<[string, number, string]>([['+', 0, '1'], ['−', 1, '1'], ['−', 2, '−1']]);
      const opts = right === 0 ? [oval, turned, side, up] : right === 1 ? [side, up, oval, turned] : [up, side, oval, turned];
      return look(`$${over('x', a * a)} ${sign} ${over('y', b * b)} = ${one}$ のグラフは？`, opts, right === 0 ? `$y = 0$ とすると $x = ±${a}$、$x = 0$ とすると $y = ±${b}$ です。どちらの軸とも交わる、楕円になります。` : right === 1 ? `$y = 0$ とすると $x = ±${a}$ です。$x = 0$ とすると、合う $y$ がありません。y 軸と交わらず、左右に開く双曲線です。` : `$x = 0$ とすると $y = ±${b}$ です。$y = 0$ とすると、合う $x$ がありません。x 軸と交わらず、上下に開く双曲線です。`);
    }
    const p = r.pick([0.5, 1, 1.5, 2]);
    const all = r.shuffle([[p, true], [-p, true], [p, false], [-p, false]] as [number, boolean][]);
    const word = ([q, side]: [number, boolean]) => (side ? (q > 0 ? '右' : '左') : q > 0 ? '上' : '下');
    const [q, side] = all[0];
    const [u, v] = side ? ['y', 'x'] : ['x', 'y'];
    return look(`$${u}^2 = ${4 * q === 1 ? '' : n(4 * q)}${v}$ のグラフは？`, all.map(([k, s]) => <Plane {...box} num={0} curves={[para(k, s)]} label={`頂点が原点で、${word([k, s])}に開く放物線`} />), `$${u}^2$ は 0 以上なので、$${v}$ は 0 ${q > 0 ? '以上' : '以下'}です。だから、原点を頂点にして${word(all[0])}に開く放物線になります。`);
  },
  // 楕円と双曲線の、焦点と距離
  (r) => {
    const [a, b, c] = r.pick([[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8]]);
    if (r.pick([true, false])) return num(`楕円 $${over('x', a * a)} + ${over('y', b * b)} = 1$ の焦点は $(±c, 0)$ です。正の数 $c$ と、楕円の上の点から 2 つの焦点までの距離の和は？`, [c, 2 * a], `$c^2 = ${a * a} − ${b * b} = ${c * c}$ なので、$c = ${c}$ です。距離の和は、x 軸の上の点 $(${a}, 0)$ で考えると、$2 × ${a} = ${2 * a}$`, { parts: [['$c =$'], ['距離の和']] });
    return num(`双曲線 $${over('x', b * b)} − ${over('y', c * c)} = 1$ の焦点は $(±c, 0)$ です。正の数 $c$ と、双曲線の上の点から 2 つの焦点までの距離の差は？`, [a, 2 * b], `双曲線では足します。$c^2 = ${b * b} + ${c * c} = ${a * a}$ なので、$c = ${a}$ です。距離の差は、頂点 $(${b}, 0)$ で考えると、$2 × ${b} = ${2 * b}$`, { parts: [['$c =$'], ['距離の差']] });
  },
  // 放物線の図から、焦点と準線
  (r) => {
    const [p, x, y] = r.pick([[1, 1, 2], [1, 4, 4], [2, 2, 4], [0.5, 2, 2], [4, 1, 4]]);
    const [k, up] = [r.pick([1, -1]), r.pick([1, -1])];
    const at: P2 = [k * x, up * y];
    return num('図は、頂点が原点で、x 軸を軸とする放物線です。点 P を通ります。焦点の x 座標と、準線の式は？', [k * p, -k * p], `$y^2 = 4px$ と置いて、P$(${n(at[0])}, ${n(at[1])})$ を入れると、$${y * y} = ${n(4 * at[0])}p$ から $p = ${n(k * p)}$ です。焦点は $(p, 0)$、準線は $x = −p$ なので、${n(k * p)} と ${n(-k * p)} です。`, { neg: true, parts: [['焦点の x 座標'], ['準線 $x =$']], fig: <Plane x={[-6, 6]} y={[-4.6, 4.6]} {...wide} curves={[para(k * p, true)]} points={[{ at, name: 'P', d: [k * 10, up * 8] }]} label={`頂点が原点で、${k > 0 ? '右' : '左'}に開く放物線。点 P(${n(at[0])}, ${n(at[1])}) を通る`} /> });
  },
  // 双曲線の図から、式を選ぶ
  (r) => {
    const [a, b] = r.pick([[3, 2], [2, 3], [4, 2], [4, 3], [3, 4], [2, 4]]);
    const side = r.pick([true, false]);
    const f = (m: number, k: number, sign: string, one: string) => `$${over('x', m * m)} ${sign} ${over('y', k * k)} = ${one}$`;
    const [right, flip] = side ? ['1', '−1'] : ['−1', '1'];
    const slope = reduce(b, a).join('/').replace(/\/1$/, '');
    return pick('図の青い双曲線の式は？ 赤い点線は、漸近線です。', [f(a, b, '−', right), f(a, b, '−', flip), f(b, a, '−', right), f(a, b, '+', '1')], `頂点は $${side ? `(±${a}, 0)` : `(0, ±${b})`}$ なので、${side ? `$x^2$ の下は ${a * a}、右辺は 1` : `$y^2$ の下は ${b * b}、右辺は −1`} です。漸近線の傾きは $±${rat(b, a)}$ で、${side ? `$y^2$ の下は ${b * b}` : `$x^2$ の下は ${a * a}`} と分かります。`, { fig: <Plane x={[-6, 6]} y={[-4.6, 4.6]} {...wide} curves={[...hyper(a, b, side), { f: (v) => (b / a) * v, c: 'red', dash: true }, { f: (v) => (-b / a) * v, c: 'red', dash: true }]} label={`${side ? `x 軸と ±${a} で交わり、左右に` : `y 軸と ±${b} で交わり、上下に`}開く双曲線。漸近線は、原点を通る傾き ±${slope} の直線`} /> });
  },
  // 焦点と、距離の和や差から式を作る
  (r) => {
    const parts: [string, string?][] = [['$x^2$ の下の数'], ['$y^2$ の下の数']];
    if (r.pick([true, true, false])) {
      const a = r.int(3, 9);
      const c = r.int(1, a - 1);
      const flat = r.pick([true, false]);
      const [m, k] = [a * a, a * a - c * c];
      return num(`2 点 $${flat ? `(${c}, 0), (−${c}, 0)` : `(0, ${c}), (0, −${c})`}$ からの距離の和が ${2 * a} である点の軌跡は、楕円 $${fr('x^2', '□')} + ${fr('y^2', '□')} = 1$ です。□ に入る数は？`, flat ? [m, k] : [k, m], `長い方の半径は、和の半分で ${a}。短い方の半径の 2 乗は $${a}^2 − ${c}^2 = ${k}$ です。焦点は ${flat ? 'x' : 'y'} 軸の上なので、${flat ? '$x^2$' : '$y^2$'} の下が $${a}^2 = ${m}$ になります。`, { parts });
    }
    const c = r.int(3, 9);
    const a = r.int(1, c - 1);
    return num(`2 点 $(${c}, 0), (−${c}, 0)$ からの距離の差が ${2 * a} である点の軌跡は、双曲線 $${fr('x^2', '□')} − ${fr('y^2', '□')} = 1$ です。□ に入る数は？`, [a * a, c * c - a * a], `頂点は、差の半分で $(±${a}, 0)$ なので、$x^2$ の下は $${a}^2 = ${a * a}$ です。$y^2$ の下は、焦点の $${c}^2$ との差で $${c}^2 − ${a}^2 = ${c * c - a * a}$`, { parts });
  },
] satisfies Drill;
