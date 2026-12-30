import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill, type Rand } from '../lib/drill';
import { Geo, grid, poly, pt, seg, type Item } from '../lib/shapes';

/** 正 n 角形。turn は、かたむける角度 (度) */
const regular = (n: number, turn = 0, r = 2.6): P2[] => Array.from({ length: n }, (_, i) => { const t = ((90 + turn + (360 / n) * i) * Math.PI) / 180; return [r * Math.cos(t), r * Math.sin(t)]; });
type Shape = [name: string, pts: P2[]];
/** 折ると重なるが、180 度回しても重ならない形 */
const FOLD: Shape[] = [
  ['二等辺三角形', [[-1.8, -2.4], [1.8, -2.4], [0, 2.6]]],
  ['斜めの 2 つの辺が同じ長さの台形', [[-2.8, -1.6], [2.8, -1.6], [1.3, 1.6], [-1.3, 1.6]]],
  ['矢印の形', [[-1, -2.6], [1, -2.6], [1, 0.2], [2.5, 0.2], [0, 2.7], [-2.5, 0.2], [-1, 0.2]]],
  ['たこの形の四角形', [[0, -2.7], [1.9, 0.9], [0, 2.4], [-1.9, 0.9]]],
  ['T の形', [[-0.8, -2.6], [0.8, -2.6], [0.8, 1], [2.6, 1], [2.6, 2.6], [-2.6, 2.6], [-2.6, 1], [-0.8, 1]]],
];
/** 180 度回すと重なるが、折っても重ならない形 */
const TURN: Shape[] = [
  ['平行四辺形', [[-2.8, -1.1], [1.5, -1.1], [2.8, 1.1], [-1.5, 1.1]]], // ひし形 (線対称) に見えないように、となり合う辺の長さを大きく変える
  ['同じ大きさの長方形を 2 つ、ずらしてつなげた形', [[-2.7, -1.7], [0.9, -1.7], [0.9, 0], [2.7, 0], [2.7, 1.7], [-0.9, 1.7], [-0.9, 0], [-2.7, 0]]],
  ['N の形', [[-2.3, -2.5], [-1, -2.5], [-1, 0.5], [1, -2.5], [2.3, -2.5], [2.3, 2.5], [1, 2.5], [1, -0.5], [-1, 2.5], [-2.3, 2.5]]],
];
/** 折っても、180 度回しても重なる形 */
const BOTH: Shape[] = [
  ['長方形', [[-2.7, -1.4], [2.7, -1.4], [2.7, 1.4], [-2.7, 1.4]]],
  ['ひし形', [[-2.7, 0], [0, -1.6], [2.7, 0], [0, 1.6]]],
  ['正六角形', regular(6)],
];
/** どちらでも重ならない形 */
const NONE: Shape[] = [
  ['直角をはさむ辺の長さがちがう直角三角形', [[-2.6, -1.7], [2.6, -1.7], [-2.6, 1.6]]],
  ['直角が 2 つだけある台形', [[-2.4, -1.7], [2.6, -1.7], [0.7, 1.7], [-2.4, 1.7]]],
  ['2 本の長さがちがう L の形', [[-1.6, -2.6], [1.8, -2.6], [1.8, -1.2], [-0.2, -1.2], [-0.2, 2.6], [-1.6, 2.6]]],
];
/** 向きを変える。裏返すこともある */
const place = (r: Rand, [name, pts]: Shape): Shape => {
  const [k, m] = [r.int(0, 3), r.pick([1, -1])];
  let out = pts.map(([a, b]): P2 => [a * m, b]);
  for (let i = 0; i < k; i++) out = out.map(([a, b]): P2 => [-b, a]);
  return [name, out];
};
const draw = ([name, pts]: Shape) => <Geo w={170} max={150} box={[-3, -3, 3, 3]} label={name} items={[poly(pts, { c: 'blue', fill: 'blue' })]} />;

