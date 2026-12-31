import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, Svg, Tx } from '../lib/svg';

/** 頂点の場所。始めの 4 つが外の四角、あとの 4 つが中の四角 */
const SPOTS: P2[] = [[26, 16], [174, 16], [174, 164], [26, 164], [74, 64], [126, 64], [126, 116], [74, 116]];
/** 足していく線。[もうある頂点, 行き先]。行き先がまだ無ければ、頂点も 1 つ増える */
const LINES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 1], [5, 6], [6, 2], [6, 7], [7, 3], [7, 4]];
/** 輪が閉じて、新しく分かれる面。[まわりの頂点, 番号を書く場所]。輪が閉じる順に並べる */
const FACES: [ring: number[], mark: P2][] = [[[0, 1, 2, 3], [100, 95]], [[0, 1, 5, 4], [100, 46]], [[1, 2, 6, 5], [150, 95]], [[2, 3, 7, 6], [100, 145]], [[3, 0, 4, 7], [50, 95]]];

/** 頂点・辺・面の数と、足し引きした値。up は、いま 1 つ増えた行 */
export const Tally = ({ v, e, f, up = [] }: { v: number; e: number; f: number; up?: number[] }) => (
  <>
    {([['頂点', v], ['辺', e], ['面', f]] as const).map(([name, count], i) => (
      <g key={name}>
        <Tx x={208} y={38 + i * 30} s={name} at="start" size={16} />
        <Tx x={276} y={38 + i * 30} s={count} at="end" size={20} bold />
        {up.includes(i) && <Tx x={288} y={37 + i * 30} s="+1" at="start" size={16} bold c="red" />}
      </g>
    ))}
    <path d="M208 112H334" stroke={C.line} stroke-width="1.500" />
    <Tx x={208} y={134} s="頂点 − 辺 + 面" at="start" />
    <Tx x={208} y={160} s={`${v} − ${e} + ${f} = ${v - e + f}`} at="start" size={17} bold />
  </>
);

/** 線を k 本足したときの、頂点の数、面の数 (外側も 1 つ)、最後の線が新しい頂点へ行ったか */
const after = (k: number) => {
  const seen = new Set([0]);
  let [faces, grew] = [1, false];
  for (const [, to] of LINES.slice(0, k)) {
    grew = !seen.has(to);
    if (grew) seen.add(to);
    else faces++;
  }
  return { v: seen.size, f: faces, grew };
};
const path = (...ids: number[]) => `M${ids.map((i) => SPOTS[i].join(' ')).join('L')}`;

export default play({
  sliders: [{ key: 'k', name: '足した線', min: 0, max: 12, start: 9, unit: '本' }],
  draw: ({ k }) => {
    const { v, f, grew } = after(k);
    const drawn = [0, ...LINES.slice(0, k).map(([, to]) => to)];
    return (
      <Svg h={194} label={`平らな図に、線を ${k} 本足した所。頂点は ${v}、辺は ${k}、面は外側も入れて ${f}。頂点 − 辺 + 面 は ${v - k + f}`}>
        {f > 1 && <path d={`${path(...FACES[0][0])}z`} fill={C.blue} fill-opacity="0.1" />}
        {f > 1 && !grew && <path d={`${path(...FACES[f - 2][0])}z`} fill={C.red} fill-opacity="0.22" />}
        {LINES.slice(0, k).map(([a, b], i) => <path key={i} d={path(a, b)} stroke={i === k - 1 ? C.red : C.ink} stroke-width={i === k - 1 ? 4.5 : 2.2} stroke-linecap="round" />)}
        {[...new Set(drawn)].map((i) => { const fresh = grew && i === drawn[k]; return <circle key={i} cx={SPOTS[i][0]} cy={SPOTS[i][1]} r={fresh ? 8 : 5.5} fill={fresh ? C.red : C.ink} />; })}
        {FACES.slice(0, f - 1).map(([, [x, y]], i) => <Tx key={i} x={x} y={y + 5} s={`面 ${i + 2}`} size={13} bold={!grew && i === f - 2} />)}
        <Tx x={100} y={187} s="面 1 (外側)" size={13} />
        <Tally v={v} e={k} f={f} up={k === 0 ? [] : grew ? [0, 1] : [1, 2]} />
      </Svg>
    );
  },
  say: ({ k }) => {
    const { v, f, grew } = after(k);
    const sum = `$${v} − ${k} + ${f} = ${v - k + f}$`;
    if (!k) return `点が 1 つだけです。面は外側の 1 つなので、${sum} です。`;
    if (grew) return `新しい点へ、線を伸ばしました。頂点と辺が 1 つずつ増えて、${sum} のままです。`;
    return `もうある点どうしを、線で結びました。面が 2 つに分かれて、辺と面が 1 つずつ増え、${sum} のままです。${k === 12 ? '立方体を、上からつぶした形です。' : ''}`;
  },
});
