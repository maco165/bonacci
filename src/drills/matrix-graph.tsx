import { Pareto, type P2 } from '../lib/charts';
import { num, pick, type Drill, type Rand } from '../lib/drill';
import { Geo, polar, pt, seg, type Item } from '../lib/shapes';
import { C, r1 } from '../lib/svg';

const NAMES = ['A', 'B', 'C', 'D', 'E'];
type Edge = [number, number];
const has = (edges: Edge[], i: number, j: number) => edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
/** 点を輪に並べて、線でつないだ図 */
const Net = ({ size, edges }: { size: number; edges: Edge[] }) => {
  const at = (i: number) => polar([0, 0], 1, (size === 4 ? 135 : 90) - (i * 360) / size);
  return <Geo box={[-1.1, -1, 1.1, 1.12]} max={235} label={`点 ${NAMES.slice(0, size).join('、')} を線でつないだ図。線は ${edges.map(([a, b]) => NAMES[a] + NAMES[b]).join('、')}`} items={[...edges.map(([a, b]) => seg(at(a), at(b), { c: 'blue', w: 2.4 })), ...Array.from({ length: size }, (_, i) => pt(at(i), NAMES[i], { d: [at(i)[0] * 15, at(i)[1] * 15] }))]} />;
};
/** size 個の点を、count 本の線でつなぐ。全部の点が、1 つにつながるようにする */
const net = (r: Rand, size: number, count: number): Edge[] => {
  const all = Array.from({ length: size }, (_, i) => Array.from({ length: i }, (_, j): Edge => [j, i])).flat();
  for (;;) {
    const edges = r.shuffle(all).slice(0, count).sort(([a, b], [c, d]) => a - c || b - d);
    const seen = new Set([0]);
    for (let i = 0; i < size; i++) for (const [a, b] of edges) if (seen.has(a) || seen.has(b)) { seen.add(a); seen.add(b); }
    if (seen.size === size) return edges;
  }
};
const table = (size: number, cell: (i: number, j: number) => number) => `$[${Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => cell(i, j)).join(' ')).join('; ')}]$`;
/** 2 点を結ぶ m 本の道。本数が見えるように、ふくらませて分ける */
const roads = (a: P2, b: P2, m: number): Item => ({ X, Y }) => {
  const [p, q] = [[X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])]];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return <>{Array.from({ length: m }, (_, i) => { const d = (i - (m - 1) / 2) * 26; return <path key={i} d={`M${p}Q${r1((p[0] + q[0]) / 2 - ((q[1] - p[1]) / len) * d)} ${r1((p[1] + q[1]) / 2 + ((q[0] - p[0]) / len) * d)} ${q}`} fill="none" stroke={C.blue} stroke-width="2.400" />; })}</>;
};

/** 種類ごとの数 (合計 50)。左からの割合の合計が、80% のすぐ近くを通らない組だけを使う */
const COUNTS = [[20, 12, 10, 5, 3], [22, 13, 8, 4, 3], [19, 14, 11, 4, 2], [18, 10, 9, 7, 6], [16, 12, 9, 7, 6], [17, 11, 8, 8, 6], [28, 14, 4, 3, 1], [25, 17, 4, 3, 1], [30, 12, 5, 2, 1]];
/** 見せたいことに合わせて、表し方を選ぶ。何種類で、全体の大部分になるか */
const pareto = (r: Rand) => {
  const [what, unit, names] = r.pick<[string, string, string[]]>([['落とし物', '個', ['かさ', '水筒', '筆箱', 'タオル', '手袋']], ['工場で出た不良品', '個', ['傷', '汚れ', '欠け', '色むら', 'ゆがみ']], ['お店に届いた意見', '件', ['値段', '品ぞろえ', '接客', '待ち時間', '通路']]]);
  const [counts, by] = [r.pick(COUNTS), r.pick([1, 2, 4])];
  const share = counts.map((_, i) => counts.slice(0, i + 1).reduce((s, v) => s + v, 0) * 2);
  const k = share.findIndex((v) => v > 80) + 1;
  const order = r.shuffle(names);
  return num(`${what}を種類ごとに数えた、パレート図です。棒は多い順に並び、折れ線は、左からの割合の合計です。多いほうから何種類を合わせると、はじめて 80% をこえる？`, k, `割合の合計は、${k - 1} 種類で ${share[k - 2]}%、${k} 種類で ${share[k - 1]}% です。${k} 種類で、はじめて 80% をこえます。数を減らしたいときは、左の棒から順に手を付けるのが近道です。`, { unit: '種類', fig: <Pareto unit={unit} rows={counts.map((v, i) => [order[i], v * by])} /> });
};

