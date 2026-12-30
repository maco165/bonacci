import type { P2 } from '../lib/charts';
import { num, pick, rat, type Drill, type Rand } from '../lib/drill';
import { ang, Geo, poly, polar, pt, seg, type Item } from '../lib/shapes';

const O: P2 = [0, 0];
const rad = (deg: number) => (deg * Math.PI) / 180;
type Tri = [P2, P2, P2];
/** 辺 pq の長さを、三角形の外側に書く。o は、残りの頂点 */
const side = (p: P2, q: P2, o: P2, name: string): Item => seg(p, q, { c: 'blue', name, side: (q[0] - p[0]) * (o[1] - p[1]) > (q[1] - p[1]) * (o[0] - p[0]) ? 1 : -1 });
/** 三角形と、頂点の名前。先頭が上の頂点 */
const tri = (p: Tri, names: string): Item[] => [
  poly(p, { c: 'blue', fill: 'blue' }),
  ...p.map((v, i) => pt(v, names[i], { none: true, d: i ? [v[0] < p[3 - i][0] ? -11 : 11, -5] : [0, 12] })),
];

const [SSS, SAS, AA, NONE] = ['3 組の辺の比がすべて等しい', '2 組の辺の比とその間の角がそれぞれ等しい', '2 組の角がそれぞれ等しい', 'どれも使えない'];
/** 2 つの三角形の形と、分かっている長さ・角。B を原点、C を右に置く。lens は [AB, BC, CA]、degs は [A, B, C] で、0 は書かない */
type Case = { a: number; A: P2; lens: number[]; degs: number[]; A2?: P2; degs2?: number[] };
const CASES: Record<string, (r: Rand) => Case> = {
  [SSS]: (r) => {
    const [c, a, b] = r.pick([[4, 5, 3], [4, 5, 6], [5, 6, 4], [4, 6, 5], [6, 5, 4]]);
    const x = (c * c + a * a - b * b) / (2 * a);
    return { a, A: [x, Math.sqrt(c * c - x * x)], lens: [c, a, b], degs: [0, 0, 0] };
  },
  [SAS]: (r) => {
    const [c, a, deg] = [r.int(3, 5), r.int(4, 6), r.pick([50, 60, 70])];
    return { a, A: polar(O, c, deg), lens: [c, a, 0], degs: [0, deg, 0] };
  },
  [AA]: (r) => {
    const [b, c] = r.pick([[50, 60], [70, 50], [60, 55], [55, 65], [45, 70], [65, 50]]);
    return { a: 4, A: polar(O, (4 * Math.sin(rad(c))) / Math.sin(rad(b + c)), b), lens: [0, 0, 0], degs: [0, b, c], degs2: r.pick([[0, b, c], [180 - b - c, b, 0]]) };
  },
  // 等しい角が 2 辺の間に無く、同じ長さと角で、形のちがう三角形が 2 つできる組
  [NONE]: (r) => {
    const [c, a, deg] = r.pick([[4, 5, 40], [3, 4, 40], [3, 5, 30], [4, 6, 35]]);
    const top = (sign: number): P2 => {
      const b = a * Math.cos(rad(deg)) + sign * Math.sqrt(c * c - (a * Math.sin(rad(deg))) ** 2); // CA の長さ
      return [a - b * Math.cos(rad(deg)), b * Math.sin(rad(deg))];
    };
    return { a, A: top(1), A2: top(-1), lens: [c, a, 0], degs: [0, 0, deg] };
  },
};

