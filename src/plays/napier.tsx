import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [LEFT, WIDE] = [16, 308];
/** 1 から 100 までの、対数の目もり。10 倍ごとに、同じ長さだけ進む */
const x = (v: number) => r1(LEFT + (WIDE * Math.log10(v)) / 2);
const MARKS = [1, 2, 3, 4, 5, 6, 8, 10];
/** ものさしの目もり。from は、1 の目もりを置く所 */
const Rule = ({ from, y, max, down }: { from: number; y: number; max: number; down?: boolean }) => {
  const at = (v: number) => r1(x(from) + x(v) - LEFT);
  const ticks = [...range(1, 10), ...(max > 10 ? range(20, max, 10) : [])];
  const names = [...MARKS, ...(max > 10 ? [20, 30, 50, 100] : [])];
  const edge = down ? y : y + 34;
  return (
    <>
      <rect x={at(1) - 10} y={y} width={r1(at(max) - at(1) + 20)} height="34" fill={down ? C.blue : C.gold} fill-opacity="0.16" stroke={C.ink} stroke-width="1.300" />
      {ticks.map((v) => <path key={v} d={`M${at(v)} ${edge}v${down ? 9 : -9}`} stroke={C.ink} stroke-width="1.300" />)}
      {names.map((v) => <Tx key={v} x={at(v)} y={down ? y + 24 : y + 20} s={v} size={v === 100 ? 11 : 12.500} />)}
    </>
  );
};

export default play({
  sliders: [
    { key: 'a', name: '掛けられる数', min: 2, max: 9, start: 2 },
    { key: 'b', name: '掛ける数', min: 2, max: 9, start: 3 },
  ],
  draw: ({ a, b }) => (
    <Svg h={176} label={`長さが対数になっている目もりを、2 本ならべた図。下の ${a} に、上の 1 を合わせてある。上の ${b} の真下は、下の ${a * b}`}>
      {([[1, a, 'blue', `$log_{10} ${a}$`], [a, a * b, 'red', `$log_{10} ${b}$`]] as const).map(([p, q, c, name]) => (
        <g key={c}>
          <path d={`M${x(p) + 1} 32H${r1(x(q) - 1)}`} stroke={C[c]} stroke-width="7" />
          <Tx x={r1((x(p) + x(q)) / 2)} y={22} s={name} c={c} />
        </g>
      ))}
      <Rule from={a} y={50} max={10} />
      <Rule from={1} y={90} max={100} down />
      {/* 目もりの数字に重ならないよう、数字の所は線を切る */}
      <path d={`M${x(a)} 38V56M${x(a)} 74V101M${x(a * b)} 38V56M${x(a * b)} 74V101M${x(a * b)} 120V146`} stroke={C.red} stroke-width="2" />
      <Tx x={x(a * b)} y={163} s={a * b} c="red" size={18} bold />
    </Svg>
  ),
  say: ({ a, b }) => `上の 1 を、下の ${a} に合わせます。上の ${b} の真下は **${a * b}** です。長さ $log_{10} ${a}$ に $log_{10} ${b}$ を足すだけで、$${a} × ${b}$ の答えが読めます。`,
});
