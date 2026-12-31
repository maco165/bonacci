import type { P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { polar } from '../lib/shapes';
import { C, r1, range, Svg } from '../lib/svg';
import { Web } from '../lib/web';

type P3 = [number, number, number];
/** へこみの無い立体。points は頂点、normals は面の外向きの向き、view は見る向き (左右と上下の度。線が重なって見えない向きを選んだ) */
type Body = { points: P3[]; normals: P3[]; view: P2 };
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a: P3, b: P3) => a.map((v, i) => v - b[i]) as P3;
const size = (a: P3) => Math.hypot(...a);
const once = (list: P3[]) => list.filter((p, i) => list.findIndex((q) => size(less(p, q)) < 1e-6) === i);

/** 面ごとの頂点の番号。面の向きにいちばん遠い頂点を集めて、まわりの順に並べる */
const facesOf = ({ points, normals }: Body) => normals.map((to) => {
  const far = Math.max(...points.map((p) => dot(p, to)));
  const ids = points.flatMap((p, i) => (dot(p, to) > far - 1e-6 ? [i] : []));
  const heart = [0, 1, 2].map((k) => ids.reduce((sum, i) => sum + points[i][k], 0) / ids.length) as P3;
  const right = less(points[ids[0]], heart);
  const up = cross(to, right);
  const turn = (i: number) => Math.atan2(dot(less(points[i], heart), up) / size(up), dot(less(points[i], heart), right) / size(right));
  return ids.sort((i, j) => turn(i) - turn(j));
});
/** 辺の両はしの頂点と、両側の面の番号 */
const edgesOf = (faces: number[][]) => {
  const sides = new Map<string, number[]>();
  faces.forEach((ids, f) => ids.forEach((a, i) => { const key = [a, ids[(i + 1) % ids.length]].sort((p, q) => p - q).join(); sides.set(key, [...(sides.get(key) ?? []), f]); }));
  return [...sides].map(([key, on]) => ({ ends: key.split(',').map(Number), on }));
};
/** 頂点・辺・面の数。図の座標から数える */
const counts = (body: Body) => { const faces = facesOf(body); return { v: body.points.length, e: edgesOf(faces).length, f: faces.length, faces }; };

const signs = (p: P3) => once(range(0, 7).map((m) => p.map((v, i) => ((m >> i) & 1 ? -v : v)) as P3));
/** 3 つの数を順にずらし、符号も変えた点の全部 */
const cycle = ([a, b, c]: P3) => once(([[a, b, c], [b, c, a], [c, a, b]] as P3[]).flatMap(signs));
/** 辺の端から、長さの t 倍の所の点。いちばん近い頂点どうしが辺になる立体で使う */
const cut = (points: P3[], t: number) => {
  const side = Math.min(...points.slice(1).map((p) => size(less(p, points[0]))));
  return once(points.flatMap((a) => points.filter((b) => Math.abs(size(less(a, b)) - side) < 1e-6).map((b) => a.map((v, i) => v + (b[i] - v) * t) as P3)));
};
const ring = (corners: number, z: number, start = 0) => range(0, corners - 1).map((i): P3 => { const [x, y] = polar([0, 0], 1, start + (i * 360) / corners); return [x, y, z]; });
const prism = (corners: number, tall: number, view: P2): Body => ({ points: [...ring(corners, tall), ...ring(corners, -tall)], normals: [[0, 0, 1], [0, 0, -1], ...ring(corners, 0, 180 / corners)], view });
const pyramid = (corners: number, tall: number, view: P2): Body => ({ points: [...ring(corners, -0.6), [0, 0, tall - 0.6]], normals: [[0, 0, -1], ...ring(corners, Math.cos(Math.PI / corners) / tall, 180 / corners)], view });

