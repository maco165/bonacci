import { NumLine } from '../lib/charts';
import { frac, gcd, n, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Fracs } from '../lib/shapes';
import { range } from '../lib/svg';

const SIMPLE: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]];
/** 約分できない分数。分母 b で、0.3 以上 1 未満 */
const tops = (b: number) => range(1, b - 1).filter((a) => gcd(a, b) === 1 && a / b >= 0.3);
/** 分母のちがう 3 つの分数を、大きい順に並べた組と、そろえた分母。いちばん大きい分数と 2 番目は、近い大きさにする */
const TRIPLES = ([[[2, 3, 4], 12], [[3, 4, 6], 12], [[4, 6, 12], 12], [[3, 5, 15], 15], [[4, 5, 10], 20], [[3, 8, 12], 24], [[4, 6, 8], 24], [[3, 6, 9], 18]] as [number[], number][]).flatMap(([[p, q, s], all]) =>
  tops(p).flatMap((a) => tops(q).flatMap((b) => tops(s).map((c) => {
    const list = ([[a, p], [b, q], [c, s]] as [number, number][]).sort((x, y) => y[0] / y[1] - x[0] / x[1]);
    return { list, all, marks: list.map(([x, y]) => (x * all) / y) };
  }))).filter(({ marks: [x, y, z] }) => x > y && y > z && x - y <= all / 6));
/** わり切れて、小数第三位までで終わる分数 */
const ENDS = [2, 4, 5, 8, 20, 25].flatMap((b) => range(1, Math.min(2 * b, 40) - 1).filter((a) => gcd(a, b) === 1).map((a): [number, number] => [a, b]));
const SHARED = [
  { ask: (a: number, b: number) => `${a} L のジュースを、${b} 人で等しく分けます。1 人分は何 L？`, unit: 'L' },
  { ask: (a: number, b: number) => `${a} m のリボンを、${b} 等分します。1 本は何 m？`, unit: 'm' },
  { ask: (a: number, b: number) => `${a} kg の米を、${b} つのふくろに等しく分けます。1 ふくろは何 kg？`, unit: 'kg' },
];

export default [
  // 帯の長さが同じになる分子
  (r) => {
    const [[a, b], k] = [r.pick(SIMPLE), r.int(2, 5)];
    const [from, to] = r.int(0, 1) ? [[a, b], [a * k, b * k]] : [[a * k, b * k], [a, b]];
    return num(`$${fr(from[0], from[1])} = ${fr('□', to[1])}$ の □ に入る数は？`, to[0], `${to[1] > from[1] ? `分母が ${k} 倍なので、分子も ${k} 倍します。` : `分母を ${k} で割っているので、分子も ${k} で割ります。`}$${fr(from[0], from[1])} = ${fr(to[0], to[1])}$`, {
      fig: <Fracs rows={[[from[0], from[1], `$${fr(from[0], from[1])}$`], [0, to[1], `$${fr('□', to[1])}$`]]} label={`同じ長さの帯が 2 本。上は、${from[1]} 等分した ${from[0]} 個分に色が付いている。下は、${to[1]} 等分しただけで、色が付いていない`} />,
    });
  },
  (r) => {
    const b = r.int(3, 9);
    const a = r.pick(range(1, b - 1).filter((v) => gcd(v, b) === 1));
    const g = r.int(2, 9);
    return frac(`$${fr(a * g, b * g)}$ を約分すると？`, [a, b], `${b * g} と ${a * g} の最大公約数は ${g} です。分母と分子を ${g} で割って、$${fr(a * g, b * g)} = ${fr(a, b)}$`);
  },
  // わり算の答えを、1 つの分数で表す。または、分数をわり算に戻して、小数で表す
  (r) => {
    if (r.int(0, 1)) {
      const [a, b] = r.pick(ENDS);
      return num(`$${fr(a, b)}$ を小数で表すと？`, a / b, `分数は、分子を分母で割った数と同じ大きさです。$${a} ÷ ${b} = ${n(a / b)}$`);
    }
    const b = r.int(3, 9);
    const a = r.pick(range(1, b - 1).filter((v) => gcd(v, b) === 1));
    const { ask, unit } = r.pick(SHARED);
    return frac(`${ask(a, b)} 分数で答えます。`, [a, b], `わり算の答えは、割られる数を分子、割る数を分母にした分数で表せます。$${a} ÷ ${b} = ${fr(a, b)}$ ${unit}`);
  },
  // 小数から分数へ
  (r) => {
    const fine = r.int(0, 1) === 1;
    const v = fine ? r.pick([15, 35, 45, 55, 65, 85]) : r.int(2, 9) * 10;
    const [a, b] = reduce(v, 100);
    const [top, bottom] = fine ? [v, 100] : [v / 10, 10];
    return frac('印の付いた所の数を、分数で書くと？', [a, b], `1 目もりは ${fine ? 0.05 : 0.1} なので、印は ${n(v / 100)} です。${n(1 / bottom)} は $${fr(1, bottom)}$ だから、$${fr(top, bottom)}${a === top ? '' : ` = ${rat(top, bottom)}`}$ です。`, {
      fig: <NumLine from={0} to={1} step={fine ? 0.05 : 0.1} label={0.5} points={[[v / 100]]} />,
    });
  },
  // 通分して、大きさを比べる
  (r) => {
    const { list, all, marks } = r.pick(TRIPLES);
    const same = list.map(([a, b], i) => `$${fr(a, b)}${b === all ? '' : ` = ${fr(marks[i], all)}`}$`);
    return pick('いちばん大きい分数は、どれ？', list.map(([a, b]) => `$${fr(a, b)}$`), `分母を ${all} にそろえます。${same.join('、')}。分子を比べると、いちばん大きいのは $${fr(...list[0])}$ です。`);
  },
] satisfies Drill;
