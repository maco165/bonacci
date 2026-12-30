import { play } from '../lib/play';
import { Geo, poly, seg, txt } from '../lib/shapes';

// 長方形のまわりの長さを、□ と文字の両方で書く。□ では、どちらの辺か分からない
export default play({
  switches: [{ key: 'by', name: '書き方', opts: ['□ で書く', '文字で書く'], start: 1 }],
  sliders: [
    { key: 'x', name: 'たての長さ', min: 1, max: 6, start: 3, unit: 'cm' },
    { key: 'y', name: '横の長さ', min: 1, max: 9, start: 7, unit: 'cm' },
  ],
  draw: ({ by, x, y }) => (
    <Geo box={[-1.4, -1, 10.4, 7.7]} max={240} label={`たて ${x} cm、横 ${y} cm の長方形。式は ${by ? '$(x + y) × 2$' : '$(□ + □) × 2$'}`} items={[
      poly([[0, 0], [y, 0], [y, x], [0, x]], { c: 'blue', fill: 'blue' }),
      seg([0, x], [0, 0], { c: 'red', w: 4 }), txt([-0.7, x / 2], by ? '$x$' : '□', { c: 'red', size: 21, bold: true }),
      seg([0, 0], [y, 0], { c: 'green', w: 4 }), txt([y / 2, -0.75], by ? '$y$' : '□', { c: 'green', size: 21, bold: true }),
      txt([4.5, 7.2], by ? 'まわりの長さ = $(x + y) × 2$' : 'まわりの長さ = $(□ + □) × 2$', { size: 18, bold: true }),
    ]} />
  ),
  say: ({ by, x, y }) => (by ? `$x$ がたて、$y$ が横です。$x$ に ${x}、$y$ に ${y} を入れると、$(${x} + ${y}) × 2 = ${(x + y) * 2}$ cm。` : `□ に ${x} と ${y} を入れると、$(${x} + ${y}) × 2 = ${(x + y) * 2}$ cm。でも、どちらの □ がたてなのか、式からは分かりません。`),
});
