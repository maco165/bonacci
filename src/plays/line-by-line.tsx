import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 色の名前。0 が青、1 が赤 */
export const NAMES = ['青', '赤'];
/** 数の丸。c は色 (0 が青、1 が赤) で、まだ決まっていなければ書かない。under は、下に付ける字 */
export const Ball = ({ x, y, n, c, under }: { x: number; y: number; n: number; c?: number; under: string }) => (
  <>
    <circle cx={x} cy={y} r="16" fill={c === undefined ? 'none' : C[c ? 'red' : 'blue']} stroke={c === undefined ? C.soft : 'none'} stroke-width="1.5" stroke-dasharray="4 3" />
    <Tx x={x} y={y + 7} s={n} size={20} bold c={c === undefined ? 'soft' : 'on'} />
    <Tx x={x} y={y + 32} s={under} size={13} />
  </>
);

/** 証明の 1 行。put は、その行で決まる [数, 色]。said は、確かめたことの説明 */
type Line = { s: string; put?: [number, number]; said: string };
const RIGHT: Line[] = [
  { s: '1 は青とする', put: [1, 0], said: '1 行目は、始めに決めることです。1 が赤のときは、青と赤の名前を入れかえれば、同じ話になります。' },
  { s: '$1 + 1 = 2$ だから、2 は赤', put: [2, 1], said: '1 は青なので、2 も青だと、$1 + 1 = 2$ の数が全部青になります。だから、2 は **赤** です。' },
  { s: '$2 + 2 = 4$ だから、4 は青', put: [4, 0], said: '2 は赤なので、4 も赤だと、$2 + 2 = 4$ の数が全部赤になります。だから、4 は **青** です。' },
  { s: '$1 + 3 = 4$ だから、3 は赤', put: [3, 1], said: '1 と 4 は、どちらも青です。3 も青だと、$1 + 3 = 4$ の数が全部青になります。だから、3 は **赤** です。' },
  { s: '$1 + 4 = 5$ と $2 + 3 = 5$ だから、5 は塗れない', said: '1 と 4 が青なので、5 は青にできません。2 と 3 が赤なので、赤にもできません。**5 までは、塗り分けられません**。' },
];
/** 理由の式を 1 つ取りちがえた証明。4 行目で止まる */
const STOP = 4;
const PROOFS = [RIGHT, RIGHT.map((line, i) => (i === STOP - 1 ? { s: '$1 + 2 = 3$ だから、3 は赤', said: '4 行目で止まります。1 は青、2 は赤で、色がちがいます。だから、$1 + 2 = 3$ からは、3 の色が **決まりません**。' } : line))];

export default play({
  switches: [{ key: 'which', name: '証明', opts: ['正しい証明', '1 行だけまちがえた証明'] }],
  sliders: [{ key: 'n', name: '確かめる行', min: 0, max: 5, start: 3, fmt: (n) => (n ? `${n} 行目まで` : 'まだ') }],
  draw: ({ which, n }) => {
    const lines = PROOFS[which];
    const seen = which ? Math.min(n, STOP) : n;
    const color = new Map(lines.slice(0, seen).flatMap(({ put }) => (put ? [put] : [])));
    const bad = which === 1 && seen === STOP;
    const under = (v: number) => (color.has(v) ? NAMES[color.get(v)!] : v === 5 && !which && n === 5 ? '塗れない' : 'まだ');
    return (
      <Svg h={226} label={`a + b = c の 3 つを、全部同じ色にはしない決まり (a と b は、同じ数でもよい)。1 から 5 までは、青と赤に塗り分けられないことの証明${which ? 'で、1 行だけまちがえたもの' : ''}。${range(1, 5).map((v) => `${v} は${under(v)}`).join('、')}。${lines.map(({ s }, i) => `${i + 1} 行目「${s}」は、${i >= seen ? 'まだ確かめていない' : bad && i === seen - 1 ? 'まちがい' : '正しい'}`).join('。')}`}>
        <Tx x={170} y={15} s="$a + b = c$ の 3 つを、全部同じ色にはしない" size={13} />
        <Tx x={170} y={32} s="($a$ と $b$ は、同じ数でもよい)" size={12} c="soft" />
        {range(1, 5).map((v) => <Ball key={v} x={50 + (v - 1) * 60} y={58} n={v} c={color.get(v)} under={under(v)} />)}
        {lines.map(({ s }, i) => {
          const [y, wrong] = [120 + i * 24, bad && i === seen - 1];
          return (
            <g key={i}>
              {i === seen - 1 && <rect x="4" y={y - 17} width="332" height="24" rx="4" fill={C[wrong ? 'red' : 'blue']} fill-opacity="0.12" />}
              {i < seen && <path d={wrong ? `M26 ${y - 10}l10 10m0-10l-10 10` : `M25 ${y - 5}l4 5l8-11`} fill="none" stroke={C[wrong ? 'red' : 'green']} stroke-width="3" />}
              <Tx x={14} y={y} s={i + 1} size={13} c="soft" />
              <Tx x={48} y={y} s={s} at="start" size={14} c={i < seen ? 'ink' : 'soft'} />
              {wrong && <Tx x={330} y={y} s="ここで止まる" at="end" size={13} bold c="red" />}
            </g>
          );
        })}
      </Svg>
    );
  },
  say: ({ which, n }) => (n ? PROOFS[which][(which ? Math.min(n, STOP) : n) - 1].said : 'まだ、どの行も確かめていません。前の行までに決まったことから、決まりどおりに出ているかを、1 行ずつ見ます。'),
});
