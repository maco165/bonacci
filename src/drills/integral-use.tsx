import { Plane, type P2 } from '../lib/charts';
import { co, expr, frac, n, num, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { arc, circ, Geo, pt, seg } from '../lib/shapes';

type Part = { name: string; f: (x: number) => number; from: number; to: number; ends: [string, string]; x: P2; y: P2; ans: number; why: string };
/** 曲線と x 軸の間に色を付けた図 */
const Shade = ({ name, f, from, to, ends: [s, t], x, y }: Part) => {
  const step = y[1] > 12 ? 5 : y[1] > 6 ? 2 : 1;
  return { x, y, h: 200, grid: [100, step] as P2, xt: [...(from > 0 ? [[from, s] as [number, string]] : []), [to, t] as [number, string]], yt: [step, step * 2].filter((v) => v < y[1]).map((v): [number, string] => [v, n(v)]), curves: [{ f, c: 'blue' as const, from: Math.max(x[0], name.includes('√') || name.includes('|x}') ? 0.02 : x[0]) }], fill: [{ f, from, to }], segs: [from, to].filter((v) => v > 0 && f(v) > 0.01).map((v) => ({ a: [v, 0] as P2, b: [v, f(v)] as P2, c: 'blue' as const })) };
};

export default [
  // 曲線と x 軸の間の面積
  (r) => {
    const k = r.int(1, 6);
    const [m, p] = [r.int(2, 5), r.pick([1, 2])];
    const kinds: Part[] = [
      { name: `${co(k)}${k > 1 ? ' ' : ''}sin x`, f: (x) => k * Math.sin(x), from: 0, to: Math.PI, ends: ['0', '$π$'], x: [0, 3.6], y: [0, k * 1.2], ans: 2 * k, why: `$[−${co(k)}${k > 1 ? ' ' : ''}cos x]_0^π = ${k} + ${k} = ${2 * k}$` },
      { name: fr(k, 'x'), f: (x) => k / x, from: 1, to: Math.exp(p), ends: ['1', p === 1 ? '$e$' : '$e^2$'], x: [0, p === 1 ? 4 : 9], y: [0, k * 1.2], ans: k * p, why: `$[${co(k)}${k > 1 ? ' ' : ''}log x]_1^{${p === 1 ? 'e' : 'e^2'}}$ です。$log ${p === 1 ? 'e' : 'e^2'} = ${p}$, $log 1 = 0$ なので、${k * p} です。` },
      { name: `${co(k)}e^x`, f: (x) => k * Math.exp(x), from: 0, to: Math.log(m), ends: ['0', `$log ${m}$`], x: [0, 2], y: [0, k * m * 1.15], ans: k * (m - 1), why: `$[${co(k)}e^x]_0^{log ${m}}$ です。$e^{log ${m}} = ${m}$, $e^0 = 1$ なので、$${k * m} − ${k} = ${k * (m - 1)}$` },
    ];
    const root = r.pick<[number, number]>([[3, 1], [3, 2], [6, 1], [6, 2], [1, 3], [2, 3], [3, 3]]);
    const v = (2 * root[0] * root[1] ** 3) / 3;
    kinds.push({ name: `${co(root[0])}√x`, f: (x) => root[0] * Math.sqrt(x), from: 0, to: root[1] ** 2, ends: ['0', n(root[1] ** 2)], x: [0, root[1] ** 2 * 1.2], y: [0, root[0] * root[1] * 1.25], ans: v, why: `$[${root[0] === 3 ? '2' : `${rat(2 * root[0], 3)}`}x√x]_0^${root[1] ** 2} = ${v}$` });
    const g = r.pick(kinds);
    return num(`図の、曲線 $y = ${g.name}$ と x 軸の間の、色の付いた部分の面積は？${/log|\|x\}/.test(g.name + g.ends[1]) ? ' 対数の底は $e$ です。' : ''}`, g.ans, `色の付いた部分は、$x$ が ${g.ends[0]} から ${g.ends[1]} までです。${g.why}`, { fig: <Plane {...Shade(g)} label={`$y = ${g.name}$ のグラフ。$x$ が ${g.ends[0]} から ${g.ends[1]} まで、x 軸との間に色が付いている`} /> });
  },
  // 回転体の体積
  (r) => {
    const [k, a, m] = [r.int(1, 3), r.pick([2, 4, 6]), r.int(2, 5)];
    const [s, t] = r.pick([[2, 2], [2, 4], [3, 3], [4, 2], [4, 4], [6, 2], [6, 3], [6, 4]]);
    const [u, w] = r.pick([[1, 3], [2, 3], [1, 6], [3, 2], [3, 1]]);
    const g = r.pick<Part & { sq: string }>([
      { name: `${co(k)}√x`, sq: `${co(k * k)}x`, f: (x) => k * Math.sqrt(x), from: 0, to: a, ends: ['0', n(a)], x: [0, a * 1.25], y: [0, k * Math.sqrt(a) * 1.35], ans: (k * k * a * a) / 2, why: `[${k === 1 ? '{x^2|2}' : `${rat(k * k, 2)}x^2`}]_0^${a}` },
      { name: fr(s, 'x'), sq: fr(s * s, 'x^2'), f: (x) => s / x, from: 1, to: t, ends: ['1', n(t)], x: [0, t * 1.3], y: [0, s * 1.25], ans: s * s * (1 - 1 / t), why: `[−${fr(s * s, 'x')}]_1^${t}` },
      { name: `${co(u)}x`, sq: `${co(u * u)}x^2`, f: (x) => u * x, from: 0, to: w, ends: ['0', n(w)], x: [0, w * 1.25], y: [0, u * w * 1.2], ans: (u * u * w ** 3) / 3, why: `[${rat(u * u, 3) === '3' ? '3x^3' : `${rat(u * u, 3)}x^3`}]_0^${w}` },
      ...(m % 2 ? [{ name: 'e^x', sq: 'e^{2x}', f: (x: number) => Math.exp(x), from: 0, to: Math.log(m), ends: ['0', `$log ${m}$`] as [string, string], x: [0, 2] as P2, y: [0, m * 1.2] as P2, ans: (m * m - 1) / 2, why: `[{1|2}e^{2x}]_0^{log ${m}}` }] : []),
    ]);
    return num(`図の、色の付いた部分を、x 軸のまわりに 1 回転させます。できる立体の体積は？ 曲線は $y = ${g.name}$ です。`, g.ans, `$x$ の所の切り口は、半径 $${g.name}$ の円で、面積は $${g.sq} × π$ です。$x$ を ${g.ends[0]} から ${g.ends[1]} まで動かして足すと、$${g.why}$ に $π$ を掛けて、$${n(g.ans)}π$ です。`, { parts: [['', '$π$']], fig: <Plane {...Shade(g)} label={`$y = ${g.name}$ のグラフ。$x$ が ${g.ends[0]} から ${g.ends[1]} まで、x 軸との間に色が付いている`} /> });
  },
  // 切り口の面積を積分する
  (r) => {
    const [a, b, c, p] = [3 * r.int(0, 2), 2 * r.int(0, 4), r.int(1, 9), r.int(2, 4)];
    const k = a + b ? b : 4;
    const s = expr([a, k, c]);
    const v = (a * p ** 3) / 3 + (k * p * p) / 2 + c * p;
    return num(`容器に水を入れます。深さが $x$ cm のとき、水面の面積は $(${s})$ cm² です。深さ ${p} cm まで入れた水の体積は、何 cm³？`, v, `うすい水の板の体積 $(${s})dx$ を、深さ 0 から ${p} まで足します。$[${expr([a / 3, k / 2, c, 0])}]_0^${p}$ に ${p} を入れて、$${[a && (a * p ** 3) / 3, k && (k * p * p) / 2, c * p].filter(Boolean).join(' + ')} = ${v}$`, { unit: 'cm³' });
  },
  // 曲線の長さ
  (r) => {
    if (r.pick([true, true, false])) {
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5], [1, 5]]);
      const [s, t] = [p * p - 1, q * q - 1];
      const ans = reduce(2 * (q ** 3 - p ** 3), 3);
      return frac(`曲線 $y = {2|3}x√x$ の、$${s} ≤ x ≤ ${t}$ の部分の長さは？`, ans, `$y′ = √x$ なので、長さは $∫_{${s}}^{${t}} √{1 + x} dx$。$1 + x$ を $t$ と置くと、$[{2|3}t√t]_{${p * p}}^{${q * q}} = {2|3}(${q ** 3} − ${p ** 3}) = ${rat(...ans)}$`);
    }
    const m = r.int(2, 6);
    const ans = reduce(m * m - 1, 2 * m);
    return frac(`曲線 $y = {e^x + e^{−x}|2}$ の、$0 ≤ x ≤ log ${m}$ の部分の長さは？ 対数の底は $e$ です。`, ans, `$1 + (y′)^2 = ({e^x + e^{−x}|2})^2$ なので、長さは $[{e^x − e^{−x}|2}]_0^{log ${m}}$ です。$e^{log ${m}} = ${m}$ から、${`$\{1|2}(${m} − {1|${m}}) = ${rat(...ans)}$`}`);
  },
  // 球を平面で切った、片方の体積
  (r) => {
    const [c, d] = r.pick([[3, 0], [4, 1], [5, 2], [6, 3], [6, 0], [7, 4], [7, 1], [8, 5], [8, 2], [9, 6], [9, 3]]);
    const v = c * c * (c - d) - (c ** 3 - d ** 3) / 3;
    const w = Math.sqrt(c * c - d * d);
    const deg = (Math.asin(d / c) * 180) / Math.PI;
    return num(d ? `半径 ${c} cm の球を、中心から ${d} cm の所で、平面で切ります。図の、色の付いた方の体積は？` : `半径 ${c} cm の球を、中心を通る平面で切ります。図の、色の付いた半球の体積は？`, v, `中心から $x$ cm の切り口は、面積が $π(${c * c} − x^2)$ の円です。$x$ を ${d} から ${c} まで動かして足すと、$[${c * c}x − {x^3|3}]_${d}^${c}$ に $π$ を掛けて、$${v}π$ cm³ です。`, { parts: [['', '$π$ cm³']], fig: <Geo box={[-c, -c, c, c]} max={210} label={`半径 ${c} cm の球を横から見た円。${d ? `中心から ${d} cm 上` : '中心の高さ'}の所に平面があり、それより上に色が付いている`} items={[
      circ([0, 0], c, { c: 'blue' }), arc([0, 0], c, deg, 180 - deg, { c: 'red', fill: 'red' }), seg([-w, d], [w, d], { c: 'red' }),
      seg([0, 0], [c * Math.cos(-0.6), c * Math.sin(-0.6)], { c: 'soft', name: `${c} cm` }), d > 0 && seg([0, 0], [0, d], { dash: true, name: `${d} cm`, side: 1 }), pt([0, 0]),
    ]} /> });
  },
] satisfies Drill;
