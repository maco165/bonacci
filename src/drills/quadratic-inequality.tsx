import { Plane, type Curve, type P2 } from '../lib/charts';
import { expr, look, n, num, pick, term, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

/** 不等号ごとの [0 より下をさすか, 境目をふくむか] */
const SIGNS = { '<': [true, false], '≤': [true, true], '>': [false, false], '≥': [false, true] } as const;
type Sign = keyof typeof SIGNS;
/** 2 つの境目の、間と外側 */
const between = (p: number, q: number, eq: boolean) => { const s = eq ? '≤' : '<'; return `$${n(p)} ${s} x ${s} ${n(q)}$`; };
const outside = (p: number, q: number, eq: boolean) => { const s = eq ? '≤' : '<'; return `$x ${s} ${n(p)}$, $${n(q)} ${s} x$`; };

/** x 軸と交わる 2 点。目もりの場所に字を置くと曲線と重なるので、左の点は左下、右の点は左上に置く。0 には O が付いている */
const cross = (p: number, q: number, open = false) => ([[p, 8], [q, -8]] as const).map(([v, dy]) => ({ at: [v, 0] as P2, open, name: v ? n(v) : undefined, d: [-6, dy] as P2 }));

export default [
  // グラフを見て、不等式の解を読む
  (r) => {
    const sign = r.pick(['<', '≤', '>', '≥'] as Sign[]);
    const [below, eq] = SIGNS[sign];
    if (r.int(1, 5) > 2) {
      const p = r.int(-4, 1);
      const q = p + r.int(2, Math.min(5, 4 - p));
      const f = expr([1, -p - q, p * q]);
      const s = eq ? '≤' : '<';
      const opts = [between(p, q, eq), outside(p, q, eq)];
      return pick(`図は $y = ${f}$ のグラフです。$${f} ${sign} 0$ の解は？`, [...(below ? opts : opts.reverse()), `$x ${s} ${n(q)}$`, `$${n(p)} ${s} x$`], `グラフが $x$ 軸より${below ? '下' : '上'}にある所${eq ? 'と、交わる点' : ''}を読みます。$x$ 軸とは ${n(p)} と ${n(q)} で交わるので、その${below ? '間' : '外側'}です。`, { fig: <Plane x={[-5, 5]} y={[-7, 5]} h={220} num={0} curves={[{ f: (x) => (x - p) * (x - q), c: 'blue' }]} points={cross(p, q)} label={`x 軸と ${n(p)} と ${n(q)} で交わる、上に開いた放物線`} /> });
    }
    // x 軸と交わらないか、1 点で接するグラフ
    const [p, q] = [r.signed(3), r.pick([0, 0, 1, 2])];
    const f = expr([1, -2 * p, p * p + q]);
    const all = ['すべての実数', '解はない', `$x = ${n(p)}$ だけ`, `$x = ${n(p)}$ 以外のすべての実数`];
    const at = q > 0 ? (below ? 1 : 0) : below ? (eq ? 2 : 1) : eq ? 0 : 3;
    const so = [q > 0 ? 'どこも 0 より大きいので、すべての実数が解です' : 'どこも 0 以上なので、すべての実数が解です', '$x$ 軸より下になる所は無いので、解はありません', `0 以下になるのは、接する $x = ${n(p)}$ だけです`, `0 より大きいのは、接する $x = ${n(p)}$ 以外のすべての実数です`][at];
    return pick(`図は $y = ${f}$ のグラフです。$${f} ${sign} 0$ の解は？`, [all[at], ...all.filter((_, i) => i !== at)], `グラフは、${q > 0 ? '$x$ 軸より上にあり、$x$ 軸と出会いません' : `$x = ${n(p)}$ で $x$ 軸に接し、ほかは $x$ 軸より上にあります`}。${so}。`, { fig: <Plane x={[-5, 5]} y={[-2, 8]} h={220} num={0} xt={q ? [] : [[p, n(p)]]} curves={[{ f: (x) => (x - p) ** 2 + q, c: 'blue' }]} points={q ? [] : [{ at: [p, 0] }]} label={q ? '上に開いた放物線。いちばん低い所も x 軸より上にあり、x 軸と出会わない' : `x 軸と ${n(p)} で接する、上に開いた放物線`} /> });
  },
  // x 軸との共有点の個数
  (r) => {
    const a = r.pick([1, 1, 2, -1]);
    const [p, q] = [r.signed(a === 2 ? 2 : 4), r.pick([0, r.int(1, 5), r.int(-5, -1)])];
    const [b, c] = [-2 * a * p, a * p * p + q];
    const d = b * b - 4 * a * c;
    const count = d > 0 ? 2 : d < 0 ? 0 : 1;
    return num(`$y = ${expr([a, b, c])}$ のグラフと $x$ 軸の共有点は、何個？`, count, `判別式 $b^2 − 4ac$ の符号で分かります。$${b < 0 ? `(${n(b)})` : b}^2 − 4 × ${a < 0 ? `(${n(a)})` : a} × ${c < 0 ? `(${n(c)})` : c} = ${n(d)}$ で、${d > 0 ? '正な' : d < 0 ? '負な' : '0 な'}ので ${count} 個です。`, { unit: '個' });
  },
  // 不等式から、解を表す図を選ぶ
  (r) => {
    const sign = r.pick(['<', '≤', '>', '≥'] as Sign[]);
    const [below, eq] = SIGNS[sign];
    // 左右が対称だと、まちがいの図が正解と同じになる。原点の近くは、目もりの字が O と重なる
    const [s, t] = r.pick([[-4, -2], [2, 4], [-4, 2], [-2, 4], [-3, 2], [-2, 3], [-4, 3], [-3, 4]]);
    const draw = (u: number, v: number, inner: boolean) => {
      const red = (from: number, to: number): Curve => ({ f: () => 0, from, to, c: 'red' });
      return <Plane small x={[-5, 5]} y={[-13, 7]} h={150} num={0} curves={[{ f: (x) => (x - u) * (x - v), c: 'blue' }, ...(inner ? [red(u, v)] : [red(-5, u), red(v, 5)])]} points={cross(u, v, !eq)} label={`x 軸と ${n(u)} と ${n(v)} で交わる放物線。${n(u)} と ${n(v)} の${inner ? '間' : '外側'}が赤い`} />;
    };
    return look(`$${expr([1, -s - t, s * t])} ${sign} 0$ の解を、$x$ 軸の上に赤で表した図は？`, [draw(s, t, below), draw(s, t, !below), draw(-t, -s, below), draw(-t, -s, !below)], `左辺は $(x${term(-s)})(x${term(-t)})$ なので、$x$ 軸と ${n(s)} と ${n(t)} で交わります。グラフが $x$ 軸より${below ? '下になるのは、その間' : '上になるのは、その外側'}です。`);
  },
  // 因数分解して解く
  (r) => {
    const p = r.pick([-6, -5, -4, -3, -2, 0, 2, 3, 4]); // ±1 は、答えの表示で係数と見なされて消える
    const q = p + r.int(1, 7);
    const flip = r.pick([false, true]);
    const eq = r.pick([false, true]);
    const [s, back] = eq ? ['≤', '≥'] : ['<', '>'];
    const f = expr([1, -p - q, p * q]);
    const part = (v: number) => (v ? `(x ${v < 0 ? '+' : '−'} ${Math.abs(v)})` : 'x');
    return num(`$${flip ? `${expr([-1, p + q, -p * q])} ${back} 0` : `${f} ${s} 0`}$ の解は？`, [p, q], `${flip ? `両辺に −1 を掛けて $${f} ${s} 0$。` : ''}左辺は $${p && q ? `${part(p)}${part(q)}` : `x${part(p || q)}`}$ なので、境目は ${n(p)} と ${n(q)}。0 より小さいのは、その間です。`, { neg: true, parts: [['', `$ ${s} x ${s} $`], ['']] });
  },
  // 場面を不等式にする
  (r) => {
    const [p, q] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [1, 5], [2, 5], [3, 4], [3, 5]]);
    const [level, end] = [5 * p * q, p + q];
    const high = 5 * (end / 2) ** 2;
    const step = high < 25 ? 5 : high < 50 ? 10 : 20;
    const top = Math.ceil((high + 1) / step) * step;
    const y = `−5x^2 + ${5 * end}x`;
    return num(`ボールを真上に打ち上げました。$x$ 秒後の高さは $${y}$ (m) です。高さが ${level} m 以上なのは、何秒間？`, q - p, `$${y} ≥ ${level}$ の両辺を −5 で割って整理すると、$${expr([1, -end, p * q])} ≤ 0$。解は $${p} ≤ x ≤ ${q}$ なので、$${q} − ${p} = ${q - p}$ 秒間です。`, {
      unit: '秒間',
      fig: <Plane x={[0, end + 1]} y={[0, top]} h={210} grid={[1, step]} xt={range(1, end + 1).map((v) => [v, n(v)])} yt={[...range(step, top, step).filter((v) => Math.abs(v - level) > step * 0.6).map((v): [number, string] => [v, n(v)]), [level, n(level)]]} names={['秒', 'm']} curves={[{ f: (x) => -5 * x * x + 5 * end * x, from: 0, to: end, c: 'blue' }, { f: () => level, c: 'red', dash: true }]} label={`時間と高さのグラフ。0 秒から上がり、${n(end / 2)} 秒でいちばん高くなって、${end} 秒で地面に戻る。高さ ${level} m の所に点線`} />,
    });
  },
] satisfies Drill;
