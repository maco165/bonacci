import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill, type Rand } from '../lib/drill';
import { Geo, grid, poly, right, seg } from '../lib/shapes';
import { C, r1, Svg } from '../lib/svg';

/** 囲まれた形、1 か所が開いた線、1 本が曲がった線 */
type Flaw = 'none' | 'open' | 'curve';
const LINES = { none: '本の直線で囲まれた形', open: '本の直線。端が 1 か所、つながっていない', curve: '本の線で囲まれた形。1 本が曲がっている' };
const Form = ({ pts, flaw }: { pts: P2[]; flaw: Flaw }) => {
  const [a, z] = [pts[0], pts[pts.length - 1]];
  const last = flaw === 'open' ? `L${r1(z[0] + (a[0] - z[0]) * 0.78)} ${r1(z[1] + (a[1] - z[1]) * 0.78)}` : flaw === 'curve' ? `Q${r1((a[0] + z[0]) / 2 + (a[1] - z[1]) * 0.36)} ${r1((a[1] + z[1]) / 2 - (a[0] - z[0]) * 0.36)} ${a[0]} ${a[1]}` : 'z';
  return <Svg w={160} h={120} label={`${pts.length} ${LINES[flaw]}`}><path d={`M${pts.map((p) => p.join(' ')).join('L')}${last}`} fill="none" stroke={C.blue} stroke-width="3" stroke-linejoin="round" stroke-linecap="round" /></Svg>;
};
/** 三角形と四角形。時計回りの頂点。端を動かして、毎回ちがう形にする */
const tri = (r: Rand): P2[] => [[r.int(20, 34), r.int(88, 104)], [r.int(40, 110), r.int(14, 26)], [r.int(122, 142), r.int(76, 102)]];
const quad = (r: Rand): P2[] => [[r.int(22, 34), r.int(90, 104)], [r.int(26, 52), r.int(16, 32)], [r.int(104, 130), r.int(14, 34)], [r.int(118, 142), r.int(86, 104)]];

/** 方眼の上の形 */
const OnGrid = ({ pts, label }: { pts: P2[]; label: string }) => <Geo box={[0, 0, 6, 5]} w={210} max={180} label={label} items={[grid([0, 0, 6, 5]), poly(pts, { c: 'blue', fill: 'blue', w: 2.500 })]} />;
const say = (what: string, pts: P2[]) => `方眼の上の${what}。頂点は、左下から数えて、${pts.map(([x, y]) => `右へ ${x} と上へ ${y}`).join('、')}`;
/** 左の端を x だけずらす。flip なら左右を逆にする */
const move = (r: Rand, pts: P2[]): P2[] => {
  const wide = Math.max(...pts.map((p) => p[0]));
  const flip = r.int(0, 1) === 1;
  const dx = r.int(0, 6 - wide);
  return pts.map(([x, y]) => [(flip ? wide - x : x) + dx, y]);
};
const KINDS = {
  長方形: { right: (r: Rand): P2[] => { const [w, h] = r.pick([[5, 2], [4, 3], [5, 3], [3, 2], [4, 1], [2, 4], [3, 5]]); return [[0, 0], [w, 0], [w, h], [0, h]]; }, wrong: [[[0, 0], [4, 0], [5, 3], [1, 3]], [[0, 0], [5, 0], [4, 3], [1, 3]], [[0, 0], [5, 0], [3, 3], [0, 3]]], why: '長方形は、4 つのかどが全部直角の四角形です。方眼の線にそって、かどを確かめます。' },
  正方形: { right: (r: Rand): P2[] => r.pick<P2[]>([[[0, 0], [3, 0], [3, 3], [0, 3]], [[0, 0], [4, 0], [4, 4], [0, 4]], [[0, 0], [2, 0], [2, 2], [0, 2]], [[2, 0], [4, 2], [2, 4], [0, 2]], [[1, 0], [4, 1], [3, 4], [0, 3]]]), wrong: [[[0, 0], [4, 0], [4, 3], [0, 3]], [[2, 0], [4, 1], [2, 2], [0, 1]], [[0, 0], [3, 0], [4, 3], [1, 3]]], why: '正方形は、4 つのかどが全部直角で、4 つの辺の長さも全部同じ四角形です。' },
  直角三角形: { right: (r: Rand): P2[] => { const [w, h] = r.pick([[4, 3], [5, 2], [3, 4], [2, 4], [5, 3], [3, 3]]); return [[0, 0], [w, 0], [0, h]]; }, wrong: [[[0, 0], [4, 0], [2, 4]], [[0, 0], [3, 0], [5, 3]], [[0, 0], [5, 0], [2, 4]]], why: '直角三角形は、かどの 1 つが直角の三角形です。方眼の線にそって、かどを確かめます。' },
} as const;

type Cutting = { pts: P2[]; cut: [P2, P2]; what: string };
const CutFig = ({ pts, cut, what }: Cutting) => <Geo box={[0, 0, 8, 5]} max={170} label={what} items={[poly(pts, { c: 'blue', fill: 'blue' }), seg(cut[0], cut[1], { c: 'red', dash: true, w: 2.500 })]} />;
const box = (w: number, h: number): P2[] => [[0.5, 0], [0.5 + w, 0], [0.5 + w, h], [0.5, h]];

