import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { ang, Geo, grid, polar, poly, pt, seg } from '../lib/shapes';
import { range } from '../lib/svg';

/** 三角形になる 3 つの長さ。小さい順 */
const SIDES = [[4, 5, 6], [4, 6, 7], [5, 6, 8], [5, 7, 8], [4, 7, 8], [6, 7, 9], [5, 8, 9], [6, 8, 9], [7, 8, 10]];
const center = (ps: P2[]): P2 => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
/** 辺の長さを、図形の外側に書く */
const edge = (p: P2, q: P2, g: P2, name?: string) => seg(p, q, { c: 'blue', name, side: (q[0] - p[0]) * (g[1] - p[1]) - (q[1] - p[1]) * (g[0] - p[0]) > 0 ? 1 : -1 });
/** 頂点の名前を、図形の外側に書く */
const corner = (p: P2, g: P2, name: string) => { const d = Math.hypot(p[0] - g[0], p[1] - g[1]); return pt(p, name, { none: true, d: [((p[0] - g[0]) / d) * 13, ((p[1] - g[1]) / d) * 13] }); };
/** 図形を裏返して、いくつか回す。もとの大きさは変えない */
const flip = (ps: P2[], turn: number): P2[] => ps.map(([x, y]): P2 => [-x, y]).map((p) => polar([0, 0], Math.hypot(...p), (Math.atan2(p[1], p[0]) * 180) / Math.PI + turn));
/** 左下の角を [x, y] に合わせる */
const place = (ps: P2[], [x, y]: P2): P2[] => { const [a, b] = [Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1]))]; return ps.map(([u, v]) => [u - a + x, v - b + y]); };
const right = (ps: P2[]) => Math.max(...ps.map((p) => p[0]));
const top = (ps: P2[]) => Math.max(...ps.map((p) => p[1]));

