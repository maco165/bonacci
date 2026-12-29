import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

export const up = (xs: number[]) => [...xs].sort((p, q) => p - q);
export const mean = (xs: number[]) => xs.reduce((p, q) => p + q, 0) / xs.length;
/** 中央値。人数が奇数のときだけ使う */
export const middle = (xs: number[]) => up(xs)[(xs.length - 1) / 2];

/** 点を積み上げた図。y は数直線の高さ、top は平均値の線の上の端。mid を付けると、中央値の線も引く */
export const Dots = ({ at, to, y, top, mid, by = 5 }: { at: number[]; to: number; y: number; top: number; mid?: boolean; by?: number }) => {
  const x = (v: number) => r1(20 + (v / to) * 300);
  const all = up(at);
  const [m, c] = [mean(at), middle(at)];
  return (
    <>
      <path d={`M${x(m)} ${top + 6}V${y}`} stroke={C.red} stroke-width="2" />
      <Tx x={x(m) + 6} y={top + 14} s={`平均値 ${num(m)}`} at="start" size={12.5} c="red" bold halo />
      {mid && <><path d={`M${x(c)} ${top + 6}V${y}`} stroke={C.green} stroke-width="2" stroke-dasharray="5 4" /><Tx x={x(c) - 6} y={top + 14} s={`中央値 ${num(c)}`} at="end" size={12.5} c="green" bold halo /></>}
      <path d={`M10 ${y}H332`} stroke={C.ink} stroke-width="1.5" />
      {range(0, to).map((v) => <path key={v} d={`M${x(v)} ${y}v${v % by ? 4 : 7}`} stroke={C.ink} />)}
      {range(0, to, by).map((v) => <Tx key={v} x={x(v)} y={y + 21} s={num(v)} size={12.5} />)}
      {all.map((v, i) => <circle key={i} cx={x(v)} cy={r1(y - 8.5 - (i - all.indexOf(v)) * 13.5)} r="6.2" fill={C.blue} stroke={C.face} stroke-width="1" />)}
    </>
  );
};

/** 平均からのずれ。足すと 0 になる */
const OFF = [[-2, -1, -1, 0, 0, 0, 1, 1, 2], [-1, -1, -1, -1, -1, 0, 0, 0, 5]];
const points = (d: number, way: number) => OFF[way].map((v) => 7 + v * d);

export default play({
  sliders: [{ key: 'd', name: '広げる', min: 0, max: 3, start: 1 }],
  switches: [{ key: 'way', name: '広げ方', opts: ['両側に広げる', '1 人だけ高く'] }],
  draw: ({ d, way }) => {
    const at = points(d, way);
    return (
      <Svg h={182} label={`9 人の点。${up(at).join('、')} 点。平均値は 7 点、中央値は ${middle(at)} 点`}>
        <Dots at={at} to={22} y={154} top={4} mid />
      </Svg>
    );
  },
  say: ({ d, way }) => {
    const at = up(points(d, way));
    if (d === 0) return '9 人とも 7 点です。平均値も中央値も 7 点です。';
    return `点は ${at[0]} 点から ${at[8]} 点まで広がりました。合計は 63 点のままなので、平均値は 7 点のままです。中央値は ${middle(at)} 点${way ? 'に下がりました' : 'です'}。`;
  },
});
