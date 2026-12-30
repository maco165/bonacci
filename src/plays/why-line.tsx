import { Bars, Lines } from '../lib/charts';
import { play } from '../lib/play';

const HOURS = ['6 時', '9 時', '12 時', '15 時', '18 時'];
const AXIS = { max: 30, step: 10, minor: 2, unit: '度' };

export default play({
  switches: [{ key: 'bar', name: 'グラフ', opts: ['折れ線', '棒'], start: 0 }],
  sliders: [{ key: 'noon', name: '12 時の気温', min: 10, max: 28, step: 2, start: 20, unit: '度' }],
  draw: ({ bar, noon }) => {
    const values = [10, 14, noon, 18, 14];
    return bar ? <Bars data={HOURS.map((name, i): [string, number] => [name, values[i]])} hi={2} {...AXIS} /> : <Lines x={HOURS} series={[{ values }]} {...AXIS} />;
  },
  say: ({ bar, noon }) => {
    if (bar) return `棒の高さから、12 時は ${noon} 度と読めます。どこで大きく変わったかは、となりの棒との差を、1 つずつ比べないと分かりません。`;
    const [a, b] = [noon - 14, 18 - noon];
    const before = a ? ` ${Math.abs(a)} 度${a > 0 ? '上がり' : '下がり'}` : '変わらず';
    const after = b ? ` ${Math.abs(b)} 度${b > 0 ? '上がります' : '下がります'}` : '変わりません';
    const steep = Math.abs(a) === Math.abs(b) ? '変わり方が同じなので、線の傾きも同じです。' : `線の傾きが急なのは、${Math.abs(a) > Math.abs(b) ? '9 時から 12 時' : '12 時から 15 時'}の所です。`;
    return `9 時から 12 時は${before}、12 時から 15 時は${after}。${steep}`;
  },
});
