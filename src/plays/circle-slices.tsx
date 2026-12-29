import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const paint = (i: number) => (i % 2 ? C.red : C.blue);
/** n 等分した円。中心 (x, y)、半径 r */
export const Cut = ({ n, x, y, r }: { n: number; x: number; y: number; r: number }) => {
  const at = (i: number) => { const t = ((i - 0.5) / n) * Math.PI * 2; return `${r1(x + r * Math.sin(t))} ${r1(y + r * Math.cos(t))}`; };
  return <>{range(0, n - 1).map((i) => <path key={i} d={`M${x} ${y}L${at(i)}A${r} ${r} 0 0 0 ${at(i + 1)}z`} fill={paint(i)} fill-opacity=".35" stroke={paint(i)} stroke-width={n > 40 ? 0.7 : 1.2} stroke-linejoin="round" />)}</>;
};
/** 切った n 個を、上向き (青) と下向き (赤) を交互に並べた形。真ん中が (x, y)。点線は、たてが半径、横が円周の半分の長方形 */
export const Laid = ({ n, x, y, r }: { n: number; x: number; y: number; r: number }) => {
  const t = Math.PI / n; // 1 切れの角の半分
  const [w, tall] = [r * Math.sin(t), r * Math.cos(t)];
  const [top, low] = [y - tall / 2, y + tall / 2].map((v) => +v.toFixed(2));
  const p = (i: number) => +(x + (i - (n - 1) / 2) * w).toFixed(2);
  return (
    <>
      {range(0, n - 1).map((i) => {
        const [tip, base, from, to] = i % 2 ? [low, top, p(i - 1), p(i + 1)] : [top, low, p(i + 1), p(i - 1)];
        return <path key={i} d={`M${p(i)} ${tip}L${from} ${base}A${r} ${r} 0 0 1 ${to} ${base}z`} fill={paint(i)} fill-opacity=".35" stroke={paint(i)} stroke-width={n > 40 ? 0.7 : 1.2} stroke-linejoin="round" />;
      })}
      <rect x={r1(x - (r * Math.PI) / 2)} y={r1(y - r / 2)} width={r1(r * Math.PI)} height={r} fill="none" stroke={C.ink} stroke-width="1.6" stroke-dasharray="5 4" />
    </>
  );
};
/** 半径 10 cm の円を n 等分したときの、波の深さ (cm)。切れはしの、曲がった辺のふくらみ */
const deep = (n: number) => 10 * (1 - Math.cos(Math.PI / n));

export default play({
  sliders: [{ key: 'n', name: '切る数', min: 4, max: 48, step: 4, start: 12, unit: '等分' }],
  draw: ({ n }) => (
    <Svg h={238} label={`半径 10 cm の円を ${n} 等分して、上向きと下向きを交互に並べた図。点線は、たて 10 cm、横が円周の半分の長方形`}>
      <Cut n={n} x={170} y={66} r={62} />
      <Laid n={n} x={170} y={176} r={62} />
      <Tx x={64} y={181} s="半径" at="end" size={13} /><Tx x={170} y={233} s="円周の半分" size={13} />
    </Svg>
  ),
  say: ({ n }) => `半径 10 cm の円を ${n} 等分して並べると、波の深さは約 ${num(+deep(n).toFixed(2))} cm です。切る数を増やすと、点線の長方形に近づきます。`,
});
