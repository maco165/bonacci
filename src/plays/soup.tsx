import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [COLS, ROWS, RED] = [30, 10, 90]; // 300 粒のうち、赤が 90 粒 (30%)
const G = 10; // 粒の間隔
const [LEFT, TOP] = [20, 24];
/** 上の真ん中からの近さ (横長の半円)。近い順に並べて、さじの大きさの分だけすくう */
const near = (i: number) => Math.hypot(((i % COLS) + 0.5 - COLS / 2) / 1.7, Math.floor(i / COLS) + 0.5);
const ORDER = range(0, COLS * ROWS - 1).sort((a, b) => near(a) - near(b) || a - b);
/** 混ぜない鍋は、赤が底にたまっている。混ぜるたびに、並びが変わる。117 は、10 回分の散らばりが理論の標準偏差と合う種 */
const still = range(0, COLS * ROWS - 1).map((i) => i >= COLS * ROWS - RED);
const mixed = range(1, 10).map((k) => rand(k * 117).shuffle(still));
const count = (n: number, pot: boolean[]) => ORDER.slice(0, n).filter((i) => pot[i]).length;
const about = (k: number, n: number) => `${(k * 100) % n ? '約 ' : ''}${Math.round((k * 100) / n)}%`;

export default play({
  switches: [{ key: 's', name: 'すくう前に', opts: ['よく混ぜる', '混ぜない'] }],
  sliders: [
    { key: 'n', name: '一さじの大きさ', min: 5, max: 60, step: 5, start: 20, unit: '粒' },
    { key: 'k', name: '混ぜて、すくう', min: 1, max: 10, start: 1, unit: '回目' },
  ],
  draw: ({ s, n, k }) => {
    const pot = s ? still : mixed[k - 1];
    const spoon = new Set(ORDER.slice(0, n));
    const red = count(n, pot);
    const deep = near(ORDER[n - 1]) + 0.55; // さじの深さ (粒の数で)
    const [cx, rx, ry] = [LEFT + (COLS * G) / 2, r1(deep * 1.7 * G), r1(deep * G)];
    const band = (y: number, name: string, share: number, said: string) => (
      <g>
        <Tx x={66} y={y + 14} s={name} at="end" size={13} />
        <rect x="74" y={y} width="196" height="18" rx="4" fill={C.blue} fill-opacity=".3" />
        <rect x="74" y={y} width={r1(196 * share)} height="18" rx="4" fill={C.red} />
        <Tx x={278} y={y + 14} s={said} at="start" size={13.5} bold />
      </g>
    );
    return (
      <Svg h={196} label={`鍋の中の 300 粒。赤い粒は 90 粒で、全体の 30%。${s ? '混ぜていないので、赤い粒は底にたまっている' : 'よく混ぜてあり、赤い粒は鍋の全体に散らばっている'}。上の真ん中から ${n} 粒をすくうと、赤は ${red} 粒`}>
        <path d={`M${LEFT - 5} 14V${TOP + ROWS * G - 6}q0 14 14 14H${LEFT + COLS * G - 9}q14 0 14-14V14`} fill="none" stroke={C.ink} stroke-width="3" stroke-linecap="round" />
        {pot.map((hot, i) => <circle key={i} cx={LEFT + ((i % COLS) + 0.5) * G} cy={TOP + (Math.floor(i / COLS) + 0.5) * G} r="3.7" fill={C[hot ? 'red' : 'blue']} fill-opacity={spoon.has(i) ? 1 : hot ? 0.4 : 0.22} />)}
        <path d={`M${r1(cx - rx)} ${TOP - 2}A${rx} ${ry} 0 0 0 ${r1(cx + rx)} ${TOP - 2}z`} fill="none" stroke={C.ink} stroke-width="2.2" stroke-linejoin="round" />
        {band(145, '鍋全体', 0.3, '赤 30%')}
        {band(171, '一さじ', red / n, `赤 ${about(red, n)}`)}
      </Svg>
    );
  },
  say: ({ s, n, k }) => {
    if (s) return `赤い粒は、底にたまったままです。上から ${n} 粒すくっても、赤は **0 粒** です。`;
    const red = count(n, mixed[k - 1]);
    const off = Math.abs((red * 100) / n - 30);
    return `${n} 粒のうち、赤は ${red} 粒で **${about(red, n)}** です。${off < 0.5 ? '鍋全体の 30% と、同じ割合になりました。' : off <= 6 ? '鍋全体の 30% に近い割合です。' : `鍋全体の 30% から、${off > 12 ? '大きく' : '少し'}ずれました。`}`;
  },
});
