import { Plane } from '../lib/charts';
import { play } from '../lib/play';

export default play({
  sliders: [
    { key: 'x', name: '横', min: 1, max: 7, start: 3, unit: 'm' },
    { key: 'y', name: 'たて', min: 1, max: 4, start: 2, unit: 'm' },
  ],
  draw: ({ x, y }) => (
    <Plane zero x={[0, 8]} y={[0, 5]} num={1} names={['横 (m)', 'たて (m)']} segs={[{ a: [x, 0], b: [x, 4.7], c: 'red' }, { a: [0, y], b: [8, y], c: 'blue' }]} points={[{ at: [x, y], c: 'ink' }]} label={`横 ${x} m の所を通るたての線と、たて ${y} m の所を通る横の線が、1 つの点で交わる`} />
  ),
  say: ({ x, y }) => `「横 ${x} m」だけなら、赤い線の上のどこでも当てはまります。「たて ${y} m」の青い線と交わる所は、(横 ${x} m, たて ${y} m) の 1 か所だけです。`,
});
