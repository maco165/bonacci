import type { P2 } from '../lib/charts';
import { frac, gcd, n, pick, rat, reduce, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg } from '../lib/shapes';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 条件に合う数が出るまで、作り直す */
const until = <T,>(make: () => T, ok: (v: T) => boolean): T => {
  for (let i = 0; i < 500; i++) { const v = make(); if (ok(v)) return v; }
  throw new Error('条件に合う数が無い');
};
/** 約分できない、1 より小さい分数 [分子, 分母]。分母は lo から hi まで */
const small = (r: Rand, lo: number, hi: number): P2 => until(() => { const b = r.int(lo, hi); return [r.int(1, b - 1), b] as P2; }, ([a, b]) => gcd(a, b) === 1);
/** 約分する前の形も見せる答え。{8|20} = {2|5} */
const shown = (a: number, b: number) => (gcd(a, b) > 1 ? `${fr(a, b)} = ${rat(a, b)}` : rat(a, b));

/** 1 辺 1 m の正方形の中の、たて a/b m、横 c/d m の長方形 */
const Patch = ({ a, b, c, d }: { a: number; b: number; c: number; d: number }) => (
  <Geo box={[0, 0, 1, 1]} max={210} label={`1 辺 1 m の正方形の中に、たて $${fr(a, b)}$ m、横 $${fr(c, d)}$ m の長方形。正方形は、たてに ${b} 等分、横に ${d} 等分してある`} items={[
    poly([[0, 0], [c / d, 0], [c / d, a / b], [0, a / b]], { c: 'blue', fill: 'blue' }),
    ...Array.from({ length: b - 1 }, (_, i) => seg([0, (i + 1) / b], [1, (i + 1) / b], { c: 'soft', w: 0.9 })),
    ...Array.from({ length: d - 1 }, (_, i) => seg([(i + 1) / d, 0], [(i + 1) / d, 1], { c: 'soft', w: 0.9 })),
    seg([1, 1], [0, 1], { name: '1 m', gap: 11 }), seg([1, 0], [1, 1], { name: '1 m' }),
    seg([0, 0], [1, 0]), seg([0, 1], [0, 0]),
    seg([0, 0], [c / d, 0], { c: 'blue', w: 3, name: `$${fr(c, d)}$ m` }), seg([0, a / b], [0, 0], { c: 'blue', w: 3, name: `$${fr(a, b)}$ m` }),
  ]} />
);

/** ペンキの量と、ぬれる面積。2 本の数直線を、たてにそろえる */
const TwoLines = ({ area: [a, b], paint: [c, d] }: { area: P2; paint: P2 }) => {
  const x = (v: number) => r1(34 + (v * 246) / Math.max(1, c / d));
  const line = (y: number, marks: [number, string][], unit: string, up: boolean) => (
    <>
      <path d={`M${x(0)} ${y}H306`} stroke={C.ink} stroke-width="1.800" />
      {marks.map(([v, s]) => <g key={v}><path d={`M${x(v)} ${y - 6}v12`} stroke={C.ink} stroke-width="1.800" /><Tx x={x(v)} y={up ? y - 13 : y + 23} s={s} size={15} c={s === '□' ? 'red' : 'ink'} bold={s === '□'} /></g>)}
      <Tx x={338} y={y + 5} s={unit} at="end" size={13} c="soft" />
    </>
  );
  return (
    <Svg h={116} label={`2 本の数直線。ペンキ $${fr(c, d)}$ dL の所が、面積 $${fr(a, b)}$ m²。ペンキ 1 dL の所が、面積 □ m²`}>
      {[c / d, 1].map((v) => <path key={v} d={`M${x(v)} 40V80`} stroke={C.soft} stroke-dasharray="4 4" />)}
      {line(34, [[0, '0'], [c / d, `$${fr(a, b)}$`], [1, '□']], 'm²', true)}
      {line(86, [[0, '0'], [c / d, `$${fr(c, d)}$`], [1, '1']], 'dL', false)}
    </Svg>
  );
};

