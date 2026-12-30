import { look, num, pick, type Drill, type Rand } from '../lib/drill';
import { arc, circ, Geo, grid, poly, polar, pt, seg } from '../lib/shapes';
import type { P2 } from '../lib/charts';

type Three = [base: number, left: number, right: number];

/** 3 つの辺から、三角形の頂点を決める。base が下の辺 */
const corners = ([base, left, right]: Three): [P2, P2, P2] => {
  const x = (base * base + left * left - right * right) / (2 * base);
  return [[0, 0], [base, 0], [x, Math.sqrt(left * left - x * x)]];
};

/** 辺の長さを書いた三角形。names を渡すと、長さの代わりにその字を書く */
function Tri({ sides, names }: { sides: Three; names?: string[] }) {
  const [a, b, c] = corners(sides);
  const s = names ?? sides.map((v) => `${v} cm`);
  return <Geo box={[Math.min(0, c[0]) - 1, 0, Math.max(sides[0], c[0]) + 1, c[1]]} max={170} label={`三角形。下の辺が ${s[0]}、左の辺が ${s[1]}、右の辺が ${s[2]}`} items={[poly([a, b, c], { c: 'blue', fill: 'blue' }), seg(a, b, { name: s[0], c: 'blue' }), seg(a, c, { name: s[1], c: 'blue', side: -1 }), seg(c, b, { name: s[2], c: 'blue', side: -1 })]} />;
}

/** 方眼にかいた三角形。頂点は左の端から top ます右、高さ high ます */
const OnGrid = ({ base, top, high }: { base: number; top: number; high: number }) => <Geo w={170} max={150} box={[0, 0, 7, 6]} label={`方眼の三角形。下の辺は ${base} ます、上の頂点は左の端から ${top} ます右で、${high} ます上`} items={[grid([0, 0, 7, 6]), poly([[0.5, 0.5], [0.5 + base, 0.5], [0.5 + top, 0.5 + high]], { c: 'blue', fill: 'blue' })]} />;
/** 方眼の三角形で、長さの近い辺があるか。見分けにくい形を、まちがいの選択肢から外す */
const near = (base: number, top: number, high: number) => { const [a, b, c] = [base, Math.hypot(top, high), Math.hypot(base - top, high)]; return Math.min(Math.abs(a - b), Math.abs(b - c), Math.abs(a - c)) < 0.4; };
const UNEVEN = [2, 3, 4, 5, 6].flatMap((base) => [0, 1, 2, 3, 4, 5, 6].flatMap((top) => [2, 3, 4, 5].map((high): Three => [base, top, high]))).filter(([base, top, high]) => top <= base && !near(base, top, high));

/** 角。turn は開き具合で、直角が 10。size は辺の長さ */
const Corner = ({ turn, size }: { turn: number; size: number }) => <Geo w={170} max={150} box={[-0.4, -0.4, 4.4, 3.4]} label={`角。辺は${size > 2.8 ? '長い' : '短い'}。開き具合は、直角の ${turn / 10} 倍`} items={[seg(polar([0, 0], size, turn * 9 + 4), [0, 0], { c: 'blue', w: 3 }), seg([0, 0], polar([0, 0], size, 4), { c: 'blue', w: 3 }), arc([0, 0], 0.7, 4, turn * 9 + 4, { c: 'red' })]} />;

/** 二等辺三角形の 3 辺。下の辺だけが、ほかの 2 つとちがう */
const trio = (r: Rand): Three => { const v = r.int(4, 9); return [r.int(3, Math.min(9, v * 2 - 2), [v]), v, v]; };

