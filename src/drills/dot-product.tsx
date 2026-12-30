import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, term, type Drill } from '../lib/drill';
import { Geo, polar, pt, seg } from '../lib/shapes';

const vec = (...v: number[]) => `(${v.map(n).join(', ')})`;
/** かけ算の中の数。負の数はかっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 成分どうしを掛けて足す式 */
const dots = (a: number[], b: number[]) => a.map((v, i) => `${i ? ' + ' : ''}${i ? by(v) : n(v)} × ${by(b[i])}`).join('');
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
/** 間の角が、きりのよい角になる組 */
const TURNS: [P2, P2, 45 | 90 | 135][] = [
  [[3, 1], [1, 2], 45], [[2, 1], [1, 3], 45], [[2, -1], [3, 1], 45], [[4, 3], [1, 7], 45], [[3, 4], [-1, 7], 45], [[1, 2], [-1, 3], 45],
  [[2, 1], [-1, 2], 90], [[3, 2], [4, -6], 90], [[1, 3], [-6, 2], 90], [[5, -2], [2, 5], 90],
  [[3, 1], [-2, 1], 135], [[1, 2], [-3, -1], 135], [[2, 1], [-3, 1], 135], [[1, 3], [1, -2], 135], [[3, 4], [1, -7], 135],
];
/** 矢印の名前。矢印の先に置く (軸に重なる矢印では、軸の上側) */
const tip = ([x, y]: P2, name: string) => {
  const k = 1 + 0.45 / Math.hypot(x, y);
  const at: P2 = y ? [x * k, y * k] : [x - 0.3, 0.45];
  return { a: at, b: at, name };
};
/** 原点から出る矢印を、方眼にかいた図 */
const Arrows = ({ a, b }: { a: P2; b?: P2 }) => ({
  x: [-5, 5] as P2, y: [-3.5, 3.5] as P2, num: 0,
  segs: [{ a: [0, 0] as P2, b: a, c: 'blue' as const, arrow: true }, ...(b ? [{ a: [0, 0] as P2, b, c: 'red' as const, arrow: true }] : []), tip(a, '$~a$'), ...(b ? [tip(b, '$~b$')] : [])],
  label: `原点から出る矢印。$~a$ の先は点 $${vec(...a)}$${b ? `、$~b$ の先は点 $${vec(...b)}$` : ''}`,
});