export default [
  // 分数 × 分数。面積の図で、分母どうし・分子どうしを掛ける意味が見える
  (r) => {
    const [[a, b], [c, d]] = [small(r, 2, 5), small(r, 3, 6)];
    return frac(`たて $${fr(a, b)}$ m、横 $${fr(c, d)}$ m の長方形の面積は、何 m²？`, reduce(a * c, b * d), `1 m² を ${b} × ${d} = ${b * d} 個に分けた、${a} × ${c} = ${a * c} 個分です。$${fr(a, b)} × ${fr(c, d)} = ${shown(a * c, b * d)}$`, { fig: <Patch {...{ a, b, c, d }} /> });
  },
  // 逆数。分数・整数・小数
  (r) => {
    const kind = r.pick(['分数', '分数', '整数', '小数']);
    if (kind === '整数') {
      const k = r.int(2, 9);
      return frac(`${k} の逆数は？`, [1, k], `掛けると 1 になる数が、逆数です。${k} は $${fr(k, 1)}$ と見て、分母と分子を入れかえます。$${k} × ${fr(1, k)} = 1$`);
    }
    if (kind === '小数') {
      const k = r.pick([2, 3, 4, 6, 7, 8, 9, 12, 13, 14, 15, 16, 18]);
      const [p, q] = reduce(k, 10);
      if (p > 1) return frac(`${n(k / 10)} の逆数は？`, [q, p], `まず分数に直すと、$${n(k / 10)} = ${fr(p, q)}$。分母と分子を入れかえます。$${fr(p, q)} × ${fr(q, p)} = 1$`);
    }
    const [a, b] = until(() => [r.int(2, 9), r.int(2, 11)] as P2, ([p, q]) => gcd(p, q) === 1);
    return frac(`$${fr(a, b)}$ の逆数は？`, [b, a], `掛けると 1 になる数が、逆数です。分母と分子を入れかえます。$${fr(a, b)} × ${fr(b, a)} = 1$`);
  },
  // 分数 ÷ 分数。1 dL あたりの面積
  (r) => {
    const [[a, b], [c, d]] = until(
      () => [small(r, 2, 9), r.pick([small(r, 3, 7), [r.int(5, 7), 4], [r.int(4, 5), 3], [7, 5], [8, 5]])] as [P2, P2],
      ([p, [u, v]]) => { const [x, y] = reduce(p[0] * v, p[1] * u); return u > 1 && gcd(u, v) === 1 && y > 1 && x <= 25 && y <= 36; },
    );
    return frac(`$${fr(c, d)}$ dL のペンキで、かべを $${fr(a, b)}$ m² ぬれました。1 dL では、何 m² ぬれる？`, reduce(a * d, b * c), `1 dL あたりを求めるので、ペンキの量で割ります。$${fr(a, b)} ÷ ${fr(c, d)} = ${fr(a, b)} × ${fr(d, c)} = ${rat(a * d, b * c)}$`, { fig: <TwoLines area={[a, b]} paint={[c, d]} /> });
  },
  // 小数と整数の混じった計算を、分数のかけ算にまとめる
  (r) => {
    const { a, b, k, c, div } = until(
      () => { const [p, q] = small(r, 2, 9); return { a: p, b: q, k: r.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]), c: r.int(2, 9), div: r.pick([true, false]) }; },
      (v) => { const [x, y] = v.div ? reduce(v.a * 10 * v.c, v.b * v.k) : reduce(v.a * v.k, v.b * 10 * v.c); return y > 1 && y <= 24 && x <= 24 && gcd(v.a, v.b) === 1; },
    );
    const [p, q] = reduce(k, 10);
    return div
      ? frac(`$${fr(a, b)} ÷ ${n(k / 10)} × ${c}$ を計算すると？ 分数で答えます。`, reduce(a * 10 * c, b * k), `全部を、分数のかけ算にそろえます。${n(k / 10)} は $${fr(p, q)}$ なので、逆数を掛けます。$${fr(a, b)} × ${q === 1 ? q : fr(q, p)} × ${c} = ${rat(a * 10 * c, b * k)}$`)
      : frac(`$${fr(a, b)} × ${n(k / 10)} ÷ ${c}$ を計算すると？ 分数で答えます。`, reduce(a * k, b * 10 * c), `全部を、分数のかけ算にそろえます。$÷ ${c}$ は $× ${fr(1, c)}$ と同じです。$${fr(a, b)} × ${fr(p, q)} × ${fr(1, c)} = ${rat(a * k, b * 10 * c)}$`);
  },
  // 1 より大きいか小さいかで、答えの大きさを見通す
  (r) => {
    const [a, b] = small(r, 3, 9);
    const [s, t] = until(() => [small(r, 3, 7), small(r, 3, 7)] as [P2, P2], ([p, q]) => p[0] > 1 && p[0] * b !== a * p[1] && p[0] * q[1] !== q[0] * p[1]);
    const over = until(() => { const q = r.int(2, 6); return [r.int(q + 1, 9), q] as P2; }, ([p, q]) => gcd(p, q) === 1 && !(p === s[1] && q === s[0]) && !(p === t[1] && q === t[0]));
    const base = fr(a, b);
    const up = r.pick([true, false]);
    // 大きくなるのは「1 より小さい数で割る」、小さくなるのは「1 より小さい数を掛ける」か「1 より大きい数で割る」
    const opts = up ? [`$${base} ÷ ${fr(...s)}$`, `$${base} × ${fr(...t)}$`, `$${base} ÷ ${fr(...over)}$`] : [`$${base} × ${fr(...s)}$`, `$${base} ÷ ${fr(...t)}$`, `$${base} × ${fr(...over)}$`];
    return pick(`計算しないで選びます。答えが $${base}$ より${up ? '大きく' : '小さく'}なるのは？`, opts, up ? `1 より小さい数で割ると、答えはもとの数より大きくなります。$${base} ÷ ${fr(...s)} = ${base} × ${fr(s[1], s[0])}$ で、1 より大きい数を掛けるのと同じです。` : `1 より小さい数を掛けると、答えはもとの数より小さくなります。ほかの 2 つは、1 より大きい数を掛けるのと同じです。`);
  },
] satisfies Drill;
