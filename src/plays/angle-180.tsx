import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { ang, Geo, poly, pt, seg } from '../lib/shapes';

const HIGH = 5.4;
const TOP: P2 = [0, HIGH];
/** 頂点の真下から、底辺の端までの長さ */
const reach = (deg: number) => HIGH / Math.tan((deg * Math.PI) / 180);

export default play({
  sliders: [
    { key: 'a', name: '左下の角', min: 35, max: 80, step: 5, start: 50, unit: '度' },
    { key: 'b', name: '右下の角', min: 35, max: 80, step: 5, start: 65, unit: '度' },
  ],
  draw: ({ a, b }) => {
    const [L, R]: P2[] = [[-reach(a), 0], [reach(b), 0]];
    return (
      <Geo box={[-8, -0.4, 8, 6]} label={`三角形。左下の角が ${a} 度、右下の角が ${b} 度、上の角が ${180 - a - b} 度。上の頂点を通って、底辺と平行な直線が引いてある。その線の所に、${a} 度、${180 - a - b} 度、${b} 度の角が並ぶ`} items={[
        poly([L, R, TOP], { fill: 'blue', c: 'ink' }),
        seg([-8, HIGH], [8, HIGH], { c: 'soft', w: 1.6 }),
        seg([-8, 0], [8, 0], { c: 'soft', w: 1.6 }),
        ang(R, L, TOP, { c: 'blue', n: 1 }), pt(L, `${a}°`, { none: true, d: [-4, -15] }),
        ang([-8, HIGH], TOP, L, { name: `${a}°`, c: 'blue', n: 1 }),
        ang(L, R, TOP, { c: 'green', n: 2 }), pt(R, `${b}°`, { none: true, d: [4, -15] }),
        ang([8, HIGH], TOP, R, { name: `${b}°`, c: 'green', n: 2 }),
        ang(L, TOP, R, { name: `${180 - a - b}°`, c: 'red', n: 3 }),
      ]} />
    );
  },
  say: ({ a, b }) => `平行な線の所に、左下と同じ ${a} 度と、右下と同じ ${b} 度が並びます。上の角と合わせると一直線で、$${a} + ${180 - a - b} + ${b} = 180$ 度です。`,
});
