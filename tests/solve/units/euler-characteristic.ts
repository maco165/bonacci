import type { Shown } from '../asked';
import type { Solve } from '../check';
import { must, only } from './lib/calc';

// 「頂点 − 辺 + 面 = 2」は使わない。立体は、頂点の座標から面と辺をさがして数える。穴のある立体は、小さい立方体で組み立てて数える。平面の図は、線に沿って 1 周ずつ回る
type P3 = number[];
const minus = (p: P3, q: P3) => p.map((v, k) => v - q[k]);
const dot = (p: P3, q: P3) => p.reduce((sum, v, k) => sum + v * q[k], 0);
const cross = ([a, b, c]: P3, [d, e, f]: P3) => [b * f - c * e, c * d - a * f, a * e - b * d];
const upTo = (n: number) => Array.from({ length: n }, (_, k) => k);
const KANJI: Record<string, number> = { 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

type Solid = { corners: number; edges: [number, number][]; sides: number[] };
/** へこみの無い立体。3 点を通る平面の片側に、ほかの頂点が全部あれば、その平面が面。2 つの面に共通な 2 点を結ぶと、辺。sides は、面ごとの頂点の数 */
const solid = (at: P3[]): Solid => {
  const faces = new Map<string, number[]>();
  for (const i of upTo(at.length)) for (let j = i + 1; j < at.length; j++) for (let k = j + 1; k < at.length; k++) {
    const up = cross(minus(at[j], at[i]), minus(at[k], at[i]));
    const base = dot(up, at[i]);
    let [over, under] = [false, false];
    const on: number[] = [];
    for (let v = 0; v < at.length && !(over && under); v++) { const d = dot(up, at[v]) - base; if (d > 1e-9) over = true; else if (d < -1e-9) under = true; else on.push(v); }
    if (over !== under) faces.set(on.join(), on);
  }
  const list = [...faces.values()];
  const edges = upTo(at.length).flatMap((a) => upTo(at.length).slice(a + 1).flatMap((b): [number, number][] => (list.filter((f) => f.includes(a) && f.includes(b)).length === 2 ? [[a, b]] : [])));
  // どの頂点も 3 つ以上の面に入り、面ごとの辺の数を足すと、辺の 2 倍になる
  must(upTo(at.length).every((v) => list.filter((f) => f.includes(v)).length > 2) && list.reduce((sum, f) => sum + f.length, 0) === 2 * edges.length, '立体になっていない');
  return { corners: at.length, edges, sides: list.map((f) => f.length) };
};
/** 座標を順ぐりに入れかえ、符号を全部の組に変えた点。重なりは除く */
const spread = (...p: P3) => [...new Map(upTo(3).flatMap((s) => upTo(8).map((bits) => p.map((_, k) => p[(k + s) % 3] * (bits & (1 << k) ? -1 : 1)))).map((q) => [q.map((v) => v.toFixed(9)).join(), q])).values()];
const G = (1 + Math.sqrt(5)) / 2;
const REGULAR: Record<string, P3[]> = {
  正四面体: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], 直方体: spread(1, 1, 1), 正八面体: spread(1, 0, 0),
  正十二面体: [...spread(1, 1, 1), ...spread(0, 1 / G, G)], 正二十面体: spread(0, 1, G),
};
const ring = (n: number, z: number): P3[] => upTo(n).map((k) => [Math.cos((2 * Math.PI * k) / n), Math.sin((2 * Math.PI * k) / n), z]);
const known = new Map<string, Solid>();
/** 名前から組み立てる。1 度作ったものは覚えておく */
const named = (name: string) => {
  const [, n, kind] = /^(.)角(柱|すい)$/.exec(name) ?? [];
  must(!!n || name in REGULAR, `知らない立体: ${name}`);
  if (!known.has(name)) known.set(name, solid(n ? [...ring(KANJI[n], 0), ...(kind === '柱' ? ring(KANJI[n], 1) : [[0, 0, 1]])] : REGULAR[name]));
  return known.get(name)!;
};
/** 2 種類の面でできた立体。正多面体の角を、辺の途中 (part = 0.3) か、真ん中 (0.5) で切り落として作る。最後の 1 つだけは座標から */
const CUT: Solid[] = [];
const mixed = (want: number[]) => {
  if (!CUT.length) CUT.push(...Object.entries(REGULAR).flatMap(([name, at]) => [0.3, 0.5].map((part) => solid(named(name).edges.flatMap(([a, b]) => (part === 0.5 ? [[a, b]] : [[a, b], [b, a]]).map(([s, t]) => at[s].map((v, k) => v + part * (at[t][k] - v))))))), solid(spread(1, 1, 1 + Math.SQRT2)));
  // 立方体と正八面体のように、ちがう立体から同じ形ができることもある。どれから作っても、数は同じになる
  const hit = CUT.filter((c) => [...c.sides].sort((a, b) => a - b).join() === want.join());
  must(hit.length > 0 && hit.every((c) => c.corners === hit[0].corners && c.edges.length === hit[0].edges.length), `組み立てられない面の組: ${want}`);
  return hit[0];
};