export default [
  // 相似比から、対応する辺の長さを求める
  (r) => {
    const [p, q] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [1, 2], [3, 2], [4, 3], [2, 1], [5, 4], [5, 3]]);
    const [s, t] = r.some(2, 2, 5);
    const at = (k: number, left: number): Tri => { const [x, y] = polar(O, k * s, 65); return [[left + x, y], [left, 0], [left + k * t, 0]]; };
    // 2 つの間は、C と E の字が並んで入る幅をあける。たてに長い三角形ほど、図の全体が縮むので、高さからも決める
    const [one, two] = [at(p, 0), at(q, p * t + Math.max((p + q) * t * 0.28, Math.max(p, q) * s * 0.31))];
    return num('△ABC と △DEF は相似です。辺 EF の長さは何 cm？', q * t, `相似であることを、記号 ∽ を使って $△ABC ∽ △DEF$ と書きます。対応する辺の比 (相似比) は $AB : DE = ${p * s} : ${q * s} = ${p} : ${q}$ です。EF は BC の $${rat(q, p)}$ 倍なので、$${p * t} × ${rat(q, p)} = ${q * t}$`, {
      unit: 'cm',
      fig: <Geo box={[-two[2][0] * 0.1, 0, two[2][0], Math.max(one[0][1], two[0][1])]} max={190} label={`相似な三角形 ABC と DEF。AB は ${p * s} cm、BC は ${p * t} cm、DE は ${q * s} cm`} items={[...tri(one, 'ABC'), ...tri(two, 'DEF'), side(one[0], one[1], one[2], `${p * s} cm`), side(one[1], one[2], one[0], `${p * t} cm`), side(two[0], two[1], two[2], `${q * s} cm`), side(two[1], two[2], two[0], '？')]} />,
    });
  },
  // 三角形の相似条件
  (r) => {
    const kind = r.pick([SSS, SSS, SAS, SAS, AA, AA, NONE]);
    // 図が小さすぎると、角の字が重なる。そうならない比だけを使う
    const [p, q] = r.pick([[2, 3], [3, 4], ...(kind === NONE ? [] : [[3, 2], [4, 3]]), ...(kind === AA ? [] : [[1, 2]])]);
    const { a, A, lens, degs, A2 = A, degs2 = degs } = CASES[kind](r);
    const one: Tri = [[A[0] * p, A[1] * p], O, [a * p, 0]];
    // 右の三角形は、左右を返して置く
    const left = Math.max(a, A[0]) * p + a * (p + q) * 0.24;
    const two: Tri = [[left + (a - A2[0]) * q, A2[1] * q], [left + a * q, 0], [left, 0]];
    const marks = (t: Tri, k: number, turns: number[]): Item[] => [...lens.flatMap((v, i) => (v ? [side(t[i], t[(i + 1) % 3], t[(i + 2) % 3], `${v * k}`)] : [])), ...turns.flatMap((v, i) => (v ? [ang(t[(i + 1) % 3], t[i], t[(i + 2) % 3], { name: `${v}°` })] : []))];
    const tell = (names: string, k: number, turns: number[]) => [...lens.flatMap((v, i) => (v ? [`${names[i]}${names[(i + 1) % 3]} は ${v * k} cm`] : [])), ...turns.flatMap((v, i) => (v ? [`角 ${names[i]} は ${v}°`] : []))].join('、');
    const why = {
      [SSS]: `3 組の辺の比が、どれも $${p} : ${q}$ です。だから、3 組の辺の比の条件が使えます。`,
      [SAS]: `2 組の辺の比が、どちらも $${p} : ${q}$ です。その間の角も等しいので、2 組の辺の比と間の角の条件が使えます。`,
      [AA]: `${degs === degs2 ? '' : '内角の和は 180° なので、残りの角も分かります。'}2 組の角が、それぞれ等しくなっています。長さが分からなくても、相似だといえます。`,
      [NONE]: '等しい角が、2 組の辺の間にありません。図のように形のちがう三角形もできるので、相似とはいえません。',
    }[kind];
    return pick('△ABC と △DEF が相似だといえる条件は？ 長さの単位は cm です。', [kind, ...[SSS, SAS, AA, NONE].filter((v) => v !== kind)], why, {
      fig: <Geo box={[Math.min(0, one[0][0]), 0, two[1][0], Math.max(one[0][1], two[0][1])]} max={180} label={`三角形 ABC の ${tell('ABC', p, degs)}。三角形 DEF の ${tell('DEF', q, degs2)}`} items={[...tri(one, 'ABC'), ...tri(two, 'DEF'), ...marks(one, p, degs), ...marks(two, q, degs2)]} />,
    });
  },
  // 平行線と線分の比
  (r) => {
    const [m, k] = r.pick([[1, 1], [2, 1], [3, 2], [2, 3], [1, 2], [3, 1], [4, 3], [3, 4]]); // AD : DB
    const [s, t] = r.some(2, 2, 4);
    const whole = r.pick([true, false]); // BC を求めるか、EC を求めるか
    const [A, B, C]: P2[] = [[2.4, 4], O, [6, 0]];
    const on = (P: P2): P2 => [A[0] + ((P[0] - A[0]) * m) / (m + k), A[1] + ((P[1] - A[1]) * m) / (m + k)];
    const [D, E] = [on(B), on(C)];
    const [ad, db, ab, top] = [m * s, k * s, (m + k) * s, m * t]; // top は DE か AE
    const goal = whole ? 'BC' : 'EC';
    const ans = whole ? (m + k) * t : k * t;
    return num(`DE と BC は平行です。${goal} の長さは何 cm？`, ans, whole ? `△ADE と △ABC は相似なので、$DE : BC = AD : AB$ です。$AB = ${ad} + ${db} = ${ab}$ なので、$${top} : BC = ${ad} : ${ab}$ で、$BC = ${ans}$` : `DE と BC が平行なら、$AD : DB = AE : EC$ です。$${ad} : ${db} = ${top} : EC$ から、$EC = ${ans}$`, {
      unit: 'cm',
      fig: <Geo box={[-0.4, 0, 6.4, 4]} max={220} label={`三角形 ABC の辺 AB の上に点 D、辺 AC の上に点 E がある。DE と BC は平行。AD は ${ad} cm、DB は ${db} cm、${whole ? 'DE' : 'AE'} は ${top} cm`} items={[
        poly([A, B, C], { c: 'blue', fill: 'blue' }), seg(D, E, { c: 'red', name: whole ? `${top} cm` : undefined }), seg(A, D, { c: 'blue', name: `${ad} cm` }), seg(D, B, { c: 'blue', name: `${db} cm` }),
        ...(whole ? [seg(B, C, { c: 'blue', name: '？' })] : [seg(E, A, { c: 'blue', name: `${top} cm` }), seg(C, E, { c: 'blue', name: '？' })]),
        pt(A, 'A', { none: true, d: [0, 12] }), pt(B, 'B', { none: true, d: [-11, -4] }), pt(C, 'C', { none: true, d: [11, -4] }), pt(D, 'D', { d: [-12, 6] }), pt(E, 'E', { d: [12, 6] }),
      ]} />,
    });
  },
  // 相似比と、面積の比・体積の比
  (r) => {
    const solid = r.pick([true, false]);
    const [p, q] = r.pick(solid ? [[1, 2], [1, 3], [2, 3]] : [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5]]);
    const [m, d] = [r.int(2, 5), solid ? 3 : 2];
    const [name, size, unit] = solid ? [r.pick(['円すい', '円柱', '四角すい']), '体積', 'cm³'] : [r.pick(['三角形', '五角形', '台形']), '面積', 'cm²'];
    return num(`相似な 2 つの${name}があり、相似比は $${p} : ${q}$ です。小さいほうの${size}が ${m * p ** d} ${unit} のとき、大きいほうの${size}は？`, m * q ** d, `${size}の比は、相似比の ${d} 乗で $${p}^${d} : ${q}^${d} = ${p ** d} : ${q ** d}$ です。$${m * p ** d} × ${rat(q ** d, p ** d)} = ${m * q ** d}$`, { unit });
  },
  // 影の長さから、木の高さを求める
  (r) => {
    // 棒の高さ、棒の影の長さ、木は棒の何倍か
    const [h, s, k] = r.pick([[1.5, 2, 4], [1.8, 1, 5], [1.6, 2, 5], [1.4, 1, 5], [1.2, 2, 5], [1, 2, 3], [1, 2, 4], [1, 2, 5], [2, 3, 3], [2, 3, 4], [2, 3, 5], [2, 1, 4], [2, 1, 5], [3, 2, 3], [3, 2, 4], [3, 4, 3], [3, 4, 4]]);
    const [H, S] = [Math.round(h * k), s * k];
    const [w, x] = [H * 0.16, S + Math.max(H, S) * 0.3]; // 木の幅の半分と、棒を立てる所
    return num(`同じ時刻に、高さ ${h} m の棒の影は ${s} m、木の影は ${S} m でした。木の高さは何 m？`, H, `太陽の光は平行なので、棒と木が影と作る直角三角形は相似です。影が $${S} ÷ ${s} = ${k}$ 倍なので、高さも ${k} 倍で、$${h} × ${k} = ${H}$`, {
      unit: 'm',
      fig: <Geo box={[-w * 2, 0, x + s, H]} max={210} label={`木と、その影 ${S} m。となりに、高さ ${h} m の棒と、その影 ${s} m。光の向きは同じ`} items={[
        seg([-w * 2, 0], [x + s, 0], { c: 'line' }), seg([0, 0], [0, H * 0.4], { c: 'gold', w: 5 }), poly([[-w, H * 0.25], [w, H * 0.25], [0, H]], { c: 'green', fill: 'green' }), seg([-w * 1.4, H], [-w * 1.4, 0], { c: 'red', name: '？', gap: 9 }),
        seg([0, H], [S, 0], { c: 'soft', dash: true, w: 1.5 }), seg([x, h], [x + s, 0], { c: 'soft', dash: true, w: 1.5 }), seg([x, 0], [x, h], { c: 'blue', w: 4, name: `${h} m`, side: -1, gap: 9 }),
        seg([0, 0], [S, 0], { c: 'ink', w: 4, name: `${S} m` }), seg([x, 0], [x + s, 0], { c: 'ink', w: 4, name: `${s} m` }),
      ]} />,
    });
  },
] satisfies Drill;
