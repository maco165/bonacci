import { Bars } from '../lib/charts';
import { play } from '../lib/play';

const DATA: [string, number][] = [['A 店', 52], ['B 店', 58]];

export default play({
  sliders: [{ key: 'from', name: '目もりの始まり', min: 0, max: 50, step: 10, start: 0 }],
  draw: ({ from }) => <Bars data={DATA} min={from} max={60} step={from < 30 ? 10 : 5} minor={from < 30 ? 5 : 1} unit="人" />,
  say: ({ from }) => {
    const ratio = Math.round(((58 - from) / (52 - from)) * 10) / 10;
    return from ? `目もりを ${from} から始めると、B 店の棒は A 店の **${ratio} 倍** の高さに見えます。本当の数は 52 人と 58 人のままです。` : '0 から始めると、棒の高さの比が、人数の比と同じになります。52 人と 58 人は、ほとんど同じです。';
  },
});
