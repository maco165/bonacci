import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const [PEOPLE, MOST, RED] = [200, 100, 5]; // 人の数、歩数の上限、赤くする人
/** 人ごとの、0 歩から 100 歩までの場所。どの一歩も、五分五分で +1 か −1 */
const WALKS = (() => { const r = rand(1905); return range(1, PEOPLE).map(() => { let at = 0; return [0, ...range(1, MOST).map(() => (at += r.pick([1, -1])))]; }); })();
const [TOP, FLOOR] = [30, 172];
const X = (at: number) => r1(170 + at * 5);
/** 人ごとの高さ。歩いても変わらない。隣の番号どうしが離れるように散らす */
const Y = range(0, PEOPLE - 1).map((i) => r1(TOP + 6 + ((i * 0.618034) % 1) * (FLOOR - TOP - 12)));
/** 平方根。割り切れないときは小数第 1 位まで */
const root = (n: number) => { const v = Math.sqrt(n); return Number.isInteger(v) ? `= ${v}` : `≒ ${v.toFixed(1)}`; };
const sqrt = (n: number) => `√${n > 9 ? `{${n}}` : n}`;

export default play({
  sliders: [{ key: 'n', name: '歩数', min: 0, max: MOST, start: 49, unit: '歩' }],
  draw: ({ n }) => {
    const now = WALKS.map((w) => w[n]);
    const side = Math.sqrt(n);
    const mean = num(r1(now.reduce((s, v) => s + v * v, 0) / PEOPLE));
    const dot = (i: number) => <circle key={i} cx={X(now[i])} cy={Y[i]} r="2.6" />;
    const all = range(0, PEOPLE - 1).filter((i) => i !== RED);
    return (
      <Svg h={214} label={`${PEOPLE} 人が 0 から同時に歩き出し、それぞれ右か左へ ${n} 歩動いたあとの場所。横が場所で、−30 から 30 まで。青い帯は −√${n} から √${n} まで (√${n} ${root(n)})。帯の中に ${now.filter((v) => Math.abs(v) <= side).length} 人。場所の 2 乗の平均は ${mean}。赤い 1 人は、いま ${num(now[RED])} の所。コンピューターで試した 1 つの例`}>
        <rect x={X(-side)} y={TOP} width={r1(side * 10)} height={FLOOR - TOP} fill={C.blue} opacity="0.16" />
        <path d={`M${X(-side)} ${TOP}V${FLOOR}M${X(side)} ${TOP}V${FLOOR}`} stroke={C.blue} stroke-width="2.5" />
        <g fill={C.soft} opacity="0.75">{all.filter((i) => Math.abs(now[i]) > side).map(dot)}</g>
        <g fill={C.blue}>{all.filter((i) => Math.abs(now[i]) <= side).map(dot)}</g>
        <circle cx={X(now[RED])} cy={Y[RED]} r="6.5" fill={C.red} stroke={C.face} stroke-width="2" />
        <path d={`M8 ${FLOOR}H332`} stroke={C.ink} stroke-width="1.5" />
        {range(-30, 30, 10).map((v) => <g key={v}><path d={`M${X(v)} ${FLOOR}v5`} stroke={C.ink} /><Tx x={X(v)} y={FLOOR + 19} s={num(v)} size={13} /></g>)}
        <Tx x={332} y={FLOOR + 36} s="場所" at="end" size={13} c="soft" />
        <Tx x={8} y={17} s={`標準偏差 $${sqrt(n)} ${root(n)}$`} at="start" size={14} bold c="blue" />
        <Tx x={332} y={17} s={`場所の 2 乗の平均 ${mean}`} at="end" size={13} />
      </Svg>
    );
  },
  say: ({ n }) => {
    const now = WALKS.map((w) => w[n]);
    if (!n) return '全員が 0 の所にいます。歩数のつまみを右へ動かすと、それぞれが、右か左へ 1 ずつ動きます。';
    return `例の ${PEOPLE} 人のうち ${now.filter((v) => Math.abs(v) <= Math.sqrt(n)).length} 人が、$−${sqrt(n)}$ から $${sqrt(n)}$ までの青い帯にいます。赤い人は、いま ${num(now[RED])} の所です。次の一歩が右か左かは、分かりません。`;
  },
});
