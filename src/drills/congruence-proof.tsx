import type { P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { ang, Geo, polar, poly, pt, seg, type Item } from '../lib/shapes';

const [SSS, SAS, ASA, NONE] = ['3 組の辺がそれぞれ等しい', '2 組の辺とその間の角がそれぞれ等しい', '1 組の辺とその両端の角がそれぞれ等しい', 'どれも使えない'];
/** 三角形に、等しい辺と角の印を付ける。辺は、向かい合う頂点の番号で表す */
const tri = (p: P2[], names: string, sides: number[], angles: number[]): Item[] => [
  poly(p, { c: 'blue', fill: 'blue' }),
  ...sides.map((s, i) => seg(p[(s + 1) % 3], p[(s + 2) % 3], { c: 'blue', ticks: i + 1 })),
  ...angles.map((a, i) => ang(p[(a + 1) % 3], p[a], p[(a + 2) % 3], { n: i + 1, r: 16 })),
  ...p.map((q, i) => pt(q, names[i], { none: true, d: i ? [q[0] < p[3 - i][0] ? -11 : 11, -4] : [0, 13] })),
];

const [VERT, ALT, SHARE, GIVEN] = ['対頂角は等しいから', '平行線の錯角は等しいから', '同じ辺 (共通な辺) だから', '問題の文に書いてあるから'];
/** 証明する図と、使う式と、その理由 */
const PROOFS: { say: string; goal: string; lines: [string, string][]; label: string; box: [number, number, number, number]; fig: Item[] }[] = [
  {
    say: '線分 AB と CD が、それぞれの中点 O で交わっています。', goal: '△AOC ≡ △BOD', box: [0, 0, 6, 3], lines: [['$AO = BO$', GIVEN], ['$CO = DO$', GIVEN], ['$∠AOC = ∠BOD$', VERT]],
    label: '線分 AB と CD が、点 O で交わる図。A と C、B と D を結ぶ',
    fig: [poly([[0, 0], [3, 1.5], [0.8, 3]], { c: 'blue', fill: 'blue' }), poly([[6, 3], [3, 1.5], [5.2, 0]], { c: 'blue', fill: 'blue' }), pt([0, 0], 'A', { d: [-12, 0] }), pt([6, 3], 'B', { d: [12, 0] }), pt([0.8, 3], 'C', { d: [-12, 2] }), pt([5.2, 0], 'D', { d: [12, -2] }), pt([3, 1.5], 'O', { d: [0, 16] })],
  },
  {
    say: '四角形 ABCD は、向かい合う 2 組の辺が平行です。', goal: '△ABC ≡ △CDA', box: [0, 0, 6.5, 3], lines: [['$∠BAC = ∠DCA$', ALT], ['$∠BCA = ∠DAC$', ALT], ['$AC = CA$', SHARE]],
    label: '平行四辺形 ABCD に、対角線 AC を引いた図',
    fig: [poly([[1.5, 3], [0, 0], [5, 0], [6.5, 3]], { c: 'blue', fill: 'blue' }), seg([1.5, 3], [5, 0], { c: 'red' }), pt([1.5, 3], 'A', { d: [-10, 8] }), pt([0, 0], 'B', { d: [-10, -6] }), pt([5, 0], 'C', { d: [10, -8] }), pt([6.5, 3], 'D', { d: [10, 6] })],
  },
  {
    say: '△ABC は AB = AC です。∠A の二等分線と辺 BC の交点が D です。', goal: '△ABD ≡ △ACD', box: [0, 0, 4, 3], lines: [['$AB = AC$', GIVEN], ['$∠BAD = ∠CAD$', GIVEN], ['$AD = AD$', SHARE]],
    label: '二等辺三角形 ABC に、頂点 A の角を半分にする線 AD を引いた図',
    fig: [poly([[2, 3], [0, 0], [4, 0]], { c: 'blue', fill: 'blue' }), seg([2, 3], [2, 0], { c: 'red' }), pt([2, 3], 'A', { d: [0, 13] }), pt([0, 0], 'B', { d: [-11, -4] }), pt([4, 0], 'C', { d: [11, -4] }), pt([2, 0], 'D', { d: [0, -14] })],
  },
  {
    say: '線分 AB と CD は平行で、長さも同じです。AD と BC の交点が O です。', goal: '△OAB ≡ △ODC', box: [0, 0, 6, 3], lines: [['$AB = DC$', GIVEN], ['$∠OAB = ∠ODC$', ALT], ['$∠OBA = ∠OCD$', ALT]],
    label: '平行で長さの等しい線分 AB と CD。A と D、B と C を結ぶ線が、点 O で交わる',
    fig: [poly([[1, 3], [5, 3], [3, 1.5]], { c: 'blue', fill: 'blue' }), poly([[5, 0], [1, 0], [3, 1.5]], { c: 'blue', fill: 'blue' }), pt([1, 3], 'A', { d: [-12, 2] }), pt([5, 3], 'B', { d: [12, 2] }), pt([1, 0], 'C', { d: [-12, -2] }), pt([5, 0], 'D', { d: [12, -2] }), pt([3, 1.5], 'O', { d: [16, 0] })],
  },
];

const [RECT, RHOMB, SQUARE, SAME] = ['長方形', 'ひし形', '正方形', '平行四辺形'];
/** 平行四辺形に足す条件、いつもいえるもののうち、いちばん特別な形、そのわけ */
const MORE: [string, string, string][] = [
  ['$∠A = 90°$', RECT, '向かい合う角は等しく、となり合う角の和は 180° です。1 つが 90° なら 4 つとも 90° になるので、長方形です。'],
  ['$AC = BD$', RECT, '△ABC と △DCB は、3 組の辺がそれぞれ等しいので合同です。$∠B = ∠C$ で、和は 180° なので、どちらも 90° です。だから、長方形です。'],
  ['$AB = BC$', RHOMB, '向かい合う辺は等しいので、4 つの辺がすべて等しくなります。だから、ひし形です。'],
  ['$AC ⊥ BD$', RHOMB, '対角線は、それぞれの中点 O で交わります。△ABO と △CBO は、2 組の辺とその間の角がそれぞれ等しいので合同です。$AB = CB$ となり、ひし形です。'],
  ['$AB = BC$ と $∠A = 90°$', SQUARE, '$AB = BC$ なのでひし形、$∠A = 90°$ なので長方形です。両方に当てはまる四角形は、正方形です。'],
  ['$AC = BD$ と $AC ⊥ BD$', SQUARE, '対角線の長さが等しいので長方形、垂直に交わるのでひし形です。両方に当てはまる四角形は、正方形です。'],
  ['$AB = DC$', SAME, '平行四辺形の向かい合う辺は、はじめから等しくなっています。条件が増えていないので、平行四辺形としかいえません。'],
  ['$∠A = ∠C$', SAME, '平行四辺形の向かい合う角は、はじめから等しくなっています。条件が増えていないので、平行四辺形としかいえません。'],
];
const LEAN: P2[] = [[1.4, 3], [0, 0], [5, 0], [6.4, 3]];

export default [
  // 合同条件を選ぶ
  (r) => {
    // 辺 0 は BC、1 は CA、2 は AB。角 0 は A
    const [sides, angles, ans] = r.pick<[number[], number[], string]>([
      [[2, 0, 1], [], SSS],
      [[2, 0], [1], SAS], [[0, 1], [2], SAS], [[1, 2], [0], SAS],
      [[0], [1, 2], ASA], [[1], [2, 0], ASA], [[2], [0, 1], ASA],
      [[2, 0], [2], NONE], [[0, 1], [1], NONE], [[1, 2], [2], NONE],
    ]);
    const [B, C]: P2[] = [[0, 0], [4, 0]];
    const A: P2 = [r.pick([1, 1.4, 2.6]), r.pick([2.4, 2.9])];
    const flip = (p: P2): P2 => [9.5 - p[0], p[1]];
    const side = (s: number, n: string) => ['BC', 'CA', 'AB'].map((v) => [...v].map((c) => n['ABC'.indexOf(c)]).join(''))[s];
    const eq = [...sides.map((s) => `$${side(s, 'ABC')} = ${side(s, 'DEF')}$`), ...angles.map((a) => `$∠${'ABC'[a]} = ∠${'DEF'[a]}$`)].join(', ');
    const why = {
      [SSS]: '3 組の辺が、どれも等しくなっています。使えるのは、3 組の辺の条件です。',
      [SAS]: '等しい角は、等しい 2 つの辺にはさまれています。だから、2 組の辺とその間の角の条件が使えます。',
      [ASA]: '等しい 2 つの角は、等しい辺の両端にあります。だから、1 組の辺とその両端の角の条件が使えます。',
      [NONE]: '等しい角が、等しい 2 つの辺の間にありません。三角形の合同条件の、どれにも当てはまりません。',
    }[ans];
    return pick(`△ABC と △DEF で、${eq} です。使える合同条件は？`, [ans, ...[SSS, SAS, ASA, NONE].filter((v) => v !== ans)], why, {
      fig: <Geo box={[0, 0, 9.5, 2.9]} max={170} label={`三角形 ABC と三角形 DEF。${eq.replaceAll('$', '')}`} items={[...tri([A, B, C], 'ABC', sides, angles), ...tri([flip(A), flip(B), flip(C)], 'DEF', sides, angles)]} />,
    });
  },
  // 証明の中の、1 行の理由
  (r) => {
    const { say, goal, lines, label, box, fig } = r.pick(PROOFS);
    const [eq, ans] = r.pick(lines);
    const why = {
      [VERT]: '2 本の直線が交わってできる、向かい合う角です。対頂角は等しくなります。',
      [ALT]: '平行な 2 本の直線に、もう 1 本の直線が交わっています。その錯角なので、等しくなります。',
      [SHARE]: '2 つの三角形が、この辺を一緒に使っています。同じ辺なので、長さは等しくなります。',
      [GIVEN]: '問題の文で、はじめから分かっていることです。これを仮定といいます。',
    }[ans];
    return pick(`${say}$${goal}$ (合同) の証明で、${eq} といえる理由は？`, [ans, ...[VERT, ALT, SHARE, GIVEN].filter((v) => v !== ans)], why, { fig: <Geo box={box} max={190} label={label} items={fig} /> });
  },
  // 二等辺三角形の角
  (r) => {
    const base = r.int(6, 15) * 5;
    const top = 180 - 2 * base;
    const [A, B, C]: P2[] = [polar([0, 0], 5, base), [0, 0], [10 * Math.cos((base * Math.PI) / 180), 0]];
    const up = r.pick([true, false]);
    return num(`$AB = AC$ の二等辺三角形 ABC で、$∠${up ? 'A' : 'B'}$ は ${up ? top : base}° です。$∠${up ? 'B' : 'A'}$ は何度？`, up ? base : top, up ? `二等辺三角形の 2 つの底角は等しくなります。$(180 − ${top}) ÷ 2 = ${base}$` : `底角は等しいので、$∠C$ も ${base}° です。$180 − ${base} × 2 = ${top}$`, {
      unit: '度',
      fig: <Geo box={[-0.5, 0, C[0] + 0.5, A[1]]} max={190} label={`AB と AC が等しい二等辺三角形 ABC。角 ${up ? 'A' : 'B'} は ${up ? top : base}°`} items={[poly([A, B, C], { c: 'blue', fill: 'blue' }), seg(A, B, { c: 'blue', ticks: 2 }), seg(A, C, { c: 'blue', ticks: 2 }), up ? ang(B, A, C, { name: `${top}°` }) : ang(C, B, A, { name: `${base}°` }), pt(A, 'A', { none: true, d: [0, 12] }), pt(B, 'B', { none: true, d: [-11, -4] }), pt(C, 'C', { none: true, d: [11, -4] })]} />,
    });
  },
  // 平行四辺形の辺と角
  (r) => {
    const [a, p, q] = [r.pick([60, 65, 70, 75, 105, 110, 115, 120]), r.int(5, 9), r.int(3, 5)];
    const [B, C]: P2[] = [[0, 0], [p, 0]];
    const A = polar(B, q, a);
    const D: P2 = [A[0] + p, A[1]];
    return num('平行四辺形 ABCD の、$∠x$ の大きさと $y$ の長さは？', [180 - a, p], `となり合う角の和は 180° なので、$180 − ${a} = ${180 - a}$。向かい合う辺の長さは等しいので、$y$ は辺 BC と同じ ${p} cm です。`, {
      parts: [['$∠x =$', '度'], ['$y =$', 'cm']],
      fig: <Geo box={[Math.min(0, A[0]) - 0.8, 0, Math.max(p, D[0]), A[1]]} max={190} label={`平行四辺形 ABCD。角 B は ${a}°、辺 AB は ${q} cm、辺 BC は ${p} cm。角 C が ∠x、辺 AD が y cm`} items={[poly([A, B, C, D], { c: 'blue', fill: 'blue' }), ang(C, B, A, { name: `${a}°` }), ang(D, C, B, { name: '$x$', c: 'blue', n: 2 }), seg(B, C, { c: 'blue', name: `${p} cm` }), seg(D, A, { c: 'blue', name: '$y$ cm' }), seg(A, B, { c: 'blue', name: `${q} cm` }), pt(A, 'A', { none: true, d: [-8, 11] }), pt(B, 'B', { none: true, d: [-11, -6] }), pt(C, 'C', { none: true, d: [10, -8] }), pt(D, 'D', { none: true, d: [11, 6] })]} />,
    });
  },
  // 逆と反例。または、平行四辺形に条件を足すと、どの特別な形になるか
  (r) => {
    if (r.int(0, 1)) {
      const [more, ans, why] = r.pick(MORE);
      return pick(`図の平行四辺形 ABCD に、${more} の条件を足します。どんな四角形になる？ いつもいえるもののうち、いちばん特別な形を選びます。`, [ans, ...[RECT, RHOMB, SQUARE, SAME].filter((v) => v !== ans)], why, {
        fig: <Geo box={[0, 0, 6.4, 3]} max={170} label="平行四辺形 ABCD に、対角線 AC と BD を引いた図。交わる点が O。条件を足す前の形" items={[poly(LEAN, { c: 'blue', fill: 'blue' }), seg(LEAN[0], LEAN[2], { c: 'soft' }), seg(LEAN[1], LEAN[3], { c: 'soft' }), pt([3.2, 1.5], 'O', { none: true, d: [0, 14] }), ...LEAN.map((p, i) => pt(p, 'ABCD'[i], { none: true, d: [i < 2 ? -11 : 11, i % 3 ? -8 : 8] }))]} />,
      });
    }
    const [p, q] = r.pick([[6, 2], [6, 3], [4, 2], [8, 4], [8, 2], [9, 3], [10, 5], [10, 2], [12, 4], [12, 6], [12, 3], [15, 5], [15, 3], [14, 7]]);
    const good = r.pick([1, 2, 3, 4, 5, 7].map((k) => q * k).filter((v) => v % p));
    const bad = [p * r.int(1, 4), ...r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13].map((k) => k + q)).filter((v) => v % q && v !== good).slice(0, 2)];
    return pick(`「${p} の倍数ならば、${q} の倍数」の逆は、「${q} の倍数ならば、${p} の倍数」です。逆が正しくないことを示す例 (反例) は？`, [good, ...bad], `${good} は ${q} の倍数ですが、${p} の倍数ではありません。合わない例が 1 つでもあれば、正しいとはいえません。`);
  },
] satisfies Drill;
