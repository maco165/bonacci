import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, TURNS, Tx } from '../lib/svg';

/** 上はグラフ、下は面積のものさし (面積 1 が 98) */
const [LEFT, UNIT, FLOOR, TALL] = [26, 18.5, 128, 110];
const X = (v: number) => r1(LEFT + v * UNIT);
const Y = (v: number) => r1(FLOOR - v * TALL);
const [ONE, BAR] = [98, 206];
const KINDS = [
  { name: '$y = {1|x^2}$', f: (x: number) => 1 / x ** 2, area: (b: number) => 1 - 1 / b },
  { name: '$y = {1|x}$', f: (x: number) => 1 / x, area: (b: number) => Math.log(b) },
];
/** 幅が 2 倍ずつになる区切り */
const CUTS = [1, 2, 4, 8, 16];
const round = (v: number, k: number) => n(Math.round(v * k) / k);
/** 1 から b までの面積が、小数第 4 位までで書ききれなければ「約」を付ける。{1|x} の面積は、いつも「約」 */
const about = (b: number, kind: number) => (kind || !Number.isInteger((1 - 1 / b) * 10000) ? '約 ' : '');

export default play({
  sliders: [{ key: 'b', name: '右の端 $b$', min: 2, max: 16, start: 4 }],
  switches: [{ key: 'kind', name: '曲線', opts: KINDS.map((k) => k.name) }],
  draw: ({ b, kind }) => {
    const { name, f, area } = KINDS[kind];
    const parts = CUTS.slice(0, -1).map((from, i) => ({ from, to: Math.min(CUTS[i + 1], b), c: C[TURNS[i]] })).filter((p) => p.to > p.from);
    return (
      <Svg h={232} label={`曲線 ${name} と x 軸の間を、1 から ${b} まで塗った図。幅が 2 倍ずつになる所で、色を変えてある。下のものさしに、塗った面積を順に並べると、合計は ${about(b, kind)}${round(area(b), kind ? 100 : 10000)}`}>
        {parts.map(({ from, to, c }) => <path key={from} d={`M${X(from)} ${FLOOR}L${range(0, 24).map((k) => from + ((to - from) * k) / 24).map((x) => `${X(x)} ${Y(f(x))}`).join('L')}L${X(to)} ${FLOOR}z`} fill={c} opacity="0.55" />)}
        <path d={`M${range(0, 120).map((k) => 1 + (15.6 * k) / 120).map((x) => `${X(x)} ${Y(f(x))}`).join('L')}`} fill="none" stroke={C.ink} stroke-width="2" />
        <path d={`M${LEFT} 8V${FLOOR}H336M${LEFT - 4} ${Y(1)}h8${CUTS.map((v) => `M${X(v)} ${FLOOR - 3}v6`).join('')}`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <Tx x={LEFT - 8} y={Y(1) + 5} s="1" at="end" size={13} />
        {CUTS.map((v) => <Tx key={v} x={X(v)} y={FLOOR + 17} s={v} size={13} c="soft" />)}
        <Tx x={150} y={40} s={name} at="start" size={16} />
        {parts.map(({ from, to, c }) => <rect key={from} x={r1(LEFT + area(from) * ONE)} y={BAR - 24} width={r1(Math.max((area(to) - area(from)) * ONE - 1.2, 0.8))} height="24" fill={c} opacity="0.8" />)}
        <path d={`M${LEFT} ${BAR - 30}V${BAR}H336${[1, 2, 3].map((v) => `M${LEFT + v * ONE} ${BAR - 4}v8`).join('')}`} fill="none" stroke={C.ink} stroke-width="1.500" />
        <path d={`M${LEFT + ONE} ${BAR - 34}V${BAR}`} stroke={C.ink} stroke-width="1.500" stroke-dasharray="4 3" />
        {[0, 1, 2, 3].map((v) => <Tx key={v} x={LEFT + v * ONE} y={BAR + 18} s={v} size={13} c="soft" />)}
        <Tx x={336} y={BAR - 33} s={`塗った面積 ${about(b, kind)}${round(area(b), kind ? 100 : 10000)}`} at="end" size={15} bold />
      </Svg>
    );
  },
  say: ({ b, kind }) => (kind
    ? `1 から ${b} までの面積は、約 **${round(Math.log(b), 100)}** です。右の端を 2 倍にするたびに、同じ約 0.69 が増えます。どこまでも大きくなります。`
    : `1 から ${b} までの面積は、${about(b, 0)}**${round(1 - 1 / b, 10000)}** です。右の端を 2 倍にするたびに、増える分は半分になります。1 は超えません。`),
});
