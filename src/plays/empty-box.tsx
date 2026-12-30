import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const [ALL, GOT, LEFT, ONE] = [21, 8, 18, 10.5]; // 全体、もらった数、左の端、1 枚分の幅

/** 上に全体の 21 枚、下に □ と 8 枚をつないだ帯 */
function Tape({ n }: { n: number }) {
  const end = r1(LEFT + (n + GOT) * ONE);
  const goal = r1(LEFT + ALL * ONE);
  const fit = n + GOT === ALL;
  return (
    <Svg h={164} label={`帯の図。上は全部の 21 枚。下は、□ に入れた ${n} 枚と、もらった 8 枚をつないで ${n + GOT} 枚`}>
      <rect x={LEFT} y="26" width={ALL * ONE} height="38" fill={C.blue} fill-opacity=".2" stroke={C.ink} stroke-width="1.500" />
      <Tx x={LEFT + (ALL * ONE) / 2} y={51} s="全部で 21 枚" size={16} bold />
      <rect x={LEFT} y="96" width={n * ONE} height="38" fill={C.red} fill-opacity=".2" stroke={C.ink} stroke-width="1.500" />
      <Tx x={r1(LEFT + (n * ONE) / 2)} y={121} s={`□ = ${n}`} size={15} bold />
      <rect x={r1(LEFT + n * ONE)} y="96" width={GOT * ONE} height="38" fill={C.gold} fill-opacity=".25" stroke={C.ink} stroke-width="1.500" />
      <Tx x={r1(LEFT + (n + GOT / 2) * ONE)} y={121} s="8" size={16} bold />
      <path d={`M${goal} 14V150`} stroke={C.blue} stroke-width="1.800" stroke-dasharray="4 4" />
      <path d={`M${end} 84V146`} stroke={fit ? C.blue : C.red} stroke-width="3" />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '□ に入れる数', min: 5, max: 20, start: 9, unit: '枚' }],
  draw: ({ n }) => <Tape n={n} />,
  say: ({ n }) => {
    const sum = n + GOT;
    if (sum === ALL) return `$${n} + 8 = 21$ で、ぴったりです。$□ + 8 = 21$ の □ に入る数は **${n}** です。`;
    return `$${n} + 8 = ${sum}$ で、21 ${sum < ALL ? `に ${ALL - sum} 枚足りません` : `より ${sum - ALL} 枚多くなります`}。`;
  },
});
