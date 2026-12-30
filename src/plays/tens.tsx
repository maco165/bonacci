import { play } from '../lib/play';
import { C, r1, range, Svg } from '../lib/svg';

/** ばらばらに置いた i 番目の場所。14 × 8 のますを飛び飛びに使い、少しずらす */
const loose = (i: number): [number, number] => {
  const cell = (i * 37 + 5) % 112;
  return [r1(20 + (cell % 14) * 23 + 3.500 * Math.sin(i * 7)), r1(18 + Math.floor(cell / 14) * 24 + 3.500 * Math.cos(i * 11))];
};
/** 10 個ずつ、下から積んだ i 番目の場所 */
const stacked = (i: number): [number, number] => [26 + Math.floor(i / 10) * 32, 188 - (i % 10) * 19];

export default play({
  switches: [{ key: 'way', name: '並べ方', opts: ['ばらばら', '10 ずつの束'], start: 1 }],
  sliders: [{ key: 'n', name: '玉の数', min: 1, max: 100, start: 34, unit: '個' }],
  draw: ({ way, n }) => (
    <Svg h={206} label={way ? `玉を 10 個ずつ、たてに並べる。10 個の束が ${Math.floor(n / 10)} 本と、残りが ${n % 10} 個` : `${n} 個の玉が、ばらばらに置いてある`}>
      {way === 1 && range(0, Math.floor(n / 10) - 1).map((t) => <rect key={t} x={13 + t * 32} y="6" width="26" height="194" rx="13" fill={C.red} fill-opacity=".12" stroke={C.red} stroke-width="1.800" />)}
      {range(0, n - 1).map((i) => { const [x, y] = way ? stacked(i) : loose(i); return <circle key={i} cx={x} cy={y} r="7.500" fill={C.blue} />; })}
    </Svg>
  ),
  say: ({ way, n }) => {
    const [t, o] = [Math.floor(n / 10), n % 10];
    if (!way) return n === 1 ? '玉は 1 個だけです。玉の数を増やすと、1 つずつ数えるのが大変になります。' : `${n} 個が、ばらばらに置いてあります。1 つずつ数えると、${n} まで数えることになります。`;
    if (t === 10) return '10 の束が 10 本そろいました。これが **100** です。';
    return t ? `10 の束が ${t} 本と、ばらが ${o} 個。数えるのは ${t} と ${o} だけで、**${n}** と分かります。` : `ばらが ${o} 個です。10 個集まると、1 つ目の束ができます。`;
  },
});
