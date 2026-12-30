import { n, num, type Drill } from '../lib/drill';
import type { P2 } from '../lib/charts';
import { Geo, poly, right, seg, txt } from '../lib/shapes';

/** 両はしに矢じりの付いた、長さの線。真ん中の字の所は、gap ずつ空ける */
const span = (a: P2, b: P2, name: string, gap: number) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (d: number): P2 => [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len];
  return [seg(at(len / 2 - gap), a, { arrow: true, w: 1.200 }), seg(at(len / 2 + gap), b, { arrow: true, w: 1.200 }), txt(at(len / 2), name)];
};

export default [
  (r) => {
    const [b, h] = [r.int(7, 12), r.pick([4, 6, 8])];
    const top = r.int(1, b - 1);
    return num('三角形の面積は？', (b * h) / 2, `底辺 × 高さ ÷ 2 で求めます。$${b} × ${h} ÷ 2 = ${(b * h) / 2}$`, {
      unit: 'cm²',
      fig: <Geo box={[0, 0, b, h]} label={`底辺 ${b} cm、高さ ${h} cm の三角形`} items={[poly([[0, 0], [b, 0], [top, h]], { c: 'blue', fill: 'blue' }), seg([top, h], [top, 0], { dash: true, name: `${h} cm`, side: top * 2 < b ? -1 : 1 }), right([b, 0], [top, 0], [top, h]), seg([0, 0], [b, 0], { c: 'blue', name: `${b} cm` })]} />,
    });
  },
  // 斜めの辺の長さも見せて、高さを選ばせる
  (r) => {
    const [side, h, slide] = r.pick([[5, 4, 3], [10, 8, 6], [5, 3, 4], [13, 12, 5]]);
    const b = r.int(7, 12, [side]);
    return num('平行四辺形の面積は？', b * h, `底辺 × 高さ です。高さは、底辺と垂直な ${h} cm。斜めの ${side} cm は使いません。$${b} × ${h} = ${b * h}$`, {
      unit: 'cm²',
      fig: <Geo box={[0, 0, b + slide, h]} max={200} label={`底辺 ${b} cm、高さ ${h} cm、斜めの辺 ${side} cm の平行四辺形`} items={[poly([[0, 0], [b, 0], [b + slide, h], [slide, h]], { c: 'blue', fill: 'blue' }), seg([slide, h], [slide, 0], { dash: true, name: `${h} cm`, side: -1 }), right([b, 0], [slide, 0], [slide, h]), seg([0, 0], [b, 0], { c: 'blue', name: `${b} cm` }), seg([0, 0], [slide, h], { c: 'blue', name: `${side} cm`, side: -1 })]} />,
    });
  },
  (r) => {
    const [a, h] = [r.int(3, 6), r.pick([2, 4, 6])];
    const b = a + r.int(2, 6);
    return num('台形の面積は？', ((a + b) * h) / 2, `(上底 + 下底) × 高さ ÷ 2 で求めます。$(${a} + ${b}) × ${h} ÷ 2 = ${((a + b) * h) / 2}$`, {
      unit: 'cm²',
      fig: <Geo box={[0, 0, b, h]} max={200} label={`上底 ${a} cm、下底 ${b} cm、高さ ${h} cm の台形`} items={[poly([[0, 0], [b, 0], [a + 1, h], [1, h]], { c: 'blue', fill: 'blue' }), seg([1, h], [1, 0], { dash: true, name: `${h} cm`, side: -1 }), right([b, 0], [1, 0], [1, h]), seg([1, h], [a + 1, h], { c: 'blue', name: `${a} cm`, side: -1 }), seg([0, 0], [b, 0], { c: 'blue', name: `${b} cm` })]} />,
    });
  },
  (r) => {
    const [p, q] = [r.pick([4, 6, 8]), r.int(5, 12)];
    return num('ひし形の面積は？', (p * q) / 2, `対角線 × 対角線 ÷ 2 で求めます。まわりを囲む長方形の半分です。$${p} × ${q} ÷ 2 = ${(p * q) / 2}$`, {
      unit: 'cm²',
      fig: <Geo box={[0, -1.2, q + 1.2, p]} max={220} label={`対角線が ${p} cm と ${q} cm のひし形`} items={[poly([[0, p / 2], [q / 2, 0], [q, p / 2], [q / 2, p]], { c: 'blue', fill: 'blue' }), seg([0, p / 2], [q, p / 2], { dash: true }), seg([q / 2, p], [q / 2, 0], { dash: true }), right([q, p / 2], [q / 2, p / 2], [q / 2, p]), ...span([0, -1.2], [q, -1.2], `${q} cm`, 1.2), ...span([q + 1.2, 0], [q + 1.2, p], `${p} cm`, 0.6)]} />,
    });
  },
  // 面積から、高さへ戻る
  (r) => {
    const [b, h] = [r.pick([4, 6, 8, 10, 12]), r.int(3, 9)];
    const s = (b * h) / 2;
    return num(`底辺が ${b} cm で、面積が ${s} cm² の三角形があります。高さは？`, h, `面積を 2 倍すると、底辺 × 高さになります。$${s} × 2 ÷ ${b} = ${n(h)}$`, { unit: 'cm' });
  },
] satisfies Drill;
