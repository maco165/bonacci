import type { P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { arc, circ, Geo, pt, seg, type Item } from '../lib/shapes';
import { C, range, tidy } from '../lib/svg';

const at = (t: number): P2 => [t - Math.sin(t), 1 - Math.cos(t)];
/** 点をつないだ線 */
const path = (pts: P2[], c: 'red' | 'line', w: number): Item => ({ X, Y }) => <path d={`M${pts.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`} fill="none" stroke={C[c]} stroke-width={w} stroke-linejoin="round" stroke-linecap="round" />;
const about = (v: number) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? n(v) : `約 ${n(tidy(Math.round(v * 100) / 100))}`);

export default play({
  sliders: [{ key: 'deg', name: '車輪が回った角', min: 0, max: 360, step: 15, start: 120, unit: '°' }],
  draw: ({ deg }) => {
    const t = (deg * Math.PI) / 180;
    const p = at(t);
    return (
      <Geo box={[-1.1, -0.35, 7.4, 2.35]} max={200} label={`地面を転がる半径 1 の車輪。${deg}° 回って、中心は右へ ${about(t)} 進み、ふちの点 P の高さは ${about(p[1])}。P の通った道が、赤い線でかいてある`} items={[
        path(range(0, 60).map((k) => at((k / 60) * 2 * Math.PI)), 'line', 2.4),
        seg([-1.1, 0], [7.4, 0], { c: 'soft', w: 1.6 }),
        deg > 0 && seg([0, 0], [t, 0], { c: 'blue', w: 5 }),
        circ([t, 1], 1, { c: 'ink', w: 2 }),
        deg > 0 && deg < 360 && arc([t, 1], 1, -90, -90 - deg, { c: 'blue', w: 5 }),
        deg === 360 && circ([t, 1], 1, { c: 'blue', w: 5 }),
        seg([t, 1], p, { c: 'ink', w: 1.8 }), pt([t, 1]),
        deg > 0 && path(range(0, 60).map((k) => at((k / 60) * t)), 'red', 3.4),
        pt(p, 'P', { c: 'red', d: [-14 * Math.sin(t), -14 * Math.cos(t)] }), // 字は、車輪の外側に置く
      ]} />
    );
  },
  say: ({ deg }) => {
    const t = (deg * Math.PI) / 180;
    if (deg === 0) return '点 P は、地面に着いています。右へ転がしても、はじめはほとんど真上に上がります。';
    if (deg === 360) return '1 周して、P はまた地面に着きました。車輪の進んだ長さは、円周と同じ $2π$ で、約 6.28 です。';
    return `青い弧の分だけ転がったので、中心は右へ **${about(t)}** 進みました。P の高さは **${about(1 - Math.cos(t))}** です。${deg === 180 ? 'ここが、いちばん高い所です。' : ''}`;
  },
});
