import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { arc, Geo, polar, poly, pt, seg } from '../lib/shapes';

const O: P2 = [0, 0];
/** 弧。[中心, 半径, 始めの角, 終わりの角] */
type Arc = [P2, number, number, number];
/** o を中心に、to を通る短い弧 */
const swing = (o: P2, to: P2, by = 13): Arc => {
  const d = (Math.atan2(to[1] - o[1], to[0] - o[0]) * 180) / Math.PI;
  return [o, Math.hypot(to[0] - o[0], to[1] - o[1]), d - by, d + by];
};

export type Kind = 'angle' | 'segment' | 'on' | 'off';
/** 作図の手順。given が初めの線、arcs が 1 回目と 2 回目の弧、line がかいた線、names が [点, 名前, 字のずれ] */
type Plan = { given: [P2, P2][]; arcs: [Arc[], Arc[]]; line: [P2, P2]; names: [P2, string, P2][]; dots: P2[] };
const PLANS: Record<Kind, (v: number) => Plan> = {
  // 角の二等分線。v は角の大きさ
  angle: (v) => {
    const [P, Q, R] = [polar(O, 3.5, 0), polar(O, 3.5, v), polar(O, 7 * Math.cos((v * Math.PI) / 360), v / 2)];
    return { given: [[O, polar(O, 7, 0)], [O, polar(O, 7, v)]], arcs: [[[O, 3.5, -8, v + 8]], [swing(P, R), swing(Q, R)]], line: [O, polar(R, 1.2, v / 2)], names: [[O, 'O', [-12, -8]], [polar(O, 7, 0), 'X', [12, 0]], [polar(O, 7, v), 'Y', [0, 13]]], dots: [] };
  },
  // 線分の垂直二等分線。v は線分の長さ
  segment: (v) => {
    const [A, B, U, D]: P2[] = [[-v / 2, 0], [v / 2, 0], [0, v * 0.45], [0, -v * 0.45]];
    return { given: [[A, B]], arcs: [[swing(A, U), swing(A, D)], [swing(B, U), swing(B, D)]], line: [[0, -v * 0.45 - 1], [0, v * 0.45 + 1]], names: [[A, 'A', [-12, 0]], [B, 'B', [12, 0]]], dots: [A, B] };
  },
  // 直線上の点 P を通る垂線。v は、P から左右に取る長さの 2 倍
  on: (v) => {
    const [A, B, Q]: P2[] = [[-v / 2, 0], [v / 2, 0], [0, v * 0.55]];
    return { given: [[[-5, 0], [5, 0]]], arcs: [[swing(O, A, 20), swing(O, B, 20)], [swing(A, Q), swing(B, Q)]], line: [[0, -1], [0, v * 0.55 + 1]], names: [[O, 'P', [13, -12]], [[5, 0], 'ℓ', [11, 0]]], dots: [O] };
  },
  // 直線上にない点 P を通る垂線。v は、弧と直線の交点の間の長さ
  off: (v) => {
    const [P, A, B, Q]: P2[] = [[0, 3], [-v / 2, 0], [v / 2, 0], [0, -v * 0.5]];
    const [a, b] = [swing(P, A), swing(P, B)];
    return { given: [[[-5, 0], [5, 0]]], arcs: [[[P, a[1], a[2] + 5, b[3] - 5]], [swing(A, Q), swing(B, Q)]], line: [[0, 3.8], [0, -v * 0.5 - 0.9]], names: [[P, 'P', [13, 4]], [[5, 0], 'ℓ', [11, 0]]], dots: [P] };
  },
};

/** 作図の図。黒が初めの図、青がコンパスの跡、赤がかいた線。turn は図全体の傾き、upto は何番目の手順までかくか */
export function Construct({ kind, v, turn = 0, upto = 3, w = 340, max = 230, label }: { kind: Kind; v: number; turn?: number; upto?: number; w?: number; max?: number; label: string }) {
  const { given, arcs, line, names, dots } = PLANS[kind](v);
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  const at = ([x, y]: P2): P2 => [x * c - y * s, x * s + y * c];
  const ends = [...given.flat(), ...line, ...arcs.flat().flatMap(([o, r, from, to]) => [polar(o, r, from), polar(o, r, to)])].map(at);
  const [xs, ys] = [ends.map((p) => p[0]), ends.map((p) => p[1])];
  return (
    <Geo w={w} max={max} box={[Math.min(...xs) - 0.3, Math.min(...ys) - 0.2, Math.max(...xs) + 0.3, Math.max(...ys) + 0.2]} label={label} items={[
      ...arcs.slice(0, upto).flat().map(([o, r, from, to]) => arc(at(o), r, from + turn, to + turn, { c: 'blue', w: 1.8 })),
      ...given.map(([a, b]) => seg(at(a), at(b), { w: 2.4 })),
      upto > 2 && seg(at(line[0]), at(line[1]), { c: 'red', w: 2.8 }),
      ...dots.map((p) => pt(at(p))),
      ...names.map(([p, name, d]) => pt(at(p), name, { d, none: true })),
    ]} />
  );
}

