import { play } from '../lib/play';
import { C, num, range, Svg, Tx } from '../lib/svg';

const [LOW, HIGH] = [-3, 3];
const [SLOT, LEFT, BASE, UNIT] = [46, 9, 168, 18];
const x = (k: number) => LEFT + SLOT * (k - LOW + 0.5);
const top = (k: number) => BASE - 2 ** k * UNIT;
/** 2 の k 乗の値 */
const value = (k: number) => (k < 0 ? `{1|${2 ** -k}}` : String(2 ** k));

export default play({
  sliders: [{ key: 'n', name: '指数', min: LOW, max: HIGH, start: 0 }],
  draw: ({ n }) => (
    <Svg h={224} label={`2 の 3 乗から ${num(n)} 乗までの値を、棒の高さで表した図。左へ 1 つ進むごとに、高さは半分になる`}>
      <path d={`M${LEFT} ${BASE}H${x(HIGH) + SLOT / 2}`} stroke={C.ink} stroke-width="1.500" />
      {range(LOW, HIGH).map((k) => (
        <g key={k}>
          {k >= n && <rect x={x(k) - 15} y={top(k)} width="30" height={BASE - top(k)} fill={k === n ? C.red : C.blue} />}
          {k >= n && <Tx x={x(k)} y={top(k) - 7} s={`$${value(k)}$`} bold={k === n} size={15} />}
          <Tx x={x(k)} y={BASE + 20} s={`$2^{${num(k)}}$`} c={k >= n ? 'ink' : 'soft'} size={15} />
          {k >= n && k < HIGH && (
            <>
              <path d={`M${x(k + 1) - 8} ${BASE + 28}q-15 13-30 1m1 8l-1-8 8-1`} fill="none" stroke={C.red} stroke-width="1.800" stroke-linejoin="round" />
              <Tx x={x(k) + SLOT / 2} y={BASE + 52} s="÷ 2" size={13} />
            </>
          )}
        </g>
      ))}
    </Svg>
  ),
  say: ({ n }) =>
    n === HIGH ? '$2^3 = 8$ から始めます。つまみを左へ動かすと、指数が 1 減るごとに 2 で割れます。'
    : `$2^{${num(n + 1)}}$ の $${value(n + 1)}$ を 2 で割って、$2^{${num(n)}} = ${value(n)}$ です。${n > 0 ? '2 を掛ける回数が、1 回減りました。' : n ? '0 より小さい指数でも、同じ決まりが続きます。' : '指数が 0 でも、同じ決まりを続けると 1 になります。'}`,
});
