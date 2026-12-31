import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** お金の動き。1 年の率 (%)、縦の目もり (いちばん上の額、字の間隔)、額に出す小数のけた (額が小さいときも、割合と合うように) */
const MOVES = [
  { p: 5, name: '年 5% 増える', top: 450, step: 100, digits: 0 },
  { p: 0, name: '増えない', top: 125, step: 25, digits: 0 },
  { p: -3, name: '年 3% 減る', top: 125, step: 25, digits: 1 },
];
/** はじめの 100 万円が、t 年後に何万円になるか。f は、毎年の終わりに残高から引く手数料 (%) */
const sum = (g: number, f: number, t: number) => 100 * ((1 + MOVES[g].p / 100) * (1 - f / 100)) ** t;
/** 30 年後の、少なくなった割合 (%) */
const lost = (f: number) => Math.round((1 - (1 - f / 100) ** 30) * 100);
/** 図と文に出す額 (万円) */
const shown = (g: number, v: number) => +v.toFixed(MOVES[g].digits);
const man = (g: number, v: number) => `${Math.abs(v - shown(g, v)) < 1e-6 ? ' ' : '約 '}${num(shown(g, v))} 万円`;

const [LEFT, RIGHT, TOP, LOW] = [38, 196, 30, 200];
const X = (t: number) => r1(LEFT + ((RIGHT - LEFT) * t) / 30);

export default play({
  sliders: [{ key: 'f', name: '1 年の手数料 (残高に対して)', min: 0, max: 3, step: 0.5, start: 1, unit: '%' }],
  switches: [{ key: 'g', name: 'お金の動き', opts: MOVES.map((m) => m.name), start: 0 }],
  draw: ({ f, g }) => {
    const { top, step, name } = MOVES[g];
    const Y = (v: number) => r1(LOW - ((LOW - TOP) * v) / top);
    const line = (fee: number, back = false) => { const at = range(0, 30).map((t) => `${X(t)} ${Y(sum(g, fee, t))}`); return (back ? at.reverse() : at).join('L'); };
    const [free, paid] = [sum(g, 0, 30), sum(g, f, 30)];
    const gone = lost(f);
    // 右の端の額の字。近すぎるときは、下の字を少し下げる
    const [high, low] = [Y(free) + 5, Math.max(Y(paid) + 5, Y(free) + 22)];
    const cut = r1(TOP + ((LOW - TOP) * gone) / 100);
    return (
      <Svg h={226} label={`100 万円が 30 年でどうなるか。お金の動きは、${name}。手数料なし (点線) は 30 年後に${man(g, free)}、毎年の終わりに残高の ${num(f)}% を引く (青) と${man(g, paid)}。右の棒は、30 年後の額を、手数料なしを 100% として表したもので、残るのは ${100 - gone}%、少なくなるのは ${gone}%`}>
        {range(0, top, step).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H${RIGHT}`} stroke={v ? C.line : C.ink} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {[0, 10, 20, 30].map((t) => <g key={t}><path d={`M${X(t)} ${LOW}v4`} stroke={C.ink} /><Tx x={X(t)} y={LOW + 18} s={t === 30 ? '30 年後' : t} size={12.5} /></g>)}
        <Tx x={4} y={14} s="額 (万円)" at="start" size={13} />
        {f > 0 && <path d={`M${line(0)}L${line(f, true)}z`} fill={C.red} opacity="0.22" />}
        <path d={`M${line(f)}`} fill="none" stroke={C.blue} stroke-width="3.5" stroke-linejoin="round" />
        <path d={`M${line(0)}`} fill="none" stroke={C.ink} stroke-width="2" stroke-dasharray="5 4" />
        <Tx x={RIGHT + 6} y={high} s={`${num(shown(g, free))} 万円`} at="start" size={14} />
        {f > 0 && <Tx x={RIGHT + 6} y={low} s={`${num(shown(g, paid))} 万円`} at="start" size={14} bold c="blue" />}
        <rect x="284" y={cut} width="44" height={r1(LOW - cut)} fill={C.blue} />
        {f > 0 && <rect x="284" y={TOP} width="44" height={r1(cut - TOP)} fill={C.red} />}
        <Tx x={306} y={r1((cut + LOW) / 2) + 5} s={`${100 - gone}%`} size={15} bold c="on" />
        {f > 0 && <Tx x={306} y={r1((TOP + cut) / 2) + 5} s={`${gone}%`} size={15} bold c="on" />}
        <Tx x={338} y={14} s="手数料なしを 100% とすると" at="end" size={12.5} c="soft" />
        <Tx x={306} y={LOW + 18} s="30 年後" size={12.5} />
      </Svg>
    );
  },
  say: ({ f, g }) => {
    const [free, paid] = [sum(g, 0, 30), sum(g, f, 30)];
    if (!f) return `手数料が 0% なら、2 本の線は重なります。30 年後は、どちらも${man(g, free)}です。`;
    return `30 年後、手数料なしなら${man(g, free)}、年 ${num(f)}% ありなら${man(g, paid)}で、**約 ${lost(f)}% 少なく** なります。お金の動きを変えても、この割合は変わりません。`;
  },
});
