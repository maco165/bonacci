import type { P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Cells, Dots } from '../lib/shapes';

/** 上の up 段は narrow 個、下の down 段は wide 個の、かぎの形 */
const hook = (up: number, narrow: number, down: number, wide: number) => [
  ...Array.from({ length: up * narrow }, (_, i): P2 => [i % narrow, Math.floor(i / narrow)]),
  ...Array.from({ length: down * wide }, (_, i): P2 => [i % wide, up + Math.floor(i / wide)]),
];
/** 同じ数になる、2 組のかけ算 */
const TWINS = [[2, 6, 3, 4], [2, 8, 4, 4], [2, 9, 3, 6], [3, 8, 4, 6], [4, 9, 6, 6], [3, 4, 2, 6], [3, 6, 2, 9], [4, 6, 3, 8]] as const;
/** v を count 回足す式 */
const sum = (v: number, count: number) => `$${Array.from({ length: count }, () => v).join(' + ')}$`;

export default [
  (r) => {
    const [a, b] = [r.int(2, 9), r.int(2, 8)];
    return num(`横に ${a} 個ずつ、${b} 段に並んでいます。点は全部で何個？`, a * b, `${a} 個の ${b} つ分なので、かけ算です。$${a} × ${b} = ${a * b}$`, { unit: '個', fig: <Dots rows={b} cols={a} by="row" /> });
  },
  // かけ算の意味。a が b つ分
  (r) => {
    const a = r.int(2, 9);
    const b = r.int(3, 5, [a]);
    return pick(`1 皿に ${a} 個ずつ、${b} 皿分の数は $${a} × ${b}$ です。同じ意味のたし算は？`, [sum(a, b), `$${a} + ${b}$`, sum(b, b)], `$${a} × ${b}$ は、${a} の ${b} つ分です。${a} を ${b} つ足すのと、同じ数になります。`);
  },
  // 九九のきまり。同じ数になる組をさがす、順番を入れかえる、1 つ増やす
  (r) => {
    const [a, b] = r.some(2, 3, 9);
    if (r.int(0, 2) === 0) {
      const [p, q, s, t] = r.pick(TWINS);
      return num(`$${p} × ${q}$ と $${s} × □$ は、答えが同じです。□ に入る数は？`, t, `$${p} × ${q} = ${p * q}$ です。${s} の段で ${p * q} になる所をさがすと、$${s} × ${t} = ${p * q}$ です。`);
    }
    return r.int(0, 1)
      ? num(`$${a} × ${b} = ${b} × □$ です。□ に入る数は？`, a, `掛ける順番を入れかえても、答えは同じです。$${a} × ${b} = ${b} × ${a}$`)
      : num(`$${a} × ${b}$ は、$${a} × ${b - 1}$ より、いくつ大きい？`, a, `掛ける数が 1 増えると、${a} がもう 1 つ分増えます。だから、${a} 大きくなります。`);
  },
  // 九九の先。掛ける数が 10 から 12
  (r) => {
    const a = r.int(2, 9);
    const k = r.int(1, 3);
    return num(`$${a} × 9 = ${a * 9}$ です。$${a} × ${9 + k}$ は？`, a * (9 + k), `掛ける数が ${k} 増えると、${a} が ${k} つ分増えます。$${a * 9} + ${a * k} = ${a * (9 + k)}$`);
  },
  // かぎの形を、2 つに分けて数える
  (r) => {
    const [up, down, narrow] = [r.int(2, 3), r.int(2, 3), r.int(2, 4)];
    const wide = narrow + r.int(2, 4);
    const [p, q] = [narrow * up, wide * down];
    return num('ますは、全部で何個？ 九九が使える形に分けて数えます。', p + q, `上と下に分けます。上は $${narrow} × ${up} = ${p}$、下は $${wide} × ${down} = ${q}$。足して ${p + q} 個です。`, { unit: '個', fig: <Cells at={hook(up, narrow, down, wide)} size={28} label={`かぎの形に並んだます。上の ${up} 段は横に ${narrow} 個ずつ、下の ${down} 段は横に ${wide} 個ずつ`} /> });
  },
] satisfies Drill;
