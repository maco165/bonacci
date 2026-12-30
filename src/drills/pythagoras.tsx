import { Plane, type P2 } from '../lib/charts';
import { n, num, pick, surd, type Drill } from '../lib/drill';
import { Geo, poly, pt, right, seg } from '../lib/shapes';

const O: P2 = [0, 0];
/** 3 辺が整数の直角三角形。最後が斜辺 */
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [10, 24, 26], [20, 21, 29], [15, 20, 25]];
/** √v を a√b にしたときの、a と b */
const parts = (v: number): [number, number] => { let a = 1; for (let k = 2; k * k <= v; k++) if (v % (k * k) === 0) a = k; return [a, v / (a * a)]; };

export default [
  // 斜辺の長さ
  (r) => {
    const [p, q, c] = r.pick(TRIPLES);
    const [a, b] = r.shuffle([p, q]);
    return num('直角三角形の、斜辺の長さは何 cm？', c, `斜辺 (直角の向かいの辺) の 2 乗は、残りの 2 辺の 2 乗の和です。これを、三平方の定理といいます。$${a}^2 + ${b}^2 = ${a * a + b * b} = ${c}^2$ なので、${c} cm です。`, {
      unit: 'cm',
      fig: <Geo box={[-a * 0.14, 0, a, b]} max={190} label={`直角をはさむ 2 辺が ${a} cm と ${b} cm の直角三角形。残りの斜辺の長さを求める`} items={[poly([O, [a, 0], [0, b]], { c: 'blue', fill: 'blue' }), right([a, 0], O, [0, b]), seg(O, [a, 0], { c: 'blue', name: `${a} cm` }), seg([0, b], O, { c: 'blue', name: `${b} cm`, gap: 10 }), seg([a, 0], [0, b], { c: 'red', name: '？' })]} />,
    });
  },
  // 斜辺でない辺の長さ。√ が付く
  (r) => {
    const [c, a] = r.pick([[4, 2], [6, 3], [6, 2], [6, 4], [7, 5], [8, 4], [9, 3], [9, 6], [10, 5], [7, 3], [8, 6], [9, 7], [9, 5], [12, 6], [11, 7], [12, 8]]);
    const [k, m] = parts(c * c - a * a);
    const b = Math.sqrt(c * c - a * a);
    return num('直角三角形の、$x$ の長さは何 cm？', k, `斜辺は ${c} cm なので、$x^2 = ${c}^2 − ${a}^2 = ${c * c - a * a}$ です。$x$ は正の数なので、$x = √${c * c - a * a} = ${k}√${m}$`, {
      parts: [['$x =$', `$√${m}$ cm`]],
      fig: <Geo box={[-b * 0.14, 0, b, a]} max={180} label={`直角三角形。斜辺は ${c} cm、直角をはさむ辺の 1 つは ${a} cm、もう 1 つが x cm`} items={[poly([O, [b, 0], [0, a]], { c: 'blue', fill: 'blue' }), right([b, 0], O, [0, a]), seg(O, [b, 0], { c: 'red', name: '$x$ cm' }), seg([0, a], O, { c: 'blue', name: `${a} cm`, gap: 10 }), seg([b, 0], [0, a], { c: 'blue', name: `${c} cm`, gap: 18 })]} />,
    });
  },
  // 三平方の定理の逆
  (r) => {
    const [p, q, c] = r.pick(TRIPLES.slice(0, 7));
    const near = r.shuffle([[4, 5, 6], [2, 3, 4], [5, 6, 8], [6, 7, 9], [5, 11, 12], [7, 8, 10], [8, 9, 12], [6, 9, 11], [9, 10, 13], [8, 14, 16], [4, 6, 7], [10, 12, 15]]).slice(0, 3);
    const say = (v: number[]) => `${v[0]} cm、${v[1]} cm、${v[2]} cm`;
    return pick('3 辺の長さが次のような三角形のうち、直角三角形は？', [say([p, q, c]), ...near.map(say)], `いちばん長い辺の 2 乗が、残りの 2 辺の 2 乗の和なら、直角三角形です (三平方の定理の逆)。$${p}^2 + ${q}^2 = ${p * p + q * q} = ${c}^2$ で、ほかの 3 つは等しくなりません。`);
  },
  // 2 点の間の距離
  (r) => {
    const [dx, dy] = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [3, 3], [2, 4], [4, 2], [6, 3], [3, 6], [2, 6], [6, 2], [4, 4], [5, 5], [4, 8], [8, 4], [4, 6], [6, 4]]);
    const up = r.pick([1, -1]);
    const [left, y] = [r.int(-4, 4 - dx), up > 0 ? r.int(-4, 4 - dy) : r.int(-4 + dy, 4)];
    const x = left || y ? left : -1; // 原点に来ると、A の字が O の字に重なる
    const [A, B]: P2[] = [[x, y], [x + dx, y + dy * up]];
    const d = dx * dx + dy * dy;
    const [k, m] = parts(d);
    return num(`2 点 $A(${n(A[0])}, ${n(A[1])})$、$B(${n(B[0])}, ${n(B[1])})$ の間の距離は？`, k, `AB を斜辺とする直角三角形を考えます。横は ${dx}、たては ${dy} です。$AB^2 = ${dx}^2 + ${dy}^2 = ${d}$ なので、$AB = ${m === 1 ? '' : `√${d} = `}${surd(d)}$`, {
      ...(m === 1 ? {} : { parts: [['', `$√${m}$`] as [string, string]] }),
      fig: <Plane x={[-5, 5]} y={[-5, 5]} label={`座標平面の上の、点 A と点 B。A は (${n(A[0])}, ${n(A[1])})、B は (${n(B[0])}, ${n(B[1])})`} segs={[{ a: A, b: B, c: 'blue' }]} points={[{ at: A, name: 'A', d: [-8, up > 0 ? 6 : -6] }, { at: B, name: 'B', d: [8, up > 0 ? -6 : 6] }]} />,
    });
  },
  // 直方体の対角線。三平方の定理を 2 回使う
  (r) => {
    const [d, ...sides] = r.pick([[7, 2, 3, 6], [9, 4, 4, 7], [11, 6, 6, 7], [13, 3, 4, 12], [6, 2, 4, 4], [9, 3, 6, 6], [12, 4, 8, 8], [14, 4, 6, 12], [11, 2, 6, 9], [17, 8, 9, 12], [15, 5, 10, 10], [19, 6, 10, 15]]);
    const [a, b, c] = r.shuffle(sides);
    // 横・奥・高さの割合から、紙の上の点を決める
    const at = (i: number, j: number, m: number): P2 => [i * a + j * b * 0.5, m * c + j * b * 0.36];
    const [w, h] = [a + b * 0.5, c + b * 0.36];
    const face = (...v: [number, number, number][]) => poly(v.map((p) => at(...p)), { c: 'blue' });
    return num('直方体の、頂点 P と Q を結ぶ対角線の長さは何 cm？', d, `底の長方形の対角線の 2 乗は $${a}^2 + ${b}^2 = ${a * a + b * b}$ です。この対角線と高さで、直角三角形ができます。$${a * a + b * b} + ${c}^2 = ${d * d} = ${d}^2$ なので、${d} cm です。`, {
      unit: 'cm',
      fig: <Geo box={[-Math.max(w, h) * 0.12, 0, w + Math.max(w, h) * 0.12, h]} max={220} label={`横 ${a} cm、奥行き ${b} cm、高さ ${c} cm の直方体。P は底の手前の左、Q は上の奥の右の頂点`} items={[
        seg(at(0, 0, 0), at(0, 1, 0), { c: 'blue', dash: true, w: 1.4 }), seg(at(0, 1, 0), at(1, 1, 0), { c: 'blue', dash: true, w: 1.4 }), seg(at(0, 1, 0), at(0, 1, 1), { c: 'blue', dash: true, w: 1.4 }), seg(at(0, 0, 0), at(1, 1, 0), { c: 'soft', dash: true, w: 1.4 }),
        face([0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]), face([1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]), face([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]),
        seg(at(0, 0, 0), at(1, 1, 1), { c: 'red', w: 2.6 }), seg(at(0, 0, 0), at(1, 0, 0), { c: 'blue', name: `${a} cm` }), seg(at(1, 0, 0), at(1, 1, 0), { c: 'blue', name: `${b} cm`, gap: 16 }), seg(at(1, 1, 0), at(1, 1, 1), { c: 'blue', name: `${c} cm`, gap: 9 }),
        pt(at(0, 0, 0), 'P', { c: 'red', d: [-12, -4] }), pt(at(1, 1, 1), 'Q', { c: 'red', d: [10, 9] }),
      ]} />,
    });
  },
] satisfies Drill;
