import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const ALL = 12;
const [LEFT, STEP, FLOOR] = [44, 23.5, 152];

/** 12 個から b 個ずつ取っていくときの、残りの数。取れなくなったら止まる。0 個ずつなら、ずっと 12 個 */
const rest = (b: number) => range(0, ALL).map((k) => ALL - b * k).filter((left) => left >= 0);

function Take({ b }: { b: number }) {
  const left = rest(b);
  return (
    <Svg h={188} label={`12 個から ${b} 個ずつ取る図。残りの数は、${b ? left.join('、') : '何回取っても 12'}`}>
      {left.map((n, k) => (
        <g key={k}>
          {range(1, n).map((i) => <circle key={i} cx={LEFT + k * STEP} cy={FLOOR - 6 - (i - 1) * 11.5} r="4.8" fill={b ? C.blue : C.red} />)}
        </g>
      ))}
      <path d={`M${LEFT - 14} ${FLOOR + 2}H334`} stroke={C.ink} stroke-width="1.5" />
      {range(0, ALL).map((k) => <Tx key={k} x={LEFT + k * STEP} y={FLOOR + 18} s={k} size={12.5} c={k < left.length ? 'ink' : 'soft'} />)}
      <Tx x={LEFT + 6 * STEP} y={FLOOR + 34} s="取った回数" size={12.5} c="soft" />
      <Tx x={14} y={FLOOR - 128} s="残り" size={12.5} c="soft" />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'b', name: '1 回に取る数', min: 0, max: 6, start: 3, unit: '個' }],
  draw: ({ b }) => <Take b={b} />,
  say: ({ b }) => {
    if (!b) return '0 個ずつ取ると、何回取っても 12 個のままです。終わらないので、**回数を決められません**。';
    const [times, over] = [Math.floor(ALL / b), ALL % b];
    return over ? `$12 ÷ ${b}$ は、${times} あまり ${over} です。${times} 回取ると残りは ${over} 個で、もう ${b} 個は取れません。` : `$12 ÷ ${b} = ${times}$ です。${b} 個ずつ取ると、${times} 回でちょうど無くなります。`;
  },
});
