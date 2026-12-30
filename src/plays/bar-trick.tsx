import { Bars } from '../lib/charts';
import { play } from '../lib/play';

const DATA: [string, number][] = [['A 店', 52], ['B 店', 58]];

export default play({
  sliders: [{ key: 'from', name: '目もりの始まり', min: 0, max: 50, step: 10, start: 0 }],
  draw: ({ from }) => <Bars data={DATA} min={from} max={60} step={from < 30 ? 10 : 5} minor={from < 30 ? 5 : 1} unit="人" />,
  say: ({ from }) => {
    if (!from) return '0 から始めると、棒の高さは人数のとおりに見えます。52 人と 58 人は、ほとんど同じ高さです。';
    const [a, b] = DATA.map(([, v]) => v - from);
    return `目もりを ${from} から始めると、棒は A 店が ${a} 人分、B 店が ${b} 人分の高さです。${b % a ? '' : `B 店が **${b / a} 倍** に見えますが、`}本当の数は 52 人と 58 人のままです。`;
  },
});