const GOLD = (1 + Math.sqrt(5)) / 2;
const [AXES, CORNERS, MIDS] = [cycle([1, 0, 0]), signs([1, 1, 1]), cycle([1, 1, 0])];
const [ICO, DODE] = [cycle([0, 1, GOLD]), [...cycle([0, GOLD, 1 / GOLD]), ...CORNERS]];
const BODIES: Record<string, Body> = {
  三角柱: prism(3, 0.8, [76, 24]), 五角柱: prism(5, 0.7, [54, 26]), 六角柱: prism(6, 0.7, [68, 24]), 八角柱: prism(8, 0.6, [84, 24]),
  直方体: { points: CORNERS.map(([a, b, c]): P3 => [a, b * 0.7, c * 0.6]), normals: AXES, view: [65, 18] },
  三角すい: pyramid(3, 1.5, [30, 24]), 四角すい: pyramid(4, 1.5, [15, 18]), 五角すい: pyramid(5, 1.4, [18, 22]), 六角すい: pyramid(6, 1.4, [0, 22]),
  正八面体: { points: AXES, normals: CORNERS, view: [10, 10] }, 正十二面体: { points: DODE, normals: ICO, view: [77, 28] }, 正二十面体: { points: ICO, normals: DODE, view: [0, 20] },
};
/** 2 種類の面で出来た立体 */
const MIXED: Record<string, Body> = {
  サッカーボールの形: { points: cut(ICO, 1 / 3), normals: [...ICO, ...DODE], view: [89, 30] },
  三角形と五角形の立体: { points: cut(ICO, 0.5), normals: [...ICO, ...DODE], view: [0, 20] },
  三角形と十角形の立体: { points: cut(DODE, 1 / (2 + GOLD)), normals: [...ICO, ...DODE], view: [0, 20] },
  三角形と四角形の立体: { points: MIDS, normals: [...AXES, ...CORNERS], view: [18, 16] },
  三角形と八角形の立体: { points: cycle([Math.SQRT2 - 1, 1, 1]), normals: [...AXES, ...CORNERS], view: [18, 16] },
  四角形と六角形の立体: { points: once([...cycle([0, 1, 2]), ...cycle([1, 0, 2])]), normals: [...AXES, ...CORNERS], view: [17, 16] },
  三角形と六角形の立体: { points: cycle([1, 1, 3]).filter(([a, b, c]) => a * b * c > 0), normals: CORNERS, view: [39, 28] },
  四角形の多い立体: { points: cycle([1, 1, 1 + Math.SQRT2]), normals: [...AXES, ...CORNERS, ...MIDS], view: [38, 24] },
};
const FACE: Record<number, string> = { 3: '三角形', 4: '四角形', 5: '五角形', 6: '六角形', 8: '八角形', 10: '十角形' };

/** 立体の見取り図。back なら、見えない辺も点線でかく */
function Shape({ name, back, label }: { name: string; back?: boolean; label: string }) {
  const body = BODIES[name] ?? MIXED[name];
  const [yaw, pitch] = body.view.map((deg) => (deg * Math.PI) / 180);
  const spin = ([x, y, z]: P3): P3 => [x * Math.cos(yaw) - y * Math.sin(yaw), x * Math.sin(yaw) + y * Math.cos(yaw), z];
  const far = Math.max(...body.points.map(size));
  const flat = body.points.map((p): P2 => { const [x, y, z] = spin(p); return [x / far, (y * Math.sin(pitch) + z * Math.cos(pitch)) / far]; });
  const seen = body.normals.map((to) => { const [, y, z] = spin(to); return z * Math.sin(pitch) - y * Math.cos(pitch) > 1e-6; });
  // 高さをそろえて、紙の真ん中に置く
  const [low, high] = [Math.min(...flat.map((p) => p[1])), Math.max(...flat.map((p) => p[1]))];
  const k = Math.min(92, 142 / (high - low));
  const draw = (front: boolean) => edgesOf(facesOf(body)).filter(({ on }) => on.some((f) => seen[f]) === front).map(({ ends }) => `M${ends.map((i) => `${r1(110 + flat[i][0] * k)} ${r1(80 - (flat[i][1] - (low + high) / 2) * k)}`).join('L')}`).join('');
  return (
    <Svg w={220} h={160} label={label}>
      {back && <path d={draw(false)} fill="none" stroke={C.soft} stroke-width="1.300" stroke-dasharray="4 4" />}
      <path d={draw(true)} fill="none" stroke={C.blue} stroke-width="2.200" stroke-linecap="round" />
    </Svg>
  );
}

/** 通りぬける穴の数ごとの、身のまわりのもの */
const THINGS = [
  ['ボール', 'えんぴつ', 'さいころ', '取っ手の無いコップ', '皿'],
  ['ドーナツ', '五円玉', '指輪', '輪ゴム', 'ぬい針', '取っ手が 1 つのマグカップ'],
  ['取っ手が 2 つのなべ', '穴が 2 つのボタン', 'レンズを外しためがね'],
];

