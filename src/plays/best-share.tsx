import { Plane } from '../lib/charts';
import { play } from '../lib/play';
import { num } from '../lib/svg';

/** 柵の長さ。横 x、たて y の花だんは x + 2y = 20 を満たす */
const ALL = 20;
const deep = (x: number) => (ALL - x) / 2;

export default play({
  sliders: [{ key: 'x', name: '横の長さ', min: 4, max: 16, start: 4, unit: ' m' }],
  draw: ({ x }) => {
    const [y, z] = [deep(x), x * deep(x)];
    const [from, to] = [Math.min(x, ALL - x), Math.max(x, ALL - x)];
    return (
      <Plane x={[0, 22]} y={[0, 11]} h={180} num={5} grid={5} names={['横', 'たて']} region={(u, v) => u * v > z}
        curves={[{ f: (u) => z / u, from: z / 11, c: 'blue' }, { f: deep, to: ALL, c: 'ink' }, ...(from < to ? [{ f: deep, from, to, c: 'red' as const }] : [])]} points={[{ at: [x, y], name: 'P', d: [-8, 8] }]}
        label={`条件の直線 x + 2y = 20 と、その上の点 P(${num(x)}, ${num(y)})。青い線は、面積が ${num(z)} の等高線。${from < to ? `直線は、横が ${num(from)} から ${num(to)} までのあいだ、面積が ${num(z)} より広い所を通る` : '直線は、点 P で等高線に触れるだけで、面積がもっと広い所を通らない'}`} />
    );
  },
  say: ({ x }) => `横 ${num(x)} m、たて ${num(deep(x))} m で、面積は **${num(x * deep(x))} m²** です。${x === ALL / 2 ? '直線は等高線に触れるだけで、もっと広くなる所 (ぬった所) を通りません。' : '直線の赤い部分は、もっと広くなる所 (ぬった所) を通っています。'}`,
});
