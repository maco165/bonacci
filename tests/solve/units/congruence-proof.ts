import { numbers, type Solve } from '../check';
import { maths, must, near, theOne } from '../j1-calc';

const [SSS, SAS, ASA, NONE] = ['3 組の辺がそれぞれ等しい', '2 組の辺とその間の角がそれぞれ等しい', '1 組の辺とその両端の角がそれぞれ等しい', 'どれも使えない'];
const [SAME, GIVEN, CROSS, ALT] = ['同じ辺 (共通な辺) だから', '問題の文に書いてあるから', '対頂角は等しいから', '平行線の錯角は等しいから'];

// 平行四辺形を、座標でいくつも作る。A を原点に置き、B と D を選ぶと、C が決まる
type Four = Record<string, [number, number]>;
const STEPS = Array.from({ length: 11 }, (_, i) => i - 5);
const SHAPES: Four[] = STEPS.flatMap((p) => STEPS.flatMap((q) => STEPS.flatMap((r) => STEPS.filter((s) => p * s !== q * r).map((s): Four => ({ A: [0, 0], B: [p, q], C: [p + r, q + s], D: [r, s] })))));
const arrow = (s: Four, [a, b]: string): [number, number] => [s[b][0] - s[a][0], s[b][1] - s[a][1]];
const inner = ([a, b]: [number, number], [c, d]: [number, number]) => a * c + b * d;
/** 長さの 2 乗 */
const long = (s: Four, line: string) => inner(arrow(s, line), arrow(s, line));
/** 頂点の角の、コサイン。0° から 180° までの角は、これで 1 つに決まる */
const corner = (s: Four, at: string) => { const i = 'ABCD'.indexOf(at); const [a, b] = [at + 'DABC'[i], at + 'BCDA'[i]]; return inner(arrow(s, a), arrow(s, b)) / Math.sqrt(long(s, a) * long(s, b)); };
/** 問いの条件に合うか */
const fits = (s: Four, rule: string) => {
  const [, a, sign, b] = /^(∠?[A-D]{1,2}) ([=⊥]) (∠?[A-D]{1,2}|90°)$/.exec(rule) ?? [];
  must(a && a.length === 2 && (b === '90°' ? a[0] === '∠' : (a[0] === '∠') === (b[0] === '∠')), `読めない条件: ${rule}`);
  if (sign === '⊥') return inner(arrow(s, a), arrow(s, b)) === 0;
  if (a[0] !== '∠') return long(s, a) === long(s, b);
  return near(corner(s, a[1]), b === '90°' ? 0 : corner(s, b[1]));
};
/** 名前の定義。4 つの角が等しい、4 つの辺が等しい、その両方 */
const sameAngles = (s: Four) => [...'BCD'].every((c) => near(corner(s, c), corner(s, 'A')));
const sameSides = (s: Four) => ['BC', 'CD', 'DA'].every((e) => long(s, e) === long(s, 'AB'));
const NAMES: Record<string, (s: Four) => boolean> = {
  平行四辺形: (s) => [['AB', 'DC'], ['AD', 'BC']].every(([a, b]) => { const [[p, q], [t, u]] = [arrow(s, a), arrow(s, b)]; return p * u === q * t; }),
  長方形: sameAngles,
  ひし形: sameSides,
  正方形: (s) => sameAngles(s) && sameSides(s),
};
/** 条件に合う平行四辺形の全部に当てはまる名前のうち、当てはまる形がいちばん少ないもの */
const named = new Map<string, string>();
const nameOf = (rules: string[], names: string[]) => {
  const key = [...rules, ...[...names].sort()].join();
  const known = named.get(key);
  if (known) return known;
  const hits = SHAPES.filter((s) => rules.every((rule) => fits(s, rule)));
  must(new Set(hits.map((s) => `${long(s, 'AB')} ${long(s, 'BC')} ${corner(s, 'A').toFixed(6)}`)).size >= 10, '条件に合う形を、十分に作れたか');
  const always = names.filter((name) => { must(NAMES[name], `知らない名前: ${name}`); return hits.every(NAMES[name]); });
  const counts = always.map((name) => SHAPES.filter(NAMES[name]).length);
  const best = always[theOne(counts, (n) => counts.every((other) => n <= other))];
  // いちばん特別な形は、ほかの当てはまる名前にも、全部当てはまる
  must(SHAPES.filter(NAMES[best]).every((s) => always.every((name) => NAMES[name](s))), '特別な順に、1 列に並ぶか');
  named.set(key, best);
  return best;
};

