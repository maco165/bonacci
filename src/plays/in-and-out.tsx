import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** いま 100 万円を出し、1 年後に 55 万円、2 年後に 60.5 万円が入る例。入る額を、年 i% でいまの額に直す */
const IN = [55, 60.5];
const now = (i: number) => IN.map((v, t) => v / (1 + i / 100) ** (t + 1));
const npv = (i: number) => now(i)[0] + now(i)[1] - 100;
const two = (v: number) => num(Math.round(v * 100) / 100);
/** 左の図: 0 の線の高さと、1 万円分の高さ */
const [ZERO, UNIT] = [104, 0.92];
const H = (v: number) => r1(v * UNIT);
const BOX = [16, 68, 120];
/** 右の図: 率 0 から 20% と、NPV −15 から 20 万円 */
const X = (i: number) => r1(212 + i * 5.8);
const Y = (v: number) => r1(122 - v * 4.1);

export default play({
  sliders: [{ key: 'i', name: '割り引く率 (例)', min: 0, max: 20, start: 5, unit: '%' }],
  draw: ({ i }) => {
    const v = now(i);
    const sum = r1(npv(i));
    const exact = i === 0 || i === 10; // 丸めずに書ける率
    const about = exact ? ' ' : '約 ';
    return (
      <Svg h={236} label={`いま 100 万円を出し、1 年後に 55 万円、2 年後に 60.5 万円が入る例。年 ${i}% で割り引くと、いまの額は、1 年後の分が${about}${two(v[0])} 万円、2 年後の分が${about}${two(v[1])} 万円。NPV は${about}${num(sum)} 万円。右のグラフは割り引く率と NPV で、0% の 15.5 から右下がりになり、10% で 0、20% で約 −12.2`}>
        <Tx x={10} y={15} s="出入りする額 (万円)" at="start" size={13} />
        <rect x={BOX[0]} y={ZERO} width="42" height={H(100)} fill={C.red} />
        <Tx x={BOX[0] + 21} y={ZERO - 8} s="いま" size={14} />
        <Tx x={BOX[0] + 21} y={ZERO + H(100) - 10} s="−100" size={14} c="on" bold />
        {IN.map((all, t) => (
          <g key={t}>
            <rect x={BOX[t + 1]} y={r1(ZERO - H(v[t]))} width="42" height={H(v[t])} fill={C.blue} />
            <rect x={BOX[t + 1]} y={r1(ZERO - H(all))} width="42" height={H(all)} fill="none" stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 3" />
            <Tx x={BOX[t + 1] + 21} y={r1(ZERO - H(all) - 7)} s={num(all)} size={14} bold />
            <Tx x={BOX[t + 1] + 21} y={ZERO - 14} s={two(v[t])} size={13} c="on" bold />
            <Tx x={BOX[t + 1] + 21} y={ZERO + 18} s={`${t + 1} 年後`} size={14} />
          </g>
        ))}
        <path d={`M8 ${ZERO}H170`} stroke={C.ink} stroke-width="1.5" />
        <rect x={BOX[1]} y={ZERO + 34} width="12" height="12" fill="none" stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 3" /><Tx x={BOX[1] + 18} y={ZERO + 44.5} s="入る額" at="start" size={13} />
        <rect x={BOX[1]} y={ZERO + 54} width="12" height="12" fill={C.blue} /><Tx x={BOX[1] + 18} y={ZERO + 64.5} s="いまの額" at="start" size={13} c="blue" bold />
        <Tx x={10} y={ZERO + H(100) + 28} s={`−100 + ${two(v[0])} + ${two(v[1])} ${exact ? '=' : '≒'} ${num(sum)}`} at="start" size={15} bold />
        <Tx x={X(0) - 14} y={15} s="NPV (万円)" at="start" size={13} />
        <path d={`M${X(0)} ${Y(20)}V${Y(-15)}M${X(0)} ${Y(0)}H334`} fill="none" stroke={C.ink} stroke-width="1.5" />
        {[-10, 10, 20].map((z) => <g key={z}><path d={`M${X(0)} ${Y(z)}H334`} stroke={C.line} /><Tx x={X(0) - 6} y={Y(z) + 4.5} s={num(z)} at="end" size={12.5} /></g>)}
        <Tx x={X(0) - 6} y={Y(0) + 4.5} s="0" at="end" size={12.5} />
        {[0, 10, 20].map((t) => <Tx key={t} x={X(t)} y={Y(-15) + 16} s={t} size={12.5} />)}
        <Tx x={334} y={Y(-15) + 33} s="割り引く率 (%)" at="end" size={13} />
        <path d={`M${range(0, 20).map((t) => `${X(t)} ${Y(npv(t))}`).join('L')}`} fill="none" stroke={C.blue} stroke-width="2.5" />
        <circle cx={X(10)} cy={Y(0)} r="5.5" fill={C.face} stroke={C.ink} stroke-width="1.5" />
        <Tx x={X(10) + 9} y={Y(0) - 9} s="IRR 10%" at="start" size={13} halo />
        <circle cx={X(i)} cy={Y(npv(i))} r="5" fill={C.red} />
      </Svg>
    );
  },
  say: ({ i }) => {
    if (i === 10) return '年 10% で割り引くと、入る額のいまの額は、50 万円ずつです。出した 100 万円とちょうど同じで、NPV は **0** です。この率を、IRR といいます。';
    if (i === 0) return '割り引く率が 0% なら、いまの額は、入る額と同じです。NPV は $−100 + 55 + 60.5 = 15.5$ 万円です。';
    const [a, b] = now(i);
    return `年 ${i}% で割り引くと、入る額のいまの額は、合わせて約 ${num(r1(a + b))} 万円です。出した 100 万円を引いて、NPV は約 **${num(r1(npv(i)))} 万円** です。10% より${i < 10 ? '低い率では、0 より大きく' : '高い率では、0 より小さく'}なります。`;
  },
});
