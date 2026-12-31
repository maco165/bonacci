import { Plane, type P2 } from '../lib/charts';
import { co, gcd, n, num, pick, type Drill } from '../lib/drill';
import { Geo, poly, seg, txt } from '../lib/shapes';
import { range } from '../lib/svg';

/** 直線 ax + by = c */
type Line = [a: number, b: number, c: number];
const left = ([a, b]: number[]) => `${co(a)}x + ${co(b)}y`;
const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
const XY: [string, string?][] = [['$x =$'], ['$y =$']];

/** 壁ぎわの花だん。柵は、横 1 つと、たて 2 つ */
const Bed = () => (
  <Geo box={[0, 0.4, 10, 5.4]} max={170} label="壁ぎわの、長方形の花だん。壁と平行な辺が横で、壁から出る 2 つの辺がたて。柵は、横 1 つとたて 2 つに付ける" items={[
    poly([[1.5, 1], [8.5, 1], [8.5, 4.4], [1.5, 4.4]], { c: 'line', fill: 'green' }),
    seg([0, 4.4], [10, 4.4], { c: 'soft', w: 6 }), txt([5, 5.05], '壁'),
    seg([1.5, 1], [8.5, 1], { c: 'blue', name: '横' }), seg([1.5, 4.4], [1.5, 1], { c: 'blue', name: 'たて' }), seg([8.5, 1], [8.5, 4.4], { c: 'blue', name: 'たて' }),
  ]} />
);

type Kind = 'xy' | 'bowl' | 'dome';
const LAND: Record<Kind, [form: string, f: (x: number, y: number) => number]> = {
  xy: ['xy', (x, y) => x * y],
  bowl: ['x^2 + y^2', (x, y) => x * x + y * y],
  dome: ['50 − x^2 − y^2', (x, y) => 50 - x * x - y * y],
};
/** 高さ z の等高線の上で、原点から角 t の向きにある点 */
const spot = (kind: Kind, z: number, t: number): P2 => {
  const [u, v] = [Math.cos(t), Math.sin(t)];
  const r = Math.sqrt(kind === 'xy' ? z / (u * v) : kind === 'bowl' ? z : 50 - z);
  return [r * u, r * v];
};
/** 等高線と直線の図。高さの字は、直線・点 P・図の端から、いちばん離れる向きに並べる */
const map = (kind: Kind, [a, b, c]: Line, heights: number[], edge: number, p?: P2) => {
  const room = (t: number) => Math.min(...heights.map((z) => {
    const [x, y] = spot(kind, z, t);
    return Math.min(Math.abs(a * x + b * y - c) / Math.hypot(a, b), x, y, edge - x, edge - y, p ? Math.hypot(x - p[0], y - p[1]) : edge);
  }));
  const turn = range(0.08, 1.49, 0.03).reduce((best, t) => (room(t) > room(best) ? t : best));
  const [form, f] = LAND[kind];
  return (
    <Plane x={[0, edge]} y={[0, edge]} num={1} levels={{ f, at: heights, name: (z) => spot(kind, z, turn), c: 'blue' }} curves={[{ f: (x) => (c - a * x) / b, c: 'red' }]} points={p ? [{ at: p, name: 'P' }] : []}
      label={`高さ $${form}$ の等高線が 3 本あり、高さは ${heights.join(', ')}。赤い線は、直線 $${left([a, b])} = ${c}$${p ? `。点 $P${at(p)}$ は、その直線の上にある` : ''}`} />
  );
};