export default [
  // 頂点・辺・面のうち、2 つから残りの 1 つ
  (r) => {
    const name = r.pick(Object.keys(BODIES));
    const { v, e, f } = counts(BODIES[name]);
    const rows: [string, number, string, string][] = [['頂点', v, '個', `2 + ${e} − ${f}`], ['辺', e, '本', `${v} + ${f} − 2`], ['面', f, '枚', `2 + ${e} − ${v}`]];
    const [what, ans, unit, calc] = r.pick(rows);
    const known = rows.filter(([s]) => s !== what).map(([s, count, u]) => `${s}が ${count} ${u}`).join('、');
    return num(`穴の無い立体では、頂点 − 辺 + 面 が 2 になります。面は、どれも穴の無い 1 枚で数えます。図の${name}は、${known}です。${what}は何${unit}？`, ans, `$${calc} = ${ans}$ なので、${ans} ${unit}です。確かめると、$${v} − ${e} + ${f} = 2$ です。`, { unit, fig: <Shape name={name} back label={`${name}の見取り図`} /> });
  },
  // 面の枚数から、辺と頂点の数
  (r) => {
    const name = r.pick(Object.keys(MIXED));
    const { v, e, f, faces } = counts(MIXED[name]);
    const kinds = [...new Set(faces.map((ids) => ids.length))].sort((a, b) => a - b).map((corners) => [corners, faces.filter((ids) => ids.length === corners).length]);
    const made = kinds.map(([corners, count]) => `${FACE[corners]} ${count} 枚`).join('と');
    const edge = r.pick([true, false]);
    const halve = `どの辺も 2 枚の面が分け合うので、辺は $(${kinds.map(([corners, count]) => `${corners} × ${count}`).join(' + ')}) ÷ 2 = ${e}$ 本です。`;
    return num(`図の立体は、${name.startsWith('サッカー') ? 'サッカーボールの形で、' : ''}${made}で出来ていて、穴はありません。裏側の線は、かいていません。${edge ? '辺は何本？' : '頂点は何個？'}`, edge ? e : v, edge ? halve : `${halve}面は ${f} 枚で、頂点 − 辺 + 面 は 2 なので、頂点は $2 + ${e} − ${f} = ${v}$ 個です。`, { unit: edge ? '本' : '個', fig: <Shape name={name} label={`${made}で出来た立体の見取り図。裏側の線はかいていない`} /> });
  },
  // 平らな図で、線に分けられた部分の数
  (r) => {
    const [corners, tail] = [r.int(4, 6), r.pick([true, false])];
    const spokes = r.shuffle(range(0, corners - 1)).slice(0, r.int(1, corners)).sort((a, b) => a - b);
    const rim = range(0, corners - 1).map((i) => polar([0, 0], 1, [45, 90, 0][corners - 4] + (i * 360) / corners));
    // 行き止まりの線は、いちばん右の点から外へ出す
    const last = rim.reduce((best, [x], i) => (x > rim[best][0] + 1e-6 ? i : best), 0);
    const at: P2[] = [...rim, [0, 0], ...(tail ? [[rim[last][0] + 0.9, rim[last][1]] as P2] : [])];
    const links = [...rim.map((_, i) => ({ a: i, b: (i + 1) % corners })), ...spokes.map((i) => ({ a: i, b: corners })), ...(tail ? [{ a: last, b: corners + 1 }] : [])];
    const [v, e] = [at.length, links.length];
    const ends = [spokes.length === 1, tail].filter(Boolean).length;
    return num('図の点は、線で全部つながっています。線で分けられた部分は、外側も 1 つと数えて、いくつ？', 2 - v + e, `点は ${v} 個、線は ${e} 本で、点 − 線 + 部分 は 2 になります。$2 − ${v} + ${e} = ${2 - v + e}$ です。${ends ? '行き止まりの線は、部分を分けません。' : ''}`, { unit: 'つ', fig: <Web dots={at.map(([x, y], i) => ({ name: 'ABCDEFGH'[i], at: [+x.toFixed(2), +y.toFixed(2)] }))} links={links} max={190} label="点を線で結んだ図" /> });
  },
  // 穴の数と、頂点 − 辺 + 面 の値
  (r) => {
    const rule = 'ボールの表面では、頂点 − 辺 + 面 が 2 です。立体に穴が 1 つ増えるごとに、2 ずつ減ります。面は、どれも穴の無い 1 枚で数えます。';
    if (r.pick([true, false])) {
      const holes = r.int(2, 9);
      return num(`${rule}穴が ${holes} つの浮き輪の表面では、頂点 − 辺 + 面 はいくつ？`, 2 - 2 * holes, `2 から、2 ずつ ${holes} 回減ります。$2 − 2 × ${holes} = −${2 * holes - 2}$ です。`, { neg: true });
    }
    // 四角い額ぶちを holes 個つないだ形。more 本の線で、面をさらに分ける
    const [holes, more] = [r.int(1, 4), r.int(0, 9)];
    const [v, e, f] = [12 * holes + 4, 28 * holes + 4 + more, 14 * holes + 2 + more];
    const value = 2 - 2 * holes;
    return num(`${rule}頂点が ${v}、辺が ${e}、面が ${f} の立体に、穴はいくつ？`, holes, `$${v} − ${e} + ${f} = ${value < 0 ? '−' : ''}${Math.abs(value)}$ で、2 より ${2 * holes} 小さい値です。$${2 * holes} ÷ 2 = ${holes}$ なので、穴は ${holes} つです。`, { neg: true });
  },
  // 同じ形とみなせるもの
  (r) => {
    const holes = r.pick([0, 1, 1, 2]);
    const [base, right] = r.shuffle(THINGS[holes]);
    const rest = r.shuffle(THINGS.flatMap((names, count) => (count === holes ? [] : names.map((s) => [s, count] as const)))).slice(0, 3);
    const dent = [base, right, ...rest.map(([s]) => s)].some((s) => /カップ|コップ|皿|なべ/.test(s));
    return pick(`切ったり貼ったりせず、のばし縮みだけで移せる形を、同じ形とみなします。${base}と、同じ形とみなせるのは？`, [right, ...rest.map(([s]) => s)], `通りぬける穴の数がちがえば、移せません。ここにある物は、数が同じなら移せます。${base}も、${right}も ${holes} です。ほかは、${rest.map(([s, count]) => `${s}が ${count}`).join('、')} です。${dent ? 'くぼみは、穴ではありません。' : ''}`);
  },
] satisfies Drill;
