import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, type Color } from '../lib/svg';

const MOST = 400;
/** コインを投げたつもりの、乱数で作った例。k 回目までの、表の割合を並べる */
const run = (seed: number) => {
  const r = rand(seed);
  let hit = 0;
  return range(1, MOST).map((k) => (hit += r.int(0, 1)) / k);
};
const RUNS: { name: string; c: Color; at: number[] }[] = [{ name: 'A', c: 'blue', at: run(11) }, { name: 'B', c: 'red', at: run(12) }, { name: 'C', c: 'green', at: run(13) }];

const [L, W, TOP, H] = [36, 264, 14, 176];
const X = (k: number) => r1(L + (W * k) / MOST);
const Y = (v: number) => r1(TOP + H * (1 - v));

/** 線の名前の高さ。3 本が近いときは、上から順に 14 ずつ離す */
const names = (k: number) => {
  const [p, q, s] = RUNS.map(({ name, c, at }) => ({ name, c, y: Y(at[k - 1]) + 5 })).sort((a, b) => a.y - b.y);
  return [{ ...p, y: Math.min(p.y, q.y - 14) }, q, { ...s, y: Math.max(s.y, q.y + 14) }];
};

export default play({
  sliders: [{ key: 'n', name: '投げた回数', min: 10, max: MOST, step: 10, start: 200, unit: '回' }],
  draw: ({ n }) => (
    <Svg h={TOP + H + 28} label={`コインを投げたつもりの、乱数で作った例を 3 つ。${n} 回目までの、表が出た割合の折れ線。${n} 回目の割合は、${RUNS.map(({ name, at }) => `${name} が ${at[n - 1].toFixed(2)}`).join('、')}`}>
      {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v}><path d={`M${L} ${Y(v)}H${L + W}`} stroke={v === 0.5 ? C.ink : C.line} stroke-width={v === 0.5 ? 1.5 : 1} stroke-dasharray={v === 0.5 ? '5 4' : undefined} /><Tx x={L - 6} y={Y(v) + 5} s={v} at="end" size={13} /></g>)}
      <path d={`M${L} ${TOP}V${TOP + H}H${L + W}`} fill="none" stroke={C.ink} stroke-width="1.500" />
      {range(0, MOST, 100).map((k) => <g key={k}><path d={`M${X(k)} ${TOP + H}v5`} stroke={C.ink} /><Tx x={X(k)} y={TOP + H + 20} s={k} size={13} /></g>)}
      <Tx x={338} y={TOP + H + 20} s="(回)" at="end" size={11.5} c="soft" />
      {RUNS.map(({ name, c, at }) => (
        <g key={name}>
          <path d={`M${at.slice(0, n).map((v, i) => `${X(i + 1)} ${Y(v)}`).join('L')}`} fill="none" stroke={C[c]} stroke-width="1.800" stroke-linejoin="round" />
          <circle cx={X(n)} cy={Y(at[n - 1])} r="4" fill={C[c]} />
        </g>
      ))}
      {names(n).map(({ name, c, y }) => <Tx key={name} x={X(n) + 14} y={y} s={name} c={c} size={14} bold halo />)}
    </Svg>
  ),
  say: ({ n }) => `コンピューターで作った例です。${n} 回での表の割合は、${RUNS.map(({ name, at }) => `${name} が ${at[n - 1].toFixed(2)}`).join('、')} くらい。次の 1 回で動く幅は、大きくても約 **${(1 / (n + 1)).toFixed(3)}** です。`,
});
