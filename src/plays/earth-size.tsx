import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { arc, Geo, polar, pt, seg, txt } from '../lib/shapes';
import { num } from '../lib/svg';

/** 360 を割り切る角。7.2° は、エラトステネスが測った角 */
const ANGLES = [7.2, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45];
const [R, O]: [number, P2] = [3, [0, 0]];

export default play({
  sliders: [{ key: 'k', name: '影の角', min: 0, max: ANGLES.length - 1, start: 7, fmt: (k) => `${num(ANGLES[k])}°` }],
  draw: ({ k }) => {
    const deg = ANGLES[k];
    const [A, B, top] = [polar(O, R, 90), polar(O, R, 90 + deg), polar(O, R + 0.9, 90 + deg)];
    // 棒の先を通る光が、地面に当たる所
    const end = 90 + (Math.asin((1.3 * Math.sin((deg * Math.PI) / 180))) * 180) / Math.PI;
    const ray = (x: number) => seg([x, 4.7], [x, Math.sqrt(R * R - x * x)], { c: 'gold', w: 1.8, arrow: true });
    return (
      <Geo
        box={[-4.3, -0.9, 4.3, 4.7]} max={250} label={`地球の断面の上半分。真上から平行な光が届く。A では影ができず、B に立てた棒の影の角は ${num(deg)}°。地球の中心で、A と B のあいだの角も ${num(deg)}°`}
        items={[
          arc(O, R, 0, 180, { c: 'blue', fill: 'blue' }),
          arc(O, R, 90 + deg, end, { c: 'soft', w: 5 }),
          ray(0), ray(1.2), ray(2.3), ray(top[0]),
          seg(O, A, { dash: true, w: 1.5 }), seg(O, B, { dash: true, w: 1.5 }),
          arc(O, R, 90, 90 + deg, { c: 'red', w: 5 }),
          seg(B, top, { w: 5 }),
          arc(O, 0.9, 90, 90 + deg, { c: 'red' }), arc(top, 0.65, 270, 270 + deg, { c: 'red' }),
          txt([0.6, 0.7], `${num(deg)}°`, { bold: true }), txt([top[0] - 0.6, top[1] - 0.45], `${num(deg)}°`, { bold: true }),
          pt(O, '中心', { d: [0, -14] }), pt(A, 'A', { d: [13, -13] }), pt(B, 'B', { d: [-5, -18] }),
        ]}
      />
    );
  },
  say: ({ k }) => {
    const deg = ANGLES[k];
    return `影の角が ${num(deg)}° なら、中心の角も ${num(deg)}° です。1 周は、A から B までの $360 ÷ ${num(deg)} = ${360 / deg}$ 倍になります。${deg === 7.2 ? 'エラトステネスが測ったのは、この角です。' : ''}`;
  },
});
