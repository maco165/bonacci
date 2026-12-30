import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { Geo, poly, seg, txt, type Item } from '../lib/shapes';

/** 1 辺 a + b の正方形を、たてと横の線で 4 つに分ける。左上が a²、右下が b² */
export function Tiles({ a, b, max = 236, room = a + b, label }: { a: number; b: number; max?: number; room?: number; label: string }) {
  const c = a + b;
  const tile = (l: number, d: number, w: number, h: number, c: 'blue' | 'red', name: string): Item[] => {
    const at: P2[] = [[l, d], [l + w, d], [l + w, d + h], [l, d + h]];
    return [poly(at, { c, fill: c }), txt([l + w / 2, d + h / 2], name, { bold: true, size: 15 })];
  };
  return (
    <Geo box={[-0.6, 0, room, room]} max={max} label={label} items={[
      ...tile(0, b, a, a, 'blue', '$a^2$'), ...tile(a, b, b, a, 'red', '$ab$'), ...tile(0, 0, a, b, 'red', '$ab$'), ...tile(a, 0, b, b, 'blue', '$b^2$'),
      seg([a, c], [0, c], { c: 'blue', name: '$a$', gap: 11 }), seg([c, c], [a, c], { c: 'blue', name: '$b$', gap: 11 }), seg([0, c], [0, b], { c: 'blue', name: '$a$', gap: 11 }), seg([0, b], [0, 0], { c: 'blue', name: '$b$', gap: 11 }),
    ]} />
  );
}

export default play({
  sliders: [
    { key: 'a', name: '$a$', min: 3, max: 7, start: 5 },
    { key: 'b', name: '$b$', min: 2, max: 5, start: 3 },
  ],
  draw: ({ a, b }) => <Tiles a={a} b={b} room={12} label={`1 辺が ${a} + ${b} の正方形を、4 つに分けた図。青は ${a * a} と ${b * b} の正方形、赤は ${a * b} の長方形が 2 つ`} />,
  say: ({ a, b }) => `$(${a} + ${b})^2 = ${(a + b) ** 2}$ ですが、$${a}^2 + ${b}^2 = ${a * a + b * b}$ です。足りない ${2 * a * b} は、赤い 2 つの長方形 $${a} × ${b} × 2$ です。`,
});
