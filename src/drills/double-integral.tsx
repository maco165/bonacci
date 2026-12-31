import { Plane, type P2 } from '../lib/charts';
import { co, n, num, pick, rat, term, type Drill } from '../lib/drill';
import { tidy } from '../lib/svg';

/** 長方形の上の立体。先に x で積分した切り口の面積が、c0 + c1 y になる。[高さ, c0, c1, x の端, y の端] */
const SOLIDS = [1, 2, 3, 4].flatMap((p) => [1, 2, 3, 4].filter((q) => q !== p).flatMap((q) => [1, 2, 3, 4, 6].flatMap((b): [string, number, number, number, number][] => [
  ...[2, 4, 6].map((a): [string, number, number, number, number] => [`${a}x${term(b, 'y')}`, (a * p * p) / 2, b * p, p, q]),
  [`3x^2${term(b, 'y')}`, p ** 3, b * p, p, q],
  [`${co(b)}xy`, 0, (b * p * p) / 2, p, q],
]))).filter(([, c0, c1, , q]) => c1 % 2 === 0 && c0 * q + (c1 * q * q) / 2 <= 100);

/** 中心から外へ、高さが下がって r = a で 0 になる丸い山。name は高さの式、sum は 2r × 高さ を積分した式、ends は sum の 2 つの項に a を入れた数、cone は円すい */
type Hill = { name: string; f: (r: number) => number; sum: string; ends: P2; a: number; cone?: boolean };
const HILLS: Hill[] = [1, 2, 3, 4].flatMap((a) => [1, 2, 3, 4, 5, 6, 8, 9].flatMap((k): Hill[] => [
  { name: `${k * a * a} − ${co(k)}r^2`, f: (r) => k * (a * a - r * r), sum: `${co(k * a * a)}r^2 − ${k === 2 ? '' : rat(k, 2)}r^4`, ends: [k * a ** 4, (k * a ** 4) / 2], a },
  { name: `${k * a} − ${co(k)}r`, f: (r) => k * (a - r), sum: `${co(k * a)}r^2 − ${rat(2 * k, 3)}r^3`, ends: [k * a ** 3, (2 * k * a ** 3) / 3], a, cone: true },
])).filter(({ ends }) => ends.every(Number.isInteger) && ends[0] - ends[1] > 1 && ends[0] <= 200);

/** 高さが e の −r² ÷ k 乗の山。[k, 端の r]。r² ÷ k が整数になる組 */
const BELLS: P2[] = [[1, 1], [1, 2], [1, 3], [2, 2], [2, 4], [2, 6], [3, 3], [3, 6], [4, 2], [4, 4], [4, 6], [5, 5], [6, 6], [8, 4], [9, 3], [9, 6]];
/** x² ÷ k */
const over = (v: string, k: number) => (k === 1 ? `${v}^2` : `{${v}^2|${k}}`);
const bell = (v: string, k: number) => `e^{−${over(v, k)}}`;
/** 2 乗すると kπ になる正の数 */
const root = (k: number) => { const out = [3, 2, 1].find((v) => k % (v * v) === 0)!; const rest = k / (out * out); return `${co(out)}√${rest === 1 ? 'π' : `{${rest}π}`}`; };

