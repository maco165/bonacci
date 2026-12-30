import { numbers, type Solve } from '../check';
import { must, theOne } from '../j1-calc';

type P3 = [number, number, number];
/** 直方体の頂点。上の面が ABCD、その真下が EFGH */
const AT: Record<string, P3> = { A: [0, 0, 1], B: [2, 0, 1], C: [2, 3, 1], D: [0, 3, 1], E: [0, 0, 0], F: [2, 0, 0], G: [2, 3, 0], H: [0, 3, 0] };
const minus = (a: P3, b: P3) => a.map((v, i) => v - b[i]) as P3;
const cross = ([a, b, c]: P3, [d, e, f]: P3): P3 => [b * f - c * e, c * d - a * f, a * e - b * d];
const dot = (a: P3, b: P3) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const flat = (v: P3) => v.every((x) => x === 0);
/** 辺の、始めの点と向き。軸の 1 つにだけ沿うものが、直方体の辺 */
const edge = (name: string): [P3, P3] => {
  const [p, q] = [...name].map((c) => AT[c]);
  const d = minus(q, p);
  must(d.filter((v) => v !== 0).length === 1, `直方体の辺か ${name}`);
  return [p, d];
};
/** ねじれの位置: 平行でなく、交わりもしない (同じ平面の上にない) */
const skew = (a: string, b: string) => { const [[p, d], [q, e]] = [edge(a), edge(b)]; return !flat(cross(d, e)) && dot(cross(d, e), minus(q, p)) !== 0; };
/** 直線が面と平行: 面の上になく、どこまで行っても交わらない */
const alongside = (face: string, name: string) => {
  const [p, q, r, s] = [...face].map((c) => AT[c]);
  const up = cross(minus(q, p), minus(r, p));
  must(!flat(up) && dot(up, minus(s, p)) === 0 && flat(minus(minus(q, p), minus(r, s))), `直方体の面か ${face}`);
  const [o, d] = edge(name);
  return dot(up, d) === 0 && dot(up, minus(o, p)) !== 0;
};

export default [
  ({ ask, opts, fig }) => {
    const [, kind, name] = /(辺|面) ([A-H]+)/.exec(ask)!;
    must(fig.hi === name, '赤い所が、問いと同じか');
    return theOne(opts, (o) => (kind === '辺' ? skew(name, o.slice(2)) : alongside(name, o.slice(2))));
  },
  ({ fig, opts }) => {
    const [, front, top] = /立面図は(.+?)、平面図は(.+)$/.exec(fig.label)!;
    // 正面から見て四角なら柱、三角ならすい、円なら球。底面の形は、真上から見た図に出る
    const base = /正三角形$/.test(top) ? '三角' : /正方形$/.test(top) ? '四角' : /円$/.test(top) ? '円' : '';
    must(base, `底面の形 ${top}`);
    const name = /円$/.test(front) ? '球' : `${base}${/長方形$/.test(front) ? '柱' : /三角形$/.test(front) ? 'すい' : '?'}`;
    // すいなら、真上から見ると、頂点と底面のかどを結ぶ辺 (円すいなら頂点) が見える。柱なら見えない
    must(name === '球' || /線|点/.test(top) === name.endsWith('すい'), `頂点の見え方 ${top}`);
    // 三角形の底面は、かどが 1 つ手前を向くので、正面のたての線が 1 本見える
    must(name === '球' || /真ん中にたての線/.test(front) === (base === '三角'), `正面の線 ${front}`);
    return theOne(opts, (o) => o === name);
  },
  ({ ask, fig }) => {
    const [tall, r] = numbers(fig.label);
    // 長方形を回すと円柱、直角三角形を回すと円すい。円周率は π のまま
    return (r * r * tall) / (ask.includes('長方形') ? 1 : 3);
  },
  ({ fig }) => {
    const [side, r] = numbers(fig.label);
    must(side > r, '組み立てられるか');
    // おうぎ形の弧の長さは、底面の円周 2πr と同じ。面積は 弧 × 半径 ÷ 2
    const wall = (2 * r * side) / 2;
    return [wall, wall + r * r];
  },
  ({ ask, nums: [given], fig }) => {
    const r = ask.includes('直径') ? given / 2 : given;
    must(fig.label.includes(`${ask.includes('直径') ? '直径' : '半径'} ${given} cm`), '図の長さが、問いと同じか');
    const [skin, volume] = [4 * r * r, (4 * r ** 3) / 3];
    // 半球の表面には、切り口の円も入る
    return ask.includes('半球') ? [skin / 2 + r * r, volume / 2] : [skin, volume];
  },
] satisfies Solve[];
