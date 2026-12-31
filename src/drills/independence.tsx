import { Plane, type P2 } from '../lib/charts';
import { co, col, look, mat, n, num, pick, term, type Drill, type Rand } from '../lib/drill';
import { range } from '../lib/svg';

/** 矢印の成分。文字の k も入る */
const tup = (v: (number | string)[]) => `(${v.map((c) => (typeof c === 'number' ? n(c) : c)).join(', ')})`;
const at = (v: number[]) => `$${tup(v)}$`;
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const times = (k: number, v: number[]) => v.map((c) => k * c);
/** a の s 倍と、b の t 倍の和 */
const mix = (a: number[], b: number[], s: number, t: number) => a.map((v, i) => s * v + t * b[i]);
const cross = ([a, b]: number[], [c, d]: number[]) => a * d - b * c;

/** ななめのます目の問題。ます目が細すぎず、進む数が多すぎず、3 本とも図に入る組 */
const TURNS = [-2, -1, 1, 2, 3];
const GRIDS = [[2, 1], [2, -1], [3, 1], [3, -1], [2, 0], [3, 0]].flatMap((a) => [[1, 2], [-1, 2], [0, 2], [1, 1], [-1, 1], [1, 3], [-1, 3]].flatMap((b) => TURNS.flatMap((s) => TURNS.map((t) => ({ a, b, s, t, c: mix(a, b, s, t) })))))
  .filter(({ a, b, s, t, c }) => (a[1] || b[0]) && cross(a, b) >= 3 && [3, 4].includes(Math.abs(s) + Math.abs(t)) && Math.abs(c[0]) <= 5 && Math.abs(c[1]) <= 3);
/** 矢印の名前。先から、way の向きへ少し離して置く */
const tag = (v: number[], way: number[], name: string) => {
  const p = mix(v, way, 1, 0.6 / Math.hypot(...way)) as P2;
  return { a: p, b: p, name };
};
/** 矢印 v から、左 (k が 1) か右 (k が −1) へ直角に曲がった向き。軸に重なる矢印の名前を先に置くと、軸の線が − に見える */
const turn = ([x, y]: number[], k: number) => [-k * y, k * x];

/** 図から選ぶ問題の、2 本の矢印。長さが 0 なら点になる。短い矢印を上に描く */
const two = (a: number[], b: number[]) => {
  const all = ([[a, 'blue', '青い'], [b, 'red', '赤い']] as const).map(([v, c, name]) => ({ v: v as P2, c, name, size: Math.hypot(...v) }));
  return (
    <Plane small x={[-4, 4]} y={[-4, 4]} num={0} segs={all.filter(({ size }) => size).sort((p, q) => q.size - p.size).map(({ v, c }) => ({ a: [0, 0], b: v, c, arrow: true }))}
      points={all.filter(({ size }) => !size).map(({ v, c }) => ({ at: v, c }))} label={`原点から出る 2 本の矢印。${all.map(({ v, name, size }) => `${name}矢印の先は ${at(v)}${size ? '' : ' で、長さが 0'}`).join('、')}`} />
  );
};
/** 直線の向き。2 倍しても、図に入る */
const WAYS = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2]];
/** 平行でない 2 本。直角でない組も、反対に近い組も入れる */
const OPEN = range(-4, 4).flatMap((x) => range(0, 4).map((y) => [x, y])).filter((v) => Math.hypot(...v) >= 2)
  .flatMap((a, _, all) => all.flatMap((b) => [[a, b], [a, times(-1, b)]]))
  .filter(([a, b]) => Math.abs(cross(a, b)) >= 0.3 * Math.hypot(...a) * Math.hypot(...b));

/** 掃き出しの 2 歩目。3 行目から、2 行目の k 倍を引く */
const cut = (k: number) => (k > 0 ? `3 行目から、2 行目${k > 1 ? `の ${k} 倍` : ''}を引く` : `3 行目に、2 行目${k < -1 ? `の ${-k} 倍` : ''}を足す`);

