import type { P2 } from '../lib/charts';
import { num, type Drill, type Rand } from '../lib/drill';
import { ang, circ, Geo, polar, poly, pt, seg, type Item } from '../lib/shapes';

const rad = (deg: number) => (deg * Math.PI) / 180;
const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const far = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 角 B と角 C から三角形を作る。BC の長さは 1 */
const triangle = (B: number, C: number): [P2, P2, P2] => { const c = Math.sin(rad(C)) / Math.sin(rad(B + C)); return [[c * Math.cos(rad(B)), c * Math.sin(rad(B))], [0, 0], [1, 0]]; };
/** 点の名前。center から遠ざかる向きに置く */
const names = (center: P2, list: [P2, string][]): Item[] => list.map(([p, s]) => { const d = far(p, center) || 1; return pt(p, s, { none: true, d: [((p[0] - center[0]) / d) * 13, ((p[1] - center[1]) / d) * 13] }); });
/** 点を全部含む紙 */
const around = (pts: P2[]): [number, number, number, number] => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
const O: P2 = [0, 0];
const on = (deg: number): P2 => polar(O, 1, deg);

/** 重心 */
const centroid = (r: Rand) => {
  const [A, B, C]: P2[] = [[r.pick([2.5, 3.5, 5, 6]), 5], [0, 0], [8, 0]];
  const [M, N, G] = [mid(B, C), mid(A, C), [(A[0] + B[0] + C[0]) / 3, 5 / 3] as P2];
  const k = r.int(2, 9);
  const [have, len, want, ans, why] = r.pick([
    ['GM', k, 'AG', 2 * k, `$${k} × 2 = ${2 * k}$`],
    ['AG', 2 * k, 'GM', k, `$${2 * k} ÷ 2 = ${k}$`],
    ['AM', 3 * k, 'AG', 2 * k, `AM 全体は 3 つ分なので、$${3 * k} ÷ 3 × 2 = ${2 * k}$`],
    ['GM', k, 'AM', 3 * k, `AM 全体は 3 つ分なので、$${k} × 3 = ${3 * k}$`],
  ] as [string, number, string, number, string][]);
  return num(`図の点 G は、中線 AM と BN の交わる点です。$${have} = ${len}$ cm のとき、$${want}$ は何 cm？`, ans, `中線の交わる点は重心です。重心は中線を $AG : GM = 2 : 1$ に分けます。${why} cm です。`, {
    unit: 'cm',
    fig: <Geo box={[0, 0, 8, 5]} max={210} label="三角形 ABC。BC の真ん中 M と A、AC の真ん中 N と B を結ぶ 2 本の線が、点 G で交わる" items={[
      poly([A, B, C], { c: 'blue', fill: 'blue' }), seg(B, M, { ticks: 1 }), seg(M, C, { ticks: 1 }), seg(A, N, { ticks: 2 }), seg(N, C, { ticks: 2 }),
      seg(B, N, { c: 'soft' }), seg(A, M, { c: 'red', w: 3 }), pt(G, 'G', { d: [-10, 8] }),
      ...names(G, [[A, 'A'], [B, 'B'], [C, 'C'], [M, 'M'], [N, 'N']]),
    ]} />,
  });
};

