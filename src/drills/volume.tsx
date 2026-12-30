import type { P2 } from '../lib/charts';
import { n, num, type Drill } from '../lib/drill';
import { Geo, poly, seg, Solid } from '../lib/shapes';

/** 前から見ると L 字の立体。wide と high は全体、left と low は左の柱のはばと、右の低い所の高さ */
const stairs = ([wide, high, left, low, deep]: number[]) => {
  const back = ([x, y]: P2): P2 => [x + deep * 0.5, y + deep * 0.36];
  const far = (p: P2, q: P2) => poly([p, q, back(q), back(p)], { c: 'blue', fill: 'blue' });
  return (
    <Geo box={[-1.5, 0, wide + deep * 0.5, high + deep * 0.36]} max={240} label={`前から見ると L 字の形で、奥行きが ${deep} cm の立体。L 字の形は、下の横が ${wide} cm、左の高さが ${high} cm、上の横が ${left} cm、右の高さが ${low} cm`} items={[
      far([0, high], [left, high]), far([left, high], [left, low]), far([left, low], [wide, low]), far([wide, low], [wide, 0]),
      poly([[0, 0], [wide, 0], [wide, low], [left, low], [left, high], [0, high]], { c: 'blue', fill: 'blue' }),
      seg([0, 0], [wide, 0], { c: 'blue', name: `${wide} cm` }), seg([0, high], [0, 0], { c: 'blue', name: `${high} cm` }),
      seg([0, high], [left, high], { c: 'blue', name: `${left} cm` }), seg([wide, low], [wide, 0], { c: 'blue', name: `${low} cm` }),
      seg([wide, 0], back([wide, 0]), { c: 'blue', name: `${deep} cm` }),
    ]} />
  );
};
/** 単位を変える。[問い, 答え, わけ, 答えの単位] */
const UNITS: ((k: number) => [string, number, string, string])[] = [
  (k) => [`${n(k / 10)} m³ は何 L？`, k * 100, `1 m³ は 1000 L です。$1000 × ${n(k / 10)} = ${k * 100}$`, 'L'],
  (k) => [`${n(k / 10)} L は何 cm³？`, k * 100, `1 L は、1 辺が 10 cm の立方体の体積で、1000 cm³ です。$1000 × ${n(k / 10)} = ${k * 100}$`, 'cm³'],
  (k) => [`${k * 100} cm³ は何 L？`, k / 10, `1000 cm³ が 1 L です。$${k * 100} ÷ 1000 = ${n(k / 10)}$`, 'L'],
  (k) => [`${k * 100} L は何 m³？`, k / 10, `1 m³ は 1000 L です。$${k * 100} ÷ 1000 = ${n(k / 10)}$`, 'm³'],
  (k) => [`${k} m³ は何 cm³？`, k * 1000000, `1 m は 100 cm です。1 m³ は、$100 × 100 × 100 = 1000000$ cm³ です。$1000000 × ${k} = ${k * 1000000}$`, 'cm³'],
];

export default [
  // 1 cm³ の立方体が何個分か
  (r) => {
    const [a, b, c] = [r.int(3, 6), r.int(2, 4), r.int(2, 5)];
    return num('1 辺が 1 cm の立方体を、すき間なく積みました。体積は何 cm³？', a * b * c, `1 段に $${b} × ${a} = ${a * b}$ 個並び、それが ${c} 段です。$${a * b} × ${c} = ${a * b * c}$ 個なので、体積は ${a * b * c} cm³ です。`, {
      unit: 'cm³',
      fig: <Solid kind="box" cubes size={[a, b, c]} label={`1 辺 1 cm の立方体が、横に ${a} 個、奥へ ${b} 個、上に ${c} 段並んだ直方体`} />,
    });
  },
  // 公式。単位は cm か m
  (r) => {
    const unit = r.pick(['cm', 'm']);
    if (r.int(0, 3) === 0) {
      const v = r.int(3, 10);
      return num(`1 辺が ${v} ${unit} の立方体の体積は何 ${unit}³？`, v ** 3, `立方体の体積は、1 辺 × 1 辺 × 1 辺 です。$${v} × ${v} × ${v} = ${v ** 3}$`, { unit: `${unit}³`, fig: <Solid kind="box" size={[v, v, v]} names={[`${v} ${unit}`, `${v} ${unit}`, `${v} ${unit}`]} label={`1 辺が ${v} ${unit} の立方体`} /> });
    }
    const [a, b, c] = [r.int(4, 10), r.int(3, 8), r.int(2, 6)];
    return num(`この直方体の体積は何 ${unit}³？`, a * b * c, `直方体の体積は、たて × 横 × 高さ です。$${b} × ${a} × ${c} = ${a * b * c}$`, { unit: `${unit}³`, fig: <Solid kind="box" size={[a, b, c]} names={[`${a} ${unit}`, `${b} ${unit}`, `${c} ${unit}`]} label={`たて ${b} ${unit}、横 ${a} ${unit}、高さ ${c} ${unit} の直方体`} /> });
  },
  // 体積とかさの単位
  (r) => {
    const i = r.int(0, UNITS.length - 1);
    const [ask, ans, why, unit] = UNITS[i](i === 4 ? r.int(2, 9) : r.int(2, 60, [10, 20, 30, 40, 50, 60]));
    return num(ask, ans, why, { unit });
  },
  // 2 つの直方体に分ける
  (r) => {
    const [wide, high, deep] = [r.int(6, 10), r.int(5, 8), r.int(2, 5)];
    const [left, low] = [r.int(2, wide - 3), r.int(2, high - 2)];
    const [p, q] = [deep * left * high, deep * (wide - left) * low];
    return num('直方体を組み合わせた形です。体積は何 cm³？', p + q, `たてに切って、2 つの直方体に分けます。左は $${deep} × ${left} × ${high} = ${p}$、右は $${deep} × ${wide - left} × ${low} = ${q}$ です。$${p} + ${q} = ${p + q}$`, { unit: 'cm³', fig: stairs([wide, high, left, low, deep]) });
  },
  // 体積から、高さへ戻る。L を cm³ に直す
  (r) => {
    const [a, b] = [r.pick([10, 20, 30, 40]), r.pick([20, 25, 30, 50])];
    const h = r.pick([5, 8, 10, 12, 15, 20, 24, 30].filter((v) => (a * b * v) % 500 === 0));
    const litres = n((a * b * h) / 1000);
    return num(`内側をはかると、たて ${a} cm、横 ${b} cm の水そうがあります。水を ${litres} L 入れると、深さは何 cm になる？`, h, `${litres} L は ${a * b * h} cm³ です。底面積は $${a} × ${b} = ${a * b}$ cm² です。深さは $${a * b * h} ÷ ${a * b} = ${h}$ cm です。`, { unit: 'cm' });
  },
] satisfies Drill;
