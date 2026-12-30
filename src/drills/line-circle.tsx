import { Plane, type P2 } from '../lib/charts';
import { co, expr, gcd, n, num, pick, plot, rat, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 点の名前の場所。y 軸の上の点では、軸に重ならないように右へずらす。いちばん上の点だけは、軸の名前の y をよけて左へ */
const off = ([x, y]: P2, down: number): P2 => [x ? 0 : y > 3 ? -8 : 8, down];
/** 円を、媒介変数の曲線で描く */
const ring = (a: number, b: number, r: number) => ({ p: (t: number): P2 => [a + r * Math.cos(t), b + r * Math.sin(t)], t: [0, Math.PI * 2] as P2, c: 'blue' as const });
const circle = (a: number, b: number, right: number) => `$(x${term(-a)})^2 + (y${term(-b)})^2 = ${right}$`;
/** 横の差、たての差と、距離の k√m */
const GAPS = [[3, 4, 5, 1], [4, 3, 5, 1], [8, 6, 10, 1], [6, 8, 10, 1], [2, 2, 2, 2], [3, 3, 3, 2], [4, 4, 4, 2], [5, 5, 5, 2], [2, 4, 2, 5], [4, 2, 2, 5], [3, 6, 3, 5], [6, 3, 3, 5], [2, 6, 2, 10], [6, 2, 2, 10]];
/** 円 x² + y² = 25 と、直線 y = mx + c が交わる所の x 座標 */
const CROSS = [[1, 1, -4, 3], [1, -1, -3, 4], [-1, 1, -3, 4], [-1, -1, -4, 3], [-1, 7, 3, 4], [1, 7, -4, -3], [1, 5, -5, 0], [-1, 5, 0, 5], [1, -5, 0, 5], [2, 5, -4, 0], [2, -5, 0, 4], [3, 5, -3, 0], [3, -5, 0, 3], [-2, 5, 0, 4]];

export default [
  // 2 点間の距離
  (r) => {
    const [w, h, k, m] = r.pick(GAPS);
    const [x, y, up] = [r.int(-5, 5 - w), r.int(-4, 4 - h), r.pick([true, false])];
    const [A, B]: P2[] = up ? [[x, y], [x + w, y + h]] : [[x, y + h], [x + w, y]];
    const all = w * w + h * h;
    return num(`2 点 $A${at(A)}$, $B${at(B)}$ のあいだの距離は？`, k, `横の差は ${w}、たての差は ${h} です。三平方の定理で、$AB = √{${w}^2 + ${h}^2} = √{${all}} = ${k}${m > 1 ? `√${m}` : ''}$`, {
      ...(m > 1 ? { parts: [['', `$√${m}$`]] } : {}),
      fig: <Plane x={[-6, 6]} y={[-4.500, 4.500]} num={0} segs={[{ a: A, b: B, c: 'blue' }]} points={[{ at: A, name: '$A$', d: off(A, up ? 8 : -8) }, { at: B, name: '$B$', d: off(B, up ? -8 : 8) }]} label={`点 $A${at(A)}$ と点 $B${at(B)}$ を結んだ線分`} />,
    });
  },
  // 内分点と外分点
  (r) => {
    const [[m, k], inside] = [r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]), r.pick([true, false])];
    const [A, v]: P2[] = [[r.int(-3, 3), r.int(-3, 3)], [r.signed(2), r.signed(2)]];
    const go = (t: number): P2 => [A[0] + v[0] * t, A[1] + v[1] * t];
    const [B, P] = inside ? [go(m + k), go(m)] : [go(Math.abs(m - k)), go(m > k ? m : -m)];
    const [a, by] = inside ? [`${k}`, `${m} + ${k}`] : [`(−${k})`, `${m} − ${k}`];
    const sum = (i: 0 | 1) => fr(`${a} × ${par(A[i])} + ${m} × ${par(B[i])}`, by);
    return num(`$A${at(A)}$, $B${at(B)}$ を結ぶ線分を、$${m} : ${k}$ に${inside ? '内分' : '外分'}する点の座標は？`, P, `$A$ の座標に ${inside ? k : `−${k}`}、$B$ の座標に ${m} を掛けて足し、$${by}$ で割ります。$x = ${sum(0)} = ${n(P[0])}$ です。同じように、$y = ${sum(1)} = ${n(P[1])}$`, { neg: true, parts: [['$x =$'], ['$y =$']] });
  },
  // 平行な直線と、垂直な直線をかく
  (r) => {
    const [a, b, p, q] = [r.pick([-3, -2, -1, 1, 2, 3]), r.signed(4), r.int(-2, 2), r.int(-2, 2)];
    const same = q !== a * p + b && r.pick([true, false]);
    const [dx, dy] = same ? [1, a] : [Math.abs(a), -Math.sign(a)];
    const f = (x: number) => (dy / dx) * (x - p) + q;
    return plot(`点 $${at([p, q])}$ を通り、直線 $y = ${co(a)}x${term(b)}$ に${same ? '平行' : '垂直'}な直線を、2 点を打ってかいてください。`, {
      x: [-5, 5], y: [-5, 5], need: 2, on: (x, y) => Math.abs(f(x) - y) < 1e-9, show: [{ f }],
    }, `${same ? `平行な直線は、傾きが同じ ${n(a)} です。` : `垂直な 2 直線は、傾きの積が −1 です。もとの傾きが ${n(a)} なので、かく直線の傾きは $${rat(dy, dx)}$ です。`}$${at([p, q])}$ から右へ ${dx}、${dy > 0 ? '上' : '下'}へ ${Math.abs(dy)} 進んだ $${at([p + dx, q + dy])}$ も通ります。`);
  },
  // 円の式
  (r) => {
    const R = r.int(2, 3);
    const b = r.signed(4 - R);
    const a = r.signed(3, [b, -b]);
    const opts = [circle(a, b, R * R), circle(-a, -b, R * R), circle(a, b, R), circle(b, a, R * R)];
    // 目もりの字は、円の線と中心の点に重ならない所にだけ付ける。x 軸の −1 は、右どなりの O と続いて −10 に見えるので付けない
    const clear = (x: number, y: number) => Math.abs(Math.hypot(x - a, y - b) - R) > 0.400;
    const marks = (max: number, ok: (v: number) => boolean) => range(-max, max).filter((v) => v && ok(v)).map((v): [number, string] => [v, n(v)]);
    if (r.pick([true, true, false])) return pick('この円の方程式は？', opts, `中心は $${at([a, b])}$、半径は ${R} です。中心からの距離の 2 乗が $${R}^2 = ${R * R}$ なので、${opts[0]}`, {
      fig: <Plane x={[-6, 6]} y={[-4.500, 4.500]} xt={marks(6, (v) => v !== -1 && clear(v, -0.450))} yt={marks(4, (v) => clear(-0.500, v) && (a !== -1 || v !== b))} curves={[ring(a, b, R)]} points={[{ at: [a, b] }]} label={`中心が $${at([a, b])}$ で、半径が ${R} の円`} />,
    });
    return pick(`円 $x^2 + y^2${term(-2 * a, 'x')}${term(-2 * b, 'y')}${term(a * a + b * b - R * R)} = 0$ を、中心と半径が分かる形に直すと？`, opts, `$x$ と $y$ を、それぞれ平方完成します。両辺に ${a * a} と ${b * b} を足して整理すると、${opts[0]} です。中心は $${at([a, b])}$、半径は ${R}`);
  },
  // 円と直線
  (r) => {
    if (r.pick([true, false])) {
      const [[a, b, size], R] = [r.pick([[3, 4, 5], [4, 3, 5], [3, -4, 5], [4, -3, 5], [5, 12, 13], [12, 5, 13]]), r.int(1, 4)];
      const k = size * R;
      return num(`直線 $${a}x${term(b, 'y')} = k$ ($k > 0$) が、円 $x^2 + y^2 = ${R * R}$ に接します。$k$ の値は？`, k, `接するのは、中心 $(0, 0)$ から直線までの距離が、半径 ${R} と同じときです。距離は $${fr('k', `√{${a}^2 + ${par(b)}^2}`)} = ${fr('k', size)}$ なので、$k = ${R} × ${size} = ${k}$`, {
        fig: <Plane x={[-7, 7]} y={[-4.800, 4.800]} num={0} grid={0} curves={[ring(0, 0, R), { f: (x) => (k - a * x) / b, from: b > 0 ? (k - 4.400 * b) / a : -7, to: 6.200, c: 'red' }]} label="原点を中心とする円と、円に 1 点で接する直線" />,
      });
    }
    const [m, c, low, high] = r.pick(CROSS);
    const line = `${co(m)}x${term(c)}`;
    const ends = [-5.800, 5.800].map((y) => (y - c) / m); // 直線は、軸の名前の y に重ならない高さで止める
    const cs = [1 + m * m, 2 * m * c, c * c - 25];
    const g = gcd(gcd(cs[0], cs[1]), cs[2]);
    const factors = low && high ? `(x${term(-low)})(x${term(-high)})` : `x(x${term(-(low || high))})`;
    return num(`円 $x^2 + y^2 = 25$ と直線 $y = ${line}$ の、2 つの交点の $x$ 座標は？`, [low, high], `円の式の $y$ に $${line}$ を入れて整理すると、$${expr(cs.map((v) => v / g))} = 0$ です。$${factors} = 0$ なので、$x = ${n(low)}, ${n(high)}$`, {
      neg: true, parts: [['小さいほうは'], ['大きいほうは']],
      fig: <Plane x={[-9, 9]} y={[-6.500, 6.500]} num={0} curves={[ring(0, 0, 5), { f: (x) => m * x + c, from: Math.min(...ends), to: Math.max(...ends), c: 'red' }]} label={`円 $x^2 + y^2 = 25$ と、直線 $y = ${line}$。2 点で交わる`} />,
    });
  },
] satisfies Drill;
