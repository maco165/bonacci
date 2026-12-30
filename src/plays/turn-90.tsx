import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { arc, circ, Geo, grid, poly, pt, seg, txt } from '../lib/shapes';
import { range } from '../lib/svg';

const O: P2 = [0, 0];
/** i を k 回掛けた点。(a, b) は (−b, a) に変わる */
const turn = ([a, b]: P2, k: number): P2 => (k ? turn([-b, a], k - 1) : [a, b]);
const [LONG, FROM] = [Math.hypot(3, 2), (Math.atan2(2, 3) * 180) / Math.PI];
const NAMES = ['3 + 2i', '−2 + 3i', '−3 − 2i', '2 − 3i', '3 + 2i'];
const SAY = [
  '$z = 3 + 2i$ です。原点から、右へ 3 (青)、上へ 2 (緑) 進んだ所にあります。',
  '$i$ を 1 回掛けると $−2 + 3i$ です。青は右向きから上向きへ、緑は上向きから左向きへ、どちらも 90° 回りました。',
  '2 回掛けると $−3 − 2i$ で、原点の反対側に来ます。$i^2 = −1$ なので、−1 を掛けたのと同じです。',
  '3 回掛けると $2 − 3i$ です。はじめから 270° 回りました。',
  '4 回掛けると、1 周してもとの $3 + 2i$ にもどります。$i^4 = 1$ だからです。',
];

export default play({
  sliders: [{ key: 'k', name: '$i$ を掛けた回数', min: 0, max: 4, start: 1, unit: '回' }],
  draw: ({ k }) => {
    const [z, corner] = [turn([3, 2], k), turn([3, 0], k)];
    return (
      <Geo box={[-5.4, -3.7, 5.4, 4.6]} max={240} label={`複素数平面。原点から青い矢印で 3、そこから直角に緑の矢印で 2 進んだ所に、点 ${NAMES[k]} がある。はじめの点 3 + 2i から、左まわりに ${k * 90}° 回っている`} items={[
        grid([-5, -3, 5, 3]), seg([-5.4, 0], [5.4, 0], { w: 1.3, arrow: true }), seg([0, -3.7], [0, 4.6], { w: 1.3, arrow: true }),
        txt([4.8, 0.45], '実軸', { size: 12 }), txt([0.95, 4.35], '虚軸', { size: 12 }), txt([k === 2 ? 0.35 : -0.35, -0.42], '$O$', { size: 13 }),
        txt([1, -0.45], '1', { size: 13 }), txt([k === 1 ? 0.32 : -0.32, 1], '$i$', { size: 13 }),
        poly([O, corner, z], { fill: 'gold', w: 0 }),
        k === 4 ? circ(O, LONG, { c: 'gold', dash: true, w: 1.8 }) : k > 0 && arc(O, LONG, FROM, FROM + k * 90, { c: 'gold', dash: true, w: 1.8 }),
        ...range(0, k - 1).map((j) => pt(turn([3, 2], j), undefined, { c: 'soft', open: true })),
        seg(O, z, { c: 'red', w: 1.8 }), seg(O, corner, { c: 'blue', w: 3.4, arrow: true }), seg(corner, z, { c: 'green', w: 3.4, arrow: true }),
        pt(z, `$${NAMES[k]}$`, { c: 'red', d: [z[0] > 0 ? 9 : -9, z[1] > 0 ? 9 : -9] }),
      ]} />
    );
  },
  say: ({ k }) => SAY[k],
});
