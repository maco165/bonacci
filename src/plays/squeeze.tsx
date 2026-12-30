import { play } from '../lib/play';
import { ang, arc, Geo, poly, pt, seg } from '../lib/shapes';
import { num } from '../lib/svg';
import type { P2 } from '../lib/charts';

const four = (v: number) => num(Math.round(v * 10000) / 10000);
const [O, A]: P2[] = [[0, 0], [1, 0]];

export default play({
  sliders: [{ key: 'x', name: '角 $x$ (弧度法)', min: 0.1, max: 1, step: 0.1, start: 0.8 }],
  draw: ({ x }) => {
    const P: P2 = [Math.cos(x), Math.sin(x)];
    const T: P2 = [1, Math.tan(x)];
    return (
      <Geo box={[0, 0, 1.3, 1.56]} max={240} label={`半径 1、角 ${num(x)} のおうぎ形。内側に三角形、外側に直角三角形がある`} items={[
        poly([O, A, T], { c: 'gold', fill: 'gold' }),
        arc(O, 1, 0, (x * 180) / Math.PI, { c: 'blue', fill: 'blue', pie: true }),
        poly([O, A, P], { c: 'red', fill: 'red' }),
        x > 0.25 && ang(A, O, P, { name: '$x$', c: 'ink', r: 26 }),
        seg(A, T, { c: 'gold', name: '$tan x$' }),
        seg(O, A, { name: '1' }),
        pt(P), pt(T),
      ]} />
    );
  },
  say: ({ x }) => `面積の 2 倍は、赤い三角形が約 ${four(Math.sin(x))}、おうぎ形が ${num(x)}、大きい三角形が約 ${four(Math.tan(x))} です。$sin x ÷ x$ は、約 **${four(Math.sin(x) / x)}** です。`,
});
