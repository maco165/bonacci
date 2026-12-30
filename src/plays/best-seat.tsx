import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { ang, arc, circ, Geo, polar, poly, pt, seg, type Item } from '../lib/shapes';

const O: P2 = [0, 0];
const R = 3;
const at = (deg: number) => polar(O, R, deg);
/** 舞台の両端。弧 AB の中心角は 100° */
const [A, B] = [at(220), at(320)];
const dot = (deg: number, name: string): Item => { const [x, y] = polar(O, 15, deg); return pt(at(deg), name, { d: [x, y] }); };
const wide = (deg: number) => (deg >= 20 ? `${deg}°` : undefined); // せまい角には、字を書かない
/** O の字を置く向き。PA・PB・OP の線に重ならない側 */
const aside = (t: number) => (Math.abs(t) < 50 ? (t > 0 ? 155 : 25) + t / 2 : t > 0 ? 25 : 155);

export default play({
  switches: [{ key: 's', name: '見せるもの', opts: ['角だけ', '中心と結ぶ'] }],
  sliders: [{ key: 't', name: '点 P の、真上からのずれ', min: -70, max: 70, step: 10, start: 20, unit: '°' }],
  draw: ({ s, t }) => {
    const P = at(90 + t);
    const K = at(270 + t); // P から中心を通って、反対側に出た所
    const [a, b] = [Math.abs(50 + t), Math.abs(50 - t)]; // O の所の角。0 のときは、PA か PB が直径
    return (
      <Geo box={[-R - 0.3, -R - 0.3, R + 0.3, R + 0.3]} max={236} label={`円周の上の点 P から、弧 AB の両端を見る図。∠APB は 50°、中心角 ∠AOB は 100°${s ? '。P と中心 O を結ぶと、二等辺三角形が 2 つできる' : ''}`} items={[
        circ(O, R, { c: 'soft' }), arc(O, R, 220, 320, { c: 'gold', w: 5 }),
        ...(s ? [
          a > 0 && poly([O, P, A], { c: 'blue', fill: 'blue' }), b > 0 && poly([O, P, B], { c: 'red', fill: 'red' }), seg(P, K, { dash: true }),
          a > 0 && ang(A, O, K, { c: 'blue', name: wide(a) }), b > 0 && ang(K, O, B, { c: 'red', n: 2, name: wide(b) }),
        ] : [seg(O, A, { c: 'soft', dash: true }), seg(O, B, { c: 'soft', dash: true }), ang(A, O, B, { name: '100°' })]),
        seg(P, A, { w: 2.6 }), seg(P, B, { w: 2.6 }), !s && ang(A, P, B, { name: '50°' }),
        pt(O, '$O$', { d: polar(O, 14, aside(t)) }), dot(220, 'A'), dot(320, 'B'), dot(90 + t, 'P'),
      ]} />
    );
  },
  say: ({ s, t }) => {
    if (!s) return `P が真上${t ? `から${t > 0 ? '左' : '右'}へ ${Math.abs(t)}° の所` : ''}にあるとき、$∠APB$ は **50°** です。弧 AB に対する中心角 100° の、半分です。`;
    const [a, b] = [Math.abs(50 + t), Math.abs(50 - t)];
    const [big, small] = [Math.max(a, b), Math.min(a, b)];
    if (!small) return `P${t > 0 ? 'B' : 'A'} が直径になりました。二等辺三角形 1 つだけで考えられて、100° の半分の **50°** です。`;
    if (Math.abs(t) < 50) return `青と赤の二等辺三角形で、P の所の角は ${a / 2}° と ${b / 2}° です。合わせて **50°** で、O の所の ${a}° と ${b}° の半分です。`;
    return `中心 O が、$∠APB$ の外に出ました。${big / 2}° から ${small / 2}° を引いて、やはり **50°** です。O の所でも、$${big} − ${small} = 100$ です。`;
  },
});
