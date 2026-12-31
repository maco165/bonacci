import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 8 人の、数学と理科の点。平均はどちらも 5、分散は 5 と 5、共分散は 4 */
const PEOPLE: P2[] = [[2, 2], [2, 4], [4, 2], [4, 4], [6, 6], [6, 8], [8, 6], [8, 8]];
const [MID, UNIT, REACH] = [112, 21.5, 4.6]; // 平均の点の場所、1 点の長さ、図に入れる幅
const X = (v: number) => r1(MID + (v - 5) * UNIT);
const Y = (v: number) => r1(104 - (v - 5) * UNIT);
const two = (v: number) => num(+v.toFixed(2));
/** 角ごとの、軸の向きと、軸の上の位置と、その分散 */
const VIEWS = range(0, 180, 15).map((t) => {
  const [c, s] = [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
  const at = PEOPLE.map(([x, y]) => (x - 5) * c + (y - 5) * s);
  return { c, s, feet: at.map((p): P2 => [5 + p * c, 5 + p * s]), spread: at.reduce((sum, p) => sum + p * p, 0) / PEOPLE.length };
});
/** v が整数でなければ、s の前に「約」を付ける */
const about = (v: number, s: string) => `${Math.abs(v - Math.round(v)) > 1e-9 ? '約' : ''} ${s}`;

export default play({
  sliders: [{ key: 't', name: '軸の角', min: 0, max: 180, step: 15, start: 30, unit: '°' }],
  draw: ({ t }) => {
    const { c, s, feet, spread } = VIEWS[t / 15];
    const cut = r1(8 + spread * 32.4); // 帯の切れ目。全体の長さ 324 が、分散の合計 10
    return (
      <Svg h={236} label={`8 人の点を、横に数学、たてに理科で置いた図。点は右上がりに並ぶ。平均の点を通る ${t}° の軸へ、どの点からも直角に線を下ろしてある。軸の上の分散は${about(spread * 100, two(spread))}、直角な軸の分散は${about(spread * 100, two(10 - spread))} で、合計は 10`}>
        <path d={`M13 4V204H214`} fill="none" stroke={C.ink} stroke-width="1.4" />
        <Tx x={18} y={16} s="理科" at="start" size={13} c="soft" />
        <Tx x={214} y={199} s="数学" at="end" size={13} c="soft" />
        <path d={PEOPLE.map(([x, y], i) => `M${X(x)} ${Y(y)}L${X(feet[i][0])} ${Y(feet[i][1])}`).join('')} stroke={C.soft} stroke-width="1.6" stroke-dasharray="4 3" />
        <path d={`M${X(5 - REACH * c)} ${Y(5 - REACH * s)}L${X(5 + REACH * c)} ${Y(5 + REACH * s)}`} stroke={C.blue} stroke-width="3" stroke-linecap="round" />
        <g fill={C.soft}>{PEOPLE.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4.5" />)}</g>
        <g fill={C.red} stroke={C.face} stroke-width="1.5">{feet.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="5.5" />)}</g>
        <Tx x={232} y={32} s="軸の角" at="start" size={13} c="soft" />
        <Tx x={232} y={56} s={`${t}°`} at="start" size={21} bold />
        <Tx x={232} y={92} s="軸の上の分散" at="start" size={13} c="soft" />
        <Tx x={232} y={116} s={about(spread * 100, two(spread)).trim()} at="start" size={21} bold c="blue" />
        <Tx x={232} y={152} s="残る割合" at="start" size={13} c="soft" />
        <Tx x={232} y={176} s={about(spread * 10, `${Math.round(spread * 10)}%`).trim()} at="start" size={21} bold c="blue" />
        <rect x="8" y="212" width="324" height="20" rx="4" fill={C.soft} opacity="0.28" />
        <rect x="8" y="212" width={r1(cut - 8)} height="20" rx="4" fill={C.blue} />
        {spread > 2 && <Tx x={16} y={227} s="この軸" at="start" size={13} bold c="on" />}
        {spread < 7.5 && <Tx x={324} y={227} s={`直角な軸 ${about(spread * 100, two(10 - spread)).trim()}`} at="end" size={13} />}
      </Svg>
    );
  },
  say: ({ t }) => {
    const { spread } = VIEWS[t / 15];
    if (t === 45) return 'いちばん散らばる向きです。軸の上の分散は 9 で、合計 10 の 90% が、この 1 本に残ります。';
    if (t === 135) return 'いちばん散らばらない向きです。軸の上の分散は 1 だけで、下ろした点が近くに固まっています。';
    if (t % 90 === 0) return `${t === 90 ? '理科' : '数学'}の点だけを見るのと同じで、分散は 5 です。軸を回して、もっと散らばる向きをさがしてください。`;
    return `軸の上の分散は${about(spread * 100, two(spread))} です。直角な軸の分と合わせると、いつも 10 になります。もっと散らばる向きをさがしてください。`;
  },
});