export default [
  // 辺の長さから、三角形の名前を決める
  (r) => {
    const kind = r.int(0, 2);
    const names = ['二等辺三角形', '正三角形', 'どちらでもない'];
    const [v, x] = [r.int(4, 9), r.int(6, 8)];
    const sides = (kind === 0 ? r.shuffle(trio(r)) : kind === 1 ? [v, v, v] : r.shuffle([x + r.int(1, 2), x, x - 1])) as Three;
    const why = ['2 つの辺が等しい三角形を、二等辺三角形といいます', '3 つの辺が全部等しい三角形を、正三角形といいます', '等しい辺が 1 組もないので、どちらでもありません'][kind];
    return pick(`3 つの辺が ${[sides[1], sides[2], sides[0]].join(' cm、')} cm の三角形に、いちばん合う名前は？`, names, `${why}。`, { keep: kind, fig: <Tri sides={sides} /> });
  },
  // まわりの長さから、残りの辺を出す
  (r) => {
    if (r.int(1, 3) === 1) {
      const v = r.int(4, 12);
      return num(`正三角形のまわりの長さは ${v * 3} cm です。1 つの辺は何 cm？`, v, `正三角形は、3 つの辺が全部同じ長さです。$${v * 3} ÷ 3 = ${v}$`, { unit: 'cm' });
    }
    const [base, v] = trio(r);
    return num(`まわりの長さが ${v * 2 + base} cm の二等辺三角形です。□ は何 cm？`, base, `左右の辺が等しく、どちらも ${v} cm です。2 つ分の $${v} × 2 = ${v * 2}$ をまわりの長さから引いて、$${v * 2 + base} − ${v * 2} = ${base}$`, { unit: 'cm', fig: <Tri sides={[base, v, v]} names={['□', `${v} cm`, `${v} cm`]} /> });
  },
  // 図から、二等辺三角形を選ぶ
  (r) => {
    const half = r.int(1, 3);
    const shapes: Three[] = [[half * 2, half, r.int(3, 5)], ...r.shuffle(UNEVEN).slice(0, 3)];
    return look('二等辺三角形は？', shapes.map(([base, top, high]) => <OnGrid key={`${base}-${top}-${high}`} base={base} top={top} high={high} />), '上の頂点が、下の辺の真ん中の上にあります。真ん中で折るとぴったり重なるので、左右の辺が同じ長さです。');
  },
  // 円の半径でできる三角形
  (r) => {
    const v = r.int(4, 9);
    const chord = r.int(Math.ceil(v * 0.7), v + 3);
    const turn = (Math.asin(chord / 2 / v) * 180) / Math.PI;
    const [b, c] = [polar([0, 0], v, 270 - turn), polar([0, 0], v, 270 + turn)];
    return num(`アは円の中心、イとウは円のまわりの点です。円の半径は ${v} cm です。三角形アイウのまわりの長さは何 cm？`, v * 2 + chord, `アイとアウは、どちらも円の半径で ${v} cm です。$${v} + ${v} + ${chord} = ${v * 2 + chord}$`, { unit: 'cm', fig: <Geo box={[-v, -v, v, v]} max={210} label={`円の中心アと、円のまわりの点イ、ウを結んだ三角形。イからウまでは ${chord} cm`} items={[circ([0, 0], v), poly([[0, 0], b, c], { c: 'blue', fill: 'blue' }), seg(b, c, { name: `${chord} cm`, c: 'blue', side: -1, gap: 13 }), pt([0, 0], 'ア', { c: 'red' }), pt(b, 'イ', { d: [-11, -6] }), pt(c, 'ウ', { d: [11, -6] })]} /> });
  },
  // 角の大きさ
  (r) => {
    if (r.pick([true, false])) {
      const big = r.int(7, 10);
      const sizes = r.shuffle([2.2, 2.2, 3.6, 3.6]);
      return look('いちばん大きい角は？', [big, ...r.some(3, 2, big - 2)].map((turn, i) => <Corner key={turn} turn={turn} size={sizes[i]} />), '角の大きさは、辺の長さではなく、開き具合で決まります。いちばん広く開いている角が、いちばん大きい角です。');
    }
    const [base, v] = trio(r);
    const names = r.shuffle(['ア', 'イ', 'ウ']);
    const [a, b, c] = corners([base, v, v]);
    return pick(`二等辺三角形です。角${names[0]}と同じ大きさの角は？`, [`角${names[1]}`, `角${names[2]}`, 'どちらともちがう'], `等しい 2 つの辺が重なるように折ると、角${names[0]}と角${names[1]}がぴったり重なります。`, { fig: <Geo box={[-0.5, 0, base + 0.5, c[1] + 0.7]} max={190} label={`二等辺三角形。左下が角${names[0]}、右下が角${names[1]}、上が角${names[2]}。左の辺と右の辺はどちらも ${v} cm、下の辺は ${base} cm`} items={[poly([a, b, c], { c: 'blue', fill: 'blue' }), seg(a, c, { name: `${v} cm`, c: 'blue', side: -1 }), seg(c, b, { name: `${v} cm`, c: 'blue', side: -1 }), pt(a, names[0], { d: [-12, -4], none: true }), pt(b, names[1], { d: [12, -4], none: true }), pt(c, names[2], { none: true })]} /> });
  },
] satisfies Drill;
