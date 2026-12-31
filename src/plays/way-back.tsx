import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [FLOOR, TALL] = [182, 148];
const Y = (v: number) => r1(FLOOR - (v / 100) * TALL);
/** d% 減ったあと、元に戻るのに要る率 (%)。割り切れないときは、四捨五入して「約」を付ける */
const back = (d: number) => { const v = (100 * d) / (100 - d); return { ans: Math.round(v), about: Number.isInteger(v) ? '' : '約 ' }; };

/** もとにする額 (base) を 100% とした物差し。1 目もりは 10%。base までを塗り、その上へも同じ間で目もりを続ける */
const Rule = ({ x, base, side }: { x: number; base: number; side: 1 | -1 }) => {
  const top = Math.round((100 / base) * 100);
  return (
    <>
      <rect x={side > 0 ? x : x - 12} y={Y(base)} width="12" height={r1(FLOOR - Y(base))} fill={C.gold} fill-opacity="0.3" />
      <path d={`M${x} ${FLOOR}V${Y(100)}${range(0, Math.floor(1000 / base)).map((k) => `M${x} ${Y((k * base) / 10)}h${side * (k % 5 ? 6 : 12)}`).join('')}`} fill="none" stroke={C.ink} stroke-width="1.1" />
      {[[0, 0], [100, base], ...(top > 100 ? [[top, 100]] : [])].map(([p, v]) => <Tx key={p} x={x + side * 17} y={Y(v) + (p > 100 ? 1 : 4.5)} s={`${p}%`} at={side > 0 ? 'start' : 'end'} size={13} bold={p > 100} />)}
    </>
  );
};

export default play({
  sliders: [{ key: 'd', name: '減る率', min: 10, max: 80, step: 5, start: 30, unit: '%' }],
  draw: ({ d }) => {
    const [low, { ans, about }] = [100 - d, back(d)];
    return (
      <Svg h={226} label={`左の棒は、100 が ${low} に減る図。100 をもとにした物差しで、減った分は ${d}%。右の棒は、${low} が 100 に戻る図。${low} をもとにした短い物差しで、同じ ${d} が${about}${ans}%`}>
        <path d={`M98 ${Y(100)}H242M98 ${Y(low)}H242`} stroke={C.soft} stroke-dasharray="4 4" />
        {([[60, 'red'], [242, 'green']] as const).map(([x, c]) => (
          <g key={x}>
            <rect x={x} y={Y(low)} width="38" height={r1(FLOOR - Y(low))} fill={C.blue} />
            <rect x={x + 0.8} y={Y(100)} width="36.4" height={r1(Y(low) - Y(100))} fill={C[c]} fill-opacity="0.22" stroke={C[c]} stroke-width="1.6" stroke-dasharray="4 3" />
          </g>
        ))}
        <Rule x={54} base={100} side={-1} />
        <Rule x={286} base={low} side={1} />
        <path d={`M108 ${Y(100) + 2}V${Y(low) - 2}m-4 -6l4 6l4 -6`} fill="none" stroke={C.red} stroke-width="2" />
        <path d={`M232 ${Y(low) - 2}V${Y(100) + 2}m-4 6l4 -6l4 6`} fill="none" stroke={C.green} stroke-width="2" />
        <Tx x={116} y={r1((Y(100) + Y(low)) / 2 + 5)} s={`−${d}%`} at="start" size={14} c="red" bold halo />
        <Tx x={224} y={r1((Y(100) + Y(low)) / 2 + 5)} s={`+${ans}%`} at="end" size={14} c="green" bold halo />
        <path d={`M42 ${FLOOR}H298`} stroke={C.ink} stroke-width="1.5" />
        <Tx x={79} y={FLOOR + 18} s="減るとき" size={13} bold /><Tx x={79} y={FLOOR + 35} s="もとは 100" size={13} />
        <Tx x={261} y={FLOOR + 18} s="戻るとき" size={13} bold /><Tx x={261} y={FLOOR + 35} s={`もとは ${low}`} size={13} />
      </Svg>
    );
  },
  say: ({ d }) => {
    const { ans, about } = back(d);
    return `${d}% 減ると、100 が ${100 - d} になります。戻すのに要るのも、同じ ${d} です。それを、小さくなった ${100 - d} をもとに測ると、**${about}${ans}%** です。`;
  },
});
