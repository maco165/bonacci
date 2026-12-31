import { Plane, type P2 } from '../lib/charts';
import { play } from '../lib/play';
import { Pair } from '../lib/shapes';
import { num, range, tidy } from '../lib/svg';

/** 高さ xy の斜面に、点 P(2, 2) で立つ。P の高さは 4、勾配は (2, 2) */
const HERE: P2 = [2, 2];
const way = (deg: number): P2 => { const t = (deg * Math.PI) / 180; return [Math.cos(t), Math.sin(t)]; };
/** その向きの傾き。勾配との内積 */
const steep = (deg: number) => { const [u, v] = way(deg); return tidy(HERE[1] * u + HERE[0] * v); };
const two = (v: number) => num(Math.round(v * 100) / 100);

export default play({
  sliders: [{ key: 'deg', name: '進む向き', min: 0, max: 180, step: 15, start: 0, unit: '°' }],
  draw: ({ deg }) => {
    const [[u, v], m] = [way(deg), steep(deg)];
    return (
      <Pair names={['上から見た地図', '切り口のグラフ']} figs={[
        <Plane small x={[0, 4]} y={[0, 4]} xt={[[2, '2']]} yt={[[2, '2']]}
          levels={{ f: (x, y) => x * y, at: range(2, 14, 2), c: 'blue', name: (z) => [3.8, z / 3.8] }}
          curves={[{ f: (x) => 4 / x, from: 1, c: 'blue' }]}
          segs={[{ a: HERE, b: [2 + 1.5 * u, 2 + 1.5 * v], c: 'red', arrow: true }]} points={[{ at: HERE, name: 'P', d: [-7, 8] }]}
          label={`高さ xy の斜面を、上から見た等高線。点 P(2, 2) から、右向きから左まわりに ${deg}° の向きへ、矢印が出ている`} />,
        <Plane small x={[0.5, 3.5]} y={[0, 9]} h={159} grid={0} xt={[[2, 'P']]} yt={[[4, '4']]} names={['', '高さ']}
          curves={[{ f: (s) => (2 + (s - 2) * u) * (2 + (s - 2) * v), c: 'blue' }, { f: (s) => 4 + m * (s - 2), c: 'red', dash: true }]} points={[{ at: [2, 4] }]}
          label={`矢印の向きに切った切り口。点 P の高さは 4 で、そこでの接線の傾きは ${two(m)}`} />,
      ]} />
    );
  },
  say: ({ deg }) => {
    const m = steep(deg);
    if (deg === 0) return '横へまっすぐ進むと、傾きは **2** です。$y$ を止めて $x$ だけを動かした、${∂f|∂x}$ の値です。赤い点線は、点 P での接線です。';
    if (deg === 90) return 'たてへまっすぐ進むと、傾きは **2** です。$x$ を止めて $y$ だけを動かした、${∂f|∂y}$ の値です。';
    if (deg === 45) return `傾きは約 **${two(m)}** で、いちばん急です。矢印は、横とたての傾きを並べた勾配 $(2, 2)$ と同じ向きで、等高線と直角です。`;
    if (m === 0) return '傾きは **0** です。矢印は、点 P で等高線に沿っています。切り口の接線は、水平です。';
    return `右向きから ${deg}° の向きでは、傾きは${Number.isInteger(m) ? ' ' : '約 '}**${two(m)}** です。同じ点 P でも、進む向きで傾きが変わります。${m < 0 ? 'この向きは下り坂です。' : ''}`;
  },
});
