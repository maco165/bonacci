import { play } from '../lib/play';
import { ang, Geo, polar, pt, right, seg, txt } from '../lib/shapes';
import { num } from '../lib/svg';

type P = [number, number];
const [sin, cos] = [(d: number) => Math.sin((d * Math.PI) / 180), (d: number) => Math.cos((d * Math.PI) / 180)];
const two = (v: number) => num(Math.round(v * 100) / 100);
const O: P = [0, 0];
/** 右の端に、高さを積み上げて見せる所 */
const BAR = 1.14;

export default play({
  sliders: [
    { key: 'a', name: '角 $α$', min: 15, max: 45, step: 5, start: 30, unit: '°' },
    { key: 'b', name: '角 $β$', min: 15, max: 45, step: 5, start: 35, unit: '°' },
  ],
  draw: ({ a, b }) => {
    const Q = polar(O, cos(b), a);
    const top = polar(O, 1, a + b);
    const mid: P = [top[0], Q[1]];
    return (
      <Geo box={[-0.12, 0, 1.36, 1]} max={236} label={`角 ${a}° の直角三角形の上に、角 ${b}° で斜辺 1 の直角三角形を重ねた図。頂点 P の高さは、青い分の約 ${two(sin(a) * cos(b))} と、赤い分の約 ${two(cos(a) * sin(b))} の和`} items={[
        seg([-0.1, 0], [BAR + 0.08, 0], { c: 'soft' }),
        seg(mid, [BAR, Q[1]], { c: 'soft', dash: true, w: 1.300 }), seg(top, [BAR, top[1]], { c: 'soft', dash: true, w: 1.300 }),
        seg(O, Q), seg(O, top, { name: '1', side: -1 }), seg(Q, top),
        seg([Q[0], 0], Q, { c: 'blue', w: 4 }), seg(mid, top, { c: 'red', w: 4 }),
        seg([BAR, 0], [BAR, Q[1]], { c: 'blue', w: 9 }), seg([BAR, Q[1]], [BAR, top[1]], { c: 'red', w: 9 }),
        txt([BAR + 0.14, Q[1] / 2], two(sin(a) * cos(b)), { c: 'blue', bold: true }), txt([BAR + 0.14, (Q[1] + top[1]) / 2], two(cos(a) * sin(b)), { c: 'red', bold: true }),
        ang([1, 0], O, Q, { name: '$α$', c: 'ink' }), ang(Q, O, top, { name: '$β$', n: 2, c: 'ink', ...(b < 20 ? { r: 56 } : {}) }), ang(mid, top, Q, { name: '$α$', c: 'ink', r: b < 20 ? 10 : 18 }), right(O, Q, top),
        pt(O, '$O$', { d: [-9, -6] }), pt(Q, '$Q$', { d: [11, 9] }), pt(top, '$P$', { d: [0, 13] }),
      ]} />
    );
  },
  say: ({ a, b }) => {
    const [blue, red] = [sin(a) * cos(b), cos(a) * sin(b)];
    return `青は $sin α cos β ≒ ${two(blue)}$、赤は $cos α sin β ≒ ${two(red)}$ です。四捨五入の前の数を足すと、頂点 $P$ の高さの、約 **${two(sin(a + b))}** になります。これが $sin(α + β) = sin ${a + b}°$ の値です。`;
  },
});
