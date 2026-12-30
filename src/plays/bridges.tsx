import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 陸地の点。A が島、B と C が両岸、D が東の陸地 */
export const LANDS: Record<string, [number, number]> = { A: [110, 105], B: [110, 188], C: [110, 22], D: [270, 105] };
/** 橋。[片方, もう片方, ふくらみ]。8 本目は、あとから足す橋 */
export const BRIDGES: [string, string, number][] = [['A', 'B', -22], ['A', 'B', 22], ['A', 'C', -22], ['A', 'C', 22], ['A', 'D', 0], ['B', 'D', 0], ['C', 'D', 0], ['A', 'D', 26]];
/** 橋の線。真ん中の点もいっしょに返す */
export const line = ([from, to, bend]: [string, string, number]) => {
  const [[a, b], [c, d]] = [LANDS[from], LANDS[to]];
  const len = Math.hypot(c - a, d - b);
  const [mx, my] = [(a + c) / 2 - ((d - b) / len) * bend, (b + d) / 2 + ((c - a) / len) * bend];
  return { d: `M${a} ${b}Q${r1(mx)} ${r1(my)} ${c} ${d}`, mid: [((a + c) / 2 + mx) / 2, ((b + d) / 2 + my) / 2] };
};
/** B から出る道。[渡る橋の番号, 着く陸地] */
const WALKS: [number, string][][] = [
  [[0, 'A'], [1, 'B'], [5, 'D'], [6, 'C'], [2, 'A'], [3, 'C']],
  [[0, 'A'], [1, 'B'], [5, 'D'], [4, 'A'], [7, 'D'], [6, 'C'], [2, 'A'], [3, 'C']],
];

export default play({
  switches: [{ key: 'more', name: '橋の数', opts: ['もとの 7 本', '1 本足して 8 本'] }],
  sliders: [{ key: 'k', name: '渡った橋', min: 0, max: 8, start: 3, unit: '本' }],
  draw: ({ more, k }) => {
    const done = WALKS[more].slice(0, k);
    const here = done.at(-1)?.[1] ?? 'B';
    return (
      <Svg h={212} label={`陸地 A、B、C、D を点、${7 + more} 本の橋を線にした図。B から出て、${done.length ? `${done.map(([, to]) => to).join('、')} の順に ${done.length} 本渡り、` : ''}いまは ${here} にいる`}>
        {BRIDGES.slice(0, 7 + more).map((b, i) => <path key={i} d={line(b).d} fill="none" stroke={done.some(([j]) => j === i) ? C.blue : C.soft} stroke-width={done.some(([j]) => j === i) ? 5 : 2} stroke-dasharray={i === 7 && !done.some(([j]) => j === i) ? '6 4' : undefined} />)}
        {done.map(([i], j) => { const [x, y] = line(BRIDGES[i]).mid; return <g key={i}><circle cx={r1(x)} cy={r1(y)} r="9" fill={C.face} stroke={C.blue} stroke-width="1.500" /><Tx x={r1(x)} y={r1(y) + 4.5} s={j + 1} size={12} /></g>; })}
        {Object.entries(LANDS).map(([name, [x, y]]) => <g key={name}><circle cx={x} cy={y} r="14" fill={name === here ? C.red : C.face} stroke={name === here ? C.red : C.ink} stroke-width="2" /><Tx x={x} y={y + 5} s={name} c={name === here ? 'on' : 'ink'} bold /></g>)}
      </Svg>
    );
  },
  say: ({ more, k }) => {
    const all = 7 + more;
    const done = Math.min(k, WALKS[more].length);
    if (done === 0) return `B から出発します。${all} 本の橋を、どれも 1 回ずつ渡れるでしょうか。`;
    if (done === 8) return '8 本を全部、1 回ずつ渡れました。奇数本の橋が集まる陸地は B と C だけで、出発点と終点になっています。';
    if (done === 6 && !more) return 'C に着きましたが、C の橋は 3 本とも使いました。A と D の間の橋が、渡れないまま残ります。';
    return `B から ${done} 本渡って、${WALKS[more][done - 1][1]} に着きました。まだ渡っていない橋は、**${all - done} 本** です。`;
  },
});
