import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, plot, term, type Drill, type Rand } from '../lib/drill';

const pair = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** a~a + b~b の形の式 */
const mix = (a: number, b: number) => `${co(a)}~a${term(b, '~b')}`;
/** 図の中の矢印。left から右へ 4、下から上へ 5 の所に収まる始点を選ぶ */
const place = (r: Rand, left: number, [p, q]: P2): [P2, P2] => {
  const s: P2 = [r.int(left + Math.max(0, -p), left + 4 - Math.max(0, p)), r.int(1 + Math.max(0, -q), 6 - Math.max(0, q))];
  return [s, [s[0] + p, s[1] + q]];
};
/** 平行四辺形の 2 辺になる、~a と ~b */
const EDGES: [P2, P2][] = [[[3, 1], [1, 3]], [[3, 0], [1, 2]], [[3, 1], [0, 2]], [[2, -1], [1, 2]], [[3, -1], [1, 2]], [[2, 0], [1, 3]], [[3, 1], [-1, 2]], [[2, 1], [-1, 2]]];

export default [
  // 図の矢印の成分を読み、和か差を求める
  (r) => {
    const [a, b]: P2[] = [[r.signed(4), r.int(-4, 4)], [r.signed(4), r.int(-4, 4)]];
    const [[s, t], [u, v]] = [place(r, 1, a), place(r, 7, b)];
    const k = r.pick([1, -1]);
    const ans: P2 = [a[0] + k * b[0], a[1] + k * b[1]];
    return num(`図の、ベクトル $~a$ と $~b$ について、$${mix(1, k)}$ の成分は？ 1 目もりは 1 です。`, ans, `矢印の、終わりから始まりを引いて、$~a = ${pair(a)}$, $~b = ${pair(b)}$ です。成分ごとに${k > 0 ? '足す' : '引く'}と、$${pair(ans)}$ になります。`, {
      neg: true, parts: [['x 成分'], ['y 成分']],
      fig: <Plane x={[0, 12]} y={[0, 7]} num={0} segs={[{ a: s, b: t, c: 'blue', arrow: true, name: '$~a$' }, { a: u, b: v, c: 'red', arrow: true, name: '$~b$' }]} label={`方眼の上の 2 本の矢印。$~a$ は点 $${pair(s)}$ から点 $${pair(t)}$ へ、$~b$ は点 $${pair(u)}$ から点 $${pair(v)}$ へ向かう`} />,
    });
  },
  // 和と差の矢印を、図から選ぶ
  (r) => {
    const [a, b] = r.pick(EDGES);
    const sum: P2 = [a[0] + b[0], a[1] + b[1]];
    const O: P2 = [0, 0];
    const all = r.shuffle<{ s: string; from: P2; to: P2; why: string }>([
      { s: mix(1, 1), from: O, to: sum, why: '$~a$ に続けて $~b$ をかくと、始まりから終わりまでが和です。' },
      { s: mix(1, -1), from: b, to: a, why: '始まりをそろえた図では、差は引く方の先から、引かれる方の先へ向かいます。$~b$ の先から $~a$ の先への矢印です。' },
      { s: '~b − ~a', from: a, to: b, why: '始まりをそろえた図では、差は引く方の先から、引かれる方の先へ向かいます。$~a$ の先から $~b$ の先への矢印です。' },
      { s: mix(-1, -1), from: sum, to: O, why: '和 $~a + ~b$ の矢印を、逆向きにしたものです。' },
    ]);
    const xs = [0, a[0], b[0], sum[0]];
    const ys = [0, a[1], b[1], sum[1]];
    return look(`図の青い矢印が $~a$、赤い矢印が $~b$ です。$${all[0].s}$ を表す、緑の矢印は？`, all.map(({ from, to }) => (
      <Plane small x={[Math.min(...xs) - 0.6, Math.max(...xs) + 0.6]} y={[Math.min(...ys) - 0.6, Math.max(...ys) + 0.6]} num={0} grid={0} names={['', '']}
        segs={[{ a, b: sum, c: 'soft', dash: true }, { a: b, b: sum, c: 'soft', dash: true }, { a: O, b: a, c: 'blue', arrow: true }, { a: O, b, c: 'red', arrow: true }, { a: from, b: to, c: 'green', arrow: true }]}
        label={`$~a = ${pair(a)}$ と $~b = ${pair(b)}$ を原点からかいた図。緑の矢印は、点 $${pair(from)}$ から点 $${pair(to)}$ へ向かう`} />
    )), all[0].why);
  },
  // 成分で計算する。平行の条件も
  (r) => {
    if (r.pick([true, true, false])) {
      const [a, b]: P2[] = [[r.signed(5), r.signed(5)], [r.signed(5), r.signed(5)]];
      const [k, m] = [r.int(2, 4), r.pick([-3, -2, -1, 2, 3])];
      const ans: P2 = [k * a[0] + m * b[0], k * a[1] + m * b[1]];
      return num(`$~a = ${pair(a)}$, $~b = ${pair(b)}$ のとき、$${mix(k, m)}$ の成分は？`, ans, `成分ごとに計算します。x 成分は $${k * a[0] < 0 ? n(k * a[0]) : k * a[0]}${term(m * b[0])} = ${n(ans[0])}$、y 成分は $${n(k * a[1])}${term(m * b[1])} = ${n(ans[1])}$ です。`, { neg: true, parts: [['x 成分'], ['y 成分']] });
    }
    const [p, q, k] = [r.int(1, 5), r.signed(5), r.pick([-3, -2, 2, 3, 4])];
    return num(`$~a = ${pair([p, q])}$ と $~b = (${n(k * p)}, t)$ が平行です。$t$ の値は？`, k * q, `平行なら、片方がもう片方の実数倍です。x 成分を比べると、$~b = ${n(k)}~a$ と分かるので、$t = ${n(k)} × ${q < 0 ? `(${n(q)})` : q} = ${n(k * q)}$`, { neg: true });
  },
  // 大きさ
  (r) => {
    const [x, y, z] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15]]);
    if (r.pick([true, true, false])) {
      const [sx, sy] = [r.pick([1, -1]), r.pick([1, -1])];
      const a: P2 = [r.signed(6, [sx * x]), r.signed(6, [sy * y])];
      const b: P2 = [sx * x - a[0], sy * y - a[1]];
      return num(`$~a = ${pair(a)}$, $~b = ${pair(b)}$ のとき、$¦~a + ~b¦$ の値は？`, z, `和は $~a + ~b = ${pair([sx * x, sy * y])}$ です。大きさは、三平方の定理で $√{${x}^2 + ${y}^2} = √{${z * z}} = ${z}$`);
    }
    const [river, boat] = [x / 2, y / 2];
    return num(`流れのない水の上を秒速 ${n(boat)} m で進む船が、船の先を向こう岸へまっすぐ向けて進みます。川の流れは、秒速 ${n(river)} m です。岸から見た船の速さは、秒速何 m？`, z / 2, `船の速度と流れの速度は、直角に交わる 2 つのベクトルです。その和の大きさなので、$√{${n(boat)}^2 + ${n(river)}^2} = ${n(z / 2)}$`, { unit: 'm' });
  },
  // 線分を分ける点と、三角形の重心を、位置ベクトルから打つ
  (r) => {
    const spot = (p: P2) => ({ p: (t: number): P2 => [p[0] + 0.25 * Math.cos(t), p[1] + 0.25 * Math.sin(t)], t: [0, 2 * Math.PI] as P2 });
    const line = (a: P2, b: P2) => ({ p: (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], t: [0, 1] as P2, c: 'ink' as const });
    if (r.pick([true, true, false])) {
      const [m, k] = r.pick([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
      const d = [0, 1].map(() => r.signed(m + k > 4 ? 1 : 2));
      const a = d.map((v) => r.int(-5 + Math.max(0, -v * (m + k)), 5 - Math.max(0, v * (m + k)))) as P2;
      const b: P2 = [a[0] + d[0] * (m + k), a[1] + d[1] * (m + k)];
      const p: P2 = [a[0] + d[0] * m, a[1] + d[1] * m];
      return plot(`2 点 A$${pair(a)}$, B$${pair(b)}$ の位置ベクトルを $~a$, $~b$ とします。$~p = {${mix(k, m)}|${m + k}}$ で表される点 P を打ってください。`, { x: [-6, 6], y: [-6, 6], need: 1, on: (x, y) => x === p[0] && y === p[1], show: [line(a, b), spot(p)] }, `P は、線分 AB を ${m} : ${k} に分ける点です。x 座標は $${`{${[k * a[0], m * b[0]].map((v, i) => (i ? term(v) || ' + 0' : n(v))).join('')}|${m + k}}`} = ${n(p[0])}$、y 座標も同じように計算して、P$${pair(p)}$ です。`);
    }
    const g: P2 = [r.int(-2, 2), r.int(-2, 2)];
    const [u, v]: P2[] = r.pick([[[-3, -1], [1, 3]], [[-2, -3], [3, 0]], [[-3, 1], [2, 2]], [[-1, -3], [-2, 2]], [[3, -2], [-1, 3]], [[2, 3], [1, -3]]]);
    const [a, b, c] = [u, v, [-u[0] - v[0], -u[1] - v[1]] as P2].map((w): P2 => [g[0] + w[0], g[1] + w[1]]);
    return plot(`3 点 A$${pair(a)}$, B$${pair(b)}$, C$${pair(c)}$ の位置ベクトルを $~a$, $~b$, $~c$ とします。$~g = {~a + ~b + ~c|3}$ で表される点 G を打ってください。`, { x: [-6, 6], y: [-6, 6], need: 1, on: (x, y) => x === g[0] && y === g[1], show: [line(a, b), line(b, c), line(c, a), spot(g)] }, `G は、三角形 ABC の重心です。3 点の x 座標の和は ${n(3 * g[0])}、y 座標の和は ${n(3 * g[1])} なので、3 で割って、G$${pair(g)}$ です。`);
  },
] satisfies Drill;