/** 内心と外心の角 */
const center = (r: Rand) => {
  const inner = r.pick([true, false]);
  const turn = r.pick([true, false]);
  const [B, C] = r.pick(inner ? [[50, 70], [60, 40], [70, 60], [40, 80], [80, 50], [64, 56], [50, 46]] : [[50, 70], [60, 70], [70, 60], [65, 75], [70, 55], [80, 50], [55, 65]]);
  const A = 180 - B - C;
  const [PA, PB, PC] = triangle(B, C);
  const [a, b, c] = [1, far(PA, PC), far(PA, PB)];
  const point: P2 = inner ? [(a * PA[0] + b * PB[0] + c * PC[0]) / (a + b + c), (a * PA[1]) / (a + b + c)] : [0.5, 0.5 / Math.tan(rad(A))];
  const name = inner ? 'I' : 'O';
  const R = 0.5 / Math.sin(rad(A));
  const half = inner ? B / 2 : 90 - A;
  const items: (Item | false)[] = [
    !inner && circ(point, R, { c: 'soft', w: 1.5 }),
    inner && circ(point, point[1], { c: 'soft', w: 1.5 }),
    poly([PA, PB, PC], { c: 'blue', fill: 'blue' }), seg(PB, point), seg(PC, point),
    turn ? ang(PB, PA, PC, { name: '？' }) : ang(PB, PA, PC, { name: `${A}°` }),
    turn ? ang(PC, PB, point, { name: `${half}°`, r: 30 }) : ang(PB, point, PC, { name: '？', n: 2, r: 13 }),
    turn && inner && ang(PB, PC, point, { name: `${C / 2}°`, r: 30, n: 2 }),
    pt(point, name, { d: [0, 13] }), ...names(point, [[PA, 'A'], [PB, 'B'], [PC, 'C']]),
  ];
  const box = inner ? around([PA, PB, PC]) : around([[point[0] - R, point[1] - R], [point[0] + R, point[1] + R]]);
  const fig = <Geo box={box} max={230} label={`三角形 ABC と${inner ? '内心 I と内接円' : '外心 O と外接円。O は三角形の中にある'}。${turn ? `角 ${name}BC が ${half}°${inner ? `、角 ${name}CB が ${C / 2}°` : ''} で、求めるのは角 A` : `角 A が ${A}° で、求めるのは角 B${name}C`}`} items={items} />;
  if (inner) {
    return turn
      ? num('点 I は △ABC の内心です。角 A の大きさは？', A, `内心は、角の二等分線が交わる点です。$B = ${B / 2}° × 2 = ${B}°$, $C = ${C / 2}° × 2 = ${C}°$ なので、$180° − ${B}° − ${C}° = ${A}°$ です。`, { unit: '度', fig })
      : num('点 I は △ABC の内心です。∠BIC の大きさは？', 90 + A / 2, `$B$ と $C$ の和は $180° − ${A}° = ${180 - A}°$。内心は角を半分にするので、三角形 IBC の残りの角は $180° − ${(180 - A) / 2}° = ${90 + A / 2}°$ です。`, { unit: '度', fig });
  }
  return turn
    ? num('点 O は △ABC の外心です。角 A の大きさは？', A, `$OB = OC$ なので、$∠BOC = 180° − ${half}° × 2 = ${2 * A}°$。円周角は中心角の半分なので、$${2 * A}° ÷ 2 = ${A}°$ です。`, { unit: '度', fig })
    : num('点 O は △ABC の外心です。∠BOC の大きさは？', 2 * A, `外心は、3 つの頂点を通る円の中心です。中心角は円周角の 2 倍なので、$${A}° × 2 = ${2 * A}°$ です。`, { unit: '度', fig });
};

/** 円に内接する四角形と、接線と弦の角 */
const inscribed = (r: Rand) => {
  if (r.pick([true, false])) {
    // 弧 AB、BC、CD、DA。角 A は、弧 BCD の半分
    const [p, q, s] = r.pick([[80, 70, 90], [100, 60, 70], [70, 90, 100], [90, 100, 60], [110, 80, 70], [60, 80, 110], [100, 90, 80], [80, 100, 110]]);
    const [A, B, C, D] = [on(120), on(120 + p), on(120 + p + q), on(120 + p + q + s)];
    const a = (q + s) / 2;
    const outer = r.pick([true, false]);
    const E: P2 = [C[0] + (C[0] - D[0]) * 0.55, C[1] + (C[1] - D[1]) * 0.55];
    const fig = <Geo box={around([[-1, -1], [1, 1], ...(outer ? [E] : [])])} max={230} label={`円に内接する四角形 ABCD。角 A は ${a}°。${outer ? 'DC を C の先へ延ばした点が E。求めるのは角 BCE' : '求めるのは角 C'}`} items={[
      circ(O, 1, { c: 'soft', w: 1.5 }), poly([A, B, C, D], { c: 'blue', fill: 'blue' }), outer && seg(C, E, { dash: true }),
      ang(B, A, D, { name: `${a}°` }), outer ? ang(B, C, E, { name: '？', n: 2, r: 16 }) : ang(B, C, D, { name: '？', n: 2 }),
      ...names(O, [[A, 'A'], [B, 'B'], [D, 'D'], ...(outer ? [[E, 'E'] as [P2, string]] : [[C, 'C'] as [P2, string]])]), outer && pt(C, 'C', { none: true, d: [12, -10] }),
    ]} />;
    return outer
      ? num('四角形 ABCD は円に内接しています。∠BCE の大きさは？', a, `向かい合う角の和は $180°$ なので、∠BCD は $180° − ${a}° = ${180 - a}°$。∠BCE は、$180° − ${180 - a}° = ${a}°$ で、向かいの角 A と同じです。`, { unit: '度', fig })
      : num('四角形 ABCD は円に内接しています。角 C の大きさは？', 180 - a, `向かい合う 2 つの角は、中心角を合わせると 1 周になります。だから和は $180°$ で、$180° − ${a}° = ${180 - a}°$ です。`, { unit: '度', fig });
  }
  // A で接線を引く。∠BAT = t、∠ABC = b
  const [t, b] = r.pick([[50, 70], [60, 50], [70, 65], [55, 75], [65, 60], [75, 45], [40, 80], [62, 70]]);
  const [A, B] = [on(-90), on(-90 + 2 * t)];
  const C = on(-90 + 2 * t + 2 * (180 - t - b));
  const T: P2 = [1.15, -1];
  return num('直線 AT は、点 A で円に接しています。∠BAC の大きさは？', 180 - t - b, `接線と弦の角は、その角の中にある弧の円周角と同じなので、$∠ACB = ${t}°$。三角形の角の和から、$180° − ${b}° − ${t}° = ${180 - t - b}°$ です。`, {
    unit: '度',
    fig: <Geo box={[-1.15, -1.05, 1.2, 1]} max={230} label={`円に内接する三角形 ABC と、A での接線 AT。T と C は、直線 AB をはさんで反対側にある。角 BAT は ${t}°、角 ABC は ${b}°。求めるのは角 BAC`} items={[
      circ(O, 1, { c: 'soft', w: 1.5 }), poly([A, B, C], { c: 'blue', fill: 'blue' }), seg([-1.15, -1], T, { c: 'red' }),
      ang(T, A, B, { name: `${t}°` }), ang(A, B, C, { name: `${b}°`, n: 2 }), ang(B, A, C, { name: '？', r: 34 }),
      pt(A, 'A', { d: [0, -13] }), pt(T, 'T', { none: true, d: [0, -13] }), ...names(O, [[B, 'B'], [C, 'C']]),
    ]} />,
  });
};

