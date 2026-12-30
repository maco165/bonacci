import type { P2 } from '../lib/charts';
import { look, num, type Drill, type Rand } from '../lib/drill';
import { Cells, Solid } from '../lib/shapes';

const WAYS = ['横', '奥行き', '高さ'];
/** 向かい合う面の組と、使う辺の向き (WAYS の番号) */
const FACES: [name: string, a: number, b: number][] = [['手前と奥', 0, 2], ['右と左', 1, 2], ['上と下', 0, 1]];
/** 横・奥行き・高さ。同じ長さが、0〜3 つ混ざる */
const size = (r: Rand) => {
  const [a, b, c] = r.some(3, 2, 7);
  return r.pick([[a, b, c], r.shuffle([a, a, b]), r.shuffle([a, a, b]), [a, a, a]]);
};
const Box = ({ cm }: { cm: number[] }) => <Solid kind="box" size={cm} names={cm.map((v) => `${v} cm`)} label={`箱の形。${cm.map((v, i) => `${WAYS[i]} ${v} cm`).join('、')}`} />;

// 組み立てると箱の形になる図。前の 6 つは横に 4 つ、次の 4 つは横に 3 つ並ぶ
const NETS: P2[][] = [
  ...[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]].map(([up, down]): P2[] => [[0, 1], [1, 1], [2, 1], [3, 1], [up, 0], [down, 2]]),
  ...[1, 2, 3].map((down): P2[] => [[1, 1], [2, 1], [3, 1], [0, 0], [1, 0], [down, 2]]),
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
];
// 6 つの正方形でも、どこかが重なって、箱の形にならない図
const BAD: P2[][] = [
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [2, 0]],
  [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]],
  [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0]],
];
/** 左右、上下を逆にする */
const flip = (net: P2[], x: boolean, y: boolean) => {
  const [w, h] = [0, 1].map((k) => Math.max(...net.map((p) => p[k])));
  return net.map(([a, b]): P2 => [x ? w - a : a, y ? h - b : b]);
};
/** 折ったときの面の向き。1・2・3 の 3 方向で、向かい合う面は符号が逆になる */
const sides = (net: P2[]) => {
  const out = new Map([[String(net[0]), [3, 1, 2]]]); // [面の向き, 右, 下]
  const todo = [net[0]];
  while (todo.length) {
    const [x, y] = todo.pop()!;
    const [n, right, down] = out.get(String([x, y]))!;
    const next: [P2, number[]][] = [[[x + 1, y], [-right, n, down]], [[x - 1, y], [right, -n, down]], [[x, y + 1], [-down, right, n]], [[x, y - 1], [down, right, -n]]];
    for (const [q, face] of next) if (net.some((p) => String(p) === String(q)) && !out.has(String(q))) { out.set(String(q), face); todo.push(q); }
  }
  return net.map((p) => out.get(String(p))![0]);
};

export default [
  (r) => {
    const cm = size(r);
    const [ask, ans, unit, why] = r.pick([
      ['面は、全部でいくつ？', 6, 'つ', '上と下、手前と奥、右と左で、2 つずつ 3 組あります。$2 + 2 + 2 = 6$'],
      ['辺は、全部で何本？', 12, '本', '横、奥行き、高さの向きに、4 本ずつあります。$4 + 4 + 4 = 12$'],
      ['頂点は、全部でいくつ？', 8, 'つ', '頂点は、辺が集まるかどです。上の面に 4 つ、下の面に 4 つで、$4 + 4 = 8$'],
    ] as const);
    return num(`箱の形があります。${ask}`, ans, why, { unit, fig: <Solid kind="box" size={cm} label="箱の形" /> });
  },
  // ある形の面は、いくつあるか
  (r) => {
    const cm = size(r);
    const [, a, b] = r.pick(FACES);
    const same = FACES.filter(([, p, q]) => (cm[p] === cm[a] && cm[q] === cm[b]) || (cm[p] === cm[b] && cm[q] === cm[a])).map(([name]) => name);
    const n = same.length * 2;
    return num(cm[a] === cm[b] ? `1 つの辺が ${cm[a]} cm の、正方形の面はいくつ？` : `辺の長さが ${cm[a]} cm と ${cm[b]} cm の、長方形の面はいくつ？`, n, n === 6 ? 'どの辺も同じ長さなので、面は全部同じ正方形です。だから、6 つあります。' : `${same.join('、')}の面が、その形です。向かい合う面は同じ形なので、${n} つあります。`, { unit: 'つ', fig: <Box cm={cm} /> });
  },
  (r) => {
    const turn = (net: P2[]) => flip(net, r.int(0, 1) === 1, r.int(0, 1) === 1);
    return look('正方形を 6 つつないだ図です。組み立てると、さいころの形になるのは？', [r.pick(NETS), ...r.shuffle(BAD).slice(0, 3)].map((net) => { const at = turn(net); return <Cells at={at} size={56} label={`正方形 6 つ。${at.map(([x, y]) => `左から ${x + 1}・上から ${y + 1}`).join('、')}`} />; }), '頭の中で折って、6 つの面が重ならずにそろうかを見ます。ほかの 3 つは、どこかの面が重なり、すき間が残ります。');
  },
  // ひごで作るときの、辺の本数
  (r) => {
    const cm = size(r);
    const v = r.pick(cm);
    const ways = WAYS.filter((_, i) => cm[i] === v);
    return num(`ひごと粘土玉で、図の箱の形を作ります。${v} cm のひごは何本いる？`, ways.length * 4, `同じ向きの辺は、4 本ずつあります。${v} cm なのは${ways.join('と')}なので、$4 × ${ways.length} = ${ways.length * 4}$ 本です。`, { unit: '本', fig: <Box cm={cm} /> });
  },
  // さいころ。1 つおきの面が向かい合う
  (r) => {
    const net = flip(r.pick(NETS.slice(0, 10)), r.int(0, 1) === 1, r.int(0, 1) === 1);
    const way = sides(net);
    const other = (i: number) => way.indexOf(-way[i]);
    const at = r.pick(net.flatMap(([x, y], i) => { const [p, q] = net[other(i)]; return q === y && Math.abs(p - x) === 2 ? [i] : []; }));
    const eyes = r.shuffle([1, 2, 3]).map((v) => (r.int(0, 1) ? v : 7 - v));
    // 向かい合う 3 組から、1 つずつ目を書く
    const names = net.map(() => '');
    names[at] = 'ア';
    names[other(at)] = String(eyes[0]);
    const rest = [1, 2, 3].filter((v) => v !== Math.abs(way[at]));
    rest.forEach((v, k) => { names[way.indexOf(r.int(0, 1) ? v : -v)] = String(eyes[k + 1]); });
    return num('組み立てて、さいころを作ります。向かい合う面の目を足すと 7 です。ア の目は？', 7 - eyes[0], `まっすぐ並んだ面は、1 つおきに向かい合います。ア の向かいは ${eyes[0]} なので、$7 − ${eyes[0]} = ${7 - eyes[0]}$`, { fig: <Cells at={net} names={names} size={42} label={`正方形を 6 つつないだ図。${net.map(([x, y], i) => `左から ${x + 1}・上から ${y + 1} は${names[i] || '空き'}`).join('、')}`} /> });
  },
] satisfies Drill;
