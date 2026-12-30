import type { P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { polar } from '../lib/shapes';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 底面の形 (cm) と面積。点は左まわりで、真ん中が [0, 0] */
const SHAPES: { name: string; area: number; ring: P2[] }[] = [
  { name: '長方形', area: 12, ring: [[-2, -1.5], [2, -1.5], [2, 1.5], [-2, 1.5]] },
  { name: '三角形', area: 12, ring: [[-3, 1.5], [-1, -2.5], [3, 1.5]] },
  { name: '円', area: 12.56, ring: range(0, 47).map((i) => polar([0, 0], 2, i * 7.5)) },
];
const [K, CX, FLOOR] = [27, 122, 186];
const TURN = (28 * Math.PI) / 180;
/** 床の点 p の、z cm 上の点を、ななめ上から見た位置にする */
const turn = ([x, y]: P2): P2 => [x * Math.cos(TURN) - y * Math.sin(TURN), x * Math.sin(TURN) + y * Math.cos(TURN)];
const at = (p: P2, z: number) => { const [x, y] = turn(p); return `${r1(CX + x * K)} ${r1(FLOOR - z * K * 0.92 - y * K * 0.4)}`; };
/** 底面を 1 cm ごとに切る線。x か y が c の所 */
const cut = (ring: P2[], axis: 0 | 1, c: number) => ring.flatMap((p, i) => {
  const q = ring[(i + 1) % ring.length];
  return (p[axis] - c) * (q[axis] - c) < 0 ? [[0, 1].map((j) => p[j] + ((q[j] - p[j]) * (c - p[axis])) / (q[axis] - p[axis])) as P2] : [];
});

export default play({
  sliders: [{ key: 'h', name: '高さ', min: 1, max: 6, start: 3, unit: 'cm' }],
  switches: [{ key: 'kind', name: '底面', opts: SHAPES.map((s) => s.name), start: 0 }],
  draw: ({ h, kind }) => {
    const { name, area, ring } = SHAPES[kind];
    // 手前を向いた面だけが見える
    const front = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]).filter(([p, q]) => turn(q)[0] > turn(p)[0]);
    const posts = ring.length > 4 ? [front[0][0], front.at(-1)![1]] : front.flat();
    const lines = range(-3, 3, 0.5).flatMap((c) => ([0, 1] as const).filter((axis) => Number.isInteger(c - ring[0][axis])).map((axis) => cut(ring, axis, c))).filter((ps) => ps.length === 2);
    return (
      <Svg h={236} label={`底面が${name}で、高さ ${h} cm の柱。高さ 1 cm の段が ${h} 段で、どの段も ${n(area)} cm³`}>
        {range(0, h - 1).map((z) => <g key={z}>{front.map(([p, q], i) => <path key={i} d={`M${at(p, z)}L${at(q, z)}L${at(q, z + 1)}L${at(p, z + 1)}z`} fill={z === h - 1 ? C.red : C.blue} fill-opacity=".3" />)}</g>)}
        <path d={`${range(0, h).map((z) => front.map(([p, q]) => `M${at(p, z)}L${at(q, z)}`).join('')).join('')}${posts.map((p) => `M${at(p, 0)}L${at(p, h)}`).join('')}`} stroke={C.ink} stroke-width="1.500" stroke-linecap="round" />
        <path d={`M${ring.map((p) => at(p, h)).join('L')}z`} fill={C.red} fill-opacity=".16" stroke={C.ink} stroke-width="1.500" stroke-linejoin="round" />
        <path d={lines.map(([p, q]) => `M${at(p, h)}L${at(q, h)}`).join('')} stroke={C.red} stroke-width=".9" />
        {range(0, h - 1).map((z) => <Tx key={z} x={222} y={r1(FLOOR - (z + 0.5) * K * 0.92 + 5)} s={`${n(area)} cm³`} at="start" c={z === h - 1 ? 'red' : 'blue'} size={15} />)}
      </Svg>
    );
  },
  say: ({ h, kind }) => { const { area } = SHAPES[kind]; return `底面積は ${n(area)} cm² なので、高さ 1 cm の段は ${n(area)} cm³ です。${h === 1 ? '1 段だけなので、これが体積です。' : `それが ${h} 段で、$${n(area)} × ${h} = ${n(area * h)}$ cm³ です。`}`; },
});