/** 方べきの定理。P を原点、1 本目を横向きに置いて、長さのとおりにかく */
const power = (r: Rand) => {
  const kind = r.pick(['in', 'out', 'touch']);
  const line = (deg: number, d: number): P2 => polar(O, d, deg);
  if (kind === 'in') {
    const [pa, pb, pc, pd] = r.pick([[4, 6, 3, 8], [3, 8, 4, 6], [3, 6, 2, 9], [5, 6, 3, 10], [4, 5, 2, 10], [6, 6, 4, 9], [3, 12, 4, 9], [4, 10, 5, 8]]);
    const t = 65;
    const m = (pb - pa) / 2;
    const k = ((pd - pc) / 2 - m * Math.cos(rad(t))) / Math.sin(rad(t));
    const R = Math.hypot((pa + pb) / 2, k);
    const [A, B, C, D]: P2[] = [[-pa, 0], [pb, 0], line(t, -pc), line(t, pd)];
    return num('2 本の弦 AB と CD が、点 P で交わっています。PD の長さは？', pd, `方べきの定理 (△PAC と △PDB が相似) から、$PA × PB = PC × PD$ です。$${pa} × ${pb} = ${pa * pb}$ なので、$PD = ${pa * pb} ÷ ${pc} = ${pd}$ です。`, {
      fig: <Geo box={[m - R, k - R, m + R, k + R]} max={230} label={`円の 2 本の弦が点 P で交わる図。PA は ${pa}、PB は ${pb}、PC は ${pc}。求めるのは PD`} items={[
        circ([m, k], R, { c: 'soft', w: 1.5 }), seg(A, O, { c: 'blue', name: String(pa) }), seg(O, B, { c: 'blue', name: String(pb) }), seg(C, O, { c: 'blue', name: String(pc) }), seg(O, D, { c: 'red', w: 3, name: '？', side: -1 }),
        pt(O, 'P', { d: [-9, 12] }), ...names([m, k], [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']]),
      ]} />,
    });
  }
  const t = 32;
  if (kind === 'touch') {
    const [pa, pb, pt0] = r.pick([[4, 9, 6], [2, 8, 4], [3, 12, 6], [4, 16, 8], [5, 20, 10], [8, 18, 12], [9, 16, 12], [6, 24, 12]]);
    const m = (pa + pb) / 2;
    const k = (pt0 - m * Math.cos(rad(t))) / Math.sin(rad(t));
    const R = Math.hypot((pb - pa) / 2, k);
    const [A, B, T]: P2[] = [[pa, 0], [pb, 0], line(t, pt0)];
    return num(`直線 PT は、点 T で円に接しています。$PA = ${pa}$, $PB = ${pb}$ のとき、PT の長さは？`, pt0, `方べきの定理 (△PTA と △PBT が相似) から、$PT^2 = PA × PB$ です。$PT^2 = ${pa} × ${pb} = ${pa * pb}$ なので、$PT = ${pt0}$ です。`, {
      fig: <Geo box={[0, Math.min(k - R, -pb * 0.1), m + R, Math.max(k + R, T[1])]} max={230} label={`円の外の点 P から、円と A、B で交わる直線と、T で接する直線を引いた図。PA は ${pa}、PB は ${pb}。求めるのは PT`} items={[
        circ([m, k], R, { c: 'soft', w: 1.5 }), seg(O, B, { c: 'blue' }), seg(O, T, { c: 'red', w: 3, name: '？', side: -1 }),
        pt(O, 'P', { d: [0, -13] }), pt(A, 'A', { d: [-7, -13] }), pt(B, 'B', { d: [11, -11] }), pt(T, 'T', { d: [0, 13] }),
      ]} />,
    });
  }
  const [pa, pb, pc, pd] = r.pick([[3, 8, 4, 6], [2, 12, 3, 8], [4, 9, 3, 12], [4, 10, 5, 8], [3, 12, 4, 9], [5, 12, 6, 10], [2, 9, 3, 6], [4, 15, 5, 12]]);
  const m = (pa + pb) / 2;
  const k = ((pc + pd) / 2 - m * Math.cos(rad(t))) / Math.sin(rad(t));
  const R = Math.hypot((pb - pa) / 2, k);
  const [A, B, C, D]: P2[] = [[pa, 0], [pb, 0], line(t, pc), line(t, pd)];
  return num(`点 P から、円と交わる 2 本の直線を引きました。$PA = ${pa}$, $PB = ${pb}$, $PC = ${pc}$ のとき、CD の長さは？`, pd - pc, `方べきの定理 (△PAC と △PDB が相似) から、$PA × PB = PC × PD$ です。$${pa} × ${pb} = ${pa * pb}$ なので $PD = ${pa * pb} ÷ ${pc} = ${pd}$。CD は $${pd} − ${pc} = ${pd - pc}$ です。`, {
    fig: <Geo box={[0, Math.min(k - R, -pb * 0.08), m + R, Math.max(k + R, D[1])]} max={230} label="円の外の点 P から引いた 2 本の直線。1 本は A、B、もう 1 本は C、D で円と交わる。求めるのは CD" items={[
      circ([m, k], R, { c: 'soft', w: 1.5 }), seg(O, B, { c: 'blue' }), seg(O, C, { c: 'blue' }), seg(C, D, { c: 'red', w: 3 }),
      pt(O, 'P', { d: [0, -13] }), pt(A, 'A', { d: [-7, -13] }), pt(B, 'B', { d: [11, -11] }), pt(C, 'C', { d: [-8, 11] }), pt(D, 'D', { d: [0, 13] }),
    ]} />,
  });
};

/** 空間の点の位置を、3 つの数で表す */
const spot = (r: Rand) => {
  const a = r.int(2, 5);
  // 奥行きが長くて低い箱は、手前の上の辺が y 軸に重なり、P が y 軸の上の点に見えるので使わない
  const [b, c] = [r.int(3, 6), r.int(a > 3 ? 3 : 2, 4)];
  // x 軸は手前へ、y 軸は右へ、z 軸は上へ
  const at = ([x, y, z]: number[]): P2 => [y - x * 0.5, z - x * 0.42];
  const box = [[[a, 0, 0], [a, b, 0]], [[a, b, 0], [0, b, 0]], [[a, 0, 0], [a, 0, c]], [[0, b, 0], [0, b, c]], [[a, b, 0], [a, b, c]], [[0, 0, c], [a, 0, c]], [[0, 0, c], [0, b, c]], [[a, 0, c], [a, b, c]], [[0, b, c], [a, b, c]]];
  const mirror = r.pick([true, false]);
  const use = mirror ? [1, 1, 1] : r.pick([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]);
  const P = [a * use[0], b * use[1], c * use[2]];
  const axes: [number[], string, P2][] = [[[a + 1.7, 0, 0], '$x$', [-10, -4]], [[0, b + 1.5, 0], '$y$', [10, 0]], [[0, 0, c + 1], '$z$', [0, 12]]];
  const corners: [number[], string, P2][] = [[[0, 0, 0], 'O', [-10, 6]], [[a, 0, 0], 'A', [-12, 2]], [[0, b, 0], 'B', [12, 11]], [[0, 0, c], 'C', [-11, 4]]];
  const near = ['A', 'B', 'C'].filter((_, i) => use[i]);
  const where = near.length === 3 ? '直方体の中で、O と向かい合う頂点' : `O、${near.join('、')} を含む面の中で、O と向かい合う頂点`;
  const fig = <Geo box={around([...axes.map(([p]) => at(p)), at([a, b, 0]), at([0, b, c])])} max={225} label={`O を頂点とする直方体。A は x 軸、B は y 軸、C は z 軸の上の頂点。P は、${where}`} items={[
    ...axes.map(([p]) => seg(O, at(p), { w: 1.4, arrow: true })),
    ...box.map(([p, q]) => seg(at(p), at(q), { c: 'blue', w: 1.8 })),
    ...[...axes, ...corners].map(([p, name, d]) => pt(at(p), name, { none: true, d })),
    pt(at(P), 'P', { c: 'red', d: use[1] ? [11, use[0] ? -9 : 9] : [-11, 9] }),
  ]} />;
  const parts: [string][] = [['$x$ 座標'], ['$y$ 座標'], ['$z$ 座標']];
  const say = (v: number[]) => `(${v.join(', ').replace('-', '−')})`;
  if (mirror) return num(`図の点 P の座標は $${say(P)}$ です。$xy$ 平面について、P と対称な点の座標は？`, [a, b, -c], `$xy$ 平面を鏡と見ると、$z$ 軸の向きだけが逆になります。$x$ 座標と $y$ 座標は変わらないので、$${say([a, b, -c])}$ です。`, { neg: true, parts, fig });
  const go = ['x', 'y', 'z'].flatMap((axis, i) => (use[i] ? [`$${axis}$ 軸の向きに ${P[i]}`] : [])).join('、');
  return num(`図の直方体で、O は原点です。$OA = ${a}$, $OB = ${b}$, $OC = ${c}$ のとき、頂点 P の座標は？`, P, `O から P までは、${go} 進みます。${use.includes(0) ? '進まない向きは 0 なので' : 'だから'}、$${say(P)}$ です。`, { neg: true, parts, fig });
};

/** 多面体の辺と頂点を、面から数える */
const solid = (r: Rand) => {
  if (r.int(1, 4) === 1) return spot(r);
  if (r.int(1, 3) === 1) {
    const [v, f, name] = r.pick([[8, 6, '四角柱'], [10, 7, '五角柱'], [12, 8, '六角柱'], [6, 6, '五角錐'], [7, 7, '六角錐'], [9, 9, '八角錐'], [12, 14, 'へこみの無い多面体'], [24, 14, 'へこみの無い多面体']] as [number, number, string][]);
    return num(`頂点が ${v} 個、面が ${f} 枚の${name}があります。辺は何本？`, v + f - 2, `へこみの無い多面体では、いつも 頂点 − 辺 + 面 = 2 です。$${v} + ${f} − 2 = ${v + f - 2}$ 本です。`, { unit: '本' });
  }
  const [name, shape, n, faces, meet] = r.pick([['正四面体', '正三角形', 3, 4, 3], ['正六面体', '正方形', 4, 6, 3], ['正八面体', '正三角形', 3, 8, 4], ['正十二面体', '正五角形', 5, 12, 3], ['正二十面体', '正三角形', 3, 20, 5]] as [string, string, number, number, number][]);
  const all = n * faces;
  return r.pick([true, false])
    ? num(`${name}は、${shape} ${faces} 枚で囲まれた立体です。辺は何本？`, all / 2, `面の辺を全部数えると、$${n} × ${faces} = ${all}$ 本。どの辺も 2 枚の面が分け合うので、$${all} ÷ 2 = ${all / 2}$ 本です。`, { unit: '本' })
    : num(`${name}は、${shape} ${faces} 枚の立体で、1 つの頂点に ${meet} 枚が集まります。頂点は何個？`, all / meet, `面の角を全部数えると、$${n} × ${faces} = ${all}$ 個。1 つの頂点に ${meet} 枚ずつ集まるので、$${all} ÷ ${meet} = ${all / meet}$ 個です。`, { unit: '個' });
};

export default [centroid, center, inscribed, power, solid] satisfies Drill;
