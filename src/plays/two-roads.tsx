import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx, type Color } from '../lib/svg';

/** ドルの 1 年の率 (%)。ボタンで選ぶ。円の率は 1% で、いまは 1 ドル 100 円 */
const RATES = [5, 1, 0];
/** 円のまま預ける道の、着く額 */
const HOME = 101;
/** 1 ドルに替えて預け、f 円で戻す道の、着く額。小数第 1 位まで。about は、きっちりの数でないときの「約 」。差は、見えている額どうしで出す */
const away = (f: number, d: number) => {
  const exact = tidy(f * (1 + RATES[d] / 100));
  const end = r1(exact);
  return { end, about: Math.abs(exact - end) < 1e-6 ? '' : '約 ', gap: num(r1(Math.abs(end - HOME))), same: end === HOME, more: end > HOME };
};

/** 下の目もり。90 円から 110 円まで */
const X = (v: number) => r1(30 + (v - 90) * 14);
const LINE = 196;

export default play({
  sliders: [{ key: 'f', name: '約束の値段 (1 ドル)', min: 92, max: 104, step: 0.2, start: 100, unit: '円' }],
  switches: [{ key: 'd', name: 'ドルの率', opts: RATES.map((v) => `年 ${v}%`), start: 0 }],
  draw: ({ f, d }) => {
    const { end, about, gap, same, more } = away(f, d);
    const box = (x: number, y: number, h: number) => <rect x={x} y={y} width="104" height={h} rx="7" fill={C.face} stroke={C.soft} stroke-width="1.5" />;
    const word = (x: number, y: number, s: string, at: 'start' | 'middle' | 'end' = 'middle', c: Color = 'ink', size = 13.5, bold = false) => <Tx x={x} y={y} s={s} at={at} c={c} size={size} bold={bold} />;
    return (
      <Svg h={236} label={`円から 1 年後の円へ行く、2 本の道。円の道 (青) は、100 円を年 1% で預けて 101 円。ドルの道 (金色) は、100 円を 1 ドルに替え、年 ${RATES[d]}% で預けて ${num(1 + RATES[d] / 100)} ドルにし、1 ドル ${num(f)} 円の約束で戻して${about ? '、' : ' '}${about}${num(end)} 円。${same ? '2 つの道の着く額は、同じ' : `ドルの道のほうが、${about}${gap} 円${more ? '多い' : '少ない'}`}`}>
        <path d="M112 43H226l-9-5m9 5l-9 5" fill="none" stroke={C.blue} stroke-width="4" stroke-linejoin="round" />
        <path d="M56 62V112l-5-9m5 9l5-9M112 133H226l-9-5m9 5l-9 5M284 116V70l-5 9m5-9l5 9" fill="none" stroke={C.gold} stroke-width="4" stroke-linejoin="round" />
        {box(4, 24, 38)}{box(232, 16, 50)}{box(4, 116, 34)}{box(232, 116, 34)}
        {word(56, 15, 'いま')}{word(284, 11, '1 年後')}
        {word(56, 49, '100 円', 'middle', 'ink', 17, true)}{word(56, 139, '1 ドル', 'middle', 'ink', 17, true)}{word(284, 139, `${num(1 + RATES[d] / 100)} ドル`, 'middle', 'ink', 17, true)}
        {word(284, 37, `${num(HOME)} 円`, 'middle', 'blue', 17, true)}{word(284, 59, `${num(end)} 円`, 'middle', 'gold', 17, true)}
        {word(168, 34, '円で 年 1%')}{word(168, 124, `ドルで 年 ${RATES[d]}%`)}
        {word(68, 85, 'いまの値段', 'start', 'soft', 12.5)}{word(68, 102, '1 ドル 100 円', 'start')}
        {word(272, 85, '約束の値段', 'end', 'soft', 12.5)}{word(272, 102, `1 ドル ${num(f)} 円`, 'end', 'ink', 14, true)}
        <path d={`M${X(90)} ${LINE}H${X(110)}`} stroke={C.ink} stroke-width="1.5" />
        {range(90, 110, 5).map((v) => <g key={v}><path d={`M${X(v)} ${LINE - 4}v8`} stroke={C.ink} />{word(X(v), LINE + 19, `${v}`, 'middle', 'soft', 12.5)}</g>)}
        {word(336, 233, '1 年後の円', 'end', 'soft', 12.5)}
        {!same && <path d={`M${X(HOME)} ${LINE}H${X(end)}`} stroke={C.red} stroke-width="6" />}
        <circle cx={X(HOME)} cy={LINE} r="7" fill={C.blue} stroke={C.face} stroke-width="1.5" />
        <circle cx={X(end)} cy={LINE} r={same ? 4 : 7} fill={C.gold} stroke={C.face} stroke-width="1.5" />
        {word(X((HOME + end) / 2), LINE - 15, same ? '同じ額' : `ドルの道が ${gap} 円${more ? '多い' : '少ない'}`, 'middle', same ? 'ink' : 'red', 15, true)}
      </Svg>
    );
  },
  say: ({ f, d }) => {
    const { end, about, gap, same, more } = away(f, d);
    const deal = `1 ドル ${num(f)} 円で戻す約束だと、`;
    if (same) return `${deal}どちらの道も、${about}${num(end)} 円に着きます。差が無いので、借りて預けても、何も残りません。`;
    return more
      ? `${deal}ドルの道のほうが、**${about}${gap} 円多く** なります。円を借りてドルの道を通ると、返したあとに、その差が残ります。`
      : `${deal}ドルの道のほうが、**${about}${gap} 円少なく** なります。逆に、ドルを借りて円の道を通ると、返したあとに、その差が残ります。`;
  },
});
