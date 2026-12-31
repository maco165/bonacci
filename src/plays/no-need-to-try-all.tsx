import { play } from '../lib/play';
import { C, range, Svg, Tx, wide, type Color } from '../lib/svg';

/** 駅。[名前, 横, たて, 時間の字のたて] */
const STOPS: [string, number, number, number][] = [['S', 44, 108, 148], ['A', 152, 54, 28], ['B', 152, 162, 197], ['G', 282, 108, 148]];
/** 駅を結ぶ線。[駅, 駅, 乗る時間] */
const ROADS = [[0, 1, 4], [0, 2, 2], [2, 1, 1], [1, 3, 5], [2, 3, 8]];

/** 近い順に k 駅を決めたところ。time は決まった時間か仮の時間、was は 1 つ前までの時間、from はその時間で着くときの、1 つ前の駅 */
const after = (k: number) => {
  const [time, from, done] = [[0, Infinity, Infinity, Infinity], [0, 0, 0, 0], [] as number[]];
  let was = time;
  while (done.length < k) {
    const here = range(0, 3).filter((i) => !done.includes(i)).reduce((a, b) => (time[b] < time[a] ? b : a));
    was = [...time];
    done.push(here);
    for (const [a, b, t] of ROADS) {
      const to = a === here ? b : b === here ? a : here;
      if (!done.includes(to) && time[here] + t < time[to]) [time[to], from[to]] = [time[here] + t, here];
    }
  }
  return { time, was, from, done, here: done[k - 1] };
};
/** 時間の字と色。直したときは、前の時間も並べる */
const told = ({ time, was, done }: ReturnType<typeof after>, i: number): [string, Color] => {
  if (done.includes(i)) return [`${time[i]} 分`, 'blue'];
  if (time[i] === Infinity) return ['まだ', 'soft'];
  return was[i] < Infinity && was[i] !== time[i] ? [`仮 ${was[i]} → ${time[i]} 分`, 'red'] : [`仮 ${time[i]} 分`, 'ink'];
};

export default play({
  sliders: [{ key: 'k', name: '時間が決まった駅', min: 1, max: 4, start: 2, unit: 'つ' }],
  draw: ({ k }) => {
    const now = after(k);
    const { from, done, here } = now;
    return (
      <Svg h={228} label={`4 つの駅と、乗る時間の図。${ROADS.map(([a, b, t]) => `${STOPS[a][0]} と ${STOPS[b][0]} のあいだが ${t} 分`).join('、')}。S 駅からの時間は、${STOPS.map(([name], i) => `${name} が${done.includes(i) ? '決まって' : ''} ${told(now, i)[0]}`).join('、')}`}>
        {ROADS.map(([a, b, t]) => {
          const used = [[a, b], [b, a]].some(([u, v]) => u !== v && v && done.includes(v) && from[v] === u);
          const look = [a, b].includes(here) && !(done.includes(a) && done.includes(b));
          const [[, x, y], [, u, v]] = [STOPS[a], STOPS[b]];
          const [mx, my, s] = [(x + u) / 2, (y + v) / 2, `${t} 分`];
          return (
            <g key={`${a}-${b}`}>
              <path d={`M${x} ${y}L${u} ${v}`} stroke={C[used ? 'blue' : look ? 'red' : 'soft']} stroke-width={used ? 6 : look ? 4 : 2} />
              <rect x={mx - wide(s) / 2 - 3} y={my - 10} width={wide(s) + 6} height="20" fill={C.face} />
              <Tx x={mx} y={my + 5} s={s} />
            </g>
          );
        })}
        {STOPS.map(([name, x, y, down], i) => {
          const [s, c] = told(now, i);
          return (
            <g key={name}>
              <circle cx={x} cy={y} r="18" fill={done.includes(i) ? C.blue : C.face} stroke={done.includes(i) ? C.blue : C.ink} stroke-width="2" />
              <Tx x={x} y={y + 6} s={name} size={16} c={done.includes(i) ? 'on' : 'ink'} bold />
              <Tx x={x} y={down} s={s} size={15} c={c} bold halo />
            </g>
          );
        })}
        <circle cx="14" cy="217" r="6" fill={C.blue} /><Tx x={25} y={222} s="決まった駅" at="start" size={12} c="soft" />
        <path d="M108 217h22" stroke={C.red} stroke-width="4" /><Tx x={136} y={222} s="いま調べる線" at="start" size={12} c="soft" />
        <path d="M230 217h22" stroke={C.blue} stroke-width="6" /><Tx x={258} y={222} s="いちばん早い道" at="start" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ k }) => [
    'S 駅は 0 分です。S 駅から直接乗ると、A 駅は 4 分、B 駅は 2 分です。どちらも、まだ仮の時間です。',
    '仮の時間がいちばん小さい B 駅を、2 分に決めました。B 駅を通ると、A 駅は $2 + 1 = 3$ 分です。4 分から直します。',
    '次に小さい A 駅を、3 分に決めました。A 駅を通ると、G 駅は $3 + 5 = 8$ 分です。10 分から直します。',
    'G 駅は **8 分** に決まりました。S → B → A → G が、いちばん早い道です。',
  ][k - 1],
});
