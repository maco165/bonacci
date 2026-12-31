import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

const [GAMES, MOST, MAX] = [20, 40, 10]; // 道すじの数、描く回数、始めの持ち点の上限
/** 道すじごとの、1 回ごとの増え減り。勝率は 60%。始めの持ち点を変えても、同じ勝ち負けを使う */
const MOVES = (() => { const r = rand(1657); return range(1, GAMES).map(() => range(1, MOST).map(() => r.pick([1, 1, 1, -1, -1]))); })();
/** 始めの持ち点が n のときの道すじ。0 点に着いたら、そこで終わる */
const walk = (moves: number[], n: number) => {
  const out = [n];
  for (const d of moves) { out.push(out[out.length - 1] + d); if (!out[out.length - 1]) break; }
  return out;
};
const [LEFT, FLOOR, TOP] = [26, 188, 30];
const [X, Y] = [(time: number) => r1(LEFT + time * 4.9), (at: number) => r1(FLOOR - at * 5.2)];
/** 道すじの線。重なった線が見分けられるように、i 本目ごとに、上下へ少しずらす。図の上の端を出たら、そこで止める */
const line = (at: number[], i: number) => {
  const shift = ((i * 0.618034) % 1) * 4 - 2;
  const pts = at.map((v, k) => [X(k), r1(Y(v) + (k && v ? shift : 0))]);
  const over = pts.findIndex(([, y]) => y < TOP);
  return `M${(over < 0 ? pts : pts.slice(0, over)).map((p) => p.join(' ')).join('L')}`;
};
/** やめずに続けたとき、いつか 0 点になる確率 (%) */
const chance = (n: number) => 100 * (2 / 3) ** n;
const percent = (n: number) => (chance(n) < 9.5 ? tidy(r1(chance(n))) : Math.round(chance(n)));
const [BARS, WIDE] = [247, 9]; // 棒の左の端と、棒 1 本分の幅

export default play({
  sliders: [{ key: 'n', name: '始めの持ち点', min: 1, max: MAX, start: 3, unit: '点' }],
  draw: ({ n }) => {
    const all = MOVES.map((moves, i) => ({ at: walk(moves, n), i }));
    const [gone, rest] = [all.filter(({ at }) => !at[at.length - 1]), all.filter(({ at }) => at[at.length - 1])];
    return (
      <Svg h={226} label={`勝率 60% で、勝つと 1 点増え、負けると 1 点減るゲームを、${n} 点から始めた ${GAMES} 本の道すじ。横が回数で ${MOST} 回まで、縦が持ち点。0 点に着いて赤く止まったのは ${gone.length} 本。コンピューターで試した 1 つの例。右は、やめずに続けたとき、いつか 0 点になる確率の棒。始めの持ち点が 1 点から ${MAX} 点まで、順に ${range(1, MAX).map((v) => `約 ${percent(v)}%`).join('、')}。いまは ${n} 点で、約 ${percent(n)}%`}>
        {[10, 20, 30].map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H${X(MOST)}`} stroke={C.line} /><Tx x={LEFT - 5} y={Y(v) + 4.5} s={v} at="end" size={13} c="soft" /></g>)}
        <g fill="none" stroke={C.blue} stroke-width="1.8" stroke-linejoin="round" opacity="0.65">{rest.map(({ at, i }) => <path key={i} d={line(at, i)} />)}</g>
        <g fill="none" stroke={C.red} stroke-width="2" stroke-linejoin="round">{gone.map(({ at, i }) => <path key={i} d={line(at, i)} />)}</g>
        <path d={`M${LEFT} ${TOP}V${FLOOR}H${X(MOST)}M${BARS - 5} ${FLOOR}H338`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <g fill={C.red}>{gone.map(({ at, i }) => <circle key={i} cx={X(at.length - 1)} cy={FLOOR} r="4.5" stroke={C.face} />)}</g>
        <circle cx={LEFT} cy={Y(n)} r="5.5" fill={C.blue} stroke={C.face} stroke-width="1.5" />
        {range(1, MAX).map((v) => <rect key={v} x={BARS + (v - 1) * WIDE} y={r1(FLOOR - chance(v) * 2)} width={WIDE - 2} height={r1(chance(v) * 2)} fill={v === n ? C.red : C.soft} opacity={v === n ? 1 : 0.35} />)}
        <Tx x={338} y={46} s={`約 ${percent(n)}%`} at="end" size={22} bold c="red" />
        {range(0, MOST, 10).map((v) => <Tx key={v} x={X(v)} y={FLOOR + 17} s={v} size={13} c="soft" />)}
        {[1, 5, 10].map((v) => <Tx key={v} x={BARS + (v - 1) * WIDE + 3.5} y={FLOOR + 17} s={v} size={13} c="soft" />)}
        <Tx x={LEFT - 20} y={15} s={gone.length ? `${GAMES} 本のうち ${gone.length} 本が 0 点` : `${GAMES} 本とも、まだ続いている`} at="start" size={14} bold c={gone.length ? 'red' : 'blue'} />
        <Tx x={338} y={15} s="いつか 0 点になる確率" at="end" size={13} />
        <Tx x={LEFT + 5} y={TOP + 16} s="持ち点" at="start" size={13} />
        <Tx x={X(MOST)} y={FLOOR + 34} s="回数" at="end" size={13} />
        <Tx x={338} y={FLOOR + 34} s="始めの持ち点" at="end" size={13} />
      </Svg>
    );
  },
  say: ({ n }) => {
    const gone = MOVES.filter((moves) => !walk(moves, n).at(-1)).length;
    const seen = gone ? `例の ${GAMES} 本のうち ${gone} 本が、${MOST} 回までに 0 点に着きました。` : `例の ${GAMES} 本では、${MOST} 回までに 0 点に着いたものはありません。`;
    // 下の文の中に入れ子で書くと、分数が計算に化ける書き方と見なされて、検査で落ちる
    const form = n > 1 ? '$({2|3})^' + (n > 9 ? `{${n}}` : n) + '$' : '${2|3}$';
    return `${seen}計算では、やめずに続けて、いつか 0 点になる確率は **${form}** で、約 ${percent(n)}% です。`;
  },
});
