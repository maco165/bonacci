import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 標準正規分布で、z より下の割合 */
export const below = (z: number): number => {
  if (Math.abs(z) > 8) return z > 0 ? 1 : 0;
  let [term, all] = [z, z];
  for (let k = 3; Math.abs(term) > 1e-12; k += 2) all += term = (term * z * z) / k;
  return 0.5 + (all * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI);
};
/** n 回の勝率の標準偏差 (ポイント)。勝率が 50% から遠くないので、どの勝率でも 50% のときの幅を使う */
export const wide = (n: number) => 50 / Math.sqrt(n);
/** 本当の勝率が p% のとき、n 回で、両側 5% の線を超える確率 (%)。正規分布の近い値 */
export const power = (p: number, n: number) => 100 * (below((p - 50) / wide(n) - 1.96) + below((50 - p) / wide(n) - 1.96));

/** 確率 (%) の書き方。0% と 100% には、ちょうどならないので「ほぼ」と書く */
const about = (v: number) => (v > 99.5 ? 'ほぼ 100%' : v < 0.5 ? 'ほぼ 0%' : `約 ${Math.round(v)}%`);

const [LEFT, FLOOR, HIGH] = [20, 142, 104];
/** 勝率 30% から 80% まで */
const X = (v: number) => r1(LEFT + (v - 30) * 6);
const hill = (m: number, s: number, from = 30, to = 80) => {
  const step = Math.min(0.5, s / 8);
  const vs = range(0, Math.ceil((to - from) / step)).map((k) => Math.min(from + k * step, to));
  return vs.map((v) => `${X(v)} ${r1(FLOOR - HIGH * Math.exp(-(((v - m) / s) ** 2) / 2))}`).join('L');
};

export default play({
  sliders: [{ key: 'n', name: '試す回数', min: 40, max: 1000, step: 4, start: 100, unit: '回' }],
  switches: [{ key: 'p', name: '本当の勝率', opts: ['60%', '55%'] }],
  draw: ({ n, p }) => {
    const [real, s] = [p ? 55 : 60, wide(n)];
    const [low, high] = [50 - 1.96 * s, 50 + 1.96 * s];
    const seen = power(real, n);
    return (
      <Svg h={232} label={`${n} 回試した勝率の散らばりを表す、2 つの山。青は偶然だけで、真ん中が 50%。赤は本当の勝率が ${real}% のときで、真ん中が ${real}%。両側 5% の線は約 ${num(+low.toFixed(1))}% と約 ${num(+high.toFixed(1))}%。線の外にある赤い山の割合、つまり検出力は${about(seen)}`}>
        <path d={`M${X(30)} ${FLOOR}L${hill(50, s)}L${X(80)} ${FLOOR}z`} fill={C.blue} fill-opacity="0.18" stroke="none" />
        <path d={`M${X(high)} ${FLOOR}L${hill(real, s, high, 80)}L${X(80)} ${FLOOR}zM${X(30)} ${FLOOR}L${hill(real, s, 30, low)}L${X(low)} ${FLOOR}z`} fill={C.red} fill-opacity="0.45" stroke="none" />
        <path d={`M${hill(50, s)}`} fill="none" stroke={C.blue} stroke-width="2.4" />
        <path d={`M${hill(real, s)}`} fill="none" stroke={C.red} stroke-width="2.4" />
        {[low, high].map((v) => <path key={v} d={`M${X(v)} 30V${FLOOR}`} stroke={C.ink} stroke-width="1.6" stroke-dasharray="4 4" />)}
        <Tx x={X(50) + 6} y={20} s="偶然だけ" at="end" size={14} bold c="blue" />
        <Tx x={X(real) - 6} y={20} s={`本当の勝率 ${real}%`} at="start" size={14} bold c="red" />
        <path d={`M8 ${FLOOR}H332`} stroke={C.ink} stroke-width="1.5" />
        {range(30, 80, 10).map((v) => <g key={v}><path d={`M${X(v)} ${FLOOR}v5`} stroke={C.ink} stroke-width="1.5" /><Tx x={X(v)} y={FLOOR + 19} s={`${v}%`} size={13} /></g>)}
        <Tx x={LEFT} y={186} s={`見つける (検出力) ${about(seen)}`} at="start" size={14} bold c="red" />
        <Tx x={320} y={186} s={`見のがす ${seen > 99.5 ? 'ほぼ 0%' : `約 ${100 - Math.round(seen)}%`}`} at="end" size={13} />
        <rect x={LEFT} y={194} width="300" height="15" fill="none" stroke={C.ink} stroke-width="1.3" />
        <rect x={LEFT} y={194} width={r1(3 * seen)} height="15" fill={C.red} />
        <path d={`M${LEFT + 240} 190v23`} stroke={C.ink} stroke-width="1.8" />
        <Tx x={LEFT + 240} y={227} s="80%" size={13} />
      </Svg>
    );
  },
  say: ({ n, p }) => {
    const real = p ? 55 : 60;
    return `正規分布の近い値です。${n} 回なら、偶然の幅は約 ${num(+wide(n).toFixed(1))} ポイントです。本当の勝率が ${real}% のとき、${about(power(real, n))} の確率で線を超えます。`;
  },
});