export default [
  (r) => {
    const name = r.pick(['三角形', '四角形']);
    const [mine, other] = name === '三角形' ? [tri, quad] : [quad, tri];
    return look(`${name}は、どれ？`, [<Form pts={mine(r)} flaw="none" />, <Form pts={mine(r)} flaw="open" />, <Form pts={mine(r)} flaw="curve" />, <Form pts={other(r)} flaw="none" />], `${name}は、${name === '三角形' ? 3 : 4} 本の直線で囲まれた形です。線が開いていたり、曲がっていたりすると、${name}とはいいません。`);
  },
  (r) => {
    const name = r.pick(['長方形', '正方形', '直角三角形'] as const);
    const kind = KINDS[name];
    const what = name === '直角三角形' ? '三角形' : '四角形';
    return look(`${name}は、どれ？`, [kind.right(r), ...kind.wrong].map((pts) => { const now = move(r, pts.map(([x, y]): P2 => [x, y])); return <OnGrid pts={now} label={say(what, now)} />; }), kind.why);
  },
  (r) => {
    const [a, b] = r.some(2, 2, 9).sort((p, q) => p - q);
    const k = Math.min(7 / b, 4 / a);
    const [w, h] = [b * k, a * k];
    return num(`たて ${a} cm、横 ${b} cm の長方形です。まわりの長さは？`, (a + b) * 2, `向かい合う辺は、同じ長さです。4 つの辺を足して、$${a} + ${b} + ${a} + ${b} = ${(a + b) * 2}$`, { unit: 'cm', fig: <Geo box={[-1.200, -0.500, 7.200, 4]} max={180} label={`たて ${a} cm、横 ${b} cm の長方形`} items={[poly([[0, 0], [w, 0], [w, h], [0, h]], { c: 'blue', fill: 'blue' }), seg([0, 0], [w, 0], { c: 'blue', name: `${b} cm` }), seg([0, h], [0, 0], { c: 'blue', name: `${a} cm` }), right([w, 0], [0, 0], [0, h])]} /> });
  },
  (r) => {
    const s = r.int(2, 4);
    const w = r.int(5, 7);
    const top = r.pick([2, 3, 5, 6]);
    const two = (a: string) => `${a}が 2 つ`;
    const [fig, opts, why] = r.pick<[Cutting, string[], string]>([
      [{ pts: box(w, s), cut: [[0.5, 0], [0.5 + w, s]], what: '長方形と、向かい合う頂点を結ぶ点線' }, [two('直角三角形'), two('正方形'), '三角形と四角形'], '切ったどちらの形にも、長方形の直角のかどが 1 つずつ残ります。だから、直角三角形が 2 つできます。'],
      [{ pts: box(4, 4), cut: [[0.5, 4], [4.500, 0]], what: '正方形と、向かい合う頂点を結ぶ点線' }, [two('直角三角形'), two('長方形'), '三角形と四角形'], '切ったどちらの形にも、正方形の直角のかどが 1 つずつ残ります。だから、直角三角形が 2 つできます。'],
      [{ pts: box(4, 4), cut: [[2.500, 0], [2.500, 4]], what: '正方形と、真ん中をたてに通る点線' }, [two('長方形'), two('直角三角形'), '三角形と四角形'], 'かどは全部直角のままで、横だけが半分の長さになります。だから、長方形が 2 つできます。'],
      [{ pts: [[0.5, 0], [7.500, 0], [top, 4.500]], cut: [[top, 4.500], [4, 0]], what: '三角形と、上の頂点から下の辺の途中へ引いた点線' }, [two('三角形'), two('四角形'), '三角形と四角形'], '点線は、頂点を通っています。左にも右にも、直線が 3 本ずつの形が残るので、三角形が 2 つです。'],
      [{ pts: [[0.5, 0], [7.500, 0], [top, 4.500]], cut: [[(0.5 + top) / 2, 2.250], [(7.500 + top) / 2, 2.250]], what: '三角形と、左右の辺の途中どうしを結ぶ点線' }, ['三角形と四角形', two('三角形'), two('四角形')], '上には、直線が 3 本の三角形が残ります。下は直線が 4 本になるので、四角形です。'],
    ]);
    return pick('赤い点線で切ると、どんな形ができる？', opts, why, { fig: <CutFig {...fig} /> });
  },
  // まわりの長さから、辺の長さへ戻る
  (r) => {
    if (r.int(0, 1)) {
      const s = r.int(2, 9);
      return num(`まわりの長さが ${s * 4} cm の正方形があります。1 つの辺は何 cm？`, s, `4 つの辺は、全部同じ長さです。同じ数を 4 つ足して ${s * 4} になるのは、$${s} × 4 = ${s * 4}$ なので、${s} cm です。`, { unit: 'cm' });
    }
    const [a, b] = r.some(2, 2, 8);
    return num(`まわりの長さが ${(a + b) * 2} cm の長方形があります。たては ${a} cm です。横は何 cm？`, b, `たて 2 つ分は $${a} + ${a} = ${a * 2}$ cm です。残りの $${(a + b) * 2} − ${a * 2} = ${b * 2}$ cm が、横 2 つ分です。$${b} + ${b} = ${b * 2}$ なので、横は ${b} cm です。`, { unit: 'cm' });
  },
] satisfies Drill;
