import { play } from '../lib/play';
import { C, num, r1, Svg, Tx } from '../lib/svg';

/** 2 人の正答率 (%)。どちらの問題でも、A さんが 10 ポイント高い */
const PEOPLE = [
  { name: 'A さん', easy: 90, hard: 30 },
  { name: 'B さん', easy: 80, hard: 20 },
];
/** 解いたのは 100 問ずつ。B さんの難しい問題は 20 問のまま */
const [ALL, OTHER] = [100, 20];
const [STARTS, WIDE, FLOOR, TALL] = [[38, 200], 132, 186, 140];
const Y = (rate: number) => r1(FLOOR - (rate / 100) * TALL);
/** 難しい問題が hard 問のときの、合わせた正答率 */
const total = (who: number, hard: number) => (PEOPLE[who].easy * (ALL - hard) + PEOPLE[who].hard * hard) / ALL;

/** 率の字。長方形が広ければ中の下に、せまければ外 ([x, y] の所) に置く。合わせた率の点線と、どちらも重ならない */
const tag = (from: number, to: number, rate: number, [x, y]: [number, number]) => (to - from < 1 ? null
  : to - from >= 30 ? <Tx x={r1((from + to) / 2)} y={FLOOR - 9} s={`${rate}%`} size={13} c="on" bold />
    : <Tx x={r1(x)} y={r1(y)} s={`${rate}%`} at="start" size={13} bold />);

export default play({
  sliders: [{ key: 'hard', name: 'A さんが解く、難しい問題の数', min: 0, max: 100, step: 10, start: 80, fmt: (v) => `${v} 問` }],
  draw: ({ hard }) => (
    <Svg h={226} label={`2 人の正答率を、長方形で表した図。横は解いた数で、100 問ずつ。高さは正答率。${PEOPLE.map((p, i) => { const h = i ? OTHER : hard; return `${p.name}は、${[['やさしい', ALL - h, p.easy], ['難しい', h, p.hard]].filter(([, n]) => n).map(([kind, n, rate]) => `${kind}問題 ${n} 問で ${rate}%`).join('、')}、合わせて ${num(total(i, h))}%`; }).join('。')}。点線が、合わせた正答率`}>
      <Tx x={336} y={36} s="点線は、合わせた正答率" at="end" size={12} c="soft" />
      {[0, 50, 100].map((v) => <g key={v}><path d={`M34 ${Y(v)}H336`} stroke={C.line} /><Tx x={30} y={Y(v) + 4.5} s={`${v}%`} at="end" size={11} c="soft" /></g>)}
      {PEOPLE.map((p, i) => {
        const h = i ? OTHER : hard;
        const [left, whole] = [STARTS[i], total(i, h)];
        const edge = r1(left + (WIDE * (ALL - h)) / ALL);
        return (
          <g key={p.name}>
            <Tx x={left + WIDE / 2} y={17} s={`${p.name} 合わせて ${num(whole)}%`} size={14} bold />
            {h < ALL && <rect x={left} y={Y(p.easy)} width={r1(edge - left)} height={r1(FLOOR - Y(p.easy))} fill={C.blue} />}
            {h > 0 && <rect x={edge} y={Y(p.hard)} width={r1(left + WIDE - edge)} height={r1(FLOOR - Y(p.hard))} fill={C.red} />}
            {tag(left, edge, p.easy, [edge + 4, Y(p.easy) + 12])}
            {tag(edge, left + WIDE, p.hard, [edge + 1, Y(p.hard) - 5])}
            <path d={`M${left - 3} ${Y(whole)}H${left + WIDE + 3}`} stroke={C.face} stroke-width="5" />
            <path d={`M${left - 3} ${Y(whole)}H${left + WIDE + 3}`} stroke={C.ink} stroke-width="2" stroke-dasharray="6 3" />
            <rect x={left + 16} y={FLOOR + 10} width="10" height="10" rx="2" fill={C.blue} /><Tx x={left + 31} y={FLOOR + 19.5} s={`やさしい ${ALL - h} 問`} at="start" size={12.5} />
            <rect x={left + 16} y={FLOOR + 27} width="10" height="10" rx="2" fill={C.red} /><Tx x={left + 31} y={FLOOR + 36.5} s={`難しい ${h} 問`} at="start" size={12.5} />
          </g>
        );
      })}
      <path d={`M34 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
    </Svg>
  ),
  say: ({ hard }) => {
    const [a, b] = [total(0, hard), total(1, OTHER)];
    if (hard === OTHER) return `2 人とも、難しい問題は ${OTHER} 問です。同じ混ざり方で比べると、A さんが 10 ポイント上になります。`;
    return `A さんの難しい問題は ${hard} 問で、合わせた正答率は ${num(a)}% です。B さんの ${num(b)}% より${a > b ? '上です。' : '下です。どちらの問題でも、A さんが 10 ポイント高いのは変わりません。'}`;
  },
});