export default play({
  sliders: [
    { key: 'deg', name: '角の大きさ', min: 40, max: 140, step: 10, start: 80, fmt: (v) => `${v}°` },
    { key: 'fold', name: '折る量', min: 0, max: 100, step: 10, start: 30, unit: '%' },
  ],
  draw: ({ deg, fold }) => {
    const half = (deg * Math.PI) / 360;
    const [P, Q, R] = [polar(O, 4, 0), polar(O, 4, deg), polar(O, 4 * Math.cos(half) + Math.sqrt(25 - 16 * Math.sin(half) ** 2), deg / 2)];
    // P を、OR を軸にして折る。軸からの距離が、cos の分だけ縮んで見える
    const foot = polar(O, 4 * Math.cos(half), deg / 2);
    const k = Math.cos((fold * Math.PI) / 100);
    const now: P2 = [foot[0] + (P[0] - foot[0]) * k, foot[1] + (P[1] - foot[1]) * k];
    // 字は、折るほうの辺では右側、もう一方の辺では左側に置く。重なったときも、ぶつからない。out は、辺の先のほうへずらす量
    const beside = ([x, y]: P2, by: number, out = 0): P2 => [(y * by + x * out) / Math.hypot(x, y), (y * out - x * by) / Math.hypot(x, y)];
    return (
      <Geo box={[-4.7, -0.7, 8.7, 5.9]} label={`${deg}° の角 XOY。O から同じ距離に P と Q、P と Q から同じ距離に R がある。三角形 OPR を、OR を折り目にして ${fold === 100 ? 'すっかり折り、P が Q に重なった' : `${fold}% まで折った`}図`} items={[
        arc(O, 4, -7, deg + 7, { c: 'soft', w: 1.3 }),
        ...[P, Q].map((p) => { const [o, r, from, to] = swing(p, R, 11); return arc(o, r, from, to, { c: 'soft', w: 1.3 }); }),
        seg(O, polar(O, 5.6, 0), { c: 'soft', dash: true, w: 1.3 }), poly([O, P, R], { c: 'red', dash: true, w: 1.3 }),
        seg(O, polar(O, 5.6, deg), { w: 2.4 }), seg(O, [now[0] * 1.4, now[1] * 1.4], { w: 2.4 }),
        pt(polar(O, 5.6, deg), 'Y', { none: true, d: beside(Q, -12) }),
        poly([O, Q, R], { c: 'blue', fill: 'blue' }),
        poly([O, now, R], { c: 'red', fill: 'red' }),
        seg(O, Q, { c: 'blue', ticks: 1 }), seg(Q, R, { c: 'blue', ticks: 2 }), seg(O, now, { c: 'red', ticks: fold === 50 ? 0 : 1 }), seg(now, R, { c: 'red', ticks: fold === 50 ? 0 : 2 }),
        seg(O, polar(R, 0.7, deg / 2), { w: 2.8 }),
        pt([now[0] * 1.4, now[1] * 1.4], fold === 100 ? undefined : 'X', { none: true, d: beside(now, 12, 8) }),
        pt(O, 'O', { d: [-10, -9] }), pt(R, 'R', { d: [13, 3] }), pt(Q, 'Q', { c: 'blue', d: beside(Q, -14) }), pt(now, fold === 100 ? undefined : 'P', { c: 'red', d: beside(now, 15) }),
      ]} />
    );
  },
  say: ({ deg, fold }) => {
    if (fold === 0) return 'O から同じ半径で P と Q を、P と Q から同じ半径で R を取りました。直線 OR で折ると、どうなるでしょうか。';
    if (fold < 100) return 'OR を折り目にして、折っている途中です。P は、O と R からの長さを変えずに、Q のほうへ動きます。';
    return `P が Q に、ぴったり重なりました。${deg}° の角が、折り目の OR で **${deg / 2}° ずつ** に分かれています。`;
  },
});
