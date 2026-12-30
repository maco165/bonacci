import { play } from '../lib/play';
import { Geo, poly, seg, txt } from '../lib/shapes';
import { num } from '../lib/svg';

export default play({
  sliders: [{ key: 'm', name: 'リボンの長さ', min: 0.1, max: 2, step: 0.1, start: 0.8, unit: 'm' }],
  draw: ({ m }) => (
    <Geo box={[0, 0, 20, 9]} max={200} label={`1 m が 200 円のリボン。${num(m)} m なら ${num(200 * m)} 円。1 m の所に、200 円の線がある`} items={[
      poly([[0, 5], [9 * m, 5], [9 * m, 6.6], [0, 6.6]], { c: 'red', fill: 'red' }),
      seg([0, 2.6], [20, 2.6], { c: 'blue' }),
      ...[0, 1, 2].flatMap((v) => [seg([9 * v, 2.3], [9 * v, 2.9], { c: 'blue' }), txt([9 * v, 1.5], `${v} m`), txt([9 * v, 0.2], `${200 * v} 円`)]),
      seg([9, 7], [9, 2.9], { dash: true, w: 1.5 }),
      seg([9 * m, 5], [9 * m, 2.6], { c: 'red', w: 1.5 }),
      txt([9 * m, 7.8], `${num(200 * m)} 円`, { bold: true, c: 'red', size: 17 }),
    ]} />
  ),
  say: ({ m }) => {
    const sum = `$200 × ${num(m)} = ${num(200 * m)}$ 円`;
    return m === 1 ? `ちょうど 1 m です。${sum}で、1 m の代金と同じです。` : `${num(m)} m は、1 m ${m < 1 ? 'に足りません' : 'をこえます'}。${sum}で、200 円より${m < 1 ? '小さく' : '大きく'}なります。`;
  },
});
