import { Plane } from '../lib/charts';
import { expr, n, num, pick, rat, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

/** ∫(ax + b)^k dx。t = ax + b と置いて、整数になる組。[a, b, k, 下の端, 上の端, 値] */
const POWERS = [1, 2, 3, 4, 5].flatMap((a) => [-4, -3, -2, -1, 1, 2, 3, 4].flatMap((b) => [2, 3, 4].flatMap((k) => [0, 1, 2].flatMap((p) => [1, 2].map((d) => {
  const [s, t] = [a * p + b, a * (p + d) + b];
  return [a, b, k, p, p + d, (t ** (k + 1) - s ** (k + 1)) / (a * (k + 1))];
}))))).filter(([a, b, , p, q, v]) => a > 1 && a * p + b >= 0 && a * q + b <= 5 && Number.isInteger(v) && v < 700);
/** ∫2(k + 1)x(x^2 + c)^k dx。t = x^2 + c と置くと、t^(k + 1) の差になる組。[下の端, 上の端, c, k] */
const CHAINS = [[0, 1], [1, 2], [0, 2]].flatMap(([p, q]) => [1, 2, 3].flatMap((c) => [2, 3].map((k) => [p, q, c, k]))).filter(([, q, c, k]) => (q * q + c) ** (k + 1) < 700);

export default [
  // 不定積分。中を t と置く
  (r) => {
    const [a, b, k] = [r.int(2, 6), r.signed(5), r.int(2, 4)];
    const line = expr([a, b]);
    const over = `{1|${a}}`;
    const [f, right, wrong, inside, why] = r.pick<[string, string, string[], string, string]>([
      [`cos ${a}x`, `${over} sin ${a}x`, [`${a} sin ${a}x`, `−${over} sin ${a}x`, `sin ${a}x`], `${a}x`, `$cos t$ の積分は $sin t$`],
      [`sin ${a}x`, `−${over} cos ${a}x`, [`${over} cos ${a}x`, `−${a} cos ${a}x`, `−cos ${a}x`], `${a}x`, `$sin t$ の積分は $−cos t$`],
      [`e^{${line}}`, `${over}e^{${line}}`, [`${a}e^{${line}}`, `e^{${line}}`, `${over}e^x`], line, `$e^t$ は、積分しても $e^t$`],
      [`(${line})^${k}`, `{1|${a * (k + 1)}}(${line})^${k + 1}`, [`{1|${k + 1}}(${line})^${k + 1}`, `${a * k}(${line})${k === 2 ? '' : `^${k - 1}`}`, `(${line})^${k + 1}`], line, `$t^${k}$ の積分は $${fr(`t^${k + 1}`, k + 1)}$`],
    ]);
    return pick(`不定積分 $∫ ${f} dx$ は？ $C$ は積分定数です。`, [right, ...wrong].map((s) => `$${s} + C$`), `置換積分で、$t = ${inside}$ と置くと $dt = ${a} dx$ なので、$dx = ${over} dt$ です。${why}。それに $${over}$ を掛けて、$${right} + C$ です。`);
  },
  // 定積分。範囲も t に直す
  (r) => {
    const kind = r.pick(['power', 'root', 'chain']);
    if (kind === 'chain') {
      const [p, q, c, k] = r.pick(CHAINS);
      const [s, t] = [p * p + c, q * q + c];
      const v = t ** (k + 1) - s ** (k + 1);
      return num(`定積分 $∫_${p}^${q} ${2 * (k + 1)}x(x^2 + ${c})^${k} dx$ の値は？`, v, `置換積分で、$t = x^2 + ${c}$ と置くと $dt = 2x dx$ なので、$${2 * (k + 1)}x dx = ${k + 1} dt$ です。$t$ は ${s} から ${t} まで動きます。$${k + 1}t^${k}$ の積分は $t^${k + 1}$ なので、$${t}^${k + 1} − ${s}^${k + 1} = ${v}$`);
    }
    if (kind === 'power') {
      const [a, b, k, p, q, v] = r.pick(POWERS);
      const [s, t] = [a * p + b, a * q + b];
      return num(`定積分 $∫_${p}^${q} (${expr([a, b])})^${k} dx$ の値は？`, v, `置換積分で、$t = ${expr([a, b])}$ と置くと $dt = ${a} dx$ です。$t$ は ${s} から ${t} まで動きます。積分は $${`{1|${a}} × `}${fr(`t^${k + 1}`, k + 1)}$ なので、$${`{1|${a * (k + 1)}}`}(${t}^${k + 1} − ${s}^${k + 1}) = ${v}$`);
    }
    // 3√(ax + b)。t = ax + b が、平方数から平方数まで動く
    const [a, s, t] = [r.int(1, 2), r.int(0, 2), r.int(3, 5)];
    const p = r.int(0, 2, a === 1 ? [s * s] : []); // t = x と置くだけの形は出さない
    const b = s * s - a * p;
    const q = (t * t - b) / a;
    if (!Number.isInteger(q)) return num('定積分 $∫_0^4 3√{2x + 1} dx$ の値は？', 26, '置換積分で、$t = 2x + 1$ と置くと $dt = 2 dx$ です。$t$ は 1 から 9 まで動きます。$3√t$ の積分は $2t√t$ なので、${1|2}(54 − 2) = 26$ です。');
    const v = (2 / a) * (t ** 3 - s ** 3);
    return num(`定積分 $∫_${p}^${q > 9 ? `{${q}}` : q} 3√{${expr([a, b])}} dx$ の値は？`, v, `置換積分で、$t = ${expr([a, b])}$ と置くと、$t$ は ${s * s} から ${t * t} まで動きます。${a > 1 ? `$dt = ${a} dx$ で、` : ''}$3√t$ の積分は $2t√t$ です。$${a > 1 ? `{1|${a}}(${2 * t ** 3} − ${2 * s ** 3})` : `${2 * t ** 3} − ${2 * s ** 3}`} = ${v}$`);
  },
  // x = r sin θ。円の面積になる
  (r) => {
    const [c, half] = [r.pick([2, 4, 6, 8, 10]), r.pick([true, false])];
    const v = (c * c) / (half ? 2 : 4);
    const low = half ? `−${c}` : '0';
    return num(`定積分 $∫_{${low}}^{${c}} √{${c * c} − x^2} dx$ の値は？ 図の、色の付いた部分の面積です。`, v, `$x = ${c} sin θ$ と置くと、$∫_{${half ? '−{π|2}' : '0'}}^{{π|2}} ${c * c} cos^2 θ dθ = ${v}π$。$y = √{${c * c} − x^2}$ は、半径 ${c} の円の上半分なので、${half ? '半円' : '円の 4 分の 1'}の面積と同じです。`, { parts: [['', '$π$']], fig: <Plane x={[-c * 1.2, c * 1.2]} y={[-c * 0.15, c * 1.25]} grid={0} xt={[[-c, n(-c)], [c, n(c)]]} yt={[]} segs={[{ a: [c * 0.07, c * 1.1], b: [c * 0.07, c * 1.1], name: n(c) }]} curves={[{ p: (t) => [c * Math.cos(t), c * Math.sin(t)], t: [0, Math.PI], c: 'blue' }]} fill={[{ f: (x) => Math.sqrt(Math.max(c * c - x * x, 0)), from: half ? -c : 0, to: c }]} label={`半径 ${c} の円の上半分 $y = √{${c * c} − x^2}$。${half ? '全体' : '右半分'}と x 軸の間に、色が付いている`} /> });
  },
  // 部分積分
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = [r.int(1, 6), r.signed(5)];
      const [p, q] = a === b ? [a + 1, b] : [a, b]; // 答えの数の部分が 0 にならないように
      return num(`定積分 $∫_0^1 (${expr([p, q])})e^x dx$ の値は？`, [q, p - q], `部分積分で、$[(${expr([p, q])})e^x]_0^1 − ∫_0^1 ${p === 1 ? '' : p}e^x dx$。前の部分は $${expr([p + q, -q], 'e')}$、後ろの部分は $${expr([p, -p], 'e')}$ です。引くと、$e$ の係数は ${n(q)}、残りの数は ${n(p - q)} になります。`, { neg: true, parts: [['', '$e +$'], ['']] });
    }
    const [a, b] = [r.int(1, 5), r.signed(5)];
    const line = expr([a, b]);
    return num(`定積分 $∫_0^π (${line}) sin x dx$ の値は？`, [a, 2 * b], `部分積分で、$[−(${line}) cos x]_0^π + ∫_0^π ${a === 1 ? '' : `${a} `}cos x dx$。後ろの部分は 0 です。前の部分は $(${expr([a, b], 'π')})${b < 0 ? ` − ${-b}` : ` + ${b}`}$ なので、$π$ の係数は ${a}、残りの数は ${n(2 * b)} になります。`, { neg: true, parts: [['', '$π +$'], ['']] });
  },
  // 幅が a 倍になる分を、割りもどす
  (r) => {
    const [a, b, p, d, v] = [r.int(2, 5), r.int(-3, 4), r.int(0, 3), r.int(1, 3), r.int(2, 12)];
    const [s, t] = [a * p + b, a * (p + d) + b];
    const inside = `${a}x${term(b)}`;
    return num(`$∫_{${n(s)}}^{${n(t)}} f(t) dt = ${a * v}$ のとき、$∫_${p}^${p + d} f(${inside}) dx$ の値は？`, v, `$t = ${inside}$ と置くと $dt = ${a} dx$ で、$t$ の幅は $x$ の幅の ${a} 倍です。$x$ が ${p} から ${p + d} のとき、$t$ は ${n(s)} から ${n(t)} なので、$${rat(1, a)} × ${a * v} = ${v}$`);
  },
] satisfies Drill;
