import { n } from '../lib/drill';
import { play } from '../lib/play';
import { arc, Geo, polar, pt, right, seg, txt } from '../lib/shapes';

const [A, B] = [4, 3]; // 2 本の矢印の長さ
/** 丸めた数。割り切れないときは「約」を付ける。影は第 2 位まで書く (第 1 位だと、4 を掛けた数が内積と合わない) */
const about = (v: number, k = 10) => (Math.abs(v * k - Math.round(v * k)) < 1e-6 ? n(v) : `約 ${n(Math.round(v * k) / k)}`);

export default play({
  sliders: [{ key: 'deg', name: '間の角', min: 0, max: 180, step: 15, start: 60, unit: '°' }],
  draw: ({ deg }) => {
    const b = polar([0, 0], B, deg);
    const foot = b[0];
    return (
      <Geo box={[-3.4, -0.7, 4.4, 3.2]} max={220} label={`右向きで長さ 4 の矢印 a と、そこから ${deg}° 開いた、長さ 3 の矢印 b。b の先から a の線へ下ろした垂線の足は、中心から ${foot >= 0 ? '右' : '左'}へ ${about(Math.abs(foot), 100)}`} items={[
        seg([-3.4, 0], [4.4, 0], { c: 'line', w: 1.5 }),
        deg > 0 && deg < 180 && arc([0, 0], 0.7, 0, deg, { c: 'gold', w: 1.8 }),
        seg([0, 0], [A, 0], { c: 'blue', w: 2.8, arrow: true }), txt([3.7, -0.45], '$~a$', { c: 'blue' }),
        Math.abs(foot) > 1e-6 && seg([0, -0.28], [foot, -0.28], { c: 'green', w: 5 }),
        deg % 180 !== 0 && seg(b, [foot, 0], { dash: true, c: 'soft', w: 1.6 }),
        deg % 180 !== 0 && Math.abs(foot) > 0.3 && Math.abs(foot) < 2.95 && right(b, [foot, 0], [0, 0]),
        seg([0, 0], b, { c: 'red', w: 2.8, arrow: true, name: '$~b$', side: deg === 180 ? 1 : -1 }),
        pt([0, 0]),
      ]} />
    );
  },
  say: ({ deg }) => {
    const shade = B * Math.cos((deg * Math.PI) / 180);
    if (deg === 90) return '$~b$ を $~a$ の線の上に写した影は、長さが 0 です。だから、内積も **0** になります。';
    return `$~b$ を $~a$ の線の上に写した緑の影は、長さが ${about(Math.abs(shade), 100)}。${deg > 90 ? '$~a$ と反対の側なので、負の数として掛けて' : '$~a$ の長さ 4 を掛けて'}、内積は **${about(A * shade)}** です。`;
  },
});
