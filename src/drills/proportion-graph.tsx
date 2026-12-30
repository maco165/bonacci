import { Plane, type P2 } from '../lib/charts';
import { look, n, num, plot, rat, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const view: { x: P2; y: P2 } = { x: [-6, 6], y: [-6, 6] };
/** 原点からの動き方 */
const walk = (x: number, y: number) => `${x > 0 ? '右' : '左'}へ ${Math.abs(x)}、${y > 0 ? '上' : '下'}へ ${Math.abs(y)}`;
/** 点の名前を置く向き。原点から離れる側なら、目もりの字にも曲線にも重ならない。図の端の点では、外へはみ出さないようにする */
const away = (x: number, y: number): P2 => [Math.abs(x) === 6 ? 0 : Math.sign(x) * 8, Math.abs(y) === 6 ? 0 : Math.sign(y) * -8];
/** 負の数には、かっこを付ける */
const wrap = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 比例定数の [分子, 分母]。どれも、y = x とは重ならない */
const SLOPES: P2[] = [[2, 1], [3, 1], [1, 2], [1, 3], [3, 2], [2, 3]];
/** 反比例の式の右辺。負の符号は、分数の前に出す */
const over = (a: number) => `${a < 0 ? '−' : ''}${fr(Math.abs(a), 'x')}`;
/** 反比例のグラフが通る、目もりの上の点 */
const spots = (a: number) => [1, 2, 3, 4, 5, 6].filter((x) => a % x === 0 && Math.abs(a) / x <= 6);

export default [
  // 座標を読む
  (r) => {
    const [x, y] = [r.signed(5), r.signed(5)];
    return num('点 A の座標は？', [x, y], `点 A は、原点 O から${walk(x, y)} 進んだ所です。$x$ 座標、$y$ 座標の順に並べて、$(${n(x)}, ${n(y)})$ と書きます。`, {
      neg: true, parts: [['$x$ 座標'], ['$y$ 座標']],
      fig: <Plane {...view} points={[{ at: [x, y], name: 'A', d: away(x, y) }]} label={`座標平面。点 A は、原点 O から${walk(x, y)} 進んだ所`} />,
    });
  },
  // 比例のグラフを選ぶ
  (r) => {
    const [[p0, q], sign] = [r.pick(SLOPES), r.pick([1, -1])];
    const p = p0 * sign;
    const draw = (up: number, right: number) => <Plane small x={[-5, 5]} y={[-5, 5]} num={0} curves={[{ f: (x) => (up / right) * x, c: 'blue' }]} label={`原点と点 (${right}, ${n(up)}) を通る直線`} />;
    return look(`$y = ${rat(p, q)}x$ のグラフは？`, [draw(p, q), draw(-p, q), draw(q * sign, p0), draw(-q * sign, p0)], `比例のグラフは、原点を通る直線です。$x = ${q}$ のとき $y = ${n(p)}$ なので、点 $(${q}, ${n(p)})$ も通ります。`);
  },
  // 反比例のグラフが通る点を打つ
  (r) => {
    const a = r.pick([4, 6, 8, 10, 12, 18]) * r.pick([1, -1]);
    const [p, q] = spots(a);
    return plot(`$y = ${over(a)}$ のグラフが通る点を、3 つ打ってください。`, { ...view, need: 3, on: (x, y) => x * y === a, show: [{ f: (x) => a / x }] }, `$x$ と $y$ の積が ${n(a)} になる点です。$(${p}, ${n(a / p)})$、$(${q}, ${n(a / q)})$、$(${n(-q)}, ${n(-a / q)})$ などがあります。通る点を、なめらかな曲線で結ぶと双曲線になります。`);
  },
  // グラフから、比例定数を読む
  (r) => {
    const a = r.pick([5, 6, 8, 10, 12, 15]) * r.pick([1, -1]);
    const x = r.pick(spots(a)) * r.pick([1, -1]);
    const y = a / x;
    return num('反比例 $y = {a|x}$ のグラフが、点 A を通っています。比例定数 $a$ は？', a, `A の座標は $(${n(x)}, ${n(y)})$ です。反比例の比例定数は、$x$ と $y$ の積なので、$${n(x)} × ${wrap(y)} = ${n(a)}$ です。`, {
      neg: true,
      fig: <Plane {...view} curves={[{ f: (v) => a / v, c: 'blue' }]} points={[{ at: [x, y], name: 'A', d: away(x, y) }]} label={`反比例のグラフ。${a > 0 ? '右上と左下' : '左上と右下'}に 1 本ずつある、なめらかな曲線。点 A は、原点 O から${walk(x, y)} 進んだ所`} />,
    });
  },
  // 比例か反比例の式を求めて、値を出す。水そうの場面では、変域を求める
  (r) => {
    const kind = r.pick(['比例', '反比例', '変域']);
    if (kind === '変域') {
      const [each, time] = [r.int(2, 9), r.int(4, 12)];
      const full = each * time;
      return num(`${full} L 入る空の水そうに、毎分 ${each} L ずつ水を入れます。$x$ 分後の水の量は $y$ L です。いっぱいになるまでの $x$ の変域を $0 ≤ x ≤ □$ と書くと、□ は？`, time, `変域は、$x$ のとる値の範囲です。$y = ${each}x$ なので、$y = ${full}$ になるのは $x = ${full} ÷ ${each} = ${time}$ のとき。変域は $0 ≤ x ≤ ${time}$ です。`);
    }
    if (kind === '比例') {
      const [a, x] = [r.signed(6, [1, -1]), r.int(2, 6)];
      const to = r.signed(8, [1, -1, x]);
      return num(`$y$ は $x$ に比例し、$x = ${x}$ のとき $y = ${n(a * x)}$ です。$x = ${n(to)}$ のときの $y$ は？`, a * to, `$y = ax$ の $a$ は、$${n(a * x)} ÷ ${x} = ${n(a)}$。式は $y = ${n(a)}x$ なので、$y = ${n(a)} × ${wrap(to)} = ${n(a * to)}$ です。`, { neg: true });
    }
    const a = r.pick([12, 18, 24, 30, 36]) * r.pick([1, -1]);
    const parts = [2, 3, 4, 6, 9, 12].filter((v) => a % v === 0);
    const [x, far] = r.shuffle(parts);
    const to = far * r.pick([1, -1]);
    return num(`$y$ は $x$ に反比例し、$x = ${x}$ のとき $y = ${n(a / x)}$ です。$x = ${n(to)}$ のときの $y$ は？`, a / to, `$y = {a|x}$ の $a$ は、$${x} × ${wrap(a / x)} = ${n(a)}$。$x = ${n(to)}$ を代入すると、$y = ${n(a)} ÷ ${wrap(to)} = ${n(a / to)}$ です。`, { neg: true });
  },
] satisfies Drill;
