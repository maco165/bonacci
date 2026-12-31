import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 標準正規分布で、z (0 以上) より上の確率。誤差が 0.0000001 より小さい近似式 */
const above = (z: number) => {
  const t = 1 / (1 + 0.2316419 * z);
  return (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
};
/** 損が x% を超える確率。揺れはどちらも 1%。混ざる方は、5 日のうち 4 日が揺れ 0.5%、1 日が揺れ 2% */
const PLAIN = (x: number) => above(x);
const MIXED = (x: number) => 0.8 * above(x / 0.5) + 0.2 * above(x / 2);

const [FROM, TO, BIN, GAP] = [1, 6, 0.1, 4.6]; // 描く損の範囲 (%)、点を積む幅 (%)、積む間隔
const X = (v: number) => r1(30 + (v - FROM) * 58);
/** 1000 日の損を、確率のとおりに大きい順に並べて、1% を超える日だけを点にする。積む幅の中では、大きい損を上に置く */
const days = (over: (x: number) => number) => {
  const stack = new Map<number, number>();
  return range(1, Math.round(1000 * over(FROM))).reverse().map((k) => {
    let [low, high] = [FROM, 9];
    for (let i = 0; i < 40; i++) { const mid = (low + high) / 2; if (over(mid) > (k - 0.5) / 1000) low = mid; else high = mid; }
    const bin = Math.floor((low - FROM) / BIN);
    const up = stack.get(bin) ?? 0;
    stack.set(bin, up + 1);
    return { loss: low, x: X(FROM + (bin + 0.5) * BIN), up };
  });
};
const ROWS = [
  { name: '正規分布', over: PLAIN, dots: days(PLAIN), floor: 122, at: 40 },
  { name: '荒れた日が混ざる', over: MIXED, dots: days(MIXED), floor: 198, at: 144 },
];
/** 1000 日あたりの回数 */
const times = (v: number) => (v >= 9.5 ? `${Math.round(v)}` : v >= 1 ? v.toFixed(1) : v.toFixed(2));

export default play({
  sliders: [{ key: 'line', name: '損の線', min: 1, max: 4, step: 0.01, start: 2.33, unit: '%' }],
  draw: ({ line }) => (
    <Svg h={234} label={`1000 日のうち、損が 1% を超える日を、損の大きさごとに点で積んだ図。点 1 つが 1 日。上は揺れ 1% の正規分布、下は、揺れ 0.5% の日が 5 日のうち 4 日、揺れ 2% の日が 1 日の割合で混ざる分布で、まとめた揺れは同じ 1%。赤い線は損 ${num(line)}%。線を超える赤い点は、上が ${ROWS[0].dots.filter((d) => d.loss > line).length} 個、下が ${ROWS[1].dots.filter((d) => d.loss > line).length} 個`}>
      <path d={`M${X(line)} 18V198`} stroke={C.red} stroke-width="2" />
      <Tx x={X(line)} y={13} s={`損 ${num(line)}%`} size={14} bold c="red" />
      {ROWS.map(({ name, over, dots, floor, at }) => (
        <g key={name}>
          {[false, true].map((out) => <g key={String(out)} fill={out ? C.red : C.blue}>{dots.filter((d) => d.loss > line === out).map((d, i) => <circle key={i} cx={d.x} cy={r1(floor - 3 - d.up * GAP)} r="2.3" />)}</g>)}
          <path d={`M24 ${floor}H336${range(FROM, TO).map((v) => `M${X(v)} ${floor}v4`).join('')}`} stroke={C.ink} stroke-width="1.3" />
          <Tx x={334} y={at} s={name} at="end" size={14} halo />
          <Tx x={334} y={at + 19} s={`1000 日に約 ${times(1000 * over(line))} 回`} at="end" size={14} bold c="red" halo />
        </g>
      ))}
      {range(FROM, TO).map((v) => <Tx key={v} x={X(v)} y={215} s={v} size={13} />)}
      <Tx x={334} y={231} s="損の大きさ (%)" at="end" size={13} c="soft" /><Tx x={24} y={231} s="点 1 つが 1 日" at="start" size={13} c="soft" />
    </Svg>
  ),
  say: ({ line }) => {
    const [a, b] = ROWS.map(({ over }) => 1000 * over(line));
    return `どちらも揺れは 1% です。${num(line)}% を超える損は、1000 日あたり、正規分布なら約 ${times(a)} 回、荒れた日が混ざると **約 ${times(b)} 回** です。${line === 2.33 ? '2.33% は、正規分布での 99% の VaR です。' : a > b && times(a) !== times(b) ? '線がこのくらい低いと、超える回数は正規分布のほうが多くなります。' : ''}`;
  },
});
