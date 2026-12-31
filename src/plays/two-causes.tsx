import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** [気温, 休日なら 1, 売れた数]。2 × 気温 + 20 × (休日なら 1) に、ぴったり合う */
const DAYS = [[20, 0, 40], [22, 0, 44], [28, 1, 76], [30, 1, 80]] as const;
const [MID, SPREAD] = [25, 68]; // 気温の平均と、平均との差の 2 乗の和
const [LEFT, FLOOR] = [36, 176];
const X = (t: number) => r1(LEFT + (t - 18) * 21);
const Y = (v: number) => r1(FLOOR - v * 1.62);
/** 休日の 2 点から cut 個ずつ引いた 4 点の、回帰直線と、ずれの 2 乗の和 */
const fit = (cut: number) => {
  const ys = DAYS.map(([, rest, y]) => y - rest * cut);
  const mean = ys.reduce((s, y) => s + y, 0) / ys.length;
  const slope = DAYS.reduce((s, [t], i) => s + (t - MID) * (ys[i] - mean), 0) / SPREAD;
  const f = (t: number) => mean + slope * (t - MID);
  return { ys, slope, f, loss: DAYS.reduce((s, [t], i) => s + (ys[i] - f(t)) ** 2, 0) };
};
/** 小数第 2 位まで。割り切れなければ「約」を付ける */
const near = (v: number) => { const s = Math.round(v * 100) / 100; return `${Math.abs(s - v) < 1e-9 ? '' : '約 '}${num(s)}`; };
/** 文の途中に置く形。「約」が付かないときは、数の前を 1 つあける */
const within = (v: number) => near(v).replace(/^(?!約)/, ' ');

export default play({
  sliders: [{ key: 'cut', name: '休日の 2 点から引く数', min: 0, max: 30, start: 0, unit: '個' }],
  draw: ({ cut }) => {
    const { ys, slope, f, loss } = fit(cut);
    return (
      <Svg h={238} label={`横は気温、縦は売れた数。平日の 2 点は (20, 40) と (22, 44)。休日の 2 点は、${cut ? `${cut} 個ずつ引いて、` : ''}(28, ${ys[2]}) と (30, ${ys[3]})。4 点に合わせた直線の傾きは ${near(slope)}、ずれの 2 乗の和は ${near(loss)}。点線は、平日の 2 点を通る、傾き 2 の直線`}>
        {range(0, 80, 20).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H330`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {[20, 25, 30].map((t) => <Tx key={t} x={X(t)} y={FLOOR + 16} s={`${t} 度`} size={12.5} c="soft" />)}
        <Tx x={LEFT + 6} y={14} s="売れた数 (個)" at="start" size={12.5} c="soft" />
        <path d={`M${LEFT} 8V${FLOOR}H330`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <path d={`M${X(18)} ${Y(36)}L${X(32)} ${Y(64)}`} stroke={C.blue} stroke-width="2" stroke-dasharray="6 4" />
        {DAYS.slice(2).map(([t, , y], i) => (
          <g key={t}>
            <path d={`M${X(t)} ${Y(y)}V${Y(2 * t)}`} stroke={C.red} stroke-width="1.5" stroke-dasharray="2 3" />
            {cut > 0 && <circle cx={X(t)} cy={Y(y)} r="5" fill={C.face} stroke={C.red} stroke-width="1.8" />}
            {cut > 5 && <path d={`M${X(t)} ${Y(y) + 7}V${Y(ys[i + 2]) - 7}l-3.5-5m3.5 5l3.5-5`} fill="none" stroke={C.red} stroke-width="1.8" />}
          </g>
        ))}
        <path d={`M${X(18)} ${Y(f(18))}L${X(32)} ${Y(f(32))}`} stroke={C.ink} stroke-width="2.8" />
        {DAYS.map(([t, rest], i) => <circle key={t} cx={X(t)} cy={Y(ys[i])} r="5.5" fill={rest ? C.red : C.blue} stroke={C.face} stroke-width="1.5" />)}
        <Tx x={X(21)} y={Y(42) + 26} s="平日" size={14} c="blue" bold halo />
        <Tx x={X(28) - 12} y={Y(80)} s="休日" at="end" size={14} c="red" bold halo />
        <Tx x={LEFT - 24} y={212} s={`直線の傾き ${near(slope)}`} at="start" size={14} bold />
        <Tx x={LEFT - 24} y={232} s={`ずれの 2 乗の和 ${near(loss)}`} at="start" size={14} bold />
        <rect x="186" y="221" width={r1(Math.max(loss * 6, 1))} height="13" fill={C.gold} />
      </Svg>
    );
  },
  say: ({ cut }) => {
    const { slope, loss } = fit(cut);
    if (!cut) return `4 点をまとめると、直線の傾きは${within(slope)} です。点線は平日の 2 点を延ばした線で、傾きは 2 です。`;
    if (cut === 20) return '休日の 2 点から 20 個ずつ引くと、4 点が、傾き 2 の直線に並びます。ずれの 2 乗の和は **0** です。休日の分は、20 個です。';
    return `休日の 2 点から ${cut} 個ずつ引くと、直線の傾きは${within(slope)}、ずれの 2 乗の和は${within(loss)} です。${cut < 20 ? 'まだ、休日の分が残っています。' : '引きすぎて、休日の点が点線より下にあります。'}`;
  },
});
