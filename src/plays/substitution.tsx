import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const D = 0.1; // 左の帯の幅
const [SIZE, TALL, BASE] = [130, 165, 204];
const Y = (v: number) => r1(BASE - (v / 16) * TALL);

/** 幅 1 の範囲のグラフ。左右で同じ縮尺にして、面積を見くらべる */
const Side = ({ left, name, letter, from, f, strip: [a, b] }: { left: number; name: string; letter: string; from: number; f: (v: number) => number; strip: [number, number] }) => {
  const X = (v: number) => r1(left + (v - from) * SIZE);
  const under = (p: number, q: number) => `M${X(p)} ${BASE}L${range(0, 40).map((k) => p + ((q - p) * k) / 40).map((v) => `${X(v)} ${Y(f(v))}`).join('L')}L${X(q)} ${BASE}z`;
  return (
    <>
      {[4, 8, 12, 16].map((v) => <path key={v} d={`M${left} ${Y(v)}h${SIZE}`} stroke={C.line} />)}
      <path d={under(from, from + 1)} fill={C.blue} opacity="0.2" />
      <path d={under(a, b)} fill={C.red} opacity="0.7" />
      <path d={`M${range(0, 60).map((k) => from + k / 60).map((v) => `${X(v)} ${Y(f(v))}`).join('L')}`} fill="none" stroke={C.blue} stroke-width="2.500" />
      <path d={`M${left} ${BASE + 3}V${Y(16) - 10}M${left - 3} ${BASE}h${SIZE + 14}M${left + SIZE} ${BASE - 3}v6`} stroke={C.ink} stroke-width="1.300" />
      <Tx x={left + SIZE / 2} y={16} s={name} size={14} />
      <Tx x={left} y={BASE + 17} s={n(from)} size={13} /><Tx x={left + SIZE} y={BASE + 17} s={n(from + 1)} size={13} /><Tx x={left + SIZE + 12} y={BASE - 7} s={letter} size={14} halo />
      <Tx x={X((a + b) / 2)} y={BASE + 33} s={`幅 ${n(b - a)}`} size={13} c="red" bold />
    </>
  );
};

export default play({
  sliders: [{ key: 'x', name: '細い帯の、左の端 $x$', min: 0, max: 0.9, step: 0.1, start: 0.7 }],
  draw: ({ x }) => {
    const [a, b] = [x * x + 1, (x + D) ** 2 + 1];
    return (
      <Svg h={242} label={`左は $y = 2x(x^2 + 1)^3$ のグラフで、$x$ が ${n(x)} から ${n(x + D)} の帯が赤い。右は $y = t^3$ のグラフで、$t$ が ${n(a)} から ${n(b)} の帯が赤い`}>
        <Side left={26} name="$y = 2x(x^2 + 1)^3$" letter="$x$" from={0} f={(v) => 2 * v * (v * v + 1) ** 3} strip={[x, x + D]} />
        <Side left={194} name="$y = t^3$" letter="$t$" from={1} f={(v) => v ** 3} strip={[a, b]} />
      </Svg>
    );
  },
  say: ({ x }) => `$x$ が ${n(x)} から ${n(x + D)} へ動くと、$t = x^2 + 1$ は ${n(x * x + 1)} から ${n((x + D) ** 2 + 1)} へ動きます。幅は **${n(2 * x + D)} 倍** で、高さは逆に変わるので、赤い面積は左右で同じです。`,
});
