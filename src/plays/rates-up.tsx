import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 1 年ごとに 3 万円を 3 回、3 年後に 100 万円も受け取る債券。年ごとの、受け取る約束の額 (万円) */
const FLOWS = [3, 3, 103];
/** 左は受け取りごとの棒 (0 から 103 まで)、右は値段の目もり (85 から 110 まで) */
const [FLOOR, TALL, WIDE, AXIS] = [196, 148, 46, 262];
const H = (v: number) => r1((v / 103) * TALL);
const Y = (v: number) => r1(FLOOR - 6 - ((v - 85) / 25) * TALL);
const X = [14, 72, 130];
const now = (i: number) => FLOWS.map((v, t) => v / (1 + i / 100) ** (t + 1));
const price = (i: number) => r1(now(i).reduce((s, v) => s + v, 0));
const two = (v: number) => num(Math.round(v * 100) / 100);

export default play({
  sliders: [{ key: 'i', name: '割り引く率 (例)', min: 0, max: 8, step: 0.5, start: 4, unit: '%' }],
  draw: ({ i }) => {
    const p = price(i);
    return (
      <Svg h={232} label={`1 年後と 2 年後に 3 万円、3 年後に 103 万円を受け取る債券を、年 ${num(i)}% で割り引く図。約束の額の枠は動かず、中の青い棒が、いまの額。1 年後から順に${i ? '約' : ''} ${now(i).map(two).join('、')} 万円。右の目もりが、合計の値段で、約 ${num(p)} 万円。年 3% のときは 100 万円`}>
        <Tx x={14} y={14} s="受け取りごとの額 (万円)" at="start" size={13} />
        <rect x="16" y="46" width="13" height="13" fill="none" stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 3" /><Tx x={36} y={57.5} s="約束の額" at="start" size={14} />
        <rect x="16" y="70" width="13" height="13" fill={C.blue} /><Tx x={36} y={81.5} s="いまの額" at="start" size={14} c="blue" bold />
        {FLOWS.map((v, t) => {
          const [x, h] = [X[t], H(now(i)[t])];
          return (
            <g key={t}>
              <rect x={x} y={r1(FLOOR - h)} width={WIDE} height={h} fill={C.blue} />
              <rect x={x} y={r1(FLOOR - H(v))} width={WIDE} height={H(v)} fill="none" stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 3" />
              <Tx x={x + WIDE / 2} y={r1(FLOOR - H(v) - 7)} s={v} size={14} bold />
              <Tx x={x + WIDE / 2} y={t < 2 ? FLOOR - 28 : r1(FLOOR - h + 19)} s={two(now(i)[t])} size={14} c={t < 2 ? 'blue' : 'on'} bold />
              <Tx x={x + WIDE / 2} y={FLOOR + 17} s={`${t + 1} 年後`} size={13} />
            </g>
          );
        })}
        <path d={`M8 ${FLOOR}H182`} stroke={C.ink} stroke-width="1.5" />
        <path d="M190 122h26m-7-5l7 5l-7 5" fill="none" stroke={C.soft} stroke-width="2" /><Tx x={202} y={112} s="足す" size={13} c="soft" />
        <Tx x={334} y={14} s="値段 (万円)" at="end" size={13} />
        <path d={`M${AXIS} ${Y(110) - 6}V${Y(85) + 6}`} stroke={C.ink} stroke-width="1.5" />
        {range(85, 110, 5).map((v) => <g key={v}><path d={`M${AXIS - 4} ${Y(v)}h8`} stroke={C.ink} /><Tx x={AXIS - 9} y={Y(v) + 4.5} s={v} at="end" size={12.5} c={v === 100 ? 'ink' : 'soft'} /></g>)}
        <path d={`M${AXIS} ${Y(100)}H334`} stroke={C.ink} stroke-dasharray="4 3" />
        <path d={`M${AXIS + 3} ${Y(p)}l14-8v16z`} fill={C.red} />
        <Tx x={AXIS + 22} y={Y(p) + (Math.abs(p - 100) >= 1.5 ? 6 : p < 100 ? 14 : -8)} s={num(p)} at="start" size={18} c="red" bold halo />
      </Svg>
    );
  },
  say: ({ i }) => {
    if (i === 3) return '年 3% なら、値段はちょうど 100 万円です。毎年の 3 万円が、100 万円の 3% に当たるからです。';
    if (i === 0) return '割り引く率が 0% なら、いまの額は約束の額と同じです。値段は $3 + 3 + 103 = 109$ 万円です。';
    return `年 ${num(i)}% で割り引くと、約束の額は同じですが、いまの額は、年 3% のときより${i > 3 ? '小さく' : '大きく'}なります。足した値段は約 **${num(price(i))} 万円** で、100 万円より${i > 3 ? '低く' : '高く'}なります。`;
  },
});
