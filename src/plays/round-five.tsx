import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const X = (v: number) => 20 + (v - 300) * 3;
const Y = 92;

/** 300 から 400 までの数直線。どちらの端に近いかを、2 本の線の長さで見せる */
function Near({ v }: { v: number }) {
  const [left, right] = [v - 300, 400 - v];
  const to = left < right ? 300 : 400;
  return (
    <Svg h={128} label={`300 から 400 までの数直線。${v} は、300 まで ${left}、400 まで ${right}`}>
      <path d={`M10 ${Y}H330`} stroke={C.ink} stroke-width="1.500" />
      {range(300, 400, 10).map((t) => <path key={t} d={`M${X(t)} ${Y - (t % 50 ? 4 : 7)}v${t % 50 ? 8 : 14}`} stroke={C.ink} stroke-width={t % 50 ? 0.900 : 1.500} />)}
      {[300, 350, 400].map((t) => <Tx key={t} x={X(t)} y={Y + 26} s={t} size={t === to ? 19 : 14} bold={t === to} c={t === to ? 'red' : 'ink'} />)}
      {left > 0 && <path d={`M${X(300)} ${Y - 16}H${X(v)}`} stroke={C.blue} stroke-width="7" />}
      {right > 0 && <path d={`M${X(v)} ${Y - 16}H${X(400)}`} stroke={C.gold} stroke-width="7" />}
      {left >= 10 && <Tx x={(X(300) + X(v)) / 2} y={Y - 27} s={left} c="blue" bold />}
      {right >= 10 && <Tx x={(X(v) + X(400)) / 2} y={Y - 27} s={right} c="gold" bold />}
      <path d={`M${X(v)} 34V${Y}`} stroke={C.ink} stroke-width="1.500" />
      <circle cx={X(v)} cy={Y} r="5" fill={C.ink} />
      <Tx x={X(v)} y={27} s={v} size={19} bold />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'v', name: 'もとの数', min: 300, max: 400, start: 372 }],
  draw: ({ v }) => <Near v={v} />,
  say: ({ v }) => {
    const [left, right] = [v - 300, 400 - v];
    if (!left || !right) return `${v} は、もともと百の位までのきりのよい数です。`;
    return left === right ? `350 は、300 までも 400 までも **50** です。近さでは決まらないので、400 にすると約束しています。` : `${v} は、300 まで ${left}、400 まで ${right} です。${left < right ? 300 : 400} のほうが近いので、約 ${left < right ? 300 : 400} です。`;
  },
});
