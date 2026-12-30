import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 横は賭ける割合 (%)、縦は持ち点が何倍になるか */
const [LEFT, FLOOR, WIDE, TALL, TOP] = [38, 190, 288, 158, 8];
const X = (f: number) => r1(LEFT + (f / 100) * WIDE);
const Y = (v: number) => r1(FLOOR - (v / TOP) * TALL);
/** n 回のうち、ちょうど 6 割勝ったとき、毎回 f% を賭けると、持ち点は何倍か */
const times = (n: number, f: number) => (1 + f / 100) ** (0.6 * n) * (1 - f / 100) ** (0.4 * n);
const told = (v: number) => (v < 0.01 ? ' 0.01 倍より少なく' : `約 ${num(Math.round(v * 100) / 100)} 倍に`);

export default play({
  sliders: [
    { key: 'f', name: '毎回賭ける割合', min: 0, max: 100, step: 5, start: 100, unit: '%' },
    { key: 'n', name: 'くり返す回数', min: 10, max: 100, step: 10, start: 100, unit: '回' },
  ],
  draw: ({ f, n }) => (
    <Svg h={232} label={`勝率 60% のゲームを ${n} 回して、ちょうど ${Math.round(0.6 * n)} 回勝ったときの図。横が毎回賭ける割合、縦が持ち点が何倍になるか。曲線は、0% で 1 倍、20% でいちばん高い約 ${num(Math.round(times(n, 20) * 100) / 100)} 倍、約 39% で 1 倍に戻り、そのあとは 0 に近づき、100% で 0。いまの割合は ${f}%`}>
      {range(0, TOP, 2).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
      <path d={`M${LEFT} ${Y(1)}H336`} stroke={C.ink} stroke-dasharray="5 4" />
      <Tx x={336} y={Y(1) - 6} s="元の点" at="end" size={12.5} />
      <path d={`M${range(0, 100, 1).map((v) => `${X(v)} ${Y(times(n, v))}`).join('L')}`} fill="none" stroke={C.blue} stroke-width="2.5" stroke-linejoin="round" />
      <path d={`M${LEFT} ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
      <path d={`M${X(f)} ${FLOOR}V${Y(times(n, f))}`} stroke={C.red} stroke-width="1.5" />
      <circle cx={X(f)} cy={Y(times(n, f))} r="5.5" fill={C.red} stroke={C.face} stroke-width="1.5" />
      {range(0, 100, 20).map((v) => <Tx key={v} x={X(v)} y={FLOOR + 17} s={v} size={12.5} />)}
      <Tx x={336} y={FLOOR + 32} s="毎回賭ける割合 (%)" at="end" size={12.5} />
      <Tx x={LEFT - 24} y={13} s="持ち点は何倍になるか" at="start" size={13} />
    </Svg>
  ),
  say: ({ f, n }) => {
    const [win, v] = [Math.round(0.6 * n), times(n, f)];
    if (f === 100) return `${n} 回のうち ${win} 回勝っても、持ち点は 0 です。全部賭けると、1 回負けただけで無くなるからです。`;
    if (f === 0) return '賭けなければ、持ち点は元のままです。';
    return `毎回 ${f}% を賭けて、${n} 回のうち ${win} 回勝つと、持ち点は${told(v)}なります。${f === 20 ? 'この形では、ここがいちばん高い所です。' : v < 1 ? '勝つほうが多いのに、元より減っています。' : ''}`;
  },
});
