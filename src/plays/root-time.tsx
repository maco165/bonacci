import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const [U, MOST, LEFT] = [19, 16, 18]; // 1 日分の長さ、日数の上限、帯の左の端
const [CX, CY] = [76, 54]; // らせんの中心
/** n 日目の先の点。長さ √k の線の先に、長さ 1 の線を直角に継ぎ足していく */
const TIPS = range(1, MOST).map((k) => {
  const turn = range(1, k - 1).reduce((s, j) => s + Math.atan(1 / Math.sqrt(j)), 0);
  return [r1(CX + U * Math.sqrt(k) * Math.cos(turn)), r1(CY - U * Math.sqrt(k) * Math.sin(turn))];
});
/** 平方根。割り切れないときは小数第 2 位まで */
const root = (n: number) => { const v = Math.sqrt(n); return Number.isInteger(v) ? `= ${v}` : `≒ ${v.toFixed(2)}`; };

export default play({
  sliders: [{ key: 'n', name: '日数', min: 1, max: MOST, start: 9, unit: '日' }],
  draw: ({ n }) => {
    const tip = TIPS[n - 1];
    const chain = (to: number) => `M${CX} ${CY}L${TIPS.slice(0, to).map((p) => p.join(' ')).join('L')}`;
    return (
      <Svg h={206} label={`長さ 1 の線を ${n} 本、前の先に直角に継ぎ足した、らせんの図。中心から先までの長さは √${n} ${root(n)}。下の帯は、直角に継ぎ足したときの長さ √${n} と、まっすぐ継ぎ足したときの長さ ${n} を比べている`}>
        <path d={chain(MOST)} fill="none" stroke={C.line} stroke-width="1.5" />
        <path d={TIPS.slice(0, n).map((p) => `M${CX} ${CY}L${p.join(' ')}`).join('')} stroke={C.soft} stroke-width="0.8" opacity="0.6" />
        <path d={chain(n)} fill="none" stroke={C.gold} stroke-width="3" stroke-linejoin="round" />
        <path d={`M${CX} ${CY}L${tip.join(' ')}`} stroke={C.blue} stroke-width="4" stroke-linecap="round" />
        <circle cx={CX} cy={CY} r="3" fill={C.ink} />
        <path d="M176 26h18" stroke={C.gold} stroke-width="3" /><Tx x={200} y={30.5} s="1 日分の動き (長さ 1)" at="start" size={13} />
        <path d="M176 47h18" stroke={C.blue} stroke-width="4" /><Tx x={200} y={51.5} s={`${n} 日分を合わせた動き`} at="start" size={13} />
        <Tx x={176} y={80} s="関係の無い動きは、" at="start" size={13} /><Tx x={176} y={98} s="直角に継ぎ足す" at="start" size={13} />
        <Tx x={LEFT} y={144} s={`関係が無いとき $√${n > 9 ? `{${n}}` : n} ${root(n)}$`} at="start" size={14} bold c="blue" />
        <rect x={LEFT} y={150} width={r1(U * Math.sqrt(n))} height="10" fill={C.blue} />
        <Tx x={LEFT} y={184} s={`毎日同じ動きのとき ${n}`} at="start" size={14} bold />
        {range(1, n).map((k) => <rect key={k} x={LEFT + U * (k - 1)} y={190} width={U - 1.5} height="10" fill={C.gold} />)}
      </Svg>
    );
  },
  say: ({ n }) => (n === 1
    ? '1 日分だけなので、どちらの長さも 1 です。日数のつまみを右へ動かすと、差が開きます。'
    : `${n} 日分を直角に継ぎ足すと、中心からの長さは 1 日分の **$√${n > 9 ? `{${n}}` : n} ${root(n)}$ 倍** です。毎日同じ動きなら、まっすぐ伸びて ${num(n)} 倍です。`),
});
