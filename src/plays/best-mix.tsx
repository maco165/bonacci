import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** [揺れ, 収益率の平均] (%)。A と B の相関は 0 */
const [A, B] = [[10, 4], [20, 8]];
/** B を b% 混ぜたときの [揺れ, 平均] (%) */
const mix = (b: number) => [Math.hypot((1 - b / 100) * A[0], (b / 100) * B[0]), tidy(((100 - b) * A[1] + b * B[1]) / 100)];
/** 揺れが同じになる、もう 1 つの B の割合は 40 − b。B が 40% より多いと、もう 1 つは無い */
const [LOW, SAME] = [20, 40];
const near = (v: number) => `${Math.abs(r1(v) - v) < 1e-9 ? '' : '約 '}${num(r1(v))}%`;
/** 文の途中に置く形。「約」が付かないときは、数の前を 1 つあける */
const within = (v: number) => near(v).replace(/^(?!約)/, ' ');
const [LEFT, FLOOR] = [40, 168];
const [X, Y] = [(v: number) => r1(LEFT + (v - 6) * 18.6), (v: number) => r1(FLOOR - (v - 3) * 27.5)];
const spot = (b: number) => { const [x, y] = mix(b); return [X(x), Y(y)]; };
const path = (from: number, to: number) => `M${range(from, to, 2).map((b) => spot(b).join(' ')).join('L')}`;

export default play({
  sliders: [{ key: 'b', name: 'B の割合', min: 0, max: 100, step: 5, start: 40, unit: '%' }],
  draw: ({ b }) => {
    const [risk, mean] = mix(b);
    const pair = b <= SAME && b !== LOW ? SAME - b : null;
    const split = r1(LEFT + (100 - b) * 2.9);
    /** 点の名前。曲線の外側 (左) に置く。いちばん左より下の点は、少し下げる */
    const name = (v: number, bold: boolean) => { const [x, y] = spot(v); return <Tx x={x - 11} y={v < LOW ? y + 15 : v === LOW ? y + 5 : y - 5} s={`B ${v}%`} at="end" size={14} c={bold ? 'red' : 'ink'} bold={bold} halo />; };
    return (
      <Svg h={236} label={`横は揺れ、縦は収益率の平均。A だけの点は揺れ 10%、平均 4%、B だけの点は揺れ 20%、平均 8%。混ぜた点は、2 点を結ぶ直線より左へふくらんだ曲線の上を動く。B が ${b}% の点は、揺れ${within(risk)}、平均 ${mean}%${pair === null ? '' : `。揺れが同じもう 1 つの点は、B が ${pair}% で、平均 ${mix(pair)[1]}%`}`}>
        {range(4, 8).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H330`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {range(8, 20, 2).map((v) => <g key={v}><path d={`M${X(v)} 10V${FLOOR}`} stroke={C.line} /><Tx x={X(v)} y={FLOOR + 15} s={v} size={12.5} c="soft" /></g>)}
        <path d={`M${LEFT} 8V${FLOOR}H332`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <Tx x={LEFT + 6} y={16} s="収益率の平均 (%)" at="start" size={12.5} c="soft" halo />
        <Tx x={332} y={FLOOR - 7} s="揺れ (%)" at="end" size={12.5} c="soft" halo />
        <path d={`M${spot(0)}L${spot(100)}`} stroke={C.soft} stroke-width="1.5" stroke-dasharray="4 4" />
        <path d={path(0, LOW)} fill="none" stroke={C.soft} stroke-width="3.5" stroke-linecap="round" />
        <path d={path(LOW, 100)} fill="none" stroke={C.blue} stroke-width="4" stroke-linecap="round" />
        {[0, 100].map((v) => <circle key={v} cx={spot(v)[0]} cy={spot(v)[1]} r="4.5" fill={C.ink} />)}
        <Tx x={spot(0)[0] + 9} y={spot(0)[1] + 13} s="A" at="start" size={15} bold halo /><Tx x={spot(100)[0] + 10} y={spot(100)[1] + 5} s="B" at="start" size={15} bold halo />
        {pair !== null && (
          <g>
            <path d={`M${spot(b)}L${spot(pair)}`} stroke={C.red} stroke-width="2" stroke-dasharray="3 3" />
            <circle cx={spot(pair)[0]} cy={spot(pair)[1]} r="6" fill={C.face} stroke={C.red} stroke-width="2.2" />
            {name(pair, false)}
          </g>
        )}
        <circle cx={spot(b)[0]} cy={spot(b)[1]} r="6.5" fill={C.red} stroke={C.face} stroke-width="1.5" />
        {name(b, true)}
        <rect x={LEFT} y="193" width="290" height="17" fill={C.gold} fill-opacity=".45" />
        <rect x={LEFT} y="193" width={r1(split - LEFT)} height="17" fill={C.line} />
        <path d={`M${split} 193v17`} stroke={C.ink} stroke-width="1.5" />
        {b < 90 && <Tx x={LEFT + 6} y={206.5} s={`A ${100 - b}%`} at="start" size={13.5} />}
        {b > 10 && <Tx x={324} y={206.5} s={`B ${b}%`} at="end" size={13.5} />}
        <Tx x={LEFT} y={230} s={`揺れ ${near(risk)}`} at="start" size={14.5} bold />
        <Tx x={LEFT + 130} y={230} s={`平均 ${mean}%`} at="start" size={14.5} bold />
      </Svg>
    );
  },
  say: ({ b }) => {
    const [risk, mean] = mix(b);
    const [same, other] = [SAME - b, b <= SAME ? mix(SAME - b)[1] : 0];
    const now = `揺れは${within(risk)}、平均は ${mean}% です。`;
    if (b === 0) return `A だけのとき、${now}真上の B ${same}% の点は、揺れが同じで、平均は ${other}% です。`;
    if (b < LOW) return `B が ${b}% のとき、${now}真上の B ${same}% の点は、揺れが同じで、平均は ${other}% です。`;
    if (b === LOW) return `B が ${b}% の点が、いちばん左です。揺れは${within(risk)} で、どの混ぜ方より小さくなります。平均は ${mean}% です。`;
    if (b < SAME) return `B が ${b}% のとき、${now}揺れが同じ B ${same}% の点は、真下にあって、平均は ${other}% です。`;
    if (b === SAME) return `B が ${b}% のとき、揺れは 10% で、A だけのときと同じです。平均は **${mean}%** で、A だけの ${other}% より高くなります。`;
    if (b === 100) return `B だけのとき、${now}平均がいちばん高く、揺れもいちばん大きい点です。`;
    return `B が ${b}% のとき、${now}揺れが同じ混ぜ方は、ほかにありません。平均を上げるほど、揺れも大きくなります。`;
  },
});
