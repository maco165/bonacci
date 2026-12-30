import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const R = 5;
const S = 65; // 図の中の、半径の長さ
const [LEFT, RIGHT, BASE, ROUND] = [80, 260, 80, 168];
/** 円の道 */
const ring = (cx: number, r: number) => `M${r1(cx - r)} ${ROUND}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0z`;

export default play({
  sliders: [{ key: 'x', name: '切る高さ $x$', min: 0, max: 5, step: 0.5, start: 3 }],
  draw: ({ x }) => {
    const [w, hole] = [(Math.sqrt(R * R - x * x) * S) / R, (x * S) / R];
    const y = r1(BASE - hole);
    const blue = { fill: 'none', stroke: C.blue, 'stroke-width': 2.2, 'stroke-linejoin': 'round' as const };
    const cut = { fill: C.red, 'fill-opacity': 0.3, stroke: C.red, 'stroke-width': 2 };
    return (
      <Svg h={238} label={`半径 5 の半球と、同じ半径で高さ 5 の円柱から円すいをくりぬいた立体。高さ ${n(x)} で切った切り口は、左が円、右が輪で、面積はどちらも ${n(R * R - x * x)}π`}>
        <path d={`M${LEFT - S} ${BASE}a${S} ${S} 0 0 1 ${2 * S} 0z`} {...blue} />
        <path d={`M${RIGHT - S} ${BASE}v${-S}h${2 * S}v${S}z`} {...blue} />
        <path d={`M${RIGHT - S} ${BASE - S}L${RIGHT} ${BASE}L${RIGHT + S} ${BASE - S}`} {...blue} stroke-dasharray="4 4" />
        <path d={`M${r1(LEFT - w)} ${y}H${r1(LEFT + w)}M${RIGHT - S} ${y}H${r1(RIGHT - hole)}M${r1(RIGHT + hole)} ${y}H${RIGHT + S}`} stroke={C.red} stroke-width="3" />
        <circle cx={LEFT} cy={ROUND} r={r1(w)} {...cut} />
        <path d={`${ring(RIGHT, S)}${x ? ring(RIGHT, hole) : ''}`} fill-rule="evenodd" {...cut} />
        <Tx x={170} y={BASE - 28} s="横から" size={12.5} c="soft" /><Tx x={170} y={ROUND + 5} s="切り口" size={12.5} c="soft" />
      </Svg>
    );
  },
  say: ({ x }) => {
    if (x === 0) return '底で切ると、左も右も、面積が **$25π$** の円です。切る高さを上げると、左は円が小さくなり、右は真ん中の穴が大きくなります。';
    if (x === R) return 'いちばん上では、左の円は点になり、右の輪はふちの線だけになります。面積は、どちらも **0** です。';
    return `高さ ${n(x)} で切ると、左の円の面積は $π(25 − ${n(x * x)})$、右の輪の面積は $25π − ${n(x * x)}π$ です。どちらも **$${n(R * R - x * x)}π$** です。ほかの高さで切っても、左右の面積は同じです。`;
  },
});