export default [
  // 図から成分を読んで、内積を求める
  (r) => {
    const a: P2 = [r.int(1, 4), r.int(-3, 3)];
    const b = r.pick(([[-4, 1], [-3, 2], [-2, 3], [-1, 2], [1, 3], [2, 3], [-2, -1], [-1, -3], [1, -3], [3, -2], [4, 1], [-3, -2]] as P2[]).filter(([x, y]) => x * a[1] !== y * a[0]));
    const v = dot(a, b);
    return num('図の、ベクトル $~a$ と $~b$ の内積 $~a·~b$ の値は？ 1 目もりは 1 です。', v, `図から、$~a = ${vec(...a)}$, $~b = ${vec(...b)}$ です。x 成分どうし、y 成分どうしを掛けて足します。$${dots(a, b)} = ${n(v)}$`, { neg: true, fig: <Plane {...Arrows({ a, b })} /> });
  },
  // 長さと、間の角。3 回に 1 回は、内積の計算の決まりを使う
  (r) => {
    if (r.pick([true, false, false])) {
      const [a, b, k, s] = [r.int(2, 5), r.int(2, 5), r.pick([1, 1, 2]), r.pick([1, -1])];
      const v = r.signed(a * b - 1);
      const [sign, ans] = [s > 0 ? '+' : '−', a * a + 2 * s * k * v + k * k * b * b];
      const open = `{¦~a¦^2} ${sign} {${co(2 * k)}~a·~b} + {${co(k * k)}¦~b¦^2}`; // { } の中では、行を折らない
      return num(`$¦~a¦ = ${a}$, $¦~b¦ = ${b}$, $~a·~b = ${n(v)}$ のとき、$¦~a ${sign} ${co(k)}~b¦^2$ の値は？`, ans, `大きさの 2 乗は、同じベクトルどうしの内積です。文字の式のように展開できて、$${open}$ になります。値を入れて、$${a * a}${term(2 * s * k * v)} + ${k * k * b * b} = ${ans}$ です。`);
    }
    if (r.pick([true, false])) {
      const [a, b, deg] = [r.int(2, 6), r.int(2, 6), r.pick([60, 60, 120, 120, 180, 90])];
      const cos = { 60: 0.5, 90: 0, 120: -0.5, 180: -1 }[deg]!;
      const word = { 60: '{1|2}', 90: '0', 120: '−{1|2}', 180: '−1' }[deg]!;
      return num(`$¦~a¦ = ${a}$, $¦~b¦ = ${b}$ で、$~a$ と $~b$ の間の角は ${deg}° です。内積 $~a·~b$ の値は？`, a * b * cos, `内積は $¦~a¦¦~b¦ cos θ$ です。$cos ${deg}° = ${word}$ なので、$${a} × ${b} × ${deg > 90 ? `(${word})` : word} = ${n(a * b * cos)}$`, { neg: true });
    }
    const [a, b, deg] = r.pick(TURNS);
    const [p, q] = r.pick([true, false]) ? [a, b] : [b, a];
    const [v, s, t] = [dot(p, q), dot(p, p), dot(q, q)];
    const len = (w: number) => (Number.isInteger(Math.sqrt(w)) ? n(Math.sqrt(w)) : `√{${w}}`);
    return num(`$~a = ${vec(...p)}$ と $~b = ${vec(...q)}$ の間の角は何度？ 0° から 180° で答えます。`, deg, deg === 90 ? `内積は $${dots(p, q)} = 0$ です。どちらの長さも 0 ではないので、$cos θ = 0$ から、間の角は 90° です。` : `内積は ${n(v)}、大きさは $${len(s)}$ と $${len(t)}$ です。$cos θ = ${v < 0 ? '−' : ''}{${Math.abs(v)}|${len(s)} × ${len(t)}} = ${v < 0 ? '−' : ''}{1|√2}$ なので、間の角は ${deg}° です。`, { unit: '°' });
  },
  // 内積の大きさと、角の関係
  (r) => {
    const [ask, deg, why] = r.pick<[string, number, string]>([
      ['いちばん大きい', 30, '長さが同じなら、内積は $cos θ$ で決まります。角が小さいほど $cos θ$ は大きいので、向きがいちばん近い図です。'],
      ['ちょうど 0 になる', 90, '内積は $¦~a¦¦~b¦ cos θ$ です。$cos θ = 0$ になるのは、間の角が 90° のときです。'],
      ['いちばん小さい', 180, '長さが同じなら、内積は $cos θ$ で決まります。反対向きの 180° では $cos θ = −1$ で、いちばん小さくなります。'],
    ]);
    const others = [30, 90, 120, 180].filter((d) => d !== deg);
    return look(`4 つの図の $~a$ (青) の長さはどれも同じで、$~b$ (赤) の長さもどれも同じです。内積 $~a·~b$ が、${ask}のは？`, [deg, ...others].map((d) => {
      const turn = 15 * r.int(0, 23);
      return <Geo w={200} max={200} box={[-3, -3, 3, 3]} items={[seg([0, 0], polar([0, 0], 3, turn), { c: 'blue', w: 3, arrow: true }), seg([0, 0], polar([0, 0], 2.2, turn + d), { c: 'red', w: 3, arrow: true }), pt([0, 0])]} label={`$~a$ と $~b$ の間の角が ${d}° の図。$~a$ は、右向きから左回りに ${turn}° の向き`} />;
    }), why);
  },
  // 空間の座標とベクトル
  (r) => {
    const kind = r.pick(['far', 'dot', 'right']);
    if (kind === 'far') {
      const [d, len] = r.pick<[number[], number]>([[[2, 3, 6], 7], [[1, 2, 2], 3], [[2, 4, 4], 6], [[1, 4, 8], 9], [[4, 4, 7], 9], [[2, 6, 9], 11], [[6, 6, 7], 11], [[2, 1, 2], 3]]);
      const a = [0, 1, 2].map(() => r.int(-3, 4));
      const go = r.shuffle(d).map((v) => v * r.pick([1, -1]));
      return num(`空間の 2 点 A$${vec(...a)}$ と B$${vec(...a.map((v, i) => v + go[i]))}$ の距離は？`, len, `$~{AB}$ の成分は $${vec(...go)}$ です。三平方の定理を 2 回使った形で、$√{${go.map((v) => `${Math.abs(v)}^2`).join(' + ')}} = √{${len * len}} = ${len}$`);
    }
    if (kind === 'dot') {
      const [a, b] = [0, 1].map(() => [0, 1, 2].map(() => r.signed(4)));
      const v = dot(a, b);
      return num(`空間のベクトル $~a = ${vec(...a)}$ と $~b = ${vec(...b)}$ の内積は？`, v, `平面のときと同じで、z 成分の積も足します。$${dots(a, b)} = ${n(v)}$`, { neg: true });
    }
    const [p, k, u, v] = [r.signed(4), r.signed(6), r.signed(4), r.signed(4)];
    const q = r.pick([1, 2, 3].filter((w) => (p * k + u * v) % w === 0)) * r.pick([1, -1]);
    const t = -(p * k + u * v) / q || 0;
    return num(`空間のベクトル $~a = (${n(p)}, ${n(u)}, t)$ と $~b = (${n(k)}, ${n(v)}, ${n(q)})$ が垂直です。$t$ の値は？`, t, `垂直なら、内積は 0 です。$${n(p)} × ${by(k)} + ${by(u)} × ${by(v)}${term(q, 't')} = 0$ を解いて、$t = ${n(t)}$`, { neg: true });
  },
  // 垂直になる条件から、成分を求める
  (r) => {
    const a: P2 = [r.signed(4), r.signed(3)];
    const m = r.signed(3);
    const [t, k, first] = r.pick([true, false]) ? [-m * a[1], m * a[0], true] : [-m * a[0], m * a[1], false];
    return num(`図のベクトル $~a$ と、$~b = ${first ? `(t, ${n(k)})` : `(${n(k)}, t)`}$ が垂直です。$t$ の値は？ 1 目もりは 1 です。`, t, `図から、$~a = ${vec(...a)}$ です。垂直なら内積は 0 なので、$${first ? `${co(a[0])}t${term(a[1] * k)}` : `${n(a[0] * k)}${term(a[1], 't')}`} = 0$ を解いて、$t = ${n(t)}$`, { neg: true, fig: <Plane {...Arrows({ a })} /> });
  },
] satisfies Drill;
