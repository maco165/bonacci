import { play } from '../lib/play';
import { Geo, grid, poly, txt, type Item } from '../lib/shapes';
import { TURNS, type Color } from '../lib/svg';

type Square = { x: number; y: number; side: number; c: Color };
/** 横 a、たて b の長方形から、大きい正方形を順に切り取る。残りの右上へ進む */
const cut = (a: number, b: number) => {
  const out: Square[] = [];
  let [x, y, w, h, i] = [0, 0, a, b, 0];
  while (w && h) {
    const side = Math.min(w, h);
    const wide = w >= h;
    while ((wide ? w : h) >= side) {
      out.push({ x, y, side, c: TURNS[i % 5] });
      if (wide) { x += side; w -= side; } else { y += side; h -= side; }
    }
    i++;
  }
  return out;
};

export default play({
  sliders: [
    { key: 'a', name: '横', min: 12, max: 24, start: 21 },
    { key: 'b', name: 'たて', min: 3, max: 12, start: 12 },
  ],
  draw: ({ a, b }) => (
    <Geo box={[0, 0, 24, 12]} max={196} label={`横 ${a}、たて ${b} の長方形を、大きい正方形から順に切り取った図。1 辺は ${cut(a, b).map((s) => s.side).join('、')}`} items={[
      grid([0, 0, a, b]),
      ...cut(a, b).flatMap(({ x, y, side, c }): (Item | false)[] => [
        poly([[x, y], [x + side, y], [x + side, y + side], [x, y + side]], { c, fill: c }),
        side > 1 && txt([x + side / 2, y + side / 2], String(side), { c, bold: true, size: side > 3 ? 20 : 14 }),
      ]),
    ]} />
  ),
  say: ({ a, b }) => {
    const sides = cut(a, b).map((s) => s.side);
    const kinds = [...new Set(sides)];
    return `1 辺 ${kinds.map((k) => `${k} の正方形が ${sides.filter((s) => s === k).length} つ`).join('、')}。最後の **${kinds[kinds.length - 1]}** が、${a} と ${b} の最大公約数です。`;
  },
});