const ways = new Map<number, number>();
/** 小さい立方体を 3 段に並べ、真ん中の段を 1 つおきに抜いた、穴が並ぶ板。外に出ている四角形と、その辺と頂点を、重なりを除いて数え、頂点 − 辺 + 面 を出す */
const plate = (holes: number) => {
  if (ways.has(holes)) return ways.get(holes)!;
  const cubes = upTo(2 * holes + 1).flatMap((x) => upTo(3).filter((y) => y !== 1 || x % 2 === 0).map((y) => [x, y, 0]));
  const has = new Set(cubes.map(String));
  const [corners, edges] = [new Set<string>(), new Set<string>()];
  let faces = 0;
  for (const c of cubes) for (const axis of upTo(3)) for (const side of [0, 1]) {
    const move = (steps: number[]) => String(c.map((v, k) => v + steps[(k - axis + 3) % 3]));
    if (has.has(move([side ? 1 : -1, 0, 0]))) continue;
    const square = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => move([side, s, t]));
    faces++;
    square.forEach((p, k) => { corners.add(p); edges.add([p, square[(k + 1) % 4]].sort().join(' ')); });
  }
  ways.set(holes, corners.size - edges.size + faces);
  return ways.get(holes)!;
};

/** 点が、直線 pq のどちらがわにあるか (符号)。0 なら直線の上 */
const side = (p: P3, q: P3, r: P3) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
/** 平面の図で、線で分けられた部分の数。線の両側を、それぞれ 1 周ずつたどる。1 周が、1 つの部分 (外側も) に当たる。全部つながった図でだけ、この数え方が使える */
const parts = ({ dots, links, label }: Shown) => {
  const at: P3[] = dots.map((d: { at: P3 }) => d.at);
  const ends: P3[] = links.map((l: { a: number; b: number }) => [l.a, l.b]);
  must(label === `点を線で結んだ図。線は、${ends.map((e) => e.map((k) => dots[k].name).join(' と ')).join('、')}` && new Set(ends.map((e) => [...e].sort().join())).size === ends.length, label);
  // 点が、ほかの線の上に無い
  must(ends.every(([a, b]) => at.every((p, k) => k === a || k === b || Math.abs(side(at[a], at[b], p)) > 0.05 || dot(minus(p, at[a]), minus(p, at[b])) > 0.05)), `点が線の上にある: ${label}`);
  // 線どうしが、点の無い所で交わらない。同じ直線の上にある 2 本は、すぐ上の検査で、離れていると分かっている
  const meet = ([a, b]: P3, [c, d]: P3) => {
    const [p, q, r, s] = [side(at[a], at[b], at[c]), side(at[a], at[b], at[d]), side(at[c], at[d], at[a]), side(at[c], at[d], at[b])];
    return p * q <= 0 && r * s <= 0 && [p, q, r, s].some((v) => Math.abs(v) > 1e-9);
  };
  must(ends.every((e, i) => ends.slice(i + 1).every((f) => e.some((k) => f.includes(k)) || !meet(e, f))), `線が交わる: ${label}`);
  const reach = new Set([0]);
  for (let size = 0; size < reach.size;) { size = reach.size; for (const [a, b] of ends) if (reach.has(a) || reach.has(b)) reach.add(a).add(b); }
  must(reach.size === at.length, `つながっていない: ${label}`);

  const steps = ends.flatMap(([a, b]) => [[a, b], [b, a]]);
  const way = ([a, b]: P3) => Math.atan2(at[b][1] - at[a][1], at[b][0] - at[a][0]);
  /** a から b へ来たら、来た線からいちばん小さく回った所にある線へ進む。行き止まりでは、来た線を戻る */
  const next = ([a, b]: P3) => {
    const turned = (s: P3) => { const t = (way(s) - way([b, a]) + 4 * Math.PI) % (2 * Math.PI); return t < 1e-9 ? 2 * Math.PI : t; };
    return steps.filter((s) => s[0] === b).reduce((best, s) => (turned(s) < turned(best) ? s : best));
  };
  const left = new Set(steps.map(String));
  let rounds = 0;
  for (; left.size; rounds++) for (let s = steps.find((v) => left.has(String(v)))!; left.delete(String(s));) s = next(s);
  return rounds;
};
/** 同じ図は 1 度だけ数える (図の説明は、読むたびに描くので遅い) */
const counted = new Map<string, number>();

