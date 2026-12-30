import type { P2 } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { Geo, poly, seg, txt } from '../lib/shapes';

const box = (w: number, h: number): P2[] => [[0, 0], [w, 0], [w, h], [0, h]];
/** 辺の長さの字が入る余白。図の幅に合わせる */
const EDGE = 0.13;

export default [
  // 1 cm² の正方形が何個分か
  (r) => {
    const [unit, side] = r.pick([['cm²', 'cm'], ['m²', 'm']]);
    const b = r.int(5, 12);
    const a = r.int(1, 4) === 1 ? b : r.int(3, 9);
    const name = a === b ? '正方形' : '長方形';
    return num(`この${name}の面積は？`, a * b, `1 ${unit} の正方形が、たてに ${a} 個、横に ${b} 個並びます。$${a} × ${b} = ${a * b}$`, { unit, fig: <Geo box={[-b * EDGE, 0, b, a]} max={200} label={a === b ? `1 辺が ${a} ${side} の正方形` : `たて ${a} ${side}、横 ${b} ${side} の長方形`} items={[poly(box(b, a), { c: 'blue', fill: 'blue' }), seg([0, a], [0, 0], { c: 'blue', name: `${a} ${side}` }), seg([0, 0], [b, 0], { c: 'blue', name: `${b} ${side}` })]} /> });
  },
  // 面積から、辺の長さへ戻る
  (r) => {
    const b = r.int(5, 12);
    const a = r.int(3, 11, [b]);
    const up = r.pick([true, false]);
    return num(`長方形の面積は ${a * b} cm² です。□ に入る数は？`, up ? a : b, `たて × 横 = 面積 なので、分かっている辺の長さで割ります。$${a * b} ÷ ${up ? b : a} = ${up ? a : b}$`, { fig: <Geo box={[-b * EDGE, 0, b, a]} max={200} label={`面積が ${a * b} cm² の長方形。${up ? `横は ${b} cm、たては □ cm` : `たては ${a} cm、横は □ cm`}`} items={[poly(box(b, a), { c: 'blue', fill: 'blue' }), txt([b / 2, a / 2], `${a * b} cm²`, { bold: true }), seg([0, a], [0, 0], { c: 'blue', name: `${up ? '□' : a} cm` }), seg([0, 0], [b, 0], { c: 'blue', name: `${up ? b : '□'} cm` })]} /> });
  },
  // でこぼこの形は、分けるか引く
  (r) => {
    const [W, H] = [r.int(8, 12), r.int(6, 9)];
    const [w, h] = [r.int(3, W - 4), r.int(2, H - 3)];
    const flip = r.pick([true, false]);
    const X = (x: number) => (flip ? W - x : x);
    const at = ([[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]] as P2[]).map(([x, y]): P2 => [X(x), y]);
    const s = flip ? -1 : 1;
    return num('角はどこも直角です。この形の面積は？', W * H - w * h, `大きい長方形から、欠けた所を引きます。欠けた所は、たて $${H} − ${H - h} = ${h}$、横 $${W} − ${W - w} = ${w}$ です。$${H} × ${W} − ${h} × ${w} = ${W * H - w * h}$`, {
      unit: 'cm²',
      fig: <Geo box={[-W * EDGE, 0, W * (1 + EDGE), H + W * 0.04]} max={230} label={`長方形の${flip ? '左上' : '右上'}が欠けた形。下の辺 ${W} cm、${flip ? '右' : '左'}の辺 ${H} cm、上の辺 ${W - w} cm、${flip ? '左' : '右'}の辺 ${H - h} cm`} items={[
        poly(at, { c: 'blue', fill: 'blue' }),
        seg([0, 0], [W, 0], { c: 'blue', name: `${W} cm` }),
        seg([X(0), H], [X(0), 0], { c: 'blue', name: `${H} cm`, side: s as 1 | -1 }),
        seg([X(0), H], [X(W - w), H], { c: 'blue', name: `${W - w} cm`, side: -s as 1 | -1 }),
        seg([X(W), 0], [X(W), H - h], { c: 'blue', name: `${H - h} cm`, side: s as 1 | -1 }),
      ]} />,
    });
  },
  // 面積の単位の関係
  (r) => {
    const kind = r.int(1, 4);
    const k = r.int(2, 9);
    if (kind === 1) return num(`${k} m² は、何 cm²？`, k * 10000, `1 m² の正方形には、1 cm² の正方形が、たてに 100 個、横に 100 個並びます。$100 × 100 = 10000$ なので、$10000 × ${k} = ${k * 10000}$`, { unit: 'cm²' });
    const m = r.int(2, 9);
    if (kind === 2) return num(`たて ${k}0 m、横 ${m}0 m の畑の面積は、何 a (アール)？`, k * m, `1 a は、1 辺が 10 m の正方形の面積で、100 m² です。畑には、この正方形がたてに ${k} 個、横に ${m} 個並ぶので、$${k} × ${m} = ${k * m}$`, { unit: 'a' });
    if (kind === 3) return num(`たて ${k}00 m、横 ${m}00 m の牧場の面積は、何 ha (ヘクタール)？`, k * m, `1 ha は、1 辺が 100 m の正方形の面積で、10000 m² です。牧場には、この正方形がたてに ${k} 個、横に ${m} 個並ぶので、$${k} × ${m} = ${k * m}$`, { unit: 'ha' });
    return num(`たて ${k}000 m、横 ${m} km の森の面積は、何 km²？`, k * m, `長さの単位を km にそろえます。1000 m は 1 km なので、${k}000 m は ${k} km。$${k} × ${m} = ${k * m}$`, { unit: 'km²' });
  },
  // まわりの長さが同じでも、面積はちがう
  (r) => {
    const half = r.int(6, 9);
    const gaps = r.some(4, 0, 4).sort((p, q) => p - q);
    const sizes = gaps.map((d): P2 => [half - d, half + d]);
    return look(`まわりの長さは、どれも ${half * 4} cm です。面積がいちばん大きいのは？`, sizes.map(([a, b]) => <Geo key={a} w={190} box={[0, 0, 13, half]} label={`たて ${a} cm、横 ${b} cm の${a === b ? '正方形' : '長方形'}`} items={[poly(box(b, a), { c: 'blue', fill: 'blue' }), txt([b / 2, a / 2], `${a} × ${b}`, { size: 17 })]} />), `面積は、${sizes.map(([a, b]) => `$${a} × ${b} = ${a * b}$`).join('、')} (cm²) です。まわりが同じなら、たてと横の差が小さいほど、面積は大きくなっています。`);
  },
] satisfies Drill;
