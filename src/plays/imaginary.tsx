import type { ComponentChildren } from 'preact';
import { surd } from '../lib/drill';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** x² − 2x + c = 0 の解を書く。1 ± √(1 − c) */
const root = (c: number) => {
  const d = 1 - c;
  if (d === 0) return '$1$';
  if (d > 0) return Number.isInteger(Math.sqrt(d)) ? `$${num(1 - Math.sqrt(d))}$ と $${num(1 + Math.sqrt(d))}$` : `$1 ± ${surd(d)}$`;
  return `$1 ± ${d === -1 ? '' : surd(-d)}i$`;
};
const [TOP, SIZE] = [40, 150];
const X = (v: number) => r1((v + 2) * 25);
const scale = (low: number, high: number) => (v: number) => r1(TOP + ((high - v) / (high - low)) * SIZE);
const [HIGH, IMAG] = [scale(-5, 9), scale(-3, 3)];
/** ますと軸。横は −2 から 4 まで */
const Field = ({ at, y, step, title, children }: { at: number; y: (v: number) => number; step: number[]; title: string; children: ComponentChildren }) => (
  <g transform={`translate(${at} 0)`}>
    <Tx x={SIZE / 2} y={15} s={title} size={15} />
    {range(-2, 4).map((v) => <path key={v} d={`M${X(v)} ${TOP}v${SIZE}`} stroke={C.line} />)}
    {step.map((v) => <path key={v} d={`M0 ${y(v)}h${SIZE}`} stroke={C.line} />)}
    <path d={`M-4 ${y(0)}H${SIZE + 6}l-6-3.500m6 3.500l-6 3.500M${X(0)} ${TOP + SIZE + 4}V${TOP - 8}l-3.500 6m3.500-6l3.500 6M${X(1)} ${y(0) - 3}v6`} fill="none" stroke={C.ink} stroke-width="1.300" />
    {children}
    <Tx x={X(1)} y={y(0) + 18} s="1" halo />
  </g>
);
const Dot = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="5" fill={C.red} />;

export default play({
  sliders: [{ key: 'c', name: '定数の項 $c$', min: -3, max: 5, start: 5 }],
  draw: ({ c }) => {
    const [d, s] = [1 - c, Math.sqrt(Math.abs(1 - c))];
    const real = d > 0 ? [1 - s, 1 + s] : d ? [] : [1];
    const curve = range(-2, 4, 0.050).filter((v) => v * v - 2 * v + c <= 9);
    return (
      <Svg h={200} label={`左は、$y = x^2 − 2x ${c < 0 ? '−' : '+'} ${Math.abs(c)}$ のグラフ。$x$ 軸との共有点は ${real.length} 個。右は、横を実部、たてを虚部にした平面で、解 ${root(c)} の場所`}>
        <Field at={8} y={HIGH} step={range(-5, 9, 2)} title="$y = x^2 − 2x + c$">
          <path d={`M${curve.map((v) => `${X(v)} ${HIGH(v * v - 2 * v + c)}`).join('L')}`} fill="none" stroke={C.blue} stroke-width="2.500" />
          {real.map((v) => <Dot key={v} x={X(v)} y={HIGH(0)} />)}
        </Field>
        <Field at={182} y={IMAG} step={range(-3, 3)} title="解の場所">
          <Tx x={X(0) + 8} y={TOP + 4} s="虚部" at="start" size={13} halo /><Tx x={SIZE + 6} y={IMAG(0) - 8} s="実部" at="end" size={13} halo />
          {[2, -2].map((v) => <Tx key={v} x={X(0) - 6} y={IMAG(v) + 5} s={`$${num(v)}i$`} at="end" halo />)}
          {(d < 0 ? [s, -s] : [0]).flatMap((v) => (d < 0 ? [1] : real).map((u) => <Dot key={`${u}-${v}`} x={X(u)} y={IMAG(v)} />))}
        </Field>
      </Svg>
    );
  },
  say: ({ c }) => `$x^2 − 2x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = 0$ の解は ${root(c)} です。${c < 1 ? 'グラフが $x$ 軸と交わる 2 点と、同じ場所です。' : c > 1 ? 'グラフは $x$ 軸と交わらず、解は、実数の線から上下に離れます。' : 'グラフは $x$ 軸に 1 点で接し、2 つの解が重なります。'}`,
});