export default [
  // 奇数本の線が集まる点を数えて、一筆書きを調べる
  (r) => {
    const size = r.pick([4, 5, 5]);
    const edges = net(r, size, size === 4 ? r.int(4, 6) : r.int(5, 8));
    const degs = Array.from({ length: size }, (_, i) => edges.filter((e) => e.includes(i)).length);
    const odd = degs.filter((d) => d % 2).length;
    return num('点を線でつないだ図を、グラフといいます。図のグラフで、奇数本の線が集まる点は何個？', odd, `線の数は、A から順に ${degs.join('、')} 本なので、奇数の点は ${odd} 個です。${odd > 2 ? '0 個でも 2 個でもないので、一筆書きはできません。' : '0 個か 2 個のときは、一筆書きができます。'}`, { unit: '個', fig: <Net size={size} edges={edges} /> });
  },
  // グラフを、行列で表す。選択肢は 3 つ (4 つだと、スマホで図と一緒に見えない)
  (r) => {
    const edges = net(r, 4, r.int(3, 5));
    const one = (i: number, j: number) => (has(edges, i, j) ? 1 : 0);
    // 線を 1 本、つながっていない 2 点の間へ移した行列
    const off = r.pick(edges);
    const add = r.pick([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([i, j]) => !has(edges, i, j)) as Edge[]);
    const moved: Edge[] = [...edges.filter((e) => e !== off), add];
    const row = [0, 1, 2, 3].filter((j) => one(0, j)).map((j) => NAMES[j]);
    return pick('図のグラフを、行列で表します。行も列も A、B、C、D の順です。線でつながる所を 1、つながらない所を 0 とした行列は？', [table(4, one), table(4, (i, j) => (has(moved, i, j) ? 1 : 0)), table(4, (i, j) => (i === j ? 1 : one(i, j)))], `1 行目は A です。A とつながるのは ${row.join('、')} なので、1 行目は $${[0, 1, 2, 3].map((j) => one(0, j)).join(', ')}$ と並びます。ほかの行も同じように調べます。`, { fig: <Net size={4} edges={edges} /> });
  },
  // 行列の和の意味。棒と折れ線を重ねた表し方
  (r) => {
    if (r.pick([true, false])) return pareto(r);
    const [a, b] = [r.some(4, 5, 30), r.some(4, 5, 30)];
    const [i, j] = [r.int(0, 1), r.int(0, 1)];
    const k = i * 2 + j;
    const m = (v: number[]) => `[${v[0]} ${v[1]}; ${v[2]} ${v[3]}]`;
    return num(`4 月に売れた数を $A = ${m(a)}$、5 月に売れた数を $B = ${m(b)}$ とします。行は上から P 店、Q 店、列は左からパン、牛乳です。2 か月で、${'PQ'[i]} 店の${['パン', '牛乳'][j]}は何個？`, a[k] + b[k], `${'PQ'[i]} 店は ${i + 1} 行目、${['パン', '牛乳'][j]}は ${j + 1} 列目です。行列の和 $A + B$ は、同じ場所の数を足すので、$${a[k]} + ${b[k]} = ${a[k] + b[k]}$`, { unit: '個' });
  },
  // 行列の積の意味
  (r) => {
    const [a, b, c, d] = [r.int(1, 6), r.int(1, 6), r.int(1, 6), r.int(1, 6)];
    const [p, q] = [r.int(8, 15) * 10, r.int(4, 7) * 10];
    const [x, y] = [a * p + b * q, c * p + d * q];
    return num(`P さんと Q さんが買う数を $[${a} ${b}; ${c} ${d}]$、1 個の値段 (円) を $[${p}; ${q}]$ で表します。行は P、Q の順、列はりんご、みかんの順です。行列の積が表す、2 人の代金は？`, [x, y], `行の数と、列の数を、順に掛けて足します。P さんは $${a} × ${p} + ${b} × ${q} = ${x}$、Q さんは $${c} × ${p} + ${d} × ${q} = ${y}$`, { parts: [['P さん', '円'], ['Q さん', '円']] });
  },
  // 2 本の線で行く道の数
  (r) => {
    if (r.pick([true, false])) {
      const [a, b, c, d] = [r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3)];
      const [P, Q, X, Y]: P2[] = [[-2.2, 0], [2.2, 0], [0, 0.95], [0, -0.95]];
      return num('P 町から Q 町へ行きます。途中で、X 町か Y 町の、どちらか 1 つを通ります。図の道で、行き方は何通り？', a * b + c * d, `X 町を通る道が $${a} × ${b} = ${a * b}$ 通り、Y 町を通る道が $${c} × ${d} = ${c * d}$ 通りで、$${a * b} + ${c * d} = ${a * b + c * d}$ です。行と列を掛けて足す、行列の積と同じ計算です。`, { unit: '通り', fig: <Geo box={[-2.5, -1.1, 2.5, 1.1]} max={220} label={`4 つの町を結ぶ道の図。道の数は、P と X の間が ${a} 本、X と Q の間が ${b} 本、P と Y の間が ${c} 本、Y と Q の間が ${d} 本`} items={[roads(P, X, a), roads(X, Q, b), roads(P, Y, c), roads(Y, Q, d), pt(P, 'P', { d: [-9, 0] }), pt(Q, 'Q', { d: [9, 0] }), pt(X, 'X', { d: [0, 13] }), pt(Y, 'Y', { d: [0, -13] })]} /> });
    }
    for (;;) {
      const edges = net(r, 5, r.int(6, 8));
      const [s, t] = r.some(2, 0, 4).sort((x, y) => x - y);
      const via = [0, 1, 2, 3, 4].filter((k) => has(edges, s, k) && has(edges, k, t));
      if (!via.length) continue;
      return num(`図のグラフで、${NAMES[s]} から ${NAMES[t]} へ、線をちょうど 2 本通って行く方法は何通り？`, via.length, `途中の点は、${NAMES[s]} とも ${NAMES[t]} ともつながる ${via.map((k) => NAMES[k]).join('、')} の ${via.length} 個なので、${via.length} 通りです。グラフを表す行列を 2 回掛けると、${NAMES[s]} の行、${NAMES[t]} の列にこの数が出ます。`, { unit: '通り', fig: <Net size={5} edges={edges} /> });
    }
  },
] satisfies Drill;
