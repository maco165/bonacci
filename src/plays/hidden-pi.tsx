import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 山の置き方。半径 1 が 48。ななめ上から見るので、円はたてに 0.3 倍のだ円になる。高さは見やすいように 2 倍に伸ばして、1 が 92 */
const [UNIT, TALL, FLAT, MID, FLOOR] = [48, 92, 0.3, 170, 116];
/** 輪の幅 */
const STEP = 0.25;
/** 下のものさし。体積 1 が 88 */
const [LEFT, ONE, BAR] = [24, 88, 212];

const high = (r: number) => Math.exp(-r * r);
/** 半径 r の輪の、横の長さの半分と、中心の高さ */
const at = (r: number) => ({ w: r * UNIT, y: FLOOR - high(r) * TALL });
/** 半径 r の輪と、1 つ内側の輪の間の斜面。横の線は、2 つのだ円の両方にふれる線。なだらかで、奥まで見える所には無い */
const slope = (r: number) => {
  const [low, top] = [at(r), at(r - STEP)];
  if (r === STEP) return `M${MID - low.w} ${r1(low.y)}Q${MID} ${r1(2 * top.y - low.y)} ${MID + low.w} ${r1(low.y)}`;
  const sin = (STEP * UNIT * FLAT) / (low.y - top.y);
  if (sin >= 1) return '';
  const touch = (o: typeof low, side: number) => `${r1(MID + side * o.w * Math.sqrt(1 - sin * sin))} ${r1(o.y - o.w * FLAT * sin)}`;
  return `M${touch(low, -1)}L${touch(top, -1)}L${touch(top, 1)}L${touch(low, 1)}`;
};
/** 半径 r の輪から床まで続く筒の、手前の輪かく。体積は床まで数えるので、表面だけの体積に見えないように点線で見せる */
const wall = (r: number) => { const { w, y } = at(r); return `M${MID - w} ${r1(y)}V${FLOOR}a${w} ${r1(w * FLAT)} 0 0 0 ${2 * w} 0V${r1(y)}`; };
const volume = (r: number) => Math.PI * (1 - high(r));
/** 99% からは、100% と書かないように、けたを増やす */
const percent = (r: number) => { const v = 100 * (1 - high(r)); const k = v < 99 ? 1 : v < 99.9 ? 10 : 100; return n(Math.round(v * k) / k); };

export default play({
  sliders: [{ key: 'R', name: '半径 $R$', min: 0.25, max: 3, step: STEP, start: 1 }],
  draw: ({ R }) => (
    <Svg h={236} label={`高さが $e^{−r^2}$ の山を、ななめ上から見た図。中心から半径 ${n(R)} までに色が付き、いちばん外の赤い輪から床まで、筒の形に点線がある。下のものさしでは、そこまでの体積が約 ${volume(R).toFixed(3)} で、$π$ の約 ${percent(R)}%`}>
      {range(STEP, 3, STEP).reverse().map((r) => {
        const ring = { cx: MID, cy: r1(at(r).y), rx: r * UNIT, ry: r1(r * UNIT * FLAT) };
        const paint = r === R ? { fill: C.red, 'fill-opacity': 0.4, stroke: C.red, 'stroke-width': 2 } : r < R ? { fill: C.blue, 'fill-opacity': 0.25, stroke: C.blue } : { fill: 'none', stroke: C.soft, 'stroke-opacity': 0.6 };
        const side = slope(r);
        // 奥の輪を隠すために、先に地の色でぬる
        return <g key={r}><ellipse {...ring} fill={C.face} /><ellipse {...ring} {...paint} />{side && <><path d={side} fill={C.face} /><path d={side} {...paint} /></>}</g>;
      })}
      <path d={wall(R)} fill="none" stroke={C.red} stroke-width="1.500" stroke-dasharray="4 3" />
      <Tx x={12} y={22} s="高さは 2 倍に伸ばした図" at="start" size={12} c="soft" />
      <rect x={LEFT} y={BAR - 20} width={r1(volume(R - STEP) * ONE)} height="20" fill={C.blue} opacity="0.6" />
      <rect x={r1(LEFT + volume(R - STEP) * ONE)} y={BAR - 20} width={r1(Math.max((volume(R) - volume(R - STEP)) * ONE, 0.6))} height="20" fill={C.red} opacity="0.8" />
      <path d={`M${LEFT} ${BAR - 25}V${BAR}H334${[1, 2, 3].map((v) => `M${LEFT + v * ONE} ${BAR - 4}v8`).join('')}`} fill="none" stroke={C.ink} stroke-width="1.500" />
      <path d={`M${r1(LEFT + Math.PI * ONE)} ${BAR - 28}V${BAR}`} stroke={C.ink} stroke-width="1.500" stroke-dasharray="4 3" />
      <Tx x={r1(LEFT + Math.PI * ONE)} y={BAR - 33} s="$π$" size={16} />
      {[0, 1, 2, 3].map((v) => <Tx key={v} x={LEFT + v * ONE} y={BAR + 18} s={v} size={13} c="soft" />)}
      <Tx x={LEFT} y={BAR - 33} s={`床までの体積 約 ${volume(R).toFixed(3)}`} at="start" size={15} bold />
    </Svg>
  ),
  say: ({ R }) => `半径 ${n(R)} までの体積は約 **${volume(R).toFixed(3)}** で、$π$ の約 ${percent(R)}% です。${R === 3 ? '山はどこまでも続きますが、体積は $π$ を超えず、近づいていくだけです。' : `いちばん外の赤い筒は、まわりの長さが $2π × ${n(R)}$、高さが約 ${n(Number(high(R).toPrecision(2)))} です。`}`,
});
