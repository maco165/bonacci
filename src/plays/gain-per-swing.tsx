import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** もとの A の揺れと余分に増えた率 (%)。比べる B は動かさない */
const [SD, UP, B] = [20, 8, { sd: 10, up: 6 }];
const [LEFT, FLOOR] = [36, 172];
const [X, Y] = [(v: number) => r1(LEFT + v * 4.7), (v: number) => r1(FLOOR - v * 5.9)];

export default play({
  sliders: [{ key: 'k', name: 'A の額', min: 0.5, max: 3, step: 0.25, start: 2, unit: '倍' }],
  draw: ({ k }) => {
    const [sd, up] = [tidy(SD * k), tidy(UP * k)];
    return (
      <Svg h={234} label={`横が揺れ、縦が余分に増えた率の平面。A は、もとの額の ${num(k)} 倍で、揺れ ${sd}%、余分に増えた率 ${up}%。原点から引いた傾き 0.4 の青い線の上にある。もとの額の A は、揺れ ${SD}%、余分に増えた率 ${UP}%。B は、揺れ ${B.sd}%、余分に増えた率 ${B.up}% で、傾き 0.6 の線の上にある`}>
        {range(0, 24, 4).map((v) => <path key={v} d={`M${LEFT} ${Y(v)}H${X(62)}`} stroke={C.line} />)}
        {range(10, 60, 10).map((v) => <path key={v} d={`M${X(v)} ${FLOOR}V${Y(24)}`} stroke={C.line} />)}
        {[8, 16, 24].map((v) => <Tx key={v} x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={13} c="soft" />)}
        {range(0, 60, 20).map((v) => <Tx key={v} x={X(v)} y={FLOOR + 17} s={v} size={13} c="soft" />)}
        <path d={`M${X(0)} ${Y(0)}L${X(40)} ${Y(24)}`} stroke={C.gold} stroke-width="3" />
        <path d={`M${X(0)} ${Y(0)}L${X(60)} ${Y(24)}`} stroke={C.blue} stroke-width="3" />
        <path d={`M${X(sd)} ${FLOOR}V${Y(up)}H${LEFT}`} fill="none" stroke={C.red} stroke-width="1.5" stroke-dasharray="4 4" />
        <path d={`M${LEFT} ${Y(25)}V${FLOOR}H${X(62)}`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <circle cx={X(SD)} cy={Y(UP)} r="5" fill={C.face} stroke={C.blue} stroke-width="2.5" />
        <circle cx={X(B.sd)} cy={Y(B.up)} r="7" fill={C.gold} stroke={C.face} stroke-width="2" />
        <circle cx={X(sd)} cy={Y(up)} r="7" fill={C.red} stroke={C.face} stroke-width="2" />
        <Tx x={X(B.sd) - 6} y={Y(B.up) - 11} s="B" size={15} bold halo />
        <Tx x={X(sd) + 10} y={Y(up) + 17} s="A" at="start" size={15} bold c="red" halo />
        <Tx x={LEFT - 30} y={13} s="余分に増えた率 (%)" at="start" size={13} /><Tx x={X(62)} y={FLOOR + 34} s="揺れ (%)" at="end" size={13} />
        <Tx x={LEFT} y={FLOOR + 38} s={`A の線の傾き $${up} ÷ ${sd} = 0.4$`} at="start" size={14} bold c="blue" />
        <Tx x={LEFT} y={FLOOR + 57} s={`B の線の傾き $${B.up} ÷ ${B.sd} = 0.6$`} at="start" size={14} bold c="gold" />
      </Svg>
    );
  },
  say: ({ k }) => {
    const [sd, up] = [tidy(SD * k), tidy(UP * k)];
    if (k === 1) return 'もとの額の A は、余分に増えた率が 8%、揺れが 20% です。比は **$8 ÷ 20 = 0.4$** です。';
    if (k === 0.5) return '額を半分にして、残りを揺れの無いものに置くと、A の揺れは B と同じ 10% です。余分に増えた率は 4% で、B の 6% より小さくなります。';
    return `もとの額 (空いた丸) の ${num(k)} 倍を動かすと、余分に増えた率は ${up}%、揺れは ${sd}% です。どちらも ${num(k)} 倍なので、A の比は **$${up} ÷ ${sd} = 0.4$** のままです。${k > 1 ? '足りない分は、揺れの無いものの率で借りる計算です。' : '残りは、揺れの無いものに置く計算です。'}`;
  },
});
