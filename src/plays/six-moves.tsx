import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, Svg, Tx, type Color } from '../lib/svg';

/** 頂点の置き場所。紙に固定してあり、真ん中から見た向きを、右を 0 として左まわりの度で書く */
export const PLACES: [name: string, deg: number][] = [['上', 90], ['左下', 210], ['右下', 330]];
/** 6 通りの動き。short はつまみに出す短い名前。回す角度 (左まわり) か、裏返す軸の向き。軸は紙に固定した線で、三角形といっしょには動かない */
export const MOVES: { name: string; short: string; turn?: number; axis?: number }[] = [
  { name: '何もしない', short: '何もしない', turn: 0 }, { name: '左へ 120° 回す', short: '左へ 120°', turn: 120 }, { name: '左へ 240° 回す', short: '左へ 240°', turn: 240 },
  { name: 'たての軸で裏返す', short: 'たての軸', axis: 90 }, { name: '左下の軸で裏返す', short: '左下の軸', axis: 210 }, { name: '右下の軸で裏返す', short: '右下の軸', axis: 330 },
];

const spot = (deg: number, d = 1): P2 => [d * Math.cos((deg * Math.PI) / 180), d * Math.sin((deg * Math.PI) / 180)];
/** 点を、真ん中を中心に動かす */
const carry = ([x, y]: P2, { turn = 0, axis }: { turn?: number; axis?: number }): P2 => {
  if (axis === undefined) { const [c, s] = spot(turn); return [x * c - y * s, x * s + y * c]; }
  const [c, s] = spot(2 * axis);
  return [x * c + y * s, x * s - y * c];
};
/** 動かしたあとの置き方。文字は、上・左下・右下の順に並べる。始めは ABC。それぞれの文字の点を動かして、着いた場所を座標でさがす */
export const after = (letters: string, move: number) => {
  const goal = PLACES.map(([, deg]) => { const [x, y] = carry(spot(deg), MOVES[move]); return PLACES.findIndex(([, d]) => Math.hypot(spot(d)[0] - x, spot(d)[1] - y) < 1e-6); });
  return PLACES.map((_, i) => letters[goal.indexOf(i)]).join('');
};
/** 2 つ続けた結果と同じになる、1 つの動き */
export const both = (first: number, second: number) => MOVES.findIndex((_, k) => after('ABC', k) === after(after('ABC', first), second));
export const isFlip = (move: number) => MOVES[move].axis !== undefined;

const PAINT: Record<string, Color> = { A: 'blue', B: 'green', C: 'gold' };
/** 頂点に文字を書いた正三角形。back は、裏が見えているか (書かなければ、塗らない)。move を渡すと、軸か、回す向きの矢印も描く */
export function Tri({ at: [cx, cy], r, letters, back, move }: { at: P2; r: number; letters: string; back?: boolean; move?: number }) {
  const xy = (deg: number, d: number) => { const [x, y] = spot(deg, d); return `${r1(cx + x)} ${r1(cy - y)}`; };
  const { turn = 0, axis } = move === undefined ? {} : MOVES[move];
  const [end, d] = [90 + turn, r * 0.4];
  return (
    <>
      <path d={`M${PLACES.map(([, deg]) => xy(deg, r)).join('L')}z`} fill={back === undefined ? 'none' : back ? C.soft : C.blue} fill-opacity={back ? 0.34 : 0.16} stroke={C.ink} stroke-width="2" stroke-linejoin="round" />
      {axis !== undefined && <path d={`M${xy(axis, r + 17)}L${xy(axis + 180, r / 2 + 12)}`} stroke={C.red} stroke-width="2.200" stroke-dasharray="6 4" />}
      {turn > 0 && <><path d={`M${xy(90, d)}A${r1(d)} ${r1(d)} 0 ${turn > 180 ? 1 : 0} 0 ${xy(end - 14, d)}`} fill="none" stroke={C.red} stroke-width="2.600" /><path d={`M${xy(end + 12, d)}L${xy(end - 24, d + 6)}L${xy(end - 24, d - 6)}z`} fill={C.red} /></>}
      {PLACES.map(([name, deg], i) => { const [x, y] = spot(deg, r); return <g key={name}><circle cx={r1(cx + x)} cy={r1(cy - y)} r="11" fill={C[PAINT[letters[i]]]} /><Tx x={r1(cx + x)} y={r1(cy - y + 5)} s={letters[i]} bold c="on" /></g>; })}
    </>
  );
}
/** 置き方を言葉で */
export const seats = (letters: string) => PLACES.map(([name], i) => `${name}が ${letters[i]}`).join('、');

export default play({
  sliders: [
    { key: 'a', name: '1 回目', min: 0, max: 5, start: 1, fmt: (v) => MOVES[v].short },
    { key: 'b', name: '2 回目', min: 0, max: 5, start: 3, fmt: (v) => MOVES[v].short },
  ],
  draw: ({ a, b }) => {
    const mid = after('ABC', a);
    const end = after(mid, b);
    const back = [false, isFlip(a), isFlip(a) !== isFlip(b)];
    return (
      <Svg h={182} label={`頂点に A、B、C と書いた正三角形を、2 回動かした図。始めは${seats('ABC')}。${MOVES[a].name}と、${seats(mid)}。次に${MOVES[b].name}と、${seats(end)}`}>
        {['ABC', mid, end].map((letters, i) => <Tri key={i} at={[56 + i * 114, 80]} r={38} letters={letters} back={back[i]} move={[a, b][i]} />)}
        {[a, b].map((m, i) => <g key={i}><Tx x={113 + i * 114} y={15} s={MOVES[m].name} size={12} bold c="red" /><path d={`M${105 + i * 114} 72h9m-4-4l5 4l-5 4`} fill="none" stroke={C.ink} stroke-width="2" /></g>)}
        {['始め', '1 回目', '2 回目'].map((name, i) => <Tx key={name} x={56 + i * 114} y={132} s={`${name} (${back[i] ? '裏' : '表'})`} size={13} />)}
        <path d="M56 140v11H284v-9m-4 5l4-6l4 6" fill="none" stroke={C.ink} stroke-width="1.600" />
        <Tx x={170} y={173} s={`まとめると、${MOVES[both(a, b)].name}`} bold />
      </Svg>
    );
  },
  say: ({ a, b }) => {
    const [one, two] = [both(a, b), both(b, a)];
    return `2 回の動きをまとめると、**${MOVES[one].name}**のと同じです。${one === two ? (a === b ? '2 回続けても、6 通りのどれかになります。' : '順番を入れかえても、同じ結果になります。') : `順番を入れかえると、${MOVES[two].name}のと同じになり、結果が変わります。`}`;
  },
});
