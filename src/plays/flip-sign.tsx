import { play } from '../lib/play';
import { C, num, range, Svg, Tx } from '../lib/svg';

const [A, B] = [1, 3];
const x = (v: number) => 170 + v * 25;
const [TOP, LOW] = [44, 148];

/** 上の数直線の 2 つの数を k 倍して、下の数直線に移す */
export function Lift({ k }: { k: number }) {
  const tight = Math.abs(k) === 0.5; // 1 目もりに「−0.5」が入らないので、青い字を下げ、0 の字を出さない
  const line = (y: number) => (
    <>
      <path d={`M8 ${y}H332`} stroke={C.ink} stroke-width="1.500" />
      {range(-6, 6).map((v) => <path key={v} d={`M${x(v)} ${y - 4}v8`} stroke={C.ink} stroke-width={v ? 0.9 : 2} />)}
    </>
  );
  return (
    <Svg h={200} label={`上の数直線に 1 と 3、下の数直線に、それぞれを ${num(k)} 倍した ${num(k * A)} と ${num(k * B)}。${k < 0 ? '2 本の点線は交わる' : k ? '2 本の点線は交わらない' : '2 本の点線は 0 に集まる'}`}>
      {line(TOP)}{line(LOW)}
      <Tx x={8} y={18} s="もとの数" at="start" size={13} c="soft" />
      <Tx x={8} y={LOW + 45} s={`${num(k)} 倍した数`} at="start" size={13} c="soft" />
      {([[A, 'blue'], [B, 'red']] as const).map(([v, c]) => (
        <g key={v}>
          <path d={`M${x(v)} ${TOP}L${x(k * v)} ${LOW}`} stroke={C[c]} stroke-width="2.200" stroke-dasharray="5 4" />
          <circle cx={x(v)} cy={TOP} r="5.500" fill={C[c]} /><circle cx={x(k * v)} cy={LOW} r="5.500" fill={C[c]} />
          <Tx x={x(v)} y={TOP - 13} s={v} size={16} bold c={c} />
          {(k !== 0 || v === A) && <Tx x={x(k * v)} y={LOW + (tight && v === A ? 42 : 24)} s={num(k * v)} size={16} bold c={k ? c : 'ink'} />}
        </g>
      ))}
      {k !== 0 && !tight && <Tx x={x(0)} y={LOW + 24} s="0" size={13} c="soft" />}
      <Tx x={x(0)} y={TOP + 22} s="0" size={13} c="soft" halo />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'k', name: '掛ける数', min: -2, max: 2, step: 0.5, start: -1 }],
  draw: ({ k }) => <Lift k={k} />,
  say: ({ k }) => {
    if (!k) return '0 を掛けると、どちらも 0 になります。大小のちがいが消えるので、不等号では比べられません。';
    const [p, q] = [num(k * A), num(k * B)];
    return k > 0
      ? `$1 < 3$ の両辺に ${num(k)} を掛けると、$${p} < ${q}$ です。左右の並び順は同じなので、不等号の向きも変わりません。`
      : `$1 < 3$ の両辺に ${num(k)} を掛けると、$${p} > ${q}$ です。0 をはさんで左右が入れかわるので、**向きが変わります**。`;
  },
});
