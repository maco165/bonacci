import { num, pick, type Drill } from '../lib/drill';
import { Venn } from '../lib/shapes';
import { FactorTree, type Split } from '../plays/one-not-prime';

/** 素因数を、小さい順に並べる */
const factors = (v: number): number[] => {
  for (let p = 2; p * p <= v; p++) if (v % p === 0) return [p, ...factors(v / p)];
  return [v];
};
/** なるべく同じくらいの大きさの 2 つに、分けていく */
const split = (v: number): Split => {
  for (let p = Math.floor(Math.sqrt(v)); p > 1; p--) if (v % p === 0) return [v, split(p), split(v / p)];
  return v;
};
const product = (list: number[]) => list.reduce((a, b) => a * b, 1);
/** 2^3 × 5 の形。指数の 1 は書かない */
const powers = (list: number[]) => [...new Set(list)].map((p) => { const k = list.filter((q) => q === p).length; return k > 1 ? `${p}^${k}` : `${p}`; }).join(' × ');

export default [
  // 素数を見分ける
  (r) => {
    const right = r.pick([17, 19, 23, 29, 31, 37, 41, 43, 47]);
    const [a, b] = r.shuffle([21, 27, 33, 39, 49, 51, 57]);
    const cut = (v: number) => { const p = factors(v)[0]; return `$${v} = ${p} × ${v / p}$`; };
    return pick('素数はどれ？', [right, a, b, 1], `素数は、約数が 1 とその数の 2 つだけの数です。${cut(a)}、${cut(b)} には、ほかの約数があります。1 は約数が 1 つだけなので、素数に入れません。`);
  },
  // 素因数分解
  (r) => {
    const v = r.pick([18, 20, 24, 28, 36, 40, 45, 48, 50, 54, 63, 72, 75, 98, 100]);
    const list = factors(v);
    const [p, q] = [...new Set(list)];
    const [a, b] = [p, q].map((s) => list.filter((t) => t === s).length);
    const tree = split(v);
    return num(`図の □ には、素数が入ります。${v} を素因数分解すると、${p} が何個と、${q} が何個の積になる？`, [a, b], `$${v} = ${list.join(' × ')}$ で、${p} が ${a} 個、${q} が ${b} 個です。累乗を使うと、$${powers(list)}$ と書けます。`, {
      parts: [[`${p} が`, '個'], [`${q} が`, '個']],
      fig: <FactorTree hide tree={tree} label={`${v} を ${typeof tree === 'number' ? v : tree.slice(1).map((t) => (typeof t === 'number' ? t : t[0])).join(' × ')} に分け、さらに素数になるまで分ける図。素数の所は □`} />,
    });
  },
  // 素数の積から、元の数へ戻す
  (r) => {
    const k = r.int(2, 4);
    const twos = Array.from({ length: k }, () => 2);
    const more = r.pick([[3], [3, 3], [5], [7], [3, 5], [11]]);
    const v = product([...twos, ...more]);
    return num(`$${powers([...twos, ...more])}$ は、いくつ？`, v, `$2^${k}$ は、2 を ${k} 個掛けた数です。$${twos.join(' × ')} = ${2 ** k}$ なので、$${[2 ** k, ...more].join(' × ')} = ${v}$`);
  },
  // 素因数の重なりから、最大公約数
  (r) => {
    const both = r.pick([[2, 3], [2, 2, 3], [2, 5], [2, 3, 3], [3, 5], [2, 2, 5], [2, 7], [3, 3]]);
    const [only, other] = r.shuffle([[2], [3], [5], [7], [2, 2]].filter((p) => product(p) * product(both) <= 90)).filter((p, i, all) => i === 0 || p[0] !== all[0][0]);
    const [a, b] = [product([...both, ...only]), product([...both, ...other])];
    return num(`図は、${a} と ${b} の素因数を、共通のものとそうでないものに分けた図です。最大公約数は？`, product(both), `どちらの数にもある素因数を、全部掛けます。$${both.join(' × ')} = ${product(both)}$`, {
      fig: <Venn names={[String(a), String(b)]} nums={[only.join(', '), both.join(', '), other.join(', ')]} label={`${a} の素因数と、${b} の素因数の図。${a} だけにあるのは ${only.join(' と ')}、両方にあるのは ${both.join(' と ')}、${b} だけにあるのは ${other.join(' と ')}`} />,
    });
  },
  // 2 乗の形にする
  (r) => {
    const v = r.pick([12, 18, 20, 24, 28, 40, 45, 50, 54, 60, 63, 75, 84, 90, 98, 126, 140, 150]);
    const list = factors(v);
    const odd = [...new Set(list)].filter((p) => list.filter((q) => q === p).length % 2);
    const need = product(odd);
    return num(`${v} に、できるだけ小さい自然数 (正の整数) を掛けて、ある自然数の 2 乗にします。何を掛ける？`, need, `$${v} = ${powers(list)}$ です。どの素因数も偶数個にするので、奇数個ある ${odd.join(' と ')} を 1 つ${odd.length > 1 ? 'ずつ' : ''}掛けます。${odd.length > 1 ? `$${odd.join(' × ')} = ${need}$ で、` : ''}$${v} × ${need} = ${Math.round(Math.sqrt(v * need))}^2$`);
  },
] satisfies Drill;
