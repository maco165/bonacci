import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 晴れの次の日は 0.8、雨の次の日は 0.4 の確率で晴れる町。今日の晴れの確率が x のときの、7 日後まで */
const days = (x: number) => range(1, 7).reduce((all) => [...all, tidy(0.4 * all.at(-1)! + 0.4)], [x]);
const X = (d: number) => 44 + d * 38.500;
const Y = (p: number) => 24 + (1 - p) * 142;
const path = (x: number) => `M${days(x).map((p, d) => `${r1(X(d))} ${r1(Y(p))}`).join('L')}`;
/** 小数第 2 位まで */
const two = (p: number) => num(Math.round(p * 100) / 100);

export default play({
  sliders: [{ key: 'x', name: '今日の晴れの確率', min: 0, max: 1, step: 0.1, start: 1 }],
  draw: ({ x }) => (
    <Svg h={212} label={`晴れの次の日は 0.8、雨の次の日は 0.4 の確率で晴れる町。横が日、たてが晴れの確率。今日の晴れの確率を 0 から 1 まで変えた 11 本の線が、日がたつと、どれも 3 分の 2 の高さに集まる。青い線は、小数第 2 位までで、今日から順に ${days(x).map(two).join('、')}`}>
      {[0, 1].map((p) => <path key={p} d={`M${X(0)} ${Y(p)}H${X(7)}`} stroke={C.line} stroke-width="1.200" />)}
      {range(0, 10).map((k) => <path key={k} d={path(k / 10)} fill="none" stroke={C.soft} stroke-width="1.200" opacity="0.6" />)}
      <path d={`M${X(0)} ${r1(Y(2 / 3))}H${X(7)}`} stroke={C.red} stroke-width="1.800" stroke-dasharray="5 4" />
      <path d={path(x)} fill="none" stroke={C.blue} stroke-width="3.500" stroke-linejoin="round" />
      {days(x).map((p, d) => <circle key={d} cx={r1(X(d))} cy={r1(Y(p))} r="4.500" fill={C.blue} />)}
      <Tx x={6} y={12} s="晴れの確率" at="start" size={13} c="soft" />
      <Tx x={X(0) - 10} y={Y(1) + 5} s={1} at="end" size={13} />
      <Tx x={X(0) - 10} y={r1(Y(2 / 3) + 5)} s="${2|3}$" at="end" size={13} c="red" />
      <Tx x={X(0) - 10} y={Y(0) + 5} s={0} at="end" size={13} />
      {['今日', '明日', '2', '3', '4', '5', '6', '7 日後'].map((s, d) => <Tx key={d} x={r1(X(d))} y={186} s={s} size={13} c="soft" />)}
      {days(x).map((p, d) => <Tx key={d} x={r1(X(d))} y={206} s={two(p)} size={13} c="blue" bold />)}
    </Svg>
  ),
  say: ({ x }) => {
    const [, one, next] = days(x);
    return `晴れの次の日は 0.8、雨の次の日は 0.4 の確率で晴れる町です。今日の晴れの確率が ${num(x)} なら、明日は ${num(one)}、あさっては ${num(next)} です。7 日後は約 0.67 で、どこから始めても、$${fr(2, 3)}$ の近くに集まります。`;
  },
});
