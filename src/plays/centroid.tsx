import type { P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { Geo, poly, pt, seg, txt } from '../lib/shapes';

const [WIDE, TALL] = [12, 8];
const mean = (...ps: P2[]): P2 => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

/** 3 本の中線と、できる 6 つの小さい三角形。BC の長さは 12 */
export default play({
  sliders: [
    { key: 'x', name: 'A の左右の位置', min: 1, max: 11, start: 4 },
    { key: 'h', name: 'A の高さ', min: 4, max: TALL, start: 7 },
  ],
  draw: ({ x, h }) => {
    const [A, B, C]: P2[] = [[x, h], [0, 0], [WIDE, 0]];
    const [M, N, L, G] = [mean(B, C), mean(C, A), mean(A, B), mean(A, B, C)];
    return (
      <Geo box={[0, 0, WIDE, TALL]} max={236} label={`三角形 ABC を、3 本の中線で 6 つに分けた図。重心 G から見て、A 側の三角形 ABG は 2 つ分、三角形 GBM は 1 つ分`} items={[
        poly([A, B, G], { c: 'blue', fill: 'blue' }), poly([G, B, M], { c: 'red', fill: 'red' }), poly([A, B, C], { c: 'ink' }),
        seg(B, N, { c: 'soft', w: 1.5 }), seg(C, L, { c: 'soft', w: 1.5 }), seg(A, G, { c: 'blue', w: 4 }), seg(G, M, { c: 'red', w: 4 }),
        txt(mean(A, L, G), '1', { c: 'blue', bold: true }), txt(mean(L, B, G), '1', { c: 'blue', bold: true }), txt(mean(G, B, M), '1', { c: 'red', bold: true }),
        pt(G, 'G', { d: [9, 9] }), pt(A, 'A', { none: true, d: [0, 12] }), pt(B, 'B', { none: true, d: [-10, -6] }), pt(C, 'C', { none: true, d: [10, -6] }), pt(M, 'M', { none: true, d: [0, -13] }),
      ]} />
    );
  },
  say: ({ h }) => `6 つの三角形は、どれも面積が ${n((WIDE * h) / 12)} です。△ABG は 2 つ分、△GBM は 1 つ分なので、**AG : GM = 2 : 1** になります。`,
});
