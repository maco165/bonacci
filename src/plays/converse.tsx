import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

type Spot = [n: number, x: number, y: number];
const INNER: Spot[] = [[6, 142, 128], [12, 170, 146], [18, 198, 128]];
const RING: Spot[] = [[3, 118, 74], [9, 170, 54], [15, 222, 74]];
/** 1 から 18 までの、残りの数。左右に 6 個ずつ */
const OUTER: Spot[] = range(1, 18).filter((n) => n % 3).map((n, i) => [n, [22, 52, 288, 318][Math.floor(i / 3)], 50 + (i % 3) * 52]);

/** 大きい輪の中に、小さい輪が入った図。on の数に印を付け、out なら大きい輪の外側に色を付ける */
export function Rings({ names, spots = [], on, out, label }: { names: [big: string, small: string]; spots?: Spot[]; on?: number; out?: boolean; label: string }) {
  return (
    <Svg h={196} label={label}>
      <rect x="4" y="4" width="332" height="188" fill={out ? C.red : 'none'} fill-opacity="0.18" stroke={C.ink} stroke-width="1.500" />
      <ellipse cx="170" cy="98" rx="96" ry="88" fill={out ? C.face : C.blue} fill-opacity={out ? 1 : 0.12} stroke={C.blue} stroke-width="2.200" />
      <ellipse cx="170" cy="130" rx="60" ry="46" fill={out ? 'none' : C.red} fill-opacity="0.18" stroke={C.red} stroke-width="2.200" />
      <Tx x={170} y={30} s={names[0]} size={14} bold c="blue" /><Tx x={170} y={105} s={names[1]} size={14} bold c="red" />
      {spots.map(([n, x, y]) => <g key={n}>{n === on && <circle cx={x} cy={y - 5} r="14" fill={C.gold} />}<Tx x={x} y={y} s={n} size={15} bold={n === on} c={n === on ? 'on' : 'ink'} /></g>)}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '数 $n$', min: 1, max: 18, start: 9 }],
  draw: ({ n }) => <Rings names={['3 の倍数', '6 の倍数']} spots={[...INNER, ...RING, ...OUTER]} on={n} label={`3 の倍数の輪の中に、6 の倍数の輪が入っている図。1 から 18 までの数のうち、${n} は${n % 6 ? (n % 3 ? '、どちらの輪にも入らない' : '、3 の倍数の輪だけに入る') : '、内側の 6 の倍数の輪に入る'}`} />,
  say: ({ n }) =>
    n % 6 === 0 ? `${n} は 6 の倍数で、3 の倍数でもあります。内側の輪にいる数は、必ず外側の輪の中にもいます。`
    : n % 3 === 0 ? `${n} は 3 の倍数ですが、6 の倍数ではありません。「3 の倍数なら 6 の倍数」の、**反例** です。`
    : `${n} は 3 の倍数ではないので、6 の倍数でもありません。外側の輪の外にいる数は、内側にもいません。`,
});
