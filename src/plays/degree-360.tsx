import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [CX, CY, R] = [92, 92, 80];
/** 真上から時計回りに turn 周した所 */
const at = (turn: number, d: number) => `${r1(CX + d * Math.sin(turn * 2 * Math.PI))} ${r1(CY - d * Math.cos(turn * 2 * Math.PI))}`;

/** 円を n 等分した図と、2 から 12 までで割り切れる数の表 */
function Cut({ n, whole }: { n: number; whole: number }) {
  const ok = (v: number) => whole % v === 0;
  return (
    <Svg h={184} label={`円を ${n} 等分した図。1 周が ${whole} のとき、2 から 12 までで割り切れる数は ${range(2, 12).filter(ok).join('、')}`}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.ink} stroke-width="2" />
      <path d={`M${CX} ${CY}L${at(0, R)}A${R} ${R} 0 0 1 ${at(1 / n, R)}z`} fill={C.red} fill-opacity=".3" />
      <path d={range(0, n - 1).map((i) => `M${CX} ${CY}L${at(i / n, R)}`).join('')} stroke={C.ink} stroke-width="1.500" />
      <Tx x={262} y={26} s={ok(n) ? `$${whole} ÷ ${n} = ${whole / n}$` : `$${whole} ÷ ${n}$`} size={21} c={ok(n) ? 'red' : 'ink'} />
      <Tx x={262} y={52} s={ok(n) ? '1 つ分が、整数になる' : '1 つ分が、整数にならない'} size={12.500} c="soft" />
      {range(2, 12).map((v) => {
        const [x, y] = [212 + ((v - 2) % 4) * 33, 84 + Math.floor((v - 2) / 4) * 33];
        return (
          <g key={v}>
            <circle cx={x} cy={y} r="13" fill={ok(v) ? C.blue : 'none'} stroke={v === n ? C.red : ok(v) ? C.blue : C.line} stroke-width={v === n ? 4 : 1.500} />
            <text class="tx" x={x} y={y + 5} text-anchor="middle" font-size="14" font-weight="700" fill={ok(v) ? C.on : C.soft}>{v}</text>
          </g>
        );
      })}
    </Svg>
  );
}

export default play({
  switches: [{ key: 'hundred', name: '1 周の大きさ', opts: ['360 と決める', '100 と決める'], start: 0 }],
  sliders: [{ key: 'n', name: '等しく分ける数', min: 2, max: 12, start: 3, unit: 'つ' }],
  draw: ({ hundred, n }) => <Cut n={n} whole={hundred ? 100 : 360} />,
  say: ({ hundred, n }) => {
    if (hundred) return 100 % n ? `100 を ${n} つに分けると、1 つ分は整数になりません。2 から 12 までで割り切れるのは、青い 4 つだけです。` : `1 周を 100 と決めても、${n} つに分けるなら $100 ÷ ${n} = ${100 / n}$ で割り切れます。割り切れる数は、青い 4 つです。`;
    return 360 % n ? `360 を ${n} つに分けると、1 つ分は整数になりません。2 から 12 までで割り切れないのは、7 と 11 だけです。` : `1 周の 360 度を ${n} つに分けると、1 つ分は ${360 / n} 度。青い 9 つの数なら、どれで分けても整数になります。`;
  },
});