/** 方眼の三角形。底辺 b、高さ h、頂点は左から t */
const onGrid = (b: number, h: number, t: number): P2[] => [[0, 0], [b, 0], [t, h]];
const lengths = (ps: P2[]) => ps.map((p, i) => { const q = ps[(i + 1) % 3]; return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; }).sort((a, b) => a - b).join();
const TURNS: ((p: P2) => P2)[] = [([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [-x, -y], ([x, y]) => [y, x], ([x, y]) => [-y, x], ([x, y]) => [y, -x]];
const tile = (ps: P2[], c: 'blue' | 'red' = 'blue') => {
  const at = place(ps, [0, 0]);
  const now = place(ps, [Math.floor((6 - right(at)) / 2), Math.floor((6 - top(at)) / 2)]);
  return <Geo w={200} max={200} box={[0, 0, 6, 6]} label={`方眼の上の三角形。頂点の位置は ${now.map(([x, y]) => `(横 ${x}, たて ${y})`).join('、')}`} items={[grid([0, 0, 6, 6]), poly(now, { c, fill: c })]} />;
};
/** 左下・右下・左上の角の大きさから、四角形を作る。底辺は 8 */
const quad = (a: number, b: number, d: number): P2[] => {
  const D = polar([0, 0], 5, a);
  const [p, q] = [polar([0, 0], 1, a + 180 + d), polar([0, 0], 1, 180 - b)];
  const t = (p[1] * (8 - D[0]) + p[0] * D[1]) / (p[0] * q[1] - p[1] * q[0]);
  return [[0, 0], [8, 0], [8 + q[0] * t, q[1] * t], D];
};
/** 4 つともちがう角の組 [左下, 右下, 左上]。細長い形は除く */
const ANGLES = range(60, 120, 5).flatMap((a) => range(60, 120, 5).flatMap((b) => range(60, 120, 5).map((d) => [a, b, d]))).filter(([a, b, d]) => {
  const c = 360 - a - b - d;
  if (c < 60 || c > 120 || new Set([a, b, c, d]).size < 4) return false;
  const [, B, C, D] = quad(a, b, d);
  return [[B, C], [C, D]].every(([p, q]) => { const far = Math.hypot(p[0] - q[0], p[1] - q[1]); return far > 4 && far < 8; });
});

export default [
  // 向きや裏表がちがっても、合同
  (r) => {
    const [b, h] = [r.int(3, 5), r.int(2, 5)];
    const t = r.pick(range(0, b).filter((v) => v * 2 !== b));
    const it = onGrid(b, h, t);
    const seen = new Set([lengths(it)]);
    const wrong = r.shuffle([[b, h, t + 1], [b, h, t - 1], [b + 1, h, t], [b - 1, h, t], [b, h + 1, t], [b, h - 1, t]])
      .filter(([x, y, z]) => x >= 2 && x <= 5 && y >= 2 && y <= 5 && z >= 0 && z <= x)
      .map(([x, y, z]) => onGrid(x, y, z))
      .filter((ps) => { const key = lengths(ps); return !seen.has(key) && seen.add(key); }).slice(0, 3);
    return look('赤い三角形と合同なのは、どれ？', [it, ...wrong].map((ps) => tile(ps.map(r.pick(TURNS)))), '回したり裏返したりして、ぴったり重なる形をさがします。底辺と高さのますの数と、頂点がどのますの上にあるかを比べます。', { fig: tile(it, 'red') });
  },
  // 対応する辺
  (r) => {
    const [p, q, c] = r.pick(SIDES);
    const [left, side] = r.shuffle([p, q]);
    const x = (left * left + c * c - side * side) / (2 * c);
    const one: P2[] = [[0, 0], [c, 0], [x, Math.sqrt(left * left - x * x)]];
    const two = place(flip(one, r.pick([0, 180])), [c + 6.5, 0]);
    const names = r.shuffle(['D', 'E', 'F']);
    const k = r.int(0, 2);
    const long = [c, side, left];
    const [g1, g2] = [center(one), center(two)];
    const pair = [names[k], names[(k + 1) % 3]].sort().join('');
    const same = ['BC', 'CA', 'AB'][k];
    return num(`2 つの三角形は合同です。辺 ${pair} の長さは何 cm？`, long[k], `重ねると、辺 ${pair} は辺 ${same} と重なります。対応する辺の長さは等しいので、${long[k]} cm です。`, {
      unit: 'cm',
      fig: <Geo box={[-0.8, -1, right(two) + 0.8, top(one) + 1]} max={230} label={`合同な三角形が 2 つ。三角形 ABC は、BC が ${c} cm、CA が ${side} cm、AB が ${left} cm。もう 1 つの三角形は、それを裏返した形で、B と ${names[0]}、C と ${names[1]}、A と ${names[2]} が対応する`} items={[
        poly(one, { c: 'blue', fill: 'blue' }), poly(two, { c: 'blue', fill: 'blue' }),
        ...range(0, 2).map((i) => edge(one[i], one[(i + 1) % 3], g1, `${long[i]} cm`)),
        edge(two[k], two[(k + 1) % 3], g2, '□ cm'),
        ...['B', 'C', 'A'].map((s, i) => corner(one[i], g1, s)), ...names.map((s, i) => corner(two[i], g2, s)),
      ]} />,
    });
  },
  // 対応する角
  (r) => {
    const [a, b, d] = r.pick(ANGLES);
    const c = 360 - a - b - d;
    const angles = [a, b, c, d];
    const one = place(quad(a, b, d), [0, 0]);
    const two = place(flip(one, r.pick([0, 180])), [right(one) + 4.5, 0]);
    const names = r.pick([['E', 'F', 'G', 'H'], ['F', 'G', 'H', 'E'], ['H', 'G', 'F', 'E'], ['G', 'F', 'E', 'H']]);
    const k = r.int(0, 3);
    const [g1, g2] = [center(one), center(two)];
    const mark = (ps: P2[], i: number, name: string) => ang(ps[(i + 3) % 4], ps[i], ps[(i + 1) % 4], { name, r: 14 });
    return num(`2 つの四角形は合同です。角 ${names[k]} の大きさは何度？`, angles[k], `重ねると、角 ${names[k]} は角 ${'ABCD'[k]} と重なります。対応する角の大きさは等しいので、${angles[k]} 度です。`, {
      unit: '度',
      fig: <Geo box={[-0.6, -1, right(two) + 0.6, Math.max(top(one), top(two)) + 1]} max={230} label={`合同な四角形が 2 つ。四角形 ABCD は、角 A が ${a} 度、角 B が ${b} 度、角 C が ${c} 度、角 D が ${d} 度。もう 1 つの四角形は、それを裏返した形で、A と ${names[0]}、B と ${names[1]}、C と ${names[2]}、D と ${names[3]} が対応する`} items={[
        poly(one, { c: 'blue', fill: 'blue' }), poly(two, { c: 'blue', fill: 'blue' }),
        ...angles.map((v, i) => mark(one, i, `${v}°`)), mark(two, k, '□'),
        ...['A', 'B', 'C', 'D'].map((s, i) => corner(one[i], g1, s)), ...names.map((s, i) => corner(two[i], g2, s)),
      ]} />,
    });
  },
  // 三角形が 1 通りに決まる条件
  (r) => {
    const [a, b, c] = r.pick(SIDES);
    const [p, q] = r.some(2, 4, 9);
    const [x, y] = r.pick([[40, 60], [50, 70], [40, 80], [30, 70], [50, 60]]);
    const [loose, why] = r.pick([
      [`3 つの角が ${x}°, ${y}°, ${180 - x - y}°`, '角の大きさが同じでも、大きさのちがう三角形がいくつもかけます。辺の長さが、1 つも決まっていないからです。'],
      [`2 つの辺が ${p} cm と ${q} cm`, '2 つの辺の間の角を変えると、形が変わります。間の角か、3 つ目の辺の長さも分かれば、1 通りに決まります。'],
      [`1 つの辺が ${p} cm で、その片方の端の角が ${x}°`, 'もう片方の端の角を変えると、形が変わります。両端の角が分かれば、1 通りに決まります。'],
    ]);
    return pick('三角形の形と大きさが、1 通りに決まらないのは、どれ？', [loose, `3 つの辺が ${a} cm, ${b} cm, ${c} cm`, `2 つの辺が ${p} cm と ${q} cm で、その間の角が ${r.int(3, 7) * 10}°`, `1 つの辺が ${p} cm で、その両端の角が ${x}° と ${y}°`], why);
  },
  // 短い 2 本を合わせても、長い 1 本に届かない
  (r) => {
    const [a, b] = r.some(2, 2, 6).sort((x, y) => x - y);
    const c = a + b + r.int(1, 2);
    const words = (v: number[]) => v.map((s) => `${s} cm`).join(', ');
    return pick('3 本の棒の端をつないで、三角形を作ります。三角形ができないのは、どの 3 本？', [words([a, b, c]), ...r.shuffle(SIDES).slice(0, 3).map(words)], `短い 2 本を合わせても $${a} + ${b} = ${a + b}$ cm で、${c} cm に届きません。だから、2 本の先が出会いません。`);
  },
] satisfies Drill;
