import { frac, look, num, pick, type Drill } from '../lib/drill';
import { Dots, Fracs } from '../lib/shapes';
import { C, r1, range, Svg, Tx } from '../lib/svg';

type Form = 'bar' | 'disc';
/** 1 つ分。式の中に書く */
const part = (n: number) => `$${`{1|${n}}`}$`;
/** 同じ大きさに m つに分ける切れ目 */
const even = (m: number) => range(1, m - 1).map((i) => i / m);

/** 帯か円を、cuts の所で切る。on 番目に色を付ける。size は、帯なら横の長さ、円なら直径 */
const pieces = (form: Form, cuts: number[], on: number, [cx, cy]: [number, number], size: number) => {
  const ends = [0, ...cuts, 1];
  const paint = (i: number) => ({ fill: i === on ? C.blue : 'none', 'fill-opacity': 0.45, stroke: C.ink, 'stroke-width': 1.800, 'stroke-linejoin': 'round' as const });
  if (form === 'bar') return cuts.concat(1).map((_, i) => <rect key={i} x={r1(cx - size / 2 + ends[i] * size)} y={r1(cy - size / 6)} width={r1((ends[i + 1] - ends[i]) * size)} height={r1(size / 3)} {...paint(i)} />);
  const at = (t: number) => `${r1(cx + (size / 2) * Math.sin(t * Math.PI * 2))} ${r1(cy - (size / 2) * Math.cos(t * Math.PI * 2))}`;
  return cuts.concat(1).map((_, i) => <path key={i} d={`M${cx} ${cy}L${at(ends[i])}A${size / 2} ${size / 2} 0 ${ends[i + 1] - ends[i] > 0.5 ? 1 : 0} 1 ${at(ends[i + 1])}z`} {...paint(i)} />);
};
const Cut = ({ form, cuts, on, label }: { form: Form; cuts: number[]; on: number; label: string }) => (
  <Svg w={200} h={120} label={label}>{pieces(form, cuts, on, [100, 60], form === 'bar' ? 180 : 104)}</Svg>
);
/** 大きさのちがう 2 つを、同じ数に分けた図 */
const Twins = ({ form, n }: { form: Form; n: number }) => (
  <Svg h={150} label={`大きいほうと小さいほうを、それぞれ同じ大きさに ${n} つに分け、1 つ分に色を付けた図`}>
    {pieces(form, even(n), 0, [104, 62], form === 'bar' ? 184 : 112)}{pieces(form, even(n), 0, [262, 62], form === 'bar' ? 92 : 62)}
    <Tx x={104} y={142} s="大きいほう" /><Tx x={262} y={142} s="小さいほう" />
  </Svg>
);
/** 大きさのそろわない切れ目。どの 1 つも、ちょうど n 分の 1 にはならない */
const ROUGH: Record<number, number[][]> = { 2: [[0.3], [0.7], [0.36]], 3: [[0.2, 0.6], [0.5, 0.75], [0.25, 0.5]], 4: [[0.14, 0.42, 0.7], [0.4, 0.6, 0.8]] };

export default [
  (r) => {
    const n = r.int(2, 4);
    const form = r.pick(['bar', 'disc'] as const);
    const cut = (m: number) => <Cut form={form} cuts={even(m)} on={r.int(0, m - 1)} label={`同じ大きさに ${m} つに分けた 1 つ分`} />;
    return look(`色の付いた所が、もとの大きさの ${part(n)} の図は？`, [cut(n), <Cut form={form} cuts={r.pick(ROUGH[n])} on={0} label={`${n} つに分けたが、大きさがそろっていない`} />, cut(n + 1), cut(n === 2 ? 4 : n - 1)], `${part(n)} は、同じ大きさに ${n} つに分けた 1 つ分です。${n} つに分けても、大きさがそろっていなければちがいます。`);
  },
  (r) => {
    const n = r.pick([2, 3, 4, 5, 6, 8]);
    return frac('色の付いた所は、もとの大きさの何分の何？', [1, n], `同じ大きさに ${n} つに分けた 1 つ分です。だから、${part(n)} です。`, { fig: <Fracs rows={[[1, n]]} shape={r.pick(['bar', 'circle'])} /> });
  },
  (r) => {
    const [each, n] = [r.int(2, 6), r.int(2, 4)];
    return num(`あめが ${each * n} 個あります。その ${part(n)} は何個？`, each, `同じ数ずつ、${n} つに分けます。${each} 個が ${n} つ分で ${each * n} 個なので、1 つ分は ${each} 個です。`, { unit: '個', fig: <Dots rows={n} cols={each} /> });
  },
  (r) => {
    const [what, form] = r.pick([['ピザ', 'disc'], ['ホットケーキ', 'disc'], ['カステラ', 'bar'], ['板チョコ', 'bar']] as const);
    const n = r.int(2, 4);
    return pick(`大きい${what}の ${part(n)} と、小さい${what}の ${part(n)} は、同じ大きさといえる？`, ['いえない。もとの大きさがちがうから', 'いえる。どちらも同じ分数だから', 'いえない。分けた数がちがうから'], `どちらも、同じ大きさに ${n} つに分けた 1 つ分です。けれども、もとの大きさがちがうので、1 つ分の大きさもちがいます。`, { fig: <Twins form={form} n={n} /> });
  },
  // 1 つ分から、もとの数へ戻る
  (r) => {
    const [each, n] = [r.int(2, 9), r.int(2, 4)];
    const [what, unit] = r.pick([['あめ', '個'], ['シール', '枚'], ['鉛筆', '本']]);
    return num(`${what}全体の ${part(n)} を数えると、${each} ${unit}でした。${what}は、全部で何${unit}？`, each * n, `${part(n)} は、${n} つに分けた 1 つ分です。${each} ${unit}が ${n} つ分あるので、$${each} × ${n} = ${each * n}$`, { unit });
  },
] satisfies Drill;
