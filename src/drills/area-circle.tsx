import { n, num, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { arc, circ, Geo, poly, polar, pt, seg, type Item } from '../lib/shapes';
import { Svg, tidy, Tx } from '../lib/svg';
import { Laid } from '../plays/circle-slices';

const PI = '円周率は 3.14 とします。';
/** 1 辺 2 の正方形から、丸い所をのぞいた部分を塗る */
const hole = (d: (X: (v: number) => number, Y: (v: number) => number, k: number) => string): Item => ({ X, Y, k }) => <path d={d(X, Y, k)} fill="var(--c2)" fill-opacity=".35" fill-rule="evenodd" stroke="var(--c1)" stroke-width="2" />;
const ring = (X: (v: number) => number, Y: (v: number) => number, r: number, k: number) => `M${X(-r)} ${Y(0)}a${r * k} ${r * k} 0 1 1 ${2 * r * k} 0a${r * k} ${r * k} 0 1 1 ${-2 * r * k} 0z`;

/** 円を 24 等分して並べかえた形。name は半径 */
const Row = ({ name }: { name: string }) => (
  <Svg h={126} label={`円を 24 等分して、上向きと下向きを交互に並べた形。点線の長方形は、たて ${name}、横は分からない`}>
    <Laid n={24} x={178} y={52} r={84} /><Tx x={40} y={57} s={name} at="end" c="blue" /><Tx x={178} y={118} s="？ cm" c="red" />
  </Svg>
);

export default [
  // 半径 × 半径 × 円周率
  (r) => {
    const a = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 20]);
    const half = r.pick([true, false]);
    return num(`${PI}この円の面積は何 cm²？`, tidy(a * a * 3.14), `${half ? '' : `半径は、直径 ${a * 2} cm の半分の ${a} cm です。`}円の面積は、半径 × 半径 × 円周率です。$${a} × ${a} × 3.14 = ${n(a * a * 3.14)}$`, {
      unit: 'cm²',
      fig: <Geo box={[-1, -1, 1, 1]} max={190} label={`${half ? `半径 ${a}` : `直径 ${a * 2}`} cm の円`} items={[circ([0, 0], 1, { c: 'blue', fill: 'blue' }), seg([half ? 0 : -1, 0], [1, 0], { c: 'red', w: 2.5, name: `${half ? a : a * 2} cm` }), pt([0, 0], undefined, { c: 'red' })]} />,
    });
  },
  // 並べかえた長方形の横は、円周の半分
  (r) => {
    const a = r.int(2, 20);
    return num(`半径 ${a} cm の円を細かく等分して、並べかえました。切る数を増やすほど、点線の長方形に近づきます。${PI}長方形の横の長さは何 cm？`, tidy(a * 3.14), `長方形の横の長さは、円周の半分です。円周は、直径 × 円周率なので、$${a} × 2 × 3.14 ÷ 2 = ${n(a * 3.14)}$`, {
      unit: 'cm',
      fig: <Row name={`${a} cm`} />,
    });
  },
  // 円の一部の面積
  (r) => {
    const a = r.pick([2, 4, 6, 8, 10, 12, 20]);
    const [p, q] = r.pick([[1, 2], [1, 4], [3, 4]]);
    const ans = tidy((a * a * 3.14 * p) / q);
    return num(`${PI}半径 ${a} cm の円の ${`$${fr(p, q)}$`} の形です。面積は何 cm²？`, ans, `円の面積を求めて、${q} で割${p > 1 ? `り、${p} を掛けます` : 'ります'}。$${a} × ${a} × 3.14 ÷ ${q}${p > 1 ? ` × ${p}` : ''} = ${n(ans)}$`, {
      unit: 'cm²',
      fig: <Geo box={q === 2 ? [-1, 0, 1, 1] : p === 1 ? [-0.5, 0, 1.5, 1] : [-1, -1, 1, 1]} max={q === 2 ? 150 : 190} label={`半径 ${a} cm の円を ${q} 等分した ${p} つ分`} items={[arc([0, 0], 1, 0, (360 * p) / q, { pie: true, c: 'blue', fill: 'blue' }), seg([0, 0], [1, 0], { c: 'red', w: 2.5, name: `${a} cm` }), pt([0, 0], undefined, { c: 'red' })]} />,
    });
  },
  // 色の部分の面積。全体から、いらない部分を引く
  (r) => {
    const kind = r.pick(['正方形と円', '正方形と四分円', '2 つの円']);
    if (kind === '2 つの円') {
      let [b, a] = [8, 4];
      do [b, a] = r.some(2, 2, 10).sort((x, y) => y - x); while (a < b * 0.4); // 小さすぎると、半径の字が円からはみ出す
      const ans = tidy((b * b - a * a) * 3.14);
      return num(`${PI}色のついた部分の面積は何 cm²？`, ans, `大きい円の面積から、小さい円の面積を引きます。$${b} × ${b} × 3.14 − ${a} × ${a} × 3.14 = ${n(ans)}$`, {
        unit: 'cm²',
        fig: <Geo box={[-1.1, -1, 1.1, 1]} max={210} label={`半径 ${b} cm の円から、同じ中心の、半径 ${a} cm の円を切り取った残りに色がついている`} items={[hole((X, Y, k) => ring(X, Y, 1, k) + ring(X, Y, a / b, k)), seg([0, 0], polar([0, 0], a / b, 180), { name: `${a} cm` }), seg([0, 0], polar([0, 0], 1, 40), { name: `${b} cm` }), pt([0, 0])]} />,
      });
    }
    const whole = kind === '正方形と円';
    const a = whole ? r.int(2, 10) : r.pick([2, 4, 6, 8, 10, 20]);
    const side = whole ? a * 2 : a;
    const ans = tidy(side * side - (a * a * 3.14) / (whole ? 1 : 4));
    return num(`${PI}色のついた部分の面積は何 cm²？`, ans, `正方形の面積から、半径 ${a} cm の円${whole ? '' : `の $${fr(1, 4)}$ `}の面積を引きます。$${side} × ${side} − ${a} × ${a} × 3.14${whole ? '' : ' ÷ 4'} = ${n(ans)}$`, {
      unit: 'cm²',
      fig: <Geo box={[-1, -1, 1, 1]} max={210} label={`1 辺 ${side} cm の正方形から、${whole ? `ぴったり入る半径 ${a} cm の円` : `左下の角を中心とする、半径 ${a} cm の円の 4 分の 1 `}を切り取った残りに色がついている`} items={[
        whole ? hole((X, Y, k) => `M${X(-1)} ${Y(-1)}H${X(1)}V${Y(1)}H${X(-1)}z${ring(X, Y, 1, k)}`) : hole((X, Y, k) => `M${X(-1)} ${Y(-1)}H${X(1)}V${Y(1)}H${X(-1)}zM${X(1)} ${Y(-1)}A${2 * k} ${2 * k} 0 0 0 ${X(-1)} ${Y(1)}V${Y(-1)}z`),
        seg([-1, -1], [1, -1], { c: 'blue', name: `${side} cm` }), poly([[-1, -1], [1, -1], [1, 1], [-1, 1]], { c: 'blue' }),
      ]} />,
    });
  },
  // 円周から面積へ、逆にたどる
  (r) => {
    const a = r.int(2, 10);
    const [what, u] = r.pick([['円周が', 'cm'], ['まわりの長さが', 'm']]);
    const round = tidy(a * 6.28);
    return num(`${PI}${what} ${n(round)} ${u} の${u === 'cm' ? '円' : '円い池'}があります。面積は何 ${u}²？`, tidy(a * a * 3.14), `直径は $${n(round)} ÷ 3.14 = ${a * 2}$ ${u} なので、半径は ${a} ${u} です。$${a} × ${a} × 3.14 = ${n(a * a * 3.14)}$`, { unit: `${u}²` });
  },
] satisfies Drill;