export default [
  // 長方形の上の立体。先に x、次に y で積分する
  (r) => {
    const [high, c0, c1, p, q] = r.pick(SOLIDS);
    const inside = high.includes(' ') ? `(${high})` : high;
    const [first, second] = [c0 * q, (c1 / 2) * q * q];
    return num(`$x$ が 0 から ${p} まで、$y$ が 0 から ${q} までの長方形の上に、高さが $${high}$ の立体があります。体積 $∬ ${inside} dx dy$ は？`, first + second, `先に $y$ を止めて $x$ で積分すると、切り口の面積は $∫_0^${p} ${inside} dx = ${c0 ? `${c0}${term(c1, 'y')}` : `${co(c1)}y`}$ です。これを $y$ で積分して、$[${c0 ? `${co(c0)}y${term(c1 / 2, 'y^2')}` : `${co(c1 / 2)}y^2`}]_0^${q} = ${c0 ? `${first} + ${second} = ` : ''}${first + second}$ です。`);
  },
  // 細い輪の面積
  (r) => {
    for (;;) {
      const [a, w] = [r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]), r.pick([0.1, 0.2, 0.01, 0.02])];
      const [area, whole] = [tidy(2 * a * w), tidy(2 * a * w + w * w)];
      if (area === 1) continue;
      return num(`半径 ${a} cm の円のすぐ外側に、幅 ${w} cm の細い輪があります。輪を切って広げ、長さが円のまわりと同じ長方形とみなすと、面積は約何 cm²？`, area, `円のまわりの長さは $2π × ${a} = ${2 * a}π$ cm なので、$${2 * a}π × ${w} = ${area}π$ cm² です。くわしくは $π(${tidy(a + w)}^2 − ${a}^2) = ${whole}π$ cm² で、ちがいは幅の 2 乗から出る $${tidy(w * w)}π$ cm² だけです。`, { parts: [['約', '$π$ cm²']] });
    }
  },
  // 丸い山を輪に分けて、体積を求める
  (r) => {
    const { name, f, sum, ends: [s, t], a, cone } = r.pick(HILLS);
    const top = f(0);
    // 赤い帯の左の端。青に重ねても目立つように、下の fill では同じ帯を 2 回ぬる
    const at = a * 0.45;
    return num(`真上から見ると丸い山があります。中心からの距離が $r$ の所の高さは、$${name}$ です ($0 ≤ r ≤ ${a}$)。図は、中心から外側への断面です。山の体積は？`, s - t, `赤い帯を 1 周させると、半径 $r$、幅 $dr$ の輪の上の筒になり、体積は約 $2πr × (${name}) dr$ です。$2r(${name})$ の積分は $${sum}$ なので、0 から ${a} まで足すと $${s} − ${t} = ${s - t}$ で、$${co(s - t)}π$ です。${cone ? `円すいの公式の $${rat(1, 3)} × ${co(a * a)}π × ${top}$ と同じです。` : ''}`, {
      parts: [['', '$π$']],
      fig: <Plane x={[0, a * 1.3]} y={[0, top * 1.2]} h={170} grid={0} xt={[[a, n(a)]]} yt={[[top, n(top)]]} names={['$r$', '高さ']} curves={[{ f, to: a, c: 'blue' }]} fill={[{ f, from: 0, to: a }, { f, from: at, to: at + a * 0.06, c: 'red' }, { f, from: at, to: at + a * 0.06, c: 'red' }]}
        label={`横が中心からの距離 $r$、縦が高さの図。高さ $${name}$ の線が、$r = 0$ の ${top} から下がり、$r = ${a}$ で 0 になる。線の下に色が付き、途中に赤い細い帯がある`} />,
    });
  },
  // 釣り鐘の山の、半径 a までの体積
  (r) => {
    const [k, a] = r.pick(BELLS);
    const q = (a * a) / k;
    return num(`高さが $${bell('r', k)}$ の山があります。$r$ は中心からの距離です。半径 ${a} までの体積 $∫_0^${a} 2πr ${bell('r', k)} dr$ を、$pπ(1 − e^{−q})$ と書くとき、整数 $p$ と $q$ は？`, [k, q], `$t = ${over('r', k)}$ と置くと $2r dr = ${co(k)}dt$ で、$t$ は 0 から ${q} まで動きます。体積は $∫_0^${q > 9 ? `{${q}}` : q} ${co(k)}πe^{−t} dt = ${co(k)}π(1 − e^{−${q}})$ なので、$p = ${k}$、$q = ${q}$ です。半径を限りなく大きくすると、体積は $${co(k)}π$ に近づきます。`, { parts: [['$p =$'], ['$q =$']] });
  },
  // 山の体積から、曲線の面積へ。根号の付いたまちがいも入れて、形だけでは選べないようにする
  (r) => {
    const k = r.pick([1, 2, 2, 3, 4, 5, 6, 8, 9, 10, 18]);
    return pick(`$r$ を中心からの距離として、高さが $${bell('r', k)}$ の山の体積は $${co(k)}π$ です。曲線 $y = ${bell('x', k)}$ と $x$ 軸の間の、左右にどこまでも続く面積は？`, [root(k), k === 1 ? '{√π|2}' : `${k}√π`, `${co(k)}π`, `${co(k * k)}π^2`].map((s) => `$${s}$`), `$${bell('x', k)} × ${bell('y', k)} = ${bell('r', k)}$ なので、山の体積は、この面積の 2 乗です。2 乗して $${co(k)}π$ になる正の数は、$${root(k)}$ です。${k === 2 ? '正規分布の式は、この $√{2π}$ で割って、面積を 1 にしています。' : ''}`);
  },
] satisfies Drill;