/** 対称の軸の数を問う形と、数え方 */
const AXES: [name: string, pts: P2[], n: number, why: string][] = [
  ['二等辺三角形', FOLD[0][1], 1, '等しい 2 つの辺が重なるように折る、1 本だけです。'],
  ['長方形', BOTH[0][1], 2, 'たての真ん中と、横の真ん中で折る 2 本です。対角線で折っても、重なりません。'],
  ['ひし形', BOTH[1][1], 2, '2 本の対角線が、どちらも対称の軸です。'],
  ['正三角形', regular(3), 3, '頂点と、向かい合う辺の真ん中を結ぶ線です。頂点の数だけあり、3 本です。'],
  ['正方形', regular(4, 45), 4, '対角線が 2 本と、向かい合う辺の真ん中を結ぶ線が 2 本です。$2 + 2 = 4$'],
  ['正五角形', regular(5), 5, '頂点と、向かい合う辺の真ん中を結ぶ線です。頂点の数だけあり、5 本です。'],
  ['正六角形', regular(6), 6, '向かい合う頂点を結ぶ線が 3 本と、向かい合う辺の真ん中を結ぶ線が 3 本です。$3 + 3 = 6$'],
  ['正八角形', regular(8), 8, '向かい合う頂点を結ぶ線が 4 本と、向かい合う辺の真ん中を結ぶ線が 4 本です。$4 + 4 = 8$'],
];

/** 方眼の左半分にかいた線 (青) と、右にかき足した線 (赤)。mark は対称の軸か、対称の中心 */
const half = (left: P2[], other: P2[], mark: Item[], label: string, w = 170) => (
  <Geo w={w} max={w === 340 ? 170 : 130} box={[0, 0, 8, 6]} label={label} items={[grid([0, 0, 8, 6]), ...mark, ...left.slice(1).map((p, i) => seg(left[i], p, { c: 'blue', w: 3 })), ...other.slice(1).map((p, i) => seg(other[i], p, { c: 'red', w: 3 }))]} />
);
const told = (ps: P2[]) => ps.map(([a, b]) => `(${a}, ${b})`).join('、');