/** 直線の上で xy がいちばん大きくなる点。直線の式は、この点から決める */
const TOUCH: P2[] = [[2, 2], [3, 3], [4, 4], [4, 2], [2, 4], [6, 2], [2, 6], [6, 3], [3, 6], [3, 2], [2, 3], [4, 3], [3, 4]];
/** 大きく (小さく) したい式と、その勾配の 2 つの成分 [係数, 文字]、条件の右辺 */
const AIMS: { f: string; g: [number, string][]; sum: (a: number, b: number) => number; low?: boolean }[] = [
  { f: 'xy', g: [[1, 'y'], [1, 'x']], sum: (a, b) => 2 * a * b },
  { f: 'x^2y', g: [[2, 'xy'], [1, 'x^2']], sum: (a, b) => 3 * a * b },
  { f: 'xy^2', g: [[1, 'y^2'], [2, 'xy']], sum: (a, b) => 3 * a * b },
  { f: 'x^2 + y^2', g: [[2, 'x'], [2, 'y']], sum: (a, b) => a * a + b * b, low: true },
];
const SLOPES: P2[] = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]];
/** 直線と、等高線に触れる点と、横切る点。横切る角が小さくて、触れているように見える点は入れない */
const ROUND: [Line, P2, P2[]][] = [[[1, 1, 4], [2, 2], [[1, 3], [3, 1]]], [[1, 1, 6], [3, 3], [[1, 5], [5, 1]]], [[1, 2, 5], [1, 2], [[3, 1]]], [[2, 1, 5], [2, 1], [[1, 3]]], [[1, 3, 10], [1, 3], [[4, 2]]], [[3, 1, 10], [3, 1], [[2, 4]]], [[2, 3, 13], [2, 3], [[5, 1]]], [[3, 2, 13], [3, 2], [[1, 5]]]];
const CROSS: [Line, P2, P2[]][] = [[[1, 1, 4], [2, 2], [[1, 3], [3, 1]]], [[1, 1, 6], [3, 3], [[1, 5], [5, 1]]], [[1, 2, 8], [4, 2], [[2, 3]]], [[2, 1, 8], [2, 4], [[3, 2]]]];