/** 空間の、平行でない 2 本。この 2 本から作れる矢印は、いつも (x, y, px + qy) */
const base = (r: Rand) => {
  const [p, q] = [r.signed(3), r.signed(3)];
  return { p, q, a: [1, 0, p], b: [0, 1, q] };
};
/** a と b の、それぞれ何倍を足すか */
const MIXES = [[1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [-1, 2], [2, 0], [0, 2]];
type Reach = [list: number[][], kind: number, why: string];
/** 矢印の組と、先が届く範囲 (0 直線、1 平面、2 空間) と、わけ */
const REACH: ((r: Rand) => Reach)[] = [
  (r) => {
    const v = [r.signed(3), r.signed(3), r.signed(3)];
    const [m, k] = r.shuffle([-3, -2, -1, 2, 3]);
    return [[v, times(m, v), times(k, v)].slice(0, r.pick([2, 3])), 0, `どれも、${at(v)} の何倍かです。足しても、同じ 1 本の直線の上を進むだけです。`];
  },
  (r) => {
    const v = [r.signed(4), r.signed(4), r.signed(4)];
    return [r.shuffle([v, [0, 0, 0]]), 0, `$(0, 0, 0)$ は、何倍しても長さ 0 のままです。届くのは、${at(v)} の何倍かの所だけなので、1 本の直線です。`];
  },
  (r) => {
    const { a, b } = base(r);
    return [[mix(a, b, 1, r.pick([0, 1])), times(r.pick([1, -1, 2]), b)], 1, '2 本は平行でないので、1 つの平面ができます。2 本をどう足しても、その平面の外には届きません。'];
  },
  (r) => {
    const { a, b } = base(r);
    const [s, t] = r.pick(MIXES.slice(0, 6));
    const second = `2 本目${t * t > 1 ? 'の 2 倍' : ''}を`;
    return [[a, b, mix(a, b, s, t)], 1, `3 本目は、1 本目${s === 1 ? '' : `の ${n(s)} 倍`}${t > 0 ? `に、${second}足した` : `から、${second}引いた`}矢印です。加えても、届く範囲は、はじめの 2 本が作る平面のままです。`];
  },
  (r) => {
    const [a, b] = r.pick(OPEN);
    let c = a;
    while (!cross(a, c) || !cross(b, c)) c = [r.signed(4), r.signed(4)];
    return [[a, b, c], 1, `${at(a)} と ${at(b)} は平行でないので、平面のどの点へも行けます。成分が 2 つの矢印は、何本足しても、平面から出られません。`];
  },
  ...[1, 2].map(() => (r: Rand): Reach => {
    const { p, q, a, b } = base(r);
    const [s, t] = r.pick(MIXES.slice(0, 6));
    const z = s * p + t * q;
    return [[a, b, [s, t, z + r.signed(2)]], 2, `はじめの 2 本から、3 本目と同じ第 1、第 2 成分を作ると、${at([s, t, z])} です。第 3 成分が合わないので、3 本目は 2 本の平面の外へ出ます。だから、空間全体に届きます。`];
  }),
];

export default [
  // ななめのます目から、何倍ずつ足したかを読む
  (r) => {
    const { a, b, s, t, c } = r.pick(GRIDS);
    const go = (k: number, name: string) => `${name} ${k > 0 ? 'の向き' : 'と反対の向き'}に ${Math.abs(k)} つ`;
    return num('ななめのます目は、青い $~a$ と緑の $~b$ で作りました。赤い矢印を $~c = s~a + t~b$ と書くと、$s$ と $t$ の値は？', [s, t], `原点から、${go(s, '$~a$')}、${go(t, '$~b$')}進むと、$~c$ の先です。$${co(s)}${col(...a)}${term(t, col(...b))} = ${col(...c)}$ なので、$s = ${n(s)}$、$t = ${n(t)}$ です。`, {
      neg: true, parts: [['$s =$'], ['$t =$']],
      fig: <Plane x={[-6, 6]} y={[-4, 4]} num={0} grid={0} warp={[[a[0], b[0]], [a[1], b[1]]]} segs={[
        ...([[a, 'blue'], [b, 'green'], [c, 'red']] as const).map(([v, color]) => ({ a: [0, 0] as P2, b: v as P2, c: color, arrow: true })),
        tag(a, turn(a, -Math.sign(t)), '$~a$'), tag(b, turn(b, Math.sign(s)), '$~b$'), tag(c, c[0] && c[1] ? c : turn(c, 1), '$~c$'),
      ]} label={`$~a$ と $~b$ で作った、ななめのます目。原点から、青い矢印 $~a$ の先は ${at(a)}、緑の矢印 $~b$ の先は ${at(b)}、赤い矢印 $~c$ の先は ${at(c)}`} />,
    });
  },
  // 2 本で平面全体へ行ける図を選ぶ
  (r) => {
    const [u, v, w] = r.shuffle(WAYS);
    const [a, b] = r.pick(OPEN);
    const [p, q] = r.pick([[1, -2], [2, -1], [2, -2], [-1, 2], [-2, 1]]);
    return look('青と赤の矢印を、それぞれ何倍かして足します。平面のどの点へも行けるのは、どの図？', [two(a, b), r.pick([two(u, times(2, u)), two(times(2, u), u)]), two(times(p, v), times(q, v)), r.pick([two(times(2, w), [0, 0]), two([0, 0], times(-2, w))])],
      `青の ${at(a)} と赤の ${at(b)} は平行でないので、平面のどの点へも行けます。ほかの 3 つは、2 本が同じ直線の上にあるか、一方の長さが 0 です。足しても、1 本の直線から出られません。`);
  },
  // 一次独立でなくなる k。2 本なら平行、3 本なら同じ平面の上
  (r) => {
    if (r.pick([true, false, false])) {
      const a = range(1, r.pick([2, 3])).map(() => r.signed(5));
      const m = r.pick([-3, -2, 2, 3, 4]);
      const b = times(m, a);
      const i = r.int(0, a.length - 1);
      const j = i ? 0 : 1; // 何倍かを読む成分
      return num(`$~a = ${tup(a)}$ と $~b = ${tup(b.map((v, l) => (l === i ? 'k' : v)))}$ は、一次独立ではありません。$k$ の値は？`, b[i], `長さが 0 でない 2 本が一次独立でないのは、平行なときです。第 ${j + 1} 成分が ${n(a[j])} と ${n(b[j])} なので、$~b$ は $~a$ の ${n(m)} 倍です。$k = ${n(m)} × ${by(a[i])} = ${n(b[i])}$ です。`, { neg: true });
    }
    const { p, q } = base(r);
    const [s, t] = [r.signed(4), r.signed(4)];
    const k = s * p + t * q;
    const order = r.shuffle([0, 1, 2]); // 成分の並べ方
    const put = (v: (number | string)[]) => tup(order.map((i) => v[i]));
    const nth = (i: number) => `第 ${order.indexOf(i) + 1} 成分`;
    return num(`$~a = ${put([1, 0, p])}$, $~b = ${put([0, 1, q])}$, $~c = ${put([s, t, 'k'])}$ は、一次独立ではありません。$k$ の値は？`, k, `$~a$ と $~b$ は平行でないので、一次独立でなくなるのは、$~c = s~a + t~b$ と書けるときです。${nth(0)}から $s = ${n(s)}$、${nth(1)}から $t = ${n(t)}$ です。だから、$k = ${n(s)} × ${by(p)} + ${by(t)} × ${by(q)} = ${n(k)}$ です。`, { neg: true });
  },
  // 掃き出して残る行の数が、次元
  (r) => {
    for (;;) {
      const [u, w, zero] = [[1, r.signed(3), r.signed(3)], [0, 1, r.signed(4)], [0, 0, 0]];
      const [m, l] = r.shuffle([-2, -1, 2, 3]);
      const [k, g] = [r.pick([-2, -1, 1, 2]), r.signed(3)];
      const gone = `${cut(k)}と、3 行目は全部 0 になり、2 行が残ります。`;
      // 1 行目の何倍かを引いたあとの 2 行目と 3 行目、残る行の数、その先の説明
      const [second, third, dim, last] = r.pick<[number[], number[], number, string]>([
        [zero, zero, 1, '0 でない行は 1 つだけです。'],
        [zero, w, 2, '0 でない行は 2 つです。'],
        [w, times(k, w), 2, gone], [w, times(k, w), 2, gone],
        [w, mix(times(k, w), [0, 0, g], 1, 1), 3, `${cut(k)}と、3 行目は $[0 0 ${n(g)};]$ になり、3 行とも残ります。`],
      ]);
      const rows = [u, mix(u, second, m, 1), mix(u, third, l, 1)];
      if (rows.flat().some((v) => Math.abs(v) > 9)) continue;
      return num(`$${mat(rows)}$ の行は、空間の 3 本の矢印です。掃き出して、この 3 本で行ける範囲の次元を求めると？`, dim, `1 行目の何倍かを引いて、下の 2 行の先頭を 0 にすると、$${mat([u, second, third])}$ です。${last}だから、次元は ${dim} です。`);
    }
  },
  // 届く範囲を選ぶ。平面から出る矢印を選ぶ
  (r) => {
    if (r.pick([true, false])) {
      const [list, kind, why] = r.pick(REACH)(r);
      return pick(`${list.map(at).join(', ')} を、それぞれ何倍かして足します。何倍にするかを自由に選ぶと、先が届く範囲は？`, ['1 本の直線', '1 つの平面', '空間全体'], why, { keep: kind });
    }
    const { p, q, a, b } = base(r);
    const [[s, t], ...rest] = r.shuffle(MIXES);
    const out = [s, t, s * p + t * q + r.signed(2)];
    return pick(`${at(a)} と ${at(b)} に 1 本加えて、3 本を一次独立にします。加えるのは、どれ？`, [out, ...rest.slice(0, 3).map(([x, y]) => mix(a, b, x, y))].map(at), `2 本を $x$ 倍、$y$ 倍して足すと、$(x, y, ${co(p)}x${term(q, 'y')})$ です。この形にならないのは、${at(out)} だけです。2 本が作る平面の外へ出るので、3 本は一次独立です。`);
  },
] satisfies Drill;