export default [
  ({ raw, fig }) => {
    const all = maths(raw);
    must(fig.label.endsWith(all.join(', ')), '図の説明が、問いと同じか');
    // △ABC の側の名前。対応する頂点は A と D、B と E、C と F
    const left = all.map((s) => {
      const [l, r] = s.split(' = ').map((v) => v.replace('∠', ''));
      must([...l].map((c) => ({ A: 'D', B: 'E', C: 'F' })[c]).join('') === r, '対応する頂点の順か');
      return l;
    });
    const [edges, angles] = [left.filter((v) => v.length === 2), left.filter((v) => v.length === 1)];
    if (edges.length === 3) return SSS;
    if (edges.length === 2) return [...edges[0]].find((c) => edges[1].includes(c)) === angles[0] ? SAS : NONE; // 2 つの辺に共通な頂点が、間の角
    must(edges.length === 1 && angles.length === 2, '辺か角が、合わせて 3 組か');
    // 両端でない角なら、残りの角を出せば使えてしまうので、問いとして決まらない
    must(angles.every((c) => edges[0].includes(c)), '両端の角か');
    return ASA;
  },
  ({ ask }) => {
    const [, one, two] = /証明で、(\S+) = (\S+) といえる理由/.exec(ask)!;
    if (one[0] !== '∠') {
      if ([...one].sort().join() === [...two].sort().join()) return SAME;
      // 仮定: 長さが同じと書いてあるか、中点か、等しい 2 辺が書いてある
      const told = ask.includes(`${one} = ${two} です`) || (/(線分 AB と CD は平行で、長さも同じ)/.test(ask) && one === 'AB' && two === 'DC') || (/それぞれの中点 O/.test(ask) && ['AO BO', 'CO DO'].includes(`${one} ${two}`));
      must(told, '問いの文に、書いてある辺か');
      return GIVEN;
    }
    if (/∠A の二等分線/.test(ask) && one === '∠BAD' && two === '∠CAD') return GIVEN;
    const [p, q] = [one.slice(1), two.slice(1)];
    // 同じ頂点で、2 本の直線が交わってできる向かい合う角
    if (p[1] === q[1]) { must(p[1] === 'O' && /AB と CD が、それぞれの中点 O/.test(ask) && p + q === 'AOCBOD', '向かい合う角か'); return CROSS; }
    // 平行な 2 本に、頂点どうしを結ぶ線が交わる。頂点を結ぶ線の両側にできる角
    must(/平行/.test(ask), '平行な直線があるか');
    must(['BAC DCA', 'BCA DAC', 'OAB ODC', 'OBA OCD'].includes(`${p} ${q}`), '錯角の位置か');
    return ALT;
  },
  // 底角は等しい
  ({ ask, nums: [deg] }) => {
    if (/∠B は \d+° です。∠A は/.test(ask)) { must(deg < 90, '三角形になるか'); return 180 - deg * 2; }
    must(/∠A は \d+° です。∠B は/.test(ask), '頂角から底角か');
    return (180 - deg) / 2;
  },
  // 平行四辺形の、となり合う角は合わせて 180°。向かい合う辺は等しい
  ({ fig }) => { const [b, , bc] = numbers(fig.label); return [180 - b, bc]; },
  // 平行四辺形に条件を足した形の名前か、逆の「〜ならば」には合い、「〜の倍数」にならない数
  ({ ask, raw, nums: [p, q, from, to], opts }) => { if (ask.startsWith('図の平行四辺形')) return nameOf(maths(raw), opts); must(p === to && q === from, '逆の文か'); return theOne(opts, (o) => Number(o) % from === 0 && Number(o) % to !== 0); },
] satisfies Solve[];
