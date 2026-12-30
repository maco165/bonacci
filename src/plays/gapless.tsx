import { gcd } from '../lib/drill';
import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const ROOT = Math.SQRT2;
/** 1 から 2 までの、分母が d までの分数 (約分した形) */
const fractions = (d: number) => range(1, d).flatMap((q) => range(q, 2 * q).filter((p) => gcd(p, q) === 1).map((p): [number, number] => [p, q]));
const gap = ([p, q]: [number, number]) => Math.abs(p / q - ROOT);
const nearest = (d: number) => fractions(d).reduce((a, b) => (gap(b) < gap(a) ? b : a));
/** 下の数直線に広げて見せる範囲 */
const [LOW, HIGH] = [1.404, 1.424];

function Ticks({ d }: { d: number }) {
  const all = fractions(d);
  const [near, far] = [nearest(d), d < 8 ? 26 : 22];
  const top = (v: number) => r1(20 + (v - 1) * 300);
  const wide = (v: number) => r1(20 + ((v - LOW) / (HIGH - LOW)) * 300);
  const close = all.filter(([p, q]) => p / q >= LOW && p / q <= HIGH);
  return (
    <Svg h={196} label={`数直線の 1 から 2 までに、分母が ${d} までの分数を全部並べた図。${all.length} 個ある。下は √2 のまわりを広げた図で、分数は ${close.length} 個。√2 の所には、どの分数も来ない`}>
      <path d={`M10 58H330M10 150H330`} stroke={C.ink} stroke-width="1.500" />
      <path d={`M${top(LOW)} 62L20 126M${top(HIGH)} 62L320 126`} stroke={C.soft} stroke-width="1" stroke-dasharray="3 3" />
      <path d={all.map(([p, q]) => `M${top(p / q)} ${58 - Math.max(far - q * 0.4, 6)}V58`).join('')} stroke={C.blue} stroke-width="1.200" />
      <path d={close.map(([p, q]) => `M${wide(p / q)} 132V150`).join('')} stroke={C.blue} stroke-width="2" />
      {[1, 2].map((v) => <Tx key={v} x={top(v)} y={76} s={v} size={13} />)}
      <path d={`M${top(ROOT)} 18V58M${wide(ROOT)} 112V150`} stroke={C.red} stroke-width="1.800" />
      {[[top(ROOT), 58, 13], [wide(ROOT), 150, 107]].map(([x, y, t]) => <g key={y}><circle cx={x} cy={y} r="4.500" fill={C.face} stroke={C.red} stroke-width="2" /><Tx x={x} y={t} s="$√2$" size={15} c="red" halo /></g>)}
      {gap(near) < HIGH - ROOT && <Tx x={wide(near[0] / near[1])} y={171} s={`$${fr(near[0], near[1])}$`} size={14} c="blue" />}
      <Tx x={20} y={190} s="1.404" size={12} c="soft" /><Tx x={320} y={190} s="1.424" size={12} c="soft" />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'd', name: 'いちばん大きい分母', min: 1, max: 40, start: 12 }],
  draw: ({ d }) => <Ticks d={d} />,
  say: ({ d }) => {
    const [p, q] = nearest(d);
    const near = q === 1 ? '1' : `$${fr(p, q)}$ (約 ${num(Math.round((p / q) * 10000) / 10000)})`;
    return `分母が ${d} までの分数は、1 から 2 に ${fractions(d).length} 個あります。$√2$ に最も近いのは ${near} ですが、重なりません。`;
  },
});
