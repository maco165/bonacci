import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 犬が好き、猫が好き、全体の人数。動かしても変えない */
const [DOG, CAT, ALL] = [12, 10, 20];
/** 列の境目 (左の見出し、猫が好き、猫は苦手、合計) と、行の境目 */
const [XS, YS] = [[4, 82, 184, 286, 336], [4, 30, 98, 166, 194]];
const mid = (at: number[], i: number) => (at[i] + at[i + 1]) / 2;

/** 1 人を 1 つの点にして、4 つのますに分けた表 */
function Cross({ both }: { both: number }) {
  const cells = [both, DOG - both, CAT - both, ALL - DOG - CAT + both];
  const sums = [[mid(XS, 3), mid(YS, 1), DOG], [mid(XS, 3), mid(YS, 2), ALL - DOG], [mid(XS, 1), mid(YS, 3), CAT], [mid(XS, 2), mid(YS, 3), ALL - CAT], [mid(XS, 3), mid(YS, 3), ALL]];
  return (
    <Svg h={198} label={`犬と猫が好きかの表。犬も猫も好き ${cells[0]} 人、犬だけ好き ${cells[1]} 人、猫だけ好き ${cells[2]} 人、犬も猫も苦手 ${cells[3]} 人。犬が好きな人の合計は ${DOG} 人、猫が好きな人の合計は ${CAT} 人、全体は ${ALL} 人`}>
      <rect x={XS[1]} y={YS[1]} width={XS[2] - XS[1]} height={YS[2] - YS[1]} fill={C.red} fill-opacity=".12" />
      {XS.map((x) => <path key={x} d={`M${x} ${YS[0]}V${YS[4]}`} stroke={C.soft} />)}
      {YS.map((y) => <path key={y} d={`M${XS[0]} ${y}H${XS[4]}`} stroke={C.soft} />)}
      {['猫が好き', '猫は苦手', '合計'].map((s, i) => <Tx key={s} x={mid(XS, i + 1)} y={22} s={s} size={13} bold />)}
      {['犬が好き', '犬は苦手', '合計'].map((s, i) => <Tx key={s} x={mid(XS, 0)} y={mid(YS, i + 1) + 5} s={s} size={13} bold />)}
      {cells.map((n, k) => {
        const [x, y] = [XS[1 + (k % 2)], YS[1 + (k >> 1)]];
        return (
          <g key={k}>
            {range(0, n - 1).map((i) => <circle key={i} cx={x + 15 + (i % 5) * 18} cy={y + 14 + Math.floor(i / 5) * 17} r="6.5" fill={k ? C.blue : C.red} />)}
            <Tx x={x + 51} y={y + 60} s={`${n} 人`} bold />
          </g>
        );
      })}
      {sums.map(([x, y, n]) => <Tx key={`${x}-${y}`} x={x} y={y + 5} s={n} />)}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'both', name: '犬も猫も好き', min: 2, max: 10, start: 6, unit: '人' }],
  draw: ({ both }) => <Cross both={both} />,
  say: ({ both }) => `犬も猫も好きな人が ${both} 人なら、犬だけは ${DOG - both} 人、猫だけは ${CAT - both} 人です。中の人数は変わっても、犬の ${DOG} 人、猫の ${CAT} 人、全体の ${ALL} 人は変わりません。`,
});
