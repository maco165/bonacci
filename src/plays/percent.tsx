import { play } from '../lib/play';
import { C, num, range, Svg, Tx } from '../lib/svg';

/** 35 を「3 割 5 分」と読む */
const wari = (p: number) => [p >= 10 || !p ? `${Math.floor(p / 10)} 割` : '', p % 10 ? `${p % 10} 分` : ''].filter(Boolean).join(' ');

export default play({
  sliders: [{ key: 'p', name: '色を付ける', min: 0, max: 100, step: 5, start: 30, unit: 'ます' }],
  draw: ({ p }) => (
    <Svg h={196} label={`100 ますのうち、${p} ますに色が付いている。10 ますで 1 列`}>
      {range(0, 99).map((i) => <rect key={i} x={18 + Math.floor(i / 10) * 18} y={8 + (9 - (i % 10)) * 18} width="16.500" height="16.500" fill={i < p ? C.red : C.blue} fill-opacity={i < p ? 0.85 : 0.16} />)}
      <Tx x={222} y={50} s="1 ますが 1%" at="start" size={13} c="soft" />
      <Tx x={222} y={78} s={`${p}%`} at="start" size={24} bold />
      <Tx x={222} y={116} s="1 列が 1 割" at="start" size={13} c="soft" />
      <Tx x={222} y={144} s={wari(p)} at="start" size={24} bold />
    </Svg>
  ),
  say: ({ p }) => (p ? `全体を 1 と見ると、色の付いた所は ${num(p / 100)} です。ますで数えると ${p}%${p < 10 ? `。1 割の列に足りないので、1 ますを 1 分と数えて ${wari(p)} です。` : `、10 ますの列で数えると ${wari(p)}。同じ広さの、2 通りの読み方です。`}` : '100 ます全体が、もとの値段の 1 に当たります。まだ、どこにも色がありません。'),
});
