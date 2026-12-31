import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** A の 4 回は 8, 9, 10, 13、B の 4 回は 4, 5, 6, 7 */
const VALUES = [4, 5, 6, 7, 8, 9, 10, 13];
const TOTAL = VALUES.reduce((s, v) => s + v, 0);
/** 名札の付け方 70 通り。差の大きい順 */
const WAYS = range(0, 255).map((bits) => VALUES.map((_, i) => (bits >> i) % 2 === 1)).filter((on) => on.filter(Boolean).length === 4)
  .map((on, i) => { const a = VALUES.reduce((s, v, k) => s + (on[k] ? v : 0), 0); return { on, i, a: a / 4, b: (TOTAL - a) / 4, diff: (2 * a - TOTAL) / 4 }; })
  .sort((p, q) => q.diff - p.diff || q.i - p.i);
/** 差が d 以上になる付け方の数 */
const over = (d: number) => WAYS.filter((w) => w.diff >= d).length;

const [FLOOR, STEP] = [196, 13];
const X = (d: number) => r1(170 + d * 33);

export default play({
  sliders: [{ key: 'k', name: '名札の付け方 (差の大きい順)', min: 1, max: 70, start: 1, unit: '番目' }],
  draw: ({ k }) => {
    const now = WAYS[k - 1];
    return (
      <Svg h={236} label={`8 つの値に付けた名札。${VALUES.map((v, i) => `${v} は ${now.on[i] ? 'A' : 'B'}`).join('、')}。A の平均は ${num(now.a)}、B の平均は ${num(now.b)} で、差は ${num(now.diff)}。下は、70 通りの付け方の差を、点で積んだ図。差が ${num(now.diff)} 以上の ${over(now.diff)} 個が赤い`}>
        {VALUES.map((v, i) => (
          <g key={v}>
            <rect x={13 + i * 40} y={4} width="34" height="24" rx="4" fill={now.on[i] ? C.blue : 'none'} stroke={now.on[i] ? C.blue : C.soft} stroke-width="1.5" />
            <Tx x={30 + i * 40} y={22} s={now.on[i] ? 'A' : 'B'} size={16} bold c={now.on[i] ? 'on' : 'ink'} />
            <Tx x={30 + i * 40} y={51} s={v} size={19} bold />
          </g>
        ))}
        <Tx x={170} y={79} s={`$${num(now.a)} − ${num(now.b)} = ${num(now.diff)}$`} size={19} bold />
        <Tx x={14} y={79} s="平均の差" at="start" size={14} />
        <Tx x={14} y={104} s={`${num(now.diff)} 以上`} at="start" size={14} />
        <Tx x={14} y={122} s={`${over(now.diff)} 通り`} at="start" size={15} bold c="red" />
        {WAYS.map((w, i) => {
          const same = WAYS.slice(0, i).filter((o) => o.diff === w.diff).length;
          return <circle key={i} cx={X(w.diff)} cy={r1(FLOOR - 8 - same * STEP)} r="5.8" fill={w.diff >= now.diff ? C.red : C.blue} stroke={i === k - 1 ? C.ink : 'none'} stroke-width="2.4" />;
        })}
        <path d={`M8 ${FLOOR}H332`} stroke={C.ink} stroke-width="1.5" />
        {range(-4, 4, 2).map((d) => <g key={d}><path d={`M${X(d)} ${FLOOR}v5`} stroke={C.ink} stroke-width="1.5" /><Tx x={X(d)} y={FLOOR + 20} s={num(d)} size={14} /></g>)}
        <Tx x={170} y={FLOOR + 37} s="70 通りの付け方の、差" size={13} c="soft" />
      </Svg>
    );
  },
  say: ({ k }) => {
    const { diff } = WAYS[k - 1];
    const count = over(diff);
    if (k === 1) return 'もとの名札のままです。差は 4.5 で、4.5 以上になるのは 70 通りのうち 1 通りだけです。片側の $p$ 値は ${1|70} ≒ 0.014$ です。';
    return `名札をこう付けかえると、差は ${num(diff)} です。${num(diff)} 以上になるのは、70 通りのうち ${count} 通りで、${count % 7 ? '約 ' : ''}${count % 7 ? ((100 * count) / 70).toFixed(count < 7 ? 1 : 0) : (100 * count) / 70}% です。${diff < 0 ? 'A の平均のほうが小さいので、A が大きい側の端にはなりません。' : count > 14 ? '差が無くても、よく出る大きさです。' : ''}`;
  },
});
