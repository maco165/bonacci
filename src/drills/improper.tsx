import { Plane, type P2 } from '../lib/charts';
import { co, frac, look, n, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { tidy } from '../lib/svg';

const round = (v: number) => Math.round(v * 100) / 100;

/** k ÷ x² の、1 から b までの面積が、小数第 2 位までで書ける組 */
const FIRST = [1, 2, 3, 4, 5, 6].flatMap((k) => [2, 3, 4, 5, 6, 10].map((b): P2 => [k, b])).filter(([k, b]) => Number.isInteger(tidy(k * (1 - 1 / b) * 100)));
/** 1 から先の面積が、決まった値に近づくもの。[式, 1 から b までの面積, 近づく値] */
const ENDS: [string, string, string][] = [
  ['{1|x^2}', '1 − {1|b}', '1'],
  ['{3|x^2}', '3 − {3|b}', '3'],
  ['{4|x^3}', '2 − {2|b^2}', '2'],
  ['{6|x^4}', '2 − {2|b^3}', '2'],
];
/** 0 に近づくのに、面積が限りなく増えるもの。[式, 1 から b までの面積] */
const GROWS: [string, string][] = [['{1|x}', 'log_e b'], ['{2|x}', '2 log_e b'], ['{5|x}', '5 log_e b'], ['{1|√x}', '2√b − 2'], ['{2|√x}', '4√b − 4']];
/** 出ていく速さ c e^(−kt) と、出ていく水の全部の量 c ÷ k */
const FLOWS = [0.1, 0.2, 0.5, 2, 3, 4].flatMap((k) => [2, 3, 4, 5, 6, 8, 12].map((c) => [k, c, tidy(c / k)])).filter(([, , all]) => Number.isInteger(all) && all > 1);

export default [
  // 1 から b までの面積
  (r) => {
    const [k, b] = r.pick(FIRST);
    const f = (x: number) => k / x ** 2;
    const [curve, area] = [`$y = ${fr(k, 'x^2')}$`, tidy(k * (1 - 1 / b))];
    return num(`図の、曲線 ${curve} と $x$ 軸の間の、$x = 1$ から $x = ${b}$ までの面積は？${Number.isInteger(area) ? '' : ' 小数で答えます。'}`, area, `$${fr(1, 'x^2')}$ を積分すると、$−${fr(1, 'x')}$ です。$[−${fr(k, 'x')}]_1^{${b}} = ${k} − ${rat(k, b)} = ${n(area)}$`, {
      fig: <Plane x={[0, b * 1.25]} y={[0, k * 1.25]} h={180} grid={0} xt={[[1, '1'], [b, n(b)]]} yt={[[k, n(k)]]} curves={[{ f, from: 0.5, to: b * 1.2, c: 'blue' }]} fill={[{ f, from: 1, to: b }]}
        segs={[{ a: [0, k], b: [1, k], dash: true, c: 'soft' }, { a: [1, 0], b: [1, k], c: 'blue' }, { a: [b, 0], b: [b, f(b)], c: 'blue' }]} label={`曲線 ${curve} のグラフ。$x = 1$ で高さ ${k}、右へ行くほど 0 に近づく。$x$ が 1 から ${b} まで、$x$ 軸との間に色が付いている`} />,
    });
  },
  // 右の端を、限りなく大きくする
  (r) => {
    for (;;) {
      // k ÷ x² なら k ÷ a、2k ÷ x³ なら k ÷ a²
      const [cube, a, k] = [r.pick([false, false, true]), r.int(2, 6), r.int(1, 9)];
      const ans = reduce(k, cube ? a * a : a);
      if (ans[1] < 2 || ans[1] > 20) continue;
      const rest = fr(k, cube ? 'b^2' : 'b');
      return frac(`$∫_${a}^∞ ${cube ? fr(2 * k, 'x^3') : fr(k, 'x^2')} dx$ の値は？ ${a} から $b$ まで積分した値が、$b$ を限りなく大きくしたときに近づく数です。`, ans, `${a} から $b$ まで積分すると、$${rat(...ans)} − ${rest}$ です。$b$ を限りなく大きくすると、$${rest}$ は 0 に近づくので、答えは $${rat(...ans)}$ です。このように、端を限りなく動かす積分を、広義積分といいます。`);
    }
  },
  // 減る速さで、有限かどうかが分かれる。面積のグラフを選ぶか、式を選ぶ
  (r) => {
    if (r.pick([true, false])) {
      const [k, fast] = [r.int(1, 4), r.pick([true, false])];
      const draw = (f: (b: number) => number, say: string) => <Plane small x={[0, 10.5]} y={[0, 2.6 * k]} h={120} grid={0} xt={[[1, '1'], [10, '10']]} yt={[[k, n(k)]]} names={['$b$', '$S$']} curves={[{ f: () => k, c: 'soft', dash: true }, { f, from: 1, to: 10, c: 'blue' }]} label={`高さ ${k} の所に点線。$b$ が 1、2、10 のとき、$S$ は ${[1, 2, 10].map((b) => n(round(f(b)))).join('、')}。${say}`} />;
      const flat = draw((b) => k * (1 - 1 / b), '点線に近づくが、超えない曲線');
      const slow = draw((b) => k * Math.log(b), '点線を超えて、増え続ける曲線');
      return look(`曲線 $y = ${fr(k, fast ? 'x^2' : 'x')}$ と $x$ 軸の間の、$x = 1$ から $x = b$ までの面積を $S$ とします。$b$ と $S$ の関係を表すグラフは？`, [
        fast ? flat : slow, fast ? slow : flat, draw((b) => k / (fast ? b * b : b), '点線の高さから、0 へ近づく曲線'), draw((b) => 0.26 * k * (b - 1), '同じ速さで増え続ける直線'),
      ], fast ? `面積は $S = ${k} − ${fr(k, 'b')}$ です。$b$ を大きくすると ${k} に近づきますが、${k} は超えません。` : `面積は $S = ${co(k)}${k > 1 ? ' ' : ''}log_e b$ です。$log_e$ は自然対数で、$b$ と一緒に限りなく増えます。増え方は、だんだんゆるくなります。`);
    }
    const [f, area, to] = r.pick(ENDS);
    const others = r.shuffle(GROWS).slice(0, 3);
    return pick('どの曲線も、右へ行くほど 0 に近づきます。$x = 1$ から右の、どこまでも続く部分の面積が、有限になるのは？', [f, ...others.map(([v]) => v)].map((v) => `$y = ${v}$`), `1 から $b$ までの面積は、$${f}$ なら $${area}$ で、${to} に近づきます。ほかは、${others.map(([v, s]) => `$${v}$ が $${s}$`).join('、')} で、$b$ と一緒に限りなく増えます。0 へ近づくのが遅いからです。`);
  },
  // e^(−kx) の、限りなく先までの積分。半分は、出ていく水の量
  (r) => {
    if (r.pick([true, false])) {
      const [k, c, all] = r.pick(FLOWS);
      return num(`水そうの細い管から、$t$ 分後には毎分 $${c}e^{−${n(k)}t}$ L の速さで水が出ます。限りなく待つと、出る水は全部で何 L に近づく？`, all, `$${c}e^{−${n(k)}t}$ の積分は $−${n(all)}e^{−${n(k)}t}$ なので、$b$ 分間に出る水は $${n(all)} − ${n(all)}e^{−${n(k)}b}$ L です。$b$ を限りなく大きくすると、後ろの項は 0 に近づくので、${n(all)} L に近づきます。`, { unit: 'L' });
    }
    const k = r.int(2, 9);
    const c = r.pick([1, 1, 2, 3, 4, 5, 6, 7, 8].filter((v) => v % k));
    const v = rat(c, k);
    return frac(`$∫_0^∞ ${co(c)}e^{−${k}x} dx$ の値は？`, reduce(c, k), `$${co(c)}e^{−${k}x}$ の積分は $−${v}e^{−${k}x}$ です。0 から $b$ までは $${v} − ${v}e^{−${k}b}$ で、$b$ を限りなく大きくすると、後ろの項は 0 に近づきます。答えは $${v}$ です。`);
  },
  // 高さが限りなく伸びる図形
  (r) => {
    const [k, p] = [r.int(1, 6), r.int(1, 3)];
    const [end, area] = [p * p, 2 * k * p];
    const f = (x: number) => k / Math.sqrt(x);
    const curve = `$y = ${fr(k, '√x')}$`;
    const top = f(end / 15); // 図に描く高さ。その上に、縦の軸の字を置く
    return num(`曲線 ${curve} は、$x$ が 0 に近づくと、限りなく高くなります。図の、$x = 0$ から $x = ${end}$ までの面積は？ $a$ から ${end} まで積分して、$a$ を 0 に近づけます。`, area, `$${fr(k, '√x')}$ の積分は $${2 * k}√x$ なので、$a$ から ${end} までは $${area} − ${2 * k}√a$ です。$a$ を 0 に近づけると、${area} に近づきます。高さ $y$ の所の幅は $${fr(k * k, 'y^2')}$ と、高さの 2 乗に反比例して細くなるので、面積は有限です。`, {
      fig: <Plane x={[0, end * 1.25]} y={[0, top * 1.06]} h={180} grid={0} xt={[[end, n(end)]]} yt={[]} curves={[{ f, from: end / 15, c: 'blue' }]} fill={[{ f: (x) => Math.min(f(x), top), from: 0, to: end }]} segs={[{ a: [end, 0], b: [end, f(end)], c: 'blue' }]} label={`曲線 ${curve} のグラフ。$x$ が 0 に近づくと、限りなく高くなる。$x$ が 0 から ${end} まで、$x$ 軸との間に色が付いている`} />,
    });
  },
] satisfies Drill;