export default [
  // 線対称か点対称の図形を、図から選ぶ
  (r) => {
    const fold = r.pick([true, false]);
    const right = r.pick([...(fold ? FOLD : TURN), ...BOTH]);
    const wrong = [...r.shuffle(fold ? TURN : FOLD).slice(0, 2), r.pick(NONE)];
    return look(`${fold ? '線対称' : '点対称'}な図形はどれ？`, [right, ...wrong].map((s) => draw(place(r, s))), fold ? '1 本の直線で折ると、両側がぴったり重なる図形が線対称です。ほかの 3 つは、どこで折っても重なりません。' : '1 つの点を中心に 180 度回すと、もとの形に重なる図形が点対称です。ほかの 3 つは、逆さにすると重なりません。');
  },
  // 対応する点を結ぶ線は、軸と垂直に交わり、軸までの長さが等しい
  (r) => {
    let [p, q] = [3, 5];
    do [p, q] = r.some(2, 2, 9); while (Math.min(p, q) < 0.4 * Math.max(p, q)); // 短すぎると、長さの字が軸をまたぐ
    const m = Math.max(p, q);
    const [hi, lo] = [m * 0.45, -m * 0.5];
    const [from, to, len, y] = r.pick<[string, string, number, number]>([['B', 'F', p, hi], ['C', 'E', q, lo]]);
    return num(`直線アイを対称の軸とする、線対称な図形です。線 ${from}${to} の長さと、線 ${from}${to} が軸と交わる角の大きさは？`, [len * 2, 90], `対応する点は、軸から同じ長さの所にあるので、$${len} × 2 = ${len * 2}$ cm。対応する点を結ぶ線は、対称の軸と垂直に交わるので、90 度です。`, {
      parts: [[`${from}${to}`, 'cm'], ['角', '度']],
      fig: <Geo box={[-m * 1.3, -m * 1.42, m * 1.3, m * 1.42]} max={260} label={`六角形 ABCDEF。頂点 A と D は、対称の軸アイの上にある。点 ${from} から軸までの長さは ${len} cm`} items={[
        poly([[0, m], [-p, hi], [-q, lo], [0, -m], [q, lo], [p, hi]], { c: 'blue', fill: 'blue' }),
        seg([0, m * 1.36], [0, -m * 1.36], { dash: true }),
        pt([0, m * 1.36], 'ア', { d: [12, -2], none: true }), pt([0, -m * 1.36], 'イ', { d: [12, 2], none: true }),
        seg([len, y], [0, y], { c: 'red' }), seg([-len, y], [0, y], { c: 'red', name: `${len} cm`, side: from === 'B' ? 1 : -1 }),
        ...([['A', 0, m, -12, 10], ['B', -p, hi, -10, 7], ['C', -q, lo, -10, -7], ['D', 0, -m, -12, -10], ['E', q, lo, 10, -7], ['F', p, hi, 10, 7]] as [string, number, number, number, number][]).map(([name, u, v, dx, dy]) => pt([u, v], name, { d: [dx, dy], c: 'blue' })),
      ]} />,
    });
  },
  // 対称の軸の数
  (r) => {
    const [name, pts, n, why] = r.pick(AXES);
    const [, turned] = place(r, [name, pts]);
    return num(`この${name}の対称の軸は、全部で何本？`, n, why, { unit: '本', fig: <Geo box={[-3, -3, 3, 3]} max={190} label={name} items={[poly(turned, { c: 'blue', fill: 'blue' })]} /> });
  },
  // 半分の図から、残りの半分をかく
  (r) => {
    const fold = r.pick([true, false]);
    let [a, b, y1, y2] = [0, 0, 0, 0];
    let ways: P2[][] = [];
    // 4 つの選択肢が、全部ちがう形になるまで選び直す
    for (let i = 0; i < 200; i++) {
      [a, b, y1, y2] = [r.int(0, 3), r.int(0, 3), r.int(4, 6), r.int(0, 2)];
      const mirror: P2[] = [[8 - a, y1], [8 - b, y2]];
      const turned: P2[] = [[8 - b, 6 - y2], [8 - a, 6 - y1]];
      const slid: P2[] = [[4 + a, y1], [4 + b, y2]];
      const off = (ps: P2[]): P2[] => [[ps[0][0] === 8 ? 7 : ps[0][0] + 1, ps[0][1]], ps[1]];
      ways = fold ? [mirror, turned, slid, off(mirror)] : [turned, mirror, slid, off(turned)];
      if (a !== b && a + b > 0 && new Set(ways.map((w) => JSON.stringify(w))).size === 4) break;
    }
    const left: P2[] = [[4, 6], [a, y1], [b, y2], [4, 0]];
    // 点 O の名前は、大きい図にだけ付ける (小さい図では、線に重なる)
    const mark = (name?: string): Item[] => (fold ? [seg([4, 6], [4, 0], { dash: true })] : [pt([4, 3], name, { d: [9, 10] })]);
    const say = (w: P2[]) => `右半分の線は、(4, 6) から ${told(w)} を通って (4, 0) まで`;
    return look(fold ? '青い線は、点線を対称の軸とする線対称な図形の左半分です。右半分をかき足した図は？' : '青い線は、点 O を対称の中心とする点対称な図形の左半分です。右半分をかき足した図は？', ways.map((w) => half(left, [[4, 6], ...w, [4, 0]], mark(), say(w))), fold
      ? `対応する点は、軸から同じ長さの所にあります。軸から左へ ${4 - a} ますの頂点は、同じ高さで、右へ ${4 - a} ますの所に来ます。`
      : `対応する点は、点 O をはさんで反対側の、同じ長さの所にあります。O から左へ ${4 - a} ます、上へ ${y1 - 3} ますの頂点は、右へ ${4 - a} ます、下へ ${y1 - 3} ますの所に来ます。`, { fig: half(left, [], mark('O'), `方眼の左半分に、(4, 6) から ${told(left.slice(1, 3))} を通って (4, 0) までの線。${fold ? '対称の軸は、横が 4 のたての直線' : '対称の中心 O は (4, 3)'}`, 340) });
  },
  // 四角形と正多角形を、2 つの見方で分ける
  (r) => {
    const both = ['長方形', 'ひし形', '正方形', '正六角形', '正八角形', '円'];
    const line = ['正三角形', '正五角形', '二等辺三角形'];
    const kind = r.pick(['両方', '両方', '線だけ', '点だけ']);
    const [b, l] = [r.pick(both), r.pick(line)];
    if (kind === '両方') return pick('線対称でも、点対称でもある図形は？', [b, l, '平行四辺形'], `${b}は、折っても、180 度回しても重なります。${l}は 180 度回すと重ならず、平行四辺形は、折っても重ならないものがあります。`);
    if (kind === '線だけ') return pick('線対称だが、点対称ではない図形は？', [l, b, '平行四辺形'], `${l}は、折ると重なりますが、180 度回すと逆さになって重なりません。`);
    return pick('いつも点対称だが、線対称とは限らない図形は？', ['平行四辺形', b, l], '平行四辺形は、対角線の交わる点を中心に 180 度回すと重なります。折って重なるのは、長方形やひし形のときだけです。');
  },
] satisfies Drill;