export default [
  // 決まった長さの柵で、2 つの分け方を比べる
  (r) => {
    const all = r.pick([12, 16, 20, 24]);
    const [p, q] = r.pick(range(2, all - 2, 2).flatMap((a) => range(a + 2, all - 2, 2).map((b): P2 => [a, b])).filter(([a, b]) => a + b !== all)); // 和が柵の長さなら、面積が同じになる
    const deep = (x: number) => (all - x) / 2;
    const row = (x: number) => `$(${all} − ${x}) ÷ 2 = ${deep(x)}$ で、面積は $${x} × ${deep(x)} = ${x * deep(x)}$`;
    return num(`壁ぎわに、${all} m の柵で長方形の花だんを作ります。壁の側に、柵は要りません。横を ${p} m にしたときと、${q} m にしたときの、面積は？`, [p * deep(p), q * deep(q)], `たては、残りの柵の半分です。横 ${p} m なら ${row(p)}。横 ${q} m なら ${row(q)}。同じ長さの柵でも、分け方で面積が変わります。`, { fig: <Bed />, parts: [[`横 ${p} m なら`, 'm²'], [`横 ${q} m なら`, 'm²']] });
  },
  // 図から、直線が等高線に触れる点を読む
  (r) => {
    const t = r.pick(TOUCH);
    const [a, b] = [t[1], t[0]].map((v) => v / gcd(...t));
    const c = a * t[0] + b * t[1];
    const own = t[0] * t[1];
    const [low, high] = [Math.round(own / 2), Math.round(own * 1.5)];
    return num(`青い線は $xy$ の等高線で、数字は高さです。赤い直線 $${left([a, b])} = ${c}$ の上で、$xy$ がいちばん大きくなる点は？`, t, `直線は、高さ ${low} の線を 2 回横切り、高さ ${own} の線には 1 点で触れます。高さ ${high} の線には届きません。だから、触れる点 $${at(t)}$ で、$xy$ がいちばん大きくなります。`, { fig: map('xy', [a, b, c], [low, own, high], 7), parts: XY });
  },
  // 触れる点で成り立つ式。2 つの勾配が平行
  (r) => {
    const [{ f, g, sum, low }, [a, b]] = [r.pick(AIMS), r.pick(SLOPES)];
    const c = sum(a, b) * r.int(2, 3); // 2 倍と 3 倍なら、勾配どうしが等しい (λ = 1) 点にならない
    const [u, v] = g.map(([k, s]) => co(k) + s);
    // x^2y や xy^2 は、直線の全体では限りなく大きくなるので、範囲を付ける
    return pick(`$x > 0$、$y > 0$ の範囲で、直線 $${left([a, b])} = ${c}$ の上の $${f}$ を、いちばん${low ? '小さく' : '大きく'}します。直線が等高線に触れる点で、成り立つ式は？`, [
      `$(${u}, ${v}) = λ(${a}, ${b})$`, `$(${v}, ${u}) = λ(${a}, ${b})$`, `$(${u}, ${v}) = (${a}, ${b})$`, `$${co(a * g[0][0])}${g[0][1]} + ${co(b * g[1][0])}${g[1][1]} = 0$`,
    ], `$${f}$ の勾配は $(${u}, ${v})$、$${left([a, b])}$ の勾配は $(${a}, ${b})$ です。触れる点では、どちらの矢印も直線と直角なので、平行になります。だから、片方がもう片方の $λ$ 倍です。`);
  },
  // 平行の式と、条件の式を解く
  (r) => {
    const kind = r.pick(['xy', 'near', 'cube']);
    const k = r.int(1, 5);
    if (kind === 'xy') {
      const [a, b] = r.pick([[1, 1], ...SLOPES]);
      const [x, y, c] = [b * k, a * k, 2 * a * b * k];
      return num(`$x > 0$、$y > 0$ で、$${left([a, b])} = ${c}$ です。$xy$ がいちばん大きくなる点は？`, [x, y], `2 つの勾配が平行なので、$(y, x) = λ(${a}, ${b})$ です。$x = ${co(b)}λ$、$y = ${co(a)}λ$ を条件の式に入れると、$${2 * a * b}λ = ${c}$ なので、$λ = ${k}$。点は $${at([x, y])}$ です。`, { parts: XY });
    }
    if (kind === 'near') {
      const [a, b] = r.pick([[3, 4], [4, 3], ...SLOPES]);
      const [long, t] = [a * a + b * b, r.int(1, 2)];
      return num(`直線 $${left([a, b])} = ${long * t}$ の上で、原点にいちばん近い点は？`, [a * t, b * t], `距離の 2 乗 $x^2 + y^2$ を、いちばん小さくします。勾配 $(2x, 2y)$ が $(${a}, ${b})$ と平行なので、$x = ${co(a)}t$、$y = ${co(b)}t$ と書けます。条件の式に入れると $${long}t = ${long * t}$ なので、$t = ${t}$。点は $${at([a * t, b * t])}$ です。`, { parts: XY });
    }
    const flip = r.pick([true, false]);
    const [x, y] = flip ? [2 * k, k] : [k, 2 * k];
    const [f, g, eq, by, ratio] = flip ? ['x^2y', '(2xy, x^2)', '2xy = x^2', 'x', 'x = 2y'] : ['xy^2', '(y^2, 2xy)', 'y^2 = 2xy', 'y', 'y = 2x'];
    return num(`$x > 0$、$y > 0$ で、$x + y = ${3 * k}$ です。$${f}$ がいちばん大きくなる点は？`, [x, y], `勾配 $${g}$ が $(1, 1)$ と平行なので、$${eq}$ です。$${by}$ は 0 でないので、$${ratio}$ になります。条件の式に入れると $3${flip ? 'y' : 'x'} = ${3 * k}$ なので、点は $${at([x, y])}$ です。`, { parts: XY });
  },
  // 触れる点が、いちばん高いか低いか。横切る点は、どちらでもない
  (r) => {
    const ans = r.int(0, 2);
    const kind: Kind = ans === 1 ? 'bowl' : r.pick(ans ? ['xy', 'bowl', 'dome'] : ['xy', 'dome']);
    const [line, touch, others] = r.pick(kind === 'xy' ? CROSS : ROUND);
    const p = ans === 2 ? r.pick(others) : touch;
    // 平らな所からの数 (xy か、x^2 + y^2)。dome の高さは、50 から引く
    const own = kind === 'xy' ? p[0] * p[1] : p[0] ** 2 + p[1] ** 2;
    const best = kind === 'xy' ? touch[0] * touch[1] : touch[0] ** 2 + touch[1] ** 2;
    const raw = kind === 'xy' ? [Math.round(own * 0.45), own, Math.round(best * 1.5)] : [Math.round(best * 0.45), own, Math.round(own * 1.6)];
    const high = (v: number) => (kind === 'dome' ? 50 - v : v);
    return pick(`青い線は、高さ $f = ${LAND[kind][0]}$ の等高線です。赤い直線 $${left(line)} = ${line[2]}$ の上だけで見ると、点 P はどんな所？`, ['いちばん高い所', 'いちばん低い所', 'どちらでもない'], ans === 2
      ? '直線は、点 P で等高線を横切っています。直線に沿って、片方へ動くと高くなり、反対へ動くと低くなります。だから、いちばん高い所でも低い所でもありません。'
      : `直線は、点 P で高さ ${high(own)} の等高線に触れています。直線のほかの点は、どれも ${high(own)} より${ans ? '高い' : '低い'}所にあります。${ans ? '触れる点が、いつもいちばん高いとは限りません。' : ''}`, { fig: map(kind, line, raw.map(high).sort((a, b) => a - b), 6, p), keep: ans });
  },
] satisfies Drill;
