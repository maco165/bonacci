import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 行使価格と、権利の値段 (円)。横は 1 年後の株価、縦は損益 */
const [STRIKE, PAID, LOW, HIGH] = [100, 8, 60, 140];
const [LEFT, ZERO] = [44, 116];
const X = (s: number) => r1(LEFT + (s - LOW) * 3.6);
const Y = (v: number) => r1(ZERO - v * 2);
/** 権利が使われる向きへ、行使価格からどれだけはなれたか。kind は、買う権利が 0、売る権利が 1 */
const far = (kind: number, s: number) => (kind ? STRIKE - s : s - STRIKE);
/** 買った側の損益。売った側は、この符号を変えた額 */
const gain = (kind: number, s: number) => Math.max(far(kind, s), 0) - PAID;
const signed = (v: number) => `${v > 0 ? '+' : ''}${num(v)} 円`;

export default play({
  sliders: [{ key: 's', name: '1 年後の株価', min: LOW, max: HIGH, start: 130, unit: '円' }],
  switches: [{ key: 'kind', name: '100 円で', opts: ['買う権利', '売る権利'], start: 0 }],
  draw: ({ s, kind }) => {
    const now = gain(kind, s);
    const line = (side: 1 | -1) => `M${[LOW, STRIKE, HIGH].map((v) => `${X(v)} ${Y(side * gain(kind, v))}`).join('L')}`;
    /** 点の横の字。上の点は上に、下の点は下に置き、行使価格のほうへ寄せる。平らな線 (上下に 8) と、目もりの字にかからない高さにする */
    const tag = (v: number, c: 'blue' | 'red', over: boolean) => {
      const flat = far(kind, s) <= 0;
      const y = over ? Math.min(Math.max(Y(v) - 12, Y(34)), Y(PAID) - 6) : Math.max(Math.min(Y(v) + 23, Y(-38)), Y(-PAID) + 17);
      return <Tx x={flat ? Math.min(Math.max(X(s), 70), 306) : X(s) + (kind ? 9 : -9)} y={y} s={signed(v)} at={flat ? 'middle' : kind ? 'start' : 'end'} size={16} bold c={c} halo />;
    };
    return (
      <Svg h={236} label={`1 年後に株を 100 円で${kind ? '売る' : '買う'}権利を、8 円で売り買いした 2 人の損益。横は 1 年後の株価で、60 円から 140 円まで。買った側 (青) は、株価が 100 円より${kind ? '高い' : '低い'}所では −8 円のまま横にまっすぐで、${kind ? '低い' : '高い'}所では株価が 1 円${kind ? '下がる' : '上がる'}ごとに 1 円ずつ増える。売った側 (赤) は、上下が逆の形。株価 ${s} 円では、買った側が ${signed(now)}、売った側が ${signed(-now)}`}>
        <rect x={kind ? X(STRIKE) : LEFT} y={Y(40)} width={r1(X(STRIKE) - LEFT)} height="160" fill={C.line} opacity="0.4" />
        {[-40, -20, 20, 40].map((v) => <path key={v} d={`M${LEFT} ${Y(v)}H${X(HIGH)}`} stroke={C.line} />)}
        {range(-40, 40, 20).map((v) => <Tx key={v} x={LEFT - 7} y={Y(v) + 4.5} s={num(v)} at="end" size={12.5} c={v ? 'soft' : 'ink'} />)}
        {range(LOW, HIGH, 20).map((v) => <g key={v}><path d={`M${X(v)} ${Y(-40)}v4`} stroke={C.soft} /><Tx x={X(v)} y={Y(-40) + 17} s={v} size={12.5} /></g>)}
        <Tx x={336} y={231} s="1 年後の株価 (円)" at="end" size={12.5} />
        <Tx x={8} y={13} s="損益 (円)" at="start" size={13} />
        {([['blue', '買った側', 178], ['red', '売った側', 262]] as const).map(([c, name, x]) => <g key={c}><rect x={x} y="2" width="12" height="12" rx="2" fill={C[c]} /><Tx x={x + 17} y={13} s={name} at="start" size={13} /></g>)}
        <Tx x={kind ? 260 : 116} y={Y(40) - 6} s="使わない" size={13.5} />
        <Tx x={kind ? 148 : 228} y={Y(40) - 6} s="使う" size={13.5} />
        <path d={`M${LEFT} ${ZERO}H${X(HIGH)}`} stroke={C.ink} stroke-width="2" />
        <path d={`M${X(s)} ${Y(40)}V${Y(-40)}`} stroke={C.ink} stroke-width="1.3" stroke-dasharray="4 4" />
        <path d={line(-1)} fill="none" stroke={C.red} stroke-width="4" stroke-linejoin="round" />
        <path d={line(1)} fill="none" stroke={C.blue} stroke-width="4" stroke-linejoin="round" />
        <circle cx={X(s)} cy={Y(-now)} r="6" fill={C.red} stroke={C.face} stroke-width="1.5" />
        <circle cx={X(s)} cy={Y(now)} r="6" fill={C.blue} stroke={C.face} stroke-width="1.5" />
        {tag(-now, 'red', now <= 0)}
        {tag(now, 'blue', now > 0)}
      </Svg>
    );
  },
  say: ({ s, kind }) => {
    const [value, now] = [far(kind, s), gain(kind, s)];
    const at = `株価が ${s} 円なら、`;
    if (value < 0) return `${at}権利は使いません。買った側は、払った 8 円が全部無くなりますが、損はそこで止まります。売った側は 8 円の得です。`;
    if (value === 0) return `${at}使っても使わなくても、値打ちは 0 円です。買った側は 8 円の損、売った側は 8 円の得です。`;
    if (now < 0) return `${at}使うと ${value} 円の値打ちです。払った 8 円には足りず、買った側は ${-now} 円の損、売った側は ${-now} 円の得です。`;
    if (now === 0) return `${at}使うと 8 円の値打ちです。払った 8 円とちょうど同じで、買った側も売った側も、損も得もしません。`;
    return `${at}使うと ${value} 円の値打ちです。買った側は、払った 8 円を引いて **${now} 円の得**、売った側は **${now} 円の損** で、足すと 0 円です。`;
  },
});
