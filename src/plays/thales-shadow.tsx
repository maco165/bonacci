import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { ang, Geo, poly, pt, seg, type Item } from '../lib/shapes';
import { num, tidy } from '../lib/svg';

/** x の所に立つ、高さ h の木 */
export const tree = (x: number, h: number): Item[] => [seg([x, 0], [x, h * 0.3], { w: 5 }), poly([[x, h], [x + h * 0.2, h * 0.25], [x - h * 0.2, h * 0.25]], { c: 'green', fill: 'green' })];

type Props = { h: number; t: number; p: number; q: number; at: number; box: [number, number, number, number]; names: [string, string, string, string]; label: string; max?: number };
/** 木 (高さ h、影 t) と、at の所に立てた棒 (高さ p、影 q)。names は、木の高さ・木の影・棒の高さ・棒の影 */
export const Shadows = ({ h, t, p, q, at, box, names, label, max = 230 }: Props) => {
  const up = Math.min(box[3] - h, (-box[0] * h) / t); // 光の線が、図の上にも左にも出ない高さまで
  // 太陽の光。てっぺんを通って、影の先まで
  const ray = (x: number, high: number, long: number) => seg([x - (long * up) / high, high + up], [x + long, 0], { c: 'gold', dash: true });
  const tip = (x: number, high: number, long: number) => ang([x, 0], [x + long, 0], [x, high], { c: 'ink', r: 13 });
  const side = (a: P2, b: P2, c: 'blue' | 'red', name: string) => seg(a, b, { c, w: 5, name });
  return (
    <Geo box={box} max={max} label={label} items={[
      seg([box[0], 0], [box[2], 0], { c: 'soft', w: 1.5 }),
      poly([[0, 0], [t, 0], [0, h]], { c: 'blue', fill: 'blue', w: 1 }), poly([[at, 0], [at + q, 0], [at, p]], { c: 'red', fill: 'red', w: 1 }),
      ...tree(0, h), ray(0, h, t), ray(at, p, q), tip(0, h, t), tip(at, p, q),
      side([0, 0], [t, 0], 'blue', names[1]), side([at, 0], [at + q, 0], 'red', names[3]), side([at, p], [at, 0], 'red', names[2]),
      pt([-h * 0.11, h * 0.62], names[0], { d: [-8, 0], none: true }),
    ]} />
  );
};

export default play({
  sliders: [
    { key: 'q', name: '1 m の棒の影', min: 0.4, max: 1.5, step: 0.1, start: 0.8, unit: 'm' },
    { key: 'h', name: '木の高さ', min: 2, max: 4, step: 0.5, start: 4, unit: 'm' },
  ],
  draw: ({ q, h }) => <Shadows {...{ h, q }} t={tidy(h * q)} p={1} at={7.3} box={[-1.6, -0.7, 9, 4.7]} names={[`${num(h)} m`, `${num(h * q)} m`, '1 m', `${num(q)} m`]} label={`木の影が ${num(h * q)} m、1 m の棒の影が ${num(q)} m。太陽の光と地面が作る角は、木も棒も同じ`} />,
  say: ({ q, h }) => `木の影は、棒の影の $${num(h * q)} ÷ ${num(q)} = ${num(h)}$ 倍です。木の高さも、1 m の棒の ${num(h)} 倍で ${num(h)} m です。影の長さが変わっても、何倍かは同じです。`,
});
