import type { P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { Geo, poly, pt, seg } from '../lib/shapes';
import { range } from '../lib/svg';

const A = 5; // 長い方の半径。距離の和は、いつも 10
/** 「は」の後ろに続ける長さ。3.25 のように第 2 位で終わる数は、丸めると和が 10 に見えないので、そのまま書く。ほかは第 1 位に丸めて「約」を付ける */
const near = (v: number) => {
  const two = Math.round(v * 100) / 100;
  return Math.abs(v - two) < 1e-6 ? ` ${n(two)}` : `約 ${n(Math.round(v * 10) / 10)}`;
};

export default play({
  sliders: [
    { key: 'c', name: '焦点と中心の間', min: 0, max: 4.5, step: 0.5, start: 4 },
    { key: 'deg', name: '点 P の場所', min: 0, max: 350, step: 10, start: 60, unit: '°' },
  ],
  draw: ({ c, deg }) => {
    const b = Math.sqrt(A * A - c * c);
    const on = (d: number): P2 => [A * Math.cos((d * Math.PI) / 180), b * Math.sin((d * Math.PI) / 180)];
    const p = on(deg);
    return (
      <Geo box={[-5.3, -5.3, 5.3, 5.3]} max={240} label={`2 つの焦点が中心から ${n(c)} の所にあり、距離の和が 10 の点が作る${c ? '楕円' : '円'}。その上の点 P から、2 つの焦点へ線を引いた図`} items={[
        poly(range(0, 355, 5).map(on), { c: 'ink', w: 2.2 }),
        seg(p, [c, 0], { c: 'blue', w: 2.8 }), seg(p, [-c, 0], { c: 'red', w: 2.8 }),
        pt([c, 0], '$F$', { d: [c < 1.5 ? 12 : 0, -14], c: 'blue' }), pt([-c, 0], '$F′$', { d: [c < 1.5 ? -12 : 0, -14], c: 'red' }),
        pt(p, 'P', { d: [p[0] > 0 ? 13 : -13, p[1] >= 0 ? 8 : -8] }),
      ]} />
    );
  },
  say: ({ c, deg }) => {
    if (c === 0) return '2 つの焦点が重なりました。P は、どこでも焦点から **5** の所にあるので、半径 5 の円です。円は、楕円の特別な場合です。';
    const pf = A - c * Math.cos((deg * Math.PI) / 180); // 楕円の上では、焦点までの距離がこの式になる
    return `青い線 PF は${near(pf)}、赤い線 PF′ は${near(2 * A - pf)} です。P がどこにあっても、2 本を合わせると、いつも **10** になります。`;
  },
});
