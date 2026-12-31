import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const MOST = 12; // 足す項の数の上限
const SCALE = 40;
const X = (v: number) => r1(214 + v * SCALE); // いちばん左の点 (−3.93) の名前と、右下の数の行の、どちらにも当たらない所
const Y = (v: number) => r1(146 - v * SCALE);
/** 角 kπ ÷ 12 の書き方 */
const ANGLES = ['0', '{π|12}', '{π|6}', '{π|4}', '{π|3}', '{5π|12}', '{π|2}', '{7π|12}', '{2π|3}', '{3π|4}', '{5π|6}', '{11π|12}', 'π'];
/** 角ごとの、項を 1 つずつ足した点。i を掛けるたびに左へ 90° 曲がり、長さは θ ÷ (何番目か) 倍になる */
const PATHS = ANGLES.map((_, k) => {
  const at = (k * Math.PI) / 12;
  const path: P2[] = [[0, 0]];
  let [a, b] = [1, 0];
  for (const m of range(1, MOST)) {
    const [x, y] = path[m - 1];
    path.push([x + a, y + b]);
    [a, b] = [(-b * at) / m, (a * at) / m];
  }
  return { at, goal: [Math.cos(at), Math.sin(at)] as P2, path };
});
/** はじめの 4 本の矢印に付ける名前と、置く所のずれ */
const NAMES: [string, number, number, 'start' | 'middle' | 'end'][] = [['1', 0, 17, 'middle'], ['$iθ$', 9, 5, 'start'], ['$−{θ^2|2}$', 0, -7, 'middle'], ['$−{iθ^3|6}$', -7, 5, 'end']];
const place = ([x, y]: P2) => `(${num(+x.toFixed(3))}, ${num(+y.toFixed(3))})`;

export default play({
  sliders: [
    { key: 'k', name: '角 θ', min: 0, max: 12, start: 10, fmt: (k) => ANGLES[k].replace(/[{}]/g, '').replace('|', '/') },
    { key: 'm', name: '足す項の数', min: 1, max: MOST, start: MOST, unit: 'つ' },
  ],
  draw: ({ k, m }) => {
    const { at, goal, path } = PATHS[k];
    const [ex, ey] = path[m];
    return (
      <Svg h={242} label={`$e^{iθ}$ の展開の項を、矢印にしてつないだ道。1 つ目は右へ 1、2 つ目は上へ θ、3 つ目は左へ θ の 2 乗の半分と、左へ 90° ずつ曲がる。いまは $θ = ${ANGLES[k]}$ で、はじめの ${m} 項。着いた点は ${place(path[m])}。金色の線は半径 1 の円で、角が θ の点は ${place(goal)}`}>
        {/* たての軸は、右下の数の行の手前で止める。重なると、「−」が「＋」に見える */}
        <path d={`M20 ${Y(0)}H326M${X(0)} 6V216`} stroke={C.soft} stroke-width="1.2" />
        <circle cx={X(0)} cy={Y(0)} r={SCALE} fill="none" stroke={C.gold} stroke-width="1.6" stroke-dasharray="3 4" />
        {k > 0 && <path d={`M${X(1)} ${Y(0)}A${SCALE} ${SCALE} 0 0 0 ${X(goal[0])} ${Y(goal[1])}`} fill="none" stroke={C.gold} stroke-width="5" />}
        {range(1, m).map((i) => {
          const [[x0, y0], [x1, y1]] = [path[i - 1], path[i]];
          const [dx, dy] = [Math.sign(X(x1) - X(x0)), Math.sign(Y(y1) - Y(y0))];
          const long = Math.hypot(x1 - x0, y1 - y0) * SCALE;
          const under = Math.hypot(x1 - ex, y1 - ey) * SCALE < 8; // 着いた点の下に隠れる矢じりは描かない
          const head = !under && long > 9 ? `l${-dx * 7 - dy * 4} ${-dy * 7 + dx * 4}M${X(x1)} ${Y(y1)}l${-dx * 7 + dy * 4} ${-dy * 7 - dx * 4}` : '';
          return <path key={i} d={`M${X(x0)} ${Y(y0)}L${X(x1)} ${Y(y1)}${head}`} fill="none" stroke={i % 2 ? C.blue : C.red} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />;
        })}
        {NAMES.slice(0, m).map(([s, dx, dy, side], i) => {
          const [[x0, y0], [x1, y1]] = [path[i], path[i + 1]];
          return Math.hypot(x1 - x0, y1 - y0) > 0.7 && <Tx key={i} x={X((x0 + x1) / 2) + dx} y={Y((y0 + y1) / 2) + dy} s={s} at={side} size={14} c={i % 2 ? 'red' : 'blue'} halo />;
        })}
        <circle cx={X(ex)} cy={Y(ey)} r="5.5" fill={C.ink} stroke={C.face} stroke-width="2" />
        <Tx x={338} y={196} s={`$θ = ${ANGLES[k]}$${at ? ` ≒ ${at.toFixed(2)}` : ''}`} at="end" size={14} halo />
        <Tx x={338} y={214} s={`${m} 項の和`} at="end" size={14} halo />
        <Tx x={338} y={233} s={place(path[m])} at="end" size={16} bold halo />
      </Svg>
    );
  },
  say: ({ k, m }) => {
    const { goal, path } = PATHS[k];
    const gap = Math.hypot(path[m][0] - goal[0], path[m][1] - goal[1]);
    if (!k) return '$θ = 0$ なら、足すのは 1 だけです。角のつまみを右へ動かすと、上へ、左へと曲がる道がのびます。';
    if (gap > 0.005) return `はじめの ${m} 項だけだと、円の上の角 $θ$ の点から、約 ${gap.toFixed(2)} 離れています。項を増やしてください。`;
    return k === 12 ? `${m} 項まで足すと、−1 のすぐそばに着きます。半径 1 の円を、ちょうど半周した所です。` : `${m} 項まで足すと、半径 1 の円の上の、角が $θ$ の点のすぐそばに着きます。`;
  },
});
