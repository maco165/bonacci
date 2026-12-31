import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 10 回投げて、表が 7 回 */
const [THROWS, HEADS] = [10, 7];
const BEST = HEADS / THROWS;
/** 10 回から k 回を選ぶ、並びの数 */
const ways = range(1, THROWS).reduce((all, k) => [...all, (all[k - 1] * (THROWS - k + 1)) / k], [1]);
/** 表の確率が p のコインを 10 回投げて、表が k 回になる確率 */
const chance = (p: number, k: number) => ways[k] * p ** k * (1 - p) ** (THROWS - k);

const [FLOOR, TALL] = [186, 380];
const [LEFT, SLOT] = [8, 14];
const [START, WIDE] = [196, 134];
const X = (p: number) => r1(START + p * WIDE);
const Y = (v: number) => r1(FLOOR - v * TALL);
const curve = `M${range(0, 60).map((i) => `${X(i / 60)} ${Y(chance(i / 60, HEADS))}`).join('L')}`;

export default play({
  sliders: [{ key: 'p', name: '表の出る確率 p', min: 0.1, max: 0.9, step: 0.05, start: 0.5, fmt: (v) => num(tidy(v)) }],
  draw: ({ p }) => {
    const now = chance(p, HEADS);
    const bars = range(0, THROWS).map((k) => chance(p, k));
    return (
      <Svg h={222} label={`左は、表の確率が ${num(p)} のコインを 10 回投げたときの、表の回数の分布。0 回から順に ${bars.map((v) => v.toFixed(3)).join('、')}。赤い棒は 7 回。右は、赤い棒の高さが p でどう変わるかの曲線で、0.7 でいちばん高い。いまの点は、p が ${num(p)} で高さ ${now.toFixed(3)}`}>
        <Tx x={LEFT + (SLOT * 11) / 2} y={16} s={`$p = ${num(p)}$ の、表の回数`} size={13.5} bold />
        <Tx x={START + WIDE / 2} y={16} s="赤い棒の高さ" size={13.5} bold />
        <path d={`M${X(BEST)} ${FLOOR}V${Y(chance(BEST, HEADS))}`} stroke={C.soft} stroke-width="1.2" stroke-dasharray="3 3" />
        {bars.map((v, k) => v > 0.0005 && <rect key={k} x={LEFT + SLOT * k + 1} y={Y(v)} width={SLOT - 2} height={r1(FLOOR - Y(v))} fill={k === HEADS ? C.red : C.blue} fill-opacity={k === HEADS ? 1 : 0.45} />)}
        <path d={curve} fill="none" stroke={C.blue} stroke-width="2.5" stroke-linejoin="round" />
        <path d={`M${LEFT + SLOT * (HEADS + 1)} ${Y(now)}H${X(p)}`} stroke={C.red} stroke-width="1.5" stroke-dasharray="4 3" />
        <circle cx={X(p)} cy={Y(now)} r="5.5" fill={C.red} stroke={C.face} stroke-width="1.5" />
        <path d={`M4 ${FLOOR}H168M${START - 6} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {[0, 2, 4, 6, 7, 8, 10].map((k) => <Tx key={k} x={LEFT + SLOT * (k + 0.5)} y={FLOOR + 16} s={k} size={12} bold={k === HEADS} c={k === HEADS ? 'red' : 'ink'} />)}
        <Tx x={LEFT + (SLOT * 11) / 2} y={FLOOR + 32} s="表の回数 (10 回中)" size={12} c="soft" />
        {[0, 0.5, BEST, 1].map((v) => <Tx key={v} x={X(v)} y={FLOOR + 16} s={num(v)} size={12} bold={v === BEST} />)}
        <Tx x={START + WIDE / 2} y={FLOOR + 32} s="表の出る確率 $p$" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ p }) => {
    const now = chance(p, HEADS);
    const v = now < 0.0005 ? 'ほとんど 0' : `約 ${now.toFixed(3)}`;
    if (Math.abs(p - BEST) < 1e-9) return `$p = 0.7$ で、赤い棒がいちばん高くなりました。この $p$ は、$7 ÷ 10$ と同じ値です。表が 7 回になる確率は、${v} です。`;
    return `$p = ${num(p)}$ なら、10 回中 7 回が表になる確率は、${v} です。${p < BEST ? '$p$ を大きくすると、赤い棒はまだ高くなります。' : '$p$ が大きすぎて、赤い棒は低くなりました。'}`;
  },
});