/** 通りぬけている穴を、1 つずつ書き出したもの。くぼみは穴ではない */
const HOLES: Record<string, string[]> = {
  ボール: [], さいころ: [], えんぴつ: [], 皿: [], '取っ手の無いコップ': [],
  ドーナツ: ['真ん中'], 指輪: ['指を通す所'], 輪ゴム: ['輪の中'], 五円玉: ['真ん中'], ぬい針: ['糸を通す所'], '取っ手が 1 つのマグカップ': ['取っ手'],
  '穴が 2 つのボタン': ['左', '右'], '取っ手が 2 つのなべ': ['左の取っ手', '右の取っ手'], 'レンズを外しためがね': ['左のわく', '右のわく'],
};

export default [
  // 立体を組み立てて数え、書いてある 2 つの数が合うことも見る
  ({ ask, fig }) => {
    const [, name, rest, goal] = /^穴の無い立体では、頂点 − 辺 \+ 面 が 2 になります。面は、どれも穴の無い 1 枚で数えます。図の(.+?)は、(.+)です。(頂点は何個|辺は何本|面は何枚)？$/.exec(ask)!;
    const it = named(name);
    const count: Record<string, number> = { 頂点: it.corners, 辺: it.edges.length, 面: it.sides.length };
    const given = [...rest.matchAll(/(頂点|辺|面)が (\d+) [個本枚]/g)];
    const { label } = fig;
    must(given.length === 2 && given.every(([, what, n]) => count[what] === Number(n) && !goal.startsWith(what)) && fig.name === 'Shape' && label === `${name}の見取り図`, `${ask} ${label}`);
    return count[goal.split('は')[0]];
  },
  ({ ask, fig }) => {
    const [, faces, goal] = /^図の立体は、(?:サッカーボールの形で、)?(.+)でできていて、穴はありません。裏側の線は、かいていません。(頂点は何個|辺は何本)？$/.exec(ask)!;
    const kinds = faces.split('と').map((s) => { const [, n, many] = /^(.)角形 (\d+) 枚$/.exec(s)!; return [KANJI[n], Number(many)]; });
    const { label } = fig;
    must(fig.name === 'Shape' && label === `${faces}でできた立体の見取り図。裏側の線はかいていない` && ask.includes('サッカーボール') === (faces === '五角形 12 枚と六角形 20 枚'), `${ask} ${label}`);
    const it = mixed(kinds.sort((a, b) => a[0] - b[0]).flatMap(([n, many]) => Array<number>(many).fill(n)));
    return goal.startsWith('頂点') ? it.corners : it.edges.length;
  },
  ({ ask, fig }) => {
    must(ask === '図の点は、線で全部つながっています。線で分けられた部分は、外側も 1 つと数えて、いくつ？' && fig.name === 'Web', ask);
    const key = JSON.stringify([fig.dots, fig.links]);
    if (!counted.has(key)) counted.set(key, parts(fig));
    return counted.get(key)!;
  },
  // 穴の数を 0 から増やして板を組み立て、値が合うものをさがす
  ({ ask }) => {
    const [, rest] = /^ボールの表面では、頂点 − 辺 \+ 面 が 2 です。立体に穴が 1 つ増えるごとに、2 ずつ減ります。面は、どれも穴の無い 1 枚で数えます。(.+)$/.exec(ask)!;
    must(plate(0) === 2 && upTo(6).every((k) => plate(k + 1) === plate(k) - 2), '組み立てた板が、問いの文と合わない');
    const float = /^穴が (\d+) つの浮き輪の表面では、頂点 − 辺 \+ 面 はいくつ？$/.exec(rest);
    if (float) return plate(Number(float[1]));
    const [v, e, f] = /^頂点が (\d+)、辺が (\d+)、面が (\d+) の立体に、穴はいくつ？$/.exec(rest)!.slice(1).map(Number);
    must(2 * e >= 3 * f && 2 * e >= 3 * v, `こういう立体は無い: ${rest}`);
    return only(upTo(12).map((k) => plate(k) === v - e + f));
  },
  ({ ask, opts }) => {
    const [, name] = /^切ったり貼ったりせず、のばし縮みだけで移せる形を、同じ形とみなします。(.+)と、同じ形とみなせるのは？$/.exec(ask)!;
    must([name, ...opts].every((s) => s in HOLES) && !opts.includes(name), `知らないもの: ${name} / ${opts}`);
    return only(opts.map((s) => HOLES[s].length === HOLES[name].length));
  },
] satisfies Solve[];
